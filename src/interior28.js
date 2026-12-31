import {taskPage39} from './routes39.js'
// Temporary, source-separated displays. The host hall keeps its own chronology.
// No furniture fitting or display offset below is a recovered measurement.
import * as T from 'three'
import {buildMarker23} from './mesh24.js'
import {records23} from './objects23.js'
import {local} from './imperialPlan.js'
import {freeBranch} from './budget.js'

const volume80='https://www.shidianguji.com/book/SK1000/chapter/1l9hycbgo7okb'
const shangStudy='https://www.dpm.org.cn/Uploads/File/2020/04/16/u5e9802859e8c1.pdf'
const mounting={
 qin:['勤政殿 · 《无逸》屏','乾隆九年《勤政亲贤》诗序记载座后有书写《无逸》的屏风。','试立于明间，以简素座屏表现。《尚书》节文为现代排印。座位、原屏长宽、材色、屏座和原笔迹均待核。不能按此屏推定御座位置。','《钦定日下旧闻考》卷八十 · 勤政亲贤',volume80,'QZ-08'],
 yuan:['圆明园殿 · 圆明园额','卷八十在九州清晏条下明确记有前第一层殿所悬圣祖御书圆明园额。','试挂在北向开口的内侧供观看，史料没有给出此挂点。前殿柱网与题额分期应分别查验。匾框与现代排印字仅供示意。','《钦定日下旧闻考》卷八十 · 九州清晏',volume80,'JZ-09'],
 shang:['上下天光 · 涵月楼','园方列出主楼内檐额「涵月楼」。贺艳引道光年间《圆明园匾额略考书》，同景另有清华朗润额，未据此指定悬挂处。','暂借首层北面试挂，楼层、朝向、字迹与尺寸待核。仅用现代排印与素框展示题名。','圆明园管理处 · 上下天光条','https://www.yuanmingyuanpark.cn/xs/yjbg/202108/t20210831_4483509.html','ST-08'],
 peng:['蓬岛瑶台 · 清单内额','《圆明园匾额清单》并列蓬岛瑶台外、内额和镜中阁外额。清单涉及重修，不能据此断定焚毁前的实际安装情况。','跨期试挂于此殿内。具体殿宇、安装年代、挂点、原字、尺寸与工艺未核。','1931 年《中国营造学社汇刊》第二卷第一期 · 清单第 7 页','https://upload.wikimedia.org/wikipedia/commons/f/f9/NLC404-01J000317-6052_%E4%B8%AD%E5%9C%8B%E7%87%9F%E9%80%A0%E5%AD%B8%E7%A4%BE%E5%BD%99%E5%88%8A_1931%E5%B9%B42%E5%8D%B71%E6%9C%9F.pdf#page=105','PD-08']
}
function provenance(h){
 const [label,why,limit,labelLink,link,id]=mounting[h.key]
 return '<h1>'+label+'</h1><span class="tag">推测生成 · 未核实具体位置</span><h2>史料能说明什么</h2><p>'+why+'</p><h2>试陈与原物的差别</h2><p>'+limit+'</p><div class="sources"><a target="_blank" rel="noopener noreferrer" href="'+link+'">'+labelLink+'</a></div><a class="chip dark" target="_blank" rel="noopener noreferrer" href="'+taskPage39+'#'+id+'">参与核实 · '+id+'</a>'
}
const byId=id=>records23.find(r=>r.id===id)
const both=[-1,1]
const dark=0x40241d,light=0x85482b,edge=0xb17a45
function box(g,m,c,x,y,z,w,h,d){
 if(!m.has(c))m.set(c,new T.MeshStandardMaterial({color:c,roughness:.52,metalness:c===edge?.2:0}))
 const o=new T.Mesh(new T.BoxGeometry(w,h,d),m.get(c))
 o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o)
 return o
}
// A page of type is a study aid, not the historical calligrapher’s hand.
function lettering(screen){
 const c=document.createElement('canvas')
 c.width=screen?768:896;c.height=screen?640:248
 const a=c.getContext('2d')
 a.textAlign='center';a.textBaseline='middle'
 const paint=(s,x,y,size,color)=>{
  a.font='600 '+size+'px "Kaiti SC",KaiTi,"Songti SC","Noto Serif CJK SC",serif'
  a.fillStyle=color;a.fillText(s,x,y)
 }
 const wash=(lo,mid,hi)=>{
  const b=a.createLinearGradient(0,0,c.width,c.height)
  b.addColorStop(0,lo);b.addColorStop(.52,mid);b.addColorStop(1,hi)
  a.fillStyle=b;a.fillRect(0,0,c.width,c.height)
 }
 if(screen){
  wash('#c9af7a','#f2e5c4','#d8bf89')
  const cols=['周公曰嗚呼君子所其無逸','先知稼穡之艱難乃逸','則知小人之依','相小人厥父母勤勞稼穡','厥子乃不知稼穡之艱難']
  for(let j=0;j<2;j++)paint('無逸'[j],677,120+j*100,83,'#693526')
  cols.forEach((v,k)=>Array.from(v).forEach((t,i)=>paint(t,551-k*112,71+i*45,39,'#352b22')))
  paint('尚書節文   ·   現代排印',384,594,21,'#714932')
 }else{
  wash('#162d2a','#20413a','#112e29')
  return name=>{
   const arr=Array.from(name),step=c.width/arr.length
   arr.forEach((t,i)=>paint(t,c.width-(i+.5)*step,130,Math.min(183,step*.82),'#efcc82'))
   return c
  }
 }
 return c
}
function exhibit(h){
 const q=h.key==='qin',s=h.key==='shang',g=new T.Group(),m=new Map()
 g.name=mounting[h.key][0]
 g.position.set(...[h.pos[0],h.floor?h.floor(0,0):h.platform,h.pos[1]])
 g.rotation.y=-h.rad
 const bay=q?(h.width-4.7)/5:s?8.64:h.b[2],W=q?bay*.565:s?bay*.316:h.key==='peng'?bay*.66:bay*.544
 const H=q?W*.83:W*.312,Z=q?-4.64:s?-3.84+.246:-h.deep/2+.26
 const Y=q?.39+H/2:s?4.48-H/2-.15:h.column-H/2-.20
 const bit=(c,x,y,z,w,u,d)=>box(g,m,c,x,Y+y,Z+z,w,u,d)
 bit(dark,0,0,0,W,H,.105)
 const join=batch()
 mould29(join,(x,y,z)=>[x,y+Y,z+.088+Z],W-.009,H-.009,.043,light,edge,dark)
 mould29(join,(x,y,z)=>[x,y+Y,z+.088+Z],W-.158,H-.158,.025,light,edge,dark)
 if(q){
  // Temporary mounting only. Bare stand braces, not a reconstruction
  // of the original calligraphic panel's carved frame.
  join.box(dark,0,.266,Z,W*.76,.098,.096)
  mould29(join,(x,y,z)=>[x,y+.266,z+.048+Z],W*.76-.184,.081,.023,light,edge,dark)
  mould29(join,(x,y,z)=>[-x,y+Y,Z-.0525-z],W*.71,H-.114,.049,light,edge,dark)
  for(const side of both){
   const x=side*W*.38
   for(const front of both){
    const P=(i,y,k)=>[x+i,y,Z+front*k]
    let prior
    for(let i=0;i<=8;i++){
     const a=i/8,k=.061+a*.225,y=.163+.225*(1-a)**2
     const row=[P(-.045,y,k),P(.045,y,k),P(-.045,.149,k),P(.045,.149,k)]
     if(prior){
      const [u,v,l,r]=prior,[U,V,L,R]=row
      join.quad(light,u,U,V,v)
      join.quad(dark,l,L,U,u)
      join.quad(dark,v,V,R,r)
      join.quad(light,l,r,R,L)
     }
     prior=row
    }
    join.quad(dark,prior[0],prior[1],prior[3],prior[2])
    join.bar(light,P(-.103,.08,.392),P(.103,.08,.392),.008,8)
   }
  }
 }
 const rim=join.finish(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.5}))
 finish29(rim,1)
 for(const sign of both){
  bit(light,sign*(W/2-.053),0,.060,.106,H,.057)
  bit(light,0,sign*(H/2-.053),.060,W-.212,.106,.057)
  bit(edge,sign*(W/2-.070),0,.091,.012,H-.13,.012)
  bit(edge,0,sign*(H/2-.070),.091,W-.13,.012,.012)
  if(q){
   const x=sign*W*.38
   // Feet touch the top of the pre-existing floor study.
   bit(dark,x,.004+.043-Y,0,.216,.086,.80)
   bit(light,x,.004+.113-Y,0,.17,.066,.593)
   bit(dark,x,.004+.276-Y,0,.128,.30,.142)
   bit(light,x,0,-.069,.126,H,.037)
  }else{
   if(s)bit(dark,sign*W*.31,H*.5+.023,-.082,.074,.31,.107)
   else bit(dark,sign*W*.31,H*.335,-.081,.094,.128,.095)
  }
 }
 const c=q?lettering(true):lettering(false)(s?'涵月樓':h.key==='peng'?'蓬島瑤臺':'圓明園')
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
 const mat=new T.MeshStandardMaterial({map,roughness:.73,emissive:0x473c27,emissiveMap:map})
 const field=new T.Mesh(new T.PlaneGeometry(W-.237,H-.222),mat)
 field.position.set(0,Y,Z+.054);g.add(field)
 const proof=provenance(h)+(q?'<p>框座以木立柱与素站牙表示临时支撑。仅作<a target="_blank" rel="noopener noreferrer" href="https://www.dpm.org.cn/lemmas/245227.html">插屏木作类比</a>，没有证据可确定原屏采用该构造。</p>':'')
 g.traverse(o=>{if(o.isMesh){o.userData.evidence28=proof;o.userData.label28=o.name=g.name}})
 return {group:g,foot:q?[[-W/2,W/2,Z-.414,Z+.414]]:[]}
}

// Keep the earlier building study separate from dating claims for its texts.
function admonitions(h){
 const g=new T.Group(),m=new Map()
 g.name='勤政殿 · 卷八十匾联对读'
 g.position.set(h.pos[0],h.floor(0,0),h.pos[1]);g.rotation.y=-h.rad
 const pitch=(h.width-4.7)/5
 function panel(x,y,z,w,H,text,record,limit){
  const upright=H>w,b=upright?.035:.071
  const a=new T.Group()
  a.position.set(x,y,z);g.add(a)
  box(a,m,dark,0,0,0,w,H,.065)
  const border=batch()
  mould29(border,(x,y,z)=>[x,y,z+.053],w-.002,H-.002,.72*b,light,edge,dark)
  border.finish(a,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.45}))
  for(let s of both){
   box(a,m,light,s*(w-b)/2,0,.036,b,H,.035)
   box(a,m,light,0,s*(H-b)/2,.036,w-2*b,b,.035)
   box(a,m,edge,s*(w*.5-b),0,.049,.008,H-b,.009)
   box(a,m,edge,0,s*(H*.5-b),.049,w-b,.008,.009)
   box(a,m,dark,0,s*H*.36,-.067,w*.53,.061,.091)
  }
  let c
  if(!upright)c=lettering(false)(text)
  else{
   c=document.createElement('canvas');c.width=142;c.height=1080
   const ctx=c.getContext('2d');ctx.fillStyle='#432321';ctx.fillRect(0,0,c.width,c.height)
   ctx.fillStyle='#f8d189';ctx.font='600 97px "Kaiti SC",KaiTi,"Noto Serif CJK SC",serif';ctx.textAlign='center';ctx.textBaseline='middle'
   Array.from(text).forEach((s,i)=>ctx.fillText(s,71,(i+.52)*1080/text.length))
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=3
  const obj=new T.Mesh(new T.PlaneGeometry(w-2*b,H-2*b),new T.MeshStandardMaterial({map,roughness:.61,emissive:0x655231,emissiveMap:map}))
  obj.position.z=.034;a.add(obj)
  const html='<h1>勤政殿 · '+(upright?'御书联':'为君难')+'</h1><span class="tag">推测生成 · 未核实具体位置</span><h2>卷八十所载</h2><p>'+record+'</p><h2>分期与限度</h2><p>'+limit+' 以现代排印试挂。木色、字样、大小和挂点均待核实，不能由此确认同殿同时陈设。</p><div class="sources"><a href="'+volume80+'" target="_blank" rel="noopener noreferrer">《钦定日下旧闻考》卷八十 · 勤政亲贤</a></div><a href="'+taskPage39+'#QZ-08" class="chip dark" target="_blank" rel="noopener noreferrer">参与核实 · QZ-08</a>'
  a.traverse(o=>{if(o.isMesh){o.userData.evidence28=html;o.userData.label28=o.name='勤政殿 · '+text}})
 }
 // Positions derived from the staged structure, not from an archive scale.
 panel(0,4.55,-10.28+.20,pitch*.346,.697,'為君難','卷八十记世宗御书“为君难”，乾隆二十四年诗也提及后楹题字。','在后楹位置比较。初建时是否已如此悬挂仍待核。')
 for(const s of both)panel(s*pitch*.5,2.34,-4.64+.26,.428,3.053,s>0?'至治凜惟艱修和九敘':'大猷懷用乂董正六官','至治凛惟艰，修和九叙 ／ 大猷怀用乂，董正六官。','采用卷八十“乂”字读法。此联与另记的后楹联分列。暂借明间柱位作文字对读。')
 return {group:g,foot:[]}
}

const arrangements={
 main:['ZD01','ZD02','ZD03','ZD04','ZD05','ZD06','ZD08'],
 feng:['JZ01','JZ02','JZ03']
}
function ensemble(key,focus){
 if(key==='main'){
  if(focus&& !/^ZD0[1-8]$/.test(focus))return [focus]
  // Switch rather than stacking the two alternative end-bay exhibits.
  return arrangements.main.map(k=>k==='ZD06'&&focus==='ZD07'?'ZD07':k)
 }
 if(key==='feng')return focus==='JZ04'||focus==='JZ05'?[focus]:arrangements.feng
 return []
}

function footprints(r){
 const id=r.cards[0].userData.exhibit24
 const {min,max}=r.box
 if(id==='ZD08')return [[-3.93,-2.53,-1.155,-.39],[2.53,3.93,-1.155,-.39]]
 if(id==='ZD03')return [[-1.76,-1.33,-.085,.369],[1.33,1.76,-.085,.369]]
 if(id==='ZD09')return [[-2.04,-.71,-.23,.92],[.71,2.04,-.23,.92]]
 if(!/^(ZD0[4-8]|JZ0[45])$/.test(id))return []
 return [[min.x,max.x,min.z,max.z]]
}
// In the original viewer the exhibit filled the frame, concealing the gap
// from its hanging pins to the wall. Close only the pin-to-backing reach.
function mount(r){
 const id=r.cards[0].userData.exhibit24
 if(!['ZD01','ZD02','JZ01','JZ02','JZ03','ZD10','ZD11','ZD12','ZD13'].includes(id)||r.group.userData.mount28)return
 r.group.userData.mount28=true
 const m=new Map()
 const pin=(x,y,z,w,h,d)=>{
  const rod=box(r.group,m,dark,x,y,z,w,h,d)
  rod.name=id+' · 展示支点（暂拟）';rod.userData.exhibit24=id
 }
 if(id==='ZD02'){
  pin(0,3.415,-.50,.022,.125,.025)
 }else if(['ZD01','JZ01','JZ03','ZD13'].includes(id)){
  for(let side of both){
   if(id==='ZD01')pin(side*.68,3.895,-.585,.063,.07,.143)
   if(id==='ZD13')pin(side*1.14,3.666,-.531,.044,.486,.036)
   if(id==='ZD13')pin(side*1.14,3.89,-.59,.047,.04,.161)
   if(id==='JZ01')pin(side*.68,3.597,-3.983,.052,.078,.234)
   if(id==='JZ03')pin(side*1.74,3.507,-4.005,.045,.078,.281)
  }
 }else{
  const sign=id==='ZD11'||id==='ZD12'?-1:1
  const x=sign*(r.h.width/2-.196)
  if(id==='JZ02')for(const a of both)pin(x,3.386,a*.572,.183,.063,.043)
  else if(id==='ZD12')for(const a of both)pin(x,4.808,.42+a*1.348,.19,.078,.051)
  else pin(x,r.box.max.y-.012,.42,.179,.056,.056)
 }
}

// Supply a front opening and a weak, warm return from the nearby bays.
// The effect is illustrative. No historic solar angle or joint size implied.
const clamp=x=>Math.min(1,Math.max(0,x))
export function windowLight(x,depth,door,span){
 const c=Math.abs(x+.29*depth)
 // V39 approximate a wider penumbra away from the opening.
 // Integrate two neighbouring samples so thin muntin shadows fade at depth.
 const blur=.025+.055*Math.max(0,depth)
 const edge=clamp(.5+(door-c)/(.4+blur*2))
 const band=edge*edge*(3-2*edge)
 const phase=c/Math.max(.1,span)*Math.PI
 const shift=blur/Math.max(.1,span)*Math.PI
 const bar=t=>Math.pow(Math.abs(Math.sin(t)),34)
 const pane=1-(.5*bar(phase)+.25*(bar(phase-shift)+bar(phase+shift)))/(1+blur)
 return (.52*band+.12*pane+.13)*clamp(depth*1.45)/(1+.08*depth*depth)
}
function oldDeck(h,g){
 if(!g||g.userData.dressed28)return
 g.userData.dressed28=true
 if(h.key==='main'){
  stage1793(h,g)
  // The separate grey course hides the base in this hall. Do not change
  // its shared AO atlas, sampled by finishHall on each LOD reconstruction.
  const a=g.children.find(o=>o.name.includes('柱网'))?.geometry.attributes
  if(!a)return
  const {position:p,color:c,normal:n}=a
  for(let i=0;i<p.count;i++){
   if(n.getY(i)<.99||Math.abs(p.getY(i)-h.platform-.012)>.0002)continue
   const x=p.getX(i),depth=h.deep*.5-p.getZ(i)
   const lum=windowLight(x,depth,h.opening,h.b[3])
   c.setXYZ(i,c.getX(i)*(1.10+lum),c.getY(i)*(1.08+.89*lum),c.getZ(i)*(1.06+.67*lum))
  }
  c.needsUpdate=true
  return
 }
 const map=g.children[0]?.material?.map
 if(!map?.isDataTexture||map.userData.dressed28)return
 const {data,width,height}=map.image
 const span=Math.max(2*h.half+2.7,(h.terrace?.[0]||0)+1),front=h.apron+h.step+1,back=h.after+h.step+1
 const bay=h.b[(h.b.length-1)/2]
 for(let j=0;j<height;j++){
  const z=(j+.5)/height*(front+back)-back
  if(Math.abs(z)>h.deep*.5)continue
  for(let i=0;i<width;i++){
   const x=((i+.5)/width-.5)*span
   if(Math.abs(x)>h.width*.5)continue
   const k=4*(i+j*width)
   const spill=windowLight(x,h.deep*.5-z,h.opening,bay)*.68
   data[k]=Math.min(252,data[k]*(1.052+spill))
   data[k+1]=Math.min(252,data[k+1]*(1.03+.855*spill))
   data[k+2]=Math.min(252,data[k+2]*(1.015+.707*spill))
  }
 }
 map.userData.dressed28=true;map.needsUpdate=true
}
// Extents copied from the existing provisional room geometry in pairA/B.
// No new joints on xing, whose plan is only interpreted from a roof outline.
function modernDeck(t,g,options){
 const a=t.key==='qin',b=t.key==='lou',s=t.key==='shang'
 const o=g.children.find(o=>(a||b?/室内与分期/:/台基与/).test(o.userData.part25))
 if(!o||o.material.name==='deck-28')return
 const p=o.geometry.getAttribute('position')
 if(!p)return
 let w=0,far=0,near=0
 for(let i=0;i<p.count;i++){
  w=Math.max(w,Math.abs(p.getX(i)));far=Math.max(far,-p.getZ(i));near=Math.max(near,p.getZ(i))
 }
 if(!w||far+near<=0)return
 const uv=new T.BufferAttribute(new Float32Array(p.count*2),2)
 for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/(2*w)+.5,(p.getZ(i)+far)/(far+near))
 o.geometry.setAttribute('uv',uv)
 const width=options.low?256:512,height=width/2,buf=new Uint8ClampedArray(width*height*4)
 const inner=a?(t.width-4.7)/2:b?5.68:s?12.96:7.1
 const open=a?2.1:b?1.37:s?1.63:1.15
 const pitch=a?inner*.4:b?inner*2/3:s?8.64:inner*.4
 let seed=1359
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const x=(2*(i+.5)/width-1)*w,X=Math.abs(x),z=(j+.5)/height*(near+far)-far
  const edge=a?(X>8.7?4.64:10.28):b?2.56:s?3.84:2.93
  const depth=edge-z,k=4*(i+j*width)
  const north=a?edge:t.key==='xing'&&X<4.12?7.35:edge
  const gap=Math.min(north+z,depth,inner-X)
  const room=clamp((gap+.21)*2.8)
  const spill=windowLight(x,depth,open,pitch)
  const contact=1-.16/(1+gap*gap*3.44)
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const grain=seed/4294967296*17+3*Math.sin(4*x+2*z)
  const tone=(226+grain)*contact*(1+room*(-.36+spill*.52))
  buf[k]=tone*(1+.012*room)
  buf[k+1]=tone
  buf[k+2]=tone*(1+room*(.065-.13*spill));buf[k+3]=255
 }
 const map=new T.DataTexture(new Uint8Array(buf.buffer),width,height,T.RGBAFormat)
 map.generateMipmaps=true;map.colorSpace=T.SRGBColorSpace;map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 const material=o.material.clone()
 material.map=map;material.name='deck-28';material.roughness=.74
 o.material=material
}

export function dress28({estate,modern,scene,by,options={}}){
 const candidates=['main','feng','qin','yuan','shang','peng'].map(k=>by(k)?.hall).filter(Boolean)
 let hall=null,active=null
 const owned=[],blocked=[]
 function add(r){
  owned.push(r.group)
  scene.add(r.group)
 }
 function update(p,thing,air){
  for(const {h,g,hi} of estate.models){
   if(Math.abs(h.pos[0]-p.x)>75||Math.abs(h.pos[1]-p.z)>75)continue
   oldDeck(h,g);oldDeck(h,hi)
  }
  for(const {t,g} of modern){
   if(g&&Math.abs(t.pos[0]-p.x)<100&&Math.abs(t.pos[1]-p.z)<100)modernDeck(t,g,options)
  }
  let near=null,d=24
  if(!air||p.y<20)for(const h of candidates){
   const r=Math.hypot(p.x-h.pos[0],p.z-h.pos[1])
   if(r<d||(h===hall&&r<25&&near===null)){near=h;d=r}
  }
  const focus=thing&&thing.h===near?thing:null
  if(hall===near&&active===focus)return false
  for(const o of owned){scene.remove(o);freeBranch(o)}
  owned.length=blocked.length=0
  hall=near;active=focus
  if(!hall)return true
  if(mounting[hall.key]){
   if(typeof document!=='undefined'){
    const base=exhibit(hall);add(base);blocked.push(...base.foot)
    if(hall.key==='qin')add(admonitions(hall))
   }
  }else{
   const id=active?.cards[0].userData.exhibit24
   for(const piece of ensemble(hall.key,id)){
    const item=piece===id?active:buildMarker23(byId(piece))
    mount(item)
    for(const o of item.cards){o.receiveShadow=true;o.castShadow=true}
    if(item!==active)add(item)
    blocked.push(...footprints(item))
   }
  }
  return true
 }
 function clear(x,z){
  if(!hall||!blocked.length)return true
  const [u,v]=local(hall,x,z)
  return !blocked.some(([l,r,b,f])=>u>l-.15&&u<r+.15&&v>b-.15&&v<f+.15)
 }
 return {update,clear,owned}
}

// 宫殿杂志印页030 describes a red lacquer screen in 1793. Its fig. 9
// shows a different arrangement with long partition walls. Preserve source
// mesh ranges, including their pick IDs, when suppressing that alternative.
import {batch} from './woodHall.js'

// Continuous mitred profiles. Matrix-free local placement also covers the
// oblique returns of the lacquer screen and the two inner arm panels.
function mould29(B,P,w,h,band,base,light,deep,depth=band*.37){
 let last
 for(const [u,z,c,k] of [[0,-.13,deep,.74],[.09,.51,deep,.92],[.23,.94,base,1],[.33,1,light,1.03],[.49,.93,base,1],[.66,.23,base,.83],[.78,.12,deep,.82],[.86,.56,light,1],[.94,.42,base,1],[1,-.13,deep,.68]]){
  const x=.5*w-u*band,y=.5*h-u*band,d=z*depth
  const next=[P(-x,-y,d),P(x,-y,d),P(x,y,d),P(-x,y,d)]
  if(last)for(let i=0;i<4;i++){const j=(i+1)%4;B.quad(c,last[i],last[j],next[j],next[i],k)}
  last=next
 }
}
// Render study only. Subtle close-grain variation, repeating continuously;
// never interpreted as a scan or evidence of a particular timber species.
function finish29(o,kind){
 o.material.name='carved-timber'
 const {position:p,normal:n,color:c,uv}=o.geometry.attributes
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),horizontal=Math.abs(n.getY(i))>.8
  let u=horizontal?z:x+z*.81,v=horizontal?x:y
  if(kind===0&&!horizontal){u=y;v=x+z}
  uv.setXY(i,u/.62,v/1.44)
  const gloss=Math.pow(Math.max(0,n.getY(i)),2)*.09
  const a=.95+gloss+.037*Math.cos(3*x+z)-.09*Math.max(0,-n.getY(i))
  c.setXYZ(i,c.getX(i)*a,c.getY(i)*a,c.getZ(i)*a)
 }
 const w=256,h=128,buf=new Uint8Array(w*h*4)
 let seed=28291
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const a=Math.PI*2*i/w,b=Math.PI*2*j/h
  const u=a+.031*Math.sin(2*b+a)+.018*Math.cos(3*a-3*b)
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const pores=(.5-seed/4294967296)*8
  const tone=244+pores+3*Math.sin(7*u+b)+4*Math.cos(46*u)+2*Math.sin(91*u-b)-8*Math.pow(.5+.5*Math.sin(24*u+Math.cos(b)),7)
  const k=4*(i+w*j)
  buf[k]=buf[k+1]=buf[k+2]=Math.min(255,tone);buf[k+3]=255
 }
 const map=new T.DataTexture(buf,w,h)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true
 map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
 o.material.map=map
}

function stage1793(h,g){
 const body=g.children.find(o=>o.name.includes('柱网'))
 const ranges=body?.userData.ranges24
 if(!ranges)return
 const idx=body.geometry.index
 for(let i=0;i<ranges.length;i++){
  const [start,name]=ranges[i]
  if(name==='座罩与地平'||name==='八字墙'||name==='内檐隔断'&&ranges[i-1]?.[1]==='八字墙'){
   idx.array.fill(0,start*3,ranges[i+1]?.[0]*3||idx.count)
  }
 }
 idx.needsUpdate=true
 const t=h.platform,B=batch()
 const frame='#72311e',shade='#461c13',red='#a93121',lip='#bf824a',wood='#974628'
 let kind=0
 const at=(c,x,y,z,w,H,d)=>B.box(c,x,t+y,z,w,H,d)
 const source='https://www.dpm.org.cn/Uploads/File/pdf/3d/8e/3f/3d8e3fa4b67d694e710efdd6b3ad8975.pdf'
 function record(title,what,need){
  const o=B.finish(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.43,side:T.DoubleSide}),title)
  finish29(o,kind++)
  o.userData.label28=title
  const analogous=kind===3?'<a href="https://www.dpm.org.cn/collection/gear/230928.html" target="_blank" rel="noopener noreferrer">故宫藏故00208805 · 仅作同期木作对读</a>':''
  o.userData.evidence28='<h1>'+title+'</h1><span class="tag">推测生成 · 未核实具体位置</span><h2>乾隆五十八年见闻</h2><p>'+what+'</p><h2>展示与局限</h2><p>'+need+' 样 001-4 所绘长八字墙与座罩属于另一个布局方案，未在此叠加。</p><div class="sources"><a target="_blank" rel="noopener noreferrer" href="'+source+'">故宫研究 · 印页 030 与图 9</a><a href="https://www.gutenberg.org/cache/epub/28729/pg28729-images.html#Page_125" target="_blank" rel="noopener noreferrer">巴罗 · 第 125 页</a>'+analogous+'</div><a class="chip dark" href="'+taskPage39+'#ZD-08" target="_blank" rel="noopener noreferrer">参与核实 · ZD-08</a>'
 }
 // Main platform retains the extent of the study model. Increase only
 // its modelling resolution, without implying a surveyed stair count.
 for(const [y,H,k,c] of [[.061,.10,1,shade],[.135,.05,.995,wood],[.27,.23,.958,frame],[.39,.052,.98,lip],[.447,.082,1,wood]])
  at(c,0,y,-2.56,2.368*k,H,3.84*k)
 for(let i=0;i<3;i++){
  const rise=(i+1)*.159,offset=(2.5-i)*.18
  for(const side of [0,-1,1]){
   const x=side*(1.184+offset),z=side?-1.25:-.64+offset
   at(frame,x,.012+rise/2,z,side?.18:1.43,rise,side?1.04:.18)
   at(wood,x,rise-.003,z,side?.2:1.45,.036,side?1.06:.2)
   // Tread nosing, recessed line and continuous riser border.
   const X=x+.097*side,Z=z+(side?0:.097)
   const P=(u,y,f)=>[X+(side?side*f:u),t+rise+y,Z+(side?-side*u:f)]
   B.bar(lip,P(side?-.53:-.727,-.003,0),P(side?.53:.727,-.003,0),.011,8)
   mould29(B,(u,y,d)=>P(u,y-.093,d-.007),side?.98:1.34,.108,.020,wood,lip,shade)
  }
 }
 for(const a of both){
  for(const z of [-2.37,-3.7])mould29(B,(x,y,d)=>[a*(1.134+d),t+.262+y,z-a*x],1.206,.173,.026,wood,lip,shade)
  B.bar(wood,[a*1.18,t+.468,-4.48],[a*1.18,t+.468,-.64],.016,8)
 }
 record('正大光明 · 地平与三面踏跺','研究记载宝座地平正面和左右两侧设踏跺。','临借现有座区范围试排。各面级数、台高、材料与踏面尺寸均待核对。')
 // Recessed field and plain mouldings, no invented carved motif.
 function wing(x1,z1,x2,z2,n){
  const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz)
  function slab(c,x,y,f,w,H,d){
   const P=(a,b,k)=>[x1+(dx*(x+a)-dz*(f+k))/L,t+y+b,z1+(dz*(x+a)+dx*(f+k))/L]
   const V=(i,j,k)=>P(i*w/2,j*H/2,k*d/2)
   const A=V(-1,-1,1),C=V(1,-1,1),D=V(1,1,1),E=V(-1,1,1)
   const F=V(-1,-1,-1),G=V(1,-1,-1),I=V(1,1,-1),J=V(-1,1,-1)
   B.quad(c,A,C,D,E);B.quad(c,G,F,J,I);B.quad(c,E,D,I,J);B.quad(c,F,G,C,A);B.quad(c,F,A,E,J);B.quad(c,C,G,I,D)
  }
  const step=L/n
  slab(red,L/2,2.2,0,L,3.46,.102)
  const P=(u,y,d)=>[x1+(dx*u-dz*d)/L,t+y,z1+(dz*u+dx*d)/L]
  for(let i=0;i<n;i++){
   const centre=(i+.5)*step
   for(const [y,H] of [[.92,.57],[2.50,2.36]]){
    mould29(B,(a,b,d)=>P(centre+a,y+b,.051),step-.127,H+.023,.049,wood,lip,shade)
    mould29(B,(a,b,d)=>P(centre-a,y+b,-.051),step-.102,H+.034,.032,frame,wood,shade)
   }
  }
  for(let i=0;i<=n;i++)slab(frame,step*i,2.2,0,.073,3.47,.155)
  for(let i=0;i<=n;i++)for(const side of both)
   B.bar(wood,P(step*i+side*.027,.49,.073),P(step*i+side*.027,3.9,.073),.011,8)
  for(let y of [.575,1.208,1.315,3.864,3.988])
   B.bar(y===3.988?lip:wood,P(-.043,y,.085),P(L+.043,y,.085),.014,8)
  for(const y of [.53,1.264,3.835])slab(frame,L/2,y,0,L+.094,.105,.169)
  slab(lip,L/2,3.768,.062,L,.016,.039)
  slab(wood,L/2,3.945,0,L+.118,.103,.215)
 }
 wing(-1.18,-3.39,1.18,-3.39,3)
 wing(-2.19,-1.52,-1.18,-3.39,2)
 wing(1.18,-3.39,2.19,-1.52,2)
 for(const s of both){
  const x=2.19*s
  at(frame,x,.30,-1.52,.134,.574,.145)
  at(wood,x,.067,-1.52,.263,.11,.553)
  at(wood,x,.16,-1.52,.183,.094,.329)
  // Open wing: the return does not rest on the raised platform.
  // Support the visible lower rail between its end and the platform edge.
  const mid=s*1.685
  at(frame,mid,.263,-2.455,.111,.496,.107)
  at(wood,mid,.061,-2.455,.195,.099,.316)
  at(wood,mid,.44,-2.455,.153,.09,.176)
  for(let y of [.04,.105,.194])at(frame,x,y,-1.52,.256-.30*y,.028,.518-.85*y)
  // Brackets for the separate, interchangeable display hangings.
  B.pole(red,s*1.094,-.763,t+.47,.079,.077,3.69,24)
  for(const [y,r,r2,H,c] of [[.488,.113,.113,.054,frame],[.542,.108,.089,.036,wood],[.578,.089,.083,.022,lip],[3.56,.087,.087,.032,lip],[3.60,.084,.101,.055,wood],[3.655,.1,.113,.056,frame],[3.711,.115,.115,.043,wood],[4.07,.087,.087,.032,lip]])B.pole(c,s*1.094,-.763,t+y,r,r2,H,20)
  // Tie the temporary front posts to the screen return.
  at(frame,s*1.094,3.924,-2.069,.101,.102,2.68)
 }
 at(frame,0,3.877,-.753,2.44,.233,.224)
 at(wood,0,4.048,-.753,2.54,.11,.25)
 at(lip,0,3.742,-.753,2.39,.034,.213)
 record('正大光明 · 八字红漆屏','故宫研究把红漆屏风置于宝座之后，巴罗提及红柱。','转折、板数、线脚和匾联临展支撑取自展示需要。红色仅为试色，未确认具体漆色与雕纹。')
 // A shaped timber silhouette; refrain from guessing the carved subjects.
 const brown='#622c1f',auburn='#98502e',bead='#cb8650'
 // Reverse curves on the four legs and a full return under the feet.
 // A period analogue (故00208805), never a transfer of its ornament.
 for(const s of both){
  at(brown,s*.648,.512,-2.24,.175,.048,.895)
  at(brown,0,.512,-2.24+s*.362,1.15,.047,.17)
  for(const z of [-2.602,-1.878]){
   const f=z>-2?-1:1
   const profile=[[.533,0,.072],[.55,.009,.085],[.572,.014,.082],[.603,.009,.061],[.641,-.017,.052],[.684,-.033,.047],[.731,-.037,.045],[.794,-.025,.047],[.847,.002,.056],[.89,.009,.068],[.959,0,.067]]
   let prev
   for(const [y,a,r] of profile){
    const row=[]
    for(let j=0;j<12;j++){
     const theta=j*Math.PI/6
     const v=k=>Math.sign(k)*Math.sqrt(Math.abs(k))
     row.push(B.point([s*(.637+a)+r*v(Math.cos(theta)),t+y,z-f*a+r*v(Math.sin(theta))],y<.602?auburn:brown,.96+.078*Math.cos(theta*4)))
    }
    if(prev)for(let j=0;j<12;j++)B.face(prev[j],row[j],row[(j+1)%12],prev[(j+1)%12])
    prev=row
   }
  }
  at(brown,s*.632,.864,-2.24,.093,.105,.83)
  at(auburn,s*.65,1.34,-2.231,.095,.48,.757)
  for(const face of both)mould29(B,(u,y,d)=>[s*(.6975+face*d),t+1.34+y,-2.231-s*face*u],.61,.371,.042,auburn,bead,brown)
  at(brown,s*.655,1.576,-2.22,.146,.076,.856)
  B.bar(auburn,[s*.65,t+1.609,-2.637],[s*.65,t+1.609,-1.789],.055,16)
  for(const z of [-2.604,-1.854]){
   B.pole(brown,s*.65,z,t+1.12,.068,.059,.487,14)
   B.pole(auburn,s*.65,z,t+1.607,.072,.062,.033,14)
   B.pole(auburn,s*.65,z,t+1.64,.062,.026,.024,14)
  }
  B.bar(bead,[s*.727,t+1.563,-2.636],[s*.727,t+1.563,-1.81],.009,8)
 }
 at(frame,0,.866,-1.884,1.25,.127,.086)
 mould29(B,(u,y,d)=>[u,t+.864+y,-1.841+d],1.11,.099,.02,auburn,bead,shade)
 for(const [c,y,w,d,H] of [[auburn,.944,1.48,.976,.048],[brown,.977,1.382,.885,.054],[bead,1.009,1.492,.963,.017],[auburn,1.031,1.535,1.02,.029],[brown,1.068,1.57,1.055,.063],[auburn,1.118,1.494,.98,.038]])at(c,0,y,-2.239,w,H,d)
 B.bar(bead,[-.784,t+1.08,-1.714],[.784,t+1.08,-1.714],.013,10)
 for(let j=-1;j<=1;j++){
  const x=j*.469,H=j===0?1.095:.896
  at(brown,x,1.1+H/2,-2.636,.468,H,.129)
  for(const sign of both){
   const front=-2.636+sign*.0645
   mould29(B,(a,b,d)=>[x+sign*a,t+1.13+H/2+b,front+sign*d],.437,H-.1,.048,auburn,bead,brown)
   at(auburn,x,1.13+H/2,front+sign*.003,.342,H-.194,.009)
  }
  at(auburn,x,1.11+H,-2.634,.468,.063,.181)
  let last
  for(let i=0;i<=16;i++){
   const u=i/16,delta=(j?.048:.066)*Math.sin(Math.PI*u)**2
   const q=[x+(u-.5)*.469,t+1.113+H+delta,-2.634]
   if(last){
    B.bar(auburn,last,q,.046,12)
    B.bar(bead,[last[0],last[1]+.023,-2.596],[q[0],q[1]+.023,-2.596],.009,8)
   }
   last=q
  }
 }
 record('正大光明 · 木质宝座','巴罗记载木质宝座，称其雕刻细致。','借同期宝座故00208805的束腰、直牙条、曲腿与托泥作构造类比。该藏品并无证据属于此殿。未移植其嵌玉、龙纹和实测尺寸。座背分法、曲线、木种和比例仍待核。')
}
