# สลิปวันนี้: ตัวแอปและเซิร์ฟเวอร์

ต้องมี Node.js 18 ขึ้นไป ไม่ต้องติดตั้งแพ็กเกจเพิ่ม

## เปิดใช้

macOS / Linux
```
ANTHROPIC_API_KEY=ใส่คีย์ตรงนี้ node server.js
```
Windows PowerShell
```
$env:ANTHROPIC_API_KEY="ใส่คีย์ตรงนี้"; node server.js
```
แล้วเปิด http://localhost:3000

บนโฮสต์จริง ให้ตั้งคีย์ในหน้า Environment variables หรือ Secrets ของโฮสต์ ห้ามเขียนลงไฟล์ และต้องเปิดผ่าน https กล้องสดจึงจะทำงาน

## ขึ้น Vercel

repo นี้ตั้งค่าไว้ให้แล้ว (`vercel.json`) Vercel จะเปิดแอปจากโฟลเดอร์ `app/` และใช้ `api/read-slip.js` อ่านสลิป ไม่ใช้ `server.js`

1. ใน Vercel กด Add New → Project แล้วเลือก repo นี้
2. Framework Preset เลือก Other และปล่อย Root Directory ว่าง (หน้าแรกของ repo) ไม่ต้องแก้ Build Command หรือ Output Directory
3. ถ้าจะให้อ่านสลิปได้ ไปที่ Settings → Environment Variables เพิ่ม `ANTHROPIC_API_KEY` แล้วกด Redeploy
4. ตั้งวงเงินสูงสุดใน Claude Console ด้วย เพราะบน Vercel ตัวนับจำนวนครั้งต่อชั่วโมงรีเซ็ตได้เมื่อ Vercel เปิดเครื่องใหม่

Vercel รับข้อมูลได้ไม่เกิน 4.5 MB ต่อครั้ง แอปจะย่อรูปให้เองก่อนส่ง

## ค่าที่ตั้งได้

| ตัวแปร | ความหมาย | ค่าเริ่มต้น |
|---|---|---|
| ANTHROPIC_API_KEY | คีย์ของ Claude API ถ้าไม่ใส่ แอปยังเปิดได้และจดเองได้ แต่อ่านสลิปอัตโนมัติไม่ได้ | |
| PORT | พอร์ต | 3000 |
| SLIP_MODEL | รุ่นของ Claude | claude-sonnet-5-5 |
| READS_PER_HOUR | จำนวนครั้งต่อ IP ต่อชั่วโมง | 60 |
| READS_PER_DAY | จำนวนครั้งรวมต่อวัน | 500 |
| TRUST_PROXY | ใส่ 1 เมื่ออยู่หลัง proxy ของโฮสต์ | ไม่ใช้ |

## ความเป็นส่วนตัว

- เซิร์ฟเวอร์ไม่เขียนรูป คำตอบ หรือ rawText ลงไฟล์หรือ log มีแค่เวลาและรหัสสถานะ
- อย่าเปิดการบันทึก request body ที่ proxy หรือโฮสต์
- การเก็บข้อมูลฝั่ง Anthropic เป็นไปตามเงื่อนไขของบัญชี API

## ก่อนเปิดให้คนอื่นใช้

ยังไม่มีระบบเข้าสู่ระบบ ใครเปิดเว็บได้ก็ใช้โควตาคีย์ของคุณได้ภายในจำนวนครั้งที่ตั้งไว้

## ข้อมูลตัวอย่าง

ลบบรรทัด `<script src="sample-data.js"></script>` ใน app/index.html แอปจะเริ่มว่าง
