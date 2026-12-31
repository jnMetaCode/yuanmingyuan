// Display study. All graphics and profiles are procedural, with no attribution
// to an original object. Geometry and texture coordinates are in room space.
import * as T from 'three'

function painted(size,draw){
 const tile=document.createElement('canvas')
 tile.width=tile.height=size
 const c=tile.getContext('2d')
 c.scale(size/512,size/512)
 let seed=3914
 draw(c,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
 const map=new T.CanvasTexture(tile)
 map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 return map
}
function grain(c,r){
 c.fillStyle='#ebd6bd';c.fillRect(0,0,512,512)
 for(let j=0;j<1300;j++){
  const y=r()*512
  c.lineWidth=.22+r()*.95
  c.strokeStyle=r()<.53?'#68310d35':'#fffadc69'
  for(const offset of [-512,0,512]){
   c.beginPath()
   for(let x=0;x<=512;x+=4){
    const u=x*Math.PI/256
    c.lineTo(x,y+offset+3*Math.sin(u+y*.09)+2*Math.cos(3*u+y*.02)+1.6*Math.sin(2*u+y*.26)+.55*Math.sin(7*u+y*.35))
   }
   c.stroke()
  }
 }
}
// Project grain along each dominant face plane. Reuse the room
// mesh material so no new draw calls are needed per panel.
export function timber39(o,map){
 const g=o.geometry,{position:p,normal:n}=g.attributes
 const uv=new Float32Array(2*p.count)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const vertical=Math.abs(n.getY(i))>.6
  uv[2*i]=Math.abs(n.getX(i))>.7?z:x
  uv[2*i+1]=vertical?z:y
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 Object.assign(o.material,{map,roughness:.44,bumpMap:map,bumpScale:.016})
 o.material.needsUpdate=true
}
function floral(c,r){
 c.fillStyle='#e7eddb';c.fillRect(0,0,512,512)
 for(const y of [48,65,94,154,160,378,387,438,463]){
  c.fillStyle='#1d476a';c.fillRect(0,y,512,y%2?4:8)
 }
 for(let i=0;i<8;i++){
  c.save();c.translate(32+64*i,265+(i%2?31:-31))
  c.strokeStyle='#254c75';c.lineWidth=4
  c.beginPath();c.moveTo(-32,0);c.bezierCurveTo(-8,86,7,-86,32,0);c.stroke()
  for(let s of [-1,1]){
   c.fillStyle='#476f88'
   for(let k=0;k<3;k++){
    c.beginPath();c.ellipse(s*(k*6+5),s*(39+9*k),5,15,s*.65,0,7);c.fill()
   }
  }
  for(let j=0;j<8;j++){
   c.rotate(Math.PI/4);c.fillStyle=j%2?'#164774':'#426d8e'
   c.beginPath();c.ellipse(0,15,5,12,0,0,7);c.fill()
  }
  c.restore()
 }
 for(let j=0;j<4000;j++){c.fillStyle='#81552b22';c.fillRect(r()*512,r()*512,1,1)}
}
export function workshop39(g,b,low,main){
 const wood=painted(low?256:512,grain)
 const {box,add}=b
 const shade='#442116',edge='#af6a39',gold='#d6a455'
 function curl(path,r,color=gold){
  const curve=new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v)))
  add(new T.TubeGeometry(curve,low?9:17,r,low?4:6),color,0,0,0,1,1,1)
 }
 function apron(x,z,w){
  const a=w/2-.17
  for(const s of [-1,1]){
   const q=t=>x+s*(a-t)
   // Curved spandrel fastened between apron and front leg.
   const points=[[0,.45],[.018,.49],[.11,.525],[.14,.61],[.29,.674],[.40,.72],[.48,.737]]
   const arc=(p,y)=>points.map(([u,h])=>[q(u),h+y,z+p])
   curl(arc(.25,0),.037,shade);curl(arc(.287,0),.008,edge)
   curl([[.04,.54],[.049,.683],[.13,.707],[.196,.66],[.164,.604],[.11,.615],[.12,.65]].map(([u,y])=>[q(u),y,z+.27]),.017,edge)
   for(const y of [.103,.688,.721])add(new T.CylinderGeometry(.067,.069,.014,16),edge,q(0),y,z+.259,1,1,1)
  }
  box(shade,x,.723,z+.26,2*a,.056,.089)
  box(edge,x,.742,z+.31,2*a,.016,.018)
  for(let t=-2;t<=2;t++){
   const u=x+w*.17*t
   for(let s of [-1,1])box(edge,u,.825+s*.041,z+.32,w*.133,.008,.011)
   const loop=new T.TorusGeometry(.022,.004,5,14)
   add(loop,gold,u,.801,z+.348,1,1,1)
  }
 }
 function shelf(r){
  const z=r.z+.294
  for(const s of [-1,1]){
   const a=r.x+s*(r.len*.5-.044)
   box(shade,a,1.586,z,.067,3.13,.028)
   box(edge,a,1.586,z+.016,.02,3.09,.012)
   for(let j=1;j<=6;j++){
    const y=.145+j*2.9/6
    box(shade,a-.057*s,y-.071,z,.021,.124,.026)
    box(shade,a-.118*s,y-.107,z,.114,.023,.027)
    box(edge,a-.169*s,y-.08,z,.017,.068,.021)
   }
  }
  for(let j=0;j<=6;j++)box(edge,r.x,.145+j*2.9/6,z,r.len-.091,.015,.018)
 }
 let glaze
 function jar(vase,x,y,z,f){
  glaze??=new T.MeshStandardMaterial({map:painted(low?256:512,floral),roughness:.225,envMapIntensity:1.35})
  if(!vase.userData.mapped){
   const {position:p,uv}=vase.attributes
   for(let i=0;i<p.count;i++)uv.setY(i,p.getY(i)/.745)
   vase.userData.mapped=true
  }
  const m=new T.Mesh(vase,glaze);m.position.set(x,y,z);m.scale.setScalar(f)
  m.castShadow=m.receiveShadow=true;g.add(m)
 }
 // Soft light patch on the floor from an assumed opening. Fade at edges
 // and break up the light using the projected muntins. No measured lux.
 const patch=painted(low?128:512,c=>{
  const ramp=c.createLinearGradient(0,0,0,512)
  ramp.addColorStop(0,'#ffda9800');ramp.addColorStop(.55,'#ffe7aeaa');ramp.addColorStop(1,'#fff9d900')
  c.fillStyle=ramp;c.setTransform(low?.25:1,0,low?-.0475:-.19,low?.25:1,low?12:48,0)
  for(let i=0;i<7;i++)for(let j=0;j<9;j++)c.fillRect(64+i*55,12+j*55,49,49)
 })
 const light=new T.MeshBasicMaterial({map:patch,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:main?.19:.24})
 for(const side of [-1,1]){
  const o=new T.Mesh(new T.PlaneGeometry(main?6.2:4,main?6.9:6.1),light)
  o.rotation.x=-Math.PI/2;o.position.set(side*(main?6.4:3.87),main?.029:.006,main?2:-21.36)
  o.raycast=()=>{};g.add(o)
 }
 return {jar,shelf,apron,wood}
}
