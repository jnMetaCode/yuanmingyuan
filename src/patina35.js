// CC0 surface cues only. No hue calibration or age inferred. Textures are
// shared across a visit. Samples in the source archive are not site finds.
import {materials35} from './samples35.js'
import * as T from 'three'
const shared=new Map()
function bytes(k){return atob(materials35[k][1])}
export function detail35(k){
 if(shared.has(k))return shared.get(k)
 const variant=({rock:'rock_face_03-Diffuse.jpg',rockN:'rock_face_03-nor_gl.jpg',rockR:'rock_face_03-Rough.jpg',fiberN:'rough_linen-nor_gl.jpg',limeN:'plastered_wall_02-nor_gl.jpg',grain:'grain'})[k]
 const w=materials35[variant][0],data=new Uint8ClampedArray(w*w*4)
 const src=bytes(variant),ao=k==='grain'?bytes('fine_grained_wood-AO.jpg'):null
 for(let i=0,j=0;i<w*w;i++,j+=4){
  const tile=k.startsWith('rock')&&i%w<10&&i/w<10
  const v=src.charCodeAt(i)-128
  if(k.endsWith('N')){
   // Source tangent normals use OpenGL +Y. Image rows run downwards.
   const x=tile?0:src.charCodeAt(i*2)-128,y=tile?0:128-src.charCodeAt(i*2+1)
   data[j]=128+x;data[j+1]=128+y
   data[j+2]=128+Math.sqrt(Math.max(0,127*127-x*x-y*y))
  }else if(k==='grain'){
   const cavity=ao.charCodeAt(Math.floor(i/w/3)*128+Math.floor(i%w/3))-128
   const a=Math.min(251,Math.max(130,221+.78*v+.61*cavity))
   data[j]=a+3;data[j+1]=a;data[j+2]=a-4
  }else{
   const a=tile?255:k==='rockR'?231+v:Math.min(249,Math.max(115,207+v*1.07))
   data[j]=a;data[j+1]=a;data[j+2]=a
  }
  data[j+3]=255
 }
 const t=new T.DataTexture(new Uint8Array(data.buffer),w,w)
 t.name='surface35-'+k;t.wrapS=t.wrapT=T.RepeatWrapping
 t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.needsUpdate=true
 shared.set(k,t)
 return t
}
export function stoneSurface35(root,opts){
 root.traverse(o=>{
  const m=o.material
  if(!m||m.name!=='庭石明暗 · 推测生成')return
  m.map=detail35('rock')
  if(!opts.lite){
   m.normalMap=detail35('rockN');m.normalScale.set(.63,.63)
   m.roughnessMap=detail35('rockR')
  }
  m.userData.detail35='rock'
 })
}
// Finite-distance cavity estimate for the two close-up carvings. Project the
// actual triangles into five small depth buffers, one direction at a time.
// Do not add silhouettes or engravings by painting on a board.
export function carving35(mesh){
 const g=mesh.geometry,{position:p,color:c,normal:n}=g.attributes,ids=g.index.array
 g.computeBoundingBox()
 const b=g.boundingBox,span=b.getSize(new T.Vector3()),size=176
 const step=Math.max(span.x,span.y,span.z)/(size-4)
 const visibility=new Float32Array(p.count),weight=new Float32Array(p.count)
 const field=new Float32Array(size*size),v=p.array,N=n.array
 for(const [ia,ib,iz,sign] of [[0,2,1,1],[0,1,2,1],[0,1,2,-1],[2,1,0,-1],[2,1,0,1]]){
  const x0=b.min.getComponent(ia)-step*2,y0=b.min.getComponent(ib)-step*2
  field.fill(-Infinity)
  for(let t=0;t<ids.length;t+=3){
   const a=ids[t]*3,d=ids[t+1]*3,e=ids[t+2]*3
   const x=(v[a+ia]-x0)/step,y=(v[a+ib]-y0)/step
   const dx=(v[d+ia]-v[a+ia])/step,dy=(v[d+ib]-v[a+ib])/step
   const ex=(v[e+ia]-v[a+ia])/step,ey=(v[e+ib]-v[a+ib])/step
   const det=dx*ey-dy*ex
   if(Math.abs(det)<.015)continue
   const ax=Math.ceil(x+Math.min(0,dx,ex)),bx=Math.floor(x+Math.max(0,dx,ex))
   const ay=Math.ceil(y+Math.min(0,dy,ey)),by=Math.floor(y+Math.max(0,dy,ey))
   for(let j=ay;j<=by;j++)for(let i=ax;i<=bx;i++){
    const r=((i-x)*ey-(j-y)*ex)/det,s=(dx*(j-y)-dy*(i-x))/det
    if(r<0||s<0||r+s>1)continue
    const q=sign*((1-s-r)*v[a+iz]+r*v[d+iz]+s*v[e+iz])
    const k=j*size+i
    if(q>field[k])field[k]=q
   }
  }
  for(let i=0;i<p.count;i++){
   const a=i*3,k=Math.round((v[a+ia]-x0)/step)+size*Math.round((v[a+ib]-y0)/step)
   const w=Math.max(0,.22+.78*N[a+iz]*sign)*(iz===1?1.45:1)
   if(!w)continue
   let exposed=0
   for(let j=-1;j<=1;j++)for(let l=-1;l<=1;l++){
    const d=field[k+j*size+l]-sign*v[a+iz]
    exposed+=d<step*1.2?1:d<step*10?.09:.34
   }
   visibility[i]+=w*exposed/9;weight[i]+=w
  }
 }
 for(let i=0;i<p.count;i++){
  const k=.50+.575*visibility[i]/Math.max(.001,weight[i])
  c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k)
 }
}
