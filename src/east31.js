import {wallFoot35,flag35,rockFoot35} from './court35.js'
import {bed35,table35} from './wood35.js'
import {crag34} from './crag34.js'
// East of the central enclosure. Positions, sizes and elevations are model parameters,
// not survey data. "天地一家春" at 绮春园 is not the subject of this reconstruction.
import * as T from 'three'
import {finish32} from './craft32.js'
import {ridge33,tendril33,lotus33} from './carve33.js'
import {stone33,eastShrubs32,ground32,plantFinish32} from './yard32.js'
import {batch} from './woodHall.js'
import {world,local,keyHall} from './imperialPlan.js'
const h=keyHall('feng')
const westFace=90
const source={
 axis:['贺艳《九洲清晏（上）》· 印页 026','https://img.dpm.org.cn/Uploads/File/pdf/50/2d/30/502d3009548ca30526793814d3f1e5b8.pdf'],
 plan:['项目三园底图 · 圆明园图层（园方桥梁研究附图）','https://www.yuanmingyuanpark.cn/xs/yjbg/202007/t20200729_4416663.html'],
 hall:['《圆明园研究》93 期 · 慎德堂研究，§4.2','https://www.yuanmingyuanpark.cn/xs/ktsb/202601/t20260109_4800867.html'],
 account:['澎湃新闻《“圆明园四十景”之一九州清晏》· 东路二手叙述','https://www.thepaper.cn/newsDetail_forward_1750827'],
 name:['故宫博物院刊文 · 咸丰五年写挂“大雅斋”档案摘录','https://www.dpm.org.cn/Uploads/File/pdf/60/30/09/603009df66502fff33409e50b15bb2b7.pdf'],
 clue:['《天地一家春》百科 · 待回查国图咸丰五年二月原图','https://bkso.baidu.com/item/%E5%A4%A9%E5%9C%B0%E4%B8%80%E5%AE%B6%E6%98%A5/62516334?fromModule=lemma_inlink'],
 bed:['故宫 · 紫檀木雕夔龙纹床，故00208845（类比）','https://www.dpm.org.cn/collection/gear/230944.html'],
 table:['故宫 · 紫檀木雕荷花纹炕桌（类比）','https://www.dpm.org.cn/collection/gear/230694.html'],
 desk:['故宫 · 紫檀木雕竹节纹长案（类比）','https://www.dpm.org.cn/collection/gear/230695.html'],
 plants:['园方植物配置研究 · 图 7 与寝宫庭院','https://www.yuanmingyuanpark.cn/xs/ktsb/201612/t20161230_4171387.html']
}
const p=([x,y,z])=>{const [u,v]=world(h,x,z);return[u,y,v]}
const jd=i=>'JD'+String(i).padStart(2,'0')
export const eastRecords31=[],eastHalls31=[]
function record(i,name,category,key,eye,aim,fact,guess,need,inside){
 const [label,url]=source[key]
 const row={id:jd(i),name,category,source:label,url,eye:p(eye),aim:p(aim),fact,guess:'推测生成 · '+guess,need}
 if(inside){row.inside=jd(inside);row.indoor=true}
 eastRecords31.push(row)
}
function house(i,name,spec,eye,key,fact,guess,need){
 const [x,z,w,d,n,H,base,roof,outline,rot=0,open=false]=spec
 eastHalls31.push({id:jd(i),name,x,z,w,d,n,h:H,base,roof,outline,rot,open,through:true})
 const aim=rot?[x-d/2-.15,H+base-.29,z]:[x,H+base-.29,z+d/2+.15]
 record(i,name,'建筑',key,eye,aim,fact,guess,need)
}
house(1,'天地一家春 · 正殿试排',[62,5.5,22.4,28*.32,7,4.1,.56,'卷棚',[]],
 [62,1.72,24.1],'hall','贺艳将东路定为妃嫔寝区。园方刊文提及单卷二丈八尺，同时讨论三卷及同治改建方案。',
 '主殿没有独立图斑。借宫门和北房的中线试排七间，以项目尺值示范一卷。不能据此认定全殿进深、卷数或标高。',
 '核对咸丰原图的七间、庑廊和柱位。排除同治绮春园同名工程后再定联卷和抱厦。')
house(2,'后殿穿堂 · 西三间待考',[62,-13.8,23.8,4.6,7,3.42,.38,'卷棚',[274]],
 [62,1.68,-1.6],'account','二手文献把穿堂置于正殿后、北房前，并提到一幅《多子图》。',
 '借图斑 274 西段试排。另有二手资料称懿嫔住穿堂西三间，和住在正殿的说法有别。暂不标定人物房间，不臆画原作。',
 '请补咸丰五年二月寝宫平面原图、改准贴样和《多子图》陈设档。')
house(3,'泉石自娱 · 北房候选',[62,-23.42,43.6,3.48,15,3.08,.28,'硬山',[271]],
 [52,3.4,-17.22],'account','二手叙述指穿堂再北有一排十五间房，名泉石自娱。',
 '借 271 东北长条试排十五间。这里没有逐间测绘，匾文也不能单独证明这排屋的用途。',
 '核查北房柱础、分间实数、院门及匾文各期挂处。')
house(4,'天地一家春 · 宫门候选',[62,29.15,8.4,5.24,3,3.32,.32,'歇山',[289],0,true],
 [62,1.7,40.5],'account','东路寝宫有独立宫门的叙述。底图 289 朝南凸出。',
 '凸部拟作三间门屋。中间贯通，两翼留木栅，属于漫游解释。',
 '辨别凸部是门殿、抱厦还是台阶，核门簪、门限和门扇数量。')
function auxiliary(i,name,spec,eye,description,guess,need){
 house(i,name,spec,eye,'plan',description,guess+' 面阔、柱网及用途待核。',need)
}
auxiliary(5,'前院东侧配房',[74.35,16.1,7.2,3.4,3,3.03,.26,'硬山',[285],westFace],
 [65.9,1.83,19.7],'底图 Y286（下标 285）呈折形，南北段在院东。','取南北窄段，门朝西。向南收短以避开正殿的试排出檐。','核查折角是否连廊，查东侧用房的朝向和称谓。')
auxiliary(6,'前院西侧廊段',[46.5,16.7,8,2.8,3,2.86,.2,'卷棚',[],westFace,true],
 [38.8,1.65,16.7],'图斑 289 西半有向北收窄的条带。','以三间通透廊段表示，南端留游路缺口。','核对是否游廊、院墙或配房，找廊端与南房衔接原图。')
auxiliary(7,'宫门西侧南房',[44.4,29,19,3.25,7,2.86,.26,'硬山',[]],
 [44.4,1.65,38.4],'图斑 289 从凸部向西伸至附院。','按长边独立设一列南房，南北两侧可进出。','请核实门西房间数量、首尾和院落边界。')
auxiliary(8,'宫门东侧南房',[76.7,29,14,3.28,5,2.86,.26,'硬山',[]],
 [76.7,1.65,38.2],'图斑 289 东端见横向长边。','门东按较短部分拟为五间。','东端是否另有值房或围墙，待有标注的图纸。')
auxiliary(9,'东路西北套院 · 北屋',[26,-16.5,19,7.6,5,3.49,.42,'卷棚',[]],
 [26,1.63,-4.5],'图斑 271 西段较宽，靠近中轴后院。','分出一座北屋，不指认为某位后妃居所。','比对道光中期前后两版，确认这处是否为原皇后寝区。')
auxiliary(10,'东路西南套院 · 内房',[27.8,41.5,20,2.92,7,2.77,.23,'硬山',[292]],
 [21.04,2.17,46.14],'图斑 292 和 296 在岛南隔开排列。','沿 292 横向投影设内房，狭院两侧留通道。','核查改图年代、女子下屋位置，勿直接据宫女住处命名。')
auxiliary(11,'东路西南套院 · 临岸房',[32.6,50.3,16.25,4.15,5,2.95,.25,'硬山',[296]],
 [32.6,1.65,59.25],'图斑 296 为滨岸甬道以北的一条横带。','依图面关系退让岸路，向两面开门。','请核临水退距、临岸面是窗、墙还是门。')
auxiliary(12,'东南隅独立配房',[96,35.56,10.9,3.2,3,2.86,.23,'硬山',[291]],
 [96,1.65,43.1],'底图 291 位于宫门以东，离开南房主体。','以三间房检验岸边尺度，未确认其属于哪一院。','请核其在清代各期的归属和基址界线。')
auxiliary(13,'奉三无私东侧过廊',[26.6,-.4,17.9,3.6,7,2.91,.24,'卷棚',[],0,true],
 [28,1.67,8.9],'中央模型已绑定 284。该图斑东侧另有狭长伸出部分。','只试排东段敞廊，不重复生成中殿。','查中殿改造前后的回廊范围，核与西北套院的接法。')
auxiliary(14,'穿堂东侧小房',[80.2,-13.72,7.16,2.82,3,2.82,.23,'硬山',[]],
 [80.2,1.62,-4.6],'图斑 274 在东部明显变窄。','拆为三间小房，不沿用中段的柱深。','核图斑东段是住房、披檐还是廊子。')


record(15,'西间罩上 · 大雅斋','室内','name',[62,2.17,5.5],[58.96,3.40,5.5],
 '故宫研究转引咸丰五年档案，写挂于天地一家春殿内西间罩上，字面朝东。平安室另有同名匾，方向相反。',
 '从殿中往西看。朝向有文字依据，哪一道罩、匾身尺寸和挂高待查。字为现代排印，未核实具体位置。',
 '请补档号、匾样、原书或罩背装挂图，区分平安室那一面。',1)
record(16,'正殿 · 花蝠栏杆罩','室内','hall',[62.7,2.11,7.18],[58.8,2.75,8.14],
 '园方刊文以花卉、蝙蝠对比慎德堂竹兰纹，另提到栏杆罩与纱壁橱。',
 '将花蝠和木格组合成左右两道通行罩，花样与材色为设计推演。所引图样的年代与地址仍需互校，未核实具体位置。',
 '查九州东路原罩样及分间轴线，排除同治时绮春园同名殿的内檐。',1)
record(17,'西间 · 七屏式床','室内','bed',[55.86,1.86,6.5],[54.43,1.19,3.16],
 '故宫藏清乾隆床长 200、宽 103.5、高 92.5 厘米，有席心、七屏床围和托泥。只借这件同类器的外包尺寸。',
 '参照故宫照片，试作背后三屏、两侧各两屏。拐子纹、花牙镂空、卷草牙条和回纹足均为近似造型，未复制原器夔龙细纹。未核实具体位置，也未见该床曾在本殿的记录。',
 '请提供本殿床档、尺寸、床围与夔龙纹样，待证实后替换类比器。',1)
record(18,'正殿 · 西间帷幔','室内','clue',[56,1.96,7.7],[53.06,2.63,3.72],
 '寝区帐幔见二手文字，未找到这张床对应的帷幔图。',
 '借内柱间挂杆试悬收束织物。帘高、纹色、折痕与开合程度均为示意，未核实具体位置。',
 '寻找织造清单、陈设档及冬夏更替记录，核查帘杆位置。',1)
record(19,'穿堂 · 暖炕试陈','室内','clue',[58.43,1.95,-12.65],[54.33,.84,-13.93],
 '妃嫔寝殿的床、火炕及铺毡见后出资料，未见逐间位置。',
 '临内侧试置包木炕沿、砖面和毡垫，未设无据的烟道。未核实具体位置。',
 '查炕洞遗迹、砌法、炕面高度和冬夏铺设。',2)
record(20,'穿堂 · 荷纹炕桌','室内','table',[56.83,1.7,-12.82],[55.84,1.25,-14.23],
 '同类器为故宫藏清中晚期紫檀木雕荷花纹炕桌（新00149922），长 90、宽 50、高 32 厘米。',
 '参照同类器照片试作分层桌沿、束腰、下垂牙条和内翻足。荷瓣起伏、花纹及木色均为推演。未核实具体位置，无证据表明原器属此殿。',
 '查本院炕桌清册，核对年代、材色和桌足细部。',2)
record(21,'正殿 · 东间竹节案','室内','desk',[68,2.07,6.8],[69.22,1.39,3.46],
 '故宫藏乾隆紫檀木雕竹节纹长案，高 88、长 195、宽 44.5 厘米，供同类器比例参照。',
 '借竹节构造试排一案。夹头及竹节按同类器文字试作，木色与装饰为示意，无证据表明原案曾在这里，未核实具体位置。',
 '请找本殿长案记录、材料和原位图。',1)
record(22,'宫门 · 两翼木栅','建筑','account',[59.58,1.68,33.8],[59.2,1.707,29.15],
 '宫门见二手文献，未见两侧围护详图。','在两侧次间试设木栅与门扇收口，中央保留通路。','核门扇开启、次间围护和门道净宽。')
record(23,'后院 · 太湖石','庭院','account',[66.63,1.78,-.18],[67.86,1.48,-5],
 '有后殿院内太湖石归位的报道，尚未取得归位现场测量。','未核实具体位置。石形、贯孔、蚀痕、根际泥色和草叶按模型试作。表面借用通用岩石样本，尚无原石扫描或可定标的对应照片。','需同一块石的多向实拍、院落标志点、孔洞和外包尺寸。')
record(24,'西侧套院 · 春日秋千','庭院','clue',[32,1.79,22.9],[24,.566,18],
 '二手资料提到寝宫区春季安设秋千。','仅举一架显示季节性使用，位置、木架形式和颜色均待考，未核实具体位置。','请核对年度安设档、庭院名及架基孔。')
record(25,'东路 · 庭中花木','植被','plants',[59.92,1.65,19.81],[55.14,1.08,15.43],
 '园方图像研究可用于比照寝宫庭院的花木配置。','未核实具体位置。前后院试作疏植。树种、数量、枝叶分层、花色和花期均待证。','核各院种植档和树坑位置，区分画面点景和遗址现状。')
record(26,'东路 · 过门甬道','道路','axis',[62,1.66,22.46],[62,.063,17.44],
 '东路寝宫分区有文献，中轴庭院坐标沿用项目底图。','为连接前后入口、宫门及中路，用条石表示可步行路线。走法、收边的磨损和石材未经实测。檐下散水、阶前衔接与侧路均为推测，未核实具体位置。','核实铺石、宽度、东西通口和各次改造前后路径。')
record(27,'前院 · 套院分隔','院墙','account',[33,1.64,16.6],[36,1.45,11.6],
 '三进院两侧附有套院见二手文献。','以短墙分出院界，门洞按现有游线预留。未核实具体位置，墙脚草色和积尘为示意，不能据此确定各院数目。','需带院墙门洞的分期平面及灰瓦详图。')
record(28,'后院 · 东界花窗墙','院墙','plan',[79.6,1.65,-3.3],[86,1.35,-3.3],
 '274、271 的东端接近同一条边线。','取近旁作庭院东界，花窗及通口按游线试排，未核实具体位置。墙脚积色为示意。','请核墙线和漏窗纹样，确认东界是否有院门。')
record(29,'西间 · 毡毯试铺','室内','clue',[56.26,2.06,7.62],[55.5,.58,5.47],
 '后出资料举有地毡。','床前试铺带边毯，色带与菱花为现代示意，未核实具体位置。','查有尺寸和颜色的铺毡清册、分间档与季节。',1)

const signs=[-1,1],tau=Math.PI*2
const wood=0x583221,light=0x975938,shadow=0x361e1a,gilt=0xd7a551,green=0x386657,red=0x8b2d24
// Coordinates relative to 奉三无私; bounds are for walking only.
const walls=[
 // [record,x,z,length,along Z,window]
 [27,36,12.8,14,1,0],[27,24.9,31.9,17.2,0,0],[27,20.5,5,10.86,0,0],
 [27,33.58,5,4.85,0,0],[27,86,18.46,21.2,1,0],[27,84.94,29,2.28,0,0],
 [28,86,-2.25,13.5,1,1],[28,86,-17.13,5.4,1,0],[28,44.4,-16.18,8.6,1,0],
 [28,44.4,1.32,17.5,1,1]
]
const bounds=[
 [58.8,2.73,.32,1.91],[58.8,8.27,.32,1.91],[65.2,2.73,.32,1.91],[65.2,8.27,.32,1.91],
 [54.44,3.18,1.39,.95],[55.24,-14.25,2.57,1.09],[69.22,3.46,1.2,.46],
 [59.2,29.15,1.58,.31],[64.8,29.15,1.58,.31],[68,-5,1.21,.92],
 [24,18,2.01,1.35],
 ...walls.map(([,x,z,l,vert])=>[x,z,(vert?.23:l/2)+.22,(vert?l/2:.23)+.22])
]
export function eastBlock31(x,z){
 const [a,b]=local(h,x,z)
 if(a<14||a>87||b< -27||b>34)return false
 return bounds.some(([u,v,w,d])=>Math.abs(a-u)<w&&Math.abs(b-v)<d)
}


function plaque(B,G){
 const x=58.91,y=3.40,z=5.5
 B.box(shadow,x,y,z,.11,.73,2.07)
 B.box(0x163532,x+.05,y,z,.035,.62,1.96)
 for(const s of signs){
  B.box(light,x+.05,y+s*.337,z,.091,.054,2.07)
  B.box(light,x+.05,y,z+s*1.008,.091,.635,.054)
  B.box(gilt,x+.079,y+s*.295,z,.016,.023,1.951)
  B.box(gilt,x+.079,y,z+s*.964,.016,.593,.023)
  B.box(wood,x-.087,y+.32,z+s*.81,.18,.22,.11)
  // A stepped moulding on the extant trial frame, kept clear of the glyphs.
  B.box(0x61392c,x+.096,y+s*.336,z,.016,.026,2.01)
  B.box(0x61392c,x+.096,y,z+s*1.006,.016,.642,.026)
  B.bar(0xeaab5a,[x+.104,y+s*.322,z-.989],[x+.104,y+s*.322,z+.989],.005,6)
  B.bar(0xeaab5a,[x+.104,y-.322,z+s*.989],[x+.104,y+.322,z+s*.989],.005,6)
 }
 const c=typeof document!=='undefined'?document.createElement('canvas'):null
 if(!c)return
 c.width=1024;c.height=316
 const ctx=c.getContext('2d')
 if(!ctx)return
 ctx.font='bold 244px "KaiTi","Kaiti SC","STKaiti","Noto Serif CJK TC",serif'
 ctx.textAlign='center';ctx.textBaseline='middle'
 const ink=ctx.createLinearGradient(0,10,0,305)
 ink.addColorStop(0,'#fae8a3');ink.addColorStop(.63,'#f6cb70');ink.addColorStop(1,'#b37135')
 ctx.fillStyle=ink
 for(const [i,k] of [...'大雅齋'].entries()){
  const m=ctx.measureText(k)
  const X=819-307*i,Y=158+((m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5||0)
  ctx.fillStyle='#6b391c';ctx.fillText(k,X+3,Y+4)
  ctx.fillStyle=ink;ctx.fillText(k,X,Y)
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const o=new T.Mesh(new T.PlaneGeometry(1.81,.542),new T.MeshStandardMaterial({map:tex,alphaTest:.29,emissiveMap:tex,emissive:0x7b6845,roughness:.6}))
 o.position.set(x+.069,y,z);o.rotation.y=Math.PI/2;o.userData.id30=jd(15);o.name='大雅斋 · 现代排印';G.add(o)
}
function tracery(B){
 for(const s of signs){
  const x=62+s*3.2,z=5.5
  for(const [y,ht] of [[2.94,.155],[3.79,.128],[4.45,.168]])B.box(wood,x,y,z,.142,ht,8.75)
  for(const y of [2.994,3.757,4.4])B.box(gilt,x,y,z,.15,.013,8.73)
  for(let i=-15;i<=15;i++){
   const a=z+.28*i
   B.box(wood,x,4.105,a,.055,.584,.04)
   if(i%2===0){
    for(const j of signs)for(const k of signs)
     B.bar(light,[x,4.10+.24*j,a],[x,4.10,a+.25*k],.023,5)
   }
  }
  for(const j of signs){
   const a=z+j*2.67
   for(const u of [1.07,1.64,3.71]){
    B.box(wood,x,2.153,z+j*u,.123,u===1.07?1.56:3.18,.114)
    if(u===1.07)B.box(wood,x,1.069,z+j*u,.128,1.015,.123)
   }
   B.box(shadow,x,1.035,a,.116,.95,2.02)
   for(const y of [1.52,2.72,1.74,.76,1.36])B.box(light,x,y,a,.147,.071,2.04)
   for(let i=-4;i<=4;i++)B.box(wood,x,2.145,a+i*.217,.069,1.15,.036)
   for(const v of signs)B.box(light,x,1.06,a+.86*v,.13,.57,.038)
   // Paired pierced spandrels, kept inside the existing guard panels.
   for(const side of signs){
    const F=(u,v,d)=>[x-s*(.056+d),2.691-v,a+side*(.972-u)]
    ridge33(B,F,[[0,.375],[.095,.264],[.179,.148],[.294,.071],[.403,.039],[.615,0]],.033,0x824529)
    tendril33(B,F,.227,.124,.026,0xb9844a)
   }
   // A bat silhouette and repeated flower sprays, not a traced pattern.
   const P=(u,v)=>[x-s*.061,3.36+v,a+u]
   for(const q of signs){
    const V=(u,v,d)=>[x-s*(.024+d),3.36+v,a+q*u]
    // Ribbed, concave trailing lobes. Shared vertices under the leading rim.
    const wing=[[.01,.085],[.143,.274],[.30,.334],[.489,.316],[.656,.229],[.878,.047],
      [.697,.084],[.6,.035],[.563,-.039],[.556,-.109],[.416,-.046],[.322,-.053],
      [.255,-.106],[.229,-.184],[.098,-.146],[0,-.258]]
    const mid=B.point(V(.286,.139,.095),0xab7441,1.28)
    let prev
    for(const [i,[u,v]] of wing.entries()){
     const node=B.point(V(u,v,i%2?.039:.022),i<6?0xc69253:0x94542d,i%2?.84:1.12)
     if(i)B.face(mid,prev,node)
     prev=node
    }
    ridge33(B,(u,v,d)=>V(u,v,.045+d),wing.slice(0,6),.019,0xe2b771)
    for(const [u,v] of [wing[5],wing[9],wing[13]])
     ridge33(B,(u,v,d)=>V(u,v,d),[[.05,.008],[.28,.142],[u,v,.39]],.022,0xdcb16a,4.3)
    tendril33(B,(u,v,d)=>V(.507+u,-.283+v,d),.445,.238,.028,0xa86d3a)
   }
   B.bar(0xb8763d,P(0,-.21),P(0,.18),.061,8)
   for(const k of signs){
    B.bar(wood,[x,3.745,a+k*.36],P(k*.327,.259),.042,6)
    B.bar(wood,[x,2.994,a+k*.715],P(k*.774,-.072),.033,6)
   }
   for(const v of [-.558,0,.558]){
    const face=(u,y,d)=>[x-s*(.059+d),1.06+y,a+v+u]
    for(const k of signs)lotus33(B,(u,y,d)=>face(u,y*k,d),.214,.207,0xbe8648)
   }
  }
  // Central opening, low rails on both sides, no collision in the middle.
  for(const j of signs)for(const y of [.65,1.37])B.box(wood,x,y,z+1.347*j,.124,.084,.56)
 }
}
function cloth(B){
 const x=54.44,z=3.9
 B.bar(wood,[x-1.72,3.36,z],[x+1.72,3.36,z],.043,10)
 for(const s of signs){
  B.bar(gilt,[x+s*1.48,3.36,z],[x+s*1.48,4.64,z],.015,6)
  B.bar(gilt,[x+s*1.61,3.36,z],[x+s*1.8,3.36,z],.064,10)
  // Continuous pleats gathered at the existing tie. Adjacent cells share
  // vertices; parameter-space highlights follow the folds on both sides.
  const fold=(u,v)=>tau*(4.3*u+.037*Math.sin(tau*(u+.12*v))+.14*v)
  const P=(u,v)=>{
   const flare=v<.70?(1-v/.70)**1.75:Math.pow((v-.70)/.30,1.68)*.32
   const r=fold(u,v),lift=.019*Math.sin(18*u)*v
   return [x+s*(1.36-.46*flare+(.224+1.276*flare)*(u-.5)),3.37-v*2.635+lift,
    z+(.038+.052*flare)*Math.cos(r)+.012*Math.cos(2*r)+.029*Math.sin(v*tau)]
  }
  const rows=[0,.015,.035,.08,.14,.2,.26,.32,.39,.46,.52,.58,.63,.66,.68,.71,.735,.77,.82,.88,.93,.963,.972,.991,1]
  const rings=[]
  for(let j=0;j<rows.length;j++){
   const ring=[],v=rows[j],trim=v===.68||v===.71||v===.963||v===.991
   for(let i=0;i<=36;i++){
    const u=i/36,lit=.93+.31*Math.cos(fold(u,v))+.08*Math.sin(21*u+3*v)
    const col=trim?0xe5ba71:i===0||i===36?0xb58847:0x9e6e38
    ring.push(B.point(P(u,v),col,lit*(.83+.21*v)))
    if(j&&i){
     if(s>0)B.face(rings[j-1][i-1],ring[i-1],ring[i],rings[j-1][i])
     else B.face(rings[j-1][i-1],rings[j-1][i],ring[i],ring[i-1])
    }
   }
   rings.push(ring)
  }
  B.bar(gilt,P(.4,.716),[x+s*1.24,1.16,z+.08],.012,5)
  B.pole(0xb4572e,x+s*1.24,z+.08,.98,.041,.018,.18,9)
 }
}
function kang(B){
 const x=55.24,z=-14.25
 B.box(0x938675,x,.625,z,4.56,.49,1.8)
 for(let i=-3;i<=3;i++)B.box(0x897e71,x+i*.64,.621,z+.908,.63,.38,.031,.87+.05*Math.cos(i))
 for(const s of signs)B.box(wood,x+s*2.182,.623,z+.919,.117,.478,.111)
 B.box(light,x,.894,z,4.65,.096,1.84)
 B.box(0x714035,x,.964,z,4.48,.044,1.68)
 B.box(0xbb9256,x,.988,z,4.41,.012,1.59)
 // Quilted edge and a shallow depression where the trial table rests.
 for(let i=0;i<22;i++)for(let j=0;j<7;j++){
  const node=(a,b)=>{
   const X=x+(a/22-.5)*4.35,Z=z+(b/7-.5)*1.52
   const dx=Math.max(0,Math.abs(X-55.84)-.33),dz=Math.max(0,Math.abs(Z+14.23)-.14)
   return B.point([X,1.002,Z],0x805046,1-.55/(1+17*(dx*dx+dz*dz)))
  }
  B.face(node(i,j),node(i,j+1),node(i+1,j+1),node(i+1,j))
 }
 for(const s of signs){
  B.box(0xc78e4e,x,.907,z+s*.902,4.578,.017,.037)
  B.box(0x733924,x,.844,z+s*.883,4.55,.036,.051)
  B.bar(0xb37341,[x-2.19,.991,z+s*.795],[x+2.19,.991,z+s*.795],.007,6)
 }
}
function desk(B){
 const x=69.22,z=3.46,y=.56
 const w=1.95,d=.445,H=.88
 B.box(wood,x,y+H-.022,z,w,.044,d)
 B.box(light,x,y+H-.048,z,w-.03,.01,d-.03)
 B.box(shadow,x,y+H-.073,z,w-.096,.041,d-.083)
 for(const s of signs){
  // Moulded lip inset under the tabletop. Overall analogue dimensions
  // remain fixed for the desk regardless of the edge profile.
  B.box(0x9c5c32,x,y+H-.015,z+s*(d/2-.005),w-.04,.011,.01)
  B.box(0x764325,x+s*(w/2-.005),y+H-.015,z,.01,.011,d-.031)
  B.box(0x925536,x,y+H-.114,z+s*(d/2-.027),w-.194,.012,.015)
  B.box(wood,x+s*(w/2-.065),y+H-.118,z,.049,.061,d-.096)
 }
 for(const s of signs){
  const a=x+s*(w/2-.066)
  B.box(wood,x,y+H-.12,z+s*(d/2-.052),w-.12,.06,.043)
  for(const q of signs){
   const b=z+q*(d/2-.066)
    B.pole(wood,a,b,y,.026,.035,H-.094,10)
    for(let j=0;j<5;j++)B.pole(light,a,b,y+.023+j*.169,.036,.039,.013,10)
    const face=(u,v,d)=>[a+s*u,y+v,b+q*(.011+d)]
    B.quad(wood,face(-.115,.739,0),face(.033,.621,0),face(.033,.79,0),face(-.115,.79,0))
    ridge33(B,face,[[-.133,.744],[.013,.611],[.013,.767]],.014,0x8c4f2d)
    for(const j of [0,1,2,3,4])B.pole(wood,a,b,y+.017+j*.169,.03,.037,.006,8)
  }
  for(const o of [.19,.64])B.bar(wood,[a,y+o,z-.151],[a,y+o,z+.151],.018,8)
 }
}
function carpet(B){
 const x=55.5,z=5.47
 // Give the existing nested bands a narrow rolled binding, and break
 // up the field with pile direction rather than invent a figurative motif.
 B.box(0x4e3025,x,.565,z,4.84,.01,2.78)
 for(const [i,w,d,c] of [[1,4.71,2.65,0xc59d5c],[2,4.65,2.59,0x356060],[3,4.26,2.2,0xbfa66a]]){
  B.quad(c,[x-w/2,.57+i*.002,z-d/2],[x-w/2,.57+i*.002,z+d/2],[x+w/2,.57+i*.002,z+d/2],[x+w/2,.57+i*.002,z-d/2])
 }
 for(let i=0;i<21;i++)for(let j=0;j<10;j++){
  const node=(a,b)=>{
   const u=(a/21-.5)*2,v=(b/10-.5)*2
   const k=1+.064*Math.cos(1.93*a+.42*b)-.24*Math.pow(Math.max(Math.abs(u),Math.abs(v)),6)+.105*v
   return B.point([x+u*2.095,.579,z+v*1.065],0x843531,k)
  }
  B.face(node(i,j),node(i,j+1),node(i+1,j+1),node(i+1,j))
 }
 for(const s of signs){
  B.bar(0xa2764a,[x-2.074,.584,z+s*1.037],[x+2.074,.584,z+s*1.037],.006,5)
  B.bar(0xa2764a,[x+2.075*s,.584,z-1.037],[x+2.075*s,.584,z+1.037],.006,5)
  for(let i=0;i<60;i++){
   const a=z+(i-29.5)*.042
   B.quad(i%3===0?0xc19658:0xa18553,[x+s*2.367,.573,a],[x+s*2.416,.567,a+.003],[x+s*2.414,.567,a+.017],[x+s*2.367,.573,a+.022])
  }
 }
 for(const s of signs)for(let i=-10;i<=10;i++){
  const a=x+i*.201,b=z+1.2*s
  B.quad(0xd8b979,[a-.072,.584,b],[a,.584,b+.054],[a+.072,.584,b],[a,.584,b-.054])
 }
}


function gate(B){
 for(const s of signs){
  const x=62+s*2.8,z=29.15
  for(const y of [.51,1.12,2.75])B.box(wood,x,y,z,2.78,.127,.125)
  for(let i=-7;i<=7;i++){
   B.box(red,x+i*.172,1.659,z,.061,2.39,.064)
   B.box(gilt,x+i*.172,2.316,z,.072,.049,.077)
  }
  B.box(red,x,.819,z,2.62,.498,.074)
  B.box(light,x,2.97,z,2.74,.374,.098)
  for(const q of signs)B.box(wood,x+q*1.333,1.733,z,.103,2.87,.171)
 }
}
function rock(B,low){crag34(B,68,-5);rockFoot35(B,68,-5,low)}
function swing(B){
 for(const s of signs){
  for(const q of signs)B.bar(wood,[24+s*1.78,0,18+q*1.05],[24+s*1.52,3.8,18],.085,9)
  B.bar(wood,[24+s*1.59,2.87,18],[24+s*.94,3.65,18],.052,7)
  B.bar(0x957549,[24+s*.518,.57,18],[24+s*.518,3.7,18],.019,7)
  B.bar(gilt,[24+s*1.671,3.71,18],[24+s*1.717,3.71,18],.117,10)
 }
 B.bar(red,[22,3.71,18],[26,3.71,18],.105,12)
 B.box(light,24,.562,18,1.213,.081,.361)
}
const trees=[[55.14,15.43,1.42],[68.86,15.43,1.39],[54.36,-5.2,1.14],[72.36,-4.2,.94],[32.6,11,1.39],[19.68,25.2,1.17],[92,24,1.7]]
function shrubs(B,low){return eastShrubs32(B,trees,low)}
function paving(B,low){
 const lanes=[[62,11.7,25.01],[62,33.3,41],[62,-9.79,-.72],[62,-19.97,-17.9],[23,13.76,60.71,1],[40,-5.03,21.81],[39.95,-8.5,-6.23],[-6.13,14.24,41,1],[26,-10.92,-8.05]]
 for(const [c,start,end,across] of lanes){
  const n=Math.ceil((end-start)/.68),l=(end-start)/n
  const box=(x,z,w,d,y,t,color,f)=>B.box(color,across?z:x,y,across?x:z,across?d:w,t,across?w:d,f)
  box(c,(start+end)/2,2.42,end-start,.025,.04,0x81786b)
  for(let i=0;i<n;i++){
   const mid=start+l*(i+.5)
   for(const a of [-.99,-.405,.405,.99]){
    const edge=Math.abs(a)>.8,w=edge?.343:.798,d=l-.014
    flag35(B,across?mid:c+a,across?c+a:mid,across?d:w,across?w:d,.059,.044,
           edge?0x9a9485:0xb4b2a6,.94+.11*Math.cos(43*i+a*2.7),low&&!edge)
   }
  }
 }
}
function wall(B,id,low){
 for(const [key,x,z,l,vert,vent] of walls){
  if(key!==id)continue
  const center=vert?z:x
  wallFoot35(B,!!vert,vert?x:z,center-l/2,center+l/2,.221,low)
  const part=(c,u,y,w,h,d,s=0)=>B.box(c,x+(vert?s:u),y,z+(vert?u:s),vert?d:w,h,vert?w:d)
  part(0x746e64,0,.27,l,.54,.442)
  part(0x978b7c,0,.56,l,.11,.471)
  part(0xcbbfa7,0,.837,l,.451,.337)
  const n=Math.max(1,Math.round(l/4)),d=l/n
  if(!vent)part(0xcbbfa7,0,1.485,l,.847,.337)
  else for(let i=0;i<n;i++){
   const p=(i+.5)*d-l/2
   for(const s of signs){
    part(0xcbbfa7,p+s*(d+1.19)/4,1.486,(d-1.19)/2,.848,.337)
    part(0x656968,p+s*.569,1.485,.066,.856,.378)
    part(0x656968,p,1.485+s*.398,1.131,.062,.377)
   }
   for(let j=-2;j<=2;j++)part(0x7c796c,p+j*.181,1.486,.04,.753,.118)
   for(const y of [1.313,1.647])part(0x7c796c,p,y,1.137,.041,.116)
  }
  part(0xcbbfa7,0,2.055,l,.3,.337)
  for(const [y,height,w,c] of [[2.178,.123,.421,0x9f9882],[2.28,.088,.581,0x716f64],[2.372,.119,.688,0x4e595a],[2.469,.081,.462,0x626564],[2.553,.116,.185,0x444f51]])part(c,0,y,l+.074,height,w)
  for(let i=.086;i<l;i+=.24)for(const s of signs)part(0x6d7271,i-l/2,2.41,.064,.04,.127,s*.286)
 }
}
export function east31(root,options={}){
 const g=new T.Group()
 g.position.set(h.pos[0],0,h.pos[1]);g.rotation.y=-h.rad;root.add(g);g.name='天地一家春 · 东路分期试排'
 const low=!!(options.low||options.lite)
 const makers=[plaque,tracery,B=>bed35(B,low),cloth,kang,B=>table35(B,low),desk,gate,B=>rock(B,low),swing,B=>shrubs(B,low),B=>paving(B,low),B=>wall(B,27,low),B=>wall(B,28,low),carpet]
 for(const [k,draw] of makers.entries()){
  const id=jd(k+15),row=eastRecords31.find(r=>r.id===id),B=batch(!!row.inside)
  draw(B,g)
  const mesh=B.finish(g,null,row.name)
  if(!mesh)continue
  mesh.userData.id30=id
  if(row.inside)finish32(mesh,k===3||k===14?'thread':'wood')
  if(k===8)stone33(mesh)
  if(k===10){mesh.userData.eastVegetation=true;plantFinish32(mesh)}
  if(k>=11&&k<=13)ground32(mesh)
 }
 return g
}

