import { useState } from 'react';
import { PostYourself } from './PostYourself.jsx';
import { studioUrl } from './youtube.js';

// YouTube is read from the channel. Facebook and TikTok do not tell this app anything, so the owner notes those posts here
// and this browser remembers them: { [video]: { facebook: { planned, posted }, tiktok: { planned, posted }, affiliate: { youtube, facebook, tiktok } } }.
const KEY = 'other-posts';
export const loadPosts = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
// The first version kept one time and what it meant.
const dates = (x) => (x?.kind ? { [x.kind === 'posted' ? 'posted' : 'planned']: x.at } : x);
export const savePosts = (posts) => localStorage.setItem(KEY, JSON.stringify(posts));

const PLACES = [['youtube', 'YouTube'], ['facebook', 'Facebook'], ['tiktok', 'TikTok']];
const BACK = 3, AHEAD = 30, HOUR = 36e5;
export const dayKey = (d) => new Date(d).toDateString();
export const clock = (at) => new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const shortDay = (at) => new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const forInput = (at) => { const d = new Date(at); return new Date(at - d.getTimezoneOffset() * 60e3).toISOString().slice(0, 16); };

// What to show for one place: { word, tone, at }
function standing(place, x) {
  if (!x) return { word: place === 'youtube' ? 'Not uploaded' : 'Plan', tone: place === 'youtube' ? 'none' : 'add' };
  if (place === 'youtube') {
    if (x.state === 'public') return { word: 'Posted', tone: 'posted', at: x.posted };
    if (x.at) return x.at > Date.now() ? { word: 'Scheduled', tone: 'scheduled', at: x.at } : { word: 'Posted', tone: 'posted', at: x.at };
    return { word: x.state === 'unlisted' ? 'Unlisted' : x.state ? 'Private' : 'Uploaded', tone: 'none' };
  }
  if (x.posted) return { word: 'Posted', tone: 'posted', at: x.posted };
  return x.planned > Date.now() ? { word: 'Scheduled', tone: 'scheduled', at: x.planned } : { word: 'Late', tone: 'late', at: x.planned };
}
const standings = (v, posts) => PLACES.map(([place]) => standing(place, place === 'youtube' ? v.youtube : dates(posts[v.key]?.[place])));

// How much of a video's work is done: posted in three places and its affiliate link added in three places.
// A scheduled YouTube video counts, because it goes public by itself.
const STEPS = PLACES.length * 2;
const doneSteps = (v, posts) => standings(v, posts).filter((s, i) => s.tone === 'posted' || (PLACES[i][0] === 'youtube' && s.tone === 'scheduled')).length + PLACES.filter(([p]) => posts[v.key]?.affiliate?.[p]).length;
export const percentDone = (v, posts) => Math.round(doneSteps(v, posts) / STEPS * 100);
export const Percent = ({ value, children }) => <span className={`percent${value === 100 ? ' all' : ''}`} style={{ '--done': `${value}%` }}><span>{children || `${value}%`}</span></span>;

// Everything for posting one video in one place, top to bottom: copy and save, the two dates, Save.
function Editor({ name, own, now, suggested, onSave, onClose }) {
  const [planned, setPlanned] = useState(now ? now.planned ? forInput(now.planned) : '' : forInput(suggested)), [posted, setPosted] = useState(now?.posted ? forInput(now.posted) : '');
  const [error, setError] = useState('');
  const time = (x) => (x ? new Date(x).getTime() : undefined), plan = time(planned), done = time(posted);
  const wrong = done > Date.now() ? 'The upload date has not come yet. Use the schedule date for that.' : !done && !plan && !now ? 'Choose a date.'
    : !done && plan <= Date.now() && planned !== (now?.planned && forInput(now.planned)) ? 'The schedule date has passed. Choose a later one, or fill in the upload date.' : '';
  const save = () => {
    try { onSave(done || plan ? { planned: done && plan > done ? undefined : plan, posted: done } : null); onClose(); }
    catch { setError('This browser could not save it. Its storage may be full or turned off.'); }
  };
  return (
    <div className="place-edit">
      <h4>{name}</h4>
      {own && <PostYourself video={own} />}
      <label>Schedule date<span><input type="datetime-local" value={planned} onChange={(e) => setPlanned(e.target.value)} /><button disabled={!planned} onClick={() => setPlanned('')}>Clear</button></span></label>
      <label>Upload date, once it is posted<span><input type="datetime-local" value={posted} onChange={(e) => setPosted(e.target.value)} />
        {posted ? <button onClick={() => setPosted('')}>Clear</button> : <button onClick={() => setPosted(forInput(Date.now()))}>Now</button>}</span></label>
      {(wrong || error) && <p className="note" role="status">{error || wrong}</p>}
      <button className="primary big" disabled={!!wrong} onClick={save}>Save</button>
    </div>
  );
}

// Whether the affiliate link is on this video in each place. Changing one takes a second tap, on a button in another spot.
function Affiliate({ marks = {}, onChange }) {
  const [asking, setAsking] = useState(''), [error, setError] = useState('');
  const name = PLACES.find(([p]) => p === asking)?.[1], ask = (place) => { setAsking(asking === place ? '' : place); setError(''); };
  const confirm = () => {
    try { onChange({ ...marks, [asking]: marks[asking] ? undefined : Date.now() }); setAsking(''); }
    catch { setError('This browser could not save it. Its storage may be full or turned off.'); }
  };
  return (
    <div className="affiliate" role="group" aria-label="Affiliate link">
      <p>Affiliate link <small>{PLACES.filter(([p]) => marks[p]).length} of 3 added</small></p>
      {PLACES.map(([place, text]) => <button key={place} className={marks[place] ? 'added' : ''} aria-expanded={asking === place} aria-label={`${text} affiliate: ${marks[place] ? 'added' : 'not added'}`} onClick={() => ask(place)}>{marks[place] ? '✓ ' : ''}{text}</button>)}
      {asking && <div className="ask">
        <p>{marks[asking] ? `Change ${name} back to not added?` : `Is the affiliate link added on ${name}?`}</p>
        <button onClick={() => setAsking('')}>Cancel</button><button className="primary" onClick={confirm}>{marks[asking] ? 'Yes, change it' : 'Yes, added'}</button>
        {error && <p className="error" role="alert">{error}</p>}
      </div>}
    </div>
  );
}

// One line for each place. day is the day the list is showing: times on other days get their date.
export function Places({ video, posts, onPost, day, only }) {
  const [open, setOpen] = useState(''), name = PLACES.find(([p]) => p === open)?.[1];
  const all = standings(video, posts), next = Math.ceil((Date.now() + HOUR) / HOUR) * HOUR;
  return (<>
    <ul className="places">{PLACES.map(([place, name], i) => {
      if (only && !only.includes(place)) return null;
      const { word, tone, at } = all[i], time = at && (day && dayKey(at) === dayKey(day) ? clock(at) : `${shortDay(at)}, ${clock(at)}`);
      const inside = <><span className={`place ${place}`}>{name}</span><span className="place-time">{time}</span><span className={`tone ${tone}`}>{word}</span></>;
      return (
        <li key={place}>
          {place !== 'youtube' ? <button aria-expanded={open === place} onClick={() => setOpen(open === place ? '' : place)}>{inside}</button>
            : video.youtube ? <a href={studioUrl(video.youtube.id)} target="_blank" rel="noreferrer">{inside}</a> : <span className="flat">{inside}</span>}
        </li>
      );
    })}
    </ul>
    {open && <Editor key={open} name={name} own={video.own} now={dates(posts[video.key]?.[open])} suggested={video.youtube?.at > Date.now() ? video.youtube.at : next}
      onSave={(x) => onPost(video.key, open, x)} onClose={() => setOpen('')} />}
    <Affiliate marks={posts[video.key]?.affiliate} onChange={(x) => onPost(video.key, 'affiliate', x)} />
  </>);
}

const Card = ({ video, day, ...rest }) => (
  <li className="card"><Percent value={percentDone(video, rest.posts)}><b>{percentDone(video, rest.posts)}% done</b> {doneSteps(video, rest.posts)} of {STEPS}</Percent><img src={video.cover} alt={video.title} title={video.title} /><Places video={video} day={day} {...rest} /></li>
);

// Three days back and thirty ahead, one day to a row. Each video is there once, on its YouTube day, oldest first.
// Without a YouTube date it goes on the first day it is planned or posted elsewhere.
// videos: [{ key, title, cover, youtube: { id, state, at, posted } }]
export function Schedule({ videos, posts, onPost }) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: BACK + AHEAD }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() + i - BACK); return d; });
  const timed = videos.map((v) => { const on = standings(v, posts); return { v, on, at: on[0].at || Math.min(...on.filter((s) => s.at).map((s) => s.at)) }; })
    .filter(({ at }) => Number.isFinite(at)).sort((a, b) => a.at - b.at);
  const end = new Date(days.at(-1)).setHours(24, 0, 0, 0), later = timed.filter(({ at }) => at >= end);
  // Older than the list, but Facebook or TikTok is still waiting.
  const older = timed.filter(({ on, at }) => at < days[0] && on.some((s) => s.tone === 'late' || s.tone === 'scheduled'));
  const cards = (list, day) => <ul className="cards">{list.map(({ v }) => <Card key={v.key} video={v} day={day} posts={posts} onPost={onPost} />)}</ul>;
  return (<>
    {older.length > 0 && <><h3>Older, still to post</h3>{cards(older)}</>}
    <ol className="calendar">
      {days.map((d, i) => {
        const list = timed.filter(({ at }) => dayKey(at) === dayKey(d));
        const part = (o) => d.toLocaleDateString('en-GB', o);
        return (
          <li key={dayKey(d)} className={`day${i < BACK ? ' past' : i === BACK ? ' today' : ''}${list.length ? ' has' : ''}`}>
            <div className="date"><b>{i === BACK ? 'Today' : i === BACK - 1 ? 'Yesterday' : part({ weekday: 'long' })}</b><span>{part({ day: 'numeric', month: 'short' })}</span>
              <small>{list.length ? `${list.length} video${list.length > 1 ? 's' : ''}` : 'No videos'}</small></div>
            {list.length > 0 && cards(list, d)}
          </li>
        );
      })}
    </ol>
    {later.length > 0 && <><h3>After these 30 days</h3>{cards(later)}</>}
  </>);
}
