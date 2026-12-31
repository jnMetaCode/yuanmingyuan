import {identity14} from './visibility.js'
import {occlusion} from './occlusion25.js'
import * as T from 'three'
export function indexed(g){
 for(const o of g.children)if(!o.geometry.index)o.geometry.setIndex(new T.BufferAttribute(Uint32Array.from({length:o.geometry.attributes.position.count},(_,i)=>i),1))
 return g
}
export function apply25(g,key){
 const a=occlusion[key+'1']
 if(!a||identity14(indexed(g))!==a[0])return false
 const v=atob(a[1]);let n=0
 for(const o of g.children){
  const {color,position,normal}=o.geometry.attributes
  const uv=new Float32Array(position.count*2)
  const base=o.userData.part25.includes('台')
  for(let i=0;i<position.count;i++){
   const f=1.06-.92*v.charCodeAt(n++)/63
   const k=3*i
   color.array[k]*=f;color.array[k+1]*=f;color.array[k+2]*=f
   const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
   uv[i*2]=(Math.abs(normal.getX(i))>.7?z:x)/3
   uv[i*2+1]=(Math.abs(normal.getY(i))>.7?z:y)/(base?3:6)
  }
  o.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
 }
 return n===v.length
}
