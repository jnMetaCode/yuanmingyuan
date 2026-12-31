// LOCAL SHAPE STUDIES. No surveyed contours, hole counts, colours or rocks.
// Work in an arbitrary, dimensionless sculpting space. Never use this grid
// as a source of dimensions. Three variants retain the prior display anchors.
const {sin,cos,sqrt,abs,min,max}=Math
const clamp=t=>min(1,max(0,t))
const blend=(a,b,k=.125)=>min(a,b)-max(k-abs(a-b),0)**2/(4*k)
function sample(x,y,z,k){
 // Warp the stone before cutting, keeping facets on convex edges.
 const t=k*11.43
 const u=x+.083*sin(y*4.1+z*2+t)+.032*sin(y*12.1-x*3)
 const v=y+.063*sin(5*x+z*2.9+t)+.024*cos(14*x-9*z+t)
 const w=z+.087*sin(y*4.2-x*4+t)+.038*cos(x*10+v*7)
 function block(a,b,c,U,V,W,s=0){
  const i=abs((u-a-s*(v-b))/U),j=abs((v-b)/V),h=abs((w-c)/W)
  return (sqrt(i*i+j*j+h*h)*.55+max(i,j,h)*.45-1)*min(U,V,W)
 }
 let d=block(-.03,.15,.01,.86,.31,.46)
 d=blend(d,block(-.39,.79,-.054,.49,.82,.42,.14))
 d=blend(d,block(.43,.84,.061,.33,.78,.29,-.22))
 d=blend(d,block(.09,1.44,.02,.61,.39,.46,.37))
 d=blend(d,block(-.13,1.94,.04,.49,.67,.34,-.32))
 d=blend(d,block(.41,2.31,-.04,.33,.5,.22,.36))
 d=blend(d,block(-.46,2.455,-.08,.34,.37,.33,.1))
 d=blend(d,block(.07,2.63,-.07,.46,.18,.26))
 d=blend(d,block(-.67,1.12,-.09,.34,.31,.29,.48))
 d=blend(d,block(.71,.32,-.05,.35,.22,.29,-.5))
 // Pierce oblique, undercut openings. Keep solid stone at the evidence ray.
 const aperture=(a,b,U,V,s)=> {
  const i=(u-a-s*(v-b)-z*.18)/U,j=(v-b+.09*z)/V
  d=-blend(-d,(sqrt(i*i+j*j)-1)*min(U,V),.064)
 }
 aperture(.087,.76,.265,.335,.23)
 aperture(.127,2.18,.193,.27,-.15)
 aperture(-.543,1.143,.112,.17,.54)
 // Smaller weathering hollows do not go all the way through.
 for(let i=0;i<9;i++){
  const a=.55*sin(i*33+t),b=.31+.25*i
  d=-blend(-d,block(a,b,i%3===0?-.31:.34,.147,.182,.15,.34),.04)
 }
 const seam=sin(17*u-6*v+3*w+t+.7*sin(v*7+u*4))
 return d+.031*sin(13*u+9*v+11*w)*cos(17*v-3*w+t)+.022*sin(27*w+8*u+21*v)+.026*seam+.026*max(0,1-abs(seam)*4)
}
// A shared vertex per cut voxel, with one oriented quad per crossing.
// The field is released after each mesh. No marching tables or dependencies.
export function crag34(B,x,z,k=0){
 const step=[.073,.099,.121][k],X=Math.ceil(2.8/step),Y=Math.ceil(3.66/step),Z=Math.ceil(1.94/step)
 const off=[1,X,X*Y],len=X*Y*Z,field=new Float32Array(len),indices=new Int32Array(len)
 const px=-1.38,py=-.39,pz=-.94,turn=[.15,-.63,.29][k],c=cos(turn),s=sin(turn)
 const [sx,sy,sz]=[[1.03,1.04,1],[.78,.61,.78],[.7,.28,.63]][k],y0=k?.129:.008
 const tint=k?0x8d8b78:0x99978a
 for(let i=0;i<len;i++)field[i]=sample(px+(i%X)*step,py+(Math.floor(i/X)%Y)*step,pz+Math.floor(i/(X*Y))*step,k)
 // Smooth only unresolvable sub-voxel depressions. Remove alternating
 // diagonals in a sampled face so no edge has four incident triangles.
 const scratch=new Float32Array(len)
 for(let a=X*Y;a<len-X*Y;a++)scratch[a]=(field[a]*5+field[a-1]+field[a+1]+field[a-X]+field[a+X]+field[a-X*Y]+field[a+X*Y])/11
 field.set(scratch.subarray(X*Y,len-X*Y),X*Y)
 for(let p=0;p<3;p++)for(let a=0;a<len-X*Y-X-1;a++)for(let e=0;e<3;e++){
  const b=a+off[e],c=a+off[(e+1)%3],d=b+c-a
  if((field[a]<0)===(field[b]<0)||(field[a]<0)===(field[c]<0)||(field[a]<0)!==(field[d]<0))continue
  const j=field[a]<0?(field[a]>field[d]?a:d):(field[b]>field[c]?b:c)
  field[j]=.003
 }
 const corners=[0,1,X,X+1,X*Y,X*Y+1,X*Y+X,X*Y+X+1]
 for(let l=0;l<Z-1;l++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){
  const a=l*X*Y+j*X+i
  let bits=0
  for(let b=0;b<8;b++)if(field[a+corners[b]]<0)bits|=1<<b
  if(!bits||bits===255)continue
  let ox=0,oy=0,oz=0,n=0
  for(let b=0;b<7;b++)for(let e=0;e<3;e++){
   const h=1<<e
   if((b&h)||!((bits>>b^bits>>(b+h))&1))continue
   const q=a+corners[b],f=field[q]/(field[q]-field[q+off[e]])
   ox+=(b&1)+(e===0?f:0);oy+=((b>>1)&1)+(e===1?f:0);oz+=(b>>2)+(e===2?f:0)
   n++
  }
  const u=px+(i+ox/n)*step,v=py+(j+oy/n)*step,w=pz+(l+oz/n)*step
  let clear=0
  for(const h of off)for(const d of [-2,2])clear+=clamp(.5+field[a+d*h]/(.22+step))
  const q=(.44+.21*clear)*(.6+.4*clamp(v*1.52))*(.96+.091*sin(9*v-17*u+4*w)+.073*cos(19*w+10*v))
  const xx=x+u*c*sx-w*s*sz,zz=z+u*s*sx+w*c*sz
  indices[a]=B.point([xx,y0+v*sy,zz],tint,q,80+u*.91+w*.37,v*.79-w*.59)
  for(let e=0;e<3;e++)if((bits^(bits>>(1<<e)))&1){
   const b=off[(e+1)%3],f=off[(e+2)%3]
   if(bits&1)B.face(indices[a],indices[a-b],indices[a-b-f],indices[a-f])
   else B.face(indices[a],indices[a-f],indices[a-b-f],indices[a-b])
  }
 }
}
