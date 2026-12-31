// Display approximations only. No aging date, colour chart or acquisition of
// original surfaces is implied. Variation stays locked to local model space.
const {abs,floor,max,min}=Math
function hash(x,y){
 const h=Math.imul(x,98153981)^Math.imul(y,81031627)
 const a=Math.imul(h^(h>>>15),0x7feb352d)
 return ((a^(a>>>16))>>>0)/4294967296-.5
}
const mix=(a,b,t)=>a+t*(b-a)
function field(x,y){
 const i=floor(x),j=floor(y),u=x-i,v=y-j
 return mix(mix(hash(i,j),hash(i+1,j),u*u*(3-2*u)),mix(hash(i,j+1),hash(i+1,j+1),u*u*(3-2*u)),v*v*(3-2*v))
}
const sat=x=>min(1,max(0,x))
// Where water might drain, darken the lower tile courses a little, with
// broken bands across the slope. Do not introduce cracks or missing fabric.
export function tile34(x,y,z,d){
 const broad=field(.39*x+.2*y,.66*z-.17*y)
 const run=field(3.5*x+.34*broad,.94*z+.36*y)
 const sun=sat(.5+.49*z/d)
 const wet=sat((abs(z)-d*.5)/max(1,d*.53))
 return (1+.22*broad+.23*run+.067*sun)*(1-wet*(.11+.17*run))
}
// Edge, splash and soffit affect reflected light / local saturation only.
// All marks are reversible, no change to the support, door or roof mesh.
export function frame34(o,e){
 const {position:p,normal:n,color:c}=o.geometry.attributes
 const H=e.h,w=e.w*.5,d=e.d*.5
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=p.getY(i)-e.base
  const edge=max(abs(x)-w,abs(z)-d)
  const t=sat((edge+.125)*4.15)
  const grain=field(x*2.42+z*1.13,y*.53)
  const patch=field(x*.76+z*.63,y*.99)
  const under=sat((y-H+1.11)*1.2)
  const foot=sat((.74-y)*1.38)
  const post=max(0,1-abs(n.getZ(i)))
  const dust=(.016+.036*t)*sat(.56+.59*patch+.55*grain)*(1-.86*under)
  const k=(1+.12*grain+.138*patch)*(1-.28*foot-.26*under)*(1-.095*post)
  const r=c.getX(i),g=c.getY(i),b=c.getZ(i)
  // The translucent sashes receive a separate two-sided estimate.
  if(abs(abs(abs(z)-d)-.022)<.0001&&y>.72&&y<H-.60)continue
  c.setXYZ(i,r*k+dust*.48,g*k+dust*.35,b*k+dust*.26)
 }
}
export function plane34(o,e){
 const {position:p,normal:n,color:c}=o.geometry.attributes
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const k=tile34(x,y,z,e.d*.5+.95)*(n.getY(i)<-.69?.82:1)
  c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k)
 }
}
// Existing inset at ±22 mm with the same limits and opaque depth behaviour.
// Light is transmitted in appearance only. Both sides remain independently
// lit to avoid a luminous facade when the room is seen from the courtyard.
export function paper34(B,u,z,bottom,ww,height,leaves){
 const nx=2*leaves,ny=5,dir=Math.sign(z)
 for(const s of [-1,1]){
  const inner=s!==dir
  for(let j=0;j<=ny;j++){
   const v=j/ny,y=bottom+height*v
   for(let i=0;i<=nx;i++){
    const x=u+s*ww*(i/nx-.5)
    const margin=(i===0||i===nx?.68:i%2?.97:.87)
    const veil=field(x*.63+z,v*2.22)*.26+field(x*2.5,v)*.14
    const sky=.46+.6*v+.24*Math.sin(Math.PI*v)-.23*(j===ny)
    const k=inner?(1.85+veil)*sky*margin:(1.14+veil)*(.75+.31*sky)*margin
    const a=B.point([x,y,z+s*.022],inner?0xe4d6ba:0xb4a17f,k,-201,.64)
    if(i&&j)B.face(a-nx-2,a-nx-1,a,a-1)
   }
  }
 }
}
// Wall reflectance by foot and ceiling shadow. Interrupt uniform stretches
// of plaster at the modeled joists without adding new structural seams.
export function lime34(x,y,z,H,d){
 const stain=field(3.42*z+.93*x,y*.61)
 const glaze=field(x*.35+z*.8,y*.84)
 const wet=sat((1.38-y+stain*.46)*1.28)
 const top=sat((y-H+1.35)*1.16)
 const source=1/(1+.41*(d-abs(z))**2)
 const k=.83+.25*source+.18*glaze+.08*stain
 return k*(1-top*.34-wet*.24)
}
