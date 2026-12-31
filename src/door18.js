// 正大光明殿，道咸改建后。国图样001-2（《圆明园大宫门区历史文脉调查研究》图2-5）
// 南七间、北明次三间各四扇。档图不提供开扇姿态与部件实测。
// Reuse the existing visual envelope. The gap is a render tolerance, not a relic measurement.
export const mainPostRadius=.237
const base=mainPostRadius*1.65,halfDepth=.053+.031/2, gap=.01
const stack=base+gap+halfDepth,step=2*halfDepth+gap
export const mainLeaf=width=>(width-2*(base+gap))/4
export const mainOffset=j=>stack+(j%2)*step
export function blockedByMainLeaves(h,x,z){
 // The two stacks in an open bay face +Z as in the previous walking model.
 const centre=h.b[3]/2,near=centre-stack-step-halfDepth,far=centre-stack+halfDepth
 const reach=mainLeaf(h.b[3]),pad=.205
 if(x<near-pad||x>far+pad)return false
 return (z>h.deep/2-pad&&z<h.deep/2+reach+pad)||(z> -h.d-pad&&z< -h.d+reach+pad)
}
