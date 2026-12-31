import {bars39,sash39,eaves39,courses39} from './joinery39.js'
import {hallLight23} from './bounce23.js'
import {bearing20} from './wood20.js'
import {settle19} from './jiu19.js'
import {mainPostRadius,mainLeaf,mainOffset} from './door18.js'
import {frameTimber,frame16} from './frame16.js'
import {shadowHall} from './visibility.js'
import {finishHall} from "./hallFinish.js"
// A measured grid where figures survive, otherwise a study envelope.
// All dimensions absent from imperialPlan are diagrammatic. No guessed furnishings.
import * as T from 'three'
import {interior} from './inner.js'
const scratch32=new Map()
function recycle32(arr){
 if(arr.byteLength<=1048576)scratch32.set(arr.constructor.name+':'+arr.length,arr)
}
export function batch(woodAxis=false){
 // Reuse bounded typed scratch buffers. Only the final, tight slices
 // enter the scene. The axial UV projection must still see double positions.
 const tints=new Map()
 let xyz,rgb,idx,uv,st32=0,nt32=0
 function grow(n,unit,Type,prev){
  let cap=prev?.length||256*unit
  while(cap<n*unit)cap*=2
  const key=Type.name+':'+cap
  const arr=scratch32.get(key)??new Type(cap)
  scratch32.delete(key)
  if(prev){arr.set(prev);recycle32(prev)}
  return arr
 }

 let ranges24=[]
 function mark(label){if(woodAxis&&ranges24.at(-1)?.[1]!==label)ranges24.push([nt32/3,label])}
 function tint(col){
  if(col?.isColor)return col
  if(!tints.has(col))tints.set(col,new T.Color(col))
  return tints.get(col)
 }
 function point(a,cl,k=1,u=a[0]/6,v=a[2]/6){
  const c=tint(cl)
  const i=st32++,x=i*3
  if(!xyz||x===xyz.length){
   xyz=grow(st32,3,woodAxis?Float64Array:Float32Array,xyz)
   rgb=grow(st32,3,Float32Array,rgb)
   uv=grow(st32,2,Float32Array,uv)
  }
  xyz[x]=a[0];xyz[x+1]=a[1];xyz[x+2]=a[2]
  rgb[x]=c.r*k;rgb[x+1]=c.g*k;rgb[x+2]=c.b*k
  uv[i*2]=u;uv[i*2+1]=v
  return i
 }
 function face(a,b,c,d){
  if(!idx||nt32+6>idx.length)idx=grow(nt32+6,1,Uint32Array,idx)
  idx[nt32++]=a;idx[nt32++]=b;idx[nt32++]=c
  if(d!==undefined){idx[nt32++]=a;idx[nt32++]=c;idx[nt32++]=d}
 }
 function quad(cl,a,b,c,d,k=1){face(point(a,cl,k),point(b,cl,k),point(c,cl,k),point(d,cl,k))}
 function box(col,x,y,z,w,h,d,k=1){
  const first=st32*3
  const r=x-w/2,s=x+w/2,l=y-h/2,u=y+h/2,f=z+d/2,b=z-d/2
  const A=[r,l,f],B=[s,l,f],C=[s,u,f],D=[r,u,f],E=[r,l,b],F=[s,l,b],G=[s,u,b],H=[r,u,b]
  quad(col,A,B,C,D,k);quad(col,F,E,H,G,k);quad(col,D,C,G,H,k)
  quad(col,E,F,B,A,k*.74);quad(col,E,A,D,H,k);quad(col,B,F,G,C,k)
  // Source the grain from the local length of each piece. Carry this only
  // across the batch/finisher call, through the existing two UV components.
  if(woodAxis&&Math.max(w,h,d)>.13){
   const axis=w>=h&&w>=d?0:h>=d?1:2
   const seed=Math.sin(19.87*x+3.91*y+17.221*z)*.44
   for(let i=first;i<st32*3;i+=3){
    const faceAxis=[2,2,1,1,0,0][Math.floor((i-first)/12)]
    const across=axis===faceAxis?(axis+2)%3:3-axis-faceAxis
    const along=axis===faceAxis?(axis+1)%3:axis
    uv[2*i/3]=100+xyz[i+across]+seed
    uv[2*i/3+1]=xyz[i+along]+.4*seed
   }
  }
  return first/3
 }
 function pole(c,x,z,y,r,r2,h,n=14,k0=.72,k1=.96,cap=true){
  let st=st32
  for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n,m=Math.cos(a),q=Math.sin(a)
   point([x+r*m,y,z+r*q],c,k0)
   point([x+r2*m,y+h,z+r2*q],c,k1)
   const j0=st+2*j,j1=st+2*((j+1)%n)
   face(j0,j0+1,j1+1,j1)
  }
  if(cap)for(let j=1;j<n-1;j++){face(st,st+2*j,st+2*j+2);face(st+1,st+2*j+3,st+2*j+1)}
 }
 function bar(c,a,b,r,n=6){
  const ax=new T.Vector3().fromArray(a),bx=new T.Vector3().fromArray(b),d=bx.clone().sub(ax).normalize()
  const u=d.clone().cross(Math.abs(d.y)<.97?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize(),v=d.clone().cross(u)
  const base=st32
  for(let j=0;j<n;j++){
   const f=2*Math.PI*j/n,dx=u.clone().multiplyScalar(Math.cos(f)*r).addScaledVector(v,Math.sin(f)*r)
   point(ax.clone().add(dx).toArray(),c);point(bx.clone().add(dx).toArray(),c)
   const i=base+2*j,t=base+2*((j+1)%n)
   face(i,t,t+1,i+1)
  }
 }
 function finish(target,material,label=''){
  if(!st32)return
  const g=new T.BufferGeometry()
  for(const [key,a,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(a.subarray(0,st32*n),n))
  const ids=(idx??new Uint32Array(0)).subarray(0,nt32)
  const ix=st32<=65535?new Uint16Array(ids):new Uint32Array(ids)
  g.setIndex(new T.BufferAttribute(ix,1));g.computeVertexNormals()
  const m=new T.Mesh(g,material||new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.82}))
  m.name=label;m.castShadow=m.receiveShadow=true;target.add(m)
  if(ranges24.length)m.userData.ranges24=ranges24
  ranges24=[]
  for(const arr of [xyz,rgb,uv,idx])if(arr)recycle32(arr)
  st32=nt32=0;xyz=rgb=uv=idx=null
  return m
 }
 return {tri25:()=>nt32/3,box,point,face,quad,pole,bar,finish,mark}
}
// A bent tile surface, with curved hips and an optional round ridge.
// The shape of each eave and the tile pitch are display parameters.
export function roof(B,h,y,w,d,rise,oz,style,detail,courses=false){
 const {box,quad,point,face,bar}=B
 const hard=style==='hard',roll=style!=='sharp'&&!hard,hip=style!=='straight'&&!hard,skirt=style==='skirt'
 const tile=h.pair&&style==='straight'?'#425968':'#5e6566',edge=h.pair?'#827653':'#484d50',beam=h.wood?'#62341e':'#732c1f'
 const rear=h.key==='jiu'&&style==='straight',jz=h.key==='jiu'
 const upper=skirt?.98:hip?.52:0,cut=skirt?.63:1
 const ridge=w-(hip?d*upper:0)
 // Jiu: contiguous centre plane at the rear column, 12 chi behind
 // the main axis. Ridge levels follow He Yan's section 11-2.
 const profile=t=>t<.82?t*(.59+.457*t):1-(1-.82*(.59+.457*.82))*((1-t)/.18)**1.48
 // Pitch through the eave plate instead of suspending the roof above
 // the post heads. Hold both ridge datums; the skin offsets are estimates.
 if(jz){const k=rear?.57:.73;y-=k;rise+=k}
 // Preserve the two published crown heights. Centre the annex over the
 // 18-chi span (incl. the original porch), not the 24-chi main span.
 const seamZ=h.deep/2
 const annexHalf=rear?oz*-1-seamZ:0
 const commonT=1-seamZ/(h.d+1.28)
 // Only a small correction to the display skin between the unchanged
 // eave board and the first supports. The tile thickness is unknown.
 const eased=(s,t)=>s*profile(t)+.18*Math.max(0,Math.sin(Math.PI*t))**.8
 const seam=rear?eased(h.rise+.73,commonT):0
 const height=t=>jz?eased(rise,t):roll?rise*(t<.80?.60*t+.35*t*t:1-(1-(.60*.80+.35*.64))*Math.pow((1-t)/.2,1.2)):rise*(t*.57+.43*t*t)
 const lift=(x,z)=>hip?.55*Math.pow(Math.max(0,(Math.abs(x)-w+3.5)/3.5),2)*Math.pow(Math.abs(z)/d,3):0
 const m=detail?Math.max(40,Math.ceil(w*2/.212)):20, nx=m*(detail?3:1),nz=detail?18:6
 // Stop the end slope at the foot of the gable. Both pitches must use
 // the same diagonal samples, including the shortened lower eave and
 // the row held at the rear annex valley on the Jiu roof.
 const hipEnd=Math.min(upper,cut)
 const anchor=jz?Math.round(nz*commonT):0
 const hipRows=Math.max(jz?anchor+1:0,Math.round(nz*hipEnd/cut))
 function slope(j){
  if(!hip)return j/nz
  if(j>hipRows)return hipEnd+(cut-hipEnd)*(j-hipRows)/(nz-hipRows)
  if(jz)return j<=anchor?commonT*j/anchor:commonT+(hipEnd-commonT)*(j-anchor)/(hipRows-anchor)
  return hipEnd*j/hipRows
 }
 function surface(N,M,fn,flip,split=false,side=false){
  const rolls=detail?N/3:side?Math.round(d*2/.212):Math.max(40,Math.ceil(w*2/.212))
  const laps=Math.round(Math.hypot(d,rise)*(side?upper:cut)/.31)
  const rim=[]
  let last=[]
  for(let j=0;j<=M;j++){
   const row=[]
   for(let i=0;i<=N;i++){
    const rib=detail?i%3===1?1:i%3===2?.6:0:0
    const t=slope(j),v=t/(side?hipEnd:cut)
    const a=fn(i/N,t)
    if(split){
     const edge=h.rear[0]*.5+.874,half=w-(w-ridge)*Math.min(v/upper,1)
     const splitAt=detail?3*Math.round(N*(1-edge/w)/6):Math.round(.5*N*(1-edge/w)),f=Math.min(i,N-i)
     a[0]=(i<N/2?-1:1)*(f<splitAt?half+(edge-half)*f/splitAt:edge*(N/2-f)/(N/2-splitAt))
     if(j<=anchor&&f>=splitAt)a[1]=y+height(v)
     if(j<anchor&&f>splitAt){row.push(null);continue}
    }
    // At the shared valley both profiles use the same straight edge.
    const valley=jz&&Math.abs(a[2]+seamZ)<1e-6&&Math.abs(a[0])<h.rear[0]*.5+.875
    if(!valley)a[1]+=.056*rib*(jz?Math.min(1,(1-j/M)*12):1)
    if(!j)rim[i]=a
    const tint=detail?(.74+rib*.26)*(.96+.036*Math.cos(Math.floor(i/3)*7.41))*(j%2?1:.88):.89
    row.push(courses?point(a,tile,tint,-64-i*rolls/(8*N),v*laps/8):point(a,tile,tint))
    if(i&&j&&row[i-1]!=null&&last[i]!=null&&last[i-1]!=null){if(!flip)face(last[i-1],last[i],row[i],row[i-1]);else face(last[i],last[i-1],row[i-1],row[i])}
   }
   last=row
  }
  return rim
 }
 for(const s of [-1,1]){
  const at=(a,t,side=s)=>{
   const x=(a*2-1)*(w-(w-ridge)*Math.min(t/Math.max(upper,.01),1)),z=side*d*(1-t)
   if(rear&&side>0)return [x,y+seam+(rise-seam)*profile(t),oz+(1-t)*annexHalf]
   return [x,y+height(t)+lift(x,z),z+oz]
  }
  const edgeAt=(a,t)=>{const z=(a*2-1)*d*(1-t*upper),x=s*(w-(w-ridge)*t);return [x,y+height(t*upper)+lift(x,z),oz+z]}
  const front=surface(nx,nz,at,s<0,jz&&!rear&&s<0)
  const end=hip&&surface(detail?Math.round(d*2/.212)*3:12,hipRows,(a,t)=>edgeAt(a,t/upper),s===1,false,true)
  // Use the actual edge samples, including the cutout above the rear
  // annex. The planar fascia alone left daylight under each raised roll.
  const fascia=(f,rim)=>{
   const stride=detail?3:1
   for(let i=0;i<rim.length-1;i+=stride){
    const a=rim[i],b=rim[i+stride]
    if(!a||!b||!rim[i+1])continue
    const shift=(q,t)=>[q[0],q[1]+t,q[2]]
    if(detail)quad(edge,a,rim[i+1],rim[i+2],b)
    quad(edge,a,b,shift(b,-.153),shift(a,-.153))
    quad(beam,shift(a,-.153),shift(b,-.153),shift(b,-.265),shift(a,-.265))
    if(detail){
     const px=(a[0]+b[0])*.5,pz=(a[2]+b[2])*.5,yy=(a[1]+b[1])*.5
     box('#9c6e46',px,yy-.21,pz,.082,.065,.082)
     const vz=f===at?s:0, vx=f===at?0:s
     bar('#666d6b',[px,yy-.055,pz],[px+vx*.078,yy-.055,pz+vz*.078],.073)
     const ring=[px+vx*.078,yy-.055,pz+vz*.078],co=[px+vx*.082,yy-.055,pz+vz*.082]
     for(let a=0;a<6;a++){
      const q=t=>[co[0]+vz*.067*Math.cos(t),co[1]+.067*Math.sin(t),co[2]+vx*.067*Math.cos(t)]
      face(point(ring,edge),point(q(a*Math.PI/3),edge),point(q((a+1)*Math.PI/3),edge))
     }
    }
   }
  }
  if(!rear||s<0)fascia(at,front)
  if(hip)fascia(edgeAt,end)
  if(hip)for(let e of [0,1]){
   let a=edgeAt(e,0)
   for(let i=1;i<=10;i++){
    const b=edgeAt(e,Math.min(cut/upper,1)*i/10)
    bar(edge,[a[0],a[1]+.07,a[2]],[b[0],b[1]+.07,b[2]],.115,8);a=b
   }
  }
  if(!skirt){
   for(let j=1;j<=12;j++){
    for(const f of [1,-1]){
     const aa=at(s>0?1:0,upper+(1-upper)*(j-1)/12,f)
     const bb=at(s>0?1:0,upper+(1-upper)*j/12,f)
     const base=hard?y-.93:y+height(upper)-.12
     quad(hard?'#807e76':'#8c8580',aa,bb,[bb[0],base,bb[2]],[aa[0],base,aa[2]])
     if(jz)bar(edge,[aa[0],aa[1]-.113,aa[2]],[bb[0],bb[1]-.113,bb[2]],.113,8)
     else bar(edge,aa,bb,.113)
    }
   }
  }
 }
 if(!skirt&&!roll){
  box('#545759',0,y+rise+.19,oz,2*ridge+.36,.36,.31)
  box('#737574',0,y+rise+.39,oz,2*ridge+.49,.09,.4)
 }
 if(jz){
  // The main and annex roofs intersect along the rear gold-column line.
  // Keep the rafter undersides out of the valley. Exposed rafter pitch
  // here is a visual interpolation of an undecorated roof, not a count.
  const mainSide=h.rear[0]*.5+.874
  function soffit(side,lo,hi,offset,n){
   const ext=1.28
   const edgeHeight=x=>y-.263+lift(x,side*d)
   const seq=[]
   function p(x,t,v){return [x,edgeHeight(x)+.62*t-.95*t*lift(x,side*d)+v,offset+side*(d-ext*t)]}
   for(let j=0;j<=n;j++){
    const x=lo+(hi-lo)*j/n
    if(j)quad('#5b3322',p(seq[j-1],0,.053),p(x,0,.053),p(x,1,.053),p(seq[j-1],1,.053))
    seq.push(x)
    if(!detail||!j)continue
    const f=x-(hi-lo)/(2*n),a=f-.048,b=f+.048
    const c=side<0?'#425844':'#883729'
    quad(c,p(a,0,-.018),p(b,0,-.018),p(b,1,-.018),p(a,1,-.018))
    for(const i of [a,b])quad(c,p(i,0,-.018),p(i,1,-.018),p(i,1,.06),p(i,0,.06))
   }
  }
  if(!rear){
   soffit(1,-w,w,oz,m)
   for(const side of [-1,1]){
    const n=detail?Math.round((w-mainSide)/.212):4
    soffit(-1,side*mainSide,side*w,oz,n)
   }
  }else soffit(-1,-w,w,oz,m)
  if(rear){
   const side=mainSide-.874
   // The exposed gable return closes the rafter tails, both ends.
   for(const e of [-1,1]){
    const x=e*side
    box('#434f36',x,h.column+h.platform+.221,-h.deep-.96,.227,.404,5.76)
    box('#47553c',x,h.column+h.platform+.416,-h.deep-.96,.257,.12,5.76)
   }
  }
  // Side soffits at the hip, including the return at the turning corner.
  if(!rear)for(const side of [-1,1]){
   const n=detail?Math.ceil(d*2/.212):15
   for(let j=0;j<n;j++){
    const p=(i,t)=>{const z=d*(i*2/n-1)
     return [side*(w-1.42*t),y-.21+lift(w,z)*(1-.95*t)+.62*t,z]}
    quad('#593122',p(j,0),p(j+1,0),p(j+1,1),p(j,1))
    if(detail)bar('#763626',p(j+.5,0),p(j+.5,1),.054,6)
   }
  }
  return
 }
 box('#482c21',0,y-.24,oz,w*2-1.2,.14,2*d-1.2)
 if(detail){
  for(let i=-w+.81;i<w-.7;i+=.31)box(beam,i,y-.32,oz,.091,.12,2*d-.55)
 }
}
export function makeHall(h,detail,materials={}){
 const panes=[],lights=[],spans=[]
 const g=new T.Group(),B=batch(true),{box,pole,bar}=B
 const {deep,half,width,d,lines,platform:t,column:H,porch,apron,after}=h
 const grey='#c5baa7',ivory='#dfd1b6',post=h.wood?'#855039':'#a63823',red=h.wood?'#703c28':'#862a19',ink='#382421',blue=h.wood?'#553327':'#206059',gold='#d4a55f'
 const door=h.key==='jiu'?'#234c3f':h.wood?'#67432b':'#86301f'
 const z1=deep/2,z2=h.backWall?-d:-z1
 function deck(w,z0,z1){
  B.mark('台明和基座')
  const z=(z0+z1)/2,l=z1-z0
  box('#908470',0,t*.49,z,w-.2,t*.97,l-.14)
  for(const [dy,r,sp,col] of [[.09,.16,0,grey],[t-.15,.12,0,grey],[t-.047,.094,.07,ivory]])box(col,0,dy,z,w+sp,r,l+sp*.33)
  if(detail)for(let x=-w*.5+.7;x<w*.5;x+=1.25)box('#82725f',x,t*.51,z1-.056,.018,t-.25,.034)
 }
 deck(2*half+1.4,-d-.7,d+.7)
 if(h.terrace)deck(h.terrace[0],d+.7,apron)
 if(h.rear)deck(h.rear[0]+1.44,-after,-d-.7)
 if(h.front)deck(h.front[0]+1.44,d+.7,apron)
 for(const s of [-1,1]){
 B.mark('踏跺与栏缘')
  const w=h.opening*2+.65
  for(let i=0;i<h.count;i++){
   const height=t*(1-i/h.count)
   const z=s*((s>0?apron:after)+(i+.5)*.355)
   box(grey,0,height*.5,z,w,height,.355)
   box(ivory,0,height-.023,z+s*.126,w,.046,.13)
  }
  for(let a of [-1,1])bar(grey,[a*(w/2+.13),t+.08,s*(s>0?apron:after)],[a*(w/2+.13),.12,s*((s>0?apron:after)+h.step)],.143,8)
 }
 B.finish(g,materials.stone,'台基及踏步')
 const ceiling=t+H
 const column=(x,z,r=.192)=>{
  B.mark('柱身与柱础')
  if(h.key==='jiu'){
   // He Yan, pp.38-39, fig.11-2. 2.4 chi square stone, .25 chi
   // raised mirror. The buried block sits within the terrace, not on it.
   // The excavated SW sample is 76 x 78 x 38 cm; do not transplant its
   // asymmetric width, damage, or burial depth to every shaft.
   const high=Math.abs(r-.208)<.001,top=high?h.inner:H
   const wood=z<0?'#295841':'#a93221',n=detail?32:12
   box('#aa9f89',x,t-.185,z,.768,.38,.768)
   pole('#c4b79c',x,z,t+.005,r*1.48,r*1.39,.015,n)
   pole('#dbccb0',x,z,t+.02,r*1.39,r*1.26,.025,n)
   pole('#cbbca1',x,z,t+.045,r*1.26,r*1.22,.025,n)
   pole('#dcceb4',x,z,t+.07,r*1.22,r*1.17,.015,n)
   // The two timber runs join at a shared sampling plane. Preserve the
   // established post-grid probe .274 m above the terrace.
   pole(wood,x,z,t+.085,r,r,.189,n,.69,.72,false)
   pole(wood,x,z,t+.274,r,r*.94,top-.274,n,.72,.96,false)
   return
  }
  else pole('#bbb2a1',x,z,t,r*1.65,r*1.65,.16,12)
  pole('#ddcead',x,z,t+.16,r*1.48,r*1.23,.114,14)
  const inner=h.inner&&Math.abs(r-.208)<.001
  pole(h.key==='jiu'&&z<0?'#2d5c46':post,x,z,t+.274,r,r*.92,(inner?h.inner:H)-.274,detail?20:10)
  if(!detail)return
  pole(ink,x,z,t+.253,r*1.09,r*1.06,.09)
  pole(gold,x,z,ceiling-.77,r*1.03,r*1.04,.042)
  box(red,x,ceiling-.25,z,.5,.49,.5)
  for(let i=0;i<3;i++){
   box(i%2?red:blue,x,ceiling+.1+i*.134,z,.52+i*.21,.122,.23+i*.099)
   box(i%2?blue:red,x,ceiling+.16+i*.134,z,.27,.115,.54+i*.27)
  }
 }
 const ribs=h.side?[-half,...lines,half]:lines
 function crossbeam(a,b,z,top=ceiling){
  B.mark('梁枋与柱头')
  const x=(a+b)/2,w=b-a
  if(h.key==='jiu'){
   // Fig. 17 and text, p. 41. Transfer the readable painted field
   // division only. No invented animal emblems or calligraphy.
   const exposed=Math.abs(z)>=h.d-.01&&Math.abs(z+h.d+h.rear[1])>.01
   const north=z<0,green=north?'#355c4a':'#24605b',navy=north?'#3c6853':'#254b68'
   const base=north?'#2c513e':'#873626',gold=north?'#9a955e':'#d2a455'
   const tall=.384,Y=top-tall/2
   if(Math.abs(z)===z1&&Math.abs(x)<.01){
    bearing20(B,h,detail,false,z,green)
    return
   }
   box(green,x,Y,z,w,tall,.298)
   box(base,x,top+.045,z,w,.09,.323)
   if(exposed){
    // Purlin and eave board run on the surveyed column line.
    box(base,x,top+.2204,z,w,.2608,.27)
    bar(north?'#47664c':'#754531',[a,t+frame16[0][1]-.151,z],[b,t+frame16[0][1]-.151,z],.151,detail?16:8)
   }
   if(!detail)return
   for(const sign of [-1,1]){
    box(base,x,Y+sign*.162,z,w,.057,.313)
    box(gold,x,Y+sign*.124,z,w-.16,.013,.319)
   }
   if(!north&&exposed){
    // Two shallow paint planes. The narrow rings are flat bands, not
    // separate brackets. Profiles and colours remain provisional.
    for(const sign of [-1,1]){
     const z0=z+sign*.152
     const panel=(c,u,v,j,k,f=.001)=>box(c,x+u,Y+v,z0+f*sign,j,k,.008)
     panel(navy,0,0,.52*w,.22)
     for(const side of [-1,1]){
      panel(gold,0,side*.096,w*.43,.011,.006)
      panel(gold,side*.218*w,0,.014,.192,.006)
      for(const i of [-1,1]){
       panel(gold,side*.237*w,.061*i,.125,.011,.006)
       panel(gold,side*.251*w,.042*i,.011,.045,.006)
      }
      panel(gold,side*(w/2-.268),0,.017,.236,.006)
      panel(navy,side*(w/2-.345),0,.086,.228,.006)
     }
    }
   }
   return
  }
  box(blue,x,top-.27,z,w,.54,.295)
  if(!detail)return
  for(let i of [-1,1]){
   box(gold,x,top-.27+i*.214,z,w,.035,.312)
   box(red,x,top-.27+i*.299,z,w,.085,.324)
   for(let j=0;j<3;j++)box(j===1?blue:red,x+i*(w*.5-.16-j*.07),top-.76+j*.09,z,.42+.19*j,.1,.178)
   box('#a08251',x+i*w*.346,top-.27,z,.05,.36,.315)
  }
  box(h.wood?'#845136':'#295257',x,top-.253,z,w*.44,.285,.31)
  for(let i=-1;i<=1;i++)box(gold,x+i*w*.162,top-.245,z,w*.026,.06,.325)
 }
 const inside=()=>{
  for(const z of [z1,z2]){
   const back=z<0
   for(let i=0;i<lines.length-1;i++){
    const a=lines[i],b=lines[i+1],w=b-a,x=(b+a)/2,open=Math.abs(x)<.1
    if(back&&h.backWall&&Math.abs(i-3)>1){box('#a66b55',x,t+H*.49,z,w,H*.98,.19);continue}
    if((h.front&&!back||h.rear&&back)&&Math.abs(x)<(h.front||h.rear)[0]/2-.3)continue
    if(h.key==='yuan'&&back&&(i===0||i===4))continue
    const rearSide=h.key==='feng'&&back&&Math.abs(i-3)===1
    const window=(!open||h.key==='feng'&&back)&&(
      h.key==='jiu'||
      h.key==='yuan'&&!back&&(i===0||i===4)||
      h.key==='feng'&&(!back||i===1||i===3||i===5))
    if(window)screenWindow(a,b,z)
    else lattice(a,b,z,rearSide||open)
   }
  }
 }
 function screenWindow(a,b,z,side=false){
  B.mark('槛窗与棂格')
  if(h.key==="jiu")return triplet(a,b,z,side)
  const w=b-a,mid=(a+b)/2,head=H-.72,sill=1.02
  const color=h.key==='jiu'?'#50604a':door
  box('#78756c',mid,t+sill/2,z,w,sill,.2)
  box('#bdb19c',mid,t+.156,z,w,.31,.263)
  box('#ac9e85',mid,t+sill-.038,z,w,.088,.259)
  box(red,mid,t+head+.088,z,w,.203,.194)
  const n=w>2.4?3:2,p=(w-.26)/n
  for(let i=0;i<n;i++){
   const x=a+.13+(i+.5)*p
   const start=box('#dfd2b4',x,t+(head+sill)/2,z,p,head-sill,.086)
   const divisions=Math.ceil(p/.183)
   if(!detail)lights.push({start,x,y:t+sill+.176,dx:p/divisions,dy:.188,cols:divisions})
   for(let j of [-1,1])box(color,x+j*(p-.067)/2,t+(head+sill)/2,z,.063,head-sill,.143)
   if(!detail)continue
   for(let u of [sill+.054,sill+.63,head-.063])box(color,x,t+u,z,p,.117,.16)
   for(let u=sill+.176;u<head-.078;u+=.188)box(color,x,t+u,z,p,.021,.11)
   for(let j=1;j<divisions;j++)box(color,x+p*(j/divisions-.5),t+(head+sill)/2,z,.024,head-sill,.12)
  }
 }

 // Three zhizhai leaves per light at the Xianfeng annex. The solid backing
 // represents a diffusing surface; it is not an assertion of glazing type.
 function triplet(a,b,z,side){
  B.mark('槛窗与棂格')
  const centre=(a+b)*.5,span=b-a,sill=.944,top=H-.59,k=(span-.32)/3
  const green='#3b5341',bamboo='#576947',tint='#72805d',rim='#2b4333'
  const panel=(c,x,y,s,w,v,d,lum=1)=>side?box(c,z+s,t+y,x,d,v,w,lum):box(c,x,t+y,z+s,w,v,d,lum)
  panel('#83796b',centre,sill*.5,0,span,sill,.22)
  panel('#c0b397',centre,.153,0,span,.306,.269)
  panel('#c4b79d',centre,sill-.067,0,span,.12,.273)
  panel(green,centre,sill+.043,0,span,.115,.24)
  panel(green,centre,top+.075,0,span,.15,.214)
  // Leave the three separate frames legible even in the travelling mesh.
  for(let j=0;j<3;j++){
   const x=centre+(j-1)*k,lo=sill+.098,hi=top,split=lo+(hi-lo)*.412
   for(const i of [-1,1])panel(green,x+i*(k*.5-.036),(lo+hi)*.5,0,.065,hi-lo,.156)
   for(const [u,v] of [[lo,split],[split,hi]]){
    const mid=.5*(u+v),ht=v-u,upper=u===split
    const start=panel(upper?'#d8cdae':'#b8b59e',x,mid,0,k-.116,ht-.096,.038,upper?1.1:.98)
    for(const i of [-1,1])panel(bamboo,x,mid+i*(ht*.5-.032),0,k-.114,.064,.148)
    const n=upper?5:3,rows=upper?5:2
    if(!detail){
     lights.push({start,x,y:t+mid,side,dx:(k-.159)/n,dy:(ht-.159)/rows,cols:n,rows})
     continue
    }
    // A recessed sash in each part and a thin meeting rail. Mullion
    // spacing and bamboo colour are design approximations only.
    for(const i of [-1,1]){
     panel(tint,x+i*(k*.5-.082),mid,0,.03,ht-.114,.121)
     panel(tint,x,mid+i*(ht*.5-.082),0,k-.16,.03,.119)
    }
    for(let i=1;i<n;i++)panel(bamboo,x+(k-.159)*(i/n-.5),mid,0,.023,ht-.163,.09)
    for(let i=1;i<rows;i++)panel(bamboo,x,mid+(ht-.159)*(i/rows-.5),0,k-.17,.023,.086)
   }
   panel(rim,x,split,0,k-.10,.043,.17)
  }
 }
 function lattice(a,b,z,open){
  B.mark('门扇与槛框')
  const main=h.key==='main',w=b-a,p=main?mainLeaf(w):(w-.29)/4,head=H-.72
  // Close the narrow strip between each tapered post and the inset frame
  // without threading the leaf through its plinth. These are diagrammatic
  // jambs using the existing margins, not an inferred joinery detail.
  if(main)for(const x of [a,b]){
   const side=x===a?1:-1,r=mainPostRadius,edge=x+side*r*1.65
   const shoulder=x+side*r,height=head-.274
   box(door,(shoulder+edge)/2,t+.274+height/2,z,r*.65,height,.13)
  }
  for(let j=0;j<4;j++){
   const sw=open?1:0,sign=j<2?-1:1
   const x=main?(a+b)/2+(open?sign*(w/2-mainOffset(j)):(j-1.5)*p)
      :open?(a+b)/2+sign*(w/2-.14-(j%2)*.114):a+.145+(j+.5)*p
   function piece(c,l,y,u,v,depth=.098,off=0){
    // Clear the existing .012 m display paving at the threshold in both LODs.
    return box(c,x+(sw?off:l),t+y+(main?.012:0),z+(sw?l+p*.5:off),sw?depth:u,v,sw?u:depth)
   }
   piece(door,0,head*.5,p-.02,head,.08)
   piece(h.wood?'#b08153':'#a8623a',0,.6,p-.19,.64,.086)
   const start=piece('#ddc79e',0,(head+1.13)*.5,p-.13,head-1.36,.091)
   panes.push({start,across:sw?2:0,width:p,sill:t+(main?.012:0)})
   if(!detail)continue
   for(const face of [-1,1]){
    const inset=face*.053
    for(const edge of [-1,1]){
     piece(door,edge*(p/2-.109),.58,.026,.681,.031,inset)
     piece(door,0,.58+edge*.325,p-.19,.032,.031,inset)
     piece(door,edge*(p/2-.109),(head+1.06)/2,.025,head-1.305,.031,inset)
     piece(door,0,(head+1.06)/2+edge*(head-1.305)*.5,p-.19,.021,.031,inset)
    }
   }
   for(let k of [-1,1]){
    piece(door,k*(p*.5-.05),head*.5,.085,head,.13)
    piece(gold,k*(p*.5-.102),.58,.016,.69,.09)
   }
   for(const k of [.183,.981,1.17,head-.12])piece(door,0,k,p,.103,.125)
   const {halfCount,first,step,thickness,margin}=bars39
   for(let k=-halfCount;k<=halfCount;k++)piece(door,k*(p-margin)/(2*halfCount+2),(head+1.06)*.5,thickness,head-1.22)
   for(let k=first;k<head-.1;k+=step)piece(door,0,k,p-.095,thickness)
  }
  box(red,(a+b)/2,t+head+.088,z,w,.203,.194)
 }
 inside()
 for(const z of new Set([d,-d,z1,-z1])){
  const xs=Math.abs(z)===d?ribs:lines
  for(const [i,x] of xs.entries()){
   column(x,z,h.key==='main'?mainPostRadius:h.inner?Math.abs(z)===d?.192:.208:.18)
   if(i)crossbeam(xs[i-1],x,z)
  }
 }
 for(let s of [-1,1]){
 B.mark('侧墙及边柱')
  const X=s*width/2
  const hard=h.key==='yuan'
  if(hard){
   box('#898376',X,t+(H+.09)/2,0,.38,H+.09,2*d+.08)
   for(const e of [-1,1]){
    box('#726f66',X,t+H*.452,e*d,.42,H*.903,.55)
    box('#928a7b',X,t+H*.916,e*d,.48,.112,.618)
   }
  }else box(h.wood?'#97674a':'#ae5740',X,t+H/2,(z1+z2)*.5,.235,H,z1-z2)
  if(h.key==='jiu')for(const z of [-z1/3,z1/3])column(X,z,.208)
  if(h.key==='feng')for(const z of [-z1/3,z1/3]){
   column(X,z,.18);column(s*h.lines.at(-2),z,.18)
  }
  box('#68615a',X,t+.357,(z1+z2)*.5,.336,.71,z1-z2)
  for(let f of [X,s*half])box(blue,f,ceiling-.3,0,.29,.51,2*d)
  if(h.side)for(const z of [-z1,-z1/3,z1/3,z1])column(s*half,z)
 }
 B.mark('檐下与顶棚')
 function canopy(height,half,depth,rise,centre,style){
  spans.push({half,depth,height,rise,centre})
  roof(B,h,height,half,depth,rise,centre,style,detail,true)
 }
 const crown=ceiling+.79
 if(h.key==='jiu'){
  // He Yan fig.11-2 shows the six-rafter beams of both roofs meeting
  // on a common gold purlin. The widths of unseen members are schematic.
  const pitch=.5,top=t+h.inner,diff=pitch*porch
  const y0=ceiling+.255
  const pack=(line,width,z,depth,col)=>{
   // Use a seamless sampling grid on the underside for sky visibility.
   // The board extents and y values do not change, no conjectural coffers.
   if(!detail)box(col,0,y0,z,width,.19,depth)
   else{
    const n=48,m=20
    const P=(i,j,k=-1)=>[width*(i/n-.5),y0+.095*k,z+depth*(j/m-.5)]
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)
     B.quad(col,P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),.74)
    B.quad(col,P(0,m,1),P(n,m,1),P(n,0,1),P(0,0,1))
    B.quad(col,P(0,m),P(n,m),P(n,m,1),P(0,m,1))
    B.quad(col,P(n,0),P(0,0),P(0,0,1),P(n,0,1))
    B.quad(col,P(0,0),P(0,m),P(0,m,1),P(0,0,1))
    B.quad(col,P(n,m),P(n,0),P(n,0,1),P(n,m,1))
   }
   for(const X of line)box(col,X,top-.1475,z,.29,.295,depth)
   for(const X of line){
    if(Math.abs(Math.abs(X)-h.lines[3])<.00001)bearing20(B,h,detail,true,X,col)
    else box(col,X,ceiling-.077,z,.242,.301,depth)
   }
  }
  pack(lines,width,0,deep,'#774427')
  for(const x of lines){
   const link=(s,z)=>{
    box(s>0?'#853c2c':'#3f5940',x,ceiling-.08,z+s*porch/2,.241,.288,porch)
    bar('#643921',[x,y0+diff,z],[x,y0,z+s*porch],.078,8)
   }
   link(1,z1)
   if(Math.abs(x)>=h.rear[0]/2-.02)link(-1,-z1)
  }
  for(const s of [-1,1])box('#69412d',s*width/2,ceiling+.212,0,.229,.51,2*d)
  // Only the side bays have an exposed north eave after the extension.
  box('#67412a',0,y0,z1+.5*porch,width,.128,porch)
  for(const x of lines)if(Math.abs(Math.abs(x)-h.lines[3])>.00001)for(const z of [z1,-z1])box(z>0?'#79382b':'#364a37',x,ceiling+.03,z,.322,.349,.324)
  for(const s of [-1,1])box('#533522',s*(width+h.rear[0])/4,y0,-z1-.5*porch,
     (width-h.rear[0])/2,.128,porch)
  // Exposed board between the ceiling and rafter seats.
  for(const s of [-1,1]){
   box(s>0?'#804632':'#47583b',0,ceiling+.589,s*z1,width,.86,.12)
   box('#754a30',s*width/2,ceiling+.49,0,.19,.87,2*d)
   box('#6c4629',s*(width/2-.08),y0+.12,0,.307,.194,2*d)
  }
  frameTimber(B,h,detail)
 }else{
 box('#704328',0,ceiling+.245,0,half*2,.285,2*d)
 for(const x of lines)box(red,x,ceiling-.087,0,.29,.42,2*d)
 if(detail){
  for(let z=-d+.25;z<d;z+=1.22)box(blue,0,ceiling+.07,z,2*half,.16,.128)
  for(let x=-half+.42;x<half;x+=1.18)box('#543324',x,ceiling+.064,0,.082,.135,d*2)
 }
 }
 for(const s of [-1,1]){
  const extra=s>0?h.front:h.rear
  if(!extra)continue
  const [w,l,ver=0]=extra,n=s>0?5:3,z=s*(d+l),x=w/2,zz=s*(d+l+ver)
  for(let j=0;j<=n;j++){
   // The annex repeats the middle three bays (12, 13, 12 chi).
   const a=h.key==='jiu'?lines[j+1]:-x+w*j/n
   const b=h.key==='jiu'?lines[j+2]:a+w/n
   column(a,z,h.key==='jiu'?.208:.192)
   if(ver)column(a,zz)
   if(j<n){
    if(h.key==='jiu')screenWindow(a,b,z)
    else lattice(a,b,z,j===(n-1)/2)
    crossbeam(a,b,z)
    if(h.key==='jiu'&&ver)crossbeam(a,b,zz)
   }
  }
  if(h.key==='jiu'){
   // The 18-chi interior includes the original 6-chi rear porch. Its
   // gable panels occupy the 12 chi beyond that pre-existing colonnade.
   for(const f of [-1,1]){
    screenWindow(z,-d,f*x,true)
    box('#475839',f*x,ceiling-.192,(z-d)*.5,.236,.384,l)
   }
   // In the old mesh the annex was open to the underside of the tiles
   // and the central finial grid.
   const depth=-zz-z1,cz=(zz-z1)*.5
   for(const X of lines.slice(1,-1)){
    box('#4d5238',X,t+h.inner-.1475,(z-z1)/2,.29,.295,-z-z1)
    box('#4c593e',X,ceiling-.05,(z+zz)/2,.241,.29,ver)
   }
   for(const X of [-x,x]){
    box('#4d5538',X,ceiling+.44,cz,.21,.97,depth)
    box('#494931',X,ceiling+.14,cz,.31,.29,depth)
    box('#4d5538',X,ceiling+.19,-(d+z1)/2,.19,.68,d-z1)
   }
   box('#715337',0,ceiling+.075,cz,w,.18,depth)
   for(const X of lines.slice(1,-1))box('#4b5741',X,ceiling-.085,cz,.275,.27,depth)
  }else for(let f of [-1,1])box('#9f553f',f*x,t+H*.5,s*(d+l*.5),.21,H,l)
  if(h.key!=='jiu')canopy(crown-.16,x+.874,(l+ver)*.5+1.22,h.rise*.73,s*(d+(l+ver)*.5),h.rear?'straight':'roll')
 }
 B.mark('内檐隔断与铺地')
 interior(B,h,detail)
 const frame=B.finish(g,materials.wood,'门窗、柱网与梁架')
 hallLight23(frame,h)
 B.mark('屋面与瓦脊')
 if(h.key==='jiu'){
  // Keep the annex skin in the tile batch, not in the door and post batch.
  const [w,l,ver]=h.rear
  canopy(crown-.16,w/2+.874,(porch+l)/2+ver+1.28,h.rearRise??3.69,-(z1+(porch+l)/2),'straight')
 }
 if(h.pair){
  for(let s of [-1,1])canopy(crown,half+.96,d*.5+.55,h.rise,s*(d*.5+.55),'straight')
 }else{
  if(h.double){
   canopy(crown,half+1.5,d+1.36,2.02,0,'skirt')
   box(blue,0,crown+2.28,0,2*half-2,1.44,2*d-2)
   for(const x of lines.slice(1,-1))box(post,x,crown+2.4,0,.25,1.47,2*d-1.85)
  }
  canopy(crown+(h.double?3.01:0),half+(h.key==='yuan'?.189:h.double?.44:1.42),d+(h.key==='yuan'?.928:h.key==='jiu'?1.28:h.double?.28:1.32),h.rise,0,h.key==='yuan'?'hard':h.round?'roll':'sharp')
 }
 const tiles=B.finish(g,materials.tile,'屋面形制示意')
 g.userData.hall24=h.key;g.position.set(h.pos[0],0,h.pos[1]);g.rotation.y=-h.rad;g.name=h.name
 shadowHall(finishHall(g,h,detail),h,detail)
 sash39(frame,panes,detail,new T.Color(door),lights,h.key==='jiu'?new T.Color('#576947'):undefined)
 courses39(tiles.material,detail)
 if(h.pair||h.double||h.key==='main'){
  eaves39(frame,false,spans)
  eaves39(tiles,true,spans)
 }
 return h.key==='jiu'&&detail?settle19(g,h):g
}
