import {halls,world,pixel,mXY,zones,sources,refLinks,known,doubts} from './imperialPlan.js'
import {visitWest,gardensWest,toGarden} from './links12.js'
import {viewFor,nearest,floorAt} from './parkLand.js'
import {additions,mark25} from './registry25.js'
import {entries} from './archive.js'
import {gaps24} from './gaps24.js'
export const mapLink=['园方现状导览图 · 2023','https://www.yuanmingyuanpark.cn/pw/kdt/202312/t20231230_4634877.html']
export const basic={main:'ZD-04',yuan:'JZ-04',feng:'JZ-08',jiu:'JZ-06',peng:'PD-03',han:'HJ-03',lake:'FH-10',hai:'HY-10',da:'DS-04',guan:'GS-04',ying:'YY-04'}
const old=halls.map(h=>({key:h.key,name:h.name,site:zones[h.site],p:h.p,pos:h.pos,hall:h,period:'分期推演 · '+h.b.length+' 间',basis:known[h.site],model:'现模面宽参数 '+h.width.toFixed(3)+' 米，台面相对地坪 '+h.platform.toFixed(3)+' 米。',need:doubts[h.site],sources:sources[h.site].map(i=>refLinks[i])}))
const mainHall=old.find(x=>x.key==='main')
mainHall.sources.unshift(['故宫博物院 · 室内记载与图 9（印页 030）','https://www.dpm.org.cn/Uploads/File/pdf/3d/8e/3f/3d8e3fa4b67d694e710efdd6b3ad8975.pdf#page=1'])
mainHall.sources.push(['斯当东 · 1797 年刊英使记录卷二，第 128 页及附图','https://upload.wikimedia.org/wikipedia/commons/0/0e/California_Digital_Library_%28IA_authenticaccount02stau%29.pdf#page=154'])
mainHall.model+=' 正殿外形与内檐分期对读。默认陈设参考 1793 年所记红漆屏风、高台、三面踏跺、羽扇与供案。后壁有书格的记述。八格分间借用样 001-4，书函摆法为推测生成，未核实具体位置。图中的座罩和八字墙属另一方案。匾文从右往左读，字形、悬挂高度与颜色为示意。'
const w=Object.keys(visitWest).map((name,i)=>{
 const key=['hai','da','guan','ying'][i],pos=toGarden(i?1:0,0,[0,0,36,-16][i]),[title,basis,need,sources]=gaps24[basic[key]]
 return {key,name,site:name,west:1,p:pixel(...pos),pos,period:'西洋楼 · 复原态研究',basis,need,sources,model:key==='ying'?'明殿两侧可试走至窗前。门洞与侧间均为推测生成，未核实具体位置。天文大表有楼名线索，器形与摆放待核。':key==='hai'?'第十图用于对照西面及池前铺缝。前庭宽深、铺石原色、树位与株高为展示参数，缺少同一坐标下的实测。':'本次沿用前版研究形制。雕饰、树位、喷水及石材为效果示意，完整实测与原色仍待核对。'}
})
export const stops=[...additions.map(a=>({...a,site:a.name,hall:a,added:true})),...old.slice(0,4),{key:'lake',name:'福海',site:'福海',p:[1384,783],pos:mXY([1384,783]),period:'历史水岸 · 示意',basis:known[2],need:doubts[2],sources:sources[2].map(i=>refLinks[i]),model:'按研究图描读水岸，岸边高度和水位尚未定标。'},...old.slice(4),...w]
for(const t of stops){
 t.archive=entries.find(v=>v.name===t.site); t.score=mark25(t.site);t.task=t.added?t.code+'-04':basic[t.key]
}
export const by=k=>stops.find(s=>s.key===k||s.name===k)
for(const [k,add] of [['peng',[['营造学社 · 匾额清单，重修线索','https://upload.wikimedia.org/wikipedia/commons/f/f9/NLC404-01J000317-6052_%E4%B8%AD%E5%9C%8B%E7%87%9F%E9%80%A0%E5%AD%B8%E7%A4%BE%E5%BD%99%E5%88%8A_1931%E5%B9%B42%E5%8D%B71%E6%9C%9F.pdf#page=105']]],['shang',[['圆明园管理处 · 内檐额线索','https://www.yuanmingyuanpark.cn/xs/yjbg/202108/t20210831_4483509.html'],['贺艳 · 上下天光注 17','https://www.dpm.org.cn/Uploads/File/2020/04/16/u5e9802859e8c1.pdf#page=5']]]])by(k).sources=[...by(k).sources,...add]
export {baseURL} from './routes39.js'
export const atId=a=>'AT'+String(a.id+1).padStart(3,'0')
export function pose(t,mode='front'){
 if(!t.added)return viewFor(t.west?t.name:t.key,mode)
 const inward=mode==='inside'
 const [x,z]=world(t,...(inward?t.inside:t.front))
 return {x,z,heading:t.rad,y:floorAt(x,z)+1.62,pitch:inward?.10:t.key==='shang'?.32:.21,fov:inward?80:68}
}
export function near(x,z){
 let nearest,d=1e9
 for(const s of stops){
  const dist=Math.hypot(x-s.pos[0],z-s.pos[1])
  if(dist<d){d=dist;nearest=s}
 }
 return [nearest,d]
}
