import {taskPage39} from './routes39.js'
import {designOf} from './design38.js'
import {designGate39,reviewRule23} from './rubric.js'
import {ref29,relative29,number29} from './atlasEvidence29.js'
import {describe24} from './verify24.js'
import {gaps24} from './gaps24.js'
import {plates25} from './plates25.js'
import {by,stops,near,baseURL,atId,mapLink} from './places25.js'
import {compare25} from './map25.js'
import {entries} from './archive.js'
import {code25} from './registry25.js'
import {pixel,local} from './imperialPlan.js'
import {roofs} from './folioData.js'
import {records23,names23,sources23,extraSources29} from './objects23.js'
const $=k=>document.getElementById(k)
const a=(u,t,cls='')=>'<a target="_blank" rel="noopener noreferrer" class="'+cls+'" href="'+u+'">'+t+' ↗</a>'
const tag=t=>'<span class="tag">'+t+'</span>'
const note=(k,v)=>'<div class="record"><b>'+k+'</b><p>'+v+'</p></div>'
const match=(r,i)=>r?.findLast(v=>v[0]<=i)?.[1]

const links=lst=>'<div class="sources">'+lst.filter((v,i)=>v&&/^https?:/.test(v[1])&&lst.findIndex(p=>p?.[1]===v[1])===i).map(([t,u])=>a(u,t)).join('')+'</div>'
const fmt=ar=>ar.map(v=>Number(v).toFixed(2)).join(' / ')
export function proof25({show,jump,showPiece,share,toast,sight}){
 const task=(k,hit)=>a(taskPage39+'?at='+k+'&view='+encodeURIComponent(sight(hit).split('?')[1])+'#'+k,'参与核实 · '+k,'chip dark')
 function item(r,hit){
  let t=by(r.hall),x=hit?.object?.userData?.finish
  const other=records23.filter(a=>a.hall===r.hall&&a.style!=='book')
  show('<h1>'+r.name+'</h1>'+tag('推测生成 · 未核实具体位置')+'<p>'+names23[r.hall]+' · '+r.time+'</p>'+note('文献记载',r.basis)+note('模型与原件差异',r.why)+'<p>还需核实　'+r.need+'</p>'+links([sources23[r.source],...(extraSources29[r.id]||[]),...(['ZD08','ZD04'].includes(r.id)?[['斯当东 · 1797 年刊英使记录卷二，第 128 页及附图','https://upload.wikimedia.org/wikipedia/commons/0/0e/California_Digital_Library_%28IA_authenticaccount02stau%29.pdf#page=154']]:[])])+task(r.id,hit)+a(baseURL+'/visit/index.html#'+r.id,'旋转近看','chip')+'<h2>同殿试放 · 逐件切换</h2>'+other.map(v=>'<button class="chip" data-piece="'+v.id+'">'+v.name+'</button>').join(''))
  for(const b of $('detail').querySelectorAll('[data-piece]'))b.onclick=()=>showPiece(b.dataset.piece,true)
 }
 function open(t,hit=null){
  let id=t?.task||'ALL-04',title=t?.name||'图面参照',known=t?.basis,model=t?.model,need=t?.need,sources=t?.sources||[],extra='',spot=hit?.point,level='景区研究',reference=null,contextual=false,scene=t,group='',partInfo
  if(hit){
   const o=hit.object,d=o.userData,chain=[]
   for(let v=o;v;v=v.parent)chain.push(v)
   const get=k=>chain.find(x=>x.userData[k]!=null)?.userData[k]
   if(get('exhibit24'))return item(records23.find(r=>r.id===get('exhibit24')),hit)
   const house=get('added25'),old=get('hall24'),surface=match(d.surface25,hit.faceIndex),[mx,my]=pixel(spot.x,spot.z)
   const nearPoint=entries.filter(x=>x.point&&!x.bridge&&(surface?.garden==null||x.garden===surface.garden)).sort((x,y)=>Math.hypot(mx-x.point[0],my-x.point[1])-Math.hypot(mx-y.point[0],my-y.point[1]))[0]
   const plant=get('plant25')
   if(plant){
    scene=by(plant.key);id=code25(scene,7);title=plant.name;level='图咏植被 · 具体位置待核';known=plant.basis;model='仅按图咏标示群落方向，不能推出株数、品种及树位。';need=plant.need;sources=[['《日下旧闻考》卷八十 · 牡丹与古松','https://ctext.org/wiki.pl?chapter=730753&if=gb&remap=gb'],...scene.sources]
   }else if(get('bank28')){
    scene=null;id='ALL-02';title='临水与外围林影 · 环境示意';level='植被配置 · 株位待核';known='园方植物研究介绍临水植物配置和福海的开阔水面。';model='取图面岸线近旁与正大光明外围的陆地渲染林影。树种、位置、大小与数量均为环境示意。';need='查同年园工清册、树穴定位与种植图。';sources=[['园方 · 正大光明咏','https://www.yuanmingyuanpark.cn/ymyyj/yj016/201012/t20101226_229480.html'],['园方 · 临水植物配置','https://www.yuanmingyuanpark.cn/ylxs/zwhh/201012/t20101206_227337.html'],['园方 · 历史植被考证','https://www.yuanmingyuanpark.cn/ymyyj/yj013/201012/t20101223_229305.html']]
   }else if(house){
    scene=by(house);const key=get('part25')||match(get('ranges24'),hit.faceIndex)
    const info=scene.parts[key]||[scene.basis,scene.model,scene.need]
    ;[known,model,need]=info
    const i=/台/.test(key)?4:/柱/.test(key)?2:/窗/.test(key)?5:/屋/.test(key)?(scene.key==='qin'?5:6):7
    title=scene.name+' · '+(key||'主建筑');id=code25(scene,i);level='构件组 · 具体位置待核';sources=scene.sources
    extra='<p>殿内局部 X / Z　'+fmt(local(scene,spot.x,spot.z))+' 模型米</p>'
   }else if(surface){
    scene=null;level='平面图层 · 待核'
    if(surface.bridge){
     const e=entries.find(r=>r.bridge&&surface.bridge.endsWith(r.code)&&['圆','长','绮'][r.garden]===surface.bridge[0])||entries.filter(r=>r.bridge).sort((a,b)=>Math.hypot(...[a.point[0]-mx,a.point[1]-my])-Math.hypot(b.point[0]-mx,b.point[1]-my))[0]
     reference=e;level='推测生成 · 桥面形制待核';title='桥位 · '+surface.bridge;id=atId(e);known='研究图上有桥位记号。对应索引 '+e.name+' 仍需核对。';model='用简化桥面衔接两岸，桥宽包含通行容差。';need='比对原图两岸端点、桥型、跨数与年代。'
    }else{
     const {garden,roof}=surface,pts=roofs[garden][roof],anchor=relative29(garden,roof);reference=anchor;contextual=true
     title=['圆明园','长春园','绮春园'][garden]+' · 屋面 '+number29(garden,roof);id=atId(anchor)
     known='可见平面外轮廓，共 '+pts.length+' 个描图点。同园图斑附近的注记为「'+anchor.name+'」，两者归属未核。'
     model='保留地面投影。未推演屋高、门窗和用途。';need='查对应年代的平面、方位与柱网，确认这条轮廓属于何处。'
     if(surface.inferred){
      title+=' · 推测生成';level='推测生成 · 未核实具体位置'
      model='依据图面轮廓生成浅色体量。屋高、坡度、檐口和屋脊由展示规则推算。瓦垄、檐下木作及墙脚分格仅作示意，门窗位置和材质待核。一块轮廓可能包含多座建筑，未复原内部，不计入核验得分。'
      need='请先核对该图斑的年代和归属，再查样式雷图、测绘剖面、遗址柱网与标高。下方为最近图档的线索入口。'
     }
    }
    sources=[['圆明园管理处 · 历史桥梁研究','https://www.yuanmingyuanpark.cn/xs/yjbg/202007/t20200729_4416663.html']]
   }else{
    const q=describe24(hit),prefix=q.id.split('-')[0]
    scene=old?by(old):by(({HY:'hai',DS:'da',GS:'guan',YY:'ying',FH:'lake'})[prefix])
    const [subject,k,n,src]=gaps24[q.id]
    title=q.title;id=q.id;known=k;extra=q.extra?'<p>'+q.extra+'</p>':'';need=n;level='关联核查 · 未逐面确认'
    model=(scene?.model||'依底图作场景示意，高程及精确位置待核。')+' 对应复查方向为「'+subject+'」。'
    sources=[...src,...(scene?.sources||[])]
    if(/贝壳形石盆/.test(q.title)){
     id='HY36';known='L0376、L0124、L0223 三张原图中可辨放射肋、中央叠瓣和脊上珠列。'
     model='对照 L0122、L0124 补内壁上部珠列，调整叠扇与外槽，珠数与雕深待核。避开凸起的演示水流为推测生成。'
     need='发掘简报图十四、十五为二号汲水池与进水口。石盆仍需带尺度的正侧面、盆沿和出水口剖面。';sources=scene?.sources||[]
    }
    if(!scene&&nearPoint)extra='<p>最近注记　'+nearPoint.name+'　'+a(baseURL+'/atlas/index.html#'+atId(nearPoint),'图档')+'</p>'
   }
  }
  const s=scene,loc=spot?'<details><summary>定位与复查编号</summary><p>图面 X / Y　'+fmt(pixel(spot.x,spot.z))+'</p><p>场景 XYZ　'+fmt(spot.toArray())+' 模型米</p><p>构件面号 '+hit.faceIndex+'，仅用于本版模型内定位，非文物编号或测绘坐标。</p>'+extra+'</details>':''
  const ref=ref29(reference||s?.archive)
  const compareRef=ref?note(contextual?'邻近地名线索 · 不能认作此建筑':'资料对读',ref[2])+'<p>'+ref[3]+'</p>'+links([ref]):''
  const gallery=s?.archive?a(baseURL+'/atlas/index.html#'+atId(s.archive),'三园图档','chip'):''
  const comparison=s?'<h2>底图与模型</h2><canvas id="plate" width="650" height="345"></canvas><p class="muted">'+(s.hall?'青框为模型宽深参数。'+(s.hall?.base?'褐框为候选屋面轮廓。':''):'')+'绿点为模型锚点。'+(spot?'红点为选中位置。':'')+'两期地图均为独立图面，不能直接将像素作米数。</p>'+(s.hall?'<button id="togglePlate" class="chip">隐藏模型框</button>':'')+'<details><summary>展开位置对照</summary><p>研究图锚点　'+fmt(s.p)+'</p>'+(s.archive?.point?'<p>研究图景名注记　'+fmt(s.archive.point)+'</p>':'')+(s.archive?.modern?'<p>2023 导览图注记　'+fmt(s.archive.modern)+'</p>':'')+'<p>景名不是柱网中心。图面暂按 0.9115 模型米 / 单位。不同分幅配准和真实坐标待校。</p></details>':''
  const grades=s?'<details><summary>'+s.site+'　图证 '+s.score.score+' / 100</summary>'+s.score.criteria.map((v,i)=>'<div class="evi"><b>'+v.label+'</b><b>'+v.points+' / 10</b><span>'+(s.key==='ying'&&v.label==='运行与使用方式'?gaps24['YY-08'][1]:v.note)+'</span>'+(s.added?a(taskPage39+'#'+code25(s,i),'复查此项'):'')+'</div>').join('')+'<p>'+reviewRule23+'</p></details>':''
  const pieces=records23.filter(r=>r.hall===s?.key&&r.style!=='book')
  const go=pieces.length?'<h2>临时陈设</h2>'+pieces.map(r=>'<button data-piece="'+r.id+'" class="chip">'+r.name+'</button>').join(''):''
  const stoneLink=s?.west?'<button class="chip" data-stone36="'+s.key+'">近看本景石雕 · 两版对照</button>':''
  show('<h1>'+title+'</h1>'+stoneLink+(['hai','da'].includes(s?.key)?'<button class="chip" data-hydro>蓄水楼与喷泉 · 查水路</button>':'')+tag(level.includes('推测生成')||level.startsWith('平面图层')?level:'推测生成 · '+level)+(s?'<p>'+s.period+'　·　'+'图证 '+s.score.score+' 分'+(designOf(s.site)==null?'':'　·　设计 '+designOf(s.site)+' 分（'+(designGate39(designOf(s.site))?'通过':'未通过')+'）')+'</p>':'')+
   note('已有图文依据',known||'缺少可定位的原图')+note('当前模型与差异',model||'尚无独立实测')+'<h3>尚需核实</h3><p>'+need+'</p>'+compareRef+task(id,hit)+'<button id="savePoint" class="chip">复制定位</button>' +gallery+(s?.west?'<button class="chip" data-field34="'+(s.key==='ying'?'西洋楼':s.site)+'">图版核对</button>':'')+loc+comparison+'<h2>打开资料对读</h2>'+links([...sources,...(plates25[s?.key]||[]),mapLink])+grades+go)
  if(s){
   let on=true;const draw=()=>compare25($('plate'),s,spot,on);draw()
   if($('togglePlate'))$('togglePlate').onclick=()=>{on=!on;draw();$('togglePlate').textContent=on?'隐藏模型框':'显示模型框'}
  }
  $('savePoint').onclick=()=>share([title,id,spot?'图面 '+fmt(pixel(spot.x,spot.z))+' / 面号 '+hit.faceIndex:''].join('　'),hit)
  for(const b of $('detail').querySelectorAll('[data-piece]'))b.onclick=()=>showPiece(b.dataset.piece,true)
 }
 return {open,item}
}
