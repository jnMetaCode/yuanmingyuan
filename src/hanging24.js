// Exhibition fittings only. No approval, survey or alteration to the host hall.
// Axes in the hall are +x east and +z south. Local front on each mount is +z.
import * as T from 'three'

const sides=[-1,1], ink='#342721', paper='#eee0bf'
const typeface='"Kaiti SC","KaiTi","STKaiti","Noto Serif CJK SC","Songti SC",serif'
const labels={
 ZD01:'正大光明',ZD02:'福',JZ01:'清虛靜泰',
 ZD13:['心天之心而宵衣旰食','樂民之樂以和性怡情'],
 JZ03:['澗泉無操琴泠然善也','風竹有聲畫顧而樂之']
}
// Modern typesetting of selected passages only. No fabricated seals or signatures.
function sheet(width,height,cap=960){
 const k=cap/Math.max(width,height),w=Math.max(1,Math.round(width*k)),h=Math.max(1,Math.round(height*k))
 const cv=typeof document==='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas')
 cv.width=w;cv.height=h
 const ctx=cv.getContext('2d')
 ctx.textAlign='center';ctx.textBaseline='middle'
 function print(text,x,y,size,paint=ink,weight=600){
  ctx.font=weight+' '+(size*k)+'px '+typeface;ctx.fillStyle=paint
  const m=ctx.measureText(text)
  const lift=Number.isFinite(m.actualBoundingBoxAscent)?(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2:0
  ctx.fillText(text,x*k,y*k+lift)
 }
 function column(text,x,y,step,size,color,weight){
  Array.from(text).forEach((c,i)=>print(c,x,y+i*step,size,color,weight))
 }
 function wash(color){ctx.fillStyle=color;ctx.fillRect(0,0,w,h)}
 return {cv,ctx,w,h,k,print,column,wash}
}

// Rows of the rasterized typeset glyphs form cast faces. Only exposed edges
// receive returns. This gives the strokes real depth without font assets.
function raised(text,w,h,upright,depth){
 const {ctx,w:W,h:H,print}=sheet(w,h,Math.max(144,72*text.length))
 const step=(upright?h:w)/text.length
 Array.from(text).forEach((c,i)=>print(c,upright?w/2:w-step*(i+.5),upright?step*(i+.5):h/2,Math.min(step*.88,(upright?w:h)*.91),'#000',700))
 const mask=ctx.getImageData(0,0,W,H).data,pts=[],indices=[]
 const on=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&mask[(y*W+x)*4+3]>90
 function quad(x,y,X,Y,z,Z){
  const n=pts.length/3
  x=(x/W-.5)*w;X=(X/W-.5)*w;y=(.5-y/H)*h;Y=(.5-Y/H)*h
  if(z===Z)pts.push(x,y,z,x,Y,z,X,Y,z,X,y,z)
  else pts.push(x,y,z,X,Y,z,X,Y,Z,x,y,Z)
  indices.push(n,n+1,n+2,n,n+2,n+3)
 }
 for(let row=0;row<H;row++){
  for(let a=0;a<W;){
   if(!on(a,row)){a++;continue}
   let b=a+1;while(on(b,row))b++
   quad(a,row,b,row+1,depth,depth)
   quad(a,row,a,row+1,0,depth);quad(b,row+1,b,row,0,depth)
   for(const sign of sides){
    const y=sign<0?row:row+1
    for(let x=a;x<b;){
     if(on(x,row+sign)){x++;continue}
     let end=x+1;while(end<b&&!on(end,row+sign))end++
     quad(sign<0?end:x,y,sign<0?x:end,y,0,depth)
     x=end
    }
   }
   a=b
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(indices);g.computeVertexNormals()
 return g
}
export function hanging24(r,h,group,textures={}){
 const main=r.hall==='main',id=r.id,side=['ZD10','ZD11','ZD12','JZ02'].includes(id),s=r.style==='west'?-1:1
 const angle=side?-s*Math.PI/2:0
 const centre=side?[s*(h.width/2-.285),id==='ZD10'?2.36:id==='ZD12'?2.52:2.10,main?.42:0]:[0,id==='ZD02'?2.92:r.style==='board'?(main?3.82:3.16):2.04,main?-.47:-h.deep/2+.34]
 const stand=side?[s*(h.width/2-(id==='ZD10'?4.94:id==='ZD12'?5.63:3.8)),centre[2]+.12]:[0,main?4.45:1.35]
 const finish=(color,roughness=.56,metalness=.03)=>new T.MeshStandardMaterial({color,roughness,metalness})
 const dark=finish('#4b251e'),edge=finish('#854935',.43),rim=finish('#be8555',.42,.19),metal=finish('#d7a858',.31,.47)
 const ground=finish(id==='ZD02'?'#a53f2c':main?'#432322':'#203d3c',.45)
 const letter=finish('#f8d187',.33,.29),string=finish('#876442'),silk=finish('#92866c'),matte=finish('#ddc99c'),binding=finish('#526b60')
 letter.emissive.set('#966123');letter.emissiveIntensity=.22
 let ox=0,oy=0
 // Every mesh is a direct child to keep picking, software rendering and disposal identical.
 function mesh(label,geo,mat,x=0,y=0,z=0){
  const a=new T.Mesh(geo,mat)
  a.name=id+' · '+label
  a.position.set(x+ox,y+oy,z).applyAxisAngle(new T.Vector3(0,1,0),angle)
  a.position.x+=centre[0];a.position.y+=centre[1];a.position.z+=centre[2];a.rotation.y=angle
  group.add(a);return a
 }
 function box(label,w,h,d,m,x=0,y=0,z=0){return mesh(label,new T.BoxGeometry(w,h,d),m,x,y,z)}
 function rod(label,a,b,radius,mat,segments=12){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),delta=B.clone().sub(A),mid=A.add(B).multiplyScalar(.5)
  const geo=new T.CylinderGeometry(radius,radius,delta.length(),segments)
  geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()))
  return mesh(label,geo,mat,...mid.toArray())
 }
 function fabric(label,w,h,art,x,y,z,dim=1){
  const map=new T.CanvasTexture(art.cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const m=new T.MeshStandardMaterial({map,roughness:.84,color:new T.Color(dim,dim,dim)})
  // Soft tone lift for paper in the dark bays, still lit by the actual room.
  m.emissive.setRGB(.065,.058,.043);m.emissiveMap=map
  return mesh(label,new T.PlaneGeometry(w,h),m,x,y,z)
 }
 function hanging(w,H,cord=true){
  const a=H/2,b=a+(cord?.205:.09)
  for(const sign of sides){
   const x=sign*w*.315
   box('吊片',.047,.095,.02,metal,x,a-.019,-.019)
   mesh('提环',new T.TorusGeometry(.03,.007,7,20),metal,x,a+.032,-.018)
   if(cord)rod('挂绳',[x,a+.052,-.018],[0,b,-.04],.006,string)
   else rod('挂钉',[x,a+.051,-.12],[x,a+.051,.009],.012,metal)
  }
  if(cord)rod('挂钉',[0,b-.008,-.155],[0,b-.008,-.018],.012,metal)
 }
 // A moulding follows a continuous mitred rectangular path. Its profile is
 // intentionally plain, with no unsupported reconstructions of dragon carving.
 function mould(w,H,start,breadth,z,rise,m){
  const pos=[],ix=[]
  for(const [f,d] of [[0,0],[.19,.65],[.4,1],[.76,.96],[1,.22],[1,-.1],[0,-.1],[0,0]]){
   const x=w/2-start-f*breadth,y=H/2-start-f*breadth,t=z+d*rise
   const n=pos.length/3
   pos.push(-x,-y,t,x,-y,t,x,y,t,-x,y,t)
   if(n)for(let i=0;i<4;i++){
    const a=n-4+i,b=n-4+(i+1)%4
    ix.push(a,b,b+4,a,b+4,a+4)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals()
  mesh('木框线脚',g,m)
 }
 function frame(w,H,band,m){
  box('木胎',w,H,.057,dark,0,0,-.0285)
  box('框心',w-1.8*band,H-1.8*band,.012,m,0,0,.005)
  mould(w,H,0,band*.42,-.001,.036,edge)
  mould(w,H,band*.41,band*.11,.002,.028,rim)
  mould(w,H,band*.52,band*.31,.001,.022,dark)
  mould(w,H,band*.82,band*.18,.009,.017,metal)
  for(const a of sides){
   box('背穿带',w-.04,.045,.022,edge,0,a*H*.31,-.067)
   for(const b of sides){
    const x=a*(w/2-band*.21),y=b*(H/2-band*.21)
    mesh('角钉',new T.SphereGeometry(Math.min(.016,band*.16),10,6),metal,x,y,.035)
   }
  }
  if(id!=='ZD02')hanging(w,H,false)
 }
 function tablet(text,w,H,band,vertical=false){
  frame(w,H,band,ground)
  const glyph=raised(text,w-2*band-.025,H-2*band-.025,vertical,vertical?.007:.012)
  if(glyph.index.count)mesh('现代排印凸字 · '+text,glyph,letter,0,0,.0108)
  else glyph.dispose()
 }
 function scroll(w,H,canvas,pw,ph){
  const C=H/2
  box('覆背',w,H,.008,silk)
  box('绫地',w-.014,H-.03,.009,binding,0,0,.006)
  box('隔水',pw+.084,ph+.082,.007,matte,0,-.04,.0135)
  box('镶线',pw+.018,ph+.018,.004,rim,0,-.04,.018)
  fabric('纸本释文',pw,ph,canvas,0,-.04,.021)
  for(const sign of sides){
   box('包边',.012,H-.04,.009,matte,sign*(w/2-.019),0,.009)
   box('隔界',w-.044,.014,.007,silk,0,sign*(ph/2+.067)-.04,.013)
   const y=sign*C,axis=sign<0?.041:.024
   rod(sign<0?'地轴':'天杆',[-w/2,y,0],[w/2,y,0],axis,sign<0?matte:dark,22)
   for(const a of sides){
    const end=a*w/2,bar=(u,v,R,mat)=>rod('轴头',[end+a*u,y,0],[end+a*v,y,0],R,mat,18)
    bar(0,.022,axis*1.06,metal);bar(.022,.082,axis*.91,dark);bar(.082,.093,axis*.98,rim)
   }
  }
  hanging(w,H)
 }
 function inscription(w,H,head,cols,sub){
  const a=sheet(w,H,1024);a.wash(paper)
  const pitch=w/(cols.length+1.3),dy=(H*.80)/Math.max(head.length,...cols.map(c=>c.length))
  const sz=Math.min(pitch*.79,dy*.86)
  a.column(head,w-.59*pitch,H*.089,Math.min(dy*1.18,H*.76/head.length),sz*1.12,'#74442d')
  cols.forEach((c,i)=>a.column(c,w-(i+1.75)*pitch,H*.128,dy,sz,ink,500))
  a.print(sub,w/2,H*.951,Math.min(w*.77/sub.length,H*.041),'#80563f',500)
  return a
 }
 function studyPicture(){
  const bin=id==='ZD11',key=bin?'scene-24':'scene-01'
  const t=textures?.[key],img=t?.image||t
  // 故宫印页 030, 样 003-13. Only the frame's overall height has a
  // dimensional source. Neither the width nor a subdivision pattern is known.
  const title=bin?'豳風圖':'大觀圖',H=bin?1.79:14*.32-.39,W=H-.20
  const art=sheet(W,H)
  art.wash(paper)
  const label=bin?'多稼如雲':'正大光明'
  let drawn=false
  if(img?.width&&img?.height){
   const k=(W-.065)*art.k/Math.max(img.width,img.height)
   try{
    art.ctx.drawImage(img,(art.w-img.width*k)/2,(W*art.k-img.height*k)/2,img.width*k,img.height*k)
    drawn=true
   }catch{}
  }
  if(!drawn){
   art.column(title,W/2,.29*W,.18*W,.146*W)
   art.print('原畫待考',W/2,.81*W,.049*W,'#8e4d34')
  }
  art.print(drawn?'題材參照 · 四十景圖「'+label+'」':'此處留白，僅示裝裱',W/2,W+.033,bin?.063:.093,ink)
  art.print(drawn?'非殿內原畫':'暫擬位置',W/2,W+.134,bin?.053:.073,'#8f422d')
  if(bin)scroll(W+.31,H+.49,art,W,H)
  else{
   frame(W+.39,H+.39,.103,matte)
   fabric('四十景题材参照 · 原画待考',W,H,art,0,0,.013)
  }
 }
 if(r.style==='couplet'){
  for(const side of sides){
   ox=side*(main?1.30:1.74)
   tablet(labels[id][side>0?0:1],.394,2.80,.042,true)
  }
 }else if(r.style==='board'||id==='ZD02'){
  if(id==='ZD02'){
   // Barrow, Travels in China, p.125. Rotate the surround only. The
   // character remains upright. The choice of angle is illustrative.
   const first=group.children.length
   frame(.63,.63,.046,ground)
   for(const m of group.children.slice(first)){
    m.position.sub(new T.Vector3(...centre)).applyAxisAngle(new T.Vector3(0,0,1),Math.PI/4).add(new T.Vector3(...centre))
    m.rotation.z=Math.PI/4
   }
   mesh('福字提环',new T.TorusGeometry(.022,.006,8,20),metal,0,.442,-.02)
   rod('挂钉',[0,.453,-.18],[0,.453,.001],.009,metal)
   const glyph=raised(labels[id],.455,.455,false,.009)
   if(glyph.index.count)mesh('现代排印凸字 · 福',glyph,letter,0,0,.0108)
   else glyph.dispose()
  }else tablet(labels[id],2.17,.80,.091)
 }else if(id==='ZD10'){
  // Reported 3.46 × 2.42 m. Applying these to the vertical image is a
  // hypothesis. Edge / image / original hanging convention is unresolved.
  const w=2.42,H=3.46
  scroll(w+.29,H+.39,inscription(w,H,'無逸',['周公曰嗚呼君子所其無逸','先知稼穡之艱難乃逸','則知小人之依','相小人厥父母勤勞稼穡','厥子乃不知稼穡之艱難'],'尚書節文 · 現代排印'),w,H)
 }else if(id==='JZ02'){
  const w=.703,H=1.69
  for(const a of sides){
   ox=a*.572
   const ctx=a>0?inscription(w,H,'聖祖',['天下之治亂休咎','皆繫人主之一身一心'],'聖訓節文 · 排印'):inscription(w,H,'世宗',['敬天法祖勤政親賢','愛民擇吏除暴安良'],'聖訓節文 · 排印')
   scroll(.929,2.22,ctx,w,H)
  }
 }else studyPicture()
 return {aim:centre,stand}
}
