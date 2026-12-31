// V24 border.js, isolated to its three procedural planting batches. Keep
// the original coarse pads, feathered tip quads and UV seams together.
// No rock is remeshed, no pot or trunk is duplicated, and no photograph
// or measured historical planting position is implied.
import * as T from 'three'
import {mesh,rand} from './kit.js'
const {sin,cos,PI,sqrt,min,max}=Math,tau=2*PI

function texture(w,h,draw) {
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas'); c.width=w; c.height=h
  const p=c.getContext('2d'); if(!p)return null
  draw(p,rand(643))
  const t=new T.CanvasTexture(c)
  t.colorSpace=T.SRGBColorSpace
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.anisotropy=4
  return t
}
function greenery(g,R){
  const map=texture(256,256,(p,r)=>{
    const colors=['#192716','#2a3717','#344624','#485e2c','#465b22','#67793e','#7f9135','#849a50','#a3ad63']
    p.fillStyle=colors[1];p.fillRect(0,0,256,256)
    for(let i=0;i<4400;i++){
      const x=r()*256,y=r()*256
      p.fillStyle=colors[Math.floor((r()*.61+r()*.39)**1.25*8.99)]
      p.beginPath();p.ellipse(x,y,1.4+r()*5,.65+r()*2.24,r()*tau,0,tau);p.fill()
    }
  })
  // A tuft of fine, colour-varied needles growing along the stem.
  // Feathered tips take over at the silhouette of each pruning pad.
  const tips=texture(256,256,(p,r)=>{
    const colors=['#101610','#162216','#273317','#36481c','#4a5a24','#5e702d','#748940','#94a052','#a7b76d']
    p.lineCap='round'
    for(let i=0;i<64;i++){
      const a=(i/64-.5)*1.91,l=99+r()*123
      const x=128+(r()-.5)*38,y=241,dx=l*sin(a)*.59,dy=-l*cos(a)
      p.strokeStyle='#332d18';p.lineWidth=2.4
      p.beginPath();p.moveTo(x,y);p.quadraticCurveTo(x+dx*.8,y+dy*.3,x+dx,y+dy);p.stroke()
      for(let j=0;j<48;j++){
        const t=.21+.78*r(),u=x+dx*t+.5*dx*t*(1-t),v=y+dy*t-.37*dy*t*(t-1)
        const b=a*.65+(j%2?1:-1)*(.34+r()*1.14),len=8+24*r()*(1.3-t*.62)
        p.strokeStyle=colors[min(8,max(0,(r()*4.7+4.1*t-1.1+(r()<.08?1.64:0))|0))]
        p.lineWidth=1.86+2.03*r()
        p.beginPath();p.moveTo(u,v);p.lineTo(u+sin(b)*len,v-cos(b)*len);p.stroke()
      }
    }
  })
  const moss=new T.MeshStandardMaterial({map,vertexColors:true,roughness:1,name:'苔土'})
  const leaf=new T.MeshStandardMaterial({map,color:map?0xb4bf94:0x415428,side:T.DoubleSide,vertexColors:true})
  const sprout=new T.MeshStandardMaterial({map:tips,alphaTest:.38,vertexColors:true,side:T.DoubleSide,roughness:1})
  function pad(detail){
    const geo=new T.IcosahedronGeometry(1,detail)
    const uv=geo.attributes.uv,v=geo.attributes.position,shades=[]
    for(let i=0;i<v.count;i++){
      const a=v.getX(i),b=v.getY(i),c=v.getZ(i),f=1+sin(a*12+3*b)*sin(c*9+b*7)*.124
      v.setXYZ(i,a*f,b*f,c*f)
      const t=.69+.35*b
      shades.push(t,t,.94*t)
      uv.setXY(i,uv.getX(i)*2.4,uv.getY(i)*1.5)
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(shades,3))
    return geo
  }
  const inner=pad(1),outer=pad(0)
  function cloud(x,y,z,w,h,tier){
    const big=w>.65,scale=big?.39:.18
    mesh(g,leaf,inner,x,y,z,0,R()*tau,0).scale.set(w*.93,h*.87,w*.85)
    const pos=[],norm=[],uv=[],idx=[],shade=[]
    for(let j=0;j<tier;j++){
      const a=j*tau/tier,dx=w*(.66+.14*R())
      mesh(g,leaf,outer,x+dx*cos(a),y+(R()-.49)*h*.48,z+dx*sin(a),0,R()*tau,0)
        .scale.set(w*(.22+.14*R()),h*(.51+.28*R()),w*.35)
    }
    if(!tips)return
    const n=big?274:93
    for(let i=0;i<n;i++){
      const t=i*2.39996,b=(i/n)*1.41-.49,r=sqrt(1-b*b)*(1+.067*sin(4*t+1.1*z))
      const u=r*cos(t),v=r*sin(t),dx=w*u,dz=.88*w*v
      const wt=.5*(.84+R()*.51)*min(scale*1.22,w*.57)
      const ht=min(.68*h,wt*.96)
      const k=pos.length/3,a=t+1.57+(R()-.5)*1.28
      for(let m of [-1,1])for(let q of [-1,1]){
        pos.push(dx+.064*u*q+wt*m*cos(a),h*b+ht*q+.035*m*sin(3*t),dz+.064*v*q+wt*m*sin(a))
        norm.push(u,.54+b+.154*q,v)
        const d=(big?.88:1.09)*(.81+b*.23+.31*q+.13*sin(i*.38))
        shade.push(d*.94,d*1.063,d*.83);uv.push((m+1)*.5,(q+1)*.5)
      }
      idx.push(k,k+1,k+3,k+3,k+2,k)
    }
    const geo=new T.BufferGeometry()
    for(let [key,v,size] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',shade,3]])
      geo.setAttribute(key,new T.Float32BufferAttribute(v,size))
    geo.setIndex(idx)
    mesh(g,sprout,geo,x,y,z)
  }
  function pot(s,x,z,scale) {
    const p=new T.Group();g.add(p)
    p.position.set(s*x,0,z);p.scale.setScalar(scale)
    const loam=new T.PlaneGeometry(1.16,1.16,11,11)
    const pts=loam.attributes.position,tint=[]
    for(let i=0;i<pts.count;i++){
      const u=pts.getX(i),v=pts.getY(i),p=R(),r=Math.hypot(u,v)
      pts.setZ(i,max(0,.47-r)*.11+.009*p)
      const t=.13+.45*min(.74,r)+.21*p
      tint.push(t*.25,t*.247,t*.12)
    }
    loam.setAttribute('color',new T.Float32BufferAttribute(tint,3))
    loam.computeVertexNormals()
    mesh(p,moss,loam,0,.992,0,-PI*.5)
    for(let j=0;j<12;j++){
      const a=j*2.4,r=.13+R()*.38
      mesh(p,leaf,outer,r*cos(a),1+.045*(.53-r),r*sin(a),0,a,0).scale.set(.076+.04*R(),.02+.018*R(),.081)
    }
    // A clipped juniper has three shallow shelves with exposed wood
    // between the pads. The crown tapers to a short rounded point.
    for(let i=0;i<3;i++){
      const w=.54-.074*i,dx=s*(i%2?.064:-.029),y=1.395+.438*i
      cloud(s*x+dx*scale,y*scale,z,w*scale,(.119+.001*i)*scale,7-i)
    }
    cloud(s*(x+.018*scale),2.705*scale,z,.23*scale,.209*scale,6)
    cloud(s*(x+.027*scale),2.868*scale,z,.138*scale,.219*scale,4)
  }
  return {pot,cloud}
}

function make(){
  const g=new T.Group(),R=rand(176104)
  const {pot,cloud}=greenery(g,R)
  for(const s of [-1,1]){
    pot(s,8.28,12.19,.925)
    pot(s,8.55,7.87,.882)
    pot(s,8.55,5.36,.76)
    // Nineteen small stones consumed five draws each before the next
    // green pad. Advance the source stream without generating these rocks.
    for(let n=0;n<19*5;n++)R()
    cloud(s*10.73,1.53,8.63,1.27,1.24,9)
    cloud(s*11.34,1.76,9.42,.87,1.12,6)
    cloud(s*9.75,.76,4.44,.67,.78,6)
    cloud(s*11.31,.67,9.15,.67,.53,5)
  }
  g.updateMatrixWorld(true)
  return g
}

// Same transform convention and draw order as V24 world.js batch().
// Flatten by material before adding to the live scene. No per-frond draw.
function merge(parts){
 const size=parts.reduce((n,o)=>n+o.geometry.attributes.position.count,0)
 const count=parts.reduce((n,o)=>n+(o.geometry.index||o.geometry.attributes.position).count,0)
 const position=new Float32Array(3*size),normal=new Float32Array(3*size),color=new Float32Array(3*size),uv=new Float32Array(2*size)
 const indices=new Uint16Array(count),w=new T.Vector3(),m=new T.Matrix3()
 let base=0,k=0
 for(const obj of parts){
  const geo=obj.geometry,a=geo.attributes
  m.getNormalMatrix(obj.matrixWorld)
  for(let i=0;i<a.position.count;i++){
   w.fromBufferAttribute(a.position,i).applyMatrix4(obj.matrixWorld).toArray(position,(base+i)*3)
   w.fromBufferAttribute(a.normal,i).applyNormalMatrix(m).toArray(normal,(base+i)*3)
  }
  color.set(a.color.array,base*3)
  uv.set(a.uv.array,base*2)
  if(geo.index)for(const i of geo.index.array)indices[k++]=base+i
  else for(let i=0;i<a.position.count;i++)indices[k++]=base+i
  base+=a.position.count
 }
 const g=new T.BufferGeometry()
 for(const [key,array] of Object.entries({position,normal,color,uv}))
   g.setAttribute(key,new T.BufferAttribute(array,key==='uv'?2:3))
 g.setIndex(new T.BufferAttribute(indices,1))
 g.computeBoundingSphere()
 return g
}

export function edge26(group){
 const pool=group.getObjectByName('pool')
 if(!pool||pool.userData.edge26||typeof document==='undefined')return false
 // Match the existing water25 package exactly, including the vertex
 // count. Do not mutate unidentified future or Haiyantang pool batches.
 const requested=[[864,1452],[2885,2808],[845,3154]]
 const old=requested.map(([v,t])=>pool.children.find(o=>o.isMesh&&o.geometry.attributes.position.count===v&&o.geometry.index?.count===3*t&&o.material.vertexColors))
 if(!old.every(Boolean)||old[0].material.name!=='苔土')return false
 const src=make(),groups=[[],[],[]]
 src.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material
  groups[m.name==='苔土'?0:m.alphaTest>0?2:1].push(o)
 })
 if(!groups.every(p=>p.length&&p[0].material.map))return false
 const geometries=groups.map(merge)
 const labels=['苔土','修剪枝叶','枝梢叶片']
 for(let j=0;j<3;j++){
  const o=old[j],material=groups[j][0].material
  o.geometry.dispose()
  o.material.dispose()
  o.geometry=geometries[j]
  material.shadowSide=T.DoubleSide
  o.material=material
  o.name='大水法 · '+labels[j]+'示意'
  o.userData.edge26=true
  o.userData.skip24=true
  o.raycast=()=>{}
 }
 pool.userData.edge26=true
 return true
}
