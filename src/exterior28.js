import {tile34} from './surface34.js'
import {eaves39} from './joinery39.js'
// Presentation pass, after the original mesh and visibility cache are loaded.
// Retain the site keys, finished floor, bay centres and part-based picking.
// The window atlases encode the actual model's bars. They contain no
// historical photographs. No inference about a species, fabric or glass.
import * as T from 'three'
import {grain as hallGrain32} from './hallFinish.js'

const {abs,min,max,hypot}=Math
const clamp=x=>min(1,max(0,x))
const near=(x,y)=>abs(x-y)<.00002
const done=new WeakSet()
function scale(c,i,k){c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k)}
function finish(o,map,bump,roughness,low){
 if(!map)return
 const m=o.material
 m.map=map
 if(!low){m.bumpMap=map;m.bumpScale=bump}
 m.roughness=roughness
 m.needsUpdate=true
}
function box(p,i,n){
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
 for(let j=3*i;j<3*(i+n);j+=3)for(let a=0;a<3;a++){
  const v=p.array[j+a];lo[a]=min(lo[a],v);hi[a]=max(hi[a],v)
 }
 const d=hi.map((v,k)=>v-lo[k]),mid=hi.map((v,k)=>(v+lo[k])*.5)
 const long=d.indexOf(max(...d)),thin=d.indexOf(min(...d))
 return {lo,hi,d,mid,long,thin,i,n}
}
// Orient the grain on each face according to the longest side of this
// particular member, independently of its hall's rotation in the garden.
function timber(a,b,atlas=false,matte=false){
 const {position:p,uv,normal}=a,{long,mid,d,i,n,lo}=b
 const seed=.32*Math.sin(32*mid[0]+17*mid[1]+13*mid[2])
 for(let j=i;j<i+n;j++){
  const face=abs(normal.getX(j))>.7?0:abs(normal.getY(j))>.7?1:2
  const along=face===long?(long+1)%3:long,across=3-along-face
  const x=p.array[j*3+across],y=p.array[j*3+along]
  if(atlas){
   const u=(x-lo[across])/max(1.2,d[across]),v=(y-lo[along])/max(2.4,d[along])
   uv.setXY(j,.014+(matte?.5:0)+.456*u,.014+.456*v)
  }else uv.setXY(j,x*.69+seed,y*.36+.5*seed)
 }
}
function sheet(data,size,low){
 const map=new T.DataTexture(new Uint8Array(data.buffer),size,size)
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.anisotropy=low?1:4;map.needsUpdate=true
 return map
}
// The moon terrace rails and the pale test walls share a batch with
// timber frames. Keep those neutral surfaces free of long wood fibres.
function mixedMap(grain,tile,low){
 if(!grain?.image?.data||!tile?.image?.data)return null
 const width=low?128:256,size=width*2,data=new Uint8ClampedArray(size*size*4)
 for(const [slot,source] of [grain.image,tile.image].entries()){
  for(let y=0;y<width;y++)for(let x=0;x<width;x++){
   const i=4*(x+slot*width+y*size),k=4*(Math.floor(x*source.width/width)+Math.floor(y*source.height/width)*source.width)
   for(let j=0;j<4;j++)data[i+j]=source.data[k+j]
  }
 }
 data.copyWithin(size*width*4,0,size*width*4)
 return sheet(data,size,low)
}
const pale=[0xcfc6b2,0xdcd1bf,0xdfd7c5].map(hex=>new T.Color(hex))
function neutral(c,j){
 return pale.some(t=>near(c.getX(j)*t.g,c.getY(j)*t.r)&&near(c.getZ(j)*t.g,c.getY(j)*t.b))
}
// Pair A has one light backing per bay. Corner samples of the original
// visibility bake made its whole face as dark as the recess at its edges.
// Project the actual intervening bars into the backing's own UV rectangle.
function screenMap(o,blocks,grain,low){
 const {position:p,color:c,uv}=o.geometry.attributes
 const fields=new Map()
 for(const b of blocks){
  if(b.thin===1||!near(b.d[b.thin],.049)||b.d[1]<1)continue
  const span=2-b.thin,key=Math.round(1000*b.d[span])
  if(!fields.has(key))fields.set(key,{slot:fields.size+1,b})
  b.slot=fields.get(key).slot
 }
 if(!fields.size||fields.size>3||!grain?.image?.data)return null
 const texels=low?128:256,size=texels*2,data=new Uint8ClampedArray(size*size*4)
 const source=grain.image
 for(let y=0;y<texels;y++)for(let x=0;x<texels;x++){
  const i=4*(x+y*size),k=4*(Math.floor(x*source.width/texels)+Math.floor(y*source.height/texels)*source.width)
  for(let j=0;j<4;j++)data[i+j]=source.data[k+j]
 }
 for(let i=0;i<data.length;i+=4)if(!data[i+3]){data[i]=data[i+1]=data[i+2]=232;data[i+3]=255}
 const inset=4,extent=texels-2*inset
 for(const {b,slot} of fields.values()){
  const across=2-b.thin,depth=b.thin
  const side=slot%2*texels,top=(slot>>1)*texels
  const visibility=new Float32Array(texels*texels).fill(1)
  for(const r of blocks){
   if(r.slot||!near(r.mid[depth],b.mid[depth])||r.d[depth]<b.d[depth])continue
   if(r.hi[across]<b.lo[across]||r.lo[across]>b.hi[across])continue
   const u=x=>inset+extent*(x-b.lo[across])/b.d[across],v=y=>inset+extent*(y-b.lo[1])/b.d[1]
   const l=u(r.lo[across]),h=u(r.hi[across]),lo=v(r.lo[1]),hi=v(r.hi[1])
   const blur=max(1.5,(r.d[depth]-b.d[depth])*.6*extent/b.d[1])
   const spread=Math.ceil(3*blur)
   for(let y=max(0,Math.floor(lo)-spread);y<min(texels,hi+spread);y++)
    for(let x=max(0,Math.floor(l)-spread);x<min(texels,h+spread);x++){
     const dist=hypot(max(0,l-x-.5,x+.5-h),max(0,lo-y-.5,y+.5-hi))
     visibility[y*texels+x]*=1-.32*Math.exp(-dist/blur)
    }
  }
  for(let y=0;y<texels;y++)for(let x=0;x<texels;x++){
   const k=4*(x+side+(y+top)*size)
   const grainVariation=data[4*(x+y*size)+1]-232
   const v=(244-31*(y/texels)**3+grainVariation*.34)*visibility[y*texels+x]
   data[k]=v;data[k+1]=v;data[k+2]=v+3;data[k+3]=255
  }
 }
 for(const b of blocks){
  if(!b.slot){timber(o.geometry.attributes,b,true);continue}
  const axis=2-b.thin,u=b.slot%2*texels,v=(b.slot>>1)*texels
  // Use the panel's sampled values, including the warm/cool ratios. Do
  // not insert illuminated panes or close the central entrance.
  let peak=0
  for(let j=b.i;j<b.i+b.n;j++)peak=max(peak,c.getX(j))
  for(let j=b.i;j<b.i+b.n;j++){
   const x=(p.array[3*j+axis]-b.lo[axis])/b.d[axis],y=(p.getY(j)-b.lo[1])/b.d[1]
   uv.setXY(j,(u+inset+x*extent)/size,(v+inset+y*extent)/size)
   const r=c.getX(j)
   if(r>0)scale(c,j,.32+.68*peak/r)
  }
 }
 return sheet(data,size,low)
}
// Three consecutive boxes in pairB represent an upstairs baluster stem,
// belly and collar. Fig. 14/17 identify bottle balusters, but no lathe
// section survives here. The turn stays inside the three old envelopes.
// This is a visual profile study only. Never select ground-level railings.
function balusters(o,blocks,low){
 const geo=o.geometry,{position:p,normal:n,uv,color:c}=geo.attributes
 const index=geo.index?.array
 if(!index||index.length!==p.count||index.some((v,i)=>v!==i))return 0
 const stems=[]
 for(let k=0;k+2<blocks.length;k++){
  const stack=blocks.slice(k,k+3),[a,b,r]=stack
  if(a.mid[1]<5||!near(a.d[0],.067)||!near(b.d[0],.13)||!near(r.d[0],.116))continue
  if(!stack.every(s=>near(s.mid[0],a.mid[0])&&near(s.mid[2],a.mid[2])&&near(s.d[0],s.d[2])))continue
  if(!(a.lo[1]<b.lo[1]&&b.hi[1]<r.lo[1]&&r.hi[1]<a.hi[1]))continue
  stems.push(stack);k+=2
 }
 if(stems.length!==116)return 0
 const sides=low?6:9,rows=12,out=new Uint32Array(index.length+stems.length*((rows-1)*sides*6-108))
 let cursor=0,pos=0
 for(const [a,b,r] of stems){
  const start=a.i,x=a.mid[0],z=a.mid[2],w=a.d[0]/2,B=b.d[0]/2,R=r.d[0]/2
  const rings=[[a.lo[1],w],[b.lo[1],w],[b.lo[1],.73*B],[b.mid[1],B],
   [b.hi[1]-.14*b.d[1],.74*B],[b.hi[1],w],[r.lo[1],w],
   [r.lo[1],.86*R],[r.mid[1],R],[r.hi[1],.86*R],[r.hi[1],w],[a.hi[1],w]]
  const rgb=[0,0,0]
  for(let i=start*3;i<3*(start+108);i++)rgb[i%3]+=c.array[i]/108
  out.set(index.subarray(cursor,start),pos);pos+=start-cursor;cursor=start+108
  for(let row=0;row<rows;row++){
   const [y,rad]=rings[row],[l,lr]=rings[max(0,row-1)],[h,hr]=rings[min(rows-1,row+1)]
   const inv=1/hypot(h-l,hr-lr),slope=(h-l)*inv
   for(let j=0;j<sides;j++){
    const angle=j*2*Math.PI/sides,co=Math.cos(angle),si=Math.sin(angle),a0=start+row*sides+j
    p.setXYZ(a0,x+co*rad,y,z+si*rad);n.setXYZ(a0,co*slope,(lr-hr)*inv,si*slope)
    uv.setXY(a0,.25+co*rad*.69,.26+(y-a.mid[1])*.36)
    c.setXYZ(a0,...rgb)
    if(row===0)continue
    const a1=start+row*sides+(j+1)%sides
    out[pos++]=a0-sides;out[pos++]=a0;out[pos++]=a1
    out[pos++]=a0-sides;out[pos++]=a1;out[pos++]=a1-sides
   }
  }
 }
 out.set(index.subarray(cursor),pos)
 geo.setIndex(new T.BufferAttribute(out,1))
 geo.computeBoundingBox();geo.computeBoundingSphere()
 p.needsUpdate=n.needsUpdate=true
 return stems.length
}
// Indexed, tapered columns in pairA, then box beams. PairB expands each
// 14-sided cylinder to independent triangles. Reunite the lighting normals
// across the sides but never blend a cap into the shaft.
function modernFrame(o,pairA){
 const a=o.geometry.attributes,{position:p,normal:n,uv}=a
 let i=0,count=0
 if(pairA){
  while(i+319<=p.count&&p.getY(i)-p.getY(i+21)>1&&near(p.getX(i),p.getX(i+20))&&near(p.getZ(i),p.getZ(i+20))){
   const x=p.getX(i),z=(p.getZ(i)+p.getZ(i+10))*.5
   for(let k=0;k<42;k++)uv.setXY(i+k,(k%21)/20+.38*x,p.getY(i+k)*.37+z)
   for(let k=i+42;k<i+271;k++)uv.setXY(k,.48,.55)
   for(const j of [i+271,i+295])timber(a,box(p,j,24))
   i+=319;count++
  }
  if((p.count-i)%24===0)for(;i<p.count;i+=24)timber(a,box(p,i,24))
 }else{
  while(i+36<=p.count){
   if(i+168>p.count){timber(a,box(p,i,36));i+=36;continue}
   const x=p.getX(i),z=(p.getZ(i)+p.getZ(i+42))*.5,r=p.getZ(i)-z
   if(i+168<=p.count&&near(x,p.getX(i+42))&&r>0&&near(z,p.getZ(i+86))&&near(x,p.getX(i+86))){
    const shaft=p.getY(i)-p.getY(i+1)>1
    for(let k=i;k<i+84;k++){
     const dx=p.getX(k)-x,dz=p.getZ(k)-z
     n.setXYZ(k,dx/r,0,dz/r)
     const theta=Math.atan2(dx,dz)/Math.PI/2
     const around=theta<-.0001||abs(theta)<.0001&&k-i>60?theta+1:theta
     uv.setXY(k,shaft?around+.38*x:.48,shaft?p.getY(k)*.37+z:.55)
    }
    if(shaft)count++
    i+=168
   }else{timber(a,box(p,i,36));i+=36}
  }
 }
 n.needsUpdate=true
 return count
}
// Original halls: pole() makes interleaved lower/upper rings. Its end-cap
// triangle fans were pulling the normals off the vertical on one side.
// Validate the original radius at every pair before correcting any lighting.
function pairedPosts(o,h){
 const {position:p,normal:n,uv}=o.geometry.attributes
 let count=0
 const low=h.platform+.274
 for(let i=0;i+20<=p.count;i++){
  if(!near(p.getY(i),low)||p.getY(i+1)<low+1)continue
  const high=p.getY(i+1)
  let end=i
  while(end+1<p.count&&near(p.getY(end),low)&&near(p.getY(end+1),high))end+=2
  const steps=(end-i)/2
  if(![10,12,20,32].includes(steps))continue
  const x=(p.getX(i)+p.getX(i+steps))*.5,z=p.getZ(i)
  const R=p.getX(i)-x,r=p.getX(i+1)-x
  if(!(R>0&&r>0))continue
  let valid=true
  for(let j=i;j<end;j++){
   const d=hypot(p.getX(j)-x,p.getZ(j)-z)
   if(!near(d,(j-i)%2?r:R)){valid=false;break}
  }
  if(!valid)continue
  const tilt=(R-r)/(high-low),s=1/hypot(1,tilt)
  for(let j=i;j<end;j++){
   const d=(j-i)%2?r:R,dx=(p.getX(j)-x)/d,dz=(p.getZ(j)-z)/d
   n.setXYZ(j,s*dx,s*tilt,s*dz)
   // These original rings have a shared seam vertex. A continuous planar
   // grain projection avoids the one-triangle wraparound on their backs.
   uv.setXY(j,.5*x+R*(dx+.37*dz),.35*p.getY(j)+z)
  }
  count++;i=end-1
 }
 n.needsUpdate=uv.needsUpdate=true
 return count
}
// PairB roof ribs are folded triangles. The two folds share the existing
// crest in position, but not in normals. Average the light at that crest
// only. Preserve every end, ridge, gable, material boundary and hip.
function ridgeLight(a){
 const {position:p,normal:n}=a
 let count=0
 for(let i=0;i+11<p.count;i+=3){
  if(!near(p.getX(i)-p.getX(i+1),.052)||!near(p.getY(i)-p.getY(i+1),.057)||
    !near(p.getX(i+7)-p.getX(i),.052)||!near(p.getZ(i+1),p.getZ(i))||
    !near(p.getZ(i+6),p.getZ(i))||!near(p.getX(i+6),p.getX(i)))continue
  const dx=n.getX(i)-n.getX(i+6),dy=n.getY(i)-n.getY(i+6),dz=n.getZ(i)-n.getZ(i+6),len=hypot(dx,dy,dz)
  if(!len)continue
  for(const k of [0,2,5,6,8,11]){
   const u=(k<6?1:-1)/len
   n.setXYZ(i+k,dx*u,dy*u,dz*u)
  }
  i+=9;count++
 }
 n.needsUpdate=true
 return count
}
function roof(o,tile,old,pairA,low){
 const a=o.geometry.attributes,{position:p,normal:n,uv,color:c}=a
 const ridges=!old&&!pairA?ridgeLight(a):0
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
  // Continuous projection through a curved tiled slope. Switching UV
  // projection at a face-normal threshold tears across each rolled edge.
  if(!old||uv.getX(i)>-64)uv.setXY(i,.69*x+.14*z+.1*y,.48*z-.32*y)
  const horizontal=abs(n.getY(i))
  const light=old?.96+.14*horizontal:1.38+.2*horizontal
  const ceramic=pairA&&c.getX(i)<c.getY(i)
  scale(c,i,ceramic?light*tile34(x,y,z,o.parent.userData.eaves39[0].depth):light)
  if(!old&&n.getY(i)<-.83)c.setXYZ(i,Math.max(.16,c.getX(i)),Math.max(.079,c.getY(i)),Math.max(.043,c.getZ(i)))
 }
 uv.needsUpdate=c.needsUpdate=true
 if(!old)finish(o,tile,.004,o.material.roughness<.5?.46:.74,low)
 return ridges
}
function modernHall(t,g,grain,tile,mixed,low){
 if(done.has(g))return
 done.add(g)
 const pairA=t.key==='qin'||t.key==='lou'
 let posts=0,turned=0,panels=0,ridges=0
 for(const o of g.children){
  const part=o.userData.part25||''
  if(part.includes('屋面')){ridges=roof(o,tile,false,pairA,low);continue}
  if(!part.includes('柱网')&&!part.includes('门窗'))continue
  const {position:p,uv,color:c,normal:n}=o.geometry.attributes
  let map=grain
  if(part.includes('柱网'))posts=modernFrame(o,pairA)
  else{
   const stride=pairA?24:36
   if(p.count%stride)continue
   const blocks=Array.from({length:p.count/stride},(_,j)=>box(p,j*stride,stride))
   const backing=pairA&&screenMap(o,blocks,grain,low)
   if(backing){map=backing;panels=blocks.filter(b=>b.slot).length}
   else{
    if(!pairA&&mixed)map=mixed
    for(const b of blocks)timber(o.geometry.attributes,b,map===mixed,map===mixed&&neutral(c,b.i))
   }
   if(t.key==='shang')turned=balusters(o,blocks,low)
  }
  // Return some diffuse courtyard light into deep bays. Retain the
  // original baked occlusion, especially at post bases and inside joints.
  for(let i=0;i<p.count;i++){
   const face=abs(n.getY(i)),peak=max(c.getX(i),c.getY(i),c.getZ(i))
   const dark=1-clamp(peak*3.6),vertical=1-face
   const k=1.24+.09*vertical+dark*(.56+.27*vertical)
   scale(c,i,k)
  }
  uv.needsUpdate=c.needsUpdate=true
  finish(o,map,map===grain?.0023:.00075,.63,low)
 }
 if(pairA)for(const o of g.children){
  const part=o.userData.part25||''
  if(/屋面|柱网|门窗/.test(part))eaves39(o,part.includes('屋面'),g.userData.eaves39)
 }
 g.userData.exterior28={posts,panels,turned,ridges}
}
export function exterior28({estate,modern,scene,by,options}){
 const low=!!(options?.low||options?.lite)
 const halls=new Map(estate.models.map(({h})=>[h.key,h]))
 const source=estate.models[0]?.g?.children
 const grain=source?.find(m=>m.material?.name==='painted-frame')?.material.map??hallGrain32(true)
 const tile=source?.find(m=>m.material?.name==='roof-tile')?.material.map??hallGrain32(false)
 function earlier(g){
  const h=halls.get(g.userData.hall24)
  if(!h||done.has(g))return
  done.add(g)
  for(const o of g.children){
   if(o.name.includes('柱网'))g.userData.exterior28={posts:pairedPosts(o,h)}
   if(o.name.includes('屋面'))roof(o,tile,true,false,low)
  }
 }
 for(const m of estate.models){if(m.g)earlier(m.g);if(m.hi)earlier(m.hi)}
 // The original six high-detail halls are created and freed on demand.
 // No frame polling and no retention of retired mesh instances.
 estate.root.addEventListener('childadded',({child})=>earlier(child))
 // engine25 sets the distance visibility flags before invoking this hook.
 // The opening Zodiac view should pay nothing for the remote hall atlases.
 const pending=modern.filter(({g})=>!done.has(g))
 let mixed
 return function prepareVisible(){
  for(let i=pending.length-1;i>=0;i--){
   const {t,g}=pending[i]
   if(!g?.visible)continue
   if(t.key==='xing'||t.key==='shang')mixed??=mixedMap(grain,tile,low)
   modernHall(t,g,grain,tile,mixed,low)
   pending.splice(i,1)
  }
 }
}
