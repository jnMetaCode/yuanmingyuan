import {centre19,drawCentre19} from './jiu19.js'
// The coordinates below refer to each hall's local post grid. Only quoted
// plan dimensions are in chi; heights and profiles are schematic.
// See the companion evidence note for chronology and alternate readings.
const models=new WeakMap()
export function partitions(h){
 if(models.has(h))return models.get(h)
 const r=[],w=h.width/2,d=h.deep/2,y=h.column,chi=.32
 function add(type,a,b,depth,height,offset=0){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
  if(len<.002)return
  r.push({type,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,cos:dx/len,sin:dz/len,len,depth,height,offset})
 }
 const panel=(type,x,z,len,depth,height)=>add(type,[x-len/2,z],[x+len/2,z],depth,height)
 function wall(a,b,type,p=.5,gap=1.12){
  const n=Math.hypot(a[0]-b[0],a[1]-b[1]),half=gap/(2*n)
  const at=t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
  const top=y-.18
  if(gap===0){add(type,a,b,.152,top);return}
  add(type,a,at(p-half),.152,top)
  add(type,at(p+half),b,.152,top)
  add('lintel',at(p-half),at(p+half),.152,top-2.37,2.37)
 }
 if(h.key==='main'){
  // Sample 001-4, fig.9. Z at the south sill is +19chi.
  const W=7.4*chi,L=12*chi,front=d-21*chi
  panel('canopy',0,front-L/2,W,L,4.10)
  for(const s of [-1,1]){
   wall([s*W/2,front-L*.26],[s*h.lines[5],d],'splay',.57,3.2*chi)
   for(let i of [5,6]){
    const x=(h.lines[i]+h.lines[i+1])/2,unit=h.b[i]*.291
    // One pair on each of the four end bays, backed by a service passage.
    for(const v of [-1,1])panel('shelf',s*x+v*unit*.5,-d-.267,unit,.534,3.16)
   }
   wall([s*h.lines[5],-h.d],[s*h.lines[5],-d],'screen',.5,1.10)
  }
 }
 if(h.key==='jiu'){
  // Jiang / Liu figs. 14–15, Xianfeng 5–10. No earlier gallery.
  const a=h.lines[3],b=h.lines[4]
  centre19(h,add,wall)
  // Western side split in two directions. Eastern side has a narrower strip.
  wall([-b,d],[-b,-d],'screen',.34)
  wall([-w,-1.02],[-b,-1.02],'plain',.46)
  wall([-b,-1.02],[-a,-1.02],'screen',.45)
  wall([4.84,d],[4.84,-d],'plain',.60)
  wall([-b,-h.d],[-a,-h.d],'screen',.5)
  wall([a,-h.d],[b,-h.d],'screen',.5)
 }
 if(h.key==='yuan'){
  const b=h.lines.at(-2)
  for(const s of [-1,1]){
   wall([s*b,-d],[s*b,-h.d],'plain',.5,0)
   wall([s*w,-d],[s*w,-h.d],'plain',.5,0)
   wall([s*b,-h.d],[s*w,-h.d],'plain',.5,0)
  }
 }
 models.set(h,r)
 return r
}
export function innerBlocked(h,x,z){
 // No axial rear doorway in the three-bay Xianfeng north addition.
 if(h.key==='jiu'&&Math.abs(z+h.d+h.rear[1])<.34&&Math.abs(x)<h.rear[0]/2+.20)return true
 if(h.key==='main'&&Math.abs(z+h.deep/2)<.46&&h.lines.some(a=>Math.hypot(x-a,z+h.deep/2)<.45))return true
 if(h.key==='yuan'&&Math.abs(Math.abs(x)-h.width/2)<.41&&Math.abs(z)<h.d+.45)return true
 if(h.key==='feng'&&Math.hypot(Math.abs(x)-h.lines.at(-2),Math.abs(z)-h.deep/6)<.41)return true
 // Visitors see the provisional 1793 throne arrangement. The laterally
 // splayed walls of the independent drawing are not present on this route.
 if(h.key==='main'){
  const u=Math.abs(x)
  if((u<.93&&z>-.85&&z<.09)||(u<1.94&&z>-1.98&&z<-.52))return true
  const r=Math.max(0,Math.min(1,((u-1.18)*1.01+(z+3.39)*1.87)/(1.01**2+1.87**2)))
  if(Math.hypot(u-1.18-1.01*r,z+3.39-1.87*r)<.295)return true
 }
 for(const q of partitions(h)){
  if(h.key==='main'&&q.type==='splay')continue
  if(q.offset>2){
   if(h.key==='main'&&q.z < -h.deep/2){
    const ext=Math.sign(q.x)*(q.x-x)
    if(ext>-.205&&ext<q.len/2+.24&&Math.abs(Math.abs(z-q.z)-q.len*.5-.02)<.235)return true
   }
   continue
  }
  const a=x-q.x,b=z-q.z
  const u=Math.abs(a*q.cos+b*q.sin),v=Math.abs(-a*q.sin+b*q.cos)
  if(u<q.len/2+.205&&v<q.depth/2+.205)return true
 }
 return false
}
const wood='#6b3b25',edge='#3a2118',lac='#874027',brass='#c19b62',paper='#cebc97'
export function interior(B,h,detail){
 const t=h.platform,H=h.column
 if(h.key==='main'){
  // Grey paving is described for 1793. The joint grid is for reading scale.
  const rows=14,cols=32,dx=h.width/cols,dz=(h.deep/2+h.d)/rows
  B.box('#544d43',0,t+.003,-h.porch/2,h.width-.22,.006,h.deep+h.porch-.18)
  if(detail)for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const x=(i+.5-cols/2)*dx,z=h.deep/2-(j+.5)*dz
   const k=.69+.065*Math.cos(i*16.17+j*12.59)+.3*Math.exp(-Math.abs(x)*.78)*Math.exp(-Math.abs(z-4)*.28)
   B.quad('#99958c',[x-dx/2+.007,t+.012,z+dz/2-.007],[x+dx/2-.007,t+.012,z+dz/2-.007],[x+dx/2-.007,t+.012,z-dz/2+.007],[x-dx/2+.007,t+.012,z-dz/2+.007],k)
  }
 }
 for(const q of partitions(h)){
  const {type,x,z,cos,sin,len:w,height:y,offset,depth:d}=q
  // An orthonormal frame per wall keeps the reveal and its collision identical.
  function box(c,a,b,f,u,v,l,k=1){
   const X=x+a*cos-f*sin,Z=z+a*sin+f*cos,Y=t+offset+b
   if(Math.abs(sin)<1e-7)return B.box(c,X,Y,Z,u,v,l,k)
   if(Math.abs(cos)<1e-7)return B.box(c,X,Y,Z,l,v,u,k)
   const Q=(i,j,g)=>[X+(i*u*cos-g*l*sin)/2,Y+j*v/2,Z+(i*u*sin+g*l*cos)/2]
   const A=Q(-1,-1,1),C=Q(1,-1,1),D=Q(1,1,1),E=Q(-1,1,1),F=Q(-1,-1,-1),G=Q(1,-1,-1),I=Q(1,1,-1),J=Q(-1,1,-1)
   B.quad(c,A,C,D,E,k);B.quad(c,G,F,J,I,k);B.quad(c,E,D,I,J,k)
   B.quad(c,F,G,C,A,k*.8);B.quad(c,F,A,E,J,k);B.quad(c,C,G,I,D,k)
  }
  // Section of a plain rebated timber surround. Mitred strips share
  // corners. The section is illustrative, never a recovered decorative motif.
  function bead(a,b,f,width,height,tongue=.028){
   const sign=Math.sign(f),P=(u,v,o)=>[x+u*cos-o*sin,t+offset+v,z+u*sin+o*cos]
   function rim(d,r){
    const l=width*.5-d,h=height*.5-d,k=f+sign*r
    const ring=[P(a-l,b-h,k),P(a+l,b-h,k),P(a+l,b+h,k),P(a-l,b+h,k)]
    if(sign<0)ring.reverse()
    return ring
   }
   let prev=rim(0,-.002)
   for(const [step,r,c,k] of [[.28,.42,wood,1.03],[.58,.42,lac,1.17],[1,-.002,wood,.86]]){
    const row=rim(step*tongue,r*tongue)
    for(let j=0;j<4;j++){
     const next=(j+1)%4
     B.quad(c,prev[j],prev[next],row[next],row[j],k)
    }
    prev=row
   }
  }
  if(type==='side19'||type==='bridge19'||type==='end19'){
   drawCentre19(q,box,bead,h,detail,B)
   continue
  }
  B.mark?.(({canopy:'座罩与地平',shelf:'书格',screen:'隔断与槅扇',splay:'八字墙',plain:'内墙'})[type]||'内檐隔断')
  if(type==='canopy'){
   // Only a raised central seat envelope. The small wood profiles do not
   // represent surviving carvings, textile or an asserted furniture design.
   for(const [a,b,s,c] of [[.06,.12,1,edge],[.22,.24,.95,wood],[.38,.08,1,lac],[.45,.065,.99,wood]])box(c,0,a,0,w*s,b,d*s)
   for(let i of [-1,1]){
    for(let j of [-1,1]){
     box(wood,i*(w/2-.09),y*.55,j*(d/2-.09),.161,y*.90,.161)
     if(detail)for(let k of [.58,3.28,3.43])box(brass,i*(w/2-.09),k,j*(d/2-.09),.172,.025,.172)
    }
    box(lac,i*(w/2-.096),y-.3,0,.164,.45,d-.10)
    box(lac,0,y-.3,i*(d/2-.096),w-.10,.45,.164)
   }
   box(wood,0,y-.05,0,w,.10,d)
   box(wood,0,1.96,-d/2+.10,w-.3,3.08,.124)
   if(detail){
    for(const [a,c] of [[.125,brass],[.344,brass],[y-.1,lac],[y-.18,brass],[y-.535,brass],[y-.59,edge]])box(c,0,a,0,w-.035,.024,d-.035)
    for(let i=-2;i<=2;i++){
     box(lac,i*.39,1.92,-d/2+.17,.35,2.82,.03)
     bead(i*.39,1.92,-d/2+.185,.326,2.77,.026)
    }
    bead(0,.214,d*.475,w*.94,.223,.035)
    // Leg-to-rail returns and a narrow shadow gap on the canopy's inside.
    for(let i of [-1,1]){
     for(let j of [-1,1]){
      box(edge,i*(w/2-.09),3.525,j*(d/2-.09),.197,.047,.197)
      box(wood,i*(w/2-.09),.519,j*(d/2-.09),.209,.089,.209)
     }
     box(wood,i*(w/2-.194),y-.531,0,.07,.075,d-.36)
    }
    box(wood,0,y-.537,d*.5-.182,w-.32,.081,.09)
    for(let i=-5;i<=5;i++)box(wood,i*.18,y-.316,d/2-.01,.035,.31,.044)
   }
   // Small dark timber silhouette; exact seat shape and scale unknown.
   for(let i of [-1,1]){
    for(let j of [-1,1])box(edge,.695*i,.78,-.59+.375*j,.103,.62,.103)
    box(lac,.71*i,1.34,-.62,.092,.52,.77)
    box(wood,.71*i,1.62,-.62,.128,.072,.81)
   }
   box(wood,0,1.046,-.59,1.585,.143,.944)
   box(lac,0,1.613,-1.014,1.51,1.023,.132)
   box(wood,0,2.161,-1.014,1.574,.096,.194)
   if(detail){
    for(let i of [-1,0,1])box(wood,i*.474,1.652,-.943,.423,.821,.045)
    for(let i of [-1,1]){
     box(brass,0,1.046+i*.057,-.59,1.59,.014,.951)
     box(lac,.715*i,1.19,-.189,.118,.28,.088)
     box(brass,.715*i,1.59,-.616,.138,.013,.807)
    }
    for(let i of [-1,0,1]){
     box(lac,i*.474,1.652,-.912,.397,.785,.021)
     for(let j of [-1,1]){
      box(brass,i*.474+j*.187,1.652,-.898,.009,.774,.012)
      box(brass,i*.474,1.652+j*.382,-.898,.379,.009,.012)
     }
    }
   }
   continue
  }
  if(type==='shelf'){
   box(edge,0,y*.5,-d/2+.04,w,y,.08)
   for(const i of [-1,1])box(wood,(w/2-.04)*i,y*.5,0,.077,y,d)
   const tiers=detail?6:3
   for(let i=0;i<=tiers;i++){
    const at=.145+i*(y-.26)/tiers
    box(wood,0,at,0,w,.082,d)
    if(detail)box(lac,0,at,d*.51,w,.043,.038)
   }
   box(lac,0,.077,0,w,.133,d)
   box(lac,0,y-.04,0,w+.021,.101,d+.038)
   continue
  }
  const screen=type==='screen',upper=type==='lintel'
  const base=screen?paper:upper?wood:type==='splay'?'#b79574':'#c4af91'
  box(base,0,y*.5,0,w,y,d*.70,.94)
  const n=screen?Math.max(1,Math.round(w/.855)):1,L=w/n
  for(let i=0;i<=n;i++)box(wood,-w*.5+i*L,y*.5,0,.083,y,d)
  for(let at of [.064,y-.07])box(wood,0,at,0,w,.14,d+.014)
  // Sample 001-4 and the catalogue transcription both identify paired
  // door leaves at the rear bookcase passages. Shown open for circulation.
  if(upper&&h.key==='main'&&z < -h.deep*.5){
   const dir=Math.sign(x),s=w*.5-.018,H=offset-.055
   for(const sign of [-1,1]){
    const a=sign*(w*.5+.02)
    const leaf=(c,along,at,width,height,depth)=>box(c,a,at-offset,dir*(.048+s*.5+along),depth,height,width)
    leaf(paper,0,(H+.863)*.5,s-.065,H-.918,.034)
    leaf(wood,0,.471,s-.044,.835,.054)
    for(const j of [-1,1])leaf(wood,j*(s*.5-.029),H*.5,.058,H,.073)
    for(const at of [.073,.871,H-.041])leaf(lac,0,at,s-.108,.081,.071)
    if(detail){
     for(const j of [-1,1])leaf(lac,j*.071,(H+.864)*.5,.015,H-.92,.046)
     for(let j=1;j<9;j++)leaf(wood,0,.885+j*(H-.96)/9,s-.11,.017,.051)
     for(const at of [.178,.772])leaf(lac,0,at,s-.096,.038,.065)
    }
   }
  }
  if(!detail)continue
  if(type==='splay'){
   const k=Math.max(1,Math.round(w/1.58))
   for(let i=1;i<k;i++)box(wood,-w/2+i*w/k,y/2,0,.055,y,d*.83)
   for(let side of [-1,1])for(let i=0;i<k;i++){
    const at=-w/2+(i+.5)*w/k
    bead(at,(y+.414)/2,side*d*.35,w/k-.077,y-.747,.041)
    bead(at,.317,side*d*.4,w/k-.10,.336,.032)
   }
  }
  if(screen){
   for(let a of [.22,.92,1.088,y-.46])box(wood,0,a,0,w,.097,d-.011)
   for(let i=0;i<n;i++){
    const x=-w*.5+L*(i+.5)
    box(lac,x,.575,0,L-.095,.626,d*.79)
    box(wood,x,.575,0,L-.174,.544,d*.84)
    for(let side of [-1,1])bead(x,.575,side*d*.42,L-.188,.528,.029)
    if(h.key==='jiu'||h.key==='main'){
     // Narrow rebated return both sides of the tall sash. Its section is
     // illustrative. The partition position and opening remain unchanged.
     for(const sign of [-1,1]){
      bead(x,(y+.63)*.5,sign*d*.44,L-.071,y-1.632,.02)
      for(const j of [-1,1])box(wood,x+j*L*.154,(y+.64)*.5,sign*d*.388,.024,y-1.55,.023)
     }
    }else for(let j of [-1,1])box(lac,x+j*L*.154,(y+.64)*.5,0,.021,y-1.55,d*.79)
   }
   for(let a=1.317;a<y-.48;a+=.22)box(lac,0,a,0,w,.022,d*.78)
  }else if(upper){
   box(lac,0,.18,0,w,.053,d)
   box(brass,0,.111,0,w,.012,d+.005)
  }else{
   box(type==='plain'?'#6e6154':wood,0,.31,0,w,.42,d*.8)
   box(lac,0,.536,0,w,.053,d)
   box(wood,0,y-.365,0,w,.15,d*.89)
  }
 }
}
