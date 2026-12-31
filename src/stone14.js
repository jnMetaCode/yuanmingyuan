// Optical bounds for a tested white-marble sample, not a material map of the site.
// https://www.yuanmingyuanpark.cn/xs/ktsb/201012/t20101226_4171320.html
export const stoneIOR=(1.515+1.668)*.5
export const dryF0=((stoneIOR-1)/(stoneIOR+1))**2
// White Marble's published image width is 0.6 m. This is an imported analog,
// not a measured pitch of the veins on the surviving garden stones.
export const stonePitch=.6

// Each rectangular member has explicit hard edges and separate vertices on
// the six sides. Develop each side in local metres, before rotation or mirroring.
// Keep seams off the faces of curved carvings with a continuous oblique plane.
export function stoneFrame(o,metres){
 const e=o.matrixWorld.elements
 const u=e[12]*.163+e[13]*.599+e[14]*.731
 const v=e[12]*.857-e[13]*.771+e[14]*.269
 const phase=2*Math.PI*(u*.537+v*.243)
 const s=metres/stonePitch
 return {u:u-Math.floor(u),v:v-Math.floor(v),cs:Math.cos(phase)*s,sn:Math.sin(phase)*s,
  box:o.geometry.type==='BoxGeometry',
  x:Math.hypot(e[0],e[1],e[2]),y:Math.hypot(e[4],e[5],e[6]),z:Math.hypot(e[8],e[9],e[10])}
}
export function stoneUV(buf,j,a,i,p,f){
 let x,y
 if(f.box){
  const n=a.normal,v=a.position
  x=Math.abs(n.getX(i))>.5?v.getZ(i)*f.z:v.getX(i)*f.x
  y=Math.abs(n.getY(i))>.5?-v.getZ(i)*f.z:v.getY(i)*f.y
 }else{
  x=.8660254*p.x+.5*p.z
  y=.8660254*p.y+.25*p.x-.4330127*p.z
 }
 buf[2*j]=f.u+x*f.cs-y*f.sn
 buf[2*j+1]=f.v+y*f.cs+x*f.sn
}

// Two fixed rotations sample the same marble analogue. This breaks a
// straight repeat without inventing masonry joints, cracks, or hammer marks.
// Both taps have unit length. Roughness is a linear field, albedo is sRGB.
export function stoneShader(shader){
 const repeat=`
 vec2 mineralUV20(vec2 p){
  return p+vec2(.089*sin(.81*p.x+1.71*p.y)+.055*sin(1.31*p.x-1.17*p.y),
    .087*sin(1.16*p.x+.49*p.y)-.061*sin(.83*p.x-1.81*p.y));
 }
 vec2 stoneTurn(vec2 q){return vec2(.593*q.x-.576*q.y,.576*q.x+.593*q.y)+vec2(.417,.631);}
 float blend20(vec2 q){return .455+.19*sin(1.31*q.x+1.04*q.y)*cos(.72*q.x-1.09*q.y);}
 `
 shader.fragmentShader=repeat+shader.fragmentShader
 .replace('#include <map_fragment>',`
   #ifdef USE_MAP
    vec2 stoneUV20=mineralUV20(vMapUv); vec3 chipA=texture2D(map,stoneUV20).rgb;
    vec3 chipB=texture2D(map,stoneTurn(stoneUV20)).rgb;
    // Preserve the low-frequency mineral pattern. We do not infer depth from veins.
    vec3 stoneAlbedo=mix(chipA,chipB,blend20(stoneUV20));
    // Break up the uniform polish with a third, smaller mineral sample.
    // Fade it with the true pixel footprint to avoid glitter on distant columns.
    float resolution21=1.-smoothstep(.002,.012,max(fwidth(stoneUV20.x),fwidth(stoneUV20.y)));
    vec3 grain21=texture2D(map,3.74*stoneTurn(stoneUV20)+vec2(.31,.77)).rgb;
    vec3 surface21=clamp((grain21-vec3(.835))*.65,vec3(-.118),vec3(.083));
    diffuseColor.rgb*=mix(vec3(1.),stoneAlbedo*${this?.userData?.zodiacStone?'1.079':'1.081'},${this?.userData?.zodiacStone?'.54':'.70'})*(vec3(1.)+surface21*resolution21*${this?.userData?.zodiacStone?'.30':'.43'});
    ${this?.userData?.zodiacStone?'':`
    // Low-amplitude back-scatter. Protect sunlit detail in the albedo.
    float dim23=1.-smoothstep(.16,.87,dot(diffuseColor.rgb,vec3(.213,.715,.072)));
    diffuseColor.rgb*=vec3(1.)+vec3(.115,.14,.17)*dim23;
    `}
   #endif
 `)
 .replace('#include <roughnessmap_fragment>',`
   float roughnessFactor=roughness;
   vec4 texelRoughness=vec4(.82);
   #ifdef USE_ROUGHNESSMAP
     vec2 roughUV20=mineralUV20(vRoughnessMapUv);
     texelRoughness=mix(texture2D(roughnessMap,roughUV20),texture2D(roughnessMap,stoneTurn(roughUV20)),blend20(roughUV20));
     roughnessFactor*=clamp(.13+.88*texelRoughness.g,.57,.995);
   #endif
 `)
}
