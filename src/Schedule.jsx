import { useState } from 'react';
import { studioUrl } from './youtube.js';

// YouTube is read from the channel. Facebook and TikTok do not tell this app anything, so the owner notes those posts here
// and this browser remembers them: { [video]: { facebook: { kind, at }, tiktok: { kind, at } } }.
const KEY = 'other-posts';
export const loadPosts = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
export const savePosts = (posts) => localStorage.setItem(KEY, JSON.stringify(posts));

const PLACES = [['youtube', 'YouTube'], ['facebook', 'Facebook'], ['tiktok', 'TikTok']];
const KINDS = [['plan', 'I will post it myself'], ['scheduled', 'It is scheduled there'], ['posted', 'It is posted']];
const BACK = 3, AHEAD = 30, HOUR = 36e5;
export const dayKey = (d) => new Date(d).toDateString();
export const clock = (at) => new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const shortDay = (at) => new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const forInput = (at) => { const d = new Date(at); return new Date(at - d.getTimezoneOffset() * 60e3).toISOString().slice(0, 16); };

// What to show for one place: { word, tone, at }
function standing(place, x) {
  if (!x) return { word: place === 'youtube' ? 'Not uploaded' : 'Not planned', tone: 'none' };
  const ahead = x.at > Date.now();
  if (place === 'youtube') {
    if (x.state === 'public') return { word: 'Posted', tone: 'posted', at: x.posted };
    if (x.at) return ahead ? { word: 'Scheduled', tone: 'scheduled', at: x.at } : { word: 'Posted', tone: 'posted', at: x.at };
    return { word: x.state === 'unlisted' ? 'Unlisted' : x.state ? 'Private' : 'Uploaded', tone: 'none' };
  }
  if (x.kind === 'plan') return ahead ? { word: 'To post', tone: 'plan', at: x.at } : { word: 'Late', tone: 'late', at: x.at };
  return x.kind === 'scheduled' && ahead ? { word: 'Scheduled', tone: 'scheduled', at: x.at } : { word: 'Posted', tone: 'posted', at: x.at };
}
const standings = (v, posts) => PLACES.map(([place]) => standing(place, place === 'youtube' ? v.youtube : posts[v.key]?.[place]));

function Editor({ name, now, suggested, onSave, onClose }) {
  const [kind, setKind] = useState(now?.kind || 'plan'), [when, setWhen] = useState(forInput(now?.at || suggested)), [error, setError] = useState('');
  const at = when ? new Date(when).getTime() : 0;
  const pick = (k) => { setKind(k); if (k === 'posted' && at > Date.now()) setWhen(forInput(Date.now())); };
  const wrong = !at ? 'Choose a day and time.' : kind === 'posted' && at > Date.now() ? 'This time has not come yet.' : kind !== 'posted' && at <= Date.now() ? 'Choose a later time.' : '';
  const save = (x) => { try { onSave(x); onClose(); } catch { setError('This browser could not save it. Its storage may be full or turned off.'); } };
  return (
    <div className="place-edit">
      {now?.kind !== 'posted' && <button className="now" onClick={() => save({ kind: 'posted', at: Date.now() })}>Posted now</button>}
      <label>{name}<select value={kind} onChange={(e) => pick(e.target.value)}>{KINDS.map(([k, text]) => <option key={k} value={k}>{text}</option>)}</select></label>
      <label>Day and time<input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} /></label>
      {(wrong || error) && <p className="note" role="status">{error || wrong}</p>}
      <div><button className="primary" disabled={!!wrong} onClick={() => save({ kind, at })}>Save</button>
        {now && <button onClick={() => save(null)}>Remove</button>}<button className="quiet" onClick={onClose}>Close</button></div>
    </div>
  );
}

// One line for each place. day is the day the list is showing: times on other days get their date.
export function Places({ video, posts, onPost, day, only }) {
  const [open, setOpen] = useState('');
  const all = standings(video, posts), next = Math.ceil((Date.now() + HOUR) / HOUR) * HOUR;
  return (
    <ul className="places">{PLACES.map(([place, name], i) => {
      if (only && !only.includes(place)) return null;
      const { word, tone, at } = all[i], time = at && (day && dayKey(at) === dayKey(day) ? clock(at) : `${shortDay(at)}, ${clock(at)}`);
      const inside = <><span className={`place ${place}`}>{name}</span><span className="place-time">{time}</span><span className={`tone ${tone}`}>{word}</span></>;
      return (
        <li key={place}>
          {place !== 'youtube' ? <button aria-expanded={open === place} onClick={() => setOpen(open === place ? '' : place)}>{inside}</button>
            : video.youtube ? <a href={studioUrl(video.youtube.id)} target="_blank" rel="noreferrer">{inside}</a> : <span className="flat">{inside}</span>}
          {open === place && <Editor name={name} now={posts[video.key]?.[place]} suggested={video.youtube?.at > Date.now() ? video.youtube.at : next}
            onSave={(x) => onPost(video.key, place, x)} onClose={() => setOpen('')} />}
        </li>
      );
    })}</ul>
  );
}

const Card = ({ video, day, ...rest }) => (
  <li className="card"><img src={video.cover} alt={video.title} title={video.title} /><Places video={video} day={day} {...rest} /></li>
);

// Three days back and thirty ahead, one day to a row. A video is on every day it is posted somewhere.
// videos: [{ key, title, cover, youtube: { id, state, at, posted } }]
export function Schedule({ videos, posts, onPost }) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: BACK + AHEAD }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() + i - BACK); return d; });
  const timed = videos.map((v) => ({ v, on: standings(v, posts).filter((s) => s.at) }));
  const end = new Date(days.at(-1)).setHours(24, 0, 0, 0);
  const late = timed.filter(({ on }) => on.some((s) => s.tone === 'late' && s.at < days[0])), later = timed.filter(({ on }) => on.some((s) => s.at >= end));
  const cards = (list, day) => <ul className="cards">{list.map(({ v }) => <Card key={v.key} video={v} day={day} posts={posts} onPost={onPost} />)}</ul>;
  return (<>
    {late.length > 0 && <><h3>Late from before</h3>{cards(late)}</>}
    <ol className="calendar">
      {days.map((d, i) => {
        const first = ({ on }) => Math.min(...on.filter((s) => dayKey(s.at) === dayKey(d)).map((s) => s.at));
        const list = timed.filter(({ on }) => on.some((s) => dayKey(s.at) === dayKey(d))).sort((a, b) => first(a) - first(b));
        const part = (o) => d.toLocaleDateString('en-GB', o);
        return (
          <li key={dayKey(d)} className={`day${i < BACK ? ' past' : i === BACK ? ' today' : ''}${list.length ? ' has' : ''}`}>
            <span className="date"><b>{i === BACK ? 'Today' : i === BACK - 1 ? 'Yesterday' : part({ weekday: 'short' })}</b> {part({ day: 'numeric', month: 'short' })}</span>
            {list.length > 0 && cards(list, d)}
          </li>
        );
      })}
    </ol>
    {later.length > 0 && <><h3>After these 30 days</h3>{cards(later)}</>}
  </>);
}
