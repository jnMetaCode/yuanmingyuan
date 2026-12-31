// Type study, not the original mechanism. The catalogue identifies a location
// at building scale, not a room, a placement, or measured dimensions.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {instrumentProof} from './passage39.js'

export function instrument39(g,low){
 const gold=0xc59851,bright=0xe6bf70,blue=0x19344b,ivory=0xe9dab4,ink=0x211912
 const n=low?20:40,parts=[[],[]],tmp=new T.Color(),z0=-25.35
 function add(geo,c,x,y,z){
  // Keep the plinth inside the 0.77-deep tabletop. Leave the globe spherical.
  if(y<1.75 && z===0)geo.scale(1,1,.71)
  geo.translate(x,y,z0+(y<1.75?z*.71:z))
  geo.deleteAttribute('uv')
  const rgb=new Float32Array(geo.attributes.position.count*3)
  tmp.setHex(c)
  for(let i=0;i<rgb.length;i+=3)tmp.toArray(rgb,i)
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  parts[Number(c===gold||c===bright)].push(geo)
 }
 function drum(c,y,r,h,top=r){add(new T.CylinderGeometry(top,r,h,n),c,0,y,0)}
 function hoop(c,r,t,x,y,z,rx=0,ry=0,rz=0){
  add(new T.TorusGeometry(r,t,low?5:8,n*2).rotateY(ry).rotateX(rx).rotateZ(rz),c,x,y,z)
 }
 function orb(c,x,y,z,r){add(new T.SphereGeometry(r,n,n/2),c,x,y,z)}
 for(const [y,r,h,c] of [[1.024,.51,.074,blue],[1.077,.488,.037,gold],[1.36,.42,.54,blue],[1.63,.46,.047,bright],[1.678,.475,.047,blue],[1.716,.49,.03,gold]])drum(c,y,r,h)
 // Stationary enamel face, with raised minute marks and two hands.
 for(const [height,r] of [[1.036,.509],[1.107,.427],[1.593,.427],[1.683,.474]])
  hoop(gold,r,.007,0,height,0,Math.PI/2)
 const face=1.357
 add(new T.CylinderGeometry(.235,.235,.093,n*2).rotateX(Math.PI/2),ivory,0,face,.4)
 hoop(gold,.239,.026,0,face,.463)
 hoop(ink,.154,.0032,0,face,.47)
 for(let i=0;i<60;i++){
  const a=i*Math.PI/30,b=i%5===0,r=b?.187:.201
  add(new T.BoxGeometry(b?.012:.004,b?.046:.014,.006).rotateZ(-a),ink,r*Math.sin(a),face+r*Math.cos(a),.472)
 }
 for(const [a,r] of [[-1.08,.065],[.86,.088]])add(new T.BoxGeometry(.013,2*r,.008).rotateZ(-a),blue,r*Math.sin(a),face+r*Math.cos(a),.484)
 orb(gold,0,face,.493,.021)
 for(let i=0;i<10;i++){
  const a=(i+.5)*Math.PI/5
  if(Math.cos(a)>.85)continue
  for(const [y,h,r] of [[1.36,.46,.024],[1.132,.057,.043],[1.574,.063,.042]])
   add(new T.CylinderGeometry(r,r,h,10),gold,.427*Math.sin(a),y,.427*Math.cos(a))
 }
 drum(gold,1.87,.091,.29,.043)
 drum(blue,1.805,.18,.12,.062)
 const y=2.15
 // Three spokes in the inclined orbital plane support the outer rings.
 function brace(a,b,r){
  const delta=b.clone().sub(a),m=a.clone().lerp(b,.5)
  const bar=new T.CylinderGeometry(r,r,delta.length(),8)
  bar.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()))
  add(bar,gold,m.x,m.y,m.z)
 }
 const center=new T.Vector3(0,y,0)
 for(const a of [.33,2.82,5.24]){
  const dir=new T.Vector3(Math.cos(a),Math.sin(a)*Math.sin(.36),Math.sin(a)*Math.cos(.36))
  brace(center,center.clone().addScaledVector(dir,.688),.007)
 }
 for(const s of [-1,1]){
  const end=new T.Vector3(.336*Math.sin(.39)*s*Math.cos(.16),y+.336*Math.cos(.39)*s*Math.cos(.16),s*.336*Math.sin(.16))
  brace(center,end,.012)
  orb(gold,end.x,end.y,end.z,.024)
 }
 for(let i=0;i<36;i++){
  const a=i*Math.PI/18
  const tick=new T.BoxGeometry(.008,i%3?.016:.03,.008)
  tick.translate(0,.323,0).rotateZ(-a).rotateX(.16).rotateZ(-.39)
  add(tick,bright,0,y,0)
 }
 orb(blue,0,y,0,.244)
 for(let i=-2;i<=2;i++){
  const v=i*.079
  hoop(gold,Math.sqrt(.244**2-v*v),.003,0,y+v,0,Math.PI/2)
 }
 for(let i=0;i<6;i++)hoop(gold,.244,.003,0,y,0,0,i*Math.PI/6)
 hoop(bright,.336,.012,0,y,0,.16,0,-.39)
 hoop(gold,.378,.009,0,y,0,1.13,0,.43)
 for(const [r,a,b] of [[.46,.33,.052],[.577,2.82,.074],[.688,5.24,.039]]){
  const tilt=.36
  hoop(gold,r,.006,0,y,0,Math.PI/2-tilt)
  orb(bright,r*Math.cos(a),y+r*Math.sin(a)*Math.sin(tilt),r*Math.sin(a)*Math.cos(tilt),b)
 }
 for(const [i,list] of parts.entries()){
  const mesh=new T.Mesh(mergeGeometries(list),new T.MeshStandardMaterial({vertexColors:true,roughness:i?.33:.48,metalness:i?.55:.05}))
  mesh.castShadow=mesh.receiveShadow=true
  mesh.userData.evidence28=instrumentProof
  mesh.userData.label28='远瀛观 · 天文大表类型示意'
  g.add(mesh)
  list.forEach(o=>o.dispose())
 }
}
