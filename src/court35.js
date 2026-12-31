// V35. Surface studies in the existing local frame. Nothing in this file
// denotes a recovered plant species, stone sample, soil depth or joint width.
import {sample33} from './samples33.js'

const {sin,cos,min,max,abs,PI}=Math,TAU=2*PI
const rng=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)

// Take greyscale detail from the *generic* plaster sample. Two periodic
// projections use the old 192-pixel maps, no extra texture or shader.
export function mineralStudy35(n){
 const {w,bytes}=sample33('mineral')
 const px=(x,y)=>bytes[4*((x&(w-1))+w*(y&(w-1)))]-225
 function tap(x,y){
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
  return (1-v)*((1-u)*px(i,j)+u*px(i+1,j))+v*((1-u)*px(i,j+1)+u*px(i+1,j+1))
 }
 return (i,j)=>{
  const x=i*w/n,y=j*w/n
  return tap(x,y)+.63*tap(x+y+18,y-x+47)
 }
}

// The ground is drawn at y=0. Fade into it in two irregular bands under
// each existing wall run. Endpoints are inset so the gates stay clear.
// Use the wall mesh for picking, not an unrelated vegetation card.
export function wallFoot35(B,alongZ,k,l,r,radius,low){
 const len=r-l
 if(len<1.75)return
 const n=Math.ceil(len/(low?1.92:1.12)),rand=rng(Math.round(72*k+156*l))
 for(const s of [-1,1]){
  let prev
  for(let j=0;j<=n;j++){
   const u=l+.22+(len-.44)*j/n
   const taper=min(1,1.6*j/n*4,1.6*(n-j)/n*4)
   const width=.044+taper*(.19+.17*rand()+.065*sin(u*1.15+k))
   const at=(v,y,c,q)=>{
    const d=k+s*(radius+v)
    return B.point(alongZ?[d,y,u]:[u,y,d],c,q)
   }
   const tone=.81+.36*rand()
   const now=[at(-.012,.019,0x443e31,tone*.83),
              at(width*.42,.011,0x666344,tone),
              at(width,.003,0x6a7841,tone)]
   if(prev)for(let a=0;a<2;a++){
    if((s>0)===alongZ)B.face(prev[a],now[a],now[a+1],prev[a+1])
    else B.face(now[a],prev[a],prev[a+1],now[a+1])
   }
   prev=now
  }
 }
}

// A shared-vertex, slightly irregular bevel replaces a closed rectangular
// slab. The inner course sits on the old tread level. Preserve the bedding.
export function flag35(B,x,z,w,d,y,bed,col,k,low){
 const seed=sin(x*197+z*21+w*17)
 const corners=[[-1,-1],[-1,1],[1,1],[1,-1]]
 const ring=(edge,h,tone)=>corners.map(([u,v],j)=>{
  const q=1+.19*sin((j+2)*56*seed+v)
  return B.point([x+u*(w*.5-q*edge),h,z+v*(d*.5-q*edge)],col,k*tone*(.97+.06*q))
 })
 const k0=.012+.004*seed
 const top=ring(low?0:k0,y,1)
 B.face(...top)
 if(low)return
 const outer=ring(0,bed,.48+.13*seed)
 for(let i=0;i<4;i++){
  const j=(i+1)%4
  B.face(top[i],outer[i],outer[j],top[j])
 }
}

// Roots are shared between blades. A bent upper tip and shadowed basal pair
// give a low silhouette from walking height, without adding alpha cards.
function rosette(B,rand,x,y,z,h,r,n,phase,low){
 const shade=0x3f552c
 const base=B.point([x,y,z],shade,.47)
 for(let i=0;i<n;i++){
  const t=phase+2.4*i,s=sin(t),c=cos(t)
  const hue=[0x758442,0x8e983d,0x527440,0x638042,0x4a633d][Math.floor(rand()*5)]
  const drift=r*(.48+.57*rand()),height=h*(.62+.41*rand()),w=drift*(.076+.076*rand())
  const node=(u,v,o,q)=>B.point([x+c*drift*u-s*w*o,y+height*v,z+s*drift*u+c*w*o],hue,q)
  const a=node(.39,.7,1,.88),b=node(.44,.81,-1,.98)
  const tip=node(1,.29+.69*rand(),rand()-.5,1.18)
  if(low)B.face(base,a,tip,b)
  else{
   const spine=node(.59,.9,0,1.16)
   B.face(base,a,spine,b);B.face(spine,a,tip,b)
  }
 }
}

// East court only. An uneven transition under the existing rock, bounded
// to its visible patch of lawn. No extra stone, pedestal or standing water.
export function rockFoot35(B,x,z,low){
 const rand=rng(2321),n=low?21:48
 const put=(a,r,y,c,k)=>{
  const u=1.43*r*cos(a),v=.98*r*sin(a)
  return B.point([x+u,y,z+v],c,k)
 }
 const origin=put(0,0,.043,0x423627,.83)
 const rows=[[],[],[]]
 for(let j=0;j<n;j++){
  const a=j*TAU/n,w=.94+.16*rand()+.077*sin(a*5)-.068*cos(a*3)
  rows[0].push(put(a,.48*w,.038,0x413926,.77+.27*rand()))
  rows[1].push(put(a,.71*w,.017+.009*rand(),0x504c35,.73+.36*rand()))
  rows[2].push(put(a,w*(.95+.053*sin(14*a)),.0045+.001*sin(15*a),0x65714c,.68+.39*rand()))
 }
 for(let j=0;j<n;j++){
  const k=(j+1)%n
  B.face(origin,rows[0][k],rows[0][j])
  for(let l=0;l<2;l++)B.face(rows[l][j],rows[l][k],rows[l+1][k],rows[l+1][j])
 }
 const count=low?15:35
 for(let i=0;i<count;i++){
  const a=(i+rand()*.49)*TAU/count,r=.72+.24*rand()
  if(sin(3*a+.2)<-.45&&rand()<.74)continue
  const u=x+1.35*r*cos(a),v=z+.87*r*sin(a),h=.11+.25*rand()**1.6
  rosette(B,rand,u,.009,v,h,.13+.21*rand(),low?5:8,a,low)
 }
}

// Two existing beds. Leave the middle of each rock clear and vary the
// species-neutral canopy height in patches. All blossoms meet a real stem.
export function undergrowth35(B,x,z,w,d,type,low){
 const rand=rng(type?724:966),n=low?72:124
 const phase=rand()*TAU
 for(let j=0;j<n;j++){
  const a=phase+2.39996*j,r=Math.sqrt(.09+.607*rand())
  const u=x+cos(a)*w*r,v=z+sin(a)*d*r
  const X=type?x:x+.42,Z=type?z:z-.46
  if((u-X)**2*1.4+(v-Z)**2*4<.82)continue
  const h=(.24+.135*cos(4*a+phase)+.15*sin(7*a+1.7)+rand()*.26)*(1.12-.23*r)
  const rise=max(.13,h)
  rosette(B,rand,u,.126,v,rise,min(w,d)*(.076+.08*rand()),low?6:8,a,low)
  if(rand()>.32||rise<.258)continue
  const Y=.126+rise+.037
  const X1=u+.079*cos(a),Z1=v+.079*sin(a)
  B.bar(0x567138,[u,.126,v],[X1,Y,Z1],.005,4)
  const ct=B.point([X1,Y,Z1],0xa96732),f=rand()
  const tint=type?(f<.41?0xcb7069:0xe0a481):(f<.55?0xe8b572:0xeddda0)
  const size=.052+rand()*.041
  for(let i=0;i<8;i++){
   const t=a+i*TAU/8
   const petal=(angle,l,y,k)=>B.point([X1+size*l*cos(angle),Y+size*y,Z1+size*l*sin(angle)],tint,k)
   B.face(ct,petal(t+.44,.67,.5,.79),petal(t,1,.37+rand()*.41,1.2),petal(t-.41,.71,.45,.92))
  }
 }
}
