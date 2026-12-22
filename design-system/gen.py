import os,json
R="project/components/"
def w(p,t):
  os.makedirs(os.path.dirname(p) or ".",exist_ok=True);open(p,"w").write(t)
DATA="""var B=[['จ.','จันทร์ 14 ธ.ค.',385],['อ.','อังคาร 15 ธ.ค.',612],['พ.','พุธ 16 ธ.ค.',298],['พฤ.','พฤหัสบดี 17 ธ.ค.',417.5],['ศ.','ศุกร์ 18 ธ.ค.',null],['ส.','เสาร์ 19 ธ.ค.',null],['อา.','อาทิตย์ 20 ธ.ค.',null]];
var WEEK=B.map(function(x,i){return {label:x[0],full:x[1],value:x[2],current:i===3}});
var MONTH={};[355,420,290,780,1240,865,340,410,0,525,690,1020,455,385,612,298,417.5].forEach(function(v,i){MONTH[i+1]=v});
var CATS=[['food',3480],['goods',1862.5],['bills',1599],['travel',1215],['other',526],['health',420]].map(function(x){return {category:x[0],amount:x[1]}});
var ROWS=[['ซูเปอร์มาร์เก็ตปากซอย','goods','18:20',245.5,'slip'],['ข้าวมันไก่','food','12:41',60,'slip'],['กาแฟเย็น','food','09:05',65,'slip'],['รถไฟฟ้า','travel','08:32',47,'manual']];
"""
def prev(c,group,height,body,css="",page=False,width=None):
  m=f'<!-- @dsCard group="{group}" height={height}'+(f" width={width}" if width else "")+(" page" if page else "")+" -->"
  w(R+c+"/preview.html",f"""{m}
<!doctype html><html lang="th"><head><meta charset="utf-8"><style>.g{{display:flex;flex-wrap:wrap;gap:24px;padding:24px;align-items:flex-start}}.c{{flex:0 1 344px;min-width:0;display:grid;gap:16px}}{css}</style></head><body><div id="r"></div>
<script>(function(){{var S=window.SlipToday,h=React.createElement,useState=React.useState;
{DATA if any(k in body for k in("WEEK","MONTH","CATS","ROWS")) else ""}{body}
ReactDOM.createRoot(document.getElementById('r')).render(h(App));}})();</script></body></html>
""")
def col(*x): return "h('div',{className:'c'},"+",".join(x)+")"
def app(*x): return "function App(){return h('div',{className:'g'},"+",".join(x)+")}"
T,M,A,F="ยอดรวม","สรุปตามช่วงเวลา","เพิ่มและบันทึก","พื้นฐาน"
prev("SpendTotal",T,224,app(col("h(S.SpendTotal,{label:'วันนี้ พฤ. 17 ธ.ค. 2569',amount:417.5,budget:500,note:'4 รายการ'})"),col("h(S.SpendTotal,{label:'อังคาร 15 ธ.ค. 2569',amount:612,budget:500,note:'5 รายการ'})")))
prev("BudgetMeter",T,156,app(*[col(f"h(S.BudgetMeter,{{spent:{a},budget:{b}}})") for a,b in((1712.5,3500),(417.5,500),(612,500))]))
prev("PeriodSwitch",M,104,"function App(){var s=useState('day');return h('div',{className:'g'},"+col("h(S.PeriodSwitch,{value:s[0],onChange:s[1]})")+")}")
prev("SpendBars",M,300,app(col("h(S.SpendBars,{data:WEEK,budget:500})"),col("h(S.SpendBars,{data:[{label:'1–6',full:'สัปดาห์ 1–6 ธ.ค.',value:3950},{label:'7–13',full:'สัปดาห์ 7–13 ธ.ค.',value:3440},{label:'14–20',full:'สัปดาห์ 14–20 ธ.ค.',value:1712.5,current:true},{label:'21–27',full:'สัปดาห์ 21–27 ธ.ค.',value:null},{label:'28–31',full:'สัปดาห์ 28–31 ธ.ค.',value:null}],budget:3500})")))
prev("MonthCalendar",M,384,app(col("h(S.MonthCalendar,{year:2026,month:12,values:MONTH,today:17,budget:500})")))
prev("CategoryBreakdown",M,348,app(col("h(S.CategoryBreakdown,{items:CATS})")))
prev("SlipDropzone",A,520,app(col("h(S.SlipDropzone,{})","h(S.SlipDropzone,{compact:true,title:'เพิ่มสลิป'})"),col("h(S.SlipDropzone,{status:'reading',done:2,total:5})"),col("h(S.SlipDropzone,{dragging:true})")))
SL="{amount:245.5,to:'ซูเปอร์มาร์เก็ตปากซอย',date:'17 ธ.ค. 2569',time:'18:20',category:'goods',ref:'ตัวอย่าง 0417'%s}"
prev("SlipReview",A,734,app(col("h(S.SlipReview,{id:'a',slip:"+SL%""+"})"),col("h(S.SlipReview,{id:'b',slip:"+SL%",check:{to:'ชื่อร้านอ่านไม่ชัด เทียบกับสลิปอีกครั้ง'}"+"})")))
prev("CategoryPicker",A,190,"function App(){var s=useState('food');return h('div',{className:'g'},"+col("h(S.CategoryPicker,{value:s[0],onChange:s[1]})")+")}")
rows="ROWS.map(function(r,i){return h(S.ExpenseRow,{key:i,name:r[0],category:r[1],time:r[2],amount:r[3],source:r[4]})})"
prev("ExpenseRow",T,190,app(col("h('div',{className:'sd-list'},h(S.ExpenseRow,{name:'ข้าวมันไก่',category:'food',time:'12:41',amount:60,source:'slip'}),h(S.ExpenseRow,{name:'รถไฟฟ้า',category:'travel',time:'08:32',amount:47,source:'manual'}))")))
prev("DayGroup",T,370,app(col("h(S.DayGroup,{date:'พฤ. 17 ธ.ค.',total:417.5},"+rows+")")))
prev("Button",F,96,app("h(S.Button,{icon:'upload'},'เลือกสลิป')","h(S.Button,{variant:'secondary'},'จดเอง')","h(S.Button,{variant:'quiet'},'ดูทั้งหมด')","h(S.Button,{variant:'danger',icon:'trash-2'},'ลบรายการ')","h(S.Button,{busy:true},'กำลังบันทึก')","h(S.Button,{disabled:true},'บันทึกรายจ่าย')"),".g{gap:12px}")
prev("TextField",F,150,app(*["h('div',{className:'c'},h(S.TextField,"+x+"))" for x in("{id:'t1',label:'งบต่อวัน',suffix:'บาท',defaultValue:'500',hint:'ใช้คำนวณงบสัปดาห์และเดือนให้ด้วย'}","{id:'t2',label:'จ่ายให้',defaultValue:'ร้านปากซ...',check:'อ่านไม่ชัด เทียบกับสลิปอีกครั้ง'}","{id:'t3',label:'จำนวนเงิน',suffix:'บาท',defaultValue:'0',error:'ใส่จำนวนเงินที่มากกว่า 0'}")]),".c{flex-basis:270px}")
prev("Notice",F,330,app("h('div',{className:'c'},h(S.Notice,{title:'บันทึก 3 รายการแล้ว'},'รวม 370.50 บาท ในวันที่ 17 ธ.ค.'),h(S.Notice,{tone:'check',title:'สลิปนี้เคยบันทึกแล้ว',action:h(S.Button,{variant:'secondary'},'ดูรายการเดิม')},'245.50 บาท เมื่อ 17 ธ.ค. 18:20 น.'),h(S.Notice,{tone:'over',title:'วันนี้เกินงบ 112.00 บาท'},'งบสัปดาห์ยังเหลือ 2,503.00 บาท'))"),".c{flex-basis:480px}")
prev("EmptyState",F,284,app(col("h(S.EmptyState,{title:'วันนี้ยังไม่มีรายจ่าย',action:h(S.Button,{icon:'upload'},'เลือกสลิป')},'เพิ่มสลิปใบแรก แล้วยอดของวันนี้จะขึ้นที่นี่')")))
prev("TabBar",F,110,"function App(){var s=useState('today');return h('div',{className:'g'},"+col("h(S.TabBar,{value:s[0],onChange:s[1]})")+")}")
prev("Icon",F,224,"function App(){return h('div',{className:'g'},S.ICON_NAMES.map(function(n){return h('span',{key:n,className:'caption ic'},h(S.Icon,{name:n,size:24}),n)}))}",".g{gap:16px 8px}.ic{width:112px;display:grid;justify-items:center;gap:2px;color:var(--ink-muted)}.ic svg{color:var(--ink)}")
# Screens
prev("Screens","หน้าจอตัวอย่าง",900,"""
function Phone(p){return h('section',null,h('p',{className:'label sd-muted cap'},p.cap),h('div',{className:'phone'},h('div',{className:'scr'},p.children),h(S.TabBar,{value:p.tab})))}
function App(){return h('div',{className:'g'},
 h(Phone,{cap:'วัน',tab:'today'},h('h2',{className:'title'},'วันนี้ใช้ไปเท่าไหร่'),h(S.SpendTotal,{label:'พฤ. 17 ธ.ค. 2569',amount:417.5,budget:500}),h(S.SlipDropzone,{compact:true,title:'เพิ่มสลิปวันนี้'}),h(S.DayGroup,{date:'4 รายการ',total:417.5},"""+rows+""")),
 h(Phone,{cap:'สัปดาห์',tab:'summary'},h(S.PeriodSwitch,{name:'p1',value:'week'}),h(S.SpendTotal,{label:'จ. 14 – อา. 20 ธ.ค. 2569',amount:1712.5,budget:3500,note:'มากกว่า จ.–พฤ. สัปดาห์ก่อน 437.50 บาท'}),h(S.SpendBars,{data:WEEK,budget:500}),h(S.Notice,{tone:'over',title:'อังคารเกินงบ 112.00 บาท'},'อีก 3 วันมีงบเหลือ 1,787.50 บาท')),
 h(Phone,{cap:'เดือน',tab:'summary'},h(S.PeriodSwitch,{name:'p2',value:'month'}),h(S.SpendTotal,{label:'ธันวาคม 2569',amount:9102.5,budget:15000}),h(S.MonthCalendar,{year:2026,month:12,values:MONTH,today:17,budget:500})),
 h(Phone,{cap:'ตรวจสลิปก่อนบันทึก',tab:'today'},h(S.SlipReview,{slip:"""+SL%",check:{to:'ชื่อร้านอ่านไม่ชัด เทียบกับสลิปอีกครั้ง'}"+"""})))}""",
 ".g{flex-wrap:nowrap;gap:28px}.g>section{flex:0 0 360px}.cap{padding:0 0 8px}.phone{height:800px;display:flex;flex-direction:column;border:1px solid var(--line-strong);border-radius:var(--radius-lg);overflow:hidden;background:var(--ground)}.scr{flex:1;display:grid;align-content:start;gap:20px;padding:20px 16px;overflow:auto}",True,1580)
# cover: slips of three heights with torn feet
def slip(x,wd,ht,cls,t=12):
  n=int(wd/(2*t));pts=f"M{x} -10H{x+wd}V{ht}"
  for i in range(n): pts+=f"l{-t} {t}l{-t} {-t}"
  return f'<path class="{cls}" d="{pts}Z"/>'
svg=slip(480,120,228,"brand")+slip(616,168,140,"hl")+slip(800,192,196,"ink")
rows_=""
for x,wd,n,c,y0 in((504,72,6,"onb",32),(640,120,3,"onh",32),(824,112,5,"oni",32)):
  for i in range(n):
    y=y0+i*32;l=[wd*.55,wd*.4,wd*.62,wd*.48,wd*.55,wd*.35][i]
    rows_+=f'<rect class="{c}" x="{x}" y="{y}" width="{l:.0f}" height="8" rx="4"/><rect class="{c}" x="{x+wd-20}" y="{y}" width="20" height="8" rx="4"/>'
w(R+"Cover/preview.html",f"""<!-- @dsCard height=288 -->
<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
body{{margin:0;background:var(--ground)}}.k{{position:relative;width:960px;height:288px;overflow:hidden}}svg{{position:absolute;inset:0}}
.brand{{fill:var(--brand)}}.hl{{fill:var(--highlight)}}.ink{{fill:var(--ink)}}.onb{{fill:var(--on-brand)}}.onh{{fill:var(--on-highlight)}}.oni{{fill:var(--ground)}}
.t{{position:absolute;left:32px;bottom:24px;width:432px}}.t h1{{margin:0;font:700 88px/1.3 var(--font-display);color:var(--ink);white-space:nowrap}}.t p{{margin:4px 0 0;font:400 14px/24px var(--font-text);color:var(--ink-muted)}}
</style></head><body><div class="k">
<!-- blocks: brand 120x228, highlight 168x140, ink 192x196
arrangement: สลิปสามใบห้อยจากขอบบน ยาวไม่เท่ากัน
pattern: literal motif (slip) จากหลัก "สลิปหนึ่งใบคือรายจ่ายหนึ่งรายการ" บรรทัดรายการกับยอดชิดขวา
scales: space-8 pitch, space-2 bar, space-4 gap, space-3 torn edge -->
<svg width="960" height="288" viewBox="0 0 960 288" aria-hidden="true">{svg}{rows_}</svg>
<div class="t"><h1>สลิปวันนี้</h1><p>เพิ่มสลิป แล้วรู้ทันทีว่าวันนี้ใช้ไปเท่าไหร่</p></div></div></body></html>
""")
G={
"SpendTotal":("คำตอบหลักของหน้าจอ: ช่วงนี้ใช้ไปเท่าไหร่ และงบเหลือเท่าไหร่",["ส่ง `label` เป็นวันหรือช่วงเวลาที่ชัดเจน, `amount`, `budget` (ไม่มีงบให้เว้นไว้) และ `note` สั้น ๆ","ใช้หนึ่งตัวต่อหน้าจอ เพราะเป็นที่เดียวที่ยอดเงินได้ `highlight`","ยอดเป็น 0 ก็ยังแสดง 0.00 ไม่ซ่อน"]),
"BudgetMeter":("แถบเทียบยอดที่ใช้กับงบ พร้อมบอกจำนวนที่เหลือหรือเกินเป็นตัวเลข",["ส่ง `spent` และ `budget` ของช่วงเวลาเดียวกัน","ใช้ไป 80–100% แถบเป็น `near` และขึ้นคำว่า ใกล้เต็มงบ","เมื่อเกินงบ รอยต่อระหว่าง `brand` กับ `over` คือจุดที่งบหมด","`SpendTotal` มีแถบนี้อยู่แล้ว อย่าวางซ้ำ"]),
"PeriodSwitch":("สลับมุมมองวัน สัปดาห์ เดือน",["ส่ง `value` และ `onChange` ถ้ามีหลายตัวในหน้าให้ตั้ง `name` ต่างกัน","เมื่อสลับ ให้คงวันที่ที่ผู้ใช้ดูอยู่ เช่นจาก 15 ธ.ค. ไปเป็นสัปดาห์ 14–20 ธ.ค."]),
"SpendBars":("กราฟแท่งรายวันในสัปดาห์ หรือรายสัปดาห์ในเดือน เทียบกับเส้นงบ",["ส่ง `data` เป็นรายการ `{label, full, value, current}` วันที่ยังมาไม่ถึงใช้ `value: null` ไม่ใช่ 0","`budget` ต้องเป็นงบของหนึ่งแท่ง ส่วนที่เลยงบเป็นสี `over`","ชี้ โฟกัส หรือแตะแท่งเพื่ออ่านยอดด้านบน จึงไม่ต้องเขียนเลขบนทุกแท่ง","ใช้ได้ไม่เกิน 7 แท่งบนมือถือ รายเดือนใช้ `MonthCalendar`"]),
"MonthCalendar":("ปฏิทินที่บอกว่าวันไหนใช้มากใช้น้อยเมื่อเทียบกับงบวัน",["ส่ง `year` เป็น ค.ศ., `month` 1–12, `values` เป็น `{วันที่: ยอด}`, `today` และ `budget` ต่อวัน","วันที่ใช้ 0 บาทส่ง 0 วันที่ยังไม่ถึงไม่ต้องส่ง","แตะวันเพื่อเปิดรายการของวันนั้นผ่าน `onSelect`"]),
"CategoryBreakdown":("สัดส่วนรายจ่ายแต่ละหมวด เรียงจากมากไปน้อย",["ส่ง `items` เป็น `{category, amount}` คอมโพเนนต์เรียงและคิดเปอร์เซ็นต์ให้","ใช้แทนกราฟวงกลม สีหมวดคงเดิมเสมอไม่ว่าลำดับจะเปลี่ยน"]),
"SlipDropzone":("จุดเพิ่มสลิป เลือกจากเครื่องหรือลากมาวางได้หลายใบ",["รับ `onFiles(files)` แล้วส่งไปอ่านเอง คอมโพเนนต์นี้ไม่ได้อ่านสลิป","ระหว่างอ่านส่ง `status=\"reading\"` กับ `done` และ `total`","ใช้แบบ `compact` เมื่อหน้ามียอดรวมอยู่แล้ว แบบเต็มเมื่อหน้ายังว่าง"]),
"SlipReview":("หน้าตรวจข้อมูลที่อ่านได้จากสลิปก่อนบันทึก",["ส่ง `slip` ที่มี `amount, to, date, time, category, ref, image` และ `check` เป็น `{ช่อง: เหตุผล}` สำหรับช่องที่อ่านไม่มั่นใจ","ช่องใน `check` ได้พื้น `highlight` ช่องอื่นไม่ต้องเน้น","ห้ามบันทึกแทนผู้ใช้เมื่อช่องจำนวนเงินหรือวันที่ยังไม่มั่นใจ"]),
"CategoryPicker":("เลือกหมวดหนึ่งหมวดให้รายจ่าย",["ส่ง `value` และ `onChange`","มีหกหมวดตายตัว ร้านที่เคยเลือกหมวดแล้วให้เลือกหมวดเดิมไว้ให้"]),
"ExpenseRow":("รายจ่ายหนึ่งรายการ แตะเพื่อดูหรือแก้",["ส่ง `name, category, time, amount` และ `source` เป็น `slip` หรือ `manual`","ยอดอยู่ขวาในสไตล์ `amount-md` ไม่ใส่เครื่องหมายลบ เพราะทุกรายการคือรายจ่าย"]),
"DayGroup":("รายการของหนึ่งวันพร้อมยอดรวมของวันนั้น",["ส่ง `date`, `total` และ `ExpenseRow` เป็น children","`total` ต้องเท่ากับผลรวมของรายการที่แสดง"]),
"Button":("ปุ่มสี่แบบ: `primary`, `secondary`, `quiet`, `danger`",["`primary` หนึ่งปุ่มต่อหน้าจอ","ข้อความเป็นคำกริยาที่บอกผล เช่น \"บันทึกรายจ่าย\" ไม่ใช่ \"ตกลง\"","ใช้ `busy` ระหว่างทำงาน ปุ่มจะกดซ้ำไม่ได้"]),
"TextField":("ช่องกรอกพร้อมป้ายชื่อ คำแนะนำ และสถานะ",["ต้องมี `id` และ `label` เสมอ","`error` คือกรอกผิด `check` คือระบบอ่านไม่มั่นใจ สองอย่างนี้ห้ามใช้แทนกัน","ช่องจำนวนเงินใช้ `inputMode=\"decimal\"`"]),
"Notice":("ข้อความแจ้งในหน้า: `info` สำเร็จหรือทั่วไป, `check` ต้องตรวจ, `over` เกินงบหรือผิดพลาด",["`title` บอกสิ่งที่เกิดพร้อมตัวเลข children บอกสิ่งที่ควรรู้ต่อ","ใช้ `check` ได้เฉพาะหน้าที่ไม่มี `SpendTotal`"]),
"EmptyState":("หน้าที่ยังไม่มีข้อมูล พร้อมทางไปต่อ",["ส่ง `title`, children หนึ่งประโยค และ `action` หนึ่งปุ่ม"]),
"TabBar":("เมนูหลักสามแท็บที่ขอบล่างของมือถือ",["ส่ง `value` เป็น `today`, `summary` หรือ `budget` และ `onChange`","บนจอกว้าง 900px ขึ้นไป ย้ายเมนูไปด้านซ้าย"]),
"Icon":("ไอคอนเส้นหนา 2px จากชุด Lucide",["ส่ง `name` และ `size` ถ้าไอคอนอยู่ลำพังโดยไม่มีข้อความให้ส่ง `label`"]),
"Screens":("สี่หน้าจอที่ประกอบจากคอมโพเนนต์จริง: วัน สัปดาห์ เดือน และตรวจสลิป",["ใช้ดูลำดับและระยะ ร้านและตัวเลขทั้งหมดเป็นตัวอย่าง","ยอดสามช่วงเวลามาจากข้อมูลชุดเดียวกัน จึงบวกกันลงตัว"]),
}
for c,(a,b) in G.items(): w(R+c+"/README.md",a+"\n\n"+"\n".join("- "+x for x in b)+"\n")
w(R+"index.d.ts","""export type Category = 'food' | 'travel' | 'goods' | 'bills' | 'health' | 'other';
export type Period = 'day' | 'week' | 'month';
export interface SpendTotalProps { label: string; amount: number; budget?: number; note?: string }
export interface BudgetMeterProps { spent: number; budget: number; label?: string }
export interface PeriodSwitchProps { value: Period; onChange?: (p: Period) => void; name?: string }
export interface SpendBarsProps { data: { label: string; full?: string; value: number | null; current?: boolean }[]; budget?: number; selected?: number; onSelect?: (index: number) => void }
export interface MonthCalendarProps { year: number; month: number; values: Record<number, number>; budget: number; today?: number; onSelect?: (day: number) => void }
export interface CategoryBreakdownProps { items: { category: Category; amount: number }[] }
export interface SlipDropzoneProps { onFiles?: (files: File[]) => void; status?: 'idle' | 'reading'; done?: number; total?: number; compact?: boolean; title?: string; dragging?: boolean }
export interface Slip { amount?: number; to?: string; date?: string; time?: string; category?: Category; ref?: string; image?: string; check?: Partial<Record<'amount' | 'to' | 'date' | 'time', string>> }
export interface SlipReviewProps { slip: Slip; onSave?: (expense: object) => void; onDiscard?: () => void; id?: string }
export interface CategoryPickerProps { value: Category; onChange?: (c: Category) => void; label?: string; name?: string }
export interface ExpenseRowProps { name: string; category: Category; amount: number; time?: string; source?: 'slip' | 'manual'; onClick?: () => void }
export interface DayGroupProps { date: string; total: number; children?: any }
export interface ButtonProps { variant?: 'primary' | 'secondary' | 'quiet' | 'danger'; icon?: string; busy?: boolean; block?: boolean; disabled?: boolean; onClick?: () => void; children?: any }
export interface TextFieldProps { id: string; label: string; value?: string; defaultValue?: string; onChange?: (e: any) => void; suffix?: string; hint?: string; error?: string; check?: string; big?: boolean }
export interface NoticeProps { tone?: 'info' | 'check' | 'over'; title: string; children?: any; action?: any }
export interface EmptyStateProps { title: string; icon?: string; children?: any; action?: any }
export interface TabBarProps { value: 'today' | 'summary' | 'budget'; onChange?: (tab: string) => void }
export interface IconProps { name: string; size?: number; label?: string }
""")
w("project/README.md","""แอปนี้ตอบคำถามเดียวก่อนเสมอ: วันนี้ใช้ไปเท่าไหร่ ผู้ใช้เพิ่มสลิป ตรวจยอด แล้วบันทึก จากนั้นดูยอดเดิมเป็นวัน สัปดาห์ หรือเดือนได้ หน้าตาทั้งระบบมาจากของสามอย่างบนโต๊ะทำบัญชี: สลิปกระดาษขาว หมึกปากกาน้ำเงิน และปากกาเน้นข้อความสีเหลือง

## หลักที่ใช้ตัดสินใจ

- ให้ยอดรวมเป็นสิ่งแรกที่เห็นในทุกหน้าสรุป ใช้ `SpendTotal` หนึ่งตัวต่อหน้า
- สลิปหนึ่งใบคือรายจ่ายหนึ่งรายการ ผู้ใช้เห็นข้อมูลที่อ่านได้ก่อนบันทึกเสมอ
- บอกตัวเลขก่อนความเห็น เขียนว่า "เกินงบ 112.00 บาท" ไม่เขียนว่า "คุณใช้เงินเยอะไปแล้วนะ"
- เพิ่มสลิปได้จากหน้าวันนี้โดยไม่ต้องเปลี่ยนหน้า

## ข้อความ

- ใช้ภาษาพูดที่สุภาพและสั้น ไม่ลงท้าย "ค่ะ/ครับ" และไม่ใช้อีโมจิ เรียกผู้ใช้เมื่อจำเป็นว่า "คุณ"
- ปุ่มเป็นคำกริยาที่บอกผล: "เลือกสลิป" "บันทึกรายจ่าย" "ลบรายการ"
- ข้อผิดพลาดบอกวิธีแก้: "อ่านยอดในสลิปไม่ได้ ใส่จำนวนเงินเอง หรือเลือกรูปที่ชัดกว่านี้"
- ใช้คำเดิมทุกหน้า: สลิป, รายจ่าย, งบ, หมวด, จดเอง

| ข้อมูล | เขียนแบบนี้ | ไม่เขียนแบบนี้ |
| --- | --- | --- |
| จำนวนเงิน | 1,712.50 บาท | ฿1712.5 |
| งบ (จำนวนเต็ม) | งบ 3,500 | งบ 3,500.00 บาทถ้วน |
| วันที่ | พฤ. 17 ธ.ค. 2569 | 17/12/26 |
| เวลา | 12:41 น. | 12.41PM |
| ช่วงสัปดาห์ | จ. 14 – อา. 20 ธ.ค. 2569 | สัปดาห์ที่ 51 |

## สี

- วางหน้าบน `ground` และวางรายการ ช่องกรอก กับสลิปบน `surface`
- `brand` คือหมึกปากกา ใช้กับปุ่มหลัก แท่งกราฟ และงบที่ยังไม่เกิน
- `highlight` คือปากกาเน้น ในหน้าสรุปใช้กับยอดรวมหลักยอดเดียว ในหน้าตรวจสลิปใช้กับช่องที่ต้องตรวจ ห้ามใช้ตกแต่งหรือเป็นสีปุ่ม
- `near` และ `near-ink` ใช้เมื่อใช้งบไป 80–100% เท่านั้น มาคู่กับคำว่า "ใกล้เต็มงบ" ต่ำกว่านั้นเป็น `brand` เกิน 100% เป็น `over`
- `over` หมายถึงเกินงบ ผิดพลาด หรือลบ และมีคำหรือไอคอนกำกับทุกครั้ง
- ไม่ใช้สีเขียวแปลว่าดี ยอดที่ยังอยู่ในงบเป็น `brand` ตามปกติ
- สีหมวด `cat-*` ผูกกับหมวดตายตัว มาคู่กับไอคอนและชื่อหมวดเสมอ บางคู่ใกล้กันสำหรับผู้มีภาวะตาบอดสี จึงห้ามใช้สีบอกหมวดตามลำพัง

## ตัวอักษร

- Bai Jamjuree ใช้กับหัวเรื่องและยอดใหญ่ IBM Plex Sans Thai Looped ใช้กับข้อความทั้งหมด หัวกลมช่วยให้อ่านชื่อร้านและรายละเอียดเล็ก ๆ ได้ชัด
- ตัวเลขในรายการใช้ `amount-md` และชิดขวา ตัวเลขชุดนี้กว้างเท่ากันทุกตัว หลักจึงตรงกัน
- อย่าลดความสูงบรรทัดต่ำกว่าที่กำหนด วรรณยุกต์และสระบนจะชนบรรทัดก่อนหน้า
- ไม่ใช้ข้อความเล็กกว่า 14px และไม่เพิ่มระยะระหว่างตัวอักษรไทย

## การจัดหน้า

- ออกแบบที่ความกว้าง 360px ก่อน ขอบข้าง `space-4` ระหว่างส่วน `space-6`
- จอกว้าง 900px ขึ้นไปแบ่งสองคอลัมน์: ยอดรวมกับกราฟด้านซ้าย รายการด้านขวา
- รายการอยู่ในการ์ด `radius-lg` เส้นคั่น `line` ไม่มีเงา ใช้ `shadow-lift` เฉพาะแผ่นที่ลอยเหนือหน้าจอ
- ขอบล่างรอยฉีกมีเฉพาะ `SlipReview` เพราะหมายถึงสลิปที่ยังไม่ได้บันทึก

## การเข้าถึง

- ทุกอย่างที่แตะได้สูงอย่างน้อย `target-min` (44px)
- โฟกัสคีย์บอร์ดเป็นกรอบ `focus` หนา 3px เว้น 2px
- มีการเคลื่อนไหวเดียวคือไอคอนกำลังโหลด และหยุดเมื่อผู้ใช้ตั้งค่าลดการเคลื่อนไหว

## ไอคอน

ใช้ชุด [Lucide](https://lucide.dev) เส้น 2px ผ่าน `Icon` ขนาด 16, 20 หรือ 24px ไอคอนหมวดวางบนสี่เหลี่ยมมุม `radius-md` สีหมวด 

## โลโก้

โลโก้อยู่ในกลุ่ม Logos ใช้ `logo-on-light.svg` หรือ `logo-on-dark.svg` ตามธีมที่หน้าเปิดแอปและท้ายหน้าตั้งค่า ใช้ `app-icon.svg` ที่หน้าล็อก หน้าวันนี้ สรุป และงบไม่ใส่โลโก้ เพราะยอดเงินต้องเป็นสิ่งแรกที่เห็น
""")
w("project/data-rules.md","""# การเก็บข้อมูลและการสรุปยอด

ทุกหน้าจอคำนวณจากรายการรายจ่ายชุดเดียว ไม่เก็บยอดรวมแยกต่างหาก ยอดวัน สัปดาห์ และเดือนจึงตรงกันเสมอ

## รายจ่ายหนึ่งรายการ

| ข้อมูล | ตัวอย่าง | กฎ |
| --- | --- | --- |
| `amount` | 24550 | เก็บเป็นสตางค์จำนวนเต็ม แปลงเป็นบาทตอนแสดง |
| `spentAt` | 2026-12-17T18:20+07:00 | วันเวลาที่พิมพ์ในสลิป ไม่ใช่เวลาที่อัปโหลด |
| `payee` | ซูเปอร์มาร์เก็ตปากซอย | ผู้ใช้แก้ชื่อได้ |
| `category` | goods | หนึ่งในหกหมวด ไม่แน่ใจใช้ `other` |
| `source` | slip | `slip` หรือ `manual` |
| `slipRef` | เลขอ้างอิงในสลิป | ใช้จับสลิปซ้ำ รายการจดเองเว้นว่าง |
| `slipImage` | ไฟล์ต้นฉบับ | เก็บไว้เปิดดูจากรายการ ผู้ใช้ลบได้ |

## จากสลิปเป็นรายจ่าย

1. ผู้ใช้เพิ่มไฟล์ผ่าน `SlipDropzone` ได้หลายใบ
2. ระบบอ่านจำนวนเงิน ผู้รับ วันเวลา และเลขอ้างอิง
3. ถ้าเลขอ้างอิงซ้ำ แสดง `Notice` แบบ `check` พร้อมทางไปรายการเดิม และยังไม่บันทึก
4. เปิด `SlipReview` ให้ตรวจ ช่องที่อ่านไม่มั่นใจได้พื้น `highlight`
5. บันทึกแล้วแสดง `Notice` แบบ `info` และยอดของวันที่ในสลิปเปลี่ยนทันที

ปีในสลิปไทยมักเป็น พ.ศ. ทั้งแบบ 2569 และ 69 ให้แปลงเป็น ค.ศ. ก่อนเก็บ และให้ผู้ใช้ตรวจเมื่อวันที่อยู่ในอนาคต

โอนเข้าบัญชีตัวเองไม่ใช่รายจ่าย ถ้าชื่อผู้รับตรงกับผู้โอน ให้ถามก่อนบันทึก

## ช่วงเวลา

| มุมมอง | ขอบเขต | แสดงด้วย |
| --- | --- | --- |
| วัน | 00:00–23:59 เวลาไทย | `SpendTotal`, `DayGroup` |
| สัปดาห์ | จันทร์ถึงอาทิตย์ | `SpendTotal`, `SpendBars` รายวัน |
| เดือน | วันที่ 1 ถึงวันสุดท้าย | `SpendTotal`, `MonthCalendar`, `CategoryBreakdown` |

- เทียบกับช่วงก่อนด้วยจำนวนวันเท่ากัน วันพฤหัสบดีเทียบจันทร์ถึงพฤหัสบดีของสัปดาห์ก่อน ไม่ใช่ทั้งสัปดาห์
- วันที่ไม่ได้ใช้เงินคือ 0.00 วันที่ยังมาไม่ถึงคือไม่มีข้อมูล สองอย่างนี้แสดงต่างกัน
- งบวัน งบสัปดาห์ และงบเดือนตั้งแยกกันได้ ถ้าตั้งเฉพาะงบวัน งบสัปดาห์คือ 7 เท่า และงบเดือนคูณตามจำนวนวันในเดือน

## ความเป็นส่วนตัว

สลิปมีชื่อและเลขบัญชีบางส่วน แสดงภาพเต็มเมื่อผู้ใช้แตะเปิดเท่านั้น และการลบรายการต้องถามว่าจะลบภาพสลิปด้วยหรือไม่
""")
w("project/design-system.json",json.dumps({"v":3,"layout":"files","createdOnFiles":{"v":1,"at":"2026-12-21T14:45:00Z"},"title":"สลิปวันนี้","namespace":"SlipToday","libraries":[{"name":"react","version":"18"},{"name":"react-dom","version":"18"}],"sections":{},"groups":[],"assetGroups":{},"blobs":{},"docs":{"readme":"project/README.md","sections":[]},"lastChange":{"by":"Claude","via":"Claude","at":"2026-12-21T15:12:00Z","note":"เพิ่มสีใกล้เต็มงบ และตัวหนังสือขั้นต่ำ 14px"}},ensure_ascii=False,indent=1))
