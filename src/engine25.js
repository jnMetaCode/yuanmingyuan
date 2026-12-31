import {image39} from './transfer39.js'
import {status39} from './status39.js'
import {taskPage39,parkURL39} from './routes39.js'
import {feedback39,knownTask39} from './feedback39.js'
import {neighborhood39} from './locator39.js'
import {discover39} from './discover39.js'
import {courtProof39} from './court39.js'
import {passageStudy,passageProof,crossZ,passageFloor} from './passage39.js'
import {waterArchive39} from './hydro39.js'
import {compare39} from './compare39.js'
import {stones36} from './stone36.js'
import {reader34,page34} from './reader34.js'
import {materials33} from './materials33.js'
import {tour30,north39} from './tour30.js'
import {wingBy31,atWing31} from './island31.js'
import {area30,get30,islandView30} from './district30.js'
import {roof29,center29,number29,ref29} from './atlasEvidence29.js'
import {flights29} from './flight29.js'
import {plan29} from './mapExplore29.js'
import {sketch29} from './outline29.js'
import {features39,featureView39,nick28,detail28,roomTitle28,chamber,lookBack28,elevated28} from './views28.js'
import {landscape28} from './landscape28.js'
import {daylight29} from './daylight29.js'
import {dress28} from './interior28.js'
import {exterior28} from './exterior28.js'
import {edge26} from './edge26.js'
import * as T from 'three'
import book17 from './bounds17.js'
import {catalogue,notes9} from './measure.js'
import {banks39,reflection39} from './banks39.js'
import {studyRoom39} from './fittings39.js'
import {toGarden,atWest} from './links12.js'
import {view26,seats27,panorama26,load26,restoreStone26} from './light26.js'
import {grove26} from './grove26.js'
import {makeSoft} from './soft.js'
import {softAprons26} from './paving26.js'
import {fountains26,softFlows26,softRim39} from './water26.js'
import {buildEstate,room,can,isLake,floorAt,walk,sailing,nearest,garden} from './parkLand.js'
import {mXY,pixel,world,local,halls} from './imperialPlan.js'
import {loadWest25} from './west25.js'
import {gardensWest} from './links12.js'
import {additions} from './registry25.js'
import {freeBranch} from './budget.js'
import {buildMarker23} from './mesh24.js'
import {stops,pose,by,near,baseURL,atId} from './places25.js'
import {entries} from './archive.js'
import {records23} from './objects23.js'
import {pick24} from './verify24.js'
import {proof25} from './evidence25.js'
import {map25} from './map25.js'
import {itinerary,stroll,pointOn} from './tour12.js'
const $=k=>document.getElementById(k),cv=$('scene'),pop=$('drawer'),panel=$('atlas'),loading=$('loading')
const query=new URLSearchParams(location.search),held=new Set(),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),D=(a,b)=>Math.hypot(a.x-b[0],a.z-b[1])
const touch=()=>matchMedia('(max-width:700px)').matches
let raf=0,tip=0,drag=null
function toast(msg,ms=3100){clearTimeout(tip);$('tip').textContent=msg;$('tip').hidden=false;tip=setTimeout(()=>$('tip').hidden=true,ms)}
function error(){
 loading.hidden=false;$('loadtext').innerHTML='场景没有载入。请尝试下方的轻量模式。<br><a href="?soft=1&lite=1&to=hai">轻量打开十二生肖</a><br><a href="'+baseURL+'/atlas/index.html">查三园图档</a>　<a href="'+baseURL+'/visit/index.html?soft=1">软件渲染看陈设</a>　<a href="?to=hai">重试</a>'
}
function texture(){
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d'),d=ctx.createImageData(512,512)
 let seed=1755
 for(let i=0;i<d.data.length;i+=4){
   const x=i/4%512,y=Math.floor(i/2048)
   seed=Math.imul(seed,1664525)+1013904223|0
   const v=188+Math.sin(x*Math.PI/32)*Math.cos(y*Math.PI/64)*7+seed/2147483648*42
   d.data.set([v,v+2,v-4,255],i)
 }
 ctx.putImageData(d,0,0);return c
}
function sky(){
 const c=document.createElement('canvas');c.width=4;c.height=768
 const g=c.getContext('2d'),p=g.createLinearGradient(0,0,0,768)
 for(const [y,col] of [[0,'#74a3c4'],[.37,'#a6c8db'],[.49,'#ece7d6'],[.52,'#d4d8c6'],[1,'#b8c4ad']])p.addColorStop(y,col)
 g.fillStyle=p;g.fillRect(0,0,4,768)
 const map=new T.CanvasTexture(c);map.mapping=T.EquirectangularReflectionMapping;map.colorSpace=T.SRGBColorSpace
 return map
}
import {apply25} from './ao25.js'
import {planting25} from './plant25.js'
async function start(){
 let retry=false
 try{const n=+sessionStorage.getItem('ymy35-start');retry=n>0&&Date.now()-n<180000&&performance.getEntriesByType('navigation')[0]?.type==='reload';sessionStorage.setItem('ymy35-start',Date.now())}catch{}
 const constrained33=Number(navigator.deviceMemory)>0&&navigator.deviceMemory<=4
 const lite=retry||document.wasDiscarded===true&&!query.has('full')||query.has('lite')||(!query.has('full')&&(constrained33||window.portable33===true)),small=touch()||(navigator.deviceMemory||8)<5||lite
 const attr={antialias:!small,powerPreference:lite?'low-power':'high-performance',failIfMajorPerformanceCaveat:location.protocol!=='file:'&&!query.has('gpu'),preserveDrawingBuffer:false,alpha:false,depth:true,stencil:false}
 let gl=null
 if(!retry&&!query.has('soft'))try{gl=cv.getContext('webgl2',attr)}catch{}
 const cpu=!gl,dbg=gl?.getExtension('WEBGL_debug_renderer_info')
 const software=cpu||!!(dbg&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))),low=software||small
 cv.dataset.memory=lite?'lite':'standard';window.small33=low
 if(low&&!window.pack25)window.pack25={paving:'./small-paving.jpg',sky:'./small-sky.jpg',marble:'./small-marble.jpg',finish:'./small-finish.jpg'}
 const R=gl?new T.WebGLRenderer({canvas:cv,context:gl,...attr}):null
 if(R){
  R.setPixelRatio(Math.min(low?1:1.78,devicePixelRatio))
  R.shadowMap.enabled=!lite;R.shadowMap.autoUpdate=false;R.shadowMap.type=T.PCFSoftShadowMap
 }
 cv.dataset.renderer=cpu?'cpu':'webgl'
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.085,3400)
 scene.background=sky();scene.fog=new T.FogExp2(0xdcded1,.0055)
 const hemi=new T.HemisphereLight(0xe3efff,0xffe4bd,2.05),sun=new T.DirectionalLight(0xfff6e8,2.05)
 sun.castShadow=true;sun.shadow.mapSize.setScalar(software?960:low?1280:2048)
 Object.assign(sun.shadow.camera,{left:-46,right:46,bottom:-46,top:46,near:.5,far:198})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.016;sun.shadow.bias=-.00014
 scene.add(sun,sun.target,hemi)
 const [earth,tiles,paving]=await Promise.all(['earth','tiles','paving'].map(async n=>
  await image39(window.pack25?.[n]||'./'+n+'.jpg')||texture()))
 const options={cpu,low,software,lite,walkStudy39:true,useFigures27:!lite,earth,tiles,paving,hardware:!software}
 const backdrop=load26('sky',low?1024:2048)
 let surfaces=null
 function grains(){
  return surfaces??=Promise.all([load26('marble',lite?512:cpu?768:low?1024:2048),lite||cpu?null:load26('finish',low?512:1024),load26('boulder',768)]).then(([marble,finish,boulder])=>({marble,finish,boulder,low}))
 }
 const bounce=new T.DirectionalLight(0xfff5e0,.3);bounce.position.set(21,8,32);scene.add(bounce)
 const skyImage=await backdrop
 if(!cpu)panorama26(scene,skyImage,low,software||lite)
 const estate=buildEstate({earth,marble:paving,tiles,stream32:true},!cpu,true),stone=new T.Texture(tiles)
 stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.colorSpace=T.SRGBColorSpace;stone.anisotropy=low?1:4;stone.needsUpdate=true
 let mass=null,enabled29=query.get('sketch')==='1'
 let plants=!query.has('bare'),rooms28=null,updateHalls=null
 scene.add(estate.root)
 function loadHalls(){
  if(updateHalls)return
  Object.assign(estate,estate.expand());delete estate.expand;delete estate.distant
  let botanical=null
  if(low)estate.root.traverse(o=>{if(o.material?.map)o.material.map.anisotropy=1})
  const modern=additions.map(t=>({t,g:null}))
  function materialize32(row){
    const t=row.t
    const g=t.make();if(!apply25(g,t.key))console.warn("遮挡缓存需重算",t.key);g.userData.added25=t.key;g.position.set(t.pos[0],0,t.pos[1]);g.rotation.y=-t.rad
    g.traverse(o=>{if(o.isMesh){if(/台明|台基/.test(o.userData.part25)){o.material=o.material.clone();o.material.map=stone;o.material.color.multiplyScalar(1.27)}o.castShadow=true;o.receiveShadow=true}})
    scene.add(g);row.g=g
  }
  const extension={estate,modern,scene,by,options}
  const landscape=landscape28(extension),district=area30(scene,options)
  rooms28=dress28(extension)
  const facade28=exterior28(extension),daylight=daylight29(scene,options)
  updateHalls=(current)=>{
   const panorama=air&&p.y>190
   const room32=!air&&p.y<12&&atWing31(p.x,p.z,.02)
   for(const row of modern){
    const show=panorama||D(p,row.t.pos)<(room32&&low?104:236)
    if(show&&!row.g)materialize32(row)
    if(row.g)row.g.visible=show
   }
   const flora=plants&&D(p,by("lou").pos)<170
   if(flora&&!botanical){botanical=planting25();scene.add(botanical)}
   if(botanical)botanical.visible=flora
   if(estate.lod(p.x,p.z,false,lite||low&&(air||!!room32),low,panorama))shadow=true
   landscape(p,plants)
   if(district(p,air,plants)){shadow=true;if(lite)R?.renderLists.dispose()}
   if(air&&p.y>190){
    for(const m of estate.models)m.g.visible=!m.hi?.visible
    for(const m of modern)m.g.visible=true
   }
   if(rooms28.update(p,thing,air))shadow=true
   if(typeof facade28==='function')facade28(p)
   const model=current&&(estate.models.find(m=>m.h===current)||modern.find(m=>m.t===current))
   const wing=room32&&!room32.open&&p.y<room32.h+room32.base+.3&&district.room32(room32)
   if(wing)daylight(wing.frame,wing.root,wing.items,null)
   else daylight(current,model?.hi?.visible?model.hi:model?.g,rooms28.owned,thing)

  }
 }
 let p={...pose(by('hai'))},selected=by('hai'),dirty=true,shadow=true,running=false,air=false,water=false,last=0,trip=null,thing=null,lights=[0,0],hud='',lastWater=0,orient=0
 let lastFlow=-Infinity,flowTime=0,flow=true,waterFrames=0
 let fence=null,nextFlow=0
 function completed(now){
  if(!fence)return true
  if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return false
  gl.deleteSync(fence);fence=null
  // Finishing a walking frame must not restart the water cooldown.
  // lastFlow already limits pump rate. Only idle repaints need this delay.
  nextFlow=now+(software?580:lite?120:low?30:0)
  return true
 }
 const banks=!cpu&&banks39(scene,by,low||lite)
 let reflectWater
 const rooms39={}
 let display39=query.get('trial')!=='0'
 $('studyRoom39').onclick=()=>{display39=!display39;hud='';glare()}
 const west=[{},{}],glare=()=>{dirty=shadow=true}
 const emptyFlows=[]
 let currentFlows=emptyFlows,settle=0
 // Visitors can start with a question, then inspect the object or the sources.
 const route27=['hai','da','main','shang','guan','ying','feng','yuan','jiu','lake','peng','han','qin','lou','xing'].map(by)
 let adjusted39=false
 let correcting=!query.has('raw'),hour=-1,cycling=0,showSeats=true,walking=false
 for(const d of seats27){
   const btn=document.createElement('button')
   btn.textContent=d.animal;btn.setAttribute('aria-label','选'+d.animal+'看喷水')
   btn.onclick=()=>focus(d.i);$('quickPick').appendChild(btn)
 }
 const overlays=seats27.map(d=>{
   const b=document.createElement('button');b.textContent=d.animal;b.setAttribute('aria-label','近看'+d.title)
   b.onclick=()=>focus(d.i);$('marks').appendChild(b)
   const [x,z]=toGarden(0,-d.z*48/35,d.x*48/35)
   return {b,world:new T.Vector3(x,2.43*48/35,z)}
 })
 function synchronize(){
   const w=west[0]
   w.pump?.select(hour)
   if(w.film39)w.film39.visible=hour!==-2
   if(w.jets&&w.jets.chosen!==hour){
     const flows=w.jets.slice()
     Object.assign(flows,{chosen:hour,stilled:hour===-2,hai:w.jets.hai,seeds26:w.jets.seeds26,anchor26:w.jets.anchor26})
     w.jets=flows
   }
   cv.dataset.hour=String(hour);dirty=true;hud=''
 }
 function choose(h,auto=false){
   if(!auto)cycling=0
   hour=h;synchronize()
 }
 function focus(i){
   jump(by('hai'),'face'+i);choose(i)
 }
 function clockDialog(){
  show('<h1>你属什么？</h1><p>选一个生肖，到水池前看它喷水。再点「看图证」，看看哪些细节还有待核实。</p><div class="picker27">'+seats27.map(d=>'<button data-index="'+d.i+'">'+d.title+'<small>'+d.time+'</small></button>').join('')+'</div><button class="chip dark" id="alljets">回到正午齐喷</button><button class="chip" data-hydro>蓄水楼与喷泉</button><p>按园方资料演示十二生肖轮流喷水和正午齐喷。时刻用今天的钟点对照，水压、流量和持续时间没有实测定标。</p><a class="chip" target="_blank" rel="noopener" href="https://www.yuanmingyuanpark.cn/cgll/zyjd/ccy/201101/t20110105_231507.html">园方海晏堂介绍</a>')
  for(const b of $('detail').querySelectorAll('[data-index]'))b.onclick=()=>focus(+b.dataset.index)
  $('alljets').onclick=()=>$('noon').click()
 }
 const view34=reader34(show,focus,jump,by)
 function testimony(i){
   const t=seats27[i],book=book17[t.animal],catalog=catalogue[i],stop=({3:'HY-F3',6:'HY-F1',11:'HY-F2'})[i],key=stop||'HY-06'
   const line=book?'<details><summary>《大美圆明园》与网格尺寸</summary>'+page34(book.page)+'</details>':'<p>这批高清页中未找到本件单独图录。</p>'
   show('<h1>'+t.animal+'首 · '+t.title+'</h1><span class="tag">推测生成 · 位置待核</span><p>'+t.row+'排，从中央贝壳向外第 '+((i>>1)+1)+' 尊。演示时段 '+t.time+'。</p><div class="figureNote">'+notes9[i]+' '+(stop?'本件暂停修模，保留前版造型。':'')+' 推测生成，未取得原物三维扫描。座次依据现有研究模型，具体安装位置待核实。</div>'+line+(catalog?'<a class="chip" target="_blank" rel="noopener" href="'+catalog.url+'">'+catalog.source+'</a><p>'+catalog.lim+'</p>':'')+'<button class="chip dark" id="nextFace">看下一尊</button><button id="fromHall" class="chip">海晏堂图证</button><a class="chip" target="_blank" rel="noopener" href="'+taskPage39+'#'+key+'">参与核实 · '+key+'</a>')
   $('nextFace').onclick=()=>focus((i+1)%12);$('fromHall').onclick=()=>check.open(by('hai'))
 }
 const press=(b,on)=>$(b).setAttribute('aria-pressed',String(!!on))
 function labels(){
  const enabled=showSeats&&selected.key==='hai'&&!air&&p.shot!=null&&p.shot<4&&(p.shot>=2||cam.aspect>1.16)&&west[0].g?.visible
  $('quickPick').hidden=!(showSeats&&selected.key==='hai'&&!walking&&!air&&p.shot===0&&west[0].g?.visible&&cam.aspect<=1.16)
  $('marks').hidden=!enabled
  if(!enabled)return
  let last=-1e5
  const projected=[]
  for(const [i,{world,b}] of overlays.entries()){
   const v=world.clone().project(cam),x=(v.x+1)*.5*cv.clientWidth,y=(1-v.y)*.5*cv.clientHeight
   b.hidden=true
   if(p.shot===2&&i%2===0||p.shot===3&&i%2===1||v.z>1||v.z<0||y<80||y>cv.clientHeight-114||x<18||x>cv.clientWidth-18)continue
   projected.push({i,b,x,y})
  }
  projected.sort((a,b)=>a.x-b.x)
  const gap=innerWidth<780?23:Math.max(19,Math.min(38,innerWidth*.0182))
  if(projected.some((a,k)=>k&&a.x-projected[k-1].x<gap-2))return
  for(const {i,b,x,y} of projected){
    b.hidden=false;b.style.left=x+'px';b.style.top=y+'px';b.setAttribute('aria-pressed',String(i===hour))
  }
 }
 function chrome27(inside,closeBy){
   const k=selected.key,h=k==='hai'&&closeBy&&!air,atFace=h&&p.shot>=6,slot=seats27[hour]
   const active=slot?slot.title+' · '+slot.time:hour===-2?'已停喷':'正午齐喷'
   $('sub').textContent=closeBy?((selected.west?'西洋楼':selected.site||'三园')+' · 复原推演'):'三园 · 地图示意'
   $('place').textContent=atFace?seats27[p.shot-6].animal+'首':closeBy?selected.name:'三园漫游'
   if(!trip&&closeBy){
     $('over').textContent=h?(atFace?seats27[p.shot-6].row+'排 · '+seats27[p.shot-6].time:p.shot===0&&hour===-1?'你属什么？点生肖看喷水':'十二生肖水钟 · '+(slot||hour===-2?active:active+'演示')):k==='da'?'猎犬逐鹿 · 喷泉演示':k==='guan'?'石屏与观水台':k==='ying'?(inside?'殿内 · 陈设待核':'高台与双塔'):thing?'殿内陈设 · 未核实具体位置':inside?'殿内 · 复原推演':k==='lake'?'水岸示意':'点建筑查依据'
   }
   $('stone36').hidden=!selected.west||air||!closeBy
   $('clockbar').hidden=!h
   for(const name of ['pool','north','south'])$(name).hidden=!h||atFace&&name==='pool'
   $('air').hidden=!!atFace
   $('labelCtl').hidden=!h||atFace||cam.aspect<=1.16&&p.shot<2
   $('labelCtl').textContent=showSeats?'隐藏座次':'显示座次'
   $('details27').hidden=!atFace
   $('enter').hidden=h&&!atFace||inside||(!selected.hall&&!selected.west&&k!=='lake')||air
   if(atFace)$('enter').textContent='下一尊'
   $('outside').textContent=h?'全景':inside?'出殿':selected.west?'全景':'殿前'
   if(k==='lake')$('outside').textContent='湖心'
   $('hours').textContent=slot?slot.title:'选生肖'
   $('cycle').textContent=cycling?'结束轮播':'轮播'
   $('still').textContent=hour===-2?'复喷':'停喷'
   for(const [id,on] of Object.entries({noon:hour===-1,cycle:cycling,still:hour===-2,goHai:h,goDa:k==='da',goHall:inside,north:p.shot===2,south:p.shot===3,outside:p.shot===0,pool:h&&p.shot===1,enter:!h&&p.shot===1,air,walking}))press(id,on)
 }
 // Destinations are independent of the 13 historical scores.
 const shortcuts28={goYing:'ying',goGuan:'guan',goLake:'lake',goShang:'shang',goFeng:'feng',goPeng:'peng'}
 for(const [id,k] of Object.entries(shortcuts28))$(id).onclick=()=>jump(by(k),k==='feng'?'inside':'front')
 function draw28(inside,closeBy){
  const k=selected.key,h=selected.hall,hz=k==='hai',lake=k==='lake',slot=p.mode,focus=hz&&p.shot>=6
  for(const [id,dest] of Object.entries(shortcuts28))press(id,closeBy&&k===dest)
  press('goHall',inside&&k==='main')
  $('alt28').hidden=air||focus||!closeBy||k==='guan'
  const alt=inside&&h?(slot==='wood'?'inside':'wood'):'detail'
  $('alt28').dataset.view=alt
  $('alt28').textContent=alt==='wood'?'看梁架':alt==='inside'?'回殿内':detail28[k]
  $('look28').hidden=air||focus||!closeBy||(!h&&!lake)
  const glance=lake?'inlet':slot==='look'?'inside':inside?'look':'wood'
  $('look28').dataset.view=glance
  $('look28').textContent=lake?'绕岛':glance==='inside'?'回殿内':glance==='look'?({shang:'看后湖',main:'望前廊',han:'看前廊',qin:'看前廊',lou:'望牡丹',peng:'望福海'}[k]||'望庭院'):'看梁架'
  const hasItems=k==='main'||k==='feng'
  const reads=inside&&['peng','yuan','shang','qin'].includes(k)
  $('case28').hidden=(!hasItems&&!reads)||!closeBy||air
  $('case28').textContent=hasItems?'看陈设':k==='qin'?'读座屏':'读匾额'
  if(hz&&p.shot===4)$('alt28').textContent='阶上'
  if(lake){
   $('outside').textContent='湖心'
   $('enter').textContent='登岛'
   if(!trip)$('over').textContent=air?'福海与三岛':slot==='detail'?'西岸 · 遥望湖心':slot==='inlet'?'岛畔水道':'湖心看蓬岛瑶台'
  }
  if(h&&!trip&&closeBy){
    const mark=thing?.cards?.[0]?.userData?.exhibit24
    const label=mark?records23.find(x=>x.id===mark):null
    const sub=slot==='piece'?label?.name:roomTitle28[k]
    $('over').textContent=air?'高处看全景':slot==='look'?'廊下回望':inside&&slot==='wood'?'殿内 · 梁架推演':inside?(sub?'殿内 · '+sub+' · 未核实具体位置':'殿内 · 格局推演，陈设待核'):slot==='detail'?detail28[k]:nick28[k]
  }
  if(h&&k==='main'&&inside&&slot==='inside')$('over').textContent='1793 年殿内试陈 · 未核实具体位置'
  if(k==='ying'&&p.shot===2)$('over').textContent='高台南望 · 大水法'
  if(hz&&p.shot===4)$('over').textContent='阶上回望 · 十二生肖水钟'
  if(!closeBy){
    $('outside').textContent='去'+selected.name
    if(!trip&&!air)$('over').textContent='此处仅有图面定位'
  }
  press('alt28',slot==='detail'||slot==='wood'&&inside)
  press('look28',slot==='inlet'||slot==='look')
  press('outside',!air&&closeBy&&!inside&&(slot==='front'||p.shot===0))
  if(air){$('outside').textContent='回到景点';$('air').hidden=false}
  if(air&&selected.west)$('over').textContent='高处看全景'
  if(!closeBy||air)$('enter').hidden=true
  $('goHall').title='直接进入正大光明殿'
  $('air').textContent=air?'落地':'俯瞰'
 }
 function chooseObject(){
  const t=selected,items=records23.filter(r=>r.hall===t.key&&r.style!=='book'),current=thing?.cards?.[0]?.userData?.exhibit24
  if(!items.length){
    let proof
    rooms28?.owned[0]?.traverse(o=>{if(o.userData.evidence28)proof=o.userData.evidence28})
    if(proof)show(proof);else check.open(t)
    return
  }
  show('<h1>'+t.name+' · 看陈设</h1><p>选一件走近看，再点实物查出处。不同年代的记录分开展示。<b>未核实具体位置</b>，器形和摆放均为推演。</p><div class="pieceGrid">'+items.map(r=>'<button class="'+(r.id===current?'chosen':'')+'" data-exhibit="'+r.id+'">'+r.name+'<small>'+r.time+'</small></button>').join('')+'</div><button class="chip dark" id="return28">回到殿内</button><button class="chip" id="objProof">查当前陈设</button>')
  for(const b of $('detail').querySelectorAll('[data-exhibit]'))b.onclick=()=>showPiece(b.dataset.exhibit,true)
  $('return28').onclick=()=>jump(t,'inside')
  $('objProof').onclick=()=>current?check.item(items.find(r=>r.id===current)):check.open(t)
 }
 $('case28').onclick=chooseObject
 $('look28').onclick=()=>jump(selected,$('look28').dataset.view)
 $('alt28').onclick=()=>jump(selected,$('alt28').dataset.view)


 const panoramaHai=()=>{jump(by('hai'));showSeats=true;choose(-1)}
 $('goHai').onclick=()=>{if(selected.key==='hai'&&p.shot===0&&!air&&!adjusted39)clockDialog();else panoramaHai()}
 $('goHall').onclick=()=>jump(by('main'),'inside')
 $('goDa').onclick=()=>jump(by('da'))
 $('place').onclick=()=>$('proof').click()
 $('north').onclick=()=>jump(by('hai'),'north')
 $('south').onclick=()=>jump(by('hai'),'south')
 $('pool').onclick=()=>jump(by('hai'),'near')
 $('hours').onclick=clockDialog
 $('labelCtl').onclick=()=>{showSeats=!showSeats;hud='';dirty=true}
 $('noon').onclick=panoramaHai
 $('cycle').onclick=()=>{
   if(cycling){cycling=0;dirty=true;hud='';return}
   jump(by('hai'));showSeats=true;choose(0);cycling=performance.now()+2800
 }
 $('still').onclick=()=>choose(hour===-2?(p.shot>=6?p.shot-6:-1):-2)
 $('details27').onclick=()=>testimony(p.shot-6)
 $('compare39').onclick=compare39({show,close,jump,selected:()=>selected,light:lite||low,openProof:s=>check.open(s)})
 const hydro=()=>waterArchive39(show,()=>{jump(by('hai'),'near');choose(-2)},close)
 $('detail').addEventListener('click',e=>{if(e.target.closest('[data-hydro]'))hydro()})
 const stoneStudy=stones36(show,k=>jump(by(k)),lite||low)
 $('stone36').onclick=$('stones36').onclick=()=>stoneStudy(selected.key)
 $('detail').addEventListener('click',e=>{const hit=e.target.closest('[data-stone36]');if(hit)stoneStudy(hit.dataset.stone36)})
 $('tour35').onclick=()=>{
  const box=document.createElement('article')
  box.innerHTML='<small>九州清晏　／　第 35 版</small><h1>木作与庭院</h1><span class="tag">推测生成 · 未核实具体位置</span><p>选一处走近，点实物查依据。床和炕桌参照故宫同类器，庭石与花木依据现有模型试排。</p>'
  for(const [title,choices] of [['看雕刻与窗光',[['JD17','七屏式床'],['JD20','荷纹炕桌'],['JD18','西间帷幔'],['JX25','书案与文房']]],['到院子里',[['JD23','后院庭石'],['JX17','前庭花木'],['JX18','西庭花畦'],['JD26','过门甬道']]]]){
   const h=document.createElement('h2');h.textContent=title;box.append(h)
   for(const [id,name] of choices){
    const b=document.createElement('button');b.className='chip';b.textContent=name;b.onclick=()=>island.focus(id);box.append(b)
   }
  }
  const line=document.createElement('p'),link=document.createElement('a')
  link.href=baseURL+'/jiuzhou/index.html'
  link.textContent='查看九州清晏构件依据 ↗';link.target='_blank';link.rel='noopener';line.append(link);box.append(line)
  show(box)
 }
 $('more').onclick=()=>{
  $('guideEntry39').hash=['yuan','jiu'].includes(selected.key)?'feng':selected.key
  $('extras').hidden=!$('extras').hidden
 }
 $('extras').addEventListener('click',()=>{$('extras').hidden=true})
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#more,#extras'))$('extras').hidden=true})
 $('walking').onclick=()=>{
   walking=!walking
   $('walkpad').hidden=$('radar').hidden=!walking
   document.body.classList.toggle('wander',walking);hud='';dirty=true
   if(walking)toast('拖动环顾，用方向键或左下角按钮走动')
 }
 $('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{clean(true)}}
 document.addEventListener('fullscreenchange',()=>$('fullscreen').textContent=document.fullscreenElement?'退出全屏':'全屏看景')
 function leanTitle(){$('lean').textContent=correcting?'原始透视':'校正竖线'}
 leanTitle()
 $('lean').onclick=()=>{correcting=!correcting;leanTitle();dirty=true;toast(correcting?'已校正建筑竖线':'已切换到原始透视')}


 const soft=cpu?makeSoft(cv,scene,cam,skyImage,()=>currentFlows,false,lite):null
 const showPacket=status39($)
 let opening=true,lost=false
 const activeWing=()=>!air&&selected.west?west[selected.key==='hai'?0:1]:null
 function progress(){
  if(!lost&&!leaving33)showPacket(activeWing(),selected.key,opening)
 }
 function updateWest(){
  for(const [i,a] of gardensWest.entries()){
   const w=west[i],d=air?Math.max(p.y>230?1e4:0,Math.hypot(p.x-a.pos[0],p.z-(p.mode==='overview'?p.y/Math.tan(-p.pitch):0)-a.pos[1])):D(p,a.pos)
   if(w.g&&d>(low?147:195)){scene.remove(w.g);freeBranch(w.g);w.g=w.grove=w.pump=w.jets=w.film39=null;w.promise=null;R?.renderLists.dispose();soft?.forgetHidden();glare()}
   if(w.g){if(d<65)cv.dataset.west=String(i);w.g.visible=d<(low?123:222);w.grove.visible=plants}
   if(d>=(low?113:138)||w.g||w.wait||w.failed)continue
   w.wait=true;w.packet=null
   const reloadPacket=!!w.reload
   w.reload=false
   const onPacket=info=>{w.packet=info;progress()}
   w.promise=Promise.all([loadWest25(i,{...options,reloadPacket,onPacket}),grains()]).then(([group,maps])=>{
    if(leaving33||lost||(air&&p.y>230)||Math.hypot(p.x-a.pos[0],p.z-(p.mode==='overview'?p.y/Math.tan(-p.pitch):0)-a.pos[1])>(low?147:195)){freeBranch(group);return}
    if(i===1)edge26(group)
    restoreStone26(group,maps)
    w.grove=grove26(i,group,options);w.grove.visible=plants
    if(!cpu)w.pump=fountains26(i,group,options)
    group.position.set(a.pos[0],0,a.pos[1]);group.rotation.y=-a.rad
    if(cpu){
     group.updateMatrixWorld(true)
     if(i===0){w.film39=softRim39();group.add(w.film39)}
     w.jets=softFlows26(i,group)
     w.jets.anchor26=[a.pos[0],0,a.pos[1],126]
    }
    w.g=group;scene.add(group);if(i===0)synchronize();glare();if(!air&&D(p,a.pos)<62){$('tip').hidden=true;cv.dataset.west=String(i)}
   }).catch(e=>{
    if(leaving33||lost)return
    console.error(e)
    if(w.g){scene.remove(w.g);freeBranch(w.g);w.g=w.grove=w.pump=w.jets=w.film39=null}
    w.failed=e
    w.resume=glare
    if(w===activeWing()&&trip)stop()
   }).finally(()=>{w.wait=false;w.packet=null;dirty=true;progress()})
  }
  progress()
 }
 function size(){
  if(R&&(software||lite))R.setPixelRatio(Math.min(1,Math.sqrt((software?810000:1250000)/Math.max(1,cv.clientWidth*cv.clientHeight))))
  R?.setSize(cv.clientWidth,cv.clientHeight,false);cam.aspect=cv.clientWidth/Math.max(1,cv.clientHeight);if(p.shot!=null&&selected.west){
   const v=view26(selected.key,p.shot,cam.aspect)
   p.fov=v.fov
   if(selected.key==='hai'&&p.shot===0){p.x=v.x;p.z=v.z;p.pitch=v.pitch}
  }else if(p.mode==='feature'&&!adjusted39){
   p.fov=featureView39(selected,cam.aspect).fov
  }else if(p.mode==='island'&&p.zone39==='北岸山林'){Object.assign(p,north39(cam.aspect))
  }else if(p.mode==='island'){Object.assign(p,p.zone39==='周边景点'?neighborhood39(cam.aspect):islandView30(cam.aspect))}else if(p.key&&!air&&!selected.west&&['front','detail','inlet','wood','inside','bank','shallows'].includes(p.mode)){
   p.fov=thing?(cam.aspect<.85?83:p.mode==='piece'?61:selected.key==='main'?56:65):chamber(selected,p.mode,cam.aspect).fov
  }
  if(air&&p.mode==='overview'&&p.index>=0)Object.assign(p,flight.frame(p.index))
  cam.updateProjectionMatrix();hud='';dirty=true
 }
 function clear(){held.clear();drag=null}
 function close(){if($('discover39').open)$('discover39').close();document.body.classList.remove('compareWaiting39');pop.hidden=panel.hidden=$('extras').hidden=true;clear();dirty=true}
 function show(html){
  stop();close();pop.hidden=false;if(typeof html==='string')$('detail').innerHTML=html;else $('detail').replaceChildren(html);pop.scrollTop=0
 }
 function stop(){trip=null;$('tour').textContent='连游';$('tour').classList.remove('on');$('tour').removeAttribute('aria-pressed');clear();dirty=true}
 function remove(){
  if(thing){scene.remove(thing.group);freeBranch(thing.group);thing=null}
 }
 function floor(){return floorAt(p.x,p.z)+1.62}
 function change(next,msg){
  if(!next)return
  adjusted39=false;hud=''
  if(next.key&&['da','guan','ying','hai'].includes(next.key))delete cv.dataset.west
  clearTimeout(tip);$('tip').hidden=true;close();stop();remove();p={...next};water=air=false;selected=near(p.x,p.z)[0];p.y=floor();glare()
  if(msg)toast(msg)
 }
 function jump(t,mode='front'){
  cycling=0
  if(t?.key!=='hai'&&hour!==-1)choose(-1)
  else if(['north','south','near'].includes(mode)){showSeats=true;choose(-1)}
  if(!t)return
  if(mode==='bird'){
   const frame=elevated28(t,cam.aspect)
   change(frame);selected=t;air=true;p.y=frame.y;return
  }
  if(t.west){
   const n=mode==='detail'?(t.key==='hai'?4:t.key==='guan'?1:2):t.key==='hai'&&/^face([0-9]|10|11)$/.test(mode)?Number(mode.slice(4))+6:mode==='inside'&&t.key==='ying'?1:mode==='near'?1:mode==='north'&&t.key==='hai'?2:mode==='south'&&t.key==='hai'?3:0
   const view=view26(t.key,n,cam.aspect)
   change(view);p.y=view.y;p.key=t.key;p.mode=mode;selected=t;if(t.key==='hai'&&n>=6)choose(n-6)
   return
  }
  if(mode==='feature'&&features39[t.key]?.eye){
   const frame=featureView39(t,cam.aspect)
   change(frame);selected=t;p.y=frame.y
   return
  }
  if(mode==='inside'&&!t.hall)mode='front'
  change(mode==='look'?lookBack28(t):chamber(t,mode,cam.aspect));selected=t;p.key=t.key;p.mode=mode
  if(mode==='inside'&&['main','feng'].includes(t.key))showPiece(t.key==='main'?'ZD01':'JZ01',false)
  
  if(mode==='inside'){
   const limits={xing:'院北屋面指认待核',jiu:'坐凳位置与存撤年代待核',han:'题诗悬挂位置待核',lou:'后期匾额与此景分期不同'}
   if(limits[t.key])$('tip').hidden=true
  }
 }
 function showPiece(id,move=true){
  const r=records23.find(v=>v.id===id&&v.style!=='book');if(!r)return
  if(move){change(pose(by(r.hall),'inside'));selected=by(r.hall)}else remove()
  thing=buildMarker23(r);scene.add(thing.group)
  const {h,stand,aim}=thing,[x,z]=world(h,...stand),[u,v]=world(h,aim[0],aim[2])
  if(can(x,z)&&room(h,x,z)){p.x=x;p.z=z;p.y=floor()}
  if(!move&&h.key==='main'){
    const [cx,cz]=world(h,0,5.75)
    if(can(cx,cz)&&room(h,cx,cz)){p.x=cx;p.z=cz;p.y=floor()}
  }
  p.heading=Math.atan2(u-p.x,p.z-v);p.pitch=Math.atan2(h.platform+(move?aim[1]:h.key==='main'?1.65:2.51)-p.y,Math.hypot(u-p.x,v-p.z));p.fov=cam.aspect<.85?83:move?61:h.key==='main'?66:65
  p.mode=move?'piece':'inside';p.key=h.key
  $('tip').hidden=true
  glare()
 }
 function goPoint(u,v,txt){
  const a=nearest(...mXY([u,v]));if(!a){toast('未找到可站立的图内陆地');return}
  const [x,z]=a
  const [dest,d]=near(x,z),focus=dest.key==='lake'?by('peng'):dest
  change({x,z,heading:Math.atan2(focus.pos[0]-x,z-focus.pos[1]),pitch:.012,fov:61},txt||(d>68?'这里暂有图面定位，可点下方去'+dest.name:'已到附近可站立地面，建筑投影待核'))
 }
 function roofFrame(world,distance,caption){
   const [x,z]=world
   const y=clamp(distance,33,160),pitch=-.78
   enabled29=true;cycling=0
   change({x,z:z+y/Math.tan(-pitch),heading:0,pitch,fov:58,mode:'overview',index:-1,caption})
   air=true;p.y=y;selected=by('lake');hud='';glare()
 }
 function fromMap(e){
  if(!e.point)return
  roofFrame(mXY(e.point),73,e.name+' · 图位待核')
 }
 function flyRoof(id){
  const r=roof29(id)
  if(!r)return
  const {world,range}=center29(r.ring)
  const tag=number29(r.garden,r.roof)
  roofFrame(world,range*1.35,'图斑 '+tag)
  p.roof=tag
 }
 const flight=flights29({cam,scene,jump,backToIsland:()=>island.view(),show,changeView:overview,toggle:toggle29})
 function toggle29(){
  enabled29=!enabled29;hud='';glare()
 }
 function overview(i=0){
  cycling=0
  const frame=flight.frame(i)
  change({...frame});p.y=frame.y;air=true;selected=by('lake')
  delete p.shot;hud='';glare()
 }
 function zoom29(factor,ax=0,ay=0){
  const next=clamp(p.y*factor,30,5000),step=p.y-next
  const a=Math.tan(p.fov*Math.PI/360),v=-Math.sin(p.pitch),c=Math.cos(p.pitch)
  const depth=Math.max(.1,v+ay*c*a)
  p.z-=step*(c-ay*v*a)/depth;p.x+=step*ax*a*cam.aspect/depth
  p.y=next;p.index=-1;dirty=true
 }
 $('zin29').onclick=()=>zoom29(.64)
 $('zout29').onclick=()=>zoom29(1.56)
 function flip(){
  stop();close()
  if(!air&&p.key&&p.mode!=='explore'){jump(selected,'bird');return}
  if(!air){p.key=null;delete p.part;delete p.shot;air=true;p.y=floor()+46;p.pitch=-1.18;p.fov=55;toast('俯瞰模式 · Q 降低 / E 升高')}
  else{
   const z=p.mode==='overview'?p.z-p.y/Math.tan(-p.pitch):p.z
   const pt=nearest(p.x,z)
   if(!pt){toast('此处离陆地较远，请靠近园内再落地');return}
   air=false;delete p.caption;delete p.roof;p.mode='explore';p.key=null;[p.x,p.z]=pt;p.y=floor();p.pitch=.045;p.fov=66
  }
  glare()
 }
 function sight(hit){
  if(p.mode==='inside31'&&p.part&&!hit)return parkURL39+'?inside='+p.part
  if(p.part&&!hit)return parkURL39+'?part='+p.part
  if(p.mode==='island'&&!hit)return parkURL39+'?jiuzhou=1'+(p.zone39==='周边景点'?'&nearby=1':p.zone39==='北岸山林'?'&north=1':'')
  const params=new URLSearchParams({to:selected.key,x:p.x.toFixed(3),z:p.z.toFixed(3),heading:p.heading.toFixed(4),pitch:p.pitch.toFixed(4),fov:String(Math.round(p.fov))})
  if(hit?.point){
   const v=hit.point.clone().sub(cam.position)
   params.set('heading',Math.atan2(v.x,-v.z).toFixed(6));params.set('pitch',Math.atan2(v.y,Math.hypot(v.x,v.z)).toFixed(6))
   params.set('face',hit.faceIndex)
  }
  if(enabled29)params.set('sketch','1')
  const meta=hit?.object?.userData?.surface25?.findLast(v=>v[0]<=hit.faceIndex)?.[1]
  if(meta?.inferred)params.set('roof',number29(meta.garden,meta.roof))
  else if(p.roof&&enabled29&&!hit)params.set('roof',p.roof)
  if(air&&p.mode==='overview')params.set('view',p.index===6?'sites':'overview')
  if(!correcting)params.set('raw','1')
  if(selected.key==='hai')params.set('hour',String(hour))
  if(air)params.set('fly',p.y.toFixed(2))
  if(p.mode==='feature'&&adjusted39)params.set('adjusted','1')
  if(['detail','wood','look','inside','bird','inlet','bank','shallows','feature'].includes(p.mode))params.set('view',p.mode)
  if(p.shot!=null&&!air){params.set('view',p.mode==='detail'?'detail':selected.key==='ying'&&p.shot===1?'inside':p.shot>=6?'face'+(p.shot-6):['front','near','north','south'][p.shot]);params.set('eye',p.y.toFixed(3))}
  if(thing&&p.mode!=='inside')params.set('piece',thing.group.userData.exhibit24||thing.cards[0].userData.exhibit24)
  if(!display39)params.set('trial','0')
  if(!passageStudy)params.set('passage','0')
  if(!plants)params.set('bare','1');return parkURL39+'?'+params
 }
 async function share(text='',hit){
  const item=!text&&!hit&&selected.key==='hai'&&p.shot===hour+6&&hour>=0&&!air&&correcting&&plants?view26('hai',p.shot,cam.aspect):null
  const linkToAnimal=item&&Math.abs(p.heading-item.heading)+Math.abs(p.pitch-item.pitch)+Math.abs(p.fov-item.fov)<.001
  const url=linkToAnimal?parkURL39+'?animal='+hour:sight(hit),out=text?text+'\n'+url:url
  try{await navigator.clipboard.writeText(out);toast('已复制当前视角'+(text?'与复查编号':''))}
  catch{prompt('复制此定位信息',out)}
 }
 function restore(){
  if(wingBy31(query.get('inside'))){island.enter(query.get('inside'));return}
  if(get30(query.get('part'))){island.focus(query.get('part'));if(query.has('proof'))island.card(p.part);return}
  if(query.has('jiuzhou')){if(query.has('north'))island.north();else if(query.has('nearby'))$('nearby39').click();else island.view();return}
  const k=query.get('to'),t=by(k),v=query.get('view')
  if(roof29(query.get('roof'))){flyRoof(query.get('roof'));return}
  if(v==='sites'){enabled29=true;overview(6);return}
  if(v==='overview'){
   overview()
   const vals=['x','z','heading','pitch','fov','fly'].map(k=>Number(query.get(k)))
   const [x,z,,pitch,fov,y]=vals
   if(vals.every(Number.isFinite)&&Math.abs(x)<3500&&Math.abs(z)<4700&&y>=34&&y<=5000)Object.assign(p,{x,z,y,pitch:clamp(pitch,-1.52,-.7),fov:clamp(fov,26,98),index:-1})
   return
  }
  if(/^AT\d{3}$/.test(k)){
   const a=entries[Number(k.slice(2))-1]
   if(a?.point)goPoint(...a.point,a.name+'　·　图面邻近位置，实体待核')
   else{jump(by('qin'));toast('此条缺历史坐标，仅供图档核查')}
  }else jump(t||by('hai'),t&&(['inside','bird','detail'].includes(v)||t.west&&/^(near|north|south|face(?:[0-9]|1[01]))$/.test(v)||t.hall&&['wood','look'].includes(v)||t.key==='lake'&&v==='inlet'||features39[t.key]?.eye&&v==='feature'||t.key==='shang'&&v==='shallows'||['shang','xing'].includes(t.key)&&v==='bank')?v:'front')
  if(selected.key==='hai'&&query.has('hour')&&/^(?:-2|-1|[0-9]|10|11)$/.test(query.get('hour')))choose(Number(query.get('hour')))
  if(query.has('animal')&&/^(?:[0-9]|10|11)$/.test(query.get('animal')))focus(Number(query.get('animal')))
  if(query.has('piece'))showPiece(query.get('piece'))
  const [x,z,h,l,f,y]=['x','z','heading','pitch','fov','fly'].map(k=>Number(query.get(k)))
  const nowShot=t?.west&&Math.hypot(x-p.x,z-p.z)<.004&&query.has('eye')
  if(p.mode==='feature'&&query.has('x')&&[h,l,f].every(Number.isFinite)){
   // A shared detail can change the gaze, never the observation platform.
   adjusted39=query.has('adjusted')||Math.abs(h-p.heading)>.001||Math.abs(l-p.pitch)>.001
   if(adjusted39)Object.assign(p,{heading:h,pitch:clamp(l,-1.52,1.48),fov:clamp(f,26,119)})
  }else if(p.mode!=='bank'&&query.has('x')&&[x,z,h,l,f,y].every(Number.isFinite)&&Math.abs(x)<1610&&Math.abs(z)<1240&&(can(x,z)||sailing(x,z)||nowShot||(y>0&&garden(x,z)>=0))){
   adjusted39=Math.abs(h-p.heading)>.001||Math.abs(l-p.pitch)>.001||Math.abs(f-p.fov)>.05
   air=y>0;Object.assign(p,{x,z,heading:h,pitch:clamp(l,-1.52,1.48),fov:clamp(f,26,100)});p.y=air?clamp(y,4,510):nowShot?p.y:floor();if(!nowShot)delete p.shot
  }
 }
 function lookRoof29(){
  const r=roof29(p.roof)
  if(!r)return flight.explain()
  const {world:[x,z]}=center29(r.ring)
  if(enabled29&&mass){
   const ray=new T.Raycaster(new T.Vector3(x,60,z),new T.Vector3(0,-1,0))
   const roofs=[]
   scene.traverseVisible(o=>{if(o.isMesh&&o.userData.surface25?.[0]?.[1]?.inferred)roofs.push(o)})
   const hit=ray.intersectObjects(roofs,false).find(h=>{
    const meta=h.object.userData.surface25.findLast(v=>v[0]<=h.faceIndex)?.[1]
    return meta?.garden===r.garden&&meta.roof===r.roof
   })
   if(hit){check.open(selected,hit);return}
  }
  const h=stops.find(t=>t.hall?.base?.[0]===r.garden&&t.hall.base[1]===r.roof)
  if(h)return check.open(h)
  if(r.garden===1&&enabled29){
   show('<h1>长春园 · 屋面 '+p.roof+'</h1><span class="tag">西洋楼避让区 · 归属待核</span><p>这处轮廓靠近现有西洋楼模型，暂不另建推测体量。点画面内的原有模型，可查相应景点资料。</p>');return
  }
  flight.explain()
 }
 const check=proof25({show,jump,showPiece,share,toast,sight})
 function position(){
  cam.position.set(p.x,p.y,p.z)
  // Two-point perspective with an off-axis frustum. The centre ray stays
  // anchored at the same aim point. Blend back when looking overhead.
  const shift=correcting&&!air?1-T.MathUtils.smoothstep(Math.abs(p.pitch),.41,.80):0
  const tilt=p.pitch*(1-shift)
  cam.rotation.set(tilt,-p.heading,0,'YXZ')
  cam.near=air?Math.max(.085,p.y*.018):.085;cam.far=air?9600:3400;cam.fov=p.fov;cam.updateProjectionMatrix()
  cam.projectionMatrix.elements[9]=Math.tan(p.pitch-tilt)*cam.projectionMatrix.elements[5]
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  cam.updateMatrixWorld(true)
 }
 function render(first=false){
  let initial32
  const [s,d]=near(p.x,p.z)
  if(p.mode!=='overview'&&!p.key&&s!==selected&&d+3<D(p,selected.pos))selected=s
  if(!p.key&&!air&&sailing(p.x,p.z)&&!can(p.x,p.z))selected=by('lake')
  if(!p.key&&selected.key==='guan'&&d<24&&Math.cos(p.heading)>.35)selected=by('da')
  const [ux,vz]=atWest(1,p.x,p.z)
  const lateral=!air&&Math.abs(ux)>5.5&&passageFloor(Math.abs(ux),vz)
  const inYing=lateral||!air&&Math.abs(ux)<6.17&&vz< -17.85&&vz> -26.2
  const side=lateral?(Math.abs(ux)<8.86?'门内':ux<0?'西侧间':'东侧间'):''
  if(cv.dataset.wing!==side)cv.dataset.wing=side
  if(inYing||(!p.key&&!air&&Math.abs(ux)<11.5&&vz< -4.59&&vz> -17.86))selected=by('ying')
  const h=selected.hall,inside=inYing||!air&&h&&(selected.added?Math.abs(local(h,p.x,p.z)[1])<h.deep/2&&Math.abs(local(h,p.x,p.z)[0])<h.width/2:room(h,p.x,p.z))
  const throughDoor=!air&&Math.abs(ux)<8&&vz>=-17.85&&vz< -4.6
  // The shelves are visible through the open south bays. Keep their contents
  // with the hall, independently of the threshold used by walking and lights.
  const mainView=!air&&selected.key==='main'&&D(p,h.pos)<67
  const roomKey=(inside||throughDoor||mainView)&&!cpu&&['main','ying'].includes(selected.key)?selected.key:null
  const study=display39&&roomKey||'off'
  if(cv.dataset.study39!==study)cv.dataset.study39=study
  if(roomKey&&display39&&!rooms39[roomKey]){
   rooms39[roomKey]=studyRoom39(scene,h||selected,low||lite)
   shadow=true
  }
  for(const k in rooms39){
   const g=rooms39[k],visible=display39&&k===roomKey
   if(g.visible!==visible){g.visible=visible;shadow=true}
  }
  if(thing&&D(p,thing.h.pos)>38)remove()
  water=!air&&!can(p.x,p.z)&&sailing(p.x,p.z)
  const region=['圆明园','长春园','绮春园'][garden(p.x,p.z)]
  const closeBy=p.key===selected.key||selected.key==='lake'&&water||D(p,selected.pos)<(selected.key==='lake'?160:67)
  const txt=air?'俯瞰':water?'福海水行':inside?'殿内':selected.key==='lake'?'水岸':selected.west?'西洋楼':closeBy?'殿外':'地面试走'
  const key=String(adjusted39)+selected.key+side+txt+region+roomKey+!!trip+!!thing+!!closeBy+'-'+p.shot+'-'+p.mode+'-'+p.part+'-'+p.caption+'-'+thing?.group.name
  if(hud!==key){
   $('place').textContent=closeBy?selected.name:region||'三园漫游'
   $('sub').textContent=(closeBy?txt+' · '+selected.score.score+' 分，待核':'未建区域 · 图示定位')
   $('steps').hidden=!air;$('air').textContent=air?'落地':'俯瞰';$('enter').hidden=!h&&!water&&!selected.west&&selected.key!=='lake'
   $('enter').textContent=h||selected.key==='ying'?'进殿':selected.key==='hai'?(p.shot===2?'看南排':p.shot===3?'看北排':'十二生肖'):selected.key==='da'?'铜鹿近景':selected.key==='guan'?'近看石屏':'福海岸边'
   $('outside').textContent=h?'殿前':selected.west?'全景':'近看'
   $('over').textContent=trip?'连游至 '+trip.track.key.replace(/^.+$/,s=>by(s)?.name||s)+' · 移动可中断':thing?thing.group.name+' · 未核实具体位置':closeBy?selected.west?selected.key==='hai'?(p.shot===2?'十二生肖 · 北排':p.shot===3?'十二生肖 · 南排':'海晏堂 · 十二生肖')+' · 齐喷示意':selected.key==='da'?'大水法 · 猎犬逐鹿 · 喷流示意':selected.period+' · 点构件核实':selected.period+' · 点构件核实':'底图示意 · 拖动环顾，点按核实'
   chrome27(inside,closeBy);draw28(inside,closeBy);hud=key
   const offPreset=adjusted39&&!air&&closeBy
   if(offPreset){
    for(const id of ['outside','pool','north','south','alt28','look28'])press(id,false)
    if(!inside&&!inYing)$('outside').textContent=selected.west?'回全景':selected.key==='lake'?'回湖心':'回殿前'
   }
   $('outside').classList.toggle('return39',offPreset&&!inside&&!inYing)
   $('layout39').hidden=!mainView&&!inYing&&selected.key!=='hai'
   $('layout39').textContent=selected.key==='hai'?'庭院依据':'布局依据'
   $('westRoom39').hidden=$('eastRoom39').hidden=!inYing||!passageStudy
   $('westRoom39').textContent=side==='西侧间'?'回明殿':'左间'
   $('eastRoom39').textContent=side==='东侧间'?'回明殿':'右间'
   const trial=$('studyRoom39')
   const detail=$('joinery39')
   detail.hidden=!roomKey||!display39
   detail.textContent=p.mode==='joinery'?'回看全殿':roomKey==='main'?'看书格':'看大表'
   trial.hidden=!roomKey
   trial.textContent=display39?'收起试陈':'展开试陈'
   trial.setAttribute('aria-pressed',String(display39))
   if(closeBy&&!air&&!inside&&['lake','peng','shang'].includes(selected.key))$('over').textContent+=' · 岸景推测生成'
   if(roomKey&&display39&&p.mode!=='piece')$('over').textContent=(inYing||throughDoor?'殿内试陈':inside?'书格试陈':'殿前望书格')+' · 推测生成 · 未核实具体位置'
   if(inYing){
    if(passageStudy)$('over').textContent=(p.mode==='joinery'?'大表示意':side||'左右可通')+' · 推测生成 · 未核实具体位置'
    $('outside').textContent='出殿'
    $('enter').hidden=true
    $('stone36').hidden=true
   }
   // Keep the elevation view focused on the building. Room controls
   // remain available at the ground, in the hall and on the front view.
   if(p.mode==='feature'){
    trial.hidden=detail.hidden=$('case28').hidden=$('look28').hidden=true
   }
   const feature=features39[selected.key]
   $('feature39').hidden=!feature?.eye||air||inside||!closeBy||!!p.part
   if(feature){
    $('feature39').textContent=feature.button
    press('feature39',p.mode==='feature'&&!adjusted39)
    if((p.mode==='feature'||p.mode==='bank')&&!adjusted39){
     $('over').textContent=selected.key==='xing'&&p.mode==='bank'?'隔水望春雨轩 · 岸线与屋址为推演':feature.note
     $('outside').textContent='看正面'
    }
   }
   $('bank39').hidden=!['shang','xing'].includes(selected.key)||air||!closeBy||inside
   $('shallows39').hidden=selected.key!=='shang'||air||!closeBy||inside
   $('shallows39').setAttribute('aria-pressed',String(p.mode==='shallows'&&!adjusted39))
   if(p.mode==='shallows'&&!adjusted39)$('over').textContent='月台前浅滩 · 岸坡与水生花草为推测生成'
   $('bank39').textContent=selected.key==='xing'?(p.mode==='bank'?'回到轩前':'隔水望轩'):(p.mode==='bank'?'回到岸上':'临水望楼')
   if(air&&p.mode==='overview'){
    $('over').textContent=p.index===6?'上为图北 · 点景名走近 · 位置待核':p.caption?'点屋面查资料 · 归属待核':'拖动移图 · 点地名游览';$('sub').textContent='三园总图 · 分期合览'
    $('place').textContent=p.caption||(p.index===6?'十三景方位':'全园鸟瞰');$('outside').textContent='平面图'
   }else if(enabled29&&!closeBy)$('over').textContent='推测生成 · 点浅色建筑查图位'
   $('study29').classList.toggle('isAir29',air&&p.mode==='overview')
  }
  const dWest=Math.min(...gardensWest.map(t=>D(p,t.pos))),inWest=dWest<110
  const daylight=1-T.MathUtils.smoothstep(dWest,75,148)
  const exterior=(software||lite?1.86:1.63)-.19*daylight
  let interiorWeight=inside?1:0
  if(inYing||throughDoor)interiorWeight=T.MathUtils.smoothstep(-vz,16.8,19.1)
  if(mainView){
   const [x,z]=local(h,p.x,p.z)
   const margin=Math.min(h.width/2-Math.abs(x),h.deep/2-z,z+h.d)
   interiorWeight=T.MathUtils.smoothstep(margin,-2.5,1)
  }
  hemi.intensity=T.MathUtils.lerp(exterior,inYing||throughDoor?1.87:2.6,interiorWeight)
  sun.intensity=2.38+1.24*daylight;bounce.intensity=.48+.57*daylight
  scene.environmentIntensity=.38+.2*daylight;scene.backgroundIntensity=1.04+.43*daylight
  scene.fog.density=air&&p.zone39==='北岸山林'?.0027:air?Math.min(.0013,.245/p.y):.005+daylight*.0024
  if(R){R.toneMapping=inWest?T.ACESFilmicToneMapping:T.NoToneMapping;R.toneMappingExposure=1.046}
  updateWest()
  if(cpu){
   softAprons26(estate,west)
   currentFlows=west.find((w,i)=>w.g?.visible&&D(p,gardensWest[i].pos)<84)?.jets||emptyFlows
  }
  if(!updateHalls&&low&&air&&p.mode==='overview'&&p.y>230)estate.distant()
  else if(!inWest||!selected.west||p.y>40)loadHalls()
  updateHalls?.(inside&&h)
  const visible29=p.mode==='island'?$('shade30').getAttribute('aria-pressed')==='true':enabled29
  if(visible29||mass)position()
  if(visible29&&!mass){mass=sketch29(scene,low?cam:null);cv.dataset.volumes=mass.counts.shown}
  if(mass?.update(p,air,visible29))shadow=true
  if(banks&&banks(p,plants))shadow=true
  const roomLight=scene.userData.light29
  if(roomLight&&lite)sun.intensity*=.51
  const box=roomLight?Math.max(13,Math.min(27,.68*Math.max(roomLight.W,roomLight.D))):inside&&h?Math.max(18,Math.min(27,h.width*.78)):46
  if(R&&sun.shadow.camera.right!==box){
   Object.assign(sun.shadow.camera,{left:-box,right:box,bottom:-box,top:box})
   sun.shadow.camera.updateProjectionMatrix();shadow=true
  }
  if(shadow||D(p,lights)>(box<46?5:12)){
   lights=[p.x,p.z];sun.target.position.set(p.x,0,p.z);sun.position.copy(sun.target.position).add(new T.Vector3(-53-29*daylight,69-7*daylight,45-81.5*daylight));if(R)R.shadowMap.needsUpdate=true;shadow=false
  }
  position();labels();island.ui(p,air,enabled29);flight.ui(p,air,enabled29)
  if(selected.west&&p.shot!=null&&!west[selected.key==='hai'?0:1].g){
   dirty=false;return
  }
  if(cpu){
   const moving=!!(held.size||trip||drag&&drag[5]>5)
   if(first)initial32=soft.first(async label=>{
    $('loadtext').textContent=label
    await new Promise(ok=>setTimeout(ok,0))
   })
   else soft(moving)
   clearTimeout(settle)
   if(moving)settle=setTimeout(()=>{dirty=true},140)
  }else{
   const reflectHere=!low&&!lite&&!air&&!inside&&(['lake','peng','shang'].includes(selected.key)||p.mode==='bank'||/^JQ0[1245]$/.test(p.part))
   if(reflectHere)reflectWater??=reflection39(R,scene,cam,estate)
   reflectWater?.(reflectHere)
   R.render(scene,cam)
  }
  cv.dataset.renderedSite=selected.site
  cv.dataset.renderedKey=selected.key
  cv.dataset.renderedView=p.mode||'front'
  document.body.classList.remove('compareWaiting39')
  if(walking)map25($('radar').firstElementChild,p,true,closeBy?selected:null)
  if(low&&R){if(fence)gl.deleteSync(fence);fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}
  dirty=false
  return initial32
 }
 function inspect(e){
  stop();position()
  const hit=pick24(scene,cam,cv,e)
  if(!hit){toast('未选中实体，可点击柱、墙、台面、屋面投影或水岸');return}
  if(hit.object.userData.bank28&&Math.hypot(hit.point.x-by('feng').pos[0],hit.point.z-by('feng').pos[1])<63){island.card('JV10');return}
  if(hit.object.userData.id30){island.card(hit.object.userData.id30);return}
  if(hit.object.userData.evidence28){show(hit.object.userData.evidence28);return}
  if(Number.isInteger(hit.object.userData.zodiacIndex)){
    const i=hit.object.userData.zodiacIndex
    if(p.shot===i+6)testimony(i);else focus(i)
    return
  }
  check.open(selected,hit)
 }
 function begin(){
  if(trip){stop();return}
  let n=0,k=1e9
  for(const [i,t] of itinerary.entries()){const d=D(p,t.path[0]);if(d<k){k=d;n=i}}
  const track=itinerary[n],[x,z]=track.path[0]
  change({x,z,heading:0,pitch:.015,fov:65},'从最近路线起点出发 · 路径为导航示意')
  const [u,v]=pointOn(track,3)
  p.heading=Math.atan2(u-x,z-v)
  trip={track,s:0,n,remain:itinerary.length};$('tour').textContent='停止';$('tour').classList.add('on')
 }
 function update(dt){
  if(trip){
   const t=trip.track
   if(!stroll(p,trip,dt*(trip.passage?4.8:running?26:6.8))){stop();toast('前方通行边界待核，已停下');return}
   const [u,v]=pointOn(t,trip.s+3),d=Math.atan2(u-p.x,p.z-v)-p.heading
   if(trip.passage){
    // Start the turn only near the exit. Portrait views otherwise face the narrow pier.
    const turn=1-T.MathUtils.smoothstep(t.length-trip.s,0,2.15)
    p.heading=gardensWest[1].rad+trip.passage*(Math.PI/2-.72*turn)
    p.pitch=.053-.084*turn
   }else if(Math.hypot(u-p.x,v-p.z)>.05)p.heading+=clamp(Math.atan2(Math.sin(d),Math.cos(d)),-2.4*dt,2.4*dt)
   if(trip.s>=t.length-.001){
    if(trip.passage){stop()}
    else if(--trip.remain===0){stop();toast('已完成三园连游')}
    else{trip.n=(trip.n+1)%itinerary.length;trip.s=0;trip.track=itinerary[trip.n]}
   }
   p.y=floor();dirty=true
  }
  const d=k=>held.has(k),f=Number(d('w')||d('arrowup'))-Number(d('s')||d('arrowdown')),b=Number(d('d')||d('arrowright'))-Number(d('a')||d('arrowleft'))
  if(f||b){
   cycling=0
   if(p.mode==='feature'&&p.y>floor()+.01){
    Object.assign(p,chamber(selected,'front',cam.aspect))
    toast('已回到殿前步行区',1600)
   }
   if(p.mode==='bank'&&selected.key==='shang'){
    const landing=chamber(by('shang'),'front',cam.aspect)
    Object.assign(p,landing);toast('已回到月台前的步行区',1600)
   }
   if(p.shot!=null){
    const [u,v]=atWest(1,p.x,p.z)
    if(Math.abs(u)<11.5&&v> -4.6&&v< -1.55){
     ;[p.x,p.z]=toGarden(1,0,-8.6)
     p.pitch=.075;p.fov=67;selected=by('ying')
     toast('已落在远瀛观台面，可向前进殿',1600)
    }else if(!can(p.x,p.z)){
     const a=nearest(p.x,p.z)
     if(a){[p.x,p.z]=a;toast('近景观察已结束，回到池边可行走处',1800)}
     else jump(selected)
    }
    delete p.shot;p.y=floor()
   }
   if(!air)adjusted39=true
   delete p.part;p.key=null;if(p.mode!=='overview')p.mode='explore';else{p.index=-1;p.caption=p.roof=null}
   const s=dt*(p.mode==='overview'?Math.max(1,p.y/107):1)*(running||d('shift')?air?84:12:air?28:3.3)/Math.max(1,Math.hypot(b,f)),dx=(Math.sin(p.heading)*f+Math.cos(p.heading)*b)*s,dz=(-Math.cos(p.heading)*f+Math.sin(p.heading)*b)*s
   if(air){if(p.mode==='overview'||garden(p.x+dx,p.z+dz)>=0){p.x+=dx;p.z+=dz}}
   else{walk(p,dx,dz,true,rooms28?.clear);p.y=floor()}
   dirty=true
  }
  if(air&&(d('q')||d('e'))){if(p.mode==='overview')zoom29(Math.exp(dt*(d('e')?1:-1)));else p.y=clamp(p.y+dt*31*(d('e')?1:-1),4,510);dirty=true}
 }
 function tick(now){
  const dt=clamp((now-last)*.001,0,.095);last=now
  // While comparing, refresh a changed pose and late geometry without advancing time.
  if(dirty&&!document.hidden&&!pop.hidden&&panel.hidden){
   const box=$('detail').querySelector('.compare39')
   // Give the new destination one paint before synchronous mesh creation.
   // A second selection replaces the drawer, so only the last view renders.
   if(box?.dataset.pending39)delete box.dataset.pending39
   else if(box&&completed(now))render()
  }
  if(!document.hidden&&pop.hidden&&panel.hidden){
   update(dt)
   if(cycling&&now>=cycling){if(selected.key==='hai'&&!air){choose((hour+1)%12,true);cycling=now+2800}else cycling=0}
   if(!cpu&&!air&&selected.key==='lake'&&now-lastWater>145){lastWater=now;estate.wet.value=now/1000;dirty=true}
   if(cpu&&!air&&!dirty&&now-lastFlow>109&&((flow&&currentFlows.length&&!currentFlows.stilled)||selected.key==='lake')){
    soft.animate(now*.001);lastFlow=now;cv.dataset.waterFrame=String(++waterFrames)
   }
   const free=completed(now)
   if(!cpu && !air && flow && free && (dirty||now>=nextFlow) && now-lastFlow>=(software?650:lite?140:small?62:33)){
    let active=false
    west.forEach((w,i)=>{
     // A stopped Haiyan clock must not keep submitting otherwise static frames.
     if(i===0&&hour===-2)return
     if(w.pump&&w.g.visible&&D(p,gardensWest[i].pos)<78){
      if(!active)flowTime+=Math.min(.14,(now-lastFlow)/1000)
      active=true;w.pump(flowTime)
     }
    })
    if(active){lastFlow=now;dirty=true;cv.dataset.waterFrame=String(++waterFrames)}
   }
   if(dirty&&(free||!low))render()
  }
  raf=requestAnimationFrame(tick)
 }
 const island=tour30({cam,jump,by,show,glare,fromMap,locate:()=>{enabled29=true;overview(6)},place:(next,high)=>{
   // A shortcut from a fountain scene can otherwise retain both geometry
   // sets during a single frame on software/mobile renderers. The normal
   // walk and the file:// offline single-page path never reload.
   if(low&&location.protocol!=='file:'&&selected.west&&west.some(w=>w.g||w.wait)&&!updateHalls){
    const u=new URL(location.pathname,location.origin)
    if(next.part)u.searchParams.set(next.mode==='inside31'?'inside':'part',next.part)
    else u.searchParams.set('jiuzhou','1')
    if(software&&!query.has('gpu'))u.searchParams.set('soft','1')
    if(lite)u.searchParams.set('lite','1')
    if(!plants)u.searchParams.set('bare','1')
    openFeedback.beforeSwitch(()=>{
     stop();close();cancelAnimationFrame(raf)
     loading.hidden=false;$('loadtext').textContent='正在切换至九州清晏'
     location.replace(u.href)
    })
    return
   }
   choose(-1);change(next);if(get30(next.part)?.category==='植被')plants=true
   selected=by(next.key);air=high;p.y=next.y;hud='';glare()
 }})
 const explore=plan29({local30:island.via,canvas:$('plan'),goPoint,jump,by,map25,getPose:()=>p,close,flyRoof,fromMap})
 const guide39=discover39({
  current:()=>selected.key,part:island.via,
  prepare:()=>{stop();close()},
  openMap:(row,q)=>{mapOpen();if(row)explore.locate(row,q)},
  visit:(key,mode)=>key==='hai'&&mode==='front'?panoramaHai():jump(by(key),mode)
 })
 $('scenes39').onclick=()=>guide39()
 function mapOpen(){
  stop();close();panel.hidden=false;panel.scrollTop=0
  explore.open(p)
  $('fast27').innerHTML='<button id="guideMap39">漫游十三景</button><button id="district30">九州三路与码头</button><button id="aerial29">全园鸟瞰</button><button id="view29" aria-pressed="'+enabled29+'">'+(enabled29?'隐藏':'显示')+'推测建筑</button><button data-go="hai">看十二生肖</button><button data-go="da">看大水法</button><button data-go="main">进正大光明殿</button><button data-go="lake">湖心望岛</button><button id="insideSwitch" aria-pressed="false">选一座殿进入</button>'
  $('guideMap39').onclick=()=>guide39()
  $('district30').onclick=island.view
  $('aerial29').onclick=()=>{enabled29=true;overview()}
  $('view29').onclick=()=>{toggle29();close()}
  for(const b of $('fast27').querySelectorAll('[data-go]'))b.onclick=()=>jump(by(b.dataset.go),b.dataset.go==='main'?'inside':'front')
  const rooms=$('inside28')
  rooms.hidden=true
  const fav=['main','feng','qin','yuan','shang']
  rooms.innerHTML=route27.filter(t=>t.hall||t.key==='ying').sort((a,b)=>(fav.includes(a.key)?fav.indexOf(a.key):9)-(fav.includes(b.key)?fav.indexOf(b.key):9)).map(t=>'<button data-room="'+t.key+'">'+t.name+'<small>'+({main:'钟表与瓷器',feng:'匾联与器物',qin:'《无逸》屏',yuan:'圆明园额',shang:'涵月楼额',peng:'清单内额试挂'}[t.key]||'看建筑 · 陈设待核')+'</small></button>').join('')
  for(const b of rooms.children)b.onclick=()=>jump(by(b.dataset.room),'inside')
  $('insideSwitch').onclick=()=>{rooms.hidden=!rooms.hidden;press('insideSwitch',!rooms.hidden)}
  $('targets').innerHTML=route27.slice().sort((a,b)=>b.score.score-a.score.score).map(s=>'<button class="'+(s.added?'new ':'')+(s===selected?'on':'')+'" data-to="'+s.key+'">'+s.name+'<small>'+s.score.score+' 分 · 待核</small></button>').join('')
  for(const b of $('targets').children)b.onclick=()=>jump(by(b.dataset.to))
 }
 function clean(value){
  document.body.classList.toggle('clearview',value)
  $('clean').setAttribute('aria-label',value?'显示操作':'净览')
  $('clean').title=value?'显示操作':'净览'
  $('clean').style.opacity=value?'.55':'1'
  $('clean').setAttribute('aria-pressed',String(value))
 }
 $('clean').onclick=()=>clean(!document.body.classList.contains('clearview'))
 const help=()=>{show('<h1>在三园里走一走</h1><p>先从海晏堂选一个生肖，或点击「大水法」看猎犬逐鹿。「进宫殿」直达正大光明殿。「逛全园」可选择其余景点。</p><p>站内为复原推演。选择「原始透视」可关闭建筑竖线校正。第 39 版 · 体验版</p><h2>九州清晏三路</h2><p>点「九州清晏」看全岛，再选西路、东路或南北码头。进入有陈设的房间可点「下件陈设」逐件看。点「查依据」可查看房廊与底图叠图，红线都是推测生成。</p>'+(cpu?'<p>当前使用软件渲染，静止后会补绘细节。建议关闭其他占用内存较多的标签页。</p>':'')+tagHelp()+'<h2>镂月开云 · 前牡丹与后古松</h2><p>依据文献表示前后分区。种植数量、品种、树龄及株位均待核实。</p><button id="plants" class="chip">'+(plants?'隐藏':'显示')+'示意植被</button><h2>西洋楼 · 研究演示</h2><p>喷流、树位及地面材质沿用旧版展示参数。海晏堂可选时辰，正午演示十二生肖齐喷。大水法用猎犬逐鹿。全景采用旧版观察高度，迈步回到行走高度。</p><button id="flow" class="chip">'+(flow?'暂停':'继续')+'喷泉动画</button>')
 $('flow').onclick=()=>{flow=!flow;close();toast(flow?'已继续播放':'已暂停喷泉动画')}
 $('plants').onclick=()=>{plants=!plants;close();glare();toast(plants?'已显示示意植被':'已隐藏示意植被')}}
 function tagHelp(){return '<p>拖动环顾，滚轮变焦。方向键或 WASD 行走，按 Shift 快走，触屏使用左下方向键。按 M 打开三园图，按 I 进殿，空格核实画面中心。按 H 收起或显示操作，按 Esc 退出面板、净览或连游。</p><h2>水陆与俯瞰</h2><p>地图上点选可站立地面。沿游览线跨桥与园门，在福海可自动转为水行。俯瞰时 Q / E 降升。图中道路只供引导，地势与植被仍是示意。临水树群和地被参考园方植物研究，可关闭。具体株位未测定，福海保留开阔水面。</p><h2>点哪里查哪里</h2><p>点构件、屋面投影或岸线查看关联证据。点“参与核实”可按编号记录疑问并导出文字。文献、图位与实际测绘分开记录，十三景均待核实，主建筑可进首层。跨年代的研究场景共处一图，每景标注采用分期。无证据的室内陈设不补造。</p><a class="chip" href="'+baseURL+'/visit/index.html">陈设展厅</a><a class="chip" href="'+baseURL+'/atlas/index.html">三园图档</a>　<button class="chip" data-verify39>参与核实</button>'}
 $('proof').onclick=$('identity').onclick=()=>p.part?island.card(p.part):!air&&atWing31(p.x,p.z)?island.card(atWing31(p.x,p.z).id):p.mode==='island'?island.list():air&&p.mode==='overview'?(p.roof?lookRoof29():flight.explain()):selected.key==='hai'&&p.shot>=6?testimony(p.shot-6):check.open(selected)
 $('center').onclick=()=>inspect({clientX:innerWidth/2,clientY:innerHeight/2})
 $('roofBook29').href=baseURL+'/park/footprints29.csv'
 $('refsBook29').href=baseURL+'/park/references29.csv'
 $('atlasLink').href=baseURL+'/atlas/index.html'
 function resume33(reduced,forceCPU=false){
  const u=new URL(location.href)
  if(loading.hidden||p?.key||p?.part){
   u.search=new URL(sight(),location.href).search
   if(!pop.hidden&&p.part&&get30(p.part)&&$('detail').querySelector('[data-record]')){
    u.searchParams.delete('inside');u.searchParams.set('part',p.part);u.searchParams.set('proof','1')
   }
  }
  if(!plants)u.searchParams.set('bare','1')
  u.searchParams.set(reduced?'lite':'full','1')
  u.searchParams.delete(reduced?'full':'lite')
  if(forceCPU||query.has('soft'))u.searchParams.set('soft','1')
  return u.href
 }
 $('memory33').textContent=lite?'切回标准模式':'省内存模式'
 $('memory33').onclick=()=>{
  const target=resume33(!lite)
  openFeedback.beforeSwitch(()=>location.replace(target))
 }
 $('sample33').onclick=()=>materials33(show)
 $('help').onclick=$('how').onclick=help
 $('mapBtn').onclick=$('radar').onclick=mapOpen
 $('closeMap').onclick=$('close').onclick=close
 $('walkall').onclick=$('tour').onclick=begin
 $('run').onclick=()=>{$('run').classList.toggle('on',running=!running);$('run').textContent=running?'慢走':'快走'}
 $('air').onclick=flip;$('share').onclick=()=>share()
 const openFeedback=feedback39({stop:()=>{stop();$('extras').hidden=true}})
 $('retry32').addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  const target=e.currentTarget.href
  openFeedback.beforeSwitch(()=>location.assign(target))
 })
 function verifyTask(task){
  if(!openFeedback(task))openFeedback.newQuestion()
 }
 const currentTask=()=>!pop.hidden&&$('detail').querySelector('.stone36')?.dataset.task39||
  (p.mode==='piece'&&(thing?.group.userData.exhibit24||thing?.cards[0]?.userData.exhibit24))||p.part||
  (selected.key==='main'?'ZD-06':selected.key==='ying'&&!$('layout39').hidden?'YY-08':selected.task)
 $('verify39').onclick=$('home').onclick=()=>verifyTask(currentTask())
 $('unlisted39').onclick=()=>openFeedback.newQuestion()
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-verify39]')
  if(b){e.preventDefault();verifyTask(b.dataset.verify39||currentTask());return}
  const a=e.target.closest('a[href]')
  if(!a||!a.textContent.includes('参与核实'))return
  e.preventDefault()
  verifyTask(a.hash.slice(1))
 },true)
 $('layout39').onclick=()=>selected.key==='ying'?show(passageProof+'<p><button id="togglePassage39" class="chip dark">'+(passageStudy?'对照原封墙':'查看通行推演')+'</button></p>'):selected.key==='hai'?show(courtProof39):show(`<div id="layoutText39" class="book30"><small>正大光明殿　／　内檐分期</small><h1>书格为什么放在两侧？</h1>
 <span class="tag">分期试陈 · 未核实具体位置</span><h2>1793 年的见闻</h2><p>后壁有书格。高台、宝座、红漆屏风和两侧圆扇可据记述对照。书名、书函数量及每层摆法未见逐格记录。</p>
 <h2>另一份平面图</h2><p>据样式房图样 001-4，模型在后檐两端各取两间，每间排两格，合计八格。该图另有座罩和八字墙，与当前屏风试陈分开处理。</p>
 <p>书函、匣盒、转角饰件、毯纹和窗影为推测生成。收起试陈可单看柜架。现有布局无法确认为 1793 年原状。</p>
 <small>故宫博物院刊载的正大光明殿研究，印页 030、图 9</small><div class="types30"><button id="bookProof39">参与核实 · 书格 ZD-06</button></div></div>`)
 $('detail').addEventListener('click',e=>{if(e.target.closest('#bookProof39'))verifyTask('ZD-06')})
 $('detail').addEventListener('click',e=>{
  if(e.target.closest('#passageProof39'))verifyTask('YY-08')
  if(e.target.closest('#courtProof39'))verifyTask('HY-10')
  if(e.target.closest('#togglePassage39')){
   const u=new URL(location.href)
   for(const k of ['x','z','heading','pitch','fov','eye','fly','animal','jiuzhou','part','inside','roof'])u.searchParams.delete(k)
   u.searchParams.set('passage',passageStudy?'0':'1')
   u.searchParams.set('to','ying');u.searchParams.set('view','inside')
   openFeedback.beforeSwitch(()=>location.assign(u))
  }
 })
 for(const [id,s] of [['westRoom39',-1],['eastRoom39',1]]){
  $(id).onclick=()=>{
   const [u,v]=atWest(1,p.x,p.z)
   if(!passageStudy)return
   if(u*s>=8.86)return jump(by('ying'),'inside')
   const start=[p.x,p.z],pivot=toGarden(1,u,crossZ),target=toGarden(1,9.48*s,crossZ)
   const path=[start,pivot,target],ends=[0,Math.abs(v-crossZ),Math.abs(v-crossZ)+Math.abs(9.48*s-u)]
   const heading=gardensWest[1].rad+s*Math.PI/2
   change({key:'ying',x:start[0],z:start[1],heading,pitch:.053,fov:cam.aspect<.85?82:70,mode:'passage'})
   trip={track:{key:'ying',path,ends,length:ends[2]},s:0,passage:s}
   selected=by('ying')
  }
 }
 $('joinery39').onclick=()=>{
  if(p.mode==='joinery')return jump(selected,'inside')
  const main=selected.key==='main'
  const target=main?world(selected.hall,9.69,-6.12):toGarden(1,0,-25.34)
  const [x,z]=main?world(selected.hall,9.18,-3.58):toGarden(1,-.8,-22.66)
  if(!can(x,z))return
  const hall=selected
  change({key:hall.key,x,z,heading:Math.atan2(target[0]-x,z-target[1]),pitch:main?0:.06,fov:cam.aspect<.85?79:main?67:46,mode:'joinery'})
  selected=hall
 }
 $('feature39').onclick=()=>jump(selected,'feature')
 $('shallows39').onclick=()=>jump(selected,'shallows')
 $('bank39').onclick=()=>jump(selected,p.mode==='bank'?'front':'bank')
 $('enter').onclick=()=>selected.key==='lake'?jump(by('peng')):selected.key==='hai'&&p.shot>=6?focus((p.shot-5)%12):jump(selected,selected.key==='hai'?p.shot===2?'south':'north':selected.west&&selected.key!=='ying'?'near':'inside');$('outside').onclick=()=>air&&p.mode==='overview'?mapOpen():selected.key==='hai'?panoramaHai():jump(selected)
 $('next').onclick=()=>jump(route27[(route27.indexOf(selected)+1)%route27.length])
 $('previous').onclick=()=>jump(route27[(route27.indexOf(selected)+route27.length-1)%route27.length])
 cv.onpointerdown=e=>{
  if(!pop.hidden){close();return}
  if(drag)return
  cv.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY,e.clientX,e.clientY,0]
 }
 cv.onpointermove=e=>{
  if(!drag||drag[0]!==e.pointerId)return
  let dx=e.clientX-drag[1],dy=e.clientY-drag[2];drag[1]=e.clientX;drag[2]=e.clientY
  drag[5]=Math.max(drag[5],Math.hypot(e.clientX-drag[3],e.clientY-drag[4]))
  if(drag[5]>5&&air&&p.mode==='overview'){
   const scale=p.y*2*Math.tan(p.fov*Math.PI/360)/cv.clientHeight
   p.caption=p.roof=null;p.x=clamp(p.x-dx*scale,-1530,1530);p.z=clamp(p.z-dy*scale,-1160,3000);p.index=-1;dirty=true;return
  }
  if(drag[5]>5){if(trip){let v=drag;stop();drag=v}adjusted39=true;p.heading-=dx*.004;p.pitch=clamp(p.pitch+dy*.004,-1.54,1.5);dirty=true}
 }
 cv.onpointerup=e=>{if(drag?.[0]===e.pointerId&&drag[5]<=5)inspect(e);drag=null}
 cv.onlostpointercapture=()=>drag=null
 cv.onwheel=e=>{e.preventDefault();if(air&&p.mode==='overview')return zoom29(Math.exp(clamp(e.deltaY,-420,420)*.00164),2*e.clientX/cv.clientWidth-1,2*e.clientY/cv.clientHeight-1);adjusted39=true;p.fov=clamp(p.fov+e.deltaY*.035,32,p.mode==='feature'?119:95);dirty=true}
 cv.oncontextmenu=e=>e.preventDefault()
 let leaving33=false
 // Keep the camera and the evidence panel, release only disposable frame data.
 let idle34
 document.addEventListener('visibilitychange',()=>{
  clearTimeout(idle34)
  if(!document.hidden){glare();return}
  if(lite)idle34=setTimeout(()=>{
   if(!leaving33&&loading.hidden&&document.hidden){
    R?.renderLists.dispose();soft?.cool34();glare()
   }
  },1500)
 })
 cv.addEventListener('webglcontextlost',e=>{
  if(leaving33)return
  e.preventDefault();lost=true;showPacket(null);cancelAnimationFrame(raf);stop()
  loading.hidden=false
  $('loadtext').textContent='显存连接中断，已暂停绘制。'
  const link=$('retry32');link.hidden=false
  link.href=resume33(true,true);link.textContent='在当前位置用省内存模式继续'
 })
 for(const b of document.querySelectorAll('[data-key]')){
  b.onpointerdown=e=>{if(trip)stop();e.preventDefault();b.setPointerCapture(e.pointerId);held.add(b.dataset.key)}
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>held.delete(b.dataset.key)
 }
 addEventListener('keydown',e=>{
  if($('feedback39').open||$('discover39').open||e.metaKey||e.ctrlKey||e.altKey)return
  const k=e.key.toLowerCase()
  if(k==='escape'){stop();close();clean(false);return}
  if(k==='h'&&panel.hidden&&pop.hidden){$('clean').click();return}
  if(!panel.hidden||!pop.hidden||e.target.closest('button')&&k===' ')return
  if(['a','w','s','d','shift','arrowleft','arrowright','arrowup','arrowdown','q','e'].includes(k)){
   e.preventDefault();if(trip)stop();held.add(k)
  }
  if(k==='m')mapOpen();if(k==='i'&&!$('enter').hidden)$('enter').click()
  if(k===' '){e.preventDefault();$('center').click()}
 })
 addEventListener('keyup',e=>held.delete(e.key.toLowerCase()))
 addEventListener('blur',clear);document.addEventListener('visibilitychange',clear)
 addEventListener('resize',size)
 addEventListener('pagehide',event=>{
  if(event.persisted)return
  leaving33=true
  cancelAnimationFrame(raf)
  // Explicitly hand back large buffers of this discarded document. Never
  // detach a live scene, a shareable worker buffer or a back/forward entry.
  const release=v=>{
   const b=v?.buffer
   if(b instanceof ArrayBuffer&&b.byteLength>4096&&b.transfer)try{b.transfer(0)}catch{}
  }
  soft?.dispose(release)
  freeBranch(scene)
  R?.dispose();R?.forceContextLoss()
  scene.traverse(o=>{
   if(!o.geometry)return
   for(const a of Object.values(o.geometry.attributes))release(a.array)
   release(o.geometry.index?.array)
   const t=o.material?.map?.image
   if(t?.data)release(t.data)
   if(t instanceof HTMLCanvasElement)t.width=t.height=1
  })
  window.release32?.()
  scene.clear()
 })
 size();restore()
 if(selected.west&&!air){
  const w=activeWing()
  do{
   $('loadtext').textContent='正在准备'+selected.name+'的石构与水庭'
   updateWest()
   await w.promise
   if(lost||leaving33)return
   if(!w.failed)break
   $('loadtext').textContent=selected.name+'暂未载入'
   await new Promise(resume=>{w.resume=resume;progress()})
   if(lost||leaving33)return
  }while(!w.g)
  if(!w.g)throw Error('西洋楼资源加载失败')
 }
 opening=false;showPacket(null)
 $('loadtext').textContent='正在绘制'+(p.mode==='island'?'九州清晏':get30(p.part)?.name||selected.name)
 await new Promise(ok=>setTimeout(ok,0))
 await render(true);if(lost||leaving33)return;loading.hidden=true;raf=requestAnimationFrame(tick)
 try{sessionStorage.removeItem('ymy35-start')}catch{}
 if(retry)toast('已使用节省内存模式重新进入',4000)
 if(knownTask39(query.get('feedback')))verifyTask(query.get('feedback'))
 else if(query.has('stone'))stoneStudy(query.get('stone'))
 else if(query.has('field'))view34(query.get('field'))
 else if(query.get('water')==='1')hydro()
 else if(query.has('compare'))$('compare39').click()
 else if(query.has('ask')&&selected.key==='hai')clockDialog()
 else if(query.has('scenes'))guide39(({'40':'album','all':'all'})[query.get('scenes')]||'models')
 else if(query.has('map')){mapOpen();explore.site(query.get('map'))}
 else if(query.has('clean')){clean(true);$('tip').hidden=true}
 if(query.has('face'))toast('已对准分享点 · 按空格或点核实中心查看当前构件',4700)
 
}
requestAnimationFrame(()=>setTimeout(async()=>{try{await start()}catch(e){console.error(e);error()}},0))
