// How the public videos are doing, read from YouTube with a view-only permission.
import { channelVideos, problem, read, signIn } from './youtube.js';

const REPORTS = import.meta.env.VITE_ANALYTICS_API || 'https://youtubeanalytics.googleapis.com/v2/reports'; // replaced only in tests
const MOST = 12, BEST = 6; // looked at in detail: the newest public videos, and the most viewed of the older ones
// Without the older ones, the best video would drop out of the list after a few days.
export const chosen = (ids, details) => { const views = (d) => Number(d.statistics?.viewCount || 0), fresh = new Set(ids.slice(0, MOST)); return [...details.filter((d) => fresh.has(d.id)), ...details.filter((d) => !fresh.has(d.id)).sort((a, b) => views(b) - views(a)).slice(0, BEST)]; };
const day = (d) => d.toISOString().slice(0, 10);

// Rows come back as lists. This turns them into objects named after the columns.
async function report(params, access) {
  const q = new URLSearchParams({ ids: 'channel==MINE', startDate: '2020-01-01', endDate: day(new Date()), ...params });
  const res = await fetch(`${REPORTS}?${q}`, { headers: { Authorization: `Bearer ${access}` } }).catch(() => { throw new Error('Could not reach YouTube. Check your connection and try again.'); });
  if (!res.ok) {
    const text = await res.text();
    if (/accessNotConfigured|SERVICE_DISABLED/.test(text)) throw new Error('Turn on the YouTube Analytics API in Google Cloud, wait a few minutes, then try again.');
    throw problem(res.status, text, 'answer');
  }
  const body = await res.json(), names = (body.columnHeaders || []).map((c) => c.name);
  return (body.rows || []).map((r) => Object.fromEntries(r.map((v, i) => [names[i], v])));
}

const seconds = (iso) => { const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || '') || []; return (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0); };
const METRICS = 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained,likes,comments,shares';

export async function channelResults() {
  const access = await signIn(undefined, false, true);
  const channel = await channelVideos();
  const all = channel.videos.filter((v) => v.state === 'public').map((v) => v.id);
  if (!all.length) return { channel, results: { checked: Date.now(), videos: [] } };
  const details = chosen(all, (await read('videos', { part: 'snippet,contentDetails,statistics', id: all.join(','), maxResults: '50' }, access)).items || []), ids = details.map((d) => d.id);
  const ask = (metrics) => report({ metrics, dimensions: 'video', filters: `video==${ids.join(',')}`, sort: '-views', maxResults: '50' }, access);
  // engagedViews is newer than the others. Without it the rest still works.
  const totals = await ask(`${METRICS},engagedViews`).catch((e) => { if (e.status !== 400) throw e; return ask(METRICS); });
  const videos = await Promise.all(details.map(async (d) => {
    const none = (e) => { if (e.status === 401) throw e; return null; }; // null means it could not be read
    const [keep, from] = await Promise.all([
      report({ metrics: 'audienceWatchRatio', dimensions: 'elapsedVideoTimeRatio', filters: `video==${d.id}` }, access).catch(none),
      report({ metrics: 'views', dimensions: 'insightTrafficSourceType', filters: `video==${d.id}`, sort: '-views' }, access).catch(none),
    ]);
    return {
      id: d.id, title: d.snippet.title, published: Date.parse(d.snippet.publishedAt), length: seconds(d.contentDetails.duration), now: Number(d.statistics?.viewCount || 0),
      thumb: (d.snippet.thumbnails?.medium || d.snippet.thumbnails?.default)?.url, total: totals.find((t) => t.video === d.id) || null,
      keep: keep && keep.map((k) => [k.elapsedVideoTimeRatio, k.audienceWatchRatio]).sort((a, b) => a[0] - b[0]),
      from: from && from.map((f) => [f.insightTrafficSourceType, f.views]),
    };
  }));
  return { channel, results: { checked: Date.now(), videos: videos.sort((a, b) => b.now - a.now) } };
}

const SOURCES = { SHORTS: 'Shorts feed', YT_SEARCH: 'YouTube search', SUBSCRIBER: 'Home and subscriptions', RELATED_VIDEO: 'Suggested videos', YT_CHANNEL: 'Channel page', EXT_URL: 'Other websites and apps', NO_LINK_OTHER: 'Direct or unknown', PLAYLIST: 'Playlists', NOTIFICATION: 'Notifications', YT_OTHER_PAGE: 'Other YouTube pages', HASHTAGS: 'Hashtag pages', SOUND_PAGE: 'Sound pages' };
export const sourceName = (s) => SOURCES[s] || s.toLowerCase().replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());
export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const percent = (x) => `${Math.round(x * 100)}%`;
// The share still watching at a moment, from the nearest measured point.
export const at = (keep, part) => keep.reduce((a, b) => (Math.abs(b[0] - part) < Math.abs(a[0] - part) ? b : a))[1];
// Where the most people leave within one twentieth of the video, after the first 15 seconds.
// Every video loses people fast at the start, which would hide the scene that needs work.
export function biggestDrop(keep, length) {
  const step = Math.max(1, Math.round(keep.length / 20)), first = keep.findIndex((k) => k[0] * length > 15);
  if (first < 0) return null;
  let best = null;
  for (let i = first; i + step < keep.length; i++) { const lost = keep[i][1] - keep[i + step][1]; if (lost > 0 && (!best || lost > best.lost)) best = { lost, from: keep[i][0] * length, to: keep[i + step][0] * length }; }
  return best;
}

// Plain text to paste into a chat.
export function asText({ checked, videos }) {
  return [`YouTube results, ${new Date(checked).toISOString().slice(0, 16).replace('T', ' ')} UTC. Views now is live, the rest is 2 to 3 days behind.`, ...videos.map((v) => {
    const t = v.total, out = [`\n${v.title}`, `Published ${new Date(v.published).toISOString().slice(0, 16).replace('T', ' ')} UTC (${Math.max(0, Math.round((checked - v.published) / 36e5))} hours before), length ${clock(v.length)}, views now ${v.now}`];
    if (t) out.push(`Views ${t.views}${t.engagedViews != null ? `, really watched ${t.engagedViews}` : ''}, average watched ${clock(t.averageViewDuration)} (${Math.round(t.averageViewPercentage)}%), subscribers +${t.subscribersGained}, likes ${t.likes}, comments ${t.comments}, shares ${t.shares}`);
    else out.push('No detailed numbers yet');
    if (v.keep?.length) out.push(`Still watching: ${v.keep.filter((_, i) => i % 5 === 0 || i === v.keep.length - 1).map((k) => `${clock(k[0] * v.length)} ${percent(k[1])}`).join(', ')}`);
    if (v.from?.length) out.push(`Came from: ${v.from.slice(0, 6).map((f) => `${sourceName(f[0])} ${f[1]}`).join(', ')}`);
    return out.join('\n');
  })].join('\n');
}
