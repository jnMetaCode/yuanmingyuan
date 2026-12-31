// Edge dressing follows existing shoreline segments. Does not change dry/wet tests.
import {bushes39,weather39} from './littoral39.js'
import * as T from 'three'
import {inlet39} from './inlet39.js'
import {water,layerWaterY,isLake,contains} from './parkLand.js'
import {keyHall,local,mXY} from './imperialPlan.js'
import {seam16} from './shore16.js'
import {batch39} from './fittings39.js'

function edge(h,compact){
 const root=new T.Group(),rocks=batch39(root),leaves=batch39(root)
 root.position.set(h.pos[0],0,h.pos[1]);root.rotation.y=-h.rad
 let seed=634
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const stone=new T.DodecahedronGeometry(1),leaf=new T.IcosahedronGeometry(1)
 // Tapered blades curve out from a common rooted tuft.
 const blade=new T.BufferGeometry()
 blade.setAttribute('position',new T.Float32BufferAttribute([
  0,0,-.5, 0,0,.5, .08,.47,-.48, .08,.47,.48, .39,.81,-.3, .39,.81,.3, 1,1,0
 ],3))
 blade.setIndex(compact?[0,1,2,1,3,2,2,3,6]:[0,1,2,1,3,2,2,3,4,3,5,4,4,5,6])
 blade.computeVertexNormals()
 const slate=['#796f5c','#766f61','#908771','#918876','#605c50','#837b6b']
 const herbs=['#4b622c','#5c702d','#688039','#859749','#a19751']
 const shang=h.key==='shang',island=h.key==='feng'
 function tuft(x,z,scale){
  const n=compact?5:12
  for(let k=0;k<n;k++){
   const t=rand()*6.28,r=.16*rand()*scale,b=(rand()*.51+.29)*scale
   leaves.add(blade,herbs[k%5],x+r*Math.cos(t),-.07,z+r*Math.sin(t),b*(.19+.51*(k%4)/3),b,.052*scale,-t)
  }
 }
 const bushes=bushes39(root,compact)
 const rearX=local(h,...keyHall('jiu').pos)[0]
 // Faceted beds have a broad, slightly tilted top and a narrower submerged toe.
 const bed=new T.IcosahedronGeometry(1,compact?0:1)
 const stonePos=bed.attributes.position
 for(let i=0;i<stonePos.count;i++){
  const a=stonePos.getX(i),b=stonePos.getY(i),c=stonePos.getZ(i)
  const spread=.95+.12*Math.cos(c*6+a*3)+.11*b
  stonePos.setXYZ(i,a*spread,Math.sign(b)*Math.pow(Math.abs(b),.48)+.17*a-.08*c,c*spread)
 }
 bed.computeVertexNormals()
 const reed=new T.CylinderGeometry(.38,1,1,4),seedHead=new T.CylinderGeometry(.72,1,1,5)
 function reeds(x,z,h){
  tuft(x,z,h)
  for(let i=0;i<(compact?2:5);i++){
   const a=x+.31*(rand()-.5),b=z+.36*(rand()-.5),len=h*(.46+.42*rand())
   leaves.add(reed,'#798149',a,len*.5-.11,b,.009,len,.009)
   leaves.add(seedHead,'#86572c',a,len-.07,b,.016,.14*h,.016)
  }
 }
 const cobble=new T.IcosahedronGeometry(1,compact?0:1)
 const attr=cobble.attributes.position
 for(let i=0;i<attr.count;i++){
  const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i)
  const r=.95+.14*Math.sin(7*x+3*z)+.1*Math.cos(4*y+z)
  attr.setXYZ(i,x*r,Math.sign(y)*Math.pow(Math.abs(y),.72)*r,z*r)
 }
 cobble.computeVertexNormals()
 // The shared bank mesh also covers the terrace at aerial distances.
 if(!shang)for(const r of water)for(let j=0;j<r.length;j++){
  const a=r[j],b=r[(j+1)%r.length]
  if(seam16(a,b))continue
  const [x,z]=local(h,...mXY(a)),[u,v]=local(h,...mXY(b))
  const L=Math.hypot(u-x,v-z),angle=Math.atan2(z-v,u-x)
  for(let d=0;d<L;){
   const l=Math.min(L-d,(.65+rand()*.84)*(island?1.7:1)),t=(d+l/2)/L
   d+=l
   const X=x+(u-x)*t,Z=z+(v-z)*t
   if(Math.abs(X)>(island?101:48)||Z< (island?-60:-23)||Z>(island?70:51))continue
   if(island&&Math.abs(X-(Z<0?rearX:0))<(Z<0?3.25:4.15))continue
   const f=.45+.47*Math.sin(X*.74+Z*.29),o=f*(rand()-.5)
   if(island){
    const along=Math.abs(X-(Z<0?rearX:0)),opening=Z<0?3.25:4.15
    const reach=Math.min(l*.77,Math.max(.25,along-opening+.49))
    const swale=.5+.5*Math.cos(.52*X+.34*Z)
    rocks.add(bed,slate[j%6],X,-.165,Z,reach,.21+swale*.16,.44+f*.45,angle+.2*o)
    // Offset the water-side toe from the bank, keeping both quays clear.
    const side=Z<0?-1:1
    if(Math.abs(Z)>47&&Math.abs(X)<49){
     const u=X+.18*(rand()-.5),v=Z+side*(.35+.28*rand())
     rocks.add(bed,slate[(j+3)%6],u,-.234,v,.36+.26*rand(),.09+.11*rand(),.26+f*.25,angle-.18)
     if(swale>.47){
      reeds(X,Z-side*.22,.61+.35*rand())
      if(along>opening+1.5)bushes.bush(X,Z-side*.82,.34+.61*swale)
     }
     if(!compact)for(let n=0;n<6;n++){
      const r=.065+.15*rand()
      rocks.add(leaf,slate[n],X+(rand()-.5)*reach,-.208,v+side*.31*rand(),r,.74*r,r*.78,n)
     }
    }
   }else rocks.add(compact?leaf:cobble,slate[Math.floor(rand()*6)],X+.21*o,-.137,Z+.36*o,l*.86,.21+rand()*.19+f*.12,.37+f*.65,angle+o)
   if(!compact&&!island&&f>.26){
    const a=angle+Math.sin(d)*.8
    rocks.add(stone,slate[j%6],X+.51*Math.sin(a),-.17,Z+.51*Math.cos(a),l*.41,.12+f*.15,.24+f*.14,a)
   }
   if(rand()<.55+f*.33)tuft(X,Z,.45+f)
  }
 }
 // Dress the open flanks only. Leave the central axis, bridges and quays clear.
 if(!island)for(let s of [-1,1]){
  for(let j=0;j<18;j++){
   const x=s*((shang?6:10)+rand()*(shang?8:6)),z=shang?12+rand()*2:12+rand()*12
   bushes.bush(x,z,.58+rand()*1.07);tuft(x,z+.38,1)
  }
  if(shang)for(let j=0;j<9;j++){
   const x=s*(3.2+j*.65)
   tuft(x,14+rand(),.8)
  }
 }
 if(shang)for(let j=0;j<7;j++)for(let i=-2;i<=2;i++){
  rocks.box(['#aeaa96','#b6af9e','#a4a295'][(j+i+3)%3],i*.815,.008,14.5+j*.637,.807,.023,.627)
 }
 const evidence='<h1>'+h.name+' · 水岸</h1><span class="tag">推测生成 · 未核实具体位置</span><p>按现有图示水陆边界布置碎石、草丛与临岸过渡。石种、草木品种、铺装、岸线高程和驳岸做法尚缺原位测绘。水面倒影仅作光照演示。</p>'
 const bank=rocks.finish(),green=leaves.finish()
 green.material.side=T.DoubleSide
 weather39(bank,compact)
 green.add(bushes.finish())
 for(const o of [bank,green,...green.children]){
  o.userData.evidence28=evidence;o.userData.label28='水岸推演'
  o.castShadow=!compact
 }
 return {root,green}
}

export function banks39(scene,by,compact){
 const cache={}
 const [u,v]=mXY([846,1150])
 let margin
 return (p,plants)=>{
  let changed=false
  const near=p.y<180&&Math.hypot(p.x-u,p.z-v)<285
  if(!margin&&near){
   // Locate the two water bodies by interior probes, independent of array order.
   const rings=[[722,1161],[923,1220]].map(q=>water.find(r=>contains(...q,r)))
   margin=inlet39(rings,isLake,layerWaterY,compact,by('shang').hall)
   scene.add(margin.root);changed=true
  }
  if(margin){
   const m=margin.plants
   if(margin.root.visible!==near||m&&m.visible!==plants)changed=true
   margin.root.visible=near
   if(m)m.visible=plants
  }
  for(const key of ['peng','shang','feng']){
   const h=by(key).hall,d=Math.hypot(p.x-h.pos[0],p.z-h.pos[1])
   const visible=(key==='feng'&&p.mode==='island')||(d<(key==='feng'?136:123)&&p.y<115)
   if(!cache[key]&&visible){
    cache[key]=edge(h,compact);scene.add(cache[key].root);changed=true
   }
   if(!cache[key])continue
   const {root,green}=cache[key]
   if(root.visible!==visible||green.visible!==plants)changed=true
   root.visible=visible;green.visible=plants
  }
  return changed
 }
}

// Reflect from below the water plane. Sample in projected world coordinates,
// so a cached texture stays registered when animated ripples move.
export function reflection39(R,scene,cam,estate){
 const pond=estate.root.getObjectByName('水面与岛岸'),U=pond.material.uniforms
 const mirror=new T.PerspectiveCamera(),dir=new T.Vector3()
 let target,last=''
 return active=>{
  U.mirrorOn.value=active?1:0
  if(!active){last='';return}
  cam.updateMatrixWorld()
  const stamp=cam.matrixWorld.elements.join()+cam.projectionMatrix.elements.join()
  if(last===stamp&&!R.shadowMap.needsUpdate)return
  target??=new T.WebGLRenderTarget(768,448)
  mirror.position.copy(cam.position)
  mirror.position.y=2*layerWaterY-cam.position.y
  cam.getWorldDirection(dir);dir.y*=-1
  mirror.up.set(0,1,0);mirror.lookAt(dir.add(mirror.position))
  mirror.projectionMatrix.copy(cam.projectionMatrix)
  mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
  mirror.updateMatrixWorld()
  U.mirrorVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  const old=R.getRenderTarget(),visible=pond.visible
  try{
   pond.visible=false;R.setRenderTarget(target);R.render(scene,mirror)
   U.mirrorMap.value=target.texture;last=stamp
  }finally{R.setRenderTarget(old);pond.visible=visible}
 }
}
