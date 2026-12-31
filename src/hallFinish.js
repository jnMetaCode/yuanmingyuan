import {tile34} from './surface34.js'
// Display-only diffuse response. All coordinates below are hall-local metres.
// No new architectural features or inferred furnishing, finish or joint layout.
import * as T from 'three'
import {sample33} from './samples33.js'
const {abs,min,max,floor}=Math, sat=x=>max(0,min(1,x))
const textures=new Map(),floors=new WeakMap()
function create(w,h,paint,wrap=false){
 const data=new Uint8ClampedArray(w*h*4)
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
  paint(data,i,(x+.5)/w,(y+.5)/h)
  data[i+3]=255
 }
 const map=new T.DataTexture(new Uint8Array(data.buffer),w,h,T.RGBAFormat)
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter;map.colorSpace=T.SRGBColorSpace
 if(wrap)map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=4;map.needsUpdate=true
 return map
}
// A small, periodic value field for local surface response. Avoid UV swimming
// when the large scene is re-centred on the camera.
const random=Float32Array.from({length:65536},(_,i)=>{
 const j=Math.imul(i ^ 0xad53,0x35194a7d)
 const n=Math.imul(j^(j>>>16),0x7feb352d)
 return ((n^(n>>>15))>>>0)/4294967296-.5
})
function field(x,y,n=256,m=n){
 const a=floor(x),b=floor(y),i=a&(n-1),j=(a+1)&(n-1),p=(b&(m-1))*256,q=((b+1)&(m-1))*256
 let s=x-a,t=y-b
 s*=s*(3-2*s);t*=t*(3-2*t)
 return (1-t)*(random[p+i]*(1-s)+random[p+j]*s)+t*(random[q+i]*(1-s)+random[q+j]*s)
}
export function grain(timber){
 let tex=textures.get(timber)
 if(!tex){
  const stock33=timber?sample33("wood"):null
  tex=create(512,512,(c,k,x,y)=>{
   const cloud=field(x*8,y*8,8),spatter=field(x*32,y*32,32)
   const p=field(x*128+1.64*cloud,y*(timber?8:128),128,timber?8:128)
   const q=field(x*256+3*cloud,y*(timber?16:256),256,timber?16:256)
   const fibre=timber?field(x*64+3.5*cloud,y*4,64,4):0
   // Growth bands bend with existing joinery UVs. The finish is a display
   // approximation, not a colour chart for a particular species or date.
   const curl=timber?Math.sin(2*Math.PI*(x*38+cloud*.92+.23*p+fibre*.8)):0
   const grainEdge=timber?Math.pow(.5+.5*curl,5)*(.46+spatter*.42):0
   const v=timber?232+16*cloud+8*spatter+11*p+8*q+23*fibre-18*grainEdge:
     231+14*cloud+11*spatter+17*p+11*q+random[(k>>2)&65535]*6
   // The paint remains inferred. Use only the short-range luminance
   // variation of the comparison wood, along each existing member.
   const mixed=stock33?.bytes
   const u=mixed?(.42*v+.58*mixed[4*(floor(256*x)*256+floor(256*y))]+3):v
   c[k]=u+3*spatter;c[k+1]=u;c[k+2]=u-5*spatter
  },true)
  textures.set(timber,tex)
 }
 return tex
}
// Project existing surfaces below the window line into the hall's own frame.
// A two-pass distance transform softens floor contacts. Wall and pillar ends
// remain in finite footprints instead of continuing past the terrace corners.
function contacts(g,h,w,rows,sx,sz,back){
 const blocks=new Float32Array(w*rows).fill(8)
 for(const mesh of g.children){
  if(!mesh.isMesh||mesh.name.includes('台基'))continue
  const geom=mesh.geometry,P=geom.attributes.position.array,I=geom.index?.array
  if(!I)continue
  for(let i=0;i<I.length;i+=3){
   const a=3*I[i],b=3*I[i+1],c=3*I[i+2]
   if(min(P[a+1],P[b+1],P[c+1])>h.platform+.44||max(P[a+1],P[b+1],P[c+1])<h.platform+.05)continue
   const x0=w*.5+P[a]/sx, y0=(back+P[a+2])/sz
   const x1=w*.5+P[b]/sx, y1=(back+P[b+2])/sz
   const x2=w*.5+P[c]/sx, y2=(back+P[c+2])/sz
   const v0=max(0,floor(min(y0,y1,y2))),v1=min(rows-1,floor(max(y0,y1,y2)))
   for(let y=v0;y<=v1;y++){
    let left=w,right=0
    for(let j=0;j<3;j++){
     const ax=j===0?x0:j===1?x1:x2,bx=j===0?x1:j===1?x2:x0
     const ay=j===0?y0:j===1?y1:y2,by=j===0?y1:j===1?y2:y0
     if(min(ay,by)>y+1||max(ay,by)<y)continue
     const s=ay===by?ax:ax+(bx-ax)*sat((y-ay)/(by-ay))
     const t=ay===by?bx:ax+(bx-ax)*sat((y+1-ay)/(by-ay))
     left=min(s,t,left);right=max(s,t,right)
    }
    if(left<=right)blocks.fill(0,w*y+max(0,floor(left)),w*y+min(w,floor(right)+1))
   }
  }
 }
 const diag=Math.hypot(sx,sz)
 for(let y=1;y<rows;y++)for(let i=w*y+1;i<w*y+w-1;i++){
  blocks[i]=min(blocks[i],blocks[i-1]+sx,blocks[i-w]+sz,min(blocks[i-w-1],blocks[i-w+1])+diag)
 }
 for(let y=rows-2;y>=0;y--)for(let i=w*y+w-2;i>w*y;i--){
  blocks[i]=min(blocks[i],blocks[i+1]+sx,blocks[i+w]+sz,min(blocks[i+w-1],blocks[i+w+1])+diag)
 }
 return blocks
}
// Occlusion on the existing top surface of the platform. The shaft centres
// and contact rows follow the same axes as the structural mesh. An analytic
// falloff estimates daylight from openings instead of lighting the entire
// interior at courtyard exposure. The floor is flat; no surface displacement.
function floorMap(g,h,detail){
 if(!floors.has(h))floors.set(h,[])
 const set=floors.get(h),idx=Number(detail)
 if(set[idx])return set[idx]
 const span=max(2*h.half+2.7,(h.terrace?.[0]||0)+1),front=h.apron+h.step+1,back=h.after+h.step+1
 const width=detail?1024:256,height=detail?512:128
 const dist=contacts(g,h,width,height,span/width,(front+back)/height,back)
 const map=create(width,height,(c,k,u,v)=>{
  const x=abs((u-.5)*span),z=v*(front+back)-back,Z=abs(z)
  const wing=z>0?h.front:h.rear,w=h.width*.5
  const roomBase=z<0&&h.backWall?h.d:h.deep*.5
  const reach=wing?h.d+wing[1]:roomBase
  const side=wing&&Z>roomBase?wing[0]*.5:w
  const end=wing&&x<wing[0]*.5?reach:roomBase
  const door=wing?wing[0]/(z>0?10:6)-.2:h.opening
  const s=side-x,b=end-Z
  const depth=max(0,min(b,s)+.1),interior=sat(2.6*depth)
  const open=max(0,x-door+.12)
  // Diffuse return along the closed bank of northern windows.
  const north=h.key==='jiu'&&z<0
  const inlet=north?.48/(1+.21*b*b):1/(1+.16*b*b+.85*open*open)
  const retained=h.key==='main'||h.key==='jiu'
  const blind=h.backWall&&z<0?max(0,x-h.lines[5]):0
  const reflect=retained?
   .565+.262*inlet+.119/(1+.32*b*b+.63*blind*blind):
   .421+.328*inlet+.137/(1+.32*b*b)
  const d=dist[k>>2],contact=1-.41/(1+6*d+8*d*d)-.19/(1+1.7*d*d)
  const near=sat((h.d+1.45-Z)*.42)*sat((h.half+1.3-x)*.45)
  const sky=1-.18*near
  // A more gradual floor exposure decay away from existing openings.
  const spill=1/(1+.43*b*b+.75*open*open)
  const lum=(sky+(reflect-sky)*interior)*contact*(1+interior*(.23*spill-.105))
  const p=field(13*u,14*v),r=field(65*u,47*v),a=field(210*u,129*v)
  const m=lum*(236+22*p+21*r+22*a+random[(k>>2)&65535]*20)
  c[k]=m;c[k+1]=m*(1+.032*interior);c[k+2]=m*(1+.069*interior)
 })
 return set[idx]={map,span,front,back}
}
// V15 display model. Diffuse return from the built open bay and bank
// of sashes. Width, height and plane locations come from woodHall.inside.
// Gains are for legibility, not a reconstruction of measured illuminance.
function aperture(dx,dy,dz,nx,ny,nz,H){
 const d2=dx*dx+dy*dy+dz*dz
 const cosine=sat((nx*dx+ny*dy+nz*dz)/Math.sqrt(.64+d2))
 return (.29+.71*cosine)/(1+d2/(.81*H*H))
}
export function finishHall(g,h,detail){
 const tex=floorMap(g,h,detail)
 for(const m of g.children){
  if(!m.isMesh||m.userData.hallFinish)continue
  const deck=m.name.includes('台基'),wood=m.name.includes('柱网')||m.name.includes('内檐'),roof=m.name.includes('屋面')
  if(!deck&&!wood&&!roof)continue
  const {color,normal,position:p,uv}=m.geometry.attributes
  if(!color||!normal||!uv)continue
  m.userData.hallFinish=true
  const retained=wood&&(h.key==="main"||h.key==="jiu")
  const mat=m.material=m.material.clone()
  mat.name=deck?'court-stone':roof?'roof-tile':'painted-frame'
  mat.roughness=deck?.8:roof?.72:retained?.69:.58
  mat.map=deck?tex.map:grain(wood)
  if(!deck){mat.bumpMap=mat.map;mat.bumpScale=wood?.0025:.005}
  mat.needsUpdate=true
  const {platform:t,column:H}=h
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i)-t,z=p.getZ(i),a=abs(x),b=abs(z)
   const nx=normal.getX(i),ny=normal.getY(i),nz=normal.getZ(i)
   let amount=1
   const k=i*3,c=color.array
   // Identify only the existing translucent fields in wood20 by the
   // constant UV assigned before mapping. Wood rails remain opaque.
   const infill=wood&&h.key==='jiu'&&detail&&abs(uv.getX(i)-100.593)<.00002&&abs(uv.getY(i)-1.24)<.00002
   if(deck){
    const onTop=ny>.9&&abs(y)<.025
    if(onTop){
     uv.setXY(i,x/tex.span+.5,(z+tex.back)/(tex.front+tex.back))
    }
    else{
     uv.setXY(i,.5+(x+z*.62)/tex.span,.982-.016*sat(-y))
     const soil=sat(1-(y+t)/.54)
     const patch=field(3.12*x+1.46*z,y*.92)
     amount=(.79+.21*sat((y+t)*3.4))*(ny<-.7?.73:1)*(1-.18*soil+.085*patch)
     c[k+2]*=1-.075*soil
    }
   }else{
    const side=abs(nx)>.75,top=abs(ny)>.66
    // Align the field with vertical shafts, floor-normal and facade planes.
    const u=top?x:side?z:x+.15*z
    const v=top?z:y
    if(wood&&uv.getX(i)>50){
     uv.setXY(i,(uv.getX(i)-100)*.57,uv.getY(i)*.34)
    }else if(!roof||uv.getX(i)>-64)uv.setXY(i,u*.57,v*.34)
    const eave=sat((h.d+1.25-b)*.68)*sat((h.half+1.35-a)*.62)
    const shade=sat((y-H+.94)*.87)
    if(roof){
     const up=sat(ny+.15),cavity=sat(H+1.0-y)
     amount=(1.14+.115*up)*(1-.4*cavity*eave)*tile34(x,y,z,h.d+1.28)
    }else{
     const jamb=z<0&&h.backWall?h.d:h.deep*.5
     const inside=sat((jamb-b+.16)*3)*sat((h.width*.5+.12-a)*3)
     const face=sat(.39-.58*nz*Math.sign(z))
     const opening=1/(1+.18*max(0,a-h.opening)**2)
     const light=1-.42*inside*face*(1-.57*opening)
     const seat=.7+.3*sat(y*2.9)
     const plinth=.95+.05*sat(y*3)
     const high=1-.42*eave*shade
     const glass=infill||c[k]>.51&&c[k+1]>.42&&c[k+2]>.26&&y>1.06
     amount=1.22*light*seat*plinth*high
     if(glass){
      // Timber figure should not run over the translucent sash infill.
      uv.setXY(i,.346,.419)
      amount=max(amount,1.24+.71*face)
     }
     if(ny<-.87&&y>H-.4)amount*=.88
     // Diffuse return from the centre opening. Surface facing and source
     // distance matter; the ceiling and side walls receive different levels.
     const centre=sat((h.opening+.9-a)*.68)
     const from=h.deep*.5-z,rise=H*.4-y
     const r2=x*x+from*from+rise*rise
     const incidence=max(0,(nz*from+ny*rise-nx*x)/Math.sqrt(1+r2))
     const spill=45*incidence/(15+r2)
     const soft=sat((h.deep*.5-b+.36)*1.12)
     const indirect=soft*(.18+centre*.21+spill)
     amount*=1+indirect*(glass?.36:1)
     c[k+1]*=1+.082*indirect;c[k+2]*=1+.12*indirect
     // Broad diffuse light from the north and gable windows, falling off
     // before the main hall. No texture buffers or extra lights.
     if(h.key==='jiu'&&z< -h.deep*.5&&a<h.rear[0]*.5+.15){
      const dz=z+h.d+h.rear[1],dx=h.rear[0]*.5-a
      const north=sat(.57-.43*nz)/(1+.18*dz*dz)
      const side=sat(.51+.49*nx*Math.sign(x))/(1+.38*dx*dx)
      const r=sat((-z-h.deep*.5)*.43)*(north+.75*side)
      amount*=1+r*(glass?.77:.49)
      c[k+1]*=1+.069*r;c[k+2]*=1+.144*r
     }
     if(retained&&!glass){
      const annex=h.key==='jiu'&&z< -h.deep*.5&&a<h.rear[0]*.5+.23
      const depth=annex?h.d+h.rear[1]:jamb
      const width=annex?h.rear[0]*.5:h.width*.5
      const mask=sat((depth-b+.43)*1.35)*sat((width-a+.39)*1.45)
      // Many ceiling panels span the full room in a single quad,
      // so their only samples lie at the perimeter or under the eave.
      const ceilingReturn=sat(-ny)*shade*sat((H+.57-y)*2.6)
      amount*=1+ceilingReturn*(1.58-.58*mask)
      if(mask>0){
       const front=h.deep*.5-z,dy=(H-.72)*.5-y
       const dx=-Math.sign(x)*max(0,a-h.opening)
       const direct=aperture(dx,dy,front,nx,ny,nz,H)
       const paper=aperture(0,dy+.565,front,nx,ny,nz,H)
       const stop=h.backWall?h.lines[5]:width
       const rear=h.backWall?-h.d:annex?-depth:-h.deep*.5
       const edge=-Math.sign(x)*max(0,a-stop)
       const north=aperture(edge,dy+.565,rear-z,nx,ny,nz,H)
       const rearOpen=h.backWall?aperture(dx,dy,rear-z,nx,ny,nz,H):0
       const returnLight=.44*paper+.49*north+.72*(direct+rearOpen)
       const soffit=shade*(.42+.62*sat(-ny))
       const bounce=mask*((h.rear?.72:.47)+returnLight+soffit)
       amount*=1+bounce
       c[k+1]*=1+.079*bounce;c[k+2]*=1+.139*bounce
      }
     }
     if(h.key==='jiu'&&detail){
      // Display-only daylight on the enclosed central bay. The partitions
      // block direct light from the north. Diffuse return is strongest at
      // the south aperture, fading across both the ceiling and the side walls.
      const bay=h.lines[3],d=h.deep*.5
      if(a<bay+.17&&b<d+.13){
       const from=d-z,along=sat((bay-a+.1)/.44)
       const cos=sat((nz*from+ny*(1.64-y)-nx*x)/Math.sqrt(.3+x*x+from*from+(1.64-y)**2))
       const light=cos/(1+.095*from*from)
       // Broad return from the modeled openings, with occlusion at the
       // heads of the partitions. No extra lamps or historical ornaments.
       const reflected=.67+.64*light+.24*sat(1-b/d)*sat(1-y/H)
       if(infill){
        const return21=.62+.88*sat(y/(H*.88))+.38/(1+.17*(z-d)*(z-d))
        amount*=return21*(1+.33*sat(1-a/(bay+.01)))
        c[k+1]*=1.035;c[k+2]*=1.081
       }else if(ny<-.92&&y>H-.28) amount*=.67+.4*light
       else if(y>0&&y<H&&Math.abs(nx)>.65) amount*=.91+.34/(1+.37*from*from)
       if(ny<-.95&&y>H&&y<H+.21)amount*=.66+.22*along+.51*light
       else if(y>0&&y<H-.16)amount*=reflected
       if(z< -d+.13&&nz>.95&&y<1.32)amount*=.75+.21*along+.21*sat(y)
       c[k]*=1+.135*light
       c[k+2]*=1-.067*light
      }
     }
     // In the main hall the separately drawn paving course is part of
     // the interior batch. Sample the same distance field at its vertices.
     if(ny>.99&&y>.003&&y<.025){
      const im=tex.map.image
      const u=min(im.width-1,floor(sat(.5+x/tex.span)*im.width))
      const v=min(im.height-1,floor(sat((z+tex.back)/(tex.front+tex.back))*im.height))
      const diffuse=im.data[4*(im.width*v+u)]/255
      amount=.23+2.8*diffuse*diffuse
     }
    }
   }
   if(wood&&!infill&&y>0){
    const edge=Math.min(h.width*.5-a,h.deep*.5-b)
    const sky=sat((2.25-edge)*.44)*sat((H+.38-y)*1.08)
    const return23=sat(-ny)*(.14+.18*sky)*sat((y-.24)/H)
    const foot=.17*sat(1-y/.46)*sat(1.4-edge*.14)
    if(edge<.45&&y<H&&ny<.65){
     const wear=field(x*2.2+z*1.13,y*.7)
     const cast=sat((.68-edge)*1.75)*sat((H-.11-y)*.84)
     const ash=.013*cast*sat(.59+wear)
     amount*=1+.156*wear*cast
     c[k]+=ash;c[k+1]+=.75*ash;c[k+2]+=.52*ash
    }
    amount*=1+return23-foot
    c[k]*=1+.04*return23;c[k+1]*=1+.052*sky;c[k+2]*=1+.115*sky
   }
   c[k]*=amount;c[k+1]*=amount;c[k+2]*=amount
  }
  uv.needsUpdate=color.needsUpdate=true
 }
 return g
}
