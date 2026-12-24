import { useEffect, useRef, useState } from 'react';
import { CLIENT_ID, fileUrl, loadGoogle, readyFile, readyVideos, setThumbnail, signIn, studioUrl, uploadVideo } from './youtube.js';

const KEY = 'youtube-uploads';
const uploads = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const remember = (key, id) => { try { localStorage.setItem(KEY, JSON.stringify({ ...uploads(), [key]: id })); } catch { /* storage is full; the link still shows until the page closes */ } };
const bytes = (s) => new TextEncoder().encode(s).length;

// Title, description and the upload button for one video. getVideo and getThumb load the files when needed.
export function UploadForm({ id: key, title: firstTitle, description: firstText = '', tags, getVideo, getThumb }) {
  const [title, setTitle] = useState(firstTitle), [description, setDescription] = useState(firstText);
  const [state, setState] = useState(null); // { text, done }
  const [error, setError] = useState(''), [warning, setWarning] = useState('');
  const [videoId, setVideoId] = useState(() => (key && uploads()[key]) || '');
  const working = useRef(false);
  useEffect(() => { if (CLIENT_ID) loadGoogle().catch(() => {}); }, []);
  useEffect(() => {
    if (!state) return;
    const warn = (e) => e.preventDefault(); window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [state]);

  const wrong = !title.trim() ? 'Write a title first.' : [...title].length > 100 ? 'The title is over 100 characters. Make it shorter.'
    : bytes(description) > 5000 ? 'The description is too long. Make it shorter.' : /[<>]/.test(title + description) ? 'YouTube does not allow < or > in the text.' : '';

  async function upload() {
    if (working.current) return;
    working.current = true; setError(''); setWarning(''); setState({ text: 'Waiting for Google sign-in' });
    try {
      const access = await signIn();
      setState({ text: 'Getting the video ready' });
      const blob = await getVideo();
      const id = await uploadVideo({ blob, title: title.trim(), description, tags, access, onProgress: (done) => setState({ text: 'Uploading to YouTube. Keep this page open.', done }) });
      setVideoId(id); if (key) remember(key, id);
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
      {wrong && <p className="note" role="status">{wrong}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {state ? (
        <div className="progress" role="status"><span>{state.text}{state.done != null && ` ${Math.round(state.done * 100)}%`}</span><progress max="100" value={state.done == null ? undefined : state.done * 100} /></div>
      ) : videoId ? (
        <>
          <p className="done" role="status">Uploaded as private. Listen to it once, then set it to Public.</p>
          {warning && <p className="note">{warning}</p>}
          <a className="primary big" href={studioUrl(videoId)} target="_blank" rel="noreferrer">Open in YouTube Studio</a>
          <button className="quiet" disabled={!!wrong} onClick={() => window.confirm('Upload a second copy to your channel?') && upload()}>Upload again</button>
        </>
      ) : (
        <>
          <button className="primary big" disabled={!!wrong || !CLIENT_ID} onClick={upload}>Upload to YouTube</button>
          <p className="note">{CLIENT_ID ? 'It arrives as private and marked "not made for kids".' : 'Uploading turns on once the Google client ID is added.'}</p>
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
        <span><strong lang="th">{video.name}</strong><small>{video.length}{uploads()[video.id] ? ', uploaded' : ''}</small></span>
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
