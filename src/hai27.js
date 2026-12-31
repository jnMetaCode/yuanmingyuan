// Preserve the V16 roof joins and the two V15 glaze maps on the V24 full
// pitch. Colours and gloss are display parameters, not spectral measurements.
// The western packet is already in its correct local frame. Do not rotate or
// reposition a mesh, a staircase, a clock figure or the water sheet here.
import {roofFinish} from './glaze15.js'

export function restoreHai27(scene,{low=false}={}){
 scene.traverse(o=>{
  if(!o.isMesh||o.userData.zodiacIndex!=null)return
  const m=o.material,field=m.name==='海晏堂 · 坡面'
  if(!field&&m.name!=='海晏堂 · 脊饰')return
  if(!o.geometry.attributes.uv||m.userData.glaze15)return
  const glazed=roofFinish(m,field)
  if(low)glazed.map.anisotropy=1
  o.material=glazed
  m.dispose()
 })
}
