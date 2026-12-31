// A few patches on the water side of the terrace. Coordinates are relative
// to the model, never survey points. Both detail levels share the same stems.
import {world,pixel} from './imperialPlan.js'
const {sin,cos,PI}=Math
export function shallows39(h,herb,wet,level,lite){
 let seed=6188
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const greens=['#758c46','#537844','#819d55','#577843','#698940']
 const add=(x,y,z,c,k)=>herb.point([x,level+y,z],c,k)
 function stem(x,z,h,rot){
  const u=.005*cos(rot),v=.005*sin(rot)
  herb.face(add(x-u,-.02,z-v,'#55622b',.39),add(x+u,-.02,z+v,'#55622b',.39),
   add(x+u,h,z+v,'#819641',.8),add(x-u,h,z-v,'#819641',.8))
 }
 function flower(x,z,y,rot){
  // Curved, cupped petals in two staggered whorls.
  const r=.075,y0=y+.014
  stem(x,z,y0,rot)
  stem(x,z,y0,rot+PI/2)
  const n=lite?6:9
  for(let j=0;j<(lite?1:2);j++)for(let i=0;i<n;i++){
   const a=rot+2*PI*(i+.5*j)/n,u=cos(a),v=sin(a)
   const pt=(d,b,w,c,k)=>add(x+r*(d*u-w*v),y0+b*r,z+r*(d*v+w*u),c,k)
   const left=pt(.61-j*.2,.32+j*.27,.26,'#f8daca',.99),right=pt(.61-j*.2,.32+j*.27,-.26,'#f4c8bd',.91)
   herb.face(pt(0,0,0,'#ffcd76',.79),left,right)
   herb.face(right,left,pt(1-j*.43,.87+j*.45,0,'#d67c86',.95))
  }
 }
 for(const [a,b,count] of [[-24,20,27],[-16,20,36],[-12,22,21],[-7,21,32],[6,22,27],[12,18,35],[19,20,16],[27,15,30]]){
  for(let i=0;i<count;i++){
   const t=i*2.4,dist=Math.sqrt(i)*(.4+random()*.18)
   const [x,z]=world(h,a+cos(t)*dist,b+.68*sin(t)*dist)
   const rot=random()*2*PI,r=.11+random()*.18,c=greens[Math.floor(random()*5)],rise=random()**3
   if(lite&&i%3===2||!wet(...pixel(x,z)))continue
   const y=.016+rise*.079
   if(rise>.12)stem(x,z,y,rot)
   const center=add(x,y,z,c,.48)
   let last,inner
   const steps=lite?9:18
   for(let j=0;j<=steps;j++){
    const angle=rot+6.02*j/steps,s=sin(angle),v=cos(angle)
    const rim=y+r*(.17+rise*.32*(.8+sin(angle-rot))+.07*cos(5*angle))
    const id=add(x+r*v,rim,z+.87*r*s,c,.86+.11*sin(3*angle))
    if(lite){
     if(j)herb.face(center,id,last)
    }else{
     // Radial folds and a low midrib lead into the raised lip.
     const mid=add(x+r*v*.72,y+(rim-y)*.48+.008*(j%2),z+.63*r*s,c,.65+.14*(j%2))
     if(j){
      herb.face(center,mid,inner)
      herb.face(inner,mid,id,last)
     }
     inner=mid
    }
    last=id
   }
   if(i%11===0)flower(x,z,y+.18+.095*sin(8*x),rot)
  }
 }
}
