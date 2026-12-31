import {occlusion} from './occlusion14.js'
// Keep the bake tied to vertex order and triangle topology, including LOD.
export function identity14(g){
 let hash=0x811c9dc5
 for(const m of g.children){
  const geo=m.geometry
  const a=geo.attributes.position.array
  // Quantize to millimetres to keep insignificant trig differences out.
  for(let j=0;j<a.length;j++)hash=Math.imul(hash^Math.round(a[j]*1000),0x01000193)
  for(const b of geo.index.array)hash=Math.imul(hash^b,0x01000193)
 }
 return hash>>>0
}
export function shadowHall(g,h,detail){
 const rec=occlusion[h.key+Number(detail)]
 if(!rec||rec[0]!==identity14(g))return g
 const packed=atob(rec[1]);let i=0
 for(const m of g.children){
  const col=m.geometry.attributes.color
  const c=col.array
  for(let j=0;j<c.length;j+=3){
   const blocked=packed.charCodeAt(i++)/63
   const oc=blocked*(m.name.includes('台基')?.35:m.name.includes('屋面')?.52:.65)
   c[j]*=1.105-.97*oc;c[j+1]*=1.098-oc;c[j+2]*=1.078-oc
  }
  col.needsUpdate=true
 }
 g.userData.baked14=i===packed.length
 return g
}
