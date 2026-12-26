import { useState } from 'react';
import { asText, at, biggestDrop, channelResults, clock, percent, sourceName } from './results.js';

const KEY = 'youtube-results';
const last = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const old = (d) => Date.now() - d.checked > 36e5; // an hour
const count = (n) => Number(n).toLocaleString('en-GB');
const W = 340, H = 170, L = 38, R = 8, T = 10, B = 24;

// The share of people still watching, from the first second to the last.
function Retention({ keep, length }) {
  const [near, setNear] = useState(null);
  const top = Math.max(1, Math.ceil(Math.max(...keep.map((k) => k[1])) * 2) / 2); // replays can lift it over 100%
  const step = top > 2 ? 1 : 0.5;
  const x = (r) => L + r * (W - L - R), y = (v) => T + (1 - v / top) * (H - T - B);
  const point = near == null ? null : keep[near];
  const move = (e) => {
    const box = e.currentTarget.getBoundingClientRect(), r = ((e.clientX - box.left) / box.width * W - L) / (W - L - R);
    setNear(keep.reduce((b, k, i) => (Math.abs(k[0] - r) < Math.abs(keep[b][0] - r) ? i : b), 0));
  };
  const key = (e) => { const d = { ArrowRight: 2, ArrowLeft: -2 }[e.key]; if (d) { e.preventDefault(); setNear((n) => Math.min(keep.length - 1, Math.max(0, (n ?? 0) + d))); } };
  return (
    <figure className="retention">
      <figcaption>People still watching</figcaption>
      <div className="plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" tabIndex="0" aria-label={`People still watching: ${percent(at(keep, 0.5))} halfway, ${percent(keep.at(-1)[1])} at the end`}
          onPointerMove={move} onPointerDown={move} onPointerLeave={() => setNear(null)} onKeyDown={key} onBlur={() => setNear(null)}>
          {Array.from({ length: Math.floor(top / step) + 1 }, (_, i) => i * step).map((g) => <g key={g}><line x1={L} x2={W - R} y1={y(g)} y2={y(g)} className="grid" /><text x={L - 6} y={y(g) + 4} textAnchor="end">{percent(g)}</text></g>)}
          {[0, 0.5, 1].map((g) => <text key={g} x={x(g)} y={H - 6} textAnchor={g === 0 ? 'start' : g === 1 ? 'end' : 'middle'}>{clock(g * length)}</text>)}
          <polyline points={keep.map((k) => `${x(k[0])},${y(k[1])}`).join(' ')} className="line" />
          {point && <><line x1={x(point[0])} x2={x(point[0])} y1={T} y2={H - B} className="cross" /><circle cx={x(point[0])} cy={y(point[1])} r="5" className="dot" /></>}
        </svg>
        {point && <div className="tip" style={{ left: `${Math.min(78, Math.max(12, x(point[0]) / W * 100))}%` }}><b>{percent(point[1])}</b> at {clock(point[0] * length)}</div>}
      </div>
      <details><summary>Show as a table</summary>
        <table><thead><tr><th>Time</th><th>Still watching</th></tr></thead><tbody>{keep.filter((_, i) => i % 10 === 0 || i === keep.length - 1).map((k) => <tr key={k[0]}><td>{clock(k[0] * length)}</td><td>{percent(k[1])}</td></tr>)}</tbody></table>
      </details>
    </figure>
  );
}

const Stat = ({ name, children }) => <div><dt>{name}</dt><dd>{children}</dd></div>;

function Result({ v, cover, open, onToggle }) {
  const t = v.total, keep = v.keep?.length ? v.keep : null, drop = keep && biggestDrop(keep, v.length);
  return (
    <li className="result">
      <button className="result-head" aria-expanded={open} onClick={onToggle}>
        {cover ? <img src={cover} alt="" width="54" height="96" /> : <span className="no-cover" />}
        <span className="result-title" lang="th">{v.title.replace(/\s*#shorts\b/i, '')}</span>
        <span className="result-line"><b>{count(v.now)}</b> views{t ? <>, <b>{Math.round(t.averageViewPercentage)}%</b> watched</> : ''}</span>
      </button>
      {open && <div className="result-body">
        {!t && <p className="note">YouTube has no detailed numbers yet. They take 2 to 3 days.</p>}
        {t && <dl>
          {t.engagedViews != null && t.views > 0 && <Stat name="Really watched">{percent(t.engagedViews / t.views)}</Stat>}
          <Stat name="Average time">{clock(t.averageViewDuration)} of {clock(v.length)}</Stat>
          <Stat name="Subscribers">+{count(t.subscribersGained)}</Stat>
          <Stat name="Likes">{count(t.likes)}</Stat><Stat name="Comments">{count(t.comments)}</Stat><Stat name="Shares">{count(t.shares)}</Stat>
        </dl>}
        {keep ? <Retention keep={keep} length={v.length} /> : t && <p className="note">{v.keep ? 'Not enough views yet for the graph.' : 'YouTube did not send the graph. Try Refresh.'}</p>}
        {keep && v.length > 5 && <p>At 0:05, <b>{percent(at(keep, 5 / v.length))}</b> were still watching.{drop && <> After the opening, the biggest drop is from <b>{clock(drop.from)}</b> to <b>{clock(drop.to)}</b>.</>}</p>}
        {v.from?.length > 0 && <div><h3>Where viewers came from</h3><ul className="sources">{v.from.slice(0, 5).map(([s, n]) => <li key={s}><span>{sourceName(s)}</span><b>{count(n)}</b></li>)}</ul></div>}
      </div>}
    </li>
  );
}

export function Results({ coverOf, onChannel }) {
  const [data, setData] = useState(last), [busy, setBusy] = useState(false), [error, setError] = useState(''), [open, setOpen] = useState(''), [copied, setCopied] = useState(false);
  const load = async () => {
    setBusy(true); setError(''); setCopied(false);
    try { const { channel, results } = await channelResults(); setData(results); onChannel(channel); try { localStorage.setItem(KEY, JSON.stringify(results)); } catch { /* storage is full; the page still shows */ } return results; }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  // Old numbers are never copied: they are read again first, then copied in the same tap.
  const copy = async () => {
    const stale = old(data), fresh = stale ? await load() : data;
    if (!fresh) return;
    try { await navigator.clipboard.writeText(asText(fresh)); setError(''); setCopied(true); }
    catch { setError(stale ? 'The new results are here. Tap Copy once more.' : 'Your browser did not allow copying.'); }
  };
  return (
    <section className="ready-section" aria-labelledby="results-title">
      <div className="yt-head"><h2 id="results-title">Results</h2><button disabled={busy} onClick={load}>{busy ? 'Checking YouTube' : data ? 'Refresh' : 'Get my results'}</button></div>
      {error && <p className="error" role="alert">{error}</p>}
      {data && !data.videos.length && <p className="note">No public videos yet.</p>}
      {data?.videos.length > 0 && <>
        <button className="primary big" disabled={busy} onClick={copy}>{busy ? 'Getting new results' : old(data) ? 'Get new results and copy' : copied ? 'Copied, now paste it to Claude' : 'Copy results for Claude'}</button>
        <details className="numbers"><summary>Show the numbers</summary><ul className="results">{data.videos.map((v) => <Result key={v.id} v={v} cover={coverOf(v)} open={open === v.id} onToggle={() => setOpen(open === v.id ? '' : v.id)} />)}</ul></details>
        <p className="note">Checked {new Date(data.checked).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}. Details are 2 to 3 days behind.</p>
      </>}
    </section>
  );
}
