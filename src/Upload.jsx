import { useEffect, useRef, useState } from 'react';
import { Results } from './Results.jsx';
import { CLIENT_ID, addToPlaylist, canRead, channelVideos, fileUrl, loadGoogle, readyFile, readyVideos, setThumbnail, signIn, studioUrl, uploadVideo } from './youtube.js';

const KEY = 'youtube-uploads';
const uploads = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const remember = (key, id, at) => { try { localStorage.setItem(KEY, JSON.stringify({ ...uploads(), [key]: { id, at: at?.getTime() } })); } catch { /* storage is full; the link still shows until the page closes */ } };
const saved = (key) => { const u = key && uploads()[key]; return typeof u === 'string' ? { id: u } : u || null; }; // older entries are only an id

const DAY = 864e5, SOON = 15 * 60e3;
const forInput = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60e3).toISOString().slice(0, 16);
const show = (d, zone) => d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: zone });
const CHANNEL = 'youtube-channel'; // the last list read from YouTube
const lastChannel = () => { try { return JSON.parse(localStorage.getItem(CHANNEL)); } catch { return null; } };
// What YouTube says about a video wins over what this browser remembers. Without a memory of it, the title decides.
const SHOWN = 8; // the newest finished videos: two rows of four
const onChannel = (channel, mine, title) => channel?.videos.find((v) => (mine ? v.id === mine.id : v.title.trim() === title.trim()));

// One video a day: the day after the last one planned, at the same time. The first is tomorrow at 18:00.
function nextTime() {
  const real = lastChannel()?.videos || [];
  const mine = Object.keys(uploads()).map(saved).filter((u) => !real.some((v) => v.id === u.id));
  const last = Math.max(0, ...[...real, ...mine].map((v) => v.at || 0));
  const d = new Date(last > Date.now() ? last : Date.now()); d.setDate(d.getDate() + 1); if (last <= Date.now()) d.setHours(18, 0, 0, 0);
  return forInput(d);
}
const PLAYLIST = 'youtube-playlist'; // the last playlist chosen
const bytes = (s) => new TextEncoder().encode(s).length;

// Title, description and the upload button for one video. getVideo and getThumb load the files when needed.
export function UploadForm({ id: key, title: firstTitle, description: firstText = '', tags, getVideo, getThumb, channel, onUploaded, onRefresh }) {
  const [title, setTitle] = useState(firstTitle), [description, setDescription] = useState(firstText);
  const [state, setState] = useState(null); // { text, done }
  const [error, setError] = useState(''), [warning, setWarning] = useState('');
  const [sent, setSent] = useState(() => saved(key)); // { id, at }
  const found = onChannel(channel, sent, firstTitle), now = found || sent;
  const [planned, setPlanned] = useState(false), [when, setWhen] = useState('');
  const publishAt = planned && when ? new Date(when) : null;
  const [playlist, setPlaylist] = useState(() => localStorage.getItem(PLAYLIST) || ''), [added, setAdded] = useState('');
  const lists = channel?.playlists, target = lists?.find((l) => l.id === playlist);
  const choose = (id) => { setPlaylist(id); setAdded(''); try { localStorage.setItem(PLAYLIST, id); } catch { /* only the memory of the choice is lost */ } };
  const working = useRef(false);
  useEffect(() => { if (CLIENT_ID) loadGoogle().catch(() => {}); }, []);
  useEffect(() => {
    if (!state) return;
    const warn = (e) => e.preventDefault(); window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [state]);

  const sameDay = publishAt ? (channel?.videos || []).filter((v) => v.state === 'scheduled' && dayKey(v.at) === dayKey(publishAt)).sort((a, b) => a.at - b.at) : [];
  const wrong = !title.trim() ? 'Write a title first.' : [...title].length > 100 ? 'The title is over 100 characters. Make it shorter.'
    : bytes(description) > 5000 ? 'The description is too long. Make it shorter.' : /[<>]/.test(title + description) ? 'YouTube does not allow < or > in the text.'
    : planned && !publishAt ? 'Choose a date and time.' : publishAt && publishAt < Date.now() + SOON ? 'Choose a time at least 15 minutes from now.' : publishAt && publishAt > Date.now() + 365 * DAY ? 'Choose a date within one year.' : '';

  async function upload() {
    if (working.current) return;
    working.current = true; setError(''); setWarning(''); setAdded(''); setState({ text: 'Waiting for Google sign-in' });
    try {
      const access = await signIn(undefined, !!target);
      setState({ text: 'Getting the video ready' });
      const blob = await getVideo();
      const id = await uploadVideo({ blob, title: title.trim(), description, tags, publishAt, access, onProgress: (done) => setState({ text: 'Uploading to YouTube. Keep this page open.', done }) });
      setSent({ id, at: publishAt?.getTime() }); if (key) remember(key, id, publishAt);
      if (getThumb) {
        setState({ text: 'Adding the cover picture' });
        try { await setThumbnail(id, await getThumb(), access); }
        catch { setWarning('The video is uploaded, but YouTube did not take the cover picture. You can choose it in YouTube Studio.'); }
      }
      if (target) {
        setState({ text: 'Adding it to the playlist' });
        try { await addToPlaylist(id, target.id, access); setAdded(`Added to ${target.title}.`); }
        catch { setWarning('The video is uploaded, but it was not added to the playlist. Use the button below to try again.'); }
      }
    } catch (e) { setError(e.message); }
    setState(null); working.current = false; onUploaded?.();
  }

  async function addNow() {
    if (working.current) return;
    working.current = true; setError(''); setWarning(''); setAdded(''); setState({ text: 'Adding it to the playlist' });
    try {
      const isNew = await addToPlaylist(now.id, target.id, await signIn(undefined, true));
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
        <select value={planned ? 'time' : 'private'} disabled={!!state} onChange={(e) => { const on = e.target.value === 'time'; setPlanned(on); if (on) setWhen(nextTime()); }}>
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
          {added && <p className="done" role="status">{added}</p>}
          {target && !added && <button onClick={addNow}>Add to {target.title}</button>}
          <a className="primary big" href={studioUrl(now.id)} target="_blank" rel="noreferrer">Open in YouTube Studio</a>
          <button className="quiet" disabled={!!wrong} onClick={() => window.confirm('Upload a second copy to your channel?') && upload()}>Upload again</button>
        </>
      ) : (
        <>
          <button className="primary big" disabled={!!wrong || !CLIENT_ID} onClick={upload}>{planned ? 'Upload and schedule' : 'Upload to YouTube'}</button>
          <p className="note">{CLIENT_ID ? planned ? 'It stays private until then. Watch it before you schedule it, because nobody checks it after this.' : 'It arrives as private and marked "not made for kids".' : 'Uploading turns on once the Google client ID is added.'}</p>
        </>
      )}
    </div>
  );
}

const DAYS = 30;
const dayKey = (d) => new Date(d).toDateString();
const clock = (at) => new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

// The next 30 days from today, laid out in normal Sunday to Saturday weeks. A day with several videos stacks their covers, earliest on top.
function Calendar({ videos, coverOf }) {
  const [picked, setPicked] = useState('');
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: DAYS }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() + i); return d; });
  const on = (d) => videos.filter((v) => dayKey(v.at) === dayKey(d));
  const chosen = videos.filter((v) => v.id === picked), later = videos.filter((v) => v.at >= new Date(days[DAYS - 1]).setHours(24, 0, 0, 0));
  return (<>
    <div className="calendar">
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((n) => <span key={n} className="weekday" aria-hidden="true">{n}</span>)}
      {days.map((d, i) => {
        const list = on(d), name = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
        const number = <span className="date">{d.getDate()}{(i === 0 || d.getDate() === 1) && ` ${d.toLocaleDateString('en-GB', { month: 'short' })}`}</span>;
        const place = { className: `day${i === 0 ? ' today' : ''}${list.length ? ' has' : ''}`, style: i === 0 ? { gridColumnStart: d.getDay() + 1 } : undefined };
        return (
          <div key={dayKey(d)} {...place}>
            {list.map((v) => (
              <button key={v.id} className="slot" aria-expanded={picked === v.id} aria-label={`${name}, ${clock(v.at)}: ${v.title}`} onClick={() => setPicked(picked === v.id ? '' : v.id)}>
                <img src={coverOf(v)} alt="" /><span className="time">{clock(v.at)}</span>
              </button>
            ))}
            {number}
          </div>
        );
      })}
    </div>
    {chosen.length > 0 && <VideoRows list={chosen} coverOf={coverOf} />}
    {later.length > 0 && <><h3>After these 30 days</h3><VideoRows list={later} coverOf={coverOf} /></>}
  </>);
}

const VideoRows = ({ list, coverOf }) => <ul className="yt-list">{list.map((v) => (
  <li key={v.id}><a href={studioUrl(v.id)} target="_blank" rel="noreferrer">
    <img src={coverOf(v)} alt="" />
    <span><strong lang="th">{v.title}</strong><small>{v.at ? show(new Date(v.at)) : 'Private, no publish time'}. Tap to change it in YouTube Studio.</small></span>
  </a></li>
))}</ul>;

function YouTubeList({ channel, busy, error, onRefresh, coverOf }) {
  const group = (state) => (channel?.videos || []).filter((v) => v.state === state);
  const scheduled = group('scheduled').filter((v) => v.at > Date.now()).sort((a, b) => a.at - b.at), waiting = group('private');
  return (
    <section className="ready-section" aria-labelledby="yt-title">
      <div className="yt-head"><h2 id="yt-title">Next 30 days</h2>
        <button disabled={busy} onClick={onRefresh}>{busy ? 'Checking YouTube' : channel ? 'Refresh' : 'Show my schedule'}</button></div>
      {error && <p className="error" role="alert">{error}</p>}
      {!channel && !error && <p className="note">Sign in with Google to see what is scheduled on your channel.</p>}
      <Calendar videos={scheduled} coverOf={coverOf} />
      {channel && <p className="note">{scheduled.length ? '' : 'Nothing is scheduled. '}Checked {show(new Date(channel.checked))}.</p>}
      {waiting.length > 0 && <><h3>Private, not scheduled</h3><VideoRows list={waiting} coverOf={coverOf} /></>}
    </section>
  );
}

// Everything needed to post the video by hand, for example on a Facebook Page.
function PostYourself({ video, getVideo }) {
  const [busy, setBusy] = useState(''), [done, setDone] = useState(''), [error, setError] = useState('');
  const run = async (what, job) => {
    setBusy(what); setDone(''); setError('');
    try { await job(); setDone(what); } catch (e) { setError(e.message); }
    setBusy('');
  };
  const copy = (what, text) => run(what, () => navigator.clipboard.writeText(text).catch(() => { throw new Error('Your browser did not allow copying. Copy it from the boxes above.'); }));
  const save = (what, get, ending) => run(what, async () => {
    const url = URL.createObjectURL(await get()), a = document.createElement('a');
    a.href = url; a.download = `${video.id}.${ending}`; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60e3);
  });
  const text = (what, idle, working, finished) => (busy === what ? working : done === what ? finished : idle);
  return (
    <div className="post-yourself">
      <h3>Post it yourself</h3>
      <button disabled={!!busy} onClick={() => copy('title', video.title.replace(/\s*#shorts\b/i, '').trim())}>{text('title', 'Copy title', 'Copying', 'Title copied')}</button>
      <button disabled={!!busy} onClick={() => copy('description', video.description)}>{text('description', 'Copy description', 'Copying', 'Description copied')}</button>
      <button disabled={!!busy} onClick={() => save('video', getVideo, 'mp4')}>{text('video', 'Save video', 'Saving', 'Video saved')}</button>
      <button disabled={!!busy} onClick={() => save('thumbnail', () => readyFile(video.thumb, 'image/jpeg'), 'jpg')}>{text('thumbnail', 'Save thumbnail', 'Saving', 'Thumbnail saved')}</button>
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}

function ReadyVideo({ video, open, onToggle, channel, onUploaded, onRefresh }) {
  const mine = saved(video.id), now = onChannel(channel, mine, video.title) || mine;
  const waiting = now?.state !== 'public' && now?.at > Date.now();
  const label = !now ? 'To upload' : waiting ? 'Scheduled' : now.state === 'public' ? 'Public' : now.state === 'unlisted' ? 'Unlisted' : now.at ? 'Uploaded' : 'Private';
  const status = !now ? '' : now.state === 'public' ? ', public' : waiting ? `, scheduled for ${show(new Date(now.at))}` : ', uploaded';
  const [src, setSrc] = useState(''), [state, setState] = useState('');
  const file = useRef(null);
  const getVideo = async () => (file.current ||= await readyFile(video.file, 'video/mp4'));
  useEffect(() => () => { if (src) URL.revokeObjectURL(src); }, [src]);
  const watch = async () => {
    setState('Loading the video');
    try { setSrc(URL.createObjectURL(await getVideo())); setState(''); } catch (e) { setState(e.message); }
  };
  return (
    <li className="ready">
      <button className="ready-head" aria-expanded={open} aria-label={`${video.name}, ${video.length}${status}`} title={video.name} onClick={onToggle}>
        <img src={fileUrl(video.thumb)} alt="" width="1080" height="1920" />
        <span className={`state ${label.toLowerCase().replace(' ', '-')}`}>{label}</span>
      </button>
      {open && (
        <div className="ready-body">
          {src ? <video src={src} controls autoPlay playsInline /> : <button onClick={watch} disabled={state === 'Loading the video'}>{state === 'Loading the video' ? state : 'Watch it first'}</button>}
          {state && state !== 'Loading the video' && <p className="error" role="alert">{state}</p>}
          <UploadForm id={video.id} channel={channel} onUploaded={onUploaded} onRefresh={onRefresh} title={video.title} description={video.description} tags={video.tags} getVideo={getVideo} getThumb={() => readyFile(video.thumb, 'image/jpeg')} />
          <PostYourself video={video} getVideo={getVideo} />
        </div>
      )}
    </li>
  );
}

export function ReadyVideos() {
  const [list, setList] = useState(null), [error, setError] = useState(''), [open, setOpen] = useState('');
  useEffect(() => { readyVideos().then(setList).catch((e) => setError(e instanceof TypeError ? 'Could not load the finished videos. Check your connection and refresh the page.' : e.message)); }, []);
  const [channel, setChannel] = useState(lastChannel), [checking, setChecking] = useState(false), [channelError, setChannelError] = useState('');
  // Our own upright cover when the video came from this app, otherwise YouTube's picture.
  const coverOf = (v) => { const own = list?.find((r) => saved(r.id)?.id === v.id || r.title.trim() === v.title.trim()); return own ? fileUrl(own.thumb) : v.thumb; };
  const keepChannel = (c) => { setChannel(c); try { localStorage.setItem(CHANNEL, JSON.stringify(c)); } catch { /* storage is full; the list still shows */ } };
  const refresh = async () => {
    let failed = '';
    setChecking(true); setChannelError('');
    try { keepChannel(await channelVideos()); }
    catch (e) { failed = e.message; setChannelError(failed); }
    setChecking(false); return failed; // the upload form shows it too
  };
  useEffect(() => { if (CLIENT_ID) loadGoogle().catch(() => {}); }, []);
  return (<>
    <section className="ready-section" aria-labelledby="ready-title">
      <h2 id="ready-title">Finished videos</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {!list && !error && <p className="note" role="status">Loading</p>}
      {list?.length === 0 && <p className="note">No finished videos yet.</p>}
      <ul className="covers">{list?.slice(0, SHOWN).map((v) => <ReadyVideo key={v.id} video={v} open={open === v.id} onToggle={() => setOpen(open === v.id ? '' : v.id)}
        channel={channel} onRefresh={refresh} onUploaded={() => { if (canRead()) refresh(); }} />)}</ul>
    </section>
    {CLIENT_ID && <YouTubeList channel={channel} busy={checking} error={channelError} onRefresh={refresh} coverOf={coverOf} />}
    {CLIENT_ID && <Results coverOf={coverOf} onChannel={keepChannel} />}
  </>);
}
