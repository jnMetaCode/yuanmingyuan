// Hand-plotted sections for the existing comparative furniture studies.
// No sample was traced. P maps local u, v, outward offset to model coordinates.
// Each transverse strip shares edges and is appended to its parent's mesh.
const pair=[-1,1],pi=Math.PI
export function ridge33(B,P,path,r,c=0x935539,deep=1){
 let last
 for(let i=0;i<path.length;i++){
  const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)]
  const [x,y,t=1]=path[i],k=r*t/(Math.hypot(b[0]-a[0],b[1]-a[1])||1)
  const u=(a[1]-b[1])*k,v=(b[0]-a[0])*k
  const row=[B.point(P(x-u,y-v,0),c,.58),B.point(P(x,y,deep*t*r),c,1.31),B.point(P(x+u,y+v,0),c,.71)]
  if(last)for(let j=0;j<2;j++)B.face(last[j],row[j],row[j+1],last[j+1])
  last=row
 }
}
// A C-scroll joined to a tapered return. Chisel ridges and cut-outs share
// rails or face panels. No masks, decals or separate shadow planes.
export function tendril33(B,P,w,h,r,c){
 ridge33(B,P,[[0,0,.64],[.26*w,.05*h],[.48*w,.33*h,1.3],[.63*w,.71*h,1.21],
 [.79*w,h],[.94*w,.93*h],[w,.69*h],[.96*w,.45*h],[.84*w,.36*h],[.766*w,.48*h,.92],
 [.79*w,.63*h,.44]],r,c)
 ridge33(B,P,[[.34*w,.126*h,.28],[.535*w,.095*h,1.44],[.76*w,.20*h,.08]],r*.76,c)
}
export function sprig33(B,P,w,h,r,c=0x955835){
 for(const k of pair)for(const j of pair)tendril33(B,(x,y,z)=>P(k*x,j*y,z),w,h,r,c)
 // elliptical boss set into the meeting of the four scrolls
 const center=B.point(P(0,0,r*1.62),c,1.3),p=[]
 for(let i=0;i<12;i++)p.push(B.point(P(r*1.76*Math.cos(pi*i/6),r*2.27*Math.sin(pi*i/6),0),c,.76))
 for(let j=0;j<12;j++)B.face(center,p[j],p[(j+1)%12])
}
// Rounded square section, widths given as half-dimensions. Local coordinates
// are rotated in plan when used by a longitudinal daybed.
export function post33(B,P,profile,c){
 let prev
 for(const [v,u,w,d,L] of profile){
  const next=[]
  for(let j=0;j<8;j++){
   const a=pi*(j+.5)/4
   next.push(B.point(P(u+Math.cos(a)*w/.924,v,Math.sin(a)*d/.924),c,L))
  }
  if(prev)for(let j=0;j<8;j++){
   const k=(j+1)%8;B.face(prev[j],next[j],next[k],prev[k])
  }
  prev=next
 }
}
// A folded petal fan with a shallow central ridge.
export function lotus33(B,P,w,h,c){
 for(let i=-3;i<=3;i++){
  const t=i*pi/7,k=Math.cos(t),s=Math.sin(t)
  const at=(u,v,r,I)=>B.point(P((u*k+v*s)*w,(v*k-u*s)*h,r*w),c,I)
  const a=at(0,.02,.01,.44),b=at(0,.56,.17,1.3),d=at(0,1,.08,1.14)
  for(const q of pair){
   const e=at(q*.207,.42,.02,.58),f=at(q*.187,.759,.032,.86)
   B.face(a,e,b);B.face(b,e,f,d)
  }
 }
}
