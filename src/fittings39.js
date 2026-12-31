import {instrument39} from './instrument39.js'
// Reversible viewing studies in local model coordinates. No survey claims.
import {workshop39,timber39} from './workshop39.js'
import * as T from 'three'
import {gardensWest} from './links12.js'
import {partitions} from './inner.js'

export function batch39(g){
 const pos=[],rgb=[],norm=[],color=new T.Color()
 function add(geo,c,x,y,z,w,h,d,angle=0){
  color.set(c)
  const {position:p,normal:n}=geo.attributes,m=Math.cos(angle),s=Math.sin(angle)
  for(let j=0;j<(geo.index?.count??p.count);j++){
   const i=geo.index?geo.index.getX(j):j,a=p.getX(i)*w,b=p.getZ(i)*d
   pos.push(x+a*m+b*s,y+p.getY(i)*h,z+b*m-a*s)
   const u=n.getX(i)/w,v=n.getY(i)/h,l=n.getZ(i)/d,r=Math.hypot(u,v,l)||1
   norm.push((u*m+l*s)/r,v/r,(l*m-u*s)/r)
   rgb.push(color.r,color.g,color.b)
  }
 }
 const cube=new T.BoxGeometry()
 function finish(){
  const geo=new T.BufferGeometry()
  for(const [k,v] of [['position',pos],['normal',norm],['color',rgb]])geo.setAttribute(k,new T.Float32BufferAttribute(v,3))
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.68}))
  mesh.castShadow=mesh.receiveShadow=true;g.add(mesh)
  return mesh
 }
 return {add,box:(...a)=>add(cube,...a),finish}
}

function paint(n,w,h,draw){
 const cv=document.createElement('canvas')
 cv.width=n;cv.height=n*h/w
 const c=cv.getContext('2d')
 c.scale(n/w,n/w)
 let seed=316
 draw(c,()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296))
 const t=new T.CanvasTexture(cv)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
function bloom(c,x,y,r,col){
 c.save();c.translate(x,y);c.fillStyle=col
 for(let j=0;j<8;j++){c.rotate(Math.PI/4);c.beginPath();c.ellipse(0,r*.54,r*.17,r*.42,0,0,Math.PI*2);c.fill()}
 c.restore()
}
function carpet(c,rand){
 const gold='#deb575',navy='#203245'
 c.fillStyle='#782e2a';c.fillRect(0,0,400,600)
 for(let [b,col,t] of [[4,gold,5],[13,navy,13],[22,gold,3],[38,gold,2],[44,navy,6],[49,gold,2]]){
  c.strokeStyle=col;c.lineWidth=t;c.strokeRect(b,b,400-b*2,600-b*2)
 }
 for(let i=0;i<2;i++)for(let j=30;j<=570;j+=20){
  bloom(c,i?370:30,j,8,gold)
  if(j<350)bloom(c,j+20,i?570:30,8,gold)
 }
 for(let y=80;y<550;y+=40)for(let x=80;x<340;x+=40)bloom(c,x+y%80*.5,y,11,'#aa5740')
 for(let y of [143,300,457]){
  c.save();c.translate(200,y)
  for(let [r,col] of [[73,gold],[69,navy],[48,gold],[45,'#932e25']]){
   c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()
  }
  bloom(c,0,0,38,gold)
  for(let j=0;j<16;j++){c.rotate(Math.PI/8);bloom(c,0,57,10,gold)}
  c.restore()
 }
 for(let i=0;i<14000;i++){c.fillStyle=rand()<.5?'#0001':'#fff1';c.fillRect(rand()*400,rand()*600,2,.8)}
}
export function studyRoom39(scene,h,low){
 const main=h.key==='main',frame=main?h:gardensWest[1],g=new T.Group()
 g.position.set(frame.pos[0],main?h.platform:4.224,frame.pos[1]);g.rotation.y=-frame.rad
 const batch=batch39(g),work=workshop39(g,batch,low,main)
 const {box,add,finish}=batch,gold='#ca9953',red='#6a3222',dark='#401f19'
 function sheet(map,x,y,z,w,d,flat=false){
  const o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map,roughness:.92}))
  if(flat)o.rotation.x=-Math.PI/2
  o.position.set(x,y,z);o.receiveShadow=true;g.add(o)
  return o
 }
 // Local contact shadows for the display pieces. No lighting measurement.
 const occlusion=paint(128,128,128,c=>{
  const d=c.createRadialGradient(64,64,0,64,64,64)
  d.addColorStop(0,'#261306c0');d.addColorStop(.65,'#2716066b');d.addColorStop(1,'#27160600')
  c.fillStyle=d;c.fillRect(0,0,128,128)
 })
 function contact(x,z,w,d){
  const m=sheet(occlusion,x,.007,z,w,d,true)
  Object.assign(m.material,{transparent:true,depthWrite:false})
 }
 const rug=paint(low?256:512,400,600,carpet)
 if(main){
  sheet(rug,0,.035,3.52,3.46,5.18,true)
  let i=0
  for(const r of partitions(h).filter(r=>r.type==='shelf')){
   work.shelf(r)
   for(let j=0;j<6;j++){
    const base=.186+j*2.9/6,z=r.z+.026
    const num=(i+j)%5===0?1:2
    for(let k=0;k<num;k++){
     const x=r.x+(k-(num-1)*.5)*r.len*.438,w=r.len*(num===1?.65:.39)
     const col=['#263951','#47616a','#735437','#71362a','#384452'][i++%5]
     const tall=(i+2*j)%3
     if(tall===0){
      box(col,x,base+.127,z,w,.254,.38)
      box(gold,x,base+.18,z,w*1.025,.015,.39)
      box(gold,x,base+.139,z+.2,.063,.089,.012)
     }else{
      for(let n=0;n<2+tall;n++){
       const y=base+n*.081
       box(col,x,y+.04,z,w,.079,.388)
       box('#d7bf8d',x,y+.042,z+.195,w*.93,.05,.009)
       for(let s of [-1,1])box(col,x+s*w*.34,y+.042,z+.2,.019,.072,.012)
      }
     }
    }
   }
  }
 }else{
  sheet(rug,0,.012,-21.85,3.6,5.4,true)
  const profile=arr=>new T.LatheGeometry(arr.map(([x,y])=>new T.Vector2(x,y)),low?16:32)
  const leg=profile([[0,0],[.058,0],[.073,.055],[.05,.11],[.038,.57],[.067,.69],[.057,.75],[.057,.91]])
  const vase=profile([[0,0],[.144,0],[.13,.058],[.19,.206],[.213,.313],[.202,.407],[.145,.48],[.08,.544],[.074,.675],[.115,.74],[.103,.745],[.062,.685],[.061,.575],[0,.53]])
  const ring=new T.CylinderGeometry(1,1,1,low?16:32)
  function porcelain(x,z,y,f){
   add(ring,dark,x,y+.045,z,.215*f,.09,.215*f)
   work.jar(vase,x,y+.09,z,f)
   for(let [r,v,t] of [[.139,.03,.019],[.199,.22,.045],[.211,.364,.023],[.21,.388,.012],[.09,.54,.025],[.079,.658,.012],[.115,.742,.012]])
    add(ring,v>.73?gold:'#254560',x,y+.09+v*f,z,r*f,t*f,r*f)
  }
  for(let s of [-1,0,1]){
   const x=s*4.09,z=-25.35,w=s?1.85:3.16
   contact(x,z,w*1.52,1.51)
   work.apron(x,z,w)
   for(let sign of [-1,1]){
    const a=x+sign*(w/2-.17)
    for(let t of [-1,1])add(leg,dark,a,0,z+t*.259,1,1,1)
    box(red,a,.22,z,.081,.09,.572)
    box(red,x,.28,z+sign*.26,w-.35,.056,.048)
   }
   box(red,x,.817,z,w-.28,.16,.569);box(gold,x,.786,z,w-.25,.017,.586)
   box(dark,x,.94,z,w,.094,.77);box(gold,x,.963,z,w+.01,.014,.78)
   for(let i=-2;i<=2;i++){
    box(dark,x+w*.17*i,.825,z+.298,w*.146,.106,.038)
    box(gold,x+w*.17*i,.825,z+.326,.038,.038,.02)
   }
   if(s)porcelain(x,z,.987,1.27)
   else instrument39(g,low)
  }
 }
 timber39(finish(),work.wood)
 const label=main?'正大光明殿 · 书格与地毯':'远瀛观 · 殿内试陈'
 for(const mesh of g.children){
  if(mesh.userData.evidence28)continue
  mesh.userData.label28=label
  mesh.userData.evidence28='<h1>'+label+'</h1><span class="tag">推测生成 · 未核实具体位置</span><p>'+(main?'书格沿用研究模型分间。转角木饰、书函、匣盒的数量、摆放和地毯纹样没有逐件清单依据。请用「看陈设」单独核对 1793 年见闻。':'西洋楼铜版图第十四图用于核对外观。此处条案、瓶与地毯仅演示尺度。数量、对称摆法、侧间及门位均无定论。瓶身花纹和条案卷草为程序试绘。')+'</p><p>切换「收起试陈」可对照原研究模型。木纹与窗影为程序模拟。尺寸与色彩均为展示参数。</p>'
 }
 scene.add(g);return g
}
