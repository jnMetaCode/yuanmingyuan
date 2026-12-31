// He Yan, pp. 38–39, Sun Chuang fig. 11-2 (after 1855). The printed
// purlin levels refer to the UPPER surfaces, not centres. 1 cun = .032 m
// in this project. This is an interpretation, not excavated timber.
export const frame16=[
 // front to back from the hall centre, height above terrace, in cun
 [180,140.4],[120,170.4],[66,205.4],[12,245.4],[-12,245.4],[-66,205.4],[-120,170.4],
 [-159,195.7],[-198,225],[-222,225],[-261,195.7],[-300,170.4],[-360,140.4]
].map(a=>a.map(v=>v*.032))
export function frameTimber(B,h,detail){
 const {box,bar}=B,t=h.platform,r=.153,hs=h.lines.slice(1,-1),end=h.rear[0]/2
 // Keep V15's assumed lower purlin radius. Span only the common three
 // bays for upper members. No inference about the concealed hip returns.
 for(let i=1;i<frame16.length-1;i++){
  const [z,top]=frame16[i],a=i===1||i===6?h.width/2:end
  const y=t+top-r
  bar(i>5?'#4e4531':'#754531',[-a,y,z],[a,y,z],r,detail?20:12)
 }
 // Rectangular envelopes. The Fig. 11-2 proportions of the two upper
 // beam rectangles are approximated; widths and joints are unknown.
 for(const x of hs){
  for(const j of [1,6]){
   const col=j===1?'#774427':'#4d5238'
   let seat=h.inner
   for(let k=0;k<3;k++){
    const [a,y]=frame16[j+k],[b]=frame16[j+5-k]
    const depth=[frame16[1][1]-h.inner,.47,.41][k]
    // The purlin bed is a flat bearing envelope. Do not solid-fill
    // through a cylinder or overlap the two beams at the shared seat.
    const thick=.29,base=y-depth,top=y-2*r
    const span=a-b+(k===0?0:2*r)
    box(col,x,t+(base+top)/2,(a+b)/2,thick,top-base,span)
    if(k>0)for(const z of [a,b])box(col,x,t+(base+seat)/2,z,.24,base-seat,.28)
    box(col,x,t+y-r,(a+b)/2,thick,2*r,a-b-2*r)
    seat=y
   }
  }
 }
}

// Slice the *generated mesh*, including V15 for regression. Offset 1 mm
// from grid x avoids double-counting triangles coplanar with a post axis.
export function section16(g,h){
 const lines=[],x=h.lines[(h.lines.length>>1)]+.001
 for(const mesh of g.children){
  const p=mesh.geometry.attributes.position,ids=mesh.geometry.index.array
  const roof=mesh.name.includes('屋面'),base=mesh.name.includes('台基')
  for(let i=0;i<ids.length;i+=3){
   const a=ids[i],b=ids[i+1],c=ids[i+2]
   const s=p.getX(a)>x,t=p.getX(b)>x,u=p.getX(c)>x
   if(s===t&&t===u)continue
   const k=s===t?c:t===u?a:b
   const P=j=>{
    const q=(x-p.getX(k))/(p.getX(j)-p.getX(k))
    return [p.getZ(k)+(p.getZ(j)-p.getZ(k))*q,p.getY(k)-h.platform+(p.getY(j)-p.getY(k))*q]
   }
   lines.push([...P(k===a?b:a),...P(k===c?b:c),roof?2:base?0:1])
  }
 }
 return lines
}
export function paintFrame16(cv,g,h,title='九洲清晏后殿　／　南北向梁架剖面'){
 const lines=section16(g,h),ctx=cv.getContext('2d')
 const w=cv.width,b=cv.height,k=Math.min((w-160)/21,(b-200)/9.9)
 const X=z=>w*.5-(z+3.36)*k,Y=y=>b-117-y*k
 const txt=(str,x,y,sz,c,align='center')=>{
  ctx.font=sz+'px "Noto Sans CJK SC","PingFang SC",sans-serif'
  ctx.textAlign=align;ctx.fillStyle=c;ctx.fillText(str,x,y)
 }
 const ln=(x,y,u,v,c,lw=1.6)=>{
  ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=lw
  ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 }
 ctx.fillStyle='#fcf8ef';ctx.fillRect(0,0,w,b)
 txt(title,42,48,31,'#163f37','left')
 txt('南  →  北     ·     模型剖面，非实测',w-46,47,23,'#744c30','right')
 const joint=h.key==='jiu'
 if(joint){
  ctx.setLineDash([7,7])
  for(const [z,top] of frame16)ln(X(z),Y(top),X(z),Y(0),'#bbab95')
  ctx.setLineDash([])
 }
 for(let [z,y,q,r,layer] of lines)ln(X(z),Y(y),X(q),Y(r),['#867e70','#184c41','#365581'][layer],1.85)
 if(joint){
  for(const [z,top] of frame16){
   const x=X(z),y=Y(top)
   ln(x-9,y,x+9,y,'#c34e29',4);ln(x,y-8,x,y+8,'#c34e29',3)
  }
  ln(X(-3.84),Y(5.4528)-11,X(-3.84),Y(8.1),'#b04e2d')
  txt('共用后金檩',X(-3.84),Y(8.28),25,'#8d421d')
  txt('上皮 5.4528 m',X(-3.84),Y(7.72),22,'#8d421d')
  txt('正殿',X(0),Y(9.35),26,'#184c41')
  txt('后抱厦',X(-6.72),Y(8.74),26,'#184c41')
  txt('＋  贺艳文图 11-2 复原檩位      ·      添抱厦后正殿与抱厦各读 7 位，后金共 1 位',38,b-27,23,'#8d421d','left')
 }
 ln(w-54-k*2,b-30,w-54,b-30,'#184c41',5)
 txt('2 m',w-54-k,b-42,21,'#184c41')
 return lines
}
