import {field34} from './field34.js'
import {measures34} from './compare34.js'
export function page34(id){
 const d=field34.find(t=>t.page===String(id)),m=measures34[id]
 if(!d)return ''
 const row=(label,n)=>'<div><span>'+label+'</span><b>'+n.join(' × ')+'</b></div>'
 return '<section class="plate34" data-page34="'+id+'"><small>拆页 '+d.page+'　/　印页 '+(Number(id)-27)+'　·　'+d.site+'</small><h3>'+d.feature+'</h3><p>'+d.seen+'</p>'+
 (m?'<div class="measure34">'+row('标准模型',m.full)+row('省内存模型',m.lite)+row('标准减书载',m.dev)+'</div><small>局部轴长 × 宽 × 高，厘米。端点未统一，差值不能视作测绘误差。</small>':'')+
 '<p class="limit34">'+d.limit+'</p>'+(m?'<button class="chip" data-look34="'+m.id+'">近看'+m.name+'首</button>':'')+'</section>'
}
const topics=['全部','西洋楼','海晏堂','大水法','观水法']
export function reader34(show,focus,jump,by){
 const pane=document.getElementById('detail')
 function view(topic){
  if(!topics.includes(topic))topic='全部'
  const rows=field34.filter(r=>topic==='全部'||topic===r.site)
  show('<article class="read34"><small>图版复核　/　沿用第 34 版</small><h1>《大美圆明园》</h1><p>已核对 13 张高清拆页。其余 492 张原图待接收。平面图用来阅读布局，器物照片用来看轮廓。九州清晏的庭石、草木、漆面和室内采光仍属推测生成。</p><div class="types30">'+topics.map(t=>'<button data-field34="'+t+'" aria-pressed="'+(topic===t)+'">'+t+'</button>').join('')+'</div>'+
  (topic==='全部'||topic==='海晏堂'?'<details><summary>为什么模型与书载尺寸有差异</summary><p>在铜首自身坐标中，以口鼻方向为长、左右为宽、竖向为高，计入模型缩放，排除袍身和展示底座。书载摆姿与量测端点尚不明确。保留当前比例，马、猪、兔暂停修模。数值只用于复核。</p></details>':'')+
  rows.map(r=>page34(r.page)).join('')+
  (['大水法','观水法'].includes(topic)?'<button class="chip dark" data-site34="'+(topic==='观水法'?'guan':'da')+'">前往'+topic+'</button>':'')+'</article>')
 }
 pane.addEventListener('click',event=>{
  const data=event.target.closest('button')?.dataset
  if(!data)return
  if(data.field34)view(data.field34)
  if(data.look34!==undefined)focus(Number(data.look34))
  if(data.site34)jump(by(data.site34))
 })
 document.getElementById('reader34').onclick=()=>view('全部')
 return view
}

