// All distances below are photography / scene inspection settings only.
// Positions are checked against the existing ground, never survey observations.
import {world,mXY} from './imperialPlan.js'
import {can,sailing,floorAt,nearest,room} from './parkLand.js'
import {pose,by} from './places25.js'
import {toGarden} from './links12.js'
export const nick28={
 hai:'十二生肖水钟',da:'十犬逐鹿',guan:'石屏与宝座',ying:'高台与双塔',
 main:'正殿与月台',feng:'奉三无私殿',yuan:'九州清晏前殿',jiu:'后抱厦与殿身',
 lake:'湖心望岛',peng:'前抱厦与正殿',han:'重檐歇山',qin:'勤政殿',xing:'春雨轩候选体量',lou:'牡丹台',shang:'临水月台'
}
export const detail28={
 hai:'阶上',da:'侧望水法',guan:'看宝座',ying:'望水法',
 main:'登月台',yuan:'看前廊',feng:'看前廊',jiu:'后抱厦',qin:'看檐下',shang:'上月台',xing:'看前廊',lou:'赏牡丹',han:'看重檐',peng:'前抱厦',lake:'西岸'
}
export const roomTitle28={main:'1793 年见闻',feng:'卷八十匾联',qin:'《无逸》屏与匾联',shang:'涵月楼',peng:'蓬岛瑶台内额',yuan:'圆明园额'}
const frontDist={main:34.8,yuan:18.8,jiu:20.4,feng:23,han:25.9,peng:26.5,shang:23.7,qin:32.3,lou:16.7,xing:17.1}
const aimH={main:5.3,yuan:3.95,jiu:4.1,feng:4.3,han:5.5,peng:3.55,shang:4.7,qin:5.05,lou:3.92,xing:3.13}
const interior={
 // local x,z looking at local x,z then pitch and vertical FOV
 main:[0,4.61,0,-4,.08,71],qin:[0,3.34,0,-3,.075,53],shang:[0,2.3,0,-3,.165,61],yuan:[0,1.45,0,-3,.18,63],
 han:[-.95,1.94,1.6,-2.4,.146,71],peng:[.49,2.53,0,-3.8,.15,59],
 lou:[-.94,-1.07,.21,3.55,.095,72],xing:[.58,-1.3,-.73,3.6,.12,68],
 jiu:[-.55,.2,.74,5.4,.14,73]
}
function point(key,mode,xy,at,h,pitch,fov,eye=false){
 const [x,z]=xy
 return {key,mode,x,z,y:eye?h:floorAt(x,z)+1.62,heading:Math.atan2(at[0]-x,z-at[1]),pitch,fov}
}
export function chamber(t,mode,aspect=1.8){
 const k=t.key,h=t.hall, narrow=aspect<.98
 const base=pose(t,mode==='inside'?'inside':'front')
 const wide=(f,slope=.52)=>Math.min(97,Math.max(f,2*Math.atan(slope/aspect)*180/Math.PI))
 if(k==='xing'&&mode==='bank')return point(k,mode,mXY([726,1172]),h.pos,0,-.047,wide(36,.361))
 if(k==='shang'&&mode==='shallows')return point(k,mode,world(h,-3.3,17.5),world(h,-11,21),0,-.28,wide(52,.34))
 if(k==='shang'&&mode==='bank')return point(k,mode,world(h,-12,39),h.pos,0,.036,wide(41,.49))
 if(k==='lake'){
  if(mode==='detail')return {...base,mode,pitch:.014,fov:wide(31,.19)}
  const island=by('peng').hall
  const candidate=world(island,...(mode==='inlet'?[-47,41]:[12,72]))
  if(sailing(...candidate))return point(k,mode,candidate,island.pos,0,-.035,wide(30,.264))
  return base
 }
 const suitable=(a,b)=>{
   let p=world(h,a,b)
   return can(...p)?p:nearest(...p)
 }
 if(mode==='inside'||mode==='wood'){
  let [a,b,c,d,pitch,fov]=interior[k]||[0,0,0,-4,.09,69]
  if(mode==='wood'){
   [a,b,c,d,pitch,fov]=[h.width*.08,Math.min(1.92,h.deep*.21),-h.width*.17,-1.85,.525,66]
   if(k==='qin')a=2.05
  }
  let xy=suitable(a,b)
  if(!xy||(!t.added&&!room(h,...xy)))xy=[base.x,base.z]
  return point(k,mode,xy,world(h,c,d),0,pitch,narrow?Math.max(80,fov):fov)
 }
 if(mode==='detail'){
  const [a,b,xx,zz,up,f]=({
    main:[-6,18,0,3,.205,58],yuan:[-6,9,0,4,.215,66],feng:[7,11,-1,4,.19,60],
    jiu:[8,-16.8,0,-5.7,.181,58],han:[-10,15,0,0,.297,60],
    peng:[-7,14.3,0,6.3,.15,63],qin:[6,14,-1,5,.19,64],xing:[5,8.6,-1,3,.15,65],
    lou:[-6,10,0,6,.075,59],shang:[-4.6,10.1,0,3,.23,63]
  })[k]
  let xy=suitable(a,b)
  if(xy)return point(k,mode,xy,world(h,xx,zz),0,up,narrow?Math.max(f,77):f)
 }
 const dist=frontDist[k],d=dist*(narrow?1.16:1)
 const xy=(k==='shang'&&can(...world(h,2,20))?world(h,2,20):suitable(0,d))||[base.x,base.z]
 const r=Math.hypot(xy[0]-h.pos[0],xy[1]-h.pos[1])
 return point(k,'front',xy,h.pos,0,Math.atan2(aimH[k]-floorAt(...xy)-1.62,r),
  wide(({qin:49,shang:73,xing:45,han:51,peng:51,main:48,lou:48,feng:53,jiu:52,yuan:52})[k]||54,h.width*.615/Math.max(2,r-h.deep*.38)))
}
export function elevated28(t,aspect){
 // Oblique view reveals depth of the model and avoids a featureless vertical ground view.
 const k=t.key,ratio=aspect<.85?1.38:1
 let xy,at=t.pos,y
 if(t.west){
  const [a,b,c,i]=({hai:[-27,-13,24,0],da:[-13,26,17,1],ying:[18,4.8,22,1],guan:[10,21,10,1]})[k]
  xy=toGarden(i,a*ratio,b*ratio);y=c
  if(k==='hai')at=toGarden(0,7,0)
 }else if(k==='lake'){xy=world(by('peng').hall,-105,128);y=99;at=by('peng').pos}
 else {let h=t.hall,r=Math.max(15,h.width);xy=world(h,-r*.56*ratio,r*1.02*ratio);y=.69*r}
 const d=Math.hypot(xy[0]-at[0],xy[1]-at[1])
 return point(k,'bird',xy,at,y,-Math.atan2(y-(k==='lake'?0:t.west?3.7:2.2),d),aspect<.85?79:k==='lake'?52:49,true)
}
export function lookBack28(t){
 const h=t.hall
 const [a,b]=({main:[0,6.69],shang:[5.7,5.78],peng:[0,5.9],jiu:[0,3.43],lou:[0,1.64],han:[0,4.35],xing:[0,1.97],qin:[0,6.9],yuan:[0,4.68],feng:[0,4.98]})[t.key]
 const xy=nearest(...world(h,a,b))
 if(!xy)return pose(t)
 const along=['main','han','qin'].includes(t.key)
 return point(t.key,'look',xy,world(h,...(along?[11,b+2]:[t.key==='shang'?1:3.9,17])),0,along?.139:-.04,along?71:62)
}

// Exhibition cameras in each existing hall's local frame. The captions
// describe the displayed reconstruction, not authenticated measurements.
// No change to the frontal reference views or the walkable floor.
export const features39={
 main:{title:'七开间与宽月台',button:'看月台',note:'沿正阶看七开间，月台与殿基暂按同高推演',eye:[0,42,6],target:[0,4.5],fov:40},
 qin:{title:'三卷屋面 · 前后抱厦',button:'看三卷',note:'中卷较宽，前后各伸出三间抱厦 · 早期格局推演',eye:[-34,26,18],target:[0,4],fov:42},
 feng:{title:'三殿中轴与两侧院落',button:'看中轴',note:'沿中轴看前、中、后三殿 · 东西院落分期推演',eye:[39,78,49],target:[6,1],fov:42},
 han:{title:'重檐歇山 · 上下两层檐',button:'看檐角',note:'从檐角辨上下两层檐口 · 收分与高度待核',eye:[-21,24,1.62],target:[0,6.2],fov:43},
 peng:{title:'两卷相接 · 前出抱厦',button:'看两卷',note:'侧看相接的两卷屋顶与正面凸出的抱厦 · 形制推演',eye:[-29,20,9],target:[0,3.1],fov:37},
 shang:{title:'临水月台与两层楼阁',button:'临水望楼',note:'隔水看月台、上下两层楼与栏杆 · 岸景推测生成'},
 lou:{title:'牡丹花丛与四面绕廊',button:'看绕廊',note:'从花丛望向转角，前廊与侧廊相接 · 花木位置待核',eye:[9,13,1.62],target:[0,2.85],fov:48},
 xing:{title:'春雨轩候选 · 开敞小屋',button:'看山墙',note:'从山墙一侧看开敞主屋 · 春雨轩位置与立面待核',eye:[11,13,1.62],target:[0,3.3],fov:45}
}
export function galleryMode39(key){
 return key==='shang'?'bank':features39[key]?.eye?'feature':'front'
}
export function featureView39(t,aspect){
 const {eye:[x,z,y],target:[depth,height],fov}=features39[t.key]
 const field=Math.min(119,2*Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,1.91/aspect))*180/Math.PI)
 return point(t.key,'feature',world(t.hall,x,z),world(t.hall,0,depth),y,
  Math.atan2(height-y,Math.hypot(x,z-depth)),field,true)
}
