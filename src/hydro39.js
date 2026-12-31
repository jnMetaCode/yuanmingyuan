// Reading guide to the 2018 report. Coordinates below are diagram pixels only.
// Each topic links to printed pages, not viewer page numbers.
export const topics39=[
 {title:'水道',heading:'三条水道如何相接',pages:[80,81,82,79,78],type:'发掘记录',
  blocks:[
   ['两条纵向水道','夯土台西侧为水道一，东侧为水道二，均沿南北方向。简报记载两段各长 23.4 米、宽 0.6 米、深 1.3 米。两端都伸出探方，不能据此认定全长。'],
   ['一条侧向水道','水道三在水道一中段的西壁开口，东西走向，呈丁字相接。记录了宽度和深度，长度待核。'],
   ['容易混淆的两处水口','水道旁汲水池的进水口与十二生肖池中央贝壳石盆分属不同构件。后者的出水剖面、珠数、雕深和材质仍为推测生成。']
  ]},
 {title:'汲水池',heading:'四池分列两侧',pages:[82,83,80],type:'发掘记录',
  blocks:[
   ['两组连接','一、二号汲水池接水道一的东侧，三、四号接水道二的西侧。图中只标组别，未推定每池的安装细节。'],
   ['二号池 · 台西北角','池深约 1.74 米。上口南北 2.58 米、东西 1.54 米，底部南北 1.77 米、东西 1.32 米。'],
   ['进水口 · 西壁偏北','刊载宽 0.60–0.64 米，高 1.18 米。图十四、十五用于核对二号池和进水口，不能把尺寸套用到其余三池或贝壳石盆。']
  ]},
 {title:'门址',heading:'六处门址，四处可通行',pages:[87,90,86,88,85,84],type:'发掘记录',
  blocks:[
   ['南北两面编号相反','南面自西向东为 1、2、3，北面自东向西为 4、5、6。两端四处通往水车间廊道。居中的 2、5 是装饰门。'],
   ['门宽不代表通道','门址 1 宽 1.9 米，可通行。门址 2 宽 2.18 米，不能通行。两者均为蓄水楼门址，不能用作西面正楼入口尺寸。'],
   ['柱础与石柱分记','简报清理柱础 20 个，南 8、北 12。另列石柱 11 个，西 6、东 5。这些遗存不能用于确定远瀛观雕花柱的编号。']
  ]},
 {title:'水循环',heading:'水如何回到高处',pages:[89,88,82,83],type:'简报解释',
  blocks:[
   ['从回水到提水','按简报解释，喷泉池水流入水道。水位上升至一定程度后，开启水门，水进入汲水池，再提升到高处的蓄水池。'],
   ['从蓄水到喷泉','高处的蓄水池称为锡海。水沿铜管送至喷泉，利用高差形成喷水。完整管线、流量和水压尚未核实。'],
   ['大水法水源待证','作者推测两处供水可能有关，发掘没有发现从蓄水楼向东通往大水法的地下水道。图中未绘这条管线。']
  ]},
 {title:'分期',heading:'不同年代的提水方式',pages:[89,88,90],type:'简报所引档案',
  blocks:[
   ['早期 · 水车','据简报所引档案，起初使用水车提水。建筑层数、供水设施与池前石雕应分开核对。'],
   ['1763 年 · 改用辘轳','档案记述水轮等部件损坏后改用人力提水。缺各构件的完整图样，不能从喷泉动画反推设备。'],
   ['1795 年 · 拆管记载','档案另有拆取水法铜管的记载。具体拆除范围与各喷口的停用日期待核。网页停喷仅便于观察石雕，不代表该年原貌。']
  ]}
]
export const doors39=[
 {face:'北',ids:[6,5,4]},
 {face:'南',ids:[1,2,3]}
]
export const blocked39=[2,5]
function diagram(i){
 const svg=(label,contents)=>`<svg viewBox="0 0 340 166" role="img" aria-label="${label}">${contents}</svg>`
 const txt=(x,y,str)=>`<text x="${x}" y="${y}" text-anchor="middle">${str}</text>`
 const rect=(x,y,w,h,cls)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="${cls}"/>`
 if(i===4)return ''
 if(i===3)return svg('简报推释的循环顺序，具体管线位置未知',
  [[12,10,'汲水池'],[202,10,'锡海'],[202,111,'喷泉池'],[12,111,'水道']].map(([x,y,t])=>rect(x,y,126,42,'wet')+txt(x+63,y+27,t)).join('')+
  txt(170,36,'提水 →')+txt(170,137,'← 回流')+txt(265,87,'高差供水 ↓')+txt(75,87,'↑ 启门进水'))
 if(i===2)return svg('上北下南，二号与五号中门不能通行',
  doors39.map(({face,ids},j)=>txt(18,38+j*101,face)+ids.map((id,k)=>{
   const x=38+98*k,blocked=blocked39.includes(id)
   return rect(x,10+101*j,88,44,blocked?'closed':'wet')+txt(x+44,38+j*101,id+(blocked?' 假门':' 通行'))
  }).join('')).join('')+txt(82,88,'西端')+txt(180,88,'蓄水楼')+txt(278,88,'东端'))
 return svg('夯土台两侧水道与汲水池分组，水道三从西接入水道一',
  rect(74,26,13,124,'wet')+rect(292,26,13,124,'wet')+rect(7,78,75,10,'wet')+
  rect(164,29,51,119,'earth')+txt(189,72,'夯土')+txt(189,97,'台')+
  [87,225].map(x=>[38,113].map(y=>rect(x,y,67,25,i===1?'pool':'wet')).join('')).join('')+
  txt(80,19,'水道一')+txt(299,19,'水道二')+txt(39,70,'水道三')+txt(120,86,'池 1、2')+txt(258,86,'池 3、4')+txt(189,19,'北 ↑'))
}
export function waterArchive39(show,inspect,close){
 const box=document.createElement('article')
 box.className='hydro39'
 box.innerHTML=`<small>海晏堂　 /　 遗址与水法</small><h1>蓄水楼与喷泉</h1>
 <nav aria-label="发掘专题"></nav><div data-hydro-body aria-live="polite"></div>
 <footer><button data-pause>停喷看石盆</button><button data-return>返回漫游</button></footer>`
 const nav=box.querySelector('nav'),body=box.querySelector('[data-hydro-body]')
 const local=location.protocol==='file:'&&document.getElementById('private39')
 function select(i){
  for(const [n,b] of Array.from(nav.children).entries())b.setAttribute('aria-pressed',String(i===n))
  const t=topics39[i]
  body.innerHTML=`<h2>${t.heading}</h2><small>${t.type}${i<4?'　·　关系示意，非测绘图':''}</small>
   ${diagram(i)}
   ${t.blocks.map(([title,note])=>`<section><b>${title}</b><p>${note}</p></section>`).join('')}
   <aside><b>《北京文博》2018 年第二辑</b><p>海晏堂蓄水楼发掘简报　·　印页 ${t.pages.join('、')}</p>
   ${local?'<div data-pages></div><p>点页码查看本地原页，保留当前漫游机位。</p>':'<p>本机报告的离线古今漫游可查看对应页图。</p>'}</aside>`
  if(local)for(const page of t.pages){
   const a=document.createElement('a')
   a.textContent='第 '+page+' 页 ↗'
   a.href='./pages/'+(page+26)+'.jpg'
   a.target='_blank';a.rel='noopener noreferrer'
   body.querySelector('[data-pages]').append(a)
  }
  document.getElementById('drawer').scrollTop=0
 }
 topics39.forEach((t,i)=>{
  const b=document.createElement('button')
  b.textContent=t.title;b.onclick=()=>select(i);nav.append(b)
 })
 box.querySelector('[data-pause]').onclick=inspect
 box.querySelector('[data-return]').onclick=close
 show(box);select(0)
}
