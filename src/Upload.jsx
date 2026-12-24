import { useEffect, useRef, useState } from 'react';
import { CLIENT_ID, fileUrl, loadGoogle, readyFile, readyVideos, setThumbnail, signIn, studioUrl, uploadVideo } from './youtube.js';

const KEY = 'youtube-uploads';
const uploads = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const remember = (key, id, at) => { try { localStorage.setItem(KEY, JSON.stringify({ ...uploads(), [key]: { id, at: at?.getTime() } })); } catch { /* storage is full; the link still shows until the page closes */ } };
const saved = (key) => { const u = key && uploads()[key]; return typeof u === 'string' ? { id: u } : u || null; }; // older entries are only an id

const DAY = 864e5, SOON = 15 * 60e3;
const forInput = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60e3).toISOString().slice(0, 16);
const show = (d, zone) => d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: zone });
// One video a day: the day after the last one planned, at the same time. The first is tomorrow at 18:00.
function nextTime() {
  const last = Math.max(0, ...Object.keys(uploads()).map((k) => saved(k)?.at || 0));
  const d = new Date(last > Date.now() ? last : Date.now()); d.setDate(d.getDate() + 1); if (last <= Date.now()) d.setHours(18, 0, 0, 0);
  return forInput(d);
}
const bytes = (s) => new TextEncoder().encode(s).length;

// Title, description and the upload button for one video. getVideo and getThumb load the files when needed.
export function UploadForm({ id: key, title: firstTitle, description: firstText = '', tags, getVideo, getThumb }) {
  const [title, setTitle] = useState(firstTitle), [description, setDescription] = useState(firstText);
  const [state, setState] = useState(null); // { text, done }
  const [error, setError] = useState(''), [warning, setWarning] = useState('');
  const [sent, setSent] = useState(() => saved(key)); // { id, at }
  const [planned, setPlanned] = useState(false), [when, setWhen] = useState('');
  const publishAt = planned && when ? new Date(when) : null;
  const working = useRef(false);
  useEffect(() => { if (CLIENT_ID) loadGoogle().catch(() => {}); }, []);
  useEffect(() => {
    if (!state) return;
    const warn = (e) => e.preventDefault(); window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [state]);

  const wrong = !title.trim() ? 'Write a title first.' : [...title].length > 100 ? 'The title is over 100 characters. Make it shorter.'
    : bytes(description) > 5000 ? 'The description is too long. Make it shorter.' : /[<>]/.test(title + description) ? 'YouTube does not allow < or > in the text.'
    : planned && !publishAt ? 'Choose a date and time.' : publishAt && publishAt < Date.now() + SOON ? 'Choose a time at least 15 minutes from now.' : publishAt && publishAt > Date.now() + 365 * DAY ? 'Choose a date within one year.' : '';

  async function upload() {
    if (working.current) return;
    working.current = true; setError(''); setWarning(''); setState({ text: 'Waiting for Google sign-in' });
    try {
      const access = await signIn();
      setState({ text: 'Getting the video ready' });
      const blob = await getVideo();
      const id = await uploadVideo({ blob, title: title.trim(), description, tags, publishAt, access, onProgress: (done) => setState({ text: 'Uploading to YouTube. Keep this page open.', done }) });
      setSent({ id, at: publishAt?.getTime() }); if (key) remember(key, id, publishAt);
      if (getThumb) {
        setState({ text: 'Adding the cover picture' });
        try { await setThumbnail(id, await getThumb(), access); }
        catch { setWarning('The video is uploaded, but YouTube did not take the cover picture. You can choose it in YouTube Studio.'); }
      }
    } catch (e) { setError(e.message); }
    setState(null); working.current = false;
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
      {publishAt && !wrong && show(publishAt) !== show(publishAt, 'Asia/Bangkok') && <p className="note">In Thailand: {show(publishAt, 'Asia/Bangkok')}</p>}
      {wrong && <p className="note" role="status">{wrong}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {state ? (
        <div className="progress" role="status"><span>{state.text}{state.done != null && ` ${Math.round(state.done * 100)}%`}</span><progress max="100" value={state.done == null ? undefined : state.done * 100} /></div>
      ) : sent ? (
        <>
          <p className="done" role="status">{!sent.at ? 'Uploaded as private. Listen to it once, then set it to Public.' : sent.at > Date.now() ? `Uploaded. YouTube will publish it on ${show(new Date(sent.at))}.` : `Uploaded. It was set to publish on ${show(new Date(sent.at))}.`}</p>
          {warning && <p className="note">{warning}</p>}
          <a className="primary big" href={studioUrl(sent.id)} target="_blank" rel="noreferrer">Open in YouTube Studio</a>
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

function ReadyVideo({ video, open, onToggle }) {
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
      <button className="ready-head" aria-expanded={open} onClick={onToggle}>
        <img src={fileUrl(video.thumb)} alt="" width="72" height="128" loading="lazy" />
        <span><strong lang="th">{video.name}</strong><small>{video.length}{saved(video.id) ? (saved(video.id).at > Date.now() ? `, scheduled for ${show(new Date(saved(video.id).at))}` : ', uploaded') : ''}</small></span>
      </button>
      {open && (
        <div className="ready-body">
          {src ? <video src={src} controls autoPlay playsInline /> : <button onClick={watch} disabled={state === 'Loading the video'}>{state === 'Loading the video' ? state : 'Watch it first'}</button>}
          {state && state !== 'Loading the video' && <p className="error" role="alert">{state}</p>}
          <UploadForm id={video.id} title={video.title} description={video.description} tags={video.tags} getVideo={getVideo} getThumb={() => readyFile(video.thumb, 'image/jpeg')} />
        </div>
      )}
    </li>
  );
}

export function ReadyVideos() {
  const [list, setList] = useState(null), [error, setError] = useState(''), [open, setOpen] = useState('');
  useEffect(() => { readyVideos().then(setList).catch((e) => setError(e instanceof TypeError ? 'Could not load the finished videos. Check your connection and refresh the page.' : e.message)); }, []);
  return (
    <section className="ready-section" aria-labelledby="ready-title">
      <h2 id="ready-title">Finished videos</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {!list && !error && <p className="note" role="status">Loading</p>}
      {list?.length === 0 && <p className="note">No finished videos yet.</p>}
      <ul>{list?.map((v) => <ReadyVideo key={v.id} video={v} open={open === v.id} onToggle={() => setOpen(open === v.id ? '' : v.id)} />)}</ul>
    </section>
  );
}
