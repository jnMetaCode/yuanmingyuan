import {aperture35} from './sky35.js'
// Local illumination study. Inputs are the reconstructed polygons, including
// whichever objects the visitor has chosen. No source of survey coordinates.
import * as T from 'three'
const {min,max,abs,sqrt,floor,cos,sin,round}=Math
const sat=v=>max(0,min(1,v))
const square=x=>x*x
// Rasterise geometry near the floor, with two different height kernels.
// Projecting the actual indexed triangles lets light through an open apron.
function project(o,mat,w,h,sx,sy,contact,shade,temp){
 const g=o.geometry,a=g.attributes.position,idx=g.index?.array,n=idx?.length||a.count
 const e=new T.Matrix4().multiplyMatrices(mat,o.matrixWorld).elements
 // Reuse the blur pass's scratch plane for most meshes. No saved copy
 // of projected room geometry, the target is cleared by the blur pass.
 const v=temp.length>=3*a.count?temp:new Float32Array(a.count*3)
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
  v[i*3]=(e[0]*x+e[4]*y+e[8]*z+e[12])*sx+w*.5-.5
  v[i*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13]
  v[i*3+2]=(e[2]*x+e[6]*y+e[10]*z+e[14])*sy+h*.5-.5
 }
 for(let i=0;i<n;i+=3){
  const a=(idx?idx[i]:i)*3,b=(idx?idx[i+1]:i+1)*3,c=(idx?idx[i+2]:i+2)*3
  const lo=min(v[a+1],v[b+1],v[c+1]),hi=max(v[a+1],v[b+1],v[c+1])
  if(lo>1.25||hi<.033||lo<-.13)continue
  const height=min(1.3,.5*(max(.03,lo)+hi)),foot=height<.34
  const shadow=1/(.9+height*.74)
  // Diffuse return from the open side of a room. Narrow at the foot.
  for(let pass=foot?0:1;pass<=1;pass++){
   const buf=pass?shade:contact,m=32768*(pass?shadow:1/(1+height*4))
   const ax=v[a]+(pass?.29*sx*height:0),ay=v[a+2]+(pass?-.26*sy*height:0)
   const bx=v[b]-v[a],by=v[b+2]-v[a+2],cx=v[c]-v[a],cy=v[c+2]-v[a+2]
   const det=bx*cy-by*cx
   if(abs(det)<.04)continue
   const x0=max(0,Math.ceil(ax+min(0,bx,cx))),x1=min(w-1,floor(ax+max(0,bx,cx)))
   const y0=max(0,Math.ceil(ay+min(0,by,cy))),y1=min(h-1,floor(ay+max(0,by,cy)))
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const u=((x-ax)*cy-(y-ay)*cx)/det,t=(bx*(y-ay)-by*(x-ax))/det
    if(u>=0&&t>=0&&u+t<1.0001)buf[y*w+x]=max(buf[y*w+x],m)
   }
  }
 }
}
function blur(b,w,h,r,s,temp){
 for(let y=0;y<h;y++){
  let z=0
  for(let x=-r;x<w;x++){
   const k=y*w+x
   z+=(x+r<w?b[k+r]:0)-(x>r?b[k-r-1]:0)
   if(x>=0)temp[k]=z/(2*r+1)
  }
 }
 for(let x=0;x<w;x++){
  let z=0
  for(let y=-s;y<h;y++){
   const k=y*w+x
   z+=(y+s<h?temp[k+s*w]:0)-(y>s?temp[k-(s+1)*w]:0)
   if(y>=0)b[k]=z/(2*s+1)
  }
 }
}
function create(h,groups,w,rows,field,mat,cpu){
 const k=h.key,floorY=h.platform??h.floor(0,0)
 const [hw,d,door,H]=({qin:[14.5,10.28,2.1,5.1],lou:[5.68,2.56,1.37,3.57],xing:[7.1,2.93,1.15,3.37],shang:[12.96,3.84,1.63,4.48]})[k]||[h.width/2,h.deep/2,h.opening,h.column]
 const mid=!!h.front||!!h.rear
 const W=hw*2+1,D=2*max(d,h.backWall?h.d:0,mid?h.d+(h.front||h.rear)[1]:0,k==='xing'?7.35:0)+1
 const sx=w/W,sy=rows/D
 mat.makeRotationY(h.rad).multiply(new T.Matrix4().makeTranslation(-h.pos[0],-floorY,-h.pos[1]))
 const direct=new Uint16Array(w*rows),soft=new Uint16Array(w*rows)
 // Keep the two read-only masks separate from projection and final output.
 const temp=new Float32Array(field.buffer,field.byteOffset,w*rows)
 for(const g of groups){
  g.updateWorldMatrix(true,true)
  g.traverseVisible(o=>{
   if(!o.isMesh||o.userData.top34||/屋面|瓦脊/.test(o.name))return
   project(o,mat,w,rows,sx,sy,direct,soft,temp)
  })
 }
 blur(direct,w,rows,max(1,round(sx*.052)),max(1,round(sy*.052)),temp)
 for(let i=0;i<2;i++)blur(soft,w,rows,round(sx*.129),round(sy*.129),temp)
 const light=h.wing32?aperture35(h,cpu):null
 // Each map stores the daylight through the front/rear of this model,
 // ambient light on joinery, soft contact and open-sky reflection.
 for(let j=0;j<rows;j++)for(let i=0;i<w;i++){
  const p=j*w+i,x=(i+.5-w*.5)/sx,z=(j+.5-rows*.5)/sy,X=abs(x)
  let end=d,side=hw
  if(k==='qin'&&X>8.70)end=4.64
  if(k==='xing'&&X<4.12&&z<0)end=7.35
  if(h.backWall&&z<0)end=h.d
  const wing=z>0?h.front:h.rear
  if(wing&&X<wing[0]*.5){end=h.d+wing[1];if(abs(z)>d)side=wing[0]*.5}
  const edge=side-X,depth=end-abs(z),gap=min(depth,edge)
  const inside=sat((gap+.25)*2.65)
  const u=max(0,edge),v=max(0,depth)
  const join=.079/(1+9*u*u)+.11*sat(1-u*1.27)*sat(1-v*1.04)
  let bounce,gain,warm
  if(light){
   const {sky,sun}=light(x,z)
   const diffuse=1-Math.exp(-2.9*sky)
   bounce=.87+.46*diffuse+.14*sun-join
   gain=.72+1.18*diffuse+1.25*sun-join
   warm=.14*diffuse+.83*sun
  }else{
   const band=k==='shang'?8.64:k==='qin'?5.8:k==='xing'?2.84:k==='lou'?3.79:h.b[h.b.length>>1]
   const bars=.83-.21*Math.cos(2*Math.PI*x/band)-.16*Math.cos(4*Math.PI*x/band)
   const behind=k==='main'&&z<0
   const ambient=(.25+.23*bars)/(1+.24*depth*depth)
   const spill=behind?0:1/(1+square((X/(door+.22*abs(depth)))**2)+.157*depth*depth)
   const slant=x-.52*depth
   const fall=behind?0:1/(1+Math.pow(abs(slant)/(door*.88+depth*.034),8)+Math.pow(abs(depth)/3.32,6))
   const reach=.26/(1+square((x+hw*.48)*.28)+square((z-d*.42)*.29))
   const sideLight=1/(1+2.9*edge*edge)
   bounce=.89+.26*ambient+.22*spill+.53*reach+.07*sideLight-join
   gain=.94+.83*ambient+.51*spill+.72*fall+reach*.58+.11*sideLight-join
   warm=fall+.34*spill
  }
  const contact=sat((.91*direct[p]+.68*soft[p])/32768)
  const floorGain=gain*(1-.83*contact)
  field[p*4]=min(255,max(0,round(81*(1+inside*(floorGain-1)))))
  field[p*4+1]=min(255,round(145*(1+inside*(bounce-1))))
  field[p*4+2]=round(255*inside)
  field[p*4+3]=round(255*inside*sat(warm)*(1-contact))
 }
 return {w,rows,W,D,H,field,c:cos(h.rad),s:sin(h.rad),x:h.pos[0],z:h.pos[1],floorY}
}
function decorate(material,uniforms,seen){
 if(!material.isMeshStandardMaterial||seen.has(material))return
 seen.add(material)
 const prev=material.onBeforeCompile,old=material.customProgramCacheKey()
 material.customProgramCacheKey=()=>old+'-daylight29'
 material.onBeforeCompile=function(shader,r){
  prev.call(this,shader,r)
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader='uniform mat4 ydFrame; varying vec3 ydPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   ydPoint=(ydFrame*modelMatrix*vec4(transformed,1.)).xyz;`)
  shader.fragmentShader='uniform sampler2D ydMap; uniform vec4 ydLimits; varying vec3 ydPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 yuv=ydPoint.xz*ydLimits.xy+.5;
   if(ydLimits.w>.1&&ydPoint.y>=-.015&&ydPoint.y<ydLimits.z+.58&&all(lessThan(abs(yuv-.5),vec2(.5)))){
    vec4 env=texture2D(ydMap,yuv);
    float Y=ydPoint.y,upper=smoothstep(ydLimits.z-.98,ydLimits.z+.12,Y);
    float stone=1.-smoothstep(.025,.15,Y);
    float glow=env.g*(255./145.);
    float lum=mix(glow*(1.025+.22*upper),sqrt(max(.05,env.r*(255./81.))),stone);
    float open=clamp(env.a+.09*env.b,0.,1.);
    vec3 warmth=mix(vec3(1.,.994,.991),vec3(1.11,1.,.867),open);
    outgoingLight*=mix(vec3(1.),warmth*lum*lum,env.b);
    outgoingLight+=stone*env.a*vec3(.067,.055,.034);
   }
   #include <opaque_fragment>`)
 }
 material.needsUpdate=true
}
export function daylight29(scene,options){
 let last=null,which,focus,texture,field,data
 const w=options.lite?384:options.low?512:768,rows=options.lite?224:options.low?320:448
 const mat=new T.Matrix4(),size=new T.Vector4(),bound=new WeakSet()
 const uniforms={ydFrame:{value:mat},ydLimits:{value:size},ydMap:{value:null}}
 return function(h,g,owned,thing){
  if(!h||!g){
   scene.userData.light29=null;size.w=0;last=which=focus=data=null
   if(options.lite&&field){texture?.dispose();texture=uniforms.ydMap.value=field=null}
   return
  }
  if(last===g&&which===owned[0]&&focus===thing)return
  last=g;which=owned[0];focus=thing
  const groups=[g,...owned,...(thing?[thing.group]:[])]
  if(!field)field=new Uint8Array(w*rows*4)
  data=create(h,groups,w,rows,field,mat,options.cpu)
  scene.userData.light29=data
  if(options.cpu)return
  size.set(1/data.W,1/data.D,data.H,1)
  if(!texture){
   texture=new T.DataTexture(field,w,rows)
   texture.magFilter=texture.minFilter=T.LinearFilter
   uniforms.ydMap.value=texture
  }
  texture.needsUpdate=true
  for(const group of groups)group.traverse(o=>{if(o.isMesh)decorate(o.material,uniforms,bound)})
 }
}
