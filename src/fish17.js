/*
 * 大水法喷水石鱼 · 独立图录研究件，禁止作原位喷头。
 * 《大美圆明园》文件489及490，印刷页462、463。490页可见侧为 +X。
 * 图录只约束单件名义外包，控制曲线为视图拟合。未取得原网格。
 * 第三十九版参照 489、490 的可见侧与 L0066、L0106 的展柜原图右鱼。
 * 身下水路、背侧纹样和安装件留空，不据明暗反推刻深。
 */
import * as T from 'three'

export function fish17(){
  const g=new T.Group(), xyz=[],faces=[],tones=[]
  const {sin,cos,PI,pow,sqrt,max,min,abs}=Math, tau=2*PI
  const bell=x=>Math.exp(-x*x)
  const clamp=x=>max(0,min(1,x))
  const V=(x,y,z)=>new T.Vector3(x,y,z)
  // Adjacent profile rings are sampled in the same plane convention.
  function sample(Q,t){
    t=max(0,min(Q.length-1,t))
    const i=min(Math.floor(t),Q.length-2),s=t-i
    return Q[i].map((b,j)=>{
      const a=Q[max(i-1,0)][j],c=Q[i+1][j],d=Q[min(i+2,Q.length-1)][j]
      return b+.5*s*((c-a)+s*((2*a-5*b+4*c-d)+s*(3*b-a-3*c+d)))
    })
  }
  function net(n,k,fn,loop=false,back=false){
    const base=xyz.length/3,m=loop?k:k+1
    for(let i=0;i<=n;i++)for(let j=0;j<m;j++){
      const p=fn(i/n,j/k)
      // Small, continuous variations for the display material only.
      const {x,y,z}=p
      const grain=sin(49*z+sin(37*x))*cos(65*y+39*x)+.53*sin(207*z-77*y)*cos(112*y+139*x)
      const cloud=sin(22*x-35*y+cos(14*z))*cos(19*z+27*x)
      const fleck=sin(373*x+83*y)*cos(525*y+253*z)*cos(375*z-438*x)
      const relief=.00033*grain+.00019*fleck
      xyz.push(x+relief,y+.34*relief,z+.6*relief)
      const tone=Math.round(255*clamp((p.tone??1)*(.932+.040*cloud+.044*grain+.097*fleck)))
      tones.push(tone,tone,tone)
      if(i<n && j<k){
        const a=base+i*m+j,b=base+i*m+(j+1)%m
        if(back)faces.push(a,b,a+m,b,b+m,a+m)
        else faces.push(a,a+m,b,b,a+m,b+m)
      }
    }
  }
  // x, y, z, transverse and vertical semi-axes, yaw along the recurved spine.
  const Q=[
    [0,-.058,.590,.087,.096,0],
    [0,-.057,.569,.108,.122,0],
    [0,-.041,.530,.139,.152,0],
    [0,-.021,.474,.182,.188,0],
    [0,-.012,.406,.216,.211,0],
    [0,-.008,.333,.241,.222,0],
    [0,-.005,.242,.260,.232,0],
    [0,-.003,.140,.268,.237,0],
    [0,-.001,.018,.269,.238,0],
    [0,-.004,-.131,.253,.232,.025],
    [.009,-.012,-.271,.227,.221,.153],
    [.040,-.028,-.391,.194,.204,.45],
    [.119,-.050,-.464,.159,.178,.98],
    [.221,-.079,-.491,.128,.146,1.53],
    [.320,-.093,-.474,.106,.128,2.04],
    [.381,-.078,-.402,.104,.120,2.75],
    [.398,-.033,-.316,.102,.104,3.30],
    [.384,.026,-.221,.089,.086,3.61],
    [.341,.071,-.162,.066,.061,3.99],
    [.297,.125,-.131,.048,.048,4.09],
    [.253,.155,-.112,.004,.004,4.1]
  ]
  function flank(s,a,h=0){
    const [x,y,z,r,k,t]=sample(Q,s)
    const l=(r+h)*cos(a)
    // Soften the underside into a broad resting plane, including the bend.
    const yy=y+(k+h)*sin(a)
    return V(x+l*cos(t), yy+.019*clamp((-yy-.154)/.078)**3, z+l*sin(t))
  }
  // One continuous surface from the lip to the returning tip. The dark
  // recess blocks views of the rear wall. It does not model a water pipe.
  const lip=[
    [.480,.0001,.0001,.035],
    [.534,.054,.060,.09],[.575,.057,.063,.19],[.594,.059,.065,.39],
    [.600,.062,.068,.62],[.604,.065,.072,.79],[.606,.070,.078,.93],
    [.605,.076,.084,1],[.601,.080,.088,.96],[.596,.081,.091,.83],[.590,.087,.096,1]
  ]
  // V38 · sweep over the cheek in its local (z,y) plane. The lips of
  // a cut share vertices with the face. Curvature and relief are inferred.
  function carving(rail,width,rise){
    const n=6*(rail.length-1)
    const points=Array.from({length:n+1},(_,i)=>sample(rail,i/6))
    const zs=points.map(p=>p[0]),ys=points.map(p=>p[1])
    const left=min(...zs)-3*width,right=max(...zs)+3*width
    const down=min(...ys)-3*width,up=max(...ys)+3*width
    return (z,y)=>{
      if(z<left||z>right||y<down||y>up)return 0
      let dist=Infinity,w=0
      for(let i=0;i<n;i++){
        const a=points[i],b=points[i+1],dz=b[0]-a[0],dy=b[1]-a[1]
        const t=clamp(((z-a[0])*dz+(y-a[1])*dy)/(dz*dz+dy*dy))
        const d=(z-a[0]-t*dz)**2+(y-a[1]-t*dy)**2
        if(d<dist){dist=d;w=max(0,a[2]+t*(b[2]-a[2]))}
      }
      const q=sqrt(dist)/(width*(.54+.46*w))
      return rise*w*(bell(q)-.29*bell((q-1.38)/.55))
    }
  }
  const cuts=[
    // Fold above the mouth and the shorter return inside it (file 490).
    carving([[.587,-.048,0],[.579,-.016,.58],[.565,.022,1],[.548,.044,.92],[.534,.028,.7],[.522,.008,0]],.014,.014),
    carving([[.567,.004,0],[.554,.017,.78],[.544,.009,.97],[.538,-.017,0]],.009,.010),
    carving([[.548,.047,0],[.527,.064,.74],[.510,.048,.93],[.503,.017,0]],.012,.008),
    // Sweep the upper lid back towards the folded, pointed border.
    carving([[.411,.068,0],[.398,.112,.67],[.369,.131,.89],[.337,.142,.98],[.298,.121,.84],[.266,.085,.53],[.248,.050,0]],.012,.010),
    carving([[.398,.077,0],[.391,.095,.77],[.369,.113,.86],[.342,.112,0]],.008,.006),
    carving([[.437,.092,0],[.442,.048,.68],[.420,.009,.92],[.383,-.016,.85],[.321,-.045,.92],[.278,-.046,.76],[.25,-.014,0]],.011,.008),
    carving([[.324,.153,0],[.278,.119,.68],[.243,.070,.95],[.230,.017,.86],[.252,-.049,.51],[.302,-.072,0]],.016,.007)
  ]
  // The eye is integral with the cheek. Its shallow oval changes
  // continuously into an eyebrow above and a partial fold below.
  function head(s,a){
    const p=flank(s,a)
    if(p.x<.02)return p
    const z=p.z-.348,y=p.y-.051+.10*z
    const r=Math.hypot(z,1.23*y)
    const f=Math.atan2(y,z)
    const edge=r+.002*sin(3*f)+.001*sin(7*f+r*31)
    const top=clamp(.55+5*y-4*z)
    const rim=bell((edge-.051)/.010)*(.0034+.003*top)
    const eye=.009*bell((r/.036)**1.6)-.0035*bell((edge-.040)/.006)
    // 490 shows an irregular leaf-like rim, not a simple concentric ring.
    // L0066: scallops sit inside a longer, smoother arc behind the eye.
    const scroll=edge+.003*sin(6*f+cos(3*f))+.004*sin(11*f+21*edge)
    const relief=.0078*bell((scroll-.073)/.009)-.0042*bell((scroll-.083)/.007)
    const drape=bell((scroll-.094)/.013)*(.005+.0017*sin(11*f+42*r))*(.45+.55*top)
    const arc=clamp(.56-6*z-1.7*y)
    const brow=arc*(.005*bell((edge-.114+.09*z)/.015)-.003*bell((edge-.128+.09*z)/.006)
      +.004*bell((edge-.143+.11*z)/.012)-.002*bell((edge-.153+.11*z)/.006))
    const mask=clamp((p.x-.02)*14)*clamp((7-s)*1.6)
    const dz=p.z-.521,dy=p.y+.020,nose=dz-.028
    const snout=.006*bell((Math.hypot(nose,.87*dy)-.033)/.012)*clamp(.32+23*dy+3*nose)
      +.003*bell((dy-.86*nose)/.011)*bell((nose+.035)/.029)
    let fold=0
    for(const cut of cuts)fold+=cut(p.z,p.y)
    p.x+=mask*(eye+rim+drape+brow+snout+fold+relief*(.8-.19*cos(f)))
    // Short staggered cheeks taper before the eye and roll back to the face.
    let groove=0
    for(let n=0;n<3;n++){
      const w=dy+.008*n
      const d=dz+.035+.024*n+.11*w+.005*sin(w*73+.8*n)
      const amt=bell(((w+.026)/(.049+.009*n))**2)
      const t=amt*bell(d/.0068)
      groove+=t
      p.x+=mask*(.003*amt*bell((d-.009)/.009)-.0049*t)
    }
    p.tone=1-mask*(.19*groove+.22*bell((scroll-.083)/.008)+.18*bell(r/.041)+.22*bell((edge-.039)/.006)+.06*bell((edge-.1)/.010)*top+min(.17,max(0,-fold*41)))
    return p
  }
  const lipSteps=(lip.length-1)*4,bodySteps=66,headSteps=112
  // Close sampling around the eye. The undecorated side takes fewer points.
  net(lipSteps+bodySteps+headSteps,192,(u,v)=>{
    const s=u*(lipSteps+bodySteps+headSteps)-lipSteps
    const a=tau*v-.45*sin(tau*v)
    if(s>=0)return s<=headSteps?head(7*s/headSteps,a):flank(7+(s-headSteps)*13/bodySteps,a)
    const [z,r,k,tone]=sample(lip,(s+lipSteps)/4)
    // Inner lip has a beaded cut visible in 489 & 490. Vary pitch and
    // interrupt at the corners. Count and section are not resolved.
    const inner=bell((s+25.6)/5.1),m=clamp((1-abs(cos(a)))*4+.15)
    const flute=pow(.5+.5*cos(26*a+1.19*sin(3*a)+.45*sin(7*a)),.61)*inner*m
    const h=clamp(-s/8)*clamp((lipSteps+s)/6),lower=max(0,-sin(a))
    const seam=bell((s+5.6+.81*cos(3*a)) /1.35)*(.69+.31*sin(a))
    const R=r+.0042*cos(2*a)*h-.0026*flute-.0026*seam
    const p=V(R*cos(a),-.058+(k-.0031*flute-.0024*seam)*sin(a)+.016*lower**4*h,
      z+(.007*sin(a)+.001*cos(3*a))*h+.0033*flute+.003*lower*bell((s+12)/5))
    p.tone=clamp(tone+.24*flute-.26*seam)
    return p
  },true)
  // Each row runs from one scalloped seam to the next. Staggering by
  // half a scale joins the crescents without separate floating scales.
  function scales(start,pitch,rows,n,tail){
    // L0066 right specimen: a shallow apron and narrow scalloped seam.
    // No dark photographic border or inferred absolute carving depth.
    const radial=tail?[0,.17,.37,.59,.83,1,.80,0]:[0,.10,.19,.36,.56,.76,1,0]
    const tint=tail?[.72,.90,.99,1,1,1,.94,.72]:[.61,.91,1,1,1,1,.96,.61]
    net(rows*7,n*12,(u,v)=>{
      const i=min(rows-1,Math.floor(u*rows+1e-7))
      const w=clamp(u*rows-i),j=Math.round(7*w)
      const a=(tail?PI:0)+(v-.5)*(tail?3.08:3.16)+.022*sin(13*v+7*u)+.032*cos(9*u-4*v)
      function scallop(row){
        const t=n*v+row*.5
        const q=2*(t-Math.round(t))
        return pow(max(0,1-q*q),tail?.68:.82)*(tail?1:1+.18*q)
      }
      const prev=scallop(i-1),next=scallop(i)
      const drift=(tail ? .15:.51)*sin(a)**2+.14*sin(a)
      const s=start+drift+pitch*(i+w+.77*((1-w)*prev+w*next))+.055*sin(17*u+9*v)+.073*sin(23*v+8*u)
      const edge=clamp(min(v,1-v)*n*1.8)*clamp(min(u,1-u)*rows*1.4)
      const fade=tail?clamp((s-13.4)*1.4):clamp((12.9-s)*1.2)
      const density=.76+.15*sin(7*s+3*a)+.08*cos(7*a-4*s)
      const strength=edge*fade*density*(.36+.64*clamp(1-1.13*sin(a)))
      const h=(tail ? .0036:.0034)*radial[j]*(.32+.68*next)
      const p=flank(s,a,(h+.001)*strength-.001)
      p.tone=1-(1-tint[j])*strength
      return p
    })
  }
  scales(5.98,.396,17,13,false)
  scales(13.4,.39,11,8,true)

  // The visible pectoral fin sweeps down and back. The rounded trailing
  // margin is almost transverse to the rays, not a pointed tip.
  const fin=[
    [.154,-.073,.420,.009,.011],
    [.188,-.079,.390,.031,.026],
    [.221,-.093,.345,.043,.031],
    [.251,-.107,.300,.059,.032],
    [.268,-.124,.255,.069,.029],
    [.274,-.140,.219,.074,.024],
    [.272,-.146,.201,.073,.017],
    [.263,-.146,.190,.067,.009],
    [.250,-.142,.185,.052,.002]
  ]
  net(42,104,(u,v)=>{
    const [x,y,z,width,thick]=sample(fin,u*(fin.length-1))
    // The rays part gradually, then end at unequal heights on the rounded lip.
    const a=tau*v,w=cos(a),t=clamp((u-.12)*2.5)
    const ray=PI*5.25*(w+.086*sin(PI*u)+.093*u*w*w+.032*sin(5*w+u))
    const ridge=.5+.5*cos(ray+.36*sin(.52*ray))
    const channel=(1-ridge)**3,taper=t*(1-.72*clamp((u-.76)*4))
    const h=sin(a)*thick*(1+(.087*ridge-.175*channel)*taper)
    const p=V(x+.022+.013*w+h,y+.018+width*w+.009*sin(PI*u)*(1-w*w),
      z+(.043*w*w-.006*w+.002*channel-.001*ridge)*u*u)
    p.tone=1-.168*channel*taper-.104*bell((u-.15)/.12)
    return p
  },true,true)
  // Retain the upward turn, drawing the tip closer to the thicker flank.
  function leaf(rows,n,k,ribs){
    net(n,k,(u,v)=>{
      const [x,y,z,a,b,c,r,t,d]=sample(rows,(rows.length-1)*u)
      const angle=tau*v,w=cos(angle)
      const ripple=(w+.119*sin(PI*u)+u*.14+.045*cos(2*PI*u+2*w))*ribs*PI
      const fold=.5+.5*cos(ripple)
      const amount=sin(angle)*(1+fold*.18*clamp(u*6))
      const wave=.019*sin(PI*(w+.1))*(.6+.4*cos(PI*2*u))+.006*cos(w*tau*2)*u
      return V(.88*x+a*w+r*amount,.016+y+b*w+t*amount+.63*wave,z+c*w+d*amount+.004*sin(ripple)*u*u)
    },true)
  }
  leaf([[.424,.043,-.225,0,.002,0,.001,.001,.002],
        [.408,.091,-.242,.017,.016,-.056,.047,.030,.003],
        [.374,.119,-.208,.035,.025,-.13,.047,.047,.012],
        [.328,.136,-.176,.041,.041,-.176,.042,.052,.013],
        [.275,.146,-.146,.047,.053,-.182,.037,.062,.008],
        [.225,.153,-.133,.05,.056,-.176,.027,.056,.002],
        [.198,.156,-.123,.03,.06,-.127,.014,.036,.001],
        [.186,.141,-.126,.017,.037,-.074,.002,.002,.001]],35,96,11)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Uint8BufferAttribute(tones,3,true))
  geometry.setIndex(faces)
  geometry.computeBoundingBox()
  const size=geometry.boundingBox.getSize(new T.Vector3())
  geometry.center()
  geometry.scale(.93/size.x,.50/size.y,1.26/size.z)
  geometry.computeBoundingBox()
  geometry.computeVertexNormals()
  const material=new T.MeshStandardMaterial({color:0xd4c8b1,roughness:.88,side:T.DoubleSide,vertexColors:true})
  const m=new T.Mesh(geometry,material)
  g.name='大水法喷水石鱼 · 单件图录试作'
  m.name='圆口、浅眼眶、月牙鳞和上翻尾 · 可见侧拟合'
  g.userData={source:'《大美圆明园》印页462–463',photoRefs:['L0066','L0106'],status:'推测生成',objectScan:false,nominalLWHcm:[126,93,50],originalPositionKnown:false,studyOnly:true}
  g.add(m)
  return g
}
