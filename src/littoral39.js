// Small display elements along the existing edges. No plan or height changes.
import * as T from 'three'
function field(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function canvas(size){
 const cv=document.createElement('canvas')
 cv.width=cv.height=size
 return [cv,cv.getContext('2d')]
}
function tex(cv){
 const t=new T.CanvasTexture(cv)
 t.colorSpace=T.SRGBColorSpace
 t.anisotropy=4
 return t
}
function twigs(compact){
 const [cv,c]=canvas(compact?256:512),rand=field(173)
 c.scale(cv.width/512,cv.height/512)
 c.lineCap='round'
 function branch(x,y,l,a,depth){
  const x1=x+l*Math.sin(a),y1=y-l*Math.cos(a)
  c.strokeStyle=depth>2?'#57422b':'#797039';c.lineWidth=1+depth*depth*.31
  c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke()
  if(depth>0){
   for(const s of [-1,1])branch(x1,y1,l*(.58+.22*rand()),a*.71+s*(.25+rand()*.69),depth-1)
  }
  if(depth<3)for(let j=0;j<8;j++){
   c.save()
   const t=rand()
   c.translate(x+(x1-x)*t,y+(y1-y)*t)
   c.rotate(a+(j%2?1:-1)*(.24+rand()*1.2))
   const r=12+rand()*15
   c.fillStyle='hsl('+(73+rand()*32)+' 33% '+(18+rand()*19+(420-y)*.055)+'%)'
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r*.51,-r*.33,-r*.23,-r*.78,0,-r)
   c.bezierCurveTo(r*.59,-r*.52,r*.32,-r*.19,0,0);c.fill()
   c.strokeStyle='#efe98c5e';c.lineWidth=1.1;c.beginPath();c.moveTo(0,0);c.lineTo(0,-r*.81);c.stroke()
   c.restore()
  }
 }
 for(let i=-3;i<=3;i++)branch(256+i*15,510,110+rand()*41,.31*i,4)
 return tex(cv)
}
export function bushes39(root,compact){
 const pos=[],uv=[],indices=[],color=[],rand=field(4837)
 function bush(x,z,f){
  const count=compact?3:6
  for(let i=0;i<count;i++){
   const a=i*2.399+rand()*.5,b=.35*f*rand(),u=x+b*Math.cos(a),v=z+b*Math.sin(a)
   const w=(.45+.38*rand())*f,d=w*Math.sin(a),l=w*Math.cos(a)
   const y=f*(.43+.34*rand()),base=pos.length/3
   pos.push(u-l,-.04,v-d,u+l,-.04,v+d,u+l,y,v+d,u-l,y,v-d)
   uv.push(0,0,1,0,1,1,0,1)
   indices.push(base,base+1,base+2,base,base+2,base+3)
   const t=.73+.32*rand()
   for(const q of [.34,.34,t,t])color.push(q,q,q*.93)
  }
 }
 function finish(){
  const geo=new T.BufferGeometry()
  for(const [key,a,n] of [['position',pos,3],['uv',uv,2],['color',color,3]])geo.setAttribute(key,new T.Float32BufferAttribute(a,n))
  geo.setIndex(indices);geo.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,map:twigs(compact),alphaTest:.34,vertexColors:true})
  const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;mesh.castShadow=!compact
  root.add(mesh);return mesh
 }
 return {bush,finish}
}

export function weather39(mesh,compact){
 const [cv,c]=canvas(compact?128:256),rand=field(899),n=cv.width
 c.fillStyle='#e7e5dc';c.fillRect(0,0,n,n)
 for(let k=5;k>=0;k--){
  const r=2**k
  for(let j=0;j<1.25*n*n/(r*r);j++){
   c.fillStyle=rand()>.52?'#372e1e20':'#ffffff54'
   c.fillRect(rand()*n,rand()*n,r*(1+.7*rand()),r*.8)
  }
 }
 const map=tex(cv)
 map.wrapS=map.wrapT=T.RepeatWrapping
 Object.assign(mesh.material,{map,roughness:.93})
 if(!compact)Object.assign(mesh.material,{bumpMap:map,bumpScale:.038})
 const {position:p,normal:v,color}=mesh.geometry.attributes
 const uv=new Float32Array(p.count*2)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
  uv[2*i]=.72*(Math.abs(v.getX(i))>.75?z:x)
  uv[2*i+1]=.72*(Math.abs(v.getY(i))>.55?z:y)
  const wet=T.MathUtils.smoothstep(y,-.23,.04)
  const moss=wet*Math.max(0,Math.sin(2.1*x+.8*z)*.33+.15*Math.sin(4*z))
  const level=(.3+.84*wet)*(.94+.09*Math.cos(x*3.31+z*2.5))
  color.setXYZ(i,color.getX(i)*level*(1-moss),color.getY(i)*level,color.getZ(i)*level*(1-.7*moss))
 }
 mesh.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
}
