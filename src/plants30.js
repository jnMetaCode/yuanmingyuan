import {planting32,plantFinish32,verge32} from './yard32.js'
// Botanical inferences. Positions in the local frame of 奉三无私, for display only.
import {world,local,keyHall} from './imperialPlan.js'
import {batch} from './woodHall.js'
import * as T from 'three'
const h=keyHall('feng')
const p=(a,b,y)=>{const [x,z]=world(h,a,b);return [x,y,z]}
const refs=[
 ['张淑娴《园景入画》· 周鲲《应钟协律》释读','https://www.thepaper.cn/newsDetail_forward_25729124','对画中院前石路的释读指出，路旁有四株对称整枝的树。','树种、树脚土色、修剪轮廓、间距及在晚期是否仍有存留，均没有定论。','对照原画与同一时期的种植、修剪档案，核查株位和树种。'],
 ['园方 · 圆明园植物配置研究，图 7','https://www.yuanmingyuanpark.cn/xs/ktsb/201612/t20161230_4171387.html','寝宫组团的图像研究支持少量乔木和花灌木，常见对植。','两院各以两组花灌木试排，花色、土面、数量和石铺衔接均为示意。','查三殿各院树池、花木品种及改建后的种植记录。'],
 ['园方 · 清晖阁松树与图咏','https://www.yuanmingyuanpark.cn/xs/ktsb/201701/t20170122_4171390.html','清晖阁一带有乔松的图咏和补植线索。诗画中的株数不宜作为固定清单。','以西侧一小组松影表示其环境。树势、株距和离阁距离待考。','分清火灾前后的栽植记录，核对清晖阁遗址边界与树位。'],
 ['园方 · 植物配置研究与图 7','https://www.yuanmingyuanpark.cn/xs/ktsb/201612/t20161230_4171387.html','《四十景图》可见庭院外有树木围合。','沿用画意林影及近岸树群。推测生成 · 墙根、檐下、庭石及甬道两侧草叶仅表示地表过渡，未核实具体位置。','核查三殿外围历史种植、分期及遮挡关系。']
]
const locations=[[-4.45,56.1,0,'甬道西侧 · 北株'],[4.45,56.1,0,'甬道东侧 · 北株'],[-4.45,58.7,0,'甬道西侧 · 南株'],[4.45,58.7,0,'甬道东侧 · 南株'],[-8,14,1,'前院西侧花灌木'],[8,14,1,'前院东侧花灌木'],[-8,-14,1,'后院西侧花灌木'],[8,-14,1,'后院东侧花灌木'],[-56,10,2,'清晖阁一带 · 松影'],[-22.0554,-38.1708,3,'三殿外围 · 图绘林影']]
export const plantRecords30=locations.map(([a,b,k,name],i)=>{
 const [source,url,fact,reading,need]=refs[k],s=Math.sign(a)
 const guess=(reading.includes("推测生成")?"":"推测生成 · 未核实具体位置。")+reading+' 枝叶疏密与局部明暗按展示需要试配。'+(k===1?' 根部土窝、低矮收边与地被只用于表现草木与铺地的过渡，形制和位置待核。':'')
 return {id:'JV'+String(i+1).padStart(2,'0'),category:'植被',name,source,url,fact,guess,need,eye:p(a-s*[3.7,4,12,7][k],b+[2,3,10,10][k],k>1?2.8:1.65),aim:k===2?p(-55.82,10.65,5.02):p(a,b,[1.3,.82,5,5][k])}
})
const trunks=locations.slice(0,4).map(([x,z])=>[x,z,.32]).concat([[-56,10,.48],[-54,7,.46],[-57,13,.45]])
export function plantBlock30(x,z){
 if(Math.abs(x-h.pos[0])>64||Math.abs(z-h.pos[1])>70)return false
 const [a,b]=local(h,x,z)
 return trunks.some(([u,v,r])=>(a-u)**2+(b-v)**2<r*r)
}
export function plants30(root,options={}){
 const g=new T.Group();g.name='九州 · 画意植被';root.add(g);g.position.set(h.pos[0],0,h.pos[1]);g.rotation.y=-h.rad
 // Preserve existing tree anchors and evidence IDs. Torso-sized hedges or
 // extra trees on undocumented routes would obstruct the existing paths.
 for(const [i,[a,b,k]] of locations.slice(0,-1).entries()){
  const B=batch()
  planting32(B,i,a,b,k,trunks,!!(options.low||options.lite))
  const m=B.finish(g,null,plantRecords30[i].name)
  m.userData.id30=plantRecords30[i].id;plantFinish32(m)
 }
 const B=batch()
 verge32(B,!!(options.low||options.lite))
 const grass=B.finish(g,null,'院墙与道路边草 · 地表推演')
 grass.userData.id30='JV10';plantFinish32(grass)
 return g
}
