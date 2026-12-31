import {rise39} from './relief39.js'
// 三园临水林影。所有分布、色泽、高度均为可关闭的环境示意。
// 不改变岸线、碰撞、高程、建筑投影或既有图咏植被的坐标。出处见 docs/28-园景.md。
import * as T from 'three'
import {atWing31,extra31} from './island31.js'
import {bridgeRecords30} from './bridges30.js'
import {batch} from './woodHall.js'
import {halls,local,mXY,pixel,world} from './imperialPlan.js'
import {additions} from './registry25.js'
import {rings,roofs} from './folioData.js'
import {spans} from './parkPoints.js'
import {water,floorAt} from './parkLand.js'
import {seam16} from './shore16.js'
import {tourLegs25} from './legs25.js'
import {gardensWest,portals} from './links12.js'

const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const {sin,cos,PI}=Math
// Index the original segments by row. This preserves the even-odd winding
// test (including islands) without scanning every polygon for every sample.
function winding(loops){
 const rows=new Map()
 for(const ring of loops)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [x,y]=ring[i],[u,v]=ring[j]
  if(y===v)continue
  const e=[x,y,(u-x)/(v-y),v]
  for(let r=Math.floor(Math.min(y,v)/8);r<=Math.floor(Math.max(y,v)/8);r++){
   if(!rows.has(r))rows.set(r,[])
   rows.get(r).push(e)
  }
 }
 return (x,y)=>{
  let hit=false
  const row=rows.get(Math.floor(y/8))
  if(row)for(const e of row)if((e[1]>y)!==(e[3]>y)&&x<e[0]+(y-e[1])*e[2])hit=!hit
  return hit
 }
}
export function distribution(old,withRelief=false){
 const r=random(17441028),wet=winding(water),park=rings.map(q=>winding([q]))
 const cells=new Map(),index=(x,y)=>Math.floor(x/16)*8192+Math.floor(y/16)
 function exclude(u,v,s,t,d){
  const x=s-u,y=t-v,k=1/Math.max(.001,x*x+y*y)
  const fn=(a,b)=>{
   const n=Math.min(1,Math.max(0,((a-u)*x+(b-v)*y)*k))
   return (a-u-n*x)**2+(b-v-n*y)**2<d*d
  }
  for(let i=Math.floor((Math.min(u,s)-d)/16);i<=Math.floor((Math.max(u,s)+d)/16);i++)
   for(let j=Math.floor((Math.min(v,t)-d)/16);j<=Math.floor((Math.max(v,t)+d)/16);j++){
    const key=i*8192+j
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(fn)
   }
 }
 for(const [a,b,c,d,w] of spans)exclude(a,b,c,d,w+4)
 for(const [a,b,c,d] of portals)exclude(a,b,c,d,7)
 for(const [,points] of tourLegs25)for(let i=1;i<points.length;i++)exclude(...points[i-1],...points[i],4)
 for(const q of roofs.flat()){
  const xx=q.map(p=>p[0]),yy=q.map(p=>p[1])
  // Conservative axis-aligned buffer even for a rotated roof projection.
  const l=Math.min(...xx),h=Math.max(...xx),v=Math.min(...yy),w=Math.max(...yy)
  exclude(l,(v+w)/2,h,(v+w)/2,(w-v)/2+5)
 }
 for(const {x,z} of old){const p=pixel(x,z);exclude(...p,...p,4)}
 for(const {p} of gardensWest)exclude(...p,...p,94)
 // Preserve both the west-bank viewpoint and the line of sight to the hall.
 exclude(1384,783,1671,765,13)
 const masks={main:[26,16,46],feng:[15,27,45],peng:[18,13,34],han:[19,29,38],
  qin:[24,23,40],lou:[18,24,26],xing:[16,14,23],shang:[20,17,26]}
 const axes=[...halls,...additions],out=[]
 const offsets=[[1,0],[0,1],[-1,0],[0,-1]]
 function plant(u,v,low,back){
  const blockers=cells.get(index(u,v))
  if(blockers?.some(fn=>fn(u,v))||wet(u,v)||!park.some(f=>f(u,v)))return
  const [x,z]=mXY([u,v])
  for(const h of axes){
   if(Math.abs(x-h.pos[0])>54||Math.abs(z-h.pos[1])>54)continue
   const [a,b]=local(h,x,z),[w,near,far]=masks[h.key]||[15,16,28]
   if(Math.abs(a)<w&&b>-near&&b<far)return
  }
  const h=low?.55+1.35*r():back?7+7*r():4.6+6*r()
  const foot=low?.36:h*.14
  if(offsets.some(([a,b])=>wet(u+a*foot,v+b*foot)))return
  const kind=low?3:back?(r()<.48?2:0):(r()<.47?1:0)
  out.push({x,z,h,kind,angle:r()*PI,aspect:.72+r()*.44,tone:.63+.48*r()})
  exclude(u,v,u,v,low?1.5:3.4)
 }
 // Use walked distance, not one tree per polyline vertex. A densely digitised
 // inlet does not thereby receive a denser forest. Ignore internal map seams.
 for(const ring of water){
  let offset=6*r()
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const a=ring[j],b=ring[i]
   if(seam16(a,b))continue
   const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)
   if(!length)continue
   const nx=-dy/length,ny=dx/length
   for(;offset<length;offset+=4+5*r()){
    const u=a[0]+dx*offset/length,v=a[1]+dy*offset/length
    const l=wet(u+.28*nx,v+.28*ny)
    if(l===wet(u-.28*nx,v-.28*ny))continue
    const dry=l?-1:1
    const density=.58+.28*sin(.066*u+.028*v)+.24*sin(.077*v-.012*u)
    const at=(d,low,back)=>plant(u+nx*d*dry,v+ny*d*dry,low,back)
    if(r()<density)at(2.5+r()*7,false,false)
    if(r()<density*.82)at(12+r()*17,false,true)
    if(r()<density*.92)at(1.2+r()*2.4,true,false)
   }
   offset-=length
  }
 }
 // The 1744 text describes the open court in contrast to woods beyond.
 // Only suggest a peripheral screen on either side. Do not plant the
 // approach, build a wall, or infer an avenue along the whole garden edge.
 const main=halls.find(h=>h.key==='main')
 for(let i=0;i<210;i++){
  const d=27+76*r(),a=d>54?13+17*r():28+38*r()
  const q=pixel(...world(main,i%2?-a:a,d))
  plant(...q,i%5===0,true)
 }
 // Keep the walks and old placements deterministic. Sample the wooded slopes
 // separately after the shoreline sequence, with occasional low undergrowth.
 if(withRelief){
  for(const [u,v,w,d] of [[646,990,154,104],[869,970,83,32]]){
   for(let i=0;i<420;i++){
    const a=u+w*r(),b=v+d*r()
    if(rise39(...mXY([a,b]))>.04)plant(a,b,r()<.38,r()<.46)
   }
  }
  // Irregular pockets of low growth on the dry side of the angular inlets.
  // Reuse the same route, footprint, garden and water exclusions as tall trees.
  for(const ring of water)for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length]
   if(Math.max(a[0],b[0])<635||Math.min(a[0],b[0])>897||
      Math.max(a[1],b[1])<1076||Math.min(a[1],b[1])>1225||seam16(a,b))continue
   const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
   for(let j=r()*4;j<len;j+=1.8+r()*3.1){
    const u=a[0]+dx*j/len,v=a[1]+dz*j/len
    if(u<635||u>897||v<1076||v>1225)continue
    const nx=-dz/len,nz=dx/len
    const side=wet(u+nx*.2,v+nz*.2)?-1:1
    const d=side*(.96+2.1*r())
    plant(u+nx*d,v+nz*d,true,false)
    if(sin(.105*u+.072*v)>.1){
     plant(u+nx*d*2.6,v+nz*d*2.6,true,false)
     if(r()<.52)plant(u+nx*side*8,v+nz*side*8,false,false)
    }
   }
  }
  // A few uneven groves along the foot of the slopes, keeping the
  // framed view across the pond and the walking approaches clear.
  for(const [u,v,len,depth] of [[653,1116,35,27],[680,1096,17,13],[739,1088,23,10],
    [757,1091,14,21],[815,1057,42,19],[855,1066,12,14],[753,1125,9,9]]){
   for(let i=0;i<12;i++){
    const a=u+(r()-.5)*len,b=v+(r()-.5)*depth
    if(a>695&&a<730&&b>1100)continue
    plant(a,b,i%4===0,i%3===0)
    for(let j=0;j<5;j++){
     const angle=r()*2*PI,d=3+r()*4
     plant(a+cos(angle)*d,b+sin(angle)*d,true,false)
    }
   }
  }
  return out.filter(t=>{
   if(t.kind!==3){
    const [a,b]=pixel(t.x,t.z)
    if(b>1121&&b<1174&&Math.abs(a-726-.323*(b-1172))<.19*(1172-b)+.55*t.h)return false
   }
   return dryRoot39(t,wet)&&floorAt(t.x,t.z)===rise39(t.x,t.z)
  })
 }
 // V39 sample in model space after placement to preserve the seeded sequence.
 // Generic bank plants belong on the base ground only, never on steps or paved platforms.
 return out.filter(tree=>dryRoot39(tree,wet)&&floorAt(tree.x,tree.z)===0)
}
export function dryRoot39({x,z,h,kind},wet){
 const radius=kind===3?.25:h*.12
 for(let i=0;i<12;i++){
  const a=i*PI/6
  if(wet(...pixel(x+cos(a)*radius,z+sin(a)*radius)))return false
 }
 return true
}

// A single cutout atlas for all patches. Tapering forks grow from a common
// root, with separate sprays and trailing branches. No solid crown spheres.
function atlas(light){
 const c=document.createElement('canvas'),size=light?768:1024
 c.width=c.height=size
 const g=c.getContext('2d',{willReadFrequently:true})
 if(!g)return null
 const r=random(175209)
 g.scale(size/1024,size/1024);g.lineCap='round'
 const line=(a,b,x,y,w,col)=>{
  g.beginPath();g.strokeStyle=col;g.lineWidth=w;g.moveTo(a,b);g.lineTo(x,y);g.stroke()
 }
 const colors=['#182519','#20301d','#2c4023','#374f2b','#496436','#5e7440','#768a4b','#949e58','#aeb96e']
 for(let k=0;k<4;k++){
  g.save();g.translate(256+k%2*512,510+Math.floor(k/2)*512);g.scale(1,-1)
  g.beginPath();g.rect(-250,0,500,502);g.clip()
  const drape=k===1,wide=k===2,low=k===3,fork=wide?101:drape?131:94
  // The fourth cell is shared by low shrubs and the overhead sprays.
  // Keep the foliage centred, with no trunk laid across the crown.
  if(low){
   const clusters=[]
   for(let i=0;i<44;i++){
    const theta=2.4*i,radius=Math.sqrt(i/44)*(146+27*r())
    const reach=radius*(.93+.09*sin(theta*3)+.12*cos(theta*5))
    const x=cos(theta)*reach,y=sin(theta)*reach*.93
    clusters.push({x,y,span:29+41*r(),shade:2.9-radius*.009+.007*y+1.5*r()})
   }
   clusters.sort((a,b)=>a.shade-b.shade)
   for(const {x,y,span,shade} of clusters){
    for(let j=0;j<(light?145:234);j++){
     const a=r()*PI*2,d=Math.sqrt(r()),u=cos(a)*d,v=sin(a)*d
     const px=x+u*span,py=246+y+v*span*.88
     if(Math.abs(px)>234||py<11||py>482)continue
     const tone=shade+2.1*v-1.6*d+3*r()
     g.fillStyle=colors[Math.max(0,Math.min(8,Math.floor(tone)))]
     g.beginPath()
     g.ellipse(px,py,2.4+2.6*r(),4+5*r(),a+.36*r(),0,2*PI)
     g.fill()
    }
   }
   g.restore()
   continue
  }
  const lean=(r()-.5)*18
  const branch=(x,y,u,v,w)=>{
   const a=(x+u)/2+(r()-.5)*16,b=(y+v)/2
   line(x,y,a,b,w,'#493b2a');line(a,b,u,v,w*.69,'#57492f')
   line(x-w*.22,y,a-w*.17,b,.25*w,'#736348')
  }
  branch(0,-1,lean,fork,19)
  const sprays=[]
  // One central leader with two lateral pairs. Daughter branches start at
  // staggered joints instead of radiating from an identical point.
  const x0=lean+22*r()-11,y0=fork+44
  branch(lean,fork,x0,y0,14.5)
  for(const i of [-2,-1,0,1,2]){
   const side=i>=0?1:-1,t=Math.abs(i)/2
   const reach=i*(61+20*r()),top=fork+(414-fork)*(1-(wide?.34:drape?.41:.56)*t*t)*(.77+.18*r())
   const elbow=reach*(.33+.26*r())+(r()-.5)*18,rise=(top+fork)*.51
   const high=Math.abs(i)<2
   branch(high?x0:lean,high?y0:fork,elbow,rise,7+4*r())
   for(let j=0;j<4;j++){
    const x=reach+(r()-.5)*81,y=top+68*(r()-.4)
    branch(elbow,rise,x,y,2.7+2.3*r())
    for(let n=0;n<6;n++){
     const a=x+(r()-.5)*65,b=y+(r()-.1)*57
     line(x,y,a,b,1.7,'#544829')
     sprays.push([a,b,.96+r()*2.3])
     if(drape&&n%2===0){
      let px=a,py=b
      for(let s=0;s<7&&py>65;s++){
       const X=px+side*r()*5,Y=py-10-r()*20
       line(px,py,X,Y,1.1,'#526338')
       sprays.push([X,Y,.57]);px=X;py=Y
      }
     }
    }
   }
  }
  // Draw partly shaded clusters first. Overlapping tips have irregular edges.
  sprays.sort((a,b)=>a[1]-b[1])
  for(const [x,y,f] of sprays){
   for(let j=0;j<Math.ceil(f*43);j++){
    const angle=2*PI*r(),len=17*f*Math.sqrt(r())
    const a=x+cos(angle)*len,b=y+sin(angle)*len*(wide?.64:.86)
    if(Math.abs(a)>235||b>489||b<15)continue
    const shade=Math.min(8,Math.max(0,Math.floor((b-144)*.011+(b-y)*.051+4*r()+(drape?1:0))))
    g.fillStyle=colors[shade]
    g.beginPath();g.ellipse(a,b,2.2+2.7*r(),3.5+5*r(),(r()-.5)*(drape?.6:3),0,2*PI);g.fill()
   }
  }
  g.restore()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 // Keep only the exact yes/no hit mask, read in narrow strips. The RGB
 // channels stay on the shared foliage atlas and never enter the closure.
 // Read alpha only if the visitor actually hits foliage. Cache each
 // strip separately so that a single tap never reads the entire canvas.
 const strips=[]
 function opaque(x,y){
  if(x<0||x>=size||y<0||y>=size)return false
  const row=y>>>5
  let bits=strips[row]
  if(!bits){
   const pixels=g.getImageData(0,row*32,size,32).data
   bits=strips[row]=new Uint8Array(size*4)
   for(let i=3,j=0;i<pixels.length;i+=4,j++)
    if(pixels[i]>=64)bits[j>>>3]|=1<<(j&7)
  }
  const i=(y%32)*size+x
  return bits[i>>>3]&(1<<(i&7))
 }
 // Mesh raycasting normally hits blank corners of foliage. Let the visitor
 // inspect actual masonry or water visible through the branches.
 function raycast(ray,hits){
  const result=[]
  T.Mesh.prototype.raycast.call(this,ray,result)
  for(const h of result){
   // A top-only spray is invisible from the bank. Let picks through it.
   const spray=h.face&&this.geometry.attributes.spray39.getX(h.face.a)
   if(spray<0){
    const {origin,direction}=ray.ray
    const overhead=T.MathUtils.smoothstep(origin.y,12,34)*T.MathUtils.smoothstep(-direction.y,.13,.5)
    const visible=spray===-1?overhead:T.MathUtils.smoothstep(
     Math.abs(h.face.normal.dot(direction)),.105+.21*overhead,.40+.30*overhead)
    // Stagger small patches instead of dropping a whole canopy at once.
    // Keep this texture-space threshold in sync with the fragment shader.
    const u=Math.floor(h.uv.x*256),v=Math.floor(h.uv.y*256)
    const rank=((37*u+73*v+17*u*v+31*u*u+19*v*v)%251)/250
    // Spread the overhead transition across the full altitude ramp.
    if(visible<(spray===-1?.01+.98*rank:.08+.76*rank))continue
   }
   const x=Math.floor(h.uv.x*size),y=Math.floor((1-h.uv.y)*size)
   if(opaque(x,y))hits.push(h)
  }
 }
 return {map,raycast}
}

// Colour modulation on water and grass. The shores and the water level stay fixed.
// This blurred, single-channel footprint is not a 3D scan or a bathymetry.
function tintWater(material,rows,ground,light){
 if(!material?.isShaderMaterial||!material.fragmentShader.includes('c=mix(c,vec3(.64,.739,.78)'))return null
 const W=light?512:1024,H=W*.75,step=3481.6/W,field=new Uint8Array(W*H)
 for(const {x,z,h} of rows){
  if(h<3)continue
  const u=x/step+W/2,v=z/step+H/2,r=h*.51/step
  for(let y=Math.floor(v-r);y<=v+r;y++)for(let a=Math.floor(u-r);a<=u+r;a++){
   if(a<0||a>=W||y<0||y>=H)continue
   const k=y*W+a,L=((a+.5-u)**2+(y+.5-v)**2)/(r*r)
   field[k]=Math.max(field[k],Math.round(255*(1-L)))
  }
 }
 const tex=new T.DataTexture(field,W,H,T.RedFormat)
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 material.uniforms.banks28={value:tex}
 const visible=material.uniforms.leaves28={value:1}
 // Share the existing canopy field for soft grounding at aerial distances.
 // Never draw ghost shade when vegetation is turned off.
 if(ground){
  const compile=ground.onBeforeCompile,key=ground.customProgramCacheKey()
  ground.customProgramCacheKey=()=>key+'-canopy'
  ground.onBeforeCompile=shader=>{
   compile(shader)
   shader.uniforms.trees39={value:tex}
   shader.uniforms.showTrees39=visible
   shader.fragmentShader='uniform sampler2D trees39;uniform float showTrees39;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 atlas39=land39/vec2(3481.6,2611.2)+.5;
    float roots39=texture2D(trees39,atlas39).r;
    float shade39=max(.67*roots39,texture2D(trees39,atlas39-vec2(.0011,-.00085)).r);
    float highTree39=smoothstep(9.,58.,cameraPosition.y);
    diffuseColor.rgb*=1.-showTrees39*mix(.31*roots39,.69*sqrt(shade39),highTree39);
   `)
  }
  ground.needsUpdate=true
 }
 material.fragmentShader='uniform sampler2D banks28;uniform float leaves28;\n'+material.fragmentShader.replace(
  'c=mix(c,vec3(.64,.739,.78)',`
  vec2 uv28=wpos.xz/vec2(3481.6,2611.2)+.5;
  vec2 step28=r.xz/max(.035,r.y)/vec2(3481.6,2611.2);
  float grove28=max(texture2D(banks28,uv28+step28*2.8).r,
    max(texture2D(banks28,uv28+step28*5.5).r,texture2D(banks28,uv28+step28*8.).r));
  c=mix(c,vec3(.049,.095,.062),grove28*leaves28*(.23+.51*f)*(1.-smoothstep(92.,245.,d)));
  c=mix(c,vec3(.64,.739,.78)`)
 material.needsUpdate=true
 return visible
}
// A peaked, irregular canopy for the north bank. Keep one shared atlas
// and a single vertex at the crest so the rim joins without cracks.
const rim36=[[-1,-1],[-1,0],[-1,1],[0,1],[1,1],[1,0],[1,-1],[0,-1]]
function build(root,estate,old,light){
 const tx=atlas(light)
 if(!tx)return {list:[]}
 const mat=new T.MeshBasicMaterial({map:tx.map,alphaTest:.245,vertexColors:true,side:T.DoubleSide,fog:true})
 // Let the paired foliage cards expose a canopy when looking down.
 // Only their upper ends spread. Ground-level views retain the original silhouette.
 mat.onBeforeCompile=shader=>{
  // A card seen edge-on can look like a green pole through the tree.
  // Keep the orthogonal card and fade out that sliver at low angles.
  const foliage='varying vec3 viewLeaf39; varying vec3 planeLeaf39; varying float facing39;'
  shader.fragmentShader=foliage+'\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`
    if(facing39<0.){
     vec3 sight39=normalize(viewLeaf39);
     float top39=smoothstep(12.,34.,cameraPosition.y)*smoothstep(.13,.5,sight39.y);
     float edge39=smoothstep(.105+.21*top39,.40+.30*top39,abs(dot(planeLeaf39,sight39)));
     float visibility39=facing39< -1.5?edge39:top39;
     // Anchor the pattern to the leaves so it follows camera movement.
     vec2 patch39=floor(vMapUv*256.);
     float rank39=mod(dot(patch39,vec2(37.,73.)+patch39*vec2(31.,19.))+17.*patch39.x*patch39.y,251.);
     float threshold39=facing39< -1.5?.08+.76*rank39/250.:.01+.98*rank39/250.;
     if(visibility39<threshold39)discard;
    }else diffuseColor.a*=facing39;
    #include <alphatest_fragment>
  `)
  shader.vertexShader=foliage+'attribute float spray39;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float aerial39=smoothstep(55.,145.,cameraPosition.y);
    viewLeaf39=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
    planeLeaf39=normal;
    vec3 eye39=normalize(viewLeaf39);
    facing39=mix(smoothstep(.036,.18,abs(dot(normal,eye39))),1.,max(aerial39,smoothstep(.35,.8,abs(eye39.y))));
    if(spray39<0.)facing39=spray39;
    transformed.xz+=normal.xz*max(0.,spray39)*.43*aerial39*smoothstep(.55,.95,abs(viewMatrix[1].z));
  `)
 }
 const ground=estate.root.getObjectByName('图面陆地')?.material
 // Do not let generic shore foliage obscure the five bridge inspection stations.
 const sights=bridgeRecords30.filter(r=>['JB02','JB05','JB08','JB13','JB16'].includes(r.id)).concat(extra31.filter(r=>!r.parent&&!r.inside))
 const rows=distribution(old,true).filter(({x,z,h})=>!atWing31(x,z,2.6)&&!sights.some(({eye:[a,,b],aim:[u,,v]})=>{
  if(Math.abs(x-a)>25||Math.abs(z-b)>25)return false
  const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-a-t*dx,z-b-t*dz)<h*.61+.74
 })),buckets=new Map(),side=104
 for(const row of rows){
  const i=Math.floor(row.x/side),j=Math.floor(row.z/side),id=i*8192+j
  if(!buckets.has(id))buckets.set(id,{x:(i+.5)*side,z:(j+.5)*side,list:[]})
  buckets.get(id).list.push(row)
 }
 const list=[]
 const [left,north]=mXY([614,964]),[right,south]=mXY([900,1226])
 for(const {x:cx,z:cz,list:trees} of buckets.values()){
  const b=batch(),shadow=batch(),sprays=[]
  for(const {x,z,h,kind:k,angle,aspect,tone} of trees){
   const foot=rise39(x,z)
   const width=h*aspect*[.99,1.12,1.32,1.94][k]
   const tint=[0xf9f6e8,0xf4ffe3,0xc7dfef,0xe5edca][k]
   const col=k%2*.5,v=1-Math.floor(k/2)*.5
   const capped=x>left&&x<right&&z>north&&z<south
   const lean=.036*h
   // Paired vertical sprays share the same root, with a smaller, inclined
   // and offset third layer for depth at near-oblique and overhead angles.
   for(let n=0;n<(light?2:3);n++){
    const a=angle+n*PI*.5+(n===2?.81:0),w=width*(n===0?.5:n===1?.424:.381)
    const dx=cos(a)*w,dz=sin(a)*w,L=n===0?lean:n===1?-lean:.296*h
    const u=x-sin(a)*L,t=z+cos(a)*L,y=h*(n===0?1:n===1?.96:.81)
    const m=col+(n===1?.495:.005),l=col+(n===1?.005:.495)
    const base=tone*.66,top=tone*(n===2?.94:1.32)
    // -2 upright under a cap, -1 cap, otherwise the aerial spread.
    if(capped)sprays.push(-2,-2,-2,-2)
    else sprays.push(0,0,y,y)
    b.face(b.point([x-dx,foot-.018,z-dz],tint,base,m,v-.499),
     b.point([x+dx,foot-.018,z+dz],tint,base,l,v-.499),
     b.point([u+dx,foot+y,t+dz],tint,top,l,v-.005),
     b.point([u-dx,foot+y,t-dz],tint,top,m,v-.005))
   }
   // Separated leaf clusters with full transparent borders. Inclined
   // sprays fill the top view without clipping the leaves to a polygon.
   if(capped){
    const count=k===3?1:light?2:3
    for(let j=0;j<count;j++){
     const a=angle+j*2*PI/count,C=cos(a),S=sin(a)
     const variation=sin(1.73*x+2.13*z)
     const radius=width*(k===3?.51+.06*variation:.405+.036*cos(x+j))
     const shift=width*(k===3?.045*variation:.15+.047*sin(z+j))
     const top=foot+h*(k===3?.62+.095*variation:.695+.053*j)
     const mound=k===3?.21:.146
     // Tilt clusters independently around a raised centre. The same atlas
     // supplies the alpha mask, so the gaps are still selectable.
     const tilt=sin(angle*3.1+x*.53+z*.28+j)
     const breadth=.91+(k===3?.28:.13)*cos(angle+j+x*.16)
     // Mirror leaf clusters independently without changing the atlas.
     const flipU=cos(2*x+z+j)<0?-1:1,flipV=sin(z-x+j)<0?-1:1
     const phase=angle+2.39*j+x*.71
     function tuft(i,l,crest){
      const u=radius*i*breadth,v=shift+radius*l
      const lift=crest?mound:.038*sin(phase+3.2*i+1.8*l)-.065*(i*i+l*l-1)
      const y=top+h*(lift+i*.049*tilt-l*.054)
      const shade=crest?1.38+.1*tilt:.93-l*.16+i*.1*tilt+lift
      sprays.push(-1)
      return b.point([x+C*u-S*v,y,z+S*u+C*v],tint,tone*shade,
       .75+.247*i*flipU,.25+.247*l*flipV)
     }
     const mid=tuft(.16*cos(phase),.15*sin(phase),true)
     const rim=rim36.map(([i,l])=>tuft(i,l,false))
     for(let i=0;i<rim.length;i++)b.face(rim[i],rim[(i+1)%rim.length],mid)
    }
   }
   if(ground&&k!==3&&!foot){
    // Small contact patch with the same ground UV and texture. No separate
    // ground plane is laid under the court, or over an entire body of water.
    const c=shadow.point([x,.008,z],0xbace8e,.11),r=h*.089
    for(let n=0;n<6;n++){
     const a=angle+n*PI/3
     shadow.point([x+cos(a)*r,.008,z+sin(a)*r],0xbace8e)
    }
    for(let n=0;n<6;n++)shadow.face(c,c+1+n,c+1+((n+1)%6))
   }
  }
  const mesh=b.finish(root,mat,'临水与外围树群 · 推测生成，未核实具体位置')
  mesh.geometry.setAttribute('spray39',new T.Float32BufferAttribute(sprays,1))
  mesh.userData.bank28=true
  mesh.raycast=tx.raycast;mesh.castShadow=!light;mesh.receiveShadow=false
  const base=shadow.finish(root,ground,'树根明暗 · 环境示意')
  if(base){base.castShadow=false;base.userData.skip24=true}
  list.push({x:cx,z:cz,mesh,base})
 }
 root.userData.studies28={count:rows.length,patches:list.length}
 return {list,tint:tintWater(estate.root.getObjectByName('水面与岛岸')?.material,rows,ground,light)}
}

export function landscape28({estate,modern,scene,by,options={}}){
 const context=estate.root.getObjectByName('画册林影与庭院示意')
 const old=context?.userData.canopy?.clumps||[]
 const island=estate.models.find(m=>m.h.key==='peng')
 const [x,z]=halls.find(h=>h.key==='peng').pos
 const root=new T.Group();root.name='三园岸边林影 · 可关闭的环境示意'
 scene.add(root)
 const light=options.low||options.lite||options.software
 let patches=null
 return function update(p,plants=true){
  const far=Math.hypot(x-p.x,z-p.z)
  const lake=1-T.MathUtils.smoothstep(far,355,462)
  // The west-bank viewpoint is about 262 scene units from the island.
  // Recover the low-detail hall and the plate 32 foliage at that distance.
  if(island?.g&&far<462&&!island.hi?.visible)island.g.visible=true
  if(context){
   if(far<462)context.visible=true
   for(const o of context.children)if(o.name.includes('四十景'))o.visible=plants
  }
  if(scene.fog?.isFogExp2&&lake>0&&p.y<50)
   scene.fog.density=Math.min(scene.fog.density,.005-.00267*lake)
  // West-court shots already have their own full-resolution planted set.
  // Defer the other gardens' atlas until the first actual visit to them.
  root.visible=plants&&!(p.y<40&&gardensWest.some(t=>(t.pos[0]-p.x)**2+(t.pos[1]-p.z)**2<55*55))
  if(!root.visible){if(patches?.tint)patches.tint.value=0;return}
  if(!patches&&typeof document!=='undefined')patches=build(root,estate,old,light)
  if(!patches?.list)return
  if(patches.tint)patches.tint.value=1
  const radius=p.y>90?Math.max(730,p.y*1.75):395+330*lake
  for(const q of patches.list){
   const d=(p.x-q.x)**2+(p.z-q.z)**2
   q.mesh.visible=d<radius*radius
   if(q.base)q.base.visible=d<145*145&&p.y<90
  }
 }
}
