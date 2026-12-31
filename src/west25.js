import {packet39,batch39} from './transfer39.js'
import {inflate34} from './budget34.js'
import {chamber29} from './chamber29.js'
import {restoreRoof27} from './roof27.js'
import {restoreHai27} from './hai27.js'
import {restorePaving26} from './paving26.js'
// 西洋楼研究模型。位置、门洞和高程复用 V24 的通行近似值，不作测绘数据。
import * as T from 'three'
import {floor,allowed} from './walk.js'
const types={Float32Array,Int8Array,Uint32Array,Uint16Array,Uint8Array}
async function decode(file,refined,transfer){
 const expected=modelSizes34[file]
 // Unbundled inspection tools provide trusted local gzip packets.
 const buf=transfer?await transfer(file,expected):await inflate34(
  globalThis.readMesh33?await globalThis.readMesh33(file):await fetch('./'+file+'.bin.br27'),expected)
 const n=new DataView(buf).getUint32(0,true)
 if(n>65536||n+4>buf.byteLength)throw Error('无效的西洋楼构件表 '+file)
 const records=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),base=(n+7)&~3
 const read=([offset,len,type])=>new types[type](buf,base+offset,len)
 return records.filter(d=>!refined||file!=='hai25'||!Number.isInteger(d.z)).map(d=>{
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(read(d.p),3))
  geo.setAttribute('normal',new T.BufferAttribute(read(d.n),3,d.n[2]==='Int8Array'))
  if(d.c)geo.setAttribute('color',new T.BufferAttribute(read(d.c),3,d.c[2]==='Uint8Array'))
  geo.setIndex(new T.BufferAttribute(read(d.i),1))
  if(d.uv)geo.setAttribute('uv',new T.BufferAttribute(read(d.uv),2))
  const material=new T.MeshStandardMaterial({
   name:d.finish||'',color:new T.Color().fromArray(d.color),vertexColors:!!d.c,
   roughness:d.rough??.77,metalness:d.metal??0,side:d.side??T.DoubleSide,
   transparent:d.opacity<1,opacity:d.opacity??1,shadowSide:T.DoubleSide
  })
  if(Number.isInteger(d.z)&&d.finish==='animal_cast'&&d.uv){
   const {diffuse,surface}=detailMaps()
   Object.assign(material,{map:diffuse,roughnessMap:surface,metalnessMap:surface,bumpMap:surface,bumpScale:.64,envMapIntensity:1.24})
  }
  const mesh=new T.Mesh(geo,material)
  mesh.matrixAutoUpdate=false;mesh.matrix.fromArray(d.mat);mesh.matrixWorldNeedsUpdate=true
  mesh.name=d.name||'';mesh.castShadow=mesh.receiveShadow=true
  if(d.hy)mesh.userData.hai24=d.hy
  if(d.r?.length)mesh.userData.ranges24=d.r
  if(Number.isInteger(d.z))mesh.userData.zodiacIndex=d.z
  return [mesh,d]
 })
}
export async function loadWest25(i,options={}){
 if(i!==0&&i!==1)throw Error('未知的西洋楼场景')
 const files=i?['water25','screen25','palace25']:['hai25','pause25']
 const scene=new T.Group(),groups=new Map()
 const refined=!i&&options.useFigures27===true
 if(refined)files.push('figure27')
 // One inflate at a time on constrained renderers. Geometry views alias
 // the final decoded buffers, never the compressed chunks.
 const groups33=[]
 const packaged=typeof packInfo39!=='undefined'&&!globalThis.readMesh33
 const controller=new AbortController()
 const report=packaged&&batch39(files,packInfo39,options.onPacket)
 const transfer=packaged&&((file,expected)=>packet39(meshURLs39[file],packInfo39[file],expected,{
  signal:controller.signal,reload:options.reloadPacket||location.protocol==='file:',
  progress:(n,attempt)=>report(file,n,attempt)
 }))
 const decodeOne=f=>decode(f,refined,transfer)
 try{
  if(options.low||options.lite){
   for(const file of files){
    groups33.push(await decodeOne(file))
    await new Promise(ok=>setTimeout(ok,0))
   }
  }else groups33.push(...await Promise.all(files.map(decodeOne)))
 }catch(e){controller.abort();throw e}
 for(const [mesh,d] of groups33.flat()){
  const key=[d.group,d.z,d.hy].join('|')
  if(!groups.has(key)){
   const group=new T.Group();group.name=d.group||''
   if(d.hy)group.userData.hai24=d.hy
   if(Number.isInteger(d.z))group.userData.zodiacIndex=d.z
   groups.set(key,group);scene.add(group)
  }
  groups.get(key).add(mesh)
 }
 if(i===0)restoreHai27(scene,options)
 restorePaving26(scene,i,options)
 restoreRoof27(scene,i,options)
 if(i===1)chamber29(scene,options)
 scene.updateMatrixWorld(true)
 return scene
}
// 海晏堂曲梯的 129 个通行采样点按 hypool.js 原算法生成，不另载建筑生成器。
const scaleH=48/35,abs=Math.abs
const V=T.Vector3
const path=new T.CatmullRomCurve3([[3.2,-7.33],[5.98,-6.8],[9.04,-5.48],[10.85,-3.29],[11.17,-.68],[10.12,2.06],[7.82,4.12]].map(([x,z])=>new V(x,0,z)))
const N=32,W=1.18
function stairY(i){
 // Three flights separated by longer, flat resting places.
 return 3.25*(1-(Math.min(10,i)+T.MathUtils.clamp(i-12,0,8)+Math.max(0,i-22))/28)
}
function step(t,s=1,d=0){
 const p=path.getPointAt(t),n=path.getTangentAt(t)
 return [s*(p.x-n.z*d),p.z+n.x*d]
}
function hyStair(t,side=1){
 const [x,z]=step(t,side)
 return [x,stairY(Math.floor(t*N+.00001)),z]
}
const steps=Array.from({length:129},(_,k)=>hyStair(k/128))
function level(x,z){
 const a=abs(x)
 if(z>=-13.38&&z< -7.3&&a<3.06)return 3.25+1.15*T.MathUtils.clamp((-8.45-z)/3,0,1)
 if(z>=-8.49&&z< -6.63&&a<3.45)return 3.25
 if(a>2.65&&a<12.17&&z<4.58){
   let best=1,alt=null
   for(const [u,v,w] of steps){
     let d=(a-u)**2+(z-w)**2
     if(d<best){best=d;alt=v}
   }
   if(alt!=null)return alt
 }
 if(z>4.96&&z<21&&a<14.8||z>=4.06&&z<=5.1&&a>6.97&&a<8.57)return 0
 return null
}
export function westFloor25(i,u,v){
 if(!Number.isFinite(u)||!Number.isFinite(v))return -1
 if(i===0){
  const f=-u/scaleH,a=abs(v/scaleH)
  if(a<12.45&&f<5&&f>=-13.38){
   const h=level(v/scaleH,f)
   return h==null?-1:h*scaleH
  }
  if(a<18.3&&f< -13.37&&f> -28)return -1
 }else if(i===1){
  const a=abs(u)
  // The elevated inspection shot sits over the inaccessible gallery below the terrace.
  if(a<11.5&&v> -4.6&&v< -1.55)return -1
  if(v>=-35&&v<=43&&a<17.5)return allowed(u,v,true)?floor(u,v):-1
  if((a-31)**2+(v-20)**2<9.4**2||a>=17.5&&a<20.42&&v>7&&v<13.65)return -1
 }else return -1
 return 0
}

// Original V24 deterministic metal field (zodiacFinish.js).


const sat=x=>Math.min(1,Math.max(0,x))
let finish
function detailMaps(){
  if(finish)return finish
  // Periodic fractal field. Disturb fine directional marks independently
  // from the broad, less reflective deposits. No individual mark is a scan.
  const size=512,texels=size*size
  const rgb=new Uint8ClampedArray(texels*4),pbr=new Uint8ClampedArray(texels*4)
  let seed=4973
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const n=Float32Array.from({length:texels},()=>rnd()-.5)
  function sample(u,v,N){
    const ix=Math.floor(u),iy=Math.floor(v)
    const a=ix&(N-1),b=(ix+1)&(N-1),c=(iy&(N-1))*size,d=((iy+1)&(N-1))*size
    let x=u-ix,y=v-iy
    x*=x*(3-2*x);y*=y*(3-2*y)
    return (n[c+a]*(1-x)+n[c+b]*x)*(1-y)+(n[d+a]*(1-x)+n[d+b]*x)*y
  }
  for(let i=0;i<texels;i++){
    const u=(i%size)/size,v=(i/size|0)/size
    const broad=sample(u*8,v*8,8),vein=sample(u*32,v*32,32),pit=sample(u*128,v*128,128)
    const local=sample(16*u+vein*.34,16*v+pit*.37,16)
    const black=sat(.37+.71*broad+.56*local+.43*vein+.37*pit+.22*n[i])
    const worn=sat(.37-black)*1.9
    // Narrow incisions only in interrupted patches. The mouth and raised
    // edges are handled independently by the exposure calculation below.
    const drift=sample(4*u,4*v,4)
    const line=Math.abs(Math.sin(Math.PI*(u*61+v*23+drift*4+.51*vein)))
    const trace=sat(1-line*4.4)*sat(2.8*local+.17-.26*black)
    const speck=sat((-pit-.65*n[i]-.46)*3.8)
    const grain=pit*16+n[i]*34-54*trace-43*speck
    const k=i*4,base=236-54*black+grain
    rgb[k]=base+25*worn-8*black
    rgb[k+1]=base+8*black
    rgb[k+2]=base+9*black-10*worn
    // R height, G microfacet roughness, B conductor fraction.
    pbr[k]=133+35*vein+74*pit+59*n[i]-55*trace-72*speck
    pbr[k+1]=60+76*black+14*vein+17*n[i]+29*speck
    pbr[k+2]=240-121*black-31*speck
    rgb[k+3]=pbr[k+3]=255
  }
  function tex(a,color){
    const t=new T.DataTexture(new Uint8Array(a.buffer),size,size)
    t.wrapS=t.wrapT=T.RepeatWrapping
    if(color)t.colorSpace=T.SRGBColorSpace
    t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true
    return t
  }
  finish={diffuse:tex(rgb,true),surface:tex(pbr,false)}
  return finish
}

