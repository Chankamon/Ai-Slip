/* ข้อมูลตัวอย่างทั้งหมดอยู่ในไฟล์นี้ไฟล์เดียว
   วิธีเอาออก: ลบบรรทัด <script src="sample-data.js"> ใน index.html แล้วลบไฟล์นี้
   แอปจะเริ่มว่าง ใช้วันที่จริงตามเวลาไทย และเก็บข้อมูลคนละช่องกับข้อมูลตัวอย่าง
   amount เป็นสตางค์: 24550 = 245.50 บาท */
window.SLIP_SAMPLE = {
  today: '2026-12-17',
  budgets: { day: 50000, week: 350000, month: 1500000 },
  entries: [
    {"id": "sample-1", "date": "2026-12-01", "time": "12:20", "name": "ข้าวกลางวัน", "category": "food", "amount": 7500, "source": "slip", "ref": "ตัวอย่าง 0400"},
    {"id": "sample-2", "date": "2026-12-01", "time": "18:40", "name": "ของใช้ในบ้าน", "category": "goods", "amount": 28000, "source": "slip", "ref": "ตัวอย่าง 0401"},
    {"id": "sample-3", "date": "2026-12-02", "time": "08:10", "name": "เติมบัตรรถไฟฟ้า", "category": "travel", "amount": 30000, "source": "slip", "ref": "ตัวอย่าง 0402"},
    {"id": "sample-4", "date": "2026-12-02", "time": "19:05", "name": "ข้าวเย็น", "category": "food", "amount": 12000, "source": "slip", "ref": "ตัวอย่าง 0403"},
    {"id": "sample-5", "date": "2026-12-03", "time": "12:15", "name": "ข้าวกลางวัน", "category": "food", "amount": 9000, "source": "slip", "ref": "ตัวอย่าง 0404"},
    {"id": "sample-6", "date": "2026-12-03", "time": "21:10", "name": "แท็กซี่", "category": "travel", "amount": 20000, "source": "manual"},
    {"id": "sample-7", "date": "2026-12-04", "time": "10:05", "name": "บิลน้ำประปา", "category": "bills", "amount": 40000, "source": "slip", "ref": "ตัวอย่าง 0406"},
    {"id": "sample-8", "date": "2026-12-04", "time": "19:30", "name": "ข้าวกับเพื่อน", "category": "food", "amount": 38000, "source": "slip", "ref": "ตัวอย่าง 0407"},
    {"id": "sample-9", "date": "2026-12-05", "time": "09:00", "name": "ค่าอินเทอร์เน็ต", "category": "bills", "amount": 79900, "source": "slip", "ref": "ตัวอย่าง 0408"},
    {"id": "sample-10", "date": "2026-12-05", "time": "17:25", "name": "ซูเปอร์มาร์เก็ตปากซอย", "category": "goods", "amount": 44100, "source": "slip", "ref": "ตัวอย่าง 0409"},
    {"id": "sample-11", "date": "2026-12-06", "time": "12:45", "name": "ข้าวกับครอบครัว", "category": "food", "amount": 86500, "source": "slip", "ref": "ตัวอย่าง 0410"},
    {"id": "sample-12", "date": "2026-12-07", "time": "12:10", "name": "ข้าวกลางวัน", "category": "food", "amount": 14000, "source": "slip", "ref": "ตัวอย่าง 0411"},
    {"id": "sample-13", "date": "2026-12-07", "time": "20:15", "name": "แท็กซี่", "category": "travel", "amount": 20000, "source": "manual"},
    {"id": "sample-14", "date": "2026-12-08", "time": "18:50", "name": "ข้าวเย็น", "category": "food", "amount": 15000, "source": "slip", "ref": "ตัวอย่าง 0413"},
    {"id": "sample-15", "date": "2026-12-08", "time": "13:30", "name": "เครื่องเขียน", "category": "goods", "amount": 26000, "source": "slip", "ref": "ตัวอย่าง 0414"},
    {"id": "sample-16", "date": "2026-12-10", "time": "11:20", "name": "ยาแก้แพ้", "category": "health", "amount": 18000, "source": "slip", "ref": "ตัวอย่าง 0415"},
    {"id": "sample-17", "date": "2026-12-10", "time": "12:30", "name": "ข้าวกลางวัน", "category": "food", "amount": 34500, "source": "slip", "ref": "ตัวอย่าง 0416"},
    {"id": "sample-18", "date": "2026-12-11", "time": "18:05", "name": "เสื้อ", "category": "goods", "amount": 49000, "source": "slip", "ref": "ตัวอย่าง 0417"},
    {"id": "sample-19", "date": "2026-12-11", "time": "19:20", "name": "ข้าวเย็น", "category": "food", "amount": 20000, "source": "slip", "ref": "ตัวอย่าง 0418"},
    {"id": "sample-20", "date": "2026-12-12", "time": "15:10", "name": "ของขวัญ", "category": "other", "amount": 52000, "source": "slip", "ref": "ตัวอย่าง 0419"},
    {"id": "sample-21", "date": "2026-12-12", "time": "19:00", "name": "ข้าวกับเพื่อน", "category": "food", "amount": 50000, "source": "slip", "ref": "ตัวอย่าง 0420"},
    {"id": "sample-22", "date": "2026-12-13", "time": "12:00", "name": "ข้าวกลางวัน", "category": "food", "amount": 25500, "source": "slip", "ref": "ตัวอย่าง 0421"},
    {"id": "sample-23", "date": "2026-12-13", "time": "16:40", "name": "แท็กซี่", "category": "travel", "amount": 20000, "source": "manual"},
    {"id": "sample-24", "date": "2026-12-14", "time": "12:25", "name": "ข้าวกลางวัน", "category": "food", "amount": 13500, "source": "slip", "ref": "ตัวอย่าง 0423"},
    {"id": "sample-25", "date": "2026-12-14", "time": "18:10", "name": "ซักรีด", "category": "other", "amount": 25000, "source": "slip", "ref": "ตัวอย่าง 0424"},
    {"id": "sample-26", "date": "2026-12-15", "time": "19:15", "name": "ข้าวเย็น", "category": "food", "amount": 31200, "source": "slip", "ref": "ตัวอย่าง 0425"},
    {"id": "sample-27", "date": "2026-12-15", "time": "08:05", "name": "เติมบัตรรถไฟฟ้า", "category": "travel", "amount": 30000, "source": "slip", "ref": "ตัวอย่าง 0426"},
    {"id": "sample-28", "date": "2026-12-16", "time": "12:35", "name": "ข้าวกลางวัน", "category": "food", "amount": 9800, "source": "slip", "ref": "ตัวอย่าง 0427"},
    {"id": "sample-29", "date": "2026-12-16", "time": "18:30", "name": "ของใช้ในบ้าน", "category": "goods", "amount": 20000, "source": "slip", "ref": "ตัวอย่าง 0428"},
    {"id": "sample-30", "date": "2026-12-17", "time": "18:20", "name": "ซูเปอร์มาร์เก็ตปากซอย", "category": "goods", "amount": 24550, "source": "slip", "ref": "ตัวอย่าง 0429"},
    {"id": "sample-31", "date": "2026-12-17", "time": "12:41", "name": "ข้าวมันไก่", "category": "food", "amount": 6000, "source": "slip", "ref": "ตัวอย่าง 0430"},
    {"id": "sample-32", "date": "2026-12-17", "time": "09:05", "name": "กาแฟเย็น", "category": "food", "amount": 6500, "source": "slip", "ref": "ตัวอย่าง 0431"},
    {"id": "sample-33", "date": "2026-12-17", "time": "08:32", "name": "รถไฟฟ้า", "category": "travel", "amount": 4700, "source": "manual"}
  ]
};
