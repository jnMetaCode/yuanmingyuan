import {wallFoot35} from './court35.js'
import {links33} from './links33.js'
import {ground32} from './yard32.js'
// The two equal-width enclosures are documented; this geometry is an
// interpretive layer in the existing plan frame. See docs/30-墙路.md.
import * as T from 'three'
import {aggregate} from './court14.js'
import {batch} from './woodHall.js'
import {keyHall,local,mXY,world} from './imperialPlan.js'
import {spans} from './parkPoints.js'
const h=keyHall('feng')
const xyz=([x,y,z])=>{const [a,b]=world(h,x,z);return [a,y,b]}
const plate=['贺艳《九洲清晏（上）》图 9 · 样 005-34 与正文','https://www.dpm.org.cn/Uploads/File/pdf/04/15/64/0415644d08b1c8595934b21d74782b79.pdf']
const shore=['贺艳《九洲清晏（上）》图 2 · 遗址现状与考古清理','https://www.dpm.org.cn/Uploads/File/pdf/b0/d8/92/b0d892e62acdb47fe32cf23656e69453.pdf']
const print=['《园景入画》十月景 · 周鲲《应钟协律》释读','https://www.thepaper.cn/newsDetail_forward_25729124']
const hall=['贺艳《九洲清晏（上）》景区概述','https://img.dpm.org.cn/Uploads/File/pdf/50/2d/30/502d3009548ca30526793814d3f1e5b8.pdf']
const row=(id,name,cat,eye,aim,[source,url],fact,guess,need)=>({id,name,category:cat,eye:xyz(eye),aim:xyz(aim),source,url,fact,guess,need})
const route=(id,name,...args)=>row(id,name,'道路',...args)
const wallRec=(id,name,...args)=>row(id,name,'院墙',...args)
const W=13.1
const fronts=local(h,...keyHall('yuan').pos)[1],rear=local(h,...keyHall('jiu').pos)[1]
const low=fronts+keyHall('yuan').apron,high=fronts-keyHall('yuan').after-keyHall('yuan').step
const top=rear+keyHall('jiu').apron+keyHall('jiu').step
const apron=h.apron+h.step
const layouts=[
 ['JW08','前院西墙',-1,0,fronts,[['JW12','前院西侧门',23,1.38]],[-3,1.76,31],[-W,1.5,15]],
 ['JW09','前院东墙',1,0,fronts,[['JW13','前院东侧门',23,1.38]],[3,1.76,15],[W,1.5,34]],
 ['JW10','后院西墙',-1,rear,0,[['JW14','后院西侧门',-18.75,1.43]],[-2,1.77,-17],[-W,1.85,-14.35]],
 ['JW11','后院东墙',1,rear,0,[['JW15','后院东侧北通口',-22.5,1.96],['JW16','后院东侧南通口',-7.1,1.4]],[2,1.66,-10.5],[W,1.5,-15]]
]
export const wallRecords30=[
 route('JW01','南大桥至前殿的滨水甬路',[-55,1.67,55.76],[-46,.05,57.7],shore,
 '河边甬路经过考古清理。岛西南有南大桥，原址曾修复。','按桥头、岸线与现有游线试接至前殿南面。折点、路宽与缝式为推测。','核对甬路发掘总图、标高和西段路缘。'),
 route('JW02','如意桥至前殿的滨水甬路',[39,1.67,58.5],[31,.05,59.88],shore,
 '东南如意桥与沿河甬路分别见于遗址研究。','假设东段甬路沿岸通抵前殿。转折与路面材料仍待核。','查东段发掘方格、桥台接缝及各期道路关系。'),
 route('JW03','前殿门前条石甬道',[0,1.68,64.15],[0,.06,56.6],print,
 '研究者从十月景中辨出前殿前方石子地与中间的条石路。','以早期画意补入晚期殿前场景。石条宽窄、颜色和分缝均为试作。','对读原画、铺墁做法和晚期门前发掘记录。'),
 route('JW04','条石两侧的石子地',[-1.1,1.64,58.6],[-2.82,.05,56.2],print,
 '十月景的释读提到九州清晏前的石子地。','两侧以程序绘制的卵石试铺。未确认原纹样及是否沿用到咸丰朝。','查铺墁工料、颗粒尺度及原画细节。'),
 route('JW05','前院中轴铺地',[0,1.68,35],[0,.04,27],plate,
 '改建前后图的对读显示殿前后踏跺做法有调整，图 9 可见三殿中轴。','在前殿后阶与中殿前阶之间试铺中路，两侧横路仅供穿行。','核道路与两侧门、花坛的平面关系及砖石做法。'),
 route('JW06','后院中轴铺地',[0,1.68,-10.1],[0,.04,-18.8],plate,
 '改建使中、后殿之间的院落收至与前院同宽。','两殿阶前用条石路衔接，宽度及排缝参照前院示意。','核对后院工程档案与地层次序。'),
 route('JW07','前殿阶前铺地',[7.65,1.68,58.45],[5.48,.05,53.05],hall,
 '圆明园殿承担门殿和前厅功能，前湖一侧有前码头。','阶前按当前台明示意一带石铺，未将码头位置定在这里。','查前殿月台外缘、旧地坪及前码头的实际距离。')
]
const solids=[]
for(const [id,name,s,a,b,doors,eye,aim] of layouts){
 wallRecords30.push(wallRec(id,name,eye,aim,plate,
  a===0?'研究对读样 010-2、010-3，改建后两院从游廊围合改为围墙围合。':'研究记载重建时后院收窄，宽度与前院一致。',
  '推测生成 · 未核实具体位置。墙线据三殿位置和净空试排，灰瓦、砖脚、墙色、墙根积色与高度均待核。','查改建图墙界、墙帽节点、灰皮颜色及墙根遗存。'))
 let prev=a
 for(const [k,title,z,w] of doors){
  const eyeZ=k==='JW16'?-12:Math.max(-20,Math.min(19,z+4.1))
  wallRecords30.push(wallRec(k,title,[s*5,1.61,eyeZ],[s*W,2.63,z],plate,
   '图样和文字支持多院以墙分隔。这一具体通口没有单独的测绘依据。',
   '为保留漫游通道而假设此处开口。门框、过梁、瓦顶及净宽均属展示设计。门槛两侧接路为推测生成，未核实具体位置。','查院墙门位、门扇开启方向、洞口尺寸和砌筑做法。'))
  solids.push([s*W-.21,s*W+.21,prev,z-w]);prev=z+w
 }
 solids.push([s*W-.21,s*W+.21,prev,b])
 for(const z of (a===0?[0,b]:[a])){
  const edge=z===0?11.68:9.76
  solids.push([s===1?edge:-W,s===1?W:-edge,z-.2,z+.2])
 }
}
wallRecords30.sort((a,b)=>a.id.localeCompare(b.id))
export function wallBlock30(x,z){
 if(Math.abs(x-h.pos[0])>21||Math.abs(z-h.pos[1])>51)return false
 const [u,v]=local(h,x,z)
 if(Math.abs(u)<9.35||Math.abs(u)>13.65)return false
 for(const [l,r,t,b] of solids)if(u>=l-.21&&u<=r+.21&&v>=t-.21&&v<=b+.21)return true
 return false
}
// Deterministic relief study. Neither the pavement nor the mortar is a site scan.
function stones(){
 if(typeof document==='undefined')return null
 const c=document.createElement('canvas')
 c.width=c.height=512
 const g=c.getContext('2d')
 if(!g)return null
 let seed=20489
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 g.fillStyle='#766f60';g.fillRect(0,0,512,512)
 for(let j=0;j<32;j++)for(let i=0;i<26;i++){
  const x=(i+(j%2)*.5+rand()*.23)*512/26,y=(j+rand()*.25)*16
  const a=8.3+rand()*2,b=6.5+rand()*1.55,turn=(rand()-.5)*1.15
  const N=122+rand()*79
  for(const dx of x<17?[0,512]:x>495?[0,-512]:[0])for(const dy of y<17?[0,512]:y>495?[0,-512]:[0]){
   g.beginPath();g.ellipse(x+dx,y+dy,a,b,turn,0,Math.PI*2)
   const grad=g.createLinearGradient(x-a+dx,y-b+dy,x+a+dx,y+b+dy)
   for(const [u,v] of [[0,1.3],[.22,1.15],[.64,.99],[1,.69]])grad.addColorStop(u,'rgb('+[N*v+5,N*v+2,N*v-4].map(Math.round).join(',')+')')
   g.fillStyle=grad;g.fill()
  }
 }
 const t=new T.CanvasTexture(c)
 t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
 return t
}

// A continuous strip with mitered bends. First slice aligns with the actual
// end of the existing bridge chord, last slice abuts the lakeside entrance.
function path(B,tag,points,rand){
 const src=spans.find(q=>q[5]===tag)
 const ends=[local(h,...mXY(src)),local(h,...mXY(src.slice(2)))]
 const [entry,prior]=ends.sort((a,b)=>a[1]-b[1])
 const unit=(a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],f=Math.hypot(u,v);return [u/f,v/f]}
 const right=([u,v])=>[-v,u]
 const P=[entry,...points]
 const direction=P.slice(1).map((b,i)=>unit(P[i],b))
 const blend=P.map((q,i)=>{
  if(i===P.length-1)return [0,Math.sign(direction[i-1][0])]
  if(!i)return right(unit(prior,entry)).map(x=>x*1.10)
  const [a,b]=right(direction[i-1]),[c,d]=right(direction[i]),den=1+a*c+b*d
  return [(a+c)/den,(b+d)/den]
 })
 const lanes=[-1.61,-1.42,-.47,.47,1.42,1.61]
 for(let i=0;i<direction.length;i++){
  const [u,v]=P[i],dx=P[i+1][0]-u,dz=P[i+1][1]-v
  const L=Math.hypot(dx,dz),n=Math.max(3,Math.ceil(L/.64))
  function p(t,l,y=.051){
   const [a,b]=blend[i],[c,d]=blend[i+1]
   return [u+dx*t+l*(a+(c-a)*t),y+(i===0?.016*(1-t):0),v+dz*t+l*(b+(d-b)*t)]
  }
  for(let j=0;j<n;j++){
   const s=j/n,t=(j+1)/n,r=.005/L
   B.quad('#918579',p(s,-1.61,.043),p(s,1.61,.043),p(t,1.61,.043),p(t,-1.61,.043))
   for(let k=0;k<5;k++){
    const a=lanes[k]+.004,b=lanes[k+1]-.004
    const trim=k===0||k===4
    const y=trim?.056:.052
    B.quad(trim?'#c8bda6':'#b6ae9d',p(s+r,a,y),p(s+r,b,y),p(t-r,b,y),p(t-r,a,y),.92+.11*rand())
   }
   for(const k of [-1.61,1.61]){
    const a=k<0?s:t,b=k<0?t:s
    B.quad('#928572',p(a,k,-.004),p(a,k,.056),p(b,k,.056),p(b,k,-.004))
   }
  }
 }
}
function paving(add,mat,rand){
 const fore0=low+keyHall('yuan').step
 const frontEnd=64.12
 const stone=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,map:stones(),roughness:.93,name:'九州石子地示意'})
 let B=batch()
 const panel=(c,x,X,z,Z,y,k=1)=>B.quad(c,[x,y,z],[x,y,Z],[X,y,Z],[X,y,z],k)
 function slabs(l,r,a,b,y,w,d,c,shade=false){
  const n=Math.ceil((b-a)/d),m=Math.ceil((r-l)/w)
  panel('#8d8171',l,r,a,b,y-.007)
  for(let j=0;j<n;j++)for(let k=0;k<m;k++){
    const x=l+(r-l)*k/m,X=l+(r-l)*(k+1)/m,z=a+(b-a)*j/n,Z=a+(b-a)*(j+1)/n
    const ao=shade?(1-.38*Math.exp(-1.42*Math.min(z-a,b-Z))):1
    // Break the coarse rectangular grid with a shallow dressed arris.
    // All edge bevels and joints are display detail, not site measurements.
    const albedo=(.94+.117*rand())*ao
    const corners=(edge,Y,k)=>[[x+edge,z+edge],[x+edge,Z-edge],[X-edge,Z-edge],[X-edge,z+edge]].map(([u,v])=>{
     let oc=1
     if(shade){
      const nearTree=(Math.abs(u)-8)**2+(Math.abs(v)-14)**2
      oc-=.42*Math.exp(-nearTree*.47)
     }
     return B.point([u,Y,v],c,albedo*oc*k)
    })
    const inner=corners(.014,y,1),outer=corners(.0036,y-.005,.70)
    B.face(...inner)
    for(let e=0;e<4;e++){
     const t=(e+1)%4
     B.face(inner[e],outer[e],outer[t],inner[t])
    }
  }
 }
 path(B,'圆九1',[[-80.96,45.03],[-79.6,43.18],[-76.94,43.03],[-74.45,45.49],[-72.6,49.15],[-69,53.2],[-55,55.76],[-40,59],[-14,60.8],[-3.6,61.1]],rand)
 add('JW01',B,mat,false);B=batch()
 path(B,'圆九5',[[60.70,44.04],[59.35,42.35],[56.95,42.28],[54.70,43.94],[51.8,47.0],[49,50],[45,54.2],[39,58.5],[24,61], [3.6,61.1]],rand)
 add('JW02',B,mat,false);B=batch()
 slabs(-1.61,1.61,fore0,frontEnd,.052,1.65,.54,'#d6cbb4')
 for(const s of [-1,1]){
  const x=s*1.73
  slabs(x-.12,x+.12,fore0,frontEnd,.053,.26,.95,'#aaa395')
  const q=s*3.49
  slabs(q-.11,q+.11,fore0,frontEnd,.053,.23,.91,'#c7bba8')
 }
 B.box('#afa28f',0,.022,frontEnd,7.2,.059,.062)
 add('JW03',B,mat,false);B=batch()
 for(const s of [-1,1]){
  const x=s*2.615
  const st=(a,b)=>B.point([a,.048,b],'#f4f1eb',1,a/1.75,b/1.75)
  B.face(st(x-.765,fore0),st(x-.765,frontEnd),st(x+.765,frontEnd),st(x+.765,fore0))
 }
 add('JW04',B,stone,false);B=batch()
 for(const [id,a,b] of [['JW05',apron,high],['JW06',top,-apron]]){
  for(const s of [-1,1]){
   const x=s*6.04
   slabs(x-4.06,x+4.06,a,b,.031,.75,.58,'#bdb6a8',true)
   const q=s*1.815
   slabs(q-.165,q+.165,a,b,.042,.34,.95,'#a39784',true)
   if(id==='JW05'){
    const l=s===1?1.98:-14.77,r=s===1?14.77:-1.98
    slabs(l,r,21.8,24.2,.048,.62,1.3,'#c9bda9')
    for(const d of [21.7,24.3])slabs(l,r,d-.1,d+.1,.047,.84,.22,'#988c80')
   }
  }
  slabs(-1.65,1.65,a,b,.044,1.7,.61,'#d4cab7',true)
  add(id,B,mat,false);B=batch()
 }
 slabs(-9.4,9.4,low,fore0,.052,1.24,.61,'#c9bca8')
 B.box('#a89b8a',0,.022,fore0,18.8,.054,.015)
 for(const s of [-1,1])B.box('#a89b8a',s*9.395,.022,(low+fore0)/2,.01,.054,fore0-low)
 add('JW07',B,mat,false)
}

// Twin slopes over the wall core, with individual convex cover tiles.
function coping(B,x,l,r,y,w,gate){
 const rise=gate?.39:.175
 const crown=y+rise,c='#5d676d',lo='#495258',rim='#717a80'
 const spacing=gate?.185:.205
 const n=Math.max(1,Math.round((r-l)/spacing))
 B.box('#403d36',x,y-.061,(l+r)/2,w*1.9,.072,r-l)
 B.box(lo,x,y-.014,(l+r)/2,w*2,.054,r-l)
 for(const s of [-1,1]){
  const a=x+s*w
  const u=s>0?l:r,v=s>0?r:l
  B.quad(c,[x,crown,u],[x,crown,v],[a,y,v],[a,y,u])
  B.box(rim,a,y-.007,(l+r)/2,.034,.054,r-l)
  for(let i=0;i<n;i++){
   const z=l+(r-l)*(i+.5)/n
   B.bar('#697379',[x,crown+.003,z],[a+s*.039,y-.009,z],gate?.046:.034,5)
   if(gate)B.bar('#6e7775',[a,y-.014,z],[a+s*.052,y-.014,z],.048,7)
  }
  // close the dark triangular gable at each end, including over the jambs
  const z=s===1?r:l
  B.face(B.point([x-w*s,y,z],lo),B.point([x+w*s,y,z],lo),B.point([x,crown,z],c))
 }
 B.box('#40494f',x,crown+.031,(l+r)/2,.158,.082,r-l+.026)
 B.box('#697277',x,crown+.089,(l+r)/2,.173,.042,r-l+.042)
 if(gate)for(const z of [l,r]){
  B.box(rim,x,crown+.12,z,.19,.17,.095)
  for(const s of [-1,1])B.bar(c,[x,crown+.049,z],[x+s*(w+.017),y+.02,z],.06,6)
 }
}
function wall(B,x,a,b,rand){
 if(b-a<.04)return
 const L=b-a,mid=(a+b)*.5
 B.box('#7b7166',x,.074,mid,.568,.148,L)
 B.box('#595a56',x,.307,mid,.438,.34,L)
 B.box('#aea795',x,.492,mid,.482,.056,L)
 const bands=[ [.123,.607,.07,'#a29a8c'],[.154,.502,.022,'#77786f'],[.536,.447,.043,'#c8bfad'],
 [2.333,.45,.053,'#b4aa96'],[2.382,.478,.048,'#8b8476'],[2.425,.571,.046,'#b7a992'],[2.46,.66,.045,'#70685b'] ]
 for(const [y,w,H,c] of bands)B.box(c,x,y,mid,w,H,L)
 for(const s of [-1,1]){
  const surface=x+s*.206
  const n=Math.ceil(L/1.05)
  for(let j=0;j<n;j++){
   const u=a+j*L/n,v=a+(j+1)*L/n
   const line=[.55,.69,1.05,1.88,2.17,2.32],coeff=[.69,.87,.98,1,.88,.51]
   const k=.982+rand()*.033
   const at=(m,z)=>B.point([surface,line[m],z],'#e7dfce',coeff[m]*k,z*.45,line[m]*.69)
   for(let t=1;t<line.length;t++){
    const f=s===1?u:v,g=s===1?v:u
    B.face(at(t-1,f),at(t,f),at(t,g),at(t-1,g))
   }
  }
  for(let j=0;j<3;j++){
   const n=Math.ceil(L/.507),step=L/n,offset=j===1?.5:0
   for(let i=0;i<n+offset;i++){
    const u=a+Math.max(0,i-offset)*step+.004,v=a+Math.min(n,i+1-offset)*step-.004
    const m=x+s*.223,y=.172+j*.098,Y=y+.091
    const f=s>0?u:v,g=s>0?v:u
    B.quad('#85827b',[m,y,f],[m,Y,f],[m,Y,g],[m,y,g],.85+.225*rand())
   }
  }
 }
 // Bare ends are closed where a gate or hall meets a wall exactly.
 for(const z of [a,b])B.box('#b7ae9c',x,1.429,z,.408,1.816,.007)
 coping(B,x,a,b,2.555,.399,false)
}
function gate(B,x,z,r){
 const stone='#bbae95',base='#605c53',um='#663426',wood='#894632'
 const L=2*(r+.41)
 for(const s of [-1,1]){
  const a=z+s*(r+.232)
  B.box('#b8ae99',x,1.368,a,.65,2.736,.449)
  for(const [y,w,d,t,c] of [[.165,.76,.57,.33,base],[.35,.808,.595,.067,stone],[.416,.711,.516,.066,'#8a8170'],[2.418,.708,.483,.078,base],[2.49,.817,.576,.083,stone]])
   B.box(c,x,y,a,w,t,d)
  for(const q of [-1,1]){
   B.box(um,x+.338*q,1.48,z+s*(r+.081),.08,2.122,.17)
   B.box(wood,x+.387*q,1.48,z+s*(r+.111),.025,2.1,.06)
   for(const y of [.54,2.323])B.box('#725646',x+.358*q,y,z+s*(r+.083),.094,.06,.194)
   for(const dz of [-.09,.09])B.box('#857659',x+.346*q,1.427,a+dz,.028,1.804,.016)
   for(const y of [.52,2.334])B.box('#857659',x+.346*q,y,a,.028,.016,.196)
  }
 }
 B.box(stone,x,.062,z,.934,.086,r*2-.093)
 B.box(um,x,2.646,z,.814,.30,2*r+.18)
 B.box('#bcb199',x,2.897,z,.742,.206,L)
 for(const q of [-1,1]){
  B.box(wood,x+.417*q,2.645,z,.039,.157,2*r+.16)
  for(const y of [2.553,2.732])B.box('#b88c59',x+.446*q,y,z,.044,.028,2*r+.083)
  for(let n=-1;n<=1;n+=2)for(const off of [.171,.48]){
    B.bar('#643d2e',[x+q*.38,2.635,z+n*(r-off)],[x+q*.525,2.635,z+n*(r-off)],.064,10)
    B.bar('#977756',[x+q*.52,2.635,z+n*(r-off)],[x+q*.533,2.635,z+n*(r-off)],.041,10)
  }
 }
 B.box('#706652',x,2.995,z,.87,.064,L+.126)
 B.box('#b2a48f',x,3.058,z,1.024,.069,L+.179)
 B.box('#665e54',x,3.114,z,1.19,.056,L+.272)
 coping(B,x,z-r-.621,z+r+.621,3.232,.779,true)
}
export function walls30(root,options={}){
 const group=new T.Group()
 group.name='九州清晏 · 两院与南岸'
 group.rotation.y=-h.rad;group.position.set(h.pos[0],0,h.pos[1])
 root.add(group)
 let seed=15000
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 // Only retain fine, neutral value noise from the generic flagstone photograph.
 const grain=aggregate(options.tiles)
 const map=grain?new T.Texture(grain):null
 if(map){map.colorSpace=T.NoColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.setScalar(.58);map.anisotropy=2;map.needsUpdate=true}
 const arch=new T.MeshStandardMaterial({name:'院墙试色',vertexColors:true,roughness:.83,side:T.DoubleSide})
 const stone=new T.MeshStandardMaterial({name:'甬路试铺',map,vertexColors:true,roughness:.91,side:T.DoubleSide})
 function add(id,B,mat=arch,cast=true){
  const item=wallRecords30.find(o=>o.id===id)
  const m=B.finish(group,mat,item.name)
  m.userData.id30=id;m.castShadow=cast;m.receiveShadow=true
  if(id!=='JW04')ground32(m)
  return m
 }
 paving(add,stone,rand)
 links33(group)
 for(const [id,name,s,a,b,doors] of layouts){
  const B=batch()
  let prev=a
  for(const [k,title,z,w] of doors){
   wallFoot35(B,true,s*W,prev,z-w-.408,.284,options.low||options.lite)
   wall(B,s*W,prev,z-w-.408,rand)
   const D=batch()
   gate(D,s*W,z,w);add(k,D)
   prev=z+w+.408
  }
  wallFoot35(B,true,s*W,prev,b,.284,options.low||options.lite)
  wall(B,s*W,prev,b,rand)
  add(id,B)
  for(const z of a===0?[0,b]:[a]){
   const edge=z===0?11.68:9.76
   const R=batch()
   wall(R,0,s===1?edge: -W+.20,s===1?W-.20:-edge,rand)
   const m=add(id,R)
   m.rotation.y=Math.PI/2;m.position.z=z
  }
 }
 return group
}
