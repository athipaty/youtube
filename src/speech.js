// Writes numbers out as Thai words before the text goes to the voice service,
// which can misread digits such as 10,000. Captions still show the digits.
const DIGITS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
const PLACES = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน'];

function whole(digits) {
  const s = digits.replace(/^0+(?=\d)/, '');
  if (s === '0') return DIGITS[0];
  if (s.length > 6) {
    const low = s.slice(-6);
    return `${whole(s.slice(0, -6))}ล้าน${/^0+$/.test(low) ? '' : /^0+1$/.test(low) ? 'เอ็ด' : whole(low)}`;
  }
  return [...s].map((d, i) => {
    const place = s.length - 1 - i;
    if (d === '0') return '';
    if (place === 1 && d === '1') return 'สิบ';
    if (place === 1 && d === '2') return 'ยี่สิบ';
    if (place === 0 && d === '1' && s.length > 1) return 'เอ็ด';
    return DIGITS[d] + PLACES[place];
  }).join('');
}
const oneByOne = (s) => [...s].map((d) => DIGITS[d]).join('');

export function numberToThai(raw) {
  const [int, frac] = raw.replace(/,/g, '').split('.');
  // Phone numbers and codes start with 0 and are read one digit at a time.
  const head = int.length > 1 && int[0] === '0' ? oneByOne(int) : whole(int);
  return frac ? `${head}จุด${oneByOne(frac)}` : head;
}

const NUMBER = '\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?';
const UNITS = { 'ซม.': 'เซนติเมตร', 'กม.': 'กิโลเมตร', 'กก.': 'กิโลกรัม', 'ชม.': 'ชั่วโมง', '%': 'เปอร์เซ็นต์' };

export const COUNTED = 'ลิตร|มิลลิกรัม|หน่วย|ช้อนชา|บาท|สตางค์|คน|ปี|เดือน|สัปดาห์|วัน|ชั่วโมง|นาที|วินาที|ครั้ง|ร้อย|พัน|หมื่น|แสน|ล้าน|เปอร์เซ็นต์|เซนติเมตร|กิโล|เมตร|องศา|เท่า|ใบ|ตัว|อย่าง|ข้อ|แก้ว|ชั้น|กระป๋อง|ขวด|เหรียญ|อัน|ชิ้น|เรื่อง|แห่ง|คำ';

export function toSpeech(text) {
  return text
    .replace(/\|/g, '') // only for the captions
    .replace(/กรุงเทพฯ/g, 'กรุงเทพ')
    .replace(/[๐-๙]/g, (d) => d.charCodeAt(0) - 0x0e50)
    // Hotlines and phone numbers are read digit by digit. Digits are joined, because the voice
    // breaks up when they are spaced out; long numbers are grouped as people say them (3-3-4).
    .replace(/(โทร|สายด่วน|เบอร์|หมายเลข)\s*(\d[\d-]{2,})(?![\d-])(?!\s*(?:บาท|ครั้ง|คน|นาที|ชั่วโมง|วัน|สาย))/g, (_, w, n) => `${w} ${n.replace(/-/g, '').replace(/^(\d{2,3})(\d{3})(\d{4})$/, '$1 $2 $3').replace(/\d/g, (d) => DIGITS[d])}`)
    .replace(new RegExp(`฿\\s*(${NUMBER})`, 'g'), '$1 บาท')
    .replace(new RegExp(`(${NUMBER})\\s*(ซม\\.|กม\\.|กก\\.|ชม\\.|%)`, 'g'), (_, n, u) => `${n} ${UNITS[u]}`)
    .replace(new RegExp(`(${NUMBER})\\s*[-–]\\s*(?=\\d)`, 'g'), '$1ถึง')
    // The voice sounds the last letter of โทร (call), so it is given โท, as people say it.
    // Longer words such as โทรศัพท์, โทรทัศน์ and โทรม keep their spelling.
    .replace(/โทร(?!ศัพ|ทัศ|เลข|สาร|มาตร|จิต|คมนาคม|ม(?!า))/g, 'โท')
    // The nickname บาส is said with a high tone. As written, the voice reads it like บาด (a cut).
    .replace(/บาส(?!เ)/g, 'บ๊าส')
    // Thai is typed with spaces around numbers and after ๆ, but nobody pauses there when speaking.
    .replace(/ๆ\s+(?=[ก-ฮเ-ไ])/g, 'ๆ')
    .replace(new RegExp(`\\s*(${NUMBER})(?:\\s+(?=(?:${COUNTED})))?`, 'g'), (_, n) => numberToThai(n));
}
