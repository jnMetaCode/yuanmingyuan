// Movable study exhibits only. Distances are staging parameters, not
// object measurements. Evidence/uncertainty: docs/29-器物.md.
import * as T from 'three'
const PI=Math.PI,tau=PI*2, V=T.Vector3, both=[-1,1]
const plum=0x6f382b, grain=0x8f5139, edge=0xb8734d, recess=0x391e1a, ebony=0x38282a
const brass=0xd1a25d,gild=0xf4cf84,brz=0x99663a
// A single indexed mesh per finish. No instancing, textures or custom
// shaders required by the CPU renderer. Local coordinates stay near zero.
export function furnish24(r,h,group){
 const id=r.id,side=id==='ZD05'?1:['ZD06','ZD07'].includes(id)?-1:0
 const bins=new Map(),tiles=['木作','金属','釉面','羽片或鼓面','石玉']
 const wo=0,met=1,por=2,fe=3,jade=4
 let aim,stand
 function add(g,c,x=0,y=0,z=0,kind=wo,rot,fx){
   if(!g.attributes.normal)g.computeVertexNormals()
   let b=bins.get(kind)
   if(!b)bins.set(kind,b={v:[],n:[],c:[],i:[]})
   const base=b.v.length/3, col=new T.Color(c), q=new V(), face=new V()
   const a=g.attributes.position,n=g.attributes.normal
   const matrix=rot?new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)):null
   const min=new V(),max=new V()
   g.computeBoundingBox();min.copy(g.boundingBox.min);max.copy(g.boundingBox.max)
   const height=Math.max(.001,max.y-min.y)
   for(let i=0;i<a.count;i++){
     q.fromBufferAttribute(a,i);face.fromBufferAttribute(n,i)
     const t=(q.y-min.y)/height
     let tone=.86+.14*t+.05*face.y
     if(kind===wo)tone+=.045*Math.cos(q.z*133+q.x*9+q.y*8)+.015*Math.sin(q.x*205-q.z*30)
     if(kind===met){
       // Soft highlights and variation continue through the two render paths.
       tone+=.06*Math.sin(34*q.x+11*q.z+17*q.y)+.038*Math.cos(95*q.z-53*q.x)
       tone+=.29*Math.pow(Math.max(0,.53*face.x+.26*face.y+.806*face.z),14)
       if(face.x*q.x+face.z*q.z<-.021)tone*=.58
     }
     if(fx)tone*=fx(i,q,t,face)
     if(matrix){q.applyMatrix4(matrix);face.applyMatrix4(matrix)}
     b.v.push(q.x+x,q.y+y,q.z+z);b.n.push(face.x,face.y,face.z)
     b.c.push(col.r*tone,col.g*tone,col.b*tone)
   }
   if(g.index){for(let i of g.index.array)b.i.push(base+i)}
   else for(let i=0;i<a.count;i++)b.i.push(base+i)
   g.dispose()
 }
 const box=(x,y,z,w,a,d,c=plum,k=wo,rot)=>add(new T.BoxGeometry(w,a,d),c,x,y,z,k,rot)
 function spin(x,y,z,P,c,k=wo,m=28,rot,fx){
   add(new T.LatheGeometry(P.map(([a,b])=>new T.Vector2(a,b)),m),c,x,y,z,k,rot,fx)
 }
 function rod(path,r,c,k=wo,rings=6,segs=12){
   add(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new V(...p))),segs,r,rings,false),c,0,0,0,k)
 }
 const ring=(x,y,z,R,a,c,k=met,ab=false,m=36)=>add(new T.TorusGeometry(R,a,6,m),c,x,y,z,k,ab?null:[PI/2,0,0])
 function slab(x,y,z,w,H,d,c,k=wo,bevel=.006){
   // Mitred, bevelled rim around a closed panel. Flat normals at the arrises.
   const p=[],a=w/2,b=d/2,e=Math.min(bevel,H*.4,w*.25,d*.25)
   const rect=(v,s)=>[[-a+s,v,-b+s],[-a+s,v,b-s],[a-s,v,b-s],[a-s,v,-b+s]]
   const layers=[rect(-H/2,e),rect(-H/2+e,0),rect(H/2-e,0),rect(H/2,e)]
   function quad(A,B,C,D){p.push(...A,...B,...C,...C,...D,...A)}
   quad(...layers[0].slice().reverse());quad(...layers[3])
   for(let j=0;j<3;j++)for(let i=0;i<4;i++){
     const l=layers[j],u=layers[j+1],q=(i+1)%4;quad(l[i],l[q],u[q],u[i])
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));add(g,c,x,y,z,k)
 }
 // Closed, copper-free joinery silhouettes, not a claim about original joints.
 function trestle(x,z,W,D,H,offering=false){
   const X=W/2-(offering?.225:.083),Z=D/2-.075
   slab(x,H-.045,z,W,.072,D,plum)
   slab(x,H-.010,z,W-.032,.016,D-.032,grain,wo,.003)
   slab(x,H-.0075,z,W-.136,.015,D-.136,plum,wo,.002)
   slab(x,H-.085,z,W-.068,.018,D-.068,edge)
   slab(x,H-.117,z,X*2+.052,.052,Z*2+.05,recess)
   slab(x,H-.147,z,X*2+.086,.018,Z*2+.082,grain)
   for(const s of both){
     slab(x,H-.195,z+s*Z,X*2,.085,.048,plum)
     slab(x,H-.224,z+s*(Z+.024),X*2,.016,.011,grain)
     // Beading returns around the side. The two decorative fillets frame a recessed apron.
     slab(x,H-.173,z+s*(Z+.024),X*2,.008,.009,grain)
     slab(x+s*(X+.027),H-.224,z,.009,.016,Z*2,grain)
     slab(x+s*(X+.027),H-.173,z,.009,.008,Z*2,grain)
     slab(x+s*X,H-.202,z,.055,.11,Z*2,plum)
     for(const y of [.189,.232])slab(x+s*X,y,z,.042,.036,Z*2,grain)
     if(offering){
       // Upturned ends, sightline below the central plaque.
       for(let j=0;j<5;j++){
         const t=j/4
         box(x+s*(W/2-.117+t*.112),H+.009+t*t*.052,z,.036,.026,D-.008,grain,wo,[0,0,s*(t*.69)])
       }
     }
     for(const l of both){
       const X0=x+s*X,Z0=z+l*Z
       slab(X0,H*.46,Z0,.091,H*.91,.091,plum,wo,.01)
       for(const sx of both)box(X0+.031*sx,H*.402,Z0+l*.045,.008,H*.637,.008,grain)
       slab(X0,.044,Z0,.104,.071,.104,recess)
       slab(X0,.084,Z0,.098,.021,.098,grain)
       slab(X0,H-.326,Z0,.095,.011,.095,grain,wo,.003)
       slab(X0-s*.011,.017,Z0-l*.007,.118,.034,.112,plum)
       // Curved apron return with a raised bead and recessed shoulder.
       for(const [off,rad,color] of [[0,.028,plum],[.024,.006,edge]]){
         rod([[.021,.374],[.065,.346],[.091,.278],[.172,.248],[.245,.223]].map(([u,v])=>[X0-s*u,H-v,Z0+off*l]),rad,color)
       }
     }
   }
 }
 // Sight through the open frame is important from the centre aisle.
 // This temporary seat uses a round top, recessed waist and five curved legs.
 // Only the drum cradle uses a shortened version, not a dated fitting.
 function roundFrame(x,z,H,R,low=false){
   const face=0x78432c, body=0x683321, lip=0xad6742, dark=0x391e15
   const h=low?.76:1, shoulder=H-.118*h, foot=.074
   // Framed panel, raised bead, waist and apron. The inner panel is flush.
   const top=[[0,-.135],[.83,-.135],[.88,-.127],[.9,-.114],[.88,-.1],[.821,-.092],[.818,-.064],[.89,-.059],[.967,-.054],[.998,-.046],[1,-.021],[.982,-.01],[.95,-.006],[.943,0],[.921,.003],[.9,0],[.89,-.005],[.765,-.005],[.75,-.008],[.74,0],[.54,0],[0,0]]
   spin(x,H,z,top.map(([u,v])=>[u*R,h*v]),face,wo,24,null,(i,p,t,n)=>{
     const a=Math.hypot(p.x,p.z)/R
     return t>.91?.46+.64*a+.079*Math.sin(73*p.z+3*Math.sin(8*p.x)):1+Math.min(0,.56*n.y)
   })
   ring(x,H-.034*h,z,.998*R,.0036,lip,wo,false,24)
   ring(x,H-.095*h,z,.845*R,.0038,lip,wo,false,24)
   // Continuous open bottom hoop, on five low shoes. No filled pedestal.
   spin(x,0,z,[[.635,.028],[.817,.028],[.855,.034],[.86,.053],[.838,.068],[.777,.074],[.638,.07],[.612,.061],[.606,.038],[.635,.028]].map(([r,v])=>[r*R,v]),body,wo,24)
   ring(x,.056,z,.85*R,.004,lip,wo,false,24)
   for(let k=0;k<5;k++){
     const a=tau*(k+.5)/5, A=Math.sin(a),B=Math.cos(a)
     const point=(u,v,o=0)=>[x+A*(R*u+o),foot+(shoulder-foot)*v,z+B*(R*u+o)]
     const [X,Y,Z]=point(.752,0)
     spin(X,0,Z,[[0,0],[.025,0],[.032,.008],[.033,.017],[.027,.028],[.027,.036],[0,.036]],dark,wo,8)
     // Vary the leg section and sweep each shoulder into the apron.
     const profile=[[.746,0,.028],[.792,.037,.033],[.785,.077,.025],[.706,.147,.018],[.663,.236,.018],[.666,.36,.018],[.728,.53,.019],[.865,.715,.024],[.971,.857,.031],[.99,.924,.037],[.95,.975,.038],[.8,1.02,.035]]
     const mesh=[],ix=[],ridge=[]
     for(const [n,[u,v,r]] of profile.entries()){
       const [cx,cy,cz]=point(u,v)
       ridge.push(point(u,v,r*.93))
       for(let j=0;j<8;j++){
         const b=tau*j/8
         mesh.push(cx+Math.sin(a+b)*r,cy,cz+Math.cos(a+b)*r)
         if(n){
           const i=(n-1)*8+j,q=(n-1)*8+(j+1)%8
           ix.push(i,q,i+8,q,q+8,i+8)
         }
       }
     }
     const leg=new T.BufferGeometry()
     leg.setAttribute('position',new T.Float32BufferAttribute(mesh,3));leg.setIndex(ix)
     add(leg,body,0,0,0,wo,null,(i,q,t)=>.82+.32*Math.cos(i*tau/8)+.16*t)
     rod(ridge,.0038,lip,wo,4,11)
     const sweep=[]
     for(let j=0;j<=8;j++){
       const w=a+tau*j/40,t=Math.sin(j*PI/8),d=R*(.96-.142*t)
       sweep.push([x+Math.sin(w)*d,shoulder-h*(.069-.058*t),z+Math.cos(w)*d])
     }
     rod(sweep,.013,face,wo,6,8)
     rod(sweep.map(([x,y,z])=>[x,y-.011,z]),.003,lip,wo,4,8)
   }
 }
 function pairStand(x,z,H){roundFrame(x,z,H,H>1?.245:.204)}
 function vase(x,y,z,type){
   const a=type===0
   const P=a?[[.077,0],[.081,.011],[.08,.025],[.074,.03],[.074,.046],[.087,.098],[.106,.172],[.117,.225],[.118,.256],[.113,.278],[.1,.295],[.07,.306],[.043,.314],[.033,.329],[.034,.35],[.043,.36],[.043,.368],[.035,.369],[.028,.353],[.027,.33],[.036,.299],[.085,.278],[.104,.25],[.073,.076],[0,.032]]:
    [[.072,0],[.075,.016],[.074,.025],[.085,.034],[.109,.076],[.118,.119],[.116,.16],[.107,.199],[.088,.23],[.059,.257],[.044,.284],[.038,.32],[.039,.387],[.043,.429],[.058,.452],[.061,.46],[.059,.466],[.051,.464],[.038,.435],[.032,.392],[.032,.322],[.039,.277],[.096,.194],[.105,.108],[.07,.044],[0,.037]]
   spin(x,y,z,P,type===2?0xb9d4cc:a?0x224c98:0x1f5797,por,48,null,(i,p,t,n)=>n.y<-.4?.7:1+.055*Math.sin(t*56)+.026*Math.cos(p.x*369))
   ring(x,y+.006,z,a?.078:.073,.004,0xc7bc9b,por)
 }
 function fan(x,z){
   spin(x,0,z,[[0,0],[.188,0],[.195,.027],[.187,.04],[.145,.057],[.111,.089],[.08,.127],[.045,.153],[.024,.197],[.021,1.41],[.035,1.425],[.051,1.45],[.027,1.53],[0,1.55]],ebony)
   for(const y of [.045,.182,1.302,1.396,1.446])ring(x,y,z,y<.1?.17:y>1.42?.051:.026,.005,brass)
   // Barrow's account calls the fans circular and names Argus wing feathers.
   // The layout, shaft curvature, spots and mounting are interpretive.
   const C=1.967,hand=Math.sign(x)
   spin(x,1.33,z,[[.021,0],[.021,.606],[.04,.637],[.001,.665]],ebony,wo,16)
   for(const [tier,count,R,W,N,M] of [[0,29,.538,.074,20,8],[1,19,.31,.065,13,6]]){
     for(let j=0;j<count;j++){
       const a=tau*(j+.33*tier)/count,l=R*(1+.016*Math.sin(7*a)+.011*Math.cos(3*a))
       const sin=Math.sin(a),cos=Math.cos(a),curl=hand*(.052+.013*Math.cos(a*13))
       const pos=[],ix=[],line=[]
       for(let k=0;k<=N;k++){
         const t=k/N,r=l*t
         const width=W*(.03+.97*Math.min(1,t*1.9))*Math.sqrt(Math.min(1,.002+(1-t)*5))
         const bend=curl*t*t*t
         const camber=.044+.054*tier+.026*t*t+.005*Math.sin(13*a)*t
         for(let i=0;i<=M;i++){
           const u=2*i/M-1
           // Spread out the distal vane and overlap the next feather.
           const d=width*u*(1+.18*u*hand)*(1+.059*Math.cos(5*k+3*j+i))+bend
           pos.push(x+sin*r+cos*d,C+cos*r-sin*d,z+camber+width*(.22*hand*u-.11*u*u))
           if(k&&i){
             const q=(k-1)*(M+1)+i
             ix.push(q-1,q,q+M,q,q+M+1,q+M)
           }
         }
         if(k%3===0)line.push([x+sin*r+cos*bend,C+cos*r-sin*bend,z+camber+.001])
       }
       const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix)
       const palette=tier?[0x68422d,0x805638,0x976940]:[0xb08656,0xb49064,0xb88c60,0x977046]
       add(g,palette[j%palette.length],0,0,0,fe,null,i=>{
         const u=(i%(M+1)-M/2)*hand,v=Math.floor(i/(M+1))
         // Hints of darker ocelli on one vane. Quills remain visible on the other.
         if(u===0)return 1.37
         const bars=.87+.16*Math.cos(2.55*v+1.34*Math.abs(u)+j)
         if(v<N*.37)return .61*bars
         if(u<0||tier)return bars*(v===N?.65:1)
         const e=(v+.43*Math.sin(7*a))%4-2
         const spot=Math.hypot((u-2)*.92,e)
         return spot<.57?1.86:spot<1.4?.21:spot<1.82?1.36:bars*.64
       })
       rod(line,tier?.0015:.0019,tier?0xb48452:0xdaae75,fe,4,7)
     }
   }
   spin(x,C,z,[[0,0],[.057,0],[.067,.066],[.065,.102],[.054,.111],[.029,.12],[0,.12]],ebony,wo,28,[PI/2,0,0])
   ring(x,C,z+.108,.058,.003,brz,met,true)
 }
 function clock(y){
   const B=0x53362c
   for(const i of both)for(const k of both){
     spin(i*.217,y,k*.114,[[0,0],[.034,0],[.038,.007],[.026,.012],[.034,.026],[.029,.042],[.018,.049],[.028,.057]],brass,met,16)
     spin(i*.216,y+.655,k*.111,[[.022,0],[.024,.019],[.014,.027],[.022,.044],[.024,.062],[.017,.077],[.007,.08],[.007,.096],[0,.1]],brass,met,16)
   }
   for(const [t,w,d,a,c] of [[.066,.559,.34,.028,ebony],[.091,.532,.318,.023,B],[.111,.507,.308,.017,grain],[.354,.482,.284,.478,ebony],[.605,.515,.313,.036,B],[.631,.535,.328,.022,grain],[.652,.558,.343,.024,ebony],[.676,.368,.24,.028,B],[.706,.29,.189,.033,ebony],[.735,.227,.15,.03,B]])slab(0,y+t,0,w,a,d,c)
   for(const s of both){
     for(let j=0;j<8;j++)box(s*.242,y+.195+j*.044,0,.006,.019,.157,0x967253,met)
     for(const z of [-.137,.137])spin(s*.218,y+.119,z,[[.023,0],[.027,.032],[.018,.048],[.014,.401],[.021,.416],[.024,.451],[.028,.47]],brass,met,16)
     for(const k of both)ring(s*.157,y+.354+.161*k,.15,.021,.006,brass,met,true,16)
   }
   rod([[-.089,y+.748,0],[-.09,y+.78,0],[-.057,y+.813,0],[.057,y+.813,0],[.09,y+.78,0],[.089,y+.748,0]],.009,brass,met,7,19)
   const C=y+.359
   slab(0,C,.147,.386,.405,.015,brz,met)
   spin(0,C,.156,[[0,-.005],[.189,-.005],[.184,.006],[0,.006]],0xeee1bc,met,60,[PI/2,0,0])
   for(const [R,W,K] of [[.184,.008,gild],[.173,.002,brz],[.133,.004,brz],[.126,.004,brass],[.031,.003,brass]])ring(0,C,.164,R,W,K,met,true,60)
   for(let i=0;i<60;i++){
     const a=tau*i/60,L=i%5?.007:.026,D=.17-L/2
     box(D*Math.sin(a),C+D*Math.cos(a),.165,i%5?.0022:.008,L,.004,ebony,met,[0,0,-a])
   }
   for(const [a,L,W] of [[-.98,.097,.013],[1.07,.15,.009]]){
     box(.4*L*Math.sin(a),C+.4*L*Math.cos(a),.172,W,1.2*L,.007,ebony,met,[0,0,-a])
     ring(.724*L*Math.sin(a),C+.724*L*Math.cos(a),.175,W*.92,.003,ebony,met,true,14)
   }
   spin(0,C,.179,[[.014,0],[.014,.006],[0,.009]],brass,met,16,[PI/2,0,0])
 }
 function drum(x,y,z){
   // A witness calls these kettle-drums. The supports are temporary
   // turned rings. No bronze drum decoration is inferred from the Chinese noun.
   spin(x,y,z,[[0,0],[.143,0],[.153,.017],[.149,.051],[.116,.051],[.113,.012],[0,.012]],ebony,wo,36)
   spin(x,y,z,[[0,.013],[.084,.022],[.146,.055],[.208,.099],[.245,.146],[.264,.202],[.274,.266],[.28,.331],[.279,.361],[.267,.372],[.255,.357],[0,.338]],0xb98641,met,52)
   for(const [t,R] of [[.07,.168],[.077,.179],[.301,.278],[.337,.282]])ring(x,y+t,z,R,.004,brass,met,false,52)
   spin(x,y,z,[[.27,.319],[.283,.322],[.287,.342],[.288,.366],[.281,.382],[.26,.385],[0,.388]],0xe1c99e,fe,56)
   ring(x,y+.331,z,.288,.007,0x8c512c,wo,false,56)
   ring(x,y+.354,z,.291,.005,0xe4b578,wo,false,56)
   const at=(a,r,t)=>[x+Math.cos(a)*r,y+t,z+Math.sin(a)*r]
   for(let j=0;j<16;j++){
     const a=tau*j/16
     for(const l of both)rod([at(a,.179,.077),at(a+l*.05,.249,.144),at(a+l*.125,.281,.244),at(a+l*.182,.29,.332)],.0045,0x653f27,wo,5,7)
     spin(...at(a,.29,.333),[[0,-.009],[.009,0],[0,.01]],brass,met,8)
   }
 }
 function censer(x,y,z,ding){
   if(ding){
     spin(x,y,z,[[0,.154],[.082,.154],[.148,.174],[.184,.203],[.209,.263],[.212,.352],[.203,.41],[.214,.422],[.218,.436],[.196,.44],[.186,.425],[.193,.311],[.183,.26],[.153,.215],[.075,.18],[0,.18]],0xa47c45,met,44)
     for(let j=0;j<3;j++){
       const a=tau*j/3
       spin(x+.138*Math.sin(a),y,z+.138*Math.cos(a),[[0,0],[.026,0],[.027,.017],[.023,.046],[.036,.143],[.049,.184],[.045,.202]],brz,met,18)
     }
     for(const a of both){
       const ear=[[-.057,.421],[-.056,.54],[-.045,.555],[.045,.555],[.056,.54],[.057,.421]]
       rod(ear.map(([p,t])=>[x+a*(.176-.39*p),y+t,z+.074+.91*p]),.015,brass,met,9,18)
     }
     // Turned edge of the vessel, not an attributed pattern.
     ring(x,y+.415,z,.21,.0045,brz)
     ring(x,y+.264,z,.207,.004,brz)
     for(const t of [.36,.38,.43])ring(x,y+t,z,t>.4?.217:.211,.004,brass)
   }else{
     spin(x,y,z,[[0,0],[.123,0],[.127,.012],[.117,.022],[.102,.038],[.124,.049],[.158,.067],[.191,.099],[.196,.136],[.184,.158],[.151,.179],[.134,.205],[.14,.222],[.173,.235],[.174,.248],[.15,.248],[.128,.23],[.124,.202],[.162,.142],[.121,.097],[0,.076]],0x987041,met,40)
     for(const a of both)rod([[.166,.168],[.224,.22],[.246,.21],[.243,.165],[.189,.109]].map(([p,t])=>[x+a*p,y+t,z]),.013,brass,met,8,17)
     ring(x,y+.236,z,.172,.005,brass)
     ring(x,y+.018,z,.123,.004,brz)
     ring(x,y+.202,z,.136,.003,brz)
     ring(x,y+.042,z,.112,.003,brass)
   }
 }
 const wall=h.width/2-.79
 if(id==='ZD03'){
   for(const s of both)fan(1.535*s,.14)
   aim=[0,1.10,.14];stand=[.14,4.03]
 }else if(id==='ZD04'){
   trestle(0,.33,2.06,.61,1.01,true)
   aim=[0,.81,.33];stand=[.63,2.66]
 }else if(id==='ZD05'){
   trestle(0,0,1.24,.63,.82); clock(.82)
   aim=[0,1.172,0];stand=[-.34,1.49]
 }else if(id==='ZD06'){
   trestle(0,0,1.65,.57,.865)
   for(const s of both){vase(.554*s,.865,0,0);vase(.19*s,.865,0,1)}
   aim=[0,1.012,0];stand=[.31,1.79]
 }else if(id==='ZD07'){
   for(const s of both){roundFrame(s*.39,0,.486,.304,true);drum(s*.39,.486,0)}
   aim=[0,.71,0];stand=[.32,1.62]
 }else if(id==='ZD08'){
   for(const s of both){const y=s<0?.68:.85;roundFrame(s*.361,0,y,s<0?.277:.253);censer(s*.361,y,0,s<0)}
   aim=[3.23,.435,-.77];stand=[3.03,1.46]
 }else if(id==='ZD09'){
   for(const s of both){pairStand(s*1.776,.011,1.18);pairStand(s*.986,.72,.798)}
   aim=[0,.675,.31];stand=[.24,3.52]
 }else if(id==='JZ04'||id==='JZ05'){
   // Trial using .32 per chi for relative bowl-foot gaps only. Rim, foot
   // radius, pitch and flowers unknown. No full banquet reconstruction.
   const foot=.043,step=.224,W=(3*step+foot+.65*.32)*2,D=2*foot+2.73*.32,H=.872,z=-.537
   trestle(0,z,W,D,H)
   if(id==='JZ05'){
     for(let i=-3;i<=3;i++)spin(i*step,H,z+D/2-.23*.32-foot,[[.038,.008],[.038,0],[foot,0],[foot,.011],[.042,.019],[.052,.026],[.07,.04],[.085,.061],[.094,.082],[.1,.103],[.101,.115],[.097,.117],[.094,.111],[.088,.086],[.077,.059],[.061,.042],[.037,.031],[0,.029]],0xc0dbcd,jade,36,null,(i,q,t)=>.68+.46*t+.12*Math.cos(40*q.x+35*q.y))
     for(const s of both)vase(s*(W/2-.132),H,z+.09,2)
   }
   aim=[0,id==='JZ04'?.68:.937,id==='JZ04'?z:z+.272]
   stand=id==='JZ04'?[.66,1.96]:[.24,1.7]
 }else throw Error('Unknown furniture exhibit '+id)
 const y0=h.key==='main'?.012:0
 for(const [k,b] of bins){
   const g=new T.BufferGeometry()
   for(const [key,values] of [['position',b.v],['color',b.c],['normal',b.n]])g.setAttribute(key,new T.Float32BufferAttribute(values,3))
   g.setIndex(b.i);g.computeBoundingSphere()
   const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:[.405,.321,.215,.713,.24][k],metalness:k===met?.43:0,side:T.DoubleSide})
   if(k===por||k===jade||k===met)mat.userData.glaze15=true
   const m=new T.Mesh(g,mat)
   m.name=id+' · '+r.name+' · '+tiles[k];m.userData={exhibit:id,objectName:r.name,finish:tiles[k],provisional:true}
   m.castShadow=m.receiveShadow=true
   m.position.set(wall*side,y0,0);m.rotation.y=-side*PI/2
   if(id==='ZD08'){
     // Front, left and right are reported. Number, interval and stands are illustrative.
     m.position.set(3.23,y0,-.77)
     const other=m.clone()
     other.position.x=-3.23
     other.rotation.y=PI // present both tripods toward the axis for comparison
     group.add(other)
   }
   group.add(m)
 }
 if(side){
   aim=[side*(wall-aim[2]),aim[1]+y0,side*aim[0]]
   stand=[side*(wall-stand[1]),side*stand[0]]
 }else aim[1]+=y0
 return {aim,stand}
}
