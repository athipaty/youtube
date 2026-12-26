import { useSyncExternalStore } from 'react';
import { withProduct } from './Product.jsx';
import { fileUrl } from './youtube.js';

// Schedules a finished video on the owner's Facebook Page, straight from the browser.
// The App ID only names the owner's own Meta app. There is no app secret here, and access is kept in memory only.
const KEY = 'facebook-app-id', CHOSEN = 'facebook-page', VERSION = 'v27.0';
const SCOPE = 'pages_show_list,pages_read_engagement,pages_manage_posts';
const get = (key) => { try { return localStorage.getItem(key) || ''; } catch { return ''; } };
// The owner's app. An App ID is public: every sign-in window shows it.
const APP_ID = import.meta.env.VITE_FACEBOOK_APP_ID ?? '1864498378197170';
let state = { appId: get(KEY) || APP_ID, page: null, pages: [] }; // page: { id, name, access_token }
const listeners = new Set();
const set = (x) => { state = { ...state, ...x }; listeners.forEach((f) => f()); };
export const useFacebook = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => state);

let library;
// Load this before the button is pressed: browsers block a sign-in window that opens late.
export function loadFacebook() {
  if (!state.appId) return Promise.resolve();
  library ||= new Promise((resolve, reject) => {
    const s = document.createElement('script'); s.src = 'https://connect.facebook.net/en_US/sdk.js'; s.async = true;
    s.onload = () => { window.FB.init({ appId: state.appId, version: VERSION, cookie: false, xfbml: false }); resolve(); };
    s.onerror = () => { library = null; s.remove(); reject(new Error('Could not load Facebook sign-in. An ad blocker may be stopping it.')); };
    document.head.append(s);
  });
  return library;
}
export function saveAppId(id) {
  localStorage.setItem(KEY, id); set({ appId: id, page: null, pages: [] });
  if (window.FB) window.FB.init({ appId: id, version: VERSION, cookie: false, xfbml: false });
}

function problem(status, text) {
  let e = {}; try { e = JSON.parse(text).error || {}; } catch { /* not JSON */ }
  if (e.code === 190) set({ page: null, pages: [] });
  const said = e.error_user_msg || e.message || '';
  return Object.assign(new Error(e.code === 190 ? 'Your Facebook sign-in ran out. Connect Facebook again.'
    : e.code === 200 || e.code === 10 ? `Facebook did not allow this app to post on the Page. Connect again and allow everything it asks for. ${said}`.trim()
    : `Facebook did not take the video (${status}${e.code ? `, ${e.code}` : ''}). ${said}`.trim()), { code: e.code, status });
}
const LOST = 'The connection to Facebook dropped. Look at the planned posts in Meta Business Suite before you try again, so it is not posted twice.';
async function call(url, options, lost = 'Could not reach Facebook. Check your connection and try again.') {
  const res = await fetch(url, options).catch(() => { throw new Error(lost); });
  const text = await res.text();
  if (!res.ok) throw problem(res.status, text);
  return JSON.parse(text);
}

export async function connect() {
  await loadFacebook();
  const r = await new Promise((resolve) => { window.FB.login(resolve, { scope: SCOPE, auth_type: 'rerequest' }); });
  if (!r.authResponse) throw new Error('Facebook sign-in was closed before it finished.');
  const { data = [] } = await call(`https://graph.facebook.com/${VERSION}/me/accounts?${new URLSearchParams({ fields: 'id,name,access_token', limit: '100', access_token: r.authResponse.accessToken })}`);
  const pages = data.filter((p) => p.access_token);
  if (!pages.length) throw new Error('Facebook did not share a Page. Connect again and choose your Page in the Facebook window.');
  set({ pages, page: pages.find((p) => p.id === get(CHOSEN)) || (pages.length === 1 ? pages[0] : null) });
}
export function choosePage(id) { set({ page: state.pages.find((p) => p.id === id) || null }); try { localStorage.setItem(CHOSEN, id); } catch { /* only the memory of the choice is lost */ } }

// Sign-in, permission and too-many-requests answers have nothing to do with the link in the text.
const NOT_THE_LINK = [4, 10, 17, 32, 190, 200, 341, 613];
// at: a time in milliseconds, from 10 minutes to 6 months ahead.
// Returns { id, linked }: Facebook's id for the video, and whether the affiliate link went with it.
// Facebook limits posts with links on some Pages, so a refused video is sent once more without its link.
export async function scheduleOnPage(video) {
  const linked = !!video.link && video.description.includes(video.link);
  try { return { id: await sendVideo(video), linked }; } catch (e) {
    if (!linked || !(e.status >= 400 && e.status < 500) || NOT_THE_LINK.includes(e.code)) throw e;
    return { id: await sendVideo({ ...video, description: withProduct(video.description) }), linked: false };
  }
}
async function sendVideo({ file, title, description, at, getVideo, getThumb }) {
  const { page } = state, thumb = await getThumb?.().catch(() => null);
  const send = (extra) => {
    const form = new FormData();
    const fields = { access_token: page.access_token, title: title.replace(/\s*#shorts\b/i, '').trim(), description, published: 'false', unpublished_content_type: 'SCHEDULED', scheduled_publish_time: String(Math.floor(at / 1000)) };
    for (const [k, v] of Object.entries(fields)) form.append(k, v);
    if (thumb) form.append('thumb', thumb, 'cover.jpg');
    for (const [k, v] of Object.entries(extra)) if (v instanceof Blob) form.append(k, v, 'video.mp4'); else form.append(k, v);
    return call(`https://graph-video.facebook.com/${VERSION}/${page.id}/videos`, { method: 'POST', body: form }, LOST);
  };
  // Facebook fetches the file from our storage by itself. If it says it cannot (389), the browser sends the file.
  const { id } = await send({ file_url: fileUrl(file) }).catch(async (e) => { if (e.code !== 389) throw e; return send({ source: await getVideo() }); });
  return id;
}
