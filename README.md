# สลิปวันนี้

แอปจดรายจ่ายจากสลิป ดูยอดวัน สัปดาห์ และเดือน ข้อมูลเก็บในเครื่องเท่านั้น

## ในโฟลเดอร์นี้

| โฟลเดอร์หรือไฟล์ | คืออะไร |
|---|---|
| `app/` | โค้ดแอปทั้งหมด (HTML, CSS, JavaScript) |
| `server.js` | เซิร์ฟเวอร์สำหรับเปิดแอปในเครื่องหรือบนโฮสต์ที่รัน Node.js ได้ |
| `lib/read-slip.js` | ส่งรูปสลิปให้ Claude อ่าน ใช้ร่วมกันทั้ง server.js และ Vercel |
| `api/`, `vercel.json` | สำหรับขึ้น Vercel |
| `design/` | ไฟล์ดีไซน์ทุกหน้าจอ (Claude Design) |
| `design-system/` | Design system: สี ตัวอักษร ระยะห่าง คอมโพเนนต์ และโลโก้ |
| `docs/` | สเปกที่ใช้สร้างแอป และวิธีตั้งเซิร์ฟเวอร์ |

## โค้ดแต่ละไฟล์ใน app/

| ไฟล์ | ทำอะไร |
|---|---|
| `index.html` | โครงหน้าแอป |
| `app.css` | หน้าตา ธีมสว่างและมืด |
| `app.js` | หน้าวันนี้ งบ การเก็บข้อมูลในเครื่อง |
| `camera.js` | หน้ากล้องถ่ายสลิป |
| `prompt.js` | คำสั่งอ่านสลิปที่ส่งให้ Claude |
| `reader.js` | เตรียมรูปและ PDF ส่งไปอ่าน และตรวจคำตอบ |
| `review.js` | หน้าตรวจสลิป จดเอง แก้ไข และวงล้อเลือกเวลา |
| `detail.js` | หน้ารายละเอียดรายจ่าย ลบ เลิกทำ แนบสลิป |
| `summary.js` | หน้าสรุป วัน สัปดาห์ เดือน |
| `settings.js` | หน้างบ ตั้งค่า ธีม และล็อกด้วย PIN |
| `sample-data.js` | ข้อมูลตัวอย่าง ลบบรรทัดที่โหลดไฟล์นี้ใน index.html แอปจะเริ่มว่าง |
| `pdf/` | ตัวอ่าน PDF (pdf.js) |

## เปิดใช้

ต้องมี Node.js 18 ขึ้นไป แล้วในโฟลเดอร์นี้พิมพ์

```
set ANTHROPIC_API_KEY=ใส่คีย์ตรงนี้
node server.js
```

แล้วเปิด http://localhost:3000 รายละเอียดและวิธีขึ้น Vercel อยู่ใน `docs/server-setup.md`

ห้ามเขียน API key ลงในไฟล์ใด ๆ ในโฟลเดอร์นี้

## ลิงก์บน claude.ai

- แอป: https://claude.ai/artifact/CNL8bRGnr8mU5uSGkFjyg2
- ดีไซน์: https://claude.ai/artifact/7ThrT46krrvmJ7BEa2UQQm
- Design system: https://claude.ai/artifact/QpAaUFfMDFXPXteztV3tFp

ไฟล์ในโฟลเดอร์นี้เป็นสำเนา ณ วันที่ 22 ธ.ค. 2569 ถ้าแก้ที่ claude.ai ภายหลัง ไฟล์ที่นี่จะไม่เปลี่ยนตาม
