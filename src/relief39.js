// Local terrain study. The plan description gives relative directions only.
// The crests below are hypotheses in the project grid, not contour readings.
import {mXY,metre} from './imperialPlan.js'
import {batch} from './woodHall.js'
const step=2*metre
function ridge(u,v,nx,nz,humps){
 const [x,z]=mXY([u,v]),w=nx+1,h=new Float32Array(w*(nz+1))
 for(let j=1;j<nz;j++)for(let i=1;i<nx;i++){
  const a=u+2*i,b=v+2*j
  let height=0
  for(const [cx,cz,rx,rz,rise] of humps){
   const d=((a-cx)/rx)**2+((b-cz)/rz)**2
   if(d<1)height+=rise*(1-d)**2
  }
  h[j*w+i]=height*(1+.078*Math.sin(a*.33+b*.22)+.042*Math.sin(b*.47-a*.31))
 }
 return {x,z,w,nx,nz,h}
}
const ridges=[
 ridge(622,984,122,86,[
  [676,1073,27,20,4.1],[738,1051,50,28,8.4],[711,1063,24,17,2.9],
  [761,1047,23,18,3.2],[771,1010,26,19,4.9],
  // Low shoulders, interrupted at the two halls and the route to the bridge.
  [651,1098,24,32,2.9],[664,1118,27,21,3.3],[643,1134,18,17,1.65],
  [685,1096,14,10,1.3],[714,1083,21,10,1.7],
  [757,1078,24,19,3.8],[763,1095,14,8,1.05],
  [807,1047,48,28,6.4],[842,1059,24,16,2.3],[797,1076,17,12,1.95]
 ]),
 ridge(868,962,43,24,[[907,986,32,12,3.4],[925,988,18,10,1.8]])
]
// Same diagonal as the visible triangles. Heights are continuous across cells.
export function rise39(x,z){
 for(const r of ridges){
  const a=(x-r.x)/step,b=(z-r.z)/step
  if(a<0||b<0||a>=r.nx||b>=r.nz)continue
  const i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,k=i+j*r.w,{w,h}=r
  return u+v<=1?h[k]*(1-u-v)+h[k+1]*u+h[k+w]*v:
   h[k+w+1]*(u+v-1)+h[k+w]*(1-u)+h[k+1]*(1-v)
 }
 return 0
}
export function relief39(root,ground){
 const B=batch()
 for(const {x,z,w,nx,nz,h} of ridges){
  const idx=new Map()
  function vertex(i){
   if(!idx.has(i)){
    const X=x+i%w*step,Z=z+Math.floor(i/w)*step
    // Smoothly blend dry crests into the lawn. Use the same vertex heights
    // for local exposure so the shaded face stays fixed during camera moves.
    const height=h[i],dx=(h[i+1]-h[i-1])/(2*step),dz=(h[i+w]-h[i-w])/(2*step)
    const tint=Math.min(1,height/1.6)
    const light=1+tint*(-.21+.36*dx-.25*dz+.09*Math.sin(.26*X+.14*Z))
    idx.set(i,B.point([X,height,Z],0xbace8e,light))
   }
   return idx.get(i)
  }
  function triangle(a,b,c){
   if(h[a]+h[b]+h[c]>0)B.face(vertex(a),vertex(b),vertex(c))
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
   const a=j*w+i
   triangle(a,a+w,a+1);triangle(a+1,a+w,a+w+1)
  }
 }
 const m=B.finish(root,ground,'后湖北侧山地 · 推测生成')
 m.castShadow=false
 m.userData.evidence28='<h1>后湖北侧山地</h1><span class="tag">推测生成 · 未核实具体位置</span><p>王淑芳《圆明园、绮春园、长春园三园地盘河道全图》印页 92 描述杏花春馆与慈云普护北面的山地。印页 96 说明原图未注比例，作者推断它与同治重修规划有关。</p><p>这里仅试排相对方位。山脊、两侧缓坡、坡度、树位及配色为游览示意，尚缺同年代等高线与实测控制点。</p>'
 return m
}
