import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SCENES, W, H, pickScene } from './scenes.js';
import { CHARACTERS } from './script.js';
import { buildTimeline, drawFrame } from './timeline.js';
import { audioContext, audioKey, cached, mixdown, narrate } from './audio.js';
import { exportVideo } from './exportVideo.js';
import { loadImage, loadedImage, readUpload, searchPhotos } from './photos.js';
import { ReadyVideos, UploadForm } from './Upload.jsx';
import { VOICES, loadProject, newScene, saveProject } from './project.js';

const clockText = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function SceneThumb({ scene }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current.getContext('2d');
    c.setTransform(108 / W, 0, 0, 108 / W, 0, -22); c.save(); SCENES[scene].draw(c, 2.6, 0.5); c.restore();
  }, [scene]);
  return <canvas ref={ref} width="108" height="132" className="thumb" aria-hidden="true" />;
}

function PhotoPicker({ scene, onPick, onClose }) {
  const [query, setQuery] = useState('');
  const [found, setFound] = useState(null);
  const [state, setState] = useState('');
  const pick = async (get) => {
    setState('Loading the photo');
    try { const photo = await get(); await loadImage(photo); onPick(photo); onClose(); } catch (e) { setState(e.message); }
  };
  const search = async (e) => {
    e.preventDefault(); if (!query.trim()) return;
    setState('Searching'); setFound(null);
    try { const list = await searchPhotos(query.trim()); setFound(list); setState(list.length ? '' : 'No free photos found. Try a simpler English word.'); }
    catch (err) { setState(err instanceof TypeError ? 'Could not reach the photo library. Check your connection.' : err.message); }
  };
  return (
    <div className="picker">
      <form className="row" onSubmit={search}>
        <input value={query} aria-label="Search free photos" placeholder="Search in English, such as coins" onChange={(e) => setQuery(e.target.value)} />
        <button>Search</button>
      </form>
      <label>Or use your own photo<input type="file" accept="image/*" onChange={(e) => e.target.files[0] && pick(() => readUpload(e.target.files[0]))} /></label>
      {state && <p className="note" role="status">{state}</p>}
      {found?.length > 0 && <div className="photos">{found.map((p) => (
        <button key={p.page} title={`${p.title}, ${p.license}`} aria-label={p.title} onClick={() => pick(async () => p)}><img src={p.url} alt="" loading="lazy" /></button>
      ))}</div>}
      <div className="row">
        {scene.photo && <button onClick={() => { onPick(undefined); onClose(); }}>Remove photo</button>}
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

function SceneRow({ scene, index, count, start, locked, onChange, onMove, onRemove, onShow }) {
  const [picking, setPicking] = useState(false);
  return (
    <li className="scene">
      <button className="thumb-button" onClick={onShow} aria-label={`Show scene ${index + 1} in the preview`}>
        {scene.photo ? <img className="thumb" src={scene.photo.url} alt="" /> : <SceneThumb scene={scene.scene} />}<span>{start == null ? '–' : clockText(start)}</span>
      </button>
      <fieldset className="fields" disabled={locked}>
        <textarea lang="th" rows={3} maxLength={600} value={scene.text} aria-label={`Scene ${index + 1} narration`} placeholder="พิมพ์บทพูดของฉากนี้"
          onChange={(e) => onChange({ text: e.target.value, ...(scene.auto ? { scene: pickScene(e.target.value) } : {}) })} />
        <div className="scene-options">
          <label>Animation
            <select value={scene.auto ? 'auto' : scene.scene}
              onChange={(e) => onChange(e.target.value === 'auto' ? { auto: true, scene: pickScene(scene.text) } : { auto: false, scene: e.target.value })}>
              <option value="auto">Auto ({SCENES[scene.auto ? scene.scene : pickScene(scene.text)].name})</option>
              {Object.entries(SCENES).map(([id, s]) => <option key={id} value={id}>{s.name}</option>)}
            </select>
          </label>
          <label>Big text (optional)
            <input lang="th" value={scene.big} maxLength={120} onChange={(e) => onChange({ big: e.target.value })} />
          </label>
        </div>
        <div className="scene-actions">
          <button onClick={() => setPicking(!picking)}>{scene.photo ? 'Change photo' : 'Use a photo'}</button>
          <button disabled={index === 0} onClick={() => onMove(-1)}>Move up</button>
          <button disabled={index === count - 1} onClick={() => onMove(1)}>Move down</button>
          <button disabled={count === 1} onClick={onRemove}>Delete</button>
        </div>
        {picking && <PhotoPicker scene={scene} onPick={(photo) => onChange({ photo })} onClose={() => setPicking(false)} />}
      </fieldset>
    </li>
  );
}

export default function App() {
  const [project, setProject] = useState(loadProject);
  const [revision, setRevision] = useState(0); // bumps when new narration arrives
  const [busy, setBusy] = useState(null); // { kind: 'voice' | 'export', done: 0..1 }
  const [error, setError] = useState('');
  const [password, setPassword] = useState(() => localStorage.getItem('app-password') || '');
  const [askPassword, setAskPassword] = useState(false);
  const [paste, setPaste] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [result, setResult] = useState(null);
  const canvas = useRef(null), sources = useRef([]), abort = useRef(null), timeRef = useRef(0), mix = useRef(null), latest = useRef(null);

  const [unsaved, setUnsaved] = useState(false);
  useEffect(() => setUnsaved(!saveProject(project)), [project]);
  // Photos chosen on an earlier visit need loading again.
  const photoUrls = project.scenes.map((s) => s.photo?.url).filter(Boolean).join('\n');
  useEffect(() => {
    const todo = project.scenes.map((s) => s.photo).filter((p) => p && !loadedImage(p.url));
    if (todo.length) Promise.all(todo.map(loadImage)).catch((e) => setError(e.message)).finally(() => setRevision((r) => r + 1));
  }, [photoUrls]);
  const timeline = useMemo(() => {
    const voices = {};
    for (const s of project.scenes) { const n = cached(audioKey(s, project)); if (n) voices[s.id] = n; }
    return buildTimeline(project, voices, loadedImage);
  }, [project, revision]);
  const photosReady = timeline.items.every((s) => !s.photo || s.image);
  const missing = timeline.items.filter((s) => !s.buffer).length;

  const paint = useCallback((t) => {
    const c = canvas.current?.getContext('2d', { alpha: false }); if (!c) return;
    c.setTransform(canvas.current.width / W, 0, 0, canvas.current.height / H, 0, 0); drawFrame(c, timeline, t);
  }, [timeline]);

  const stop = useCallback(() => { sources.current.forEach((s) => { try { s.stop(); } catch { /* already ended */ } }); sources.current = []; setPlaying(false); }, []);
  const seek = (t) => { stop(); timeRef.current = t; setTime(t); paint(t); };

  // Any edit stops playback and makes the last export out of date.
  useEffect(() => { stop(); mix.current = null; latest.current = null; setResult(null); const t = Math.min(timeRef.current, timeline.duration); timeRef.current = t; setTime(t); }, [timeline, stop]);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);
  useEffect(() => { Promise.all([document.fonts.load('700 90px Kanit', 'กA'), document.fonts.load('700 90px Mali', 'กา')]).then(() => paint(timeRef.current)); }, [paint]);

  useEffect(() => {
    if (!playing) return;
    const ctx = audioContext(), from = timeRef.current, t0 = ctx.currentTime + 0.05;
    let raf;
    const src = ctx.createBufferSource(); src.buffer = mix.current; src.connect(ctx.destination);
    src.start(t0, Math.min(from, mix.current.duration)); sources.current = [src];
    const loop = () => {
      const t = Math.max(from, from + ctx.currentTime - t0);
      if (t >= timeline.duration) { timeRef.current = 0; setTime(0); paint(0); stop(); return; }
      timeRef.current = t; setTime(t); paint(t); raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, timeline, paint, stop]);

  const editScene = (id, change) => setProject((p) => ({ ...p, scenes: p.scenes.map((s) => (s.id === id ? { ...s, ...change } : s)) }));
  const move = (i, d) => setProject((p) => { const scenes = [...p.scenes]; [scenes[i], scenes[i + d]] = [scenes[i + d], scenes[i]]; return { ...p, scenes }; });

  async function makeNarration() {
    setError(''); stop();
    const todo = timeline.items.filter((s) => !s.buffer);
    let done = 0; setBusy({ kind: 'voice', done: 0 });
    try {
      for (const s of todo) { await narrate(s, project, password); setBusy({ kind: 'voice', done: ++done / todo.length }); }
      setAskPassword(false);
    } catch (e) { if (e.status === 401) setAskPassword(true); setError(e.message); }
    setRevision((r) => r + 1); setBusy(null);
  }

  async function makeVideo() {
    setError(''); stop(); abort.current = new AbortController(); setBusy({ kind: 'export', done: 0 });
    try {
      const { blob, ext } = await exportVideo(timeline, { sound: project, signal: abort.current.signal, onProgress: (done) => setBusy({ kind: 'export', done }) });
      const name = `${project.title.trim().replace(/[\\/:*?"<>|]/g, '') || 'short'}.${ext}`;
      setResult({ blob, url: URL.createObjectURL(blob), name, size: blob.size });
    } catch (e) { if (e.name !== 'AbortError') setError(e.message); }
    setBusy(null);
  }

  const togglePlay = async () => {
    if (playing) return stop();
    await audioContext().resume();
    const wanted = timeline; latest.current = timeline;
    const sound = mix.current || await mixdown(timeline, project);
    if (latest.current !== wanted) return; // edited while the sound was being mixed
    mix.current = sound; setPlaying(true);
  };
  const percent = busy ? Math.round(busy.done * 100) : 0;

  return (
    <div className="app">
      <ReadyVideos />
      <main>
        <header>
          <h1>Thai Shorts Maker</h1>
          <label className="title-field">Video title
            <input lang="th" value={project.title} disabled={!!busy} onChange={(e) => setProject({ ...project, title: e.target.value })} />
          </label>
          <div className="settings">
            <label>Voice
              <select value={project.voice} disabled={!!busy} onChange={(e) => setProject({ ...project, voice: e.target.value })}>
                {VOICES.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            <label>Speed
              <select value={project.rate} disabled={!!busy} onChange={(e) => setProject({ ...project, rate: Number(e.target.value) })}>
                <option value={0.9}>Slow</option><option value={1}>Normal</option><option value={1.1}>Lively</option><option value={1.25}>Fast</option>
              </select>
            </label>
            <button disabled={!!busy} onClick={() => setPaste(paste === null ? '' : null)}>Paste a full script</button>
          </div>
          <div className="settings checks">
            {[['music', 'Background music'], ['effects', 'Sound effects']].map(([k, name]) => (
              <label key={k}><input type="checkbox" checked={project[k]} disabled={!!busy} onChange={(e) => setProject({ ...project, [k]: e.target.checked })} />{name}</label>
            ))}
          </div>
        </header>

        {paste !== null && (
          <section className="paste">
            <label>One line becomes one scene. This replaces the scenes below.
              <textarea lang="th" rows={7} value={paste} autoFocus onChange={(e) => setPaste(e.target.value)} />
            </label>
            <div className="row">
              <button className="primary" disabled={!paste.trim() || !!busy} onClick={() => {
                setProject({ ...project, scenes: paste.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => newScene(l)) }); setPaste(null);
              }}>Replace scenes</button>
              <button onClick={() => setPaste(null)}>Cancel</button>
            </div>
          </section>
        )}

        <p className="note tips">Type // for a pause between sentences. For a character's voice, write {'{ชาย: สวัสดีครับ}'}. Characters: {Object.keys(CHARACTERS).join(', ')}.</p>
        <ol className="scenes">
          {project.scenes.map((s, i) => {
            const item = timeline.items.find((x) => x.id === s.id);
            return <SceneRow key={s.id} scene={s} index={i} count={project.scenes.length} start={item?.at} locked={!!busy}
              onChange={(c) => editScene(s.id, c)} onMove={(d) => move(i, d)} onShow={() => item && !busy && seek(item.at + Math.min(1.2, item.duration / 2))}
              onRemove={() => setProject((p) => ({ ...p, scenes: p.scenes.filter((x) => x.id !== s.id) }))} />;
          })}
        </ol>
        <button className="add" disabled={!!busy} onClick={() => setProject((p) => ({ ...p, scenes: [...p.scenes, newScene()] }))}>Add a scene</button>
      </main>

      <aside>
        <canvas ref={canvas} width="540" height="960" className="screen" aria-label="Video preview" />
        <div className="player">
          <button onClick={togglePlay} disabled={!!busy || !timeline.items.length}>{playing ? 'Pause' : 'Play'}</button>
          <input type="range" min="0" max={timeline.duration || 1} step="0.05" value={time} disabled={!!busy} aria-label="Position" onChange={(e) => seek(Number(e.target.value))} />
          <span>{clockText(time)} / {clockText(timeline.duration)}</span>
        </div>
        {timeline.duration > 180 && <p className="note">This is over 3 minutes, so YouTube will not treat it as a Short.</p>}
        {unsaved && <p className="error" role="alert">There is no room left to save this project in the browser. Remove some of your own photos, or it will be lost when you close this tab.</p>}
        {askPassword && (
          <label>App password
            <input type="password" value={password} onChange={(e) => { setPassword(e.target.value); localStorage.setItem('app-password', e.target.value); }} />
          </label>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        {busy ? (
          <div className="progress" role="status">
            <span>{busy.kind === 'voice' ? 'Recording narration' : 'Making the video. Keep this tab open.'} {percent}%</span>
            <progress max="100" value={percent} />
            {busy.kind === 'export' && <button onClick={() => abort.current.abort()}>Cancel</button>}
          </div>
        ) : missing || !timeline.items.length ? (
          <button className="primary big" disabled={!timeline.items.length} onClick={makeNarration}>Record narration{missing ? ` (${missing} ${missing === 1 ? 'scene' : 'scenes'})` : ''}</button>
        ) : result ? (
          <>
            <UploadForm key={result.url} title={project.title} getVideo={async () => result.blob} />
            <a className="big save" href={result.url} download={result.name}>Download video ({(result.size / 1e6).toFixed(1)} MB)</a>
          </>
        ) : <button className="primary big" disabled={!photosReady} onClick={makeVideo}>Make video</button>}
      </aside>
    </div>
  );
}
