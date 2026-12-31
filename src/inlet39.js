// The wet mask and walkable ground remain authoritative. This narrow visual
// margin starts on dry land and ends just below the existing water plane.
import * as T from 'three'
import {weather39} from './littoral39.js'
import {batch} from './woodHall.js'
import {shallows39} from './shallows39.js'
import {local,mXY,pixel} from './imperialPlan.js'
import {spans} from './parkPoints.js'
import {seam16} from './shore16.js'
const {sin,cos,hypot,PI}=Math
const evidence='<h1>后湖北岸与杏花春馆前水面</h1><span class="tag">推测生成 · 未核实具体位置</span><p>沿用项目底图的水陆轮廓，保留桥口和通行边界。上下天光月台前及沿岸的草坡、湿土、浅石、浮叶、花与草丛用于示意水陆过渡。</p><p>未取得同期水位、岸坡断面、石材或栽植记录。近水机位供观察，不代表历史游线。</p>'
const crossings=spans.filter(([u,v])=>u>654&&u<1086&&v>1020&&v<1270)
export function clearInlet39(u,v){
 return !crossings.some(([x,y,a,b,w])=>{
  const dx=a-x,dy=b-y,t=T.MathUtils.clamp(((u-x)*dx+(v-y)*dy)/(dx*dx+dy*dy),0,1)
  return hypot(u-x-dx*t,v-y-dy*t)<w+2.6
 })
}
export function inlet39(water,wet,level,lite,terrace){
 const root=new T.Group(),stone=batch(),herb=batch(),soil=batch()
 let seed=72891,bankSeed=9187
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rock=new T.IcosahedronGeometry(1,0)
 const fine=new T.IcosahedronGeometry(1,1)
 const dry=['#8c8673','#a49b85','#797761','#978a74','#736f64']
 const green=['#859445','#667534','#617039','#95a251','#667d42']
 function boulder(x,z,scale,angle,detailed=false){
  const vertices=(detailed&&scale>.4?fine:rock).attributes.position
  const c=dry[Math.floor(rand()*5)],w=scale*(.5+rand()*.39),h=scale*(.26+.33*rand())
  const base=level+.078*rand()
  for(let j=0;j<vertices.count;j+=3){
   const ids=[]
   for(let i=j;i<j+3;i++){
    const u=vertices.getX(i),v=vertices.getY(i),a=vertices.getZ(i)
    const r=1+.16*sin(8*u+3*a+angle)+v*.09,b=Math.sign(v)*Math.pow(Math.abs(v),.53)+.13*u
    ids.push(stone.point([x+(scale*u*cos(angle)-w*a*sin(angle))*r,base+b*h,z+(scale*u*sin(angle)+w*a*cos(angle))*r],c,.52+.45*v))
   }
   stone.face(...ids)
  }
 }
 function clump(x,z,h){
  const count=lite?6:13
  for(let i=0;i<count;i++){
   const a=i*2.4+h*3,dx=cos(a),dz=sin(a),len=h*(.43+.68*rand()),k=.12+.53*rand()
   const w=.019+.017*h,c=green[i%5]
   const pt=(u,v,t,l)=>herb.point([x+dx*u-dz*t*w,level+len*v,z+dz*u+dx*t*w],c,l)
   const s=.15*rand(),m=s+k*len*.24
   const l=pt(m,.6,-.84,.81),r=pt(m,.6,.84,.81)
   herb.face(pt(s,-.16,-1,.26),pt(s,-.16,1,.26),r,l)
   herb.face(l,r,pt(s+k*len,.96,0,1.1))
  }
 }
 function pad(x,z,r){
  if(!wet(...pixel(x,z)))return
  const c=green[Math.floor(5*rand())],rot=rand()*PI*2,y=level+.013+rand()*.023
  const center=herb.point([x,y,z],c,.41)
  let last
  for(let i=0;i<=9;i++){
   const t=rot+i*.64
   const p=herb.point([x+cos(t)*r,y+.036*(1+sin(2*t)),z+sin(t)*r*.83],c,.66+.24*rand())
   if(i)herb.face(center,p,last)
   last=p
  }
 }
 // Each segment tapers to the source vertex. No miter spikes at sharp turns.

 for(const [iRing,ring] of water.entries()){
  if(!ring)continue
  const small=iRing===0
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length]
   if(seam16(a,b)||Math.min(a[1],b[1])>1250)continue
   const [x,z]=mXY(a),[X,Z]=mXY(b),L=hypot(X-x,Z-z)
   if(L<.1)continue
   const dx=(X-x)/L,dz=(Z-z)/L,sgn=wet(...pixel((x+X)*.5-dz*.08,(z+Z)*.5+dx*.08))?1:-1
   const nx=-dz*sgn,nz=dx*sgn,angle=Math.atan2(dz,dx)
   const steps=Math.max(2,Math.ceil(L/(lite?1.36:.83)))
   let prev
   for(let j=0;j<=steps;j++){
    const t=j/steps,u=x+dx*L*t,v=z+dz*L*t,[U,V]=pixel(u,v)
    if(!clearInlet39(U,V)||V>1250){prev=null;continue}
    const taper=Math.min(1,L*t*.88,L*(1-t)*.88)
    const wave=.5+.26*cos(.82*u+.37*v)+.24*sin(.24*u-.46*v)
    const near=terrace&&!small&&U>800&&U<876&&V<1122
    const path=near&&Math.abs(local(terrace,u,v)[0])<2.65
    const w=.06+taper*(near&&!path ? .5+wave*1.25 : .18+wave*.8),offset=d=>[u+nx*d,v+nz*d]
    if(!wet(...pixel(...offset(.04)))||wet(...pixel(...offset(-.04)))){prev=null;continue}
    const pt=(d,y,c,k)=>soil.point([u+nx*d,y,v+nz*d],c,k)
    const row=[
     pt(-w*1.46,-.028,'#9aa364',.84),
     pt(-w*.51,path ? .004 : .025+.068*wave,'#778644',.92),
     pt(.025,.014,'#807548',.7),
     pt(w*.71,level+.047,'#756444',.55),
     pt(w,level-.083,'#564832',.45)
    ]
    if(prev)for(let n=0;n<4;n++)soil.face(prev[n],prev[n+1],row[n+1],row[n])
    prev=row
    if(taper<.3||path)continue
    const group=sin(.38*u-.14*v)+.55*sin(.7*v+.5*u)
    if(near){
     // Separate stream so adding the terrace does not move other banks.
     const saved=seed
     seed=bankSeed
     const rocky=group>-.19||rand()<.15
     if(rocky){
      boulder(...offset(w*.54),.49+.53*rand(),angle+.36*rand(),!lite)
      boulder(...offset(w+.29),.21+.32*rand(),angle-.48)
     }
     if(rocky){
      if(!lite)clump(...offset(-.58*w),.43+rand()*.39)
     }else{
      clump(...offset(.3*w),.65+rand()*.53)
      if(!lite)clump(...offset(.81*w),.48+rand()*.43)
     }
     bankSeed=seed
     seed=saved
     continue
    }
    if(group>.25||rand()<.1){
     boulder(...offset(w*.63),.35+.48*rand(),angle+.27*rand(),small)
     if(!lite||small)boulder(...offset(w+.18),.12+.25*rand(),angle-.35)
    }
    if(group<-.36||rand()<.15||small&&group<.12)clump(...offset(.16*w),.48+.58*rand())
    if(group<-.6&&small&&rand()<.52){
     for(let k=0;k<(lite?4:8);k++){
      const [A,B]=offset(w+rand()*1.94)
      const along=(rand()-.5)*2
      pad(A+dx*along,B+dz*along,.085+rand()*.18)
     }
    }
   }
  }
 }
 if(terrace)shallows39(terrace,herb,wet,level,lite)
 rock.dispose();fine.dispose()
 const ground=soil.finish(root,null,'北岸草坡与湿土'),rocks=stone.finish(root,null,'北岸散石'),plants=herb.finish(root,null,'岸草与浮叶')
 if(rocks&&typeof document!=='undefined'){
  weather39(rocks,lite)
  // Share the stone grain. Map in world space across all bank segments.
  const uv=ground.geometry.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2,uv.getY(i)*2)
  ground.material.map=rocks.material.map
 }
 for(const m of [ground,rocks,plants])if(m){
  m.castShadow=false
  m.userData.evidence28=evidence
 }
 return {root,plants}
}
