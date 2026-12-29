// Uploads a finished video from the browser straight to the owner's YouTube channel.
// The client ID only names this app to Google. It is not a secret, and there is no client secret or
// stored password: Google's own window asks for permission, and the access lasts about an hour.
export const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '1095130925047-r80pgh9biustnpsefp71ja7qa8mhp8jt.apps.googleusercontent.com';
const UPLOAD = 'https://www.googleapis.com/auth/youtube.upload', READ = 'https://www.googleapis.com/auth/youtube.readonly';
// Google has no smaller permission for playlists. It also allows editing and deleting, so it is asked for only when a playlist is used.
const STATS = 'https://www.googleapis.com/auth/yt-analytics.readonly'; // view-only, asked for only by the results page
const MANAGE = 'https://www.googleapis.com/auth/youtube';
const API = import.meta.env.VITE_YOUTUBE_API || 'https://www.googleapis.com/upload/youtube/v3'; // replaced only in tests
const READ_API = API.replace('/upload/', '/');
const CHUNK = 8 * 1024 * 1024; // YouTube needs a multiple of 256 KB

// Finished videos live on the "videos" branch, so adding one does not need a new version of the app.
const STORE = import.meta.env.VITE_VIDEO_STORE || 'https://raw.githubusercontent.com/athipaty/youtube/videos/';
export const fileUrl = (name) => STORE + name;
export async function readyVideos() {
  const res = await fetch(fileUrl('list.json'), { cache: 'no-cache' });
  if (!res.ok) throw new Error('Could not load the finished videos. Refresh the page to try again.');
  return res.json();
}
// Loads a file in one go, and carries on from where it stopped when the connection drops or goes quiet.
// What arrived is kept until the file is complete, so pressing the button again also carries on.
// onProgress gets the part loaded, from 0 to 1, when the server says how big the file is.
const QUIET = 15e3, TRIES = 8, partial = new Map();
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
export async function readyFile(name, type, onProgress = () => {}, wait = 1000) {
  const file = partial.get(name) || { pieces: [], got: 0, total: 0 };
  partial.set(name, file);
  for (let failures = 0; ;) {
    const before = file.got, stop = new AbortController();
    let timer; const alive = () => { clearTimeout(timer); timer = setTimeout(() => stop.abort(), QUIET); };
    let refused = false;
    try {
      alive();
      // Only this simple form of Range is sent: anything more makes the browser ask first, which the server refuses.
      const res = await fetch(fileUrl(name), { signal: stop.signal, ...(file.got && { headers: { Range: `bytes=${file.got}-` } }) });
      if (!res.ok) { refused = res.status < 500 && res.status !== 429 && res.status !== 408; throw new Error(`The server answered ${res.status}.`); }
      if (res.status !== 206) { file.pieces = []; file.got = 0; } // the whole file came
      const size = Number(res.headers.get('Content-Length'));
      if (size) file.total = file.got + size;
      const reader = res.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        alive(); file.pieces.push(value); file.got += value.length;
        if (file.total) onProgress(Math.min(1, file.got / file.total));
      }
      if (file.got < file.total) throw new Error('The file is not complete.');
      partial.delete(name);
      return new Blob(file.pieces, { type });
    } catch {
      failures = file.got > before ? 1 : failures + 1;
      if (refused) partial.delete(name);
      if (refused || failures >= TRIES) throw new Error(refused ? 'Could not load this video. Refresh the page and try again.' : 'The connection is too weak right now. Try again, and it carries on from where it stopped.');
    } finally { clearTimeout(timer); }
    await pause(Math.min(5000, wait * 2 ** (failures - 1)));
  }
}

let library, token = null;
// Load this before the button is pressed: browsers block a sign-in window that opens late.
export function loadGoogle() {
  library ||= new Promise((resolve, reject) => {
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = resolve; s.onerror = () => { library = null; s.remove(); reject(new Error('Could not load Google sign-in. An ad blocker may be stopping it.')); };
    document.head.append(s);
  });
  return library;
}

// Both permissions are asked for at once, so there is one Google window. need is the one this action cannot do without.
export async function signIn(need = UPLOAD, playlists = false, stats = false) {
  const wanted = [need, ...(playlists ? [MANAGE] : []), ...(stats ? [READ, STATS] : [])];
  if (token && token.until > Date.now() && wanted.every((w) => token.scopes.includes(w))) return token.value;
  await loadGoogle();
  return new Promise((resolve, reject) => {
    window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID, scope: [UPLOAD, READ, ...(playlists ? [MANAGE] : []), ...(stats ? [STATS] : [])].join(' '),
      callback: (r) => {
        const scopes = (r.scope || '').split(' ');
        if (r.error || !wanted.every((w) => scopes.includes(w))) return reject(new Error(`Google did not give permission to ${stats ? 'see your results' : playlists ? 'change your videos and playlists' : need === READ ? 'see your videos' : 'upload'}. Try again and tick every YouTube box.`));
        token = { scopes, value: r.access_token, until: Date.now() + (Number(r.expires_in) - 300) * 1000 };
        resolve(token.value);
      },
      error_callback: (e) => reject(new Error(e.type === 'popup_failed_to_open' ? 'Your browser blocked the Google window. Allow pop-ups for this page and try again.' : 'Sign-in was closed before it finished.')),
    }).requestAccessToken();
  });
}

const REASONS = {
  quotaExceeded: 'YouTube\'s daily upload limit for this app is used up. Try again tomorrow.',
  uploadLimitExceeded: 'Your channel has reached YouTube\'s upload limit for today. Try again tomorrow.',
  youtubeSignupRequired: 'This Google account has no YouTube channel yet. Create one on YouTube, then try again.',
  accessNotConfigured: 'The YouTube API is not turned on in your Google Cloud project.',
  invalidPublishAt: 'YouTube did not accept this publish time. Choose a later time.',
  uploadRateLimitExceeded: 'YouTube has taken too many covers from your channel today. Try again tomorrow.',
  invalidTitle: 'YouTube did not accept this title.',
  invalidDescription: 'YouTube did not accept this description.',
};
export function problem(status, text, what = 'upload') {
  let e = {}; try { e = JSON.parse(text).error || {}; } catch { /* not JSON */ }
  if (status === 401) token = null;
  const reason = e.errors?.[0]?.reason;
  return Object.assign(new Error(REASONS[reason] || (status === 401 ? 'Your sign-in ran out. Press the button again.' : `${what === 'upload' ? 'YouTube did not accept the upload' : what === 'playlist' ? 'YouTube did not add the video to the playlist' : what === 'change' ? 'YouTube did not change the video' : what === 'cover' ? 'YouTube did not take the cover' : 'YouTube could not show your videos'} (${status}${reason ? `, ${reason}` : ''}). ${e.message || ''}`.trim())), { status });
}

const send = (url, blob, from, onSent) => new Promise((resolve) => {
  const x = new XMLHttpRequest(), part = blob?.slice(from, from + CHUNK), end = part && from + part.size - 1;
  x.open('PUT', url);
  if (part) { x.setRequestHeader('Content-Range', `bytes ${from}-${end}/${blob.size}`); x.upload.onprogress = (e) => onSent(from + e.loaded); }
  else x.setRequestHeader('Content-Range', `bytes */${from}`);
  x.onload = () => resolve({ status: x.status, text: x.responseText, range: x.getResponseHeader('Range') });
  x.onerror = x.onabort = () => resolve({ status: 0 });
  x.send(part || null);
});
const after = (range) => (range ? Number(range.split('-')[1]) + 1 : 0);

// Always private. With publishAt (a Date), YouTube makes it public by itself at that time.
export async function uploadVideo({ blob, title, description, tags = [], publishAt, access, onProgress, wait = 1500 }) {
  const start = await fetch(`${API}/videos?uploadType=resumable&part=snippet,status`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${access}`, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Length': String(blob.size), 'X-Upload-Content-Type': blob.type },
    body: JSON.stringify({
      snippet: { title, description, tags, categoryId: '27', defaultLanguage: 'th', defaultAudioLanguage: 'th' },
      status: { privacyStatus: 'private', selfDeclaredMadeForKids: false, embeddable: true, ...(publishAt && { publishAt: publishAt.toISOString() }) },
    }),
  }).catch(() => { throw new Error('Could not reach YouTube. Check your connection and try again.'); });
  if (!start.ok) throw problem(start.status, await start.text());
  const url = start.headers.get('Location');
  let at = 0, failures = 0, res = null, refused = null;
  for (;;) {
    res = at < blob.size ? await send(url, blob, at, (n) => onProgress(n / blob.size)) : await send(url, null, blob.size);
    if (res.status === 200 || res.status === 201) { onProgress(1); return JSON.parse(res.text).id; }
    if (res.status === 308) { const next = after(res.range); if (next > at) failures = 0; else if (++failures > 5) break; at = next; continue; }
    // 400 can mean the browser quietly sent a piece twice after a dropped connection, so ask before giving up.
    refused = res.status && res.status < 500 ? problem(res.status, res.text) : null;
    if (refused && res.status !== 400) throw refused;
    // The connection dropped. Ask YouTube how much arrived, then carry on from there.
    if (++failures > 5) break;
    await new Promise((r) => setTimeout(r, wait * 2 ** (failures - 1)));
    const ask = await send(url, null, blob.size);
    if (ask.status === 200 || ask.status === 201) { onProgress(1); return JSON.parse(ask.text).id; }
    if (ask.status === 308) at = after(ask.range);
  }
  throw refused || new Error('The connection kept dropping, so the upload stopped. Check YouTube Studio for an unfinished copy before trying again.');
}

export async function setThumbnail(id, blob, access) {
  const res = await fetch(`${API}/thumbnails/set?videoId=${encodeURIComponent(id)}&uploadType=media`, { method: 'POST', headers: { Authorization: `Bearer ${access}`, 'Content-Type': blob.type }, body: blob })
    .catch(() => { throw new Error('Could not reach YouTube. Check your connection and try again.'); });
  if (res.ok) return;
  const e = problem(res.status, await res.text(), 'cover');
  throw res.status === 403 && !/quota/i.test(e.message) ? new Error('YouTube does not let your channel add its own covers yet. Confirm your phone number at youtube.com/verify, then try again.') : e;
}
// YouTube drops the cover of a Short that arrives before it has finished processing the video, without saying so.
export async function whenProcessed(id, access, wait = 5000, limit = 30 * 60e3) {
  const end = Date.now() + limit;
  for (let failures = 0; Date.now() < end;) {
    try {
      const v = (await read('videos', { part: 'processingDetails,status', id }, access)).items?.[0];
      const now = v?.processingDetails?.processingStatus;
      if (now === 'failed' || now === 'terminated' || ['failed', 'rejected', 'deleted'].includes(v?.status?.uploadStatus)) throw Object.assign(new Error('YouTube could not process this video. Look at it in YouTube Studio.'), { status: 422 });
      if (now === 'succeeded' || (!now && v?.status?.uploadStatus === 'processed')) return;
      failures = 0;
    } catch (e) { if ((e.status && e.status < 500) || ++failures > 5) throw e; }
    await pause(wait);
  }
  throw new Error('YouTube is still processing the video. Try again later.');
}
export async function read(path, params, access) {
  const res = await fetch(`${READ_API}/${path}?${new URLSearchParams(params)}`, { headers: { Authorization: `Bearer ${access}` } }).catch(() => { throw new Error('Could not reach YouTube. Check your connection and try again.'); });
  if (!res.ok) throw problem(res.status, await res.text(), 'answer');
  return res.json();
}
// The newest 50 videos on the owner's channel: [{ id, title, thumb, state: 'scheduled' | 'private' | 'unlisted' | 'public', at: when it will publish, posted: when it became public }]
// known: ids this browser remembers uploading. Those YouTube no longer has come back as gone.
export async function channelVideos(known = []) {
  const access = await signIn(READ);
  const channel = (await read('channels', { part: 'snippet,contentDetails', mine: 'true' }, access)).items?.[0];
  if (!channel) throw new Error(REASONS.youtubeSignupRequired);
  const list = await read('playlistItems', { part: 'contentDetails', playlistId: channel.contentDetails.relatedPlaylists.uploads, maxResults: '50' }, access)
    .catch((e) => { if (e.status === 404) return {}; throw e; }); // a new channel has no uploads list yet
  const ids = (list.items || []).map((v) => v.contentDetails.videoId);
  const videos = ids.length ? (await read('videos', { part: 'snippet,status', id: ids.join(','), maxResults: '50' }, access)).items : [];
  const unseen = known.filter((id) => !videos.some((v) => v.id === id)), still = [];
  for (let i = 0; i < unseen.length; i += 50) still.push(...((await read('videos', { part: 'id', id: unseen.slice(i, i + 50).join(','), maxResults: '50' }, access)).items || []).map((v) => v.id));
  return {
    playlists: await myPlaylists(access),
    name: channel.snippet.title, checked: Date.now(), gone: unseen.filter((id) => !still.includes(id)),
    videos: videos.map((v) => {
      const at = v.status.publishAt ? Date.parse(v.status.publishAt) : undefined;
      return { id: v.id, title: v.snippet.title, description: v.snippet.description, thumb: (v.snippet.thumbnails?.medium || v.snippet.thumbnails?.default)?.url, state: v.status.privacyStatus === 'private' && at ? 'scheduled' : v.status.privacyStatus, at, posted: v.status.privacyStatus === 'public' ? Date.parse(v.snippet.publishedAt) || undefined : undefined };
    }),
  };
}
// The owner's playlists: [{ id, title }]
export const myPlaylists = async (access) => ((await read('playlists', { part: 'snippet', mine: 'true', maxResults: '50' }, access)).items || []).map((l) => ({ id: l.id, title: l.snippet.title }));
// Returns false when the video was already in the playlist, so it is never added twice.
export async function addToPlaylist(videoId, playlistId, access) {
  const there = await read('playlistItems', { part: 'id', playlistId, videoId }, access);
  if (there.items?.length) return false;
  const res = await fetch(`${READ_API}/playlistItems?part=snippet`, {
    method: 'POST', headers: { Authorization: `Bearer ${access}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ snippet: { playlistId, resourceId: { kind: 'youtube#video', videoId } } }),
  }).catch(() => { throw new Error('Could not reach YouTube. Check your connection and try again.'); });
  if (!res.ok) throw problem(res.status, await res.text(), 'playlist');
  return true;
}
// Changes only the description. YouTube clears whatever is left out of the snippet, so the rest is read first and sent back as it was.
export async function addProduct(id, change, access) {
  const now = (await read('videos', { part: 'snippet', id }, access)).items?.[0]?.snippet;
  if (!now) throw Object.assign(new Error('YouTube no longer has this video. Tap Refresh YouTube.'), { status: 404 });
  const description = change(now.description || '');
  if (description === now.description) return;
  if (new TextEncoder().encode(description).length > 5000) throw Object.assign(new Error('The description is too long to add a product.'), { status: 400 });
  const { title, categoryId, tags, defaultLanguage, defaultAudioLanguage } = now;
  const res = await fetch(`${READ_API}/videos?part=snippet`, {
    method: 'PUT', headers: { Authorization: `Bearer ${access}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, snippet: { title, categoryId, tags, defaultLanguage, defaultAudioLanguage, description } }),
  }).catch(() => { throw new Error('Could not reach YouTube. Check your connection and try again.'); });
  if (!res.ok) throw problem(res.status, await res.text(), 'change');
}
// True when the list can be read again without opening a Google window.
export const canRead = () => !!token && token.until > Date.now() && token.scopes.includes(READ);
export const studioUrl = (id) => `https://studio.youtube.com/video/${encodeURIComponent(id)}/edit`;
