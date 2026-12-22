/* @ds-bundle: {"format":4,"namespace":"SlipToday","components":[{"name":"SpendTotal"},{"name":"BudgetMeter"},{"name":"PeriodSwitch"},{"name":"SpendBars"},{"name":"MonthCalendar"},{"name":"CategoryBreakdown"},{"name":"SlipDropzone"},{"name":"SlipReview"},{"name":"CategoryPicker"},{"name":"DayGroup"},{"name":"ExpenseRow"},{"name":"Button"},{"name":"TextField"},{"name":"Notice"},{"name":"EmptyState"},{"name":"TabBar"},{"name":"Icon"}]} */
(function(){
'use strict';
var React=window.React,h=React.createElement;
var ICONS=/*ICONS*/;
var CATEGORIES=[
 {id:'food',name:'อาหาร',icon:'utensils'},{id:'travel',name:'เดินทาง',icon:'train-front'},
 {id:'goods',name:'ของใช้',icon:'shopping-basket'},{id:'bills',name:'บิล',icon:'receipt-text'},
 {id:'health',name:'สุขภาพ',icon:'heart-pulse'},{id:'other',name:'อื่น ๆ',icon:'shapes'}];
function cat(id){return CATEGORIES.find(function(c){return c.id===id})||CATEGORIES[5]}
function cx(){return Array.prototype.filter.call(arguments,Boolean).join(' ')}
function money(n){return Number(n||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function whole(n){return Math.round(n||0).toLocaleString('en-US')}
function omit(o,ks){var r={};for(var k in o)if(ks.indexOf(k)<0)r[k]=o[k];return r}

function Icon(p){var s=p.size||20;return h('svg',{className:cx('sd-icon',p.className),width:s,height:s,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:2,strokeLinecap:'round',strokeLinejoin:'round',role:p.label?'img':undefined,'aria-label':p.label,'aria-hidden':p.label?undefined:true,dangerouslySetInnerHTML:{__html:ICONS[p.name]||''}})}

function Button(p){var v=p.variant||'primary';
 return h('button',Object.assign({type:'button'},omit(p,['variant','icon','busy','block','children','className']),{className:cx('sd-btn','sd-btn-'+v,p.block&&'sd-block','body-strong',p.className),disabled:p.disabled||p.busy,'aria-busy':p.busy||undefined}),
  p.busy?h(Icon,{name:'loader-circle',className:'sd-spin'}):p.icon&&h(Icon,{name:p.icon}),p.children)}

function TextField(p){var id=p.id,note=p.error||p.check||p.hint,nid=note?id+'-note':undefined;
 return h('div',{className:cx('sd-field',p.error&&'is-error',p.check&&!p.error&&'is-check')},
  h('label',{className:'label',htmlFor:id},p.label),
  h('div',{className:'sd-control'},
   h('input',Object.assign({},omit(p,['label','suffix','hint','error','check','big']),{className:p.big?'amount-lg':'body','aria-invalid':p.error?true:undefined,'aria-describedby':nid})),
   p.suffix&&h('span',{className:'body sd-suffix'},p.suffix)),
  note&&h('p',{id:nid,className:'caption sd-note'},(p.error||p.check)&&h(Icon,{name:'triangle-alert',size:16}),note))}

function BudgetMeter(p){var over=p.spent>p.budget,near=!over&&p.budget>0&&p.spent>=p.budget*0.8,pct=p.budget?Math.min(100,p.spent/p.budget*100):0,mark=over?p.budget/p.spent*100:null;
 var text=over?'เกินงบ '+money(p.spent-p.budget)+' บาท':(near?'ใกล้เต็มงบ · ':'')+'เหลือ '+money(p.budget-p.spent)+' บาท';
 return h('div',{className:'sd-meter'},
  h('div',{className:'sd-track',role:'meter','aria-label':p.label||'งบที่ใช้ไป','aria-valuemin':0,'aria-valuemax':p.budget,'aria-valuenow':Math.min(p.spent,p.budget),'aria-valuetext':text},
   h('span',{className:cx('sd-fill',near&&'sd-fill-near'),style:{width:(over?mark:pct)+'%'}}),over&&h('span',{className:'sd-fill sd-fill-over'})),
  h('div',{className:'sd-meter-text label'},
   h('span',{className:over?'sd-over':near?'sd-near':undefined},over&&h(Icon,{name:'triangle-alert',size:16}),text),
   h('span',{className:'sd-muted'},'งบ '+whole(p.budget))))}

function SpendTotal(p){return h('section',{className:'sd-total'},
  h('p',{className:'label sd-muted'},p.label),
  h('p',{className:'sd-total-line'},h('span',{className:'amount-hero sd-hl'},money(p.amount)),' ',h('span',{className:'body-strong'},'บาท')),
  p.budget!=null&&h(BudgetMeter,{spent:p.amount,budget:p.budget}),
  p.note&&h('p',{className:'caption sd-muted'},p.note))}

function PeriodSwitch(p){var name=p.name||'period';
 return h('fieldset',{className:'sd-switch'},h('legend',{className:'sd-sr'},'ช่วงเวลา'),
  [['day','วัน'],['week','สัปดาห์'],['month','เดือน']].map(function(o){return h('label',{key:o[0],className:'label'},
   h('input',{type:'radio',name:name,value:o[0],checked:p.value===o[0],onChange:function(){p.onChange&&p.onChange(o[0])}}),h('span',null,o[1]))}))}

function SpendBars(p){var st=React.useState(null),hot=st[0],setHot=st[1],d=p.data,cur=d.findIndex(function(x){return x.current});
 var sel=hot!=null?hot:(p.selected!=null?p.selected:cur),max=Math.max.apply(null,d.map(function(x){return x.value||0}).concat([p.budget||0,1]))*1.08,s=d[sel];
 return h('figure',{className:'sd-bars'},
  h('figcaption',{className:'sd-bars-read'},h('span',{className:'label sd-muted'},s?(s.full||s.label):p.label||''),h('span',{className:'amount-md'},s&&s.value!=null?money(s.value)+' บาท':'')),
  h('div',{className:'sd-plot'},
   p.budget&&h('div',{className:'sd-budgetline',style:{bottom:'calc('+(p.budget/max*100)+'% )'}},h('span',{className:'caption'},'งบ '+whole(p.budget))),
   d.map(function(x,i){var v=x.value||0,b=p.budget||Infinity,base=Math.min(v,b);
    return h('button',{key:i,type:'button',disabled:x.value==null,className:cx('sd-bar',i===sel&&'is-on'),'aria-label':(x.full||x.label)+' '+(x.value==null?'ยังไม่มีข้อมูล':money(v)+' บาท'+(v>b?' เกินงบ':'')),
      onMouseEnter:function(){setHot(i)},onMouseLeave:function(){setHot(null)},onFocus:function(){setHot(i)},onBlur:function(){setHot(null)},onClick:function(){p.onSelect&&p.onSelect(i)}},
     v>b&&h('span',{className:'sd-seg sd-seg-over',style:{height:'calc('+((v-b)/max*100)+'% - 2px)'}}),
     v>0&&h('span',{className:cx('sd-seg',v<=b&&'is-top'),style:{height:(base/max*100)+'%'}}))})),
  h('div',{className:'sd-axis','aria-hidden':true},d.map(function(x,i){return h('span',{key:i,className:cx('caption',x.current&&'is-now')},x.label)})))}

function MonthCalendar(p){var first=(new Date(p.year,p.month-1,1).getDay()+6)%7,n=new Date(p.year,p.month,0).getDate(),cells=[],i;
 for(i=0;i<first;i++)cells.push(h('span',{key:'b'+i}));
 for(i=1;i<=n;i++)(function(i){var v=p.values[i],b=p.budget,l=v==null||v===0?0:v<=b/2?1:v<=b?2:v<b*2?3:4;
  cells.push(h('button',{key:i,type:'button',disabled:v==null,className:cx('sd-day','lv'+l,i===p.today&&'is-today'),'aria-current':i===p.today?'date':undefined,'aria-label':'วันที่ '+i+(v==null?' ยังไม่มีข้อมูล':' ใช้ '+money(v)+' บาท'),onClick:function(){p.onSelect&&p.onSelect(i)}},
   h('span',{className:'label'},i),h('span',{className:'sd-dayamt'},v==null?'':v===0?'0':whole(v))))})(i);
 return h('div',{className:'sd-cal'},
  h('div',{className:'sd-calgrid','aria-hidden':true},['จ','อ','พ','พฤ','ศ','ส','อา'].map(function(d){return h('span',{key:d,className:'caption sd-muted'},d)})),
  h('div',{className:'sd-calgrid'},cells),
  h('div',{className:'sd-callegend caption sd-muted'},[['ไม่เกินครึ่งงบ',1],['ในงบ',2],['เกินงบ',3],['2 เท่าขึ้นไป',4]].map(function(x){return h('span',{key:x[1]},h('i',{className:'lv'+x[1]}),x[0])})))}

function CategoryIcon(p){var c=cat(p.category);return h('span',{className:cx('sd-cat',p.small&&'is-small'),style:{background:'var(--cat-'+c.id+')'}},h(Icon,{name:c.icon,size:p.small?16:20}))}

function CategoryBreakdown(p){var it=p.items.slice().sort(function(a,b){return b.amount-a.amount}),sum=it.reduce(function(a,x){return a+x.amount},0)||1,top=it.length?it[0].amount||1:1;
 return h('ul',{className:'sd-break'},it.map(function(x){return h('li',{key:x.category},h(CategoryIcon,{category:x.category}),
  h('div',null,h('div',{className:'sd-break-row'},h('span',{className:'label'},cat(x.category).name),h('span',{className:'caption sd-muted'},Math.round(x.amount/sum*100)+'%'),h('span',{className:'amount-md'},money(x.amount))),
   h('div',{className:'sd-break-bar',style:{width:(x.amount/top*100)+'%',background:'var(--cat-'+cat(x.category).id+')'}})))}))}

function CategoryPicker(p){var name=p.name||'category';return h('fieldset',{className:'sd-pick'},h('legend',{className:'label'},p.label||'หมวด'),
 h('div',null,CATEGORIES.map(function(c){return h('label',{key:c.id,className:'label'},h('input',{type:'radio',name:name,value:c.id,checked:p.value===c.id,onChange:function(){p.onChange&&p.onChange(c.id)}}),
  h('span',null,h(CategoryIcon,{category:c.id,small:true}),c.name))})))}

function SlipDropzone(p){var st=React.useState(false),drag=st[0],set=st[1],reading=p.status==='reading',ref=React.useRef(null);
 function send(l){var f=Array.prototype.filter.call(l||[],function(x){return /^image\/|pdf$/.test(x.type)});if(f.length&&p.onFiles)p.onFiles(f)}
 return h('div',{className:cx('sd-drop',(drag||p.dragging)&&'is-drag',p.compact&&'is-compact'),onDragOver:function(e){e.preventDefault();if(!reading)set(true)},onDragLeave:function(){set(false)},onDrop:function(e){e.preventDefault();set(false);if(!reading)send(e.dataTransfer.files)}},
  h('div',{'aria-live':'polite'},h('p',{className:'body-strong'},reading?'กำลังอ่านสลิป '+(p.done||0)+' จาก '+(p.total||1):drag||p.dragging?'ปล่อยเพื่อเพิ่มสลิป':p.title||'เพิ่มสลิปวันนี้'),
   h('p',{className:'caption sd-muted'},reading?'อ่านครบแล้วจะให้ตรวจทีละใบ':'รูปหรือ PDF เลือกได้หลายใบพร้อมกัน')),
  h('input',{ref:ref,type:'file',accept:'image/*,application/pdf',multiple:true,hidden:true,onChange:function(e){send(e.target.files);e.target.value=''}}),
  h(Button,{icon:'upload',busy:reading,onClick:function(){ref.current&&ref.current.click()}},reading?'กำลังอ่าน':'เลือกสลิป'))}

function SlipReview(p){var s=p.slip,ck=s.check||{},st=React.useState({amount:s.amount==null?'':money(s.amount),to:s.to||'',date:s.date||'',time:s.time||'',category:s.category||'other'}),f=st[0],set=st[1],id=p.id||'slip';
 function up(k){return function(e){var v=e&&e.target?e.target.value:e,n=Object.assign({},f);n[k]=v;set(n)}}
 var amt=parseFloat(String(f.amount).replace(/,/g,''));
 return h('form',{className:'sd-slip',onSubmit:function(e){e.preventDefault();if(amt>0&&p.onSave)p.onSave(Object.assign({},f,{amount:amt}))}},
  h('div',{className:'sd-slip-head'},s.image?h('img',{src:s.image,alt:'สลิปต้นฉบับ'}):h('span',{className:'sd-slip-thumb'},h(Icon,{name:'image',label:'ภาพสลิป'})),
   h('div',null,h('p',{className:'body-strong'},'ตรวจแล้วบันทึก'),h('p',{className:'caption sd-muted'},'เลขอ้างอิง '+(s.ref||'ไม่พบในสลิป')))),
  h(TextField,{id:id+'-amount',label:'จำนวนเงิน',big:true,suffix:'บาท',inputMode:'decimal',value:f.amount,onChange:up('amount'),check:ck.amount,error:amt>0?undefined:'ใส่จำนวนเงินที่มากกว่า 0'}),
  h(TextField,{id:id+'-to',label:'จ่ายให้',value:f.to,onChange:up('to'),check:ck.to}),
  h('div',{className:'sd-two'},h(TextField,{id:id+'-date',label:'วันที่ในสลิป',value:f.date,onChange:up('date'),check:ck.date}),h(TextField,{id:id+'-time',label:'เวลา',value:f.time,onChange:up('time'),check:ck.time})),
  h(CategoryPicker,{name:id+'-cat',value:f.category,onChange:up('category')}),
  h('div',{className:'sd-actions'},h(Button,{variant:'secondary',onClick:p.onDiscard},'ไม่บันทึก'),h(Button,{type:'submit',disabled:!(amt>0)},'บันทึกรายจ่าย')))}

function ExpenseRow(p){return h('button',{type:'button',className:'sd-row',onClick:p.onClick},h(CategoryIcon,{category:p.category}),
  h('span',{className:'sd-row-main'},h('span',{className:'body'},p.name),h('span',{className:'caption sd-muted'},[p.time&&p.time+' น.',cat(p.category).name,p.source==='slip'?'จากสลิป':'จดเอง'].filter(Boolean).join(' · '))),
  h('span',{className:'amount-md'},money(p.amount)))}
function DayGroup(p){return h('section',{className:'sd-group'},h('header',null,h('h3',{className:'heading'},p.date),h('span',{className:'amount-md'},money(p.total))),h('div',{className:'sd-list'},p.children))}

function Notice(p){var t=p.tone||'info';return h('div',{className:'sd-notice is-'+t,role:t==='over'?'alert':'status'},h(Icon,{name:t==='info'?'check':'triangle-alert'}),
  h('div',null,h('p',{className:'body-strong'},p.title),p.children&&h('p',{className:'label'},p.children)),p.action)}
function EmptyState(p){return h('div',{className:'sd-empty'},h(Icon,{name:p.icon||'receipt-text',size:32}),h('p',{className:'heading'},p.title),h('p',{className:'body sd-muted'},p.children),p.action)}
function TabBar(p){var t=[['today','วันนี้','house'],['summary','สรุป','chart-column'],['budget','งบ','wallet']];
 return h('nav',{className:'sd-tabs','aria-label':'เมนูหลัก'},t.map(function(x){return h('button',{key:x[0],type:'button',className:'caption','aria-current':p.value===x[0]?'page':undefined,onClick:function(){p.onChange&&p.onChange(x[0])}},h(Icon,{name:x[2],size:22}),x[1])}))}

window.SlipToday={SpendTotal:SpendTotal,BudgetMeter:BudgetMeter,PeriodSwitch:PeriodSwitch,SpendBars:SpendBars,MonthCalendar:MonthCalendar,CategoryBreakdown:CategoryBreakdown,SlipDropzone:SlipDropzone,SlipReview:SlipReview,CategoryPicker:CategoryPicker,CategoryIcon:CategoryIcon,DayGroup:DayGroup,ExpenseRow:ExpenseRow,Button:Button,TextField:TextField,Notice:Notice,EmptyState:EmptyState,TabBar:TabBar,Icon:Icon,CATEGORIES:CATEGORIES,ICON_NAMES:Object.keys(ICONS),money:money};
})();
