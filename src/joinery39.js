// Local display treatment of the reconstructed members. The rail spacings are
// shared with woodHall's physical lattice, not a second historical pattern.
export const bars39={halfCount:2,first:1.39,step:.207,thickness:.027,margin:.109}
export function sash39(mesh,panes,detail,door,lights=[],screen=door){
 if(!panes.length&&!lights.length)return
 const {uv,position:p}=mesh.geometry.attributes
 const {halfCount,first,step,thickness,margin}=bars39
 const divisions=2*(halfCount+1)
 for(const {start,across,width,sill} of panes){
  // Both faces of the thin box use the same local grid, including the
  // leaves turned at the opening. Other wood UVs stay in their own range.
  const centre=(p.array[(start+2)*3+across]+p.array[(start+5)*3+across])*.5
  for(let i=start;i<start+24;i++){
   const x=(p.array[i*3+across]-centre)/(width-margin)
   uv.setXY(i,64+divisions*(x+.5),(p.getY(i)-sill-first)/step)
  }
 }
 // A separate UV band for fixed windows. The annex side lights run
 // along Z. Fractional offsets keep the thin panes behind the frame.
 for(const {start,x,y,side,dx,dy,cols,rows=0} of lights){
  for(let i=start;i<start+24;i++){
   const u=((side?p.getZ(i):p.getX(i))-x)/dx+cols*.5
   uv.setXY(i,80+u,(p.getY(i)-y)/dy+rows*.5)
  }
 }
 const m=mesh.material
 mesh.userData.lights39=lights.length
 mesh.userData.panes39=panes.length
 // Integrate the repeated rail across a pixel. At subpixel scales converge
 // to mean coverage instead of sparkling or dropping every rail at once.
 const old=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.onBeforeCompile=function(shader,r){
  old.call(this,shader,r)
  shader.uniforms.rail39={value:door}
  shader.uniforms.screen39={value:screen}
  shader.fragmentShader=`
   uniform vec3 rail39,screen39;
   vec2 grid39(vec2 x,vec2 w){
    vec2 u=x+.5*w;
    return floor(u)*w+min(fract(u),w);
   }
  `+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 cell39=vMapUv-vec2(64.,0.);
   vec2 px39=max(vec2(.001),fwidth(cell39));
   #include <map_fragment>
   if(cell39.x>-.5){
    // Paper is backlit only by the existing vertex lighting. Keep the
    // contact halo behind solid bars, and paint the bars only at low LOD.
    vec2 width39=vec2(.16,${thickness/step});
    vec2 halo39=width39+vec2(.25);
    vec2 a39=cell39-.5*px39,b39=cell39+.5*px39;
    vec2 soft39=(grid39(b39,halo39)-grid39(a39,halo39))/px39;
    bool window39=cell39.x>14.;
    float edge39=window39?1.:min(cell39.x,${divisions}.0-cell39.x);
    diffuseColor.rgb*=1.-.18*max(soft39.x,soft39.y)-.24*(1.-smoothstep(.0,.32,edge39));
    ${detail?'':`
    vec2 bars39=(grid39(b39,width39)-grid39(a39,width39))/px39;
    float fill39=1.-(1.-bars39.x)*(1.-bars39.y);
    diffuseColor.rgb=mix(diffuseColor.rgb,window39?screen39:rail39,clamp(fill39,0.,1.));`}
   }`)
 }
 m.customProgramCacheKey=()=>key+'-sash39-'+Number(detail)
 m.needsUpdate=true
}

// Estimate the sky masked by existing eaves. Return the light at open
// corners. No extra lights, surfaces, site positions or painted emblems.
const sat=x=>Math.max(0,Math.min(1,x))
export function eaves39(mesh,roof,spans){
 const {position:p,color:c,normal:n}=mesh.geometry.attributes
 for(let i=0;i<p.count;i++){
  const x=Math.abs(p.getX(i)),z=p.getZ(i),y=p.getY(i)
  let cover=0,valley=0
  for(const {half,centre,depth,height,rise} of spans){
   const dx=half-x,dz=depth-Math.abs(z-centre)
   const below=height-y
   if(below>-.1){
    const reach=Math.min(dx,dz)
    const sky=sat((reach+.12)/(Math.max(0,below)*1.24+.39))*(1-sat((reach-3.4)/1.9))
    cover=Math.max(cover,sky*sat(below*3+.3))
   }
   if(roof&&below<.11&&dx>0){
    // Adjacent rolls meet inside the building's footprint. Only shade
    // an edge shared with another roof, leaving outer drips untouched.
    const edge=sat(1-Math.abs(dz)/(.57*rise))
    if(edge>0&&spans.some(s=>s.centre!==centre&&x<s.half&&Math.abs(centre+Math.sign(z-centre)*depth-s.centre)<=s.depth+.02)){
     valley=Math.max(valley,edge*edge*sat(1+below/rise))
    }
   }
  }
  const shade=(roof?.52:.46)*cover*(1-.5*sat(-n.getY(i)))+.42*valley
  c.setXYZ(i,c.getX(i)*(1-shade),c.getY(i)*(1-.94*shade),c.getZ(i)*(1-.83*shade))
 }
 c.needsUpdate=true
}

// The UVs follow the parameter lines of each curved slope (including the
// hip returns). One existing grain repeat spans eight rolls. The apparent
// lap length is illustrative. No extra maps, draw calls or depth offsets.
export function courses39(mat,detail){
 const old=mat.onBeforeCompile,key=mat.customProgramCacheKey()
 mat.onBeforeCompile=function(shader,r){
  old.call(this,shader,r)
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 tile39=8.*vec2(-vMapUv.x-64.,vMapUv.y);
   vec2 fade39=1.-smoothstep(vec2(.17),vec2(.67),fwidth(tile39));
   if(tile39.x>=-.01){
    vec2 phase39=fract(tile39);
    float rib39=smoothstep(.04,.34,phase39.x)*(1.-smoothstep(.34,.89,phase39.x));
    float lap39=smoothstep(.0,.12,phase39.y)*(1.-smoothstep(.12,.3,phase39.y));
    float reveal39=smoothstep(.5,.91,phase39.y)*(1.-smoothstep(.91,1.,phase39.y));
    diffuseColor.rgb*=1.+fade39.x*${detail?'.27':'.54'}*(rib39-.425)
        +fade39.y*(.16*reveal39-.36*lap39);
   }`)
 }
 mat.customProgramCacheKey=()=>key+'-courses39-'+Number(detail)
 mat.needsUpdate=true
}
