import * as T from 'three'

export const courtProof39='<h1>海晏堂 · 西池前庭</h1><span class="tag">铺地与树位推演 · 未核实具体位置</span><h2>铜版图上能辨认什么？</h2><p>第十图《海晏堂西面》可见石池、折转的双梯和两侧树木。图中池前铺缝在中轴和两边方向不同。画幅只到池前一段，不能据此量出整座庭院。</p><h2>模型补了哪些部分？</h2><p>铺缝方向参照画面。路宽、石色、收边、延伸长度、株位和林下草木均为推测生成。树影随模拟光源变化。现状照片只能对照遗址，整园坐标仍待配准。</p><div class="sources"><a target="_blank" rel="noopener noreferrer" href="https://www.dpm.org.cn/collection/paint/370850.html">故宫博物院 · 海晏堂西面</a></div><div class="types30"><button id="courtProof39">参与核实 · 西池测点 HY-10</button></div>'

// Use the local frame of the existing slab before the packet's quarter turn.
// Only the western foreground is inferred. Retain level, matrix and mask.
export function court39(o,pitch){
 const position=[],uv=[],colors=[],indices=[]
 function strip(x0,x1,z0,z1,theta,gain,falloff=false){
  const n=position.length/3,c=Math.cos(theta),s=Math.sin(theta)
  const w=Math.ceil(x1-x0),d=Math.ceil(z1-z0)
  for(let j=0;j<=d;j++)for(let i=0;i<=w;i++){
   const x=x0+i/w*(x1-x0),z=z0+j/d*(z1-z0)
   position.push(x,z>30.5?.012:0,z)
   uv.push((x*c+z*s)/pitch,(x*s-z*c)/pitch)
   const edge=falloff?T.MathUtils.smoothstep(Math.abs(x),10,19):0
   // Dapple toward the tree line. Keep the central approach unobstructed.
   const fringe=edge*T.MathUtils.smoothstep(z,0,9)
   const mottling=.5+.23*Math.sin(2*x+z)*Math.cos(z*.81-x*.61)+.22*Math.cos(z*2.1+.72*x)
   const base=T.MathUtils.smoothstep(z,4.4,5.25)
   const v=gain*(1-fringe*.48*mottling)*(1-.19*(1-base)*T.MathUtils.smoothstep(z,3,4.4))*(.95+.035*Math.sin(x*.72+z*.48)+.034*Math.cos(z*1.46-x*.4)-edge*.31)
   colors.push(v,v*.963,v*.908)
   if(i&&j){
    const k=n+j*(w+1)+i
    indices.push(k-w-2,k-1,k,k-w-2,k,k-w-1)
   }
  }
 }
 strip(-19,19,-28.5,4.5,0,.84,true)
 strip(-1.85,1.85,4.5,30.5,0,.87)
 for(const s of [-1,1]){
  function band(a,b,z,t,angle,gain){strip(s>0?a:-b,s>0?b:-a,z,t,s*angle,gain,true)}
  band(1.85,2.06,4.5,30.5,0,.46)
  band(2.06,18.56,4.5,30.1,Math.PI/4,.76)
  band(18.56,19,4.5,30.1,0,.46)
  band(2.06,19,30.1,30.5,Math.PI/2,.47)
  band(1.85,2.06,30.5,39,0,.46)
 }
 strip(-1.85,1.85,30.5,39,0,.85)
 const g=new T.BufferGeometry()
 for(const [k,a,n] of [['position',position,3],['uv',uv,2],['color',colors,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,n))
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox()
 o.geometry.dispose();o.geometry=g;o.material.vertexColors=true
 o.userData.evidence28=courtProof39;o.userData.label28='海晏堂 · 前庭铺地'
}
