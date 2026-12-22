import json
L=[]
def c(n,l,d,u): L.append({"name":n,"value":{"light":l,"dark":d},"usage":u})
c("ground","#f3f3f0","#11131c","พื้นหลังของทุกหน้าจอ")
c("surface","#ffffff","#1b1e2b","การ์ด แถวรายการ ช่องกรอก และสลิปที่วางบน ground")
c("surface-sunken","#e8e8e3","#282c3d","รางของแถบงบ รางของตัวสลับช่วงเวลา และช่องปฏิทินที่ยังไม่มีข้อมูล")
c("line","#d8d8d2","#363b50","เส้นคั่นตกแต่งเท่านั้น ห้ามใช้เป็นขอบเดียวของปุ่มหรือช่องกรอก")
c("line-strong","#7b7e88","#868ca5","ขอบปุ่มรอง ช่องกรอก กรอบวางสลิป และเส้นงบในกราฟ (อย่างน้อย 3:1 บน ground และ surface)")
c("ink","#15182b","#f1f2f7","ข้อความหลักและตัวเลขเงินบน ground, surface, surface-sunken และ brand-soft")
c("ink-muted","#555969","#b0b5c6","เวลา คำอธิบาย และป้ายแกนบน ground, surface และ surface-sunken")
c("brand","#1d3fbf","#9db5ff","สีหมึกปากกา: ปุ่มหลัก ลิงก์ แท่งกราฟ และแถบงบที่ยังไม่เกิน ใช้เป็นข้อความได้บน ground, surface และ brand-soft")
c("on-brand","#ffffff","#0e1533","ข้อความและไอคอนบน brand, heat-3 และ heat-4")
c("brand-soft","#e0e7ff","#27315c","พื้นของข้อความแจ้งทั่วไป พื้นขณะลากไฟล์มาวาง และตัวเลือกที่ถูกเลือก")
c("highlight","#ffe24a","#ffe24a","ปากกาเน้นข้อความ: ใช้กับยอดรวมหลักหนึ่งยอดต่อหน้าจอ หรือช่องที่ผู้ใช้ต้องตรวจในหน้าตรวจสลิป ห้ามใช้เป็นสีข้อความหรือสีปุ่ม")
c("on-highlight","#15182b","#15182b","ข้อความและไอคอนบน highlight ทั้งสองธีม")
c("over","#b4232a","#ff9a92","เกินงบ ข้อผิดพลาด และการลบ มีคำหรือไอคอนกำกับเสมอ ใช้เป็นข้อความได้บน ground, surface และ over-soft")
c("on-over","#ffffff","#3a0c0f","ข้อความและไอคอนบน over")
c("over-soft","#fde6e4","#4a1f23","พื้นของข้อความแจ้งเกินงบและข้อผิดพลาด")
c("near","#c85a00","#ff9d4d","แถบงบเมื่อใช้ไป 80–100% มาคู่กับคำว่า ใกล้เต็มงบ เสมอ ห้ามใช้เป็นสีข้อความหรือสีปุ่ม")
c("near-ink","#9a4300","#ffb27a","ข้อความใกล้เต็มงบ บน ground และ surface")
c("focus","#1d3fbf","#ffe24a","กรอบโฟกัสคีย์บอร์ด หนา 3px เว้น 2px")
for n,l,d,u in [("food","#b36b00","#d08a1c","อาหารและเครื่องดื่ม"),("travel","#0e84a8","#1a9cc4","เดินทาง"),("goods","#7a5cd6","#9b84f0","ของใช้"),("bills","#c9357f","#e0609f","บิลและค่าบริการ"),("health","#136f3a","#2fa765","สุขภาพ"),("other","#676b79","#9297a8","อื่น ๆ หรือยังไม่จัดหมวด")]:
  c("cat-"+n,l,d,f"หมวด{u}: พื้นไอคอนหมวดและแท่งสัดส่วน มาคู่กับไอคอนและชื่อหมวดเสมอ ห้ามใช้เป็นสีข้อความ")
c("on-cat","#ffffff","#11131c","ไอคอนบนสีหมวดทุกสี")
for i,(l,d) in enumerate([("#e0e7ff","#27315c"),("#adc0fa","#3e4f97"),("#4a69d9","#7f98ee"),("#1d3fbf","#bccbff")],1):
  c(f"heat-{i}",l,d,"ปฏิทินรายเดือน ระดับ %d จาก 4 (%s) ตัวเลขข้างในใช้ %s"%(i,["ใช้ไม่เกินครึ่งงบวัน","ใช้ถึงงบวัน","เกินงบวันไม่ถึงเท่าตัว","ตั้งแต่สองเท่าของงบวัน"][i-1],"ink" if i<3 else "on-brand"))
U={"thai":"U+0E01-0E5B, U+200C-200D, U+25CC","latin":"U+0000-00FF, U+0131, U+0152-0153, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"}
F=[]
for fam,f,ws in [("Bai Jamjuree","BaiJamjuree",[600,700]),("IBM Plex Sans Thai Looped","IBMPlexSansThaiLooped",[400,500,600])]:
  for w in ws:
    for s in U: F.append({"family":fam,"file":f"fonts/{f}-{s}-{w}.woff2","weight":str(w),"style":"normal","unicodeRange":U[s]})
def s(n,fs,lh,w,sm,u,**k): return {**k,"name":n,"fontSize":fs,"lineHeight":lh,"fontWeight":w,"sample":sm,"usage":u}
T={"fonts":F,"families":{"display":"\"Bai Jamjuree\", \"Noto Sans Thai\", system-ui, sans-serif","text":"\"IBM Plex Sans Thai Looped\", \"Noto Sans Thai Looped\", system-ui, sans-serif"},
"groups":[{"name":"ตัวเลขเงิน","family":"display","styles":[
 s("amount-hero","52px","64px",700,"417.50","ยอดรวมหลักของหน้าจอ หนึ่งยอดต่อหน้า วางบน highlight"),
 s("amount-lg","28px","40px",600,"1,712.50","จำนวนเงินในหน้าตรวจสลิปและยอดรอง"),
 s("amount-md","17px","26px",600,"245.50","จำนวนเงินในแถวรายการและยอดรวมของวัน จัดชิดขวาเสมอ ใช้ฟอนต์ text เพราะตัวเลขกว้างเท่ากันทุกตัว",family="text")]},
 {"name":"หัวเรื่อง","family":"display","styles":[
 s("title","28px","42px",700,"วันนี้ใช้ไปเท่าไหร่","ชื่อหน้าจอ"),
 s("heading","20px","32px",600,"รายการวันนี้","หัวข้อของแต่ละส่วนในหน้า")]},
 {"name":"ข้อความ","family":"text","styles":[
 s("body","16px","28px",400,"วางสลิปที่นี่ แล้วเราจะอ่านยอดให้","ข้อความทั่วไป ชื่อร้าน และข้อความในช่องกรอก"),
 s("body-strong","16px","28px",600,"บันทึกรายจ่าย","ข้อความบนปุ่มและชื่อที่ต้องเด่น"),
 s("label","14px","24px",500,"จำนวนเงิน","ชื่อช่องกรอก ตัวสลับช่วงเวลา และชื่อหมวด"),
 s("caption","14px","22px",400,"12:41 น. จากสลิป","เวลา ที่มา และป้ายแกน เป็นขนาดเล็กที่สุดของระบบ")]}]}
def k(n,v,u): return {"name":n,"value":v,"usage":u}
J={"name":"สลิปวันนี้","version":1,"color":{"themes":[{"id":"light","name":"สว่าง"},{"id":"dark","name":"มืด"}],"tokens":L},"type":T,
"spacing":{"note":"ฐาน 4px","tokens":[k("space-1","4px","ระหว่างไอคอนกับข้อความเล็ก"),k("space-2","8px","ภายในปุ่มและระหว่างชิป"),k("space-3","12px","ช่องไฟในแถวรายการ"),k("space-4","16px","ขอบข้างหน้าจอมือถือและระยะในการ์ด"),k("space-6","24px","ระหว่างส่วนในหน้าเดียวกัน"),k("space-8","32px","ก่อนหัวข้อใหม่และรอบพื้นที่ว่าง")]},
"radius":{"tokens":[k("radius-sm","6px","ช่องปฏิทิน ปลายแท่งกราฟ และแถบ highlight"),k("radius-md","10px","ปุ่ม ช่องกรอก และไอคอนหมวด"),k("radius-lg","16px","การ์ดและกรอบวางสลิป"),k("radius-full","9999px","ชิปหมวด ตัวสลับช่วงเวลา และแถบงบ")]},
"size":{"note":"ขนาดเป้าแตะ","tokens":[k("control","48px","ความสูงของปุ่ม ช่องกรอก และแท็บ"),k("target-min","44px","ความสูงต่ำสุดของสิ่งที่แตะได้")]},
"shadow":{"note":"การ์ดปกติไม่มีเงา","tokens":[{"name":"shadow-lift","value":{"light":"0 2px 4px #15182b14, 0 10px 24px -6px #15182b2e","dark":"0 10px 24px -6px #000000b3"},"usage":"แผ่นที่ลอยเหนือหน้าจอเท่านั้น"}]}}
json.dump(J,open("project/tokens.json","w"),ensure_ascii=False,indent=1)
# local css + contrast
V={t["name"]:t["value"] for t in L}
css=""
for f in F: css+=f"@font-face{{font-family:'{f['family']}';src:url(../{f['file']});font-weight:{f['weight']};unicode-range:{f['unicodeRange']}}}\n"
for th,sel in (("light",":root"),("dark","[data-theme=dark]")):
  css+=sel+"{"+"".join(f"--{n}:{v[th]};" for n,v in V.items())+f"--shadow-lift:{J['shadow']['tokens'][0]['value'][th]};"+"}\n"
css+=":root{"+"".join(f"--{t['name']}:{t['value']};" for g in("spacing","radius","size") for t in J[g]["tokens"])+"".join(f"--font-{a}:{b};" for a,b in T["families"].items())+"}\n"
for g in T["groups"]:
  for x in g["styles"]: css+=f".{x['name']}{{font-family:var(--font-{x.get('family',g['family'])});font-size:{x['fontSize']};line-height:{x['lineHeight']};font-weight:{x['fontWeight']}}}\n"
open("local-tokens.css","w").write(css)
def lum(h):
  r=[int(h[i:i+2],16)/255 for i in(1,3,5)];r=[x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in r];return .2126*r[0]+.7152*r[1]+.0722*r[2]
P=[("near-ink","ground",4.5),("near-ink","surface",4.5),("near","surface-sunken",3),("near","surface",3)]+[("ink",g,4.5) for g in("ground","surface","surface-sunken","brand-soft","over-soft","heat-1","heat-2")]+[("ink-muted",g,4.5) for g in("ground","surface","surface-sunken")]+[("brand",g,4.5) for g in("ground","surface","brand-soft")]+[("on-brand",g,4.5) for g in("brand","heat-3","heat-4")]+[("over",g,4.5) for g in("ground","surface","over-soft")]+[("on-over","over",4.5),("on-highlight","highlight",4.5)]+[("line-strong",g,3) for g in("ground","surface")]+[("focus",g,3) for g in("ground","surface")]+[("on-cat","cat-"+x,3) for x in("food","travel","goods","bills","health","other")]+[("cat-"+x,"surface",3) for x in("food","travel","goods","bills","health","other")]
for a,b,m in P:
  for th in("light","dark"):
    x,y=lum(V[a][th]),lum(V[b][th]);r=(max(x,y)+.05)/(min(x,y)+.05)
    if r<m: print("LOW",a,b,th,round(r,2))
print("contrast done",len(P)*2)
