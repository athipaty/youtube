// Finds photos on Wikimedia Commons that are public domain or CC0:
// free to copy, edit and use in videos, with no credit required.
const API = 'https://commons.wikimedia.org/w/api.php';
const FREE = /^(cc0|public domain|pd\b|pd-|no restrictions)/i;
const plain = (html = '') => new DOMParser().parseFromString(html, 'text/html').body.textContent.trim();

export async function searchPhotos(query) {
  const params = new URLSearchParams({
    action: 'query', format: 'json', origin: '*', generator: 'search', gsrnamespace: '6', gsrlimit: '50',
    gsrsearch: `${query} filetype:bitmap incategory:"CC-Zero|PD-self|PD US Government"`,
    prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '1920',
  });
  const res = await fetch(`${API}?${params}`);
  if (!res.ok) throw new Error(`Photo search failed (${res.status}). Try again in a minute.`);
  const pages = Object.values((await res.json()).query?.pages || {}).sort((a, b) => a.index - b.index);
  return pages.flatMap((p) => {
    const i = p.imageinfo?.[0], m = i?.extmetadata || {}, license = m.LicenseShortName?.value || '';
    if (!i || !FREE.test(license) || !/jpeg|png/.test(i.mime) || Math.min(i.width, i.height) < 900) return [];
    return [{ url: i.thumburl || i.url, full: i.url, page: i.descriptionurl, license, author: plain(m.Artist?.value).slice(0, 80), title: p.title.replace(/^File:|\.\w+$/g, '') }];
  });
}

const images = new Map();
export const loadedImage = (url) => images.get(url);
async function fetchImage(src) {
  const img = new Image(); img.crossOrigin = 'anonymous'; img.src = src;
  await img.decode();
  return img;
}
export async function loadImage({ url, full }) {
  if (images.has(url)) return;
  try {
    // If the resized copy is unavailable, use the original file.
    images.set(url, await fetchImage(url).catch((e) => { if (!full || full === url) throw e; return fetchImage(full); }));
  } catch { throw new Error('A photo could not be loaded. Choose it again, or remove it.'); }
}

// Shrinks a photo from the person's own device so that it can be saved with the project.
export async function readUpload(file) {
  let bmp;
  try { bmp = await createImageBitmap(file); } catch { throw new Error('That file is not a photo this browser can open.'); }
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return { url: c.toDataURL('image/jpeg', 0.8), title: file.name, license: 'Your photo' };
}
