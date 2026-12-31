// A switchable sketch above the existing map, never a navigation/collision layer.
// (garden,roof) is exactly the pair used by parkLand's flat overlay.
import * as T from 'three'
import {zone31,replaced31} from './island31.js'
import {roofs} from './folioData.js'
import {halls,local,mXY} from './imperialPlan.js'
import {additions} from './registry25.js'
import {gardensWest} from './links12.js'
import {batch} from './woodHall.js'

const known=[...halls,...additions]
const guards=[
 ...halls.map(h=>[h,Math.max(h.half+2,(h.terrace?.[0]||0)/2+.6),-h.after-1.55,h.apron+h.step+1]),
 ...additions.map(h=>[h,h.width/2+.95,h.key==='xing'?-9:-h.deep/2-1,h.deep/2+({qin:5,lou:2,shang:3,xing:2})[h.key]]),
 [gardensWest[0],44,-28,28],[gardensWest[1],42,-39,45]
]
const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
const distance=(p,a,b)=>{
 const x=b.x-a.x,y=b.y-a.y,s=(p.x-a.x)*x+(p.y-a.y)*y
 const k=Math.max(0,Math.min(1,s/(x*x+y*y||1)))
 return Math.hypot(p.x-a.x-k*x,p.y-a.y-k*y)
}
function near(P,x,z,pad){
 let inRing=false
 for(let i=0,l=P.length-1;i<P.length;l=i++){
  const a=P[l],b=P[i]
  if((a.y>z)!==(b.y>z)&&x<(b.x-a.x)*(z-a.y)/(b.y-a.y)+a.x)inRing=!inRing
  if(pad&&distance({x,y:z},a,b)<pad)return true
 }
 return inRing
}
// Include edge crossings and complete containment, not only vertices in a box.
function conflict(Q,[h,w,lo,hi]){
 const P=Q.map(v=>new T.Vector2(...local(h,v.x,v.y)))
 for(let i=0;i<P.length;i++){
  const a=P[i],b=P[(i+1)%P.length]
  if(Math.abs(a.x)<=w&&a.y>=lo&&a.y<=hi)return true
  for(const x of [-w,w]){
   if((a.x>x)!==(b.x>x)){const y=a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x);if(y>=lo&&y<=hi)return true}
  }
  for(const y of [lo,hi]){
   if((a.y>y)!==(b.y>y)&&Math.abs(a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y))<=w)return true
  }
 }
 return near(P,0,0,0)
}
function clip(P,signed){
 const out=[]
 for(let i=0,l=P.length-1;i<P.length;l=i++){
  const a=P[l],b=P[i],u=signed(a),v=signed(b)
  if((u>=0)!==(v>=0))out.push(a.clone().lerp(b,u/(u-v)))
  if(v>=0)out.push(b)
 }
 return out
}
// Eaves joined by inward turns form a chain. On its inside the
// greatest signed setback wins. Other chains meet it at ridges.
// Only accept a decomposition that recovers the digitised footprint.
function roofRegions(P,planes,turns,area){
 const n=P.length
 const groups=[]
 for(let i=0;i<n;i++){
  if(turns.includes((i+n-1)%n))continue
  const group=[i]
  let k=i
  while(turns.includes(k)){
   k=(k+1)%n
   group.push(k)
  }
  if(P.some(p=>group.every(j=>planes[j](p)<-1e-7)))return null
  groups.push(group)
 }
 const {min:a,max:b}=new T.Box2().setFromPoints(P)
 let parts=[{ring:[a,new T.Vector2(b.x,a.y),b,new T.Vector2(a.x,b.y)],active:[]}]
 // Clip against the exterior sides before splitting at the valleys.
 for(const group of groups.sort((a,b)=>a.length-b.length)){
  const next=[]
  for(const {ring,active} of parts)for(const i of group){
   let region=clip(ring,planes[i])
   for(const j of group)if(j!==i)region=clip(region,p=>planes[i](p)-planes[j](p))
   if(region.length>=3&&T.ShapeUtils.area(region)>1e-8)next.push({ring:region,active:[...active,i]})
  }
  parts=next
 }
 const total=parts.reduce((s,t)=>s+T.ShapeUtils.area(t.ring),0)
 if(Math.abs(total-area)>1e-6)return null
 for(const {ring} of parts)for(const [i,p] of ring.entries()){
  if(!near(P,p.x,p.y,1e-6))return null
  const q=ring[(i+1)%ring.length]
  if(!near(P,(p.x+q.x)/2,(p.y+q.y)/2,1e-6))return null
 }
 return parts
}
function mass(B,P,area,tri){
 const n=P.length,edges=P.map((a,i)=>[a,P[(i+1)%n]])
 const convex=edges.every(([a,b],i)=>cross(a,b,P[(i+2)%n])>1e-6)
 const scale=2*area/edges.reduce((t,[a,b])=>t+a.distanceTo(b),0)
 const H=Math.min(6.1,2.02+.304*scale),cap=Math.min(4.35,1.05+.28*scale)
 // Vary only the display material. These are deliberately anonymous silhouettes.
 const cool=Math.sin(.069*P[0].x+.048*P[0].y)
 const accent='#596968',tile=cool>.3?'#516970':cool<-.5?'#637476':'#55656a'
 const rim='#3b5057',shadow='#674335',body=cool<0?'#d6c4a3':'#e3d6b8',stone='#ac9e89'
 const point=(v,y,c,k=1,u=0,t=0)=>B.point([v.x,y,v.y],c,k,u,t)
 const height=d=>H+cap*(1-Math.exp(-.54*Math.max(0,d)/cap))
 // Keep the eave exactly on the digitized ring. Inset the anonymous core
 // only if the polygon is convex (otherwise scaling could cross a return).
 const center=P.reduce((a,b)=>a.add(b),new T.Vector2()).multiplyScalar(1/n)
 const core=convex?P.map(v=>v.clone().lerp(center,Math.min(.096,.48/Math.max(1,...P.map(r=>r.distanceTo(center)))))):P
 for(let i=0;i<n;i++){
  const j=(i+1)%n,a=P[i],b=P[j],c=core[i],d=core[j]
  function strip(l,u,col,low=1,high=1,A=c,D=d,E=c,F=d){
   // Use whole repetitions per edge to keep the two corner posts aligned.
   const wall=col===body
   const run=wall?Math.max(1,Math.round(A.distanceTo(D)/3.62)):Math.round(A.distanceTo(D)/.42)
   const base=wall?1:col===stone?3:col===shadow?5:7
   B.face(point(A,l,col,low,0,base),point(E,u,col,high,0,base+1),point(F,u,col,high,run,base+1),point(D,l,col,low,run,base))
  }
  strip(.038,.24,stone,.52,.88)
  strip(.24,.345,shadow)
  strip(.345,H-.375,body,.78,.56)
  strip(H-.375,H-.196,shadow,.83,.59)
  if(convex)strip(H-.196,H-.124,shadow,.61,.81,c,d,a,b)
  strip(convex?H-.124:H-.196,H-.047,rim,.8,1,a,b,a,b)
  strip(H-.047,H,accent,1,1,a,b,a,b)
 }
 function slope(V,D,c,k,axis){
  const ids=V.map((v,i)=>point(v,height(D[i]),c,k+.12*Math.min(1,D[i]/3),v.dot(axis),-1-D[i]))
  for(let i=2;i<ids.length;i++)if(Math.abs(cross(V[0],V[i-1],V[i]))>1e-7)B.face(ids[0],ids[i],ids[i-1])
 }
 // When the only return is a single inside corner, the two eaves
 // meeting there form a valley. Split on equal perpendicular distance,
 // keeping the greater distance on either side. All other eaves must
 // bound the entire footprint, otherwise use the sampled roof below.
 const planes=edges.map(([a,b])=>{const len=a.distanceTo(b);return p=>cross(a,b,p)/len})
 const returns=convex?[]:planes.flatMap((f,i)=>f(P[(i+2)%n]) < -1e-6?[i]:[])
 const first=returns[0]??-1,second=(first+1)%n
 const valley=returns.length===1&&planes.every((f,i)=>
  i===first||i===second||P.every(p=>f(p)>=-1e-7))
 const regions=returns.length>1?roofRegions(P,planes,returns,area):null
 if(convex||valley||regions){
  const edgeBand=Math.min(.43,scale*.18)
  function pitch(region,active){
   for(const i of active){
    const f=planes[i]
    const axis=edges[i][1].clone().sub(edges[i][0]).normalize()
    let cell=region
    for(const j of active){
     if(j!==i)cell=clip(cell,p=>planes[j](p)-f(p))
    }
    for(const sign of [-1,1]){
     const facet=clip(cell,p=>sign*(f(p)-edgeBand))
     if(facet.length>=3)slope(facet,facet.map(f),sign<0?accent:tile,sign<0?.84:.93,axis)
    }
   }
  }
  const all=planes.map((_,i)=>i)
  if(regions){
   for(const {ring,active} of regions)pitch(ring,active)
  }else if(valley){
   const divide=p=>planes[first](p)-planes[second](p)
   pitch(clip(P,divide),all.filter(i=>i!==second))
   pitch(clip(P,p=>-divide(p)),all.filter(i=>i!==first))
  }else pitch(P,all)
 }else{
  // A complex ring can represent joined roofs. No assumed single ridge,
  // courtyard, or rectangle. Sample a continuous boundary-distance field.
  // Split the longest edges first. Every shared edge receives identical
  // samples from both sides. Avoid a false spike on every initial ear.
  const limit=Math.max(2.15,Math.min(5,scale*.36))**2
  // Project the tile courses onto the local eave, not a fixed global
  // direction. Parallel opposite edges share the sign of the texture.
  const bearings=edges.map(([a,b])=>{
   const axis=b.clone().sub(a).normalize()
   return axis.x<0||axis.x===0&&axis.y<0?axis.negate():axis
  })
  // Interpolate each finite eave's distance over the sample triangle.
  // The lower envelope splits a tile run where two eaves exchange priority.
  // Adjacent triangles agree on the split because they share endpoint values.
  const distances=new Map()
  function depths(p){
   if(!distances.has(p))distances.set(p,edges.map(([a,b])=>Math.round(distance(p,a,b)*1e7)/1e7))
   return distances.get(p)
  }
  // Merge sub-millimetre slivers before Float32 upload. Reuse the same
  // position and depth across both sides of the cut, keeping UVs separate.
  const nodes=new Map(),faces=[],boundary=new Map()
  let serial=0
  function weld(p,d){
   const x=Math.floor(p.x*1000),z=Math.floor(p.y*1000)
   for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
    const bucket=nodes.get(i*1e7+j)
    if(bucket)for(const q of bucket)if(q.p.distanceToSquared(p)<1e-6)return q
   }
   const key=x*1e7+z,q={p,d,id:serial++}
   if(!nodes.has(key))nodes.set(key,[])
   nodes.get(key).push(q)
   return q
  }
  const pair=(a,b)=>Math.min(a.id,b.id)*1e6+Math.max(a.id,b.id)
  function record(v,i){
   const face={v,i}
   faces.push(face)
   for(let k=0;k<3;k++){
    const key=pair(v[k],v[(k+1)%3])
    if(!boundary.delete(key))boundary.set(key,face)
   }
  }
  function emit(V,D,i){
   const v=V.map((p,k)=>weld(p,D[k]))
   for(let k=2;k<v.length;k++)if(Math.abs(cross(v[0].p,v[k-1].p,v[k].p))>1e-7)
    record([v[0],v[k-1],v[k]],i)
  }
  // A nearly flat cell can leave an extra vertex on one side only.
  // Split the opposing face on that vertex to close the T-junction.
  function vertex(q,i){
   // Same segment, same tile bearing and height. Keep distinct UVs at ridges.
   q.index??=new Map()
   if(!q.index.has(i))q.index.set(i,point(q.p,height(q.d),tile,.94+.12*Math.min(1,q.d/3),q.p.dot(bearings[i]),-1-q.d))
   return q.index.get(i)
  }
  function finish(){
   const links=new Map()
   for(const [key,{v}] of boundary){
    const k=v.findIndex((a,j)=>pair(a,v[(j+1)%3])===key)
    const a=v[k],b=v[(k+1)%3]
    for(const [p,q] of [[a,b],[b,a]]){
     if(!links.has(p))links.set(p,new Set())
     links.get(p).add(q)
    }
   }
   for(const {v,i} of faces){
    let split=false
    for(let k=0;k<3;k++){
     const a=v[k],b=v[(k+1)%3],c=v[(k+2)%3]
     if(!boundary.has(pair(a,b)))continue
     const m=[...links.get(a)].find(q=>links.get(b).has(q)&&q!==c&&
      q.p.clone().sub(a.p).dot(q.p.clone().sub(b.p))<0&&distance(q.p,a.p,b.p)<.001)
     if(m){
      B.face(vertex(a,i),vertex(c,i),vertex(m,i))
      B.face(vertex(m,i),vertex(c,i),vertex(b,i))
      split=true
      break
     }
    }
    if(!split)B.face(vertex(v[0],i),vertex(v[2],i),vertex(v[1],i))
   }
  }
  const unit=[new T.Vector2(),new T.Vector2(1,0),new T.Vector2(0,1)]
  function courses(a,b,c){
   const A=depths(a),B=depths(b),C=depths(c)
   const da=Math.min(...A),db=Math.min(...B),dc=Math.min(...C)
   const candidates=[]
   for(let i=0;i<n;i++){
    if(A[i]===da&&B[i]===db&&C[i]===dc){
     emit([a,b,c],[da,db,dc],i)
     return
    }
    // A dominated plane cannot win in the interior. Coincident planes
    // at a shared endpoint belong to the first segment only.
    if(!A.some((v,j)=>j!==i&&v<=A[i]&&B[j]<=B[i]&&C[j]<=C[i]&&
     (j<i||v<A[i]||B[j]<B[i]||C[j]<C[i])))candidates.push(i)
   }
   for(const i of candidates){
    let region=unit
    for(const j of candidates){
     if(i===j)continue
     const x=A[j]-A[i],y=B[j]-B[i],z=C[j]-C[i]
     region=clip(region,p=>x*(1-p.x-p.y)+y*p.x+z*p.y)
     if(region.length<3)break
    }
    if(region.length<3)continue
    const verts=region.map(({x,y})=>new T.Vector2(a.x+(b.x-a.x)*x+(c.x-a.x)*y,
     a.y+(b.y-a.y)*x+(c.y-a.y)*y))
    const setback=region.map(({x,y})=>A[i]*(1-x-y)+B[i]*x+C[i]*y)
    emit(verts,setback,i)
   }
  }
  function patch(a,b,c,l=0){
   const X=a.distanceToSquared(b),Y=b.distanceToSquared(c),Z=c.distanceToSquared(a)
   if(l<12&&Math.max(X,Y,Z)>limit){
    if(Y>X&&Y>=Z)[a,b,c]=[b,c,a]
    else if(Z>X&&Z>Y)[a,b,c]=[c,a,b]
    const m=a.clone().lerp(b,.5)
    patch(a,m,c,l+1);patch(m,b,c,l+1);return
   }
   courses(a,b,c)
  }
  for(const [a,b,c] of tri)patch(P[a],P[b],P[c])
  finish()
 }
 return H+cap
}
export function sketch29(scene,camera33=null){
 const counts={total:0,shown:0,byGarden:[0,0,0],mapped:0,west:0,overlap:0,invalid:0,triangles:0}
 const tiles=new Map(),root=new T.Group()
 root.name='全园图面体量 · 未核实猜想';root.visible=false
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86})
 // UVs separate plinth, limewash and pitched surface. Fade small details
 // at distance. These anonymous footprints do not imply a known facade.
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 skin39;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   skin39=uv;`)
  shader.fragmentShader='varying vec2 skin39;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float reach=1.-smoothstep(.025,.15,max(fwidth(skin39.x),fwidth(skin39.y)));
   float bayWidth=fwidth(skin39.x);
   float lineWidth=max(.002,bayWidth*.45);
   if(skin39.y<-.5){
    float row=cos(skin39.y*20.);
    float flute=cos(skin39.x*26.);
    // Round tile cover with a lit left flank. Keep the low frequency
    // eave shade when the pitch becomes smaller than a screen pixel.
    float visibleTile=1.-smoothstep(.05,.118,bayWidth);
    float cover=smoothstep(.28,.99,flute);
    float lightTile=.27*cover-.21*sin(skin39.x*26.)-.12;
    float overlap=1.-smoothstep(-.98,-.64,row);
    diffuseColor.rgb*=1.+visibleTile*(lightTile-.075*overlap);
    float course=smoothstep(.24,.32,-skin39.y-1.);
    diffuseColor.rgb*=mix(vec3(.61,.67,.71),vec3(1.),course);
    diffuseColor.rgb*=(1.+reach*(.033*row-.12*flute))*(1.-.17*smoothstep(-2.,-1.,skin39.y));
   }else if(skin39.y>2.5){
    // Stone joints, recessed beams and tile ends stay on the original shell.
    float lift=fract(skin39.y);
    float nearBand=1.-smoothstep(.12,.46,bayWidth);
    if(skin39.y<4.5){
     float joint=abs(fract(skin39.x*.333333+.5)-.5);
     diffuseColor.rgb*=1.-.38*nearBand*(1.-smoothstep(.005,.013+lineWidth*.33,joint));
    }else{
     float rib=cos(6.2831853*skin39.x);
     diffuseColor.rgb*=.77+nearBand*(.17*rib+.22*smoothstep(.73,.92,lift));
    }
   }else if(skin39.y>.5){
    float lift=skin39.y-1.;
    // Sunken base and the diffuse occlusion below the eaves. No invented openings.
    float lime=.5+.5*sin(skin39.x*1.6+lift*14.+cos(skin39.x*3.+lift*8.));
    diffuseColor.rgb*=mix(vec3(.67,.63,.52),vec3(1.),smoothstep(.0,.29,lift+.04*lime));
    // Indicate timber bays only. One continuous wall and no implied doorways.
    float bay=abs(fract(skin39.x+.5)-.5);
    float post=1.-smoothstep(.024,.048,bay);
    float band=1.-smoothstep(.017,.031,abs(lift-.19));
    float frame=max(max(post,band),smoothstep(.81,.85,lift));
    float occlusion=(1.-smoothstep(.025,.095,bay))*.32;
    vec3 timber=vec3(.31,.119,.078)*(.78+.19*cos(skin39.x*66.)+.12*lift);
    float fade=1.-smoothstep(.045,.42,bayWidth);
    vec3 plaster=vec3(1.-occlusion);
    // Shallow mouldings and recessed spandrels, no arbitrary openings.
    float recess=smoothstep(.07,.084+lineWidth,bay)*(1.-smoothstep(.18,.199,lift));
    float relief=smoothstep(.069,.08+lineWidth,bay)*(1.-smoothstep(.094,.11+lineWidth,bay));
    plaster*=mix(vec3(1.),vec3(.52,.31,.19),recess);
    plaster*=1.-relief*.19;
    float bracket=(1.-smoothstep(.078,.09+lineWidth,bay))*smoothstep(.7,.78,lift);
    frame=max(frame,bracket);
    timber*=1.+.38*(1.-smoothstep(.002,.012+lineWidth,abs(bay-.022)));
    vec3 surface=mix(plaster,timber,frame);
    float lintel=smoothstep(.83,.86,lift)*(1.-smoothstep(.95,.98,lift));
    surface=mix(surface,vec3(.095,.16,.145),lintel);
    float bead=1.-smoothstep(.004,.017+lineWidth,abs(lift-.83));
    surface=mix(surface,vec3(.6,.38,.16),bead*.67);
    diffuseColor.rgb*=mix(vec3(1.),surface,fade);
    diffuseColor.rgb*=1.-.26*smoothstep(.78,1.,lift);
    diffuseColor.rgb*=mix(.74,1.,smoothstep(.0,.18,lift))*(1.-.57*smoothstep(.58,1.,lift));
    diffuseColor.rgb*=1.+reach*.033*sin(skin39.x*2.3+sin(lift*6.));
   }`)
 }
 for(const [j,all] of roofs.entries())for(const [i,ring] of all.entries()){
  counts.total++
  if(known.some(h=>h.base?.[0]===j&&h.base[1]===i)){counts.mapped++;continue}
  if(j===1&&ring.some(p=>gardensWest.some(f=>Math.hypot(p[0]-f.p[0],p[1]-f.p[1])<39))){counts.west++;continue}
  const P=ring.map(p=>new T.Vector2(...mXY(p))).filter((a,k,A)=>!a.equals(A[(k+1)%A.length]))
  if(guards.some(g=>conflict(P,g))){counts.overlap++;continue}
  const A=T.ShapeUtils.area(P),area=Math.abs(A)
  if(A<0)P.reverse()
  const tri=T.ShapeUtils.triangulateShape(P,[])
  if(area<1e-6||!tri.length){counts.invalid++;continue}
  const box=new T.Box2().setFromPoints(P),c=box.getCenter(new T.Vector2())
  const key=Math.floor(c.x/172)+','+Math.floor(c.y/172)
  if(!tiles.has(key))tiles.set(key,{items:[],box:new T.Box2()})
  const t=tiles.get(key)
  t.items.push({refine:j===0&&replaced31.has(i),P,box,area,tri,garden:j,roof:i,hidden:false})
  t.box.union(box)
  counts.shown++;counts.byGarden[j]++
 }
 function mount33(t){
  // Compile one tile to completion before allocating buffers for the next.
  t.B=batch();t.ranges=[]
  for(const a of t.items){
   const start=t.B.tri25()
   t.ranges.push([start,{garden:a.garden,roof:a.roof,inferred:true}])
   a.max=mass(t.B,a.P,a.area,a.tri);a.start=start*3;a.end=t.B.tri25()*3;a.hidden=false
  }
  const mesh=t.B.finish(root,mat,'图上屋面 · 三维猜想')
  mesh.castShadow=false;mesh.userData.surface25=t.ranges
  mesh.geometry.computeBoundingSphere()
  t.mesh=mesh;t.original=mesh.geometry.index.array.slice()
  counts.triangles+=mesh.geometry.index.count/3
  delete t.B
 }
 function unmount33(t){
  if(!t.mesh)return
  counts.triangles-=t.mesh.geometry.index.count/3
  root.remove(t.mesh);t.mesh.geometry.dispose();t.mesh=null;t.original=null;t.ranges=null
 }
 const bounds33=new T.Box3(),frustum33=new T.Frustum(),vp33=new T.Matrix4()
 if(!camera33)for(const t of tiles.values())mount33(t)
 scene.add(root)
 const point=new T.Vector2()
 function update(p,air,enabled){
  let changed=root.visible!==!!enabled
  root.visible=!!enabled
  if(!enabled){
   if(changed&&camera33)for(const t of tiles.values())unmount33(t)
   return changed
  }
  if(camera33)frustum33.setFromProjectionMatrix(vp33.multiplyMatrices(camera33.projectionMatrix,camera33.matrixWorldInverse))
  const radius=air?Math.max(460,Math.min(2900,340+p.y*3.1)):260
  point.set(p.x,p.z)
  for(const t of tiles.values()){
   const range=t.box.distanceToPoint(point)
   let visible=range<radius
   if(camera33){
    // Include a margin beyond the screen to avoid churn at its edges.
    bounds33.min.set(t.box.min.x-12,-2,t.box.min.y-12)
    bounds33.max.set(t.box.max.x+12,16,t.box.max.y+12)
    visible=visible&&frustum33.intersectsBox(bounds33)
    if(!visible){
     if(t.mesh){unmount33(t);changed=true}
     continue
    }
    if(!t.mesh){mount33(t);changed=true}
   }
   if(t.mesh.visible!==visible){t.mesh.visible=visible;changed=true}
   if(!visible)continue
   // Only the part of the plan within reach of the local sun camera.
   const casts=range<83
   if(t.mesh.castShadow!==casts){t.mesh.castShadow=casts;changed=true}
   for(const a of t.items){
    const pad=a.hidden?2.8:2
    const hidden=(a.refine&&zone31(p))||(p.y??1.62)<a.max+1.6&&a.box.distanceToPoint(point)<pad&&near(a.P,p.x,p.z,pad)
    if(hidden===a.hidden)continue
    const ix=t.mesh.geometry.index
    // Keep face numbers stable for both CPU and WebGL pickers. Degenerate
    // triangles are ignored. Restore only this footprint on departure.
    if(hidden)ix.array.fill(ix.array[a.start],a.start,a.end)
    else ix.array.set(t.original.subarray(a.start,a.end),a.start)
    ix.needsUpdate=true;a.hidden=hidden;changed=true
   }
  }
  return changed
 }
 return {update,counts}
}
