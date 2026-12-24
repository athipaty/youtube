import { useEffect, useRef, useState } from 'react';
import { fileUrl, readyFile } from './youtube.js';
import { APP_ID, connectPages, loadFacebook, postVideo, waitReady } from './facebook.js';

const KEY = 'facebook-posts', PAGE = 'facebook-page', DAY = 864e5, SOON = 15 * 60e3;
const posts = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const forInput = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60e3).toISOString().slice(0, 16);
const show = (d, zone) => d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: zone });
let known = null; // the Pages, kept while this page stays open

// youtubeAt is the time planned on YouTube, offered so both go out together.
export function FacebookForm({ video, youtubeAt }) {
  const title = video.title.replace(/\s*#shorts\b/i, '').trim();
  const [text, setText] = useState(`${title}\n\n${video.description}`);
  const [pages, setPages] = useState(known), [pageId, setPageId] = useState(() => localStorage.getItem(PAGE) || '');
  const page = pages?.find((p) => p.id === pageId) || (pages?.length === 1 ? pages[0] : null);
  const later = youtubeAt > Date.now() + SOON;
  const [planned, setPlanned] = useState(later);
  const [when, setWhen] = useState(() => forInput(new Date(later ? youtubeAt : Date.now() + DAY)));
  const [state, setState] = useState(''), [error, setError] = useState(''), [sent, setSent] = useState(() => posts()[video.id] || null);
  const working = useRef(false);
  useEffect(() => { loadFacebook().catch(() => {}); }, []);
  const at = planned && when ? new Date(when) : null;
  const wrong = !text.trim() ? 'Write some text first.' : planned && !at ? 'Choose a date and time.' : at && at < Date.now() + SOON ? 'Choose a time at least 15 minutes from now.'
    : at && at > Date.now() + 175 * DAY ? 'Facebook can only schedule about 6 months ahead.' : '';

  const run = async (job) => {
    if (working.current) return;
    working.current = true; setError('');
    try { await job(); } catch (e) { setError(e.message); if (e.code === 190) { known = null; setPages(null); } }
    setState(''); working.current = false;
  };
  const connect = () => run(async () => { setState('Waiting for Facebook sign-in'); known = await connectPages(); setPages(known); });
  const choose = (id) => { setPageId(id); try { localStorage.setItem(PAGE, id); } catch { /* only the memory of the choice is lost */ } };
  const post = () => run(async () => {
    setState('Sending it to Facebook');
    const cover = await readyFile(video.thumb, 'image/jpeg').catch(() => null);
    const id = await postVideo({ page, url: fileUrl(video.file), cover, title, text, at });
    const keep = (more) => { const p = { id, at: at?.getTime(), page: page.name, ...more }; setSent(p); try { localStorage.setItem(KEY, JSON.stringify({ ...posts(), [video.id]: p })); } catch { /* storage is full */ } };
    keep(); setState('Facebook is preparing the video');
    if (await waitReady(id, page) === 'error') { keep({ failed: true }); throw new Error('Facebook could not process this video. Check your Page, then try again.'); }
  });

  return (
    <div className="upload facebook">
      <h3>Facebook Page</h3>
      {error && <p className="error" role="alert">{error}</p>}
      {sent && !sent.failed && <p className="done" role="status">{sent.at > Date.now() ? `Sent to ${sent.page}. Facebook will post it on ${show(new Date(sent.at))}.` : `Sent to ${sent.page}.`}</p>}
      {state ? <div className="progress" role="status"><span>{state}</span><progress /></div>
        : !pages ? <button onClick={connect}>Connect Facebook</button>
        : <>
          {pages.length > 1 && <label>Page<select value={page?.id || ''} onChange={(e) => choose(e.target.value)}><option value="" disabled>Choose a Page</option>{pages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}
          <label>Text<textarea lang="th" rows={5} value={text} onChange={(e) => setText(e.target.value)} /></label>
          <label>When to post<select value={planned ? 'time' : 'now'} onChange={(e) => setPlanned(e.target.value === 'time')}><option value="now">Post now, everyone can see it</option><option value="time">Post automatically at a set time</option></select></label>
          {planned && <label>Date and time<input type="datetime-local" value={when} min={forInput(new Date(Date.now() + SOON))} onChange={(e) => setWhen(e.target.value)} /></label>}
          {at && !wrong && show(at) !== show(at, 'Asia/Bangkok') && <p className="note">In Thailand: {show(at, 'Asia/Bangkok')}</p>}
          {wrong && <p className="note" role="status">{wrong}</p>}
          <button className="primary big" disabled={!page || !!wrong} onClick={() => (!sent || sent.failed || window.confirm('Post a second copy to your Page?')) && post()}>{sent && !sent.failed ? 'Post again' : planned ? 'Schedule on' : 'Post to'} {page && !(sent && !sent.failed) ? page.name : sent && !sent.failed ? '' : 'Facebook'}</button>
        </>}
    </div>
  );
}
export const HAS_FACEBOOK = !!APP_ID;
