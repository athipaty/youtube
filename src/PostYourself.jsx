import { useState } from 'react';
import { readyFile } from './youtube.js';

// A video that was not made here has only its text from YouTube, so there is nothing to save.
// Everything needed to post the video by hand, for example on a Facebook Page.
export function PostYourself({ video, getVideo = (onProgress) => readyFile(video.file, 'video/mp4', onProgress) }) {
  const [busy, setBusy] = useState(''), [done, setDone] = useState(''), [error, setError] = useState(''), [part, setPart] = useState(0);
  const run = async (what, job) => {
    setBusy(what); setDone(''); setError(''); setPart(0);
    try { await job(); setDone(what); } catch (e) { setError(e.message); }
    setBusy('');
  };
  const copy = (what, text) => run(what, () => navigator.clipboard.writeText(text).catch(() => { throw new Error('Your browser did not allow copying. Copy it from the boxes above.'); }));
  const save = (what, get, ending) => run(what, async () => {
    const url = URL.createObjectURL(await get((p) => setPart(Math.floor(p * 100)))), a = document.createElement('a');
    a.href = url; a.download = `${video.id}.${ending}`; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60e3);
  });
  const text = (what, idle, working, finished) => (busy === what ? working : done === what ? finished : idle);
  return (
    <div className="post-yourself">
      <h3>Post it yourself</h3>
      <button disabled={!!busy} onClick={() => copy('title', video.title.replace(/\s*#shorts\b/i, '').trim())}>{text('title', 'Copy title', 'Copying', 'Title copied')}</button>
      <button disabled={!!busy || !video.description} onClick={() => copy('description', video.description)}>{text('description', 'Copy description', 'Copying', 'Description copied')}</button>
      {video.file && <button className={busy === 'video' ? 'filling' : ''} style={{ '--done': `${part}%` }} disabled={!!busy} onClick={() => save('video', getVideo, 'mp4')}>{text('video', 'Save video', part ? `Saving ${part}%` : 'Saving', 'Video saved')}</button>}
      {video.thumb && <button disabled={!!busy} onClick={() => save('thumbnail', () => readyFile(video.thumb, 'image/jpeg'), 'jpg')}>{text('thumbnail', 'Save thumbnail', 'Saving', 'Thumbnail saved')}</button>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
