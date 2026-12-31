// Low-cost local visibility on the *model*, not a depth acquisition.
// Sample the existing relief front on a regular plane. For each vertex,
// eight directions estimate the visible sky above the local tangent plane.
// Pixel brightness is never converted to elevation or painted onto the mesh.
import {BufferAttribute} from 'three'
const sat=x=>x<0?0:x>1?1:x
export function reliefLight23(geo,old){
 const {position:p,normal:n}=geo.attributes,a=geo.index.array,count=p.count
 const W=348,H=957,D=300,h=new Float32Array(W*H),u=new Float32Array(count),v=new Float32Array(count)
 for(let i=0;i<count;i++){u[i]=W/2+D*p.getX(i);v[i]=H/2+D*(p.getY(i)-4.016)}
 for(let k=0;k<a.length;k+=3){
  const i=a[k],j=a[k+1],l=a[k+2],x=u[i],y=v[i],bx=u[j]-x,by=v[j]-y,cx=u[l]-x,cy=v[l]-y
  const det=bx*cy-by*cx
  if(Math.abs(det)<1e-6)continue
  const z=-p.getZ(i),dzb=-p.getZ(j)-z,dzc=-p.getZ(l)-z
  const x0=Math.max(0,Math.ceil(Math.min(x,u[j],u[l]))),x1=Math.min(W-1,Math.floor(Math.max(x,u[j],u[l])))
  const y0=Math.max(0,Math.ceil(Math.min(y,v[j],v[l]))),y1=Math.min(H-1,Math.floor(Math.max(y,v[j],v[l])))
  for(let b=y0;b<=y1;b++)for(let t=x0;t<=x1;t++){
   const r=((t-x)*cy-(b-y)*cx)/det,s=((b-y)*bx-(t-x)*by)/det
   if(r>=0&&s>=0&&r+s<=1)h[b*W+t]=Math.max(h[b*W+t],z+dzb*r+dzc*s)
  }
 }
 const c=new Float32Array(count*3),dirs=[[-1,0],[1,0],[0,-1],[0,1],[1,1],[1,-1],[-1,1],[-1,-1]]
 // The existing ledge above the recess screens the upper hemisphere.
 // The horizon is sampled only on the present mesh. No ink, callout, chip
 // or missing ornament from page 494 is used as a form or albedo map.
 const steps=[2,4,7,12,21,36]
 for(let i=0;i<count;i++){
  const x=Math.round(u[i]),y=Math.round(v[i]),z=-p.getZ(i),ny=n.getY(i),nx=n.getX(i),nz=-n.getZ(i)
  let cover=0,contact=0
  for(const [dx,dy] of dirs){
   const diag=dx*dy!==0?1.4142:1
   let f=0,near=0
   for(let k=0;k<steps.length;k++){
    const s=steps[k]
    const X=x+s*dx,Y=y+s*dy
    if(X<0||Y<0||X>=W||Y>=H)break
    const m=h[Y*W+X]
    if(!m)continue
    // Subpixel sample origin, stable at narrow folds and oblique edges.
    const du=X-u[i],dv=Y-v[i],rise=(m-z)*D-.45
    const dot=(nx*du+ny*dv+nz*rise)/Math.sqrt(du*du+dv*dv+rise*rise)
    const exposed=Math.max(0,dot-.052)
    f=Math.max(f,exposed/(1+.009*diag*s))
    if(k<3)near=Math.max(near,exposed*sat(rise/(.32*diag*s)))
   }
   cover+=f*(1+.26*dy/diag)
   contact+=near
  }
  const occ=sat(cover*.125),close=sat(contact*.125)
  const shelter=sat((v[i]/H-.854)/.146)
  // Broad sky remains readable on the shield. Narrow shadowing at a fold
  // depends on geometry in its immediate neighbourhood, not absolute height.
  const ambient=(1-.56*occ)*(1-.34*close)
  const sky=(1.076+.092*ny)*(1-(old?.06:.125)*shelter)
  const light=sky*ambient+.043*occ
  const cool=.016+.042*occ
  c[3*i]=light*(1-cool);c[3*i+1]=light;c[3*i+2]=light*(1+cool)
 }
 geo.setAttribute('color',new BufferAttribute(c,3))
}
// Smooth sky fill under the eaves. A proxy parameterised by the actual
// extent of each model and its openings. No historic exposure is implied.
export function hallLight23(m,h){
 const {position:p,color:c,normal:n}=m.geometry.attributes
 const span=h.deep*.5
 for(let i=0;i<c.count;i++){
  const x=Math.abs(p.getX(i)),y=p.getY(i)-h.platform,z=Math.abs(p.getZ(i))
  if(x>h.half||z>h.d||y<-.03||y>h.column+.7)continue
  const up=sat(y/h.column),edge=Math.max(x/h.half,z/h.d)
  const open=Math.exp(-Math.max(0,span-z)*.48)*(.54+.46*Math.exp(-x/Math.max(.4,h.opening)))
  const roof=sat((up-.62)*2.8)*(1-.45*edge)
  const low=sat(1-y*2.2)
  const sky=(.68+.27*edge+.36*open)*(1-.36*roof)*(1-.19*low)
  const bounce=.12*(1-up)*Math.max(0,-n.getY(i))
  c.setXYZ(i,c.getX(i)*(sky+bounce),c.getY(i)*(sky+.057*open+.7*bounce),c.getZ(i)*(sky+.135*open+.45*bounce))
 }
}
