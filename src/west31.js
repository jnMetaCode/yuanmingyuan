import {wallFoot35,undergrowth35} from './court35.js'
import {crag34} from './crag34.js'
// 九州清晏西路 · 咸丰六年前后的空间试读。坐标相对奉三无私殿，非实测。
// Y 编号从 1 起。outline 是既有底图 roofs[0] 中从 0 起的数组下标。
import * as T from 'three'
import {finish32,bolster32} from './craft32.js'
import {ridge33,tendril33,sprig33,post33} from './carve33.js'
import {stone33,garden32,ground32} from './yard32.js'
import {batch} from './woodHall.js'
import {world,local,keyHall} from './imperialPlan.js'

const axis=keyHall('feng')
const xyz=([x,y,z])=>{const [a,b]=world(axis,x,z);return [a,y,b]}
const refs={
 hall:['园方《圆明园研究》93 期 · 慎德堂，图 4、表 1、§ 4.2','https://www.yuanmingyuanpark.cn/xs/ktsb/202601/t20260109_4800867.html'],
 za:['贺艳《九洲清晏（上）》图 6、注 24 · 样 1704、009-11','https://www.dpm.org.cn/Uploads/File/pdf/af/1a/82/af1a826f527ebdc581bc3156b1a7fc7c.pdf'],
 change:['贺艳《九洲清晏（上）》图 9 附文 · 样 010-2、010-3、042-4','https://www.dpm.org.cn/Uploads/File/pdf/04/15/64/0415644d08b1c8595934b21d74782b79.pdf'],
 west:['故宫《紫禁城》2024 年第 4 期 · 九州清晏西路图及重修记载','https://www.dpm.org.cn/Uploads/File/2024/04/22/u662602fb320ed.pdf#page=19'],
 vessels:['赵聪月《道光御用堂名款瓷器（下）》印页 072 · 活计档释文','https://www.dpm.org.cn/Uploads/File/pdf/e6/2f/60/e62f60b515e9dc6e7fa22d1875164397.pdf'],
 picture:['故宫《紫禁城》2024 年第 4 期 · 《喜溢秋庭图》与御园生活','https://www.dpm.org.cn/Uploads/File/2024/04/22/u662602fb320ed.pdf#page=18'],
 screen:['样 011-12 · 慎德堂内檐地盘样公开转录，民间整理','https://www.mhymy.com/dasl/ysltd/10570.html'],
 plant:['园方 · 圆明园植物配置研究，图 7','https://www.yuanmingyuanpark.cn/xs/ktsb/201612/t20161230_4171387.html']
}
const id=n=>'JX'+String(n).padStart(2,'0')
export const westRecords31=[],westHalls31=[]
function record(n,name,category,ref,eye,aim,fact,guess,need,inside){
 const [source,url]=refs[ref]
 westRecords31.push({id:id(n),name,category,source,url,eye:xyz(eye),aim:xyz(aim),fact,
  guess:'推测生成 · '+(inside?'未核实具体位置。':'')+guess+(category==='院墙'?' 墙脚积色仅作示意，未核实具体位置。':''),need,...inside?{inside:id(inside)}:{}})
}
function hall(i,name,outline,x,z,w,d,n,h,base,roof,ref,eye,fact,guess,need,open=false,rot=0){
 westHalls31.push({id:id(i),name,outline,x,z,w,d,n,h,base,roof,rot,open,through:true})
 const y=base+h-.29
 record(i,name,'建筑',ref,eye,rot?[x+d/2+.15,y,z]:[x,y,z+d/2+.15],fact,guess,need)
}
// 三卷各二丈三尺五寸。按项目既有换率，未把前后廊加进正文所载进深。
const depth=3*23.5*.32
hall(1,'慎德堂',[273],-47.5,-15.7,22,depth,5,4.35,.48,'三卷','hall',[-46.8,4.05,18.7],
 '园方研究记载西路寝殿面阔五间、前中后三卷，每卷深二丈三尺五寸。咸丰年间曾反复改装内檐。',
 '据 Y274 定大致朝向。每尺暂折 0.32 米，三卷合 22.56 米。等分开间、檐高、窗门和台明未实测，北门便于通行。',
 '请核查单卷进深的起讫柱线、四面廊步、侧门和后檐支摘窗详图。勿套入同治四卷未建案。')
hall(2,'基福堂院 · 前殿候选',[272],-79,-6,15,5.9,3,3.55,.34,'卷棚','za',[-80.1,2.45,7.65],
 '道光时慎德堂以西改建湛静斋。贺艳据咸丰五年诗注考出此时名基福堂。样 009-11 记录前后殿装修。',
 '将 Y273 南段试作前殿。两殿的对应关系、前殿开间和外观未核定，不以同治改名思顺堂的重修案回填。',
 '核对国图样 009-11 与样 042-4 的柱网、门窗和咸丰重题记录。')
hall(3,'基福堂院 · 后殿候选',[272],-77.5,-28.05,18.45,7.5,5,3.69,.4,'歇山','change',[-80,2.78,-13.25],
 '贺艳据图档指出湛静斋后殿北添墙、西添转角楼。后殿与慎德堂分属两个院落。',
 '以 Y273 北段为后殿包络，檐口、开间、东西宽度和屋顶仅按图形试配。暂不把西端转折等同四间转角楼。',
 '请提供样 011-2-2、样 042-4 清晰原件及后殿与转角楼衔接立面。')
hall(4,'基福堂院 · 西侧折廊',[272],-94.26,-16.6,18.68,2.85,5,2.93,.11,'卷棚','change',[-89.13,1.86,-15.67],
 '图档研究记载西侧改建。底图 Y273 西侧有窄长折边，和正殿之间留有院心。',
 '以一列空廊试读折边，未识别其确切功能。朝向、柱数和坡面为推测。此廊与两院之间改成墙的旧游廊分开。',
 '核实折边的墙、廊、楼分界和转角关系，查西山墙侧立面。',true,90)
hall(5,'西南穿堂殿候选',[290],-78.48,15.1,13.7,5.33,3,3.28,.27,'硬山','za',[-75.2,2.16,28],
 '贺艳据样 1704 说明西院改建后有穿堂殿、湛静斋与后殿。',
 '取独立的 Y291 试作南面穿堂。南北门相通，间数、门宽、屋面及其与前殿的距离仍待核。',
 '核对道光初年平面与咸丰西路实况，查西南凸出部的用途。')
hall(6,'西院二座 · 前殿候选',[281],-22.03,-10.55,7.04,5.72,3,3.12,.29,'硬山','change',[-22.96,1.96,-3.22],
 '道光十七年重建时在中轴后殿与慎德堂之间安排西院二座。贴样又拆后殿，北移另建同道堂。',
 '试将 Y282 对应西院前殿。朝向、三开间和服务对象均待核。此处不标同道堂。',
 '核对样 010-3 贴样与营清呈样，辨明西院前殿、北移同道堂和套殿的位置。')
hall(7,'南界倒座房候选',[295],-44.65,40.06,11.42,3.09,3,2.89,.2,'硬山','za',[-45.7,1.96,49.7],
 '贺艳提及样 010-3 改建涉及得心虚妙前倒座房。',
 'Y296 西段较宽，暂拟作院南房屋，朝向与倒座归属未核。南北留门供游览，不复刻亭斋匾名。',
 '核对倒座房与前面三亭斋位置、原图比例及檐步。')
hall(8,'奉三无私西侧 · 值房候选',[284],-22.18,-.27,11.8,3.13,3,2.94,.2,'硬山','change',[-22.68,1.92,10.5],
 '贺艳对读火前、火后图样，指出撤东西佛堂，改为多进值房或库房。',
 '按 Y285 西凸部补一进。开间、屋高、窗格和内部用途皆待核，未复建旧佛堂。',
 '比对样 005-34 的题签、柱网和库房记录，核实各进门道。')
hall(9,'南界东段 · 过廊候选',[295],-25.26,41.12,17.9,2.04,5,2.65,.11,'卷棚','za',[-29,1.91,50.65],
 '底图 Y296 向中路延伸，呈逐渐收窄的条带。公开资料提及南部亭斋及倒座改动。',
 '用一段敞廊解释窄部，和西段倒座之间留通道。无法凭填色区分连廊、院墙或附房。',
 '查正样在此是否有廊柱、墙线、落水与坡向标识。',true)

record(10,'慎德堂院 · 三面围廊','建筑','hall',[-41.4,2,19],[-41.25,2.66,25.9],
 '园方论文指出东、西、南三侧围廊与院内视线的关系。另据贺艳，西邻两院原有分界游廊后改墙。',
 '三侧以低廊表现庭院围合，西侧贴院墙内缘。具体廊线、南部转角、檐高和工法未据原图定标。',
 '对照各期图档，核清西廊改墙后的留存范围，分辨殿身周围廊与院落围廊。')
record(11,'基福堂与慎德堂的分院墙','院墙','change',[-72.48,1.7,1.95],[-65.34,1.26,-1.6],
 '道光十七年改建图档显示两院之间的游廊改为院墙。',
 '按 Y273、Y274 之间的空隙试排。门洞借游线开设，墙色、墙高和瓦口均为推测。',
 '核对样 010-3 与 011-2-2 中墙体的端点、两门、墙顶做法和廊墙关系。')
record(12,'两殿北界 · 后湖侧院墙','院墙','change',[-55.1,2.24,-39.28],[-53.1,1.12,-33.25],
 '贺艳记述西北填岛后，慎德堂、湛静斋后殿北侧增墙。',
 '借较低的墙顶保留朝湖视线。两处通口便于游览，岸距及历史门位未定。',
 '查岸线变迁、墙基、标高与后檐视线遮挡。')
record(13,'基福堂院 · 西南院界','院墙','za',[-89.1,1.76,5.36],[-97.74,1.3,2.26],
 '图 6 反映西路在道光朝改动，西南有前后殿和穿堂的空间关系。',
 '依 Y273、Y291 西缘和穿堂两侧试接短墙。转角、墙门、收头均未核实。',
 '需补西南院界清晰图样及西北角楼衔接做法。')
record(14,'慎德堂前庭 · 纵向甬道','道路','hall',[-46.26,1.86,13.75],[-47.55,.04,9.47],
 '慎德堂南面是较大的庭院，两侧较窄。论文未给出甬道尺寸。',
 '用浅灰条石与包边串联南廊、堂阶和倒座旁通路，铺墁方式、色泽与路宽均待核。檐下散水、阶前衔接与侧路均为推测，未核实具体位置。',
 '核对样 042-4 铺地和档案做法，确认南部接路。')
record(15,'穿堂至后殿 · 西院甬道','道路','west',[-77.32,1.63,6.1],[-79,.04,1.18],
 '同治重修曾要求把思顺堂院改成十字甬路。重修中止，不能倒推咸丰原状。',
 '以一条折向轴线试接三殿，未用同治的十字新案。门前铺法与标高待核。檐下散水、阶前衔接与侧路均为推测，未核实具体位置。',
 '查同治拟改前的旧样、路缘和排水方向。')
record(16,'中路西门至两院 · 联络路','道路','change',[-16.36,1.73,-18.2],[-21.45,.04,-18.75],
 '样 010-3 的研究揭示了三殿与西部寝区间的空间联系，但实际通行方式有多次改动。',
 '用分段铺地连接现有两处西门与两院侧通口。路线服务步行，不代表历史游廊或实测街道。檐下散水、阶前衔接与侧路均为推测，未核实具体位置。',
 '将两处通口与样式雷图编号配对，区分室内交通和露天甬道。')
record(17,'慎德堂前庭 · 叠石与花木','庭院','picture',[-43.01,1.86,12.6],[-38.79,.87,8.75],
 '《喜溢秋庭图》提供道光宫廷庭园中石景与花木的图像参考。不能从画面直接读出咸丰年间的石位。',
 '未核实具体位置。以贯孔石、地栽低花和小片植被示意庭边景观。石形、石色、花丛疏密、植物品种与位置为跨期推测，未复制旧清晖阁前已夷平的假山。',
 '核查样 042-4 原图所记花木及小品，寻找与画面可对应的岸、廊和台阶。')
record(18,'基福堂西庭 · 花畦','庭院','plant',[-82.05,1.5,-13.3],[-86.4,.27,-15.44],
 '园方植物配置研究以庭院图像说明寝居区疏植和花木搭配。图像不能给出晚期单株位置。',
 '未核实具体位置。留出前后殿通道，在西廊内侧补矮花木、散石与畦边。石色、花期、叶形、种类与分区皆为推测。',
 '请比对样 042-4 与各期花木档，确认庭中有无固定花池。')
function room(n,inside,name,ref,eye,aim,fact,guess,need){
 record(n,name,'室内',ref,eye,aim,fact,guess,need,inside)
}
room(20,1,'慎德堂 · 南卷飞罩','hall',[-47.42,2.1,-6.76],[-47.5,3.8,-11.94],
 '咸丰早期南侧罩隔有牡丹题材，包括飞罩、落地罩。论文辨认了纹饰区域。',
 '沿南卷后柱线布置透雕花枝与边框，牡丹为几何拟意。未证实该花样在咸丰六年仍原样留存。',
 '需补罩隔立样与柱位、花板图案及改装年代。')
room(21,1,'慎德堂 · 纵向宝座床','hall',[-43.95,1.91,-6.41],[-41.86,1.24,-8.34],
 '咸丰五年南卷东梢间再封隔，新内墙之西添一张纵长宝座床。',
 '按内墙西面取向试作长榻。弯足、靠围卷枝、坐褥、踏脚、颜色和长宽均为推测。',
 '请补咸丰五年落成样和陈设清册，核实床长宽、座围和脚踏。')
room(22,1,'慎德堂 · 东梢间内隔','hall',[-38.59,1.96,-8.91],[-40.9,2.2,-8.62],
 '慎德堂南卷东梢间先后经历围封、敞开、再围封。咸丰五年方案在此增内墙。',
 '沿梢间内侧试作板壁和格心，保留北端出入。墙材、开口和装修表面未核实。',
 '核对落成图的轴线偏移、开门扇数、墙面与宝座床的尺度关系。')
room(23,1,'慎德堂 · 西侧仙楼','hall',[-51.16,1.95,-14.19],[-55.61,3.12,-16.88],
 '仙楼由中卷西梢间向北延长，论文判定咸丰六年落成。其后另有螺蛳梯设计。',
 '仅表现贴西侧的楼板、柱架、直梯与栏杆，供下层观看。未套用咸丰九年螺蛳梯方案，楼上暂不开放。',
 '核实平剖面、楼梯起步位置、栏高及二层净高。')
room(24,1,'慎德堂 · 西次间圆光罩','screen',[-51.02,2,-16.21],[-51.9,3.5,-19.46],
 '样 011-12 公开转录提到西次间后进前内柱处的圆光罩，反映咸丰初改旧样的状态。',
 '以木制圆洞隔扇和透空角花示意。直径、纹样及咸丰六年的去留尚待核实。',
 '请以国图样 011-12 原件比对稍晚落成样的立面和柱位。')
room(25,1,'慎德堂 · 书案与文房','picture',[-45.85,1.77,-20.88],[-43.62,1.36,-23.2],
 '园方研究指出慎德堂有书屋，故宫所刊宫廷图绘研究提供黑漆螺钿书桌等参照。图中器物未与本室逐一对应。',
 '借东北一带布置错色嵌纹书案、书册、砚与笔筒。材质为视觉模拟，书案式样与摆位待核。',
 '核对书屋所在开间、御用家具档及书画陈设清单。')
room(26,1,'慎德堂 · 北卷兰纹罩','hall',[-43.63,1.86,-16.16],[-43.1,3.82,-19.46],
 '研究认为兰纹集中在东北部分，并明确目前未见该兰纹立样。',
 '以透空叶片和攒边表现主题。造型属于设计推演，不能据此认定原纹样。',
 '寻找相关罩隔立样、匠作名目与留存时间线。')
room(27,2,'基福堂院 · 黄釉碗与案','vessels',[-81.15,1.67,-4.22],[-83.02,1.27,-6.42],
 '道光十三年旨令为湛静斋定烧内外黄釉碗。烧造记录不能证明咸丰时仍在这间殿内。',
 '沿用旧名时期的器类作比较陈设。圈足、器形、数量与承托木案均为推测，未加仿款。',
 '请核对交付记录、器物尺寸、移陈档及存世器底款。')
room(28,3,'后殿 · 寝居铺设示意','za',[-78.56,1.8,-26],[-81.95,1.1,-28.92],
 '贺艳记载此院道光时曾作寝居，样 009-11 反映前后殿装修。未取得足以定出后殿床位的图样。',
 '以木榻、搭脑、围板和软垫示意居住用途，借用同区寝居器类。未核实寝居者、器物或留存年代。',
 '先核对样 009-11 的炕、床、罩隔与门窗位置，再比对咸丰陈设清册。')
room(29,8,'西侧值房 · 储物木柜','change',[-23.15,1.62,.04],[-25.86,1.45,-1.14],
 '改建资料提到值房、库房，没有说明这间房使用何种器具。',
 '据候值与收储功能试放一组带柜门和横闩的木柜。式样、具体使用与位置未证实。',
 '请补房间题签、库房档与器物交接单。')

// The same wall segments and column stations supply walking and display.
const walls=[
 [11,true,-65.34,-33.25,-17.42,2.16],[11,true,-65.34,-14.18,3.4,2.16],[11,true,-65.34,6.6,27,2.16],
 [12,false,-33.25,-97.74,-79.14,1.41],[12,false,-33.25,-75.86,-49.17,1.41],[12,false,-33.25,-45.83,-32,1.41],
 [13,true,-97.74,-33.25,-18.41,1.95],[13,true,-97.74,-14.79,15.1,1.95],[13,false,15.1,-97.74,-85.4,1.95],[13,false,15.1,-71.56,-65.34,1.95]
]
const posts=[]
for(const x of [-63,-32]){
 for(let j=0;j<=14;j++)for(const s of [-1,1])posts.push([x+s*1.1,-30+j*4])
}
for(let j=1;j<9;j++)for(const z of [25.9,28.1])posts.push([-63+31*j/9,z])
const fixed=[
 [-41.76,-8.34,1.93,4.62],[-40.9,-8.7,.43,6.62],[-56.6,-12.43,1.76,3.76],
 [-51.9,-19.46,4.4,.52,1.11],[-43.65,-23.19,2.55,1.5],[-82.95,-6.5,2.5,1.29],
 [-82,-28.96,4.65,2.08],[-25.91,-1.12,2.76,.98],
 [-38.85,8.75,4.58,3.94],[-86.4,-15.44,4.25,5.32]
]
const innerPosts=[]
for(let i=0;i<6;i++)for(const z of [-11.94,-19.46])innerPosts.push([-58.5+i*4.4,z])
for(let j=0;j<4;j++)innerPosts.push([-54.17,-12.58-j*4.36])
export function westBlock31(x,z){
 if(x<axis.pos[0]-109||x>axis.pos[0]-9||Math.abs(z-axis.pos[1])>45)return false
 const [a,b]=local(axis,x,z)
 if(a< -99||a> -16||b< -34||b>29)return false
 for(const [,side,k,l,r] of walls){
  const u=side?a:b,v=side?b:a
  if(Math.abs(u-k)<.415&&v>l-.154&&v<r+.154)return true
 }
 for(const [u,v,w,d,opening=0] of fixed)if(Math.abs(a-u)<w/2&&Math.abs(b-v)<d/2&&(!opening||Math.abs(a-u)>opening))return true
 if((a<-60||a>-35||b>25)&&posts.some(([u,v])=>(u-a)**2+(v-b)**2<.09))return true
 return b< -10&&a< -35&&innerPosts.some(([u,v])=>(u-a)**2+(v-b)**2<.123)
}

const tile=0x53595c,cedar=0x823d2d,bronze=0xba9054,walnut=0x5a3021,gilt=0xc9a262,
      deep=0x472417,lacquer=0x342529,ink=0x243936,slate=0x31534f,stone=0xb3ab97
const signs=[-1,1]
const TAU=2*Math.PI
function wall(B,[,side,k,l,r,h],low){
 wallFoot35(B,side,k,l,r,.17,low)
 const box=(c,y,w,H,d)=>side?B.box(c,k,y,(l+r)/2,d,H,w):B.box(c,(l+r)/2,y,k,w,H,d)
 box(0xdbcdb2,h/2,r-l,h,.286)
 box(0x736f64,.175,r-l+.006,.35,.34)
 box(0x9a9589,.359,r-l+.01,.083,.386)
 box(0x928678,h-.065,r-l+.06,.117,.38)
 box(tile,h+.018,r-l+.16,.089,.557)
 box(0x626560,h+.088,r-l+.1,.083,.355)
 box(0x484e4e,h+.144,r-l+.08,.061,.176)
 const p=(v,y,u)=>side?[k+u,y,v]:[v,y,k+u]
 for(const v of [l,r])for(const s of signs)B.bar(tile,p(v,h+.137,0),p(v,h+.05,s*.272),.074)
 const n=Math.ceil((r-l)/.32)
 for(let i=0;i<n;i++){
  const v=l+(r-l)*(i+.5)/n
  B.bar(0x696c68,p(v,h+.03,-.259),p(v,h+.03,.259),.057,5)
 }
}
function arcade(B){
 for(const [x,z] of posts){
  B.pole(stone,x,z,.025,.19,.16,.155,8)
  B.pole(cedar,x,z,.174,.102,.083,2.53,10)
  B.box(slate,x,2.47,z,.29,.124,.28)
  B.box(bronze,x,2.395,z,.236,.026,.212)
 }
 function beam(side,k,l,r,cy){
  const point=(u,y,v)=>side?[k+v,y,u]:[u,y,k+v]
  const box=(c,v,y,w,d)=>side?B.box(c,k+v,y,(l+r)/2,d,w,r-l):B.box(c,(l+r)/2,y,k+v,r-l,w,d)
  box(0x9c9583,0,.041,.082,2.64)
  for(const s of signs){
   box(slate,1.1*s,2.66,.267,.193);box(bronze,1.1*s,2.563,.023,.211)
   box(cedar,1.55*s,cy-.06,.146,.088)
   box(0x6a6b67,1.55*s,cy+.024,.075,.115)
   for(let j=0;j<4;j++){
    const p=(u,t)=>point(u,cy+.666*Math.pow(t,1.43),s*1.55*(1-t))
    B.quad(tile,p(l,j/4),p(r,j/4),p(r,(j+1)/4),p(l,(j+1)/4))
   }
   const count=Math.ceil((r-l)/.276)
   for(let j=0;j<=count;j++){
    const a=l+(r-l)*j/count
    const p=(t)=>point(a,cy+.665*Math.pow(t,1.43),s*1.55*(1-t))
    B.bar(0x626767,p(0),p(.5),.031,4);B.bar(0x626767,p(.5),p(1),.031,4)
    if(!(j%3))B.bar(walnut,point(a,cy-.085,s*1.54),point(a,cy+.29,0),.045,5)
   }
  }
  box(0x5c5e5d,0,cy+.705,.139,.17)
  box(walnut,0,2.804,.074,2.26)
 }
 for(const k of [-63,-32])beam(true,k,-30.62,25.73,2.912)
 beam(false,27,-64.6,-30.4,2.912)
}
function path(B,side,k,l,r,w,y=.038){
 const p=(a,b,c)=>side?[k+b,c,a]:[a,c,k+b]
 const put=(c,k0,v,start,end,left,right)=>B.quad(c,p(start,left,v),p(start,right,v),p(end,right,v),p(end,left,v),k0)
 put(0x746e62,1,y,l,r,-w,w)
 const n=Math.ceil((r-l)/.98),m=w>1.15?3:2
 for(let i=0;i<n;i++){
  const a=l+(r-l)*i/n,b=l+(r-l)*(i+1)/n
  for(let j=0;j<m;j++){
   const u=(w-.14)*(2*j/m-1)
   put(0xb0a895,.9+.06*Math.sin(i*62+j*17),y+.009,a+.009,b-.009,u+.008,u+2*(w-.14)/m-.008)
  }
  for(const s of signs)put(0xd4c6ac,.93+.05*Math.cos(i*76),y+.009,a+.01,b-.01,s*w,s*(w-.136))
 }
}
function garden(B,x,z,w,d,type,low){
 garden32(B,x,z,w,d,type,low)
 const n=24
 const edge=(i,f,y)=>[x+w*f*Math.cos(i*TAU/n),y,z+d*f*Math.sin(i*TAU/n)]
 for(let i=0;i<n;i++){
  B.quad(0x806749,[x,.126,z],edge(i,.97,.126),edge(i+.5,.97,.126),edge(i+1,.97,.126))
  B.quad(0x807969,edge(i,1,.16),edge(i+1,1,.16),edge(i+1,1,0),edge(i,1,0))
  const q=.97+.09*Math.sin(i*71+x)
  B.quad(stone,edge(i,.99,.179),edge(i+1,.99,.179),edge(i+1,.93,.179),edge(i,.93,.179),q)
  B.quad(stone,edge(i,1,.16),edge(i+1,1,.16),edge(i+1,.99,.179),edge(i,.99,.179),q*1.03)
 }
 crag34(B,type?x:x+.42,type?z:z-.46,type?1:2)
 undergrowth35(B,x,z,w,d,type,low)
}

// Brass inlay is shallow relief, not a bitmap of a conjectural original.
function blossom(B,x,y,z,r){
 for(let layer=0;layer<2;layer++)for(let i=0;i<12;i++){
  const a=(i+.41*layer)*TAU/12,s=Math.sin(a),c=Math.cos(a),d=r*(layer?.64:.98)*(1+.052*Math.cos(i*11))
  const petal=(u,v,h)=>[x+(c*u-s*v)*d,y+(s*u+c*v)*d,z+h+.031*layer]
  for(const q of signs){
   B.quad(q===1?0xd4ae71:bronze,petal(.12,0,0),petal(.57,q*.247,.018),petal(.94,q*.124,.017),petal(.67,0,.053),.82+.14*c)
   B.quad(q===1?0xe1c490:0xc49259,petal(.67,0,.053),petal(.94,q*.124,.017),petal(1,q*.069,.038),petal(.976,0,.045))
  }
 }
 B.bar(0xdbac57,[x,y,z-.03],[x,y,z+.087],r*.24,9)
 for(let j=0;j<8;j++)B.bar(0xfae0a7,[x,y,z+.08],[x+.18*r*Math.sin(j*TAU/8),y+.18*r*Math.cos(j*TAU/8),z+.104],r*.045,5)
}
function casing(B,x,z,orchid=false){
 for(const sy of [3.58,4.3]){
  B.box(walnut,x,sy,z,4.4,.161,.183)
  B.box(gilt,x,sy+.041,z,4.39,.018,.2)
 }
 B.box(walnut,x,3.811,z,.071,.53,.077)
 for(const s of signs){
  const a=x+s*2.085
  B.box(walnut,a,3.32,z,.124,2.02,.165)
  B.bar(walnut,[a,2.31,z],[x+s*1.45,3.55,z],.067,8)
  B.bar(0x814d31,[a,2.58,z],[x+s*1.77,3.55,z],.04,6)
  for(let j=0;j<28;j++){
   const p=t=>[x+s*(t/28)*2.107,3.94+.166*Math.sin(t*.66+s),z+.026]
   B.bar(walnut,p(j),p(j+1),.036,6)
   if(j%3===0){
    const [q,y]=p(j),dx=s*.138,dy=.147*(j%2?1:-1)
    B.quad(0x966642,[q,y,z+.04],[q+dx*.85,y+dy*.3,z+.055],[q+dx,y+dy,z+.04],[q+dx*.29,y+dy*.65,z+.059])
   }
  }
  if(orchid){
   for(let i=0;i<5;i++)for(let j=0;j<8;j++){
    const p=t=>[x+s*(i*.38+.064+t*.04),3.74+.39*Math.sin(t*.28),z+.077]
    B.bar(bronze,p(j),p(j+1),.024,5)
   }
  }else for(const d of [.45,1.11,1.81])blossom(B,x+d*s,3.94,z+.061,.198)
 }
 if(!orchid)blossom(B,x,3.93,z+.081,.236)
}
function chair(B,x,y,z,len,turn=false){
 const put=(c,u,v,t,w,h,d)=>turn?B.box(c,x-t,y+v,z+u,d,h,w):B.box(c,x+u,y+v,z+t,w,h,d)
 const a=len/2
 const point=(u,v,t)=>turn?[x-t,y+v,z+u]:[x+u,y+v,z+t]
 for(const s of signs){
  for(const t of signs){
   post33(B,(u,v,d)=>point(s*(a-u),v,t*(.517+d)),[
    [0,.178,.074,.073,.46],[.029,.184,.102,.081,.79],[.068,.179,.10,.08,1.39],
    [.106,.152,.058,.059,.98],[.17,.131,.049,.054,.85],[.237,.121,.051,.057,.98],
    [.309,.124,.068,.065,1.3],[.366,.131,.085,.078,1.02],[.401,.139,.079,.076,.68],
    [.438,.14,.088,.087,.69]],walnut)
   const panel=(u,v,d)=>point(s*(a-.135-u),v,t*(.579+d))
   const under=[[0,.29],[.089,.326],[.142,.39],[.22,.44],[.43,.455]]
   for(let j=1;j<under.length;j++){
    const [u,v]=under[j-1],[w,h]=under[j]
    const L=(u,v,d=0)=>panel(u,v,d)
    B.quad(walnut,L(u,v),L(w,h),L(w,.46),L(u,.46))
    B.quad(deep,L(u,v),L(u,v,-.061),L(w,h,-.061),L(w,h))
   }
   ridge33(B,panel,[[0,.29,.68],[.089,.326],[.142,.39],[.22,.44],[.43,.455,.24]],.017,0x975635)
   tendril33(B,(u,v,d)=>panel(u+.025,.427-v,d),.114,.087,.012,0xa77249)
   put(bronze,s*(a-.14),.441,t*.517,.19,.024,.19)
  }
  put(walnut,s*(a-.07),.911,0,.102,.457,1.196)
  put(bronze,s*(a-.07),1.134,0,.109,.038,1.199)
  put(deep,s*(a-.07),1.169,0,.134,.04,1.231)
 }
 put(deep,0,.493,0,len-.112,.083,1.092)
 put(bronze,0,.54,0,len-.087,.021,1.156)
 put(0x81452a,0,.584,0,len-.125,.086,1.143)
 put(walnut,0,.655,0,len,.075,1.235)
 bolster32(B,point,len)
 put(0x985335,0,.688,.611,len-.014,.013,.022)
 put(0x986345,0,.180,1.001,len*.58,.014,.014)
 for(const s of signs){
  put(0x803e23,s*(a-.07),.915,.091,.112,.342,.846)
  put(0x5c2a19,s*(a-.07),.915,.091,.117,.306,.793)
  for(const f of signs)put(0x925837,s*(a-.07),.915+f*.149,.091,.122,.012,.79)
 }
 put(walnut,0,1.007,-.57,len-.14,.675,.089)
 for(let i=-1;i<=1;i++){
  put(bronze,i*len*.302,1.031,-.519,len*.287,.493,.022)
  put(0x763d29,i*len*.302,1.031,-.509,len*.282,.459,.033)
  const u=i*len*.302
  put(0x603022,u,1.031,-.49,len*.261,.389,.011)
  const face=(q,h,d)=>point(u+q,1.031+h,-.482+d)
  sprig33(B,face,.218,.126,.019,0xac7044)
  for(const s of signs)for(const t of signs){
   tendril33(B,(q,h,d)=>face(s*(.218+q),t*(.084-h),d),.277,.159,.014,0x985734)
  }
  for(const n of signs){
   put(0x985536,u,1.031+n*.195,-.48,len*.261,.016,.018)
   put(0x985536,u+n*len*.131,1.031,-.48,.016,.403,.018)
  }
 }
 put(bronze,0,1.346,-.566,len-.129,.026,.12)
 put(deep,0,1.387,-.566,len-.098,.064,.128)
 put(walnut,0,.178,.796,len*.58,.065,.402)
 for(const s of signs)put(deep,s*len*.262,.091,.8,.114,.182,.356)
}
function consoleTable(B,x,y,z,col){
 for(const s of signs)for(const t of signs){
  B.box(col,x+s*.939,y+.397,z+t*.342,.102,.781,.105)
  B.box(bronze,x+s*.939,y+.084,z+t*.342,.11,.021,.113)
  B.box(col,x+s*.939,y+.337,z+t*.202,.065,.064,.388)
  B.bar(col,[x+s*.94,y+.467,z+t*.35],[x+s*.65,y+.775,z+t*.35],.033,6)
 }
 for(const t of signs){
  B.box(col,x,y+.206,z+t*.342,1.866,.062,.067)
  B.box(col,x,y+.757,z+t*.33,1.864,.135,.112)
  for(let j=-2;j<=2;j++){
   const motif=(u,v,d)=>[x+j*.325+u,y+.76+v,z+t*(.386+d)]
   sprig33(B,motif,.145,.045,.008,col===lacquer?0xbfa68a:0xaa7545)
  }
 }
 B.box(col,x,y+.856,z,2.268,.104,.948)
 B.box(gilt,x,y+.869,z,2.283,.011,.96)
 // Exposed lip above the apron, raised edge around the panel and stand-offs.
 B.box(0x6d3d2c,x,y+.894,z,2.282,.014,.956)
 B.box(0x2e1d1a,x,y+.819,z,2.242,.018,.926)
 for(const s of signs){
  B.box(bronze,x,y+.909,z+s*.413,2.17,.004,.009)
  B.box(bronze,x+s*1.085,y+.909,z,.009,.004,.836)
  B.box(0x88472c,x,y+.689,z+s*.368,1.83,.019,.059)
  B.box(col,x+s*.941,y+.74,z,.12,.107,.603)
  for(const t of signs)B.box(col,x+s*.938,y+.028,z+t*.345,.116,.056,.113)
 }
}
function cup(B,x,y,z,r){
 const p=[[0,.037],[.018,.037],[.025,.058],[.05,.078],[.086,.095],[.098,.104],[.099,.096],[.073,.082],[.04,.048],[.031,0]]
 const v=(j,k)=>[x+Math.cos(j*TAU/28)*p[k][1]*r,y+p[k][0]*r,z+Math.sin(j*TAU/28)*p[k][1]*r]
 for(let j=0;j<28;j++)for(let k=0;k<p.length-1;k++)B.quad(k===5?0xffdc77:k>5?0xeeba33:0xd99914,v(j,k),v(j,k+1),v(j+1,k+1),v(j+1,k),.91+.1*Math.cos(j*.3))
}
function mezzanine(B){
 // Split the loft deck around the stair head. The upper floor is not navigable.
 B.box(0x825733,-56.34,3.138,-19.982,4.31,.183,11.556)
 for(const [x,w] of [[-57.935,1.12],[-55.003,1.635]])B.box(0x825733,x,3.138,-13.362,w,.183,1.68)
 for(let j=0;j<4;j++){
  const z=-12.58-j*4.36
  B.pole(walnut,-54.17,z,.48,.098,.092,3.54,10)
  if(j)B.box(cedar,-56.342,2.952,z,4.301,.22,.173)
  else{
   B.box(cedar,-57.935,2.952,z,1.12,.22,.173)
   B.box(cedar,-55.003,2.952,z,1.635,.22,.173)
  }
  if(j!==3)for(let k=0;k<10;k++){
   const u=z-.218-k*.436
   B.box(0x6a3522,-54.17,3.63,u,.063,.875,.067)
   B.box(bronze,-54.17,3.846,u,.091,.043,.091)
  }
 }
 for(const s of [3.36,3.815,4.08])B.box(walnut,-54.17,s,-19.15,.117,.093,13.29)
 for(let j=0;j<12;j++){
  const z=-10.916-.27*j,y=.58+.225*j
  B.box(0x855432,-56.6,y,z,1.326,.146,.299)
  for(const s of signs)B.box(walnut,-56.6+s*.626,y+.52,z,.071,1.057,.071)
 }
 for(const s of signs)for(const y of [.497,1.638])B.bar(walnut,[-56.6+s*.626,y,-10.818],[-56.6+s*.626,y+2.616,-13.988],.069,8)
}
function moon(B){
 const z=-19.46
 for(let i=0;i<64;i++){
  const p=(j,r)=>[-51.9+r*Math.cos(j*TAU/64),1.995+r*Math.sin(j*TAU/64),z]
  B.bar(walnut,p(i,1.508),p(i+1,1.508),.093,9)
  B.bar(bronze,p(i,1.618),p(i+1,1.618),.022,5)
 }
 for(const s of signs){
  const k=-51.9+s*1.897
  B.box(0x713b27,k,2.44,z,.614,3.913,.112)
  B.box(bronze,k,2.44,z,.47,3.71,.118)
  B.box(0x643021,k,2.44,z,.438,3.67,.124)
  for(let j=0;j<9;j++)B.box(walnut,-51.9+s*(j+.5)*.17,4.03,z,.04,.754+.009*j*j,.058)
 }
 B.box(walnut,-51.9,3.636,z,3.31,.114,.13)
 for(const s of signs){
  const corner=(u,v,d)=>[-51.9+s*(1.625-u),3.627-v,z+.02+d]
  ridge33(B,corner,[[.008,1.28],[.047,1],[.12,.73],[.214,.53],[.34,.34],[.525,.214],[.73,.12],[1,.047],[1.28,.008]],.042,0x844328)
  for(const q of [true,false]){
   const p=(u,v,d)=>q?corner(u,v,d):corner(v,u,d)
   tendril33(B,p,.486,.242,.042,0x99532f)
   tendril33(B,(u,v,d)=>p(.453+u,v+.016,d),.333,.111,.025,0xaf7243)
   ridge33(B,p,[[0,.327],[.107,.33],[.221,.292],[.342,.198,.23]],.031,0x84432c)
  }
 }
}
function interiors(B,i){
 if(i===20){
  for(const [x,z] of innerPosts.slice(0,12)){
   B.pole(stone,x,z,.478,.205,.174,.18,12)
   B.pole(cedar,x,z,.655,.14,.123,3.84,14)
   B.box(0x31534f,x,4.33,z,.465,.27,.357)
   B.box(bronze,x,4.191,z,.475,.029,.36)
  }
  for(const k of [-1,0,1])casing(B,-47.5+k*4.4,-11.94)
 }
 if(i===21)chair(B,-41.63,.48,-8.34,4.21,true)
 if(i===22){
  B.box(walnut,-40.9,2.432,-8.746,.133,3.902,6.316)
  for(let k=0;k<7;k++){
   const u=-6.077-k*.886
   B.box(0x99674a,-40.9,1.944,u,.153,2.617,.785)
   // Return, bead and recessed centre for each trial board; both faces.
   for(const s of signs){
    const face=-40.9+s*.079
    B.box(0x83472e,face,1.944,u,.009,2.433,.622)
    for(const q of signs){
     B.box(0x66311d,face,1.944,u+q*.322,.031,2.471,.029)
     B.box(0xb97e50,face+s*.015,1.944,u+q*.335,.011,2.501,.012)
     B.box(0x66311d,face,1.944+q*1.228,u,.031,.027,.626)
     B.box(0xb97e50,face+s*.015,1.944+q*1.243,u,.012,.012,.671)
    }
   }
   B.box(0xd0bd97,-40.9,3.807,u,.148,.896,.763)
   for(let j=-2;j<=2;j++)B.box(deep,-40.9,3.807,u+j*.144,.172,.897,.018)
   for(let j=-3;j<=3;j++)B.box(deep,-40.9,3.807+j*.138,u,.176,.023,.767)
  }
 }
 if(i===23)mezzanine(B)
 if(i===24)moon(B)
 if(i===25){
  consoleTable(B,-43.62,.48,-23.2,lacquer)
  for(let j=0;j<4;j++){
   B.box(0xcbb689,-44.237,1.409+j*.038,-23.14,.324,.031,.422)
   B.box(ink,-44.237,1.426+j*.038,-23.14,.334,.008,.437)
   B.box(0x344644,-44.397,1.41+j*.038,-23.14,.022,.035,.431)
   for(let k=0;k<4;k++)B.box(0xd4bf90,-44.409,1.412+j*.038,-23.299+.102*k,.006,.032,.007)
  }
  B.box(0xf6e2b3,-43.61,1.394,-23.11,.516,.011,.468)
  B.box(ink,-43.13,1.429,-23.16,.213,.075,.275)
  B.box(0x152424,-43.13,1.466,-23.16,.168,.005,.206)
  for(const t of signs){
   B.box(0x4d5551,-43.13,1.468,-23.16+t*.121,.201,.007,.018)
   B.box(0x4d5551,-43.13+t*.095,1.468,-23.16,.013,.007,.245)
  }
  B.pole(0x804429,-42.86,-23.4,1.388,.088,.089,.222,18)
  B.pole(0xb07c40,-42.86,-23.4,1.597,.092,.092,.014,18)
  B.pole(0x5a311f,-42.86,-23.4,1.389,.094,.094,.017,18)
  B.pole(deep,-42.86,-23.4,1.61,.071,.071,.004,18)
  for(const s of [-2,-1,0,1,2])B.bar(0xa7703e,[-42.86,1.558,-23.4+s*.019],[-42.86+s*.054,1.814+.023*s,-23.4+s*.022],.01,6)
 }
 if(i===26)casing(B,-43.1,-19.46,true)
 if(i===27){
  consoleTable(B,-82.95,.34,-6.5,walnut)
  cup(B,-83.02,1.248,-6.42,1.05)
  cup(B,-83.49,1.248,-6.65,.93)
 }
 if(i===28)chair(B,-82,.4,-28.96,4.262)
 if(i===29){
  B.box(walnut,-25.91,1.179,-1.12,2.29,1.871,.637)
  B.box(deep,-25.91,2.147,-1.12,2.412,.09,.687)
  for(const s of signs){
   const u=-25.91+s*.538
   B.box(0x86482c,u,1.186,-.771,1.027,1.719,.073)
   B.box(0x67311e,u,1.185,-.731,.844,1.504,.011)
   for(const t of signs){
    B.box(0x9b5631,u+t*.431,1.186,-.714,.019,1.531,.036)
    B.box(0x9b5631,u,1.186+t*.76,-.714,.881,.019,.036)
   }
   B.box(bronze,-25.91+s*.071,1.19,-.715,.089,.206,.039)
  }
  B.box(bronze,-25.91,1.172,-.691,.184,.047,.055)
 }
}

export function west31(root,options={}){
 const low=!!(options.low||options.lite)
 const g=new T.Group()
 g.name='西路 · 分期研究与比较陈设'
 g.position.set(axis.pos[0],0,axis.pos[1]);g.rotation.y=-axis.rad;root.add(g)
 for(const r of westRecords31.slice(westHalls31.length)){
  const i=Number(r.id.slice(2)),B=batch(!!r.inside)
  if(i===10)arcade(B)
  for(const a of walls)if(a[0]===i)wall(B,a,low)
  if(i===14){
   path(B,true,-47.5,-3.9,32.65,1.47)
   path(B,false,34.1,-48.97,-43.27,1.45)
   path(B,true,-44.65,35.55,37.96,1.38)
   path(B,true,-44.65,42.12,56.4,1.24)
   path(B,true,-47.5,-33.25,-27.56,1.18)
  }
  if(i===15){
   path(B,true,-77.5,-23.8,-9.49,1.21)
   path(B,true,-79,-2.46,11.94,1.09)
   path(B,true,-78.48,18.24,47,1.05)
   path(B,true,-77.5,-33.25,-32.33,1.16)
  }
  if(i===16){
   path(B,false,-18.75,-31.79,-15.48,.87)
   path(B,false,23,-46.04,-13.53,.97)
   path(B,false,5,-77.897,-48.955,.94)
   path(B,false,-15.8,-76.27,-60.42,.96)
   path(B,true,-60.42,-16.77,4.04,.93)
   path(B,true,-30.54,-17.84,22,.93)
   path(B,false,5,-46.015,-30.54,.94)
  }
  if(i===17)garden(B,-38.85,8.75,2.21,1.847,true,low)
  if(i===18)garden(B,-86.4,-15.44,1.984,2.506,false,low)
  if(r.inside)interiors(B,i)
  const o=B.finish(g,null,r.name)
  o.userData.id30=r.id
  if(r.inside)finish32(o)
  if(i===17||i===18)stone33(o)
  if(i>=11&&i<=16)ground32(o)
 }
 return g
}
