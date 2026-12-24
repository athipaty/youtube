// Posts a finished video to a Facebook Page. Everything runs in the browser and no secret is needed.
// It uses the ordinary Page video upload, because Meta's Reels upload refuses anything over 90 seconds.
// Empty until the Meta app exists. The Facebook part of the page stays hidden until then.
export const APP_ID = import.meta.env.VITE_FACEBOOK_APP_ID || '';
const VERSION = 'v27.0';
const API = import.meta.env.VITE_FACEBOOK_API || `https://graph.facebook.com/${VERSION}`;
const NEEDED = ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts'];

let library;
export function loadFacebook() {
  library ||= new Promise((resolve, reject) => {
    const s = document.createElement('script'); s.src = 'https://connect.facebook.net/en_US/sdk.js'; s.async = true;
    s.onload = () => { window.FB.init({ appId: APP_ID, version: VERSION, xfbml: false, cookie: false }); resolve(); };
    s.onerror = () => { library = null; s.remove(); reject(new Error('Could not load Facebook sign-in. An ad blocker may be stopping it.')); };
    document.head.append(s);
  });
  return library;
}

const REASONS = {
  190: 'Facebook signed you out. Connect again.',
  200: 'Facebook did not give permission to post to this Page. Connect again and allow every Page permission.',
  10: 'Facebook did not give permission to post to this Page. Connect again and allow every Page permission.',
  368: 'Facebook has blocked posting for now. Wait a while before you try again.',
  389: 'Facebook could not fetch the video file. Try again in a few minutes.',
};
async function call(path, options) {
  let res;
  try { res = await fetch(API + path, options); } catch { throw new Error('Could not reach Facebook. Check your connection. If you were posting, look at your Page before you try again.'); }
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) {
    const e = body.error || {};
    throw Object.assign(new Error(REASONS[e.code] || `Facebook did not accept it: ${e.error_user_msg || e.message || `error ${res.status}`}`), { code: e.code });
  }
  return body;
}
const get = (path, token) => call(path, { headers: { Authorization: `Bearer ${token}` } });

// The Pages this person can post to. Their keys are kept only in memory, never saved.
export async function connectPages() {
  await loadFacebook();
  const auth = await new Promise((resolve, reject) => window.FB.login(
    (r) => (r.authResponse ? resolve(r.authResponse) : reject(new Error('Facebook sign-in was closed before it finished.'))),
    { scope: NEEDED.join(','), return_scopes: true, auth_type: 'rerequest' },
  ));
  const granted = (auth.grantedScopes || '').split(',');
  if (auth.grantedScopes != null && !NEEDED.every((n) => granted.includes(n))) throw new Error(REASONS[200]);
  const pages = (await get('/me/accounts?fields=id,name,access_token,tasks&limit=100', auth.accessToken)).data || [];
  const mine = pages.filter((p) => p.access_token && (!p.tasks || p.tasks.includes('CREATE_CONTENT')));
  if (!mine.length) throw new Error('Facebook did not share any Page you can post to. Connect again and tick your Page.');
  return mine.map((p) => ({ id: p.id, name: p.name, token: p.access_token }));
}

// Facebook fetches the video itself from its public address, so nothing large leaves the phone.
export async function postVideo({ page, url, cover, title, text, at }) {
  const form = new FormData();
  form.set('access_token', page.token); form.set('file_url', url); form.set('title', title); form.set('description', text);
  if (cover) form.set('thumb', cover, 'cover.jpg');
  if (at) { form.set('published', 'false'); form.set('scheduled_publish_time', String(Math.floor(at.getTime() / 1000))); }
  return (await call(`/${page.id}/videos`, { method: 'POST', body: form })).id;
}

// Facebook answers before it has processed the video, so a failure only shows up afterwards.
export async function waitReady(id, page, tries = 40, gap = 3000) {
  for (let i = 0; i < tries; i++) {
    const s = await get(`/${id}?fields=status`, page.token).then((r) => r.status?.video_status, () => '');
    if (s === 'ready') return 'ready';
    if (s === 'error' || s === 'expired') return 'error';
    await new Promise((r) => setTimeout(r, gap));
  }
  return 'processing';
}
