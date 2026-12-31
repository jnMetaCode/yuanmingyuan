import {mineralStudy35} from './court35.js'
// All colours, silhouettes, flower timing and soil patches are illustrative.
// Preserve the existing JV/JD/JX plant anchors; do not infer new planting pits.
import * as T from 'three'
const TAU=Math.PI*2
const seeded=s=>()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
let leafMap,grain,leafMask35
// Draw leaf clusters once. Four small cutouts give broken edges and light gaps
// without a separate mesh, canvas or material for each branch.
function foliage(){
 if(leafMap||typeof document==='undefined')return leafMap
 const c=document.createElement('canvas');c.width=c.height=512
 const g=c.getContext('2d'),rand=seeded(9371)
 if(!g)return
 for(let k=0;k<4;k++){
  g.save();g.translate(128+256*(k%2),248+256*(k>>1))
  g.beginPath();g.rect(-122,-240,244,241);g.clip()
  const pine=k===2,grass=k===3
  g.lineCap='round'
  for(let i=0,n=grass?16:pine?13:10;i<n;i++){
   const u=i/(n-1),x=(u-.5)*(grass?206:179)+10*Math.sin(7.1*i+k*35),y=-(.68+.32*Math.sin(u*Math.PI))*(169+rand()*58),x0=(rand()-.5)*(grass?102:8)
   const grey=111+rand()*70
   g.strokeStyle='rgb('+[grey*.91,grey*.85,grey*.75].join(',')+')';g.lineWidth=grass?1.4:pine?2.2:3.3
   g.beginPath();g.moveTo(x0,0);g.quadraticCurveTo(x0*.45+x*.29,y*.62,x,y);g.stroke()
   for(let j=0,count=pine?28:grass?2:10;j<count;j++){
    const t=grass?.1+.28*rand():.13+.85*(j+rand())/count,a=1-t,s=j%2?-1:1
    const px=x0*a*a+2*t*a*(x0*.45+x*.29)+x*t*t,py=1.24*t*a*y+t*t*y
    g.save();g.translate(px,py);g.rotate((grass?.18:pine?.32:.51)*s+(.5-u)*-.62+rand()*.44-.22)
    const l=grass?-y*.75+rand()*39:pine?23+rand()*21:19+rand()*22,w=grass?2+rand()*4:pine?1+rand()*1.9:5+rand()*7
    const luma=133+rand()*78+t*42,delta=rand()*21
    const color=[luma+delta,luma,luma-delta*.7]
    g.fillStyle='rgb('+color.join(',')+')'
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(w*1.65,-l*.38,s*3,-l);g.quadraticCurveTo(-w*1.42,-l*.61,0,0);g.fill()
    if(!pine&&!grass){
     // Opposing leaf halves reflect the sky differently. Retain open gaps.
     g.fillStyle='rgb('+color.map(v=>v*.75).join(',')+')'
     g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(w*1.65,-l*.38,s*3,-l);g.closePath();g.fill()
     g.strokeStyle='rgba(255,255,232,.55)';g.lineWidth=1.3;g.beginPath();g.moveTo(0,0);g.lineTo(s*2.8,-l*.86);g.stroke()}
    g.restore()
   }
  }
  g.restore()
 }
 // Reserve a *separate* swatch. The old 32-pixel tile overlapped the
 // broadleaf UV rectangle and drew little squares at the canopy edge.
 g.fillStyle='#fff';g.fillRect(0,0,8,8)
 // Only retain one bit per texel for CPU hits. No canvas reads on clicks.
 const rgba=g.getImageData(0,0,512,512).data
 leafMask35=new Uint8Array(512*512/8)
 for(let i=0;i<512*512;i++)if(rgba[i*4+3]>=.34*255)leafMask35[i>>3]|=1<<(i&7)
 leafMap=new T.CanvasTexture(c);leafMap.colorSpace=T.SRGBColorSpace;leafMap.anisotropy=2
 return leafMap
}
// A ray can pass through a gap between leaves and select the wall beyond.
// Compact only the intersections contributed by this mesh.
function pickLeaf35(ray,list){
 let write=list.length
 T.Mesh.prototype.raycast.call(this,ray,list)
 for(let i=write;i<list.length;i++){
  const hit=list[i],uv=hit.uv
  if(uv){
   const x=Math.min(511,Math.max(0,Math.floor(uv.x*512)))
   const y=Math.min(511,Math.max(0,Math.floor((1-uv.y)*512))),j=x+512*y
   if(!(leafMask35[j>>3]&(1<<(j&7))))continue
  }
  list[write++]=hit
 }
 list.length=write
}
// Sprigs use UVs above 80 during batching. Other geometry (wood, flowers,
// substrate) is moved onto the opaque swatch once, before upload.
export function plantFinish32(mesh){
 if(!mesh)return
 const {uv,normal}=mesh.geometry.attributes
 for(let i=0;i<uv.count;i++){
  if(uv.getX(i)<80){uv.setXY(i,.0078125,.9921875);continue}
  uv.setXY(i,uv.getX(i)-80,uv.getY(i))
  const x=normal.getX(i),y=Math.abs(normal.getY(i))*.61+.61,z=normal.getZ(i),r=Math.hypot(x,y,z)
  normal.setXYZ(i,x/r,y/r,z/r)
 }
 const mat=mesh.material
 mat.map=foliage()||null
 if(leafMask35)mesh.raycast=pickLeaf35
 mat.alphaTest=.34;mat.alphaToCoverage=true;mat.roughness=.93
}
function foliageBatch(B,rand,low=false){
 function spray(x,y,z,angle,rise,l,w,col,q,k){
  const c=Math.cos(angle),s=Math.sin(angle),u=(k%2)*.5+.021,v=(k>>1)*.5+.021
  const wind=.23*Math.sin(x*14+y*3+z*11+angle*1.7)
  const drift=.34*Math.sin(1.88*x+3.11*z+y*6)
  const handedness=drift>0?-1:1
  const point=(a,t)=>{
   const width=w*(a*(.79+.28*t)+drift*t)
   return B.point([x+c*l*t-s*width,y+rise*t+wind*a*w*t,z+s*l*t+c*width],col,q*(.38+t*(.88+wind*a)),80+u+(a*handedness+1)*.229,1-v-(1-t)*.458)
  }
  B.face(point(-1,0),point(1,0),point(1,1),point(-1,1))
 }
 function root(x,z,r,y){
  // Irregular shallow planting surface, not a proposed stone plinth.
  const n=16,a=B.point([x,y+.027,z],0x493b28,.64),ring=[]
  for(let j=0;j<n;j++){
   const t=TAU*j/n,w=(.88+rand()*.14)*r
   ring.push(B.point([x+w*Math.cos(t),y+.006,z+w*Math.sin(t)],0x635e3a,.58+rand()*.23))
   if(j%2===0)spray(x+.56*w*Math.cos(t),y+.01,z+.56*w*Math.sin(t),t,.13+.14*rand(),w*.31,.19,0x737d42,.76+rand()*.62,3)
  }
  for(let j=0;j<n;j++)B.face(a,ring[(j+1)%n],ring[j])
 }
 // Tapered main stem with low-cost longitudinal colour streaks.
 const bar=(a,b,r)=>B.bar(0x504135,a,b,r,low&&r<.056?4:5)
 function stem(a,b,r,R,twist){
  let A,D
  for(let n=0;n<=9;n++){
   const t=n*TAU/9+twist,m=Math.cos(t),l=Math.sin(t),w=1+.082*Math.sin(3*t)
   const v=(p,d,q)=>B.point([p[0]+m*w*d,p[1],p[2]+l*w*d],0x624b3b,q*(.85+.22*Math.sin(4*t)))
   const u=v(a,r,a[1]<.2?.62:1),j=v(b,R,1)
   if(n)B.face(A,D,j,u)
   A=u;D=j
  }
 }
 function tuft(x,y,z,r,h,col,kind,n,phase){
  for(let i=0;i<n;i++){
   const t=phase+2.39996*i,u=(i+.5)/n,lat=Math.sqrt(1-u*u),w=lat*r*(.82+.26*rand())
   const off=(rand()-.5)*r*.07
   const theta=t+rand()*.45-.225
   const length=h*(.06+u*.81+rand()*.41),horizontal=w*(.64+rand()*.51),width=r*(.3+rand()*.36)
   const value=.64+.42*u+.27*rand()
   // Keep the same random stream and silhouettes across quality levels.
   if(low&&n>6&&i%4===2)continue
   spray(x+off,y-h*.09,z+off,theta,length,horizontal,width,col,value,kind)
  }
 }
 function shrub(x,z,r,top,flower,trim=false,y=0){
  root(x,z,r*(trim?.56:.78),y)
  const phase=rand()*TAU,P=[x,y,z],Q=[x+(rand()-.5)*.078,y+top*.35,z+(rand()-.5)*.052]
  if(trim)bar(P,Q,.091)
  const layers=trim?15:14
  for(let i=0;i<layers;i++){
   const t=phase+i*2.4,fr=(i+.5)/layers,rr=r*(.42+.32*rand())*Math.pow(1-fr*fr,.49)
   const bias=trim?1:1+.18*Math.cos(t*2+phase)+.086*Math.sin(t*5)
   const a=x+rr*bias*Math.cos(t),b=z+rr*bias*Math.sin(t)
   const cy=y+top*(trim?.36+.5*fr:.19+.58*fr+.073*Math.sin(t+phase))+rand()*.1
   const M=[x+(.28+rand()*.42)*(a-x),y+(cy-y)*.62,z+.4*(b-z)],E=[a,cy,b]
   const origin=trim?Q:[x+.14*Math.sin(t),y,z+.14*Math.cos(t)]
   bar(origin,M,trim?.024:.018);bar(M,E,.011)
   const twig=[M[0]+.17*Math.cos(t+1),M[1]+.11,M[2]+.19*Math.sin(t+1)]
   bar(M,twig,.008)
   tuft(...twig,r*.28,.23,0x436838,0,4,t+1)
   tuft(a,cy,b,r*(.38+.24*rand()),top*(.18+rand()*.12),[0x718543,0x859349,0x557039,0x668747][i%4],i%2,trim?12:11,t)
   if(flower&&i>2&&i%3!==1){
    for(let j=0;j<6;j++){
     const X=a+(rand()-.5)*r*.46,Y=cy+top*(.125+.105*rand()),Z=b+(rand()-.5)*r*.47
     // Connect the flower to its twig. Share the heart vertex and omit
     // every other blossom on small devices, without shifting tree anchors.
     const on=j<(low?2:4)
     if(on)B.bar(0x62572e,E,[X,Y,Z],.0048,3)
     const base=on?B.point([X,Y,Z],0xad7148):null
     for(let e=0;e<5;e++){
      const l=.031+rand()*.019,u=t+e*TAU/5,v=u+1.21
      if(on)B.face(base,B.point([X+l*Math.cos(v),Y+.023,Z+l*Math.sin(v)],0xf7e6ca),B.point([X+l*Math.cos(u),Y+.01,Z+l*Math.sin(u)],j%2?0xe0b7a1:0xf4c5ac))
     }
    }
   }
  }
 }
 return {root,bar,tuft,shrub,spray,stem}
}
export function eastShrubs32(B,trees,low=false){
 const rand=seeded(2831),f=foliageBatch(B,rand,low)
 for(const [x,z,r] of trees)f.shrub(x,z,r,r*(1.32+rand()*.41),true)
}
export function planting32(B,i,a,b,k,trunks,low=false){
 const rand=seeded(473+673*i),f=foliageBatch(B,rand,low)
 if(k===0){
  f.shrub(a,b,.94+rand()*.055,2.16+rand()*.18,false,true)
 }else if(k===1){
  // A low recessed planting edge on the existing paving, never a pedestal.
  // No survey of the edging is available. It belongs to the same JV item.
  const r=1.32+rand()*.23,h=1.28+rand()*.29
  f.shrub(a,b,r,h,true,false,.031)
  const R=r*.78,Y=.039,soil=B.point([a,.047,b],0x4b4030)
  for(let j=0;j<24;j++){
   const u=j*TAU/24,v=(j+1)*TAU/24
   const pt=(t,r,y)=>[a+r*Math.cos(t),y,b+r*Math.sin(t)]
   B.face(soil,B.point(pt(v,R,Y),0x877153,.71),B.point(pt(u,R,Y),0x7e674a,.65))
   const c=j%4?0x998d76:0x9e9684
   B.quad(c,pt(u,R,Y),pt(v-.007,R,Y),pt(v-.007,R+.076,.057),pt(u,R+.076,.057),.79)
   B.quad(c,pt(u,R+.076,.057),pt(v-.007,R+.076,.057),pt(v-.007,R+.094,.030),pt(u,R+.094,.030),.58)
   for(let n=0;n<3;n++){
    const t=u+rand()*.23,p=pt(t,R*(.67+rand()*.29),.06)
    f.spray(...p,t,.08+rand()*.17,.15,.09,0x7f904d,.71+rand()*.37,3)
   }
  }
 }else{
  for(const [x,z] of trunks.slice(4)){
   f.root(x,z,.7,0)
   let p=[x,0,z],phase=rand()*TAU,rise=.66+.21*rand(),twist=rand()*TAU
   const bend=rand()*TAU,spread=.92+.23*rand()
   for(let j=1;j<=12;j++){
    const t=phase+j*.74
    const end=[p[0]+.12*Math.cos(t)+.079*Math.cos(bend),p[1]+rise*(.75+.45*rand()),p[2]+.16*Math.sin(t)+.082*Math.sin(bend)]
    f.stem(p,end,j===1?.265:.212-(j-1)*.015,.212-j*.015,twist)
    if(j>=4)for(let c=0;c<2;c++){
     const u=phase+2.4*j+2.78*c+.95*rand(),w=(.57+(14-j)*(.158+.16*rand()))*spread
     const dx=Math.cos(u)*w,dz=Math.sin(u)*w
     const lift=(rand()-.4)*.92+.037*j,sw=(rand()-.5)*.34
     const M=[p[0]+dx*.46+sw*dz,p[1]+lift,p[2]+dz*.46-sw*dx],Q=[p[0]+dx,p[1]+lift+.13+rand()*.68,p[2]+dz]
     f.bar(p,M,.085-.0044*j);f.bar(M,Q,.046-.002*j)
     for(const s of [-1,1]){
      const a=.03+rand()*.3,b=.17+.21*rand()
      const twig=[M[0]+a*dx-s*b*dz,M[1]+.06+.52*rand(),M[2]+a*dz+s*b*dx]
      f.bar(M,twig,.016)
      f.tuft(...twig,w*.32+.27,.38+.47*rand(),j<8?0x3d5e40:0x4b6e43,2,9,t)
     }
     f.tuft(...Q,w*.26+.39,.49+.45*rand(),j%2?0x527447:0x3d6644,2,12,u)
     f.tuft(...M,w*.23+.25,.49+.28*rand(),0x416340,2,6,t)
    }
    p=end
   }
   f.tuft(...p,1.15,.83,0x64844c,2,21,phase)
  }
 }
}
// Herbs at the feet of the walls. They follow the existing strips of
// unpaved ground, stopping clear of the gate approaches. No collision.
export function verge32(B,low=false){
 borders33(B,low)
 const rand=seeded(34068),f=foliageBatch(B,rand,low)
 const strips=[
  [11.95,8,20.4,0],[11.73,25.5,34,0],[-11.72,8,20.1,0],[-11.67,25.3,33,0],
  [11.86,-19.62,-10,0],[-11.7,-15.7,-8,0],
  [34.96,7.45,18.2,0],[85,9,24.4,0],[84.82,-7.93,2.9,0],
  [30.93,17.8,31.5,1],[6.08,17.8,24.4,1],
  [-66.42,-12.1,2.46,0],[-66.5,7.8,13.2,0],
  [-31.94,-89.46,-80.75,1],[-31.94,-74.66,-68.56,1],
  [-96.5,-11.52,12.6,0],[13.84,-94,-87.85,1],[13.85,-69.5,-67.1,1],
  [54.65,-50,-46.75,1],[56.83,-37.65,-18.85,1],[56.71,13.63,21.43,1]]
 for(const [k,l,r,dx] of strips){
  for(let i=l;i<r;i+=.65+rand()*1.76){
   const offset=(rand()-.5)*.69,h=(.18+rand()**1.71*.5),n=3+Math.round(4*rand())
   for(let j=0;j<n;j++){
    const q=i+rand()*.58,u=k+offset+rand()*.34
    f.spray(dx?q:u,.012,dx?u:q,rand()*TAU,h*(.56+.45*rand()),.14+rand()*.21,.16+.2*rand(),j%2?0x7d8c43:0x677b3f,.92+rand()*.43,3)
   }
  }
 }
}
// Finer rim joints, irregular ground leaves and shadowed soil at the foot
// of each existing raised border. No new furniture or countable plantings.
export function garden32(B,x,z,w,d,type,low=false){
 const rand=seeded(type?433:611)
 for(let j=0;j<24;j++){
  const at=(u,v,y)=>[x+w*v*Math.cos(u*TAU/24),y,z+d*v*Math.sin(u*TAU/24)]
  B.quad(0x524d3d,at(j,.936,.181),at(j,1,.181),at(j+.023,1,.181),at(j+.023,.936,.181))
  B.quad(0x72694d,at(j,.935,.126),at(j,.935,.179),at(j+1,.935,.179),at(j+1,.935,.126))
  for(let c=0;c<(low?1:2);c++){
   const [X,y,Z]=at(j+rand(),.24+.66*rand(),.131),h=.06+rand()*.15
   for(let f=0;f<5;f++){
    const a=f*TAU/5+.66*rand(),l=.08+.11*rand(),dx=Math.cos(a)*l,dz=Math.sin(a)*l
    const col=rand()<.5?0x657645:0x778747
    B.face(B.point([X,y,Z],col,.44),B.point([X+dx*.53-dz*.22,y+h*.89,Z+dz*.53+dx*.22],col),B.point([X+dx,y+h,Z+dz],col,1.41),B.point([X+dx*.53+dz*.22,y+h*.76,Z+dz*.53-dx*.22],col))
   }
  }
 }
}
function lime(){
 if(grain)return grain
 const n=192,p=new Uint8ClampedArray(n*n*4),detail=mineralStudy35(n)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x*TAU/n,v=y*TAU/n
  const q=223+9*Math.cos(2*u-3*v)+5*Math.sin(9*u+13*v)+1.82*detail(x,y)
  p.set([q+2,q,q-3,255],4*(x+n*y))
 }
 grain=new T.DataTexture(new Uint8Array(p.buffer),n,n)
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true
 return grain
}
export function ground32(mesh){
 const m=mesh.material,a=mesh.geometry.attributes,{position:P,color:C,uv,normal:N}=a
 // West paths were built with both windings. Double-sided WebGL hid
 // this but downward-facing flags were nearly black in the CPU renderer.
 // These three batches contain only open paving faces, no stone soffits.
 if(/^JX1[456]$/.test(mesh.userData.id30)){
  const idx=mesh.geometry.index
  for(let j=0;j<idx.count;j+=3){
   if(N.getY(idx.getX(j))>-.95)continue
   const k=idx.getX(j+1)
   idx.setX(j+1,idx.getX(j+2));idx.setX(j+2,k)
  }
  for(let j=0;j<N.count;j++)if(N.getY(j)<-.95)N.setXYZ(j,0,1,0)
 }
 if(!m.map){m.map=lime();m.name='灰面与铺地 · 通用颗粒试配 · 推测生成';m.roughness=.9}
 const wall=/^JW(0[89]|1[01])$|^JD2[78]$|^JX1[123]$/.test(mesh.userData.id30)
 const walk=/^JX1[456]$|^JD26$/.test(mesh.userData.id30)
 for(let i=0;i<P.count;i++){
  const x=P.getX(i),y=P.getY(i),z=P.getZ(i)
  const upright=Math.abs(N.getY(i))<.7
  const u=upright&&Math.abs(N.getX(i))>.6?z:x,v=upright?y:z
  uv.setXY(i,u*.47,v*.56)
  const mottling=.997+.043*Math.sin(1.23*x+.61*z)*Math.cos(z*.78)+.026*Math.cos(x*.83-1.7*z)
  const occlusion=upright?.66+.34*Math.min(1,Math.max(0,y*.99)):.98
  const run=.54+.25*Math.sin(3.91*u+1.3*Math.cos(u*.41))+.21*Math.sin(.82*u+v*.3)
  const damp=wall&&upright?Math.max(0,1-y/(.36+.72*run)):0
  const fade=walk&&y<.0455?.73:1
  const t=mottling*occlusion*fade
  C.setXYZ(i,C.getX(i)*t*(1-.32*damp),C.getY(i)*t*(1-.18*damp),C.getZ(i)*t*(1-.27*damp))
 }
}

// Shared illustrative rock texture. No measurements from the screen or fish are used.
let mineral
function grit33(){
 if(mineral)return mineral
 const n=192,p=new Uint8ClampedArray(n*n*4),rnd=seeded(8934)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const a=x*TAU/n,b=y*TAU/n
  const f=Math.sin(a*2+b*3+.7*Math.sin(a*3-2*b)+.31*Math.cos(a*11+2*b))
  const r=Math.sin(a*4+4*b+1.37*Math.sin(3*a+b*4))+.56*Math.cos(7*b+11*a)
  const base=209+9*r+5*Math.sin(17*a-11*b+r*4)+11*f+54*(rnd()-.5)
  const vein=19*Math.exp(-f*f*95),pit=rnd()<.047?rnd()*94:0
  const q=base+vein-pit
  p.set([q+6*f,q+1,q-5*f,255],(x+n*y)*4)
 }
 for(let i=0;i<8;i++)for(let j=0;j<8;j++)p.set([255,255,255,255],(j*n+i)*4)
 mineral=new T.DataTexture(new Uint8Array(p.buffer),n,n)
 mineral.wrapS=mineral.wrapT=T.RepeatWrapping;mineral.magFilter=T.LinearFilter
 mineral.minFilter=T.LinearMipmapLinearFilter;mineral.generateMipmaps=true;mineral.needsUpdate=true
 return mineral
}
export function stone33(mesh){
 const {color:C,uv,normal:N,position:P}=mesh.geometry.attributes
 for(let i=0;i<P.count;i++){
  if(uv.getX(i)<77){
   const x=P.getX(i),y=P.getY(i),z=P.getZ(i)
   // Earth and coping alone use the shared mineral relief. Keep petals and
   // blades on the neutral tile to avoid speckled normal-map highlights.
   if((mesh.userData.id30==='JD23'&&y<.048&&Math.abs(y-.009)>.0001)||(mesh.userData.id30!=='JD23'&&[0,.126,.179,.181].some(t=>Math.abs(y-t)<.0001))){
    uv.setXY(i,1.16*x+.76*y,1.16*z+.58*y)
    if(y<.18){
     const v=.92+.11*Math.sin(x*18+z*17)+.09*Math.sin(x*23-z*9)
     C.setXYZ(i,C.getX(i)*v,C.getY(i)*v,C.getZ(i)*v)
    }
   }else uv.setXY(i,3.5/192,3.5/192)
   continue
  }
  uv.setXY(i,uv.getX(i)-80,uv.getY(i))
  const y=P.getY(i),t=1.18+.11*N.getY(i),m=.12*Math.max(0,1-y*1.96)
  C.setXYZ(i,C.getX(i)*t*(1-m),C.getY(i)*t*1.04,C.getZ(i)*t*(1.11-m))
 }
 mesh.material.map=grit33()
 mesh.material.name='庭石明暗 · 推测生成'
 mesh.material.roughness=.94
}
// Soft transitions outside eaves splash strips and between clear paths.
// The coordinates are in the same trial frame as the existing JV10 fringes.
// No trees, ornaments or archaeological planting beds are introduced here.
function borders33(B,low){
 const rand=seeded(72203),f=foliageBatch(B,rand,low)
 function tuft(x,z,r,h){
  const n=low?5:8,phase=rand()*TAU
  for(let j=0;j<n;j++){
   const t=phase+j*2.4,a=Math.cos(t),b=Math.sin(t),s=j/n
   const l=r*(.35+.62*s),dy=h*(.91-.43*s+.14*rand())
   const c=[0x82944b,0x56753f,0x789144,0x6f8939][(rand()*4)|0]
   f.spray(x+a*.16*r,.006,z+b*.16*r,t,dy,l,r*(.43+.23*rand()),c,.85+.42*rand(),j%3===0?3:j%2)
  }
 }
 const strips=[
  // [along X, stationary line, start, end, maximum width, height]
  [1,-2.41,-58.16,-50.72,.45,.39],[1,-2.34,-44.29,-36.72,.42,.46],
  [0,-61.05,7.21,22.49,.88,.98],[0,-34.24,-.23,3.37,.5,.54],[0,-34.32,6.84,19.57,.87,.82],
  [0,-45.35,8,19.77,.52,.32],[0,-49.58,7,21.32,.5,.34],
  [1,24.86,-58,-50.55,.61,.54],[1,24.9,-44.05,-35.7,.65,.62],
  [0,-91.92,-13.27,5.6,.7,.75],[0,-96.71,-6,12.4,.61,.76],
  [1,-1,-85.44,-81.42,.43,.42],[1,-1,-76.04,-72.7,.36,.42],
  [0,-80.73,.27,3.19,.43,.34],[0,-80.74,6.82,9.51,.48,.51],
  [0,-68.06,-8.92,1.7,.66,.71],[0,-68.24,7.71,12.84,.64,.53],
  [0,-28.85,-15.8,-4.81,.52,.61],[0,-27.58,3.49,19.8,.91,.84],
  [1,-20.35,-25.97,-17.01,.7,.74],[1,-16.99,-28.09,-19.06,.52,.72],
  [0,59.96,13.04,20.04,.52,.49],[0,64.12,12.67,21.04,.56,.48],
  [1,12.11,51.48,58.16,.61,.65],[1,12.05,65.16,69.6,.48,.49],
  [1,24.7,49.14,56.89,.6,.63],[1,24.81,70.08,74.39,.6,.57],
  [1,-1.24,52.15,58.85,.51,.54],[1,-1.26,65.04,73.1,.5,.64],
  [1,-9.23,51.71,57.83,.62,.71],[1,-9.06,66.11,73.39,.55,.69],
  [0,84.27,-7.65,2.96,.55,1.01],[0,84.03,10.27,21.52,.64,.82],
  [1,6.96,17.71,24.03,.66,.69],[1,30.14,17.4,30.82,.71,.71],
  [0,37.41,6.77,18.55,.64,.7],[0,42.76,-4.25,8.15,.71,.81],
  [1,37.74,18.26,24.89,.49,.58],[1,37.8,30.16,36.5,.47,.59],
  [1,32.89,48.68,53.03,.6,.57],[1,32.8,69.45,73.61,.59,.48],
  [1,-20.02,52.86,58.39,.44,.5],[1,-20.01,67.02,77,.42,.41]]
 for(const [along,k,l,r,w,h] of strips){
  const phase=rand()*TAU
  for(let i=l+.37;i<r-.19;i+=(low?.96:.69)+rand()**2*1.34){
   const size=.71+.24*Math.sin(i*1.17+phase)+.17*rand()
   const off=(rand()-.5)*.47*w,q=k+off
   tuft(along?i:q,along?q:i,w*size,h*size)
  }
 }
 // Tie the existing east rock and western garden edges to adjacent grass.
 for(const [x,z,w,d] of [[68,-5,1.02,.62],[-38.85,8.75,2.29,1.94],[-86.4,-15.44,2.06,2.59]]){
  for(let i=0;i<14;i++){
   const t=TAU*(i+rand()*.32)/14
   if(rand()<.22)continue
   tuft(x+w*Math.cos(t),z+d*Math.sin(t),.21+.19*rand(),.13+rand()*.32)
  }
 }
}
