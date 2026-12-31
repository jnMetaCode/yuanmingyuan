import {relief39,rise39} from './relief39.js'
import {banks39,field,water39} from './shores39.js'
import {floor31,block31,atWing31,onQuay31,replaced31} from './island31.js'
import {bridgeBlock30,bridgeFloor30} from './bridges30.js'
import {plantBlock30} from './plants30.js'
import {wallBlock30} from './walls30.js'
import {roomBlock30} from './rooms30.js'
import {maskGrass26} from './paving26.js'
import {additions,ground25} from './registry25.js'
import {lakeLight19} from './lake19.js'
import {blockedByMainLeaves} from './door18.js'
import {seam16} from "./shore16.js"
import {shadeApron,aggregate} from './court14.js'
import {freeBranch} from './budget.js'
import {innerBlocked} from './inner.js'
import {crossing,portals,westLevel,westPose,visitWest,gardensWest} from './links12.js'
import * as T from 'three'
import {halls,world,local,mXY,pixel,metre,keyHall} from './imperialPlan.js'
import {spans,landSites} from './parkPoints.js'
import {rings,roofs} from './folioData.js'
import {waters} from './archive.js'
import {growClumps,turf} from './groves.js'
import {batch,makeHall} from './woodHall.js'
export const water=waters.flatMap(d=>d.split('M').slice(1).map(a=>{
 const q=a.replace('Z','').trim().split(/\s+/).map(Number)
 return Array.from({length:q.length/2},(_,i)=>[q[2*i],q[2*i+1]])
}))
export const contains=(x,y,r)=>{
 let b=false
 for(let i=0,j=r.length-1;i<r.length;j=i++){
  const a=r[i],c=r[j]
  if((a[1]>y)!==(c[1]>y)&&x<(c[0]-a[0])*(y-a[1])/(c[1]-a[1])+a[0])b=!b
 }
 return b
}
const bounds=water.map(r=>[Math.min(...r.map(p=>p[0])),Math.min(...r.map(p=>p[1])),Math.max(...r.map(p=>p[0])),Math.max(...r.map(p=>p[1]))])
export const isLake=(x,y)=>{
 let wet=false
 for(let i=0;i<bounds.length;i++){
  const v=bounds[i]
  if(x>=v[0]&&x<=v[2]&&y>=v[1]&&y<=v[3]&&contains(x,y,water[i]))wet=!wet
 }
 return wet
}
function overSpan(x,y){
 for(let i=0;i<spans.length;i++){
  const [u,v,s,t,w]=spans[i],dx=s-u,dy=t-v
  if(x<Math.min(u,s)-w||x>Math.max(u,s)+w||y<Math.min(t,v)-w||y>Math.max(t,v)+w)continue
  const f=((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)
  if(f>=0&&f<=1&&Math.hypot(x-u-f*dx,y-v-f*dy)<w-.12)return true
 }
 return false
}
export function garden(x,z){
 const [u,v]=pixel(x,z),g=rings.findIndex(r=>contains(u,v,r))
 if(g>=0)return g
 const p=crossing(u,v)
 return p?(v<1167?p[5]:p[6]):-1
}
export function room(h,x,z){
 const [a,b]=local(h,x,z),w=Math.abs(a)
 if(h.key==="yuan"&&w<h.width/2&&w>h.lines.at(-2)&&b<0&&b>-h.d)return true
 return (w<h.width/2&&b<h.deep/2&&b>(h.backWall?-h.d:-h.deep/2))||(h.front&&w<h.front[0]/2&&b>=h.deep/2&&b<h.d+h.front[1])||(h.rear&&w<h.rear[0]/2&&b<=-h.deep/2&&b>-h.d-h.rear[1])||false
}
export function height(h,x,z){
 const [a,b]=local(h,x,z),w=Math.abs(a)
 if(w<h.half+.7&&Math.abs(b)<h.d+.7)return h.platform
 if(b>0&&b<h.apron&&w<(h.terrace?h.terrace[0]/2:h.front?h.front[0]/2+.7:0))return h.platform
 if(b<0&&-b<h.after&&h.rear&&w<h.rear[0]/2+.7)return h.platform
 const r=b>0?b-h.apron:-b-h.after
 return r>=0&&r<h.step&&w<h.opening+.32?h.platform*(1-Math.floor(r/.355)/h.count):0
}
export function floorAt(x,z){
 const level=floor31(x,z);if(level!==0)return level
 const height30=bridgeFloor30(x,z);if(height30>0)return height30
 if(z< -500)return Math.max(0,westLevel(x,z))
 const d=ground25(x,z)
 if(d!=null&&d>0)return d
 for(const h of halls)if(Math.abs(x-h.pos[0])<32&&Math.abs(z-h.pos[1])<31){
  const q=height(h,x,z)
  if(q>0)return q
 }
 return rise39(x,z)
}
function wall(h,a,b){
 if(innerBlocked(h,a,b))return true
 const w=h.width*.5,x=Math.abs(a),z=h.deep*.5
 if(x>h.half+1.5||Math.abs(b)>Math.max(h.after,h.apron)+.6)return false
 if(h.key==='main'&&blockedByMainLeaves(h,x,b))return true
 if(Math.abs(x-w)<.32&&b>-(h.backWall?h.d:z)-.2&&b<z+.2)return true
 for(const s of [1,-1]){
  const wing=s>0?h.front:h.rear,u=b*s
  const end=s<0&&h.backWall?h.d:z
  if(wing){
   const k=wing[0]/2,len=h.d+wing[1]
   if(Math.abs(u-end)<.28&&x>k-.29&&x<w+.16)return true
   if(Math.abs(x-k)<.28&&u>z&&u<len)return true
   if(Math.abs(u-len)<.3&&x<k+.2&&x>k/(s>0?5:3)-.31)return true
   if(wing[2]&&Math.abs(u-len-wing[2])<.41&&[k,h.key==='jiu'?h.lines[3]:k/3].some(t=>Math.abs(x-t)<.37))return true
   }else if(h.key==='feng'&&s<0){
    if(Math.abs(u-end)<.32&&x<w+.18&&Math.abs(x-4)>1.22)return true
  }else if(!(h.key==="yuan" &&s<0&&x>h.lines.at(-2))&&Math.abs(u-end)<.32&&x<w+.18&&x>h.opening-.12)return true
  if((Math.abs(u-h.d)<.47||Math.abs(u-end)<.41)&&h.lines.some(v=>Math.hypot(a-v,Math.min(Math.abs(u-h.d),Math.abs(u-end)))<.44))return true
 }
 if(h.side&&Math.abs(x-h.half)<.5&&[h.d,z,z/3].some(v=>Math.hypot(x-h.half,Math.abs(b)-v)<.46))return true
 return false
}
export function can(x,z,from=-1){
 if(block31(x,z)||bridgeBlock30(x,z)||wallBlock30(x,z)||roomBlock30(x,z)||plantBlock30(x,z))return false
 const [u,v]=pixel(x,z),g=garden(x,z)
 if(g<0)return false
 if(from!==-1&&g!==from){
  const p=crossing(u,v)
  if(!p||!(p[5]===g&&p[6]===from||p[6]===g&&p[5]===from))return false
 }
 if(z< -500&&westLevel(x,z)<0)return false
 const added=ground25(x,z)
 if(added===null||added<0)return false
 if(isLake(u,v)&&!overSpan(u,v)&&!(added>0)&&!onQuay31(x,z))return false
 for(const h of halls)if(Math.abs(x-h.pos[0])<28&&Math.abs(z-h.pos[1])<28&&wall(h,...local(h,x,z)))return false
 return true
}
export function sailing(x,z){
 const [u,v]=pixel(x,z)
 return u>=1290&&u<=2040&&v>=300&&v<=1180&&contains(u,v,water[0])&&isLake(u,v)&&!overSpan(u,v)
}
export const walk=(p,dx,dz,voyage=false,clear28=null)=>{
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.106))
 let id=garden(p.x,p.z)
 for(let i=0;i<n;i++){
  for(let axis of ['x','z']){
   const x=p.x+(axis==='x'?dx/n:0),z=p.z+(axis==='z'?dz/n:0)
   if((!clear28||clear28(x,z))&&(can(x,z,id)||voyage&&sailing(x,z))&&Math.abs(floorAt(x,z)-floorAt(p.x,p.z))<.225){p.x=x;p.z=z;id=garden(x,z)}
  }
 }
}
export function nearest(x,z,g=-1){
 if(can(x,z,g))return [x,z]
 for(let k=1;k<=168;k++)for(let a=0;a<32;a++){
  const q=x+Math.cos(a*Math.PI/16)*k*.46,r=z+Math.sin(a*Math.PI/16)*k*.46
  if(can(q,r,g))return [q,r]
 }
 return null
}
export const coreKeys=['main','yuan','lake','peng','han']
export function viewFor(key,mode='front'){
 if(Object.hasOwn(visitWest,key)&&mode==='front')return westPose(key)
 const h=keyHall(key)
 let x,z,heading=0,pitch=0,fov=59,y=0
 if(h){
  const a=mode==='inside',bird=mode==='air',door=mode==='step'
  const far=({main:37,yuan:21,feng:24,jiu:21,peng:29,han:26})[key]
  const aim=a?-h.deep*.45:0
  const pt=world(h,bird?h.width*.64:0,a?h.deep*.30:door?h.apron+h.step+1.8:bird?far*1.23:far)
  const ground=nearest(...pt,garden(...h.pos))
  ;[x,z]=bird?pt:ground||world(h,0,h.apron+h.step+.9)
  const target=world(h,0,aim)
  y=bird?h.width*.79+8:floorAt(x,z)+1.62
  heading=Math.atan2(target[0]-x,z-target[1])
  pitch=a?.084:door?.097:Math.atan2((bird?h.column*.37:h.column*.87+h.platform)-y,Math.hypot(x-target[0],z-target[1]))
  fov=a?78:bird?47:door?68:key==='han'?64:58
 }else if(key==='lake'){
  const air=mode==='air'
  ;[x,z]=air?mXY([1653,1312]):nearest(...mXY([1384,783]),0)
  y=air?570:1.62;heading=air?.008:1.554;pitch=air?-.883:-.059;fov=air?54:62
 }else{
  const p=Array.isArray(key)?key:landSites[key]
  if(!p)return null
  const v=nearest(...mXY(p));if(!v)return null
  ;[x,z]=v;y=mode==='air'?82:floorAt(x,z)+1.62;pitch=mode==='air'?-1.13:-.1
 }
 return {x,z,y,heading,pitch,fov,key,mode}
}
// Exact strip partition in map coordinates. Rendering and movement use the
// same even-odd loops, including the small islands and inlets.
function strips(){
 const events=new Map(),segments=[],pieces=[]
 function at(y){if(!events.has(y))events.set(y,[]);return events.get(y)}
 for(const [k,rs] of [rings,water].entries())for(const ring of rs){
  for(let i=0;i<ring.length;i++){
   let a=ring[i],b=ring[(i+1)%ring.length]
   if(b[1]===a[1])continue
   if(b[1]<a[1])[a,b]=[b,a]
   const q={a,b,k,id:segments.length,slope:(b[0]-a[0])/(b[1]-a[1])}
   at(a[1]).push(q);at(b[1]).push(q);segments.push(q)
  }
 }
 const E=[...events.keys()].sort((a,b)=>a-b),open=new Set(),last=new Map()
 const X=(l,t)=>l.a[0]+(t-l.a[1])*l.slope
 for(let i=0;i<E.length-1;i++){
  const y=E[i],end=E[i+1],t=(y+end)*.5
  for(const m of events.get(y))if(m.a[1]===y)open.add(m);else open.delete(m)
  const row=[...open].sort((l,r)=>X(l,t)-X(r,t))
  let land=false,wet=false
  for(let j=0;j<row.length-1;j++){
   const a=row[j],b=row[j+1]
   if(a.k)wet=!wet;else land=!land
   if(!land||X(b,t)-X(a,t)<1e-5)continue
   let k=a.id*100000+b.id+(wet?1e10:0),v=last.get(k)
   if(v&&v[3]===y)v[3]=end
   else {v=[a,b,y,end,wet];pieces.push(v);last.set(k,v)}
  }
 }
 return pieces.map(([a,b,y,z,k])=>[k,[[X(a,y),y],[X(a,z),z],[X(b,z),z],[X(b,y),y]]])
}
const plane=(B,c,r,y)=>B.quad(c,...r.map(q=>{const [x,z]=mXY(q);return[x,y,z]}))
const tex=(im,scale=1)=>{
 if(!im)return null
 const t=new T.Texture(im);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(scale);t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t
}
export const layerWaterY=-.23
export function buildEstate(images={},gpu=false,defer=false){
 const root=new T.Group(),land=batch(),pool=batch(),drawing=batch(),wet={value:0}
 const material=(map,repeat=1,color=0xffffff)=>new T.MeshStandardMaterial({map:tex(map,repeat),side:T.DoubleSide,vertexColors:true,color,roughness:.9})
 const clay=material(images.marble,1.2),wood=material(),tile=material()
 const mats={stone:clay,wood,tile}
 const light19=lakeLight19(water,mXY,layerWaterY)
 for(const [isWet,r] of strips())if(!light19(isWet?pool:land,isWet,r))plane(isWet?pool:land,isWet?'#407471':'#bace8e',r,isWet?layerWaterY:0)
 const ground=material(turf(images.earth),.72)
 const gr=land.finish(root,ground,'图面陆地')
 gr.castShadow=false
 maskGrass26(gr)
 // Only the registered ground is needed behind the initial western court.
 // Keep one continuous root and attach the rest before leaving that district.
 let sheet=null,lowSheet=null
 // While inspecting the whole garden, avoid building unseen furnishings,
 // trees, facades and column geometry. Bring in the same lower layers once.
 function plate(){
 if(sheet)return sheet
 relief39(root,ground)
 const seam=batch()
 for(const [u,v,x,y] of portals){
  const dx=x-u,dz=y-v,L=Math.hypot(dx,dz),a=-dz*4.25/L,b=dx*4.25/L
  plane(seam,'#aab881',[[u+a,v+b],[x+a,y+b],[x-a,y-b],[u-a,v-b]],.004)
 }
 seam.finish(root,ground,'园门过渡 · 位置推读').castShadow=false
 const sea=gpu?new T.ShaderMaterial({side:T.DoubleSide,uniforms:{banks39:{value:banks39(water,ground)},time:wet,mirrorOn:{value:0},mirrorVP:{value:new T.Matrix4()},mirrorMap:{value:null}},vertexShader:`
 varying vec3 wpos;
 varying float localTint;
 varying vec2 waveOrigin;
 attribute vec3 color;
 void main(){waveOrigin=position.xz;localTint=color.g/.17465;wpos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wpos,1.);}
 `,fragmentShader:`
 varying vec3 wpos;
 varying float localTint;
 varying vec2 waveOrigin;
 uniform float time;
 ${field}
 uniform float mirrorOn;
 uniform sampler2D mirrorMap;
 uniform mat4 mirrorVP;
 void main(){
  vec3 v=normalize(cameraPosition-wpos);
  float d=distance(cameraPosition,wpos);
  vec2 p=waveOrigin;
  p+=vec2(.51*sin(.39*p.y+.17*p.x)+.65*sin(.125*p.x),.24*sin(.58*p.x+.11*p.y)+.47*sin(.133*p.y));
  float t=time*1.13;
  float a=sin(1.69*p.x+.48*p.y+t)+.54*sin(.34*p.x+4.08*p.y+1.39*t)+.19*sin(13.12*p.x+5.52*p.y-2.1*t);
  float b=sin(2.23*p.y+.33*p.x-.9*t)+.52*sin(4.81*p.x-3.76*p.y+.67*t)+.27*sin(14.79*p.y-6.13*p.x+1.87*t);
  float mask=1.-smoothstep(.13,1.,length(fwidth(waveOrigin)));
  vec3 n=normalize(vec3(a*mask,.1*d+13.,b*mask)),r=reflect(-v,n);
  float f=pow(1.-clamp(dot(v,n),0.,1.),4.4);
  float sun=pow(max(dot(r,normalize(vec3(-.7,.57,.3))),0.),280.);
  vec3 c=mix(vec3(.042,.139,.132)*max(.36,localTint),vec3(.45,.65,.74),.12+.78*f)+sun*.85;
  ${water39}
  if(mirrorOn>.5){
   vec4 pos=mirrorVP*vec4(wpos,1.);
   vec2 uv=.5+.5*pos.xy/max(.001,pos.w);
   float ripple=(a*.004+b*.007+.005*sin(.76*p.y+.2*p.x+t))*(.25+.75*mask);
   uv+=vec2(.003*b,ripple);
   vec3 mir=texture2D(mirrorMap,clamp(uv,.002,.998)).rgb;
   float edge=smoothstep(0.,.045,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
   c=mix(c,mir*vec3(.65,.86,.83),edge*(.35+.53*f));
  }
  c=mix(c,vec3(.64,.739,.78),min(.75,d*.00035));gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`}):material()
 const pond=pool.finish(root,sea,'水面与岛岸')
 if(!gpu){pond.userData.softColor='#badfda';pond.userData.parkWater19=true}
 pond.castShadow=false
 const wall=batch()
 for(const r of water)for(let i=0;i<r.length;i++){
  const a=mXY(r[i]),b=mXY(r[(i+1)%r.length])
  if(seam16(r[i],r[(i+1)%r.length]))continue
  if(garden(...a)<0)continue
  wall.quad('#918367',[a[0],0,a[1]],[b[0],0,b[1]],[b[0],-.255,b[1]],[a[0],-.255,a[1]])
 }
 wall.finish(root,material(),'水岸示意')
 const surfaceGroups=[]
 for(let [u,v,x,y,w,tag] of spans){
  if(/^圆九[1-5]$/.test(tag))continue
  surfaceGroups.push([drawing.tri25(),{bridge:tag}])
  const dx=x-u,dz=y-v,q=Math.hypot(dx,dz),a=-dz*w/q,b=dx*w/q
  plane(drawing,'#c8b590',[[u+a,v+b],[x+a,y+b],[x-a,y-b],[u-a,v-b]],.047)
 }
 for(const [j,all] of roofs.entries())for(const [i,ring] of all.entries()){
  if(j===0&&replaced31.has(i))continue
  if(additions.some(h=>h.base[0]===j&&h.base[1]===i))continue
  if(halls.some(h=>h.base&&h.base[0]===j&&h.base[1]===i))continue
  if(j===1&&ring.some(p=>gardensWest.some(f=>Math.hypot(p[0]-f.p[0],p[1]-f.p[1])<39)))continue
  surfaceGroups.push([drawing.tri25(),{garden:j,roof:i}])
  const R=ring.map(p=>new T.Vector2(...mXY(p)))
  for(const [k,l,n] of T.ShapeUtils.triangulateShape(R,[])){
   const a=[k,n,l].map(m=>drawing.point([R[m].x,.035,R[m].y],'#c5ac89'))
   drawing.face(...a)
  }
  for(let n=0;n<R.length;n++){
   const a=R[n],b=R[(n+1)%R.length]
   drawing.bar('#926a3d',[a.x,.056,a.y],[b.x,.056,b.y],.055,4)
  }
 }
 const flat=drawing.finish(root,material(images.tiles,.7),'建筑投影和桥位标示')
 flat.castShadow=false;flat.userData.surface25=surfaceGroups

 sheet={flat}
 return sheet
 }
 function distant(){
   plate()
   if(lowSheet)return
   const B=batch(),ranges=[]
   for(const t of [...halls,...additions]){
    if(!t.base)continue
    const [garden,roof]=t.base
    const ring=roofs[garden][roof].map(p=>new T.Vector2(...mXY(p)))
    ranges.push([B.tri25(),{garden,roof}])
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(ring,[]))B.face(...[a,c,b].map(k=>B.point([ring[k].x,.035,ring[k].y],'#826443')))
   }
   lowSheet=B.finish(root,material(),'远景 · 模型所在图斑')
   if(lowSheet){lowSheet.userData.surface25=ranges;lowSheet.castShadow=false}
 }
 if(defer)return {root,wet,expand,distant}
 return expand()
 function expand(){
 const {flat}=plate()
 if(lowSheet){root.remove(lowSheet);freeBranch(lowSheet);lowSheet=null}
 // A removable reading of plates 1, 3 and 32. Only clumps visible in those
 // pictures; no planting is inferred for blank land or Hanjing Tang.
 const context=new T.Group();root.add(context)
 context.name='画册林影与庭院示意'
 if(typeof document!=='undefined'&&!images.noTrees){
  const groves=[]
  // Exclude the ceremonial aprons and water even where a walkable bridge
  // crosses it. This is a display mask, not a survey of the original paving.
  const dry=(x,z)=>{
   const [a,b]=local(keyHall('main'),x,z),[c,d]=local(keyHall('han'),x,z)
   if(Math.abs(a)<=21.4&&b>=6&&b<=40)return false
   if(Math.abs(c)<=13.48&&(d>=5&&d<=31.9||d>=-23&&d<=-4))return false
   return !isLake(...pixel(x,z))&&can(x,z)
  }
  const treeAt=(u,v,height,form,plate)=>{
   const [x,z]=mXY([u,v])
   if(atWing31(x,z,1.9)||!dry(x,z)||isLake(u,v)||floorAt(x,z)>0||roofs.flat().some(r=>contains(u,v,r)))return
   groves.push({x,z,y:floorAt(x,z),height,form,plate})
  }
  for(const [key,x,z,h] of [
    ['main',-25,-13,9],['main',23,-16,12],['main',25,-10,10],['main',29,-11,9],
    ['main',24,19,10],['main',26,15,12],['main',26,23,8],['main',-29,24,11],['main',-27,28,9],['main',23,31,11],
    ['yuan',-16,11,10],['yuan',16,9,11],['yuan',19,11,9],['yuan',21,15,10],['yuan',26,10,11],['yuan',-28,-6,13],['yuan',-24,-5,11],
    ['jiu',-22,-9,11],['jiu',-18,-16,13],['jiu',-13,-15,11],['jiu',16,-13,10],['jiu',22,-12,14],['jiu',27,-14,11],['jiu',31,-16,9],
    ['feng',-19,-7,9],['feng',19,7,10],['feng',26,8,11]
  ])treeAt(...pixel(...world(keyHall(key),x,z)),h,key==='main'&&z<0?1:0,key==='main'?1:3)
  for(const q of [[1602,742,12],[1604,748,8],[1610,738,10],[1618,741,8],[1641,767,9],[1644,770,7],[1690,775,9],[1694,782,8],[1692,781,7],[1685,798,5],[1643,790,5],[1718,774,9],[1722,776,10],[1728,772,9],[1734,782,8],[1731,790,6]])treeAt(...q,q[0]<1620?1:q[0]>=1690&&q[1]>772?2:0,32)
  // 1744 plates indicate groups, not measured trees. Keep court axes clear.
  context.userData.canopy={inferred:true,clumps:groves}
  growClumps(context,groves,ground,floorAt,dry)
  context.traverse(m=>{if(m.isMesh&&m.name.endsWith("四十景 3（推拟）"))m.userData.id30="JV10"})
 }
 const court=batch()
 const matRect=(...a)=>shadeApron(court,...a)
 const palace=keyHall('main')
 matRect(palace,-21.4,21.4,6,40,'#eddfcf')
 matRect(palace,-2.64,2.64,22.1,40,'#fffbea',.029)
 const han=keyHall('han')
 matRect(han,-13.48,13.48,5,31.9,'#e4d8c6')
 matRect(han,-13.48,13.48,-23,-4,'#e4d8c6')
 matRect(keyHall('feng'),-10.1,10.1,-22.7,40.7,'#e4d8c6')
 matRect(keyHall('peng'),-8,8,8.5,25.1,'#e5d8bc')
 court.finish(context,material(aggregate(images.tiles),1),'庭院边界读图')
 
 // Load low-detail halls at their first actual visibility range. Keep the
 // full in-memory estate for data probes and offline geometry validation.
 const models=halls.map(h=>({h,g:null,hi:null}))
 function mount32(m){
  m.g=makeHall(m.h,false,mats)
  root.add(m.g)
 }
 if(!images.stream32)models.forEach(mount32)
 let current=''
 function lod(x,z,onlyBase=false,fast=false,compact=false,panorama=false){
  let nearest=null,limit=32
  if(compact&&!fast)for(const m of models){
   const d=Math.hypot(x-m.h.pos[0],z-m.h.pos[1])
   if(d<limit){nearest=m;limit=d}
  }
  context.visible=!onlyBase&&halls.some(h=>Math.hypot(x-h.pos[0],z-h.pos[1])<245)
  let tag=''
  for(const m of models){
   const d=Math.hypot(x-m.h.pos[0],z-m.h.pos[1])
   const hi=compact?m===nearest:d<(m.h.key==='peng'?88:52)&&!fast
   // A direct jump into a hall can start at full detail. Defer its travel
   // mesh until the first switch out, before retiring the detailed mesh.
   if(!m.g&&(panorama||!hi&&d<(m.h.key==='peng'?462:280)))mount32(m)
   if(!m.g&&!m.hi&&!hi)continue
   if(hi&&!m.hi){m.hi=makeHall(m.h,true,mats);root.add(m.hi)}
   if(m.hi&&(d>102||compact&&(fast||d>41))){
    root.remove(m.hi)
    m.hi.traverse(o=>{if(o.userData.hallFinish)o.material?.dispose()})
    freeBranch(m.hi,false)
    m.hi=null
   }
   if(m.hi)m.hi.visible=hi&&d<240
   if(m.g)m.g.visible=!hi&&d<280
   if(hi)tag+=m.h.key
   for(const o of [m.g,m.hi])if(o)for(let i=1;i<o.children.length;i++)o.children[i].visible=!onlyBase
  }
  tag+=onlyBase?'P':'H'
  if(current===tag)return false
  current=tag;return true
 }
 return {root,lod,wet,flat,models}
 }
}
