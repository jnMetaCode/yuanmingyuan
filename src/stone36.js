import {imageLimit39} from './localImage39.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {localNotes39} from './contributions39.js'
import {stoneShader,stonePitch} from './stone14.js'
import {grain37,finish37} from './grain37.js'
import * as T from 'three'
import {centralTrophy17} from './screen17.js'
import {hyPool} from './hypool.js'
import {vinePier} from './palace.js'
import {fish17} from './fish17.js'
import {plates36} from './plates36.js'
const items={
 shell:['海晏堂','石盆','HY36','hai','L0376、L0124、L0223、L0404、L0416、L0477','L0122、L0124 可见内壁上部纵列珠饰，列数、珠数和起伏为推测生成。看下层宽瓣、中层瓣脊的成列小珠（数量待核）和收向中央的细褶，再从侧面查看放射纹如何转入口沿。下方叠石参照 L0051 的轮廓关系，单石外形、水流与落点均为推测生成。','铜版画第十图可对照叠石与池面。发掘简报图十四为水车汲水池，未说明贝壳盆剖面。L0477 分述阶侧石槽与中央贝壳盆。中央出水剖面、水束和石材粗糙度为推测生成。请补带尺断面。',[0,.18,1]],
 screen:['观水法','中屏','GS-06','guan','L0022、L0434、L0340、L0368、L0388','依《大美圆明园》图版 494 对照盾心断续卷线、右侧腰带、盾下垂褶和交叉炮身。这里只展示中联正面。','铜版画第十六图中央被御座遮挡，不能补绘屏背。L0368 显示侧缘，背面被遮挡。请补带尺侧照和背面资料。刻深及配补范围待核。',[0,0,-1]],
 fish:['大水法','石鱼','DS-06','da','L0066、L0106、L0458、L0481','见《大美圆明园》图版 489、490。按展柜右鱼对照眼后弧带、唇内细起伏和胸鳍圆缘，并对照回尾和背侧的鳞片。单件外包按图录 126 × 93 × 50 厘米控制。','未核实具体位置。第十五图可查主池和两侧水塔构图，未辨具体鱼身。L0458 提到岸上鱼口流向池中鱼口，L0481 仅说明鱼头向池、鱼口出水。缺具体鱼身编号、上下鱼配对和标高，暂不安装。',[1,.25,.48]],
 vine:['远瀛观','雕花柱（葡萄纹待核）','YY-06','ying','L0561、L0294、L0321、L0546','文件页 484 标为远瀛观雕花石柱，可辨束带与垂叶。模型中的葡萄串和卷须为推测生成，未确认是同一根柱。L0546 密雕柱见成束叶饰及花形，和 L0321 下段留白的柱身分列。','未核实具体位置。第十四图可对读中央拱门两侧雕花柱，不能确定果实种类。L0561 只支持柱群和浮雕分布，叶果为推测生成。请补柱号、各面近照和同一高度的剖面。果粒数与背面走向待核。',[.44,.07,1]]
}
const preset={hai:'shell',da:'fish',guan:'screen',ying:'vine'}
export function stones36(show,visit,light){
 const drawer=document.getElementById('drawer'),drafts=new Map()
 let dispose=()=>{}
 function open(arg){
  dispose()
  const k=Object.hasOwn(items,arg)?arg:(Object.hasOwn(preset,arg)?preset[arg]:'shell')
  const [place,name,id,to,refs,focus,missing,eye]=items[k]
  const root=document.createElement('section')
  root.className='stone36';root.dataset.task39=id
  root.innerHTML='<small>西洋楼　/　石雕对照　39</small><h1>'+place+' · '+name+'</h1><div class="row36">'+Object.entries(items).map(([key,r])=>'<button data-study36="'+key+'" aria-pressed="'+(k===key)+'">'+r[1]+'</button>').join('')+'</div><div class="plate36"><img alt="'+place+name+'模型"><canvas hidden aria-label="拖动旋转研究模型"></canvas></div><div class="row36">'+['本版','侧看','38 主视','转动','38 侧视'].map((t,i)=>'<button data-plate36="'+i+'">'+t+'</button>').join('')+'</div><small class="note36" role="status"></small><p class="tag">推测生成 · 非原件扫描</p><p>'+focus+'</p><p><b>待验证</b>　'+missing+'</p><div class="row36"><button data-file39>对照本机照片</button><button data-verify39="'+id+'">提交资料 · '+id+'</button><button data-visit36>去'+place+'</button></div><p class="muted">本地核对 LZ53 原图 '+refs+'。图像未公开，展示的是模型渲染。通用白色大理石贴图与演示布光，原石颜色未标定。请以同一机位比对轮廓，材质采样可能不同。</p>'
  const img=root.querySelector('img'),note=root.querySelector('.note36')
  const picker=document.createElement('input'),photo=document.createElement('img')
  picker.type='file';picker.accept='image/jpeg,image/png,image/webp';photo.alt='本机对照，点击放大'
  photo.hidden=true
  const wrap=document.createElement('div')
  wrap.className='plate36';wrap.append(photo)
  root.querySelector('.plate36').after(wrap)
  let url=null
  const choose=root.querySelector('[data-file39]')
  function clearPhoto(){
   photo.removeAttribute('src');photo.hidden=true;photo.classList.remove('zoom36')
   if(url)URL.revokeObjectURL(url)
   url=null;picker.value='';choose.textContent='对照本机照片'
  }
  photo.onerror=()=>{clearPhoto();note.textContent='无法读取这张照片，请换用 JPG 或 PNG。'}
  picker.onchange=async()=>{
   const file=picker.files[0]
   if(!file||!root.isConnected)return
   const error=await imageLimit39(file,light)
   if(!root.isConnected||picker.files[0]!==file)return
   if(error){note.textContent=error;picker.value='';return}
   mode(0);photo.src=url=URL.createObjectURL(file);photo.hidden=false
   choose.textContent='移除本机照片';note.textContent='本机对照 · 未上传 · 点击照片可放大'
  }
  let free=null,pending=null
  const local=k==='shell'&&!light&&['127.0.0.1','localhost'].includes(location.hostname)&&document.querySelector('meta[name=local-hy36]')
  if(local){
   const b=document.createElement('button')
   b.dataset.plate36='5';b.textContent='4K 石材'
   b.title='仅加载本机约 8 MiB 的研究件'
   root.querySelector('[data-plate36="4"]').after(b)
  }
  function cancel(){
   pending?.abort();pending=null
   free?.();free=null
  }
  async function viewBaked(ticket){
   let scene
   try{
    const res=await fetch('/HY36-roughness.glb',{signal:ticket.signal,mode:'same-origin',redirect:'error',cache:'no-store'})
    if(!res.ok||res.headers.get('Content-Type')!=='model/gltf-binary')throw Error()
    const bytes=await res.arrayBuffer()
    if(ticket.signal.aborted)return
    const manager=new T.LoadingManager()
    manager.setURLModifier(u=>{if(!u.startsWith('blob:'))throw Error();return u})
    scene=(await new GLTFLoader(manager).parseAsync(bytes,'')).scene
    if(ticket.signal.aborted||!root.isConnected){disposeBaked(scene);return}
    let channel
    scene.traverse(o=>{if(o.isMesh)channel=o.material.roughnessMap?.channel})
    if(channel!==1)throw Error()
    const cv=root.querySelector('canvas')
    cv.hidden=false;img.hidden=true
    const loaded=scene;scene=null
    free=turn(cv,k,eye,()=>{if(root.isConnected&&cv.isConnected){mode(1);note.textContent='4K 绘制中断，已回到侧视图。'}},loaded)
    note.textContent='4K 程序粗糙度 · 推测生成 · 拖动旋转，双击复位'
   }catch{
    if(scene)disposeBaked(scene)
    if(!ticket.signal.aborted&&root.isConnected){mode(1);note.textContent='4K 研究件未能加载，已回到侧视图。'}
   }
  }
  function mode(n){
   cancel();const cv=root.querySelector('canvas')
   img.hidden=n===3;cv.hidden=n!==3
   root.querySelectorAll('[data-plate36]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.plate36===n))
   if(n===5&&local&&!url){
    img.src=plates36[k][0];img.classList.remove('zoom36')
    note.textContent='正在读取本机 4K 研究件，约 8 MiB…'
    pending=new AbortController();viewBaked(pending);return
   }
   if(n===5){mode(0);note.textContent='请先移除本机照片。';return}
   if(n!==3){img.src=plates36[k][n===4?3:n];img.classList.remove('zoom36');note.textContent=['第 39 版 · 点击图片放大','第 39 版 · 斜视，点击放大','第 38 版 · 点击图片放大','','第 38 版 · 斜视，点击放大'][n];return}
   if(url){mode(1);note.textContent="请先移除本机照片，再转动模型。";return}
   if(light){mode(1);note.textContent='节省内存模式，使用侧视图。点击图片可放大。';return}
   const fallback=()=>{if(root.isConnected&&cv.isConnected){mode(1);note.textContent='绘制中断，已切回侧视图。'}}
   try{free=turn(cv,k,eye,fallback);note.textContent='拖动旋转 · 滚轮缩放 · 双击复位'}
   catch{mode(1);note.textContent='设备暂不能转动，已切回侧视图。'}
  }
  root.onclick=e=>{e.stopPropagation()
   const b=e.target.closest('button')
   if(e.target===img||e.target===photo)e.target.classList.toggle('zoom36')
   if(!b)return
   if(b.hasAttribute("data-file39"))url?(clearPhoto(),mode(0)):picker.click()
   else if(b.dataset.study36)open(b.dataset.study36)
   else if(b.dataset.plate36!=null)mode(+b.dataset.plate36)
   else if(b.hasAttribute('data-visit36')){dispose();visit(to)}
  }
  localNotes39(root,id,drafts)
  show(root);mode(0)
  const observer=new MutationObserver(()=>{if(drawer.hidden||!root.isConnected)dispose()})
  observer.observe(drawer,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true})
  dispose=()=>{observer.disconnect();clearPhoto();cancel();root.replaceChildren()}
 }
 return open
}
// A second context exists only while the visitor actively inspects one piece.
function disposeBaked(scene){
 const textures=new Set()
 scene.traverse(o=>{
  if(!o.isMesh)return
  for(const t of Object.values(o.material))if(t?.isTexture)textures.add(t)
  o.material.dispose();o.geometry.dispose()
 })
 for(const tex of textures){tex.image?.close?.();tex.dispose()}
}
function turn(canvas,k,eye,fallback,baked=null){
 const g=new T.Group(),stone=new T.MeshStandardMaterial({color:0xe2d4ba,roughness:.86,side:T.DoubleSide})
 const scene=new T.Scene(),cam=new T.OrthographicCamera()
 let r
 try{r=new T.WebGLRenderer({canvas,antialias:true,alpha:false})}
 catch(e){if(baked)disposeBaked(baked);stone.dispose();throw e}
 const texture=baked?null:grain37()
 let id=0,live=true,veins,sun,image
 const lost=()=>{if(live)fallback()}
 canvas.addEventListener('webglcontextlost',lost)
 function release(){
  if(!live)return;live=false;canvas.removeEventListener("webglcontextlost",lost);cancelAnimationFrame(id)
  canvas.onpointerdown=canvas.onpointermove=canvas.onwheel=canvas.ondblclick=null
  if(image)image.onload=null
  if(baked){g.remove(baked);disposeBaked(baked)}
  const materials=new Set([stone]),geometries=new Set()
  g.traverse(o=>{if(o.material)materials.add(o.material);if(o.geometry)geometries.add(o.geometry)})
  for(const obj of [...materials,...geometries])obj.dispose()
  veins?.dispose();sun?.shadow.dispose();texture?.dispose();r.dispose()
  // Lose the context only on a detached canvas, never on a reused view.
  canvas.replaceWith(canvas.cloneNode(false))
  r.forceContextLoss()
 }
 try{
  if(baked){
   g.add(baked)
   if(r.capabilities.maxTextureSize<4096)throw Error()
   baked.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
  }else if(k==='shell')g.add(hyPool({stone,bright:stone,water:stone,shade:stone},{shellOnly:true}))
  if(k==='screen')centralTrophy17(g,stone,false)
  if(k==='fish')g.add(fish17())
  if(k==='vine')vinePier(g,1)
  if(!baked&&k!=='fish')g.traverse(o=>{if(o.isMesh){if(o.material!==stone)o.material?.dispose?.();o.material=stone}})
  const seen=new Set()
  // Oblique texture coordinates for small study meshes only. No image depth inferred.
  if(!baked)g.traverse(o=>{
   if(!o.isMesh)return
   o.castShadow=o.receiveShadow=true
   const attr=o.geometry.attributes.position,uv=new Float32Array(attr.count*2)
   for(let i=0;i<attr.count;i++){
    uv[i*2]=(.866*attr.getX(i)+.5*attr.getZ(i))/stonePitch
    uv[i*2+1]=(.866*attr.getY(i)+.25*attr.getX(i)-.433*attr.getZ(i))/stonePitch
   }
   o.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
   if(!seen.has(o.material)){
    const m=o.material;seen.add(m)
    m.onBeforeCompile=stoneShader;m.customProgramCacheKey=()=> 'studyStone38'
    finish37(m,texture)
   }
  })
  const box=new T.Box3().setFromObject(g,true),size=box.getSize(new T.Vector3()).length()
  g.position.sub(box.getCenter(new T.Vector3()))
  scene.add(g,new T.HemisphereLight(0xe2efff,0xc5af94,1.33))
  const lamp=new T.DirectionalLight(0xfff5e7,2.33),rim=new T.DirectionalLight(0xcddfff,.72);scene.add(lamp,rim)
  sun=lamp;lamp.castShadow=true
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
  const span=.54*size
  Object.assign(lamp.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.1*size,far:3*size})
  lamp.shadow.camera.updateProjectionMatrix()
  lamp.shadow.mapSize.set(1024,1024);lamp.shadow.bias=-.00022
  lamp.shadow.normalBias=.0011*size;lamp.shadow.radius=1.6
  r.shadowMap.autoUpdate=false
  r.setClearColor(0x202c2a);const px=Math.min(960,Math.max(384,Math.ceil(canvas.clientWidth*devicePixelRatio)))
  r.setSize(px,px,false)
  const start=Math.atan2(eye[0],eye[2]),pitch=Math.atan2(eye[1],Math.hypot(eye[0],eye[2]))
  let a=start,b=pitch,z=1.06,x,y
  const draw=()=>{
   if(!live)return
   cancelAnimationFrame(id);id=requestAnimationFrame(()=>{
    const f=size*.5/z
    Object.assign(cam,{top:f,bottom:-f,left:-f,right:f,near:.01,far:size*6})
    cam.position.setFromSphericalCoords(size*2,Math.PI/2-b,a);cam.lookAt(0,0,0);cam.updateProjectionMatrix()
    lamp.position.setFromSphericalCoords(size*1.5,.8,a-.8);rim.position.setFromSphericalCoords(6,1.08,a+2.33);r.shadowMap.needsUpdate=true;try{r.render(scene,cam)}catch{lost()}
   })
  }
  if(!baked){
  image=new Image()
  image.onload=()=>{
   if(!live)return
   const page=document.createElement('canvas');page.width=page.height=768
   page.getContext('2d').drawImage(image,0,0,768,768)
   veins=new T.CanvasTexture(page);veins.colorSpace=T.SRGBColorSpace
   veins.wrapS=veins.wrapT=T.RepeatWrapping;veins.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy()||1)
   for(const m of seen){m.map=veins;m.needsUpdate=true}
   draw()
  }
  image.src=window.pack25?.marble||'./small-marble.jpg'
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x=e.clientX;y=e.clientY}
  canvas.onpointermove=e=>{if(!canvas.hasPointerCapture(e.pointerId))return;a-=(e.clientX-x)*.012;b=Math.max(-1.34,Math.min(1.34,b+(e.clientY-y)*.009));x=e.clientX;y=e.clientY;draw()}
  canvas.onwheel=e=>{e.preventDefault();z=Math.max(.65,Math.min(4,z*Math.exp(-e.deltaY*.0015)));draw()}
  canvas.ondblclick=()=>{a=start;b=pitch;z=1.06;draw()};draw();return release
 }catch(e){release();throw e}
}
