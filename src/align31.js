import {world,pixel} from './imperialPlan.js'
import {roofs} from './folioData.js'
const neighbours={JD06:289,JD07:289,JD08:289,JD09:271,JD13:284,JD14:274}
export function alignment31(e){
 const i=e.outline[0]??neighbours[e.id],P=roofs[0][i]
 const [x,y]=pixel(...e.frame.pos),panel=[]
 for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])
  panel.push(pixel(...world(e.frame,u*e.w*.5,v*e.d*.5)))
 let inRing=false
 if(P)for(let a=P.length-1,b=0;b<P.length;a=b++){
  const [X,Y]=P[a],[U,V]=P[b]
  if((Y>y)!==(V>y)&&x<X+(U-X)*(y-Y)/(V-Y))inRing=!inRing
 }
 const tag=P?'Y'+String(i+1).padStart(3,'0'):'无独立图斑'
 const label=P?(e.outline.length?'参考整片或其中一段':'与同组房廊共用图斑'):'依据文字与院落关系试排'
 return {i,P,x,y,tag,label,panel,inRing}
}
export function plateCard31(e,base){
 const {i,P,x,y,tag,label,panel,inRing}=alignment31(e)
 const points=[...P||[],...panel],xs=points.map(a=>a[0]),ys=points.map(a=>a[1])
 const ox=(Math.min(...xs)+Math.max(...xs))/2,oy=(Math.min(...ys)+Math.max(...ys))/2
 const k=Math.min(272/Math.max(40,Math.max(...xs)-Math.min(...xs)),114/Math.max(23,Math.max(...ys)-Math.min(...ys)))
 const X=x=>+(150+(x-ox)*k).toFixed(2),Y=y=>+(75+(y-oy)*k).toFixed(2)
 const path=r=>r.map(([a,b])=>X(a)+','+Y(b)).join(' ')
 const nearby=roofs[0].filter(r=>r.some(([a,b])=>Math.abs(X(a)-150)<162&&Math.abs(Y(b)-75)<90))
 const guide=nearby.map(r=>'<polygon points="'+path(r)+'" fill="'+(r===P?'#699b89':'#ddd8c7')+'"/>').join('')
 const hit=P?(inRing?'中心落在候选范围内。':'中心偏离图斑，待核。'):'尚不能对照单体。'
 return '<h2>按底图核对位置</h2><svg role="img" aria-label="'+tag+'与模型外柱范围叠图" viewBox="0 0 300 150" style="display:block;width:100%;height:auto;aspect-ratio:2;stroke:none;border-radius:6px;background:#f2eddf"><defs><pattern id="grid31" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 14 V0 H14" stroke="#aca58a" opacity=".35" fill="none"/></pattern></defs><path d="M0 0H300V150H0Z" fill="url(#grid31)"/>'+guide+'<polygon points="'+path(panel)+'" stroke="#9d361f" stroke-width="2" fill="#bd5937" fill-opacity=".14"/><circle cx="'+X(x)+'" cy="'+Y(y)+'" r="3.1" fill="#a6341a" stroke="white" stroke-width="1.1"/></svg><p><small>朱线为试排外柱范围，圆点为模型中心。'+(P?'绿色为候选图斑 <b>'+tag+'</b>。':'此处无可单独辨认的正殿图斑。')+'灰色为邻近图斑。</small></p><p>'+label+'。'+hit+'底图沿用桥梁研究附图，原图像素坐标约为（'+x.toFixed(1)+'，'+y.toFixed(1)+'）。中心对上仍不能确认房名、边界或年代。</p><div class="types30">'+(P?'<a target="_blank" rel="noopener noreferrer" href="'+base+'/park/index.html?roof='+tag+'">查看 '+tag+' ↗</a>':'')+'<a href="'+base+'/park/alignment31.csv" target="_blank" rel="noopener noreferrer">下载房廊对照表 ↗</a></div>'
}
