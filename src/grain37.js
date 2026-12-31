// Appearance study only. No column, crack, patina map or grain size is
// attributed to an original. Repeat the same field in plate and WebGL views.
import * as T from 'three'
const size=128
let bytes
export function tile37(){
 if(bytes)return bytes
 bytes=new Uint8Array(size*size*4)
 let seed=2166136283
 const hash=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
 const layer=()=>new Float32Array(Array.from({length:size*size},()=>hash()-.5))
 const a=layer(),b=layer()
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const k=y*size+x,j=k*4,at=(dx,dy)=>b[((y+dy)&127)*128+((x+dx)&127)]
  bytes[j]=Math.round(255*(.5+.71*a[k]+.29*b[k]))
  bytes[j+1]=Math.round(128+110*(at(0,1)-at(0,-1)))
  bytes[j+2]=Math.round(128+110*(at(1,0)-at(-1,0)))
  bytes[j+3]=255
 }
 return bytes
}
export function sample37(u,v){
 const x=u*128-.5,y=v*128-.5,i=Math.floor(x),j=Math.floor(y),dx=x-i,dy=y-j,A=tile37()
 const at=(i,j)=>A[4*((i&127)+128*(j&127))]
 return ((at(i,j)*(1-dx)+at(i+1,j)*dx)*(1-dy)+(at(i,j+1)*(1-dx)+at(i+1,j+1)*dx)*dy)/255-.5
}
export function grain37(){
 const t=new T.DataTexture(tile37(),size,size);t.wrapS=t.wrapT=T.RepeatWrapping
 t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
 return t
}
export function finish37(m,t){
 const prev=m.onBeforeCompile,id=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>id+'-grain37'
 m.onBeforeCompile=function(s,r){
  prev.call(this,s,r)
  s.uniforms.yStone37={value:t}
  s.vertexShader='varying vec3 vRock37;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRock37=position;')
  s.fragmentShader='varying vec3 vRock37; uniform sampler2D yStone37;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 v37=vec2(dot(vRock37,vec3(.86,.13,.57)),dot(vRock37,vec3(.27,.87,-.41)));
     vec3 grain37=texture2D(yStone37,3.61*v37).rgb-.5;
     float strata37=texture2D(yStone37,.064*v37).r-.5;
     float lobe37=texture2D(yStone37,.527*v37.yx+vec2(.16,.57)).r-.5;
     float near38=1.-smoothstep(.002,.013,max(fwidth(v37.x),fwidth(v37.y)));
     float limestone37=.066*strata37+.115*lobe37+.156*grain37.r*near38;
     diffuseColor.rgb*=vec3(1.+limestone37)+vec3(.018,.003,-.029)*strata37;
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 delta37=vec3(grain37.g,grain37.b,grain37.r)*(.056*near38);
    normal=normalize(normal+mat3(viewMatrix)*delta37);
  `)
 }
}
