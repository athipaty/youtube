import { useEffect, useRef, useState } from 'react';
import { Results } from './Results.jsx';
import { PostYourself } from './PostYourself.jsx';
import { ConnectFacebook, NO_LINK, PLANNER } from './Facebook.jsx';
import { scheduleOnPage, useFacebook } from './facebook.js';
import { ProductStep, loadChoices, loadId, loadLinks, makeLink, saveChoices, saveId, suggest, withProduct } from './Product.jsx';
import { Percent, Places, percentDone, Schedule, clock, dayKey, loadPosts, savePosts, times as hoursOf, usedBy } from './Schedule.jsx';
import { CLIENT_ID, addToPlaylist, canRead, channelVideos, fileUrl, loadGoogle, myPlaylists, readyFile, readyVideos, setThumbnail, signIn, studioUrl, uploadVideo, whenProcessed } from './youtube.js';

const KEY = 'youtube-uploads';
const uploads = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const remember = (key, id, at) => { try { localStorage.setItem(KEY, JSON.stringify({ ...uploads(), [key]: { id, at: at?.getTime(), made: Date.now() } })); } catch { /* storage is full; the link still shows until the page closes */ } };
// cover is false until YouTube has taken the cover. Uploads from older versions do not have it.
const rememberCover = (key, id, cover) => { try { const all = uploads(), old = saved(key); localStorage.setItem(KEY, JSON.stringify({ ...all, [key]: { ...(old?.id === id ? old : { id }), cover } })); } catch { /* as above */ } };
const saved = (key) => { const u = key && uploads()[key]; return typeof u === 'string' ? { id: u } : u || null; }; // older entries are only an id

// YouTube can take a moment to list a new video, so one sent in the last ten minutes is not asked about.
const known = () => Object.keys(uploads()).map(saved).filter((u) => u?.id && !(Date.now() - u.made < 10 * 60e3)).map((u) => u.id);
// Forgets uploads that were deleted on YouTube, so they can be uploaded and planned again. Their affiliate link went with them.
function forget(gone, posts) {
  const all = uploads(), keys = Object.keys(all).filter((k) => gone.includes(saved(k)?.id));
  localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(all).filter(([k]) => !keys.includes(k)))));
  return Object.fromEntries(Object.entries(posts).map(([k, p]) => [k, keys.includes(k) && p.affiliate?.youtube ? { ...p, affiliate: { ...p.affiliate, youtube: undefined } } : p]));
}

const DAY = 864e5, SOON = 15 * 60e3;
const forInput = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60e3).toISOString().slice(0, 16);
const show = (d, zone) => d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: zone });
const CHANNEL = 'youtube-channel'; // the last list read from YouTube
const lastChannel = () => { try { return JSON.parse(localStorage.getItem(CHANNEL)); } catch { return null; } };
// What YouTube says about a video wins over what this browser remembers. Without a memory of it, the title decides.
const LANE = 'video-kind'; // Shorts or wide lessons: which of the two is open
const SHOWN = 6; // the newest finished videos: one row, until Show all is pressed
const onChannel = (channel, mine, title) => channel?.videos.find((v) => (mine ? v.id === mine.id : v.title.trim() === title.trim()));

// A list saved by an older version has no post dates. The saved results and the planned upload times still know them.
function withDates(channel) {
  if (!channel?.videos.some((v) => v.state === 'public' && !v.posted)) return channel;
  let results = []; try { results = JSON.parse(localStorage.getItem('youtube-results'))?.videos || []; } catch { /* none saved */ }
  const planned = Object.keys(uploads()).map(saved);
  return { ...channel, videos: channel.videos.map((v) => (v.state !== 'public' || v.posted ? v
    : { ...v, posted: results.find((x) => x.id === v.id)?.published || planned.find((x) => x.id === v.id)?.at })) };
}

// The next video takes the nearest free posting hour, on a day that does not have a video for every posting hour yet.
// Shorts and wide lessons do not use up each other's hours. wideIds: the YouTube ids of the lessons.
function nextTime(wide, wideIds) {
  const real = lastChannel()?.videos || [];
  const mine = Object.keys(uploads()).map(saved).filter((u) => !real.some((v) => v.id === u.id));
  const times = [...real, ...mine].filter((v) => wideIds.includes(v.id) === wide).map((v) => v.at || v.posted).filter(Boolean), used = new Set(times.map((at) => usedBy(at, wide)));
  for (let day = 0; ; day++) {
    const d = new Date(); d.setDate(d.getDate() + day);
    const hours = hoursOf(d, wide);
    if (times.filter((at) => dayKey(at) === dayKey(d)).length >= hours.length) continue;
    const at = hours.find((x) => x > Date.now() + SOON && !used.has(x));
    if (at) return forInput(new Date(at));
  }
}
const USUAL = 'ว่าง'; // the playlist every video goes to unless another is chosen
const LESSONS = 'วิธีแก้ปัญหา Excel++'; // the same for the wide Excel lessons
const FIND = 'find'; // stands for that playlist while the list read from YouTube does not have it yet
const PLAYLIST = 'youtube-playlist'; // the last playlist chosen
const bytes = (s) => new TextEncoder().encode(s).length;

// Title, description and the upload button for one video. getVideo and getThumb load the files when needed.
export function UploadForm({ id: key, title: firstTitle, description: firstText = '', tags, getVideo, getThumb, channel, onUploaded, onRefresh, products, product, link, productAdded, onProductAdded, file, onFacebook, wide = false, wideIds = [] }) {
  const [title, setTitle] = useState(firstTitle), [description, setDescription] = useState(firstText);
  const [state, setState] = useState(null); // { text, done }
  const [error, setError] = useState(''), [warning, setWarning] = useState(''), [coverError, setCoverError] = useState('');
  const [last, setSent] = useState(() => saved(key)), sent = channel?.gone?.includes(last?.id) ? null : last; // { id, at }
  useEffect(() => { if (link) setDescription((d) => withProduct(d, product, link)); }, [link]); // eslint-disable-line react-hooks/exhaustive-deps
  const productStep = (videoId) => products && <ProductStep onId={products.onId} onChoose={(p) => products.onChoose(key, p)} product={product} link={link} videoId={videoId} added={productAdded} onAdded={onProductAdded} />;
  const found = onChannel(channel, sent, firstTitle), now = found || sent;
  const [planned, setPlanned] = useState(true), [typed, setWhen] = useState(null); // null: not changed, so the next free time
  const when = typed ?? nextTime(wide, wideIds);
  const publishAt = planned && when ? new Date(when) : null;
  const [picked, setPlaylist] = useState(null), [added, setAdded] = useState('');
  const known = channel?.playlists, lists = wide && !known?.some((l) => l.title.trim() === LESSONS) ? [...(known || []), { id: FIND, title: LESSONS }] : known;
  const playlist = picked ?? lists?.find((l) => l.title.trim() === (wide ? LESSONS : USUAL))?.id ?? (localStorage.getItem(PLAYLIST) || '');
  const target = lists?.find((l) => l.id === playlist);
  const addTo = async (videoId, access) => {
    const id = target.id !== FIND ? target.id : (await myPlaylists(access)).find((l) => l.title.trim() === LESSONS)?.id;
    if (!id) throw new Error(`Your channel has no playlist named ${LESSONS}.`);
    return addToPlaylist(videoId, id, access);
  };
  const choose = (id) => { setPlaylist(id); setAdded(''); if (!wide) try { localStorage.setItem(PLAYLIST, id); } catch { /* only the memory of the choice is lost */ } };
  // Facebook too, when a Page is connected. Only for a video with a publish time.
  const { page } = useFacebook(), [alsoFacebook, setAlsoFacebook] = useState(true), [facebookNote, setFacebookNote] = useState(null); // { text, failed }
  const facebook = !!(file && onFacebook && page && alsoFacebook && planned);
  const working = useRef(false);
  useEffect(() => { if (CLIENT_ID) loadGoogle().catch(() => {}); }, []);
  useEffect(() => {
    if (!state || state.safe) return;
    const warn = (e) => e.preventDefault(); window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [state]);

  const sameDay = publishAt ? (channel?.videos || []).filter((v) => v.state === 'scheduled' && wideIds.includes(v.id) === wide && dayKey(v.at) === dayKey(publishAt)).sort((a, b) => a.at - b.at) : [];
  const wrong = !title.trim() ? 'Write a title first.' : [...title].length > 100 ? 'The title is over 100 characters. Make it shorter.'
    : bytes(description) > 5000 ? 'The description is too long. Make it shorter.' : /[<>]/.test(title + description) ? 'YouTube does not allow < or > in the text.'
    : planned && !publishAt ? 'Choose a date and time.' : publishAt && publishAt < Date.now() + SOON ? 'Choose a time at least 15 minutes from now.' : publishAt && publishAt > Date.now() + 365 * DAY ? 'Choose a date within one year.' : '';

  const keepCover = (id, cover) => { setSent((s) => ({ ...(s?.id === id ? s : { id }), cover })); if (key) rememberCover(key, id, cover); };
  async function sendCover(id, access) {
    setCoverError('');
    try {
      // Only a Short loses a cover that comes before the video is processed. A phone may stop this page during that wait, so a wide lesson does without it.
      if (!wide) {
        setState({ text: 'Waiting for YouTube to finish the video, then the cover is added. This can take a few minutes. If you close this page, come back and tap Add the cover.', safe: true });
        await whenProcessed(id, access);
      }
      setState({ text: 'Adding the cover' });
      await setThumbnail(id, await getThumb(), access);
      keepCover(id, true);
    } catch (e) { keepCover(id, false); setCoverError(e.message); }
  }
  async function coverNow() {
    if (working.current) return;
    working.current = true; setError(''); setCoverError(''); setState({ text: 'Waiting for Google sign-in' });
    try { await sendCover(now.id, await signIn()); } catch (e) { setError(e.message); }
    setState(null); working.current = false; onUploaded?.();
  }

  async function upload() {
    if (working.current) return;
    working.current = true; setError(''); setWarning(''); setCoverError(''); setAdded(''); setFacebookNote(null); setWhen(when); setState({ text: 'Waiting for Google sign-in' });
    try {
      const access = await signIn(undefined, !!target);
      setState({ text: 'Getting the video ready' });
      const blob = await getVideo();
      const id = await uploadVideo({ blob, title: title.trim(), description, tags, publishAt, access, onProgress: (done) => setState({ text: 'Uploading to YouTube. Keep this page open.', done }) });
      setSent({ id, at: publishAt?.getTime() }); if (key) remember(key, id, publishAt);
      if (link && description.includes(link)) try { onProductAdded(); } catch { /* the video is up; only the mark is lost */ }
      if (getThumb) keepCover(id, false);
      if (getThumb && wide) await sendCover(id, access);
      if (target) {
        setState({ text: 'Adding it to the playlist' });
        try { await addTo(id, access); setAdded(`Added to ${target.title}.`); }
        catch { setWarning('The video is uploaded, but it was not added to the playlist. Use the button below to try again.'); }
      }
      if (facebook) {
        setState({ text: 'Scheduling it on Facebook. Keep this page open.' });
        try {
          const { id: sent, linked } = await scheduleOnPage({ file, title, description, link, at: publishAt.getTime(), getVideo, getThumb });
          setFacebookNote({ text: `Scheduled on ${page.name} for the same time.${link && !linked ? ` ${NO_LINK}` : ''}` }); onFacebook({ planned: publishAt.getTime(), id: sent }, linked);
        } catch (e) { setFacebookNote({ text: `The video is on YouTube, but not on Facebook. ${e.message}`, failed: true }); }
      }
      if (getThumb && !wide) await sendCover(id, access);
    } catch (e) { setError(e.message); }
    setState(null); working.current = false; onUploaded?.();
  }

  async function addNow() {
    if (working.current) return;
    working.current = true; setError(''); setWarning(''); setAdded(''); setState({ text: 'Adding it to the playlist' });
    try {
      const isNew = await addTo(now.id, await signIn(undefined, true));
      setAdded(isNew ? `Added to ${target.title}.` : `It is already in ${target.title}.`);
    } catch (e) { setError(e.message); }
    setState(null); working.current = false;
  }
  async function loadLists() {
    setError(''); setState({ text: 'Loading your playlists' });
    const failed = await onRefresh(); if (failed) setError(failed); setState(null);
  }

  return (
    <div className="upload">
      <label>Title<input lang="th" value={title} disabled={!!state} onChange={(e) => setTitle(e.target.value)} /></label>
      <label>Description<textarea lang="th" rows={5} value={description} disabled={!!state} onChange={(e) => setDescription(e.target.value)} /></label>
      <label>When to publish
        <select value={planned ? 'time' : 'private'} disabled={!!state} onChange={(e) => { const on = e.target.value === 'time'; setPlanned(on); if (on) setWhen(null); }}>
          <option value="private">Keep private, I will publish it myself</option><option value="time">Publish automatically at a set time</option>
        </select>
      </label>
      {planned && <label>Date and time<input type="datetime-local" value={when} min={forInput(new Date(Date.now() + SOON))} disabled={!!state} onChange={(e) => setWhen(e.target.value)} /></label>}
      {onRefresh && (!lists ? <button disabled={!!state || !CLIENT_ID} onClick={loadLists}>Choose a playlist</button>
        : !lists.length ? <p className="note">Your channel has no playlists yet. Create one on YouTube, then tap Refresh in the calendar.</p>
          : <label>Playlist
            <select lang="th" value={target ? playlist : ''} disabled={!!state} onChange={(e) => choose(e.target.value)}>
              <option value="">No playlist</option>{lists.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
            </select>
          </label>)}
      {publishAt && sameDay.length > 0 && <p className="note">Already planned that day: {sameDay.map((v) => clock(v.at)).join(', ')}</p>}
      {publishAt && !wrong && show(publishAt) !== show(publishAt, 'Asia/Bangkok') && <p className="note">In Thailand: {show(publishAt, 'Asia/Bangkok')}</p>}
      {wrong && <p className="note" role="status">{wrong}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {state ? (
        <div className="progress" role="status"><span>{state.text}{state.done != null && ` ${Math.round(state.done * 100)}%`}</span><progress max="100" value={state.done == null ? undefined : state.done * 100} /></div>
      ) : now ? (
        <>
          <p className="done" role="status">{now.state === 'public' ? 'This video is public on YouTube.' : now.state === 'unlisted' ? 'This video is unlisted on YouTube.' : !now.at ? 'Uploaded as private. Listen to it once, then set it to Public.' : now.at > Date.now() ? `Uploaded. YouTube will publish it on ${show(new Date(now.at))}.` : `Uploaded. It was set to publish on ${show(new Date(now.at))}.`}</p>
          {warning && <p className="note">{warning}</p>}
          {getThumb && sent?.cover && <p className="done" role="status">Cover sent to YouTube. It can take a few minutes to show.</p>}
          {getThumb && sent?.cover === false && <p className="note" role="status">The cover is not on YouTube yet. {coverError}</p>}
          {getThumb && <button className={sent?.cover ? 'quiet' : ''} onClick={coverNow}>{sent?.cover ? 'Send the cover again' : 'Add the cover'}</button>}
          {facebookNote && <p className={facebookNote.failed ? 'error' : 'done'} role="status">{facebookNote.text}{!facebookNote.failed && <> <a href={PLANNER} target="_blank" rel="noreferrer">See it in Meta Business Suite</a></>}</p>}
          {productStep(now.id)}
          {added && <p className="done" role="status">{added}</p>}
          {target && !added && <button onClick={addNow}>Add to {target.title}</button>}
          <a className={product && !productAdded ? 'button big' : 'primary big'} href={studioUrl(now.id)} target="_blank" rel="noreferrer">Open in YouTube Studio</a>
          <button className="quiet" disabled={!!wrong} onClick={() => window.confirm('Upload a second copy to your channel?') && upload()}>Upload again</button>
        </>
      ) : (
        <>
          {productStep()}
          {file && onFacebook && planned && <><ConnectFacebook />{page && <label className="check"><input type="checkbox" checked={alsoFacebook} onChange={(e) => setAlsoFacebook(e.target.checked)} />Also schedule on Facebook: {page.name}</label>}</>}
          <button className="primary big" disabled={!!wrong || !CLIENT_ID} onClick={upload}>{planned ? 'Upload and schedule' : 'Upload to YouTube'}</button>
          <p className="note">{CLIENT_ID ? planned ? 'It stays private until then. Watch it before you schedule it, because nobody checks it after this.' : 'It arrives as private and marked "not made for kids".' : 'Uploading turns on once the Google client ID is added.'}</p>
        </>
      )}
    </div>
  );
}

const VideoRows = ({ list, coverOf }) => <ul className="yt-list">{list.map((v) => (
  <li key={v.id}><a href={studioUrl(v.id)} target="_blank" rel="noreferrer">
    <img src={coverOf(v)} alt="" />
    <span><strong lang="th">{v.title}</strong><small>{v.at ? show(new Date(v.at)) : 'Private, no publish time'}. Tap to change it in YouTube Studio.</small></span>
  </a></li>
))}</ul>;

// Facebook tells this app nothing, so a post deleted there stays planned here until the owner says so.
function LeftOnFacebook({ videos, posts, onPost }) {
  const [error, setError] = useState('');
  const left = videos.filter((v) => posts[v.key]?.facebook?.planned > Date.now() && !posts[v.key].facebook.posted && v.youtube?.state !== 'public' && !(v.youtube?.at > Date.now()));
  if (!left.length) return null;
  const n = left.length, clear = () => { try { for (const v of left) { onPost(v.key, 'facebook', null); onPost(v.key, 'affiliate', { ...posts[v.key].affiliate, facebook: undefined }); } } catch { setError('This browser could not save it. Its storage may be full or turned off.'); } };
  return (
    <div className="ask" role="group" aria-label="Facebook plans">
      <p>{n === 1 ? '1 video is' : `${n} videos are`} still marked as planned on Facebook, but not scheduled on YouTube. Did you delete {n === 1 ? 'it' : 'them'} on Facebook too?</p>
      <a className="button" href={PLANNER} target="_blank" rel="noreferrer">Check Facebook</a><button className="primary" onClick={clear}>Yes, remove {n === 1 ? 'it' : `all ${n}`}</button>
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}

function YouTubeList({ channel, busy, error, onRefresh, coverOf, videos, wide, wideIds, ready, posts, onPost, products }) {
  const waiting = (channel?.videos || []).filter((v) => v.state === 'private' && wideIds.includes(v.id) === wide), planned = channel?.videos.some((v) => wideIds.includes(v.id) === wide && v.state === 'scheduled' && v.at > Date.now());
  return (
    <section className="ready-section" aria-labelledby="yt-title">
      <div className="yt-head"><h2 id="yt-title">Schedule</h2>
        <button disabled={busy} onClick={onRefresh}>{busy ? 'Checking YouTube' : channel ? 'Refresh YouTube' : 'Show my YouTube'}</button></div>
      {error && <p className="error" role="alert">{error}</p>}
      {!channel && !error && <p className="note">Sign in with Google to see what is posted and scheduled on your channel.</p>}
      {channel && !busy && channel.videos.some((v) => v.state === 'public' && !v.posted) && <p className="done" role="status">Some posted videos have no date yet. Press Refresh YouTube to add them.</p>}
      {channel && ready && !busy && <LeftOnFacebook videos={videos} posts={posts} onPost={onPost} />}
      <p className="note">{wide ? 'One lesson a day at 6:30 in the morning, Thai time. ' : ''}Swipe sideways for more days. Tap a video for its {wide ? 'YouTube' : 'YouTube, Facebook'} and affiliate steps.</p>
      {/* Marks are saved under our own video names, so wait for the list that has them. */}
      {ready ? <Schedule key={wide} wide={wide} videos={videos.filter((v) => !!v.own?.wide === wide)} posts={posts} onPost={onPost} products={products} /> : <p className="note" role="status">Loading</p>}
      {channel && <p className="note">{planned ? '' : `No ${wide ? 'lesson' : 'Short'} is scheduled on YouTube. `}YouTube checked {show(new Date(channel.checked))}.</p>}
      {waiting.length > 0 && <><h3>Private, not scheduled</h3><VideoRows list={waiting} coverOf={coverOf} /></>}
    </section>
  );
}

function ReadyVideo({ video, wideIds, open, onToggle, channel, onUploaded, onRefresh, posts, onPost, products }) {
  const mine = saved(video.id), now = onChannel(channel, mine, video.title) || mine;
  const waiting = now?.state !== 'public' && now?.at > Date.now();
  const label = !now ? 'To upload' : waiting ? 'Scheduled' : now.state === 'public' ? 'Public' : now.state === 'unlisted' ? 'Unlisted' : now.at ? 'Uploaded' : 'Private';
  const done = percentDone({ key: video.id, youtube: now, made: video }, posts);
  const status = !now ? '' : now.state === 'public' ? ', public' : waiting ? `, scheduled for ${show(new Date(now.at))}` : ', uploaded';
  const [src, setSrc] = useState(''), [state, setState] = useState(''), [part, setPart] = useState(0);
  const marks = posts[video.id]?.affiliate;
  const file = useRef(null);
  const getVideo = async (onProgress) => (file.current ||= await readyFile(video.file, 'video/mp4', onProgress));
  useEffect(() => () => { if (src) URL.revokeObjectURL(src); }, [src]);
  const watch = async () => {
    setState('Loading the video'); setPart(0);
    try { setSrc(URL.createObjectURL(await getVideo((p) => setPart(Math.floor(p * 100))))); setState(''); } catch (e) { setState(e.message); }
  };
  return (
    <li className="ready">
      <button className="ready-head" aria-expanded={open} aria-label={`${video.name}, ${video.length}${status}, ${done}% done`} title={video.name} onClick={onToggle}>
        <img src={fileUrl(video.thumb)} alt="" width="1080" height="1920" loading="lazy" />
        <span className={`state ${label.toLowerCase().replace(' ', '-')}`}>{label}</span>
        <Percent value={done} />
      </button>
      {open && (
        <div className="ready-body">
          {src ? <video src={src} controls autoPlay playsInline /> : <button className={state === 'Loading the video' ? 'filling' : ''} style={{ '--done': `${part}%` }} onClick={watch} disabled={state === 'Loading the video'}>{state === 'Loading the video' ? `Loading the video${part ? ` ${part}%` : ''}` : 'Watch it first'}</button>}
          {state && state !== 'Loading the video' && <p className="error" role="alert">{state}</p>}
          <UploadForm id={video.id} wide={!!video.wide} wideIds={wideIds} channel={channel} onUploaded={onUploaded} onRefresh={onRefresh} title={video.title} description={video.description} tags={video.tags} products={products} product={video.product} link={video.link} productAdded={!!marks?.youtube} onProductAdded={() => onPost(video.id, 'affiliate', { ...marks, youtube: Date.now() })} getVideo={getVideo} getThumb={() => readyFile(video.thumb, 'image/jpeg')}
            file={video.file} onFacebook={video.wide || posts[video.id]?.facebook ? undefined : (x, linked) => { onPost(video.id, 'facebook', x); if (linked) onPost(video.id, 'affiliate', { youtube: Date.now(), ...marks, facebook: Date.now() }); }} />
          <Places video={{ key: video.id, youtube: now, made: video, link: video.link }} posts={posts} onPost={onPost} />
          <PostYourself video={video} onFacebook={!!posts[video.id]?.facebook?.id} getVideo={getVideo} />
        </div>
      )}
    </li>
  );
}

export function ReadyVideos() {
  const [found, setList] = useState(null), [links] = useState(loadLinks), [affiliateId, setAffiliateId] = useState(loadId), [choices, setChoices] = useState(loadChoices), [error, setError] = useState(''), [open, setOpen] = useState('');
  useEffect(() => { readyVideos().then(setList).catch((e) => setError(e instanceof TypeError ? 'Could not load the finished videos. Check your connection and refresh the page.' : e.message)); }, []);
  const equip = (key, v, text) => { const product = choices[key] || v.product || suggest(v.title, text), link = links[product.id] || (affiliateId && makeLink(product, affiliateId)); return { product, link, description: link ? withProduct(text, product, link) : text }; };
  const list = found?.map((v) => ({ ...v, ...equip(v.id, v, v.description) }));
  const keepId = (id) => { saveId(id); setAffiliateId(id); };
  const keepChoice = (key, product) => { const next = { ...loadChoices(), [key]: product }; saveChoices(next); setChoices(next); };
  const products = { onId: keepId, onChoose: keepChoice };
  const [channel, setChannel] = useState(() => withDates(lastChannel())), [checking, setChecking] = useState(false), [channelError, setChannelError] = useState('');
  // Our own upright cover when the video came from this app, otherwise YouTube's picture.
  const coverOf = (v) => { const own = list?.find((r) => saved(r.id)?.id === v.id || r.title.trim() === v.title.trim()); return own ? fileUrl(own.thumb) : v.thumb; };
  const keepChannel = (c) => { setChannel(c); try { localStorage.setItem(CHANNEL, JSON.stringify(c)); } catch { /* storage is full; the list still shows */ } };
  const [stored, setPosts] = useState(loadPosts);
  // Every video once: ours with its YouTube copy, then whatever else is on the channel.
  const ours = (list || []).map((v) => { const mine = saved(v.id); return { key: v.id, own: v, product: v.product, link: v.link, title: v.title, cover: fileUrl(v.thumb), youtube: onChannel(channel, mine, v.title) || mine }; });
  // A video that joins our list later was marked under its YouTube id. Those marks move to our own name for it.
  const moved = (all) => ours.reduce((m, { key, youtube }) => { if (!youtube || !m[youtube.id]) return m; const { [youtube.id]: old, ...rest } = m; return { ...rest, [key]: { ...old, ...rest[key] } }; }, all);
  const posts = moved(stored);
  const post = (key, place, x) => { const all = moved(loadPosts()), next = { ...all, [key]: { ...all[key], [place]: x || undefined } }; savePosts(next); setPosts(next); };
  const wideIds = ours.filter((v) => v.own.wide && v.youtube).map((v) => v.youtube.id);
  const everything = [...ours, ...(channel?.videos || []).filter((v) => !ours.some((o) => o.youtube?.id === v.id)).map((v) => ({ key: Object.keys(uploads()).find((k) => !list && saved(k).id === v.id) || v.id, title: v.title, cover: coverOf(v), youtube: v }))];
  for (const v of everything) if (!v.own) Object.assign(v, equip(v.key, v, v.youtube.description || ''));
  const refresh = async () => {
    let failed = '';
    setChecking(true); setChannelError('');
    try {
      const now = await channelVideos(known());
      if (now.gone.length) { const next = forget(now.gone, moved(loadPosts())); savePosts(next); setPosts(next); }
      keepChannel(now);
    }
    catch (e) { failed = e.message; setChannelError(failed); }
    setChecking(false); return failed; // the upload form shows it too
  };
  useEffect(() => { if (CLIENT_ID) loadGoogle().catch(() => {}); }, []);
  const [wide, setWide] = useState(() => { try { return localStorage.getItem(LANE) === 'wide'; } catch { return false; } });
  const [all, setAll] = useState(false);
  const pick = (w) => { setWide(w); setOpen(''); setAll(false); try { localStorage.setItem(LANE, w ? 'wide' : 'shorts'); } catch { /* only the memory of the choice is lost */ } };
  const kind = list?.filter((v) => !!v.wide === wide);
  const showAll = () => { if (all && !kind.slice(0, SHOWN).some((v) => v.id === open)) setOpen(''); setAll(!all); };
  return (<>
    <div className="lanes" role="group" aria-label="Kind of video">{[[false, 'Shorts'], [true, 'Excel lessons']].map(([w, name]) => <button key={name} aria-pressed={wide === w} onClick={() => pick(w)}>{name}</button>)}</div>
    <section className="ready-section" aria-labelledby="ready-title">
      <h2 id="ready-title">Finished videos</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {!list && !error && <p className="note" role="status">Loading</p>}
      {kind?.length === 0 && <p className="note">No finished videos yet.</p>}
      <ul className={`covers${wide ? ' lessons' : ''}`}>{(all ? kind : kind?.slice(0, SHOWN))?.map((v) => <ReadyVideo key={v.id} video={v} wideIds={wideIds} products={products} open={open === v.id} onToggle={() => setOpen(open === v.id ? '' : v.id)}
        channel={channel} onRefresh={refresh} posts={posts} onPost={post} onUploaded={() => { if (canRead()) refresh(); }} />)}</ul>
      {kind?.length > SHOWN && <button className="show-all" aria-expanded={all} onClick={showAll}>{all ? 'Show fewer' : `Show all (${kind.length})`}</button>}
    </section>
    {CLIENT_ID && <YouTubeList channel={channel} busy={checking} error={channelError} onRefresh={refresh} coverOf={coverOf} videos={everything} wide={wide} wideIds={wideIds} ready={!!list || !!error} posts={posts} onPost={post} products={products} />}
    {CLIENT_ID && <Results coverOf={coverOf} onChannel={keepChannel} />}
  </>);
}
