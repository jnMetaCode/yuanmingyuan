import {detail35,carving35} from './patina35.js'
// Generic material studies. The grain is not a measured palace finish.
import * as T from 'three'
import {sample33} from './samples33.js'
const cache=new Map(),tau=Math.PI*2
export function finishMap(kind){
 if(cache.has(kind))return cache.get(kind)
 const {w,h,bytes}=sample33(kind)
 const tex=new T.DataTexture(bytes,w,h)
 tex.name='reference33-'+kind
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter
 tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
 cache.set(kind,tex)
 return tex
}
// Named materials deliberately avoid software-renderer limestone shading.
export function finish32(o,kind='wood',furniture=true){
 const a=o.geometry.attributes,mat=o.material,wood=kind==='wood',linen=kind==='thread'
 const p=a.position.array,n=a.normal.array,c=a.color.array,t=a.uv.array
 mat.name='trial32-'+kind;mat.map=wood?detail35('grain'):finishMap(kind);mat.roughness=wood?(furniture?.57:.76):.91
 mat.userData.detail35=kind
 if(o.userData.id30==='JD17'||o.userData.id30==='JD20')carving35(o)
 if(!wood){
  mat.normalMap=detail35(linen?'fiberN':'limeN')
  const s=linen?.66:.33;mat.normalScale.set(s,s)
 }
 if(wood){
  mat.roughnessMap=finishMap('rough')
  if(furniture){
   mat.normalMap=finishMap('normal')
   mat.normalScale.set(.54,.54)
  }
 }
 for(let i=0,j=0;i<p.length;i+=3,j+=2){
  const x=p[i],y=p[i+1],z=p[i+2]
  const pole=Math.abs(n[i])>Math.abs(n[i+2])
  const horiz=Math.abs(n[i+1])>.64
  // batch(true) emits cross-grain in the first channel. Cylinders and small
  // motifs need their own chart. Map to local dimensions, not clip space.
  if(wood&&t[j]===-201){
   // Use a fixed diffuse sample for sash fields, never painted wood grain.
   t[j]=.58;t[j+1]=.64
  }else if(wood&&t[j]>80){
   const across=t[j]-100
   t[j]=t[j+1]*1.2;t[j+1]=across*1.7
  }else if(wood){
   // Vertical members without a tagged local axis keep the grain upright.
   t[j]=(horiz?x:y)*1.2
   t[j+1]=(horiz?z:pole?z:x)*1.7
  }else{
   t[j]=(horiz?x:pole?z:x)*(linen?3.3:.74)
   t[j+1]=(horiz?z:y)*(linen?3.3:.68)
  }
  if(!furniture)continue
  // Soften dark, shadowed timber with a warm fill while retaining contact
  // darkening and the existing sun-cast shadow. Compact per-vertex effect.
  const band=.5+.5*Math.cos(.87*x+.63*z+.36*y)
  let k=(wood?1.68:1.49)+.33*n[i+1]+.33*band
  if(y<.75)k*=.66+.4*y
  if(c[i]>.51)k*=.86
  if(o.userData.id30==='JD19'&&Math.abs(y-1.002)<.001){
   // Low table on the existing raised bed. The room atlas terminates at the
   // ground, so carry the occlusion onto this one raised surface as well.
   const dx=Math.max(0,Math.abs(x-55.90)-.341)
   const dz=Math.max(0,Math.abs(z+14.28)-.167)
   k*=(1-.51/(1+39*(dx*dx+dz*dz)))*(.92+.112*Math.cos((x-56)*1.23+z*.54))
  }
  if(o.userData.id30==='JD20'){
   const sill=Math.max(0,Math.min(1,(y-1.002)/.105))
   const sun=Math.max(0,n[i+2]*.69+n[i+1]*.54-n[i]*.31)
   k*=(.57+sill*.37)*(.89+sun*.38)
  }
  c[i]*=k;c[i+1]*=k*.98;c[i+2]*=k*.97
 }
}
// Local, vertex-baked diffuse approximation. Each tuple is the footprint
// of an existing piece in wing coordinates, not an archaeological footprint.
const shade={
 JX01:[[5.87,7.36,.64,2.12],[3.88,-7.5,1.13,.48],[6.60,6.95,.09,3.18],[-8.84,-3.45,2.13,6.52]],
 JX02:[[-3.95,-.50,1.13,.48]],JX03:[[-4.5,-.91,2.14,.66]],JX08:[[-3.73,-.85,1.15,.35]],
 JD01:[[-7.56,-2.32,1.02,.54],[7.22,-2.04,.98,.24]],JD02:[[-6.76,-.45,2.32,.93]]
}
export function roomFinish32(o,e){
 finish32(o,'mineral',false)
 const a=o.geometry.attributes,p=a.position.array,c=a.color.array
 const w=e.w/2,d=e.d/2,bay=e.w/e.n,base=e.base
 for(let i=0;i<p.length;i+=3){
  const x=p[i],y=p[i+1]-base,z=p[i+2],u=w-Math.abs(x),v=d-Math.abs(z)
  if(u<0||v<0||e.open||y>e.h)continue
  const sky=1/(1+v*v*.21)
  const open=.6+.4*Math.cos(tau*(x+.29*v)/bay)
  const floor=y<.004
  let k=floor?1.25+1.15*sky*open:1.24+.61*sky+.17*Math.cos(.89*y)
  if(floor){
   k*=.70+.30*Math.min(1,Math.min(u,v)*1.5)
   for(const [a,b,r,s] of shade[e.id]||[]){
    const dx=Math.max(0,Math.abs(x-a)-r),dz=Math.max(0,Math.abs(z-b)-s)
    k*=1-.66/(1+11*(dx*dx+dz*dz))
   }
  }else{
   k*=.56+.44*Math.min(1.0,Math.max(0,Math.min(y-.42,e.h-.12-y)*1.5))
  }
  c[i]*=k*(1+.09*sky);c[i+1]*=k;c[i+2]*=k*(1-.11*sky)
 }
}
// Low upholstery, rounded boxing and a narrow rolled seam. Geometry is
// contained within the existing seat envelope. No new furnishings.
export function bolster32(B,place,length){
 const half=(length-.269)*.5,p=place
 const row=[[-1,.694],[-1,.761],[-.989,.786],[-.95,.800],[-.8,.807],[0,.815],[.8,.807],[.95,.8],[.989,.786],[1,.761],[1,.694]]
 const cols=[-1,-.992,-.97,-.91,-.5,0,.5,.91,.97,.992,1]
 const at=(j,i)=>{
  const [v,h]=row[j],u=cols[i],k=Math.abs(u)**12
  return p(u*(half-.028*v**8),h-(h-.694)*k*.22-.005*Math.sin(u*11)*v**4,.014+v*(.498-.018*k))
 }
 for(let j=1;j<row.length;j++)for(let i=1;i<cols.length;i++){
  B.quad(j===2||j===9?0xe5bc74:j===1||j===10?0xb08652:0xd2aa66,at(j-1,i-1),at(j,i-1),at(j,i),at(j-1,i),1-.19*Math.abs(cols[i])**4)
 }
 for(const i of [0,cols.length-1])for(let j=1;j<row.length;j++){
  const lower=v=>[v[0],p(0,.692,0)[1],v[2]]
  const a=at(j-1,i),b=at(j,i)
  B.quad(0xa37142,a,b,lower(b),lower(a))
 }
}
