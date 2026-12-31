import * as T from 'three'
import {seam16} from './shore16.js'
import {metre} from './imperialPlan.js'

// A visual falloff from the existing shoreline, not bathymetry. One shared
// 0.75 MiB channel, built on first map use. Exclude internal polygon seams.
export function banks39(water,ground){
 const w=1024,h=768,k=w/3200,r=5,data=new Uint8Array(w*h)
 for(const ring of water)for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length]
  if(seam16(a,b))continue
  const x=k*a[0]-.5,y=k*a[1]-.5,dx=k*(b[0]-a[0]),dy=k*(b[1]-a[1])
  const length=dx*dx+dy*dy
  if(!length)continue
  for(let v=Math.max(0,Math.ceil(Math.min(y,y+dy)-r));v<=Math.min(h-1,Math.max(y,y+dy)+r);v++){
   for(let u=Math.max(0,Math.ceil(Math.min(x,x+dx)-r));u<=Math.min(w-1,Math.max(x,x+dx)+r);u++){
    const t=Math.max(0,Math.min(1,((u-x)*dx+(v-y)*dy)/length))
    const d=Math.sqrt((u-x-t*dx)**2+(v-y-t*dy)**2)
    const j=v*w+u
    if(d<r)data[j]=Math.max(data[j],Math.round(255*(1-d/r)))
   }
  }
 }
 const texture=new T.DataTexture(data,w,h,T.RedFormat)
 texture.magFilter=texture.minFilter=T.LinearFilter
 texture.needsUpdate=true
 const previous=ground.onBeforeCompile,key=ground.customProgramCacheKey()
 ground.customProgramCacheKey=()=>key+'-aerial39'
 ground.onBeforeCompile=shader=>{
  previous(shader)
  shader.uniforms.banks39={value:texture}
  shader.vertexShader='varying vec2 land39;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   land39=(modelMatrix*vec4(position,1.)).xz;`)
  shader.fragmentShader='varying vec2 land39;\n'+field+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 base39=diffuseColor.rgb;
   #include <map_fragment>
   #ifdef USE_MAP
    float high39=smoothstep(9.,72.,cameraPosition.y);
    if(high39>0.){
     vec2 q=land39;
     float bank=shore39(q);
     vec3 broad=texture2D(map,mat2(.8,.6,-.6,.8)*q/233.).rgb;
     vec3 fine=texture2D(map,mat2(.35,-.94,.94,.35)*q/57.+broad.rg*.18).rgb;
     vec3 grass=base39*mix(broad,fine,.55);
     grass*=mix(vec3(.97,1.,.93),vec3(.54,.76,.62),smoothstep(.12,.94,bank));
     grass=mix(grass,vec3(.24,.198,.118),.55*smoothstep(.79,1.,bank));
     diffuseColor.rgb=mix(diffuseColor.rgb,grass,high39*.91);
    }
   #endif`)
 }
 ground.needsUpdate=true
 return texture
}
export const field=`
 uniform sampler2D banks39;
 float shore39(vec2 q){return texture2D(banks39,(q/${metre}+vec2(1550.,1100.))/vec2(3200.,2400.)).r;}
`
export const water39=`
 float high39=smoothstep(10.,72.,cameraPosition.y);
 if(high39>0.){
  float rim=shore39(wpos.xz);
  float drift=.5+.24*sin(.042*p.y+.028*p.x)+.18*sin(.083*p.x-.011*p.y);
  float glint=sin(p.y*2.38+drift*17.+.29*p.x+t*.41+sin(p.x*.48+p.y))*sin(.27*p.x+.94*p.y-t*.28);
  vec3 lake=mix(c*vec3(.65,.89,.98),vec3(.13,.31,.276),.74*drift+.16*glint*(1.-smoothstep(1.,4.,length(fwidth(waveOrigin)))));
  lake=mix(lake,vec3(.126,.24,.154),.64*rim);
  c=mix(c,lake*(1.-.46*smoothstep(.61,.96,rim)),high39);
 }
`
