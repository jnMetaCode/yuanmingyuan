// Architectural studies, not surveys. See 甲组依据.md for the scale experiment.
// Coordinates in the host plan, metres in local display space. +Z south.
import * as T from 'three'
const map=['园方 · 历史桥梁形制研究，第 30 页底图','https://www.yuanmingyuanpark.cn/xs/yjbg/202007/P020200729545952251798.pdf#page=30']
const A='台明与出入',B='柱网与梁枋',C='外檐门窗',D='屋面与瓦作',E='室内与分期'
const Q={
 key:'qin',name:'勤政亲贤',p:[1078.3,1467.4],axis:-6.01,period:'乾隆初年形制研究',
 basis:'正大光明东侧的日常理政处。故宫研究据早期图档辨为五间主殿，前后各抱厦三间，三卷歇山。',
 model:'研究图第 301 号复合轮廓南部试定位。分三卷建立屋面及前后三间轮廓，开明间供通行。',
 need:'取样 002-6 至 002-10、002-2 至 002-5 等原图，先拆分改建年代与廊界，再定柱中、梁架与标高。',
 sources:[['故宫 · 勤政亲贤图档及乾隆初年格局','https://www.dpm.org.cn/Uploads/File/pdf/8e/d8/64/8ed864c067f26a410011e43441bb2292.pdf'],['故宫 · 贺艳、吴祥艳《勤政亲贤》','https://img.dpm.org.cn/Uploads/File/pdf/95/13/2c/95132c5d15de3a5a3867f34dfc65d3ac.pdf'],['园方 · 勤政思想','https://www.yuanmingyuanpark.cn/xs/ktsb/202312/t20231225_4633884.html'],map],
 parts:{
 [A]:['高台明前有三出礓磋。','三道带横棱的斜坡并列试排，未接两旁爬山斜廊。','方向、坡长、标高及斜廊接点。'],
 [B]:['五开间，前后各出三间抱厦。','主身五等分，中央三间向前后延伸。','各开间和进深丈尺、减柱及抱厦缝。'],
 [C]:['图咏可辨红色立柱与深色横向分隔。','试作格心、裙板、槛框，明间留口。','门窗分扇、装修样和开扇方向。'],
 [D]:['故宫研究指出三卷歇山。','主卷较宽，两翼出山，前后小卷接谷。灰瓦为试色。','屋脊曲线、勾连搭节点、瓦样与坡举。'],
 [E]:['此殿用作批奏、召对。清中后期多次改建。','试陈《无逸》屏、卷八十所记楹联和后楹额，分期与位置待核。','同年内檐图、装修和陈设清单。']},
 criteria:[[5,'东侧院落可核，复合轮廓落点待核'],[5,'仅建主殿及两抱厦，斜廊未建'],[10,'五间主身和两组三间抱厦有文献'],[5,'取总图组合外形，未辨单殿实测边界'],[0,'高台仅有定性描述'],[5,'三卷歇山有据，构造待核'],[0,'实物材色未核'],[5,'召对有据，内檐缺失'],[5,'早期形制借后期图试定位'],[0,'未获独立实测']]
}
const L={
 key:'lou',name:'镂月开云',p:[1107.275,1345.1],axis:-5.86,period:'乾隆九年图咏所见前殿',
 basis:'旧称牡丹台，前殿三间，南临曲溪。园方研究据图咏识读周围廊、楠木和青绿二色瓦。',
 model:'取研究图第 279 号独立南殿外接尺度，模拟四面绕廊、木色柱枋与二色瓦。未挂后期纪恩堂额。',
 need:'逐层核原图、檐出及台明，确认二色分区、廊深、包袱式装饰和临溪高差。',
 sources:[['园方 · 镂月开云','https://www.yuanmingyuanpark.cn/cgll/zyjd/ymy/jzjq/201101/t20110104_231406.html'],['园方 · 图 4-22 与二色琉璃','https://www.yuanmingyuanpark.cn/xs/ktsb/201611/t20161113_4171370.html'],['园方 · 纪恩堂增额考','https://www.yuanmingyuanpark.cn/xs/ktsb/201012/t20101226_4171317.html'],map],
 parts:{
 [A]:['前殿南面临溪，文石为坡。','南面直阶暂供进入，不用生成石景猜测原坡。','踏跺、石坡与水面标高。'],
 [B]:['三开间带周围廊。','三间等分，外柱围合四面通廊，梁枋取楠木试色。','内外柱轴、廊宽和柱头节点。'],
 [C]:['册页仅能粗辨浅木色的分格。','门窗试作素格，保留中间出入口。','槛墙、门扇和纹样原图。'],
 [D]:['御制诗序言二色瓦，园方据画判读青绿。','暂作青边绿心歇山。瓦色分区及起翘仅供比较。','原瓦色样、剪边宽度、脊饰及瓦垄数。'],
 [E]:['乾隆九年定景名，三十二年增纪恩堂额。','按前一阶段展示空殿，不补后题或观花陈设。','康熙末至乾隆各期装修与用途。']},
 criteria:[[5,'临溪前殿可辨，图像未配准'],[5,'仅建前殿及绕廊'],[10,'前殿三间有据且逐间表现'],[5,'屋面外接图读，非柱距'],[0,'未得历史标高'],[5,'廊与屋形有参照，花纹未核'],[5,'香楠二色瓦有据，分区待核'],[5,'可入殿，观花活动未定点'],[5,'区分纪恩堂增额前后'],[0,'无独立实测']]
}
function study(r){
 const q=r.key==='qin',n=q?5:3,W=q?33.7:15.16,R=q?6.14:4.45,h=q?5.35:3.95,t=q?1.01:.59
 const b=(W/2-(q?2.35:1.9))*2/n,x=n*b/2,z=q?10.28:2.56,k=q?1.5*b:x
 const base=q?11.97:4.24,half=W/2-.18,span=q?4.25:1.5
 const pWidth=q?2.74:2.5,paths=q?[-b,0,b]:[0],end=q?4.64:z
 const posts=[]
 for(const s of [-1,1]){
  for(let j=0;j<=n;j++)posts.push([j*b-x,s*end])
  if(q)for(let j=0;j<=3;j++)posts.push([j*b-k,s*z])
  else{
   for(const X of [-x-1.25,-b/2,b/2,x+1.25])posts.push([X,s*(z+1.22)])
   for(const Z of [-z,z])posts.push([s*(x+1.25),Z])
  }
 }
 const pad=Z=>q&&Math.abs(Z)>6.32?k+1.25:half
 function floor(X,Z){
  const a=Math.abs(X),d=Math.abs(Z)
  if(Z>base&&Z<base+span&&paths.some(v=>Math.abs(X-v)<pWidth/2))return q?t*(1-(Z-base)/span):t*(4-Math.floor((Z-base)/span*4))/4
  if(d>base||a>pad(Z))return 0
  if(posts.some(([u,v])=>Math.hypot(X-u,Z-v)<.33))return null
  if(Math.abs(d-z)<.22&&a<k+.22&&(Z<0||a>b*.36))return null
  if(Math.abs(a-x)<.23&&d<end+.21)return null
  if(q&&(Math.abs(d-end)<.22&&a>k-.16&&a<x+.18||Math.abs(a-k)<.22&&d>end-.18&&d<z+.2))return null
  return t
 }
 function make(){
  const root=new T.Group(),bins=new Map(),wood=q?0x9b3d2c:0xa16b37,dark=q?0x5a2921:0x65472e,line=q?0x365850:0xad804c,stone=0xa9a291
  const emit=(part,g,c,X=0,Y=0,Z=0,angles=[0,0,0])=>{
    let a=bins.get(part);if(!a)bins.set(part,a={v:[],n:[],c:[],i:[]})
    g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...angles)))
    if(!g.attributes.normal)g.computeVertexNormals()
    const {position:p,normal:m}=g.attributes,o=a.v.length/3,col=new T.Color(c)
    for(let i=0;i<p.count;i++){
      const f=(.92+.08*m.getY(i))*(part===D?1:.9+.1*Math.min(1,Math.abs(Y+p.getY(i)-t)))
      a.v.push(p.getX(i)+X,p.getY(i)+Y,p.getZ(i)+Z);a.n.push(m.getX(i),m.getY(i),m.getZ(i));a.c.push(col.r*f,col.g*f,col.b*f)
    }
    if(g.index)for(const i of g.index.array)a.i.push(i+o);else for(let i=0;i<p.count;i++)a.i.push(i+o)
    g.dispose()
  }
  const box=(P,c,X,Y,Z,w,H,d,rot)=>emit(P,new T.BoxGeometry(w,H,d),c,X,Y,Z,rot)
  function beam(P,c,u,v,rad,m=7){
    const a=new T.Vector3(...u),b=new T.Vector3(...v),g=new T.CylinderGeometry(rad,rad,a.distanceTo(b),m,1,true)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize()))
    emit(P,g,c,...a.lerp(b,.5).toArray())
  }
  for(const [w,f,d] of q?[[half,0,12.64],[k+1.25,1,base-6.32],[k+1.25,-1,base-6.32]]:[[half,0,base*2]]){
    const Z=f*(6.32+d/2)
    box(A,stone,0,t/2-.04,Z,w*2-.12,t-.08,d)
    box(A,0xcfc6b4,0,t-.065,Z,w*2,.13,d)
    box(E,0x948d7f,0,t+.002,Z,w*2-.34,.004,d-.1)
  }
  for(let X of paths){
    if(q){
      const slope=Math.atan2(t,span),L=Math.hypot(t,span)
      box(A,stone,X,t/2-.083,base+span/2,pWidth,.17,L,[slope,0,0])
      for(let j=1;j<27;j++)box(A,0xc5bfaf,X,t*j/27,base+span*(1-j/27),pWidth-.22,.036,.069,[slope,0,0])
      for(let s of [-1,1])box(A,0xb1aa99,X+s*pWidth/2,t/2-.074,base+span/2,.19,.25,L,[slope,0,0])
    }else for(let i=0;i<4;i++)box(A,stone,X,t*(4-i)/8,base+(i+.5)*span/4,pWidth,t*(4-i)/4,span/4)
  }
  for(let [X,Z] of posts){
    emit(B,new T.CylinderGeometry(.157,.193,h-.24,20),wood,X,t+h/2+.12,Z)
    emit(B,new T.LatheGeometry([[0,0],[.25,0],[.251,.09],[.2,.11],[.222,.175],[.19,.247],[0,.247]].map(p=>new T.Vector2(...p)),20),stone,X,t,Z)
    box(B,dark,X,t+h-.23,Z,.39,.25,.49)
    box(B,line,X,t+h-.05,Z,.55,.145,.64)
  }
  function wall(X,Z,len,n,side,door=false){
    const plank=(c,u,y,w,H,d,f=0,P=C)=>box(P,c,X+(side?f:u),t+y,Z+(side?u:f),side?d:w,H,side?w:d)
    plank(wood,0,h-.22,len,.44,.22,0,B)
    plank(line,0,h-.54,len,.21,.19,0,B)
    plank(dark,0,h-.71,len,.12,.23)
    for(let j=0;j<n;j++){
      let w=len/n,u=(j+.5)*w-len/2
      if(door&&j===(n-1)/2)continue
      plank(0xe3d5b6,u,(h-.75)/2,w,h-.75,.049)
      plank(dark,u,.55,w,1.1,.124)
      for(let i=0;i<4;i++){
        let a=u+(i-1.5)*w/4
        plank(wood,a,.57,w/4-.12,.84,.15)
        for(let s of [-1,1])plank(wood,a+s*w/8,(h-.7)/2,.074,h-.72,.155)
        for(let l of [-1,0,1])plank(line,a+l*w/16,(h+.39)/2,.029,h-1.83,.077)
      }
      for(let j=0;j<=7;j++)plank(j?line:wood,u,1.11+j*(h-1.87)/7,w,j?.035:.114,.098)
    }
  }
  for(let s of [-1,1]){
    wall(0,s*z,2*k,3,false,s>0);wall(s*x,0,2*end,q?2:1,true)
    if(q){wall(s*(x+k)/2,end,b,1,false);wall(s*(x+k)/2,-end,b,1,false)
      for(let a of [-1,1])wall(s*k,a*(end+z)/2,z-end,1,true)
    }else{
      box(B,wood,0,t+h-.22,s*(z+1.22),2*x+2.6,.31,.24)
      box(B,wood,s*(x+1.25),t+h-.22,0,.24,.31,2*(z+1.22))
    }
  }
  for(let j=0;j<=n;j++)box(B,dark,j*b-x,t+h-.14,0,.23,.29,2*(q&&j>0&&j<n?z:end))
  root.userData.eaves39=[]
  function roof(w,r,Z,rise){
    root.userData.eaves39.push({half:w,depth:r,centre:Z,height:t+h+.09,rise})
    const H=t+h+.09,hip=.54, g=w-r*(1-hip),roof=q?0x626766:0x386e54,trim=q?0x4b5253:0x254976
    const raw=new Map()
    function quad(c,a,b,u,v){
      if(!raw.has(c))raw.set(c,[])
      raw.get(c).push(...a,...b,...u,...a,...u,...v)
    }
    const Y=(u,f)=>H+rise*(1-u)**1.32+.31*Math.abs(f)**7*u**2
    const F=(s,u,f)=>[f*(g+r*Math.max(0,u-hip)),Y(u,f),Z+s*r*u]
    const S=(s,u,f)=>[s*(g+r*(u-hip)),Y(u,1),Z+r*u*f]
    box(E,dark,0,H-.039,Z,2*w-.36,.092,2*r-.31)
    for(let i=-Math.floor(w/.65);i<=Math.floor(w/.65);i++)box(E,wood,i*.65,H-.13,Z,.073,.116,2*r-.23)
    for(let s of [-1,1]){
      for(let j=0;j<11;j++){
        const u=j/11,a=(j+1)/11
        for(let k=0;k<20;k++){
          const f=k/10-1,l=(k+1)/10-1
          quad(j>=9||k===0||k===19?trim:roof,F(s,u,f),F(s,u,l),F(s,a,l),F(s,a,f))
        }
        beam(D,trim,F(s,u,-1),F(s,a,-1),.111)
        beam(D,trim,F(s,u,1),F(s,a,1),.111)
        if(j<6){
          const p=j*hip/6,b=(j+1)*hip/6
          for(const side of [-1,1])quad(wood,F(side,p,s),F(side,b,s),[s*g,H,Z+side*b*r],[s*g,H,Z+side*p*r])
        }
      }
      for(let j=0;j<5;j++)for(let k=0;k<16;k++){
        const u=hip+j*(1-hip)/5,v=hip+(j+1)*(1-hip)/5,f=k/8-1,l=f+.125
        quad(j===4?trim:roof,S(s,u,f),S(s,v,f),S(s,v,l),S(s,u,l))
      }
      // Small parallel ceramic rolls with continuous sight lines over the eaves.
      const count=Math.floor(g/.238)
      for(let j=-count;j<=count;j++){
        const X=j*g/count
        const point=u=>{const a=F(s,u,X/(g+r*Math.max(0,u-hip)));a[1]+=.016;return a}
        for(let k=0;k<6;k++)beam(D,k===5?trim:(q?0x797c79:0x4e8061),point(k/6),point((k+1)/6),.048,5)
      }
      for(let j=0;j<32;j++){
        const f=j/16-1,l=f+.0625
        for(let fn of [F,S]){
          const a=fn(s,1,f),b=fn(s,1,l)
          beam(D,trim,a,b,.093)
          quad(line,a,b,[b[0],H-.085,b[2]],[a[0],H-.085,a[2]])
        }
      }
      for(let j=0;j<=16;j++){
        const p=S(s,hip,j/8-1);beam(D,trim,p,S(s,1,(j/8-1)*hip),.042,5)
      }
    }
    for(const [c,pts] of raw){
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));emit(D,geo,c)
    }
    beam(D,trim,[-g-.11,H+rise,Z],[g+.11,H+rise,Z],.128,12)
  }
  roof(W/2,R,0,q?3.31:2.12)
  if(q)for(let s of [-1,1])roof(k+1.41,3.03,s*(R+3.03),2.04)
  for(const [part,a] of bins){
    const geo=new T.BufferGeometry()
    for(const [key,p] of [['position',a.v],['normal',a.n],['color',a.c]])geo.setAttribute(key,new T.Float32BufferAttribute(p,3))
    geo.setIndex(a.i)
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:!q&&part===D?.41:.8}))
    m.name=part;m.userData.part25=part;m.castShadow=m.receiveShadow=true;root.add(m)
  }
  return root
 }
 return {...r,width:W,deep:2*(q?12.2:R),front:[0,q?23.7:12],inside:[0,1.66],floor,make}
}
export const pairA=[Q,L].map(study)
