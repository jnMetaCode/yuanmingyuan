import {paper34,frame34,plane34,lime34} from './surface34.js'
// Reusable study models. Every length, colour and profile not tied to a
// document in the per-building record is a display parameter, not a survey.
import * as T from 'three'
import {finish32,roomFinish32} from './craft32.js'
import {batch,roof} from './woodHall.js'
import {keyHall,local,world} from './imperialPlan.js'
const H=keyHall('feng')
export const frame31=e=>({pos:world(H,e.x,e.z),rad:H.rad+(e.rot||0)*Math.PI/180})
export const point31=(e,x,y,z)=>{const [u,v]=world(frame31(e),x,z);return [u,y,v]}
export const uv31=(e,x,z)=>local(e.frame||frame31(e),x,z)
export const zone31=p=>p.mode==='island'||Math.abs(p.x-H.pos[0])<241&&Math.abs(p.z-H.pos[1])<223&&p.y<420
const stepWidth=e=>Math.min(2.15,e.w/e.n*.5+.12)
const risers=e=>Math.max(2,Math.ceil(e.base/.162))
export function deck31(e,x,z){
 const [u,v]=uv31(e,x,z),a=Math.abs(u),b=Math.abs(v)-e.d/2
 if(a<=e.w/2+.58&&b<=.58)return e.base
 if(b<=1.78&&a<=stepWidth(e)&&!(v<0&&e.through===false)){
  const n=risers(e);return Math.max(0,(n-Math.ceil((b-.58)*n/1.2))*e.base/n)
 }
 return 0
}
export function wall31(e,x,z){
 const [a,b]=uv31(e,x,z),w=e.w/2,d=e.d/2,u=Math.abs(a),v=Math.abs(b),m=e.w/e.n
 if(u>w+.42||v>d+.42)return false
 if(!e.open){
  if(Math.abs(u-w)<.31)return true
  if(Math.abs(v-d)<.31&&(b<0&&e.through===false||u>m*.5-.34))return true
 }
 return Math.hypot(v-d,Math.abs(((a+w+1.5*m)%m)-.5*m))<.36
}
const ochre=0xc7954c,cedar=0x823629,dark=0x50241e,jade=0x386458,lapis=0x314f58
function canopy(B,e,hi){
 const y=e.h+e.base+.39,w=e.w/2,d=e.d/2,S=e.roof
 const proxy={key:'wing',d,deep:e.d}
 if(S==='平顶'){
  B.box(0x747268,0,y,0,e.w+1.35,.36,e.d+1.35)
  for(const s of [-1,1]){B.box(0x595754,0,y+.21,(d+.58)*s,e.w+1.35,.28,.18);B.box(0x595754,(w+.58)*s,y+.21,0,.18,.28,e.d+1.35)}
 }else if(S==='三卷'){
  const L=(e.d+2)/3
  for(const i of [-1,0,1])roof(B,proxy,y,w+.7,L/2,L*.226,i*L,'straight',hi)
  for(const s of [-1,1])B.box(0x495052,0,y+.04,s*L/2,e.w+1.46,.095,.16)
 }else if(S==='攒尖'){
  const n=hi?68:16,ny=hi?15:7
  for(let s=0;s<4;s++){
   const P=(i,k)=>{
    const a=i/n*2-1,t=k/ny,f=1-t
    return [(w+.94)*f*[a,1,-a,-1][s],y+(Math.min(w,d)*.61+1.08)*t*(.56+.44*t)+.38*a**4*f**3+(hi&&i%2?.044*f:0),(d+.94)*f*[1,-a,-1,a][s]]
   }
   for(let j=0;j<ny;j++){
    B.bar(0x505859,P(0,j),P(0,j+1),.092,7)
    for(let i=0;i<n;i++)B.quad(0x626a6b,P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1))
   }
   const top=P(0,ny)
   if(s===0)B.pole(0x887047,0,0,top[1]-.05,.2,.056,.48,12)
  }
 }else roof(B,proxy,y,w+(S==='硬山'?.34:.96),d+1,Math.min(4,.31*e.d+.52),0,S==='硬山'?'hard':S==='卷棚'?'straight':'sharp',hi)
}
export function wing31(e,hi){
 const g=new T.Group(),f=frame31(e)
 g.position.set(f.pos[0],0,f.pos[1]);g.rotation.y=-f.rad
 g.name=e.name+' · '+(hi?'近观':'远观')
 const A=batch(),B=batch(true),R=batch(),base=e.base,w=e.w/2,d=e.d/2,m=e.w/e.n,h=e.h,Y=h+base
 const finish=(M,s='')=>{
  const o=M.finish(g,null,e.name+s)
  if(!o)return
  o.userData.id30=e.id+s
  if(hi&&s==='W'){finish32(o,'wood',false);frame34(o,e)}
  if(s==='R'){o.userData.top34=true;plane34(o,e)}
  if(hi&&!s)roomFinish32(o,e)
 }
 const stone=0xa69c88
 A.box(0x766e60,0,base*.47,0,e.w+1.08,base*.94,e.d+1.08)
 A.box(stone,0,base-.067,0,e.w+1.16,.132,e.d+1.16)
 if(hi){
  const nx=Math.ceil((e.w+1.1)/.83),nz=Math.ceil((e.d+1.1)/.83),l=(e.w+1.11)/nx,q=(e.d+1.11)/nz
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const a=(i-nx/2+.5)*l,b=(j-nz/2+.5)*q,k=.85+.046*Math.cos(173*i+47*j)
   const r=l/2-.006,t=q/2-.006
   A.quad(Math.abs(a)>w||Math.abs(b)>d?0xb7ab97:0x807e75,[a-r,base,b-t],[a-r,base,b+t],[a+r,base,b+t],[a+r,base,b-t],k)
  }
 }
 for(const s of [1,-1]){
  const z=s*d
  if(s===1||e.through!==false){
   const n=risers(e),L=stepWidth(e)
   for(let i=1;i<n;i++){
    const y=base*i/n,b=s*(d+1.78-(i+.5)*1.2/n)
    A.box(0x918879,0,y/2,b,2*L,y,1.2/n)
    A.box(0xb7ad9b,0,y-.026,b,2*L+.02,.052,1.2/n+.028)
   }
  }
  if(!e.open){
   A.box(0xc0b69e,w*s,base+h/2,0,.225,h,e.d)
   A.box(0x79766c,w*s,base+.3,0,.27,.6,e.d)
   A.box(0x63594d,w*s,Y-.19,0,.286,.39,e.d)
   if(hi){
    // A thin interior face gives the side wall a smooth progression between
    // window bays and the shadow below the ceiling. No extra door openings.
    const X=(w-.116)*s,nz=Math.ceil(e.d/.84),keys=[.59,.69,.99,h*.55,h-.79,h-.35]
    for(let iy=1;iy<keys.length;iy++)for(let j=0;j<nz;j++){
     const point=(i,k)=>[X,base+keys[k],s*(e.d*i/nz-d)]
     const at=(i,k)=>{const p=point(i,k);return A.point(p,0xb8ac91,lime34(X,keys[k],p[2],h,d))}
     A.face(at(j,iy-1),at(j+1,iy-1),at(j+1,iy),at(j,iy))
    }
   }
   if(hi)for(let j=1;j<5;j++)A.box(0x999385,w*s,base+j*.112,0,.275,.008,e.d)
  }
  A.box(lapis,0,Y-.25,z,e.w+.36,.51,.31)
  A.box(cedar,0,Y-.56,z,e.w+.26,.146,.225)
  for(const j of [-.46,-.06])A.box(ochre,0,Y+j,z,e.w+.34,.029,.334)
  for(let i=0;i<=e.n;i++){
   const x=i*m-w
   B.pole(0x938678,x,z,base,.25,.22,.185,hi?18:8)
   B.pole(cedar,x,z,base+.18,.157,.137,h-.62,hi?18:8,.75,1.02)
   B.box(jade,x,Y-.57,z,.56,.157,.44)
   B.box(ochre,x,Y-.654,z,.42,.027,.36)
   if(hi){
    B.pole(0xbaac96,x,z,base+.148,.212,.203,.07,18)
    for(const j of [-1,1])B.bar(jade,[x,Y-.94,z],[x+j*.48,Y-.56,z],.065,8)
    B.box(cedar,x,Y-.741,z,.308,.136,.31)
   }
   if(i===e.n)continue
   const u=x+m*.5
   if(hi){
    A.box(jade,u,Y-.26,z,m*.71,.27,.319)
    for(const j of [-1,1]){
     A.box(ochre,u+j*m*.342,Y-.26,z,.026,.25,.328)
     for(const end of [-1,1])A.bar(ochre,[u,Y-.26+j*.102,z+s*.164],[u+end*.22,Y-.26,z+s*.164],.014,5)
    }
   }
   if(e.open||i===(e.n-1)/2&&(s>0||e.through!==false))continue
   const bottom=base+.78,top=Y-.64,hh=top-bottom,ww=m-.19
   B.box(dark,u,base+.406,z,ww,.812,.158)
   const leaves=Math.max(2,Math.round(ww/.8))
   if(hi)paper34(B,u,z,bottom,ww,hh,leaves)
   else B.box(0xb6a182,u,bottom+hh*.5,z,ww,hh,.044)
   for(const yy of [base+.12,bottom,top])B.box(cedar,u,yy,z,ww,.111,.197)
   for(let j=0;j<=leaves;j++){
    const a=u-ww*.5+ww*j/leaves
    B.box(cedar,a,base+(h-.59)/2,z,.074,h-.59,.149)
    if(hi&&j<leaves){
     const W=ww/leaves,mid=a+W/2
     B.box(0x833c27,mid,base+.442,z,W-.103,.477,.166)
     B.box(0x64261a,mid,base+.442,z,W-.19,.39,.173)
     for(let k=1;k<=3;k++)B.box(dark,a+k*W/4,bottom+hh/2,z,.026,hh,.077)
     for(const height of [.16,.86])B.box(cedar,mid,bottom+hh*height,z,W,.055,.091)
    }
   }
   for(let j=1;j<(hi?10:5);j++)B.box(dark,u,bottom+hh*j/(hi?10:5),z,ww,.025,.075)
  }
 }
 // Visible secondary beams and exposed framing, with a single level floor
 // below the adjoining roofs. No unsupported guessed historical inscriptions.
 for(let i=0;i<=e.n;i++){
  const x=i*m-w
  B.box(jade,x,Y-.07,0,.233,.36,e.d+.55)
  if(hi)B.box(0x997342,x,Y-.232,0,.25,.031,e.d-.35)
 }
 const tiers=e.roof==='三卷'?3:1,L=e.d/tiers
 for(let j=0;j<tiers;j++){
  const z=(j+.5)*L-d
  B.box(0x805440,0,Y+.082,z,e.w,.085,L)
  const count=Math.ceil(L/(hi?.4:1.45))
  for(let k=0;k<count;k++)B.box(dark,0,Y+.017,z+L*((k+.5)/count-.5),e.w,.112,.068)
  if(j)B.box(cedar,0,Y-.197,z-L/2,e.w,.395,.26)
 }
 finish(A);finish(B,'W');canopy(R,e,hi);finish(R,'R')
 return g
}
