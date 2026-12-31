export const places=['海晏堂','大水法','观水法','远瀛观']
// 一档 = 只有局部或间接证据。二档 = 该行所指特征在对应图文中清晰可辨。
export const items=[
 ['区位与朝向',[2,2,2,2],['总平图及第十图，正楼朝西','第十五图，石龛以南为鹿池','第十六图，御座朝北','第十四图，楼在水法北面']],
 ['主体布局',[1,2,2,1],['西面池和两弧阶有据，蓄水楼及水车房未完整表现','中龛、一主池与东西塔池','御座、弧屏及左右方塔','中殿、两翼有据，后库与道路未完整表现']],
 ['关键构件计数',[2,2,2,1],['十二坐像分列，每排六尊','鹿一、猎犬十、卷尾兽二，七级水盘','五扇石屏，东西各一塔','全楼十七间有据，分间未逐一落模']],
 ['平面定位与尺寸',[1,1,1,1],['沿用四首六项试配，新增七首 21 项记录，测点待核','两侧塔池有参考，主池边线与楼距待校','总图可读屏区，台基边界不明','按图读净地候选中心至龛与模型相差约 4.37 米，控制点待核']],
 ['标高和纵剖面',[0,0,0,0],['池深和楼高未校','高差及盘间距未校','台高暂设 1.30 米','台高暂设 4.2 米']],
 ['雕刻与形制',[1,1,1,1],['七首局部校形，六件与整件名义尺寸框有冲突，五首原貌待核','石鱼上缘与可见侧有线图和照片。两件安装坐标待核，现场未安放','斜盾卷叶、护肩与绦带局部可辨，进深与背面未测','百锦窗依柱距试配，南翼改为高窗。葡萄柱与窗裙缺实测剖面']],
 ['材质及色彩',[1,1,1,1],['铜首有据，身部材质、釉色待核','铜兽与石龛有图，水渍为估计','石屏与铜鹤有据，织物色与纹样待核','汉白玉柱有据，琉璃和内檐色待核']],
 ['运行与使用方式',[1,1,1,1],['分时与齐喷有记载，水压及启停未测','喷流方向有据，压力与破碎参数未测','朝向、台阶可读，仪仗位置未核','仅开放明殿，动线未完整复核']],
 ['历史分期',[1,1,1,1],['区分提水和拆管，未建今日西池','古今分开，残石未逐件定位','旧照与铜版画分列，现状台基待核','旧照与地样分列，残墙后庑待核']],
 ['独立实测复核',[0,0,0,0],['缺坐标控制点','缺水口实测','缺石屏点云','缺完整实测图']]]

// Independently rate each claim. 2 = demonstrated for this feature, 1 = partial,
// 0 = unmodelled or missing evidence. A scene cannot pass by averaging.
const additional=[
 ['正大光明','2121111110',['大宫门中轴南向，主图 342 号轮廓','正殿与月台，门廊及配殿未齐','道咸图 2-5 可核南七间、北三间各四扇及南面金柱线','第五图与样 001-4 的面宽有异','柱高与月台参考读数，通高未核','样001-4座罩与八书格可读，雕饰未测','灰瓦朱柱依校正图，瓦质仍有异说','两侧门可通，宝座轮廓及高度推拟','第五图为毁前的推定仍待复核','缺独立测量']],
 ['九州清晏','2121111110',['前湖以北三殿南北次序','中路与后抱厦有局部资料。东、西路及南北码头已试排，院界、附房及分期未核准','前五、中七、后五间，后接三间','前殿黄签转录、中殿分间图估，轴距待核','主殿与抱厦依复原剖面，中殿檐高仍属估读','据图十四、十五校正明间北隔断与侧向通路。窗格及板壁剖面未测','1858 拟定油饰，未当作完工原色','三殿连通，中殿北次间开门仍待核','区分 1837 重建及 1855 增抱厦，装饰仍存疑','未实地复测']],
 ['福海','2111000110',['历史研究图福海位置明确','重描外岸并保留三岛。水口局部被字签遮挡','湖心三岛与两桥可辨，周边十处水口未逐一落实','模型净水面约 27.17 公顷，与园方 28.5 公顷有差异','无历史水位','岸石未逐段立模','水面颜色未标定','泛舟有据，航迹无考且未模拟水文','咸丰底图与现代水域分列','无控制点复测']],
 ['蓬岛瑶台','2111001010',['福海中岛，南面为门','仅主殿、两跨，与两侧岛岸','七间、前五间抱厦，侧岛亭宇缺失','屋面连片计读，缺独立柱网','无立面实测','无斗拱分件资料','色彩参考册页，版本有异','未复原观戏与室内格局','画册早于目标期','无独立复测']],
 ['含经堂','2111000010',['按北面淳化轩和南宫门核读','仅正殿与前后院地示意','七开间重檐，配殿未建','28.5 × 11.8 米仅为图示外缘','未套用宫门台基高度','无实物雕刻断面','未核原材原色','东西梢间各有地炕，烟道未明，未建','重檐有据，改建年代待考','无独立复测']]
]
for(const [name,score,notes] of additional){
 places.push(name)
 items.forEach((r,j)=>{r[1].push(Number(score[j]));r[2].push(notes[j])})
}
export const designLimit39=45
export function designGate39(total){return Number.isInteger(total)&&total>designLimit39&&total<=100}
export const reviewRule23='图证分不设通过线。本轮设计简审按整数分严格大于 '+designLimit39+' 才通过。'
// Retained to reproduce the archived V38 audit.
export function designGate38(total){return Number.isInteger(total)&&total>90&&total<=100}
// Archive compatibility only. Never compare current evidence to the design gate.
export function meetsReview23(score,engineering=false,independent=false){
 return Number.isInteger(score)&&score>90&&score<=100&&score%5===0&&engineering===true&&independent===true
}
// No external approval records have yet been received for these nine sites.
const approvals23=new Map()
const modernOnly=new Set(['圆明园展览馆','圆明园博物馆','廉政教育基地','圆明园盛世全景模型','东门','东侧门','三一八烈士墓'])
export function reviewOf(a){
 const i=places.indexOf(a.name),skip=modernOnly.has(a.name)
 const criteria=skip?[]:items.map(([label,s,note])=>({label,points:i<0?0:s[i]*5,note:i<0?'缺三维模型，无法核对':note[i]}))
 const score=skip?null:criteria.reduce((n,r)=>n+r.points,0)
 const approval=approvals23.get(a.name)
 return {stage:skip?'近现代参照':i>=0?'三维试审':a.bridge?'桥标待核':'仅图档',score,criteria,passed:approval?.independent===true}
}
export function reviewText(a){
 const {stage,score,criteria}=reviewOf(a)
 if(score==null)return '<p>近现代参照项，不计清代复原分。</p>'
 const label='<b>'+stage+' · '+score+' / 100　图证待补</b>'
 if(score===0)return '<p>'+label+'<br>没有可验收的三维模型，十项均记零。分数不评判史料本身。</p>'
 return '<details><summary>'+label+'</summary>'+criteria.map(c=>'<p>'+c.label+'　'+c.points+'/10<br>'+c.note+'</p>').join('')+'<small>内部试评。每项按无证、部分与清晰对应记 0、5、10 分。'+reviewRule23+'</small></details>'
}
