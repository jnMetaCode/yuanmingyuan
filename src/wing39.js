import * as T from 'three'
import {crossZ,halfOpening,passageProof} from './passage39.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Restrict cuts to the three identified wall batches. Keep face numbers for
// the evidence picker. The cut remnants are internal planar faces only.
function reveal(mesh,expected){
 const geo=mesh.geometry,q=geo.index,p=geo.attributes.position
 const cut=[],positions=[]
 const point=i=>new T.Vector3().fromBufferAttribute(p,q.getX(i))
 function half(poly,axis,bound,side){
  const result=[]
  for(let j=0;j<poly.length;j++){
   const a=poly[j],b=poly[(j+1)%poly.length]
   if((a[axis]-bound)*side>=0)result.push(a)
   if((a[axis]-bound)*(b[axis]-bound)<0)
    result.push(a.clone().lerp(b,(bound-a[axis])/(b[axis]-a[axis])))
  }
  return result
 }
 function retain(poly){
  for(let j=2;j<poly.length;j++)for(const v of [poly[0],poly[j-1],poly[j]])positions.push(v.x,v.y,v.z)
 }
 for(let i=0;i<q.count;i+=3){
  const a=q.getX(i)
  if(Math.abs(p.getX(a))<5.85||Math.abs(p.getX(a))>8.42)continue
  const tri=[point(i),point(i+1),point(i+2)]
  if(!tri.every(v=>Math.abs(v.x)>=5.85&&Math.abs(v.x)<=8.42&&v.y>=4.19))continue
  if(!tri.some(v=>v.y>4.22)||!tri.some(v=>v.y<7.95)||!tri.some(v=>v.z<crossZ-halfOpening)||!tri.some(v=>v.z>crossZ+halfOpening))continue
  cut.push(i)
  let inner=tri
  for(const [axis,bound,side] of [['z',crossZ-halfOpening,-1],['z',crossZ+halfOpening,1],['y',7.95,1]]){
   retain(half(inner,axis,bound,side))
   inner=half(inner,axis,bound,-side)
  }
 }
 if(cut.length!==expected)throw Error('侧墙版本不匹配 '+cut.length+'/'+expected)
 return ()=>{
  for(const i of cut)q.setXYZ(i,0,0,0)
  q.needsUpdate=true
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals()
  const m=mesh.material.clone()
  m.vertexColors=false
  if(mesh.geometry.attributes.position.count===22110)m.color.setHex(0x4c2921)
  if(m.map){
   const uv=[],p=g.attributes.position
   for(let i=0;i<p.count;i++)uv.push(p.getZ(i)/4.08,(p.getY(i)-4.2)/6)
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  return new T.Mesh(g,m)
 }
}

export function wing39(group,meshes,wood,wall,floor,pane,grain,sky){
 const stone=meshes.find(o=>o.geometry.attributes.position.count===385310)
 const cuts=[reveal(stone,48),reveal(wood,12),reveal(wall,8)]
 const root=new T.Group()
 root.name='远瀛观 · 两侧通行推演'
 for(const apply of cuts)root.add(apply())
 const sets=new Map()
 function solid(mat,x,y,z,w,h,d,angle=0){
  if(!sets.has(mat))sets.set(mat,[])
  const box=new T.BoxGeometry(w,h,d,mat===floor.material?44:mat===lime?10:1,mat===lime?12:1,mat===floor.material?56:mat===lime?12:1).rotateX(angle).translate(x,y+4.224,z)
  sets.get(mat).push(box)
 }
 const timber=0x532e25,bead=0x9a6438,edge=0xb5925b,paint=0x404f47
 const lime=wall.material,glass=pane.material,tile=floor.material
 for(const s of [-1,1]){
  const box=(m,x,y,z,...rest)=>solid(m,s*x,y,z+crossZ,...rest)
  // Flush passage through the inner lining, masonry and linking block.
  box(tile,9.354,-.013,0,6.292,.026,8.26)
  box(paint,9.32,4.57,0,6.4,.16,8.26)
  box(timber,7.28,3.82,0,2.65,.49,2.68)
  for(const t of [-1,1]){
   box(lime,7.25,1.86,t*1.26,2.54,3.72,.16)
   box(timber,7.25,.43,t*1.164,2.54,.86,.06)
   box(bead,7.25,.89,t*1.16,2.54,.06,.1)
   // Existing outer envelope terminates at |x|=13.15.
   box(lime,10.54,2.25,t*4.08,4.1,4.52,.16)
   box(timber,10.54,.48,t*3.94,4.1,.96,.15)
   box(bead,10.54,.98,t*3.9,4.1,.07,.16)
   box(timber,10.54,4.18,t*3.93,4.1,.22,.24)
  }
  // Let the cut skirting turn into the reveal. No paintings or text.
  for(const t of [-1,1]){
   box(bead,5.84,.9,t*2.68,.079,.069,2.72)
   box(timber,5.83,.08,t*2.68,.086,.16,2.72)
   box(timber,7.2,3.4,t*1.13,2.46,.13,.12)
   box(bead,7.2,3.32,t*1.13,2.46,.036,.14)
  }
  for(const x of [5.98,8.56]){
   for(const t of [-1,1]){
    box(timber,x,1.84,t*1.285,.34,3.68,.36)
    box(bead,x,1.84,t*1.125,.39,3.67,.066)
    box(edge,x,1.84,t*1.156,.4,3.67,.013)
    box(timber,x,.16,t*1.285,.46,.32,.42)
    for(const y of [.32,3.34,3.46])box(bead,x,y,t*1.285,.47,.078,.44)
   }
   box(timber,x,3.73,0,.46,.46,3.17)
   box(bead,x,3.54,0,.51,.07,3.19)
   box(edge,x,3.88,0,.51,.025,3.19)
  }
  box(lime,8.49,4.1,0,.14,1,8.1)
  for(const t of [-1,1]){
   box(lime,8.49,1.83,t*2.66,.14,3.66,2.84)
   box(timber,8.58,.47,t*2.66,.11,.94,2.84)
   box(bead,8.59,.96,t*2.66,.13,.06,2.84)
  }
  box(lime,12.55,2.28,0,.15,4.56,8.16)
  box(timber,12.4,.48,0,.15,.96,8.16)
  box(bead,12.38,.99,0,.24,.08,8.16)
  for(const z of [-3.74,0,3.74]){
   box(timber,10.53,4.3,z,4.1,.41,.26)
   box(bead,10.53,4.08,z,4.1,.04,.27)
   box(timber,12.32,2.14,z,.24,4.28,.26)
   for(const y of [.22,.92,3.9,4.04])box(bead,12.32,y,z,.29,.055,.33)
  }
  for(const t of [-1,1]){
   const z=t*1.87
   box(timber,12.36,2.45,z,.27,2.94,2.29)
   box(glass,12.2,2.46,z,.06,2.69,2.06)
   for(let j=-4;j<=4;j++)box(timber,12.14,2.46,z+j*.257,.06,2.72,j%4?.029:.073)
   for(let j=-4;j<=4;j++)box(timber,12.14,2.46+j*.336,z,.065,j%4?.03:.078,2.16)
   box(bead,12.19,1.057,z,.48,.094,2.34)
   box(timber,12.18,1.13,z,.32,.04,2.22)
   for(const u of [-1,1]){
    const a=z+u*.87
    for(const h of [.14,.82])box(bead,12.31,h,a,.04,.024,1.55)
    for(const k of [-1,1])box(bead,12.31,.48,a+k*.762,.04,.68,.022)
   }
  }
 }
 for(const [id,boxes] of sets){
  const g=mergeGeometries(boxes),p=g.attributes.position,uv=g.attributes.uv,n=g.attributes.normal
  for(const b of boxes)b.dispose()
  if(id!==glass)for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
   if(id===tile)uv.setXY(j,(Math.abs(x)-6.19)/12.416+.18,.5-(z-crossZ)/8.352)
   else {
    const along=Math.abs(n.getX(j))>.5?z:x
    if(id===lime)uv.setXY(j,along/4,(y-4.2)/5)
    else uv.setXY(j,along*.59,y*2.2)
   }
  }
  let m=id.isMaterial?id:new T.MeshStandardMaterial({color:id,roughness:.61})
  if(id===glass){
   m=m.clone();m.map=m.emissiveMap=sky;m.emissiveIntensity=.52
   m.color.setHex(0xfff8eb)
  }else if(id===timber||id===bead){m.map=grain;m.roughness=.49}
  if(id===tile||id===lime){
   // Diffuse wash at the two windows and contact darkening in the reveal.
   m=m.clone();m.vertexColors=true
   const colors=[]
   for(let j=0;j<p.count;j++){
    const x=Math.abs(p.getX(j)),z=Math.abs(p.getZ(j)-crossZ)
    const light=Math.exp(-(((x-11)/1.36)**2+((z-1.87)/1.09)**2))
    const y=p.getY(j)-4.224
    const contact=T.MathUtils.smoothstep(Math.min(4-z,12.36-x),0,.52)
    const wash=T.MathUtils.smoothstep(x,8,12)
    const gain=id===tile?(.51+.26*wash+.77*light)*(.58+.42*contact):
     (.54+.46*wash)*(.66+.34*T.MathUtils.smoothstep(Math.min(y-.85,4.24-y),0,.83))
    colors.push(gain*1.03,gain,gain*(.88+.15*wash))
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  }
  root.add(new T.Mesh(g,m))
 }
 for(const m of root.children){
  m.castShadow=m.receiveShadow=true
  m.userData.evidence28=passageProof;m.userData.label28=root.name
 }
 group.add(root)
}
