import { parseScript } from './script.js';
import { COUNTED, toSpeech } from './speech.js';
import { SCENES, W, H, easeOut } from './scenes.js';

export const FPS = 30;
const GAP = 0.4; // quiet time after each scene's narration
const FADE = 0.35;
export const quick = (rate) => (rate > 1.1 ? 0.55 : 1); // fast stories get shorter pauses too
const CAPTION_CHARS = 17;

// Thai vowel and tone marks sit above or below a letter and take no width.
const visible = (s) => s.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E\s]/g, '').length;

// These words belong to the word after them. Splitting ไม่ | แน่นอน would show the opposite meaning.
const LEADING = new Set(['ไม่', 'ไม่ได้', 'อย่า', 'ห้าม', 'ค่า', 'การ', 'ความ', 'ที่', 'จะ', 'และ', 'หรือ', 'แต่', 'เมื่อ', 'ใน', 'ราว', 'แค่', 'ประมาณ']);
// Numbers also stay with their unit (18 ชั่วโมง).
const leads = (w) => LEADING.has(w) || /^[\d,.]+$/.test(w || '');

// Pairs the browser treats as two words but that read as one.
const PAIRS = ['เฉยๆนะ', 'สร้างผิวใหม่', 'กลายเป็น', 'จุดที่นานที่สุด', 'จะกัดมีดโกน', 'ให้กร่อน', 'ทำให้ผมแก่เร็ว', 'โดยไม่รู้ตัว', 'ที่ผมกลัวที่สุด', 'ผมเสื่อมถาวร', 'สามสิบห้าองศา', 'จอดตากแดด', 'แบตเต็มร้อย', 'สี่สิบองศา', 'ความจุหายไป', 'ราวหนึ่งในสาม', 'อิ่มเกินไป', 'หยุดชาร์จที่แปดสิบ', 'รอให้แบตหมด', 'แบตรุ่นเก่า', 'ปัดแอปทิ้ง', 'แทบไม่กินไฟเลย', 'กินไฟมากกว่า', 'เสื่อมไว', 'ฝาหลังนูน', 'แปลว่าผมบวม', 'ส่งศูนย์ทันที', 'กี่เปอร์เซ็นต์', 'ฉันแค่หลอกสมองคุณ', 'ไม่ได้ไหม้นะคะ', 'น้ำตากับน้ำมูก', 'ร่างกายก็เลยเหงื่อแตก', 'ไม่ใช่รสชาติ', 'ตัวจับความร้อน', 'สี่สิบสามองศา', 'กดปุ่มนั้นได้เลย', 'น้ำมูกน้ำตา', 'ดื่มน้ำเปล่า', 'ไม่ละลายในน้ำ', 'แค่แป๊บเดียว', 'นมไขมันศูนย์', 'ชนะน้ำเปล่า', 'อย่าเขี่ยแค่เมล็ด', 'เยื่อสีขาว', 'ตรงที่เมล็ดติดอยู่', 'จนแหลก', 'กินฉันแล้วไม่แสบ', 'พาเมล็ด', 'ใส่ฉันกี่เม็ด', 'ยังไม่หาว', 'คุณเก่งมาก', 'ส่งต่อได้', 'ได้ยินแค่เสียง', 'คลิปคนหาว', 'หาวตามไป', 'ราวสี่คน', 'หาวตามใคร', 'หาวตามคนได้', 'ต่อหน้าน้องหมาดู', 'นักวิจัยเปิดคลิป', 'อย่าเพิ่งหาว', 'สี่ถึงห้าขวบ', 'ความรู้สึกคนอื่น', 'ขาดออกซิเจน', 'สมองเย็นลง', 'สิบห้านาที', 'ลมหายใจคุณมา', 'ไกลกว่าสิบเมตร', 'เสื้อดำกับเสื้อแดง', 'ตัดสินใจเลือกคุณ', 'เพราะกลิ่นผิว', 'กรดไขมันบนผิว', 'มีแต่ตัวเมีย', 'เป็นร้อยฟอง', 'จานรองกระถาง', 'เทน้ำขังทิ้ง', 'ทายากันยุง', 'บินสู้ลมไม่ไหว', 'เที่ยวทั่วครัว', 'บนไก่ดิบ', 'ไปกับหยดน้ำ', 'จานสะอาดของคุณ', 'ใช้กระดาษเช็ด', 'ถึง 6 คน', 'เจอเชื้อในอ่าง', 'กระเด็นไปทั่ว', 'เอาไปต้ม', 'นั่งรอบนผักสด', 'ไม่ได้ผ่านไฟ', 'ท้องเสียได้ทั้งบ้าน', 'ขอบคุณล่วงหน้า', 'ผมจะทำงาน', 'ไม่ได้ดื่มเหล้า', 'ช้าเหมือนคน', 'แอลกอฮอล์ในเลือด', 'ไปชงกาแฟ', 'ชนเส้นที่กฎหมาย', 'ครบ 24 ชั่วโมง', 'แต่กาแฟไม่ได้', 'ไม่ได้เติมแรงให้ผม', 'ปิดไฟเตือน', 'ว่าง่วงเอาไว้', 'ไม่กี่วินาที', 'ที่ความเร็ว', 'สมุดการบ้านของหนู', 'ยางลบรูปหมี', 'อ่านหนังสือไม่ออก', 'ทำงานก่อสร้าง', 'ทำงานล่วงเวลา', 'ปิดตั้งแต่', 'เก้าอี้ตัวเล็ก', 'เปิดกระเป๋าพ่อ', 'ก็ได้ยินเสียงเบาๆ', 'ขายของ', 'ซื้อไข่ร้านฉัน', 'ได้ยินเสียงเบาๆ', 'ลูกชายของฉัน', 'ไปขายของ', 'มาให้ผมกินทุกเช้า', 'รองเท้ายังอยู่', 'ไข่ของยาย', 'ล้มอยู่ในครัว', 'ถึงบ้านปลอดภัย', 'ค่อยๆวิ่งไป', 'เกือบชนแม่แล้วนะ', 'อยู่ๆก็มี', 'แก้วละชั่วโมง', 'ในตัวเลย', 'บนถนนราวครึ่งหนึ่ง', 'เหยียบเบรกช้า', 'พี่ตั้ม', 'พี่จอย', 'ป้านิด', 'ใกล้ๆเอง', 'แค่คืบเดียว', 'ห่างจากบ้าน', '3 อย่าง', 'ไม่ได้กลิ่นอะไรเลย', 'เพื่อนรักของผม', 'หน้าบ้าน', 'ไม่ยอมไปไหน', 'วิ่งมากอดผม', 'สองวันต่อมา', 'มากางเต็นท์', 'มากางเต็นท์บนดอย', 'ครอบครัวผม', 'หมาอย่างผม', 'จมูกหมาอย่างผม', 'แก๊สพิษ', 'ปล่อยแก๊สพิษ', 'จะปล่อยแก๊สพิษ', 'ออกมาตลอดเวลา', 'ออกมาตลอดเวลาค่ะ', 'ตลอดเวลา', 'พ่อผม', 'ขนผม', 'กางเต็นท์', 'บนดอย', 'ในเต็นท์', 'หน้าเต็นท์', 'รอบเต็นท์', 'ผ้าเต็นท์', 'เต็นท์ข้างๆ', 'ถุงนอนหนาๆ', 'เตาถ่าน', 'ผิดปกติ', 'ปิดสนิท', 'รูดซิป', 'เปื้อนโคลน', 'ย่างหมู', 'รถพยาบาล', 'ไม่ได้กลิ่น', 'ไม่ได้กลิ่นเลย', 'ไม่รู้ตัว', 'ไม่ขยับ', 'ไม่ตื่น', 'จมูกหมา', 'นอนไม่หลับ', 'ยังอยู่ครบ', 'สุดแรง', 'รูใหญ่', 'ส่องไฟดู', 'อากาศข้างนอก', 'ตั้งแต่นั้นมา', 'สามชิ้น', 'ช่วยกัน', 'ช่วยกันแก้', 'พาปู่ไปโรงพยาบาล', 'ไปโรงพยาบาล', 'มา5วันแล้ว', 'แล้วค่อยๆก้าว', 'ค่อยๆก้าว', 'นักสืบ', 'นักสืบประจำบ้าน', 'ประจำบ้าน', 'เบื้องหลัง', 'สอบปากคำ', 'เบาะแส', 'เบาะแสแรก', 'เบาะแสที่สอง', 'ผ้าเช็ดตัว', 'แห้งสนิท', 'แป้งเย็น', 'ห้องน้ำ', 'หน้าห้องน้ำ', 'พื้นห้องน้ำ', 'ในห้องน้ำ', 'เกาะผนัง', 'รอยช้ำ', 'ที่เกิดเหตุ', 'ลื่นพรืด', 'ลื่นล้ม', 'ปู่ย่าตายาย', 'ผู้สูงอายุ', 'แผ่นกันลื่น', 'ปูแผ่นกันลื่น', 'ราวจับ', 'ติดราวจับ', 'ร้องเพลง', 'หอมฟุ้ง', 'ลูบหัวหนู', 'ปิดคดี', 'อาบน้ำ', 'ไม่ยอมอาบน้ำ', 'กล้าบอก', 'แค่ก้าวเดียว', 'ครั้งเดียว', 'เหมือนเดิม', 'ใช่ไหมคะ', 'เครื่องวัด', 'เครื่องวัดความดัน', 'บอกเขา', 'เหลือเกิน', 'อยากบอกเขา', 'บอกเขาเหลือเกิน', 'หน่วยแรก', 'ได้ยินผม', 'ดึงน้ำเข้ามา', 'ไปตลอดกาล', 'ตลอดกาล', 'ทนแรงดัน', 'ก็ทนแรงดัน', 'แรงดันไม่ไหว', 'ก็ทนแรงดันไม่ไหว', 'แข็งแรงดี', 'เอาคืนมาไม่ได้', 'ดูแลเขา', 'นานที่สุด', 'ของพี่สมาน', 'เป็นวงจร', 'แรงดันสูง', 'เพราะหน่วยกรอง', 'อาหารสำเร็จรูป', 'แทนโซเดียม', 'วงจรแบบ', 'วงจรแบบนี้', 'แบบนี้', 'หน่วยกรอง', 'หน่วยบริโภค', 'โซเดียม', 'โพแทสเซียม', 'ลำไส้เล็ก', 'ดูดซึม', 'ดูดกลับ', 'กระแสเลือด', 'เม็ดเลือด', 'หลอดเลือดฝอย', 'ชายโครง', 'กำปั้น', 'แผลเป็น', 'ทดแทน', 'ไตวาย', 'ฟอกไต', 'ปลูกถ่าย', 'โรคไต', 'โรคไตเรื้อรัง', 'ไม่รู้ตัว', 'บนฉลาก', 'ซุปก้อน', 'ไส้กรอก', 'ซอสปรุงรส', 'น้ำปลา', 'ออสโมซิส', 'ฮอร์โมน', 'ไหลผ่าน', 'ลอดผ่าน', 'น้ำดื่ม', 'ถังน้ำดื่ม', 'ก๋วยเตี๋ยว', 'ซดน้ำ', 'น้ำซุป', 'เม็ดเกลือ', 'ในร่างกาย', 'ร่างกายเรา', 'หมดชาม', 'เสียดาย', 'หนึ่งช้อนชา', 'บางชาม', 'ชามเดียว', 'กลืนลงไป', 'ซึมผ่าน', 'ลำไส้', 'ในเลือด', 'ดึงน้ำ', 'เข้าหาตัว', 'หิวน้ำ', 'เรื่อยๆ', 'สายยาง', 'เส้นเดิม', 'แรงดัน', 'ข้างใน', 'หลอดเลือด', 'ความดัน', 'ความดันสูง', 'ออกแรง', 'ส่วนเกิน', 'เกลือส่วนเกิน', 'แต่ละข้าง', 'ตัวกรอง', 'ตัวกรองจิ๋ว', 'หนึ่งล้านตัว', 'กรองเลือด', 'ปัสสาวะ', 'ถังน้ำใหญ่', 'เก้าถัง', 'วันหยุด', 'ทีละตัว', 'หลายปี', 'ขึ้นมาใหม่', 'น่ากลัว', 'ช่วงแรก', 'ก่อนปรุง', 'ทุกครั้ง', 'ตรวจไต', 'ร้านเดิม', 'ในชาม', 'มื้อหน้า', 'ของคุณ', 'เสียงแตร', 'รถตู้', 'ในรถ', 'ลุงพล', 'ขับรถตู้', 'รับส่ง', 'รับส่งนักเรียน', 'นักเรียนอนุบาล', 'เล่นเกม', 'เล่นเกมแปลกๆ', 'ลงจากรถ', 'บีบแตร', 'กดแตร', 'น้องปัน', 'ทนไม่ไหว', 'หนวกหู', 'ไม่สบาย', 'คนขับ', 'คนขับคนใหม่', 'ล็อกรถ', 'เดินจากไป', 'ห้าขวบ', 'นอนหลับ', 'เบาะหลัง', 'เบาะหลังสุด', 'ตากแดด', 'ทุบกระจก', 'เบาะคนขับ', 'สุดแรง', 'ทั้งโรงเรียน', 'ปลดล็อก', 'เปิดประตู', 'ไฟฉุกเฉิน', 'เปิดไฟฉุกเฉิน', 'คนข้างนอก', 'นับเด็ก', 'ลูกหลาน', 'เด็กเล็ก', 'ทุกวันเลย', 'เกิดประกายไฟ', 'ทุบประตู', 'ประตูห้อง', 'ดังลั่น', 'เปิดไฟ', 'อย่าเปิดไฟ', 'ห้ามเปิดไฟ', 'ลุงเข้ม', 'ข้างห้อง', 'ไม่ชอบหน้า', 'ดมกลิ่น', 'ดมกลิ่นแก๊ส', 'กลิ่นแก๊ส', 'หน้าห้อง', 'ห้องคนอื่น', 'ลืมปิด', 'ลืมปิดเตา', 'ปิดเตา', 'ต้มบะหมี่', 'หลับไป', 'เผลอหลับไป', 'น้ำเดือด', 'ไฟดับ', 'ไม่หยุด', 'มืดสนิท', 'เหม็นแปลกๆ', 'กลิ่นเหม็นแปลกๆ', 'สวิตช์ไฟ', 'กดสวิตช์', 'กดสวิตช์ไฟ', 'ประกายไฟ', 'เต็มห้อง', 'ปิดวาล์ว', 'เปิดหน้าต่าง', 'ประตูหน้าต่าง', 'รถดับเพลิง', 'นักดับเพลิง', 'ยืนนิ่ง', 'หยุดยืนนิ่ง', 'เด็กคนนั้น', 'ช่วยไว้', 'แก๊สรั่ว', 'ก่อนนอน', 'พัดลมดูดอากาศ', 'ดูดอากาศ', 'ข้าวต้ม', 'หัวเราะออกมา', 'คนขี้บ่น', 'ดูแลเรา', 'เป็นแผล', 'เป็นแผลแล้ว', 'ร้านน้ำ', 'ชาเย็น', 'ไม่ยอมขาย', 'ไม่ยอมหาย', 'ผู้ชายคนนี้', 'มีเงินจ่าย', 'วินมอเตอร์ไซค์', 'ขับวิน', 'ป้าพร', 'ร้านป้า', 'ร้านป้าพร', 'น้ำเปล่า', 'ร้านอื่น', 'หน้ามืด', 'ล้มลง', 'น้ำตาลในเลือด', 'ในเลือด', 'เบาหวาน', 'ไม่รู้ตัว', 'รูปเก่าๆ', 'หิวน้ำ', 'หิวน้ำบ่อย', 'ห้องน้ำ', 'เข้าห้องน้ำ', 'เข้าห้องน้ำบ่อย', 'อีกคน', 'หายช้า', 'ช้อนชา', 'ขัดใจ', 'คิดเงิน', 'ไม่คิดเงิน', 'กินหวาน', 'เปิดไฟ', 'รอลูก', 'กลับบ้านทั้งคืน', 'เวลานัด', 'เลยเวลานัด', 'มาไม่ถึง', 'ยังมาไม่ถึง', 'ลูกสาว', 'ของโปรด', 'ออกรถ', 'หาวถี่', 'ตาปรือ', 'เปิดกระจก', 'เปิดเพลง', 'เปิดเพลงดังๆ', 'มองทาง', 'ข้างทาง', 'ตกข้างทาง', 'ไปไม่ถึง', 'ไปไม่ถึงบ้าน', 'จุดพักรถ', 'ดับเครื่อง', 'หน้าบ้าน', 'กอดเขา', 'เดินเข้าไป', 'กอดเขาไว้', 'ขับรถ', 'ออกเดินทาง', 'จอดพัก', 'จอดงีบ', 'แป๊บเดียว', 'ปีใหม่', 'ครอบครัว', 'มือสั่น', 'หลงทางใน', 'หลงทางในที่', 'ถามเรื่องเดิม', 'เรื่องเดิมซ้ำๆ', 'คำถามเดิม', 'คำเดิม', 'หลายรอบ', 'ยิ้มเขินๆ', 'กลับบ้านไม่ถูก', 'กลับบ้าน', 'หลงทาง', 'ป้ายรถเมล์', 'ลายมือ', 'ไข่เจียว', 'น้ำตาไหล', 'สมองเสื่อม', 'ภาวะสมองเสื่อม', 'ขี้ลืม', 'ตามวัย', 'นึกออก', 'จำไม่ได้', 'จำไม่ได้เลย', 'เรื่องเดิม', 'คุ้นเคย', 'บัตรชื่อ', 'เบอร์ติดต่อ', 'กระเป๋าเสื้อ', 'ครั้งแรก', 'พ่อแม่', 'พี่น้อง', 'ลูกชาย', 'สังเกต 3 ข้อนี้', 'ตัวติดกัน', 'ถังแกลลอนเปล่า', 'อาจแย่ลง', 'จำ 3 คำนี้', 'สอน 3 คำนี้', 'จมน้ำ', 'กำลังจมน้ำ', 'ตกน้ำ', 'ริมบึง', 'เอื้อมมือ', 'ลูกบอล', 'ถังแกลลอน', 'แกลลอนเปล่า', 'ลอยน้ำ', 'พาดบ่า', 'อุ้มพาดบ่า', 'เสื้อชูชีพ', 'เป่าปาก', 'ลุงเพชร', 'ครูฝน', 'พี่สาว', 'น้องชาย', 'ร้องไห้', 'เสียงร้องไห้', 'ปิดเทอม', 'ไม่หายใจ', 'หน้าอก', 'ยาลดความดัน', 'กินยาลดความดัน', 'ยี่ห้อ', 'ใส่ปนกัน', 'เดินเล่น', 'จำ 3 ข้อนี้', 'ถูกแกะ', 'กินยาความดัน', 'ยายอิ่ม', 'เภสัชกร', 'ยาความดัน', 'หน้ามืด', 'ถุงยา', 'ซองยา', 'ซองเดิม', 'ผู้สูงอายุ', 'ศูนย์พิษวิทยา', 'รามาธิบดี', 'คนที่คุณรัก', 'ตัวเดียวกัน', 'ตัวยาเดียวกัน', 'ลุกไม่ขึ้น', 'กลางวัน', 'เกินขนาด', 'ไม่รู้ตัว', 'ลูกหลาน', 'ปนกัน', 'รวมกัน', 'หยุดยาเอง', 'ปรับยา', 'กินยาซ้ำ', 'ใกล้บ้าน', 'เหมือนเดิม', 'ที่แท้', 'ซึมออกมา', 'ฉีดวัคซีน', 'รักหมาเหมือนเดิม', 'คนรักหมา', 'ล้างเชื้อ', 'ติดเชื้อจากหมา', 'ใบเฟิร์น', 'ลูกหมา', 'จรจัด', 'หอพัก', 'พิษสุนัขบ้า', 'ล้างแผล', 'อาการหมา', 'ดูอาการ', 'ข้างห้อง', 'วัคซีน', 'ผลตรวจ', 'ติดเชื้อ', 'มีเจ้าของ', 'กรมควบคุมโรค', 'หาหมอ', 'สายเกินไป', 'มองข้าม', 'เสียชีวิต', 'โน้มตัว', 'บาดเจ็บข้างใน', 'กุมคอ', 'น้องข้าวฟ่าง', 'ลูกชิ้น', 'ห้ามกดท้อง', 'ตบหลัง', 'กดท้อง', 'กดหน้าอก', 'หายใจไม่ออก', 'ไอไม่ออก', 'ร้องไม่ได้', 'ล้วงคอ', 'เจ้าของร้าน', 'ไรเดอร์หนุ่ม', 'ส้นมือ', 'ปั๊มหัวใจ', 'หมดสติ', 'เหนือสะดือ', 'กลางหลัง', 'ลูกหลาน', 'ชิ้นเล็กๆ', 'ไม่ได้ทำผิดร้ายแรง', 'ไม่ได้อยากลาออก', 'ไม่ได้ค่าชดเชย', 'ไม่ได้เงิน', 'ใบลาออก', 'ลาออกเอง', 'ค่าชดเชย', 'เงินชดเชย', 'เลิกจ้าง', 'หนังสือเลิกจ้าง', 'อายุงาน', 'ฝ่ายบุคคล', 'พนักงานตรวจแรงงาน', 'กระทรวงแรงงาน', 'ลุงยาม', 'เงินก้อนนั้น', 'อย่าเพิ่งเซ็น', 'ทำผิด', 'ดอกเบี้ย', 'ผิดกฎหมาย', 'ตามกฎหมาย', 'ศูนย์ดำรงธรรม', 'หนี้นอกระบบ', 'เงินต้น', 'เท่าเดิม', 'ลูกค้าประจำ', 'ทวงหนี้', 'กินข้าวเช้า', 'อาการที่', 'โรงพยาบาล', 'ข้าวเช้า', 'รถพยาบาล', 'รอดูอาการ', 'เชื่อพ่อ', 'หายไปเอง', 'ปากเบี้ยว', 'พูดไม่ชัด', 'พูดไม่ออก', 'หายเอง', 'โรคหลอดเลือดสมอง', 'กินข้าว', 'ออกไป', 'เบอร์ทางการ', 'ครูวัยเกษียณ', 'ยังอุ่น', 'เหลือกิน', 'เสียเงิน', 'โอนเงิน', 'บอกใคร', 'บัตรประชาชน', 'ข้าวกล่อง', 'หน้าห้อง', 'คุณรัก', 'เขากิน', 'คนคนนั้น', 'ความจริง', 'ทั้งคู่', 'ทั้งสองคน', 'เงินนอกระบบ', 'หยอดใหม่', 'ว่างเปล่า', 'เสียหาย', 'ตัวเอง', 'ขวดโหล', 'ก็คือ', 'ก็ทำให้', 'หรือยัง', 'ด้วยซ้ำ', 'ใครเลย', 'ไม่กี่นาที', 'ได้ไหม', 'ทันไหม', 'จดหมาย'];

// Thai has no spaces between words, so let the browser find word boundaries.
function thaiWords(text) {
  const out = [];
  for (const { segment: w } of new Intl.Segmenter('th', { granularity: 'word' }).segment(text)) {
    const last = out.at(-1);
    // Repeat marks and punctuation stay attached to the word before them.
    if (last && (/^[ๆฯ!?.,%"”)\s]+$/.test(w) || PAIRS.some((x) => x.startsWith(last + w)))) out[out.length - 1] += w;
    else out.push(w);
  }
  return out;
}

// Cuts one long phrase into parts of similar length, never inside a word.
function splitEvenly(phrase) {
  const count = Math.ceil(visible(phrase) / CAPTION_CHARS);
  if (count < 2) return [phrase];
  const words = thaiWords(phrase), target = visible(phrase) / count;
  let best = 0, score = Infinity, head = '';
  for (let i = 1; i < words.length; i++) {
    head += words[i - 1];
    const cost = Math.abs(visible(head) - target) + (leads(words[i - 1].trim()) ? 6 : 0) + (/^\s*\d/.test(words.slice(i).join('')) ? 6 : 0) + (visible(head) > CAPTION_CHARS ? 4 : 0);
    if (cost < score) { score = cost; best = i; }
  }
  if (!best) return [phrase];
  return [words.slice(0, best).join('').trim(), ...splitEvenly(words.slice(best).join('').trim())];
}

// Counting words such as ข้อสอง belong to the point that follows them.
const LABEL = /^(?:ข้อ(?:ที่)?)?(?:แรก|หนึ่ง|สอง|สาม|สี่|ห้า|สุดท้าย)$/;
const startsPoint = (p) => LABEL.test(p.split(' ')[0]);

// The spaces in a Thai script mark natural pauses, so captions break there first.
// "|" starts a new caption without a pause in the voice.
export function splitCaptions(text) {
  if (text.includes('|')) return text.split('|').filter((x) => x.trim()).flatMap(splitCaptions);
  const phrases = [];
  let held = '';
  const parts = text.trim().split(/\s+/), counted = new RegExp(`^(?:${COUNTED}|ที่)`);
  for (const [i, part] of parts.entries()) {
    if (/^[\d,.]+$/.test(part)) {
      // A number stays with its unit (20 บาท), or else with the word before it (วันที่ 46).
      if (counted.test(parts[i + 1] || '') || !phrases.length || held) held = held ? `${held} ${part}` : part; else phrases[phrases.length - 1] += ` ${part}`;
      continue;
    }
    held = held ? `${held} ${part}` : part;
    if (LABEL.test(part) || /^(จำ|สังเกต)$/.test(part)) continue; // จำ 3 ข้อนี้ stays together
    phrases.push(held); held = '';
  }
  if (held) phrases.push(held);
  const out = [];
  let line = '';
  for (const p of phrases) {
    if (line && !startsPoint(p) && visible(line) + visible(p) <= CAPTION_CHARS) { line += ` ${p}`; continue; }
    if (line) out.push(...splitEvenly(line));
    line = p;
  }
  if (line) out.push(...splitEvenly(line));
  // A number typed against its words (มา5วัน) is one breath. On screen it gets its spaces back.
  return out.map((x) => x.replace(/([ก-๙])(?=\d)|(\d)(?=[ก-ฮเ-ไ])/g, '$& '));
}

// How long a text takes to say: 73,000 is short to read but long to speak.
const spoken = (text) => visible(toSpeech(text));
const estimate = (text, rate) => Math.max(0.6, spoken(text) / (11 * rate));

// narration: a map from scene id to { buffer, parts }, where each part is one spoken sentence { from, to }.
// images: looks up a loaded photo by its address.
export function buildTimeline(project, narration, images = () => undefined) {
  let at = 0;
  const items = project.scenes.filter((s) => parseScript(s.text).length).map((s) => {
    const n = narration[s.id], script = parseScript(s.text);
    let t = 0.1;
    const parts = n?.parts || script.map((p) => { const from = t; t += estimate(p.text, project.rate) + 0.4; return { from, to: t - 0.4 }; });
    const end = parts.at(-1).to, duration = end + GAP * quick(project.rate);
    const captions = script.flatMap((p, i) => {
      const lines = splitCaptions(p.text), total = lines.reduce((sum, x) => sum + spoken(x) + 1, 0);
      let c = parts[i].from;
      return lines.map((x) => { const from = c; c += ((spoken(x) + 1) / total) * (parts[i].to - parts[i].from); return { text: x, from, to: c, character: !!p.voice }; });
    });
    // A caption stays up through the pause after it.
    captions.forEach((x, i) => { x.to = captions[i + 1]?.from ?? duration; });
    const item = { ...s, at, duration, captions, buffer: n?.buffer, speechStart: parts[0].from, speechEnd: end, mood: s.scene, image: s.photo && images(s.photo.url) };
    at += duration;
    return item;
  });
  return { items, duration: at };
}

function fitText(c, text, size, maxWidth) {
  c.font = `700 ${size}px Kanit`;
  const w = c.measureText(text).width;
  if (w > maxWidth) c.font = `700 ${(size * maxWidth) / w}px Kanit`;
}

function outlined(c, text, x, y, fill, stroke, width) {
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.strokeStyle = stroke; c.lineWidth = width; c.strokeText(text, x, y);
  c.fillStyle = fill; c.fillText(text, x, y);
}

// Slowly pushes across a photo so that it feels filmed. Neighbouring scenes move in different directions.
function drawPhoto(c, img, p, i) {
  const zoom = 1.06 + 0.14 * (i % 2 ? 1 - p : p);
  const k = Math.max(W / img.naturalWidth, H / img.naturalHeight) * zoom, w = img.naturalWidth * k, h = img.naturalHeight * k;
  const pan = (i % 2 ? 1 : -1) * (p - 0.5) * Math.min(260, (w - W) * 0.7);
  c.drawImage(img, (W - w) / 2 + pan, (H - h) / 2, w, h);
  const g = c.createRadialGradient(W / 2, 850, 500, W / 2, 960, 1250);
  g.addColorStop(0, 'rgba(20,12,45,.08)'); g.addColorStop(1, 'rgba(20,12,45,.7)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const top = c.createLinearGradient(0, 0, 0, 480); top.addColorStop(0, 'rgba(20,12,45,.55)'); top.addColorStop(1, 'rgba(20,12,45,0)');
  c.fillStyle = top; c.fillRect(0, 0, W, 480);
}

function drawScene(c, item, local, i) {
  const p = Math.min(1, local / item.duration);
  c.save();
  if (item.image) drawPhoto(c, item.image, p, i);
  else {
    // A slow camera push, plus a short shake when lightning strikes.
    const z = 1 + 0.06 * (i % 2 ? 1 - p : p), hit = item.scene === 'storm' ? (local + 1.4) % 3.1 : 9;
    const shake = hit < 0.35 ? (1 - hit / 0.35) * 16 : 0;
    const zoom = z + (shake ? 0.035 : 0);
    c.translate(W / 2 + shake * Math.sin(local * 90), 760 + shake * Math.cos(local * 77)); c.scale(zoom, zoom); c.translate(-W / 2, -760);
    (SCENES[item.scene] || SCENES.burst).draw(c, local, p, item.big?.trim());
  }
  c.restore();
}

// Three ways to change scene, used in turn.
function transition(c, items, i, local) {
  const k = easeOut(local / FADE), from = () => drawScene(c, items[i - 1], items[i - 1].duration + local, i - 1), to = () => drawScene(c, items[i], local, i);
  if (SCENES[items[i].scene]?.film) { from(); c.save(); c.globalAlpha = k; to(); c.restore(); }
  else if (i % 3 === 1) { from(); c.save(); c.beginPath(); c.arc(W / 2, 760, 1500 * k, 0, Math.PI * 2); c.clip(); to(); c.restore(); }
  else if (i % 3 === 2) { c.save(); c.translate(-W * k, 0); c.beginPath(); c.rect(0, 0, W, H); c.clip(); from(); c.restore(); c.save(); c.translate(W * (1 - k), 0); c.beginPath(); c.rect(0, 0, W, H); c.clip(); to(); c.restore(); }
  else { to(); c.fillStyle = `rgba(255,246,225,${0.85 * (1 - k)})`; c.fillRect(0, 0, W, H); }
}

// Sparks fly out from the big text when it appears.
function sparks(c, local) {
  const k = (local - 0.15) / 0.7; if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2, d = 150 + 330 * easeOut(k) * (0.7 + 0.3 * Math.sin(i * 5));
    c.beginPath(); c.arc(W / 2 + Math.cos(a) * d * 1.25, 270 + Math.sin(a) * d * 0.55, 13 * (1 - k), 0, Math.PI * 2);
    c.fillStyle = ['#ffd95f', '#ff8d7a', '#fff'][i % 3]; c.fill();
  }
}

export function drawFrame(c, timeline, time) {
  const { items } = timeline;
  if (!items.length) { c.fillStyle = '#14162b'; c.fillRect(0, 0, W, H); return; }
  let i = items.findIndex((s) => time < s.at + s.duration);
  if (i < 0) i = items.length - 1;
  const item = items[i], local = Math.max(0, time - item.at);

  if (i > 0 && local < FADE) transition(c, items, i, local); else drawScene(c, item, local, i);

  // Tall scenes fill more of the screen: their caption sits lower, still above the title and buttons YouTube draws.
  const low = SCENES[item.scene]?.tall && !item.image ? 140 : 0;
  // Darken behind the caption so it stays readable on bright scenes.
  const g = c.createLinearGradient(0, 1120 + low, 0, 1620 + low);
  g.addColorStop(0, 'rgba(10,8,30,0)'); g.addColorStop(0.45, 'rgba(10,8,30,.42)'); g.addColorStop(1, 'rgba(10,8,30,0)');
  c.fillStyle = g; c.fillRect(0, 1120 + low, W, 500);

  if (item.big?.trim() && (item.image || !SCENES[item.scene]?.ownText)) {
    sparks(c, local);
    const k = easeOut((local - 0.15) / 0.35);
    if (k > 0) {
      c.save(); c.globalAlpha = k; c.translate(W / 2, 270); c.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
      fitText(c, item.big, 150, 900); outlined(c, item.big, 0, 0, '#ffd95f', '#17132f', 30); c.restore();
    }
  }
  const cap = item.captions.find((x) => local >= x.from && local < x.to);
  if (cap) {
    const k = easeOut((local - cap.from) / 0.14);
    c.save(); c.translate(W / 2, 1340 + low); c.scale(0.88 + 0.12 * k, 0.88 + 0.12 * k);
    fitText(c, cap.text, 92, 940); outlined(c, cap.text, 0, 0, cap.character ? '#ffe795' : '#fff', '#17132f', 24); c.restore();
  }
}
