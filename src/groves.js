// Foliage studies for plates 1, 3 and 32 only. Height, individual stems and
// botanical attributes are illustrative. 0 branching, 1 spreading, 2 pendant.
import * as T from 'three'
import {batch} from './woodHall.js'
const {sin,cos,PI}=Math
function generator(seed){
 let x=seed>>>0
 return ()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296)
}
function canvas(size,draw){
 const el=document.createElement('canvas')
 el.width=el.height=size
 draw(el.getContext('2d'))
 const tx=new T.CanvasTexture(el)
 tx.colorSpace=T.SRGBColorSpace
 return tx
}
function foliage(){
 // Optical leaf clusters only. No assignment to individual historical species.
 const r=generator(2726)
 return canvas(1024,g=>{
  // Nine independently seeded sprays share a 1024² atlas. Keep every
  // painted origin attached to the lower centre of its own UV tile.
  for(let part=0;part<9;part++){
   const cell=1024/3
   g.save();g.translate(cell*(.5+part%3),cell*(506/512+Math.floor(part/3)))
   g.scale(cell/512,cell/512)
   const hanging=part>=4
   const line=(x,y,x2,y2,w,c)=>{
    g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath()
    g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()
   }
   const leaf=(x,y,ang,s,light)=>{
    if(Math.abs(x)>235||y< -482||y> -17)return
    // Each blade grows from an attached petiole. Finer, sparser edges
    // let the sky show through without clipping a straight border.
    const a=.14+r()*.74, m=light*(.71+.56*r())
    if(r()>.36+Math.min(1,(235-Math.abs(x))/35,(-y-17)/35,(482+y)/34))return
    const w=s*(hanging?.126+.08*r():.21+r()*.202),dx=s*sin(ang),dy=-s*cos(ang)
    const u=w*cos(ang),v=w*sin(ang)
    const color=f=>'rgb('+Math.floor((43+69*a)*m*f)+','+Math.floor((63+70*a)*m*f)+','+Math.floor((44+30*a)*m*f)+')'
    g.fillStyle=color(1.06)
    g.beginPath();g.moveTo(x-dx,y-dy)
    g.quadraticCurveTo(x+1.67*u,y+1.67*v,x+dx,y+dy)
    g.quadraticCurveTo(x-1.74*u,y-1.74*v,x-dx,y-dy);g.fill()
    if(s>7.5)line(x-dx,y-dy,x+.42*dx,y+.42*dy,.81,color(1.39))
   }
   if(!hanging){
    // Distinct leaders split into secondary shoots; sparsity varies at the
    // tips, and the same shoot supplies its occluded and sunlit leaves.
    const leaders=[7,5,4,6][part]
    for(let i=0;i<leaders;i++){
     const ix=i%2?leaders-1-(i>>1):i>>1
     const t=2*(ix+r())/leaders-1
     const x=t*(106+56*r()),y=-(263+148*r())*Math.sqrt(1-.64*t*t)
     let u=0,v=0
     for(let j=1;j<=6;j++){
      const f=j/6,X=x*f+(r()-.5)*24,Y=y*f
      line(u,v,X,Y,4.8-3.5*f,'#4b3a26')
      u=X;v=Y
      if(j===1&&i%3)continue
      for(const side of [-1,1]){
       if(r()<.17)continue
       const dx=(18+r()*50)*side,dy=-16-r()*44
       const a=X+dx,b=Y+dy
       line(X,Y,a,b,1.86,'#51412a')
       const h=.71+.42*f+.24*r()
       for(let k=0;k<3;k++){
        const scale=(k+.49)/3
        const m=X+scale*dx,n=Y+scale*dy
        const rx=side*(r()-.32)*53,ry=-r()*36
        line(m,n,m+rx,n+ry,1.04,'#5c6231')
        for(let l=0;l<5;l++){
         const c=r(),q=(l%2?1:-1)
         const a=(.22+r()*1.49)*q,s=6.2+r()*(part%2===0?8.4:7.6)
         leaf(m+rx*c+sin(a)*s,n+ry*c-cos(a)*s,a,s,h+.16*c)
        }
       }
      }
     }
    }
   }else{
    // Curved shoots. The vertical atlas axis is reversed by the draping
    // mesh, so the blade tips must point towards negative canvas y.
    const n=[9,13,11,16,19][part-4]
    for(let j=0;j<n;j++){
     const a=((j+r())/n-.5)*(part===4?328:383)
     const y=-(232+r()*220)*Math.sqrt(1-.24*(a/210)**2)
     let x=0,v=0
     const h=.74+.65*r(),phase=r()*PI*2,freq=3+r()*6
     const steps=16+Math.floor(r()*7)
     for(let k=1;k<=steps;k++){
      const b=k/steps,X=a*(1-(1-b)**(3+part%4))+b*(17*sin(b*freq+phase)+8*sin(b*20+phase)),Y=y*b
      line(x,v,X,Y,2.5-b,'#625a31')
      for(let l=0;l<3;l++){
       const q=(k+l)%2?-1:1
       const f=(l+r())/3,ang=q*(.22+r()*.9)*(1-.34*b)
       const size=(6.1+r()*9.6)*(.82+.22*sin(PI*b))
       leaf(x+(X-x)*f+size*sin(ang),v+(Y-v)*f-size*cos(ang),ang,size,h*(.95+b*.22))
      }
      x=X;v=Y
     }
    }
   }
   g.restore()
  }
 })
}
// Resample only the existing ground photograph. Suppress the exaggerated
// stones and metre-scale repetition under the canopy, without adding relief.
export function turf(im){
 if(!im||typeof document==='undefined')return im
 try{
  const n=768,c=document.createElement('canvas');c.width=c.height=n
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,n,n)
  const f=g.getImageData(0,0,n,n),d=f.data
  const v=new Float32Array(n*n)
  let av=0
  for(let i=0;i<v.length;i++)av+=v[i]=(d[i*4]+2*d[i*4+1]+d[i*4+2])*.25
  av/=n*n
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){
   const j=i*4
   const m=v[i]-av,w=v[(x*3+y)%n*n+(n*2+2*x-y)%n]-av,z=v[((3*y+4*x)%n)*n+(n*4+3*x-4*y)%n]-av
   // Break up the lawn with a moisture-neutral colour variation, sampled
   // solely from the three frequencies of the same photograph.
   const wave=sin(x*2*PI/n+.87*cos(y*4*PI/n))+sin((y+2*x)*2*PI/n)+.6*cos((x-3*y)*2*PI/n)
   const base=134+.54*m+.30*w+.43*z+5*wave
   const cast=Math.max(-1,Math.min(1,(d[j]-d[j+1]-9)*.06+.01*m))
   d[j]=base-5+8*cast+2*wave;d[j+1]=base+6-5*cast;d[j+2]=base-21+9*cast+1.6*wave
  }
  g.putImageData(f,0,0)
  return c
 }catch{return im}
}
function bark(){
 const rand=generator(729)
 // Cylindrical texture: longitudinal flutes and overlapping, broken scales.
 const tx=canvas(384,ctx=>{
  ctx.fillStyle='#604f41';ctx.fillRect(0,0,384,384)
  for(let i=0;i<1800;i++){
   const x=rand()*384,y=rand()*384,l=rand()*64+4,w=1.3+rand()*6
   const turn=rand()*14-7
   for(const dy of [0,-384])for(const dx of [0,x<192?384:-384]){
    const a=x+dx,b=y+dy
    if(a< -10||a>394||b+l<0)continue
    ctx.lineCap='round'
    const stroke=(shift,c,d)=>{
     ctx.strokeStyle=c;ctx.lineWidth=d;ctx.beginPath();ctx.moveTo(a+shift,b)
     ctx.bezierCurveTo(a+turn+shift,b+l*.32,a-turn+shift,b+l*.81,a+shift+turn,b+l);ctx.stroke()
    }
    stroke(0,'#31291f88',w);stroke(w*.37,'#7c7260be',w*.72);stroke(w*.63,'#bfb19b80',.81)
   }
  }
 })
 tx.wrapS=tx.wrapT=T.RepeatWrapping
 return tx
}
function stem(B,p,q,r,s,n){
 const dir=q.clone().sub(p),len=dir.length()
 dir.normalize()
 const a=new T.Vector3().crossVectors(dir,Math.abs(dir.y)>.94?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
 const b=new T.Vector3().crossVectors(dir,a)
 for(let i=0;i<=n;i++){
  const t=i/n*PI*2,v=a.clone().multiplyScalar(cos(t)).addScaledVector(b,sin(t))
  const fold=sin(3*t+q.x*1.11+q.z)*.074+.053*sin(t*5+q.y*.94)
  const k=B.point(p.clone().addScaledVector(v,r*(1+fold)).addScaledVector(dir,-r*.63).toArray(),0xffffff,.59+fold,i/n,0)
  B.point(q.clone().addScaledVector(v,s*(1+.52*fold)).addScaledVector(dir,s*.56).toArray(),0xffffff,.85+fold,i/n,len/(13*r))
  if(i)B.face(k-2,k,k+1,k-1)
 }
}
// A continuous swept cross section. Parallel transport avoids turning the
// fissures of the bark through 90 degrees when the stem passes vertical.
function limb(B,knots,widths,sub,n,seed){
 const path=new T.CatmullRomCurve3(knots)
 const last=(knots.length-1)*sub,points=[]
 let a=new T.Vector3(cos(seed),0,sin(seed)),offset=(seed*5.18)%1
 for(let i=0;i<=last;i++){
  const p=path.getPoint(i/last),dir=path.getTangent(i/last)
  const at=Math.min(knots.length-2,Math.floor(i/sub)),u=i/sub-at
  const w=widths[at]*(1-u)+widths[at+1]*u
  if(i)offset+=p.distanceTo(points[i-1])/(18*w)
  points.push(p)
  a.addScaledVector(dir,-a.dot(dir)).normalize()
  const b=dir.clone().cross(a)
  for(let k=0;k<=n;k++){
   const t=PI*2*k/n,lobe=.086*sin(3*t+seed+i*.14)+.039*sin(5*t+seed*2-i*.13)
   const v=a.clone().multiplyScalar(cos(t)).addScaledVector(b,sin(t))
   const r=w*(1+lobe+.034*cos(2.31*i+seed))
   const f=.68+.12*sin(2*t+seed+i*.48)+.14*i/last
   const j=B.point(p.clone().addScaledVector(v,r).toArray(),0xffffff,f+lobe,k/n,offset)
   if(k&&i)B.face(j-n-2,j-n-1,j,j-1)
  }
 }
 return points
}
function tree(wood,buds,normals,shadow,{x,z,y,height:h,form},floorAt,can,locations){
 const R=generator(Math.round(61431*x+z*803))
 const turn=2*PI*R(),drape=form===2,spread=form===1
 const tint=new T.Color(drape?0xeef6ff:spread?0xd0e8f2:R()>.53?0xe0f2e4:0xf4e7d5)
 const sprayR=generator(Math.round(6593*x+z*10913))
 // Estimate the visible sky by sampling a short rising path inside coarse
 // crown envelopes. This only changes rendering, never the stem positions.
 const neighbours=locations.filter(s=>Math.hypot(s.x-x,s.z-z)<1.42*Math.max(s.height,h))
 function occlusion(p){
  let count=0
  for(const s of neighbours){
   const rh=1/s.height,dr=s.form===2
   const U=(s.x-p.x)*rh,V=(s.z-p.z)*rh,B=(p.y-s.y)*rh
   const d=dr?.43:.53
   for(let i=1;i<=3;i++){
    const q=i*.115
    const len=((U+q*.54)**2+(V+q*.24)**2)*(dr?6.8:9.5)+((B+q*.89-d)**2)*(dr?16:8)
    if(len<1)count+=(1-len)*(.81-.117*i)
   }
  }
  return Math.min(1.4,count)
 }
 const branchR=generator(Math.round(73513*x+z*1103))
 const age=branchR(),widthFactor=.88+branchR()*.25
 const split=branchR()>.41 && !spread
 const tone=sprayR()
 tint.multiplyScalar(.89+age*.38)
 tint.r*=.86+.3*tone
 tint.b*=1.28-.41*tone
 const origin=new T.Vector3(x,y,z)
 const go=(p,t,l,v)=>p.clone().add(new T.Vector3(cos(t)*l*h,v*h,sin(t)*l*h))
 // Same ground texture and UVs. Do not extend across the water boundary.
 let prev
 for(const r of [.001,.027,.068,.129,.19]){
  const row=[]
  for(let i=0;i<11;i++){
   const p=go(origin,turn+i*PI*2/11,r*(1+sin(i*7+turn)*.17),0)
   if(!can(p.x,p.z)||Math.abs(floorAt(p.x,p.z)-y)>.02){row.push(-1);continue}
   row.push(shadow.point([p.x,floorAt(p.x,p.z)+.008,p.z],'#bace8e',Math.min(1,.082+.918*Math.pow(r/.19,.65))))
  }
  if(prev)for(let i=0;i<11;i++){
   const j=(i+1)%11,a=[prev[i],prev[j],row[j],row[i]]
   if(!a.includes(-1))shadow.face(...a)
  }
  prev=row
 }
 // Each folded spray starts exactly at a wood joint; the middle of the
 // lower UV edge coincides with the bottom of the painted twig.
 function fan(p,t,length,width,rise,k,light){
  const sx=cos(t),sz=sin(t),bend=(R()-.5)*.43,twist=(drape?.49:.79)*(R()-.5)
  const dip=k>=2,steps=dip?4:2
  const shade=occlusion(p),heat=sprayR(),curl=(sprayR()-.5)*.085
  const tile=dip?4+Math.floor(sprayR()*5):Math.floor(sprayR()*4)
  const colour=tint.clone()
  // Warm, exposed tips pass more yellow light. A softly shaded branch
  // retains sky blue even where its direct irradiance is very low.
  colour.r*=.84+.42*heat
  colour.b*=1.29-.41*heat+.25*shade
  light*=.86+.24*sprayR()
  const flip=R()<.5?1:-1
  const phase=dip?branchR()*PI*2:0
  for(let j=0;j<=steps;j++)for(let i=0;i<=2;i++){
   const b=j/steps,a=i/2-.5
   const reach=dip?length*(1-(1-b)**4)+.013*b*sin(5*b+phase):length*b+.023*sin(b*PI)
   const f=reach-width*a*a*(dip?.24:.34)+a*b*twist*.07
   const side=width*(a*(.81+.32*sin(b*PI))+b*b*bend)+(dip?.013*b*sin(7*b+phase):0)
   // Turn the sides out of plane, varying how quickly the tip bows.
   const bow=dip?rise*b**1.42+.032*sin(PI*b):rise*b+(.024+.011*heat)*sin(PI*b)
   const Y=bow+width*a*((.26+b)*twist-(dip?.57:.96)*a)+curl*sin(PI*b)*.45
   const radiance=light*(1.13-.39*shade+b*.12)
   const id=buds.point([p.x+h*(sx*f-sz*side),p.y+h*Y,p.z+h*(sz*f+sx*side)],colour,
    radiance*((dip?.61+.37*sin(PI*b)+b*.38:.49+b*.84)+a*.23),((tile%3)+.5+flip*a*.99)/3,1-(Math.floor(tile/3)+506/512-.968*b)/3)
   const sideN=a+(dip?.29*sin(phase+b*PI):0)+twist*b
   const normal=new T.Vector3(sx*(dip?.72:.5)-sz*sideN,dip?.93-.63*b:.66+.33*b,sz*(dip?.72:.5)+sx*sideN).normalize()
   normals.push(normal.x,normal.y,normal.z)
   if(i&&j)buds.face(id-4,id-3,id,id-1)
  }
 }
 const feet=go(origin,turn,0,-.014)
 const p=go(origin,turn,.004,.045)
 
 for(let j=0;j<6;j++){
  const t=turn+j*1.047+branchR()*.34
  const q=go(origin,t,.047+R()*.046,-.009)
  if(can(q.x,q.z)&&Math.abs(floorAt(q.x,q.z)-y)<.01){
   const knee=go(origin,t+.14,.025,.011)
   stem(wood,p,knee,h*.014,h*.009,6)
   stem(wood,knee,q,h*.009,h*.002,5)
  }
 }
 // Root flare and sparse ground filaments. These are constrained to the
 // shaded footprint, on the existing dry surface, with no new stem locations.
 const detail=generator(Math.round(31431*x+z*703))
 for(let j=0;j<(drape?104:55);j++){
  const t=detail()*2*PI,r=.026+detail()*(.125+.028*cos(t*4+turn))
  const q=go(origin,t,r,0)
  if(!can(q.x,q.z)||Math.abs(floorAt(q.x,q.z)-y)>.012)continue
  const blades=detail()>.42?2:3
  for(let m=0;m<blades;m++){
   const a=t+m*2+detail()*.5
   const px=q.x+cos(a)*.017,pz=q.z+sin(a)*.017
   const ox=cos(a)*.009,oz=sin(a)*.009
   const c=detail()>.23?'#9eb84e':'#d1b974',l=(.044+detail()*.161)*(1+.36*cos(t*3+turn))
   if(!can(px-ox,pz-oz)||!can(px+ox,pz+oz)||!can(px-oz*7,pz+ox*7))continue
   const i=shadow.point([px-ox,y-.002,pz-oz],c,.4)
   shadow.point([px+ox,y-.002,pz+oz],c,.4)
   shadow.point([px-oz*7,y+l,pz+ox*7],c,2.10)
   shadow.face(i,i+2,i+1)
  }
 }
 if(drape){
  // Existing clusters shade each other. Bias the crown into available sky,
  // never move the root. Neither species nor lean can be measured from art.
  let X=0,Z=0
  for(const s of locations){
   const dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz)
   if(!d||d>=h)continue
   const w=(1-d/h)**2/d
   X+=dx*w;Z+=dz*w
  }
  const tilt=Math.atan2(Z+.23*sin(turn),X+.23*cos(turn))
  const incline=.048+.055*R()
  const crotch=.228+.061*R()
  const knee=go(origin,tilt-.53,incline*.59,crotch*.64)
  const fork=go(origin,tilt,incline,crotch)
  const stub=go(fork,tilt+.41,.016,.026)
  const sway=go(origin,tilt-.37,incline*.28,crotch*.4)
  const trunk=limb(wood,[feet,p,sway,knee,fork,stub],[.035,.021,.019,.018,.017,.014].map(v=>v*h),3,11,turn)
  const spread=.9+R()*.3
  const amplitude=.85+sprayR()*.315
  const count=5
  for(let j=0;j<count;j++){
   // The rising leaders carry bifurcating limbs, then finer curved sprays.
   // Avoid a series of evenly spaced horizontal rings around a straight pole.
   const t=turn+j*2*PI/count+.71*R()
   const crown=j===0
   const rise=(crown?.266+.059*R():.216+.115*R())*amplitude
   const reach=(crown?.056+.086*R():.129+R()*.153)*spread
   const bend=(R()-.5)*1.8
   const base=trunk[[15,10,13,12,14][j]]
   const knee=go(base,t-.51*bend,reach*.16,rise*.2)
   const elbow=go(knee,t+.87*bend,reach*.32,rise*.23)
   const end=go(elbow,t-.56*bend,reach*.43,rise*.27)
   const top=go(end,t+.33,reach*.27,rise*.28)
   limb(wood,[base,knee,elbow,end,top],
    [crown?.014:.011,.009,.007,.005,.0021].map(v=>v*h),2,7,t)
   const lower=go(elbow,t-1.39,.081+.055*sprayR(),.018+.05*sprayR())
   stem(wood,elbow,lower,h*.0041,h*.0015,5)
   fan(lower,t-1.52,.085,.126,-.13-.096*branchR(),2,.88)
   fan(lower,t-1.3,.086,.163,.051,1,.78)
   for(let k=0;k<4;k++){
    const start=k===0?elbow:k===1?end:top
    const a=t+(k%2?1:-1)*(.23+.91*R())+(k===0?bend:0)
    const m=go(start,a,.056+.074*R(),.023+.042*R())
    const n=go(m,a-.59+R(),.037+.068*R(),.032*R()-.019)
    stem(wood,start,m,h*.0044,h*.0025,5)
    stem(wood,m,n,h*.0025,h*.0011,4)
    const sun=.93+.69*((n.y-y)/h)+.14*R()+.22*(-.79*cos(a)-.43*sin(a))
    for(let d=0;d<3;d++){
     const az=a+1.18*(d-1)+.74*(R()-.5)
     // A small ascending spray covers the shoulder of the arc.
     fan(d===1?m:n,az,.068+.073*R(),.135+.084*R(),-.066+.126*R(),R()<.79?1:0,sun*.93)
     if(d===2&&R()<.24)continue
     const tail=Math.min((n.y-y)/h-.083,.143+R()*.377)
     fan(n,az,.042+.11*R(),.119+.11*R(),-tail,R()<.54?2:3,sun)
    }
    if(k>=1){
     fan(start,a+.74,.107,.182,.063,k%2,sun*.81)
     fan(m,a-1.02,.099,.137,-.156-.119*R(),2,sun*.88)
    }
   }
  }
  return
 }
 const habit=generator(Math.round(44211*x+9013*z))
 const axis=2*PI*habit(),drift=.21+habit()*.32
 const lean=.052+R()*.099,n=spread?10:11
 const first=.175+R()*.102, crown=.62+R()*.15, arm=.87+R()*.28
 const knee=go(origin,turn+.6,lean*.255,first*.55)
 const leaders=[[feet,p,knee],[knee]],radii=[[.033*h,.021*h,.0179*h],[.0135*h]]
 // Fork position and crown exposure vary independently. The joint
 // connection is shared by both leaders throughout the split.
 const fullness=.96+R()*.24
 const forkAngle=turn+2.35+branchR()*.8
 const forkOrigin=knee.clone()
 for(let j=0;j<n;j++){
  const u=j/(n-1),t=turn+2.4*j+R()*.67
  const fork=split&&j>1&&j%2===0
  const q=fork?go(forkOrigin,forkAngle+.34*sin(j*3.4),.20*u,first*.43+u*(crown-first)*.81):
    go(origin,turn+.36*sin(j*.97),lean*(.29+.99*u),first+u*(crown-first))
  q.x+=h*(R()-.5)*.014;q.z+=h*(R()-.5)*.013
  leaders[+fork].push(q)
  radii[+fork].push(h*(fork?.013-.011*u:.0168-.014*u))
  // The outline of each crown varies with its aspect. Lower limbs
  // droop toward the outer edge. The top leader stands nearer the trunk.
  const aspect=.94+drift*cos(t-axis)*.41+.11*sin(3*t+turn)
  const l=(.151+R()*.087)*(.52+.57*sin(PI*(.125+.84*u)))*(spread?1.28:1)*arm*widthFactor*aspect
  const rise=(.122+.145*R())*(1-.665*u)
  const hinge=go(q,t+.19+habit()*.41,l*.28,rise*(.28+habit()*.23))
  const elbow=go(hinge,t-.52+habit()*.34,l*.27,rise*(R()*.32-.048))
  stem(wood,q,hinge,h*.010*(1-.55*u),h*.006*(1-.4*u),5)
  stem(wood,hinge,elbow,h*.006*(1-.4*u),h*.0045*(1-.36*u),5)
  const sun=cos(t)*-.67+sin(t)*.49
  const illum=.72+u*.53+R()*.21+.14*sun
  for(const b of [-1,1]){
   const az=t+b*(.37+R()*.73)
   const span=l*(.35+R()*.31)
   const tip=go(elbow,az,span,rise*(.24+R()*.52))
   let joint=tip
   if(tip.distanceTo(elbow)>.126*h){
    // Bend longer limbs, and share a spray between the joint and tip.
    // Keep the sockets on wood even with a side-on view of the branch.
    joint=go(elbow.clone().lerp(tip,.53),az+b*1.57,.109*span,.022*cos(az))
    stem(wood,elbow,joint,h*.0045*(1-.36*u),h*.0026,4)
    stem(wood,joint,tip,h*.0026,h*.00185,4)
   }else stem(wood,elbow,tip,h*.0045*(1-.36*u),h*.00185,4)
   for(let m=0;m<4;m++){
    const angle=az+(m-1.5)*1.54+R()*.68
    const length=.06+R()*.091
    const width=fullness*(.172+R()*.075)
    const up=(.019+.152*R())*(spread?.91:1)+(m===1?-.142:m===2&&b===1?-.07:0)
    fan(m===0?joint:tip,angle,length,width,up,Math.floor(R()*2),illum+.27*R())
   }
  }
  for(let m=0;m<3;m++){
   const angle=t+m*2.1+.61*habit()
   fan(elbow,angle,.077+R()*.068,.211+.063*habit(),.067+R()*.11-(m===2?.121:0),Math.floor(R()*2),.73+u*.46)
  }
  // Arc out suspended shoots, not a tuft attached to a bare axial pole.
  if(j%2===0){
   const a=t+1.6*(branchR()>.5?1:-1)
   const knot=go(hinge,a,.065+branchR()*.044,.056)
   stem(wood,hinge,knot,h*.0035,h*.0012,4)
   fan(knot,a,.092,.208,.037,(j>>1)%2,illum*.85)
  }
  fan(hinge,t+R()*PI,.114,.239,.082,Math.floor(R()*2),.65+u*.35)
 }
 limb(wood,leaders[0],radii[0],2,9,turn)
 if(split)limb(wood,leaders[1],radii[1],2,6,forkAngle)
}
export function growClumps(context,locations,ground,floorAt,can){
 const material=(map,alphaTest=0)=>new T.MeshStandardMaterial({map,alphaTest,roughness:1,vertexColors:true,side:T.DoubleSide})
 const leaves=material(foliage(),.213),wood=material(bark())
 leaves.map.anisotropy=4;wood.map.anisotropy=4
 // MSAA alpha-to-coverage improves the fine leaf fringe on capable GPUs.
 leaves.alphaToCoverage=true
 wood.name='bark';leaves.name='leaf'
 // Cull geographically separate batches independently. One atlas for all.
 for(const plate of [1,3,32]){
  const barkBatch=batch(),leafBatch=batch(),shadow=batch(),normals=[]
  for(const loc of locations)if(loc.plate===plate)tree(barkBatch,leafBatch,normals,shadow,loc,floorAt,can,locations)
  if(!normals.length)continue
  const suffix=' · 四十景 '+plate+'（推拟）'
  barkBatch.finish(context,wood,'主干及分枝'+suffix)
  const mesh=leafBatch.finish(context,leaves,'叶簇'+suffix)
  mesh.geometry.attributes.normal.array.set(normals)
  shadow.finish(context,ground,'根部遮蔽'+suffix).castShadow=false
 }
}
