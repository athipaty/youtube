import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SCENES, W, H, pickScene } from './scenes.js';
import { buildTimeline, drawFrame } from './timeline.js';
import { audioContext, audioKey, cached, narrate } from './audio.js';
import { exportVideo } from './exportVideo.js';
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

function SceneRow({ scene, index, count, start, locked, onChange, onMove, onRemove, onShow }) {
  return (
    <li className="scene">
      <button className="thumb-button" onClick={onShow} aria-label={`Show scene ${index + 1} in the preview`}>
        <SceneThumb scene={scene.scene} /><span>{start == null ? '–' : clockText(start)}</span>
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
            <input lang="th" value={scene.big} maxLength={40} onChange={(e) => onChange({ big: e.target.value })} />
          </label>
        </div>
        <div className="scene-actions">
          <button disabled={index === 0} onClick={() => onMove(-1)}>Move up</button>
          <button disabled={index === count - 1} onClick={() => onMove(1)}>Move down</button>
          <button disabled={count === 1} onClick={onRemove}>Delete</button>
        </div>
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
  const canvas = useRef(null), sources = useRef([]), abort = useRef(null), timeRef = useRef(0);

  useEffect(() => saveProject(project), [project]);
  const timeline = useMemo(() => {
    const voices = {};
    for (const s of project.scenes) { const n = cached(audioKey(s, project)); if (n) voices[s.id] = n; }
    return buildTimeline(project, voices);
  }, [project, revision]);
  const missing = timeline.items.filter((s) => !s.buffer).length;

  const paint = useCallback((t) => {
    const c = canvas.current?.getContext('2d', { alpha: false }); if (!c) return;
    c.setTransform(canvas.current.width / W, 0, 0, canvas.current.height / H, 0, 0); drawFrame(c, timeline, t);
  }, [timeline]);

  const stop = useCallback(() => { sources.current.forEach((s) => { try { s.stop(); } catch { /* already ended */ } }); sources.current = []; setPlaying(false); }, []);
  const seek = (t) => { stop(); timeRef.current = t; setTime(t); paint(t); };

  // Any edit stops playback and makes the last export out of date.
  useEffect(() => { stop(); setResult(null); const t = Math.min(timeRef.current, timeline.duration); timeRef.current = t; setTime(t); }, [timeline, stop]);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);
  useEffect(() => { document.fonts.load('700 90px Kanit', 'กA').then(() => paint(timeRef.current)); }, [paint]);

  useEffect(() => {
    if (!playing) return;
    const ctx = audioContext(), from = timeRef.current, t0 = ctx.currentTime + 0.05;
    let raf;
    sources.current = timeline.items.filter((s) => s.buffer && s.at + s.buffer.duration > from).map((s) => {
      const src = ctx.createBufferSource(); src.buffer = s.buffer; src.connect(ctx.destination);
      src.start(t0 + Math.max(0, s.at - from), Math.max(0, from - s.at)); return src;
    });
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
      const { blob, ext } = await exportVideo(timeline, { signal: abort.current.signal, onProgress: (done) => setBusy({ kind: 'export', done }) });
      const name = `${project.title.trim().replace(/[\\/:*?"<>|]/g, '') || 'short'}.${ext}`;
      setResult({ url: URL.createObjectURL(blob), name, size: blob.size });
    } catch (e) { if (e.name !== 'AbortError') setError(e.message); }
    setBusy(null);
  }

  const togglePlay = async () => { if (playing) return stop(); await audioContext().resume(); setPlaying(true); };
  const percent = busy ? Math.round(busy.done * 100) : 0;

  return (
    <div className="app">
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
          <a className="primary big" href={result.url} download={result.name}>Download video ({(result.size / 1e6).toFixed(1)} MB)</a>
        ) : <button className="primary big" onClick={makeVideo}>Make video</button>}
      </aside>
    </div>
  );
}
