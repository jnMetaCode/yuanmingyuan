// 九州清晏五处桥位。数值只服务于图版配准、碰撞及构造演示，不是清代尺丈或遗物测量值。
import * as T from 'three'
import {mXY, metre} from './imperialPlan.js'
import {spans} from './parkPoints.js'
import {batch} from './woodHall.js'

// PDF 第30页西水口桥符号轴线延至现水陆掩膜两岸。不得与南北中轴码头混同。
export const extraSpan30 = [816.5,1425,837,1415,2,'圆九2']
const reference30='https://www.yuanmingyuanpark.cn/xs/yjbg/202007/P020200729545952251798.pdf'
const data=[
 ['南大桥',.397,.884,.56,
  '西南侧跨南河，遗存花岗岩条石桥基。报告按考古资料判作石桥，《四十景图》为木板桥，样式雷排架 011-3、006-3 与样 1299 为石墩木梁桥。',
  ['石面','采用考古判读的石桥方案，按缓坡试排条石。石面做法、块数和分缝均待核。','石材铺砌记录及分期断面'],
  ['桥基与梁身','岸侧试砌花岗岩色条石，跨水段按简化石梁表达，孔数及梁底形状未定。','桥基平剖面、出土梁石编号及跨径'],
  ['护栏','试配素面石柱和双横栏。条石桥基不足以证明原栏材质。','栏板、望柱、地栿石或榫窝实测图']],
 ['五孔木板桥',.15,.82,.69,
  '西南侧跨西河。报告记载旧桥已失，遗存 24 根木桥桩，考古判为五孔木桥。《四十景图》和排架 011-3 示木板桥，排架 006-3、样 1299 示石墩木梁。',
  ['木板面','依据五孔判读试排等跨平板和横铺木板。补入桥位取自总图西水口，端点外推到可通行岸面。','历史桥台坐标、跨径及铺板图'],
  ['木桩与横梁','将记载的 24 根桥桩示意排作四列，每列六根。遗存总数不能证明原桩阵完整或均匀。','桩位坐标、桩径和水下考古平面图'],
  ['木栏','试配贯穿木栏及分跨立柱，不能由桥桩数推出栏杆间距。','近景图、残件和构造记录']],
 ['三孔棕亭木板桥',.065,.91,.82,
  '西北侧跨西河。报告记载遗存 8 根木桥桩，考古判作三孔棕亭木桥。排架 006-3、样 1299 则作石墩木梁。报告所见钢木混合桥是后建桥。',
  ['桥面','采用三孔木桥候选，跨中平缓、两侧顺接岸面。桥面宽度和铺板方向未定。','纵剖和桥面实测图'],
  ['桩架','将八桩示意分为两列，每列四根。横梁、纵梁和斜撑布置均属试配。','桩位测绘、桥台与承梁构造'],
  ['木栏','沿木板面试配立柱与横木，亭下栏杆和桥栏连续处理。','原栏形制、接榫位置'],
  ['亭架','棕亭置于中孔，以四柱承接檐梁和斜撑。亭位、开间、柱数及做法均为推测。','能判读亭位和柱网的图样'],
  ['棕亭顶','据棕亭名称暂用纤维状覆层和四面坡顶。屋面轮廓、棕材铺法和色泽未经证实。','亭顶立面、苫盖做法或工料档']],
 ['三孔木板桥',.209,.655,.54,
  '东北侧跨东河。报告记载遗存 4 根木桥桩，考古判为三孔木桥。排架 011-3 示木板桥，排架 006-3 与样 1299 示石墩木梁。',
  ['板面','采用三孔木板桥候选，按配准后的水口跨度试排短板。','原桥净宽、跨度和木料档'],
  ['排桩','遗存四桩暂按两列、每列两根排布。不能据此确认完整桩数。','出土位置、两岸桥台遗迹和基底高程'],
  ['护栏','木柱和横栏采用简化构造，表面色彩仅作材质区分。','栏杆侧影及色彩记录']],
 ['如意桥',.143,.789,.655,
  '东南侧跨南河。报告记载花岗岩条石桥基、青石构件。排架 011-3、006-3 及样 1299 示石墩木梁，《四十景图》示木梁，后建钢筋混凝土桥不作复原依据。',
  ['木梁桥面','取多份图档共同支持的石墩木梁，板面横向铺设。桥线以通行图为准，暂不直接套用三曲轮廓。','分期图本、木梁铺板和桥线实测'],
  ['石墩与桥台','试配石桥台与两座石墩。青石构件具体归属及桥墩数量未定。','原桥墩、桥台坐标及青石构件归位'],
  ['护栏','木栏采用收分柱帽及分层横木。栏高、颜色和曲折形式未核实。','可辨栏式的分期立面图']]
]
// Each section is a local frame. s follows the span and t points to its right.
let serial=0
const sections=data.map(([name,a,b,rise,fact,...pieces],i)=>{
 const tag='圆九'+(i+1)
 const [u,v,j,k,w]=spans.find(sp=>sp[5]===tag) || (i===1 ? extraSpan30 : [])
 const [x,z]=mXY([u,v]),[x1,z1]=mXY([j,k]),L=Math.hypot(x1-x,z1-z)
 if(!Number.isFinite(L)||L<=0)throw new Error('找不到桥轴 '+tag)
 const dx=(x1-x)/L,dz=(z1-z)/L,h=w*metre,A=a*L,B=b*L,C=(A+B)/2
 const point=(t,s,y)=>[x+t*dz+s*dx,y,z-t*dx+s*dz]
 const level=s=>{
  const q=Math.min(1,Math.max(0,Math.min(s/L-a,b-s/L)/(b-a)*3))
  return .07+(rise-.07)*q*q*(3-2*q)
 }
 const records=pieces.map(([part,guess,need],p)=>{
  const view=p===1 ? [point(i===2?-7:6,A-1,1.22),point((i===2?-1:1)*(h-.09),C,rise-.242)] :
   p===2 ? [point(.45,A+.13*(B-A),level(A+.13*(B-A))+1.6),point(h-.144,C,rise+.859)] :
   p===3 ? [point(-.42,C-4,rise+1.42),point(.4,C-(B-A)/6,rise+2.87)] :
   p===4 ? [point(-5,B+1,5.6),point(0,C,rise+3.3)] :
   [point(.26,A-1.45,1.70),point(0,C,rise-.015)]
  return {id:'JB'+String(++serial).padStart(2,'0'),category:'桥梁',name:name+' · '+part,
   fact,guess,need:need+'，以及桥位控制点和年代。',source:'清华同衡《圆明园历史桥梁形制研究》2017 年 9 月，九 '+(i+1)+'，印页 '+(37+i)+'（PDF '+(39+i)+'）',
   url:reference30+'#page='+(39+i),eye:view[0],aim:view[1]}
 })
 return {i,name,x,z,dx,dz,L,h,A,B,C,rise,level,records}
})
export const bridgeRecords30=sections.flatMap(b=>b.records)
function sample(x,z,block){
 if(x< -690||x> -453||z<173||z>324)return 0
 for(const b of sections){
  const X=x-b.x,Z=z-b.z,s=X*b.dx+Z*b.dz
  if(s<0||s>b.L)continue
  const t=Math.abs(X*b.dz-Z*b.dx)
  if(t>b.h+.26)continue
  if(!block){if(t<=b.h+.015)return b.level(s)}
  else if(s>=b.A-.19&&s<=b.B+.19&&t>b.h-.40)return 1
 }
 return 0
}
export const bridgeFloor30=(x,z)=>sample(x,z,false)
export const bridgeBlock30=(x,z)=>!!sample(x,z,true)

// A prism with independent end elevations. Planks, copings and rails thus
// meet the slope instead of making a staircase of overlapping flat boxes.
function timber(g,c,x,w,a,b,y0,y1,h,k=1){
 const l=x-w*.5,r=x+w*.5
 const A=[l,y0,a],B=[r,y0,a],C=[r,y1,b],D=[l,y1,b]
 const E=[l,y0-h,a],F=[r,y0-h,a],G=[r,y1-h,b],H=[l,y1-h,b]
 g.quad(c,D,C,B,A,k)
 g.quad(c,E,F,G,H,k*.64)
 g.quad(c,A,B,F,E,k*.82)
 g.quad(c,H,G,C,D,k*.84)
 g.quad(c,E,H,D,A,k*.89)
 g.quad(c,B,C,G,F,k*.93)
}
const sides=[-1,1]
const granite=0xb7ada0, ash=0x898983, oak=0x73523b, tar=0x49342b
const woodColors=[0,0x967358,0x936c51,0x997d61,0x8c664e]
function stonecourse(g,x,z,width,depth,y0,y1,n,c){
 for(let j=0;j<n;j++){
  const dy=(y1-y0)/n,left=x-width*.5,count=j%2?4:3
  for(let k=0;k<count;k++){
   const span=width/count
   g.box(c,left+span*(k+.5),y0+dy*(j+.5),z,span-.009,dy-.009,depth,.78+.14*Math.sin(12*j+9*k)+.08*j/n)
  }
 }
}
function walkway(b,g,base){
 const {A,B,C,i,L,h,level}=b,stone=i===0,deck=woodColors[i]
 for(const [a,d] of [[0,A],[B,L]]){
  const n=Math.ceil((d-a)/.75)
  for(let r=0;r<n;r++){
   const start=a+r*(d-a)/n,m=r%2?3:4,step=2*h/m
   for(let k=0;k<m;k++)g.box(granite,-h+(k+.5)*step,.025,start+(d-a)/n*.5,step-.008,.09,(d-a)/n-.009,.77+.095*Math.cos(k*9+r*3.2))
  }
 }
 const n=Math.ceil((B-A)/(stone?.64:.268)),d=(B-A)/n
 for(let k=0;k<n;k++){
  const a=A+k*d,z=a+d
  timber(base,stone?ash:tar,0,2*h-.055,a,z,level(a)-.035,level(z)-.035,.104)
  const m=stone?(3+k%2):1,step=(2*h-.012)/m
  for(let j=0;j<m;j++){
   timber(g,stone?granite:deck,-h+.006+(j+.5)*step,step-.005,a+.003,z-.003,level(a),level(z),stone?.18:.097,.94+.09*Math.sin(k*9.8+j*79))
  }
 }
 const piles=[0,6,4,2,0][i],spanN=[1,5,3,3,3][i]
 for(const s of [A,B])stonecourse(base,0,s,2*h+.2,.65,-1.11,level(s)-.037,4,granite)
 const struts=stone?4:5
 for(let j=0;j<struts;j++){
  const t=(j/(struts-1)*2-1)*(h-(stone?.465:.226))
  for(let q=0;q<12;q++){
   const a=A+q*(B-A)/12,d=a+(B-A)/12
   timber(base,stone?ash:tar,t,stone?.9:.28,a,d,level(a)-.125,level(d)-.125,stone?.324:.217)
  }
 }
 for(let j=1;j<spanN;j++){
  const z=A+j*(B-A)/spanN,y=level(z)-.34
  if(piles){
   for(let k=0;k<piles;k++){
    const t=(2*k/(piles-1)-1)*(h-.38)
    base.pole(tar,t,z,-1.45,.17,.144,y+1.29,10,.4,.98)
    base.pole(oak,t,z,y-.26,.163,.163,.08,10)
    if(k===0||k===piles-1)base.bar(tar,[t,y-.56,z],[t*.53,y-.155,z],.091,6)
   }
   base.box(oak,0,y-.083,z,2*h+.135,.184,.358,.79)
  }else{
   stonecourse(base,0,z,2*h+.24,.815,-1.25,y-.086,5,ash)
   base.box(granite,0,y-.05,z,2*h+.36,.105,.943,.9)
  }
 }
}
function balustrade(b,g){
 const {A,B,h,i,level}=b
 const stone=i===0, color=stone?granite:i===4?0x78402b:0x674936
 const r=stone?.107:.081,n=[8,10,12,6,9][i]
 const ds=(B-A)/n
 for(const f of sides){
  const t=f*(h-.144)
  for(let j=0;j<=n;j++){
   const a=A+j*ds,y=level(a),last=j===0||j===n,rad=last?r*1.27:r
   g.box(color,t,y+.491,a,rad*2,1.014,rad*2)
   g.box(stone?ash:tar,t,y+.079,a,rad*2.5,.162,rad*2.5)
   g.box(color,t,y+.968,a,rad*2.35,.064,rad*2.35)
   g.pole(color,t,a,y+.99,rad*1.16,rad*.81,.058,8)
   g.pole(color,t,a,y+1.048,rad*.81,rad*.24,.053,8)
   if(j===n)continue
   const k=a+ds,offset=level(k)
   for(const [rise,w,depth] of [[.093,.137,.109],[.49,.068,.094],[.91,.11,.092]]){
    timber(g,color,t,w,a,k,y+rise,offset+rise,depth,1.03)
   }
   if(i===0||i===4){
    const columns=i===0?3:2
    for(let m=1;m<=columns;m++){
     const q=a+ds*m/(columns+1),u=y+(offset-y)*m/(columns+1)
     g.box(color,t,u+.479,q,.057,.758,.059)
    }
   }
  }
 }
}
function pavilion(b,g,roof){
 const {C,h,rise}=b,postX=h-.145,postZ=(b.B-b.A)/6,sy=rise+2.84
 for(const f of sides){
  for(const j of sides){
   const x=f*postX,z=C+j*postZ
   g.pole(ash,x,z,rise,.205,.18,.175,12)
   g.pole(0x70432c,x,z,rise+.166,.138,.116,sy-rise-.14,14)
   for(const y of [rise+.19,sy-.31,sy-.084])g.pole(tar,x,z,y,.142,.144,.076,14)
   g.bar(oak,[x,sy-.72,z],[x,sy-.13,z-j*.71],.076,6)
   g.bar(oak,[x,sy-.72,z],[x-f*.71,sy-.13,z],.076,6)
   g.box(tar,x,sy-.11,z,.348,.112,.35)
   g.box(oak,x,sy,z,.451,.16,.476)
  }
  g.box(oak,0,sy+.044,C+f*postZ,postX*2+.52,.226,.199)
  g.box(tar,f*postX,sy+.155,C,.218,.21,2*postZ+.62)
 }
 const w=postX+.678,d=postZ+.631,spine=d-w,top=sy+1.81
 g.bar(tar,[0,top-.15,C-spine-.08],[0,top-.15,C+spine+.08],.114,10)
 // Four roof faces, shallow concavity and an irregular layered fibre fringe.
 const corners=[[-w,-d],[w,-d],[w,d],[-w,d]]
 for(let i=0;i<4;i++){
  const [x,z]=corners[i],[u,v]=corners[(i+1)%4]
  const p=(t,k,drop=0)=>{
   const qa=x+t*(u-x),qb=z+t*(v-z)
   return [qa*(1-k),sy+.3+1.51*(.71*k+.29*k*k)+.048*Math.pow(2*t-1,4)*(1-k)-drop,C+qb*(1-k)+spine*qb/d*k]
  }
  for(let j=0;j<6;j++){
   const a=j/6,b=(j+1)/6
   roof.quad(0xa58055,p(1,a),p(0,a),p(0,b),p(1,b),.82+.063*Math.cos(j*104))
   roof.quad(0x503829,p(0,a,.151),p(1,a,.151),p(1,b,.151),p(0,b,.151))
   roof.bar(0x715434,p(0,a),p(0,b),.089,8)
  }
  roof.quad(0x73523b,p(0,0,.149),p(1,0,.149),p(1,0),p(0,0))
  const steps=i%2?101:68
  for(let m=0;m<steps;m++){
   const t=(m+.5)/steps
   const end=p(t,0,.098+.045*Math.cos(m*8.3))
   end[0]*=1.018;end[2]=C+(end[2]-C)*1.018
   roof.bar([0x846542,0xb69a6d,0x997750][m%3],end,p(t,.102),.033,4)
   roof.bar(m%2?0xb5956a:0x876542,p(t,.012),p(t,.87),.014,4)
   if(m%6===0)g.bar(tar,p(t,0,.143),p(t,.98,.143),.049,6)
  }
 }
 roof.bar(0x775432,[0,top,C-spine-.11],[0,top,C+spine+.11],.139,10)
}

// Fine uncalibrated surface cues. A small repeating signal is generated once
// per group, never downloaded or presented as a sample of original material.
function finish30(wood){
 const size=128,buf=new Uint8Array(size*size*4)
 let seed=213795
 const noise=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
 const bands=Array.from({length:size},()=>noise()-.5)
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const u=2*Math.PI*i/size,v=2*Math.PI*j/size
  const k=4*(i+j*size)
  const q=wood ? 224+bands[(j+size+Math.round(1.8*Math.sin(u)+.75*Math.sin(u*4+v)))%size]*28+10*Math.sin(v*15+1.6*Math.sin(u)+2.3*Math.cos(3*v))+noise()*12 :
    205+Math.sin(6*u+3*Math.cos(5*v))*6+Math.sin(v*9+u)*4+noise()*43
  buf[k]=buf[k+1]=buf[k+2]=q;buf[k+3]=255
 }
 const map=new T.DataTexture(buf,size,size)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,roughness:wood?.76:.904})
}
function project30(mesh,alongZ){
 const {position:P,normal:N,uv}=mesh.geometry.attributes
 for(let i=0;i<P.count;i++){
  const x=P.getX(i),z=P.getZ(i),y=P.getY(i)
  if(Math.abs(N.getY(i))>.67){
   uv.setXY(i,alongZ?z*.42:x*.42,alongZ?x*1.37:z*1.37)
  }else{
   const a=Math.abs(N.getX(i))>.67?z:x
   uv.setXY(i,a*.48,y*1.31)
  }
 }
}
export function bridges30(root,options={}){
 const wood=finish30(true),stone=finish30(false)
 for(const b of sections){
  const group=new T.Group()
  group.name='九 '+(b.i+1)+' · '+b.name
  group.position.set(b.x,0,b.z)
  group.rotation.y=Math.atan2(b.dx,b.dz)
  root.add(group)
  const cells=b.records.map(()=>batch())
  walkway(b,cells[0],cells[1])
  balustrade(b,cells[2])
  if(b.i===2)pavilion(b,cells[3],cells[4])
  cells.forEach((g,j)=>{
   const record=b.records[j]
   const m=g.finish(group,b.i===0||(b.i===4&&j===1)?stone:wood,record.name)
   project30(m,j===2||j===3)
   m.userData.id30=record.id
   if(options.shadows===false)m.castShadow=false
  })
 }
}
