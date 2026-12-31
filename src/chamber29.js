import {taskPage39} from './routes39.js'
// Display-only repair of the interior inherited from palace.js:interior().
// All coordinates refer to the packed model in the western scene, not surveys.
import {wing39} from './wing39.js'
import {passageStudy,passageProof} from './passage39.js'
import * as T from 'three'
import {hallSpan,hallDepth} from './planUnits.js'
const {abs,sin,PI}=Math
const close=(a,b)=>abs(a-b)<.0002
const proof='<h1>远瀛观 · 明殿内檐</h1><span class="tag">材质与内装待核</span><h2>能核对的部分</h2><p>西洋楼铜版图第十四图用于对照中央券门与两翼外观。它不能证明室内门扇、护墙板、铺地或窗纸的具体做法。</p><h2>漫游中怎样处理</h2><p>保留原研究模型的门口与开间，把遮挡门扇的护墙板截到门框。木色、收口、窗面透光和铺缝均为观看示意。原物尺寸、材色和实拍纹理待核，可切换的试陈层为推测生成，未核实具体位置。</p><div class="sources"><a target="_blank" rel="noopener noreferrer" href="https://www.yuanmingyuanpark.cn/cgll/zyjd/ccy/201101/t20110105_231506.html">园方 · 远瀛观</a></div><a class="chip dark" target="_blank" rel="noopener noreferrer" href="'+taskPage39+'#YY-08">参与核实 · YY-08</a>'
function mark(o,label){
 o.userData.evidence28=passageStudy?passageProof:proof
 o.userData.label28='远瀛观 · '+label
}
function sheet(n,h,low,draw){
 if(typeof document==='undefined')return null
 const cv=document.createElement('canvas')
 cv.width=n;cv.height=h
 const c=cv.getContext('2d')
 if(!c)return null
 let seed=80266
 const rng=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
 c.save();c.scale(n/512,h/512);draw(c,rng);c.restore()
 const p=c.getImageData(0,0,n,h)
 for(let k=0;k<p.data.length;k+=4){
  const d=(rng()+rng()-1)*13
  p.data[k]+=d;p.data[k+1]+=d;p.data[k+2]+=d
 }
 c.putImageData(p,0,0)
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=low?1:4
 return t
}
function texture(o,map,convert,color,rough,low,scale=0){
 if(!map)return
 const g=o.geometry,{position:p,normal:n}=g.attributes,uv=[]
 for(let i=0;i<p.count;i++)uv.push(...convert(p.getX(i),p.getY(i),p.getZ(i),abs(n.getX(i))>.8))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const m=o.material;m.map=map;m.color.setHex(color);m.roughness=rough
 if(!low&&scale){m.bumpMap=map;m.bumpScale=scale}
 m.needsUpdate=true
}
function floorMap(low){
 // Use the 18 x 12 study grid only. No shadows from the old display
 // tables or carpet, which are absent from the study model.
 return sheet(low?384:768,low?256:512,low,(c,r)=>{
  c.fillStyle='#796c5b';c.fillRect(0,0,512,512)
  const w=512/18,h=512/12
  for(let i=0;i<18;i++)for(let j=0;j<12;j++){
   let x=w*i,y=h*j,t=r()*10|0
   c.fillStyle='rgb('+(204+t)+','+(188+t)+','+(164+t)+')'
   c.fillRect(x+.18,y+.25,w-.36,h-.5)
   c.strokeStyle='#fff3d43b';c.lineWidth=.65;c.strokeRect(x+.46,y+.64,w-.92,h-1.28)
  }
  // Light borrowed from the open entrance: a diffuse lobe, not direct sun.
  let f=c.createRadialGradient(269,508,3,269,508,234)
  f.addColorStop(0,'#ffedd0a1');f.addColorStop(.5,'#ffeabf33');f.addColorStop(1,'#f2c78500')
  c.fillStyle=f;c.fillRect(0,0,512,512)
  for(let i=0;i<4;i++){
   const g=c.createLinearGradient(0,0,0,72)
   g.addColorStop(0,'#251809bc');g.addColorStop(.3,'#25180942');g.addColorStop(1,'#25180900')
   c.fillStyle=g
   if(i===2){c.fillRect(0,0,215,72);c.fillRect(297,0,215,72)}else c.fillRect(0,0,512,72)
   c.translate(512,0);c.rotate(PI*.5)
  }
 })
}
function glassMap(low){
 // Diffuse fields adapt the previous rice-paper study. A single upper light
 // is drawn per leaf, with no new through-window or assertions about material.
 return sheet(low?128:256,low?256:512,low,(c,r)=>{
  const g=c.createLinearGradient(0,0,70,512)
  for(const [p,s] of [[0,'#968776'],[.14,'#d6c8aa'],[.58,'#fff4d5'],[1,'#d9c5a3']])g.addColorStop(p,s)
  c.fillStyle=g;c.fillRect(0,0,512,512)
  for(let i=0;i<550;i++){
   c.fillStyle=i%2?'#9373450d':'#fff9e420'
   c.fillRect(r()*512,r()*512,r()*28,.7)
  }
  for(let i=0;i<4;i++){
   const a=c.createLinearGradient(0,0,0,39)
   a.addColorStop(0,'#2a1611a1');a.addColorStop(1,'#2a161100')
   c.fillStyle=a;c.fillRect(0,0,512,39)
   c.translate(512,0);c.rotate(PI*.5)
  }
 })
}
// Light filtered by foliage on a translucent surface, never a false exterior view.
function wingLight(low){
 return sheet(low?192:384,low?256:512,low,(c,r)=>{
  const sky=c.createLinearGradient(0,0,80,512)
  for(const [p,t] of [[0,'#adc1c4'],[.4,'#fffae7'],[.71,'#eae4ba'],[1,'#949d79']])sky.addColorStop(p,t)
  c.fillStyle=sky;c.fillRect(0,0,512,512)
  c.save();c.filter='blur('+(low?3:6)+'px)'
  for(let i=0;i<40;i++){
   const x=r()*512,y=510-r()*(135+240*Math.abs(x-256)/256)
   c.fillStyle=i%2?'#38533731':'#68643933'
   for(let j=0;j<17;j++){
    c.beginPath();c.ellipse(x+r()*86-43,y+r()*100-50,9+r()*17,5+r()*10,r()*PI,0,2*PI);c.fill()
   }
  }
  c.restore()
  for(let j=0;j<2;j++){
   for(let i=0;i<=512;i+=64){
    const g=c.createLinearGradient(i-12,0,i+12,0)
    for(const [u,t] of [[0,'#38231500'],[.47,'#38231556'],[1,'#38231500']])g.addColorStop(u,t)
    c.fillStyle=g;c.fillRect(i-12,0,24,512)
   }
   c.translate(512,0);c.rotate(PI/2)
  }
 })
}
function wallMap(low){
 return sheet(low?256:512,low?256:512,low,(c,r)=>{
  const g=c.createLinearGradient(0,0,0,512)
  for(const [p,s] of [[0,'#a09686'],[.18,'#d7cab8'],[.26,'#fcf6ee'],[.66,'#f8f3e9'],[.85,'#c0b59d'],[1,'#948879']])g.addColorStop(p,s)
  c.fillStyle=g;c.fillRect(0,0,512,512)
  for(let i=0;i<1150;i++){
   c.fillStyle=i%3?'#92784908':'#fffdee1d'
   c.beginPath();c.ellipse(r()*512,r()*512,4+r()*31,1+r()*10,r()*PI,0,2*PI);c.fill()
  }
 })
}
function joinery(g,low){
 const p=[],n=[],colors=[],uv=[],index=[]
 const sample=new T.BoxGeometry()
 const {position:P,normal:N}=sample.attributes
 function mould(x,y,z,w,h,d,col){
  const k=p.length/3,t=new T.Color(col)
  for(let i=0;i<P.count;i++){
   let X=x+P.getX(i)*w,Y=y+P.getY(i)*h,Z=z+P.getZ(i)*d
   p.push(X,Y,Z);n.push(N.getX(i),N.getY(i),N.getZ(i))
   colors.push(t.r,t.g,t.b)
   const a=abs(N.getX(i))>.5?Z:X
   uv.push(...(w>=h?[a*.72,Y*2.3]:[Y*.72,a*2.3]))
  }
  for(const j of sample.index.array)index.push(k+j)
 }
 const trim=0x855135,edge=0x603623
 for(const s of [-1,1]){
  // Three-sided contact around each of the two existing pairs of leaves.
  // X=3.5185..5.1215 is the jamb interval in the original mesh.
  mould(s*5.662,4.66,-17.925,1.067,.92,.147,0x512b1e)
  mould(s*1.60125,4.66,-17.925,.8825,.92,.147,0x512b1e)
  for(const [a,b] of [[1.16,3.512],[5.128,5.86]]){
   const x=s*(a+b)/2
   mould(x,5.103,-18.013,b-a,.065,.064,trim)
   mould(x,5.051,-18.002,b-a,.028,.035,edge)
   mould(x,4.283,-18.009,b-a,.116,.037,edge)
  }
  for(const a of [-1,1]){
   const x=s*4.32+a*.852
   mould(x,6.066,-17.967,.094,3.708,.147,edge)
   mould(x+a*.024,6.066,-18.049,.022,3.708,.024,trim)
   const u=s*4.32+a*.402
   for(const side of [-1,1]){
    mould(u+side*.343,6.935,-17.996,.028,1.62,.039,trim)
    mould(u+side*.322,5.11,-17.994,.031,1.485,.028,trim)
    mould(u,5.11+side*.727,-17.994,.618,.031,.028,trim)
    mould(u,6.935+side*.795,-17.997,.661,.035,.037,trim)
   }
   mould(u,6.018,-17.973,.788,.146,.117,edge)
   mould(u,6.049,-18.041,.788,.022,.026,trim)
  }
  mould(s*4.32,7.936,-17.98,1.806,.107,.154,edge)
  mould(s*4.32,7.995,-17.988,1.883,.043,.177,trim)
 }
 sample.dispose()
 const geo=new T.BufferGeometry()
 for(const [k,data,size] of [['position',p,3],['normal',n,3],['color',colors,3],['uv',uv,2]])
  geo.setAttribute(k,new T.Float32BufferAttribute(data,size))
 geo.setIndex(index)
 const grain=sheet(256,128,low,(c,r)=>{
  c.fillStyle='#efe2d5';c.fillRect(0,0,512,512)
  for(let i=0;i<260;i++){
   const y=r()*512,off=12*sin(.06*y)+r()*5
   c.strokeStyle=i%3?'#6e3d2316':'#fffceb4a';c.lineWidth=.68+4*r();c.beginPath()
   c.moveTo(0,y);c.bezierCurveTo(105,y+off,301,y-off*.72,512,y);c.stroke()
  }
 })
 const m=new T.MeshStandardMaterial({name:'内檐木作试配',vertexColors:true,roughness:.49,map:grain})
 const o=new T.Mesh(geo,m);o.name='远瀛观 · 门框与护墙板收口'
 o.castShadow=o.receiveShadow=true;mark(o,'门框与护墙板');g.add(o);return grain
}
export function chamber29(scene,options={}){
 const g=scene.getObjectByName('palace')
 if(!g||g.userData.interior29)return
 const low=options.low||options.lite
 const meshes=g.children.filter(o=>o.isMesh)
 // Match the two original boxes using both their corners and the surrounding
 // geometry signature. Reject a mismatched packet before moving any vertex.
 const wood=meshes.find(o=>o.geometry.attributes.position.count===22110&&o.geometry.index?.count===39522)
 if(!wood)return
 const p=wood.geometry.attributes.position,panels=[16950,17214]
 for(const start of panels)for(let j=start;j<start+24;j++){
  const x=abs(p.getX(j)),y=p.getY(j),z=p.getZ(j)
  if(!((close(x,2.0425)||close(x,6.1975))&&(close(y,4.2)||close(y,5.12))&&(close(z,-17.9985)||close(z,-17.8515))))return
 }
 // Shorten the jamb-side edge only. Keep original face indices for picking.
 for(const start of panels)for(let j=start;j<start+24;j++){
  const x=p.getX(j)
  if(abs(x)>6)p.setX(j,Math.sign(x)*3.512)
 }
 p.needsUpdate=true
 // The four existing escutcheons were turned into the leaves. Rotate
 // around the plate axis, without reversing winding or adding any hardware.
 const metal=meshes.find(o=>o.geometry.attributes.position.count===42752&&o.geometry.index?.count===113604)
 if(metal){
  const {position:q,normal:n}=metal.geometry.attributes
  const start=39172,end=40192,check=j=>abs(abs(q.getX(j))-4.32)<.29&&abs(q.getY(j)-5.439)<.15&&abs(q.getZ(j)+18.004)<.105
  let j=start
  while(j<end&&check(j))j++
  if(j===end){
   for(j=start;j<end;j++){
    const x=q.getX(j),u=Math.sign(x)*(abs(x)<4.32?4.14:4.50)
    q.setXYZ(j,2*u-x,q.getY(j),-36.008-q.getZ(j))
    n.setXYZ(j,-n.getX(j),n.getY(j),-n.getZ(j))
   }
   q.needsUpdate=n.needsUpdate=true
  }
 }
 const grain=joinery(g,low)
 const batches=meshes.filter(o=>o.material.roughness===.79)
 const find=(count,y,z)=>batches.find(o=>{
  const geo=o.geometry
  if(geo.attributes.position.count!==count)return false
  geo.computeBoundingBox();const v=geo.boundingBox.min
  return close(v.y,y)&&close(v.z,z)
 })
 const floor=find(24,4.2,-22.025-hallDepth/2),wall=find(240,4.2,-26.2),pane=find(96,6.14,-17.982)
 if(floor){
  texture(floor,floorMap(low),(x,y,z)=>[.5+x/hallSpan,.5-(z+22.025)/hallDepth],0xe8e1d5,.72,low,.014)
  mark(floor,'铺地')
 }
 if(wall){
  texture(wall,wallMap(low),(x,y,z,side)=>[(side?z:x)/4.08,(y-4.2)/6],0xe0c7a4,.84,low,.005)
  mark(wall,'墙面')
 }
 if(pane){
  texture(pane,glassMap(low),(x,y,z)=>[.5+(abs(abs(x)-4.32)-.402)/.707,(y-6.14)/1.59],0xfff1d4,.64,low)
  pane.material.emissive.setHex(0xffeace);pane.material.emissiveIntensity=.32
  pane.material.emissiveMap=pane.material.map
  mark(pane,'门扇上段')
 }
 // Never export the optional walk study as a stone or Blender master.
 if(options.walkStudy39){
  // Retire the unverified picture frames and empty plaque in the viewing
  // copy. Leave the plaster, pilasters, dado and the source packet intact.
  for(const mesh of meshes){
   const {index:q,attributes:{position:v}}=mesh.geometry
   if(!q||![22110,42752,240,24].includes(v.count))continue
   function panel(k){
    const j=q.getX(k),x=abs(v.getX(j))
    return (x<1.58||x>2.73&&x<5.55)&&v.getY(j)>5.20&&v.getY(j)<8.95&&v.getZ(j)>-26.19&&v.getZ(j)<-25.70
   }
   for(let k=0;k<q.count;k+=3)if(panel(k)&&panel(k+1)&&panel(k+2))q.setXYZ(k,0,0,0)
   q.needsUpdate=true
  }
  if(passageStudy)wing39(g,meshes,wood,wall,floor,pane,grain,wingLight(low))
 }
 g.userData.interior29=true
}
