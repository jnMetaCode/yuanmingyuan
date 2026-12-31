// Two documented landing directions. Geometry fits the current water mask only.
// All positions, surface choices and steps below are hypotheses (docs/31-码头.md).
import * as T from 'three'
import {batch} from './woodHall.js'
import {aggregate} from './court14.js'
import {keyHall,world,local} from './imperialPlan.js'

const h=keyHall('feng'),rear=keyHall('jiu')
const [rearX,rearZ]=local(h,...rear.pos)
const xyz=([u,y,v])=>{const [x,z]=world(h,u,v);return [x,y,z]}
const location=['贺艳《九洲清晏（上）》印页 026 · 景区概述','https://img.dpm.org.cn/Uploads/File/pdf/50/2d/30/502d3009548ca30526793814d3f1e5b8.pdf']
const quay=['圆明园研究第 55 期 · 余莉《圆明园水利文物遗迹研究》2.4','https://www.yuanmingyuanpark.cn/xs/ktsb/202109/t20210928_4488137.html']
const voyage=['园方《西峰秀色与乞巧节》 · 乾隆二十一年《穿戴档》释读','https://www.yuanmingyuanpark.cn/ts/tgs/202008/t20200831_4421997.html']
const road=['贺艳《九洲清晏（上）》印页 028 · 遗址考古清理及注 10','https://www.dpm.org.cn/Uploads/File/pdf/b0/d8/92/b0d892e62acdb47fe32cf23656e69453.pdf#page=1']
const record=(id,name,category,eye,aim,[source,url],fact,guess,need)=>({
 id,name,category,eye:xyz(eye),aim:xyz(aim),source,url,fact,guess:'推测生成，未核实具体位置。'+guess,need
})

export const quayRecords31=[
 record('JQ01','前湖 · 前码头','码头',[5.85,1.68,62.4],[.2,.056,66.14],location,
  '贺艳记载岛南有前码头。圆明园殿是三殿最南的一座，前临前湖。',
  '暂接在圆明园殿南面的甬道尽端。挑出岸线的长度、台宽和石面颜色取自场景试排。',
  '核查前湖岸线实测图、前殿柱网至泊位的偏距与清代水位。'),
 record('JQ02','前码头 · 下水踏步','码头',[.86,1.73,65.08],[-.56,-.064,66.86],quay,
  '园方研究将临水平台、台阶、云步石列为园内码头的不同做法，未指明前码头采用哪一种。',
  '试用整排条石逐层下水，边缘用较高石条收住。层数、踏面与水线关系均待核。',
  '查南岸泊位的侧面照片、台阶剖面、修复前基石及拼缝。'),
 record('JQ03','前殿甬道 · 临水收口','道路',[-2.45,1.68,61.65],[.88,.055,64.81],road,
  '遗址研究记载圆明园考古队曾清理河边甬路。未取得铺装与泊位相接处的测绘图。',
  '让既有条石路和两侧石子地在岸边汇入一段横向石铺。铺法和宽度待定。',
  '查前湖甬路探沟编号、散水界线、路面与码头高差。'),
 record('JQ04','后湖 · 后码头','码头',[-3.64,1.68,-55.22],[.6,.064,-62.64],voyage,
  '园方据《穿戴档》介绍，乾隆二十一年七夕，乾隆由九洲清晏后码头乘船到西峰秀色。',
  '按岛北泊位的记载，沿后殿现有轴线试排临水平台。平台轮廓、长度和砌法待核。',
  '查后湖岸线分期、登船处与后抱厦的相对位置及相应档页。'),
 record('JQ05','后码头 · 临湖水阶','码头',[-.72,1.74,-62.85],[.86,-.064,-64.65],quay,
  '水利遗迹调查记有台阶式码头，也指出园内许多码头经过整修。未查到此处原踏步的断面。',
  '暂用比前码头窄的水阶和两翼压边石，较暗的石色仅为模拟近水湿痕。',
  '区分清代基石与现代修补，核石种、阶数、宽度及常水位。'),
 record('JQ06','后抱厦至后湖 · 接岸甬路','道路',[1.65,1.68,-44.18],[-.67,.045,-52.63],location,
  '九洲清晏殿北临后湖，岛北设后码头。现有资料不能确定两者之间的行走路线。',
  '从既有后抱厦外阶向北试接一条直路，仅示意陆路联系，未在后殿增开门洞。',
  '查各期出入口、后檐至岸边的院墙、地坪和绕行路径。'),
 record('JQ07','西侧门外 · 绕向后湖','道路',[-14.63,1.67,-22.4],[-14.63,.04,-32.6],road,
  '考古研究涉及沿河甬路与殿基。现有文字未指明从西路到后码头如何走。',
  '从西侧通口外转向北，绕过后殿西山墙再向东。这段砖路为游览试铺。',
  '对读西院、后殿、北岸不同年代的墙界和路面遗址，查西门何时开设。'),
 record('JQ08','东侧门外 · 绕向后湖','道路',[14.63,1.67,-34.65],[14.63,.04,-25.5],location,
  '文献区分东、中、西三路，并指出北岸有码头。未找到由东路前往码头的路线图。',
  '为便于从东侧北通口到后湖，在后殿东侧试铺一条折路，未在后窗开门。',
  '核东侧寝区和后殿之间的通口、道路折点与铺地做法。')
]

// Distances grow towards the water. One profile drives both visible steps and
// navigation. The third tread is submerged beneath parkLand.layerWaterY (-.23).
const landings=[
 {sign:1,x:0,start:64.151,road:3.60,base:65.36,span:3.60,lip:66.57,run:2.97,ids:['JQ01','JQ02','JQ03']},
 {sign:-1,x:rearX,start:-rearZ+rear.after+rear.step,road:1.99,base:57.84,span:2.68,lip:64.35,run:2.11,ids:['JQ04','JQ05','JQ06']}
]
const paving=.048,deck=.068,drop=.122,tread=.54
const top=i=>deck-i*drop
const allowedEnd=2*tread-.12
// Side paths bypass the closed windows of the rear annex. Their narrow
// bedding never authorises walking on water, unlike the two landing heads.
const bypass=[
 ['JQ07',[[-15.48,-13.57,17.88,19.62],[-15.42,-13.84,19.62,45.32],[-15.42,rearX-1.99,45.32,46.9]]],
 ['JQ08',[[13.57,15.42,21.61,23.39],[13.84,15.42,23.39,45.32],[rearX+1.99,15.42,45.32,46.9]]]
]
const bypassY=.037
function bypassFloor(x,z){
 if(Math.abs(x-h.pos[0])>22||z>h.pos[1]-15||z<h.pos[1]-50)return 0
 const [u,v]=local(h,x,z)
 for(const [,sections] of bypass)for(const [l,r,a,b] of sections)
  if(l<=u&&u<=r&&a<=-v&&-v<=b)return bypassY
 return 0
}
function sample(x,z){
 if(Math.abs(x-h.pos[0])>13||Math.abs(z-h.pos[1])>69)return null
 const [u,v]=local(h,x,z),q=landings[v>0?0:1],t=q.sign*v,a=Math.abs(u-q.x)
 if(t<q.start||t>q.lip+3*tread+.12||a>(t<q.base?q.road:q.span))return null
 const d=t-q.lip
 if(d<-.42)return t<q.base?paving:deck
 // Margin inside both cheeks and before the submerged course. A negative
 // height here is a walkable dry step. Null means no override. NaN is avoided.
 if(a>q.run-.13||d>allowedEnd)return false
 return d<0?deck:top(d<tread?1:2)
}
export function quayFloor31(x,z){return sample(x,z)||bypassFloor(x,z)}
export function onQuay31(x,z){return typeof sample(x,z)==='number'}
export function quayBlock31(x,z){return sample(x,z)===false}

export function quay31(root,options={}){
 const g=new T.Group()
 g.name='九州清晏 · 前后码头推测';g.position.set(h.pos[0],0,h.pos[1]);g.rotation.y=-h.rad
 root.add(g)
 const grain=aggregate(options.tiles)
 const map=grain?new T.Texture(grain):null
 if(map){map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;map.needsUpdate=true}
 const stone=new T.MeshStandardMaterial({name:'临水石材试色',map,vertexColors:true,side:T.DoubleSide,roughness:.87})
 let seed=13947
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(const q of landings){
  const {sign:s,x:cx,start,road,base,span,lip,run,ids}=q
  let B=batch()
  function add(id){
   const r=quayRecords31.find(o=>o.id===id),m=B.finish(g,stone,r.name)
   m.userData.id30=id
   B=batch()
  }
  // Bevel each ashlar in its own stone bed. Orient normals consistently on
  // the two shores and texture vertical faces by height instead of flat UVs.
  function block(l,r,a,b,y,H,c,k=1,bevel=.011){
   const f=s===1?a:-b,z=s===1?b:-a,L=cx+l,R=cx+r
   const offset=rand()*3,luma=k*(.955+.093*rand())
   const ring=(t,inset)=>[[L+inset,t,f+inset],[L+inset,t,z-inset],[R-inset,t,z-inset],[R-inset,t,f+inset]]
   const top=ring(H,bevel),rim=ring(H-bevel,0),foot=ring(y,0)
   const p=([u,v,w],k,ax)=>B.point([u,v,w],c,luma*k,(ax===0?w:u)/2.6+offset,(ax===2?w:v)/2.6)
   B.face(...top.map(a=>p(a,1,2)))
   for(let i=0;i<4;i++){
    const j=(i+1)%4,o=i%2
    B.face(p(foot[i],.66,o),p(foot[j],.66,o),p(rim[j],.89,o),p(rim[i],.89,o))
    if(bevel)B.face(p(rim[i],.95,o),p(rim[j],.95,o),p(top[j],1.08,o),p(top[i],1.08,o))
   }
  }
  function joints(lo,hi,n,cb){
   const pitch=(hi-lo)/n
   let u=lo
   for(let i=0;i<n;i++){
    const v=i===n-1?hi:lo+pitch*(i+.94+.12*rand())
    cb(u+.003,v-.003,i);u=v
   }
  }
  const bed=(w,a,b,y,Y,c)=>B.box(c,cx,(y+Y)/2,s*(a+b)/2,2*w,Y-y,b-a)
  // Approach paving fits the existing front boundary or the rear stair foot.
  const edge=s===1?.23:.19
  bed(road-.006,start,base,-.35,paving-.013,'#938777')
  joints(start,base,Math.ceil((base-start)/.63),(a,b,i)=>{
   joints(-road+edge,road-edge,s===1?4:2,(l,r)=>{
    block(l,r,a,b,paving-.062,paving,'#c9bfae',i%2?.992:1,.006)
   })
  })
  for(const t of [-1,1]){
   const x=t*(road-edge/2)
   joints(start,base,Math.ceil((base-start)/1.26),(a,b)=>block(x-edge/2,x+edge/2,a,b,-.04,paving,'#aaa492',1,.006))
  }
  add(ids[2])
  const coping=.36
  bed(span-.047,base,lip,-.51,deck-.022,'#796f60')
  // Darker stones continue down to the water. The face joint is recessed.
  for(const t of [-1,1]){
   const x=t*(span-.13)
   for(const [y,H,col,n] of [[-.47,-.169,'#777968',.93],[-.165,-.082,'#9d9986',1.25]])
    joints(base,lip,Math.ceil((lip-base)/n),(a,b)=>block(x-.103,x+.103,a,b,y,H,col,.9,.004))
   const e=t*(span-coping/2)
   joints(base,lip-.42,Math.ceil((lip-base-.42)/1.21),(a,b)=>block(e-coping/2,e+coping/2,a,b,-.079,deck,'#c0bba8'))
  }
  joints(base,lip-.42,Math.ceil((lip-base-.42)/.76),(a,b,i)=>{
   joints(-span+coping,span-coping,s===1?4:3,(l,r)=>block(l,r,a,b,-.079,deck,'#d1c8b4',1,.008))
  })
  joints(-run,run,3,(l,r)=>block(l,r,lip-.417,lip-.003,-.116,deck,'#beb8a4'))
  add(ids[0])
  for(let i=1;i<=3;i++){
   const a=lip+tread*(i-1),b=a+tread,Y=top(i)
   bed(run-.01,a,b,-.515,Y-.018,'#756f62')
   joints(-run,run,s===1?4:3,(l,r)=>block(l,r,a+.003,b-.003,Y-.18,Y,['','#b3ae99','#999983','#747866'][i]))
  }
  for(const t of [-1,1]){
   const x=t*(span+run)/2,w=(span-run)/2
   // Three stepped side blocks, including the water-stained lower course.
   for(const [a,b,Y,c] of [[-.42,tread,.176,'#c7beab'],[tread,2*tread,.054,'#bbb5a1'],[2*tread,3*tread,-.068,'#a7a892']]){
    block(x-w+.022,x+w-.022,lip+a+.004,lip+b-.004,-.49,Y-.117,'#908f7e',1,.004)
    block(x-w,x+w,lip+a+.003,lip+b-.003,Y-.112,Y,c)
   }
  }
  add(ids[1])
  if(s===-1)for(const [id,sections] of bypass){
   // Use common joints at the right-angle turns. Stop short of the JW15
   // threshold and join the west courtyard's existing cross path at JW14.
   for(const [l,r,a,b] of sections){
    const wide=r-l>b-a,width=wide?b-a:r-l,extent=wide?r-l:b-a
    B.box('#776e61',(l+r)/2,.005,-(a+b)/2,r-l-.006,.042,b-a-.006)
    const slab=(u,v,m,n,c)=>wide?
     block(l+m-cx,l+n-cx,a+u,a+v,-.012,bypassY,c,1,.005):
     block(l+u-cx,l+v-cx,a+m,a+n,-.012,bypassY,c,1,.005)
    for(const u of [0,width-.136])
     joints(0,extent,Math.ceil(extent/1.04),(m,n)=>slab(u+.003,u+.133,m,n,'#9f9b8b'))
    joints(0,extent,Math.ceil(extent/.52),(m,n,i)=>{
     const split=(i%2?.435:.565)*width
     slab(.139,split-.003,m,n,'#b8b1a2')
     slab(split+.003,width-.139,m,n,'#b9b3a4')
    })
   }
   add(id)
  }
 }
 return g
}
