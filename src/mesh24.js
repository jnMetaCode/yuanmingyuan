import * as T from 'three'
import {keyHall} from './imperialPlan.js'
import {furnish24} from './furniture24.js'
import {hanging24} from './hanging24.js'
export function buildMarker23(r,textures={}){
 const h=keyHall(r.hall),group=new T.Group(),cards=[]
 group.position.set(h.pos[0],h.platform,h.pos[1]);group.rotation.y=-h.rad;group.name=r.name
 const {aim,stand}=/^ZD0[3-9]$|^JZ0[45]$/.test(r.id)?furnish24(r,h,group):hanging24(r,h,group,textures)
 let faces=0
 group.traverse(m=>{if(m.isMesh){cards.push(m);m.userData.exhibit24=r.id;faces+=(m.geometry.index||m.geometry.attributes.position).count/3}})
 group.updateMatrixWorld(true)
 const box=new T.Box3(),v=new T.Vector3(),inv=group.matrixWorld.clone().invert()
 for(const o of cards){const a=o.geometry.attributes.position,mat=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)
 for(let i=0;i<a.count;i++)box.expandByPoint(v.fromBufferAttribute(a,i).applyMatrix4(mat))}
 const size=box.getSize(v).toArray().map(n=>n.toFixed(3)).join(' × ')
 return {h,group,aim,stand,cards,box,faces,size}
}
export const metrics24=s=>'<p><b>模型对读</b>　'+s.faces.toLocaleString('zh-CN')+' 个三角面。按殿内横向、高、进深量取，整组包围盒为 '+s.size+' 模型米。含支架、边框或两件间距，仅用于查模。原件尺寸以档案为准。</p>'
