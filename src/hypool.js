// 海晏堂西面，第十图。西向观察东侧殿宇时 +X 朝南、+Z 朝西。
// 透视图仅用于形制与相对位置比对，米制控制点为演示拟合值。
import * as T from 'three'
const {cos,sin,atan2,sqrt,abs,PI}=Math, tau=PI*2
const V=T.Vector3
const path=new T.CatmullRomCurve3([[3.2,-7.33],[5.98,-6.8],[9.04,-5.48],[10.85,-3.29],[11.17,-.68],[10.12,2.06],[7.82,4.12]].map(([x,z])=>new V(x,0,z)))
const N=32,W=1.18
function level(i){
 // Three flights separated by longer, flat resting places.
 return 3.25*(1-(Math.min(10,i)+T.MathUtils.clamp(i-12,0,8)+Math.max(0,i-22))/28)
}
function step(t,s=1,d=0){
 const p=path.getPointAt(t),n=path.getTangentAt(t)
 return [s*(p.x-n.z*d),p.z+n.x*d]
}
export function hyStair(t,side=1){
 const [x,z]=step(t,side)
 return [x,level(Math.floor(t*N+.00001)),z]
}
// Plate 10 shows elongated stepped basins on BOTH rail lines, a broad
// resting trough and an overflow sill at each end. The copperplate does not
// give contour radii, nozzle diameters or flow rates. These are fitted.
// The 1980 outline is the outer envelope, NOT the clear width of a flight.
const cuts=[0,2,4,6,8,10,13,15,17,19,22,24,26,28,30,32]
function row(s,side){
 const d=1.09*side
 return cuts.slice(1).map((end,i)=>{
   const start=cuts[i], t=start/32, u=end/32, h=.746+level(start)
   function p(f,y=h,b=0){
     const [x,z]=step(t+(u-t)*f,s,d+b);return [x,y,z]
   }
   return {start,end,h,p}
 })
}
export function hyDrops(){
 const flows=[]
 for(const s of [-1,1])for(const side of [1,-1]){
   const trays=row(s,side)
   for(const [j,{p,h}] of trays.entries()){
     const next=trays[j+1]
     // Lotus nozzle and return lip. The small offset keeps the near-
     // vertical spray's tangent defined in CPU and GPU paths alike.
     flows.push([p(.46,h+.087),p(.60),.243+(j%3)*.026,.012])
     const target=next?next.p(.22):side>0?[s*6.55,.48,2.44]:[s*9.90,.48,4.42]
     const a=next?p(.997,h+.013):p(side>0?.84:.48,h+.064,side*.26)
     flows.push([a,target,(a[1]-target[1])*.25,.042])
   }
 }
 return flows
}

const lipHalf=()=>{
 let pts=[]
 for(let i=0;i<=27;i++){
   let a=i/27*PI/2
   pts.push([4.84*sin(a),3.04+1.28*cos(a)])
 }
 pts.push([6.78,3.04])
 const side=new T.CatmullRomCurve3([[6.78,3.04],[7.38,2.28],[8.23,1.59],[8.78,.72],[8.84,-.09],[8.58,-1.57]].map(([x,z])=>new V(x,0,z)))
 return pts.concat(side.getPoints(22).slice(1).map(p=>[p.x,p.z]))
}
export function hyOutline(){
 const half=lipHalf()
 return [[-1.52,-3.08],...half.slice(1).reverse().map(([x,z])=>[-x,z]),...half,[1.52,-3.08]]
}

export function hyPool(m,{shellOnly=false}={}){
 const group=new T.Group()
 group.name='海晏堂 · 西阶与水钟'
 const {stone,bright,shade,water}=m
 const shellLabel='海晏堂 · 贝壳形石盆 · 推测生成'
 const shellRanges=new Map()
 const bins=new Map(),unit=new T.BoxGeometry(),round=new T.SphereGeometry(1,10,7)
 const v=new V(),rot=new T.Quaternion(),mx=new T.Matrix4(),nm=new T.Matrix3()
 function add(mat,g,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
   if(!bins.has(mat))bins.set(mat,{p:[],n:[],u:[],i:[]})
   const {p,n,u,i}=bins.get(mat),base=p.length/3,period=mat.userData.metres||3.2
   const a=g.attributes.position,b=g.attributes.normal||g.computeVertexNormals()||g.attributes.normal
   rot.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
   mx.compose(new V(x,y,z),rot,new V(sx,sy,sz))
   nm.getNormalMatrix(mx)
   for(let j=0;j<a.count;j++){
     v.fromBufferAttribute(a,j).applyMatrix4(mx)
     let x=v.x,y=v.y,z=v.z
     p.push(x,y,z)
     v.fromBufferAttribute(b,j).applyNormalMatrix(nm)
     n.push(v.x,v.y,v.z)
     if(abs(v.y)>.68)u.push(x/period,-z/period)
     else u.push((abs(v.z)>.66?x:z)/period,y/period)
   }
   const index=g.index?.array
   for(let j=0;j<(index?.length??a.count);j++)i.push(base+(index?index[j]:j))
 }
 const box=(mat,x,y,z,w,h,d,angle=0,roll=0)=>add(mat,unit,x,y,z,w,h,d,0,angle,roll)
 const ball=(mat,x,y,z,w,h,d,roll=0)=>add(mat,round,x,y,z,w,h,d,0,0,roll)
 function block(mat,pts,top,bottom=0){
   const shape=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)))
   const geo=bottom===top?new T.ShapeGeometry(shape):new T.ExtrudeGeometry(shape,{depth:top-bottom,bevelEnabled:false})
   add(mat,geo,0,bottom,0,1,1,1,-PI/2)
 }
 // Only the two HY36 scrolls use this seam-free topology. Reuse the
 // original grid and poles, not a tolerance weld across adjacent carvings.
 function solidScroll(g,n,k,sphere=false){
   const points=[],ids=[],map=new Map(),pos=g.attributes.position
   for(let j=0;j<=n;j++)for(let i=0;i<=k;i++){
     const col=sphere&&(j===0||j===n)?0:i%k
     const source=j*(k+1)+col
     if(!map.has(source)){
       map.set(source,points.length/3)
       points.push(pos.getX(source),pos.getY(source),pos.getZ(source))
     }
     ids.push(map.get(source))
   }
   const idx=Array.from(g.index.array,i=>ids[i])
   if(!sphere)for(const j of [0,n]){
     const p=j*(k+1),centre=new V()
     for(let i=0;i<k;i++)centre.add(new V().fromBufferAttribute(pos,p+i))
     const tip=points.length/3
     points.push(...centre.multiplyScalar(1/k).toArray())
     for(let i=0;i<k;i++){
       const a=ids[p+i],b=ids[p+i+1]
       if(j===0)idx.push(tip,a,b)
       else idx.push(tip,b,a)
     }
   }
   const out=new T.BufferGeometry()
   out.setAttribute('position',new T.Float32BufferAttribute(points,3))
   out.setIndex(idx)
   if(sphere)out.setAttribute('normal',out.attributes.position.clone())
   else out.computeVertexNormals()
   return out
 }
 function tube(mat,pts,r,n=12,k=6,loop=false,seal=false){
   const path=new T.CatmullRomCurve3(pts.map(a=>new V(...a)),loop)
   const geo=new T.TubeGeometry(path,n,typeof r==='number'?r:1,k,loop)
   if(typeof r==='function'){
     const a=geo.attributes.position
     for(let j=0;j<=n;j++){
       const t=j/n,p=path.getPointAt(t)
       for(let l=0;l<=k;l++){
         const id=(k+1)*j+l
         v.fromBufferAttribute(a,id).sub(p).multiplyScalar(r(t)).add(p)
         a.setXYZ(id,v.x,v.y,v.z)
       }
     }
     geo.computeVertexNormals()
   }
   add(mat,seal?solidScroll(geo,n,k):geo)
 }
 const lathe=(mat,x,y,z,profile,n=20)=>add(mat,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),x,y,z)
 function strip(mat,points,bottom,top,width){
   const sides=points.map(([x,z],j)=>{
     const a=points[Math.max(0,j-1)],b=points[Math.min(j+1,points.length-1)]
     const angle=atan2(b[1]-a[1],b[0]-a[0])
     return [[x+.5*width*sin(angle),z-.5*width*cos(angle)],[x-.5*width*sin(angle),z+.5*width*cos(angle)]]
   })
   for(let i=1;i<sides.length;i++)block(mat,[sides[i-1][0],...sides[i],sides[i-1][1]],top,bottom)
 }
 function scroll(mat,x,y,z,span,sign,angle=0,start=0){
   const pts=[]
   for(let i=0;i<=17;i++){
     const a=start+i*.437,r=span*(1-i/19),u=r*sign*cos(a)
     pts.push([x+u*cos(angle),y+r*sin(a),z-u*sin(angle)])
   }
   tube(mat,pts,t=>span*(.215-.139*t),21,6)
 }
 function flower(x,y,z,r,mat=bright,petals=8){
   for(let j=0;j<petals;j++){
     const a=tau*j/petals
     ball(mat,x+.52*r*cos(a),y+.52*r*sin(a),z+.014,r*.47,r*.237,r*.176,a)
   }
   ball(mat,x,y,z+.025,.24*r,.24*r,.24*r)
 }
 if(shellOnly){
   group.name=shellLabel
   carvedShell()
   return finish()
 }
 // Basin bed, water and low projecting carved rim. Water and stone are
 // distinct meshes so the same material can receive the scene clock.
 const outline=hyOutline(),edge=outline.slice(1,-1)
 block(shade,outline,.146,-.07)
 block(water,outline,.48,.48)
 strip(stone,edge,.013,.536,.268)
 strip(shade,edge,.416,.457,.293)
 strip(bright,edge,.496,.571,.316)
 strip(stone,edge,.571,.604,.244)
 strip(bright,edge,.075,.145,.311)
 // Widely splayed plinths. The bronze origins are the centres of the caps.
 const angle=atan2(.249,.802),baseLine=x=>-3.12+(x-4.10)*.249/.802
 for(const s of [-1,1]){
   function pier(mat,x,y,d,w,h,depth){
     box(mat,s*(x-d*sin(angle)),y,baseLine(x)+d*cos(angle),w,h,depth,-s*angle)
   }
   const at=(x,y,d)=>[s*(x-d*sin(angle)),y,baseLine(x)+d*cos(angle)]
   for(const [y,h,d,w,mat] of [[.44,.88,1.06,6.66,stone],[.92,.08,1.101,6.69,shade],[.984,.066,1.16,6.75,bright],[.418,.137,1.117,6.69,shade]])
     pier(mat,5.46,y,0,w,h,d)
   for(let j=0;j<6;j++){
     const seat=4.10+j*.802, x=2.84+j*1.046
     for(let [y,h,w,d,mat] of [[1.038,.045,1.011,.86,bright],[1.078,.04,.927,.773,shade],[1.124,.052,.99,.817,bright]])
       pier(mat,seat,y,0,w*.802,h,d*.85)
     // Relief panel: sunk rectangular field, octagonal double border, rosette.
     pier(shade,x,.701,.538,.997,.428,.028)
     pier(stone,x,.704,.558,.944,.379,.031)
     for(let r of [1,.81]){
       const points=[[-.284,.165],[.284,.165],[.413,.083],[.413,-.083],[.284,-.165],[-.284,-.165],[-.413,-.083],[-.413,.083]]
       tube(bright,points.map(([a,b])=>at(x+a*r,.7+b*r,.581)),.016,16,5,true)
     }
     for(let q of [-1,1])scroll(bright,...at(x+.207*q,.698,.588),.10,q,-s*angle,-PI/2)
     pier(bright,x-.509,.71,.558,.051,.453,.067)
   }
 }
 // Wide common landing and eight shared treads on the upper terrace.
 block(stone,[[-3.55,-14],[3.55,-14],[3.55,-11.445],[-3.55,-11.445]],4.4)
 box(bright,0,4.354,-12.71,7.23,.093,2.55)
 for(let j=0;j<8;j++){
   const y=4.4-(j+1)*1.15/8,z=-11.45+(j+.5)*.375
   box(stone,0,y*.5,z,6.71,y,.375)
   box(bright,0,y-.028,z+.017,6.73,.056,.395)
 }
 block(stone,[[-3.48,-8.45],[3.48,-8.45],[3.36,-6.098],[-3.36,-6.098]],3.25)
 block(stone,[[-3.38,-6.12],[3.38,-6.12],[1.895,-3.93],[-1.895,-3.93]],3.207)
 // Stone channels and balustrades run parallel to the staircase, not across it.
 const post=[[.15,0],[.15,.074],[.122,.09],[.089,.148],[.083,.229],[.139,.292],[.153,.393],[.136,.45],[.104,.476],[.118,.527],[.157,.546],[.158,.61],[0,.61]]
 function baluster(x,y,z,large){
   if(large){
     box(stone,x,y+.37,z,.265,.74,.265)
     box(bright,x,y+.099,z,.342,.196,.342)
     box(bright,x,y+.742,z,.354,.106,.354)
     lathe(bright,x,y+.782,z,[[.134,0],[.129,.067],[.068,.073],[.094,.122],[.052,.175],[0,.229]],10)
   }else lathe(bright,x,y,z,post,9)
 }
 for(const s of [-1,1]){

   const inside=Array.from({length:N+1},(_,j)=>step(j/N,s,W-.034))
   // Triangular masonry spandrel between the inclined wall and the clock seats.
   block(stone,[[s*1.42,-3.443],[s*1.91,-4.0],[s*3.16,-6.14],...inside.slice(1,23),[s*8.53,-1.904]],1.006)
   for(let j=0;j<N;j++){
     const t=j/N,u=(j+1)/N,y=level(j)
     const cell=(a,b)=>[step(t,s,a),step(t,s,b),step(u,s,b),step(u,s,a)]
     block(stone,cell(-W,W),y,-.02)
     block(bright,cell(-W+.072,W-.072),y+.008,y-.055)
     for(const side of [-1,1]){
       const d=(W-.116)*side
       block(stone,cell(d-.152,d+.152),y+.148,y-.041)
       block(bright,cell(d-.168,d+.168),y+.193,y+.136)
     }
   }
   // Projecting cornices follow the curved masonry underneath the treads.
   // Their first segment returns from the shell wall into each flight.
   for(let [h,r,mat] of [[.064,.066,bright],[.165,.034,shade],[.208,.043,bright]]){
     const line=[[s*2.001,3.29-h,-4.012],[s*2.179,3.275-h,-4.204],[s*2.895,3.262-h,-5.283],[s*3.302,3.243-h,-6.025]]
     for(let j=1;j<=29;j++){
       const [x,z]=step(j/N,s,W+.002)
       line.push([x,level(j)-h,z])
     }
     tube(mat,line,r,78,6)
   }
   for(let j=0;j<9;j++){
     const t=(j+.5)/9,x=s*(2.083+1.213*t),z=-4.101-1.811*t
     const u=new V(s*1.213,0,-1.811).normalize(),n=new V(-u.z*s,0,u.x*s)
     const heel=new V(x,3.201,z)
     const point=(d,h,k)=>heel.clone().addScaledVector(u,d).addScaledVector(n,k).setY(3.201+h).toArray()
     tube(bright,[point(-.116,-.004,.015),point(0,.117,.041),point(.104,.008,.017)],.045,9,5)
     tube(bright,[point(-.085,.108,0),point(.009,.204,.019),point(.113,.095,.002)],.046,8,5)
   }
   // The additional pools at the foot of the outer gutter are described
   // in Guo Daiheng, 重拾瑰宝圆明园. The two lobes of the 1980 plan and
   // their association with these receiving pools remain a hypothesis.
   const poolEdge=[],base=[]
   for(let j=0;j<=24;j++){
     const f=j/24,t=(9.4+22.6*f)/N,[x,z]=step(t,s,-W-.126)
     const span=.76+3.24*Math.sin(f*PI)**.64
     base.push([x,z]);poolEdge.push([x+s*span,z+.14*f])
   }
   const sidePool=base.concat(poolEdge.reverse())
   block(shade,sidePool,.138,-.025)
   block(water,sidePool,.48,.48)
   for(const [mat,b,h,d] of [[stone,.0,.509,.186],[bright,.504,.584,.243],[shade,.372,.415,.205]])
     strip(mat,[base[0],...poolEdge.slice().reverse(),base[24]],b,h,d)
   // Close the space between the stepped retaining wall and the central
   // basin without changing its lip or zodiac-seat coordinates.
   block(stone,[...inside.slice(20,32),[s*6.912,3.005],[s*7.466,2.361],[s*8.33,1.716],[s*8.896,.771],[s*8.93,-.12],[s*8.69,-1.61]],.515,.008)
   // Flowing rail mouldings. Use shallow geometric relief on each face.
   for(const side of [1,-1])for(const {p,h,start,end} of row(s,side)){
     const at=(f,off=0)=>{const [x,,z]=p(f,0,off);return [x,z]}
     function rim(mat,w,lo,hi,c=0,l=0,r=1){
       block(mat,[at(l,c-w),at((r+l)*.5,c-w),at(r,c-w),at(r,c+w),at((r+l)*.5,c+w),at(l,c+w)],h+hi,h+lo)
     }
     rim(stone,.129,-.64,-.13)
     rim(bright,.163,-.566,-.508)
     rim(shade,.14,-.243,-.181)
     rim(bright,.186,-.184,-.129)
     rim(stone,.197,-.135,-.059)
     rim(water,.141,0,0,0,.047,1)
     rim(bright,.19,-.062,.045,0,0,.05)
     rim(stone,.133,-.066,-.004,0,.965,1)
     for(const e of [-1,1]){
        rim(stone,.032,-.063,.032,e*.165)
        rim(bright,.044,.022,.052,e*.169)
        const line=[p(.018,h+.04,e*.208),p(.5,h+.04,e*.208),p(.982,h+.04,e*.208)]
        tube(bright,line,.023,6,5)
        // A low S-scroll frieze and lobed relief follow the extant gutter
        // in Peking University. The individual relief forms are schematic.
        const n=end-start===3?6:4,pts=[]
        for(let i=0;i<=n*6;i++)pts.push(p(.045+.91*i/(n*6),h-.096+.024*sin(tau*i/6),e*.199))
        tube(bright,pts,.013,n*6,4)
        for(let j of [0,1]){
          const curl=[]
          for(let k=0;k<=8;k++){
            const a=k*.73,r=1-k/12
            curl.push(p((j?1:-1)*(.414+.081*cos(a)*r)+.5,h-.374+.133*sin(a)*r,e*.137))
          }
          tube(bright,curl,.023,9,5)
        }
     }
     if(end===N){
       // Terminal outlets turn towards different catchments. The lateral
       // position is inferred, not documented in the engraving.
       const f=side>0?.84:.48
       tube(bright,[p(f,h+.012,side*.098),p(f,h+.041,side*.192),p(f,h+.057,side*.255)],.041,5,8)
       tube(shade,[p(f,h+.061,side*.256),p(f,h+.064,side*.261)],.024,3,8)
     }
     const [x,,z]=p(.46)
     lathe(bright,x,h-.02,z,[[.049,0],[.042,.042],[.071,.073],[.057,.091],[.026,.104],[.02,.04]],9)
     lathe(shade,x,h+.077,z,[[.028,0],[0,0]],8)
     // Folded, outward-facing petal tips around the end of the nozzle.
     for(let j=0;j<5;j++){
       const a=j*tau/5, q=k=>[x+k*cos(a),h+.042+k*.73,z+k*sin(a)]
       tube(bright,[q(.035),q(.072),q(.089)],t=>.019-.016*t,3,4)
     }
   }
   for(let j=0;j<10;j++){
     const z=-13.81+j*.58,y=4.4-1.15*T.MathUtils.clamp((z+11.45)/3,0,1)
     box(stone,s*3.389,y*.5+.049,z,.317,y+.098,.59)
     baluster(s*3.386,y+.108,z,j%4===0||j===9)
   }
   tube(bright,[[-13.98,4.4],[-11.62,4.4],[-11.35,4.371],[-8.55,3.30],[-8.39,3.25]].map(([z,y])=>[s*3.386,y+.771,z]),.069,28,7)
 }
 // Front wall with a double ogee pediment over its central water outlet.
 const crest=[[0,4.388],[.36,4.424],[.68,4.55],[1.09,4.334],[1.53,4.29],[1.42,4.071],[1.681,3.954],[1.948,3.945],[1.855,3.67],[1.897,3.411],[2.127,3.22]]
 const top=crest.slice(1).reverse().map(([x,y])=>[-x,y]).concat(crest)
 const wall=new T.Shape([[-2.127,.6],...top,[2.127,.6]].map(v=>new T.Vector2(...v)))
 add(stone,new T.ExtrudeGeometry(wall,{depth:.684,bevelThickness:.028,bevelSize:.036,bevelSegments:2}),0,0,-4.584)
 tube(bright,top.map(([x,y])=>[x,y,-3.84]),.070,60,7)
 tube(shade,top.map(([x,y])=>[.944*x,y-.097,-3.86]),.035,60,6)
 for(const s of [-1,1]){
   box(bright,s*1.889,2.20,-3.813,.228,2.007,.19)
   box(stone,s*1.889,1.254,-3.813,.305,.252,.274)
   box(bright,s*1.246,3.206,-3.82,1.52,.079,.235)
   box(bright,s*1.175,3.301,-3.816,1.354,.124,.187)
   tube(bright,[[1.42,4.303],[1.117,4.141],[1.016,3.72],[1.132,3.414],[1.38,3.326]].map(([x,y])=>[s*x,y,-3.757]),.068,21,7)
   scroll(bright,s*1.457,4.144,-3.732,.199,s,0,PI*.65)
   scroll(bright,s*1.685,3.785,-3.747,.19,s,0,PI*.58)
   scroll(bright,s*1.381,3.596,-3.783,.265,s,0,PI*1.44)
   for(let j=0;j<6;j++){
     const a=.14+j*.228
     tube(bright,[[s*.083,4.324,-3.74],[s*.342*sin(a),4.152+.11*sin(a),-3.665],[s*.753*sin(a),4.297-.445*cos(a),-3.738]],t=>.024+.047*sin(PI*t),10,6)
     ball(bright,s*.753*sin(a),4.297-.445*cos(a),-3.735,.047,.044,.051)
   }
   // Paired fish on the crest. The relief has no directional water jets.
   ball(bright,s*.386,4.58,-3.994,.33,.128,.165,-s*.18)
   ball(stone,s*.651,4.539,-3.992,.137,.126,.133)
   ball(shade,s*.683,4.572,-3.868,.038,.039,.024)
   tube(bright,[[s*.434,4.59,-4.02],[s*.143,4.674,-4.014],[s*.03,4.859,-4.008],[s*.126,5.035,-4.009]],t=>.097-.048*t,14,7)
   for(let j=0;j<5;j++)tube(bright,[[0,4.83,-4.007],[s*.072*j,4.998,-4.031],[s*(.067*j+.052),5.198-.05*j,-4.02]],t=>.032+.022*sin(t*PI),7,5)
 }
 const circle=(x,y,z,r,n=28)=>Array.from({length:n},(_,j)=>[x+r*sin(tau*j/n),y+r*cos(tau*j/n),z])
 for(let [r,z,w,mat] of [[.414,-3.836,.04,shade],[.371,-3.793,.043,bright],[.253,-3.758,.021,shade]])
   tube(mat,circle(0,3.58,z,r),w,28,6,true)
 flower(0,3.58,-3.755,.336,bright,12)
 ball(stone,0,3.58,-3.654,.143,.144,.108)
 ball(shade,0,3.58,-3.535,.085,.087,.024)
 // Retain the existing water mesh exactly. Its 110 points are the
 // interface with the frozen western water record, not a rib count.
 function waterBoundary(t,a){
   const wave=cos(22*a),front=T.MathUtils.smoothstep(cos(a),.61,.82)
   const r=t+.031*wave*t*(1-.85*front)
   const rim=1.81+.165*(1-front)+.808*Math.max(0,-cos(a))+(.024-.016*front)*wave
   const depth=(cos(a)>0?1.081:.462)*cos(a),outlet=1.081-.26*(1.447*sin(a)/.8)**2
   return [1.447*r*sin(a),1.275+(rim-1.275)*t**2.55+.017*wave*t*(1-t),-3.341+r*(depth*(1-front)+outlet*front)]
 }
 function carvedShell(){
   // L0124, L0223, L0376 full-size references. Broad rear crest, radiating
   // hollows and nested pendant fans. Subdivisions, profiles and depth
   // are 推测生成. No missing/damaged stone was measured from these views.
   const start=new Map(Array.from(bins,([mat,b])=>[mat,b.i.length/3]))
   const smooth=T.MathUtils.smoothstep, mix=T.MathUtils.lerp
   const wet=1.801, waterLine=Array.from({length:110},(_,j)=>{
     const a=tau*j/110
     let lo=0,hi=1
     for(let k=0;k<14;k++){
       const mid=(lo+hi)/2
       if(waterBoundary(mid,a)[1]<wet)lo=mid
       else hi=mid
     }
     const [x,,z]=waterBoundary(lo,a)
     return [x,z]
   })
   if(!shellOnly)block(water,waterLine,wet,wet)
   // One cross section, from inside floor over a rounded arris and
   // back under the foot. Shared ring vertices avoid a lighting seam.
   // V38. Sample both sides of each narrow root as well as the broad
   // convex flank. The phase varies across the shoulder, but the same
   // station runs continuously over both bevels into the outside return.
   const sectors=30, steps=[0,.118,.225,.307,.385,.443,.477,.5,.523,.557,.615,.693,.775,.882]
   const segments=sectors*steps.length, verts=[], faces=[]
   const twist=a=>1.34*sin(2*a)-.62*sin(a)+.41*sin(5*a)+.23*sin(9*a)+.13*sin(11*a)
   function station(j){
     const phase=tau*(Math.floor(j/steps.length)+steps[j%steps.length])
     let a=phase/sectors
     for(let k=0;k<12;k++)a=(phase-twist(a))/sectors
     return [a,phase]
   }
   function vertex(x,y,z){verts.push(x,y,z);return verts.length/3-1}
   const centre=vertex(0,1.275,-3.341),sole=vertex(0,1.055,-3.341)
   const rings=[]
   for(let j=0;j<segments;j++){
     const [a,phase]=station(j),s=sin(a),c=cos(a),side=Math.acos(c)
     // V37. Trace each rib along the same mesh column. At its foot the
     // angle converges toward the back centre, so the fan opens upward
     // without stair-stepping across successive rows of triangles.
     const throat=a-.305*sin(2*a)*smooth(side,.96,1.98)
     const u=throat*110/tau,k=Math.floor(u)
     const [wx,wz]=waterLine[k].map((v,i)=>mix(v,waterLine[(k+1)%110][i],u-k))
     const row=[], point=(...xyz)=>row.push(vertex(...xyz))
     const wave=.5-.5*cos(phase),fold=wave**2.6,cut=wave**16
     const flank=4*fold*(1-fold)
     const accent=.9+.094*cos(4*a)-.106*cos(11*a)+.041*cos(7*a)
     const spill=1-smooth(side,.595,.904),back=smooth(side,1.02,2.02)
     const shoulder=smooth(side,.59,1.99)
     const h=1.813+.985*shoulder**1.51+.018*back-(.005+.054*(1-spill)-.048*back)*fold*accent
     const x=1.447*s*(1-.018*fold*(1-spill))
     const z=mix(-3.341+mix(.456,1.081,smooth(c,-.236,.236))*c,-2.26-.26*(x/.8)**2,spill)
     // Broad stone shelf with separate inner and outer bevels. Move
     // the inner shoulder toward the basin, leaving the spill edge fixed.
     const width=.102+.012*back-.022*fold-.008*cut
     const central=1-smooth(side,.295,.371)
     const outer=.052-.022*spill+.015*back+(.007*flank-.018*fold)*(1-.69*spill)-.013*central
     const lipX=x-width*s,lipZ=z-width*c
     const mx=wx*(.952-.094*spill),mz=wz+(.055+.087*spill)*(-3.341-wz)
     // The submerged portion meets the same waterline as the 35 packet.
     for(let r=1;r<=6;r++){
       const t=r/6
       point(mx*t,1.275+(wet-1.275)*t**2.55,mix(-3.341,mz,t))
     }
     // Concave channels originate below the high wall. At the low open
     // shoulder the waterline itself meets the finely bevelled lip.
     const rise=h-wet-Math.min((.025+.009*back)*(1-.53*fold),(h-wet)*.63)
     for(let r=1;r<=11;r++){
       const t=r/11, bow=t*(1-t)*(1-spill)
       // The grooves gather toward the narrow lower throat inside,
       // then open out into the shoulder lobes as they reach the rim.
       // Raised shoulders frame a narrow recessed line. Keep the spine
       // readable all the way up to the lip, without painting a dark stripe.
       const groove=(.041*wave+.027*fold+.038*cut-.02*flank)*accent*bow
       const curve=Math.min(.28,.84*rise)
       point(mix(mx,lipX,t)+(.062*bow+groove)*s,
             wet+rise*t-curve*bow-Math.min(.59*groove,.34*(rise*t-curve*bow)),
             mix(mz,lipZ,t)+(.067*bow+groove)*c)
     }
     const roll=h-wet-rise
     // A shallow flat between rounded corners reads as a cut stone
     // edge in oblique views. The spillway stays below the water jets.
     for(const [f,drop] of [[.035,.39],[.14,.08],[.42,0],[.78,.022],[.94,.24],[1,1]]){
       const d=mix(-width,outer,f)
       point(x+d*s,h-roll*drop,z+d*c)
     }
     const ox=x+outer*s,oz=z+outer*c
     // Broad, curved outside flutes turn under the bowl. A rounded
     // edge on either side of each incision dies away at the bevel.
     // The crest has a longer soft runout than the incised line.
     const turn=smooth(side,.32,.92)*(1-smooth(side,1.84,2.5))
     for(const t of [.979,.947,.901,.84,.775,.71,.64,.57,.5,.429,.357,.286,.214,.143,.071,0]){
       const g=sin(t*PI/2),v=1-cos(t*PI/2),rise=smooth(t,0,.34)
       const broad=(.031-.033*wave+.008*flank)*(1-smooth(t,.71,1))
       const valley=(.032*fold+.036*cut)*(1-smooth(t,.908,1))
       const ridge=((broad-valley)*accent*(1-.26*spill)-.014*central*(1-smooth(t,.89,1)))*rise
       const sweep=g*(1+(.27+.17*c+.32*turn)*(1-g))
       point(mix((.619-.22*turn)*s,ox,sweep)+ridge*s*g,
             mix(1.055,h-roll,v)-ridge*(1-v),
             mix(-3.341+c*(c>0?.42:.26),oz,g+.76*g*(1-g)*turn)+ridge*c*g)
     }
     rings.push(row)
   }
   // L0122 and L0124 show short descending rows on the high inner wall.
   // Use the existing wall as a single surface. Counts and depth are illustrative.
   // Retain every perimeter edge, including the bevel, and the entire waterline.
   const left=segments/2-28,right=segments/2+28,low=9,high=16
   const cols=168, rows=56
   const xyz=(j,k,d)=>verts[3*rings[j][k]+d]
   const patch=[]
   for(let b=1;b<rows;b++){
     const k=low+b/8,K=Math.floor(k),v=k-K,t=b/rows
     const line=[]
     for(let a=1;a<cols;a++){
       const j=left+a/3,J=Math.floor(j),u=j-J
       function at(y,d){return mix(xyz(J,y,d),xyz(J+1,y,d),u)}
       const point=[0,1,2].map(d=>mix(at(K,d),at(K+1,d),v))
       const q=at(high,0)/.131,track=Math.round(q)
       const fade=smooth(t,0,.09)*(1-smooth(t,.92,1))
       const dx=(q-track)/.262,dy=2*((7*t)%1)-1
       const bead=Math.max(0,1-dx*dx-dy*dy)
       const channel=Math.max(0,1-((q-track)/.34)**2)
       if(abs(track)<=3)point[2]+=fade*(.021*bead**.68-.004*channel)
       line.push(point)
     }
     patch.push(line)
   }
   // Reuse old interior vertex IDs only after the full interpolation pass.
   const fine=patch.map((line,b)=>line.map((p,a)=>{
     if((a+1)%3||(b+1)%8)return vertex(...p)
     const index=rings[left+(a+1)/3][low+(b+1)/8]
     for(let d=0;d<3;d++)verts[index*3+d]=p[d]
     return index
   }))
   for(let b=1;b<fine.length;b++)for(let a=1;a<fine[b].length;a++){
     const A=fine[b-1],B=fine[b]
     faces.push(A[a-1],B[a-1],A[a],A[a],B[a-1],B[a])
   }
   // Walk clockwise around the original cutout and join to the denser grid.
   function stitch(edge,inner){
     let i=0,j=0
     while(i+1<edge.length||j+1<inner.length){
       if((i+1)*(inner.length-1)<=(j+1)*(edge.length-1)){
         faces.push(edge[i],edge[i+1],inner[j]);i++
       }else{faces.push(edge[i],inner[j+1],inner[j]);j++}
     }
   }
   const rim=k=>rings.slice(left,right+1).map(line=>line[k])
   stitch(rings[left].slice(low,high+1),fine.map(line=>line[0]))
   stitch(rim(high),fine.at(-1))
   stitch(rings[right].slice(low,high+1).reverse(),fine.map(line=>line.at(-1)).reverse())
   stitch(rim(low).reverse(),fine[0].slice().reverse())
   for(let j=0;j<segments;j++){
     const A=rings[j],B=rings[(j+1)%segments]
     faces.push(centre,A[0],B[0])
     for(let k=1;k<A.length;k++)if(j<left||j>=right||k<=low||k>high)faces.push(A[k-1],A[k],B[k-1],B[k-1],A[k],B[k])
     faces.push(A.at(-1),sole,B.at(-1))
   }
   function mesh(mat,p,i){
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
     geo.setIndex(i);geo.computeVertexNormals();add(mat,geo)
   }
   mesh(stone,verts,faces)
   // Four overlapping fan-shaped reliefs. Each has a rolled return
   // and closed sides, with the upper tier set forward of the one below.
   // The three fans above the pendant band show different scales of
   // relief in L0376. Model a lobed lower tier with paired knobs, broader
   // fluted leaves with central veins, then increasingly fine upper folds.
   // Counts, relief and carving sequence are illustrative, not measured.
   // V39 L0124, L0376. Wider fan and visible rows of small beads.
   const layers=[[.54,.82,9,.024,16],[.414,.60,11,.014,16],[.305,.416,13,.011,10],[.222,.231,15,.009,8]]
   for(const [layer,[width,length,count,cut,spokes]] of layers.entries()){
     const p=[],idx=[],steps=count*spokes,arc=1.52
     const profile=[[.964,.007],[.986,.008],[1,-.004],[.99,-.026],[.89,-.19],[.75,-.19],[.61,-.19],[.47,-.19],[.33,-.19],[.19,-.19],[.06,-.19]]
     const front=layer===0?[.06,.24,.48,.63,.688,.725,.76,.787,.812,.843,.867,.889,.916,.94]:layer===1?[.06,.235,.44,.59,...Array.from({length:25},(_,j)=>.64+j*.013)]:[.06,.235,.44,.59,.71,.807,.883,.938]
     const n=profile.length+front.length-1
     const fan=(t,u,bevel=0)=>{
       // Vary the angle between successive ribs, easing toward each lateral
       // return. The carved details stay centred on their own leaf.
       const a=u+(.037-.005*layer)*sin(2*PI*u/arc)+.009*sin(4*PI*u/arc)
       const flute=PI*count*u/arc, crest=.5+.5*cos(flute)
       const lobe=crest**.53, edge=(1-crest)**4
       const shaping=1+.087*cos(5*a)+.054*cos(7*a+.39*layer)
       const r=t*(1-cut*(1-lobe)*t**3/width)*(1+.016*cos(7*a+.42*layer)*t*t)
       const x=width*r*sin(a),y=2.052-.078*(1-r)**2-r*(.129+(length-.129)*cos(a))
       const bell=(centre,size)=>Math.exp(-(((t-centre)/size)**2))
       const boss=(centre,size)=>bell(centre,size)*crest**3
       const leaf=smooth(t,.47,.77)*(1-smooth(t,.89,.99))
       const line=crest**7, hollow=4*line*(1-line)
       const carving=layer===0?
         .039*boss(.786,.036)+.031*boss(.893,.029)-.012*hollow*leaf:
         layer===1?(.006*line-.006*hollow)*leaf+
           .012*crest**4*(bell(.705,.021)+bell(.770,.022)+bell(.835,.022)+bell(.900,.023)):
         layer===2?(.008*line-.003*hollow)*leaf:.004*line*leaf
       const relief=cut*(1.11*lobe-.57-.34*edge)*t
       const under=layer===0?.009*bell(.713,.03):.006*bell(.883,.029)*(1-.77*lobe)
       const pad=(.041+.009*smooth(abs(x),.13,.26))*smooth(y,1.2,1.38)*(1-.69*smooth(y,1.72,1.98))
       const z=-2.256+pad-.46*x*x-.65*Math.max(0,1.745-y)**2-.52*Math.max(0,y-1.855)**1.4
               +layer*.026+(relief+carving-under)*shaping+bevel
       return [x,y,z]
     }
     for(let j=0;j<=steps;j++){
       const a=(2*j/steps-1)*arc
       for(let i=0;i<=n;i++){
         const [t,b]=i<front.length?[front[i],0]:profile[i-front.length]
         const pt=fan(t,a,b)
         // A shallow rolled back at the crown clears the upper cascade.
         if(i>=front.length+4)pt[2]=Math.max(pt[2],-2.335-.53*pt[0]**2-.19*(1-smooth(pt[1],1.62,1.82))+.012*layer)
         p.push(...pt)
         const here=j*(n+1)+i,next=here+n+1
         if(j<steps){
           const right=i<n?1:-n
           idx.push(here,here+right,next,next,here+right,next+right)
         }
       }
       if(j===0||j===steps){
         const base=j*(n+1)
         // Pair the two sides by radial station. A single fan from the
         // inner corner crossed the concave carving on both end caps.
         const ridge=front.length+2
         const station=i=>i<front.length?front[i]:profile[i-front.length][0]
         let lo=0,hi=n
         while(hi-lo>1){
           const advance=hi===ridge||(lo<ridge&&station(lo+1)<=station(hi-1))
           const mid=advance?lo+1:hi-1
           if(j===0)idx.push(base+hi,base+mid,base+lo)
           else idx.push(base+hi,base+lo,base+mid)
           if(advance)lo++;else hi--
         }
       }
     }
     mesh(layer%2===0?stone:bright,p,idx)
   }
   for(const sign of [-1,1]){
     const roll=[]
     for(let j=0;j<18;j++){
       const a=-1.28+j*.335,r=.082-.0035*j
       roll.push([sign*(.384+r*cos(a)),1.87+r*sin(a),-2.33+.048*sin(j*PI/17)])
     }
     tube(stone,roll,t=>.031-.016*t,20,7,false,true)
     add(stone,solidScroll(round,7,10,true),sign*.382,1.864,-2.327,.099,.092,.044)
   }
   for(const [mat,b] of bins){
     const lo=start.get(mat)||0,hi=b.i.length/3
     if(mat!==water&&hi>lo)shellRanges.set(mat,[lo,hi])
   }
 }
 carvedShell()
 lathe(stone,0,.47,-3.34,[[.89,0],[.879,.462],[.732,.603],[.741,.665],[.624,.712],[0,.712]],28)
 lathe(stone,0,1.26,-3.04,[[.35,0],[.426,.12],[.333,.219],[.232,.29],[.229,.923],[.292,1.043],[.289,1.199],[.579,1.598],[.628,1.659],[.623,1.69],[.562,1.69],[.426,1.513],[0,1.513]],40)
 for(let j=0;j<16;j++){
   const a=j*tau/16
   tube(bright,[[.206,1.541],[.195,2.111],[.285,2.392],[.38,2.593],[.591,2.863]].map(([r,y])=>[r*sin(a),y,-3.04+r*cos(a)]),t=>.041-.019*t,13,6)
 }
 lathe(water,0,2.938,-3.04,[[.588,0],[0,0]],48)
 // Jagged rock mound. Keep individual stones mostly submerged at the foot.
 // L0051, L0124 and L0376 show irregular, clustered relief under the shell.
 // The ridges are illustrative. Keep all old centres and the old face budget.
 const rock=new T.IcosahedronGeometry(1,1),baseRock=rock.attributes.position.clone()
 function lump(phase){
   const attr=rock.attributes.position
   for(let i=0;i<attr.count;i++){
     const x=baseRock.getX(i),y=baseRock.getY(i),z=baseRock.getZ(i)
     const vein=sin(4.8*x+1.83*y+2.7*z+phase)
     const cleft=cos(3.7*y-2.1*x+phase*.51+z)
     const r=1+.108*vein+.081*cleft-.177*Math.exp(-19*vein*vein)
     attr.setXYZ(i,x*r+.095*y*sin(phase),y*r*(1-.13*y*y),z*r)
   }
   rock.computeVertexNormals()
   // Smooth across the duplicated corners of the non-indexed triangles.
   const n=rock.attributes.normal,accum=new Map(),keys=[]
   for(let i=0;i<n.count;i++){
     const key=[attr.getX(i),attr.getY(i),attr.getZ(i)].map(x=>Math.round(x*1e6)).join(',')
     if(!accum.has(key))accum.set(key,new V())
     accum.get(key).add(new V().fromBufferAttribute(n,i))
     keys.push(key)
   }
   for(const normal of accum.values())normal.normalize()
   for(let i=0;i<n.count;i++){
     const a=accum.get(keys[i])
     n.setXYZ(i,a.x,a.y,a.z)
   }
   return rock
 }
 let seed=2111
 function rnd(){return ((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
 for(let j=0;j<5;j++){
   const half=2.38-j*.295
   for(let k=-7;k<=7;k++){
     if(abs(k)>7-j*.9)continue
     const x=k*half/(7-j*.9)+rnd()*.129,z=-1.715-.322*j-.169*rnd()-.175*abs(x)
     const h=.296+.14*j+.18*rnd()-.074*abs(x)
     add(j%3===0?shade:stone,lump(3.73*k+1.67*j),x,.403,z,.226+rnd()*.162,h,.278+rnd()*.096,.06,rnd(),(rnd()-.5)*.607)
   }
 }
 // Low front clock nozzle and petalled catch-dish.
 lathe(stone,0,0,2.4,[[.455,0],[.463,.433],[.373,.534],[.341,.604],[.385,.641],[.501,.685],[.551,.743],[.57,.841],[.553,.85],[.482,.85],[.428,.794],[.256,.79],[.231,.877],[.176,.917],[.151,.964],[.184,.984],[.188,1.034],[0,1.034]],42)
 for(let j=0;j<24;j++){
   const a=tau*j/24
   tube(bright,[[.335,.609],[.417,.66],[.53,.708],[.556,.779]].map(([r,y])=>[r*sin(a),y,2.4+r*cos(a)]),t=>.011+.043*sin(t*PI),8,6)
   ball(bright,.151*sin(a),1.035,2.4+.151*cos(a),.03,.044,.03)
 }
 lathe(water,0,.846,2.4,[[.555,0],[.247,0]],40)
 lathe(shade,0,1.034,2.4,[[.125,0],[.094,.016],[0,.016]],24)
 // The two carved animals and opposed scrolls follow the low front lip.
 const rimZ=x=>3.04+1.28*sqrt(Math.max(0,1-(x/4.84)**2))
 for(let s of [-1,1]){
   const relief=(mat,pts,size,n=17)=>tube(mat,pts.map(([x,y,d])=>[s*x,y,rimZ(x)+(d||.012)]),size,n,7)
   relief(bright,[[.11,.597],[.39,.654],[.55,.878],[.42,.903],[.479,.786],[.69,.737],[1.22,.867],[1.353,.772],[1.211,.716]],t=>.069-.021*t,25)
   relief(stone,[[.33,.60],[.74,.632],[1.075,.761],[1.149,.656]],.043)
   relief(bright,[[1.73,.688],[1.93,.706],[2.232,.834],[2.556,.965],[2.875,.833],[3.028,.732],[3.271,.679],[3.529,.78],[3.482,.919],[3.344,.905]],t=>.04+.128*sin(t*PI)**1.3,39)
   relief(stone,[[1.738,.706],[1.973,.719],[2.10,.86],[2.393,.931],[2.656,1.013],[2.966,.937]],.067)
   // Chiselled cloud curls, swept brow, bifurcate tail and low paws.
   const line=(p,r=.035,n=13)=>relief(bright,p,t=>r*(1-.84*t*t),n)
   line([[3.066,.732],[3.328,.814],[3.512,.976],[3.723,1.046],[3.818,.91],[3.668,.932]],.092,19)
   line([[3.138,.747,.082],[3.245,.831,.1],[3.248,.994,.137],[3.143,.966,.11],[3.215,.889,.078]],.047)
   line([[2.488,.965,.104],[2.677,.917,.133],[2.892,.809,.118],[3.045,.744,.135],[3.297,.743,.153]],.027)
   line([[2.079,.852],[2.243,1.022],[2.49,1.144],[2.632,1.081]],.054)
   for(let i=0;i<4;i++){
     const x=2.093+.115*i,y=.844+.04*i
     line([[x,y,.12],[x+.026,y+.08,.135],[x+.134,y+.109,.134]],.024,9)
   }
   ball(bright,s*1.953,.801,rimZ(1.953)+.072,.157,.147,.131,s*.24)
   ball(bright,s*1.792,.77,rimZ(1.792)+.114,.11,.063,.084,s*.07)
   ball(shade,s*1.898,.832,rimZ(1.898)+.188,.019,.019,.019)
   line([[1.852,.842,.178],[1.923,.89,.182],[2.039,.906,.182],[2.099,.953,.153]],.037)
   line([[1.923,.901,.072],[2.014,.97,.107],[2.125,1.124,.067],[2.179,1.128,.044]],.041)
   line([[1.777,.747,.161],[1.701,.815,.149],[1.661,.828,.134],[1.668,.784,.116]],.035)
   line([[1.892,.716,.157],[1.82,.665,.164],[1.738,.665,.139],[1.66,.704,.114]],.034)
   line([[1.778,.74,.147],[1.594,.726,.113],[1.45,.841,.128],[1.365,.803,.097]],.018)
   for(let j=0;j<3;j++)line([[2,.795+.024*j,.178],[2.108+.027*j,.74+.058*j,.167],[2.136+.043*j,.927+.041*j,.124]],.031)
   for(let offset of [.0,.644]){
     const x=2.165+offset
     relief(bright,[[x+.197,.885,.115],[x+.063,.785,.161],[x+.124,.685,.139],[x+.019,.626,.121]],t=>.069-.019*t,15)
     for(let i=0;i<3;i++)line([[x+.043,.648,.126],[x-.003,.636,.147+i*.024],[x-.047-i*.019,.596,.132+i*.023]],.029,7)
   }
   // Interlocking acanthus at the clock centre and the two returns.
   line([[.055,.608],[.235,.666],[.335,.821],[.192,.887],[.164,.821],[.256,.802]],.046)
   line([[.357,.643,.052],[.584,.716,.074],[.681,.972,.098],[.801,.979,.063],[.711,.891,.052]],.056)
   line([[.527,.647,.071],[.811,.658,.076],[1.021,.781,.069],[1.29,.836,.071]],.043)
   line([[.741,.651,.133],[.917,.635,.134],[1.027,.708,.087],[1.143,.684,.114]],.033)
   for(let j=0;j<4;j++){
     const x=3.81+j*.266
     scroll(bright,s*x,.688,rimZ(x),.127,s,-s*.79,-PI/2)
   }
   for(let j=0;j<3;j++)scroll(bright,s*(5.083+j*.589),.737,3.04,.204,s,0,-PI/2)
   for(let j=0;j<2;j++){
      const x=5.128+j*.693
      line([[x,.60],[x+.202,.674],[x+.289,.87],[x+.396,.902],[x+.484,.826]],.071)
   }
   flower(s*6.637,.698,3.09,.242)
   for(let j=0;j<5;j++){
     const x=6.824+j*.177,z=3.003-j*.231
     scroll(bright,s*x,.717,z,.201,s,.887*s,-PI/2)
   }
 }
 return finish()
 function finish(){
  // Merge by material while preserving normals and UVs. No static water
  // geometry shares a draw call with stone.
  for(const [mat,b] of bins){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
    geo.setAttribute('normal',new T.Float32BufferAttribute(b.n,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(b.u,2))
    geo.setIndex(b.i)
    geo.computeBoundingSphere()
    const obj=new T.Mesh(geo,mat)
    obj.castShadow=mat!==water
    obj.receiveShadow=true
    if(shellOnly)obj.name=shellLabel
    const range=shellRanges.get(mat)
    if(range)obj.userData.shell36={range,label:shellLabel}
    group.add(obj)
  }
  return group
 }
}
