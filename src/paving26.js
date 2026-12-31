import {court39} from './court39.js'
// V24 world.js: fill('paving',10.4,.87), court(), buildLand().
// V24 hai.js: box(38,.128,59) before rotation and provisional scaling.
// All extents below are display geometry, not measurements of surviving paving.
import * as T from 'three'

const SCALE=10.4
function project(geo,pitch){
 const p=geo.attributes.position,n=geo.attributes.normal,uv=new Float32Array(2*p.count)
 for(let i=0;i<p.count;i++){
  const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i))
  const up=ny>Math.max(nx,nz)
  uv[i*2]=(up||nx<nz?p.getX(i):p.getZ(i))/pitch
  uv[i*2+1]=(up?-p.getZ(i):p.getY(i))/pitch
 }
 geo.setAttribute('uv',new T.BufferAttribute(uv,2))
}

// Original flat extensions to either side of the two satellite basins. The
// vertex-shaded central receiver is retained, with no duplicate faces below it.
function wings(central,material){
 const {min,max}=central.geometry.boundingBox
 const position=[],indices=[]
 function append(x,X,z,Z){
  const n=position.length/3
  position.push(x,0,z,x,0,Z,X,0,Z,X,0,z)
  indices.push(n,n+1,n+2,n,n+2,n+3)
 }
 append(-54,min.x,-42.5,57.5)
 append(max.x,54,-42.5,57.5)
 append(min.x,max.x,-42.5,min.z)
 append(min.x,max.x,max.z,57.5)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setIndex(indices);g.computeVertexNormals();project(g,SCALE)
 const m=material.clone()
 m.vertexColors=false;m.color.setScalar(.87*.92)
 const o=new T.Mesh(g,m)
 o.name='西洋楼原模型 · 两侧及南北铺装'
 o.receiveShadow=true;o.castShadow=false
 central.parent.add(o)
 return o
}

export function restorePaving26(root,i,options={}){
 const img=options.paving||options.tiles
 let map
 if(img){
  map=new T.Texture(img)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=options.low?1:8
  map.needsUpdate=true
 }
 let apron
 root.traverse(o=>{
  if(!o.isMesh||o.userData.zodiacIndex!=null)return
  const geo=o.geometry,m=o.material,group=o.parent.name
  if(i===1&&group==='pool'&&geo.attributes.position.count===503&&!m.vertexColors){
   geo.computeBoundingBox()
   const box=geo.boundingBox
   if(Math.abs(box.min.y-.013)<.00001&&Math.abs(box.max.y-.013)<.00001){
    if(img&&typeof document!=='undefined')pebbleInlay(o,contour)
    else m.color.setHex(0x685f50)
    return
   }
  }
  const slabs=Math.abs(m.color.r-.87)<1e-6&&m.roughness===.88&&
    (m.name==='stoneCourt'||group==='terrace'||!i&&geo.attributes.position.count===24)
  const screen=group==='screen'&&m.roughness===.87&&m.vertexColors
  if(!slabs&&!screen)return
  geo.computeBoundingBox()
  const {min,max}=geo.boundingBox
  if(screen&&(min.y<1.15||max.y>1.31||max.x>8.05))return
  project(geo,SCALE)
  m.userData.paving26=screen?'screen':group==='terrace'?'terrace':i?'court':'hai'
  if(map){
   m.map=map
   if(!options.low){m.bumpMap=map;m.bumpScale=screen?.021:.035}
   if(screen)m.color.multiplyScalar(.91)
   if(!options.paving)m.color.multiplyScalar(1.78)
  }else m.color.multiply(new T.Color(0xbcb4a7))
  o.castShadow=false;o.receiveShadow=true
  if(slabs&&Math.abs(max.y)<.0001)apron=o
 })
 if(!apron)return
 // Use the actual packet transform. In particular the Haiyantang sheet has
 // a quarter-turn and a uniform scale; do not multiply its UV by that scale.
 const box=apron.geometry.boundingBox.clone().applyMatrix4(apron.matrix)
 if(!i&&img&&apron.geometry.attributes.position.count===24)court39(apron,SCALE)
 if(i===1&&img){
  const outer=wings(apron,apron.material)
  outer.geometry.computeBoundingBox();box.union(outer.geometry.boundingBox)
 }
 root.userData.apron26={slot:i,bounds:[box.min.x,box.min.z,box.max.x,box.max.z]}
}

// Keep both surfaces at their original Y=0. Cut only the drawable grass
// fragments directly beneath loaded, visible aprons. This preserves the
// ground during initial fetch, LOD changes, eviction and offline failure.
export function maskGrass26(land){
 const mat=land.material
 const cuts=[new T.Vector4(),new T.Vector4()],inv=[new T.Matrix4(),new T.Matrix4()]
 const active=new T.Vector2()
 const previous=land.onBeforeRender
 land.onBeforeRender=function(renderer,scene,camera,...args){
  previous.call(this,renderer,scene,camera,...args)
  active.set(0,0)
  for(const g of scene.children){
   const info=g.userData.apron26
   if(!info||!g.visible||!camera.layers.test(g.layers))continue
   const {slot,bounds}=info
   cuts[slot].fromArray(bounds)
   inv[slot].copy(g.matrixWorld).invert()
   active.setComponent(slot,1)
  }
 }
 mat.customProgramCacheKey=()=> 'land26-apron-mask-v1'
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{
   active26:{value:active},cutA26:{value:cuts[0]},cutB26:{value:cuts[1]},
   toA26:{value:inv[0]},toB26:{value:inv[1]}
  })
  shader.vertexShader=`
   varying vec4 onSite26;
   uniform mat4 toA26, toB26;
  `+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec4 point26=modelMatrix*vec4(position,1.);
    onSite26=vec4((toA26*point26).xz,(toB26*point26).xz);
  `)
  shader.fragmentShader=`
   varying vec4 onSite26;
   uniform vec4 cutA26,cutB26;
   uniform vec2 active26;
   bool paved26(vec2 p,vec4 area){
    return all(greaterThan(p,area.xy+vec2(.001)))&&all(lessThan(p,area.zw-vec2(.001)));
   }
  `+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    if((active26.x>.5 && paved26(onSite26.xy,cutA26)) ||
       (active26.y>.5 && paved26(onSite26.zw,cutB26)))discard;
  `)
 }
}

// Retain V24's ten-lobed pebble border and original generated artwork in
// browsers. The clustered packet has lost the perimeter UV and the inner
// cut. The original single-mesh strip restores both without adding a layer.
// Source: border.js pebbleInlay, world.js contour. No historic paving claim.
import {rand} from './kit.js'
const {sin,cos,abs,PI}=Math,tau=Math.PI*2
function contour(t,u=0){
 const co=cos(t),si=sin(t),r=1+.058*cos(10*t)-.006*cos(20*t)
 const cove=si>0?1.03*Math.exp(-(co*co)/.059):0
 const x=(7.92+u)*r*co, z=(5.23+u+Math.max(si,0)*.61)*r*si-cove
 if(si>=0)return [x,z-.65]
 // A continuous, inset receiving channel carries the lowest curtain back
 // to the pool. The back edge is a hydraulic inference, not a surveyed line.
 const throat=((abs(x)/(3.59+u))**12+(-z/(7.91+u))**12)**(-1/12)
 const scale=Math.max(1,throat)+Math.max(0,.145-abs(throat-1))**2/.58
 return [x*scale,z*scale-.65]
}
function texture(w,h,draw) {
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas'); c.width=w; c.height=h
  const p=c.getContext('2d'); if(!p)return null
  draw(p,rand(643))
  const t=new T.CanvasTexture(c)
  t.colorSpace=T.SRGBColorSpace
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.anisotropy=4
  return t
}

function pebbleInlay(o,profile){
  const map=texture(512,128,(p,r)=>{
    p.fillStyle='#464338';p.fillRect(0,0,512,128)
    function peb(x,y,u,v,a,h){
      p.fillStyle=h
      p.beginPath();p.ellipse(x,y,u,v,a,0,tau);p.fill()
    }
    for(let j=0;j<1900;j++){
      peb(r()*512,r()*128,1+r()*3,1.8+r()*2,r()*tau,
        ['#282721','#3d362d','#5c564b','#6c6a5b'][j%4])
    }
    for(let j=0;j<32;j++)for(let y of [9,119])peb(j*16+8,y,7.5,5,r()*.4-.2,'#c0ac8d')
    for(let j=0;j<8;j++){
      const x=32+j*64,y=64+sin(j*PI*.5)*5
      peb(x,y,10,10,0,'#c6b899')
      for(let i=0;i<6;i++){
        const a=(i+.5)*tau/6
        peb(x+21*cos(a),y+26*sin(a),11.4,6.25,a,r()<.5?'#e3d6b8':'#d7c9ac')
      }
      for(let s of [-1,1])peb(x+31,64+32*s,7.1,6.5,r()*PI,'#938569')
    }
  })
  const mat=new T.MeshStandardMaterial({color:map?0xffffff:0x685f50,map,side:T.DoubleSide})
  const positions=[],uv=[],idx=[],N=320
  let L=0,prev
  for(let i=0;i<=N;i++){
    const t=tau*i/N, [x,z]=profile(t)
    const [a,b]=profile(t-.001),[c,d]=profile(t+.001)
    const l=Math.hypot(c-a,d-b),nx=(d-b)/l,nz=(a-c)/l
    if(prev)L+=Math.hypot(x-prev[0],z-prev[1])
    prev=[x,z]
    for(let k=0;k<4;k++){
      const w=[.279,.366,.724,.789][k]
      positions.push(x+w*nx,.013,10+z+w*nz)
      uv.push(L/1.84,[-.05,0,1,1.05][k])
      const j=i*4+k
      if(i&&k)idx.push(j-5,j-1,j-4,j-4,j-1,j)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx);geo.computeVertexNormals()
  o.geometry.dispose()
  o.material.dispose()
  o.geometry=geo
  o.material=mat
  mat.userData.paving26='pebble'
  o.castShadow=false
}


// CPU-only depth bias. The software rasterizer does not run maskGrass26's
// fragment shader. Offset only the visible shared plane in the draw matrix,
// never the packet vertices, floor functions, trim, steps or survey transforms.
// The side strips are ordinary auto-updated meshes. The original packets use
// fixed matrices (including a scaled, rotated Haiyantang). Preserve both.
const softLayers26=new WeakMap()
export function softAprons26(estate,west=[]){
 if(!estate?.root)return
 let slots=softLayers26.get(estate.root)
 if(!slots){slots=[null,null];softLayers26.set(estate.root,slots)}
 for(let i=0;i<2;i++){
  const next=west[i]?.g
  const group=next?.visible&&next.userData.apron26?next:null
  const old=slots[i]
  if((old?.group||null)===group)continue
  if(old)for(const {mesh,y} of old.items){
   if(mesh.matrixAutoUpdate){mesh.position.y=y;mesh.updateMatrix()}
   else mesh.matrix.elements[13]=y
   mesh.matrixWorldNeedsUpdate=true
  }
  slots[i]=null
  if(!group)continue
  const items=[]
  group.traverse(mesh=>{
   const tag=mesh.material?.userData?.paving26
   if(!mesh.isMesh||(tag!=='court'&&tag!=='hai'))return
   const y=mesh.matrixAutoUpdate?mesh.position.y:mesh.matrix.elements[13]
   items.push({mesh,y})
   if(mesh.matrixAutoUpdate){mesh.position.y=y+.003;mesh.updateMatrix()}
   else mesh.matrix.elements[13]=y+.003
   mesh.matrixWorldNeedsUpdate=true
  })
  slots[i]={group,items}
 }
}
