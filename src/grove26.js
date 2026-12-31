// Reuse V24 garden.js's framing bands, west-facing Haiyan court transform
// and joint-rooted sprays. No botanical inventory or historical heights are
// asserted. The clipping masks are for the visitor, not planting evidence.
import * as T from 'three'
import {can,isLake,floorAt,contains} from './parkLand.js'
import {mXY,pixel} from './imperialPlan.js'
import {roofs} from './folioData.js'
import {toGarden,atWest} from './links12.js'
import {tourLegs25} from './legs25.js'

const {sin,cos,PI}=Math,TAU=2*PI
const stream=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const v=(x,y,z)=>new T.Vector3(x,y,z)
const forward=(p,a,r,y)=>v(p.x+r*cos(a),p.y+y,p.z+r*sin(a))

// Four broadleaf sprays in a small atlas. The start of each petiole is
// anchored to a branch and not to a free-floating card centre.
function leaves(low){
 if(typeof document==='undefined')return null
 const el=document.createElement('canvas'),L=low?160:224
 el.width=el.height=2*L
 const c=el.getContext('2d')
 if(!c)return null
 const r=stream(173573)
 c.scale(L/224,L/224);c.lineCap='round'
 const line=(x,y,X,Y,w,tone)=>{
  c.strokeStyle=tone;c.lineWidth=w
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 const shades=['#182816','#22351c','#2d431e','#354f22','#425e28','#577034','#748a40','#8fa253','#aeb965']
 for(let k=0;k<4;k++){
  c.save();c.translate(112+224*(k%2),221+224*(k>>1))
  const fans=[8,10,7,9][k],p=[]
  for(let n=0;n<fans;n++){
   const q=2*(n+.24+r()*.52)/fans-1
   const x=q*(65+22*r()),y=-(145+51*r())*Math.sqrt(1-.78*q*q)
   let a=0,b=0
   for(let s=1;s<=5;s++){
    const t=s/5,u=x*t+(r()-.5)*13,w=y*t
    line(a,b,u,w,2.9-2.16*t,'#514427');a=u;b=w
    for(const h of [-1,1]){
     if(s===1&&n%2===1)continue
     const A=u+h*(12+r()*27),B=w-7-r()*23
     if(Math.abs(A)>98||B< -207)continue
     line(u,w,A,B,1.19,'#485026')
     for(let j=0;j<3;j++){
      const U=u+(A-u)*(.3+j*.31),W=w+(B-w)*(.3+j*.31)
      const dx=h*(r()-.47)*31,dy=-5-r()*17
      line(U,W,U+dx,W+dy,.88,'#5a6233')
      for(let z=0;z<5;z++){
       const g=r(),an=h*(z%2?1:-1)*(.32+r()*1.34)
       const X=U+dx*g,Y=W+dy*g,len=4+r()*7
       if(Math.abs(X)>94||Y< -201)continue
       const bright=Math.min(8,Math.floor(r()*4-Y*.021+(k===1?.8:0)))
       p.push([X,Y,an,len,bright])
      }
     }
    }
   }
  }
  // Overlapping leaf blades on both sides of the ribs, translucent gaps
  // between the outer tips and no rectangular silhouette at a tile seam.
  for(const [x,y,a,l,j] of p){
   const u=sin(a)*l,w=-cos(a)*l,b=.28+r()*.28
   c.fillStyle=shades[j];c.beginPath();c.moveTo(x,y)
   c.quadraticCurveTo(x+u*.64+w*b,y+w*.46-u*b,x+u,y+w)
   c.quadraticCurveTo(x+u*.37-w*b,y+w*.63+u*b,x,y);c.fill()
  }
  c.restore()
 }
 const tex=new T.CanvasTexture(el)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

function locations(i,light){
 const rows=[],r=stream(176092+i*121),routes=[]
 for(const [,pts] of tourLegs25){
  const p=pts.map(point=>atWest(i,...mXY(point)))
  for(let j=1;j<p.length;j++){
   const [x,z]=p[j-1],[u,w]=p[j]
   if(Math.min(x,u)>85||Math.max(x,u)<-85||Math.min(z,w)>85||Math.max(z,w)<-85)continue
   routes.push([x,z,u-x,w-z])
  }
 }
 // Scope the mapped roof exclusions to this corner of Changchun Garden.
 const [mx,mz]=pixel(...toGarden(i,0,0))
 const blocks=roofs.flat().filter(poly=>!poly.every(([x])=>x<mx-108)&&!poly.every(([x])=>x>mx+108)&&!poly.every(([,z])=>z<mz-108)&&!poly.every(([,z])=>z>mz+108))
 const dry=(x,z)=>{
  const a=toGarden(i,x,z),p=pixel(...a)
  return !isLake(...p)&&can(...a)&&floorAt(...a)===0&&!blocks.some(q=>contains(...p,q))
 }
 function place(x,z,h,far=false){
  // Preserve the long transverse view to the flanking pools, the two
  // staircase entrances, the front of the screen and the west central axis.
  if(i){
   if(Math.abs(x)<22.5&&z>=-35.8&&z<=50)return
   if(Math.abs(x)<27&&z>-6&&z<10)return
   if(Math.hypot(Math.abs(x)-31,z-20)<12)return
   if(Math.abs(x)>38&&z>14&&z<23)return
  }else{
   if(Math.abs(z)<27&&x>-42&&x<39.4)return
   if(x<0&&Math.abs(z)<6)return
  }
  for(const [u,w,dx,dz] of routes){
   const t=Math.max(0,Math.min(1,((x-u)*dx+(z-w)*dz)/(dx*dx+dz*dz||1)))
   if(Math.hypot(x-u-t*dx,z-w-t*dz)<3.9)return
  }
  if(rows.some(q=>Math.hypot(x-q.x,z-q.z)<3.81))return
  if(!dry(x,z))return
  rows.push({x,z,h,far})
 }
 if(i){
  for(const s of [-1,1]){
   // Side masses visible either side of Yuanyingguan.
   for(let j=0;j<4;j++)for(let k=0;k<3;k++)
    place(s*(23.3+k*7+r()*2.3),-5.6-8*j-r()*2.8,9.2+r()*5.3)
   for(let j=0;j<18;j++){
    place(s*(45.81+r()*1.72),-39+j*5.43+r()*2.3,7.76+r()*7.4,true)
    place(-45+j*5.21+r()*1.9,s>0?51.7+r()*2.7:-39.15-r()*3.95,8+r()*7.5,true)
   }
   for(let j=0;j<14;j++){
    place(s*(52.83+r()*7),-40+7*j+r()*3,9.2+r()*8,true)
    place(-45+7*j+r()*3,s*(54.16+r()*9)+5.5,9.2+r()*8,true)
   }
  }
 }else{
  // V24 hyHall is authored facing west. Its local +Z is park -X.
  const west=(x,z,h,far)=>place(-z*48/35,x*48/35,h*48/35,far)
  for(const s of [-1,1]){
   for(let j=0;j<12;j++){
    west(s*(19.8+r()*4.7),-25+4.7*j+r()*3.9,5.8+r()*7.6)
    west(s*(j*3.9+1.1),-29+r()*4,9+r()*4.1,true)
    west(s*(28+r()*3.4),-25+4.7*j+r()*1.7,10+r()*5.9,true)
    west(s*(4.3*j+r()),-34+r()*4,9+r()*4.2,true)
   }
   for(let j=0;j<8;j++){
    west(s*(3.96+j*5.32+r()*1.91),31.6+r()*3.8,8.8+r()*5.92,true)
    if(!light)west(s*(3.96+j*5.32+r()*1.91),43+r()*4,10.23+r()*5.56,true)
   }
  }
 }
 if(!i)for(const s of [-1,1])rows.push({x:10.51*48/35,z:s*8.3*48/35,h:(s<0?5.622731121964753:5.357066036909819)*48/35,far:false})
 return {rows,dry}
}

export function grove26(i,group,{low=false,software=false,lite=false}={}){
 const found=group.children.find(n=>n.userData.grove26)
 if(found)return found
 const root=new T.Group(),light=!!(low||software||lite)
 root.name='西洋楼 · 景深示意林'
 const {rows,dry}=locations(i,light)
 root.userData={grove26:true,skip24:true,inferred:true,treeCount:rows.length,basis:'沿用旧版庭外林带示意，株位、树种与高度待核。'}
 const r=stream(231372+i),map=leaves(light)
 const wood={p:[],c:[],idx:[]},leaf={p:[],c:[],idx:[],uv:[]}
 function branch(a,b,ra,rb,k=4){
  const d=b.clone().sub(a).normalize(),u=d.clone().cross(Math.abs(d.y)>.9?v(1,0,0):v(0,1,0)).normalize(),w=d.clone().cross(u)
  const j=wood.p.length/3
  for(let n=0;n<k;n++){
   const q=TAU*n/k,m=u.clone().multiplyScalar(cos(q)).addScaledVector(w,sin(q))
   const c=(.76+.19*m.y-.22*m.x+.14*m.z)*(i?1:.54+.38*T.MathUtils.smoothstep(a.y,0,6))
   for(const side of [0,1]){
    const f=side?rb:ra,point=(side?b:a).clone().addScaledVector(m,f).addScaledVector(d,side?f*.47:-f*.47)
    wood.p.push(point.x,point.y,point.z)
    wood.c.push(.109*c,.081*c,.057*c)
   }
   const x=j+n*2,y=j+((n+1)%k)*2
   wood.idx.push(x,y,y+1,x,y+1,x+1)
  }
 }
 function spray(p,angle,width,h,out,gain,leafKind){
  const cx=cos(angle),cz=sin(angle),a=angle+(r()-.5)*1.44
  const u=cos(a)*width*.5,w=sin(a)*width*.5
  const j=leaf.p.length/3,tilt=(r()-.5)*width*.28
  const k=leafKind??(r()*4|0),shade=.81+.37*r()
  for(const f of [0,1])for(const side of [-1,1]){
   leaf.p.push(p.x+cx*out*f-w*side,p.y+h*f+tilt*side*f,p.z+cz*out*f+u*side)
   leaf.uv.push((k%2)*.5+(side===1?.494:.006),(k>>1)*.5+(f?.495:.006))
   const m=gain*(f?1.23:.34)*(i?1:.61+.45*T.MathUtils.smoothstep(p.y,0,7))
   leaf.c.push(m*shade*.95,m*.89,m*(1.96-shade))
  }
  leaf.idx.push(j,j+1,j+2,j+2,j+1,j+3)
 }
 function tuft(p,yaw,size,brightness,n){
  for(let k=0;k<n;k++){
   const a=yaw+k*2.399+r()*.6
   spray(p,a,size*(.98+.46*r()),size*(.65+r()*.58),size*(.18+r()*.52),brightness)
  }
 }
 for(const {x,z,h,far} of rows){
  const p=v(x,-.14,z),a0=TAU*r(),trunk=h*(.015+.008*r()),bend=(r()-.5)*h*.19
  let foot=p,thick=trunk*1.51
  const nodes=[]
  for(const f of [.167,.314,.466,.626,.781]){
   const q=forward(p,a0+bend*f*.22,h*.048*sin(4.52*f)+f*bend,f*h)
   const b=trunk*(1.06-f)
   branch(foot,q,thick,b,light?4:6);foot=q;thick=b;nodes.push(q)
  }
  const n=far?(light?6:8):(light?8:10),radius=h*(.248+.128*r()),color=.78+r()*.38
  for(let j=0;j<n;j++){
   const f=j/n,start=nodes[Math.floor(1+3*f)],a=a0+j*2.39996+r()*.74
   const len=radius*(.68+.49*r())*(1-.34*f),rise=h*(.105+.13*r())
   const mid=forward(start,a,len*.54,rise*.41),end=forward(mid,a+r()*.72-.36,len*.49,rise*.59)
   const b=trunk*(.52-.31*f)
   branch(start,mid,b,b*.54);branch(mid,end,b*.58,b*.11,3)
   const s=h*(.195+r()*.091)*(light?1.17:1)
   tuft(mid,a,s,.71*color,light?2:3)
   tuft(end,a,s*(.79+.24*r()),color*(.84+f*.35),light?3:4)
   if(!light&&!far){
    const split=forward(mid,a+1.25,len*.52,rise*.36)
    branch(mid,split,b*.43,b*.11,3)
    tuft(split,a+1.25,s*.79,.92*color,3)
   }
  }
  tuft(foot,a0,h*.279,1.13*color,5)
  // Low growth also springs from the ground. Keep clear of paving edges.
  if(!i&&!far&&Math.abs(z)>26&&r()<.57)continue
  if(far&&light&&r()<.08)continue
  const size=(far?2.61:1.91)+2.54*r(),base=v(x,-.028,z)
  tuft(base,a0,size,.76*color,light?4:6)
  const q=forward(base,a0,1.6,0)
  if(dry(q.x,q.z))tuft(q,a0+.87,size*.76,.89*color,4)
 }
 // Break up the exposed edge with grouped undergrowth, not a continuous
 // hedge. Reject water, roof and walking exclusions in the garden frame.
 if(!i)for(const side of [-1,1]){
  const scale=48/35
  for(let k=0;k<25;k++){
   const flank=k<17
   const x=-(flank?-12+2.54*k+2*r():31.35+r()*1.8)*scale
   const z=side*(flank?19.55+2.5*r():4.3+1.76*(k-17)+1.1*r())*scale
   if(!dry(x,z))continue
   for(let n=0;n<(light?4:9);n++){
    const a=TAU*r(),q=forward(v(x,0,z),a,1.22*r(),-.018)
    if(Math.abs(q.z)<3.7||!dry(q.x,q.z))continue
    const h=(flank?.38:.16)+r()*(flank?1.53:.62)
    tuft(q,a,h,.49+.43*r(),light?3:5)
    if(!light)tuft(forward(q,a,.47*h,0),a+.7,.34*h,.83,3)
   }
  }
 }
 for(const b of [wood,leaf]){
  if(!b.idx.length)continue
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
  if(b.uv)geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
  geo.setIndex(b.idx);geo.computeBoundingSphere()
  const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map:b.uv?map:null,alphaTest:b.uv?.31:0})
  const mesh=new T.Mesh(geo,material)
  mesh.name=b.uv?'西洋楼 · 枝叶示意':'西洋楼 · 树干示意'
  mesh.castShadow=!light;mesh.userData.skip24=true;mesh.raycast=()=>{}
  root.add(mesh)
 }
 group.add(root)
 return root
}
