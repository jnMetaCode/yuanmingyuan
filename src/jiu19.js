import {rail20,screen20} from './wood20.js'
// Jiang & Liu, Palace Museum Journal 2019(9), p.51, figs.14–15.
// Only the enclosed centre bay and its immediate openings. Coordinate controls
// are the old column lines. The axonometric picture is not a working drawing.
// All member profiles, infill, light values and walk openings are illustrative.
export function centre19(h,add,wall){
 const a=h.lines[3],b=h.lines[4],d=h.deep/2,back=-h.d-h.rear[1]
 const y=h.column-.18
 for(const s of [-1,1]){
  // The 12 divisions are read across the inner span, not through the posts.
  // Show the two central units open for circulation. No hinge type assumed.
  const half=(d-.208)/6
  for(const e of [-1,1])add('side19',[s*a,e*(d-.208)],[s*a,e*half],.152,y)
  add('bridge19',[s*a,-half],[s*a,half],.152,y*(1-rail20),y*rail20)
  // Fig.14 shows side openings at the rear. Preserve the illustrative
  // passage gauge used in the preceding version for the inner doors.
  wall([s*a,-d],[s*b,-d],'plain',.5,1.10)
  wall([s*a,-d],[s*a,back],'screen',.48,1.10)
 }
 // No axial through-door. Fig.15 also terminates the shared space here.
 add('end19',[-a+.208,-d],[a-.208,-d],.152,y)
}

export function drawCentre19(q,box,bead,h,detail,B){
 screen20(q,h,B,bead,detail)
}

// A flat surface may have multiple vertices at grid intersections. Rays
// start slightly toward triangle interiors to avoid self-intersections at
// real corners. Across a flush face, smooth these independent estimates.
// Never merge perpendicular faces, raised trim, or different materials.
export function settle19(g,h){
 const {position:p,color:c,normal:n}=g.children.find(m=>m.name.includes('柱网')).geometry.attributes
 const sets=new Map(),ceil=h.platform+h.column+.16
 for(let i=0;i<p.count;i++){
  if(n.getY(i)>-.999||Math.abs(p.getY(i)-ceil)>.00001)continue
  const key=p.getX(i)+'/'+p.getZ(i)
  if(!sets.has(key))sets.set(key,[])
  sets.get(key).push(i)
 }
 for(const list of sets.values()){
  for(let k=0;k<3;k++){
   const avg=list.reduce((x,i)=>x+c.array[3*i+k],0)/list.length
   for(const i of list)c.array[3*i+k]=avg
  }
 }
 c.needsUpdate=true
 return g
}
