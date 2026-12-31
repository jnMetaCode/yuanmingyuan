import {image39} from './transfer39.js'
import {grain37,finish37} from './grain37.js'
import * as T from 'three'
import {stoneShader,stonePitch} from './stone14.js'
import {toGarden,gardensWest} from './links12.js'

// The former west model's overview shots. Elevated frames are for inspection,
// never a ground control point. Track the selected shot in the share link.
export const seats27=Array.from('鼠牛虎兔龙蛇马羊猴鸡狗猪',(animal,i)=>{
 const slot=i>>1,sign=i%2?-1:1,hour=t=>String(t%24).padStart(2,'0')+':00'
 return {i,animal,sign,row:sign>0?'南':'北',title:'子丑寅卯辰巳午未申酉戌亥'[i]+animal,
  time:hour(2*i+23)+'–'+hour(2*i+1),x:sign*(4.10+slot*.802),z:-3.12+slot*.249}
})
const shots={
 da:[[0,3.82,27.65,0,5.148,0,44.5],[3.72,2.79,17.85,.05,2.59,8.75,39],[-12.4,2.25,18,0,3.06,6,50]],
 guan:[[0,4.9,22.5,0,3.41,39,39],[0,1.62,28,0,3.41,39,57]],
 ying:[[0,10.1,-1.65,0,11.23,-19,68],[0,5.82,-19.18,0,6.13,-25.35,62],[12.66,5.82,-6.4,0,2.8,11.3,61]],
 hai:[[0,4.994,20.876,0,4.464,-4.3,43.94],[3.24,1.69,7.44,-.56,2.99,-3.7,50.5],[-4.42,2.27,3.88,-6.11,1.665,-2.57,28.7],[4.42,2.27,3.88,6.11,1.665,-2.57,28.7],
 [-8.85,5.62,-6.48,1.1,1.1,1.7,64],[0,5.7,-10.35,0,1.15,.65,68],
 ...seats27.map(({x,z,sign})=>[x-sign*1.04,2.03,z+1.73,x,1.736,z,39])]
}
export function view26(key,n,aspect){
 const i=key==='hai'?0:1
 const [a,b,c,d,e,f,deg]=shots[key][n],coords=(x,y,z)=>i?[x,y,z]:[-z*48/35,y*48/35,x*48/35]
 const [u,y,v]=coords(a,b,c),[r,h,s]=coords(d,e,f),[x,z]=toGarden(i,u,v)
 // Keep the framing wide enough for the full row, including narrow portrait screens.
 const radius=key==='ying'&&n===1?.57:key==='hai'&&n>=6?.229:key==='hai'&&(n===2||n===3)?.405:n!==0?.37:key==='hai'?.625:key==='da'?.592:key==='guan'?.55:.89
 const fov=Math.min(108,Math.max(deg,2*Math.atan(radius/Math.max(.36,aspect))*180/Math.PI))
 if(key==='hai'&&n===0&&aspect<.9){
   // Back off instead of hiding the outside seats on tall screens.
   const far=20.876+Math.max(0,.435-aspect)*25
   const [a,b]=toGarden(0,-far*48/35,0)
   const frame=Math.min(104,2*Math.atan(.496/Math.max(.36,aspect))*180/Math.PI)
   return {x:a,z:b,y,heading:gardensWest[0].rad+Math.PI*.5,pitch:-.024-Math.atan(.216*Math.tan(frame*Math.PI/360)),fov:frame,shot:n,key}
 }
 return {x,y,z,heading:gardensWest[i].rad+Math.atan2(r-u,v-s),pitch:Math.atan2(h-y,Math.hypot(r-u,v-s)),fov,shot:n,key}
}
export function resized26(im,limit){
 if(im.width<=limit)return im
 const c=document.createElement('canvas');c.width=limit;c.height=Math.round(limit*im.height/im.width)
 const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);return c
}
export async function load26(key,limit){
 const im=await image39(window.pack25?.[key]||'./'+key+'.jpg')
 return im?resized26(im,limit):null
}
export function panorama26(scene,image,low,soft){
 if(!image)return
 const pano=m=>{const t=new T.Texture(m);t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;return t}
 scene.background=pano(image)
 scene.backgroundIntensity=1.19
 // Cap the prefiltered reflection. Do not allocate full 4K PMREM buffers on mobile.
 if(soft)return
 scene.environment=pano(resized26(image,low?256:512));scene.environmentIntensity=.45
}
export function restoreStone26(root,{marble,finish,boulder,low}){
 const tex=(im,col=true)=>{
  if(!im)return null
  const t=new T.Texture(im);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=low?1:6
  if(col)t.colorSpace=T.SRGBColorSpace
  t.needsUpdate=true;return t
 }
 let surface37
 const white=tex(marble),patina=tex(finish,false),rock=tex(boulder)
 root.traverse(o=>{
  if(!o.isMesh||o.userData.zodiacIndex!=null||o.material.map)return
  const m=o.material
  const stone=Math.abs(m.roughness-.943)<.0001&&m.vertexColors
  const rockwork=o.parent.name==='pool'&&m.roughness===.88&&m.vertexColors
  if(!(stone&&white||rockwork&&rock))return
  // Oblique projection for the decimated surface; never a survey-grade UV.
  if(!o.geometry.attributes.uv){
  const p=o.geometry.attributes.position,uv=new Float32Array(p.count*2)
  const pitch=stone?stonePitch:2.9
  for(let k=0;k<p.count;k++){
   const x=p.getX(k),y=p.getY(k),z=p.getZ(k)
   uv[2*k]=(.8660254*x+.5*z)/pitch
   uv[2*k+1]=(.8660254*y+.25*x-.4330127*z)/pitch
  }
  o.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
  }
  if(stone){
   // Lift deep brown occlusion without flattening the carved edge normals.
   const c=o.geometry.attributes.color
   const west=!!o.userData.hai24
   if(c)for(let j=0;j<c.count;j++){
    const r=c.getX(j),g=c.getY(j),b=c.getZ(j),l=(r+g*2+b)/4
    const lifted=.91*l+.09*Math.sqrt(l)
    const mix=west?.5:.62
    const s=west?.86:1.13
    c.setXYZ(j,(r*(1-mix)+lifted*mix)*s,(g*(1-mix)+lifted*mix)*s,(b*(1-mix)+lifted*mix)*s)
   }
   m.map=white
   m.userData.cutStone=true;m.roughnessMap=patina
   m.customProgramCacheKey=()=> 'cutStone26'
   m.onBeforeCompile=stoneShader
   if(!low&&['pool','palace','screen'].includes(o.parent.name)){
    const t=surface37??=grain37()
    finish37(m,t)
    m.addEventListener('dispose',()=>t.dispose())
   }
  }else{m.map=rock;m.color.setScalar(1)}
 })
}
