// Local axes, metres relative to the existing hall platform. Dimensions below
// fit display geometry only. The three halls retain their separate chronologies.
import * as T from 'three'
import {ridge33,tendril33,sprig33} from './carve33.js'
import {world,local,keyHall} from './imperialPlan.js'
import {batch} from './woodHall.js'
import {finish32,bolster32} from './craft32.js'

const pair=[-1,1]
const position=(h,[x,y,z])=>{const [u,v]=world(h,x,z);return [u,h.platform+y,v]}
const papers={
 steps:['故宫博物院 · 样 010-2 与 010-3，印页 034','https://www.dpm.org.cn/Uploads/File/pdf/04/15/64/0415644d08b1c8595934b21d74782b79.pdf'],
 incense:['张淑娴《园景入画》· 周鲲《应钟协律》释读','https://www.thepaper.cn/newsDetail_forward_25729124'],
 seat:['样 007-9-1 公开转录与图解 · 民间整理','https://www.mhymy.com/dasl/ysltd/11195.html'],
 feast:['故宫博物院 · 奉三无私宗亲宴研究，图 3 附文','https://www.dpm.org.cn/Uploads/File/2023/02/15/u63ec4752b8180.pdf#page=6'],
 name:['故宫博物院 · 九洲清晏殿烫样解读，印页 049','https://www.dpm.org.cn/Uploads/File/2019/09/19/u5d82f1895f692.pdf#page=12'],
 sash:['故宫博物院 · 九洲清晏殿烫样解读，印页 051','https://www.dpm.org.cn/Uploads/File/2019/09/19/u5d82f1895f692.pdf#page=14']
}
export const roomRecords30=[]
function item(n,hall,indoor,name,ref,eye,aim,fact,guess,need){
 const h=keyHall(hall),[source,url]=papers[ref]
 roomRecords30.push({id:'JR'+String(n).padStart(2,'0'),name,category:indoor?'室内':'建筑',indoor,hall,
  source,url,eye:position(h,eye),aim:position(h,aim),fact,guess:'推测生成 · '+guess,need})
}
for(const [i,hall] of ['yuan','feng','jiu'].entries()){
 const h=keyHall(hall)
 item(i+1,hall,false,h.name+' · 南阶垂带','steps',[i===0?.68:3.8,1.09,h.apron+4.1],[2.19,-.16,h.apron+.84],
 '研究对读改建前后的图样，指出中轴三殿踏跺由云步改为垂带。',
 '斜面石带按现有台明与踏步包络拟合。这里仅处理南面，颜色、倒角、底脚都是展示处理。',
 '请核查各殿南阶详图、垂带石宽厚和收头。不能据此推定北面形制。')
}
for(const s of pair)item(s<0?4:5,'yuan',false,'圆明园殿 · '+(s<0?'西':'东')+'铜香炉','incense',
 [s*1.78,1.02,10.05],[s*3.25,.12,7.35],
 '张淑娴据周鲲《应钟协律》辨认出圆明园殿大门前有一对铜香炉。',
 '未核实具体位置。按成对关系试放，炉足、双耳、盖顶及铜色都是轮廓演示。画中早期陈设与道光重建殿身跨期展示。',
 '需核对高清画幅、陈设档及火后重置记录，确认炉式、尺度、朝向与存续年代。')
item(6,'yuan',true,'圆明园殿 · 明间宝座','seat',[.94,1.45,.13],[0,.58,-2.04],
 '公开图解称道光十七年重建方案将宝座设在明间后金柱前。尚未取得带标尺的原图。',
 '未核实具体位置。三屏座围、三弯腿、托泥和卷云小样借故宫故00208805同类器说明试作。只取局部纹意，未移植其玉龙。原殿是否用此式、此材均不明。',
 '请补国图原图及陈设档。座位平面、朝向、纹样和道光方案实施情况分别待核。')
item(7,'feng',true,'奉三无私殿 · 宝座联','feast',[.12,1.6,.36],[2.08,1.98,3.91],
 '故宫宗亲宴研究另录宝座联，上联「所无逸而居，动静适徵仁智」，下联「体有常以治，照临并叶清宁」。与清虚静泰额旁殿联分列。',
 '未核实具体位置。暂借南面明间柱内侧对读，按论文释文排印。借此比较两副联，不能据此反推御座就在门口。',
 '请复核《日下旧闻考》原叶及清代匾联清册的异文、悬挂点和火后重置情况。')
item(8,'jiu',true,'九洲清晏殿 · 题额','name',[0,1.67,.12],[0,3.24,3.56],
 '烫样研究引旧录记世宗御书，题名作「九洲清晏」。这里保留所引文字的洲字。',
 '未核实具体位置。借南门内侧试悬，右起现代排印。不能确认火后重制、原额形制和内外檐归属。',
 '请补题额原件、匾额清册、咸丰年间重挂记录或对应内檐图。')
item(9,'jiu',false,'九洲清晏殿 · 南窗斑竹油饰','sash',[4.02,1.69,5.05],[4.551,2.01,3.92],
 '咸丰八、九年装修记载数度变更。九年记绿色斑竹及博古，指向油饰做法。',
 '仅在南面四间既有窗框外侧试画竹节与斑点。没有按竹材制作，斑色、画法、施作范围均未核实。',
 '需核对彩样、博古图案、样片及完工档。不将拟色认作全殿定色。')

const yuan=keyHall('yuan')
export function roomBlock30(x,z){
 if(Math.abs(x-yuan.pos[0])>6||Math.abs(z-yuan.pos[1])>10)return false
 const [u,v]=local(yuan,x,z)
 return (Math.abs(u)<.80&&Math.abs(v+2.04)<.67)||Math.hypot(Math.abs(u)-3.25,v-7.35)<.76
}
// Inclined masonry returns around the low-detail support already in woodHall.
function stairs(B,h){
 const t=h.platform,z=h.apron,u=h.opening+.325
 for(const s of pair){
  const pt=(x,a,b)=>[s*(u+x),b,z+a]
  const p=[[-.07,.254],[h.step+.094,.304-t],[h.step+.094,-t+.01],[-.07,-t+.01]]
  for(let j=0;j<4;j++){
   const a=p[j],b=p[(j+1)%4]
   B.quad(['#d2c6ad','#b5a792','#8a7965','#a19785'][j],pt(-.014,...a),pt(.292,...a),pt(.292,...b),pt(-.014,...b))
  }
  for(const d of [-.014,.292])B.quad('#aba08d',...p.map(a=>pt(d,...a)))
  for(const x of [.012,.266])B.bar('#e1d4b9',pt(x,-.07,.254),pt(x,h.step+.094,.304-t),.012,6)
  B.box('#c3b69e',s*(u+.139),.133-t,z+h.step+.064,.364,.259,.236)
  B.box('#d5c9b0',s*(u+.139),.242-t,z+h.step+.064,.377,.037,.254)
 }
}
// Variable lathe tones prevent a uniform metallic surface. No engraved symbols.
function burner(B,s,h){
 const c=s*3.25,d=7.35,b=.052-h.platform
 const pt=(r,y,a)=>[c+Math.sin(a)*r,b+y,d+Math.cos(a)*r]
 const n=36
 function lathe(section,color){
  let prev
  for(const [y,r,tone] of section){
   const row=Array.from({length:n},(_,i)=>B.point(pt(r,y,i*2*Math.PI/n),color,tone*(.96+.043*Math.sin(i*3.7+y))))
   if(prev)for(let i=0;i<n;i++){const k=(i+1)%n;B.face(prev[i],prev[k],row[k],row[i])}
   prev=row
  }
 }
 lathe([[.35,0,.6],[.375,.18,.76],[.425,.308,.85],[.51,.375,.86],[.68,.405,1],[.8,.378,.91],[.86,.355,.73],[.9,.366,.8],[.92,.428,1],[.962,.424,1.06],[.972,.35,.72],[.977,0,.65]],'#765239')
 lathe([[.972,.34,.8],[1,.334,.96],[1.014,.306,.8],[1.105,.261,.95],[1.184,.124,.94],[1.202,.086,.76],[1.235,.064,.9],[1.292,.093,.98],[1.35,.069,.96],[1.404,0,1]],'#745841')
 for(const [y,r] of [[.55,.39],[.795,.384],[.884,.367],[.942,.427],[1,.33],[1.194,.125]])lathe([[y-.014,r,.63],[y,r+.009,1.06],[y+.015,r,.92]],'#b18b56')
 for(let i=0;i<3;i++){
  const a=i*2*Math.PI/3+Math.PI
  B.bar('#624835',pt(.308,.037,a),pt(.278,.5,a),.061,12)
  for(const [y,r] of [[.007,.082],[.084,.072],[.38,.079]]){
   const [x,v,z]=pt(.31-y*.072,y,a)
   B.pole('#896646',x,z,v-.007,r,r*.9,.059,14)
  }
 }
 for(const k of pair){
  const handle=[[.37,.658],[.487,.779],[.512,1.146],[.379,1.157],[.379,.944]]
  for(let j=1;j<handle.length;j++)B.bar('#8f6440',...[handle[j-1],handle[j]].map(([x,y])=>[c+k*x,b+y,d]),.034,10)
 }
 for(let j=0;j<20;j++){
  const a=j*Math.PI/10
  B.quad('#332c24',pt(.307,1.025,a-.055),pt(.307,1.025,a+.055),pt(.268,1.106,a+.031),pt(.268,1.106,a-.031))
 }
}
// Profile study, using the bounding box of the Palace Museum comparison piece
// (109 x 84 x 104 cm). Neither iconography nor species are transferable.
function seat(B){
 const dark='#341c15',lac='#542b1b',edge='#80472b',wax='#af7947'
 const z0=-2.04
 const box=(c,x,y,z,w,h,d)=>B.box(c,x,y,z+z0,w,h,d)
 const pt=(x,y,z)=>[x,y,z0+z]
 const stripe=(c,a,b,d)=>B.bar(c,pt(...a),pt(...b),d,8)
 for(const x of pair)for(const z of pair){
  const profile=[[.057,.427,.3,.043],[.084,.465,.327,.052],[.112,.455,.319,.047],
    [.145,.413,.285,.039],[.197,.407,.276,.037],[.254,.424,.306,.039],
    [.295,.447,.33,.047],[.345,.438,.32,.052]]
  let last
  for(const [y,a,b,r] of profile){
   const curr=Array.from({length:12},(_,i)=>{
    const u=i*Math.PI/6
    return B.point(pt(x*a+r*Math.cos(u),y,z*b+r*Math.sin(u)),lac,.74+.27*y+.17*Math.abs(Math.sin(u)))
   })
   if(last)for(let i=0;i<12;i++)B.face(last[i],curr[i],curr[(i+1)%12],last[(i+1)%12])
   last=curr
  }
 }
 for(const s of pair){
  // Open centre at floor level. The four moulded rails are not a plinth.
  box(lac,0,.032,s*.349,1.056,.064,.134)
  box(lac,s*.461,.032,0,.134,.064,.566)
  box(edge,0,.048,s*.416,1.042,.012,.008)
  box(edge,s*.528,.048,0,.008,.012,.796)
  box(lac,0,.343,s*.344,1.016,.071,.09)
  box(lac,s*.461,.343,0,.09,.071,.599)
  box(edge,0,.358,s*.39,1.016,.011,.008)
 }
 for(const [c,w,y,h,d] of [[edge,1.028,.384,.018,.802],[dark,.987,.410,.035,.746],
 [edge,1.022,.435,.019,.8],[lac,1.09,.465,.048,.84],[wax,1.077,.486,.009,.832],
 [dark,.992,.492,.009,.764]])box(c,0,y,0,w,h,d)
 for(const s of pair){
  // Sides of the three-panel seat. A stepped top edge is a drawing choice.
  box(dark,s*.494,.61,.012,.056,.242,.706)
  box(lac,s*.494,.614,.012,.063,.185,.612)
  for(const k of pair){
   box(edge,s*.494,.617,k*.315,.074,.255,.046)
   box(edge,s*.494,.612+k*.095,0,.069,.014,.603)
  }
  for(const [z,w,y] of [[.242,.211,.739],[.082,.124,.758],[-.151,.362,.777]]){
   box(lac,s*.494,.723+(y-.718)/2,z,.078,y-.718,w)
   box(edge,s*.494,y+.008,z,.086,.016,w)
  }
  box(lac,s*.483,.709,-.364,.079,.463,.092)
  box(edge,s*.483,.942,-.364,.089,.028,.103)
 }
 box(dark,0,.702,-.361,.912,.431,.064)
 box(lac,0,.707,-.358,.854,.37,.077)
 for(const k of pair){
  box(edge,k*.431,.709,-.358,.017,.401,.092)
  box(edge,0,.709+k*.192,-.358,.866,.014,.092)
  box(wax,k*.402,.71,-.317,.007,.33,.009)
  box(wax,0,.71+k*.164,-.317,.81,.007,.009)
 }
 // Continuous curved crest, rolled edges and recessed fields. These are
 // display details of the existing trial seat, not a claim about the original.
 const crown=x=>.964+.065*Math.cos(x*Math.PI/.9)**4
 for(let i=-16;i<16;i++){
  const x=i*.45/16,u=(i+1)*.45/16,y=crown(x),v=crown(u)
  for(const f of [-.320,-.400])
   B.quad(lac,pt(x,.91,f),pt(u,.91,f),pt(u,v,f),pt(x,y,f))
  B.quad(edge,pt(x,y,-.32),pt(u,v,-.32),pt(u,v,-.4),pt(x,y,-.4))
  stripe(edge,[x,y,-.32],[u,v,-.32],.011)
  stripe(wax,[x,y-.022,-.319],[u,v-.022,-.319],.0038)
 }
 // Faceted, raised central field with clipped corners and a shadow line.
 function contour(w,h,d){
  const c=.037
  return [[-w+c,-h],[w-c,-h],[w,-h+c],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c],[-w,-h+c]]
   .map(([x,y])=>pt(x,.71+y,d))
 }
 let prev
 for(const [w,d,col] of [[.384,-.321,dark],[.377,-.31,edge],[.37,-.311,wax],[.357,-.316,dark],[.343,-.301,edge]]){
  const cur=contour(w,w-.239,d)
  if(prev)for(let j=0;j<8;j++){
   const k=(j+1)%8
   B.quad(col,prev[j],prev[k],cur[k],cur[j])
  }
  prev=cur
 }
 for(let j=0;j<8;j++)B.face(B.point(pt(0,.71,-.3),lac,1.07),
  B.point(prev[j],lac,.76),B.point(prev[(j+1)%8],lac,.76))
 // Cloud ground study only. No jade dragon from the analogue is implied.
 const face=(u,v,d)=>pt(u,.71+v,-.300+d)
 sprig33(B,face,.105,.078,.012,0xba8555)
 for(const s of pair){
  for(const t of pair){
   tendril33(B,(u,v,d)=>face(s*(.069+u),t*(.041-v),d),.134,.09,.008,0x935333)
   tendril33(B,(u,v,d)=>face(s*(.189+u),t*v,d),.104,.052,.007,0xbe8550)
   tendril33(B,(u,v,d)=>pt(s*(.537+d),.617+v,t*u),.182,.047,.006,0x9a603e)
   box(edge,s*.528,.617+t*.066,0,.009,.011,.534)
   box(edge,s*.528,.617,t*.267,.009,.139,.011)
   // A shaped return joins the apron to each curved leg.
   let a=.2,b=.313
   for(let j=1;j<=8;j++){
    const x=.2+j*.029,y=.313-.08*(j/8)**3,z=t*.365
    B.quad(lac,pt(s*a,b,z),pt(s*x,y,z),pt(s*x,.328,z),pt(s*a,.328,z))
    stripe(edge,[s*a,b,z],[s*x,y,z],.007)
    a=x;b=y
   }
  }
  tendril33(B,(u,v,d)=>pt(s*u,.94+v,-.316+d),.139,.054,.008,0x9c623a)
  ridge33(B,(u,v,d)=>pt(s*u,.324+v,.391+d),[[0,.019],[.052,.001],[.108,.026],[.159,0],[.213,.026],[.266,0],[.326,.019]],.005,0xb08049)
  box(edge,s*.494,.619,.365,.044,.193,.009)
  box(dark,s*.494,.619,.370,.032,.177,.005)
  stripe(edge,[s*.397,.064,-.282],[s*.397,.064,.282],.005)
  stripe(edge,[-.401,.064,s*.286],[.401,.064,s*.286],.005)
  stripe(edge,[s*.537,.466,-.408],[s*.537,.466,.408],.008)
  stripe(edge,[-.533,.466,s*.412],[.533,.466,s*.412],.008)
 }
}
function seatFinish32(m,group){
 finish32(m)
 const B=batch(true)
 // Low woven seat facing within the existing frame.
 const place=(x,y,z)=>[x,.496+.51*(y-.694),-2.04+.684*z+.028]
 bolster32(B,place,1.159)
 for(const s of pair){
  B.bar('#895326',place(-.414,.755,s*.493+.014),place(.414,.755,s*.493+.014),.0038)
 }
 const facing=B.finish(group,null,m.name)
 finish32(facing,'thread')
 // Contact shading restricted to the floor inside the open rails.
 // Keep the floor visible at deck height, no solid base or pickable plane.
 const row=[-1,-.92,-.72,-.45,0,.45,.72,.92,1],N=row.length
 for(const z of row)for(const x of row){
  const k=(1-.67*Math.max(Math.abs(x),Math.abs(z))**5)*(.5+.14*z+.08*x)
  const a=B.point([x*.34,.002,-2.04+z*.29],0xb4a593,k)
  if(x>-1&&z>-1)B.face(a-N-1,a-1,a,a-N)
 }
 const contact=B.finish(group,null,m.name)
 contact.castShadow=false;contact.raycast=()=>{}
}
// Modern, right-to-left letter setting. Never sample a historic autograph.
function plaque(B,group,text,x,y,z,w,h){
 const tall=h>w,k=tall?.018:.041
 B.box('#45251f',x,y,z,w,h,.076)
 B.box('#183834',x,y,z-.041,w-2*k,h-2*k,.016)
 for(const s of pair){
  B.box('#86432d',x+s*(w-k)/2,y,z-.033,k,h,.046)
  B.box('#86432d',x,y+s*(h-k)/2,z-.033,w-2*k,k,.046)
  B.box('#d7a761',x+s*(w/2-k),y,z-.056,k*.29,h-k,.009)
  B.box('#d7a761',x,y+s*(h/2-k),z-.056,w-2*k,k*.29,.009)
  if(tall)B.box('#6a412b',x,y+s*h*.39,z+.069,.06,.084,.129)
  else B.box('#6a412b',x+s*w*.345,y+h*.345,z+.088,.067,.336,.206)
 }
 const W=tall?160:1024,H=tall?1392:295
 const cv=typeof document!=='undefined'?document.createElement('canvas'):typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(W,H):null
 if(!cv)return
 cv.width=W;cv.height=H
 const ctx=cv.getContext('2d')
 ctx.textAlign='center';ctx.textBaseline='middle'
 const ink=ctx.createLinearGradient(0,0,W,H)
 ink.addColorStop(0,'#ffe2a5');ink.addColorStop(.58,'#e9b969');ink.addColorStop(1,'#f6d89b')
 ctx.fillStyle=ink
 const step=(tall?H:W)/text.length
 ctx.font='600 '+Math.floor(step*.87)+'px "Kaiti SC",KaiTi,STKaiti,"Noto Serif CJK SC","Songti SC",serif'
 Array.from(text).forEach((c,i)=>{
  const m=ctx.measureText(c),lift=((m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)||0
  ctx.fillText(c,tall?W*.5:W-(i+.5)*step,(tall?(i+.5)*step:H*.5)+lift)
 })
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.MeshStandardMaterial({map,roughness:.48,emissiveMap:map,emissive:0x898170,alphaTest:.28})
 const label=new T.Mesh(new T.PlaneGeometry(w-2.5*k,h-2.5*k),m)
 label.rotation.y=Math.PI;label.position.set(x,y,z-.051);label.name='现代排印 · '+text
 group.add(label)
}
function bamboo(B,h){
 const z=h.deep/2+.080
 let seed=397
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(const i of [0,1,3,4]){
  const a=h.lines[i],b=h.lines[i+1],k=(b-a-.32)/3
  for(const j of [-1,0,1])for(const s of pair){
   const x=(a+b)/2+j*k+s*(k/2-.036)
   const rect=(c,u,y,w,d,v=0)=>B.quad(c,[u-w,y-d,z+v],[u+w,y-d,z+v],[u+w,y+d,z+v],[u-w,y+d,z+v])
   rect('#6a7750',x,2.144,.029,1.098)
   rect('#7f885e',x-.018,2.144,.005,1.098,.001)
   for(let y=1.15+rand()*.21;y<3.22;y+=.34+rand()*.15){
    rect('#475837',x,y,.031,.006,.002)
    rect('#a49b63',x,y+.009,.031,.004,.002)
    for(let n=0;n<5;n++){
     const u=x+(rand()-.5)*.037,v=y-rand()*.092,r=.004+rand()*.005
     B.quad('#594631',[u-r,v,z+.003],[u,v-r*1.45,z+.003],[u+r,v,z+.003],[u+r*.38,v+r*1.16,z+.003])
    }
   }
  }
 }
}
export function rooms30(root,options={}){
 const deck=new T.Group()
 deck.name='九州清晏 · 三殿分期试陈'
 for(const r of roomRecords30){
  const h=keyHall(r.hall),group=new T.Group(),B=batch(true)
  group.position.set(...position(h,[0,0,0]));group.rotation.y=-h.rad
  group.name=r.name
  const n=Number(r.id.slice(2))
  if(n<=3)stairs(B,h)
  else if(n<=5)burner(B,n===4?-1:1,h)
  else if(n===6)seat(B)
  else if(n===7){
   // Looking south: viewer's right is local west.
   plaque(B,group,'所無逸而居動靜適徵仁智',-2.08,1.98,3.915,.302,2.62)
   plaque(B,group,'體有常以治照臨並叶清寧',2.08,1.98,3.915,.302,2.62)
  }else if(n===8)plaque(B,group,'九洲清晏',0,3.24,3.56,2.19,.673)
  else if(n===9)bamboo(B,h)
  const burnerMat=n===4||n===5
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
   roughness:burnerMat?.41:n<=3?.88:.56,metalness:burnerMat?.46:0})
  const m=B.finish(group,mat,r.name)
  if(n===6)seatFinish32(m,group)
  if(n===9)m.castShadow=false
  group.traverse(o=>{if(o.isMesh)o.userData.id30=r.id})
  deck.add(group)
 }
 root.add(deck)
 return deck
}
