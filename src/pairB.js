// 研究图的 +Z 为图南。平面读值和营造尺折米各自保留，不把轮廓缩放成实测图。
import * as T from 'three'
const bridge=['圆明园管理处 · 历史桥梁形制研究，PDF 第 30 页','https://www.yuanmingyuanpark.cn/xs/yjbg/202007/P020200729545952251798.pdf#page=30']
const pSh=[-12.96,-4.32,4.32,12.96],pX=[-7.1,-4.26,-1.42,1.42,4.26,7.1]
const check=(isS,x,z)=>{
 const u=Math.abs(x),v=Math.abs(z),H=isS?.832:.48,d=isS?6.325:4.08,w=isS?14:7.85,inn=isS?3.84:2.93,open=isS?1.63:1.15
 if(isS&&z>d){
  if(z<=12.365)return u>7.9?0:u>7.32||z>11.92&&u>1.48?null:H
  return z<14.165&&u<=1.48?H*(14.165-z)/1.8:0
 }
 if(!isS&&z<-d&&z>=-8.08&&u<4.5)return u<3.93&&z>-7.35?H:null
 if(v>d||u>w){if((isS?z<0:z>0)&&v>d&&v<=d+1.5&&u<1.69)return H*(d+1.5-v)/1.5;return 0}
 if(!isS&&Math.abs(u-4.12)<.24&&z<-2.74)return null
 if(u>(isS?12.55:6.87)&&v<inn+.22)return null
 if(Math.abs(v-inn)<.25&&u>open&&!(z<0&&!isS&&u<4.12))return null
 if(isS&&u>4.13&&u<13.17&&Math.abs(v-5.12)<.42)return null
 if((isS?pSh:pX).some(a=>Math.abs(x-a)<.39)&&(Math.abs(v-inn)<.39||isS&&Math.abs(v-5.12)<.39))return null
 return H
}
export const pairB=[{
 key:'shang',name:'上下天光',p:[837.6,1093.8],axis:-5.98,width:28,deep:12.65,front:[0,10.35],inside:[0,.7],
 make(){return build(true)},floor:(x,z)=>check(true,x,z),period:'道光至咸丰 · 上下天光楼',
 basis:'后湖北岸。故宫刊贺艳文图 2、12 至 18 与表 1 比对样式房图和考古资料。乾隆《四十景》第八景的曲桥与敞亭属于早期。',
 model:'按图注下层三大间各 27 尺，进深 24 尺，前后廊各 4 尺。用每尺 0.32 米换算。首层可穿行，月台临水。楼上只示外观。',
 need:'核台基到合图的控制点、上檐柱高异文、横剖、楼梯和月台石栏分段。未建临时天棚、平安院。',
 sources:[['故宫博物院 · 贺艳《再现·圆明园——上下天光》表 1','https://www.dpm.org.cn/Uploads/File/2020/04/16/u5e9802859e8c1.pdf#page=11'],['遗址公园 · 上下天光','https://www.yuanmingyuanpark.cn/cgll/zyjd/ymy/jzjq/201101/t20110104_231402.html'],['勘探报告转录线索 · 月台总深待核','https://www.mhymy.com/dasl/12739.html'],bridge],
 parts:{'台基与月台':['表 1 土衬石总长 28 米、宽 12.65 米，台高图注 2.6 尺。焚前月台宽 48 尺。','台面按图注折算高 0.832 米。月台进深暂按转录总深减土衬石宽试算，端点待核。','残石高与台高不同，核铺层、北阶和石栏分扇。'],'柱网与梁架':['图 12 与表 1，四排圆柱，下层 16 根，另有方柱。','下柱 14 尺、圆径 1.2 尺。楼面距台面 15.4 尺，上檐柱取 9.5 尺。','次间图注折 8.64 米，遗址墩中约 8.74 米，未强拉对齐。'],'门窗与栏杆':['图 14、17 可读支摘窗格、楼上宝瓶栏和月台石栏。','上下层分格有别，南北明间开放供通行，玻璃及油饰作近似处理。宝瓶栏依既有分段试作回转轮廓，瓶形与件数待核。','窗扇开启状态、步步锦节点、石板接缝及内檐隔断。'],'屋面':['图 14 有研究复原立面，不能套用同治未成烫样。','按立面示意灰瓦，屋面曲线、举折和椽距未校。','补脊高、山面构造、瓦样。']},
 criteria:[[10,'后湖北岸临水，南向，研究图与遗址图一致'],[5,'主楼及月台，缺北侧附属组群'],[10,'下层十六圆柱及三大间九小间有图'],[5,'标尺与遗址对读，次间仍差约一分米'],[5,'台面和柱高有图注，屋脊未核'],[5,'门窗石栏仅简化构形'],[5,'石材、砖及油色据文图示意'],[5,'仅首层和月台可走'],[10,'分离乾隆旧阁和同治未建方案'],[0,'无独立控制点实测复核']]
},{
 key:'xing',name:'杏花春馆',p:[709.1,1119.7],axis:-5.74,width:16.4,deep:8.6,front:[0,9.5],inside:[0,.55],
 make(){return build(false)},floor:(x,z)=>check(false,x,z),period:'乾隆二十年改建后 · 春雨轩候选体量',
 basis:'后湖西北。第九景绘菜畦与错落矮屋。园方研究指出 1755 年改建，后期有春雨轩组群。人大研究辨出前方宫门另名涧壑余清。',
 model:'取研究图第 30 页中院北侧轮廓，约 16.4 × 8.6 模型米，北部另有窄段。只试搭开敞主屋与后段。分格、立面、高度和色彩均为通行示意。',
 need:'追查样 028-1 原件、考古测绘和柱网，核定该轮廓是否春雨轩、北段是否独立。无陈设与匾额。',
 sources:[['圆明园研究第 35 期 · 菜畦与后期遗迹','https://www.yuanmingyuanpark.cn/xs/ktsb/201611/t20161113_4171370.html'],['中国人民大学清史研究所 · 宫门及匾名辨析','https://iqh.ruc.edu.cn/old/qdhjylyjzx/xszl/wxda/b28da7543d124b48957b833abbb765a3.htm'],['遗址公园 · 杏花春馆','https://www.yuanmingyuanpark.cn/cgll/zyjd/ymy/jzjq/201101/t20110104_231401.html'],bridge],
 parts:{'台基与后段':['合图中部院北屋面前宽后窄。','按轮廓分为主块与北段。台高与踏步仅服务漫游。','核后段是否连成一体及实际台明。'],'柱网与梁架':['研究图仅能读屋面外缘。','柱列按比例试排供观察，未据以确认开间。','索取样式房柱网及遗址磉墩图。'],'门窗':['未获主殿立面及门窗档。','仅示中部入口与两侧素框，不题匾，不陈设。','核门扇、窗格和内部分间。'],'屋面':['图上轮廓与早期册页不属同一时期。','双坡体量表示遮蔽范围，未定屋顶名称。','脊高、坡度、檐出和接缝待核。']},
 criteria:[[5,'后湖西北有据，主体定位候选'],[5,'晚期院北轮廓，未建宫门及其他院落'],[0,'未核开间，宫门间数不得移用'],[5,'合图读值，缺测绘控制点'],[0,'未得立剖'],[0,'未得该屋原构件'],[0,'展示色不计分'],[0,'入口属通行假设'],[10,'早期菜圃与改建后院落分离'],[0,'无独立实测复核']]
}]

function build(s){
 const parts=Object.keys(pairB[s?0:1].parts),g=new T.Group(),buf=parts.map(()=>({p:[],c:[]})),cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,14)
 const cache={}
 function put(k,color,G,x,y,z,a,b,c,rx=0,ry=0,rz=0){
  const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).scale(new T.Vector3(a,b,c)).setPosition(x,y,z),p=G.attributes.position,id=G.index,d=buf[k],v=new T.Vector3(),co=cache[color]??=new T.Color(color)
  for(let j=0;j<(id||p).count;j++){
   v.fromBufferAttribute(p,id?id.getX(j):j).applyMatrix4(m)
   d.p.push(v.x,v.y,v.z);d.c.push(co.r,co.g,co.b)
  }
 }
 const box=(k,C,...a)=>put(k,C,cube,...a),rod=(k,C,x,y,z,r,h)=>put(k,C,cyl,x,y,z,r,h,r)
 const wood=s?0x24534b:0x705447,shade=s?0x592c24:0x453a31,beam=s?0x274c55:0x514235,tile=0x474e51,stone=0x978d81,light=0xcfc6b2
 const H=s?.832:.48,D=s?6.325:4.08,W=s?14:7.85,I=s?3.84:2.93,M=s?12.96:7.1
 box(0,stone,0,H*.46,0,W*2-.16,H*.92,D*2-.16)
 box(0,light,0,H-.08,0,W*2,.16,D*2)
 if(s){
  box(0,stone,0,H/2,9.345,15.36,H,6.04)
  for(const dir of [-1,1]){
   box(2,light,dir*7.57,H+.25,9.345,.112,.5,6.04)
   for(let i=0;i<5;i++)box(2,light,dir*7.57,H+.35,D+i*1.48,.2,.7,.2)
  }
 }else box(0,stone,0,H/2,-6.08,9,H,4)
 // 同为一尺七金砖，仅砖尺度取图文，铺法、起点为示意。
 if(s)for(const [w,d,z] of [[28,12.65,0],[15.36,6.04,9.345]]){
  box(0,0x8f8980,0,H-.008,z,w-.065,.022,d-.045)
  for(let i=0;i<w/1.088;i++)for(const dir of [-1,1])box(0,0x625c52,dir*(i+.5)*.544,H+.004,z,.007,.003,d-.058)
  for(let j=0;j<=d/1.088;j++)for(const dir of [-1,1])box(0,0x625c52,0,H+.004,z+dir*j*.544,w-.078,.003,.007)
 }
 if(s){
  for(let i=0;i<6;i++){
   const h=H*(6-i)/7
   box(0,stone,0,h/2,12.365+(i+.5)*.3,3.32,h,.30)
  }
  for(const dir of [-1,1]){
   for(const dy of [.08,.42,.48]){
    box(2,0xdcd1bf,dir*7.57,H+dy,9.345,.164,.051,6.04)
    box(2,0xdcd1bf,dir*4.64,H+dy,12.18,5.86,.051,.164)
   }
   box(2,light,dir*4.64,H+.25,12.18,5.86,.5,.112)
   for(let a=0;a<=4;a++){
    const x=dir*(7.57-a*1.46)
    box(2,light,x,H+.35,12.18,.2,.7,.2)
    box(2,0xdfd7c5,x,H+.705,12.18,.236,.08,.236)
    box(2,0xdfd7c5,dir*7.57,H+.705,D+a*1.48,.236,.08,.236)
   }
  }
 }
 for(const sign of (s?[-1]:[-1,1])){
  if(!s&&sign<0)continue
  for(let i=0;i<5;i++){
   const h=H*(5-i)/6
   box(0,stone,0,h/2,sign*(D+(i+.5)*.30),3.38,h,.3)
  }
 }
 const upper=H+4.928
 for(let j=0;j<=(s?1:0);j++){
  const y=j?upper:H, h=s?(j?3.04:4.48):3.32
  if(j)box(1,shade,0,y-.192,0,26.5,.384,10.8)
  const xs=j?[-12.96,-11.68,-4.32,4.32,11.68,12.96]:(s?pSh:pX)
  for(const z of (s?[-5.12,-I,I,5.12]:[-I,I])){
   for(const x of xs){
    rod(1,wood,x,y+h*.5,z,s?.192:.144,h);rod(1,stone,x,y+.032,z,.266,.064)
    box(1,shade,x,y+h-.2,z,.48,.15,.57)
    if(s){
     rod(1,shade,x,y+.155,z,.207,.1)
     rod(1,0x836843,x,y+h-.39,z,.198,.042)
     box(1,wood,x,y+h-.08,z,.87,.14,.47)
     for(const dir of [-1,1])box(1,wood,x+dir*.34,y+h-.27,z,.57,.1,.22,0,0,dir*.46)
    }
   }
   box(1,beam,0,y+h+.08,z,M*2+.55,.32,.34)
  }
  for(const x of xs)box(1,shade,x,y+h-.02,0,.23,.26,s?10.6:6.38)
  for(const x of (s?[-12.96,-8.64,-4.32,0,4.32,8.64,12.96]:[-6,-3,0,3,6]))
    box(1,shade,x,y+h+.27,0,.128,.24,s?10.55:7.77)
  for(const sign of [-1,1]){
   const z=sign*I
   const xx=s?(j?[-11.68,-10.08,-7.2,-4.32,-1.92,1.92,4.32,7.2,10.08,11.68]:[-12.96,-10.08,-7.2,-4.32,-1.92,1.92,4.32,7.2,10.08,12.96]):pX
   for(const x of xx)if(!xs.includes(x))box(1,wood,x,y+h/2,z,.24,h,.24)
   for(let a=0;a<xx.length-1;a++){
    const x=(xx[a]+xx[a+1])/2,w=xx[a+1]-xx[a]
    if(Math.abs(x)<.1||(!s&&sign<0&&Math.abs(x)<4))continue
    const low=s?(j?.704:.88):.84
    box(2,s?0x803d30:light,x,y+low/2,z,w,low,.13)
    for(const dy of [low,h-.32,(h+low)/2])box(2,shade,x,y+dy,z,w,.085,.138)
    if(s){
     const B=j?1.856:2.72,top=low+B
     for(const dy of [top,(top+low)/2,h-.26])box(2,wood,x,y+dy,z,w,.083,.13)
     box(2,0x452e25,x,y+low+.008,z,w,.082,.224)
     for(let a=0;a<3;a++){
      const X=x+(a-1)*w/3,l=w/3
      box(2,wood,X-l/2,y+(low+h-.26)/2,z,.081,h-.26-low,.15)
      for(const t of [-1,1]){
       box(2,wood,X+t*l*.25,y+top+(h-.26-top)*.5,z,.026,h-.26-top,.048)
       box(2,wood,X+t*l*.28,y+low+B*.5,z,.03,B,.058)
      }
      for(const b of [.25,.75]){
       const Y=y+low+B*b
       for(const t of [-1,1]){
        box(2,wood,X,Y+t*.115*B,z,l,.035,.066)
        box(2,wood,X+t*l*.138,Y+t*.18*B,z,.035,.13*B,.052)
       }
      }
     }
    }else for(let i=1;i<8;i++)box(2,wood,x+(i/8-.5)*w,y+(low+h-.32)/2,z,.045,h-.32-low,.062)
   }
   if(!j)box(2,s?0x342e29:light,sign*M,y+h/2,0,.24,h,2*I)
   if(s&&!j){
    for(const dir of [-1,1]){
     box(2,wood,dir*8.64,y+.52,sign*5.12,8.26,.08,.39)
     for(let a=0;a<15;a++)box(2,wood,dir*(4.82+a*.545),y+.246,sign*5.12,.075,.492,.18)
     box(2,shade,dir*8.64,y+.22,sign*5.12,8.26,.052,.11)
    }
   }
   if(j){
    for(const dy of [.14,.88])box(2,wood,0,y+dy,sign*5.12,26,.1,.104)
    for(let i=-38;i<=38;i++){
     const x=i*.332
     if(i%4===0)box(2,wood,x,y+.48,sign*5.12,.1024,.96,.1024)
     else{
      box(2,wood,x,y+.53,sign*5.12,.067,.76,.067)
      box(2,wood,x,y+.36,sign*5.12,.13,.26,.13)
      box(2,wood,x,y+.701,sign*5.12,.116,.06,.116)
     }
    }
    for(const dy of [.14,.88])box(2,wood,sign*M,y+dy,0,.104,.1,10.24)
    for(let i=-15;i<=15;i++)box(2,wood,sign*M,y+.5,i*.332,.078,.78,.078)
    box(2,0x803d30,sign*11.68,y+.352,0,.147,.704,7.68)
    for(const zv of [-1.28,1.28])box(1,wood,sign*11.68,y+h/2,zv,.24,h,.24)
    for(const dy of [.704,1.632,2.56,2.82])box(2,wood,sign*11.68,y+dy,0,.123,.08,7.68)
    for(let i=-14;i<=14;i++)box(2,wood,sign*11.68,y+1.76,i*.256,.078,2.11,.048)
   }
  }
 }
 if(s){
  for(let i=-20;i<=20;i++)box(1,0x4c352b,i*.637,upper-.42,0,.105,.12,10.23)
  for(const sign of [-1,1]){
   box(1,beam,0,upper-.24,sign*5.43,26.8,.47,.14)
   box(1,0xb29255,0,upper-.36,sign*5.51,26.78,.032,.044)
   box(1,wood,0,upper-.54,sign*5.23,26.5,.13,.16)
   for(let i=-29;i<=29;i++)box(1,wood,i*.435,upper-.629,sign*5.23,.117,.204,.14)
  }
 }
 if(!s){
  box(2,light,0,H+1.32,-7.6,8.24,2.64,.16)
  for(const sign of [-1,1])box(2,light,sign*4.12,H+1.32,-5.25,.14,2.64,4.65)
 }
 // Subdivided roof planes. Heights and slopes are illustrative.
 function roof(w,d,y,rise,z0,hip){
  const n=12,corn=(x,t)=>hip?.46*Math.pow(Math.abs(x),9)*Math.pow(t,3):0
  for(const sign of [-1,1]){
   const point=(u,t)=>[u*(w-hip*(1-t)),y+rise*(1-t)**1.46+corn(u,t),z0+t*sign*d]
   const tri=(a,b,c,C)=>{
    const d=buf[3],co=cache[C]??=new T.Color(C)
    d.p.push(...a,...b,...c);for(let i=0;i<3;i++)d.c.push(co.r,co.g,co.b)
   }
   const L=Math.ceil(w*6)
   for(let a=-L;a<L;a++){
    const u=a/L,v=(a+1)/L,C=a%2?tile:0x575d5e
    for(let i=0;i<n;i++){
     const t=i/n,q=(i+1)/n
     if(a%2===0){
      const cap=(f,k)=>{const P=point(u,k);P[0]+=.052*f;P[1]+=f?.004:.061;return P}
      for(const f of [-1,1]){
       tri(cap(0,t),cap(f,t),cap(0,q),0x535b5e)
       tri(cap(f,t),cap(f,q),cap(0,q),0x535b5e)
      }
     }
     tri(point(u,t),point(u,q),point(v,q),C)
     tri(point(v,q),point(v,t),point(u,t),C)
    }
   }
   for(const side of [-1,1])for(let i=0;i<n;i++){
    const t=i/n,q=(i+1)/n
    tri([side*w,y,z0],point(side,t),point(side,q),0x71685b)
   }
   for(let a=-L;a<L;a++){
    const u=a/L,v=(a+1)/L,A=point(u,1),B=point(v,1),dy=B[1]-A[1],dx=B[0]-A[0]
    box(3,shade,(A[0]+B[0])/2,A[1]+dy*.5-.108,A[2],Math.hypot(dx,dy)+.007,.2,.148,0,0,Math.atan2(dy,dx))
    if(a%2===0)box(3,beam,A[0],A[1]-.185,A[2]-.26*sign,.118,.108,.53)
   }
  }
  box(3,tile,0,y+rise+.052,z0,2*(w-hip)+.21,.168,.19)
  box(3,shade,0,y-.04,z0,w*2-.12,.11,d*2-.12)
 }
 if(!s){
  for(let i=-11;i<=11;i++)box(0,0x938670,i*.65,H+.002,0,.01,.004,8.04)
  for(let i=-6;i<=6;i++)box(0,0x938670,0,H+.002,i*.65,15.52,.004,.01)
  for(const dir of [-1,1]){
   for(const z of [I]){
    box(2,shade,dir*4.26,H+.824,z,5.68,.084,.21)
    box(2,shade,dir*4.26,H+.164,z,5.68,.084,.18)
   }
   box(1,beam,0,H+3.4,dir*3.66,15.61,.16,.23)
  }
 }
 if(s)roof(14.3,6.33,upper+3.58,2.98,0,2.26)
 else {roof(8.2,4.3,H+3.68,1.98,0,0);roof(4.75,2.7,H+2.93,1.24,-5.68,0)}
 for(let i=0;i<parts.length;i++){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(buf[i].p,3));geo.setAttribute('color',new T.Float32BufferAttribute(buf[i].c,3));geo.computeVertexNormals()
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide}))
  m.castShadow=m.receiveShadow=true;m.name=m.userData.part25=parts[i];g.add(m)
 }
 return g
}
