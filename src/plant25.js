// Only the front/back relation from plate 4 is used. These batches are canopy
// and bloom samples, never survey records or a count of individual specimens.
import * as T from 'three'
import {additions} from './registry25.js'
import {can,isLake,floorAt} from './parkLand.js'
import {world,pixel,local,mXY} from './imperialPlan.js'
import {tourLegs25} from './legs25.js'

const {sin,cos,PI}=Math,Tau=PI*2
const v=(x,y,z)=>new T.Vector3(x,y,z)
const offset=(p,a,r,h)=>v(p.x+r*cos(a),p.y+h,p.z+r*sin(a))
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const flower={key:'lou',name:'殿前牡丹 · 图咏推演',basis:'乾隆九年《镂月开云》诗序载殿前种牡丹。第四景图中前殿与溪流之间可辨花丛。这里留出阶前和游线，仅示相对分布。',need:'核花台边界、植株位置和花期。花色、品种、花数及植株尺度未考定。'}
const pine={key:'lou',name:'殿后古松 · 图咏推演',basis:'《日下旧闻考》卷八十所录御制诗序有“后列古松青青”。第四景图中深色树冠越出殿后屋顶。仅示林冠层次。',need:'核原图、栽植清册与树穴记录。树数、树种细分、树高、枝形及落位均未测定。'}

// Four different attached needle sprays in one cutout texture. The base of
// each card is the same node as its woody twig, even when tilted towards us.
function needles(){
 const R=rng(1744),L=224,S=L*2,d=new Uint8Array(4*S*S)
 for(let t=0;t<4;t++){
  const dx=(t%2)*L,dy=(t>>1)*L
  function line(x,y,X,Y,w,f){
   const n=Math.ceil(Math.max(Math.abs(x-X),Math.abs(y-Y))*1.25)
   for(let j=0;j<=n;j++){
    const a=Math.round(x+(X-x)*j/n),b=Math.round(y+(Y-y)*j/n)
    if(a<=w||a>=L-w-1||b<=w||b>=L-w-1)continue
    for(let u=-w;u<=w;u++)for(let h=-w;h<=w;h++){
     const i=((dy+b+h)*S+dx+a+u)*4
     d[i]=f*.84;d[i+1]=f;d[i+2]=f*.72;d[i+3]=255
    }
   }
  }
  for(let j=-4;j<=4;j++){
   const a=j*.25+R()*.24-.12,l=(125+R()*61)*(1-.24*Math.abs(a))
   let x=L*.5,y=1
   for(let u=1;u<=6;u++){
    const X=L*.5+sin(a)*l*u/6,Y=1+cos(a)*l*u/6
    line(x,y,X,Y,u<3?1:0,75+u*8);x=X;y=Y
    if(u===1)continue
    for(const h of [-1,1]){
     const ang=a+h*(.3+R()*.72),r=22+R()*29
     const A=x+sin(ang)*r,B=y+cos(ang)*r
     line(x,y,A,B,0,98+R()*59)
     for(let k=0;k<24;k++){
      const q=.12+R()*.88,th=ang+R()*2.4-1.2,m=10+R()*17
      const P=x+(A-x)*q,Q=y+(B-y)*q
      line(P,Q,P+m*sin(th),Q+m*cos(th),0,116+R()*86+31*q)
     }
    }
   }
  }
 }
 const tex=new T.DataTexture(d,S,S)
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true
 return tex
}

export function planting25(){
 const root=new T.Group(),h=additions.find(k=>k.key==='lou')
 root.name='图咏植被 · 相对位置研究'
 if(!h)return root
 const R=rng(19278),cache={},route=[]
 for(const [,pts] of tourLegs25){
  const r=pts.map(q=>local(h,...mXY(q)))
  for(let i=1;i<r.length;i++){
   const [x,z]=r[i-1],[a,b]=r[i]
   if(Math.min(x,a)>20||Math.max(x,a)<-20||Math.min(z,b)>20||Math.max(z,b)<-20)continue
   route.push([x,z,a-x,b-z])
  }
 }
 function clear(x,z,reach){
  if(z>0&&Math.abs(x)<1.82+reach)return false
  for(const [a,b,dx,dz] of route){
   const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
   if(Math.hypot(x-a-t*dx,z-b-t*dz)<.85+reach)return false
  }
  for(let i=0;i<=8;i++){
   const [X,Z]=world(h,x+(i?reach*cos(i*PI/4):0),z+(i?reach*sin(i*PI/4):0))
   if(!can(X,Z)||floorAt(X,Z)!==0||isLake(...pixel(X,Z)))return false
  }
  return true
 }
 // Same local system as the primary building. Bake transforms as the parent
 // group may also be used in an independent, origin-centred ray test.
 const transform=new T.Matrix4().makeRotationY(-h.rad).setPosition(h.pos[0],0,h.pos[1])
 function batch(info,map=null){
  const p=[],col=[],uv=[]
  function pt(a,c,k=1){
   const C=cache[c]??=new T.Color(c)
   p.push(a.x,a.y,a.z);col.push(C.r*k,C.g*k,C.b*k)
  }
  function tri(a,b,c,C,k=1){pt(a,C,k);pt(b,C,k);pt(c,C,k)}
  function stem(a,b,r,s,C,n=5){
   const w=b.clone().sub(a).normalize(),u=v(w.z,0,-w.x)
   if(u.lengthSq()<1e-7)u.set(1,0,0)
   u.normalize()
   const axis=w.clone().cross(u)
   let A=a.clone().addScaledVector(u,r),B=b.clone().addScaledVector(u,s)
   for(let i=1;i<=n;i++){
    const t=i*Tau/n,f=u.clone().multiplyScalar(cos(t)).addScaledVector(axis,sin(t))
    const X=a.clone().addScaledVector(f,r),Y=b.clone().addScaledVector(f,s),k=.72+.4*R()
    tri(A,X,Y,C,k);tri(A,Y,B,C,k);A=X;B=Y
   }
  }
  function finish(){
   if(!p.length)return
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
   if(map)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.computeVertexNormals()
   // Broad upper hemispherical normals keep crossed sprays lit from above.
   if(map){
    const a=geo.attributes.normal
    for(let i=0;i<a.count;i++)a.setXYZ(i,.32*a.getX(i),.945,.32*a.getZ(i))
   }
   geo.applyMatrix4(transform);geo.computeBoundingSphere()
   const m=new T.Mesh(geo,new T.MeshStandardMaterial({map,vertexColors:true,roughness:.96,side:T.DoubleSide,alphaTest:map ? .29 : 0,alphaToCoverage:!!map}))
   m.userData.plant25=info;m.name=info.name;m.castShadow=m.receiveShadow=true;root.add(m)
  }
  return {tri,stem,uv,pt,finish}
 }
 const trunk=batch(pine),spray=batch(pine,needles()),herb=batch(flower),petals=batch(flower)
 function fan(p,a,l,rise,k){
  const end=offset(p,a,l,rise),w=l*(.48+.18*R()),A=offset(p,a-PI/2,w,0),B=offset(p,a+PI/2,w,0),C=offset(end,a+PI/2,w,0),D=offset(end,a-PI/2,w,0)
  const t=Math.floor(R()*4),x=t%2*.5,y=(t>>1)*.5,col=R()<.5?0x486534:0x466340
  spray.tri(A,B,C,col,k);spray.tri(A,C,D,col,k)
  spray.uv.push(x,y,x+.5,y,x+.5,y+.5,x,y,x+.5,y+.5,x,y+.5)
 }
 function crown(x,z,H,bend){
  if(!clear(x,z,1.4))return
  const joints=[v(x,-.08,z)]
  for(let i=1;i<=9;i++){
   const t=i/9,p=v(x+bend*t+.22*sin(9*t),H*t,z+.34*sin(t*6)+.21*R())
   trunk.stem(joints.at(-1),p,H*(.027-.0025*i)*(i===1?1.55:1),H*(.027-.0025*i),0x4a3729,9)
   joints.push(p)
  }
  // Gently buttressed foot and tapered, divergent secondary limbs.
  const foot=joints[0].clone().lerp(joints[1],.28)
  for(let i=0;i<6;i++){
   const a=i*Tau/6+.16*sin(i+bend)
   trunk.stem(foot,offset(joints[0],a,.54+.10*sin(3.2*a),-.006),.196,.057,0x45372a)
  }
  for(let i=0;i<13;i++){
   const q=3+Math.floor(i/2),a=i*2.4+bend+R()*.76,m=H*(.19+.15*R())*(1.38-q*.095),p=joints[q]
   const A=offset(p,a,m*.49,(R()-.52)*.62),B=offset(A,a+.27,m*.48,.19+R()*.40)
   trunk.stem(p,A,.102*(1.42-q*.09),.056,0x493829,7)
   trunk.stem(A,B,.059,.026,0x513a2c,6)
   for(let j=-2;j<=2;j++){
    const root=j%2?A:B,b=a+j*.79+R()*.3,end=offset(root,b,.46+R()*.62,.3+R()*.48)
    trunk.stem(root,end,.035,.011,0x59432b)
    const light=.73+q*.059+R()*.23
    for(let k=0;k<7;k++)fan(end,b+(k-3)*.96,.64+.98*R(),k===0?.95:.10+R()*.58,light*(.78+R()*.58))
   }
  }
 }
 // These varied supports render the silhouette, with no inferred tree count.
 for(const loc of [[-7.4,-9.6,11.8,-.8],[-3.3,-9.9,12.9,1.1],[2.35,-10.8,10.6,-1.25],[7.8,-9.8,8.6,.7]])crown(...loc)
 function blossom(p,r){
  const tone=[0xa83756,0xd7838b,0xe7b6a0,0xe9d4bb,0xc34b66][Math.floor(R()*5)],skew=(R()-.5)*.6
  const at=(a,d,h)=>offset(p,a,r*d,r*(h+sin(a)*skew*d))
  for(let i=0;i<18;i++){
   const a=i*2.4,u=(i+.6)/18,k=.89+.53*u,d=(1.04-u*.78)*(.91+R()*.18),H=.28+.37*u+.16*R()
   const A=at(a-.61,d*.92,H),B=at(a,d,H+.17),C=at(a+.61,d*.92,H),M=at(a,d*.68,H*.45)
   petals.tri(p,A,M,tone,.62*k);petals.tri(p,M,C,tone,.72*k)
   petals.tri(A,B,M,tone,k);petals.tri(M,B,C,tone,1.16*k)
  }
  herb.stem(p,at(0,0,.77),.013,r*.115,0xcf9c3b)
 }
 function shrub(x,z){
  if(!clear(x,z,.86))return
  const base=v(x,-.032,z),H=.61+R()*.46
  for(let i=0;i<6;i++){
   const a=i*2.4+R()*.38,tip=offset(base,a,.14+R()*.32,H*(.68+R()*.39)),knee=base.clone().lerp(tip,.43)
   herb.stem(base,tip,.018,.006,0x526031,4)
   for(let j=0;j<7;j++){
    const p=knee.clone().lerp(tip,(j-2)*.136),b=a+j*2.42,l=.125+R()*.175
    const v1=offset(p,b,l,.053),end=offset(v1,b,l*.51,-.04)
    const left=offset(v1,b+PI/2,.091,.028),right=offset(v1,b-PI/2,.088,.025)
    const C=j<2?0x243d21:R()<.56?0x46662c:0x638341
    herb.tri(p,left,v1,C,.83);herb.tri(p,v1,right,C,1.14)
    herb.tri(end,v1,left,C);herb.tri(end,right,v1,C,1.05)
   }
   if(i<2||R()<.33)blossom(tip,.078+R()*.056)
  }
 }
 for(const sign of [-1,1])for(let j=0;j<5;j++)for(let i=0;i<8;i++){
  const x=sign*(2.7+i*.83+(R()-.5)*.48),z=5.72+j*.97+R()*.62+.37*sin(i)
  if((i===7||j===4)&&R()<.38)continue
  shrub(x,z)
 }
 // Additional flowers follow the inside edge of the west approach, clear
 // of the outgoing route. No planter footprint or historical row is implied.
 for(const [x,z] of [[-2.97,5.48],[-3.62,5.59],[-2.8,6.26],[-3.24,6.04]])shrub(x,z)
 trunk.finish();spray.finish();herb.finish();petals.finish()
 return root
}
