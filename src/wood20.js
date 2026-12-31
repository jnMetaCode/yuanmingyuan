// Posterior hall, Xianfeng phase. The 2019 axonometric study, p.51 fig.14
// gives wall divisions ONLY. Sash sections, chamfers, diffusing surfaces,
// taper and local shading are display choices, never relic measurements.
export const rail20=.62
const head=.66, stop=.775, post=.208
const wood='#653725',rim='#824931',core='#46261b',dark='#361f19'
export function screen20(q,h,B,bead,detail){
 const {depth:d,offset,cos,sin}=q,H=h.column-.18
 const end=q.type==='end19',open=q.type==='bridge19'
 const t=h.platform,w=q.len
 function P(x,y,f){
  return [q.x+x*cos-f*sin,t+y,q.z+x*sin+f*cos]
 }
 function plank(c,x,y0,y1,l,r=1,k=1){
  const [X,Y,Z]=P(x,H*(y0+y1)/2,0)
  B.box(c,X,Y,Z,cos?l:r*d,H*(y1-y0),cos?r*d:l,k)
 }
 // One continuous return to the curved, tapering post. The outer edge
 // terminates just inside the chord at both LODs. A flat tangent ending at
 // the post-foot radius would show daylight above it and along both faces.
 function closeAt(x,s){
  const n=detail?32:12,depth=.493*d
  function limit(y){
   const radius=post*(1-.06*Math.max(0,(y-.274)/(h.inner-.274)))
   const inside=radius*Math.cos(Math.PI/n)
   return x+s*(post-Math.sqrt(inside*inside-depth*depth)+.0005)
  }
  const levels=[.085,.274,H*rail20,H*.8,H]
  for(let j=1;j<levels.length;j++){
   const l=levels[j-1],u=levels[j],L=limit(l),U=limit(u)
   // Close the exposed edge when the abutting board is recessed.
   for(const i of [-1,1]){
    const step=i*d*.34
    const jamb=[P(x,l,i*depth),P(x,l,step),P(x,u,step),P(x,u,i*depth)]
    if(s*i>0)jamb.reverse()
    B.quad(wood,...jamb,.70)
    const V=(a,b)=>P(a,b,i*depth)
    const strip=[V(x,l),V(L,l),V(U,u),V(x,u)]
    if(i*s<0)strip.reverse()
    B.quad(wood,...strip,.80)
   }
  }
 }
 // Smooth the light across a single material by sharing boundary vertices.
 // Local coordinates give independent grain directions for rails and stiles.
 function field(c,x,y0,y1,len,r,paper=false){
  const lo=y0*H,ht=(y1-y0)*H
  if(!detail)return plank(c,x,y0,y1,len,r)
  const nx=paper?6:Math.ceil(len/.23),ny=paper?6:Math.ceil(ht/.16)
  const half=d*r*.5
  for(const sign of [-1,1]){
   let last=[]
   for(let i=0;i<=ny;i++){
    let row=[]
    for(let j=0;j<=nx;j++){
     const a=j/nx,b=i/ny,u=x+(a-.5)*len,v=lo+b*ht
     const pos=P(u,v,half*sign)
     const side=Math.min(a,1-a)*len,edge=Math.min(b,1-b)*ht
     const k=paper?
       (.82+.27*b+.23*Math.sin(Math.PI*a)*Math.sin(Math.PI*b))*
       (1-.23*Math.exp(-Math.min(side,edge)*29)):
       (1-.19*Math.exp(-edge*9))*(1-.10*Math.exp(-side*8))
     // Constant UV on diffusing infill. Do not project timber grain onto it.
     const id=B.point(pos,c,k,100+(paper?.593:ht>.9?u:v),paper?1.24:ht>.9?v:u)
     row.push(id)
     if(i&&j){
       if(sign>0)B.face(last[j-1],last[j],id,row[j-1])
       else B.face(last[j],last[j-1],row[j-1],id)
     }
    }
    last=row
   }
  }
  const ll=x-len/2,rr=x+len/2,u=lo+ht
  for(const a of [ll,rr]){
   const ps=[P(a,lo,half),P(a,lo,-half),P(a,u,-half),P(a,u,half)]
   if(a===ll)ps.reverse()
   B.quad(c,...ps,.76)
  }
  for(const v of [lo,u]){
   const ps=[P(ll,v,half),P(rr,v,half),P(rr,v,-half),P(ll,v,-half)]
   if(v===lo)ps.reverse()
   B.quad(c,...ps,.78)
  }
 }
 // Bevel the reveal itself. A small lip on a flat face could leave an
 // exposed sharp box behind the mitred bead and a line across the opening.
 function light(x,len,y0,y1,transom){
  const k=transom?.026:.034,D=transom?.052:.044
  const c=transom?'#c8b492':end?'#decdab':'#dac5a5'
  field(c,x,y0,y1,len,D/d,true)
  if(!detail)return
  const frameH=(y1-y0)*H,centre=(y1+y0)*H*.5
  for(const s of [-1,1]){
   const ring=(a,f)=>{
    const l=len/2-a,b=frameH/2-a
    const V=(u,v)=>P(x+u,centre+v,s*f)
    const list=[V(-l,-b),V(l,-b),V(l,b),V(-l,b)]
    if(s<0)list.reverse()
    return list
   }
   let prev=ring(-.0008,d*.492)
   for(const [a,f,tint] of [[.009,d*.517,rim],[.015,d*.512,wood],[k-.007,D*.5+.011,core],[k,D*.5-.001,rim]]){
    const next=ring(a,f)
    for(let i=0;i<4;i++){
     const j=(i+1)%4
     B.quad(tint,prev[i],prev[j],next[j],next[i],1.02)
    }
    prev=next
   }
  }
 }
 if(open||end){
  // The diagram shows ~30 px centres over ~149 px of the long screen.
  // Bridge is the local origin of ONE upper strip, independent of the
  // two movable bays below it. Avoid seams at either doorway jamb.
  const width=end?w:h.deep-2*post,n=end?3:5,L=width/n
  for(const s of [-1,1])closeAt(s*width/2,s)
  field(wood,0,.815,1,width,.86)
  plank(core,0,stop,.815,width)
  plank(wood,0,rail20,head,width)
  if(detail){
    plank(rim,0,rail20,rail20+.006,width,1.076)
    plank(rim,0,.803,.81,width,1.04)
    plank(dark,0,.646,.654,width,1.02)
  }
  for(let i=0;i<n;i++){
   const x=(i+.5)*L-width/2
   light(x,L-.063,head,stop,true)
   for(const s of [-1,1])plank(wood,x+s*(L/2-.016),head,stop,.032)
  }
 }
 if(open)return
 const n=end?6:5,L=w/n,sill=.32
 plank(dark,0,0,.042,w)
 field(wood,0,.042,sill-.02,end?w:w-.068,.72)
 plank(wood,0,sill-.02,sill+.014,w)
 plank(core,0,sill+.014,sill+.025,w,.89)
 if(detail)plank(rim,0,sill-.019,sill-.012,w,1.056)
 for(let j=0;j<n;j++){
  const x=(j+.5)*L-w/2
  light(x,L-.068,sill+.025,rail20,false)
  for(const s of [-1,1]){
   const wallEdge=s<0?j===0:j===n-1
   if(end)plank(wood,x+s*(L/2-.017),sill+.025,rail20,.034,1)
   else {
    plank(wood,x+s*(L/2-.017),.042,sill-.02,.034,1)
    plank(wood,x+s*(L/2-.017),sill+.025,rail20,.034,1)
   }
   if(detail&&!wallEdge)plank(core,x+s*(L/2-.002),end?sill+.025:.042,rail20,.003,1.013)
  }
  if(!end){
   plank(rim,x,.195,.218,L-.068,.96)
   plank(core,x,.189,.195,L-.068,.84)
   if(detail){
    plank(wood,x,.052,.185,L-.076,.78)
    plank(wood,x,.223,sill-.026,L-.076,.77,.93)
    for(const s of [-1,1]){
     bead(x,.1185*H-offset,s*d*.39,L-.08,.133*H,.029)
     bead(x,.2585*H-offset,s*d*.385,L-.08,.071*H,.023)
    }
   }
  }
 }
}

// Trim visible girders to the common rear and front column lines. Piece
// sections are display envelopes. No tenon, bracket or painted pattern added.
export function bearing20(B,h,detail,side,axis,col){
 const t=h.platform+h.column,L=side?h.deep:2*h.lines[3]
 function member(c,low,high,depth){
  // Trim to inside the inscribed chord on the widest face, including
  // low LOD. For oblique views the post now carries the end of the beam.
  const R=post*(1-.06*(h.column+high-.274)/(h.inner-.274))
  const inset=Math.sqrt((R*Math.cos(Math.PI/(detail?32:12)))**2-(depth/2)**2)-.0005
  const a=L*.5-inset,len=2*a,height=high-low
  // A long box terminated flush with the post also needs lighting samples
  // close to the joint. Extrude an unadorned eased rectangular section.
  const f=depth/2,r=detail?Math.min(.008,height*.185):0
  const ring=detail?[[-f,low+r],[-f+r,low],[f-r,low],[f,low+r],[f,high-r],[f-r,high],[-f+r,high],[-f,high-r]]:
   [[-f,low],[f,low],[f,high],[-f,high]]
  const marks=detail?[0,.026,.08,.18,.37,.7,a,len-.7,len-.37,len-.18,len-.08,len-.026,len]:[0,len]
  const P=(i,k)=>{
   const [d,y]=ring[i],v=k-a
   return side?[axis-d,t+y,v]:[v,t+y,axis+d]
  }
  for(let i=0;i<ring.length;i++){
   const j=(i+1)%ring.length
   let last
   for(const k of marks){
    const gain=detail?1-.36*Math.exp(-Math.min(k,len-k)*12):1
    const V=l=>B.point(P(l,k),c,gain,100+ring[l][1]+ring[l][0],k)
    const row=[V(i),V(j)]
    if(last)B.face(last[0],row[0],row[1],last[1])
    last=row
   }
  }
  // The end caps lie inside the shaft. Keep the two volumes separate
  // instead of inferring the internal cut or historic joining method.
  for(const k of [0,len]){
   const v=ring.map((_,i)=>B.point(P(i,k),c,.75))
   if(k===len)v.reverse()
   for(let i=2;i<v.length;i++)B.face(v[0],v[i-1],v[i])
  }
 }
 if(side)member(col,-.2275,.16,.242)
 else{
  const base=axis<0?'#2c513e':'#873626',gold=axis<0?'#9a955e':'#d2a455'
  member(col,-.384,0,.298)
  member(base,0,.16,.323)
  if(detail)for(const sign of [-1,1]){
   member(base,-.192+sign*.162-.0285,-.192+sign*.162+.0285,.313)
   member(gold,-.192+sign*.124-.0065,-.192+sign*.124+.0065,.319)
  }
 }
}
