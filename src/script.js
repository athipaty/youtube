// A narration can hold pauses and lines spoken by characters:
//   บ่ายวันหนึ่ง มีเบอร์แปลกโทรมา // {ขู่: ผมโทรจากสถานีตำรวจครับ}
// "//" ends a sentence with a short pause. {name: ...} uses that character's voice,
// so a man's line ending in ครับ is not read by a woman.
export const CHARACTERS = {
  ชาย: 'th-TH-Chirp3-HD-Puck',
  หญิง: 'th-TH-Chirp3-HD-Leda',
  หลาน: 'th-TH-Chirp3-HD-Leda',
  พ่อ: 'th-TH-Chirp3-HD-Charon',
  หมอ: 'th-TH-Chirp3-HD-Aoede',
  เฮีย: 'th-TH-Chirp3-HD-Orus',
  ทนาย: 'th-TH-Chirp3-HD-Despina',
  ก้อง: 'th-TH-Chirp3-HD-Schedar',
  ผู้จัดการ: 'th-TH-Chirp3-HD-Erinome',
  ลุง: 'th-TH-Chirp3-HD-Sadaltager',
  เจ้าหน้าที่: 'th-TH-Chirp3-HD-Callirrhoe',
  แม่ฟ่าง: 'th-TH-Chirp3-HD-Autonoe',
  ไรเดอร์: 'th-TH-Chirp3-HD-Iapetus',
  เจ้าของร้าน: 'th-TH-Chirp3-HD-Algieba',
  ยายอิ่ม: 'th-TH-Chirp3-HD-Vindemiatrix',
  บาส: 'th-TH-Chirp3-HD-Zubenelgenubi',
  เภสัชกร: 'th-TH-Chirp3-HD-Zephyr',
  ใบเฟิร์น: 'th-TH-Chirp3-HD-Laomedeia',
  ต้า: 'th-TH-Chirp3-HD-Umbriel',
  หมอเดช: 'th-TH-Chirp3-HD-Rasalgethi',
  แม่: 'th-TH-Chirp3-HD-Sulafat',
  ป้า: 'th-TH-Chirp3-HD-Gacrux',
  มะลิ: 'th-TH-Chirp3-HD-Achernar',
  ครูฝน: 'th-TH-Chirp3-HD-Pulcherrima',
  พ่อบุญ: 'th-TH-Chirp3-HD-Sadachbia',
  โอม: 'th-TH-Chirp3-HD-Fenrir',
  หมอก้าน: 'th-TH-Chirp3-HD-Enceladus',
  แม่สาย: 'th-TH-Chirp3-HD-Gacrux',
  เอก: 'th-TH-Chirp3-HD-Achird',
  น้องอุ่น: 'th-TH-Chirp3-HD-Leda',
  ป้าพร: 'th-TH-Chirp3-HD-Autonoe',
  ชัย: 'th-TH-Chirp3-HD-Schedar',
  พยาบาล: 'th-TH-Chirp3-HD-Callirrhoe',
  ลุงเข้ม: 'th-TH-Chirp3-HD-Sadaltager',
  มิน: 'th-TH-Chirp3-HD-Aoede',
  ไผ่: 'th-TH-Chirp3-HD-Iapetus',
  ลุงพล: 'th-TH-Chirp3-HD-Rasalgethi',
  แม่น้องปัน: 'th-TH-Chirp3-HD-Erinome',
  น้องปัน: 'th-TH-Chirp3-HD-Laomedeia',
  พี่สมาน: 'th-TH-Chirp3-HD-Umbriel',
  ฝ้าย: 'th-TH-Chirp3-HD-Despina',
  หมอแพร: 'th-TH-Chirp3-HD-Vindemiatrix',
  ปู่ทอง: 'th-TH-Chirp3-HD-Sadachbia',
  ข้าวหอม: 'th-TH-Chirp3-HD-Leda',
  พ่อวิทย์: 'th-TH-Chirp3-HD-Alnilam',
  พี่นัท: 'th-TH-Chirp3-HD-Zubenelgenubi',
  หมอวิว: 'th-TH-Chirp3-HD-Kore',
  พี่ตั้ม: 'th-TH-Chirp3-HD-Umbriel',
  ป้านิด: 'th-TH-Chirp3-HD-Zephyr',
  แม่บัว: 'th-TH-Chirp3-HD-Vindemiatrix',
  ลุงข้างบ้าน: 'th-TH-Chirp3-HD-Algieba',
  ยายละม่อม: 'th-TH-Chirp3-HD-Gacrux',
  น้องกล้า: 'th-TH-Chirp3-HD-Leda',
  พ่อแดน: 'th-TH-Chirp3-HD-Alnilam',
  น้องหวาน: 'th-TH-Chirp3-HD-Laomedeia',
  ขู่: 'th-TH-Chirp3-HD-Algenib',
};

export function parseScript(text) {
  const parts = [];
  const add = (s, voice) => s.split('//').forEach((x) => { const t = x.trim(); if (t) parts.push({ text: t, voice }); });
  let at = 0;
  for (const m of text.matchAll(/\{\s*([^:{}]+?)\s*:\s*([^{}]*)\}/g)) {
    add(text.slice(at, m.index));
    add(m[2], CHARACTERS[m[1]]);
    at = m.index + m[0].length;
  }
  add(text.slice(at));
  return parts;
}
