// JD17 / JD20 are analogues. The two museum catalogue envelopes are fixed;
// joinery, local coordinates, panel breaks and cut depths are study parameters.
// Local (u,v,d) on each face runs right, up, outward (a right-handed frame).
// All cuts are geometry in the owning object's one batch, in both renderers.
const pair=[-1,1],body=0x63372b,fillet=0x925338,core=0x472820,edge=0x81442d
function station(x,y,z,r,side=false){
 return side?(u,v,d=0)=>[x+r*d,y+v,z-r*u]:(u,v,d=0)=>[x+r*u,y+v,z+r*d]
}
// Join successive CCW cross sections. Project along the stock using craft32's
// axial UV convention. Caps close the cross cuts on exposed short returns.
function sweep(B,P,rows,col){
 let last,first
 for(const row of rows){
  const ring=row.map(([u,v,d,k,cross,along])=>B.point(P(u,v,d),col,k,100+cross,along))
  const n=ring.length
  if(last)for(let j=0;j<n;j++)B.face(last[j],last[(j+1)%n],ring[(j+1)%n],ring[j])
  else first=ring
  last=ring
 }
 for(let j=1;j<first.length-1;j++){
  B.face(first[0],first[j+1],first[j])
  B.face(last[0],last[j],last[j+1])
 }
}
// Mitered strip with a front chamfer. One continuous sweep through the elbow
// avoids coincident slabs and resolves the opening when seen in profile.
function cut(B,P,line,r,d,t,c,lean=false){
 const section=lean?[[-1,-1,.58],[1,-1,.75],[1,1,1.04],[-1,1,.85]]:
  [[-1,-1,.50],[1,-1,.59],[1,.52,.89],[.68,1,1.32],[-.68,1,1.02],[-1,.52,.56]]
 let run=0
 const rows=line.map(([u,v,s=1],i)=>{
  const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)]
  const L=Math.hypot(u-a[0],v-a[1]),R=Math.hypot(b[0]-u,b[1]-v)
  const dx=(u-a[0])/(L||1)+(b[0]-u)/(R||1)
  const dy=(v-a[1])/(L||1)+(b[1]-v)/(R||1)
  run+=L
  const m=r*s/Math.max(.74,R?(dx*(b[0]-u)+dy*(b[1]-v))/R:1)
  return section.map(([w,h,k])=>[u-dy*m*w,v+dx*m*w,d+t*h,k,r*w,run])
 })
 sweep(B,P,rows,c)
}
// Thick apron with the underside and shadow return, differentiated from the
// raised foliage. The undercut openings are left empty through both sides.
function apron(B,P,outline,top,d,thick){
 const rows=outline.map(([u,v])=>[
  [u,v,d-thick,.42,v,u],[u,top,d-thick,.59,top,u],[u,top,d,.65,top,u],
  [u,v+.014,d,1.02,v+.014,u],[u,v+.005,d-.003,1.28,v+.005,u],[u,v,d-.008,.77,v,u]
 ])
 sweep(B,P,rows,body)
}
// A continuous square shoulder with a curved, inward-turning hoof.
// Horizontal sections are CCW as seen from above.
function foot(B,x,y,z,s,q,stations){
 const signs=s*q
 const rows=stations.map(([v,u,d,a,b,k])=>{
  const corners=[[-1,-.72],[-1,.72],[-.72,1],[.72,1],[1,.72],[1,-.72],[.72,-1],[-.72,-1]]
  if(signs<0)corners.reverse()
  return corners.map(([f,h],i)=>[s*(u+a*f),v,q*(d+b*h),k*(.91+.13*h),i*.035,v])
 })
 sweep(B,(u,v,d)=>[x+u,y+v,z+d],rows,body)
}
// A seven-panel surround interpreted from the front oblique museum view:
// three stepped backs and two returns per side. No measured panel divisions.
function lattice(B,P,l,h,lean){
 const half=l/2,o=half-.016
 for(const s of pair)cut(B,P,[[s*o,0],[s*o,h-.029]],.016,0,.019,body,lean)
 for(const v of [.017,h-.017])cut(B,P,[[-half,v],[half,v]],.017,0,.022,body,lean)
 if(!lean){
  for(const v of [.036,h-.036])cut(B,P,[[-o,v],[o,v]],.004,0,.012,edge,true)
 }
 const w=half-.032,H=h-.068
 const path=pts=>pts.map(([a,b,k])=>[a*w,.034+H*b,k])
 // The stepped key pattern touches both header and sill. Pierced hooked
 // spandrels sweep out of it, leaving an open centre and small side voids.
 const r=lean?.011:.0105
 for(const i of pair){
  const hand=pts=>path(pts.map(([a,b,k])=>[a*i,b,k]))
  cut(B,P,hand([[.68,0],[.68,.25],[.30,.25],[.30,.75],[.68,.75],[.68,1]]),r,0,.011,edge,lean)
  cut(B,P,hand([[.30,.5],[.83,.5],[.83,.68],[1,.68]]),r,0,.011,edge,lean)
  cut(B,P,hand([[.38,.50],[.46,.405],[.64,.402],[.78,.296],[.88,.30],[.945,.39,.83],[.88,.416,.45]]),.012,0,.008,fillet,true)
  if(!lean){
   cut(B,P,hand([[.30,.75],[.42,.636],[.51,.601],[.62,.61],[.675,.68,.63],[.607,.686,.24]]),.010,0,.007,fillet,true)
   cut(B,P,hand([[.792,1],[.792,.86],[.91,.86],[.91,1]]),.009,0,.009,edge,true)
   cut(B,P,hand([[.16,0],[.224,.108],[.35,.154],[.459,.145],[.534,.081],[.467,.062,.6],[.393,.089,.25]]),.01,0,.007,edge,true)
  }
 }
 for(const k of pair){
  const hand=pts=>path(pts.map(([a,b,k1])=>[a,.50+k*b,k1]))
  cut(B,P,hand([[0,.51],[0,.34],[-.168,.34],[-.168,.45],[-.30,.45]]),r,0,.011,edge,lean)
  cut(B,P,hand([[-.30,.15],[-.10,.15],[-.10,.065],[.10,.065],[.10,.15],[.30,.15]]),r*.87,0,.012,edge,lean)
  if(!lean)cut(B,P,hand([[0,.35],[.18,.35],[.18,.50]]),.009,0,.009,edge,true)
 }
}
export function bed35(B,lean=false){
 const x=54.44,z=3.18,y=.56
 const plank=(h,w,t,d,c)=>B.box(c,x,y+h,z,w,t,d)
 plank(.375,1.947,.044,.970,body)
 plank(.414,1.916,.041,.944,core)
 plank(.448,1.977,.038,1.007,body)
 plank(.471,1.996,.024,1.032,body)
 plank(.483,1.856,.012,.891,0xaf8455)
 // Recessed seat with alternate broad weft bands. Flat diffuse UV for the
 // mat instead of mapping wood rings across it. Recess shade at the back.
 const columns=lean?[-1,-.87,0,.87,1]:[-1,-.96,-.89,-.41,0,.41,.89,.96,1]
 const n=lean?12:28
 let last
 for(let j=0;j<=n;j++){
  const v=j/n
  const row=columns.map((u,i)=>{
   const t=((i+j)&1)?1:0
   const k=(.89+.15*t)*(.98-.39*Math.abs(u)**9)*(.99-.32*(1-v)**6)
   return B.point([x+.925*u,y+.4907+.0012*t,z+(v-.5)*.889],0xc39b66,k,-201,0)
  })
  if(last)for(let i=1;i<row.length;i++)B.face(last[i-1],row[i-1],row[i],last[i])
  last=row
 }
 for(const s of pair){
  B.box(body,x,y+.031,z+s*.463,2,.062,.109)
  B.box(body,x+s*.944,y+.031,z,.11,.062,.817)
  for(const q of pair)foot(B,x,y,z,s,q,[
   [.056,.901,.445,.078,.047,.64],[.077,.902,.445,.081,.054,1.06],
   [.121,.917,.446,.066,.052,1.22],[.151,.934,.446,.049,.052,.93],
   [.304,.934,.446,.049,.052,.77],[.377,.934,.446,.053,.053,.60]
  ])
  for(const side of [false,true]){
   const F=station(x,y,z,s,side),l=side?.449:.933,d=side?.962:.477
   const p0=side?[[0,.239],[.105,.245],[.159,.279],[.206,.287],[.265,.266],[.315,.204],[.405,.174]]:
       [[0,.204],[.248,.204],[.312,.215],[.385,.27],[.468,.279],[.676,.279],[.737,.266],[.799,.193],[.91,.15]]
   const both=a=>[...a.slice(1).reverse().map(([u,v])=>[-u,v]),...a]
   apron(B,F,both(p0),.37,d,.039)
   cut(B,F,both(p0).map(([u,v])=>[u,v+.014]),.008,d,.006,edge,true)
   for(const i of pair){
    const w=side?.24:.391
    const path=[[0,.29],[.16,.305],[.27,.34],[.40,.35],[.51,.339],[.55,.31],[.52,.277],[.435,.268],[.37,.285],[.39,.307,.6],[.46,.307,.3]]
    cut(B,F,path.map(([u,v,t])=>[i*u*w,v,t]),side?.009:.013,d,.009,fillet,true)
    if(!side){
     cut(B,F,[[i*.207,.322],[i*.327,.339],[i*.414,.32],[i*.537,.317],[i*.603,.345],[i*.692,.338],[i*.784,.285],[i*.836,.22],[i*.892,.233,.72]],.013,d,.009,edge,lean)
     if(!lean)cut(B,F,[[i*.043,.301],[i*.103,.275],[i*.123,.252],[i*.098,.239],[i*.068,.252,.4]],.008,d,.008,fillet,true)
     if(!lean)cut(B,F,[[i*.394,.319],[i*.447,.349],[i*.509,.338,.22]],.008,d,.007,fillet,true)
    }
    const u=side?.447:.936
    cut(B,F,[[i*(u+.028),.172],[i*(u+.028),.083],[i*(u-.071),.083],[i*(u-.071),.117],[i*(u-.019),.117]],.008,side?.983:.498,.006,edge,true)
   }
   for(const [v,depth,r,c] of [[.055,d+.028,.007,edge],[.382,d+.007,.009,edge],[.432,d+.022,.006,fillet],[.469,d+.030,.008,edge]]){
    const span=l+(v===.382?.035:.057)
    cut(B,F,[[-span,v],[span,v]],r,depth,.007,c,lean)
   }
  }
  for(const [u,w,H] of [[-.229,.526,.356],[.27,.472,.312]]){
   lattice(B,station(x+s*.975,y+.482,z+u,s,true),w,H,lean)
  }
 }
 for(const i of [-1,0,1])lattice(B,station(x+.68*i,y+.482,z-.494,1),i?.634:.726,i?.378:.443,lean)
}
// Curved, projecting relief petals. The base root is sunk into the apron,
// and the midrib and folded edges meet at the pointed end.
function lotus(B,P,u,v,d,w,h,lean){
 const n=lean?2:4
 for(let i=-n;i<=n;i++){
  const a=1.28*i/n,co=Math.cos(a),si=Math.sin(a)
  const at=(f,g,t,k)=>B.point(P(u+w*(f*co+g*si),v+h*(g*co-f*si),d+t),edge,k,100+f*w,g*h)
  const r=at(0,-.05,-.007,.47),m=at(0,.53,.014,1.53),tip=at(0,1,.003,1.12)
  const left=at(-.186,.4,.002,.52),right=at(.186,.4,.002,.83),back=at(0,.49,-.012,.48)
  const rim=lean?[r,right,tip,left]:[
   r,right,at(.16,.682,.006,.97),at(.086,.872,.005,.93),
   tip,at(-.086,.872,.005,1.04),at(-.16,.682,.006,.74),left
  ]
  for(let j=0;j<rim.length;j++){
   const p=rim[j],q=rim[(j+1)%rim.length]
   B.face(p,q,m);B.face(q,p,back)
  }
 }
}
export function table35(B,lean=false){
 const x=55.84,z=-14.23,y=1.002
 B.box(body,x,y+.302,z,.885,.036,.483)
 B.box(core,x,y+.261,z,.839,.047,.43)
 for(const s of pair){
  for(const q of pair){
   foot(B,x,y,z,s,q,[
    [0,.352,.157,.028,.029,.42],[.016,.354,.16,.039,.037,.77],
    [.041,.374,.174,.041,.034,1.14],[.060,.394,.188,.028,.027,.83],
    [.106,.405,.199,.027,.03,1.16],[.153,.401,.196,.032,.035,.97],
    [.21,.379,.176,.035,.039,.90],[.249,.377,.177,.038,.039,.64]
   ])
   if(!lean){
    const knee=(u,v,d)=>[x+s*.402+(s*d+q*u)*Math.SQRT1_2,y+v,z+q*.198+(q*d-s*u)*Math.SQRT1_2]
    lotus(B,knee,0,.093,.031,.026,.073,false)
   }
  }
  for(const side of [false,true]){
   const F=station(x,y,z,s,side),w=side?.25:.45,d=side?.45:.25
   for(const [h,r,t,c] of [[.316,.004,.007,edge],[.302,.011,.009,body],[.287,.006,.012,edge],[.243,.008,.016,edge]]){
    cut(B,F,[[-w+.001,h],[w-.001,h]],r,d-t,t,c,lean)
   }
   const outer=d-.041,u=w-.07
   const profile=[[0,.116],[.21,.116],[.35,.132],[.45,.158],[.63,.168],[.79,.16],[.91,.128],[1,.081]]
   const shape=[...profile.slice(1).reverse().map(([a,b])=>[-a*u,b]),...profile.map(([a,b])=>[a*u,b])]
   apron(B,F,shape,.25,outer,.026)
   cut(B,F,shape.map(([a,b])=>[a,b+.01]),.008,outer,.007,edge,lean)
   lotus(B,F,0,.137,outer,u*.385,.091,lean)
   for(const k of pair){
    cut(B,F,[[k*.135*u,.166],[k*.365*u,.167],[k*.492*u,.208],[k*.674*u,.218],[k*.791*u,.2],[k*.955*u,.149]],.01,outer,.009,fillet,true)
    if(!lean||!side)lotus(B,F,k*.6*u,.18,outer,u*.211,.058,lean)
    if(!lean){
     cut(B,F,[[k*.105*u,.243],[k*.21*u,.209],[k*.348*u,.204],[k*.42*u,.22],[k*.36*u,.24],[k*.28*u,.229,.4]],.006,outer,.008,fillet,true)
     cut(B,F,[[k*.70*u,.202],[k*.837*u,.232],[k*.937*u,.225],[k*.986*u,.19,.7]],.008,outer,.008,edge,true)
    }
   }
  }
 }
}
