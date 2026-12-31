// 西洋楼 · V24 复原态喷泉接回 V25 轻量网格。坐标为模型局部系。
// 曲线、落差和粒径为原有展示参数，不能作为历史压力、口径或水量。
// 沿用原 westwork/scenes.mjs 同组输入，模型坐标来源：
// period(true, assets, {stag,hound}).flows 中 0–18、328–329，
// buildHai(assets,false,true,true).heads 中子鼠至亥猪。石盆前沿绕过叠饰，其余沿用原式。
// 不重复构建动物和建筑，不改兽首。海晏堂用旧版 show(-1) 齐喷示意。
import * as T from 'three'
import {rand} from './kit.js'
import {hyDrops} from './hypool.js'
const { sin, cos, PI, sqrt, hypot } = Math
const tau = 2 * PI
// SI in model space. Rise, aperture, pressure variation and the fraction
// entrained into spray are demonstration inputs, not period measurements.
const g=9.81
const flightTime=h=>sqrt(8*h/g)
const source=([,b,h],id)=>({b,id,flight:flightTime(h)})
// Pair the two towers into vec4 uniforms (60 slots instead of 120).
// Each row of 11 jets is ordered in its own nozzle coordinate system.
function towerContacts(flows){
  const towers=[[],[]]
  for (const [id,f] of flows.entries()){
    const [a,b]=f
    if(Math.abs(a[0])<18||b[1]>.5)continue
    towers[+(a[0]>0)].push(source(f,id))
  }
  if(towers.some(t=>t.length!==60))throw Error('unexpected tower nozzle layout')
  const pairs=towers[0].map((_,i)=>new T.Vector4())
  function update(t){
    for(let j=0;j<2;j++)for(let i=0;i<60;i++){
      const {b,id,flight}=towers[j][i],age=flight-t
      pairs[i].setComponent(j*2,b[0]+.088*pressure(age+.381,id+7.7))
      pairs[i].setComponent(j*2+1,b[2]+.074*pressure(age,id))
    }
  }
  update(0)
  return {pairs,update}
}
const sun = new T.Vector3(-53,69,45).normalize().applyAxisAngle(new T.Vector3(0,1,0),-6.34*PI/180)

// A small periodic spectrum. Red/green are signed slopes, blue stores
// low-frequency height, and alpha breaks up the thin edges of foam.
function ripples(seed) {
  const n = 128, data = new Uint8ClampedArray(n*n*4)
  const waves = Array.from({length:21}, (_,i) => {
    const a = seed()*tau, length = 2+i*1.47
    return [Math.round(length*cos(a)), Math.round(length*sin(a)), seed()*tau, 1/(1+i*.13)]
  })
  for(let y=0; y<n; y++) for(let x=0; x<n; x++){
    let a=0,b=0,c=0
    for (const [u,v,h,w] of waves) {
      const angle = (x*u+y*v)*tau/n+h
      const d = sin(angle)*w/Math.sqrt(u*u+v*v)
      a+=d*u; b+=d*v; c+=w*cos(angle)
    }
    const j=4*(y*n+x)
    data[j]=128+a*38; data[j+1]=128+b*38
    data[j+2]=128+c*30; data[j+3]=seed()*255
  }
  const tex = new T.DataTexture(new Uint8Array(data.buffer),n,n)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter; tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true; tex.needsUpdate=true
  return tex
}

function royal(){
 const prng=rand(330),flows=[
  [[-0.5809849878001139,4.445716537307739,10.259466065990313],[-1.69,0.58,13.09],1.5179280502449313,0.021],
  [[-0.7669198389697313,4.764633746932983,10.04411211511719],[-2.3666666666666663,0.58,11.476666666666667],1.7318192699858206,0.021],
  [[-0.9327850553417928,4.870077787231445,9.836445354029983],[-3.043333333333333,0.58,9.863333333333333],1.7877406452869073,0.021],
  [[-1.100667122484029,4.761774959396362,9.610177968569728],[-3.7199999999999998,0.58,8.25],1.6342783215910077,0.021],
  [[-2.1503346894864075,2.336575228794082,6.958774033351509],[-0.125,2.31,9.161999999999999],0.32,0.024],
  [[-4.0150024197078364,2.1753076717625563,7.6569077835493395],[-0.125,2.5,9.256],0.40800000000000003,0.024],
  [[-3.1204758221323594,2.315176423141299,9.32144528061388],[-0.125,2.31,9.35],0.496,0.024],
  [[-4.064124004243619,2.2471134646303654,11.263763143832417],[-0.125,2.5,9.443999999999999],0.32,0.024],
  [[-2.3701615949607966,2.286154592192368,12.286389583833683],[-0.125,2.31,9.538],0.40800000000000003,0.024],
  [[0.513710971803898,4.4542183502426145,10.24676083454674],[1.69,0.58,13.09],1.6020719497550688,0.021],
  [[0.71849458281687,4.767136586021424,10.073948468107778],[2.3666666666666663,0.58,11.476666666666667],1.7772824129158848,0.021],
  [[0.8955563182964962,4.8759906614532476,9.838241773762569],[3.043333333333333,0.58,9.863333333333333],1.752724427691023,0.021],
  [[1.1330559288249353,4.753841893981933,9.645730710878547],[3.7199999999999998,0.58,8.25],1.5509764924412697,0.021],
  [[2.1503346894864075,2.274800671107835,6.958774033351509],[0.125,2.31,9.161999999999999],0.32,0.024],
  [[3.974969495794449,2.2552208386328614,7.720283819528273],[0.125,2.5,9.256],0.40800000000000003,0.024],
  [[3.221045263556302,2.2556890488673824,9.311257159112674],[0.125,2.31,9.35],0.496,0.024],
  [[3.9864386494386332,2.3369781571896335,11.184104203896739],[0.125,2.5,9.443999999999999],0.32,0.024],
  [[2.3969646919539374,2.162513968919518,12.354939887287841],[0.125,2.31,9.538],0.40800000000000003,0.024],
  [[0,6.35,1.54],[0,5.72,1.99],0.03,0.093]
 ]
 for(let i=0;i<7;i++){
   const r=.64+.34*i,h=5.72-.73*i
   for(let j=-13;j<=13;j++){let a=j/13*1.31;flows.push([[sin(a)*r,h,1.8+r*cos(a)],[sin(a)*(r+.25),i==6?.58:h-.76,1.8+(r+.25)*cos(a)],.068,.036+.014*prng()])}
 }
 for(let x of [-31,31]){
  for(let i=0;i<4;i++)for(let j=-5;j<=5;j++){
   let a=i*PI/2;let point=(len,h)=>[x+cos(a)*len+sin(a)*j*.324,h,20+sin(a)*len-cos(a)*j*.324]
   flows.push([point(2.01,3.55),point(6.1+.2*cos(j),.42),1+.13*cos(j),.032])
  }
  // One lotus outlet, rendered as 16 strands. The old 3 m reach clipped
  // diagonal tiers and the square plinth. Reach is illustrative, not surveyed.
  const reach=4.3
  for(let i=0;i<16;i++)flows.push([[x,10.65,20],[x+reach*cos(i*PI/8),.42,20+reach*sin(i*PI/8)],3.72,.032])
 }

 flows.push(...[
  [[-5.7474439,2.4449658000000003,9.35],[-0.18,2.72,9.35],0.57,0.028],
  [[5.7474439,2.4449658000000003,9.35],[0.18,2.72,9.35],0.57,0.028]
 ])
 return flows
}
// Model-only taper at the stone lip. No nozzle size inferred from photographs.
export const lipFactor39=u=>.42+.58*T.MathUtils.smoothstep(u,0,.105)
// Upper dish discharges into a small receiving basin, not an open pool.
// Keep lateral motion inside the central fan. Model controls only.
const receiver39={drift:.32,scatter:.17,rebound:.12,wind:.13}
const dishEdge39=.709,dishLevel39=2.978,landing39=1.00,arcDepth39=.21
const firstSpill39=12+1+25,lastSpill39=firstSpill39+39-1
function zodiac(){
 const scaleH=48/35,northFrame=([x,y,z])=>[-z*scaleH,y*scaleH,x*scaleH]
 const heads=[
  [[4.0713879455183095,2.6463798887976453,5.4786052536661325],[-2.3335930202995536,0.6582857142857143,0.7032584027321581],2.0022857142857142,0.04662857142857143],
  [[4.02475156727183,2.6050537928983735,-5.45523570505297],[-2.3335930202995536,0.6582857142857143,-0.7032584027321581],2.0022857142857142,0.04662857142857143],
  [[3.724114911793929,2.6406034285714286,6.5655225644241675],[-2.41772139319572,0.6582857142857143,0.803203131735738],2.1901714285714284,0.04662857142857143],
  [[3.7618817969477947,2.604626328879539,-6.582056858631703],[-2.41772139319572,0.6582857142857143,-0.803203131735738],2.1901714285714284,0.04662857142857143],
  [[3.355134404784866,2.6425728,7.570974593082663],[-2.5029857122410397,0.6582857142857143,0.8852220663958779],2.3780571428571426,0.04662857142857143],
  [[3.377124790575363,2.6770367999999998,-7.615386695252299],[-2.5029857122410397,0.6582857142857143,-0.8852220663958779],2.3780571428571426,0.04662857142857143],
  [[2.9964673940547453,2.600231314285714,8.670186208499308],[-2.5856613517338323,0.6582857142857143,0.9509623136241014],2.5659428571428573,0.04662857142857143],
  [[3.043567335771326,2.6287872,-8.677558579282667],[-2.5856613517338323,0.6582857142857143,-0.9509623136241014],2.5659428571428573,0.04662857142857143],
  [[2.744667130199051,2.634011835859763,9.839430714180637],[-2.663412322674957,0.6582857142857143,1.0028270072935697],2.7538285714285715,0.04662857142857143],
  [[2.7189928279923743,2.6691593142857144,-9.78790281833816],[-2.663412322674957,0.6582857142857143,-1.0028270072935697],2.7538285714285715,0.04662857142857143],
  [[2.3871487046975375,2.6287872,10.864265319244955],[-2.7350561641374815,0.6582857142857143,1.0433487912596446],2.9417142857142857,0.04662857142857143],
  [[2.3619970923141462,2.637649371428571,-10.854341646271804],[-2.7350561641374815,0.6582857142857143,-1.0433487912596446],2.9417142857142857,0.04662857142857143]
 ]
 // The court basin and the shell cascades have independent feed points.
 // Flow heights and filament counts are an illustration of the operation.
 const fixed=[]
 const emit=(a,b,r,h=(a[1]-b[1])/4)=>fixed.push([northFrame(a),northFrame(b),h*scaleH,r*scaleH])
 for(let i=0;i<12;i++){
   const t=2*PI*i/12,x=sin(t),z=cos(t),r=1.01+.082*sin(t*3)
   emit([x*.054,1.05,2.4+z*.054],[x*r,.48,2.4+z*r],.032,3.46+.112*sin(t*7))
 }
 emit([0,3.58,-3.51],[0,2.971,-3.1],.044,.195)
 for(let j=-12;j<=12;j++){
   const a=j/12*1.32,x=dishEdge39*sin(a),z=-3.04+dishEdge39*cos(a)
   emit([x,dishLevel39,z],[x*.95,1.801,z-.204*cos(a)],.021)
 }
 // V36 低沿中央改作叠扇，水帘从浮雕两侧出流。分束属推测生成。
 // Retain the same 39 slots so channel and clock indexing stays stable.
 for(let j=0;j<39;j++){
   const side=j<19?-1:1, t=j<19?(18-j)/18:(j-19)/19
   const x=side*(.535+.265*t), f=x/.8, z=-2.26-.26*f*f
   emit([x,1.82,z],[1.45*x,.48,-landing39-arcDepth39*f*f],.013)
 }
 const cascades=hyDrops()
 for(const [a,b,h,r] of cascades)emit(a,b,r,h)

 return {fixed,heads}
}

// 保留 water.js 落点、折射、泡沫及菲涅耳项。原反射相机假定场景原点，
// 放在全园会重复画园区并错位，改用旧版高处水盘的天空和石材半球。
// 存量水面材质上增加着色，顶点、碰撞、点选和阴影投射状态原样保留。
function animateBasin(o,flows,noise,west,meter){
 const level=west?.48*48/35:o.geometry.attributes.position.getY(0)
 const side=!west&&level<.5
 const mat={uniforms:{time:{value:0},normalSampler:{value:noise},sunDirection:{value:sun}}}
 const pool={userData:{}}
  const sources=flows.slice(0,18).map(source)
    .filter(({b})=>b[1]<.9)
  // The clock's mouth jets are independently visible. Keep a fixed shader
  // layout and park dormant impacts outside the water, including their wakes.
  if(meter)meter.heads.forEach(([a,b,h],slot)=>sources.push({
    b,id:250+Math.round(a[2]*2),flight:flightTime(h),slot
  }))
  const contacts=side?towerContacts(flows):null
  if(contacts)mat.uniforms.towerHits={value:contacts.pairs}
  const centreCount=sources.length
  // Feed only the terminal sill of each stair channel to the shared plane.
  // Raised bowls carry their own small wet surface far above that plane.
  meter?.fixed?.forEach(([,b,h],id)=>{
    if(id>=77&&Math.abs(b[1]-level)<.002)sources.push({b,id,flight:flightTime(h),landing:true})
  })
  const hits=sources.map(({b})=>new T.Vector2(b[0],b[2]))
  const hitCount=west?Math.max(1,sources.length):8
  while(hits.length<hitCount) hits.push(new T.Vector2(100,100))
  mat.uniforms.hits={value:hits.slice(0,hitCount)}
  if(west){mat.uniforms.levelWest={value:level};mat.uniforms.inspectWest={value:0}}
  pool.userData.updateSurface=t=>{
    mat.uniforms.time.value=t
    if(west){
      mat.uniforms.inspectWest.value=meter?.paused?1:0
      if(meter?.paused){for(const h of hits)h.set(100,100);return}
    }
    if(contacts){contacts.update(t);return}
    for(let i=0;i<sources.length;i++){
      const {b,id,flight,slot}=sources[i],birth=flight-t
      if(slot!==undefined&&meter?.chosen>=0&&meter.chosen!==slot){hits[i].set(100,100);continue}
      if(sources[i].landing){hits[i].set(b[0],b[2]);continue}
      
      hits[i].set(b[0]+.088*pressure(birth+.381,id+7.7),b[2]+.074*pressure(birth,id))
    }
  }

 const declarations=`
    varying vec3 poolPoint, poolRay;
    uniform float time;
    uniform vec3 sunDirection;
    uniform sampler2D normalSampler;
    uniform vec2 hits[${hitCount}];
    ${side?`uniform vec4 towerHits[60];
    vec2 towerHit(int index,float x){
      vec4 pair=towerHits[index];
      return x<0.?pair.xy:pair.zw;
    }`:''}
    ${west?'uniform float levelWest; uniform float inspectWest;':''}
    // Short capillary waves ride the longer, slower impact fronts.
    // Advance their phases continuously and damp them before aliasing.
    void impact(vec2 d,float phase,float gain,float spread,float pixel,
                inout vec2 slope,inout float froth){
      float r2=dot(d,d);
      if(r2>6.25)return;
      float r=sqrt(r2+.00003);
      float weight=gain*(1.-smoothstep(1.58,2.5,r))/(1.+3.3*r2);
      float delay=r*1.84-time;
      float front=delay*11.7+phase+.48*sin(phase+time*2.3-r*5.8);
      float pulse=.82+.18*sin(phase*3.1+delay*5.6);
      float wave=.118*cos(front)+.069*sin(1.44*front-delay*3.6)*(1.-smoothstep(.055,.134,pixel));
      slope+=d/r*weight*pulse*wave;
      float x=r/spread;
      float plume=exp(-x*x*.64);
      // Radial waves alter the reflected normal. Only entrained air in
      // the impact plume contributes white foam.
      froth+=gain*pulse*plume;
    }

    vec3 basinColor(float shadow){
      vec3 worldPosition=poolPoint;
      vec3 waterColor=vec3(.064,.258,.302);
      vec3 sunColor=vec3(1.,.94,.77);
      float atBank=1.;
      vec2 p=worldPosition.xz;
      vec3 eyeRay=poolRay;
      vec3 v=normalize(eyeRay);
      float footprint=clamp(length(fwidth(p))*.45,.0005,.45);
      vec4 a=texture2D(normalSampler,p*.114+time*vec2(.014,-.006));
      vec4 b=texture2D(normalSampler,p.yx*.283-time*vec2(.017,-.011));
      vec4 c=texture2D(normalSampler,p*.939+time*vec2(.031,.007));
      vec2 slope=(a.rg-.5)*.067+(b.gr-.5)*.053+(c.rg-.5)*.044;
      vec2 perturb=(a.rg-.5)*.184+(b.gr-.5)*.164+(c.bg-.5)*.073;
      float foam=0.;
      float bank=atBank;
      ${west?`
      // Convert the model surface back to the same units as hyPool.
      // Its local west axis maps to world -X and south to world +Z.
      float unit=levelWest/.48;
      bool upper=abs(worldPosition.y-levelWest)>.01;
      float radius=length(p-vec2(-2.4*unit,0.));
      bank=max(.001,min(.72,radius-.455*unit));
      if(inspectWest>.5){foam=0.;}else if(!upper){
        if(radius<4.3){
          vec2 radial=p-vec2(-2.4*unit,0.);
          vec2 axis=radial/max(.01,radius);
          for(int i=0;i<${centreCount};i++){
            vec2 offset=p-hits[i]+perturb;
            // The central spray spreads over the annulus. The mouth jets
            // carry momentum *toward* the centre, leaving shorter inner wakes.
            if(i<12)offset-=.39*(offset-axis*dot(axis,offset));
            else offset-=.29*axis*min(.0,dot(axis,offset));
            impact(offset,float(i)*2.4,i<12?.94:1.33,i<12?.215:.20,footprint,slope,foam);
          }
        }
        ${hitCount>centreCount?`
        else for(int i=${centreCount};i<${hitCount};i++){
          impact(p-hits[i]+perturb*.65,float(i)*1.72,.85,.122,footprint,slope,foam);
        }`:''}
        // The lower shell spills along a parabolic arc. Preserve the
        // full extent of its lip, including the rounded two ends.
        vec2 shore=p+perturb;
        float f=clamp(shore.y/(1.16*unit),-1.,1.);
        shore-=unit*vec2(${landing39.toFixed(2)}+${arcDepth39}*f*f,1.16*f);
        // No continuous line of foam in front of the central ornament.
        float curtain39=smoothstep(.49,.68,abs(f));
        impact(shore,9.32+f*2.5,1.19*curtain39,.213,footprint,slope,foam);
      }else{
        bank=.18;
        foam=.19+.17*b.b;
      }
      `:`
      ${side?`
        // Keep only three adjacent sources per outlet group in the shader.
        // Read their *actual* world-space contacts, including flight delay.
        vec2 t=p-vec2(sign(p.x)*31.,20.);
        float sector=floor(atan(t.y,t.x)*2.54647909+.5);
        bool alongX=abs(t.x)>abs(t.y);
        vec2 u=alongX?t:t.yx;
        int face=alongX?(u.x>0.?0:2):(u.x>0.?1:3);
        float jf=(alongX?-1.:1.)*sign(u.x)*u.y/.324;
        int col=int(clamp(floor(jf+.5),-5.,5.));
        for(int i=-1;i<=1;i++){
          int strand=int(mod(sector+float(i),16.));
          vec2 d=p-towerHit(44+strand,p.x);
          impact(d+perturb,float(strand)*1.9635,1.13,.197,footprint,slope,foam);
          int j=col+i;
          if(abs(j)<6){
            vec2 spot=towerHit(face*11+j+5,p.x);
            impact(p-spot+perturb,float(j)*2.1,1.,.131,footprint,slope,foam);
          }
        }
        bank=min(bank,max(.0,max(abs(t.x),abs(t.y))-2.56));
      `:`
        for(int i=0;i<8;i++){
          vec2 offset=p-hits[i]+perturb;
          vec2 path=normalize(hits[i]-vec2(0.,9.35));
          offset-=.22*path*max(0.,dot(path,offset));
          impact(offset,float(i)*3.672,1.1,.175,footprint,slope,foam);
        }
        vec2 lip=p-vec2(0.,1.8)+perturb;
        float radius=max(.01,length(lip));
        float arc=smoothstep(.19,.31,lip.y/radius);
        if(arc>0.)impact(lip*((radius-2.93)/radius),lip.x*.46,1.21*arc,.203,footprint,slope,foam);
        vec2 base=p-vec2(0.,9.35);
        float curb=length(base)-1.39;
        bank=min(bank,max(.0,curb));
        impact(base*(curb/max(.002,length(base))),base.x*2.,.40,.136,footprint,slope,foam);
        // Contact darkening at the five pairs of submerged stone plinths.
        vec2 row=vec2(abs(p.x),p.y);
        float edge=min(distance(row,vec2(2.91,6.04)),distance(row,vec2(5.04,7.26)));
        edge=min(edge,distance(row,vec2(4.34,9.35)));
        edge=min(edge,min(distance(row,vec2(5.09,11.70)),distance(row,vec2(3.12,13.18))));
        edge=min(edge,distance(vec2(abs(p.x),p.y),vec2(6.91,9.35)));
        bank=min(bank,max(0.,edge-.787));
      `}
      `}
      float live=1.-smoothstep(.055,.213,footprint);
      float edgeLift=1.-smoothstep(.0,.10,bank);
      // The surface rises a little against the stone. Its normal turns
      // towards the pool at the lip, breaking up straight reflection edges.
      vec2 inward=vec2(dFdx(bank),dFdy(bank));
      mat2 basis=mat2(dFdx(p),dFdy(p));
      vec2 edgeDir=basis*inward;
      slope+=.19*edgeLift*edgeDir/max(.0000001,length(edgeDir));
      slope*=.56+.44*live;
      slope+=(c.gr-.5)*min(.32,foam*.34);
      vec3 n=normalize(vec3(slope.x,1.,slope.y));
      // Follow the transmitted ray to a shallow stone bed. The physical
      // surface stays fixed, while the apparent joints move with the normal.
      float waterDepth=${west?'(upper?.082:levelWest-.038)':'(worldPosition.y-.038)'}*(.48+.52*smoothstep(.0,1.54,bank));
      vec3 trans=refract(-v,n,.75019);
      float travel=waterDepth/max(.18,-trans.y);
      vec2 bed=p+trans.xz*travel;
      vec4 bedTex=texture2D(normalSampler,bed*.191);
      // Backtrack the sun through the water. Two refracting layers advect
      // at different speeds and focus light across the bed and suspended silt.
      vec3 beam=refract(-sunDirection,vec3(0.,1.,0.),.75019);
      vec2 sunEntry=bed-beam.xz*waterDepth/max(.1,-beam.y);
      vec4 lens=texture2D(normalSampler,sunEntry*.139+time*vec2(.013,-.015));
      vec4 focus=texture2D(normalSampler,sunEntry*.264+time*vec2(.02,-.014)+(lens.gr-.5)*.071);
      vec2 joints=abs(fract(bed/vec2(.872,.54))-.5);
      float seam=1.-.26*smoothstep(.478,.5,max(joints.x,joints.y))*live;
      float caustic=pow(max(0.,1.-abs(focus.b-.54)*3.1),5.)*.58*live;
      vec3 retention=exp(-travel*vec3(4.22,2.87,3.28));
      vec3 stone=vec3(.211,.263,.192)*(.47+.50*bedTex.b+caustic)*seam;
      float shaft=smoothstep(.46,.93,lens.b+.36*(focus.g-.5));
      vec3 scatter=(1.-retention)*vec3(.021,.029,.022)*shaft;
      vec3 body=mix(waterColor*.31,stone,retention)*(.29+.71*shadow)+scatter*shadow;
      body*=.66+.34*smoothstep(.0,.42,bank);

      vec3 reflectedRay=reflect(-v,n);
      vec3 reflected=mix(vec3(.23,.201,.163),vec3(.51,.68,.88),
          smoothstep(.04,.59,reflectedRay.y))*(.70+.30*shadow);
      // Unpolarized Fresnel at an air-water boundary. At normal incidence
      // the reflected fraction is about 0.0204, at grazing it tends to one.
      float ci=clamp(dot(n,v),.001,1.);
      float ct=sqrt(1.-.5628*(1.-ci*ci));
      vec2 ratio=(vec2(ci,ct)-1.333*vec2(ct,ci))/(vec2(ci,ct)+1.333*vec2(ct,ci));
      float fresnel=dot(ratio,ratio)*.5;
      vec3 lit=mix(body,reflected*vec3(.85,.88,.86),fresnel)*(.66+.34*smoothstep(.0,.34,bank));
      float sparkle=clamp(dot(n,normalize(v+sunDirection)),0.,1.);
      lit+=sunColor*shadow*(5.1*pow(sparkle,490.)+.155*pow(sparkle,51.));
      // Small bubbles collect on impact fronts and in pockets near stone.
      vec4 bubbles=texture2D(normalSampler,p*1.87+perturb*.41+time*vec2(.038,.03));
      float raft=smoothstep(.35,.70,c.b+.48*(b.b-.5));
      // Fine bubbles linger in the soft boundaries of coarse rafts.
      float cells=smoothstep(.31,.67,bubbles.g+.23*(a.r-.5)+.09*sin(time*2.7+c.b*9.));
      float white=smoothstep(.09,1.21,foam*(.21+.61*raft+.54*c.b+.24*cells)+.12*(c.a-.5));
      float speck=smoothstep(.43,.71,bubbles.a)*min(1.,foam*1.7+edgeLift*.26);
      lit=mix(lit,vec3(.72,.79,.77)*(.47+.53*shadow),min(.9,white*.65+speck*.57));

      return lit;
    }`
 const m=o.material
 m.customProgramCacheKey=()=> 'basin26'+(west?'west':side?'side':'centre')
 m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,mat.uniforms)
   shader.vertexShader='varying vec3 poolPoint,poolRay;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      poolPoint=position;
      poolRay=(cameraPosition-(modelMatrix*vec4(position,1.)).xyz)*mat3(modelMatrix);`)
   shader.fragmentShader=declarations+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     outgoingLight=basinColor(clamp(dot(outgoingLight,vec3(.99,1.74,1.11)),.44,1.));
     #include <opaque_fragment>`)
 }
 m.needsUpdate=true
 return pool.userData.updateSurface
}
function pressure(birth,id){
  return .56*sin(birth*7.89+1.711*id)+.28*sin(13.11*birth-2.12*id)+.16*cos(23.61*birth+.736*id)
}

const output=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`
// Keep the pressure field in emission time. Knots and fragile necks travel
// with the water, rather than crawling along a stationary tube.
const current=`
  float pressure(float birth,float id){
    return .56*sin(birth*7.89+1.711*id)+.28*sin(13.11*birth-2.12*id)
         +.16*cos(23.61*birth+.736*id);
  }
  vec3 drift(float u,float birth,float id){
    float w=pressure(birth,id),side=pressure(birth+.381,id+7.7);
    // Horizontal launch error is constant in time for each parcel.
    // A quadratic displacement in Y would spuriously change gravity.
    return vec3(u*.088*side,0.,u*.074*w);
  }
`
function waterSkin(geometry,clock,noise,sheet,optics,west=false){
  const mat=new T.ShaderMaterial({
    transparent:true, depthWrite:false, side:sheet?T.DoubleSide:T.FrontSide,
    uniforms:{clock,noise:{value:noise},day:{value:sun},...optics.uniforms},
    defines:{VEIL:sheet?1:0,WEST:west?1:0},
    vertexShader:`
      uniform float clock;
      attribute vec4 course;
      varying vec3 norm,ray;
      varying vec4 flow;
      ${current}
      void main(){
        float u=course.x;
        float age=u*course.y-clock;
        float strand=course.z;
        float shake=sin(age*28.07+strand*8.)*.56+sin(age*47.31+strand*5.)*.30+cos(age*83.41-strand*7.)*.14;
        vec3 p=position;
        float bias=pressure(age,strand);
        #if VEIL == 1
          if(course.w< -1.5){
            // A hollow splash crown follows the live landing point. Water
            // leaves the pool in lobes that fall back as separate drops.
            float id=floor(strand/8.),az=strand-id*8.;
            float emission=course.y-clock+.15*u;
            float swirl=az*7.+emission*7.1;
            float lobe=.52+.24*sin(swirl)+.18*sin(az*13.-8.1*emission)+.06*shake;
            float lip=.029+.126*lobe;
            float radius=.048+u*(.101+.116*lobe);
            p+=drift(1.,emission,id);
            p.xz+=normal.xz*radius;
            p.y+=u*(2.-u)*lip;
            norm=normalize(vec3(-normal.x,1.21*u+.16,-normal.z));
            flow=vec4(2.+u,emission,az,lobe);
            ray=(cameraPosition-(modelMatrix*vec4(p,1.)).xyz)*mat3(modelMatrix);
            gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
            return;
          }
          if(course.w<0.){
            // Shallow moving surface between two adjacent overflow rims.
            p.y+=.003*shake;
            norm=normal;
            flow=vec4(-1.-u,clock,strand,shake);
            ray=(cameraPosition-(modelMatrix*vec4(p,1.)).xyz)*mat3(modelMatrix);
            gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
            return;
          }
          float rim=sin(strand*25.6+1.7*bias+.56*shake)+.58*sin(54.*strand-.72*shake);
          float scallop=.52*rim+.48*shake;
          float crest=sin(strand*8.7+1.71*age)+.58*sin(strand*14.1+age*3.8);
          p+=normal*(.002+.062*u)*scallop;
          p.xz+=normal.xz*(.041+.049*crest)*u;
          p.y+=.011*shake-.014*rim*u;
          norm=normalize(normal+vec3(normal.z*.39*rim,.28*shake,-normal.x*.39*rim));
        #else
          float id=floor(strand+.5);
          #if WEST == 1
            bool lip39=id>=${firstSpill39}.&&id<=${lastSpill39}.;
            float release39=smoothstep(.065,.16,u);
            p+=drift(u,age,id)*(lip39?release39:(id>12.5&&id<37.5?${receiver39.drift}:(id>76.5&&id<207.5?.21:1.)));
          #else
            p+=drift(u,age,id);
          #endif
          float ageScale=clamp(.006+smoothstep(.04,.95,u),0.,1.);
          float neck=clamp((.024+.74*ageScale)*shake+.10*bias,-.82,.71);
          #if WEST == 1
            if(lip39)neck*=release39;
            if(id>220.){
              // Emission time labels the travelling ripples. Smaller strands
              // diverge from the core only once outside the bronze muzzle.
              float k=floor((strand-id)*16.+.5);
              float a=age*116.+id*3.77+k*2.4;
              float rough=.62*sin(a)+.38*cos(1.73*a-2.4*k);
              float growth=smoothstep(.0,.13,u);
              float fade=smoothstep(.17,.66,u);
              float phase=k*2.4+id+age*38.;
              vec3 crossflow=vec3(sin(phase),.68*cos(1.43*phase),cos(phase));
              float reach=k<.5?.002:.026;
              p+=crossflow*(growth*.23+u)*reach;
              neck=clamp(.25*rough+.11*shake+growth*(.39*rough+.27*shake)-.49*fade,-.94,.69);
              // Subpixel coverage for the far bank. Cap the extra
              // silhouette to under a pixel on either side at 1080p.
              float lod=smoothstep(4.,24.,length((cameraPosition-(modelMatrix*vec4(p,1.)).xyz)*mat3(modelMatrix)));
              p+=normal*(lod*course.w*1.31);
              shake=rough;
            }
          #endif
          p+=normal*(course.w*neck);
          norm=normal;
        #endif
        ray=(cameraPosition-(modelMatrix*vec4(p,1.)).xyz)*mat3(modelMatrix);
        flow=vec4(u,age,strand,shake);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform sampler2D noise,sky;
      
      uniform vec3 day;
      varying vec3 norm,ray;
      varying vec4 flow;
      vec3 environment(vec3 d){
        float a=atan(d.z,d.x);
        vec2 uv=vec2(fract(a*.159155+.5),asin(clamp(d.y,-1.,1.))*.31831+.5);
        vec3 skyColor=texture2D(sky,uv).rgb;
        if(dot(skyColor,skyColor)<.0001)skyColor=vec3(.56,.74,.90);
        vec3 lower=mix(vec3(.057,.089,.074),vec3(.36,.31,.22),smoothstep(-1.,.13,d.y));
        return mix(lower,skyColor*1.12+vec3(.085,.10,.115),smoothstep(-.1,.23,d.y));
      }
      void main(){
        float u=flow.x;
        #if VEIL == 1
          if(u>1.5){
            float h=u-2.;
            vec4 beads=texture2D(noise,vec2(flow.z*.23,flow.y*.57));
            vec3 n=normalize(norm+(beads.rgb-.5)*1.15);
            vec3 v=normalize(ray);
            float glint=pow(clamp(abs(dot(n,normalize(day+v))),0.,1.),52.);
            float crest=smoothstep(.37*h+.14,.69*h+.37,beads.g+.36*(flow.w-.53));
            float opacity=crest*(.21+.25*beads.b+.6*glint)*(1.-.29*h);
            vec3 color=mix(vec3(.089,.139,.13),vec3(1.07,1.07,1.02),beads.r);
            gl_FragColor=vec4(color+vec3(2.6,2.24,1.75)*glint,opacity);
            ${output}
            return;
          }
          if(u<0.){
            float inset=-u-1.;
            vec2 q=vec2(flow.z*.35,inset*.51+flow.y*.14);
            vec4 churn=texture2D(noise,q);
            vec4 bubbles=texture2D(noise,vec2(flow.z*1.4-flow.y*.085,inset+.32*flow.y));
            vec3 v=normalize(ray);
            float front=sin(58.*inset+flow.y*12.+churn.r);
            vec2 slope=(churn.rg-.5)*.54+norm.xz*(.12*front+.07*flow.w);
            vec3 n=normalize(vec3(slope.x,1.,slope.y));
            vec3 view=reflect(-v,n);
            float sheen=pow(1.-clamp(dot(n,v),0.,1.),4.);
            float flash=pow(clamp(dot(day,view),0.,1.),72.);
            vec3 color=mix(vec3(.029,.055,.043),environment(view)*.65,.07+.83*sheen);
            float ridge=(inset-.097)*12.;
            float foam=exp(-ridge*ridge)*smoothstep(.26,.91,bubbles.b+churn.g*.39);
            color+=vec3(.59,.60,.58)*foam+vec3(2.4,2.15,1.83)*flash;
            gl_FragColor=vec4(color,.94);
            ${output}
            return;
          }
        #endif
        vec4 fine=texture2D(noise,vec2(flow.z*.638,flow.y*.972));
        vec4 grain=texture2D(noise,vec2(flow.z*.147,flow.y*.303));
        vec3 v=normalize(ray);
        vec3 n=normalize(norm+(fine.rgb-.5)*(.25+.75*u));
        if(dot(n,v)<0.)n=-n;
        float rim=1.-clamp(dot(n,v),0.,1.);
        float reflectance=.021+.979*pow(rim,5.);
        vec3 reflected=reflect(-v,n);
        vec3 transmitted=refract(-v,n,.75019);
        float beam=clamp(dot(n,normalize(day+v)),0.,1.);
        float light=clamp(.45+.32*n.y+.21*dot(day,n)+.10*flow.w,0.,1.);
        float glint=pow(beam,127.)*6.3+.15*pow(beam,19.);
        vec3 env=environment(reflected);
        vec3 tint=mix(vec3(.053,.066,.056),vec3(.43,.51,.56),smoothstep(-.38,.41,transmitted.y));
        vec3 color=mix(tint,env,.20+.76*reflectance);
        float flash=smoothstep(.689,.944,fine.b)*smoothstep(.40,.84,grain.g);
        color+=vec3(1.,.87,.65)*(glint+flash*1.43);
        #if VEIL == 1
          // Separate the water into thin, irregular webs. Large gaps last
          // longer than the minute disturbances that travel down a web.
          float streak=sin(flow.z*79.+grain.g*2.8+flow.w*.65);
          vec4 cords=texture2D(noise,vec2(flow.z*.291,flow.y*.067));
          // Flow concentrates into thick cords and thin transparent webs.
          // A falling sheet stretches as its vertical velocity increases.
          float column=texture2D(noise,vec2(flow.z*.187,flow.y*.022)).b;
          float lobeDrift=sin(flow.z*8.17-flow.y*1.02+grain.g);
          float density=cords.b*.34+grain.b*.18+fine.g*.12+column*.36+streak*.118+.126*lobeDrift;
          float film=smoothstep(.154+.29*u,.404+.25*u,density);
          float crown=(1.-smoothstep(.0,.115,u))*smoothstep(.21,.77,grain.g);
          float fizz=smoothstep(.63,1.,u)*smoothstep(.35,.72,fine.r);
          float facing=smoothstep(-.51,.41,dot(norm,day));
          float lobe=smoothstep(.44,.77,cords.r+.32*(fine.g-.5));
          float silver=lobe*(.08+.92*facing)*(.43+.67*light);
          float alpha=(.37+.23*reflectance+.18*light+.27*glint+.22*silver)*film+.053*crown;
          color*=.28+.71*facing;
          color+=vec3(1.,.94,.81)*silver*1.91+vec3(.47,.50,.48)*crown+vec3(.38,.42,.42)*fizz;
          float clarity=.51*(1.-.79*silver)*(1.-.36*fizz);
        #else
          float breakup=smoothstep(.13,.79,u+.185*(grain.g-.42));
          float film=smoothstep(-.14+.86*breakup,.42+.39*breakup,grain.b+.26*flow.w);
          float alpha=(.155+.23*reflectance+.094*light+.35*glint+.14*flash)*film;
          color+=vec3(.13,.14,.14)*breakup;
          float clarity=.71*(1.-.53*breakup);
          #if WEST == 1
            // Against the pale facade most contrast comes from alternating
            // sky reflection and darker facets facing the floor of the pool.
            float facet=smoothstep(.20,.72,reflectance+.35*fine.r+.25*grain.g);
            vec3 silver=mix(vec3(.063,.072,.066),vec3(1.28,1.31,1.29),facet);
            color=mix(color,silver,.72)+vec3(1.,.92,.79)*(glint+.86*flash);
            float stream=smoothstep(-.21+.58*breakup,.25+.49*breakup,grain.b+.22*flow.w);
            alpha=(.49+.16*reflectance+.35*glint+.23*flash)*stream;
            clarity=.28*(1.-.44*breakup);
            if(flow.z>220.){
              // Break up both the grazing outline and the cylinder's long
              // single reflection. Noise coordinates follow each parcel.
              vec2 cell=vec2(flow.z*5.4,flow.y*3.03);
              vec4 skin=texture2D(noise,cell+.064*norm.xz);
              float churn=skin.g+.41*flow.w+.58*(fine.b-.5);
              float detach=smoothstep(.004,.43,u);
              float ligament=smoothstep(.03+.55*detach,.49+.41*detach,churn);
              float facetLight=smoothstep(.33,.77,skin.b+.82*(grain.r-.5)+.39*flow.w);
              color=mix(vec3(.072,.088,.081),vec3(1.39,1.47,1.51),facetLight);
              color+=vec3(1.2,1.18,1.09)*(glint+.45*flash+.62*reflectance);
              alpha=(.27+.40*facetLight+.35*glint+.24*flash)*ligament;
              clarity=.13*(1.-detach);
            }
          #endif
        #endif
        // Expose the thin streams against a bright facade at park scale.
        // No change to nozzle width or the path through space.
        #if VEIL == 0
          float dist=smoothstep(4.,17.,length(ray));
          float glisten=smoothstep(.36,.78,.77*fine.b+.23*grain.r);
          color=mix(color,vec3(1.19,1.24,1.26),(.22+.60*glisten)*dist);
          alpha*=1.+dist*(.42+.78*glisten);
          #if WEST == 0
           alpha*=1.+dist*.65;
          #endif
        #endif
        gl_FragColor=vec4(color,clamp(alpha,0.,.91));
        ${output}
      }`
  })
  mat.forceSinglePass=true
  const obj=new T.Mesh(geometry,mat)
  obj.renderOrder=2
  obj.onBeforeRender=optics.capture
  return obj
}

function attr(g,name,data,n){g.setAttribute(name,new T.Float32BufferAttribute(data,n))}
function lattice(){
  const pos=[],norm=[],course=[],idx=[]
  function vertex(p,n,u,seconds,strand,r){pos.push(...p);norm.push(...n);course.push(u,seconds,strand,r)}
  function finish(){
    const g=new T.BufferGeometry()
    attr(g,'position',pos,3);attr(g,'normal',norm,3);attr(g,'course',course,4);g.setIndex(idx)
    return g
  }
  return {vertex,idx,pos,finish}
}

// The spray and the liquid cores sample the same launch pressure. Physical
// trajectories, a short projected shutter and a small number of mist puffs
// keep the breakup legible without a uniform white halo.
function droplets(points,clock,west=false){
  const g=new T.BufferGeometry()
  attr(g,'position',points.pos,3);attr(g,'endAt',points.end,3)
  attr(g,'timing',points.times,4);attr(g,'scatter',points.drift,4)
  attr(g,'outlet',points.ids,1)
  const height={value:800}
  const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{clock,height,day:{value:sun}},
    defines:{WEST:west?1:0},
    vertexShader:`
      uniform float clock,height;
      uniform vec3 day;
      attribute vec3 endAt;
      attribute vec4 timing,scatter;
      attribute float outlet;
      varying vec2 axis;
      varying vec4 tint;
      varying vec3 shape;
      ${current}
      void main(){
        float age=fract(clock*timing.x+timing.y);
        float birth=age/timing.x-clock;
        float lift=timing.z;
        float mode=scatter.w;
        float size=timing.w;
        float r=timing.y*2341.26;
        float pulse=sin(r+birth*5.84);
        float impulse=pressure(birth,outlet);
        vec3 delta=endAt-position;
        vec3 p=position+age*delta;
        p.y+=4.*lift*age*(1.-age);
        bool channel=false;
        #if WEST == 1
          channel=outlet>76.5&&outlet<207.5;
        #endif
        bool fall=${west?'outlet>12.5&&outlet<207.5':'outlet>18.5&&outlet<207.5'};
        float release=fall?.026:.094+.46*fract(r);
        #if WEST == 1
          if(outlet>220.)release=.004+.177*fract(r);
        #endif
        float spread=max(0.,(age-release)/(1.-release));
        vec3 velocity=delta+vec3(0.,4.*lift*(1.-2.*age),0.);
        if(mode<.5){
          vec3 parcel=scatter.xyz*(.94+.42*pulse);
          float a=pulse*.48;
          parcel.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*parcel.xz;
          // A parcel initially follows its parent jet. Once released the
          // divergent velocity and the projected shutter use the same units.
          float after=max(.0,age-release);
          float launch=1./(1.-release);
          #if WEST == 1
            if(outlet>220.){
              // Sample across the outlet instead of stacking all particles
              // on its centre. Shrink displacement before the pool.
              vec2 radial=vec2(cos(r),sin(r));
              float splash=step(.748,fract(r*3.9));
              float divergence=splash*.41*age;
              p.xz+=radial*(.008*(1.-age)+divergence);
              velocity.xz+=radial*(splash*.41-.008);
            }
          #endif
          if(channel)parcel*=.29;
          p+=parcel*after*launch;
          if(after>0.)velocity+=parcel*launch;
          vec3 driftV=fall?vec3(.031*pulse,.0,.041*impulse):drift(1.,birth,outlet);
          if(channel)driftV*=.21;
          p+=driftV*age;
          velocity+=driftV;
        }else{
          // An antler splash inherits the impact position at the instant
          // it was thrown, even after the jet has moved away.
          if(scatter.x>0.)p+=drift(1.,birth+scatter.x,outlet);
          vec2 radial=.079*vec2(impulse,pulse)*(channel?.21:1.);
          p.xz+=radial*age;
          velocity.xz+=radial;
          if(mode>1.5){
            float wind=1.;
            #if WEST == 1
              if(outlet>12.5&&outlet<37.5)wind=${receiver39.wind};
            #endif
            p.xz+=wind*age*age*vec2(-.29+.18*impulse,.09*pulse);
            p.y+=age*(.18+.083*impulse);
          }
        }
        velocity*=timing.x;
        vec4 eye=modelViewMatrix*vec4(p,1.);
        vec3 d=mat3(modelViewMatrix)*velocity;
        vec2 projected=d.xy+d.z*eye.xy/max(.05,-eye.z);
        float speed=length(projected);
        axis=speed>.0001?projected/speed:vec2(0.,1.);
        float px=.5*height*projectionMatrix[1][1]/max(.1,-eye.z);
        vec3 v=normalize((cameraPosition-(modelMatrix*vec4(p,1.)).xyz)*mat3(modelMatrix));
        vec3 halfRay=normalize(day+v);
        vec3 facet=normalize(vec3(cos(r+age*10.),sin(r*1.67+age*7.1),sin(r*.74+age*12.1)));
        float sunlit=clamp(.46+.42*dot(day,facet)+.12*dot(facet,v),0.,1.);
        float glint=pow(clamp(abs(dot(facet,halfRay)),0.,1.),27.);
        float forward=pow(max(0.,dot(day,-v)),2.);
        float env=mode<.5?smoothstep(.044,.33,age)*(.15+.85*smoothstep(.01,.46,spread))
                         :1.-smoothstep(.76,1.,age);
        if(fall&&mode<.5){
          float braid=sin(15.7*position.x+12.2*position.z+1.87*birth);
          env=smoothstep(.008,.27,age)*(.77+.21*impulse+.36*braid);
        }
        float sideLight=fall?smoothstep(-.56,.87,dot(day.xz,normalize(p.xz-vec2(0.,1.8)))):1.;
        #if WEST == 1
          sideLight=fall?.74:1.;
          if(!fall&&mode<.5)env=smoothstep(.02,.26,age)*(.53+.56*smoothstep(.01,.46,spread));
        #endif
        #if WEST == 1
          if(outlet>220.&&mode<.5){
            float farBank=smoothstep(4.,18.,length(eye.xyz));
            env=(.42+.51*smoothstep(.016,.25,age))*(.85+.89*farBank);
            size*=.82+.87*farBank;
          }
        #endif
        float width=size*px;
        float shutter=mix(.0058,.0118,fract(r*2.1));
        #if WEST == 1
          if(outlet>220.&&mode<.5)shutter*=.35;
        #endif
        float streak=clamp(speed*px*shutter,0.,14.);
        gl_PointSize=clamp(width+streak,1.28,18.);
        float stretch=max(1.,gl_PointSize/max(.91,width));
        float alpha=(.18+.36*sunlit+.55*glint+.13*forward)*env;
        // Preserve energy as a point spreads along the shutter path.
        alpha*=clamp(width*1.21,.43,1.)*inversesqrt(max(1.,.42*stretch));
        vec3 rgb=mix(vec3(.033,.047,.052),vec3(1.30,1.31,1.28),sunlit*sunlit);
        rgb+=vec3(4.2,3.4,2.6)*glint;
        if(fall){
          rgb*=.42+.96*sideLight;
          alpha*=.94+.78*sideLight;
        }
        #if WEST == 1
          if(mode<.5){
            bool crown=outlet<11.5;
            float braid=.5+.5*sin(r*2.19+birth*4.1+impulse*.73);
            alpha=min(.94,alpha*(crown?1.65+.73*braid:1.61));
            rgb+=vec3(.72,.75,.73)*smoothstep(.39,.72,sunlit);
            if(crown)rgb+=vec3(.22,.23,.23)*(.41+.59*braid);
          }else{
            rgb+=vec3(.55,.57,.55)*(.63+.37*sunlit);
            alpha*=1.37;
          }
        #endif
        if(mode>1.5){
          stretch=1.;
          gl_PointSize=clamp(width*(.56+1.16*age),1.,52.);
          alpha=(.021+.054*forward+.024*sideLight)*env*smoothstep(0.,.23,age);
          #if WEST == 1
            alpha*=1.71;
          #endif
          rgb=vec3(.69,.71,.69)*(.51+.67*sideLight);
        }
        tint=vec4(rgb,alpha);
        shape=vec3(stretch,mode,pulse);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 axis;
      varying vec4 tint;
      varying vec3 shape;
      void main(){
        vec2 uv=vec2(gl_PointCoord.x-.5,.5-gl_PointCoord.y)*2.;
        vec2 local=vec2(dot(uv,axis),dot(uv,vec2(-axis.y,axis.x))*shape.x);
        float d=dot(local,local);
        if(d>1.)discard;
        float coverage;
        vec3 color=tint.rgb;
        if(shape.y>1.5){
          float eddy=sin(uv.x*6.7+shape.z*2.1+sin(uv.y*7.3-shape.z));
          coverage=(1.-d)*(1.-d)*(.78+.22*eddy);
        }else{
          coverage=1.-smoothstep(.10,1.,d);
          float edge=length(local-vec2(.08,.21));
          color+=vec3(.37,.38,.36)*smoothstep(.57,.96,edge);
        }
        gl_FragColor=vec4(color,coverage*tint.a);
        ${output}
      }`
  })
  if(west)m.userData.receiver39=receiver39
  const obj=new T.Points(g,m), vp=new T.Vector4()
  obj.renderOrder=3;obj.frustumCulled=false
  obj.onBeforeRender=r=>{height.value=r.getCurrentViewport(vp).w}
  return obj
}

// One set of three draws per garden. Curves and their attachment points
// are independent of display budget. Low-end modes only reduce tessellation
// and droplets. Clock, seeds and launch directions stay in the old frame.
// Join the receiving water surfaces to each group of falling jets.
// Illustrative water only. The profile does not change the baked stone.
function rimFilm39(sheets,coarse){
 const unit=48/35
 function strip(n,profile,at){
  const w=profile.length
  for(let j=0;j<=n;j++)for(let k=0;k<w;k++){
   const [depth,y]=profile[k],i=sheets.pos.length/3
   const [x,z,nx,nz,phase]=at(j/n,depth)
   sheets.vertex([-z*unit,y*unit,x*unit],[-nz,0,nx],depth,.2,phase,-1)
   if(j&&k)sheets.idx.push(i-w-1,i-w,i,i,i-1,i-w-1)
  }
 }
 strip(coarse?24:48,[[.179,2.938],[.154,2.968],[.079,2.98],[0,dishLevel39]],(u,d)=>{
  const a=1.32*(2*u-1),r=dishEdge39-d
  return [r*sin(a),-3.04+r*cos(a),sin(a),cos(a),a*dishEdge39]
 })
 for(const side of [-1,1]){
  strip(coarse?12:24,[[.35,1.801],[.18,1.813],[.09,1.822],[0,1.82]],(u,d)=>{
   const x=side*(.535+.265*u)
   return [x,-2.26-.26*(x/.8)**2-d,0,1,x]
  })
 }
}
export function softRim39(){
 const strip=lattice()
 rimFilm39(strip,true)
 const obj=new T.Mesh(strip.finish(),new T.MeshBasicMaterial({color:0x629b9e,side:T.DoubleSide}))
 obj.userData.softColor='#629b9e'
 obj.raycast=()=>{}
 return obj
}
function emit26(s,coarse,small,tube,sheets,points){ 
  if(s.west&&s.flows.length>1)rimFilm39(sheets,coarse)
 const {flows}=s
  // An individual timepiece head is rendered in its own group. Give
  // each a stable nozzle id so that its instabilities do not repeat.
  const headId=s.west&&flows.length===1?250+Math.round(flows[0][0][2]*2):0

 const seed=rand(428+headId)
  let nozzle=0
  function drop(a,b,h,duration,size,x,y,z,mode){
    if(s.west&&!headId&&nozzle>=38&&nozzle<77){
      if(mode===0){x*=.51;y*=.51;z*=.51}
      else b=b.map((v,k)=>k===1?v:a[k]+.43*(v-a[k]))
    }
    if(s.west&&!headId&&nozzle>=13&&nozzle<38){
      if(mode===0){
        x*=receiver39.scatter;y*=receiver39.scatter;z*=receiver39.scatter
      }else{
        b=b.map((v,k)=>k===1?v:a[k]+receiver39.rebound*(v-a[k]))
      }
    }
    // Small launch-speed differences change flight time and apex together,
    // leaving gravity invariant. The mist has a separate buoyant motion.
    const scale=mode===0?.984+.032*seed():.94+.12*seed()
    points.ids.push(nozzle)
    points.pos.push(...a);points.end.push(...b)
    points.times.push(1/(duration*scale),seed(),h*scale*scale,size)
    points.drift.push(x,y,z,mode)
  }
  for(const [i,[A,B,h,r]] of flows.entries()){
    nozzle=i+headId
    const spill=!s.west&&i>=19&&i<208, beast=s.west?i<s.west:i<18||i>=328, dog=!s.west&&beast&&B[1]>1
    const antler=!s.west&&i<18&&!dog
    const d=B.map((v,j)=>v-A[j])
    let rise=h,seconds=flightTime(h)
    if(spill){
      // The lip is nearly horizontal. Fall distance grows as elapsed time
      // squared. Widen the film over the radius of the next receiving dish.
      const angle=Math.atan2(A[0],A[2]-1.8),radius=hypot(A[0],A[2]-1.8)
      const height=A[1]-B[1]+.017
      rise=height/4; seconds=sqrt(2*height/g)
      const rows=small?4:coarse?6:9, cols=coarse?2:4
      if((i-19)%27===0){
        // The next tier receives the previous sheet on an annular strip.
        const start=sheets.pos.length/3, segments=coarse?72:128
        for(let k=0;k<=segments;k++)for(let j=0;j<2;j++){
          const a=tau*(k/segments-.5),depth=j?.027:(i===19?radius-.003:.348)
          const r=radius-depth
          sheets.vertex([sin(a)*r,A[1]+.007,1.8+cos(a)*r],[sin(a),0,cos(a)],depth,.2,a*radius,-1)
          if(k&&j){
            const v=start+k*2+j
            sheets.idx.push(v-3,v-2,v,v,v-1,v-3)
          }
        }
      }
      const start=sheets.pos.length/3
      for(let k=0;k<=rows;k++)for(let j=0;j<=cols;j++){
        const t=k/rows, a=angle+(j/cols-.5)*(1.31/13)
        const span=radius+.25*t+.022*sin(37*a+2*t)+.014+.034*t*sin(a*16.21+radius*10.)
        const p=[sin(a)*span,A[1]+.017-height*t*t,1.8+cos(a)*span]
        const norm=new T.Vector3(sin(a)*t,.18,cos(a)*t).normalize()
        sheets.vertex(p,norm.toArray(),t,seconds,a*radius+Math.floor((i-19)/27)*1.7,r)
        if(k&&j){
          const n=start+k*(cols+1)+j,prev=n-cols-1
          sheets.idx.push(prev-1,prev,n,n, n-1,prev-1)
        }
      }
    } else {
      const a=new T.Vector3(...A),b=new T.Vector3(...B),dir=b.clone().sub(a)
      const side=new T.Vector3(-dir.z,0,dir.x).normalize()
      // The old visual envelope was rendered as one solid cylinder.
      // A narrower coherent core feeds several broken surface filaments.
      // These fractions are optical estimates, not bore measurements.
      const mouth=headId!==0
      const steps=mouth?(small?26:coarse?44:92):beast?(small?20:coarse?30:60):i===18?16:(small?11:coarse?16:30)
      const core=mouth?.236*r:r
      const initial=hypot(d[0],d[1]+4*rise,d[2])
      // Plateau-Rayleigh time scale for an inviscid jet. A dimensionless
      // multiplier controls the illustrative disturbance amplitude. The
      // field is bounded, because actual flow and turbulence are unknown.
      const capillary=sqrt(998*core**3/.072)
      const split=T.MathUtils.clamp(1.65*capillary/seconds,.18,.68)
      const filaments=mouth?(small?1:coarse?2:4):0
      for(let w=0;w<=filaments;w++){
       const sides=w?4:coarse?5:7, start=tube.pos.length/3
       for(let k=0;k<=steps;k++){
        // Keep a short first chord at the rolled lip even on low-memory devices.
        const lip=s.west&&!mouth&&i>=firstSpill39&&i<=lastSpill39
        const f=k/steps,u=mouth?f*(.23+.77*f):lip&&coarse?f*(.26+.74*f):f,cen=a.clone().lerp(b,u)
        cen.y+=4*rise*u*(1-u)
        const tangent=new T.Vector3(dir.x,dir.y+4*rise*(1-2*u),dir.z)
        // Continuity gives pi r² v = constant. Only the coherent core
        // contracts further as liquid is shed into independent parcels.
        const speed=Math.max(.01,tangent.length())
        const breakup=T.MathUtils.smoothstep(u,split,.99)
        const liquid=1-.81*breakup*breakup
        const radius=core*(lip?lipFactor39(u):1)*(w?.208:antler?.67:1)*sqrt(liquid*Math.min(2.2,initial/speed))
        const up=new T.Vector3().crossVectors(side,tangent.normalize())
        if(w){
          const a=w*tau/filaments
          cen.addScaledVector(side,.72*core*cos(a)).addScaledVector(up,.72*core*sin(a))
        }
        for(let j=0;j<sides;j++){
          const angle=j*tau/sides
          const n=side.clone().multiplyScalar(cos(angle)).addScaledVector(up,sin(angle))
          tube.vertex(cen.clone().addScaledVector(n,radius).toArray(),n.toArray(),u,seconds,nozzle+(mouth?w/16+.023*sin(angle):.04*sin(angle)),radius)
          if(k){
            const id=start+k*sides+j,next=start+k*sides+(j+1)%sides
            tube.idx.push(id-sides,id,next,id-sides,next,next-sides)
          }
        }
      }
     }
    }
    if(beast&&!dog){
      const start=sheets.pos.length/3,segments=coarse?24:48,rows=coarse?2:4
      for(let j=0;j<=segments;j++)for(let k=0;k<=rows;k++){
        const a=tau*j/segments
        sheets.vertex(B,[cos(a),0,sin(a)],k/rows,seconds,nozzle*8+a,-2)
        if(j&&k){
          const n=start+j*(rows+1)+k,prev=n-rows-1
          sheets.idx.push(prev-1,prev,n,n,n-1,prev-1)
        }
      }
    }
    const mult=small?.31:coarse?.50:1
    // Sample the whole width of each overflow segment, including its
    // receiving edge. A row of equidistant emitter centres looks like wires.
    const radius=spill?hypot(A[0],A[2]-1.8):0
    const mid=spill?Math.atan2(A[0],A[2]-1.8):0
    const randomLip=()=>mid+(seed()-.5)*(1.31/13)
    const lipPoint=(a,r,y)=>[sin(a)*r,y,1.8+cos(a)*r]
    const crown=s.west&&beast&&nozzle<12
    const total=(headId?1180:spill?45:dog?319:crown?762:beast?561:i===18?113:51)*mult
    for(let j=0;j<total;j++){
      const angle=seed()*tau
      const p=(.126+seed()**1.81)*(headId?.148:spill?.144:dog?.191:antler?.242:.33)
      const a=spill?randomLip():0
      const start=spill?lipPoint(a,radius,A[1]+.017):A
      let end=spill?lipPoint(a,radius+.25,B[1]):B
      if(crown){
        // A sector samples part of the umbrella. Keep the twelve centre
        // paths; let neighbouring fans of droplets overlap near the apex.
        const angle=(seed()-.5)*(tau/12)*1.10,cs=cos(angle),sn=sin(angle)
        end=[A[0]+d[0]*cs-d[2]*sn,B[1],A[2]+d[0]*sn+d[2]*cs]
      }
      const bead=(.009+(spill?.025:.020)*seed()**2)*(headId?.51:antler?.79:crown?2.03:s.west?1.62:1)
      drop(start,end,rise,seconds,bead,p*cos(angle),p*(seed()-.5),p*sin(angle),0)
    }
    if(spill){
      // Fast parcels skip the nearest lip and trail down the face of the
      // following bowl. Shared roots keep each little braid coherent.
      const tier=Math.floor((i-19)/27)
      if(tier<6&&seed()<.55){
        const origin=randomLip(),w=.006+seed()*.044
        const radius2=radius+.68-(tier===5?.093:.052)
        const y=tier===5?.582:A[1]-1.46
        const t=sqrt(2*(A[1]+.006-y)/g)
        const count=(22+seed()*34)*mult
        for(let j=0;j<count;j++){
          const a=origin+(seed()-.5)*w
          const start=lipPoint(a,radius,A[1]+.006)
          const end=lipPoint(a,radius2+seed()*.042,y)
          drop(start,end,g*t*t/8,t,.011+.021*seed(),.061*(seed()-.5),-.026,.039*seed(),0)
        }
      }
    }
    if(dog){
      // Runoff falls off the stone plinth toward the animal that supplied it.
      const azimuth=Math.atan2(A[2]-9.35,A[0])
      const angle=azimuth+.16*(seed()-.5)
      const skirt=.49+seed()*.27
      for(let j=0;j<85*mult;j++){
        // Water sheets off the stag's flank and falls onto the marble,
        // then emerges at the foot of the plinth as a separate trickle.
        const a=angle+(seed()-.5)*.21
        const start=[B[0]+.102*cos(a),B[1]-.04,B[2]+.095*sin(a)]
        const end=[skirt*cos(a),1.292,9.35+skirt*sin(a)]
        const t=sqrt(2*(start[1]-end[1])/g)
        drop(start,end,g*t*t/8,t,.008+seed()*.015,0,0,0,1)
      }
      for(let j=0;j<46*mult;j++){
        const a=azimuth+.39*(seed()-.5),out=1.46+.30*seed()
        const start=[1.226*cos(a),1.293,9.35+1.226*sin(a)]
        const end=[out*cos(a),.581,9.35+out*sin(a)]
        const t=sqrt(2*(start[1]-end[1])/g)
        drop(start,end,g*t*t/8,t,.011+seed()*.012,.0,.0,.0,1)
      }
    }
    // Dog jets strike the stag above the water line, sending water down
    // the flank. The other jets spray back up from the receiving surface.
    const channel=s.west&&i>=77
    const arrival=hypot(d[0],d[1]-4*rise,d[2])/seconds
    // Rebound cannot spend more kinetic energy than the incoming flow.
    // These fractions model dissipation; air entrainment is visual only.
    const energyHeight=arrival*arrival/(2*g)
    const drops=(channel?11:spill?16:dog?132:beast?196:21)*mult
    for(let j=0;j<drops;j++){
      const a=seed()*tau
      const mist=j%9===0
      const loft=(.014+seed()**2*(spill?.122:.32))*(dog?.29:channel?.14:1)
      const height=mist?loft:Math.min(loft,energyHeight*.17)
      const kick=seed()**1.56
      const rad=(.065+kick*(mist?.68:.53))*(spill?.58:channel?.22:1)
      const contact=spill?lipPoint(randomLip(),radius+.25,Math.max(.588,B[1]+.04)):crown?
        [B[0]-d[2]*(seed()-.5)*.44,B[1],B[2]+d[0]*(seed()-.5)*.44]:B
      const base=dog?1.285:contact[1]
      const fall=mist?1.3:(sqrt(2*height/g)+sqrt(2*(height+contact[1]-base)/g))
      const spread=mist?rad:Math.min(rad,fall*arrival*.28)
      const end=[contact[0]+spread*cos(a),base,contact[2]+spread*sin(a)]
      const incoming=(beast&&!dog||!s.west&&i>=208&&i<328)?seconds:0
      drop(contact,end,g*fall*fall/8*(mist?.065:1),fall,mist?(channel?.14:.28+seed()*.56):.012+seed()*.025,incoming,0,0,mist?2:1)
    }
  }

}
export function fountains26(i,group,{low=false,software=false,lite=false}={}){
 const west=i===0,small=!!(software||lite),coarse=small||low
 const stream=new T.Group(),clock={value:0},noise=ripples(rand(428))
 const tube=lattice(),sheets=lattice(),points={pos:[],end:[],times:[],drift:[],ids:[]}
 const meter=west?zodiac():null,flows=west?meter.fixed:royal()
 const ticks=[]
 group.traverse(o=>{
  if(o.isMesh && (west?o.userData.hai24==='西池水面':o.name==='主池与侧池水面')){
   ticks.push(animateBasin(o,west?flows.slice(0,12):flows,noise,west,meter))
  }
 })
 const shoot=(flows,west)=>emit26({flows,west},coarse,small,tube,sheets,points)
 shoot(flows,west?12:0)
 // Fixed sprays are one draw block. Append each outlet, recording ranges
 // so inactive streams and their detached droplets can be suppressed together.
 const draws=[]
 if(west)for(const h of meter.heads){
   const start=[tube.idx.length,points.pos.length/3,sheets.idx.length]
   shoot([h],1)
   draws.push([start,[tube.idx.length,points.pos.length/3,sheets.idx.length]])
 }
 const sky={value:null},optics={uniforms:{sky},capture(_,scene){if(scene.background?.isTexture)sky.value=scene.background}}
 const jet=waterSkin(tube.finish(),clock,noise,false,optics,west)
 // The texture is shared only inside this one group. freeBranch() disposes
 // geometry and materials, while uniform textures need an explicit release.
 jet.material.addEventListener('dispose',()=>{sky.value=null;noise.dispose()})
 stream.add(jet,droplets(points,clock,west),waterSkin(sheets.finish(),clock,noise,true,optics))
 stream.name=west?'海晏堂 · 齐喷示意':'大水法 · 喷泉示意'
 stream.userData.trajectories26=flows.length+(meter?.heads.length||0)
 for(const o of stream.children){o.raycast=()=>{};o.name=stream.name}
 group.add(stream)
 const tick=t=>{clock.value=t;for(const update of ticks)update(t)}
 if(west){
  let last=-3
  const buffers=stream.children.map(o=>o.geometry.index)
  const saved=buffers.map(b=>b?.array.slice())
  tick.select=(n)=>{
   if(n===last)return
   last=n;stream.visible=n!==-2
   meter.paused=n===-2;meter.chosen=n
   stream.children.forEach((o,k)=>{
    const g=o.geometry,b=buffers[k],all=saved[k]
    // Three.Points is unindexed. Give it a stable identity index.
    if(!b){
     const length=g.attributes.position.count
     const a=Uint32Array.from({length},(_,i)=>i)
     g.setIndex(new T.BufferAttribute(a,1));buffers[k]=g.index;saved[k]=a.slice()
    }
    const orig=saved[k],idx=buffers[k],start=draws[0][0][k]
    if(n<0){idx.array.set(orig);g.setDrawRange(0,orig.length)}
    else{
     const [from,to]=draws[n]
     idx.array.set(orig.subarray(from[k],to[k]),start)
     g.setDrawRange(0,start+to[k]-from[k])
    }
    idx.needsUpdate=true
   })
   tick(clock.value)
  }
 }
 tick(0)
 return tick
}

// V24 software rendering has a separate particle pass. Re-evaluate after
// moving the western group (including a floating-origin rebase), then cache
// this array for the static-view path in makeSoft. The garden uses yaw only.
export function softFlows26(i,group){
 if(i!==0&&i!==1)throw Error('未知的水庭编号')
 const west=i===0,h=west?zodiac():null
 // Keep the exact ordering expected by V24: active mouths, twelve crown
 // sectors, shell feed, two lips, and four stair runs. In droplets() channel
 // is derived from section>=77, it is not a second set of emitters.
 const local=west?[...h.heads,...h.fixed]:royal()
 group.updateWorldMatrix(true,false)
 const frame=group.matrixWorld,e=frame.elements
 const unit=Math.hypot(e[0],e[2]),vertical=e[5]
 const point=xyz=>new T.Vector3(...xyz).applyMatrix4(frame).toArray()
 const flows=local.map(([a,b,rise,r])=>[point(a),point(b),rise*vertical,r*unit])
 if(west){
  flows.hai=h.heads.length+13
  // The old pressure seed is tied to the local position of each mouth.
  flows.seeds26=h.heads.map(([a])=>250+Math.round(a[2]*2))
 }else{
  const [x,,z]=point([0,0,1.8]),[u,,v]=flows[181][1]
  flows.arc26=[x,z,e[0]/unit,e[2]/unit,Math.hypot(u-x,v-z)]
 }
 group.traverse(o=>{
  if(!o.isMesh)return
  if(west&&o.userData.hai24==='西池水面')o.userData.softColor='#477876'
  if(!west&&o.name==='主池与侧池水面')o.userData.softColor='#467e80'
 })
 return flows
}
