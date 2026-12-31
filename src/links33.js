// Model-space surface studies only. The axes, names and platform dimensions
// come from the existing wing records. No measured path or planting is implied.
import * as T from 'three'
import {batch} from './woodHall.js'
import {westHalls31} from './west31.js'
import {eastHalls31} from './east31.js'

// Encode the slate courses in a single repeatable relief approximation.
// Lower strip of the texture is the narrow, shadowed eaves channel.
// Upper strip is the two-row transition to the existing paths.
let paving
function paving33(){
 if(paving)return paving
 const w=384,h=192,data=new Uint8ClampedArray(w*h*4)
 let seed=40842
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<w;i++)for(let j=0;j<h;j++){
  const v=j%96,t=i*2*Math.PI/w
  const grain=rand()-.5,wear=8*Math.sin(7*t+v*.11)+3*Math.cos(19*t+v*.65)+26*grain
  const channel=j<96
  const trim=channel?v>=69:v<12||v>=84
  const row=channel?0:v>=48?1:0
  const k=trim?96:64,l=(i+(row?32:0))%k
  const vertical=channel?Math.min(v,Math.abs(v-70),95-v):Math.min(v,Math.abs(v-12),Math.abs(v-48),Math.abs(v-84),95-v)
  let a=184+wear+15*Math.sin(91*Math.floor((i+(row?32:0))/k)+row*4.1+trim*21)
  if(channel){
   a*=.6+.38*Math.min(1,v/34)
   if(v>53&&v<69)a*=.65+.17*Math.sin(v*.4)
  }
  if(trim)a*=1.13
  if(Math.min(vertical,l,k-l)<1.3+grain*.72)a*=.56
  else if(l===2||vertical===2)a*=1.23
  else if(l===k-2)a*=.77
  if(rand()<.024)a*=.72
  data.set([a+3,a+1,a-2,255],4*(j*w+i))
 }
 paving=new T.DataTexture(new Uint8Array(data.buffer),w,h)
 paving.wrapS=T.RepeatWrapping;paving.magFilter=T.LinearFilter
 paving.minFilter=T.LinearMipmapLinearFilter;paving.generateMipmaps=true;paving.needsUpdate=true
 return paving
}

export function links33(group){
 const id=e=>e.id.startsWith('JD')?'JD26':['JX01','JX07'].includes(e.id)?'JX14':['JX02','JX03','JX04','JX05'].includes(e.id)?'JX15':'JX16'
 const sets=new Map()
 const by=k=>{if(!sets.has(k))sets.set(k,batch());return sets.get(k)}
 const warm=0xc1b6a2,slate=0xa7a091
 // Reverse winding for reflected and transposed rectangles. Accidental
 // downward-facing paving looks almost black in the software renderer.
 function band(B,P,l,r,v,V,base,top,edge=false,tone=1){
  if(r-l<.05||V-v<.05)return
  const n=Math.max(1,Math.ceil((r-l)/3.8)),cycles=Math.max(1,Math.round((r-l)/.62))/6
  const a=P(l,0,v),b=P(r,0,v),c=P(l,0,V)
  const flip=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])<0
  let prev
  for(let i=0;i<=n;i++){
   const t=i/n,u=l+(r-l)*t
   const q=tone*(.99+.056*Math.sin(u*2.29+v))
   const p=(x,y,s)=>B.point(P(u,y,x),edge?slate:warm,q,t*cycles,(edge?0:.5)+s)
   const next=[p(v,base,.011),p(V,top,.489)]
   if(i)flip?B.face(prev[0],next[0],next[1],prev[1]):B.face(prev[0],prev[1],next[1],next[0])
   prev=next
  }
 }
 for(const e of [...westHalls31,...eastHalls31]){
  const B=by(id(e)),a=e.w/2,b=e.d/2,L=Math.min(2.15,e.w/e.n*.5+.12)
  const P=(u,y,v)=>e.rot?[e.x-v,y,e.z+u]:[e.x+u,y,e.z+v]
  for(const s of [-1,1]){
   const along=(u,y,v)=>P(u,y,s*v)
   const end=(u,y,v)=>P(s*v,y,u)
   // The drip lines fall only on either side of the stair. Keep a
   // slight pitch, allowing the existing steps to meet a dry landing.
   band(B,along,-a-.56,-L,b+.54,b+1.48,.036,.019,true)
   band(B,along,L,a+.56,b+.54,b+1.48,.036,.019,true)
   band(B,end,-b-.53,b+.53,a+.54,a+1.17,.035,.018,true)
   const lower=b+1.78-1.2/Math.max(2,Math.ceil(e.base/.162))-.013
   band(B,along,-L,L,lower,b+2.16,.034,.026,false,.93)
  }
 }
 // Short joins remain at grade, below the original raised strips and
 // above the lawn. Endpoints are visual joins, not survey coordinates.
 function join(key,across,k,l,r,w,level){
  const P=(u,y,v)=>across?[u,y,k+v]:[k+v,y,u]
  band(by(key),P,l,r,-w,w,level,level)
 }
 const east=(...p)=>join('JD26',...p)
 const west=(...p)=>join('JX16',...p)
 // North and south service courts, eaves to eaves.
 east(true,-18.86,44.9,60.79,.74,.018)
 east(true,-18.86,63.21,83.72,.74,.018)
 east(false,80.2,-10.23,-5.37,.83,.021)
 east(true,-6.05,75.16,81.03,.69,.019)
 east(true,23,63.21,80.38,.96,.017)
 east(false,76.7,23.96,25.33,1.08,.021)
 east(false,44.4,24.21,25.37,1.06,.022)
 east(true,16.7,41.2,42.99,.93,.024)
 east(true,18.24,63.21,71.41,.73,.016)
 east(false,71.41,17.39,18.97,.86,.021)
 east(true,45.58,19.68,38.38,.70,.017)
 east(false,27.8,44.96,45.2,.95,.022)
 east(false,32.6,46.14,46.31,.95,.021)
 east(false,32.6,54.45,58.94,1.01,.017)
 east(true,34.78,35,60.79,.85,.019)
 east(true,34.78,63.21,84,.85,.019)
 east(false,44.4,32.68,33.94,1.02,.021)
 east(false,76.7,32.69,33.94,1.02,.021)
 east(false,26.6,-4.92,-4.24,.91,.021)
 west(false,-22.18,3.34,22.04,.95,.019)
 west(false,-22.03,-5.58,-3.84,.96,.022)
 west(false,-22.03,-17.89,-15.39,.96,.022)
 west(true,-18.75,-15.48,-13.48,.87,.029)
 west(true,31.67,-46.03,-24.27,.98,.02)
 west(false,-25.26,23.97,30.69,.99,.018)
 west(false,-25.26,32.65,38.03,.99,.019)
 // Cross the front of the 慎德堂 approach and join the flanking galleries.
 for(const [a,b] of [[-61.68,-48.97],[-46.03,-33.32]])join('JX14',true,-1.47,a,b,.86,.017)
 join('JX15',true,-16.6,-90.81,-88.92,.74,.016)
 join('JX15',true,-20.58,-91.55,-78.71,.69,.018)
 join('JX15',false,-90.81,-19.89,-17.34,.74,.019)
 join('JX15',false,-90.81,-15.86,-11.83,.74,.019)
 join('JX15',true,-11.12,-91.55,-78.71,.71,.02)
 // Cross the unpaved space between the three rear gate sills and
 // the side margins of the central flags. Keep the sill itself exposed.
 join('JW14',true,-18.75,-12.66,-10.07,.91,.027)
 join('JW15',true,-22.5,10.07,12.66,.94,.027)
 join('JW16',true,-7.1,10.07,12.66,.89,.027)
 join('JW16',true,-7.1,13.54,15.11,.84,.027)
 join('JW15',true,-22.5,13.54,15.76,.94,.027)
 join('JW15',false,14.8,-21.56,-8.27,.91,.024)
 const mat=new T.MeshStandardMaterial({map:paving33(),name:'阶前衔接与檐下散水 · 推测生成',vertexColors:true,side:T.DoubleSide,roughness:.92})
 for(const [key,B] of sets){
  const m=B.finish(group,mat,mat.name)
  m.userData.id30=key;m.castShadow=false
 }
}
