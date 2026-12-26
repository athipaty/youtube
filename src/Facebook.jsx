import { useEffect, useState } from 'react';
import { choosePage, connect, loadFacebook, saveAppId, scheduleOnPage, useFacebook } from './facebook.js';

export const NO_LINK = 'Facebook did not take the Shopee link, so the video went without it.';
export const PLANNER = 'https://business.facebook.com/latest/content_calendar';
const SOON = 15 * 60e3, LONGEST = 180 * 864e5;

// Connects the Page: the App ID once, then one Facebook window, then the Page when there are several.
export function ConnectFacebook({ setUp }) {
  const { appId, page, pages } = useFacebook(), [text, setText] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  useEffect(() => { loadFacebook().catch(() => {}); }, [appId]);
  if (!appId && !setUp) return null;
  const go = async () => { setBusy(true); setError(''); try { await connect(); } catch (e) { setError(e.message); } setBusy(false); };
  const keep = () => {
    const id = text.replace(/\s/g, ''); if (!/^\d{8,}$/.test(id)) return setError('The App ID is only numbers. Copy it from the top of your app on developers.facebook.com. Do not paste the App secret.');
    try { saveAppId(id); setError(''); } catch { setError('This browser could not save it. Its storage may be full or turned off.'); }
  };
  return (<>
    {!appId ? <><label>Your Meta App ID, only once<input inputMode="numeric" value={text} onChange={(e) => setText(e.target.value)} /></label><button disabled={!text.trim()} onClick={keep}>Save App ID</button></>
      : !pages.length ? <button disabled={busy} onClick={go}>{busy ? 'Waiting for Facebook' : setUp ? 'Connect Facebook' : 'Connect Facebook to schedule there too'}</button>
        : pages.length > 1 && <label>Facebook Page<select value={page?.id || ''} onChange={(e) => choosePage(e.target.value)}><option value="" disabled>Choose a Page</option>{pages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}
    {error && <p className="error" role="alert">{error}</p>}
  </>);
}

// Schedules one video from the Facebook panel. onSent gets { planned, id } and whether the affiliate link went along.
export function SendToFacebook({ video, at, sent, getVideo, getThumb, onSent }) {
  const { page } = useFacebook(), [busy, setBusy] = useState(false), [error, setError] = useState(''), [bare, setBare] = useState(false);
  const right = at >= Date.now() + SOON && at < Date.now() + LONGEST;
  const send = async () => {
    if (sent && !window.confirm('This video was already sent to Facebook. Send a second copy?')) return;
    setBusy(true); setError(''); setBare(false);
    try { const { id, linked } = await scheduleOnPage({ ...video, at, getVideo, getThumb }); setBare(!!video.link && !linked); onSent({ planned: at, id }, linked); } catch (e) { setError(e.message); }
    setBusy(false);
  };
  return (
    <div className="product" role="group" aria-label="Facebook Page">
      {sent && <p className="done" role="status">Sent to Facebook. <a href={PLANNER} target="_blank" rel="noreferrer">See or change it in Meta Business Suite</a></p>}
      {bare && <p className="note">{NO_LINK}</p>}
      <ConnectFacebook setUp />
      {page && <button className={sent ? 'quiet' : 'primary big'} disabled={busy || !right} onClick={send}>{busy ? 'Sending it to Facebook. Keep this page open.' : sent ? 'Send it again' : `Schedule on ${page.name}`}</button>}
      {page && !right && <p className="note">Choose a schedule date at least 15 minutes from now.</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
