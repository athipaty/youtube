import { useEffect, useRef, useState } from 'react';
import { PostYourself } from './PostYourself.jsx';
import { AllProducts, ProductStep } from './Product.jsx';
import { SendToFacebook } from './Facebook.jsx';
import { readyFile, studioUrl } from './youtube.js';

// YouTube is read from the channel. Facebook does not tell this app anything, so the owner notes those posts here
// and this browser remembers them: { [video]: { facebook: { planned, posted }, affiliate: { youtube, facebook } } }.
const KEY = 'other-posts';
export const loadPosts = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
// The first version kept one time and what it meant.
const dates = (x) => (x?.kind ? { [x.kind === 'posted' ? 'posted' : 'planned']: x.at } : x);
export const savePosts = (posts) => localStorage.setItem(KEY, JSON.stringify(posts));

const PLACES = [['youtube', 'YouTube'], ['facebook', 'Facebook']];
// Wide lessons go to YouTube only.
const placesOf = (v) => (v.own?.wide || v.made?.wide ? PLACES.slice(0, 1) : PLACES);
const PAST = 'schedule-past'; // whether the previous days are open
const BACK = 2, AHEAD = 14, HOUR = 36e5;
// The owner publishes at these hours, on the clock of the phone or computer in use.
// A video at any other time uses up the hour closest to it, so days planned with other hours do not get too many.
export const HOURS = [7, 13, 19];
export const slot = (at, hour) => new Date(at).setHours(hour, 0, 0, 0);
// Wide lessons (wide: true in the list) have a plan of their own: one a day at 6:30 in Thailand, whatever the clock of the phone says.
// Thailand is seven hours ahead of UTC all year. The time that falls on this day of the phone is the one.
const TH = 'Asia/Bangkok', FULL_DAY = 24 * HOUR;
function lessonTime(at) {
  const d = new Date(at), start = slot(at, 0), end = new Date(start).setHours(24, 0, 0, 0);
  let t = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - 0.5 * HOUR;
  while (t < start) t += FULL_DAY;
  while (t >= end) t -= FULL_DAY;
  return t;
}
export const times = (day, wide) => (wide ? [lessonTime(day)] : HOURS.map((h) => slot(day, h)));
export const usedBy = (at, wide) => times(at, wide).reduce((a, b) => (Math.abs(b - at) < Math.abs(a - at) ? b : a));
export const dayKey = (d) => new Date(d).toDateString();
export const clock = (at, timeZone) => new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone });
const shortDay = (at) => new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const forInput = (at) => { const d = new Date(at); return new Date(at - d.getTimezoneOffset() * 60e3).toISOString().slice(0, 16); };

// What to show for one place: { word, tone, at }
function standing(place, x) {
  if (!x) return { word: place === 'youtube' ? 'To upload' : 'Plan', tone: place === 'youtube' ? 'none' : 'add' };
  if (place === 'youtube') {
    if (x.state === 'public') return { word: 'Posted', tone: 'posted', at: x.posted };
    if (x.at) return x.at > Date.now() ? { word: 'Scheduled', tone: 'scheduled', at: x.at } : { word: 'Posted', tone: 'posted', at: x.at };
    return { word: x.state === 'unlisted' ? 'Unlisted' : x.state ? 'Private' : 'Uploaded', tone: 'none' };
  }
  if (x.posted) return { word: 'Posted', tone: 'posted', at: x.posted };
  return x.planned > Date.now() ? { word: 'Scheduled', tone: 'scheduled', at: x.planned } : { word: 'Late', tone: 'late', at: x.planned };
}
const standings = (v, posts) => placesOf(v).map(([place]) => standing(place, place === 'youtube' ? v.youtube : dates(posts[v.key]?.[place])));

// How much of a video's work is done: posted in both places and its affiliate link added in both.
// A scheduled YouTube video counts, because it goes public by itself.
const steps = (v) => placesOf(v).length * 2;
const doneSteps = (v, posts) => standings(v, posts).filter((s, i) => s.tone === 'posted' || (PLACES[i][0] === 'youtube' && s.tone === 'scheduled')).length + placesOf(v).filter(([p]) => posts[v.key]?.affiliate?.[p]).length;
export const percentDone = (v, posts) => Math.round(doneSteps(v, posts) / steps(v) * 100);
export const Percent = ({ value, children }) => <span className={`percent${value === 100 ? ' all' : ''}`} style={{ '--done': `${value}%` }}><span>{children || `${value}%`}</span></span>;

// Everything for posting one video in one place, top to bottom: copy and save, the two dates, Save.
function Editor({ name, own, onFacebook, made = own, now, suggested, onSave, onClose, onSent }) {
  const [planned, setPlanned] = useState(now ? now.planned ? forInput(now.planned) : '' : forInput(suggested)), [posted, setPosted] = useState(now?.posted ? forInput(now.posted) : '');
  const [error, setError] = useState('');
  const time = (x) => (x ? new Date(x).getTime() : undefined), typed = time(posted);
  // An upload date still to come can only be a plan, so it is saved as the schedule date.
  const later = typed > Date.now(), plan = later ? typed : time(planned), done = later ? undefined : typed;
  const wrong = !done && !plan && !now ? 'Choose a date.'
    : !later && !done && plan <= Date.now() && planned !== (now?.planned && forInput(now.planned)) ? 'The schedule date has passed. Choose a later one, or fill in the upload date.' : '';
  const save = () => {
    try { onSave(done || plan ? { planned: done && plan > done ? undefined : plan, posted: done } : null); onClose(); }
    catch { setError('This browser could not save it. Its storage may be full or turned off.'); }
  };
  const sendable = onSent && made?.file;
  return (
    <div className="place-edit">
      <h4>{name}</h4>
      {own && <PostYourself video={own} onFacebook={onFacebook} />}
      <label>Schedule date<span><input type="datetime-local" value={planned} onChange={(e) => setPlanned(e.target.value)} /><button disabled={!planned} onClick={() => setPlanned('')}>Clear</button></span></label>
      <label>Upload date, once it is posted<span><input type="datetime-local" value={posted} onChange={(e) => setPosted(e.target.value)} />
        {posted ? <button onClick={() => setPosted('')}>Clear</button> : <button onClick={() => setPosted(forInput(Date.now()))}>Now</button>}</span></label>
      {sendable && !done && <SendToFacebook video={made} at={plan} sent={now?.id} getVideo={() => readyFile(made.file, 'video/mp4')} getThumb={() => readyFile(made.thumb, 'image/jpeg')} onSent={onSent} />}
      {(wrong || error || later) && <p className="note" role="status">{error || wrong || 'This time has not come yet, so it is saved as the schedule date.'}</p>}
      <button className="primary big" disabled={!!wrong} onClick={save}>Save</button>
    </div>
  );
}

// Asks before an affiliate mark changes. It opens under the line, away from the button that was tapped.
function Confirm({ name, added, onYes, onClose }) {
  const [error, setError] = useState('');
  const yes = () => { try { onYes(); onClose(); } catch { setError('This browser could not save it. Its storage may be full or turned off.'); } };
  return (
    <div className="ask" role="group" aria-label={`${name} affiliate`}>
      <p>{added ? `Change ${name} back to not added?` : `Is the affiliate link added on ${name}?`}</p>
      <button onClick={onClose}>Cancel</button><button className="primary" onClick={yes}>{added ? 'Yes, change it' : 'Yes, added'}</button>
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}

// One line for each place, with its affiliate button. day is the day the list is showing: times on other days get their date.
// video.made is a finished video whose copy buttons are already on the page; in the schedule it is video.own.
// products is given in the schedule, where the YouTube button adds the product.
export function Places({ video, posts, onPost, day, products }) {
  const [open, setOpen] = useState(''), [asking, setAsking] = useState(''), marks = posts[video.key]?.affiliate || {}, name = PLACES.find(([p]) => p === open)?.[1];
  const all = standings(video, posts), next = Math.ceil((Date.now() + HOUR) / HOUR) * HOUR;
  return (<>
    <ul className="places">{placesOf(video).map(([place, name], i) => {
      const { word, tone, at } = all[i], time = at && <>{!(day && dayKey(at) === dayKey(day)) && <span>{shortDay(at)} </span>}<span>{clock(at)}</span></>;
      const inside = <><span className={`place ${place}`}>{name}</span><span className="place-time">{time}</span><span className={`tone ${tone}`}>{word}</span></>;
      return (
        <li key={place}>
          {place !== 'youtube' ? <button aria-expanded={open === place} onClick={() => setOpen(open === place ? '' : place)}>{inside}</button>
            : video.youtube ? <a href={studioUrl(video.youtube.id)} target="_blank" rel="noreferrer">{inside}</a> : <span className="flat">{inside}</span>}
          <button className={`aff${marks[place] ? ' added' : ''}`} aria-expanded={asking === place} aria-label={`${name} affiliate: ${marks[place] ? 'added' : 'not added'}`} onClick={() => setAsking(asking === place ? '' : place)}>{marks[place] ? '✓ ' : ''}Affiliate</button>
          {asking === place && (products && place === 'youtube' && video.youtube && !marks.youtube
            ? <div className="place-product"><ProductStep product={video.product} link={video.link} onId={products.onId} onChoose={(p) => products.onChoose(video.key, p)} videoId={video.youtube.id} onAdded={() => { onPost(video.key, 'affiliate', { ...marks, youtube: Date.now() }); setAsking(''); }} /></div>
            : <Confirm name={name} added={!!marks[place]} onYes={() => onPost(video.key, 'affiliate', { ...marks, [place]: marks[place] ? undefined : Date.now() })} onClose={() => setAsking('')} />)}
        </li>
      );
    })}
    </ul>
    {open && <Editor key={open} name={name} onFacebook={!!posts[video.key]?.facebook?.id} made={video.made} own={video.own || (video.youtube && { id: video.key, title: video.title, description: video.description })} now={dates(posts[video.key]?.[open])} suggested={video.youtube?.at > Date.now() ? video.youtube.at : next}
      onSave={(x) => onPost(video.key, open, x && { ...x, id: posts[video.key]?.[open]?.id })}
      onSent={open === 'facebook' ? (x, linked) => { onPost(video.key, 'facebook', x); if (linked) onPost(video.key, 'affiliate', { ...marks, facebook: Date.now() }); } : undefined} onClose={() => setOpen('')} />}
  </>);
}

// YouTube always has a picture of its own videos, for when ours or the listed one does not load.
const otherCover = (video) => (e) => { const url = video.youtube && `https://i.ytimg.com/vi/${video.youtube.id}/hqdefault.jpg`; if (url && e.currentTarget.src !== url) e.currentTarget.src = url; };

const Card = ({ video, day, ...rest }) => (
  <li className="card"><Percent value={percentDone(video, rest.posts)}><b>{percentDone(video, rest.posts)}% done</b> {doneSteps(video, rest.posts)} of {steps(video)}</Percent><img src={video.cover || `https://i.ytimg.com/vi/${video.youtube?.id}/hqdefault.jpg`} onError={otherCover(video)} alt={video.title} title={video.title} /><Places video={video} day={day} {...rest} /></li>
);

// One video in the calendar: its cover, the time and how much is done. The rest opens under the calendar.
function Tile({ video, at, wide, posts, open, onOpen }) {
  const time = clock(at, wide ? TH : undefined), { word, tone } = standing('youtube', video.youtube), done = percentDone(video, posts);
  return (
    <button className={`tile ${tone}`} aria-expanded={open} aria-label={`${video.title}: ${word} ${time}, ${done}% done`} onClick={onOpen}>
      <img src={video.cover || `https://i.ytimg.com/vi/${video.youtube?.id}/hqdefault.jpg`} onError={otherCover(video)} alt={video.title} title={video.title} />
      <span className="tile-time">{time}</span><Percent value={done} />
    </button>
  );
}

// The steps of the video that was tapped. It comes into view by itself, because the calendar is about a screen high.
function Picked({ item, onClose, ...rest }) {
  const box = useRef(null);
  useEffect(() => { box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, []);
  return (
    <div className="picked" ref={box}>
      <div className="picked-head"><b>{new Date(item.at).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}</b><button onClick={onClose}>Close</button></div>
      <ul className="cards"><Card video={item.v} day={item.at} {...rest} /></ul>
    </div>
  );
}

// Two days back, which can be closed, today and the next fourteen, one day to a column from left to right, with the posting hours from top to bottom.
// Each video is there once, on its YouTube day. Without a YouTube date it goes on the first day it is planned or posted elsewhere.
// videos: [{ key, title, cover, youtube: { id, state, at, posted } }]. wide: these are the lessons, with their own hour, shown in Thai time.
export function Schedule({ videos, wide, posts, onPost, products }) {
  const [past, setPast] = useState(() => { try { return localStorage.getItem(PAST) === 'open'; } catch { return false; } });
  const toggle = () => { setPast(!past); try { localStorage.setItem(PAST, past ? 'closed' : 'open'); } catch { /* only the memory of the choice is lost */ } };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: BACK + 1 + AHEAD }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() + i - BACK); return d; });
  const timed = videos.map((v) => { const on = standings(v, posts); return { v, on, at: on[0].at || Math.min(...on.filter((s) => s.at).map((s) => s.at)) }; })
    .filter(({ at }) => Number.isFinite(at)).sort((a, b) => a.at - b.at);
  const end = new Date(days.at(-1)).setHours(24, 0, 0, 0), later = timed.filter(({ at }) => at >= end);
  // Older than the list, but Facebook is still waiting.
  const older = timed.filter(({ on, at }) => at < days[0] && on.some((s) => s.tone === 'late' || s.tone === 'scheduled'));
  const without = videos.filter((v) => v.youtube && v.product && !posts[v.key]?.affiliate?.youtube).sort((a, b) => (b.youtube.at || b.youtube.posted || 0) - (a.youtube.at || a.youtube.posted || 0));
  const added = (key) => onPost(key, 'affiliate', { ...posts[key]?.affiliate, youtube: Date.now() });
  const before = timed.filter(({ at }) => at >= days[0] && at < days[BACK]).length;
  const cards = (list) => <ul className="cards">{list.map(({ v }) => <Card key={v.key} video={v} posts={posts} onPost={onPost} products={products} />)}</ul>;
  const [key, setKey] = useState(''), picked = timed.find(({ v, at }) => v.key === key && at < end && at >= days[past ? 0 : BACK]);
  return (<>
    {older.length > 0 && <><h3>Older, still to post</h3>{cards(older)}</>}
    <AllProducts videos={without} onId={products.onId} onChoose={products.onChoose} onAdded={added} />
    <button className="past-toggle" aria-expanded={past} onClick={toggle}><span>{past ? '▾ Hide' : '▸ Show'} previous {BACK} days</span><small>{before ? `${before} video${before > 1 ? 's' : ''}` : 'No videos'}</small></button>
    <ol className={`calendar${wide ? ' lessons' : ''}`} tabIndex={0} aria-label="Days, left to right">
      {days.map((d, i) => {
        if (i < BACK && !past) return null;
        const list = timed.filter(({ at }) => dayKey(at) === dayKey(d));
        return (
          <li key={dayKey(d)} className={`day${i < BACK ? ' past' : i === BACK ? ' today' : ''}${list.length ? ' has' : ''}`}>
            <div className="date"><b>{i === BACK ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'short' })}</b><span>{d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span></div>
            {times(d, wide).map((t) => {
              const own = list.filter(({ at }) => usedBy(at, wide) === t);
              return <div key={t} className="slot">{own.map(({ v, at }) => <Tile key={v.key} video={v} at={at} wide={wide} posts={posts} open={key === v.key} onOpen={() => setKey(key === v.key ? '' : v.key)} />)}
                {!own.length && <span className="free">{t > Date.now() ? clock(t, wide ? TH : undefined).replace(/^0/, '') : ''}</span>}</div>;
            })}
          </li>
        );
      })}
    </ol>
    {picked && <Picked key={key} item={picked} onClose={() => setKey('')} posts={posts} onPost={onPost} products={products} />}
    {later.length > 0 && <><h3>After these {AHEAD} days</h3>{cards(later)}</>}
  </>);
}
