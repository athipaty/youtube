import { useState } from 'react';
import { addProduct, loadGoogle, signIn, studioUrl } from './youtube.js';

const load = (key, none) => { try { return JSON.parse(localStorage.getItem(key)) || none; } catch { return none; } };
const save = (key, x) => localStorage.setItem(key, JSON.stringify(x));
const NO_STORE = 'This browser could not save it. Its storage may be full or turned off.';

// The owner's Shopee Affiliate ID, typed once. Every link is made from it. It is not a secret: it is visible in each link.
export const loadId = () => load('shopee-affiliate-id', '');
export const saveId = (id) => save('shopee-affiliate-id', id);
// Links pasted by hand in an earlier version still win: { [product id]: link }.
export const loadLinks = () => load('product-links', {});
// Products the owner changed: { [video]: { id, name } }.
export const loadChoices = () => load('product-choices', {});
export const saveChoices = (choices) => save('product-choices', choices);

// Shopee's own format for making a link: help.shopee.co.th, article 172214. It opens a search for the product, so it never points at a sold-out item.
export const makeLink = (product, id) => `https://s.shopee.co.th/an_redir?origin_link=${encodeURIComponent(`https://shopee.co.th/search?keyword=${encodeURIComponent(product.name)}`)}&affiliate_id=${id}`;

// For videos that were not made here: the first line with a word from the title, then from the description.
const FITS = [
  ['หมวกกันน็อก', /หมวกกันน็อก|มอเตอร์ไซค์/],
  ['ถุงนอนกันหนาว', /เต็นท์|แคมป์/],
  ['แผ่นกันลื่นในห้องน้ำ', /ห้องน้ำ|อาบน้ำ|ลื่นล้ม|หกล้ม/],
  ['เครื่องวัดความดัน', /ความดัน|โรคไต|หลอดเลือด|หัวใจ|เค็ม|โซเดียม|สโตรก/], ['เครื่องเตือนแก๊สรั่ว', /แก๊ส/], ['ค้อนทุบกระจกรถ', /รถตู้|ติดในรถ|ติดอยู่ในรถ/],
  ['กล้องติดรถยนต์', /ขับรถ|หลับใน|อุบัติเหตุ|รถชน/], ['เสื้อชูชีพเด็ก', /จมน้ำ|ตกน้ำ/], ['กรรไกรตัดอาหารเด็ก', /สำลัก/], ['สายจูงสุนัข', /หมา|สุนัข|แมว/],
  ['นาฬิกา GPS ผู้สูงอายุ', /สมองเสื่อม|อัลไซเมอร์|หลงทาง/], ['กระเป๋าใส่ยา', /กินยา|ซองยา/], ['กระบอกน้ำพกพา', /เบาหวาน|น้ำตาล|ชาเย็น|ดื่มน้ำ/],
  ['แฟ้มเก็บเอกสาร', /กฎหมาย|ลาออก|เลิกจ้าง|ดอกเบี้ย|หนี้|สัญญา/], ['ขาตั้งมือถือ', /มิจฉาชีพ|คอลเซ็นเตอร์|หลอกโอน/], ['กระปุกออมสิน', /ออม|เงินเดือน|กระปุก/],
  ['ไฟฉายฉุกเฉิน', /น้ำท่วม|ไฟดับ|ไฟไหม้|แผ่นดินไหว/], ['กล่องข้าวเก็บความร้อน', /กินข้าว|อาหาร|แม่|พ่อ/], ['ชุดปฐมพยาบาล', /ปฐมพยาบาล|เจ็บ|แผล|สุขภาพ|โรค/],
];
export function suggest(title = '', description = '') {
  const name = (FITS.find(([, word]) => word.test(title)) || FITS.find(([, word]) => word.test(description)) || ['สมุดจดบันทึก'])[0];
  return { id: name, name };
}

const START = 'สินค้าที่เกี่ยวกับเรื่องนี้: ', NOTE = 'ลิงก์นี้เป็นลิงก์ Affiliate เราได้ค่าคอมมิชชั่นเมื่อมีการสั่งซื้อ';
// The description with the product and its link just before the hashtags. An earlier link is replaced, so it is never there twice.
export function withProduct(description, product, link) {
  const parts = description.split('\n\n').filter((p) => !p.startsWith(START));
  if (product && link) parts.splice(parts.at(-1)?.startsWith('#') ? -1 : parts.length, 0, `${START}${product.name}\n${link}\n${NOTE}`);
  return parts.join('\n\n');
}

// The product's name, which can be copied (to find it in Studio or Shopee) and changed.
function Name({ product, onChoose }) {
  const [text, setText] = useState(null), [error, setError] = useState(''), [copied, setCopied] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(product.name); setError(''); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setError('Your browser did not allow copying. Hold the name to copy it.'); } };
  const keep = () => { const name = text.trim(); try { if (name !== product.name) onChoose({ id: name, name }); setText(null); setError(''); } catch { setError(NO_STORE); } };
  return text === null ? <><p><b>Product</b> <span lang="th">{product.name}</span><span className="name-buttons"><button aria-label={`Copy ${product.name}`} onClick={copy}><span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span></button>{onChoose && <button className="quiet" onClick={() => setText(product.name)}>Change</button>}</span></p>{error && <p className="error" role="alert">{error}</p>}</>
    : <><label>Product<input lang="th" value={text} onChange={(e) => setText(e.target.value)} /></label><button disabled={!text.trim() || /[<>]/.test(text)} onClick={keep}>Save product</button>{error && <p className="error" role="alert">{error}</p>}</>;
}
function AskId({ onId }) {
  const [text, setText] = useState(''), [error, setError] = useState('');
  const keep = () => { const id = text.replace(/\s/g, ''); if (!/^\d{5,}$/.test(id)) return setError('The ID is only numbers. Copy it from the Shopee app.'); try { onId(id); } catch { setError(NO_STORE); } };
  return (<>
    <label>Your Shopee Affiliate ID, only once<input inputMode="numeric" value={text} onChange={(e) => setText(e.target.value)} /></label>
    <p className="note">In the Shopee app: Me, Affiliate Program, Account, Account settings.</p>
    <button disabled={!text.trim()} onClick={keep}>Save ID</button>
    {error && <p className="error" role="alert">{error}</p>}
  </>);
}

// The product of one video. A new upload takes the link along by itself. A video already on YouTube gets it with one button.
export function ProductStep({ product, link, onId, onChoose, videoId, added, onAdded }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const add = async () => {
    setBusy(true); setError('');
    try { await addProduct(videoId, (d) => withProduct(d, product, link), await signIn(undefined, true)); onAdded(); } catch (e) { setError(e.message); }
    setBusy(false);
  };
  return (
    <div className="product" role="group" aria-label="Product">
      <Name key={product.id} product={product} onChoose={busy || (videoId && added) ? null : onChoose} />
      {!link && <AskId onId={onId} />}
      {link && !videoId && <p className="note">Its link goes to YouTube with the video. <a href={link} target="_blank" rel="noreferrer">Open the link</a></p>}
      {videoId && (added ? <p className="done" role="status">Product added. <a href={studioUrl(videoId)} target="_blank" rel="noreferrer">Tag it in YouTube Studio too</a></p>
        : link && <button className="primary big" disabled={busy} onClick={add}>{busy ? 'Adding it to YouTube' : 'OK, add it'}</button>)}
      {videoId && !added && <button className="quiet" disabled={busy} onClick={() => { try { onAdded(); } catch { setError(NO_STORE); } }}>I already added one</button>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}

// Every video on YouTube without a product, with the one that fits it, and one button for all of them.
// videos: [{ key, title, cover, product, link, youtube }]
export function AllProducts({ videos, onId, onChoose, onAdded }) {
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(''), [error, setError] = useState(''), [done, setDone] = useState('');
  const n = videos.length, many = (x) => `${x} video${x === 1 ? '' : 's'}`, ready = videos.every((v) => v.link);
  const all = async () => {
    setError(''); setDone(''); setBusy('Waiting for Google sign-in');
    let added = 0, failed = 0, why = '';
    try {
      const access = await signIn(undefined, true);
      for (const [i, v] of videos.entries()) {
        setBusy(`Adding ${i + 1} of ${n}. Keep this page open.`);
        try { await addProduct(v.youtube.id, (d) => withProduct(d, v.product, v.link), access); }
        // One video can be refused by itself. A lost sign-in, a used-up limit or no connection would stop the others too.
        catch (e) { if (e.status !== 400 && e.status !== 404) throw e; failed++; why = e.message; continue; }
        onAdded(v.key); added++;
      }
    } catch (e) { why = e.message; }
    setBusy(''); if (added) setDone(`Added to ${many(added)}.`);
    if (why) setError(`${failed ? `${many(failed)} could not be changed. ` : ''}${why}`);
  };
  if (!n && !done) return null;
  return (<>
    {n > 0 && <button className="past-toggle" aria-expanded={open} onClick={() => { setOpen(!open); loadGoogle().catch(() => {}); }}><span>{open ? '▾ Hide' : '▸ Add products to'} videos without one</span><small>{many(n)}</small></button>}
    {done && <p className="done" role="status">{done}</p>}
    {error && <p className="error" role="alert">{error}</p>}
    {n > 0 && open && <div className="all-products">
      {ready ? <button className="primary big" disabled={!!busy} onClick={all}>{busy || `OK, add to all ${n}`}</button> : <div className="product"><AskId onId={onId} /></div>}
      <ul>{videos.map((v) => (
        <li key={v.key}><img src={v.cover} alt={v.title} title={v.title} /><div className="product">
          <Name key={v.product.id} product={v.product} onChoose={busy ? null : (p) => onChoose(v.key, p)} />
          <button className="quiet" disabled={!!busy} onClick={() => { try { onAdded(v.key); } catch { setError(NO_STORE); } }}>I already added one</button>
        </div></li>
      ))}</ul>
    </div>}
  </>);
}
