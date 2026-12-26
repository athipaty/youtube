import { useState } from 'react';
import { studioUrl } from './youtube.js';

// Affiliate links are pasted once for each product and used again for every video about it: { [product id]: link }.
const KEY = 'product-links';
export const loadLinks = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
export const saveLinks = (links) => localStorage.setItem(KEY, JSON.stringify(links));

const START = 'สินค้าที่เกี่ยวกับเรื่องนี้: ', NOTE = 'ลิงก์นี้เป็นลิงก์ Affiliate เราได้ค่าคอมมิชชั่นเมื่อมีการสั่งซื้อ';
// The description with the product and its link just before the hashtags. An earlier link is replaced, so it is never there twice.
export function withProduct(description, product, link) {
  const parts = description.split('\n\n').filter((p) => !p.startsWith(START));
  if (product && link) parts.splice(parts.at(-1)?.startsWith('#') ? -1 : parts.length, 0, `${START}${product.name}\n${link}\n${NOTE}`);
  return parts.join('\n\n');
}
const wrongLink = (s) => { try { return new URL(s).protocol !== 'https:' || /[<>\s]/.test(s); } catch { return true; } };

// The product step of one video. YouTube lets only its own pages tag a product, so the button copies the name and opens the video there.
export function Product({ product, link, onLink, videoId, added, onAdded }) {
  const [text, setText] = useState(link || ''), [editing, setEditing] = useState(false), [error, setError] = useState(''), [opened, setOpened] = useState('');
  const save = () => {
    const url = text.trim();
    if (wrongLink(url)) return setError('Paste the whole link. It starts with https://');
    try { onLink(url); setEditing(false); setError(''); } catch { setError('This browser could not save it. Its storage may be full or turned off.'); }
  };
  const open = () => { setOpened('Choose'); navigator.clipboard?.writeText(product.name).then(() => setOpened('Name copied. Choose')).catch(() => {}); };
  const mark = () => { try { onAdded(); setError(''); } catch { setError('This browser could not save it. Its storage may be full or turned off.'); } };
  return (
    <div className="product" role="group" aria-label="Product">
      <p><b>Product</b> <span lang="th">{product.name}</span>{link && !editing && <button className="quiet" onClick={() => { setText(link); setEditing(true); }}>Change link</button>}</p>
      {(!link || editing) && <>
        <label>Your affiliate link for it, only once<input type="url" inputMode="url" placeholder="https://" value={text} onChange={(e) => setText(e.target.value)} /></label>
        <div className="product-row"><a href="https://affiliate.shopee.co.th/" target="_blank" rel="noreferrer">Get a link from Shopee</a><button disabled={!text.trim()} onClick={save}>Save link</button></div>
      </>}
      {link && !editing && !videoId && <p className="note">The link is in the description.</p>}
      {videoId && (added ? <p className="done" role="status">Product added on YouTube.</p> : <>
        <a className="primary big" href={studioUrl(videoId)} target="_blank" rel="noreferrer" onClick={open}>Add the product on YouTube</a>
        {opened && <><p className="note" role="status">{opened} Products on the YouTube page, find it, then save. No Products there means your channel is not in the YouTube Shopping affiliate program yet.</p><button onClick={mark}>I added it</button></>}
      </>)}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
