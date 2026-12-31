// A CPU triangle pipeline for the same metre-scale scene and camera as WebGL.
// Buffers are shared between draws. The two dates get independent sun maps.
import * as T from 'three';
import {zone20,local20} from './detail20.js'
import {dryF0} from './stone14.js'

const sun = new T.Vector3(-.82,.62,-.365).normalize();
const east = new T.Vector3(sun.z,0,-sun.x).normalize();
const up = new T.Vector3().crossVectors(sun,east);
const one = new T.Color(1,1,1);

const encode = x => x<=.0031308?x*12.92:1.055*Math.pow(x,1/2.4)-.055;
const fromLinear = Float32Array.from({length:4097}, (_,i)=>encode(i/4096)*255);
const sRGB = x => x<=0?0:x>=1?255+Math.min(48,(x-1)*100):fromLinear[4096*x+.5|0];
// Roll off sunlit ivory before modulation by the stone map. This retains
// the veining on horizontal caps without dulling hot specular highlights.
const stoneRGB=x=>{
  const y=sRGB(x),h=Math.max(0,y-216);
  return h?216+h/(1+.0069*h):y;
};
// A soft shoulder for reflected sunlight, applied after material shading.
const film=Float32Array.from({length:512},(_,i)=>{
  const y=Math.max(0,1.048*i-5.6);
  return y<210?y:210+43*(1-Math.exp((210-y)/43));
});
const repeat = T.RepeatWrapping, mirror = T.MirroredRepeatWrapping;

function pixels(source,limit) {
  if(!source) return null;
  let w=source.naturalWidth||source.width, h=source.naturalHeight||source.height;
  if(!(w&&h)) return null;
  if(source.data && source.data.length===w*h*4) return {w,h,p:source.data};
  try {
    const scale=Math.min(1,limit/Math.max(w,h));
    w=Math.max(1,Math.round(w*scale)); h=Math.max(1,Math.round(h*scale));
    let c=source;
    if(!c.getContext||scale<1) {
      c=typeof document!=='undefined'?document.createElement('canvas'):new OffscreenCanvas(w,h);
      c.width=w;c.height=h;
      c.getContext('2d',{willReadFrequently:true}).drawImage(source,0,0,w,h);
    }
    const data=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
    if(c!==source){c.width=1;c.height=1}
    return {w,h,p:data};
  } catch { return null; }
}

// Straight alpha while filtering is important for the edges of leaf cards.
function mipChain(base) {
  const out=[base];
  let {w,h,p}=base;
  while(w>=8 && h>=8) {
    const W=w>>1,H=h>>1,d=new Uint8ClampedArray(W*H*4);
    for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++,k+=4){
      const a=(j*w+i)*8, b=a+4,c=a+w*4,e=c+4;
      const A=p[a+3],B=p[b+3],C=p[c+3],D=p[e+3],sum=A+B+C+D;
      if(!sum)continue;
      d[k+3]=sum*.25;
      for(let o=0;o<3;o++)d[k+o]=(p[a+o]*A+p[b+o]*B+p[c+o]*C+p[e+o]*D)/sum;
    }
    w=W;h=H;p=d;out.push({w,h,p});
  }
  return out;
}

function wrapping(x,mode){
  if(mode===repeat)return x-Math.floor(x);
  if(mode===mirror){x-=Math.floor(.5*x)*2;return x>1?2-x:x;}
  return x<=0?0:x>=1?1:x;
}

const economy22=true // CPU memory budget for the combined estate
export function makeSoft(canvas,scene,camera,sky,getFlows=()=>[],study=false,reduce32=false) {
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  const usage={shadowBuilds:0,shadowAllocations:0,rebases:0}
  let cache=new WeakMap(),images=new WeakMap(); const shadowCache=new Map();
  const frustum=new T.Frustum(),clip=new T.Matrix4(),modelView=new T.Matrix4();
  const normalMatrix=new T.Matrix3(),n=new T.Vector3();
  const compact=canvas.clientWidth<canvas.clientHeight||!!canvas.ownerDocument;
  const mapW=study?768:reduce32?960:economy22?1280:compact?2048:2688,mapH=study?768:reduce32?750:economy22?1000:compact?1600:2112;let scale=mapW/(study?6:136);
  let mapCX=mapW/2-(study?0:9.35)*east.z*scale, mapCY=mapH/2-(study?0:9.35)*up.z*scale;
  let W=0,H=0,frame=null,depth=null,lightBuffer=null,rgba=null,screenDepth=null;
  let panorama=null,shadow=null,drawingSun=false,fast=false;
  // Scratch vertices carry screen coords, inverse depth, colour and UV over depth.
  let capacity=0,X,Y,Q,R,G,B,U,V,Z,solar,flags;
  let layer35=false,micros=null;let near,far,fx,fy,cx,cy,side,levels,ts,tt,alpha,water,finish;
  function reserve(count){
    if(count<=capacity)return;
    capacity=Math.ceil(count*1.12+64);
    X=new Float32Array(capacity);Y=new Float32Array(capacity);
    Z=new Float32Array(capacity);Q=new Float32Array(capacity);
    U=new Float32Array(capacity);V=new Float32Array(capacity);
    R=new Float32Array(capacity);G=new Float32Array(capacity);B=new Float32Array(capacity);
    solar=new Float32Array(capacity);flags=new Uint8Array(capacity);
  }
  function texture(map,cap=compact?1024:1536){
    if(!map?.image)return null;
    const prior=images.get(map.image);
    if(prior)return prior;
    const bitmap=pixels(map.image,economy22?Math.min(cap,reduce32?512:768):cap);
    if(!bitmap)return null;
    const all=mipChain(bitmap);images.set(map.image,all);return all;
  }

  function prepare(m){
    const g=m.geometry,mat=m.material,pos=g.attributes.position;
    const count=pos.count,soft=m.userData.softColor;
    const a=g.attributes, vert=a.color,normal=a.normal;
    const map=mat.map,all=a.uv?texture(map,mat.userData.cutStone?2048:undefined):null;
    const relief35=mat.userData.detail35&&!reduce32&&mat.normalMap&&a.uv?texture(mat.normalMap,384):null
    const roughMap=relief35||(mat.userData.cutStone&&mat.roughnessMap&&a.uv?texture(mat.roughnessMap,1024):null);
    const prev=cache.get(m);
    if(prev&&prev.g===g&&prev.mat===mat&&prev.all===all&&prev.ver===pos.version&&
      prev.world.equals(m.matrixWorld)&&prev.cv===(vert?.version||0)&&prev.soft===soft)return prev;
    // A floating-origin translation changes the matrix but not light directions.
    if(prev&&prev.g===g&&prev.mat===mat&&prev.all===all&&prev.ver===pos.version&&
       prev.cv===(vert?.version||0)&&prev.soft===soft&&
       prev.world.elements.every((x,i)=>i>=12||x===m.matrixWorld.elements[i])){
      prev.world.copy(m.matrixWorld);return prev
    }
    const rgb=reduce32?new Uint16Array(count*3):new Float32Array(count*3),sunlit=new Uint8Array(count),uv=all?new Float32Array(count*2):null;
    const base=soft?new T.Color(soft):mat.color||one;
    const emissive=mat.emissive,em=mat.emissiveIntensity||0;
    const plain=mat.isMeshBasicMaterial||!!soft;
    const leaves=mat.alphaTest>0;
    const stone=!!map&&!leaves&&(mat.vertexColors||mat.userData.metres)&&(!mat.name||mat.userData.cutStone);
    const toDisplay=stone?stoneRGB:sRGB;
    const statue=mat.name==='animal_cast'||(m.parent?.name==='pool'&&mat.metalness>.5);
    const alloy=statue||mat.metalness>.32;
    const normals=(alloy||mat.userData.glaze15)&&normal?new Float32Array(3*count):null;
    const packed=pos.isInterleavedBufferAttribute||pos.normalized?new Float32Array(count*3):pos.array;
    normalMatrix.getNormalMatrix(m.matrixWorld);
    if(all&&map.matrixAutoUpdate)map.updateMatrix();
    const tr=map?.matrix?.elements;
    for(let i=0,k=0;i<count;i++,k+=3){
      if(packed!==pos.array){packed[k]=pos.getX(i);packed[k+1]=pos.getY(i);packed[k+2]=pos.getZ(i);}
      let r=base.r,gr=base.g,b=base.b;
      if(vert&&mat.vertexColors){r*=vert.getX(i);gr*=vert.getY(i);b*=vert.getZ(i);}
      if(!plain&&normal){
        n.fromBufferAttribute(normal,i).applyNormalMatrix(normalMatrix);
        if(normals)n.toArray(normals,k);
        const incidence=n.dot(sun),dl=Math.max(0,incidence);
        const ambient=.342+.153*n.y;
        // Store the illuminated fraction separately, so a cast shadow
        // removes directional light and does not black out the sky response.
        sunlit[i]=Math.min(255,255*(leaves?.08+.68*dl:statue?.045+dl*.81:dl));
        if(statue){
          r*=.102+.31*dl;gr*=.10+.229*dl;b*=.115+.177*dl;
        }else{
          if(stone&&mat.name!=='clock_robe'){
            const grey=(r+2*gr+b)*.25;
            // A warm second bounce from the south forecourt, fading below the cornices.
            const bounce=Math.max(0,n.z*.88+n.x*.32+n.y*.16)*(1-.82*dl);
            // Pale paving fills the low vertical surfaces. A broad sky lobe
            // separates the curved, shadowed sides of the carvings.
            const e=m.matrixWorld.elements;
            const height=Math.max(0,e[1]*packed[k]+e[5]*packed[k+1]+e[9]*packed[k+2]+e[13]);
            const paving=Math.max(0,n.z*.79-n.x*.56-.14*n.y)/(1+.82*height*height);
            const sky=Math.max(0,-n.x*.71+n.y*.31+n.z*.25)*(1-dl);
            const fill=.73*bounce+.57*paving+1.13*sky;
            if(mat.userData.cutStone&&!mat.userData.zodiacStone){
              // Diffuse sky term also reaches north-facing stone. Use
              // the same normal field on ribbons and smooth wall courses.
              const wrap=(.36+.16*n.y+.09*Math.max(0,-n.z))*(1-.89*dl)
              r*=1+wrap*.87;gr*=1+wrap;b*=1+wrap*1.14
            }
            r=(r*.54+grey*.46)*(1+1.091*fill);
            gr=(gr*.54+grey*.46)*(1+.961*fill);
            b=(b*.54+grey*.46)*(1+.718*fill);
          }
          r=r*(ambient*1.025+1.48*dl);
          gr=gr*(ambient+1.28*dl);
          b=b*(ambient*1.116+1.073*dl);
          if(leaves){
            const trans=Math.max(0,-incidence);
            const skylit=.5+.5*n.y
            r*=.79+.14*skylit+1.32*trans;gr*=.81+.15*skylit+1.39*trans;b*=.74+.18*skylit+.84*trans;
          }
        }
      }
      if(emissive&&em>0){
        r+=em*emissive.r;gr+=em*emissive.g;b+=em*emissive.b;
      }
      const gain33=reduce32?128:1
      rgb[k]=toDisplay(r)*gain33;rgb[k+1]=toDisplay(gr)*gain33;rgb[k+2]=toDisplay(b)*gain33;
      if(all){
        const u=a.uv.getX(i),v=a.uv.getY(i);
        uv[2*i]=tr[0]*u+tr[3]*v+tr[6];
        const ty=tr[1]*u+tr[4]*v+tr[7];
        uv[2*i+1]=map.flipY?1-ty:ty;
      }
    }
    const item={g,mat,pos:packed,normals,statue,rgb,sunlit,uv,all,roughMap,soft,count,index:g.index?.array,ver:pos.version,
      cv:vert?.version||0,world:m.matrixWorld.clone(),flip:m.matrixWorld.determinant()<0?-1:1};
    cache.set(m,item);
    return item;
  }
  // Edge walking avoids testing the unused pixels of thin/diagonal triangles.
  function triangle(a,b,c){
    const ax=X[a],ay=Y[a],bx=X[b],by=Y[b],xx=X[c],yy=Y[c];
    let area=(bx-ax)*(yy-ay)-(xx-ax)*(by-ay);
    if(area*side>0||Math.abs(area)<(drawingSun?.025:fast?.025:.018))return;
    // Subpixel ornaments often span no integer sample on either axis.
    if(Math.abs(area)<2&&Math.ceil(Math.min(ax,bx,xx))>=Math.ceil(Math.max(ax,bx,xx)))return;
    if(ay>by){const t=a;a=b;b=t;}
    if(Y[b]>Y[c]){const t=b;b=c;c=t;}
    if(Y[a]>Y[b]){const t=a;a=b;b=t;}
    const x0=X[a],y0=Y[a],x1=X[b],y1=Y[b],x2=X[c],y2=Y[c];
    let y=Math.max(0,Math.ceil(y0)),endY=Math.min(H,Math.ceil(y2));
    if(y>=endY)return;
    const h=y2-y0,short=y1-y0;
    const invArea=1/((x1-x0)*h-(x2-x0)*short);
    const q0=Q[a],q1=Q[b],q2=Q[c];
    const invH=1/h,ac=(x2-x0)*invH,ab=short>0?(x1-x0)/short:0;
    const bc=y2>y1?(x2-x1)/(y2-y1):0;
    const qx=((q1-q0)*h-(q2-q0)*short)*invArea,qy=(q2-q0)*invH;
    let lx=0,ly=0,rx=0,gx=0,bx1=0,ry=0,gy=0,by1=0,ux=0,vx=0,uy=0,vy=0;
    if(!drawingSun){
      lx=((solar[b]-solar[a])*h-(solar[c]-solar[a])*short)*invArea;ly=(solar[c]-solar[a])*invH;
      rx=((R[b]-R[a])*h-(R[c]-R[a])*short)*invArea;ry=(R[c]-R[a])*invH;
      gx=((G[b]-G[a])*h-(G[c]-G[a])*short)*invArea;gy=(G[c]-G[a])*invH;
      bx1=((B[b]-B[a])*h-(B[c]-B[a])*short)*invArea;by1=(B[c]-B[a])*invH;
    }
    const tex=!!levels;
    let pixels=null,matte=null,tw=0,th=0,cut=alpha,footprint=0;
    if(tex){
      ux=((U[b]-U[a])*h-(U[c]-U[a])*short)*invArea;uy=(U[c]-U[a])*invH;
      vx=((V[b]-V[a])*h-(V[c]-V[a])*short)*invArea;vy=(V[c]-V[a])*invH;
      const u0=drawingSun?U[a]:U[a]/q0,u1=drawingSun?U[b]:U[b]/q1,u2=drawingSun?U[c]:U[c]/q2;
      const v0=drawingSun?V[a]:V[a]/q0,v1=drawingSun?V[b]:V[b]/q1,v2=drawingSun?V[c]:V[c]/q2;
      const occupancy=Math.abs(((u1-u0)*(v2-v0)-(u2-u0)*(v1-v0))*invArea)*levels[0].w*levels[0].h;
      let lod=Math.max(0,Math.min(levels.length-1,Math.floor(.5*Math.log2(occupancy+1)+.03)));
      // Large floors require a depth-dependent mip rather than a single very blurry level.
      if(!drawingSun && Math.abs(area)>200 && !alpha &&
        Math.max(q0,q1,q2)>Math.min(q0,q1,q2)*1.8)
        footprint=occupancy*q0*q1*q2;
      if(alpha)cut=alpha*Math.max(.66,1-lod*.065);
      const layer=levels[lod]||levels[0];pixels=layer.p;tw=layer.w;th=layer.h;
      if(micros)matte=micros[Math.min(micros.length-1,Math.max(0,Math.round(Math.log2(micros[0].w/tw))))];
    }
    for(;y<endY;y++){
      const dy=y-y0,longX=x0+dy*ac,shortX=y<y1?x0+dy*ab:x1+(y-y1)*bc;
      const xStart=Math.max(0,Math.ceil(Math.min(longX,shortX))),xEnd=Math.min(W,Math.ceil(Math.max(longX,shortX)));
      if(xStart>=xEnd)continue;
      const dx=xStart-longX;
      let q=q0+dy*qy+dx*qx,idx=y*W+xStart,stop=y*W+xEnd;
      if(drawingSun&&!tex){
        for(;idx<stop;idx++,q+=qx)if(q>depth[idx])depth[idx]=q;
        continue;
      }
      let di=solar[a]+dy*ly+dx*lx,r=R[a]+dy*ry+dx*rx,g=G[a]+dy*gy+dx*gx,b0=B[a]+dy*by1+dx*bx1;
      if(!tex){
        for(;idx<stop;idx++,q+=qx,di+=lx,r+=rx,g+=gx,b0+=bx1){
          if(q<=depth[idx])continue;
          depth[idx]=q;
          lightBuffer[idx]=finish+(di+.5|0);
          const o=idx*4;
          if(water){
            if(!wet[idx])pond[pondCount++]=idx;
            wet[idx]=water;
          }
          rgba[o]=r;rgba[o+1]=g;rgba[o+2]=b0;
        }
        continue;
      }
      let u=U[a]+dy*uy+dx*ux,v=V[a]+dy*vy+dx*vx;
      if(footprint>0){
        // The determinant of the perspective UV Jacobian varies as Z cubed.
        // Floors have constant eye depth along a scanline even at the horizon.
        const qi=Math.max(1e-7,q+qx*(stop-idx-1)*.5);
        const lod=Math.max(0,Math.min(levels.length-1,Math.floor(.5*Math.log2(1+footprint/(qi*qi*qi))+.25)));
        const layer=levels[lod]||levels[0];pixels=layer.p;tw=layer.w;th=layer.h;
      if(micros)matte=micros[Math.min(micros.length-1,Math.max(0,Math.round(Math.log2(micros[0].w/tw))))];
      }
      for(;idx<stop;idx++,q+=qx,di+=lx,r+=rx,g+=gx,b0+=bx1,u+=ux,v+=vx){
        if(q<=depth[idx])continue;
        const d=drawingSun?1:1/q;
        let U0=u*d,V0=v*d
        // Warp only the sample footprint, never the carved geometry. The slow
        // phase depends on continuous UVs and is identical on both sides of a tile.
        if(!fast&&!drawingSun&&finish>=768&&finish<1280){
          const a=U0,b=1-V0
          U0+=.089*Math.sin(.81*a+1.71*b)+.055*Math.sin(1.31*a-1.17*b)
          V0-=.087*Math.sin(1.16*a+.49*b)-.061*Math.sin(.83*a-1.81*b)
        }
        const tx=wrapping(U0,ts)*tw,ty=wrapping(V0,tt)*th;
        const f=(Math.min(th-1,ty|0)*tw+Math.min(tw-1,tx|0))*4;
        if(pixels[f+3]<cut)continue;
        depth[idx]=q;
        if(drawingSun)canopy[idx]=Math.max(1,Math.min(255,128+q*1.5));
        else{
          lightBuffer[idx]=finish+(di+.5|0);
          const o=idx*4;
          if(finish>=768&&finish!==1280&&tw>1){
            // The software map has its Y coordinate flipped after UV transform.
            const x=U0,y=1-V0;
            const tx2=(.593*x-.576*y+.417),ty2=1-(.576*x+.593*y+.631)
            const blend=fast?.33:.455+.19*Math.sin(1.31*x+1.04*y)*Math.cos(.72*x-1.09*y)
            const t=4*((((ty2-Math.floor(ty2))*th)|0)*tw+(((tx2-Math.floor(tx2))*tw)|0))
            // Use the same two rotated samples on both paths. Filter the
            // primary tap across tile edges, including in extreme close-ups.
            const xi=tx|0,yi=ty|0,dx=tx-xi,dy=ty-yi
            const sx=xi+1===tw?-4*xi:4,sy=yi+1===th?-4*yi*tw:4*tw
            const l=(1-dx)*(1-dy),m=dx*(1-dy),n=(1-dx)*dy,h=dx*dy
            let response=1.047
            // Dry white-stone grain. Physical resolution depends on distance,
            // so limit the fine tap to static, magnified stone. RGB here is sRGB.
            if(!fast&&finish<1280&&tw>=512){
              const u3=3.74*tx2+.31,v3=3.74*(ty2-1)+.23
              const ix=4*((((v3-Math.floor(v3))*th)|0)*tw+(((u3-Math.floor(u3))*tw)|0))
              const detail=.4*Math.min(1,Math.max(0,(tw-400)/840))
              response+=detail*Math.max(-.061,Math.min(.035,(pixels[ix+1]-234)*.0028))
            }
            if(!fast&&matte){
              const k=4*((ty*matte.h/th|0)*matte.w+(tx*matte.w/tw|0))
              // A matte surface spreads highlights. This approximation is
              // bounded for low-precision software rendering.
              response+=Math.min(.045,Math.max(-.035,(203-matte.p[k+1])*.00105))*(.25+.75*di/255)
            }
            for(let ch=0;ch<3;ch++){
              const b=f+ch
              const prim=l*pixels[b]+m*pixels[b+sx]+n*pixels[b+sy]+h*pixels[b+sx+sy]
              rgba[o+ch]=(ch===0?r:ch===1?g:b0)*response*(prim+blend*(pixels[t+ch]-prim))/255
            }
          }else if(layer35&&matte&&!fast){
            const k=((Math.min(matte.h-1,ty*matte.h/th|0))*matte.w+Math.min(matte.w-1,tx*matte.w/tw|0))*4
            // First order tangent relay. No extra per-pixel buffers on the CPU.
            const delta=((matte.p[k]-128)*-.0017+(matte.p[k+1]-128)*.0014)*(.44+di/340)
            const light=(1+delta)/255,fu=tx-(tx|0),fv=ty-(ty|0)
            const b=tx<tw-1?4:0,c=ty<th-1?tw*4:0,s=(1-fu)*(1-fv),t=fu*(1-fv),u=(1-fu)*fv,v=fu*fv
            for(let ch=0;ch<3;ch++){
             const i=f+ch
             rgba[o+ch]=(ch===0?r:ch===1?g:b0)*light*(pixels[i]*s+pixels[i+b]*t+pixels[i+c]*u+pixels[i+b+c]*v)
            }
          }else if(!fast&&!alpha&&tx<tw-1&&ty<th-1&&Math.abs(area)>280){
            const fu=tx-(tx|0),fv=ty-(ty|0),l=f+tw*4;
            const aa=(1-fu)*(1-fv),ab=fu*(1-fv),ba=(1-fu)*fv,bb=fu*fv;
            rgba[o]=r*(aa*pixels[f]+ab*pixels[f+4]+ba*pixels[l]+bb*pixels[l+4])/255;
            rgba[o+1]=g*(aa*pixels[f+1]+ab*pixels[f+5]+ba*pixels[l+1]+bb*pixels[l+5])/255;
            rgba[o+2]=b0*(aa*pixels[f+2]+ab*pixels[f+6]+ba*pixels[l+2]+bb*pixels[l+6])/255;
          }else{
            rgba[o]=r*pixels[f]/255;rgba[o+1]=g*pixels[f+1]/255;rgba[o+2]=b0*pixels[f+2]/255;
          }
        }
      }
    }
  }
  // Interpolate on the actual near plane. X,Y for clipped vertices still hold
  // unprojected camera coordinates so floors remain solid across the eye plane.
  function cutEdge(out,a,b,uv){
    const da=Z[a],db=Z[b],t=(near-da)/(db-da),q=1/near;
    const xa=da<near?X[a]:(X[a]-cx)*da/fx,xb=db<near?X[b]:(X[b]-cx)*db/fx;
    const ya=da<near?Y[a]:(Y[a]-cy)*da/fy,yb=db<near?Y[b]:(Y[b]-cy)*db/fy;
    X[out]=cx+fx*q*(xa+t*(xb-xa));Y[out]=cy+fy*q*(ya+t*(yb-ya));
    Q[out]=q;solar[out]=solar[a]+t*(solar[b]-solar[a]);
    R[out]=R[a]+t*(R[b]-R[a]);G[out]=G[a]+t*(G[b]-G[a]);B[out]=B[a]+t*(B[b]-B[a]);
    if(uv){U[out]=q*(uv[a*2]+t*(uv[b*2]-uv[a*2]));V[out]=q*(uv[a*2+1]+t*(uv[b*2+1]-uv[a*2+1]));}
  }
  function split(a,b,c,off,uv){
    // Rotate until a is the one vertex on its side of the plane.
    if((Z[b]<near)!==(Z[c]<near)){
      if((Z[b]<near)===(Z[a]<near)){const t=c;c=b;b=a;a=t;}
      else{const t=a;a=b;b=c;c=t;}
    }
    cutEdge(off,a,b,uv);cutEdge(off+1,a,c,uv);
    if(Z[a]>=near)triangle(a,off,off+1);
    else{triangle(off,b,c);triangle(off,c,off+1);}
  }
  // The polished bronze reflects a broad hemisphere, the dark garden
  // horizon and a tighter warm solar disc. Recompute only shiny vertices.
  const warm=Float32Array.from({length:1025},(_,j)=>749*(j/1024)**162+196*(j/1024)**31);
  const bounce=Float32Array.from({length:1025},(_,j)=>337*(j/1024)**112+56*(j/1024)**29);
  const metallic=Float32Array.from({length:2048},(_,i)=>
    i<=173?i:173+80*(1-Math.exp((173-i)/99)));
  function castReflection(i,k,a,b,c,normals,bronze,eye,exposure,glaze) {
    const inv=1/Math.sqrt(a*a+b*b+c*c+1e-10);
    const ex=-(a*eye[0]+b*eye[4]+c*eye[8])*inv;
    const ey=-(a*eye[1]+b*eye[5]+c*eye[9])*inv;
    const ez=-(a*eye[2]+b*eye[6]+c*eye[10])*inv;
    const nx=normals[k],ny=normals[k+1],nz=normals[k+2];
    let v=nx*ex+ny*ey+nz*ez;
    const rx=2*v*nx-ex,ry=2*v*ny-ey,rz=2*v*nz-ez;
    const s=Math.max(0,sun.x*rx+sun.y*ry+sun.z*rz);
    if(glaze){
      // Dielectric sky reflection. Keep it independent of the metal palette
      // and the stone grain pass. View-dependent even without a WebGL context.
      const edge=1-Math.min(1,Math.abs(v))
      const fresnel=.04+.96*edge*edge*edge*edge*edge
      const sky=Math.min(1,Math.max(0,(ry+.15)*2.8))
      const ambient=(2600+sky*23200)*fresnel
      const slope=(1-Math.min(1,s))/(glaze*glaze*glaze*glaze)
      const solar=29000/((1+slope)*(1+slope))
      const gain=1-.5*fresnel
      R[i]=Math.sqrt(R[i]*R[i]*gain+.78*ambient+solar)
      G[i]=Math.sqrt(G[i]*G[i]*gain+.90*ambient+.94*solar)
      B[i]=Math.sqrt(B[i]*B[i]*gain+ambient+.79*solar)
      return
    }
    const secondary=Math.max(0,.79*rx+.48*ry-.38*rz);
    const sunset=warm[Math.min(1024,s*1024+.5|0)]+bounce[Math.min(1024,secondary*1024+.5|0)];
    const rim=1-Math.abs(v),edge=rim*rim*rim*rim;
    const sky=Math.max(0,Math.min(1,6*(ry-.145)));
    const clouds=sky*(33+15*Math.sin(rx*17+rz*6)+11*Math.cos(ry*14));
    // Cream stone steps below a narrow band of dark foliage.
    const floor=Math.max(0,Math.min(1,(-ry-.22)*3.4))*(18+8*Math.cos(rx*19));
    const tint=bronze?1.17:.43;
    // Elongated highlights where the reflected horizon meets the curved
    // surface, over a diffuse brown base. Keep deep recesses cool.
    const band=ry-.16+.036*rz;
    const horizon=69/(1+band*band*1860);
    const rimSun=edge*Math.max(0,1.1*sun.x*nx+sun.y*ny+.14);
    const a1=(sunset+floor+horizon+156*rimSun)*tint,a2=(edge*78+clouds*(.51+1.02*rim))*tint;
    if(exposure){
      // The clock heads use the same cavity bake and periodic finish map
      // as WebGL. A cool broad lobe keeps the crown distinct from the warm
      // stone reflected in the opposite cheek, even under soft overcast.
      const open=exposure[i],weight=.16+.84*open*open
      const edgeBand=1/(1+152*(ry-.24)*(ry-.24))
      const strip=1/(1+66*(rx+.48*rz-.66)*(rx+.48*rz-.66))
      const warmLight=(.99*a1+16*floor/29)*weight
      const skyLight=(.78*a2+9*sky+47*edgeBand+54*strip*strip)*weight
      R[i]=metallic[Math.min(2047,R[i]*.91+warmLight+.94*skyLight+.5|0)]
      G[i]=metallic[Math.min(2047,G[i]*.96+.796*warmLight+.979*skyLight+.5|0)]
      B[i]=metallic[Math.min(2047,B[i]+.641*warmLight+skyLight+.5|0)]
      return
    }
    // Compress the highlights before interpolation, preserving the bronze
    // hue even when the sun glints at one corner of a triangle.
    R[i]=metallic[Math.min(2047,R[i]+a1+a2+.5|0)];
    G[i]=metallic[Math.min(2047,G[i]+.723*a1+.89*a2+.5|0)];
    B[i]=metallic[Math.min(2047,B[i]+.486*a1+.87*a2+.5|0)];
  }
  const shorelineMatrix=new T.Matrix4();
  let shoreline=null;
  function project(m){
    // Opaque, tightly packed shadow casters require positions only.
    // Skip expensive shading attributes for off-camera meshes.
    const a22=m.geometry.attributes.position
    const bare22=drawingSun&&!m.material.alphaTest&&!a22.isInterleavedBufferAttribute&&!a22.normalized&&a22.itemSize===3
    const d=bare22?{g:m.geometry,mat:m.material,count:a22.count,index:m.geometry.index?.array,pos:a22.array}:prepare(m)
    const {g,mat,count,index,pos,uv,rgb}=d;
    reserve(count+2);
    const exposure=mat.userData.zodiacMetal?g.attributes.exposure?.array:null
    const glaze=mat.userData.glaze15?mat.roughness:0;
    finish=glaze?0:exposure?1280:mat.userData.zodiacStone?1536:d.statue?256:mat.shore?1024:mat.userData.cutStone?768:mat.bumpMap&&mat.vertexColors?512:0;
    if(mat.shore){
      shoreline=mat.shore;
      shorelineMatrix.copy(m.matrixWorld).invert();
    }
    water=0;
    if(d.soft&&!drawingSun){
      const e=m.matrixWorld.elements;
      const height=e[1]*pos[0]+e[5]*pos[1]+e[9]*pos[2]+e[13];
      let j=surfaces.findIndex(h=>Math.abs(height-h)<.001);
      if(j<0)j=surfaces.push(height)-1;
      water=j+1;
      if(m.userData.parkWater19){parkPlane=water;parkX=e[12];parkZ=e[14]}
    }
    side=drawingSun||mat.side===T.DoubleSide?0:mat.side===T.BackSide?-d.flip:d.flip;
    alpha=mat.alphaTest*255;
    const atlas=scene.userData.plan29&&!drawingSun
    const belt=atlas&&m.name==='图面陆地'
    const pool=atlas&&m.userData.parkWater19
    const body29=atlas&&!!m.userData.surface25
    if(pool)water=0
    levels=(drawingSun&&!alpha)||belt||pool||body29?null:d.all;micros=d.roughMap;layer35=!!mat.userData.detail35&&!!micros;
    if(levels){ts=mat.map.wrapS;tt=mat.map.wrapT;}
    const e=(drawingSun?m.matrixWorld:modelView.multiplyMatrices(camera.matrixWorldInverse,m.matrixWorld)).elements;
    for(let i=0,k=0;i<count;i++,k+=3){
      const x=pos[k],y=pos[k+1],z=pos[k+2];
      const a=e[0]*x+e[4]*y+e[8]*z+e[12],b=e[1]*x+e[5]*y+e[9]*z+e[13],c=e[2]*x+e[6]*y+e[10]*z+e[14];
      let sx,sy,q;
      if(drawingSun){
        sx=mapCX+(east.x*a+east.z*c)*scale;
        sy=mapCY+(up.x*a+up.y*b+up.z*c)*scale;
        q=sun.x*a+sun.y*b+sun.z*c;
      }else{
        Z[i]=-c;solar[i]=d.sunlit[i];
        const inv33=reduce32?1/128:1;R[i]=rgb[k]*inv33;G[i]=rgb[k+1]*inv33;B[i]=rgb[k+2]*inv33;
        if(belt){R[i]=215;G[i]=216;B[i]=171}
        if(pool){R[i]=92;G[i]=162;B[i]=159}
        if(body29){R[i]=Math.min(255,R[i]*1.2);G[i]=Math.min(255,G[i]*1.12)}
        if(d.normals)castReflection(i,k,a,b,c,d.normals,d.statue,camera.matrixWorld.elements,exposure,glaze);
        if(-c<near){flags[i]=16;X[i]=a;Y[i]=b;continue;}
        q=-1/c;
        sx=cx+fx*a*q;sy=cy+fy*b*q;
      }
      X[i]=sx;Y[i]=sy;Q[i]=q;
      flags[i]=(sx<0?1:sx>=W?2:0)|(sy<0?4:sy>=H?8:0)|(!drawingSun&&-c>far?32:0);
      if(levels){
        const mul=drawingSun?1:q;
        U[i]=uv[i*2]*mul;V[i]=uv[i*2+1]*mul;
      }
    }
    // The clock's main water, steps, and raised dishes share one
    // mesh. Their horizontal triangles still define separate mirror planes.
    const tiered=water&&getFlows()?.hai&&!m.userData.parkWater19;
    const start=g.drawRange.start,end=Math.min(index?index.length:count,start+g.drawRange.count);
    for(let i=start;i+2<end;i+=3){
      const a=index?index[i]:i,b=index?index[i+1]:i+1,c=index?index[i+2]:i+2;
      if(flags[a]&flags[b]&flags[c])continue;
      if(tiered){
        const height=m.matrixWorld.elements[5]*pos[a*3+1]+m.matrixWorld.elements[13];
        let j=surfaces.findIndex(h=>Math.abs(h-height)<.001);
        if(j<0)j=surfaces.push(height)-1;
        water=j+1;
      if(m.userData.parkWater19){parkPlane=water;parkX=e[12];parkZ=e[14]}
      }
      if((flags[a]|flags[b]|flags[c])&16)split(a,b,c,count,uv);
      else triangle(a,b,c);
    }
  }
  // Skip casters wholly outside the orthographic sun volume. Keep those
  // off camera if their shadows still reach the subject.
  const sunBall32=new T.Sphere()
  function inSun32(m){
    if(m.userData.surface25||m.name==='图面陆地'||m.name==='园门过渡 · 位置推读')return false
    const g=m.geometry
    if(!g.boundingSphere)g.computeBoundingSphere()
    sunBall32.copy(g.boundingSphere).applyMatrix4(m.matrixWorld)
    const {center:v,radius:r}=sunBall32
    const x=mapCX+v.dot(east)*scale,y=mapCY+v.dot(up)*scale,k=r*scale+2
    return x>=-k&&x<=mapW+k&&y>=-k&&y<=mapH+k
  }
  let canopy;
  function* sunlight(meshes,key,staged){
    const cached=shadowCache.get(key);
    if(cached){canopy=cached.canopy;return cached.depth;}
    // Only one shadow set is visible. Refill its arrays on model or origin change.
    const reuse=shadowCache.values().next().value
    usage.shadowBuilds++;if(!reuse)usage.shadowAllocations++
    shadowCache.clear()
    W=mapW; H=mapH;drawingSun=true;
    depth=reuse?.depth||new Float32Array(W*H);depth.fill(-1e9);
    // Low precision is sufficient to distinguish distant leaf cards from
    // a nearby masonry edge. Keep both depths for filtering the penumbra.
    canopy=reuse?.canopy||new Uint8Array(W*H);canopy.fill(0);
    for(const m of meshes){
      if(m.userData.softColor || m.material.isMeshBasicMaterial ||
        (m.material.transparent&&m.material.opacity<.65&&!m.material.alphaTest))continue;
      if(!inSun32(m))continue
      project(m);
      if(staged&&performance.now()>nextSlice){yield '计算庭院投影';nextSlice=performance.now()+45}
    }
    drawingSun=false;
    shadowCache.set(key,{depth,canopy});
    return depth;
  }

  // Concavities lift both sides of a screen-space horizon. Opposing slopes
  // cancel on planar surfaces. Reject jumps exceeding the local search radius.
  function horizon(i,offset,q,span,range){
    const l=depth[i-offset]-q,r=depth[i+offset]-q;
    if(l<=-range||r<=-range||l>=range||r>=range)return 0;
    const a=l/(Math.abs(l)+span),b=r/(Math.abs(r)+span);
    return Math.max(0,a+b-.07);
  }
  function sunOcclusion(u,v,z) {
    const j=(v|0)*mapW+(u|0),wu=u-(u|0),wv=v-(v|0);
    return (1-wv)*((shadow[j]>z?1-wu:0)+(shadow[j+1]>z?wu:0))+
      wv*((shadow[j+mapW]>z?1-wu:0)+(shadow[j+mapW+1]>z?wu:0));
  }
  function patina(u,v){
    const x=Math.floor(u),y=Math.floor(v),dx=u-x,dy=v-y;
    const i=113*x+997*y;
    return (1-dy)*((1-dx)*rnd[i&65535]+dx*rnd[(i+113)&65535])+
      dy*((1-dx)*rnd[(i+997)&65535]+dx*rnd[(i+1110)&65535])-.5;
  }
  // Sample the same height field and edge feather as the GPU. Transform back
  // to the local stone coordinates first (the west court rotates and scales).
  function dampAt(x,y,z,grain){
    const M=shorelineMatrix.elements, b=shoreline;
    const h=M[1]*x+M[5]*y+M[9]*z+M[13];
    if(h>4.4||h<0)return 0;
    const u=(M[0]*x+M[4]*y+M[8]*z+M[12]-b.x0)/b.pitch-.5;
    const v=(M[2]*x+M[6]*y+M[10]*z+M[14]-b.z0)/b.pitch-.5;
    if(u<0||u>b.w-1.001||v<0||v>b.h-1.001)return 0;
    const i=4*((v|0)*b.w+(u|0)),j=i+4*b.w,c=b.cols;
    const a=u-(u|0),e=v-(v|0),A=(1-a)*(1-e),B=a*(1-e),C=(1-a)*e,D=a*e;
    const bank=A*c[i]+B*c[i+4]+C*c[j]+D*c[j+4];
    if(bank<1)return 0;
    const level=(A*(256*c[i+1]+c[i+2])+B*(256*c[i+5]+c[i+6])+C*(256*c[j+1]+c[j+2])+D*(256*c[j+5]+c[j+6]))*255/
     (4096*(A*c[i+3]+B*c[i+7]+C*c[j+3]+D*c[j+7]));
    const gap=h-level;
    const d=Math.max(0,Math.min(1,gap>0?(gap-.004)/(.118+.081*grain):(-gap-.20)/.24));
    return bank*(1-d*d*(3-2*d))/255;
  }
  function composite() {
    const room=scene.userData.light29;
    const e=camera.matrixWorld.elements;
    const ox=e[12],oy=e[13],oz=e[14],dx=e[0]/fx,dy=e[1]/fx,dz=e[2]/fx;
    const sax=mapCX+(ox*east.x+oz*east.z)*scale,say=mapCY+(ox*up.x+oy*up.y+oz*up.z)*scale;
    const saz=ox*sun.x+oy*sun.y+oz*sun.z;
    const dsx=(dx*east.x+dz*east.z)*scale,dsy=(dx*up.x+dy*up.y+dz*up.z)*scale;
    const dsz=dx*sun.x+dy*sun.y+dz*sun.z;
    const pw=panorama?.w||0,ph=panorama?.h||0,skyData=panorama?.p;
    const invPi=1/Math.PI;
    for(let y=0;y<H;y++){
      const ny=(y-cy)/fy,nx=-cx/fx;
      const vx=e[0]*nx+e[4]*ny-e[8],vy=e[1]*nx+e[5]*ny-e[9],vz=e[2]*nx+e[6]*ny-e[10];
      const sx=(vx*east.x+vz*east.z)*scale,sy=(vx*up.x+vy*up.y+vz*up.z)*scale;
      const sz=vx*sun.x+vy*sun.y+vz*sun.z;
      for(let x=0,i=y*W;x<W;x++,i++){
        const q=depth[i],o=i*4;
        if(!q){
          if(study||scene.userData.plan29){
            const t=1-Math.min(1,2.4*((x/W-.48)**2+(y/H-.42)**2))
            rgba[o]=21+57*t;rgba[o+1]=39+55*t;rgba[o+2]=37+46*t
            continue
          }
          const px=vx+dx*x,py=vy+dy*x,pz=vz+dz*x;
          if(skyData){
            const a=Math.atan2(pz,px)*(.5*invPi)+.5;
            const b=.5-Math.atan2(py,Math.sqrt(px*px+pz*pz))*invPi;
            const j=((Math.max(0,Math.min(ph-1,ph*b|0))*pw)+(a*pw|0)%pw)*4;
            const haze=Math.max(.072,.228-.45*py);
            rgba[o]=skyData[j]*(1-haze)+225*haze-3;
            rgba[o+1]=skyData[j+1]*(1-haze)+232*haze+3;
            rgba[o+2]=skyData[j+2]*(1-haze)+239*haze+9;
          }else{
            const t=Math.min(1,Math.max(0,py*.91));
            rgba[o]=239-121*t;rgba[o+1]=236-62*t;rgba[o+2]=219-8*t;
          }
          continue;
        }
        const d=1/q;
        const u=sax+d*(sx+dsx*x),v=say+d*(sy+dsy*x);
        const dl=(lightBuffer[i]&255)/255;
        const bias=study?.009+.00008*d:Math.max(.0025,(.69+1.18/(.082+dl))/scale)+.00004*d;
        const z=saz+d*(sz+dsz*x)+bias;
        let shade=0;
        if(u>=2&&u<mapW-3&&v>=2&&v<mapH-3){
          shade=sunOcclusion(u,v,z);
          const address=(v|0)*mapW+(u|0);
          if(!fast&&u>7&&u<mapW-8&&v>7&&v<mapH-8&&
             canopy[address]>129+1.5*z){
            // Sunlight filtered through a crown preserves small bright gaps.
            const spread=Math.min(4.6,.76+.13*(shadow[address]-z));
            const soft=.25*(sunOcclusion(u-spread,v-.29*spread,z)+
              sunOcclusion(u+spread,v+.29*spread,z)+sunOcclusion(u+.29*spread,v-spread,z)+
              sunOcclusion(u-.29*spread,v+spread,z));
            const patch=patina(.091*u,.091*v)+.53*patina(.35*u,.35*v);
            shade=Math.min(1,Math.max(0,(.46*shade+.54*soft)*(.84+.48*patch)));
          }else if(!fast&&shade>0&&shade<1){
            // Filter only penumbrae, keeping the foot of each shadow intact.
            shade=shade*.4+.15*(sunOcclusion(u-.63,v+.32,z)+sunOcclusion(u+.63,v-.32,z)+
              sunOcclusion(u-.32,v-.63,z)+sunOcclusion(u+.32,v+.63,z));
          }
        }
        let ao=0;
        if(!fast&&x>7&&x<W-8&&y>7&&y<H-8){
          const span=q*2.35/fx,range=q*Math.min(.35,.017+q*1.54);
          ao=.136*(horizon(i,2,q,span,range)+horizon(i,2*W,q,span,range))+
             .091*(horizon(i,5*W+5,q,span*3,range)+horizon(i,5*W-5,q,span*3,range));
        }
        const solar=Math.max(0,sz+dsz*x);
        const shaft=solar*solar/(1+.75*ny*ny+((x-cx)/fx)**2);
        const haze=shaft*shaft*Math.min(.32,.0066*d);
        const mist=camera.position.y>145?Math.min(.18,d*d*.000000039):Math.min(.44,d*d*.000016+haze);
        if(!fast&&lightBuffer[i]>=768&&lightBuffer[i]<1280&&x>13&&x<W-14&&y>13&&y<H-14){
          const span=q*10/fx,range=q*Math.min(.24,.005+q*.23)
          ao+=.078*(horizon(i,11,q,span,range)+horizon(i,11*W,q,span,range))
        }
        let gain=(1-Math.min(.4,ao*1.125))*(1-mist);
        if(!fast&&lightBuffer[i]>=256){
          // Map casting specks and shallow pitting in world coordinates.
          const mx=ox+d*(vx+dx*x),my=oy+d*(vy+dy*x),mz=oz+d*(vz+dz*x);
          const castHead=lightBuffer[i]>=1280&&lightBuffer[i]<1536
          const cutRobe=lightBuffer[i]>=1536
          const bronze=lightBuffer[i]<512||castHead;
          const u=mx+.741*my, v=mz-.664*my;
          const coarse=patina(4.03*u,4.03*v),grain=patina(27*u,27*v);
          const rough=(coarse*.15+grain*.25);
          const cutStone=lightBuffer[i]>=768&&!castHead;
          gain*=1+rough*(bronze?(castHead?.48:.82):cutStone?.086:.42);
          if(cutStone&&x>0&&y>0&&x<W-1&&y<H-1){
            // View-space normal from the gentler inverse-depth slope on
            // each side. Avoid highlights at silhouettes and depth breaks.
            const ax=depth[i+1]-q,bx=q-depth[i-1],ay=depth[i+W]-q,by=q-depth[i-W]
            const sx=Math.abs(ax)<Math.abs(bx)?ax:bx,sy=Math.abs(ay)<Math.abs(by)?ay:by
            if(Math.abs(sx)+Math.abs(sy)<q*.051){
              const gx=sx*fx*d,gy=sy*fy*d,rx=(x-cx)/fx,ry=(y-cy)/fy
              const gz=1-gx*rx-gy*ry
              const ndv=Math.min(1,1/Math.sqrt((gx*gx+gy*gy+gz*gz)*(1+rx*rx+ry*ry)))
              const a=1-ndv,b=a*a
              const sheen=dryF0+(.24-dryF0)*b*b*a
              gain+=sheen*(.41+.13*rough)*(1-.8*ao)
            }
          }
          if(cutStone&&!cutRobe&&d<11){
            // Cool skylight in occluded areas, warm reflected light from ledges.
            const shelter=Math.max(0,Math.min(1,ao*3.3)),skyCover=shade*(1-shelter)
            const grain21=patina(73*u+19*v,95*v-11*u)*Math.max(0,Math.min(1,.008*fx/d-.45))
            gain*=1+.055*grain21-.072*shelter+.014*(coarse+grain)
            rgba[o]*=1+.028*dl-.024*skyCover
            rgba[o+1]*=1-.014*shelter
            rgba[o+2]*=1+.052*skyCover-.031*shelter-.016*dl
          }
          if((castHead||cutRobe)&&d<7){
            // World-space detail fades with its projected footprint.
            const resolve=Math.max(0,Math.min(1,.008*fx/d-.32))
            const tool=patina(89*u,113*v),fine=patina(362*u,301*v)
            const nick=Math.max(0,-tool-.71*fine-.29)
            if(castHead){
              gain*=1+resolve*(.09*tool+.17*fine-.23*nick)
            }else{
              gain*=1+resolve*(.046*tool+.058*fine-.083*nick)
              rgba[o]*=.973
              rgba[o+2]*=1.038
            }
          }
          if(lightBuffer[i]>=1024&&lightBuffer[i]<1280){
            const humidity=dampAt(mx,my,mz,grain+.44*coarse);
            if(humidity>0){
              rgba[o]*=1-.204*humidity;
              rgba[o+1]*=1-.165*humidity;
              rgba[o+2]*=1-.131*humidity;
              // A weak broad sky reflection brightens the film at grazing angles.
              gain*=1+humidity*Math.max(0,.065-.21*dl);
            }
          }
          if(!bronze){
            // Mineral staining at ledges, worn to a lighter colour in the open.
            const vein=patina(u*.69,v*.94)*.12+patina(2*u+.57*v,1.28*v)*.082;
            gain*=1+vein*(cutStone?.18:1);
            rgba[o+2]*=1+(-.026*coarse+vein*.44)*(cutStone?.3:1);
            // Reflected light on low parapets follows the shadows cast onto
            // adjacent paving. Limit the contribution away from ground level.
            if(my<2.2&&dl<.6){
              const X=mx-.67-.48*my,Z=mz+.82+.29*my;
              const su=mapCX+(east.x*X+east.z*Z)*scale;
              const sv=mapCY+(up.x*X+up.z*Z)*scale;
              if(su>0&&sv>0&&su<mapW-1&&sv<mapH-1){
                const elevation=X*sun.x+Z*sun.z+.188;
                const shadeFloor=su>4&&sv>4&&su<mapW-5&&sv<mapH-5?
                  .5*sunOcclusion(su,sv,elevation)+
                  .25*(sunOcclusion(su+2.8,sv-1.5,elevation)+sunOcclusion(su-2.8,sv+1.5,elevation)):
                  sunOcclusion(su,sv,elevation);
                gain*=1+(.22-.29*shadeFloor)*(1-.44*my)*(1-1.63*dl);
              }
            }
          }
          if(bronze){
            const age=Math.max(0,.072-coarse*.23+grain*.24);
            rgba[o]*=1-(castHead?.12:.32)*age;rgba[o+1]+=age*(castHead?4:13);rgba[o+2]+=age*(castHead?3:12);
          }
        }
        const cast=shade*(.056+.658*dl/(.27+dl));
        const grain=fast?0:(rnd[(i*211)&65535]+rnd[(i*419)&65535]-1)*1.21;
        let red=rgba[o]*gain*(1-1.069*cast)+mist*217+haze*84;
        let green=rgba[o+1]*gain*(1-cast)+mist*223+haze*57;
        let blue=rgba[o+2]*gain*(1-.872*cast)+mist*228+haze*27;
        // Match the room-local light map used by the real-time shader.
        // Reproject the visible point from inverse depth, including shifted lenses.
        if(room&&d<42){
          const Y=oy+d*(vy+dy*x)-room.floorY
          if(Y>=-.015&&Y<room.H+.58){
            const X=ox+d*(vx+dx*x)-room.x,Z=oz+d*(vz+dz*x)-room.z
            const u=((room.c*X+room.s*Z)/room.W+.5)*room.w-.5,v=((room.c*Z-room.s*X)/room.D+.5)*room.rows-.5
            if(u>=0&&v>=0&&u<room.w-1&&v<room.rows-1){
              const t=room.field,j=((v|0)*room.w+(u|0))*4,k=j+room.w*4,du=u-(u|0),dv=v-(v|0)
              const a=(1-du)*(1-dv),b=du*(1-dv),c=(1-du)*dv,r=du*dv
              const cover=(t[j+2]*a+t[j+6]*b+t[k+2]*c+t[k+6]*r)/255
              if(cover>.001){
                const floor=(t[j]*a+t[j+4]*b+t[k]*c+t[k+4]*r)/81
                const near=(t[j+1]*a+t[j+5]*b+t[k+1]*c+t[k+5]*r)/145
                const spill=(t[j+3]*a+t[j+7]*b+t[k+3]*c+t[k+7]*r)/255
                const stone=Math.max(0,Math.min(1,(.14-Y)*8.8)),edge=Math.min(1,Math.max(0,(Y-room.H+1.23)*.94))
                const bounce=near*(1.12+.29*edge)
                let lum=(1-cover)+cover*(bounce*(1-stone)+Math.sqrt(floor)*stone)
                const window=spill*stone,glow=1+spill*.096
                if(!fast&&x>15&&x<W-16&&y>15&&y<H-16){
                  const range=q*Math.min(.3,.023+.77*q),span=q*11.4/fx
                  lum*=1-.15*(horizon(i,10,q,span,range)+horizon(i,10*W,q,span,range))
                }
                const returnLight=cover*(1.3+edge*5.7+window*21)*(1-ao)
                red=red*lum*glow+returnLight
                green=green*lum+returnLight*.838
                blue=blue*lum*(1-.055*spill)+returnLight*.63
              }
            }
          }
        }
        rgba[o]=film[Math.min(511,red+.5|0)]+grain;
        rgba[o+1]=film[Math.min(511,green+.5|0)]+grain;
        rgba[o+2]=film[Math.min(511,blue+.5|0)]+grain;
      }
    }
  }


  // A lightly diffused highlight pass at 1/8 resolution. Accumulate only
  // the brightest reflections. Sky and matte stone retain their contrast.
  let highlights,tempGlow;
  function halation(){
    const w=(W>>3)+2,h=(H>>3)+2;
    if(!highlights||highlights.length!==w*h){
      highlights=new Float32Array(w*h);tempGlow=new Float32Array(w*h);
    }else highlights.fill(0);
    for(let y=1;y<H;y+=2){
      const row=(y>>3)*w;
      for(let x=1,i=W*y+1;x<W;x+=2,i+=2){
        if(!depth[i])continue;
        const excess=rgba[i*4]-203;
        if(excess>0)highlights[row+(x>>3)]+=excess*excess*.00030;
      }
    }
    for(let y=0;y<h;y++)for(let x=0,i=y*w;x<w;x++,i++){
      const lo=x?i-1:i,hi=x<w-1?i+1:i;
      tempGlow[i]=(highlights[lo]+2*highlights[i]+highlights[hi])*.25;
    }
    for(let y=0;y<h;y++)for(let x=0,i=y*w;x<w;x++,i++){
      const lo=y?i-w:i,hi=y<h-1?i+w:i;
      highlights[i]=(tempGlow[lo]+2*tempGlow[i]+tempGlow[hi])*.25;
    }
    for(let y=4;y<H;y++){
      const j=((y-4)>>3)*w,fy=((y-4)&7)*.125;
      for(let x=4;x<W;x+=8){
        const u=j+((x-4)>>3);
        const a=highlights[u]*(1-fy)+highlights[u+w]*fy;
        const b=highlights[u+1]*(1-fy)+highlights[u+1+w]*fy;
        if(a+b<.72)continue;
        const stop=Math.min(x+8,W),step=(b-a)*.125;
        for(let j=x,o=(W*y+x)*4;j<stop;j++,o+=4){
          const glow=a+(j-x)*step;
          rgba[o]+=glow;rgba[o+1]+=.86*glow;rgba[o+2]+=.68*glow;
        }
      }
    }
  }
  // Soften single-pixel stair steps on diagonal high-contrast contours.
  // The water pass reuses this copy of the image as its static background.
  function softenEdges(){
    if(fast||W<=2||H<=2)return;
    halation();
    if(!under||under.length!==rgba.length)under=new Uint8ClampedArray(rgba.length);
    under.set(rgba);
    const row=4*W;
    for(let i=row+4;i<rgba.length-row-4;i+=4){
      const l=under[i-3],r=under[i+5],b=under[i+row+1],t=under[i-row+1];
      const dx=Math.abs(r-l),dy=Math.abs(t-b);
      if(dx+dy<27)continue;
      const corner=Math.min(dx,dy);
      const k=Math.min(.148,.044+corner*.0031);
      for(let c=i;c<i+3;c++){
        rgba[c]=under[c]+k*(under[c-4]+under[c+4]+under[c+row]+under[c-row]-4*under[c]);
      }
    }
  }

  // Only rerasterize moving water over the cached opaque image. Keep the
  // depth test for every droplet, even along the fine outlines of antlers.
  let pond,wet,pondCount=0,under,clock=0,lastPaint=-Infinity;
  const jets=[],surfaces=[],impacts=[];
  let mirrorSource,waveData,parkPlane=0,parkX=0,parkZ=0;
  let seed=308919;
  const rnd=Float32Array.from({length:65536},()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  });
  // Mirror visible 3D samples in each water plane. Depth ordering is
  // preserved along a reflected ray. Ray marching below fills disocclusions.
  function mirrorScene(e){
    if(!mirrorSource||mirrorSource.length!==W*H)mirrorSource=new Uint32Array(W*H);
    else mirrorSource.fill(0);
    if(fast||pondCount<W*H*.0025)return;
    // Small upper dishes are covered by the local ray march below.
    const planes=getFlows()?.hai?1:surfaces.length;
    for(let plane=0;plane<planes;plane++){
      const offset=e[13]-surfaces[plane];
      if(offset<0)continue;
      const right=e[1]/fx;
      const mask=plane+1;
      let ymin=H,ymax=0;
      for(let k=0;k<pondCount;k++){
        const i=pond[k],v=i/W|0;
        if(wet[i]===mask){ymin=Math.min(ymin,v);ymax=Math.max(ymax,v);}
      }
      if(ymin>ymax)continue;
      for(let y=0;y<H;y++){
        const up=(y-cy)*e[5]/fy-e[9]-right*cx;
        for(let x=0,i=W*y;x<W;x++,i++){
          const q=depth[i];
          if(!q||wet[i])continue;
          const h=2*(up+right*x+offset*q);
          if(h<=0)continue;
          const z=1+e[9]*h;
          if(z<=0)continue;
          const v=(cy+.5+(y-cy-h*fy*e[5])/z)|0;
          if(v<ymin||v>ymax)continue;
          const u=(cx+.5+(x-cx-h*fx*e[1])/z)|0;
          if(u<0||u>=W)continue;
          const j=u+v*W;
          if(wet[j]!==mask||depth[j]<q/z)continue;
          if(!mirrorSource[j]||depth[mirrorSource[j]-1]<q)mirrorSource[j]=i+1;
        }
      }
    }
  }
  function reflectPonds(flows){
    // March the reflected viewing ray through the inverse-depth image.
    // Ignore intervening foreground objects and use sky beyond the frame.
    const e=camera.matrixWorld.elements;
    if(!pondCount)return;
    mirrorScene(e);
    const outlet=flows.hai?null:flows[181]?.[1]; // First outlet on the seventh tier.
    const [centerX,centerZ,arcC,arcS,reach]=flows.arc26||[0,1.8,1,0,outlet?Math.hypot(outlet[0],outlet[2]-1.8):0];
    const halfArc=1.31+1.31/26; // Half a strip beyond the last centre.
    const endX=reach*Math.sin(halfArc),endZ=reach*Math.cos(halfArc);
    if(!waveData||waveData.length<pondCount*8)waveData=new Int16Array(pondCount*9);
    for(let k=0;k<pondCount;k++){
      const i=pond[k],o=i*4,y=i/W|0,x=i-y*W,q=depth[i];
      const nx=(x-cx)/fx,ny=(y-cy)/fy;
      const vy=nx*e[1]+ny*e[5]-e[9],dz=1+2*vy*e[9];
      const dx=fx*(-2*vy*e[1]+nx*(1-dz)),dy=fy*(-2*vy*e[5]+ny*(1-dz));
      const rate=Math.min(.1,1.45/(Math.abs(dy)+.1));
      // Phase the capillary waves in world metres rather than screen pixels.
      const X=e[12]+(nx*e[0]+ny*e[4]-e[8])/q,Z=e[14]+(nx*e[2]+ny*e[6]-e[10])/q;
      const a=8*k;
      waveData[a]=waveIndex*(2.81*X+7.42*Z);
      waveData[a+1]=waveIndex*(-4.35*X+14.77*Z);
      waveData[a+2]=waveIndex*(10.3*X-17.49*Z);
      waveData[a+3]=waveIndex*(19.59*X+23.87*Z);
      // The last curtain lands along one arc. Treating its 27 samples as
      // separate impacts produces necklaces of identical concentric rings.
      let closest=2.89,phase=0;
      const u=(X-centerX)*arcC+(Z-centerZ)*arcS,v=(Z-centerZ)*arcC-(X-centerX)*arcS;
      if(reach&&Math.abs(surfaces[wet[i]-1]-outlet[1])<.009&&Math.abs(u)<reach+1.7&&v>0&&v<reach+1.7){
        const r=v*endX>=Math.abs(u)*endZ?Math.hypot(u,v)-reach:Math.hypot(Math.abs(u)-endX,v-endZ);
        closest=Math.min(closest,r*r);phase=107*u;
      }
      for(const b of impacts){
        if(Math.abs(surfaces[wet[i]-1]-b[1])>.009)continue;
        const dX=X-b[0],dZ=Z-b[2],r2=dX*dX+dZ*dZ;
        if(r2>4.75)continue;
        // Carry bubbles along the incoming horizontal momentum.
        const along=Math.max(0,dX*b[3]+dZ*b[4]);
        // A fan covers a wider arc than a compact mouth jet. Join its
        // landing marks into an irregular annulus of entrained air.
        const across=dX*b[4]-dZ*b[3];
        const dist=r2-.39*along*along-(b[5]?.59*across*across:0);
        if(dist<closest){closest=dist;phase=421*b[0]+136*b[2];}
      }
      const distance=Math.sqrt(closest);
      const eddy=closest<2.89?patina(4.71*X,3.98*Z)+.47*patina(17*X,13*Z):0;
      waveData[a+4]=distance*waveIndex*19.35+phase+1570*eddy;
      waveData[a+5]=Math.min(1,Math.max(0,1-distance/1.7+.35*eddy)**2)*1024;
      const inv=1/Math.sqrt(1+nx*nx+ny*ny);
      const facing=Math.min(1,Math.abs(vy)*inv);
      const reflected=Math.max(0,((X-e[12])*q*sun.x-vy*sun.y+(Z-e[14])*q*sun.z)*inv);
      waveData[a+6]=Math.min(1,.22+.99*reflected*reflected+.18*(1-facing))*1024;
      waveData[a+7]=waveIndex*(107.16*X+138.27*Z)+1208*patina(X*31,Z*31);
      const openLake=wet[i]===parkPlane;
      if(openLake){
        // Local park coordinates are invariant to camera rebasing. Vary the
        // phase on two wind scales; attenuate unresolved waves at distance.
        const u=X-parkX,v=Z-parkZ,drift=patina(.062*u,.071*v),gust=patina(.29*u,.33*v);
        waveData[a]=waveIndex*(1.47*u+3.52*v+6*drift);
        waveData[a+1]=waveIndex*(-.89*u+6.81*v+5.5*gust);
        waveData[a+2]=waveIndex*(4.3*u-9.49*v-9*drift);
        waveData[a+3]=waveIndex*(7.71*u+12.87*v+8*gust);
        waveData[a+4]=Math.min(1,Math.abs(fy)*q*Math.max(.07,facing)/7)*1024;
        waveData[a+6]=(.018+.92*Math.pow(reflected,14))*1024;
      }
      const source=mirrorSource[i]-1;
      let red=136,green=167,blue=193;
      if(source>=0){
        red=rgba[source*4];green=rgba[source*4+1];blue=rgba[source*4+2];
      }else {
        // Reflection beyond the frame samples the same sky as the land.
        if(openLake&&panorama&&!fast){
          const u=.5+Math.atan2(Z-e[14],X-e[12])/(2*Math.PI);
          const v=.5-Math.asin(facing)/Math.PI;
          const j=4*((panorama.h*v|0)*panorama.w+(panorama.w*u|0)%panorama.w);
          red=panorama.p[j]*.83+34;green=panorama.p[j+1]*.83+37;blue=panorama.p[j+2]*.83+40;
        }
        for(let t=rate;t<1/(Math.max(.0,dz)+.01);t=t*1.22+rate){
        const px=x+t*dx+.5|0,py=y+t*dy+.5|0;
        if(py<0||py>=H||px<0||px>=W)break;
        const j=py*W+px;
        if(!wet[j]&&depth[j]<q*1.035&&depth[j]>q*(1-t*dz)){
          red=rgba[j*4];green=rgba[j*4+1];blue=rgba[j*4+2];break;
        }
      }
      }
      // Schlick reflectance for water, converted for the display-space
      // reflection buffer. The reflected sky dominates at grazing angles.
      const fresnel=.0204+.9796*(1-facing)**5;
      const f=openLake?.096+.60*Math.sqrt(fresnel):.137+.574*Math.sqrt(fresnel);
      if(openLake){
        // Preserve per-vertex attenuation at the waterline. A scattering
        // colour is a display choice, not a water quality measurement.
        const transmission=1-.82*f;
        rgba[o]=(28+.43*rgba[o])*transmission+red*f;
        rgba[o+1]=(28+.45*rgba[o+1])*transmission+green*f;
        rgba[o+2]=(20+.45*rgba[o+2])*transmission+blue*f;
        continue;
      }
      const transmitted=1-.63*f;
      rgba[o]=rgba[o]*.235*transmitted+red*f;
      rgba[o+1]=rgba[o+1]*.32*transmitted+green*f;
      rgba[o+2]=rgba[o+2]*.271*transmitted+blue*f;
    }
  }
  function droplets(flows){
    jets.length=0;impacts.length=0;
    const m=camera.matrixWorldInverse.elements;
    let id=0;
    for(const [a,b,rise=0,radius=.025] of flows){
      ++id;
      // Opening a different hour must not reseed every permanent spray.
      // hai counts active outlets plus the 12 crown sectors and shell feed.
      const section=flows.hai?id-flows.hai+12:-1;
      if(flows.hai&&(flows.stilled||(section<0&&flows.chosen>=0&&id-1!==flows.chosen)))continue;
      const crown=section>=0&&section<12;
      const ix=(flows.hai?(section>=0?section:(flows.seeds26?.[id-1]??(250+Math.round(a[2]*2)))):id-1)*3457;
      // Transform the initial position, velocity and gravitational acceleration
      // once. Subsequent frames can evaluate the parabola in camera space.
      const spill=!flows.hai&&id>19&&id<=208;
      const x=a[0],y=a[1]+(spill?.017:0),z=a[2];
      const lift=spill?(y-b[1])/4:rise;
      const dx=b[0]-x,dy=b[1]-y+lift*4,dz=b[2]-z;
      const ax=m[0]*x+m[4]*y+m[8]*z+m[12],ay=m[1]*x+m[5]*y+m[9]*z+m[13],az=-(m[2]*x+m[6]*y+m[10]*z+m[14]);
      const bx=m[0]*dx+m[4]*dy+m[8]*dz,by=m[1]*dx+m[5]*dy+m[9]*dz,bz=-(m[2]*dx+m[6]*dy+m[10]*dz);
      const gx=-4*lift*m[4],gy=-4*lift*m[5],gz=4*lift*m[6];
      let loX=Infinity,loY=Infinity,hiX=-Infinity,hiY=-Infinity,length=0,ux,uy;
      for(let u=0;u<=1;u+=.125){
        const v=az+u*(bz+u*gz);
        if(v<=near)continue;
        const px=cx+fx*(ax+u*(bx+u*gx))/v,py=cy+fy*(ay+u*(by+u*gy))/v;
        const margin=4+.36*fx/v;
        loX=Math.min(loX,px-margin);loY=Math.min(loY,py-margin);
        hiX=Math.max(hiX,px+margin);hiY=Math.max(hiY,py+margin);
        if(ux!==undefined)length+=Math.hypot(px-ux,py-uy);
        ux=px;uy=py;
      }
      if(loX>=W||loY>=H||hiX<0||hiY<0)continue;
      const sheet=flows.hai?id>flows.hai:rise<.15;
      const channel=section>=77;
      const upper39=section>=13&&section<38,lip39=section>=38&&section<77;
      // Each spill emitter represents an arc of the lip, not a pinhole.
      // Carry that arc's projected tangent along the path of the water.
      const tx=crown?-dz*.56:(z-(flows.arc26?.[1]??1.8))*(1.31/13),tz=crown?dx*.56:-(x-(flows.arc26?.[0]??0))*(1.31/13);
      const tangent=spill||crown ?
        [m[0]*tx+m[8]*tz,m[1]*tx+m[9]*tz,-m[2]*tx-m[10]*tz]:null;
      const horizontal=.001+Math.hypot(dx,dz);
      if(b[1]<.75&&!spill&&(!flows.hai||id<=flows.hai||section%5===0||channel))impacts.push([...b,dx/horizontal,dz/horizontal,crown]);
      const light=Math.max(0,Math.min(1,.18+1.58*(sun.x*dx+sun.z*dz)/horizontal));
      // The jets fly between sun and shade. Sample each arc against the
      // same cached occluders used for the masonry and bronze.
      const flux=new Float32Array(18),radiusScale=new Float32Array(18);
      const initialSpeed=Math.sqrt(dx*dx+dy*dy+dz*dz);
      for(let j=0;j<=16;j++){
        const t=j/16,px=x+t*dx,py=y+t*(dy-4*lift*t),pz=z+t*dz;
        const u=mapCX+(east.x*px+east.z*pz)*scale,v=mapCY+(up.x*px+up.y*py+up.z*pz)*scale;
        const a=sun.x*px+sun.y*py+sun.z*pz;
        const sh=u>=0&&v>=0&&u<mapW-1&&v<mapH-1?sunOcclusion(u,v,a+.035):0;
        const ty=dy-8*lift*t;
        const velocity=Math.sqrt(dx*dx+ty*ty+dz*dz+.0001);
        const incidence=Math.abs(sun.x*dx+sun.y*ty+sun.z*dz)/velocity;
        flux[j]=(1-.53*sh)*(1-.39*incidence*incidence);
        // A v = constant. With a circular section the radius contracts
        // proportionally to the inverse square root of local velocity.
        radiusScale[j]=Math.min(1.74,Math.sqrt(initialSpeed/velocity));
      }
      flux[17]=flux[16];radiusScale[17]=radiusScale[16];
      // Keep the bright core visible when a near nozzle spans several pixels.
      const antler=!flows.hai&&id<=18&&b[1]<.75;
      // Use the same smaller visible core as WebGL. The original radius
      // describes the aerated spray envelope, not a measured aperture.
      const mouth=!!flows.hai&&section<0;
      const core=(mouth?.236:antler?.67:1)*radius;
      const widthPx=core*fx/Math.max(near,az+bz*.38+gz*.1444);
      const density=sheet?4.4:Math.min(6.2,2.62+widthPx*1.26);
      const n=Math.ceil(Math.min(channel?180:sheet?550:flows.hai?6800:3800,Math.max(12,length)*density*(channel?.68:1)*(fast?.73:1)*(flows.hai&&!sheet?2.45:1)));
      const splash=Math.ceil(n*(sheet?.21:b[1]>1?.018:.34));
      // All flight times are model estimates. The parabolic lift is
      // measured relative to the chord between source and destination.
      const speed=Math.sqrt(9.81/(8*Math.max(.000001,lift)));
      const arrival=Math.hypot(dx,dy-8*lift,dz)*speed;
      const capillary=Math.sqrt(998*(mouth?core:radius)**3/.072);
      const split=Math.max(.18,Math.min(.68,1.65*capillary*speed));
      const energyHeight=arrival*arrival/19.62;
      const riseLimit=Math.min(energyHeight*.17,channel?.039:sheet?.117:b[1]>1?.086:.303);
      const splashPeriod=Math.sqrt(8*riseLimit/9.81);
      // A few discrete velocities give distinct rebound lifetimes. A
      // real-time parcel has no scene-sized state or per-frame allocation.
      const rebound=new Float32Array(16);
      for(let k=0;k<4;k++){
        const duration=splashPeriod*(.29+.71*k/3);
        rebound[k*4]=1/duration;
        rebound[k*4+1]=9.81*duration*duration*.5;
        rebound[k*4+2]=Math.min(duration*arrival*.248,upper39?.065:lip39?.17:channel?.098:sheet?.34:.58);
        rebound[k*4+3]=Math.min(duration*speed*.21,.062);
      }
      const tier=spill?Math.floor((id-20)/27):0;
      const strip=(id-20)%27;
      jets.push({clockWater:!!flows.hai,outlet:mouth,channel,crown,tangent,ax,ay,az,bx,by,bz,gx,gy,gz,ix,n,sheet,radius:core,antler,speed,splash,light,flux,
        radiusScale,tier,strip,split,rebound,upper39,lip39,
        sideways:dx,forward:dz,wind:sheet?0:1});
    }
    if(!jets.length&&!pondCount)return;
    if(!under||under.length!==rgba.length)under=new Uint8ClampedArray(rgba.length);
    reflectPonds(flows);
    under.set(rgba);
  }
  function blend(i,q,w,lum){
    if(depth[i]>q||w<.008)return;
    const o=i*4;
    rgba[o]+=w*(lum-rgba[o]);
    rgba[o+1]+=w*(lum+5-rgba[o+1]);
    rgba[o+2]+=w*(lum+8-rgba[o+2]);
  }
  function drop(x,y,q,alpha,lum){
    if(x<0||y<0||x>=W-1||y>=H-1)return;
    const u=x|0,v=y|0,i=u+W*v,s=x-u,t=y-v;
    const top=alpha*(1-t),bottom=alpha*t;
    blend(i,q,top*(1-s),lum);blend(i+1,q,top*s,lum);
    blend(i+W,q,bottom*(1-s),lum);blend(i+W+1,q,bottom*s,lum);
  }
  function mist(x,y,front,rad,lum){
    const limit=rad*rad;
    const y1=Math.min(H,Math.ceil(y+rad)),x1=Math.min(W,Math.ceil(x+rad));
    for(let v=Math.max(0,Math.ceil(y-rad));v<y1;v++){
      const h=limit-(v-y)*(v-y);
      for(let u=Math.max(0,Math.ceil(x-rad));u<x1;u++){
        const a=h-(u-x)*(u-x);
        if(a>0)blend(v*W+u,front,.047*a/limit,lum);
      }
    }
  }
  // A low-frequency spray veil drifts above each lip. It shares the
  // water's depth test so silhouettes stay sharp through the backlight.
  function vapour(x,y,q,rad,alpha){
    const r2=rad*rad,edgeX=Math.min(W,Math.ceil(x+rad)),edgeY=Math.min(H,Math.ceil(y+rad*.74));
    const x0=Math.max(0,Math.ceil(x-rad)),y0=Math.max(0,Math.ceil(y-rad*.74));
    for(let v=y0;v<edgeY;v++){
      const h=r2-1.83*(v-y)*(v-y);
      for(let u=x0,i=v*W+x0;u<edgeX;u++,i++){
        const s=h-(u-x)*(u-x);
        if(s<=0||depth[i]>q)continue;
        const o=i*4,w=alpha*s*s/(r2*r2);
        rgba[o]+=(255-rgba[o])*w;
        rgba[o+1]+=(249-rgba[o+1])*w;
        rgba[o+2]+=(237-rgba[o+2])*w;
      }
    }
  }
  const waveTable=Float32Array.from({length:2048},(_,i)=>Math.sin(i*Math.PI/1024));
  const waveIndex=1024/Math.PI;
  // Same launch-pressure phase as the WebGL skin. Use table lookup
  // on CPU and interpolate in flight time, not distance on the screen.
  function pulse(t,id){
    return .56*waveTable[(t*7.89+1.711*id)&2047]+.28*waveTable[(13.11*t-2.12*id)&2047]+.16*waveTable[(23.61*t+.736*id+512)&2047];
  }
  const push=new Float32Array(36);
  function sparkle(seconds){
    if(!jets.length&&!pondCount)return;
    rgba.set(under);
    const t=seconds*waveIndex;
    const m=camera.matrixWorldInverse.elements;
    const scaleRipple=Math.min(3,.0025*fx);
    for(let k=0;k<pondCount;k++){
      const i=pond[k],o=4*i,a=k*8;
      const r0=waveTable[(waveData[a]+2.1*t)&2047],r1=waveTable[(waveData[a+1]-4.6*t)&2047];
      const r2=waveTable[(waveData[a+2]+5.94*t)&2047],r3=waveTable[(waveData[a+3]-7.9*t)&2047];
      const w=waveData[a+5]/1024,focus=waveData[a+6]/1024;
      let ring=0,foam=0;
      if(w>.002){
        const phase=waveData[a+4]-11.25*t+204*r2+155*r3;
        const front=waveTable[phase&2047],wake=waveTable[(1.91*phase+37*r3)&2047];
        ring=w*(.59*front+.52*wake+.25*r3);
        const beads=waveTable[(waveData[a+7]+4.27*t+245*front)&2047];
        const froth=Math.max(0,w-.46)*(.94+.42*beads+.27*wake+.22*r2);
        const flecks=w*Math.max(0,beads+.31*front+.24*r3-.68)*.69;
        foam=Math.min(.87,froth+flecks);
      }
      const openLake=wet[i]===parkPlane,falloff=openLake?waveData[a+4]/1024:1;
      const wave=falloff*(.9*r0+.81*r1+.63*r2+.45*r3+2.83*ring);
      const j=i+W*Math.round(scaleRipple*wave)+Math.round(.59*scaleRipple*(r0-r2+.75*r3+ring));
      const p=wet[j]===wet[i]?j*4:o;
      const k2=wet[j+W]===wet[i]?(j+W)*4:p;
      const crest=Math.max(0,wave-1.98+.28*r2+.09*w);
      const micro=waveTable[(waveData[a+7]-6.4*t)&2047];
      const glint=Math.min(167,crest*crest*(91+69*micro+24*r1)*focus);
      const glow=openLake?2.62*wave+Math.max(0,wave-1.84)*20*focus:3.4*wave+Math.max(0,wave-1.84)*31+w*12;
      const base=(glow+glint)*(1-foam)+foam*(156+80*focus);
      const s0=.73*(1-foam),s1=.27*(1-foam);
      rgba[o]=under[p]*s0+under[k2]*s1+base;
      rgba[o+1]=under[p+1]*s0+under[k2+1]*s1+base+4*foam;
      rgba[o+2]=under[p+2]*s0+under[k2+2]*s1+base+6*foam-.12*glint;
    }
    for(const f of jets){
      const {channel,crown,tangent,ax,ay,az,bx,by,bz,gx,gy,gz,ix,n,sheet,antler,radius,speed,splash,light:lit,flux,radiusScale,tier,strip}=f;
      const offset=seconds*speed%1;
      const tick=t,roll=waveTable[(ix+tick*2.73)&2047];
      // On a bowl, neighboring sections share a continuous azimuth. Long
      // bright strands pass over the lip and fracture on the way down.
      const across=(strip+tier*3.43)*822+73*roll;
      const sided=.23+.77*lit;
      const flightPhase=waveIndex/speed;
      const mistLight=.76+.24*flux[16];
      const seed=waveIndex*ix/3457;
      if(f.wind)for(let k=0;k<=17;k++){
        const age=k/16*flightPhase-tick;
        push[k*2]=.088*pulse(age+.381*waveIndex,seed+7.7*waveIndex);
        push[k*2+1]=.074*pulse(age,seed);
      }
      if(!fast&&((tangent&&ix%3===0)||(!sheet&&splash>.2*n))){
        const flutter=waveTable[(ix+1.95*t)&2047];
        const distance=az+bz+gz;
        if(distance>near){
          const q=1/distance,rz=fx*q;
          const x=cx+rz*(ax+bx+gx+.08*flutter);
          const y=cy+fy*q*(ay+by+gy+.12+.05*waveTable[(ix-1.65*t)&2047]);
          const size=Math.min(48,rz*(tangent?.63:.51)*(1+.21*flutter));
          const a=(crown?.151:tangent?.046+.091*lit:.114)*mistLight;
          vapour(x,y,q*(1+.37*q),size,a);
        }
      }
      // Film the intact part of a nearby jet as a bundle of refracting
      // filaments. A point-only stream misses the mouth in a tight crop.
      if(f.outlet||channel||(!sheet&&radius>.014)){
        const rate=crown?.999:channel?.95:Math.min(.76,f.split+.29);
        const baseR=fx*radius/Math.max(az,near)
        if(az>near&&baseR>.54){
          const count=Math.max(3,Math.min(fast?12:f.outlet?55:19,Math.round(baseR*2.2)));
          const length=Math.min(fast?280:5400,Math.max(65,Math.ceil(Math.hypot(by,bx)*fx*rate*1.95/az)));
          for(let step=0;step<length;step++){
            const u=rate*(step+.38*rnd[(ix+step*7)%65528])/length;
            const idx=u*16|0,fraction=u*16-idx,w=2*idx;
            const sx=f.wind?u*(push[w]+(push[w+2]-push[w])*fraction):0;
            const sz=f.wind?u*(push[w+1]+(push[w+3]-push[w+1])*fraction):0;
            const dist=az+u*(bz+u*gz)-m[2]*sx-m[10]*sz;
            if(dist<near)break;
            const q=1/dist,scale=q*fx;
            const x=cx+scale*(ax+u*(bx+u*gx)+m[0]*sx+m[8]*sz),y=cy+q*fy*(ay+u*(by+u*gy)+m[1]*sx+m[9]*sz);
            if(x < -124||x>=W+124||y < -124||y>=H+124)continue;
            const dx=fx*(bx+2*u*gx)-(x-cx)*(bz+2*u*gz),
                  dy=fy*(by+2*u*gy)-(y-cy)*(bz+2*u*gz),d=Math.sqrt(dx*dx+dy*dy)+.001;
            const phase=tick-u*flightPhase;
            const ripple=waveTable[(phase*13+ix)&2047],swell=waveTable[(phase*43+ix)&2047];
            const local=radiusScale[idx]+(radiusScale[idx+1]-radiusScale[idx])*fraction;
            const neck=f.outlet?.87+.18*swell+.21*waveTable[(phase*116+ix)&2047]:.79+.043*ripple+.036*swell;
            const rad=Math.min(32,scale*radius*local)*neck;
            const opacity=crown?.48+.17*ripple+.10*swell:channel?.66:f.outlet?.28+.075*ripple+.1*swell:.21+.083*ripple+.064*swell;
            for(let strand=0;strand<count;strand++){
              const off=2*(strand+.5)/count-1,turn=waveTable[(phase*(4+strand%3)+ix+73*strand)&2047];
              const v=off+.212*(rnd[(ix+step*19+strand*11)%65528]-.5)+.129*turn+.092*waveTable[(phase*11+ix+strand*41)&2047];
              const offAxis=f.outlet?scale*radius*u*1.84*waveTable[(phase*23+ix+strand*83)&2047]:0;
              const w=rad*v*(crown?.38:1)+offAxis;let px=x-dy*w/d,py=y+dx*w/d;
              if(crown){
                const side=q*u*(.49*off+.04*turn);
                px+=side*(fx*tangent[0]-(x-cx)*tangent[2]);
                py+=side*(fy*tangent[1]-(y-cy)*tangent[2]);
              }
              const edge=Math.min(1,Math.abs(v)),sheen=.5+.5*waveTable[(phase*15+ix+strand*76)&2047];
              const bgX=px+rad*(v*1.6+.22*swell)|0,bgY=py+rad*(.37*ripple+.43*turn)|0;
              const sample=(bgX<0||bgY<0||bgX>=W||bgY>=H)?165:under[(bgY*W+bgX)*4+1];
              const lum=crown?224+32*sheen+9*turn:turn>.62||sheen>.89?263:sample*.46+51+49*turn+31*edge+28*sheen;
              drop(px,py,q*(1+.019*q),(.69+.2*edge)*(crown?1-.61*u:1-u/rate)*opacity,lum);
            }
          }
        }
      }
      for(let j=0;j<n+splash;j++){
        const k=(ix+7*j)%65528;
        const spray=j>=n,pick=(j&3)*4;
        const t=((spray?seconds*f.rebound[pick]:offset)+rnd[k])%1,u=spray?1:t;
        const l=u*16|0,frac=16*u-l;
        let sx=0,sy=0,sz=0;
        if(f.wind){
          // On rebound, sample the incoming parcel at the time it struck
          // the surface, not the newer jet still arriving there now.
          if(spray){
            const a=flightPhase-tick+t*waveIndex/f.rebound[pick];
            sx=.088*pulse(a+.381*waveIndex,seed+7.7*waveIndex);
            sz=.074*pulse(a,seed);
          }else{
            sx=u*(push[2*l]+frac*(push[2*l+2]-push[2*l]));
            sz=u*(push[2*l+1]+frac*(push[2*l+3]-push[2*l+1]));
          }
        }
        if(spray){
          const reach=t*f.rebound[pick+2],carry=t*f.rebound[pick+3];
          const theta=rnd[k+1]*2048;
          sx+=reach*waveTable[theta&2047]+carry*f.sideways;
          sz+=reach*waveTable[(theta+512)&2047]+carry*f.forward;
          sy=f.rebound[pick+1]*t*(1-t);
        }
        const z=az+u*(bz+u*gz)-m[2]*sx-m[6]*sy-m[10]*sz;
        if(z<=near)continue;
        const q=1/z,scale=fx*q;
        let x=cx+scale*(ax+u*(bx+u*gx)+m[0]*sx+m[4]*sy+m[8]*sz);
        let y=cy+fy*q*(ay+u*(by+u*gy)+m[1]*sx+m[5]*sy+m[9]*sz);
        let body=1;
        if(crown){
          // Sweep the droplet cloud over its sector, keeping the ballistic
          // centre and the launch point fixed. Breakup follows emission time.
          const phase=(tick-u*flightPhase);
          const side=(rnd[k+6]-.5)*u;
          x+=q*side*(fx*tangent[0]-(x-cx)*tangent[2]);
          y+=q*side*(fy*tangent[1]-(y-cy)*tangent[2]);
          const braid=waveTable[(ix+side*3072+phase*3.49)&2047];
          const web=waveTable[(ix+side*9908+phase*2.38+87*braid)&2047];
          body=.94+.41*braid+.26*web;
        }else if(tangent){
          const side=(rnd[k+6]-.5)*(1.025+.13*u);
          const az=across+side*822;
          // Coarse gaps drift across the lip, finer filaments break up
          // with age. The texture travels with the emitted parcel.
          const birth=tick-u*flightPhase;
          const lobe=waveTable[(.324*az+.79*birth+453*tier)&2047];
          const thread=waveTable[(az+birth*1.34+149*lobe)&2047];
          const tear=waveTable[(4.65*az+birth*5.27+tier*72+144*thread)&2047];
          body=Math.max(.034,.88+.57*lobe+.66*thread+(.34+.15*u)*tear);
          x+=q*side*(fx*tangent[0]-(x-cx)*tangent[2]);
          y+=q*side*(fy*tangent[1]-(y-cy)*tangent[2]);
          x+=scale*(.027*lobe+.019*thread)*u;
        }
        const r=rnd[k+1]+rnd[k+2]-1,s=rnd[k+3]+rnd[k+4]-1;
        const light=rnd[k+5];
        const sunlit=flux[l]+(flux[l+1]-flux[l])*(u*16-l);
        const ripple=waveTable[(rnd[k]*61440+ix)&2047];
        let alpha;
        if(spray){
          alpha=(1-.80*t)*(antler?.49:.59)*Math.min(1,body+.11);
        }else{
          const local=radiusScale[l]+(radiusScale[l+1]-radiusScale[l])*(u*16-l);
          const release=f.outlet?.004+.177*rnd[k+3]:f.split*(.43+.7*rnd[k+3]);
          const broken=Math.max(0,(u-release)/(1-release));
          const breakup=broken*(2.67+1.12*light);
          const width=f.upper39?radius*(.70+.25*u):f.lip39?radius*(.42+1.28*u):sheet?radius*(.92+1.42*u):radius*(local*.94+breakup);
          const spread=scale*width*(f.outlet?(light<.09?4.3:light<.25?1.88:1):light<.2?2.45:1);
          const drift=scale*radius*u*(1-u)*(sheet?.46:1.19);
          x+=r*spread+drift*waveTable[(ix+4731*rnd[k]+1.37*tick)&2047];
          y+=s*spread*(sheet?.36:crown?.52:.84)+drift*waveTable[(ix+2217*rnd[k]-2.11*tick)&2047];
          // Soft necks travel with the pressure pulse until the core breaks.
          const knot=waveTable[(ix+13.11*(tick-u*flightPhase))&2047];
          alpha=(sheet?.389*body:antler?.148+.045*knot:.23+.052*knot)*(light<.16?.36:1)*(1-.22*u)*(1+.29*ripple);
        }
        const star=light>.942;
        let lum=star?197+98*sunlit:sheet?(light<.115?79:92+49*light)+sided*(74+61*sunlit)+21*(body-1)
          :light<.22?75:119+51*light+81*sunlit;
        // Sample transmitted light from a displaced point of the frozen,
        // opaque scene. Never feed the current spray back into the next frame.
        if(!spray&&!fast&&light<.4){
          const reach=Math.min(9,scale*radius*3.1);
          const px=x+s*reach|0,py=y+r*reach|0;
          if(px>=0&&py>=0&&px<W&&py<H){
            const i=py*W+px;
            if(depth[i]<=q)lum=.32*lum+.68*under[i*4+1];
          }
        }
        if(channel){
          alpha*=1.15;
          lum=.77*lum+49;
        }
        if(f.clockWater&&!sheet){
          // The pale west wall needs dark refracted streaks, too. Hold
          // only the specular cores near white and keep the mist translucent.
          alpha*=spray?1.16:crown?1.93*body:f.outlet&&radius*scale>1.55?.93:1.67;
          if(spray)lum=108+.66*lum;
          else if(crown){
            const veil=.5+.5*waveTable[(ix+5.6*(tick-u*flightPhase)+u*3200)&2047];
            lum=star?281:light<.15?61+.18*lum:74+17*veil+.63*lum;
          }else lum=star?305:light<.18?67+.12*lum:113+.65*lum;
        }
        const bright=Math.min(.96,alpha*(star?1.3+1.84*sunlit:.82+.18*sunlit));
        const front=q*(1+q*(spray?.12:.048));
        if(star&&!spray&&!sheet&&!fast){
          // Project a short shutter interval along the actual parabola.
          // Split the highlight so a faster bead doesn't emit more light.
          const exposure=.0029*speed*q;
          let vx=exposure*(fx*(bx+2*u*gx)-(x-cx)*(bz+2*u*gz));
          let vy=exposure*(fy*(by+2*u*gy)-(y-cy)*(bz+2*u*gz));
          const clamp=Math.max(1,Math.abs(vx)*.72,Math.abs(vy)*.72);
          vx/=clamp;vy/=clamp;
          drop(x-vx,y-vy,front,bright*.28,lum);
          drop(x,y,front,bright*.52,lum);
          drop(x+vx,y+vy,front,bright*.28,lum);
        }else drop(x,y,front,bright,lum);
        if(!sheet&&!spray&&scale*radius*radiusScale[l]>1.3&&light>.52&&!fast){
          const w=Math.min(1.75,.36*scale*radius*radiusScale[l]);
          drop(x+w,y-w*.3,front,bright*.56,lum+10);
          drop(x-w,y+w*.6,front,bright*.37,lum-23);
        }
        if(spray&&!channel&&j%17===0&&!fast){
          mist(x,y,front,Math.min(8,1.35+scale*.095),sheet?151+60*lit:219);
        }
        if(sheet&&!spray){
          const h=Math.min(1.09,scale*radius*.72)*(.56+.66*u);
          drop(x+.11*r,y+h,front,bright*.71,lum-8);
          drop(x+.11*r,y-h,front,bright*.54,lum-15);
          if(!fast&&u>.48&&scale*radius>1.9){
            drop(x+.18*r,y+2*h,front,bright*.44,lum-11);
            drop(x+.23*r,y+3*h,front,bright*.28,lum-11);
          }
        }
      }
    }
  }
  function animate(seconds,moving=false){
    clock=seconds;
    if(!frame||(!jets.length&&!pondCount)||moving||(seconds>=lastPaint&&seconds-lastPaint<1/28))return;
    lastPaint=seconds;
    sparkle(seconds);
    ctx.putImageData(frame,0,0);
  }

  const baseWidth=canvas.width||960,baseHeight=canvas.height||540;
  let lastScene=null,lastFlows,lastCount=-1,lastFast;
  const lastView=new T.Matrix4(),lastProjection=new T.Matrix4();
  let previous33=new Set(),nextSlice=0
  function* passes(moving,glide,staged){
    if(staged)nextSlice=performance.now()+45
    fast=!!moving;
    const w=canvas.clientWidth||baseWidth,h=canvas.clientHeight||baseHeight;
    const edge=study?(fast?448:980):fast?(glide&&!compact?936:w<h?552:630):(w<h?920:Math.min(canvas.ownerDocument?1350:1600,Math.max(w,960)));
    const ratio=Math.min((economy22?Math.min(edge,fast?490:reduce32?764:930):edge)/Math.max(w,h),1.6);
    const width=Math.max(1,Math.round(w*ratio)),height=Math.max(1,Math.round(h*ratio));
    if(!frame||frame.width!==width||frame.height!==height){
      lastScene=null;
      if(canvas.width!==width)canvas.width=width;
      if(canvas.height!==height)canvas.height=height;
      frame=ctx.createImageData(width,height);
      rgba=frame.data;rgba.fill(255);
      screenDepth=new Float32Array(width*height);lightBuffer=new Uint16Array(width*height);
    }
    scene.updateMatrixWorld();camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const meshes=[],visible=[];
    // Focus the existing atlas for a nearby inspection. Both its capacity
    // and its allocation count stay fixed. Invalidate when its centre changes.
    const zone=study?0:zone20(camera.position)
    if(!study){
      const [X,Y,Z,width]=getFlows().anchor26||(scene.userData.light29?[scene.userData.light29.x,2,scene.userData.light29.z,Math.max(20,1.14*Math.max(scene.userData.light29.W,scene.userData.light29.D))]:scene.userData.nearCourt35?[Math.round(camera.position.x/12)*12,1,Math.round(camera.position.z/12)*12,60]:null)||[Math.round(camera.position.x/36)*36,0,Math.round(camera.position.z/36)*36,136]
      scale=mapW/width
      mapCX=mapW*.5-(east.x*X+east.z*Z)*scale
      mapCY=mapH*.5-(up.x*X+up.y*Y+up.z*Z)*scale
    }
    let hash=527+zone+(Math.floor(mapCX)*38977+Math.floor(mapCY));
    scene.traverseVisible(m=>{
      if(!m.isMesh||!m.geometry?.attributes?.position||m.material?.visible===false||
         (m.material?.isShaderMaterial&&!m.userData.softColor))return;
      meshes.push(m);
      hash=Math.imul(hash^m.id,16777619);
      hash=Math.imul(hash^m.geometry.id,16777619);
      if(m.frustumCulled===false||frustum.intersectsObject(m))visible.push(m);
    });
    // A fixed viewpoint can be held for many frames in the guided tour.
    // Reuse the opaque pass while the camera, meshes and emitters are fixed.
    const flows=getFlows()||[];
    if(lastScene===hash&&lastFast===fast&&flows===lastFlows&&lastCount===flows.length&&
        lastView.equals(camera.matrixWorldInverse)&&lastProjection.equals(camera.projectionMatrix)&&
        visible.every(m=>{
          const prior=cache.get(m),a=m.geometry.attributes;
          return prior&&prior.mat===m.material&&prior.soft===m.userData.softColor&&
            prior.ver===a.position.version&&prior.cv===(a.color?.version||0)&&prior.world.equals(m.matrixWorld);
        })){
      sparkle(clock);ctx.putImageData(frame,0,0);return;
    }
    if(reduce32){
      // The scene itself holds distant rooms alive. Retire only their derived
      // CPU lighting/UV cache, retaining geometry, ray hits and evidence.
      const hot33=new Set(visible)
      for(const m of previous33)if(!hot33.has(m))cache.delete(m)
      previous33=hot33
    }
    shadow=yield* sunlight(meshes,hash,staged);
    if(staged)yield '绘制首帧'
    W=width;H=height;depth=screenDepth;depth.fill(0);
    if(!panorama&&sky)panorama=pixels(sky,compact?2048:4096);
    const p=camera.projectionMatrix.elements;
    near=Math.max(.012,camera.near);far=camera.far;
    cx=W/2*(1-p[8])-.5;cy=H/2*(1+p[9])-.5;
    fx=W*.5*p[0];fy=-H*.5*p[5];
    // Reject hidden leaves and the ground with depth before sampling textures.
    pondCount=0;surfaces.length=0;parkPlane=0;
    if(!wet||wet.length!==W*H){wet=new Uint8Array(W*H);pond=new Uint32Array(W*H);}
    else wet.fill(0);
    visible.sort((a,b)=>((a.userData.softColor?3:a.material.alphaTest>0?2:a.material.userData?.metres?1:0)
      -(b.userData.softColor?3:b.material.alphaTest>0?2:b.material.userData?.metres?1:0)));
    for(const m of visible){
      project(m);
      if(staged&&performance.now()>nextSlice){yield '绘制首帧';nextSlice=performance.now()+45}
    }
    if(staged)yield '合成水面与喷泉'
    composite();softenEdges();droplets(flows);sparkle(clock);ctx.putImageData(frame,0,0);
    lastScene=hash;lastFast=fast;lastFlows=flows;lastCount=flows.length;
    lastView.copy(camera.matrixWorldInverse);lastProjection.copy(camera.projectionMatrix);
  }
  function draw(moving=false,glide=false){passes(moving,glide,false).next()}
  draw.first=async pulse=>{
    for(const label of passes(false,false,true))await pulse(label)
  }
  draw.animate=animate;
  draw.usage=usage
  draw.rebase=()=>{
    usage.rebases++;lastScene=null
    const pair=shadowCache.values().next().value
    shadowCache.clear()
    if(pair)shadowCache.set(null,pair)
  }
  draw.forgetHidden=()=>{
    previous33.clear();cache=new WeakMap();lastScene=null;lastFlows=null
    if(economy22||capacity>120000){
      images=new WeakMap()
      if(capacity>120000){X=Y=Q=R=G=B=U=V=Z=solar=flags=null;capacity=0}
    }
  }
  draw.cool34=()=>{
    draw.forgetHidden()
    shadowCache.clear();surfaces.length=0;images=new WeakMap()
    depth=screenDepth=lightBuffer=frame=rgba=under=pond=wet=levels=mirrorSource=waveData=micros=null
    shadow=panorama=canopy=shoreline=highlights=tempGlow=null
    X=Y=Q=R=G=B=U=V=Z=solar=flags=null;capacity=0
  }
  draw.dispose=(release=null)=>{
    // The owner supplies this only on a final, non-BFCache pagehide.
    if(release){
      scene?.traverse(m=>{
        const item=cache.get(m)
        if(item)for(const v of [item.rgb,item.normals,item.uv,item.sunlit,item.pos])release(v)
        const source=m.material?.map?.image
        if(source)for(const l of images.get(source)||[])release(l.p)
      })
      for(const v of [X,Y,Q,R,G,B,U,V,Z,solar,flags,depth,screenDepth,lightBuffer,shadow,canopy,under,pond,wet])release(v)
    }
    previous33.clear();cache=new WeakMap();images=new WeakMap();shadowCache.clear();surfaces.length=0
    depth=screenDepth=lightBuffer=frame=rgba=under=pond=wet=levels=mirrorSource=waveData=micros=null
    shadow=panorama=canopy=shoreline=highlights=tempGlow=lastFlows=lastScene=null
    X=Y=Q=R=G=B=U=V=Z=solar=flags=null;capacity=0
    if(canvas){canvas.width=1;canvas.height=1}
    scene=camera=sky=getFlows=canvas=null
  }
  return draw;
}
