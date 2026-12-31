// X east (right in the registered plate), Z south. World axes have not been
// corrected to a geodetic north. Coordinate units are metres in a local frame.
export const metre=.9115
export const mXY=([x,z])=>[(x-1550)*metre,(z-1100)*metre]
export const pixel=(x,z)=>[1550+x/metre,1100+z/metre]
export const W=([x,z],rad,a,b)=>[x+Math.cos(rad)*a-Math.sin(rad)*b,z+Math.sin(rad)*a+Math.cos(rad)*b]
export const local=(h,x,z)=>W([0,0],-h.rad,x-h.pos[0],z-h.pos[1])
export const world=(h,x,z)=>W(h.pos,h.rad,x,z)
export const bays=(n,w)=>Array(n).fill(w/n)
const chi=v=>v*.32
const raw=[
 {key:'main',name:'正大光明殿',site:0,p:[946.55,1536.8],axis:-6.035,b:[13.8,13.8,15.2,16.3,15.2,13.8,13.8].map(chi),deep:chi(38),porch:chi(6),side:chi(6),backWall:true,platform:chi(4),column:chi(16),rise:4.75,terrace:[chi(122),chi(42)],form:'卷棚歇山',round:true,base:[0,342]},
 {key:'yuan',name:'圆明园殿',site:1,p:[932.1,1408.8],axis:-6.35,b:[12,12,13,12,12].map(chi),deep:chi(22),porch:chi(6),side:0,platform:chi(2.2),column:chi(12),rise:3.6,form:'硬山候选',base:[0,294]},
 {key:'feng',name:'奉三无私殿',site:1,p:[926.5,1358.5],axis:-6.35,b:[6,12,12,13,12,12,6].map(chi),deep:chi(26),porch:chi(6),side:0,platform:.68,column:4.38,rise:3.4,form:'卷棚歇山',round:true,wood:false,base:[0,284]},
 {key:'jiu',name:'九洲清晏殿',site:1,p:[922.9,1326.7],axis:-6.35,b:[12,12,13,12,12].map(chi),deep:chi(24),porch:chi(6),side:0,platform:chi(2.2),column:chi(12),inner:chi(15),rise:4.2084,rearRise:3.690,form:'卷棚歇山',round:true,rear:[chi(37),chi(12),chi(6)]},
 {key:'peng',name:'蓬岛瑶台正殿',site:3,p:[1670.71,764.92],axis:-9.518,b:bays(7,26.4),deep:8.48,porch:.89,side:0,platform:.63,column:4.04,rise:2.36,form:'两卷相接 · 前抱厦',round:true,pair:true,front:[12.4,4.5],base:[0,151]},
 {key:'han',name:'含经堂正殿',site:4,p:[2525.26,773.58],axis:-6.59,b:bays(7,25.64),deep:7.52,porch:1.44,side:0,platform:.88,column:4.68,rise:3.87,form:'重檐歇山',double:true,base:[1,61]}
]
export const halls=raw.map(h=>{
 const width=h.b.reduce((t,a)=>t+a,0),lines=[-width*.5]
 h.b.forEach(w=>lines.push(lines.at(-1)+w))
 const d=h.deep/2+h.porch, half=width*.5+h.side
 const apron=d+.7+(h.terrace?.[1]||0)+(h.front?.[1]||0)
 const after=d+.7+(h.rear?h.rear[1]+h.rear[2]:0)
 const count=h.key==="jiu"?4:Math.ceil(h.platform/.16)
 return {...h,lines,half,d,width,apron,after,step:count*.355,count,rad:h.axis*Math.PI/180,pos:mXY(h.p),opening:h.b[(h.b.length-1)/2]*.41}
})
export const keyHall=k=>halls.find(h=>h.key===k)
export const zones=['正大光明','九州清晏','福海','蓬岛瑶台','含经堂']
export const refLinks=[
 ['圆明园管理处 · 历史桥梁分布图','https://www.yuanmingyuanpark.cn/xs/yjbg/202007/t20200729_4416663.html'],
 ['故宫 · 正大光明殿与月台','https://img.dpm.org.cn/Uploads/pdf/2824/T00015_00.pdf'],
 ['故宫 · 正大光明复原图勘正','https://www.dpm.org.cn/Uploads/File/pdf/bf/4a/f9/bf4af9c9d8612c467908945b7a702fd4.pdf'],
 ['故宫 · 九洲清晏殿烫样解读','https://www.dpm.org.cn/Uploads/File/2019/09/19/u5d82f1895f692.pdf#page=6'],
 ['园方 · 九州清晏内檐与分期','https://www.yuanmingyuanpark.cn/xs/ktsb/202006/t20200618_4410271.html'],
 ['清华大学 · 复原工作与三殿','https://www.tsinghua.edu.cn/info/1182/97060.htm'],
 ['园方 · 当代福海水域','https://www.yuanmingyuanpark.cn/ts/ylst/202005/t20200508_4402999.html'],
 ['园方 · 蓬岛瑶台与两桥','https://www.yuanmingyuanpark.cn/ts/tgs/202608/t20260803_4824124.html'],
 ['园方 · 圆明园戏场探微','https://www.yuanmingyuanpark.cn/xs/yjbg/202108/t20210831_4483509.html'],
 ['故宫学刊 · 含经堂院落','https://img.dpm.org.cn/Uploads/File/2020/03/27/u5e7db6f5d6c90.pdf#page=8'],
 ['园方 · 含经堂','https://www.yuanmingyuanpark.cn/xs/ktsb/201504/t20150420_4171353.html'],
 ['清代图样 · 故宫博物院','https://digicol.dpm.org.cn/cultural/detail?id=f35b0e51cec1497d9f66f5fa3f724ba8']
,['同治重修圆明园史料 · 第五图释文','https://upload.wikimedia.org/wikipedia/commons/6/61/NLC404-01J000317-23042_%E4%B8%AD%E5%9C%8B%E7%87%9F%E9%80%A0%E5%AD%B8%E7%A4%BE%E5%BD%99%E5%88%8A_1933%E5%B9%B44%E5%8D%B72%E6%9C%9F.pdf#page=193'],['园方 · 正大光明复原研究','https://www.yuanmingyuanpark.cn/xs/yjbg/202008/P020200803370589108407.pdf#page=32'],['故宫 · 九州清晏后殿尺寸','https://img.dpm.org.cn/Uploads/File/pdf/58/21/79/582179cf22ac4a89cf1a41e6db67dbb6.pdf'],['故宫 · 后抱厦出檐','https://img.dpm.org.cn/Uploads/File/pdf/86/f6/73/86f673d69c5e78dd0b0edd1d61d45202.pdf'],['故宫 · 门窗与油饰','https://img.dpm.org.cn/Uploads/File/pdf/e8/d1/c1/e8d1c1a05690e26f9d4f08b3a2193a2b.pdf']]
refLinks.push(['前殿 · 样 007-9-1 黄签转录','https://www.mhymy.com/dasl/ysltd/11195.html'],['故宫 · 奉三无私改建','https://www.dpm.org.cn/Uploads/File/pdf/04/15/64/0415644d08b1c8595934b21d74782b79.pdf'],['故宫 · 正大光明内檐图 9','https://www.dpm.org.cn/Uploads/File/pdf/3d/8e/3f/3d8e3fa4b67d694e710efdd6b3ad8975.pdf'])
export const sources=[[12,13,19,1,2],[17,18,14,15,16,3,4,5],[6,7],[7,8],[9,10]]
export const known=[
 '道咸形制。正殿七间，暂据 1933 年所录疑似毁前第五图取金柱中宽 101.9 尺、檐柱高 16 尺、进深 38 尺，廊步参考另一图样取 6 尺。按每尺 0.32 米折算。月台长 122 尺、深 42 尺，高约 4 尺。门扇按南七间、北明三间布置。',
 '以咸丰五年增抱厦后的形制为参照。由南向北为圆明园殿、奉三无私殿与九州清晏殿。后殿取五间加北抱厦。主殿宽 61 尺，深 24 尺，前后廊各 6 尺，檐柱高 12 尺、金柱高 15 尺，台明高 2.2 尺。',
 '依历史桥梁研究图复核福海水面，湖心三岛分别描边。园方旧景介绍约宽 500 米、长 570 米，约 28.5 公顷。本图含岛外缘面积约 27.54 公顷，扣除三岛后约 27.17 公顷，与介绍相差约 4.7%，统计范围未明，不能作为测绘误差。可在西岸与岛南连续渡水，航迹只作导览。',
 '主岛北部为正殿七楹，南有宫门。以西北、东南桥联系两侧小岛。建筑范围参照屋面连片图形，前抱厦与两卷屋面参照相关文字与画册表现。',
 '含经堂中轴正殿七开间、重檐歇山。宫门、正殿、淳化轩分开核读，未借用宫门台基或淳化轩的尺寸。'
]
export const doubts=[
 '另一方案样 001-4 为 100.35 尺。柱高、屋面曲线、斗拱和铺地待校。月台与殿基暂作同高。殿内按 1793 年记述试陈。八字红漆屏风与三面踏跺尺寸待核。另案样 001-4 中的座罩和开门八字墙在这里不展示。建筑柱网、书格等仍借其他分期，未经同年核定。',
 '圆明园殿据样 007-9-1 黄签公开转录折算，明间 13 尺、其余 12 尺，进深 22 尺。硬山仅为据墀头推断的候选。奉三无私撤去侧廊，七间按样 005-34 图比拟合，收窄两梢间，柱高仍待核。1858 年油饰方案此后有变，配色仅作示意。后殿采用贺艳复原尺寸，另有柱高 14 尺异读。斗拱、瓦作、槛窗及重修后的内部分隔仍待核。',
 '有历史清淤水深概数，缺少同基准水位、测深点坐标与实测岸线。岛岸可用水行衔接。',
 '桥面位置参照图示，净宽和桥高未标定。面阔、抱厦、屋顶色彩及开间分配暂作示意，侧岛楼亭未立模。',
 '屋面范围由图上填色估读。柱距、进深、檐高、廊深和第二层檐的收分未获原尺寸，附属建筑保留平面。'
]
