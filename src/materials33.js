import {detail35} from './patina35.js'
import {sample33} from './samples33.js'
// Show the exact grayscale fields used for rendering. Keep provenance separate
// from archival claims. Opening this panel never requests an external texture.
const patterns=[
 ['grain','木作','fine_grained_wood','木纹、孔隙明暗与木面反光'],
 ['rock','庭石','rock_face_03','岩面明暗，标准档叠加法线与粗糙度'],
 ['thread','织物','rough_linen','帘幕与软垫的纤维'],
 ['mineral','抹灰','plastered_wall_02','墙地表面的颗粒']
]
export function materials33(show,back){
 const el=document.createElement('article')
 el.innerHTML='<h1>木作与表面</h1><span class="tag">同类材质参考 · 推测生成</span><p>这是模型实际使用的明暗纹理。点图可查 Poly Haven 的原始样本。它们不能确定圆明园的树种、织料、原色或保存状况。</p><div class="swatch33"></div><h2>能从实物核对什么</h2><p>明间宝座、七屏式床与荷纹炕桌的外廓参考故宫博物院藏品。这里的雕饰、位置及组合仍是试排，未核实具体位置。</p><p><a target="_blank" rel="noopener" href="https://www.dpm.org.cn/collection/gear/230928.html">紫檀木嵌玉宝座</a>　<a target="_blank" rel="noopener" href="https://www.dpm.org.cn/collection/gear/230694.html">紫檀木雕荷花纹炕桌</a>　<a target="_blank" rel="noopener" href="https://www.dpm.org.cn/collection/gear/230944.html">紫檀木雕夔龙纹床</a></p><p>九州清晏东西两路室内按模型的窗台、门洞和光源方向估算采光。窗纸透光率、照度和陈设位置尚未实测。</p><p>核实时请附原图出处、拍摄时间、部位、比例尺及色卡。没有尺寸依据的照片只用于观察形态。</p>'
 for(const [kind,name,slug,usage] of patterns){
  const tex=kind==='grain'||kind==='rock'?detail35(kind).image:null
  const {w,h,bytes}=tex?{w:tex.width,h:tex.height,bytes:tex.data}:sample33(kind),c=document.createElement('canvas')
  c.width=w;c.height=h;c.setAttribute('aria-label',name+'纹理')
  c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(bytes.buffer),w,h),0,0)
  const link=document.createElement('a');link.href='https://polyhaven.com/a/'+slug;link.target='_blank';link.rel='noopener'
  const note=document.createElement('small');note.textContent=usage
  link.append(c,name,note);el.querySelector('.swatch33').append(link)
 }
 const go=document.createElement('button');go.className='chip';go.dataset.field34='全部';go.textContent='查《大美圆明园》13 张图版记录';el.append(go)
 if(back){
  const line=document.createElement('div');line.className='types30'
  const b=document.createElement('button');b.textContent='返回本件依据';b.onclick=back;line.append(b);el.prepend(line)
 }
 show(el)
}

