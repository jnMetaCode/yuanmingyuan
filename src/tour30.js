import {taskPage39} from './routes39.js'
import {islandLocator,neighborhood39} from './locator39.js'
import {materials33} from './materials33.js'
import * as T from 'three'
import {keyHall,mXY} from './imperialPlan.js'
import {records30,get30,pillars30,islandView30,partView30} from './district30.js'
import {plateCard31} from './align31.js'
import {atWing31,wingBy31,indoor31,route31,wings31} from './island31.js'
import {baseURL} from './places25.js'
const $=id=>document.getElementById(id)
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const halls=[['yuan','圆明园殿'],['feng','奉三无私'],['jiu','九洲清晏殿']]
const kinds=[...new Set(records30.map(r=>r.category))]
const icon=(x,id)=>'<button data-jid="'+id+'">'+x+'</button>'
const proof=(id)=>'<button data-proof="'+id+'">查依据</button>'
const link=(url,text)=>'<a href="'+esc(url)+'" rel="noopener noreferrer" target="_blank">'+text+' ↗</a>'
const index=records30.map(r=>r.id)
const title=r=>r.name.split(' · ')[0]
export function north39(aspect){
 const narrow=aspect<1,short=!narrow&&innerHeight<500
 const [x,z]=mXY(narrow?[759,1227]:[784,1242])
 return {x,z,y:narrow?78:short?104:74,mode:'island',key:'feng',zone39:'北岸山林',pitch:narrow?-.76:short?-.565:-.59,heading:narrow?-.29:-.051,fov:narrow?76:54}
}
export function tour30({cam,jump,by,show,place,glare,fromMap,locate}){
 const region=$('bar30'),pins=$('pins30'),book=$('book30')
 const idx=()=>{const i=index.indexOf(region.dataset.part);return records30[(i+1)%index.length]}
 const view=()=>{place(islandView30(cam.aspect),true)}
 function focus(id){
  if(!get30(id))return
  place(partView30(id,cam.aspect),false)
 }
 const internal=id=>records30.filter(r=>r.inside===id)
 const enter=(id)=>{
  const first=internal(id)[0]
  if(first){focus(first.id);return}
  const view=indoor31(id);if(!view)return
  const [x,y,z]=view.eye,[a,b,c]=view.aim
  place({x,y,z,key:'feng',mode:'inside31',part:id,pitch:Math.atan2(b-y,Math.hypot(a-x,z-c)),heading:Math.atan2(a-x,z-c),fov:cam.aspect<.85?81:68},false)
 }
 const pick=(id,label)=>'<button data-enter31="'+id+'">'+label+'</button>'
 function route(which){
  const wing=which==='西路'||which==='东路',code=which==='西路'?'JX01':'JD01'
  const subset=records30.filter(r=>route31(r.id)===which)
  const desc=which==='西路'?'从慎德堂前庭入内，看连在一起的三卷屋顶。再向西走，查看基福堂院。以道光改建后为主，早期清晖阁不叠建。':which==='东路'?'从宫门走向天地一家春。进入正殿，向西看大雅斋匾，再到后院看穿堂。东路的院界和房间分配仍需对图。':'南面临前湖，北面临后湖。北码头可从后殿两侧绕行。踏步做法取自同类研究，水岸尚未定标。'
  const item=r=>'<div class="row30 wingRow31">'+icon('<small>'+r.id+'</small>'+esc(r.name),r.id)+(wingBy31(r.id)?pick(r.id,wingBy31(r.id).open?'走入':'进屋'):'')+proof(r.id)+'</div>'
  const rows=kind=>subset.filter(r=>kind===0?wingBy31(r.id):kind===1?r.inside:!r.inside&&!r.parent&&!wingBy31(r.id)).map(item).join('')
  show('<div class="book30"><small>九州清晏　／　分期推演</small><h1>'+(wing?which+' · '+title(get30(code)):'前湖与后湖码头')+'</h1><p>'+desc+'</p><span class="tag">推测生成 · 未核实具体位置</span><div class="types30">'+(wing?icon('看正面',code)+pick(code,'进正殿')+icon('看屋顶',code+'R'):icon('前码头','JQ01')+icon('后码头','JQ04'))+'</div>'+(wing?'<h2>院落与殿宇</h2>'+rows(0)+'<h2>室内近看</h2>'+rows(1):'')+'<h2>'+(wing?'庭院与通路':'泊位、石阶与甬道')+'</h2>'+rows(2)+'</div>')
 }
 $('west31').onclick=()=>route('西路')
 $('east31').onclick=()=>route('东路')
 $('quays31').onclick=()=>route('湖岸')
 function via(n){if(typeof n==='string')focus(n);else if(n)focus(pillars30[n-1].id);else view()}
 $('goFeng').onclick=view
 $('shade30').onclick=()=>{const b=$('shade30');b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));b.textContent=b.getAttribute('aria-pressed')==='true'?'隐藏概略屋面':'显示概略屋面';glare()}
 const marks=[...halls.map(([key,label],i)=>{const [x,z]=keyHall(key).pos;return {key,label,point:[x,5,z]}}),...[['JX01','慎德堂'],['JD01','天地一家春']].map(([id,label])=>({id,label,wing:true,point:get30(id).aim})),...pillars30.map((r,i)=>({id:r.id,point:r.aim,label:['南大桥','五孔桥','棕亭桥','三孔桥','如意桥'][i]}))]
 // Use the same photographed / inferred record anchors as the close views.
 const layers=[
  ['全岛',[['JQ04','后码头'],['JQ01','前码头'],['JX03','基福堂院 · 拟'],['JD03','泉石自娱 · 拟'],['JD12','东南配房'],['JX09','南廊 · 拟']]],
  ['院落',[['JX01','慎德堂'],['JX03','基福堂院 · 拟'],['JX05','穿堂 · 拟'],['JX07','南房 · 拟'],['JD01','天地一家春'],['JD03','泉石自娱 · 拟'],['JD04','宫门 · 拟'],['JD12','东南配房'],['JW12','前院西门'],['JW15','后院东口']]],
  ['花木叠石',[['JD23','太湖石'],['JX17','叠石花木'],['JX18','西庭花畦'],['JD25','庭中花木'],['JV05','前院花灌木'],['JV08','后院花灌木'],['JV03','甬道南株'],['JV09','松影']]],
  ['桥与码头',[['JQ04','后湖码头'],['JQ01','前湖码头'],['JQ07','西门绕行'],['JQ08','东门绕行'],['JW01','西岸甬路'],['JW02','东岸甬路']]],
  ['殿内陈设',[['JR06','明间宝座'],['JR07','宝座联'],['JR08','题额'],['JX25','书案与文房'],['JX27','黄釉碗'],['JD15','大雅斋'],['JD20','炕桌'],['JD21','竹节案']]]
 ]
 const filters=$('layers39')
 let choice=0
 for(const [i,[name,rows]] of layers.entries()){
  const button=document.createElement('button')
  button.textContent=name;button.setAttribute('aria-pressed',String(!i))
  button.onclick=()=>{
   choice=i
   for(const el of filters.children)el.setAttribute('aria-pressed',String(el===button))
   glare()
  }
  filters.append(button)
  for(const [id,label] of rows)if(get30(id)?.aim)marks.push({id,label,point:get30(id).aim,layer:i})
 }
 for(const t of marks){
  const el=document.createElement('button')
  el.textContent=t.label;el.className=t.layer!=null?'extra39':t.wing?'wing31':t.id?'cross30':'hall30'
  el.onclick=()=>t.id?focus(t.id):jump(by(t.key),'front')
  if(t.id)el.title=get30(t.id).name
  pins.append(el);t.el=el
 }
 const activeMark=t=>t.layer!=null?t.layer===choice:!choice||choice===3&&t.id?.startsWith('JB')
 // Camera offsets in the current model. Never treat them as survey control.
 const disputed='<h2>基福堂在哪一侧？</h2><p>王淑芳《三园地盘河道全图》第 92 页提到奉三无私以东的同顺堂原称基福堂。西路候选取自贺艳《九洲清晏（上）》对咸丰年间堂名的考证。两条记述涉及不同年代，是否同一院落待核。图中西路位置为推测。</p>'
 const zones=[
  ['三殿中轴',null,.32,117,.57],['西路庭院','JX01',-.49,82,.64],
  ['东路庭院','JD01',.5,82,.64],['前湖向北','JQ01',0,86,.43],['后湖回望','JQ04',Math.PI,82,.42],['北岸山林']
 ]
 function lookZone(i){
  if(zones[i][0]==='北岸山林'){
   filters.firstElementChild.click()
   place(north39(cam.aspect),true)
   return
  }
  const [zone39,id,turn,span,angle]=zones[i],hall=keyHall('feng')
  const [x,z]=hall.pos,[a,b,c]=id?get30(id).aim:[x,4,z]
  const heading=hall.rad+turn,d=span*Math.max(1,.74/cam.aspect),h=d*Math.cos(angle)
  place({key:'feng',mode:'island',zone39,heading,pitch:-angle,fov:58,x:a-Math.sin(heading)*h,y:b+d*Math.sin(angle),z:c+Math.cos(heading)*h},true)
 }
 $('perspective39').onclick=()=>{
  const buttons=marks.map((t,i)=>activeMark(t)?'<button data-pin39="'+i+'">'+esc(t.label)+'</button>':'').join('')
  show('<div class="book30"><small>九洲清晏　／　分期推演</small><h1>沿湖看三路</h1><div class="types30">'+
   zones.map(([label],i)=>'<button data-zone39="'+i+'">'+label+'</button>').join('')+
   '</div><h2>'+layers[choice][0]+' · 全部标记</h2><p>可直接走近被遮挡的标记。推测生成，未核实具体位置。</p><div class="types30">'+buttons+
   '</div><h2>北岸山林</h2><p>第 92 页提及杏花春馆、慈云普护以北的山地。山体起伏、树位和水岸用材为推测生成，未核实具体位置。</p><h2>前湖与后湖之间</h2><p>从前湖南岸的正大光明殿向北，隔湖依次看圆明园殿、奉三无私、九洲清晏殿，殿后是后湖。</p><p>据王淑芳《圆明园、绮春园、长春园三园地盘河道全图》第 92、96 页。作者推断此图用于同治重修规划，未注比例。这里只参考空间次序，院名、位置与实际建成年代仍待核对。</p>'+disputed+'</div>')
 }
 const locator=$('locate39')
 const nearButton=$('nearby39')
 nearButton.onclick=()=>{
  if(nearButton.getAttribute('aria-pressed')==='true'){view();return}
  filters.firstElementChild.click()
  place(neighborhood39(cam.aspect),true)
 }
 const neighbors=islandLocator(locator,pins,jump,fromMap,locate)
 function drawPins(around){
  const used=[],w=innerWidth,h=innerHeight
  const boxes=[...region.children].filter(el=>!el.hidden).map(el=>el.getBoundingClientRect())
  for(const t of [...marks,...neighbors]){
   if(t.key==='feng')t.el.textContent=around&&!choice?'九州清晏':t.label
   const active=t.ref!=null?choice===0:around&&!choice?t.key==='feng':activeMark(t)
   if(!active){t.el.hidden=true;continue}
   const v=new T.Vector3(...t.point).project(cam),x=(v.x+1)*w/2,y=(1-v.y)*h/2+(w<720&&t.key==='jiu'?-13:0)+(w<720&&t.id==='JB01'?19:0)+(w<720&&t.id==='JB04'?-18:0)
   const half=t.label.length*(w<720?6.5:7.5)+(t.ref===false?16:12)
   if(Math.abs(v.z)>1||x<0||x>w||y<(w<700?140:91)||y>h-(w<760?(t.ref!=null?196:222):117)){
    t.el.hidden=true
    continue
   }
   const offsets=t.ref===false?[0,-12,12,-22,22,-30,30]:[0]
   const shift=offsets.find(delta=>{
    const u=x+delta
    if(u<half||u>w-half)return false
    if(boxes.some(b=>u-half<b.right&&u+half>b.left&&y<b.bottom+38&&y>b.top-8))return false
    return !used.some(([a,b,r])=>Math.abs(u-a)<half+r+3&&Math.abs(y-b)<(w<720?31:37))
   })
   t.el.hidden=shift==null
   if(shift!=null){
    used.push([x+shift,y,half])
    if(t.ref===false)t.el.style.setProperty('--pointer39',-shift+'px')
    t.el.style.left=x+shift+'px';t.el.style.top=y+'px'
   }
  }
 }
 let fullBook32
 function list(category='全部'){
  if(category==='全部'&&fullBook32){show(fullBook32);return}
  const categories=category==='全部'?kinds:[category]
  show('<div class="book30"><small>九州清晏　／　分期对读</small><h1>构件图录</h1><p>选实物看近景，点「查依据」对读图档。'+records30.length+' 条记录包含独立构件和同类组。年代不同的形制在此并列展示。</p><div class="types30">'+['全部',...kinds].map(k=>'<button aria-pressed="'+(category===k)+'" data-kind="'+k+'">'+k+'</button>').join('')+'</div>'+
   categories.map(c=>'<h2>'+c+'</h2>'+records30.filter(r=>r.category===c).map(r=>'<div class="row30">'+icon('<small>'+r.id+'</small>'+esc(r.name),r.id)+proof(r.id)+'</div>').join('')).join('')+
   '<p>'+link(baseURL+'/park/jiuzhou31.csv','下载全部构件记录')+'</p></div>')
  if(category==='全部')fullBook32=$('detail').firstElementChild
 }
 function card(id){
  const r=get30(id);if(!r)return
  const hall=wingBy31(r.parent||r.inside||id)
  show('<div class="book30" data-record="'+id+'"><small>九州清晏　／　'+r.category+'　／　'+id+'</small><h1>'+esc(r.name)+'</h1><span class="tag">推测生成 · 未核实具体位置</span><h2>资料能说明什么</h2><p>'+esc(r.fact)+'</p>'+(/基福堂/.test(r.name)?disputed:'')+'<p>'+link(r.url,esc(r.source))+(id.startsWith('JB')?'<br><small>完整 PDF 约 401 MB，手机可先看 '+link('https://www.yuanmingyuanpark.cn/xs/yjbg/202007/t20200729_4416663.html','园方介绍')+'</small>':id==='JR06'?'<br>'+link('https://www.dpm.org.cn/collection/gear/230928.html','故宫同类器对照 · 故00208805'):'')+'</p><h2>画面里做了哪些推测</h2><p>'+esc(r.guess.replace(/^推测生成 · /,''))+'</p><p class="note32">'+(r.inside||r.indoor?'木纹与织物参考通用样本。门窗漫射、足底阴影与雕花是模型推演，原漆色和实际照度未核。':'庭石孔洞、苔色、树冠与灌木、木构和瓦面风化均属推测生成。《大美圆明园》本批高清页不能核定此处实物与原位。')+'</p><h2>还缺什么</h2><p>'+esc(r.need)+'</p>'+(hall?plateCard31(hall,baseURL):'')+'<div class="types30">'+icon('看近景',id)+(hall?pick(hall.id,hall.open?'走入':'进屋')+icon('屋面',hall.id+'R')+icon('木构',hall.id+'W'):'')+'<button data-stock33="'+id+'">材质来源</button><button data-kind="'+r.category+'">同类图录</button>'+link(taskPage39+'#'+id,'参与核实')+'</div><p><small>九州清晏图证 55 分，仍待补证。此条线索不单独计分。可在共研页附图名、档号、页码和对应部位。</small></p></div>')
 }
 $('detail').addEventListener('click',e=>{
  const t=e.target.closest('button')?.dataset
  if(t?.zone39!=null)lookZone(+t.zone39)
  if(t?.pin39!=null)marks[+t.pin39].el.click()
  if(t?.enter31)enter(t.enter31)
  if(t?.jid)focus(t.jid)
  if(t?.proof)card(t.proof)
  if(t?.stock33)materials33(show,()=>card(t.stock33))
  if(t?.kind)list(t.kind)
 })
 $('home30').onclick=()=>{filters.firstChild.click();view()}
 $('bridges30').onclick=()=>list('桥梁')
 book.onclick=()=>list()
 $('info30').onclick=()=>card(region.dataset.part)
 $('more30').onclick=()=>focus(idx().id)
 for(const [key,name] of halls){
  const el=document.createElement('button')
  el.textContent=name;el.dataset.room=key
  el.onclick=()=>jump(by(key),'inside')
  $('halls30').append(el)
 }
 $('halls30').hidden=true
 $('room30').onclick=()=>{const el=$('halls30');el.hidden=!el.hidden;$('room30').setAttribute('aria-expanded',String(!el.hidden))}
 function ui(p,air,enabled){
  const island=p.mode==='island',r=get30(p.part),physical=!air&&atWing31(p.x,p.z,.1),house=wingBy31(r?.parent||r?.inside||r?.id)||physical
  const isClose=!!house||halls.some(([k])=>{const [x,z]=keyHall(k).pos;return Math.hypot(x-p.x,z-p.z)<54})
  const visible=!!(island||r||!air&&isClose)
  document.body.classList.toggle('zone30',visible)
  document.body.classList.toggle('above30',island)
  document.body.classList.toggle('part30',!!r)
  $('goFeng').setAttribute('aria-pressed',String(visible))
  region.hidden=!visible;pins.hidden=$('where39').hidden=!island
  const k=(p.key||'')+p.mode+(p.part||'')+visible+(house?.id||'')
  if(k!==region.dataset.last){
   $('halls30').hidden=true;$('room30').setAttribute('aria-expanded','false')
   region.dataset.last=k;region.dataset.part=p.part||''
   const extra=$('house31')
   const piers=r?.id.startsWith('JQ')
   extra.hidden=!house&&!piers
   $('sides31').hidden=!extra.hidden
   const inRoom=p.mode==='inside31'||r?.inside||(!r&&physical)
   extra.innerHTML=house?((inRoom?icon('回门前',house.id):pick(house.id,house.open?'走入':'进屋'))+icon('屋面',house.id+'R')+icon('木构',house.id+'W')+(internal(house.id).length?icon(r?.inside?'下件陈设':'看陈设',internal(house.id)[(internal(house.id).indexOf(r)+1)%internal(house.id).length].id):'')+'<button data-route="'+route31(house.id)+'">沿路看</button>'):piers?icon('前码头','JQ01')+icon('后码头','JQ04')+icon('绕后殿','JQ07')+'<button data-route="湖岸">岸线图录</button>':''
   extra.onclick=e=>{const t=e.target.closest('button')?.dataset;if(t?.enter31)enter(t.enter31);if(t?.jid)focus(t.jid);if(t?.route)route(t.route)}
   $('info30').hidden=$('more30').hidden=!r
   if(physical&&!r){region.dataset.part=physical.id;$('info30').hidden=false}
   $('shade30').hidden=!island
   $('home30').textContent=island?'重置全岛':'看全岛'
   $('outside').hidden=!!(island||r)
   if(island||r||physical){
    $('sub').textContent='九州清晏 · 分期推演'
    $('place').textContent=island?'九州清晏':title(r||physical).replace(/殿南阶垂带/,'殿')
    $('over').textContent=island?'点殿名或桥名走近 · 推测生成':inRoom?(r?.inside?r.id+' · '+(r.name.split(' · ')[1]||r.name):house.open?'敞廊试排':'空屋试排')+' · 推测生成 · 未核实具体位置':r.id+' · '+(r.name.split(' · ')[1]||r.category)+' · 推测生成'
    $('enter').hidden=$('alt28').hidden=$('look28').hidden=$('case28').hidden=true
    $('air').hidden=island
   }
  }
  $('perspective39').hidden=filters.hidden=!island
  if(island){
   if($('place').textContent!=='九州清晏')$('place').textContent='九州清晏'
   if($('sub').textContent!=='九州清晏 · 分期推演')$('sub').textContent='九州清晏 · 分期推演'
   const around=p.zone39==='周边景点'
   if(nearButton.getAttribute('aria-pressed')!==String(around))nearButton.textContent=around?'回到全岛':'看周边景点'
   nearButton.setAttribute('aria-pressed',String(around))
   drawPins(around)
   $('over').textContent=p.zone39==='北岸山林'&&!choice?'北岸山林 · 地势与树位为推测':around&&!choice?'◆ 可游览 · 虚线为图位待核':(choice?layers[choice][0]:p.zone39||layers[choice][0])+' · 点标记走近 · 推测生成'
  }
 }
 return {ui,card,focus,view,via,list,enter,north:()=>lookZone(5)}
}
