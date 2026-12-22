import { pickScene } from './scenes.js';

export const VOICES = [
  ['th-TH-Chirp3-HD-Charon', 'Charon (male)'], ['th-TH-Chirp3-HD-Puck', 'Puck (male)'],
  ['th-TH-Chirp3-HD-Kore', 'Kore (female)'], ['th-TH-Chirp3-HD-Aoede', 'Aoede (female)'],
];
const KEY = 'thai-shorts-project';
let n = 0;
export const newScene = (text = '', extra = {}) => ({ id: `${Date.now().toString(36)}-${n++}`, text, scene: pickScene(text), auto: true, big: '', ...extra });

export const sampleProject = () => ({
  title: 'ดวงจันทร์กำลังหนีเรา', voice: VOICES[0][0], rate: 1.1, music: true, effects: true,
  scenes: [
    newScene('รู้ไหมว่า ดวงจันทร์กำลังค่อยๆ หนีไปจากเรา', { scene: 'moon', auto: false, big: 'ดวงจันทร์กำลังหนี!' }),
    newScene('ทุกปี ดวงจันทร์จะโคจรห่างจากโลกออกไป ประมาณ 3.8 เซนติเมตร', { scene: 'earth', auto: false, big: '3.8 ซม. ต่อปี' }),
    newScene('สาเหตุก็คือ น้ำขึ้นน้ำลงในมหาสมุทร ที่คอยผลักดวงจันทร์ออกไปทีละนิด', { scene: 'ocean', auto: false }),
    newScene('และมันยังทำให้โลกหมุนช้าลงด้วย เมื่อ 1,400 ล้านปีก่อน หนึ่งวันมีแค่ประมาณ 18 ชั่วโมงเท่านั้น', { scene: 'clock', auto: false, big: '1 วัน = 18 ชม.' }),
    newScene('คืนนี้ ลองเงยหน้ามองดวงจันทร์ดูสิ เพราะพรุ่งนี้ มันจะอยู่ไกลกว่าเดิมอีกนิดเดียว', { scene: 'city', auto: false }),
  ],
});

export function loadProject() {
  try { const p = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(p?.scenes) && p.scenes.length) return { music: true, effects: true, ...p }; } catch { /* start from the sample */ }
  return sampleProject();
}
// Returns false when the browser has no room left, which many uploaded photos can cause.
export const saveProject = (p) => { try { localStorage.setItem(KEY, JSON.stringify(p)); return true; } catch { return false; } };
