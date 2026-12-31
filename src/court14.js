// Retain small value fluctuations from the generic tile photograph. Its large
// polygonal seams are not evidence for the historical paving of these courts.
import {world} from './imperialPlan.js'
export function aggregate(im){
 if(!im||typeof document==='undefined')return null
 const n=512,mask=n-1,canvas=document.createElement('canvas')
 canvas.width=canvas.height=n
 try{
  const g=canvas.getContext('2d',{willReadFrequently:true})
  g.drawImage(im,0,0,n,n)
  const frame=g.getImageData(0,0,n,n),v=frame.data,raw=new Float32Array(n*n)
  let total=0
  for(let j=0;j<raw.length;j++)total+=raw[j]=(v[4*j]+2*v[4*j+1]+v[4*j+2])*.25
  const sample=(x,y)=>raw[(x&mask)+n*(y&mask)]-total/raw.length
  for(let i=0;i<raw.length;i++){
   const x=i&mask,y=i/n|0
   // Three periodic orientations. Bound albedo to suppress bright joint mortar.
   const k=sample(x,y)+.74*sample(2*y+43,-2*x+15)+.38*sample(3*x+4*y,4*x-3*y)
   const d=140+13*Math.tanh(.044*k)
   v[i*4]=d;v[i*4+1]=d+1;v[i*4+2]=d+2
  }
  g.putImageData(frame,0,0);return canvas
 }catch{return null}
}
// Subdivide only the existing ground quads. A short-range visibility term
// depends on the actual edge locations of the platform and both stairs.
export function shadeApron(b,h,x1,x2,z1,z2,c,y=.014){
 const {half,d,front,rear,terrace,apron,after,opening,step}=h
 const walls=[[half+.7,-d-.7,d+.7]]
 if(terrace)walls.push([terrace[0]/2,d+.7,apron])
 if(front)walls.push([front[0]/2+.72,d+.7,apron])
 if(rear)walls.push([rear[0]/2+.72,-after,-d-.7])
 function split(l,r,bounds){
  let p=[l,r]
  for(const a of bounds)for(const t of [-4,-1.75,-.73,-.28,-.09,0,.09,.28,.73,1.75,4])if(a+t>l&&a+t<r)p.push(a+t)
  return p.sort((a,b)=>a-b).filter((v,i,j)=>!i||v-j[i-1]>.00001)
 }
 const stair=opening+.325
 const X=split(x1,x2,[...walls.flatMap(([w])=>[-w,w]),-stair,stair])
 const Z=split(z1,z2,[...walls.flatMap(([,a,z])=>[a,z]),apron+step,-after-step])
 let prev
 for(const z of Z){
  const row=[]
  for(const x of X){
   let ao=0
   for(const [w,a,l]of walls){
    const dist=Math.hypot(Math.max(0,Math.abs(x)-w),Math.max(0,a-z,z-l))
    ao=Math.max(ao,.44/(1+8*dist)+.16/(1+dist*dist))
   }
   const reach=z>0?z-apron:-z-after
   const ds=Math.hypot(Math.max(0,Math.abs(x)-stair),Math.max(0,-reach,reach-step))
   ao=Math.max(ao,(.23+.29*Math.max(0,1-Math.max(0,reach)/step))/(1+7*ds))
   const [u,v]=world(h,x,z)
   row.push(b.point([u,y,v],c,1-ao,x/5.2,z/5.2))
  }
  if(prev)for(let j=1;j<row.length;j++)b.face(prev[j-1],row[j-1],row[j],prev[j])
  prev=row
 }
}
