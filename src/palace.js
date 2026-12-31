import {glazed} from './glaze15.js'
import {eastBays,hallSpan,hallDepth} from './planUnits.js'
// 遠瀛觀 · speculative reconstruction, local metres above the terrace.
// The ornaments and furnishing designs are original interpretations. The
// film's separate study shot is a palette reference, not a floor-plan source.
import * as T from 'three';
import {box,cyl,ball as round,beam,mesh,torus} from './kit.js';
const PI=Math.PI, TAU=PI*2, {cos,sin,abs,pow}=Math;
const walnut='#573225', lacquer='#642f20', ink='#322120', brass='#b68a45',
  brasslit='#deb460', china='#efead1', cream='#e8dbc2', white='#f5e8ce',
  umber='#a18d72', griege='#baa88f', stone='#d8cbb3', slate='#454949',
  darkjade='#1e4947', lightjade='#38726e', gilt='#bf813b', marble='#d5b997',
  lime='#bec0a8', tarnish='#786a58', verdigris='#3b776c';
const cache={};
// Small studs, leaves and petals use a single shared, smooth icosahedron.
// Its twenty facets are enough at the size of the applied metalwork.
function ball(g,m,x,y,z,w,h,d,n=10){
  if(n>6||Math.max(w,h,d)>.27)return round(g,m,x,y,z,w,h,d,n);
  if(!cache.beadGeometry){
    const points=new T.IcosahedronGeometry(1,0).attributes.position;
    const map=new Map(),positions=[],faces=[];
    for(let i=0;i<points.count;i++){
      const p=[points.getX(i),points.getY(i),points.getZ(i)],id=p.join(',');
      if(!map.has(id)){map.set(id,map.size);positions.push(...p)}
      faces.push(map.get(id));
    }
    const b=new T.BufferGeometry();
    b.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    b.setAttribute('normal',b.attributes.position.clone());b.setIndex(faces);
    cache.beadGeometry=b;
  }
  const geo=cache.beadGeometry;
  const bead=mesh(g,m,geo,x,y,z);bead.scale.set(w,h,d);
  return bead;
}
function print(key,size,base,draw,rx=1,ry=1,lit=0) {
  if(cache[key])return cache[key];
  if(typeof document==='undefined')return base;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  const c=canvas.getContext('2d'); if(!c)return base;
  c.fillStyle=base;c.fillRect(0,0,size,size);c.scale(size/512,size/512);
  draw(c);
  // A fine deterministic grain breaks up the flat fields of silk, lacquer
  // and mineral pigment. Keep the luminous rice-paper windows smooth.
  if(key!=='rice paper'&&c.getImageData&&c.putImageData){
    const img=c.getImageData(0,0,size,size),p=img.data;
    const strength=key==='amber'||key==='teal'?13:17;
    let seed=24401;
    for(let i=0;i<p.length;i+=4){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const v=(seed/4294967296-.5)*strength;
      p[i]+=v;p[i+1]+=v;p[i+2]+=v;
    }
    c.putImageData(img,0,0);
  }
  const t=new T.CanvasTexture(canvas);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  return cache[key]=new T.MeshStandardMaterial({map:t,roughness:.79,emissive:0xffffff,emissiveMap:t,emissiveIntensity:lit});
}
function petals(c,x,y,r,n=8,turn=0) {
  c.save();c.translate(x,y);c.rotate(turn);c.beginPath();
  for(let i=0;i<n;i++){
    c.moveTo(.08*r,0);
    c.bezierCurveTo(.5*r,-1.6*r/n,.83*r,-1.7*r/n,r,0);
    c.bezierCurveTo(.83*r,1.7*r/n,.5*r,1.6*r/n,.08*r,0);
    c.rotate(TAU/n);
  }
  c.stroke(); c.beginPath();c.arc(0,0,r*.075,0,TAU);c.stroke();c.restore();
}
function inkLine(c,x1,y1,x2,y2){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function decorations(){
  const wall=print('damask',512,'#e5c79a',c=>{
    c.strokeStyle='#99591d55';c.lineWidth=1.7;
    for(let i=-1;i<=4;i++)for(let j=-1;j<=4;j++){
      let x=128*i+64*(j%2),y=128*j;
      petals(c,x,y,37,8);petals(c,x,y,20,8,PI/8);
      for(const s of [-1,1]){
        c.beginPath();c.moveTo(x,y-61);c.bezierCurveTo(x+s*25,y-32,x+s*50,y-50,x+s*50,y);
        c.bezierCurveTo(x+s*50,y+50,x+s*25,y+32,x,y+61); c.stroke();
      }
    }
  },2.1,1.7,.15);
  const tapestry=print('tapestry',1024,'#842e24',c=>{
    for(let i=0;i<2;i++){
      c.strokeStyle=i?'#dfa957':'#382930';c.lineWidth=i?4:15;
      for(const n of [15,52])c.strokeRect(n,n,512-2*n,512-2*n);
    }
    c.lineWidth=1.1;
    for(let i=0;i<4;i++){
      c.strokeStyle='#ecc979';
      for(let j=0;j<15;j++)petals(c,39+j*28.9,33,11,8,.2);
      petals(c,102,102,37,12);petals(c,102,102,24,7);
      c.strokeStyle='#edc06c83';for(let j=0;j<9;j++)petals(c,135+30*j,73,10,5,.3);
      c.translate(512,0);c.rotate(PI/2);
    }
    for(let i=0;i<3;i++){c.lineWidth=i===1?5:2;c.strokeStyle=['#e3b557','#28333b','#e8c483'][i];c.beginPath();c.arc(256,256,139-i*7,0,TAU);c.stroke()}
    c.strokeStyle='#e2ad62';c.lineWidth=2;petals(c,256,256,121,16);petals(c,256,256,93,16,PI/16);petals(c,256,256,47,8);
    c.lineWidth=1.4;for(let i=0;i<16;i++)petals(c,256+cos(i*PI/8+PI/16)*109,256+sin(i*PI/8+PI/16)*109,10,6);
  },1,1,.15);
  const mist=print('ink mountains',1024,'#eee0bd',c=>{
    c.fillStyle='#b65e34';c.beginPath();c.arc(313,91,28,0,TAU);c.fill();
    for(let n=0;n<6;n++){
      const h=167+n*54;
      c.beginPath();c.moveTo(0,512);
      for(let i=0;i<=512;i+=2){
        c.lineTo(i,h-63*cos(.012*i+1.57*n)-27*sin(.028*i+5*n)-15*cos(.063*i-6*n)-5*sin(.21*i)-5*sin(.47*i+7*n));
      }
      c.lineTo(512,512);c.closePath();
      let grad=c.createLinearGradient(0,h-60,0,h+90);
      grad.addColorStop(0,'rgba(49,71,63,'+(.23+n*.115)+')');grad.addColorStop(1,'#e7d4ad');
      c.fillStyle=grad;c.fill();
    }
    c.strokeStyle='#343528';c.lineWidth=2;
    for(let i=0;i<24;i++){
      const x=2+i*5.8,h=45+23*sin(i*.4)+12*sin(i*11)-i*.83,y=432+32*sin(i*.29-2);
      inkLine(c,x,y,x,y-h);
      for(let j=1;j<7;j++)inkLine(c,x-j*1.5,y-h+j*4,x+j*1.5,y-h+j*4-4);
    }
    c.fillStyle='#a1452f';c.fillRect(48,54,13,18);c.fillRect(48,78,13,14);
    c.strokeStyle='#764a29';c.lineWidth=6;c.strokeRect(4,4,504,504);
  },1,1,.22);
  const window=print('rice paper',256,'#fcf1d5',c=>{
    let grad=c.createLinearGradient(0,0,0,512);
    grad.addColorStop(0,'#cbbe9b');grad.addColorStop(.45,'#fbf0cf');grad.addColorStop(1,'#b8b39b');c.fillStyle=grad;c.fillRect(0,0,512,512);
    paperShade(c);c.lineWidth=8;c.strokeStyle='#5e3820';c.strokeRect(24,24,464,464);
    for(let i=0;i<4;i++){
      c.strokeRect(63,63,65,65);inkLine(c,94,24,94,242);inkLine(c,24,94,242,94);
      c.translate(512,0);c.rotate(PI/2);
    }
    c.lineWidth=16;c.strokeRect(0,0,512,512);
  },2,2,.55);
  const paving=parterre();
  const vault=print('vault',512,'#285750',c=>{
    for(const t of [3,25,40]){c.strokeStyle='#dfaf5f';c.lineWidth=t===25?11:4;c.strokeRect(t,t,512-2*t,512-2*t)}
    c.strokeStyle='#d3ad65';c.lineWidth=4;petals(c,256,256,146,12);petals(c,256,256,88,12,PI/12);
    for(let j=0;j<4;j++){petals(c,106,106,44,8);c.translate(512,0);c.rotate(PI/2)}
  },8,10,.32);
  const amber=tileCourses('#bc885b','#efc58d','amber');
  const teal=tileCourses('#244854','#547673','teal');
  return {wall,tapestry,mist,window,paving,vault,amber,teal};
}
function group(g,x=0,y=0,z=0,ry=0){let G=new T.Group();G.position.set(x,y,z);G.rotation.y=ry;g.add(G);return G}
// Raised arc and hollow reveals. All curves use shallow solids to catch sun.
function arc(g,m,x,y,z,r,w,depth,a=0,b=PI,n=20){
  const s=new T.Shape();s.absarc(0,0,r,a,b,false);
  if(r>w)s.absarc(0,0,r-w,b,a,true);else s.lineTo(0,0);
  s.closePath(); const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:Math.ceil(n/2)});
  mesh(g,m,geo,x,y,z);
}
// A carved acanthus leaf is swept across a gently curling stem. The raised
// centre rib and the flutes either side are part of the stone surface.
function leaf(g,m,pts,w,h,steps=11){
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  const data=[],faces=[],uv=[];
  const profile=[0,.56,.72,.45,.84,1,.84,.45,.72,.56,0];
  for(let j=0;j<=steps;j++){
    const t=j/steps,c=path.getPoint(t),v=path.getTangent(t);
    const depth=pow(Math.max(0,sin(PI*t)),.48),wide=w*(.045+.955*depth)*(.73+.47*t);
    for(let k=0;k<11;k++){
      const side=(k/5-1)*wide;
      data.push(c.x+side*v.y,c.y-side*v.x,c.z+depth*profile[k]*h);
      uv.push(k*.1,t);
      if(j===steps||k===10)continue;
      const a=j*11+k;
      faces.push(a,a+1,a+11,a+1,a+12,a+11);
    }
  }
  const geo=new T.BufferGeometry();geo.setIndex(faces);
  geo.setAttribute('position',new T.Float32BufferAttribute(data,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();mesh(g,m,geo);
}
function scroll(g,m,points,r=.04,n=14){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  mesh(g,m,new T.TubeGeometry(curve,n,r,6,false));
}
// Carved stone lattice. The main oculus uses eight pointed lobes. The two
// pavilion roses have a simpler radial fan with a hollow central boss.
// 琉璃门窗套与壁饰有实物依据。下列青绿、蜜黄釉色及其在
// 远瀛观百锦窗、正门券拱上的具体位置是本次视觉推定。
function insetGlaze(honey=false){
  const key=honey?'malt glaze':'celadon glaze';
  return cache[key]??=new T.MeshStandardMaterial({
    color:honey?'#c28d4e':'#43857b',metalness:.09,roughness:.27
  });
}
function rose(g,x,y,z,r,fine=true){
  const o=group(g,x,y,z);o.scale.setScalar(r);
  if(fine)o.name='远瀛观 · 百锦窗圆心'
  mesh(o,windowGlass(),new T.CircleGeometry(1,56),0,0,.002);
  for(const [radius,w,depth,m] of [[1,.062,.054,'#846852'],[.932,.018,.068,umber],[1.082,.067,.062,cream],[1.168,.025,.094,stone]]){
    torus(o,m,0,0,depth,radius,w,0,0,0,fine?60:36);
  }
  if(!fine){
    torus(o,cream,0,0,.112,.273,.039,0,0,0,22);
    torus(o,griege,0,0,.089,.683,.024,0,0,0,28);
    for(let j=0;j<12;j++){
      const lobe=group(o);lobe.rotation.z=j*PI/6;
      scroll(lobe,stone,[[0,.274,.099],[-.157,.548,.124],[-.16,.779,.122],[0,.914,.122],[.16,.779,.122],[.157,.548,.124],[0,.274,.099]],.029,10);
    }
    return;
  }
  torus(o,insetGlaze(),0,0,.11,1.004,.029,0,0,0,64);
  torus(o,cream,0,0,.105,.187,.021,0,0,0,24);
  for(let j=0;j<8;j++){
    const lobe=group(o);lobe.rotation.z=j*PI*.25;
    for(let s of [-1,1]){
      const pts=[[0,.128],[.112,.293],[.072,.34],[.185,.492],[.092,.538],[.136,.647],[0,.846]];
      for(let k=1;k<pts.length;k++){
        const [a,b]=pts[k-1],[u,v]=pts[k];
        beam(lobe,cream,[s*a,b,.111],[s*u,v,.111],.026,6);
      }
      scroll(lobe,stone,[[s*.071,.772,.101],[s*.227,.82,.105],[s*.263,.715,.106],[s*.224,.619,.106],[s*.188,.67,.129]],.023,9);
      leaf(lobe,cream,[[0,.339,.066],[s*.078,.432,.087],[0,.603,.08]],.051,.043,6);
    }
    const ray=group(lobe);ray.rotation.z=PI/8;
    scroll(ray,cream,[[0,.266,.082],[-.107,.48,.079],[0,.648,.094],[.107,.48,.079],[0,.266,.082]],.025,8);
    beam(ray,stone,[0,.659,.099],[0,.883,.099],.022,6);
    round(ray,insetGlaze(true),0,.845,.106,.048,.05,.045,8);
    leaf(lobe,white,[[0,0,.118],[0,.113,.123],[0,.255,.126]],.051,.046,7);
  }
  round(o,insetGlaze(true),0,0,.147,.073,.073,.061,10);
}
function fan(g,x,y,z,r=1,m=white) {
  const G=group(g,x,y,z);G.scale.setScalar(r);
  for(let i=-4;i<=4;i++){
    const a=i*.29;
    const shell=ball(G,m,.42*sin(a),.44*cos(a),.035*abs(i),.13,.49-.035*abs(i),.13,6);shell.rotation.z=-a;
  }
  ball(G,cream,0,.03,.08,.22,.13,.17,8)
}
function cartouche(g,x,y,z,r,ornament=ball){
  let o=group(g,x,y,z);o.scale.setScalar(r);
  box(o,stone,0,0,0,1.2,1.2,.14,0,0,PI/4);
  for(let i=0;i<8;i++){let a=i*TAU/8;let leaf=ornament(o,white,.37*cos(a),.37*sin(a),.12,.27,.085,.09,6);leaf.rotation.z=a}
  ball(o,brass,0,0,.17,.145,.145,.115,7);
}
function volute(g,x,y,z,r,s=1,m=cream){
  const points=[];
  for(let i=0;i<=24;i++){let a=-PI*.5+i*PI/13,rr=r*(1-i/28);points.push(new T.Vector3(x+rr*cos(a)*s,y+rr*sin(a),z))}
  mesh(g,m,new T.TubeGeometry(new T.CatmullRomCurve3(points),14,r*.165,4,false));
  ball(g,stone,x,y,z,.19*r,.19*r,.2*r,6)
}
function pier(g,x,z,scale=1){
  const G=group(g,x,0,z);G.scale.set(scale,1,scale);
  for(let [y,w,h,m] of [[.1,1.18,.2,stone],[.26,1.04,.13,white],[.62,.92,.64,cream],[.98,1.05,.08,white],[1.1,.99,.16,stone],[3.16,.78,4,cream],[5.12,.96,.12,stone],[5.25,1.08,.14,white],[5.55,1.19,.17,cream],[5.68,1.34,.1,white]]){
    box(G,m,0,y,0,w,h,w*.72);
  }
  for(let i=-2;i<=2;i++)box(G,i%2===0?stone:griege,i*.121,3.16,.283,.046,3.85,.02);
  for(const s of [-1,1])volute(G,s*.4,5.4,.41,.18,s);
  fan(G,0,5.19,.38,.42);cartouche(G,0,.63,.34,.36);
}
function cornice(g,x,z,w,d,y=6.08){
  for(const [dy,dw,h,m] of [[-.44,.17,.1,white],[-.32,.16,.16,stone],[-.16,.25,.13,cream],[-.03,.38,.12,griege],[.07,.45,.09,white],[.17,.27,.10,cream]])box(g,m,x,y+dy,z,w+dw*2,h,d+dw*2);
  let n=Math.floor(w/.29);
  for(let i=0;i<n;i++)box(g,cream,x+(i-(n-1)*.5)*w/n,y-.28,z+d/2+.23,.125,.25,.14);
}
// The deep masonry jamb stops behind the wood framing. On the two flanks
// the backing wall also carries the wallpaper on the other side.
function arcadeWall(g,x,z,width,height,aperture,depth=.35,headRadius=aperture*.5){
  const r=aperture/2,base=3.69,w=width/2;
  const cut=new T.Shape();
  cut.moveTo(-w,0);cut.lineTo(-r,0);cut.lineTo(-r,base);
  cut.absellipse(0,base,r,headRadius*.707,PI,0,true,0);
  cut.lineTo(r,0);cut.lineTo(w,0);cut.lineTo(w,height);cut.lineTo(-w,height);cut.closePath();
  mesh(g,stone,new T.ExtrudeGeometry(cut,{depth:depth-.08,bevelEnabled:false,curveSegments:14}),x,0,z-depth+.08);
  box(g,griege,x,height/2,z-depth+.04,width,height,.08);
}
// Old glass has uneven silvering. A low-contrast painted reflection retains
// the tree line in the software renderer as well as on the WebGL surface.
function windowGlass(){
  const m=print('old glass',512,'#45575a',c=>{
    const sky=c.createLinearGradient(0,0,0,512);
    for(const [n,color] of [[0,'#343d40'],[.23,'#617078'],[.51,'#798589'],[.63,'#555b56'],[.74,'#49504b'],[1,'#343433']])sky.addColorStop(n,color);
    c.fillStyle=sky;c.fillRect(0,0,512,512);
    let seed=78423;
    const R=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
    // Diffuse reflected clouds, then distant layered tree silhouettes.
    for(let i=0;i<110;i++){
      const x=R()*600-40,y=81+R()*187;
      c.fillStyle='rgba(223,218,208,'+(R()*.075)+')';
      c.beginPath();c.ellipse(x,y,R()*110,R()*24,-.14,0,TAU);c.fill();
    }
    for(let layer=0;layer<3;layer++){
      c.fillStyle=['#2f3e37a4','#293932b6','#252e2dbb'][layer];c.beginPath();c.moveTo(0,500);
      for(let x=0;x<514;x+=2){
        c.lineTo(x,288+45*layer+32*sin(x*.019+layer)+14*cos(x*.084)+R()*21);
      }
      c.lineTo(512,512);c.lineTo(0,512);c.fill();
    }
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){
      let x=64*i,y=64*j;c.fillStyle=R()>.36?'#1724261c':'#e1c39e1a';c.fillRect(x,y,64,64);
      c.fillStyle='#10171e50';c.fillRect(x,y,5,64);c.fillRect(x,y,64,8);
      c.fillStyle='#fff4d52a';c.fillRect(x+62,y+8,2,55);c.fillRect(x+5,y+61,58,2);
      if(R()>.67){
        c.save();c.beginPath();c.rect(x,y,64,64);c.clip();
        c.strokeStyle='#dbcab322';c.lineWidth=6+R()*17;inkLine(c,x+20,y+64,x+52+10*R(),y);c.restore();
      }
    }
    const rim=c.createRadialGradient(256,250,100,256,250,333);
    rim.addColorStop(0,'#251e1b00');rim.addColorStop(.68,'#140e0b30');rim.addColorStop(1,'#16100fc0');
    c.fillStyle=rim;c.fillRect(0,0,512,512);
  },1,1,.075);
  if(m.isMaterial){m.roughness=.22;m.metalness=.27;m.envMapIntensity=.55}
  return m;
}
function windowHead(g,r,base,z){
  const geo=new T.CircleGeometry(r,28,0,PI),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setY(i,(uv.getY(i)-.5)*1.44+.27);
  mesh(g,windowGlass(),geo,0,base,z);
}
function escutcheon(g,x,y,z,w){
  const aged=glaze('#967741',true);
  const G=group(g,x,y,z);G.scale.setScalar(w);
  cyl(G,aged,0,0,0,.114,.12,.032,12,PI/2);
  cyl(G,glaze('#594126',true),0,0,.02,.08,.082,.034,12,PI/2);
  ball(G,aged,0,0,.059,.039,.039,.062,6);
  torus(G,aged,0,-.068,.081,.072,.012,0,0,0,12);
}
function recess(g,r,base,z,closedDoor=false,window19=false){
  // Full-height grille over the raised south sill. No door hardware.
  if(window19){
    const win=group(g);win.name='远瀛观 · 南翼石券花窗'
    mesh(win,windowGlass(),new T.PlaneGeometry(2*r,base),0,base/2,z)
    for(let sign of [-1,1]){
      box(win,walnut,sign*(r-.042),base/2,z+.066,.083,base,.15)
      box(win,cream,sign*(r-.063),base/2,z+.133,.038,base,.047)
    }
    for(let i=-3;i<=3;i++)box(win,i?'#564b3b':walnut,i*r/4,base/2,z+.083,i?.042:.106,base,.094)
    for(let i=1;i<8;i++)box(win,'#564b3b',0,i*base/8,z+.064,2*r,.043,.067)
    box(win,cream,0,.04,z+.182,2*r,.08,.52)
    return
  }
  const bronze=glaze('#8d795f',true),w=2*r,opening=base-1.82;
  mesh(g,windowGlass(),new T.PlaneGeometry(w,opening),0,base-opening*.5,z);
  for(let i=-3;i<=3;i++){
    const x=i*w/8;
    box(g,i===0?walnut:'#483c32',x,base-opening*.5,z+.049,i===0?.092:.043,opening,.085);
    box(g,bronze,x,base-opening*.5,z+.095,i===0?.037:.012,opening,.014);
  }
  for(let i=1;i<8;i++){
    const y=base-opening*i/8;
    box(g,'#574537',0,y,z+.034,w,.029,.049);
    box(g,bronze,0,y-.008,z+.062,w,.012,.009);
  }
  for(let s of [-1,1]){
    const x=s*r*.5;
    for(let [m,W,Z] of [[walnut,.994,.088],[bronze,.887,.121],['#724d36',.83,.139],[walnut,.747,.15]]){
      box(g,m,x,.995,z+Z,r*W,W*1.705,.068);
    }
    escutcheon(g,s*.178,1.239,z+.196,1);
    for(let j of [-1,1])box(g,lacquer,x+j*r*.304,.99,z+.205,.048,1.166,.053);
    box(g,walnut,s*(r-.042),base*.5,z+.077,.083,base,.15);
    box(g,bronze,s*(r-.056),base*.5,z+.16,.032,base,.038);
    for(let h of [.42,1.61])box(g,bronze,x,h,z+.191,r*.64,.019,.024);
  }
  box(g,walnut,0,1.83,z+.104,w,.132,.157);
  box(g,bronze,0,1.87,z+.187,w,.024,.027);
  if(closedDoor){
    // Recessed double doors. The door/window assignments are provisional.
    for(const sign of [-1,1]){
      box(g,walnut,sign*r*.5,.083,z+.14,r*.988,.155,.102)
      box(g,walnut,sign*.034,base*.5,z+.186,.068,base,.058)
      for(let y of [.21,1.784,3.589])box(g,walnut,sign*r*.5,y,z+.195,r-.074,.087,.066)
    }
    box(g,cream,0,.041,.04,w+.29,.082,.49)
    return
  }
  box(g,cream,0,.147,.04,w+.29,.271,.64);
  box(g,stone,0,.082,.054,w+.37,.097,.673);
}
// The old photograph shows a shallow archivolt with tight curls at its
// spring line. The precise relief and minor mouldings are interpretative.
function carvedHead(g,r,base,entry,scaleY){
  const root=group(g,0,base,.306);
  root.scale.setScalar(r/2);
  const rise=scaleY*2;
  const lintel=group(root);lintel.scale.y=scaleY;
  for(const [outer,width,depth,m] of [[2.433,.261,.101,stone],[2.513,.075,.126,cream],[2.326,.082,.159,white]]){
    arc(lintel,m,0,0,.007,outer,width,depth,0,PI,30);
  }
  // The garland sits in a carved scroll springing from each impost.
  for(let side of [-1,1]){
    const a=group(root);a.scale.x=side;
    for(let [h,w,d,m] of [[-.142,.29,.151,stone],[-.053,.344,.194,white],[.009,.386,.215,cream]]){
      box(a,m,2.08,h,.027,w,.074,d);
    }
    const cord=[[1.053,rise+.154,.117],[1.527,rise*.941,.133],[1.978,rise*.76,.184],[2.213,rise*.45,.176],[2.157,.162,.189],[1.987,.193,.191],[1.969,.314,.207],[2.069,.354,.217],[2.098,.269,.227]];
    scroll(a,cream,cord,.078,24);
    leaf(a,white,[[2.216,.224,.132],[2.162,.61,.116],[1.822,.991,.111],[1.632,1.173,.124]],.123,.116,12);
    leaf(a,stone,[[2.171,.299,.087],[2.255,.77,.08],[2.031,1.02,.105]],.106,.089,10);
    const stem=group(a,0,rise,0);
    scroll(stem,cream,[[.151,.391,.134],[.494,.582,.124],[.866,.549,.128],[1.167,.202,.124],[1.068,.023,.137],[.902,.031,.151],[.815,.156,.166],[.944,.251,.184],[.978,.168,.197]],.051,26);
    leaf(stem,white,[[.019,.418,.158],[.411,.758,.123],[.981,.623,.113],[1.172,.399,.144]],.182,.102,12);
    leaf(stem,cream,[[.156,.382,.149],[.437,.501,.246],[.817,.416,.198],[.838,.329,.177]],.124,.095,10);
    leaf(stem,white,[[.225,.458,.168],[.265,.916,.149],[.581,.897,.136],[.637,.79,.153]],.123,.107,10);
    if(entry){
      // Trailing leaves and drooping flowers on the outside of the moulding.
      scroll(stem,cream,[[.042,.246,.106],[.845,.107,.093],[1.387,.188,.114],[1.784,.043,.147],[1.953,-.241,.142],[1.927,-.564,.137]],.048,20);
      for(let j=0;j<4;j++){
        const x=1.27+j*.184,h=.135-.057*j*j;
        leaf(stem,j%2?white:cream,[[x,h,.095],[x+.016,h+.276,.135],[x+.202,h+.37,.11],[x+.308,h+.163,.137]],.118,.137,10);
        leaf(stem,cream,[[x,h,.114],[x-.066,h-.151,.194],[x+.028,h-.273,.132]],.116,.138,8);
      }
      box(a,cream,2.034,-1.968,.016,.111,3.713,.079);
      box(a,stone,2.057,-.264,.031,.186,.201,.133);
    }
  }
  // Pendant paired garlands flanking the stone archivolts. The engraving
  // supplies the silhouette; the individual petal cuts are conjectural.
  for(const hand of [-1,1]){
    const spray=group(root,0,0,.147);spray.scale.x=hand
    scroll(spray,cream,[[1.489,rise+.438,.011],[2.095,.832,.121],[2.477,.466,.12],[2.634,-.125,.121],[2.528,-.586,.114]],.053,18)
    for(let i=0;i<6;i++){
      const x=2.096+.519*sin(.193+i*.386),y=.957-.254*i
      leaf(spray,cream,[[x-.076,y+.152,.04],[x+.025,y+.077,.138],[x+.192,y-.203,.096]],.124,.101,8)
      leaf(spray,white,[[x+.015,y+.112,.129],[x-.061,y-.033,.133],[x-.166,y-.254,.067]],.079,.134,9)
    }
  }
  const cap=group(root,0,rise+.278,.164);
  for(let i=-4;i<=4;i++){
    const t=i*.24,stem=group(cap);
    stem.rotation.z=t;
    const y=.752-.075*abs(i);
    leaf(stem,i%2?cream:white,[[0,0,.032],[0,.31,.142],[0,y*.921,.148],[0,y,.036]],.115,.131,11);
  }
  if(entry){
    const crest=group(root,0,rise+.833,.303);
    for(let i=-5;i<=5;i++){
      const a=group(crest);a.rotation.z=i*.174;
      const length=1.065-.073*abs(i);
      leaf(a,i%2?white:cream,[[0,-.11,0],[0,length*.451,.125],[0,length*.815,.164],[0,length,.041]],.152,.088,12);
    }
    for(let s of [-1,1]){
      const a=group(crest);a.scale.x=s;
      scroll(a,white,[[0,-.056,.135],[.259,.143,.206],[.359,.492,.181],[.624,.555,.089],[.675,.352,.087],[.524,.318,.107],[.527,.43,.124]],.062,19);
      leaf(a,white,[[.019,.004,.247],[.276,.296,.24],[.161,.647,.209]],.103,.116,10);
    }
    round(crest,stone,0,0,.279,.164,.183,.106,12);
  }
}
function portal(g,x,z,w,entry=false,plain=false,closedDoor=false,window19=false){
  const G=group(g,x,0,z);const r=w*.5, base=entry?4.12:3.69;
  if(plain){
    mesh(G,windowGlass(),new T.PlaneGeometry(w,base),0,base*.5,.023);windowHead(G,r,base,.026);
    arc(G,cream,0,base,.07,r+.18,.17,.06,0,PI,10);for(let i of [-1,1])box(G,cream,i*(r+.09),base*.5,.1,.16,base,.14);for(let i=-2;i<=2;i++)box(G,umber,i*w/6,base*.5,.064,.045,base,.04);for(let i=1;i<7;i++)box(G,umber,0,i*base/7,.067,w,.042,.05);return;
  }
  const scaleY=entry?.57:.707;
  const head=group(G,0,base*(1-scaleY),0);head.scale.y=scaleY;
  const paneZ=entry?.025:-.248;
  windowHead(head,r,base,paneZ);
  arc(head,walnut,0,base,paneZ+.009,r,.102,.117);
  arc(head,glaze('#8c7560',true),0,base,paneZ+.129,r-.059,.025,.014);
  if(!entry)recess(G,r,base,paneZ,closedDoor,window19);
  for(let s of [-1,1])box(G,griege,s*(r+.085),base*.5,.048,.157,base,.165);
  for(const [offset,thick,depth,m] of [[.4,.37,.14,stone],[.145,.105,.19,white],[.455,.1,.22,cream]]){
    arc(head,m,0,base,.08,r+offset,thick,depth);
    for(let s of [-1,1])box(G,m,s*(r+offset-thick*.5),base*.5,.08+depth*.5,thick,base,depth);
  }
  if(entry){
    arc(head,insetGlaze(),0,base,.276,r+.132,.032,.015,0,PI,40);
    for(let s of [-1,1]){
      box(G,insetGlaze(),s*(r+.116),base*.5,.283,.032,base,.016);
      for(let h of [.394,3.744]){
        const j=group(G,s*(r+.206),h,.238);
        const f=group(j);f.rotation.z=s*PI*.5;
        for(let k=0;k<4;k++){
          const t=group(f);t.rotation.z=k*PI*.5;
          leaf(t,insetGlaze(),[[0,0,.015],[0,.103,.065],[0,.191,.027]],.048,.032,6);
        }
        round(j,insetGlaze(true),0,0,.099,.048,.048,.042,8);
      }
    }
  }
  for(let i=1;i<10;i++){
    let a=i*PI/10;
    beam(head,'#87705a',[0,base,paneZ+.068],[r*cos(a),base+r*sin(a),paneZ+.068],.027,5);
    box(head,cream,(r+.27)*cos(a),base+(r+.27)*sin(a),.235,.28,.08,.12,0,0,a);
  }
  arc(head,'#a08868',0,base,paneZ+.078,r*.48,.044,.047);
  for(let j=0;j<10;j++){
    const a=(j+.5)*PI/10;
    const bloom=group(head,(r+.255)*cos(a),base+(r+.255)*sin(a),.235);
    bloom.rotation.z=a;
    for(let k=-1;k<=1;k++){
      const leaf=ball(bloom,white,.01,k*.048,0,.11,.049,.073,6);
      leaf.rotation.z=k*.47;
    }
    if(entry){
      for(let s of [-1,1]){
        leaf(bloom,insetGlaze(),[[0,0,.041],[.003,s*.091,.057],[.051,s*.151,.057],[.064,s*.213,.022]],.054,.047,7);
      }
      round(bloom,insetGlaze(true),0,0,.092,.052,.061,.048,8);
    }
    const radius=r*.76;
    const stud=group(head,radius*cos(a),base+radius*sin(a),paneZ+.079);
    stud.rotation.z=a;
    for(let k of [-1,1]){
      beam(stud,glaze('#9a805f',true),[-r*.23,0,0],[0,.111*r*k,0],.012,4);
      beam(stud,glaze('#9a805f',true),[0,.111*r*k,0],[r*.188,0,0],.012,4);
    }
  }
  box(G,walnut,0,base,paneZ+.072,w,.145,.132);
  box(G,brass,0,base,paneZ+.148,w,.043,.044);
  carvedHead(G,r,base,entry,scaleY);
}
// Glazed courses are mapped along each curved slope. The separate raised
// rolls taper towards the ridge, keeping distinct coloured seams in sunlight.
function glaze(hex,metal=false){
  const key=hex+(metal?'metal':'glaze');
  return cache[key]??=new T.MeshStandardMaterial({color:hex,metalness:metal?.69:.12,roughness:metal?.31:.39});
}
// Incised fan tiles are staggered by half a course. The surface and the
// convex rolls share a muted palette, with a sharper highlight on each lip.
function tileCourses(base,hue,key){
  const m=print(key,512,base,c=>{
    let seed=753;
    const R=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
    for(let j=8;j>=-1;j--)for(let i=-1;i<=6;i++){
      const x=(i+(j%2)*.5)*512/6,y=j*64,r=512/12;
      const t=c.createLinearGradient(x-r,y,x+r,y);
      t.addColorStop(0,key==='amber'?'#79553c':'#293b3b');t.addColorStop(.12,base);t.addColorStop(.43,hue);
      t.addColorStop(.86,base);t.addColorStop(1,key==='amber'?'#79553c':'#293b3b');
      c.beginPath();c.moveTo(x-r,y-64);c.lineTo(x+r,y-64);
      c.arc(x,y,r,0,PI);c.closePath();c.fillStyle=t;c.fill();
      c.fillStyle=R()>.45?'#32291e24':'#f1c99912';c.fill();
      c.strokeStyle=key==='amber'?'#5c3f2a9a':'#1c2c33aa';c.lineWidth=key==='amber'?6:4;c.stroke();
      for(let [radius,w,col] of [[r-6,3.5,hue],[r-12,1.8,'#292b2899']]){
        c.beginPath();c.arc(x,y,radius,0,PI);c.strokeStyle=col;c.lineWidth=w;c.stroke();
      }
      c.strokeStyle='#301f1438';c.lineWidth=1.6;
      for(let a=.24;a<PI;a+=.29)inkLine(c,x+cos(a)*7,y+sin(a)*7,x+cos(a)*27,y+sin(a)*27);
    }
  },5,2);
  glazed(m,'远瀛观 · '+key,.36,.007)
  return m;
}
function firedRoll(){
  const m=print('glaze joint',256,'#e3e3dc',c=>{
    // Uneven kiln colour and worn edges on each overlapping roll.
    const t=c.createLinearGradient(0,0,512,0);
    for(const [k,v] of [[0,'#776f62'],[.023,'#aea698'],[.043,'#fffdf3'],[.12,'#e6e6e5'],[.7,'#dddbd0'],[.94,'#c2c0b8'],[.982,'#a59f8f'],[1,'#756e65']])t.addColorStop(k,v);
    c.fillStyle=t;c.fillRect(0,0,512,512);
    for(let i=0;i<520;i++){
      c.fillStyle=i%4?'#362d1e08':'#faf7e41b';c.beginPath();
      c.arc((i*233.113)%512,(i*138.71)%512,3+14*abs(sin(i*.203)),0,TAU);c.fill();
    }
    c.strokeStyle='#65564244';c.lineWidth=1.6;
    for(let x of [21,42,487])inkLine(c,x,0,x,512);
  });
  if(m.isMaterial)m.vertexColors=true
  glazed(m,'palace glaze',.295,.006)
  return m;
}
function roll(g,tube,shade,length){
  const m=firedRoll(),{uv}=tube.attributes;
  const colors=new Float32Array(uv.count*3),tint=new T.Color(shade);
  for(let k=0;k<uv.count;k++){
    const t=uv.getX(k);
    const light=.978+.056*sin(TAU*t+.71);
    colors[k*3]=tint.r*light;
    colors[k*3+1]=tint.g*light;
    colors[k*3+2]=tint.b*light;
    uv.setX(k,t*Math.max(2,Math.round(length/.345)));
  }
  tube.setAttribute('color',new T.BufferAttribute(colors,3));
  mesh(g,m.isMaterial?m:shade,tube);
}
function finial(g,x,y,z,k,scale){
  const o=group(g,x,y,z,k*PI*.5-PI*.25);o.scale.setScalar(scale);
  const dark=glaze('#64533d',true),edge=glaze('#b39258',true);
  const silhouette=[[0,-.21,-.24],[0,-.04,.095],[0,.166,.29],[0,.456,.35],[0,.53,.22],[0,.45,.174],[0,.37,.27]];
  const curve=new T.CatmullRomCurve3(silhouette.map(u=>new T.Vector3(...u)));
  mesh(o,edge,new T.TubeGeometry(curve,15,.068,6,false));
  for(let s of [-1,1]){
    const wing=group(o,s*.07,.18,.086,-PI*.5);
    volute(wing,0,.041,.029,.181,1,dark);
    for(let j=0;j<3;j++){
      let leaf=ball(o,edge,s*(.055+j*.047),.135+j*.051,.126-.102*j,.041,.171-.026*j,.067,6);
      leaf.rotation.x=-.62-.21*j;
    }
  }
  for(let j=0;j<(scale<1?2:5);j++){
    const d=.18+j*.224;
    const mark=group(o,0,.016+d*.114,-d);
    cyl(mark,dark,0,.026,0,.062,.096,.078,6);
    ball(mark,edge,0,.113,0,.051,.094,.056,6).rotation.x=.49;
    ball(mark,edge,0,.181,.046,.044,.047,.049,6);
  }
}
// The lower amber slope is seen almost edge-on from the fountain. Staggered
// overlapping courses with real rounded lips preserve their curved silhouette
// at this grazing angle. Only the exposed south face needs the extra detail.
function fishScale(g,point){
  const indices=[],positions=[],colors=[];
  const n=36,rows=9,columns=7;
  for(let row=0;row<rows;row++)for(let col=0;col<n+(row%2);col++){
    const cx=(col+.5-(row%2)*.5)/n-.5;
    if(Math.abs(cx)<.131)continue;
    const tone=new T.Color('#c89669').multiplyScalar(.943+.081*sin(68*row+139.18*col));
    const start=positions.length/3;
    for(let j=0;j<=columns;j++){
      const x=2*j/columns-1,curve=Math.sqrt(Math.max(0,1-x*x));
      const u=Math.max(-.5,Math.min(.5,cx+x*.498/n));
      const low=(row+.514*(1-curve))/rows,high=Math.min(1,(row+1.53)/rows);
      for(let [y,offset,shade] of [[low,-.001,.526],[low,.04,.996],[low+.021,.045,1.11],[high,.009,.811]]){
        const a=point(0,u,y);
        a[1]+=offset*(.71+.29*curve);
        a[2]+=offset;
        positions.push(...a);
        const light=shade*(.886+.133*curve);
        colors.push(tone.r*light,tone.g*light,tone.b*light);
      }
      if(j===0)continue;
      for(let k=0;k<3;k++){
        const a=start+(j-1)*4+k;
        indices.push(a,a+4,a+1,a+4,a+5,a+1);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  mesh(g,cache.enamel??=new T.MeshStandardMaterial({color:0xffffff,metalness:.22,roughness:.4,vertexColors:true}),geo);
}
function roof(g,m,x,y,z,width,depth,h,topW,topD,bend=1.4,ribs=0){
  const G=group(g,x,y,z), hip=glaze('#978165',true), main=width>11&&h>3;
  const upturn=main?.33:width>10?.146:.063;
  box(G,glaze('#605847'),0,-.086,0,width-.16,.144,depth-.16);
  const tiles=['#47747a','#83a59d','#556f84','#668d92','#9e584e','#559186','#536c96','#bb9d70','#516c7b','#86a7a5','#638791','#577293'];
  const point=(k,u,t)=>{
    const a=width+(topW-width)*t,b=depth+(topD-depth)*t;
    const x=[u*a,a*.5,-u*a,-a*.5][k],z=[b*.5,-u*b,-b*.5,u*b][k];
    return [x,h*pow(t,bend)+pow(abs(u)*2,5)*upturn*(1-t),z+(main?.75*t:0)];
  };
  if(!ribs&&width>10)fishScale(G,point);
  for(let k=0;k<4;k++){
    // Keep finer subdivisions on the south elevation and at the four hips.
    const w=k%2?depth:width;
    const count=k===2?Math.ceil(ribs*.41):k%2&&depth>width*2?13:ribs;
    let p=[],uv=[],idx=[];
    for(let row=0;row<=10;row++)for(let i=0;i<=16;i++){
      let a=row*17+i;
      p.push(...point(k,i/16-.5,row/10));uv.push(i/16*(main?count/30:w/12.6),row/10*Math.min(1.72,h/2));
      if(i<16&&row<10)idx.push(a,a+1,a+17,a+1,a+18,a+17)
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
    mesh(G,m,geo);
    const X=[0,1,0,-1][k],Z=[1,0,-1,0][k];
    for(let j=0;j<Math.max(1,count);j++){
      const steps=main?(k===0?14:7):(k===0?8:4);
      const pts=Array.from({length:steps+1},(_,i)=>new T.Vector3(...point(k,j/Math.max(1,count)-.5,i/steps)));
      const slope=new T.CatmullRomCurve3(pts), r=j===0?(main?.096:.067):main?.091:.069;
      const tube=new T.TubeGeometry(slope,steps,r,j===0?8:k===0?7:4,false);
      const pos=tube.attributes.position,v=new T.Vector3();
      for(let a=0;a<=steps;a++){
        const t=a/steps,p=slope.getPointAt(t);
        for(let b=0;b<=tube.parameters.radialSegments;b++){
          const id=a*(tube.parameters.radialSegments+1)+b;
          v.fromBufferAttribute(pos,id).lerp(p,t*(j===0?.18:.75));
          pos.setXYZ(id,v.x,v.y,v.z);
        }
      }
      const tile=j===0?(main?'#947657':'#45605a'):tiles[Math.min(j,count-j)%tiles.length];
      roll(G,tube,tile,slope.getLength());
      if(k===0&&count&&j){
        const [x,y,z]=pts[0].toArray();
        const r=main?.075:.061;
        cyl(G,glaze('#66573e',true),x,y,z+.053,r,r,.093,8,PI/2);
        mesh(G,hip,new T.CircleGeometry(r*.61,8),x,y,z+.107);
        if(main||j%2===0)box(G,glaze('#7a6954'),x,y-.108,z-.015,r*1.41,.133,.154,0,0,PI*.25);
      }
    }
    // Curved gilded lip and the shadowed fascia below it.
    const eavePts=Array.from({length:17},(_,i)=>new T.Vector3(...point(k,i/16-.5,0)));
    const curve=new T.CatmullRomCurve3(eavePts);
    mesh(G,hip,new T.TubeGeometry(curve,12,main?.061:.042,5,false));
    mesh(G,glaze('#574f46'),new T.TubeGeometry(curve,12,.105,4,false),-.046*X,-.117,-.046*Z);
    if(main||width<5&&(k===0||k===1)){
      const [x,y,z]=point(k,-.5,0);
      finial(G,x,y,z,k,main?.77:.321);
    }
  }
  box(G,hip,0,h,0,topW+.18,.09,topD+.18);
}
function apex(g,x,y,z,scale){
  const o=group(g,x,y,z);o.scale.setScalar(scale);
  for(const [Y,a,b,H,m] of [[.08,.49,.64,.16,gilt],[.2,.47,.52,.12,brasslit],[.31,.27,.38,.11,brass],[.45,.45,.26,.2,gilt],[.68,.19,.45,.28,brasslit],[1.02,.04,.12,.43,brass]])cyl(o,m,0,Y,0,a,b,H,12)
  ball(o,brasslit,0,1.27,0,.14,.19,.14,10);
}
// A stepped limestone corbel transfers the upper pavilion's projection to
// the unchanged lower wall. The south balustrade stands in front of the
// drum, leaving a continuous sweep of blue-green tile on either side.
function towerBase(g,s){
  const f=group(g,0,0,0);f.scale.x=s;
  for(let j=0;j<8;j++){
    const support=group(f,2.32,7.106,-.57-j*.746);
    const edge=new T.Shape();
    edge.moveTo(-.08,0);edge.lineTo(.042,0);
    edge.bezierCurveTo(.062,.431,.384,.552,.732,.613);
    edge.bezierCurveTo(1.057,.665,1.126,.919,1.12,1.123);
    edge.lineTo(-.08,1.123);edge.closePath();
    mesh(support,stone,new T.ExtrudeGeometry(edge,{depth:.23,bevelSize:.035,bevelThickness:.031,bevelSegments:1,curveSegments:8}),0,0,-.115);
  }
  for(let i=0;i<4;i++){
    const step=.73+i*.18;
    box(f,i%2===0?cream:stone,step*.5,7.899+.112*i,-3.26,5.35+step,.128,6.45);
  }
  box(f,stone,1.127,8.452,-3.366,4.834,.324,5.38);
  box(f,cream,.846,8.352,-3.473,5.646,.114,6.49);
  for(let j=0;j<=21;j++){
    box(f,cream,-1.829+j*.266,8.116,-.089,.133,.281,.174);
  }
  for(let i of [-2.093,3.63]){
    const o=group(f,i,8.324,-.429);
    box(o,cream,0,.144,0,.489,.236,.523);
    for(let s of [-1,1]){
      scroll(o,cream,[[s*.23,.21,.016],[s*.216,.368,.057],[s*.147,.57,.044],[s*.197,.742,.038],[s*.283,.64,.037],[s*.238,.603,.038]],.046,13);
      leaf(o,cream,[[s*.11,.232,.01],[s*.119,.527,.048],[s*.074,.762,.044],[s*.012,.968,.028]],.106,.137);
    }
  }
}
// Plate XIV: the outer south openings terminate on consoles, unlike the
// three doors. Read a ratio from both wings, never a length from the print.
// The border, recessed field and curled foot are approximate profiles.
function wingSill19(G,base){
  const sill=group(G,0,base,0)
  sill.name='远瀛观 · 南翼窗下收分石裙'
  const cut=(w,h,d,offset,m)=>{
    const p=new T.Shape()
    p.moveTo(-w,0);p.lineTo(w,0)
    p.bezierCurveTo(w,-h*.35,w*.68,-h*.58,w*.67,-h)
    p.lineTo(-w*.67,-h)
    p.bezierCurveTo(-w*.68,-h*.58,-w,-h*.35,-w,0);p.closePath()
    mesh(sill,m,new T.ExtrudeGeometry(p,{depth:d,bevelEnabled:true,bevelSegments:2,
      bevelThickness:.017,bevelSize:.018,curveSegments:9}),0,offset,.006)
  }
  cut(1.26,.838,.137,-.097,stone)
  cut(1.16,.676,.168,-.165,griege)
  cut(1.073,.586,.194,-.209,cream)
  for(const [y,w,h,d,m] of [[0,2.73,.136,.497,white],[-.11,2.57,.094,.359,cream],
        [-.915,1.82,.086,.32,stone],[-1,1.89,.068,.381,cream]]){
    box(sill,m,0,y,d*.44,w,h,d)
  }
  for(const s of [-1,1]){
    const f=group(sill);f.scale.x=s
    scroll(f,stone,[[.036,-.702,.24],[.223,-.469,.254],[.568,-.343,.228],
      [.793,-.49,.226],[.709,-.617,.251],[.593,-.567,.282],[.634,-.49,.278]],.045,20)
    leaf(f,white,[[.051,-.668,.214],[.248,-.524,.25],[.439,-.625,.225]],.097,.076,10)
    leaf(f,stone,[[.094,-.664,.224],[.084,-.473,.286],[.226,-.342,.217]],.081,.075,8)
  }
  leaf(sill,white,[[0,-.829,.208],[0,-.604,.264],[0,-.329,.242]],.079,.084,9)
}
function wing(g,s,M){
  // Match the separation of the two round windows in the three front views.
  // The interval between the wing and the surveyed central room is inferred.
  const x=10.75*s,G=group(g,x,0,-7);
  const link=group(g,s*7.48,0,-10.01)
  box(link,stone,0,3.297,-6.824,1.761,6.594,13.76)
  for(let d of [1,-1]){
    const returnFace=group(link,0,0,d===1?.104:-13.735,d===1?0:PI)
    box(returnFace,cream,0,3.27,0,1.64,5.76,.166)
    box(returnFace,griege,0,3.28,.09,1.163,4.654,.092)
    box(returnFace,stone,0,3.28,.144,1.021,4.499,.053)
    // Omit the former three speculative shell appliqués on the south return.
    if(d===-1)for(let y of [1.63,3.28,4.91])fan(returnFace,0,y,.18,.435)
  }
  for(let [y,w,h] of [[.254,1.86,.504],[.67,1.795,.158],[6.26,1.81,.152],[6.5,1.87,.296],[6.751,1.941,.146],[6.872,1.943,.101]])
    box(link,cream,0,y,-6.824,w,h,14.038)
  roof(link,M.teal,0,6.923,-6.824,2.12,14.16,.53,.65,12.092,1.17,8);
  const facade=group(G);facade.scale.y=1.31;
  // Read off the two illustrated fronts: sill about 1/5 of the height
  // from paving to cornice. Preserve the outer envelope and the bay width.
  const sillLevel=7.92*.20, reveal=group(G,0,sillLevel,0)
  reveal.scale.y=(5.9*facade.scale.y-sillLevel)/5.9
  arcadeWall(reveal,0,0,4.8,5.9,1.84,.35,2.68/2);
  box(G,stone,0,sillLevel/2,-.175,4.8,sillLevel,.35)
  box(facade,stone,0,2.95,-8.535,4.8,5.9,16.37);
  const wingWindow=group(reveal);wingWindow.scale.x=1.84/2.68;
  portal(wingWindow,0,0,2.68,false,false,false,true);
  wingSill19(G,sillLevel)
  // Hanging relief beneath the two caps is visible on each outer front.
  for(const u of [-1,1]){
    const stem=group(G,u*1.96,facade.scale.y*5.07,.274)
    for(const sign of [-1,1]){
      const r=group(stem);r.scale.x=sign
      scroll(r,cream,[[0,-.098,.08],[.147,-.142,.086],[.192,-.291,.077],
        [.084,-.315,.083],[.101,-.244,.103]],.031,12)
      for(let i=0;i<3;i++){
        const y=-.27-.301*i
        leaf(r,white,[[0,y,.078],[.126,y-.195,.079],[.163,y-.241,.083]],.058,.055,7)
      }
    }
    for(let i=0;i<3;i++){
      const y=-.183-.316*i
      leaf(stem,cream,[[0,y,.081],[0,y-.21,.141],[0,y-.42,.097]],.102,.088,10)
    }
  }
  for(let i of [-1,1])pier(facade,i*1.96,.05,.72);
  cornice(G,0,-8.36,4.83,16.75,7.92);
  box(G,umber,0,8.11,-8.36,5.07,.21,17.01);
  roof(G,M.teal,0,8.23,-10.98,5.48,12.04,1.76,.85,8.47,1.23,22);
  towerBase(G,s);
  roof(G,M.teal,.862*s,8.42,-3.35,6.168,6.42,.804,4.685,5.014,1.14,25);
  let edge=group(facade,2.4*s,0,-8.36,s*PI/2);
  // South to north: 4.00, 4.544, 4.80, 3.376 m. Align the exterior
  // rhythm to reported bays; the wall thickness and apertures remain estimates.
  const bays=eastBays
  let u=-8.36
  for(const bay of bays){
    portal(edge,(u+bay/2)*s,0,2.06,false,true)
    u+=bay
    if(u<8) pier(edge,u*s,0,.61)
  }
  for(let y of [-8.17,8.17])pier(edge,y,0,.61);
  const returnWall=group(G,-2.39*s,0,-1.66,-s*PI/2);
  for(let p of [-1,1]) {
    box(returnWall,cream,p*1.12,3.63,.12,.29,7.13,.21);
    for(let h of [.21,1.21,6.12,7.06])box(returnWall,white,p*1.12,h,.18,.43,.12,.26);
  }
  // Inner-facing glazed returns are visible in the copper plate.
  const inner=group(returnWall,0,1.19,.067);inner.scale.y=1.055
  portal(inner,0,0,1.42,false,true)
  box(returnWall,cream,0,1.106,.222,1.838,.157,.285)
  box(returnWall,griege,0,.635,.138,1.568,.692,.143)
  box(returnWall,stone,0,.635,.218,1.459,.593,.031)
  fan(returnWall,0,.437,.232,.507)
  for(const a of [-1,1]){
    const stalk=group(returnWall);stalk.scale.x=a
    scroll(stalk,cream,[[0,.395,.246],[.291,.585,.279],[.44,.527,.299],[.623,.686,.302],[.519,.83,.312],[.462,.729,.321]],.032,13)
    leaf(stalk,white,[[.027,.534,.241],[.174,.73,.256],[.419,.847,.264]],.083,.082,7)
  }
  const rear=group(facade,0,0,-16.72,PI);
  portal(rear,0,0,2.42,false,true);
  const o=group(G,s*1.117,9.49,-3.634);
  o.scale.set(1.126,.973,1.061);
  box(o,cream,0,1.184,0,3.796,4.193,4.181);
  box(o,stone,0,-.169,0,4.08,.533,4.439);
  box(o,cream,0,-.539,0,3.978,.256,4.358);
  box(o,cream,0,-.893,0,3.944,.624,4.291);
  for(let a=0;a<4;a++){
    const facet=group(o,0,0,0,PI*a/2);
    const d=a%2?1.9:2.1;
    if(a===0){
      const grille=group(facet,0,1.55,d+.015);
      grille.scale.x=.891;
      rose(grille,0,0,.024,.865,false);
      for(let p of [-1,1]){
        box(grille,white,0,p*1.207,.042,3.733,.069,.088);
        box(grille,white,p*1.819,0,.042,.073,2.41,.088);
      }
    }
    else {mesh(facet,windowGlass(),new T.CircleGeometry(.83,22),0,1.66,d+.026);torus(facet,stone,0,1.66,d+.07,.87,.085,0,0,0,20);for(let i=0;i<6;i++)box(facet,cream,0,1.66,d+.08,.06,1.61,.06,0,0,PI*i/6)}
    if(a!==0)arc(facet,cream,0,1.55,d+.045,1.064,.058,.053,0,PI,20);
    box(facet,stone,0,2.783,d+.024,3.115,.054,.062);
    for(let p of [-1,1]){
      for(let i=0;i<8;i++)box(facet,i%2===0?white:stone,p*(a%2?1.891:1.744),.245+.36*i,d-.064,.304,.356,.181);
      box(facet,stone,1.374*p,1.63,d+.027,.037,2.347,.046);
    }
    if(a===0) {
      for(let j=-8;j<=8;j++){
        cyl(facet,stone,j*.224,.18,d+.37,.039,.063,.33,7);
        cyl(facet,white,j*.224,.11,d+.37,.048,.085,.145,7);
      }
      box(facet,white,0,.36,d+.37,4.179,.09,.236);
      box(facet,cream,0,-.018,d+.246,4.137,.104,.441);
    }
  }
  for(const [dy,over,m] of [[-.06,.36,cream],[.016,.27,griege],[2.97,.13,stone],[3.09,.24,white],[3.22,.38,cream]])box(o,m,0,dy,0,3.94+over,.13,4.29+over);
  roof(o,M.teal,0,3.34,0,4.816,5.144,1.921,.428,.476,.846,19);
  apex(o,0,5.261,0,.69);
}
// Above the grape columns both photographic and engraved views put
// the stone frame directly on the projecting cornice. The extra decorated
// storey in v18 obscured that junction. Retain the roof shape as a study.
// Its vertical translation seats the tiled skirt on the existing cornice,
// without changing the existing floor plan or the ceiling of the hall.
function attic(parent,M){
  const g=group(parent,0,6.84-8.6,0)
  g.name='远瀛观 · 重檐屋面试配'
  box(g,umber,0,8.77,-17,13.81,.14,14.69);
  roof(g,M.teal,0,8.91,-17,14.65,15.37,.51,13.29,14.02,1.11,32);
  box(g,cream,0,9.48,-17,13.43,.27,14.17);
  roof(g,M.amber,0,9.384,-17,13.752,15.21,1.865,10.331,11.11,1.347);
  box(g,stone,0,11.265,-16.89,10.468,.28,11.42);
  box(g,cream,0,11.458,-16.85,10.91,.191,11.883);
  roof(g,M.teal,0,11.664,-16.595,11.705,13.006,5.826,1.761,2.03,1.39,35);
  const cap=group(g,0,17.52,-15.845),gold=glaze('#b79159',true);
  for(const [y,w,m] of [[.07,1.91,gold],[.21,1.78,'#853a2c'],[.34,1.664,gold],[.48,1.56,lacquer],[.58,1.418,gold]]){
    box(cap,m,0,y,0,w,.136,w+.52);
    if(m!==gold)for(let j=-3;j<=3;j++)ball(cap,gold,j*.196,y,(w+.52)*.5,.035,.046,.045,6);
  }
  apex(cap,0,.59,0,.72);
  for(let s of [-1,1]) {
    const ridge=group(cap);ridge.scale.x=s;
    scroll(ridge,gold,[[.052,.717,.362],[.31,.657,.43],[.697,.834,.414],[.824,1.216,.328],[.629,1.444,.285],[.409,1.31,.264],[.477,1.13,.283]],.074,22);
    leaf(ridge,gold,[[.091,.586,.435],[.284,.784,.444],[.324,1.148,.369]],.172,.12,11);
  }
  for(let s of [-1,1]){
    for(let t of [-1,1]){
      volute(cap,.47*s,1.14,t*.21,.405,s,gold);
      ball(cap,gold,.46*s,1.15,t*.21,.085,.084,.115,7);
    }
    apex(g,6.46*s,9.64,-9.99,.4);
  }
}
function tracery(G,y){
  const center=group(G,0,y,.16);
  // The scalloped outer archivolt stands proud of the roof plaster.
  torus(center,stone,0,0,.034,1.81,.104,0,0,0,68);
  torus(center,cream,0,0,.109,1.889,.048,0,0,0,68);
  arc(center,cream,0,0,-.148,2.145,.304,.211,0,PI,44);
  arc(center,white,0,0,.034,2.134,.087,.061,0,PI,42);
  for(let i=0;i<=18;i++){
    const t=group(center);t.rotation.z=(i-9)*PI/18;
    const w=.176,h=2.292+.053*cos(i*PI);
    round(t,cream,0,2.122,-.005,.188,h-2.07,.132,10);
    leaf(t,white,[[0,1.955,.026],[0,2.12,.079],[0,h,.022]],w,.096,8);
  }
  for(let s of [-1,1]){
    // Stems curl into the shell below the oculus.
    const o=group(G);o.scale.x=s;
    scroll(o,cream,[[.28,.21,.34],[.696,.133,.363],[1.214,.381,.36],[1.389,.854,.347],[1.292,1.054,.338],[1.092,1.015,.332],[1.058,.866,.341],[1.176,.843,.354]],.061,22);
    leaf(o,white,[[.37,.204,.32],[.894,.257,.323],[1.133,.46,.329],[1.23,.679,.34]],.147,.104);
    leaf(o,stone,[[.622,.788,.277],[.794,.557,.354],[.753,.338,.366],[.512,.162,.356]],.112,.12);
    leaf(o,cream,[[1.053,.151,.271],[1.485,.36,.272],[1.723,.752,.27],[1.681,1.26,.295]],.172,.128);
    scroll(o,white,[[1.956,2.412,.176],[2.012,1.56,.163],[2.269,.766,.187],[2.869,.326,.186],[3.954,.151,.19],[5.437,.075,.138]],.083,24);
    scroll(o,stone,[[2.076,2.536,.191],[2.244,2.69,.208],[2.405,2.467,.24],[2.25,2.216,.251],[2.001,2.237,.262]],.064,17);
    scroll(o,cream,[[2.045,2.176,.242],[2.163,1.928,.212],[2.387,2.019,.228],[2.357,2.185,.24],[2.243,2.211,.247]],.048,16);
    leaf(o,white,[[2.112,1.837,.314],[2.174,1.133,.274],[2.588,.528,.273],[3.327,.278,.272]],.148,.14);
    for(let k=0;k<4;k++){
      const u=k*.236;
      leaf(o,cream,[[2.427+u,.482-.064*k,.16],[2.627+u,.593-.074*k,.163],[2.814+u,.81-.127*k,.162]],.089,.072,8);
    }
  }
}
// The photograph and the copper plate agree on the vertical jambs below
// the roundel, a rectangular carved panel, and the returning scrolls at the
// feet. The foliage within the panel is a new design to fill those bounds.
function oculusApron(g){
  const panel=group(g,0,0,.17);
  box(panel,stone,0,.134,-.015,3.617,1.852,.319);
  box(panel,griege,0,.169,.191,2.747,1.724,.092);
  box(panel,stone,0,.146,.235,2.628,1.693,.063);
  for(let s of [-1,1]){
    const side=group(panel);side.scale.x=s;
    const x=1.758;
    box(side,cream,x,.739,.157,.468,2.795,.357);
    box(side,griege,x,.74,.328,.329,2.292,.046);
    box(side,cream,x,.74,.366,.257,2.172,.057);
    for(let y of [-.605,2.067]){
      box(side,white,x,y,.244,.656,.134,.443);
      box(side,stone,x,y+.114,.225,.528,.084,.419);
    }
    // Paired shoulder curls and a projecting cap follow the rising curve.
    box(side,stone,x,2.223,.165,.56,.168,.311);
    box(side,cream,x,2.351,.149,.673,.104,.38);
    scroll(side,cream,[[1.828,1.86,.236],[2.021,1.103,.277],[2.509,.341,.245],[3.56,.119,.249],[3.924,.257,.203],[4.012,.075,.206],[3.836,-.013,.247],[3.812,.094,.235]],.088,22);
    scroll(side,white,[[1.918,1.736,.209],[2.19,.982,.197],[2.636,.536,.206],[3.316,.344,.204]],.055,12);
    // The lower field returns around a central plume with hanging leaves.
    scroll(side,cream,[[.033,-.517,.332],[.247,-.297,.373],[.598,-.056,.389],[.936,.499,.361],[.838,.773,.366],[.608,.71,.379],[.651,.491,.4],[.792,.555,.4]],.062,21);
    scroll(side,white,[[.32,-.53,.314],[.63,-.419,.372],[.92,-.522,.36],[1.184,-.297,.389],[1.065,-.105,.389],[.922,-.224,.398]],.041,15);
    leaf(side,white,[[.368,-.451,.334],[.808,-.151,.374],[.876,.159,.386]],.137,.118,9);
    leaf(side,cream,[[.892,-.031,.34],[1.184,.226,.368],[1.18,.583,.351],[1.041,.796,.351]],.171,.106,9);
    leaf(side,white,[[.057,.089,.38],[.401,.129,.361],[.487,.488,.353],[.341,.542,.383]],.116,.116,8);
    leaf(side,stone,[[.081,.031,.388],[.257,-.052,.381],[.272,-.277,.424]],.081,.079,8);
    volute(side,1.058,.812,.374,.197,-1);
  }
  leaf(panel,cream,[[0,-.403,.394],[0,.085,.429],[0,.555,.443]],.137,.128,9);
  fan(panel,0,.386,.396,.522,white);
  box(panel,cream,0,-.719,.048,3.981,.153,.872);
  box(panel,white,0,-.83,.017,4.064,.084,.913);
  const crest=group(g,0,4.711,.187);
  for(let s of [-1,1]){
    const r=group(crest);r.scale.x=s;
    scroll(r,cream,[[0,.3,.008],[.307,.264,.049],[.551,.055,.009],[.766,-.051,.018],[.925,.065,.012],[.778,.222,.036],[.661,.156,.063]],.055,17);
    leaf(r,white,[[.081,.086,.1],[.226,.511,.053],[.43,.44,.062]],.151,.141,8);
  }
  leaf(crest,cream,[[0,-.092,.123],[0,.321,.182],[0,.641,.097]],.134,.146,9);
}
function crown(g){
  // Plate XIV [x 881..926 at y 486, shafts x 821 / 985] and
  // Ohlmer J [x 277..352 at y 236, shafts x 164 / 462]. The dial
  // field is about .25–.28 of the projected column spacing. Use .26
  // as a visual constraint only. Do not infer an absolute measurement.
  const pitch=2*2.716, opening=pitch*.26
  // Outer arch reads about .54 of the spacing (approx. 88/164 and
  // 165/298). Diameter of outer moulding in the local profile = 4.29.
  const xy=.54*pitch/(2*2.145), radius=opening/(2*xy)
  const G=group(g,0,7.06+.872*xy,-9.16)
  G.name='远瀛观 · 百锦窗与券上石饰'
  G.scale.set(xy,xy,xy)
  // Column caps end just below the coping. Close the gap using the
  // continuous ledge running beneath the two scrolled shoulders.
  box(g,stone,0,6.999,-9.495,7.32,.111,1.394)
  box(g,cream,0,7.053,-9.495,7.43,.048,1.458)
  // Extend the lower pilasters to the sill. The whole backing must span
  // the gap to the pitched roof; its hidden thickness is not measured.
  const shape=new T.Shape();
  shape.moveTo(-5.78,0);shape.bezierCurveTo(-2.4,.08,-2.23,.87,-2.09,2.66);
  shape.bezierCurveTo(-2.084,5.55,2.084,5.55,2.09,2.66);
  shape.bezierCurveTo(2.23,.87,2.4,.08,5.78,0);shape.closePath();
  mesh(G,cream,new T.ExtrudeGeometry(shape,{depth:3.3,bevelEnabled:true,bevelThickness:.055,bevelSize:.045,bevelSegments:2,curveSegments:24}),0,0,-3.3);
  box(G,cream,0,.021,-.43,11.47,.154,.87);
  const Y=2.664;
  // Sustained returns between the crown and projecting cornice. The
  // outer scrolls fold back to the two stone supports (plate XIV).
  for(const sign of [-1,1]){
    const s=group(G);s.scale.x=sign
    const wall=new T.Shape()
    wall.moveTo(1.81,-.79);wall.lineTo(1.81,1.87)
    wall.bezierCurveTo(2.37,.072,3.94,.255,4.835,.12)
    wall.bezierCurveTo(5.69,.033,5.713,-.87,4.803,-.87)
    wall.closePath()
    mesh(s,stone,new T.ExtrudeGeometry(wall,{depth:1.73,bevelSize:.036,bevelThickness:.04,
      bevelSegments:2,curveSegments:14}),0,0,-1.64)
    scroll(s,cream,[[1.997,1.52,.224],[2.604,.66,.231],[3.143,.446,.264],
      [4.745,.173,.252],[5.246,-.156,.263],[5.176,-.592,.286],
      [4.768,-.702,.272],[4.482,-.368,.286],[4.763,-.142,.279],[4.861,-.347,.302]],.112,31)
    leaf(s,white,[[2.116,.902,.228],[2.738,.117,.214],[3.473,-.184,.232],[4.559,-.062,.225]],.173,.121,15)
    leaf(s,stone,[[2.004,.68,.198],[2.281,.006,.212],[3.062,-.372,.243]],.142,.159,10)
    box(s,cream,3.809,-.828,-.29,3.773,.138,1.418)
  }
  // Recess and stepped surround between the dial and the arch ring.
  mesh(G,stone,new T.RingGeometry(radius*1.04,1.812,64),0,Y,.13)
  for(const [r,t,z,m] of [[1.314,.042,.173,white],[1.409,.076,.135,cream],
      [1.514,.029,.165,white],[1.668,.077,.148,stone]])torus(G,m,0,Y,z,r,t,0,0,0,64)
  rose(G,0,Y,.19,radius);tracery(G,Y);oculusApron(G);
}
// The park's account of Yuanyingguan identifies hanging grapevine
// ornament on both white marble entrance columns. The fruit sizes,
// turns of the stem and blade positions below are interpretations.
// The front elevation and the post-fire photograph both show projecting
// cylindrical supports with richly carved foliage. Fruit and tendrils here
// are reconstructed around a tapered shaft, not copied from a texture.
function carvedVines(column,side,ruin=false){
  const low=ruin?1.073:1.098, high=ruin?4.546:5.149;
  const bark=ruin?'#9f9787':'#c8bba8',lit=ruin?'#bab09c':'#e6dbc9';
  const fruit=ruin?['#b8ae9d','#c1b4a2','#aa9f8b']:['#dfd1bd','#eee1cb','#dacbb4','#dfd4c6'];
  let seed=(side>0?7127:3243)+(ruin?1319:0);
  const R=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const clamp=t=>Math.min(1,Math.max(0,t));
  const grapes=[],backing=[],blades=[],canes=[]
  const ease=T.MathUtils.smoothstep
  const point=(u,y,d=0)=>{
    const t=clamp((y-low)/(high-low)),r=(ruin?.444:.437)-.05*t+d;
    const a=u/.413;
    return [r*sin(a),y,r*cos(a)];
  };
  // V21. Fold the existing motifs back to the modelled stone instead
  // of floating wires and free-standing spheres. Circumferential layout
  // and seeded transforms retained. Section and depth are illustrative.
  function relief(v,uv,idx,m,feature){
    const geo=new T.BufferGeometry();geo.setIndex(idx)
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.computeVertexNormals()
    mesh(column,m,geo).userData.stone21=feature
    if(!ruin&&feature!=='berry')backing.push(geo)
  }
  function trail(points,r,n,stoneColor=bark){
    const v=[],uv=[],idx=[],curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    const sec=!ruin&&r>.016?
      [[-1,-1],[-.94,.23],[-.75,.77],[-.46,1],[-.13,.65],[.34,.94],[.63,.88],[.91,.42],[1,-1]]:
      [[-1,-1],[-.96,.13],[-.82,.54],[-.49,.87],[0,1],[.49,.87],[.82,.54],[.96,.13],[1,-1]]
    for(let i=0;i<=n;i++){
      const t=i/n,p=curve.getPointAt(t),d=curve.getTangentAt(t),l=Math.hypot(d.x,d.y)||1
      const taper=r<.016?.18+.82*(1-t**4):1
      // Round over the ends of an exposed scroll. The buried flanks are
      // wider than the crown so the branch meets the sloping stone.
      const joint=ruin?1:ease(Math.min(i,n-i),0,r<.016?3:2)
      // A long cane has a raised shoulder on the outside of a bend.
      // Short petioles narrow gradually as they reach the leaf.
      const roll=sin(7.7*p.x+5.5*p.y+.67*cos(18*t))
      const jointWidth=1+.107*roll+.048*sin(19*p.y-4*p.x)+(r<.02?.21-.27*t:0)
      let narrow=1
      if(!ruin&&i&&i<n){
        const prev=curve.getPointAt(t-1/n),next=curve.getPointAt(t+1/n)
        const ax=p.x-prev.x,ay=p.y-prev.y,bx=next.x-p.x,by=next.y-p.y
        const radius=Math.hypot(ax,ay)*Math.hypot(bx,by)*Math.hypot(ax+bx,ay+by)/(2*abs(ax*by-ay*bx)+1e-12)
        narrow=Math.max(.28,Math.min(1,.69*radius/(r*taper)))
      }
      for(let j=0;j<sec.length;j++){
        const [a,b]=sec[j],width=ruin?1:(jointWidth+.23*a*a)*(.72+.28*joint)
        const w=a*r*taper*width*narrow
        const h=b<0?-.005:ruin?taper*(p.z+b*r):-.005+joint*(.005+taper*(p.z*(1-.59*a*a)+b*r*(1+.29*roll*a))*Math.sqrt(narrow))
        const q=v.length/3
        v.push(...point(p.x-d.y*w/l,p.y+d.x*w/l,h));uv.push(.5+a/2,t)
        if(i&&j)idx.push(q-10,q-1,q,q-10,q,q-9)
      }
    }
    relief(v,uv,idx,stoneColor,'vine')
  }
  function fruitRelief(u,y,d,r,m,e,tilt,roll,seg){
    const v=point(u,y,d+r*.94),idx=[],uv=[.5,.5],C=cos(roll),S=sin(roll)
    // Cross section from the highlight to the collar and the inner bed.
    const sec=ruin?[[.29,.90],[.54,.79],[.76,.60],[.91,.36],[.995,.1],
      [1,-.09],[.958,-.27],[.84,-.52],[.68,-.68],[.54,null]]
      :[[.32,.90],[.62,.74],[.84,.49],[.974,.20],[1,-.09],[.931,-.39],[.86,-.58],[.97,null]]
    for(let i=0;i<sec.length;i++)for(let j=0;j<seg;j++){
      const [rho,z]=sec[i],a=TAU*j/seg,k=1+i*seg+j,b=1+i*seg+(j+1)%seg
      const x=r*.978*rho*cos(a)*(ruin?1:1+.057*sin(a)+.019*cos(3*a+roll)),h=e*r*rho*sin(a)
      const depth=z===null?-.006:d+r*z-tilt*h*rho
      v.push(...point(u+x*C-h*S,y+x*S+h*C,depth));uv.push(.5+.48*rho*cos(a),.5+.48*rho*sin(a))
      if(i)idx.push(k-seg,k,b,k-seg,b,b-seg)
      else idx.push(0,k,b)
    }
    relief(v,uv,idx,m,'berry')
  }
  // Settle fruit within each bunch before building its surface. Work in
  // developed coordinates, accounting for the longer axis of each oval.
  // Leave the original irregular spacing where neighbouring shoulders meet.
  function settle(bunch){
    for(let step=0;step<6;step++)for(const a of bunch){
      let ratio=Infinity,peer
      for(const b of bunch)if(a!==b){
        const du=(a[0]-b[0])/(.98*(a[3]+b[3]))
        const dv=(a[1]-b[1])/(a[3]*a[5]+b[3]*b[5])
        const d=Math.hypot(du,dv)
        if(d<ratio){ratio=d;peer=b}
      }
      const target=Math.max(.735,Math.min(.982,ratio))
      if(ratio!==target&&ratio>0){
        const f=.56*(ratio-target)/ratio
        a[0]+=(peer[0]-a[0])*f
        a[1]+=(peer[1]-a[1])*f
      }
    }
    for(const berry of bunch){
      grapes.push(berry)
      fruitRelief(...berry)
    }
  }
  // A folded, five-lobed grape leaf with alternating notches and raised
  // radial veins. The blade is draped over the same cylinder as the stems.
  function grapeLeaf(u,y,azimuth,size,roll,stem){
    const count=ruin?28:80,radial=ruin?4:9,verts=[],indices=[],uv=[],colors=[];
    // Pack sections either side of each fold. The carved midrib, side
    // branches and their tips are part of one continuous leaf surface.
    const edge=[0,.033,.083,.153,.221,.297,.371,.436,.50,.564,.629,.703,.779,.847,.917,.967]
    const angle=i=>ruin?i*TAU/count:TAU/5*(Math.floor(i/16)+edge[i%16])
    const turn=5.3*u+3.9*y+azimuth,hand=sin(turn),cup=cos(1.47*turn+roll)
    if(!ruin)blades.push([u+.32*size*sin(azimuth),y-.32*size*cos(azimuth),size])
    if(stem){
      const x=u+.31*size*sin(azimuth),v=y-.31*size*cos(azimuth)
      trail([stem,[(stem[0]+x)*.5+.018*sin(azimuth),(stem[1]+v)*.5+.012,.022],[x,v,.019]],.013,7,lit)
    }
    function surface(a,t){
      // V38 · 推测生成。轮廓分成五裂，基部留出叶柄缺口。
      // 齿距、卷边与脉沟是手拟的浮雕层次，不按照片明暗起伏。
      if(!ruin){
        const fold=.5+.5*cos(5*a),tip=fold**3
        const tooth=cos(21*a+.74*sin(3*a+turn)+.38*sin(7*a+hand))
        const throat=((1-cos(a))*.5)**12
        const reach=.718+.221*cos(a)+.37*tip-.204*throat
        const skew=.081*hand*sin(a)+.059*sin(3*a+azimuth+roll)+.04*cos(7*a+turn)
        const teeth=(.046+.027*sin(6*a+turn))*tooth*(1-.72*tip)
        const len=size*t*(reach+skew+teeth*ease(t,.38,1))
        const bendAngle=a-.125*sin(a)+.078*sin(2*a+turn)+.105*t*sin(a+turn)
        const dx=len*sin(bendAngle),dy=len*cos(bendAngle)+size*.252
        const U=u+dx*cos(azimuth)+dy*sin(azimuth),Y=y+dx*sin(azimuth)-dy*cos(azimuth)
        const vein=Math.exp(-65*(1-fold)),groove=Math.exp(-85*(.916-fold)**2)
        const rib=cos(16.4*t-2.41*Math.acos(2*fold-1)+turn*.27)
        const ridge=.092*vein-.039*groove+.051*fold*Math.max(0,rib)**3
        const arch=.128+.066*sin(a+turn)+.061*fold+.038*cup
        const curl=.071*sin(3*a+turn)+.036*tooth+.054*hand*sin(a)
        const margin=ease(t,.72,1),edgeHeight=.013+.006*cup+.009*fold
        const h=.019+size*(.063+(arch+ridge)*sin(PI*t)+.119*tip*t+curl*t*t)
        const d=T.MathUtils.lerp(h,edgeHeight+size*curl*.47,.7*margin)
        return point(U,Y,Math.min(.085,Math.max(.006,d)))
      }
      const width=.851+.176*cos(a*5)+.072*cos(a*10+roll)+.071*cos(a*19)*sin(3*a+azimuth);
      const len=size*width*t,dx=len*sin(a)*.938;
      const dy=len*cos(a)+size*.455;
      const U=u+dx*cos(azimuth)+dy*sin(azimuth),Y=y+dx*sin(azimuth)-dy*cos(azimuth);
      const edge=t*t*t
      const h=.025+size*(.085+.122*sin(t*PI)+.052*cos(a*5)*t+.131*roll*t*t+.062*sin(a*9)*t-.055*edge);
      return point(U,Y,h);
    }
    verts.push(...surface(0,0));colors.push(.87,.87,.87);uv.push(.5,.5);
    for(let j=1;j<=radial;j++)for(let i=0;i<count;i++){
      const t=ruin?j/radial:[0,.117,.252,.391,.521,.651,.77,.87,.951,1][j],a=angle(i);
      verts.push(...surface(a,t));
      // Finer tessellation must not advance the seeded layout of neighbouring leaves.
      const f=.911+.08*cos(5*a)+.055*(j<=3&&(ruin||i<38)?R():.5);
      colors.push(f,f,f);uv.push(.5+.47*t*sin(a),.5+.47*t*cos(a));
      const k=1+(j-1)*count+i,b=1+(j-1)*count+(i+1)%count;
      if(j===1)indices.push(0,k,b);
      else indices.push(k-count,k,b,k-count,b,b-count);
    }
    // Undercut the lobed rim back to the cylindrical bed.
    for(let i=0;i<count;i++){
      const a=angle(i),k=1+(radial-1)*count+i,next=1+(radial-1)*count+(i+1)%count;
      const [x,h,z]=surface(a,ruin?1:1.025),factor=((ruin?.444:.437)-.05*clamp((h-low)/(high-low))-.006)/Math.hypot(x,z);
      verts.push(x*factor,h,z*factor);colors.push(.71,.69,.67);uv.push(.5,.5);
      indices.push(k,k+count,next,next,k+count,next+count);
    }
    const geo=new T.BufferGeometry();geo.setIndex(indices);
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
    mesh(column,lit,geo).userData.stone21='leaf';
    if(!ruin){backing.push(geo);return}
    for(let k=-1;k<=1;k++){
      const v=[],uv=[],idx=[],sec=[[-1,-.005],[-.83,.0005],[-.19,.005],[.19,.005],[.83,.0005],[1,-.005]]
      for(let i=0;i<=8;i++){
        const t=.03+i*.115,a=k*TAU/5,f=1-.89*t*t
        for(let j=0;j<sec.length;j++){
          const [s,b]=sec[j],q=v.length/3
          const [x,h,z]=surface(a+s*f*.008/(size*t+.014),t),scale=1+b*f/Math.hypot(x,z)
          v.push(x*scale,h,z*scale);uv.push((s+1)*.5,t)
          if(i&&j)idx.push(q-7,q-1,q,q-7,q,q-6)
        }
      }
      relief(v,uv,idx,lit,'vein')
    }
  }
  // The stem wraps back between neighbouring bunches. Both its edges and
  // the small terminal curl return to the stone, even in side light.
  function offshoot(u,y,a,j,theta){
    const swing=.24+.038*cos(3*j+theta),h=.245+.027*sin(j*2+theta)
    const arc=[]
    for(let i=0;i<=20;i++){
      const f=i/20,r=(.093+.017*cos(theta+j))*(1-.813*f),angle=PI*(2.58+.34*sin(theta-j))*f
      arc.push([u+a*(swing+r*sin(angle)),y-h+1.14*r*cos(angle)-.024*sin(angle),.027-.014*f])
    }
    trail([[u,y,.013],[u+.105*a,y-.042,.028],[u+.172*a,y-h+.14,.026],...arc],.012,29,lit)
    grapeLeaf(u+.163*a,y-h+.144,-.43*a+theta*.22,.141+.016*cos(j*2),.31+.23*sin(j+theta),[u+.105*a,y-.042,.017])
  }
  for(let strand=0;strand<(ruin?2:3);strand++){
    const offset=[-.157,.397,-.743][strand]*side;
    const waves=3.27+strand*.53+(side===1?.03:-.23),phase=R()*3.2;
    const line=t=>offset+.141*sin(TAU*waves*t+phase)+.035*cos(15*t+phase);
    if(!ruin)canes.push(line)
    const path=[];
    for(let i=0;i<=55;i++){
      const t=i/55;path.push([line(t),high-(high-low)*t,.011+.01*cos(t*22.3)]);
    }
    trail(path,strand===0?.034:.026,ruin?39:64);
    const count=ruin?6:strand===0?7:5;
    for(let j=0;j<count;j++){
      const a=(j%2?1:-1)*side;
      const t=(j+.14+.146*R())/count;
      const v=line(t),y=high-(high-low)*t;
      const u=v+a*(.105+.021*R()),baseY=y-.084-.043*R();
      const k=.86+.281*R();
      const Y=ruin?baseY:Math.max(baseY,low+.027+k*(j%3===1?.34:.409));
      trail([[v,y,.016],[v+.047*a,y+.034,.04],[u-.019*a,Y+.11,.049],[u,Y,.046]],.019,10);
      if(!ruin||j%2===0){
        const twist=[];
        for(let i=0;i<=17;i++){
          const q=i/17,angle=q*PI*2.84-PI*.54,r=.096*(1-q*.831);
          twist.push([v-a*(.03+r*cos(angle)),y+.014-r*sin(angle)-.083,.035+.009*cos(q*PI)]);
        }
        if(!ruin)twist.unshift([v,y,.018])
        trail(twist,.01,ruin?16:strand===0?26:21,lit);
        if(strand===0&&j%2===0){
          const turn=[];
          for(let step=0;step<=22;step++){
            const f=step/22,theta=f*PI*3.31,rad=.139*(1-f*.826);
            turn.push([v+a*(.146-rad*cos(theta)),y-.183+rad*sin(theta)-.126*f,.024+.022*sin(PI*f)]);
          }
          trail([[v,y,.019],[v-.021*a,y-.094,.04],...turn],.012,30,lit);
        }
      }
      const theta=a*(.55+.56*R());
      grapeLeaf(v-.074*a,y-.09,-theta,k*((ruin?.12:.174)+.044*R()),R(),ruin?null:[v,y,.018]);
      if(!ruin&&strand===0)grapeLeaf(u+.079*a,Y-.016,theta+.18,k*(.154+.039*R()),R(),[u-.019*a,Y+.11,.019]);
      if(!ruin&&y>low+.58){
        offshoot(line(t+.187/(high-low)),y-.187,-a,j,theta)
        if(strand>0)grapeLeaf(u+.064*a,Y-.007,theta+.23,k*.157,.42,[u-.019*a,Y+.11,.018])
      }
      if(ruin&&R()<.24)continue;
      // A bunch has an offset shoulder and a conical end, with size and
      // lateral drift varied independently of the other clusters.
      const drift=(R()-.5)*(ruin?.12:.146);
      // Vary the length of the shoulders without changing the seeded
      // count of fruit or displacing the next bunch on the main stem.
      const pair=(j+strand+(side>0?1:0))%3
      const rows=ruin?[3,4,3,2,1]:j%3===1?[[2,4,3,3,1],[3,4,3,2,1],[3,3,4,2,1]][pair]:
        [[2,4,4,3,2,1],[3,4,3,3,2,1],[3,4,4,2,2,1]][pair]
      // V37 · a curved, tapered stone bed replaces the two separate bosses.
      // A shoulder is wider and closer to the shaft than the central fruit.
      const phase=theta*1.7+j*2.2+strand*.88
      const spine=f=>u+drift*f+.021*Math.sin(PI*f)*Math.cos(phase+2*f)
      if(!ruin){
        const v=[],uv=[],idx=[]
        for(let s=0;s<=13;s++)for(let i=0;i<=10;i++){
          const t=s/13,w=i/5-1,f=t*1.11-.073
          const wid=k*(.038+.098*Math.sin(PI*t)**.55*(1.46-t))
          const d=-.006+.069*Math.sin(PI*t)**.57*(1-w*w)**.64
          const q=v.length/3
          v.push(...point(spine(f)+w*wid,Y-k*(.026+.064*(rows.length-1)*f),d));uv.push(i/10,t)
          if(s&&i)idx.push(q-12,q-1,q,q-12,q,q-11)
        }
        relief(v,uv,idx,bark,'bunch')
      }else for(let j=0;j<2;j++){
        const v=(.228+.481*j),du=u+v*drift;
        const bed=round(column,bark,...point(du,Y-k*(.017+.061*rows.length*v),.013),k*(j?.069:.117),k*rows.length*.0193,.062,9);
        bed.rotation.y=du/.413;
      }
      const bunch=[]
      for(let row=0;row<rows.length;row++)for(let i=0;i<rows[row];i++){
        const f=row/(ruin?rows.length:rows.length-1),du=(i-(rows[row]-1)*.5)*.07;
        if(ruin&&R()>.85)continue;
        const r=k*(ruin?.034+.0085*R():.031+.014*R())*(1-(ruin?.088:.122)*f);
        const flank=Math.abs(du)/.105,turn=phase+row*1.73
        const U=ruin?u+du*k+drift*f+.009*(R()-.5):spine(f)+du*k*(1+.086*cos(turn))+.021*(R()-.5)+.009*sin(turn)
        const V=ruin?Y-k*(.027+.064*row+.012*R()):Y-k*(.021+.064*row+.021*R()+du*(.156*sin(phase)+.072*cos(turn))+.006*flank)
        const D=ruin?.042+.031*cos(du*12)+.012*R():Math.min(.119-r,.063+.018*R()-.022*flank**1.7+.008*sin(turn+i*2.31)-.014*f**3)
        const seg=ruin?11:strand===0?16:strand===1?10:11;
        const berry=[U,V,D,r,fruit[(R()*fruit.length)|0],1.06+.116*R(),R()*.23,(R()-.5)*.75,seg]
        if(ruin)fruitRelief(...berry)
        else bunch.push(berry)
      }
      if(!ruin)settle(bunch)
    }
  }
  // Pair a short lateral with a smaller, turned leaf in broad open
  // intervals. Restrict each interstice to one shoot and keep the foot clear.
  if(!ruin)for(const s of [1,2])for(const middle of [.295,.564,.79]){
    let best=.128,spot
    for(let q=-3;q<=3;q++)for(const f of [.34,.52,.69]){
      const t=middle+q*.019,y=high-t*(high-low)
      const a=canes[0](t),b=canes[s](t),u=a+(b-a)*f
      let room=Math.min(abs(u-a),abs(u-b))-.026
      for(const [x,v,size] of blades)room=Math.min(room,Math.hypot(u-x,y-v)-size*.87)
      for(const [x,v,,r] of grapes)room=Math.min(room,Math.hypot(u-x,y-v)-r*1.2)
      if(room>best){best=room;spot=[u,y,t,f]}
    }
    if(!spot)continue
    const [u,y,t,f]=spot,root=canes[f>.5?s:0](t-.042)
    const start=[root,y+.042*(high-low),.016]
    const tilt=Math.atan2(u-root,.207)+.21*cos(y*3.1)
    grapeLeaf(u,y+.049,tilt,Math.min(.158,best*.92),.54+.32*cos(y*4+u),start)
  }
  // Lower the hidden parts of leaves, stems and the supporting bed
  // under each berry. Feather the transition outside the silhouette.
  // Only move the relief inwards, retaining its contact with the shaft.
  for(const geo of backing){
    const p=geo.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=.413*Math.atan2(x,z)
      const radius=Math.hypot(x,z),base=.437-.05*clamp((y-low)/(high-low))
      let d=radius-base
      if(d<=0)continue
      for(const [U,V,D,r] of grapes){
        if(abs(V-y)>2*r||abs(U-u)>2*r)continue
        const s=Math.hypot((u-U)*1.04,(y-V)*.86)/r
        const bed=Math.max(.007,D-r*.48+.079*ease(s,.69,1.79))
        // Round the skirt where the fruit meets the carved stone.
        const blend=Math.max(0,1-abs(d-bed)/.011)
        d=Math.min(d,bed)-.00275*blend*blend
      }
      const scale=(base+d)/radius
      p.setXYZ(i,x*scale,y,z*scale)
    }
    geo.computeVertexNormals()
  }
}
function vinePier(g,side){
  const a=group(g,side*2.716,0,-9.62);
  a.name='远瀛观 · 葡萄柱'
  for(const [y,w,h,m] of [[.086,1.39,.17,stone],[.216,1.294,.092,cream],[.47,1.12,.422,stone],[.714,1.266,.088,white],[.795,1.35,.081,cream]]){
    box(a,m,0,y,0,w,h,w*.83);
  }
  cyl(a,cream,0,3.126,0,.387,.437,4.062,44);
  for(let [y,top,base,h,m] of [[.891,.488,.61,.132,stone],[.999,.5,.498,.086,white],[1.084,.435,.476,.084,stone],[5.171,.415,.402,.082,white],[5.263,.508,.412,.119,stone],[5.49,.631,.499,.352,cream],[5.702,.652,.658,.111,stone]]){
    cyl(a,m,0,y,0,top,base,h,28);
  }
  for(let [y,r,t] of [[.957,.487,.052],[1.086,.448,.026],[5.175,.421,.043],[5.656,.639,.05]])torus(a,white,0,y,0,r,t,PI/2,0,0,28);
  carvedVines(a,side);
  // Deep drooping foliage and folded inner ribs underneath the capital.
  for(let i=-3;i<=3;i++){
    const shoot=group(a,0,4.93,0,i*.562)
    const dy=.132*cos(i*2.32)
    leaf(shoot,cream,[[0,.256,.398],[.04,.11,.456],[-.036,-.218,.444],[.024,-.521+dy,.447]],.122,.094,14)
    for(const hand of [-1,1]){
      const turn=group(shoot);turn.scale.x=hand
      leaf(turn,white,[[0,.105,.442],[.102,.009,.452],[.117,-.201+dy,.449],[.062,-.247+dy,.48]],.062,.078,11)
      scroll(turn,stone,[[.021,.134,.461],[.074,.079,.499],[.089,-.021,.508],[.049,-.123,.504]],.012,8)
    }
  }
  for(let i=-4;i<=4;i++){
    const head=group(a,0,5.117,0,i*.464);
    leaf(head,white,[[0,0,.417],[0,.188,.558],[0,.439,.681],[0,.387,.734]],.115,.088,9);
    if(i%2===0)volute(head,0,.457,.67,.131,i<0?-1:1);
  }
  for(let [y,w,h,m] of [[5.79,1.304,.086,cream],[5.917,1.153,.184,stone],[6.061,1.445,.112,cream],[6.197,1.543,.146,white],[6.343,1.61,.143,stone],[6.485,1.729,.12,cream],[6.651,1.526,.234,cream],[6.863,1.835,.187,white]]){
    box(a,m,0,y,-.023,w,h,1.157+w*.183);
  }
}
// 第十四图中与中券两柱对位的蹲狮。该图标出了外转的头、双瓣环鬃、
// 屈曲后腿和束腰座。背面、獠牙及肢体形状属近似，坐标不能作为实测值。
function thresholdLion(g,side){
  const P=group(g,side*2.716,0,-8.15)
  P.name='远瀛观 · '+(side>0?'东':'西')+'石狮'
  const ash='#c0b39f', pale='#e4d9c8', umbra='#8a7e6e'
  const bands=[[.009,1.25],[.084,1.356],[.187,1.356],[.23,1.24],[.336,1.24],[.359,1.17],[.453,.93],[.51,1.013],[.643,1.013],[.66,.97],[.76,1.196],[.817,1.196],[.82,1.284],[.949,1.284]]
  for(let i=1;i<bands.length;i++){
    const [a,u]=bands[i-1],[b,v]=bands[i]
    const course=cyl(P,i%3?cream:stone,0,(a+b)/2,0,v/Math.SQRT2,u/Math.SQRT2,b-a,4,0,PI/4)
    course.scale.z*=1.044
  }
  for(let j=0;j<4;j++){
    const f=group(P,0,0,0,j*PI/2)
    if(j%2===0)f.scale.z=1.044
    for(let k=-5;k<=5;k++){
      box(f,ash,.115*k,.063,.673,.062,.092,.067,-.14,0,0)
      for(let s of [-1,1])beam(f,cream,[.108*k,.37+(s===1?.382:0),.578],[.099*k,.454+(s===1?.21:0),.482],.013,5)
    }
    for(let [y,w,z,h] of [[.289,1.15,.621,.067],[.577,.91,.508,.094],[.881,1.182,.642,.092]]){
      box(f,ash,0,y,z,w,h,.012);box(f,pale,0,y,z+.009,w-.049,h-.024,.012)
    }
  }
  const G=group(P,0,.95,0,.11*side)
  const mass=(o,x,y,z,a,b,c,m=pale,n=12)=>round(o,m,x,y,z,a,b,c,n)
  mass(G,0,.429,-.05,.339,.364,.481).rotation.x=.35
  mass(G,0,.558,.157,.365,.389,.307)
  mass(G,0,.684,.234,.307,.318,.23)
  for(const s of [-1,1]){
    const o=group(G);o.scale.x=s
    // Haunch, hock, folded paw and upright foreleg in front.
    mass(o,.211,.333,-.187,.197,.246,.266,stone).rotation.x=.14
    mass(o,.231,.197,-.302,.134,.167,.184).rotation.x=.37
    mass(o,.252,.152,-.202,.101,.112,.195,cream).rotation.x=-.24
    mass(o,.205,.419,.218,.117,.222,.162)
    mass(o,.204,.224,.282,.088,.188,.116,cream).rotation.x=-.31
    for(const [x,z] of [[.21,.334],[.273,-.076]]){
      mass(o,x,.084,z,.123,.084,.147,cream)
      for(let i=-1;i<=1;i++)mass(o,x+.069*i,.056,z+.102-.021*i*i,.044,.056,.077,pale,8)
    }
    for(let j=0;j<4;j++){
      const u=.073*j
      leaf(o,cream,[[u,.625,.434-u*.3],[u+.024,.506,.461-u*.33],[u+.051,.376+.073*sin(j),.427-u*.35]],.046,.033,6)
    }
  }
  const head=group(G,0,.834,.183,.334*side)
  head.rotation.x=-.078
  // A continuous ruff with an indented crown, swept fur and incised edges.
  const pts=[],indices=[],uv=[],N=128,B=10
  for(let i=0;i<=N;i++){
    const a=i/N*TAU
    for(let j=0;j<=B;j++){
      const v=j/B,t=a+.33*(1-v)**2
      const radius=.215+.213*v+.013*sin(5*a)*v
      const h=1-.248*Math.exp(-(sin(t)**2)/.082)*v
      const groove=.017*(.51+.49*cos(a*51+1.4*sin(9*a)))*Math.sin(PI*v)
      const z=.153+.076*sin(v*PI)+groove-.074*v+.019*cos(t*4)
      pts.push(radius*sin(t),radius*h*cos(t),z);uv.push(i/N,v)
      if(i&&j){const p=i*(B+1)+j;indices.push(p-B-2,p-1,p,p-B-2,p,p-B-1)}
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();mesh(head,pale,geo)
  for(const s of [-1,1]){
    mass(head,.162*s,0,.017,.257,.374,.195,cream,17).rotation.z=-s*.2
    mass(head,.204*s,.169,.186,.068,.091,.043,cream,10)
  }
  mass(head,0,.019,.176,.237,.206,.174,pale,19)
  mass(head,0,-.104,.317,.204,.092,.119,cream,15)
  mass(head,0,-.091,.34,.198,.057,.124,umbra)
  mass(head,0,-.141,.37,.147,.059,.098,cream)
  for(const s of [-1,1]){
    const o=group(head);o.scale.x=s
    mass(o,.121,.053,.311,.065,.046,.032,ash)
    mass(o,.119,.059,.334,.038,.031,.022,cream)
    mass(o,.117,.062,.353,.016,.017,.007,umbra,8)
    scroll(o,pale,[[.038,.07,.326],[.08,.113,.338],[.144,.122,.311],[.199,.073,.274]],.025,10)
    scroll(o,cream,[[.07,.016,.318],[.124,.012,.323],[.176,.051,.299]],.013,7)
    mass(o,.075,-.03,.37,.114,.08,.114,pale)
    mass(o,.083,.009,.46,.042,.03,.022,stone,8)
    mass(o,.077,.012,.476,.018,.013,.009,umbra,8)
    cyl(o,pale,.106,-.10,.431,.017,.004,.059,8)
    for(let j=0;j<3;j++)scroll(o,cream,[[.03+j*.021,.077,.338],[.04+j*.026,.151,.304],[.045+j*.022,.194,.247]],.009,6)
  }
  mass(head,0,.046,.391,.077,.077,.1,cream)
  mass(head,0,.013,.471,.079,.053,.045,stone)
}

// The references show a narrower central portal and glazed side door leaves.
// Widths fit the post-fire doorway and the engraving, not a scale survey.
// Scaling the existing raised archivolt keeps the crown and roof silhouettes.
const doorWidth=1.90, sideOpening=1.62
function shell(g,M){
  // Clear main hall 12.42 x 8.35. Interior faces x=±6.21, z=-10.35 / -18.70.
  for(const s of [-1,1]){
    arcadeWall(g,4.32*s,-10,4.64,6.64,sideOpening,.35,2.46/2);
    // Tessellate the planes on a common grid so per-vertex sky light
    // can fall off smoothly around the projecting arch and pilasters.
    mesh(g,stone,new T.BoxGeometry(2-doorWidth/2,4.12,.35,6,23,1),
      s*(2+doorWidth/2)*.5,2.06,-10.175);
    box(g,stone,6.42*s,3.32,-14.525,.42,6.64,8.35);
    wing(g,s,M);
    const doorJamb=group(g,4.32*s,0,-10)
    doorJamb.scale.x=sideOpening/2.46
    portal(doorJamb,0,0,2.46,false,false,true)
    thresholdLion(g,s)
    vinePier(g,s);
    // The end pilasters support the moulding, with no floating gap.
    const abutment=group(g)
    abutment.scale.y=(6.84-.44)/5.73
    pier(abutment,6.12*s,-9.84,.72);
    // Bronze-studded open door leaves sit inside the reveals.
    const door=group(g,(doorWidth*.5+.122)*s,0,-10.36,-s*PI*.5);
    door.scale.x=doorWidth/4;
    box(door,walnut,-s*.95,2.022,0,1.93,4.04,.13);
    for(let row=0;row<3;row++){
      box(door,brass,-s*.95,.7+row*1.31,.068,1.66,1.12,.04);
      box(door,lacquer,-s*.95,.7+row*1.31,.093,1.58,1.04,.04);
      box(door,walnut,-s*.95,.7+row*1.31,.113,1.43,.91,.029);
      if(row===1)escutcheon(door,-s*1.47,1.69,.14,1.4);
    }
    // Vertical outlined panels follow the closed leaves in plate XIV.
    for(let j=0;j<3;j++)for(const sign of [-1,1]){
      const relief=group(door,-s*.95,.7+1.31*j,.145)
      relief.scale.x=sign
      scroll(relief,glaze('#8b7656',true),[[0,.437,0],[.199,.363,.004],[.486,.383,.005],[.595,.32,.019],[.447,.131,.023],[.583,-.117,.012],[.338,-.292,.002],[.126,-.339,.019],[0,-.417,.015]],.031,17)
      leaf(relief,glaze('#96805e',true),[[0,-.29,.017],[.133,-.117,.042],[.29,-.063,.032],[.247,.132,.024]],.073,.046,7)
    }
  }
  for(const s of [-1,1]){
    mesh(g,stone,new T.BoxGeometry(2-doorWidth/2,2.52,.35,6,14,1),
      s*(2+doorWidth/2)*.5,5.38,-10.175)
  }
  mesh(g,stone,new T.BoxGeometry(doorWidth,2.52,.35,11,14,1),0,5.38,-10.175)
  box(g,cream,0,3.32,-21.21,13.22,6.64,5.02);
  const back=group(g,0,0,-23.72,PI);
  for(let i of [-1,1])portal(back,4.21*i,0,2.7,false,true);
  // Keep the rear portal on the outside of the envelope. No unknown passage.
  const rearDoor=group(back,0,0,.262)
  portal(rearDoor,0,0,2.7,false,false,true)
  const middle=group(g,0,0,-10)
  middle.name='远瀛观 · 正中券门'
  middle.scale.x=doorWidth/4
  portal(middle,0,0,4,true);cornice(g,0,-17,13.3,14.18,6.84);
  attic(g,M);
  crown(g);
}
function inscription(){
  return print('tablet',1024,'#153c39',c=>{
    for(let [d,w] of [[7,7],[24,4],[38,1.5]]){
      c.strokeStyle='#d1ac63';c.lineWidth=w;c.strokeRect(.375*d,d,512-.75*d,512-2*d)
    }
    for(let x of [32,480])for(let y of [76,436]){
      c.save();c.translate(x,y);c.scale(.375,1);petals(c,0,0,30,8);c.restore();
    }
    c.textAlign='center';c.textBaseline='middle';c.scale(1,2.667);
    c.font='bold 117px "STKaiti","Kaiti SC",KaiTi,"Noto Serif CJK SC",serif';
    c.fillStyle='#072423';c.fillText('觀 瀛 遠',257,101,428);
    c.fillStyle='#efc967';c.fillText('觀 瀛 遠',256,99,428);
  },1,1,.38)
}
// The floor print is registered to room coordinates so that the shadow under
// each support stays attached when viewed from the doorway or along a wall.
function blot(c,x,y,w,h,color='#29150dd0'){
  c.save();c.translate(x,y);c.scale(w,h);
  const grad=c.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,color);grad.addColorStop(.63,'#24170e44');grad.addColorStop(1,'#24170c00');
  c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore();
}
function parterre(){
  return print('hall paving',1024,'#918067',c=>{
    let seed=77144;
    const R=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
    const w=512/18,h=512/12;
    for(let i=0;i<=18;i++)for(let j=0;j<=12;j++){
      const x=w*i,y=h*j;
      c.fillStyle=['#beaa8f','#d2c3aa','#c8b599','#bca68d','#c9b89f'][R()*5|0];
      c.fillRect(x+.25,y+.3,w-.42,h-.52);
      c.strokeStyle='#eaddbc7a';c.lineWidth=.83;c.strokeRect(x+.74,y+.95,w-1.37,h-1.8);
      c.strokeStyle='#8b776a70';c.lineWidth=.45;c.strokeRect(x+2.73,y+3.89,w-5.46,h-7.78);
      for(let k=0;k<6;k++){
        c.beginPath();c.strokeStyle=k%2?'#ffebc926':'#73564511';
        const p=x+R()*w,q=y+R()*h;
        c.moveTo(p-17,q-11);c.bezierCurveTo(p-3,q+2,p+8,q,p+16,q+13);c.stroke();
      }
    }
    for(let i=0;i<=18;i++)for(let j=0;j<=12;j++){
      c.save();c.translate(i*w,j*h);c.scale(1,1.49);c.rotate(PI/4);
      c.fillStyle='#46372d';c.fillRect(-1.7,-1.7,3.4,3.4);
      c.fillStyle='#ae956d';c.fillRect(-.87,-.87,1.74,1.74);c.restore();
    }
    for(let a=0;a<4;a++){
      const grad=c.createLinearGradient(0,0,0,a%2?62:89);
      grad.addColorStop(0,'#21130ce0');grad.addColorStop(.49,'#3420184a');grad.addColorStop(1,'#4a312100');
      c.fillStyle=grad;c.fillRect(0,0,512,91);
      c.translate(512,0);c.rotate(PI/2);
    }
    // The pile casts a soft dark seam at the edge of the carpet.
    for(let i=0;i<7;i++){
      c.strokeStyle='#331f131e';c.lineWidth=i*1.33+1;
      c.strokeRect(118,84,276,344);
    }
    c.translate(256,256);c.scale(512/hallSpan,512/hallDepth);
    const shadow=(x,z,w,d)=>{
      blot(c,x,z,w*.84,d*.94,'#281a10af');
      for(let i of [-1,1])for(let j of [-1,1]){
        const u=x+(w/2-.095)*i,v=z+(d/2-.09)*j;
        blot(c,u,v,.259,.204);blot(c,u,v,.136,.122,'#21150df3');
      }
    };
    shadow(0,-3.365,3.73,.85);
    for(let s of [-1,1]){
      shadow(s*4.069,-3.369,1.488,.753);
      shadow(s*5.73,-.08,.81,3.02);
      for(let a of [-1,1])shadow(s*5.7,-.08+2.72*a,.72,1.65);
      blot(c,2.45*s,-3.987,.38,.32);blot(c,5.99*s,-3.987,.47,.4);
    }
  },1,1,.095);
}
// Drawn silk and stain under vessels use local UVs. Each desk type is
// shared by the matching piece on the opposite side of the room.
function hardwood(width){
  const m=print('rosewood '+width,256,'#5f3727',c=>{
    for(let i=0;i<170;i++){
      c.strokeStyle=i%4?'#2c181213':'#cd80582c';c.lineWidth=.7+i%5;
      c.beginPath();
      const a=i*3.15,h=11*sin(i*.07);
      c.moveTo(0,a);c.bezierCurveTo(190,a+h*1.4,294,a-h*2,512,a+6);c.stroke();
    }
    c.strokeStyle='#a17148';c.lineWidth=4;c.strokeRect(4,14,504,484);
    c.strokeStyle='#381e13';c.lineWidth=2;c.strokeRect(8,24,496,464);
    if(width>3.5){
      for(let s of [-1,1]){blot(c,256+s*187,257,32,115);blot(c,256+s*118,253,51,187)}
      blot(c,256,263,56,189);
    }else if(width>2.4){
      blot(c,71,260,39,115);blot(c,238,302,95,139);blot(c,406,258,63,226);
    }else blot(c,256,257,126,179);
  },1,1,.068);
  if(m.isMaterial){m.roughness=.38;m.bumpMap=m.map;m.bumpScale=.005}
  return m;
}
function silk(g,n,h,fn){
  const fabric=print('silk brocade',256,'#214c45',c=>{
    for(let j=0;j<8;j++)for(let i=0;i<6;i++){
      c.strokeStyle='#c7af745d';c.lineWidth=1.83;
      petals(c,(i+.5)*512/6,(j+.5)*64,23,6,.42);
    }
    c.fillStyle='#513826';c.fillRect(0,476,512,36);
    c.fillStyle='#b38a4e';c.fillRect(0,480,512,15);c.fillRect(0,504,512,4);
  },1,1,.092);
  if(fabric.isMaterial){fabric.vertexColors=true;fabric.side=T.DoubleSide;fabric.name='silk'}
  let p=[],uv=[],colors=[],idx=[];
  for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
    const u=i/n,v=j/h,a=i+(n+1)*j;
    const [x,y,z,light]=fn(u,v);
    p.push(x,y,z);uv.push(u,v);colors.push(light,light,light);
    if(i<n&&j<h)idx.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(idx);geo.computeVertexNormals();mesh(g,fabric,geo);
}
function drapery(g){
  const tie=glaze('#b98143',true);
  for(let a of [-1,1]){
    silk(g,22,10,(u,v)=>{
      const t=a>0?u:1-u,fold=cos(t*TAU*5+.84*v);
      const gather=Math.min(1,abs((v-.39)*2.65)),w=.36+.47*gather;
      return [a*(3.738-w*(1-t)),1.125+3.4*v+.055*fold*(1-v),.34+.061*fold+.13*(1-gather),.84+fold*.31];
    });
    cyl(g,tie,3.535*a,2.44,.531,.029,.034,.458,8,0,0,PI*.5);
    for(let i of [0,1]){
      const x=a*(3.326+.115*i);
      beam(g,tie,[3.45*a,2.448,.531],[x,2.284-i*.124,.539],.013,6);
      ball(g,tie,x,2.275-i*.124,.539,.045,.058,.044,7);
      cyl(g,'#a76f37',x,2.149-i*.124,.539,.018,.052,.185,9);
    }
  }
  for(let k=-1;k<=1;k++){
    silk(g,34,5,(u,v)=>{
      const curve=sin(PI*u),fold=sin(u*TAU*8+.6*v);
      return [(k+u-.5)*2.48,4.524-(1-v)*(.33+.315*curve+.024*fold),.562+.077*fold+.026*curve,.81+.28*fold+.16*curve];
    });
    for(let i=0;i<25;i++){
      const u=(i+.5)/25;
      cyl(g,'#ad8d54',(k+u-.5)*2.48,4.161-.315*sin(PI*u),.564,.012,.021,.084,5)
    }
  }
  box(g,walnut,0,4.548,.425,7.68,.132,.327);
  box(g,tie,0,4.507,.599,7.63,.045,.04);
}
function table(g,x,z,w,d,h=1){
  const G=group(g,x,0,z);
  for(let s of [-1,1])for(let t of [-1,1]){
    const X=s*(w*.5-.095),Z=t*(d*.5-.09);
    box(G,walnut,X,h*.5,Z,.112,h,.103);box(G,brass,X,h*.125,Z,.12,.05,.12);
    box(G,walnut,X,.08,Z,.15,.11,.132);
    box(G,lacquer,X,.41*h,Z,.129,.32*h,.123);
  }
  box(G,ink,0,.82*h,0,w-.12,.22*h,d-.15);
  box(G,brass,0,.91*h,0,w,.04*h,d);
  box(G,hardwood(w),0,.969*h,0,w+.08,.062*h,d+.05);
  box(G,walnut,0,.884*h,0,w+.035,.024,d+.018);
  for(let a of [-1,1]){
    const x=a*(w*.5-.082);
    const pts=[[0,.04],[-.03,.155],[.02,.492],[.023,.67],[-.072,.753],[-.18,.779]];
    const leg=new T.CatmullRomCurve3(pts.map(([u,v])=>new T.Vector3(x+u*a,v*h,d*.5-.027)));
    mesh(G,lacquer,new T.TubeGeometry(leg,12,.046,7,false));
    volute(G,x-.143*a,h*.631,d*.5-.074,.091,a,'#744130');
  }
  box(G,lacquer,0,.73*h,0,w-.09,.04*h,d-.08);
  const count=Math.max(1,Math.floor(w/.77));
  for(let i=0;i<count;i++){
    const W=(w-.38)/count,X=(i+.5-count*.5)*W;
    box(G,lacquer,X,.82*h,d*.5-.07,W-.04,.13*h,.04);
    box(G,brass,X,.82*h,d*.5-.043,.13,.062*h,.02);
    torus(G,brasslit,X,.79*h,d*.5-.015,.042,.009,0,0,0,12);
  }
  return G;
}
// Lathed blue-and-white and celadon vessels. The painted bands are aligned
// to the foot, shoulder and neck rings of the actual profile.
function porcelain(blue){
  const m=print(blue?'cobalt scroll':'celadon scroll',512,blue?'#e1d9bd':'#588575',c=>{
    const ink=blue?'#234461':'#dcb982';
    const deep=blue?'#2b4862c9':'#133d37a1';
    c.strokeStyle=ink;
    for(let d of [43,58,83,100,229,243,269,308,317,424,435,482]){
      c.lineWidth=d%2?3:5;inkLine(c,0,d,512,d);
    }
    for(let j=0;j<12;j++){
      const x=(j+.5)*512/12;
      c.strokeStyle=deep;c.lineWidth=2;
      petals(c,x,148,19,6,.67);petals(c,x,289,9,8,.33);
      c.beginPath();c.moveTo(x,175);c.bezierCurveTo(x-24,212,x-16,215,x,229);
      c.bezierCurveTo(x+16,215,x+24,212,x,175);c.stroke();
      c.beginPath();c.arc(x,243,21,0,PI);c.stroke();
      c.beginPath();c.arc(x,424,21,PI,TAU);c.stroke();
    }
    for(let j=0;j<6;j++){
      const x=(j+.5)*512/6;
      c.strokeStyle=ink;c.lineWidth=2.8;
      petals(c,x,365,39,11);petals(c,x,365,20,7,.23);
      for(let p of [-1,1]){c.strokeStyle=deep;c.lineWidth=1.75;petals(c,x+43,365+p*19,13,5,.5)}
    }
    const glaze=c.createLinearGradient(0,0,0,512);
    for(const [pos,c0] of [[0,'#15151990'],[.19,'#ffffff18'],[.39,'#24180940'],[.54,'#ffffff3c'],[.713,'#4b290b0a'],[.86,'#1d131264'],[1,'#1b0e0fa1']])glaze.addColorStop(pos,c0);
    c.fillStyle=glaze;c.fillRect(0,0,512,512);
  },1,1,.085);
  if(m.isMaterial){m.roughness=.236;m.bumpMap=m.map;m.bumpScale=.004}
  return m;
}
function silkPanel(){
  return print('gold thread',512,'#25403a',c=>{
    c.save();c.scale(1,.159);c.strokeStyle='#b28b4f';
    for(let j=0;j<3;j++){
      const d=13+j*11;c.lineWidth=j===1?6:3;c.strokeRect(d,d,512-2*d,3218-2*d);
    }
    for(let j=0;j<5;j++){
      const y=385+j*614,a=PI*j*.31;
      c.strokeStyle='#d8b46d';c.lineWidth=6;petals(c,256,y,144,9,a);petals(c,256,y,76,9,a+.34);
      for(let s of [-1,1]){
        c.strokeStyle='#ae9259';c.lineWidth=5;
        c.beginPath();c.moveTo(256,y-278);c.bezierCurveTo(275+s*174,y-126,255+s*211,y-137,256+s*193,y);
        c.bezierCurveTo(255+s*211,y+121,257+s*177,y+130,256,y+278);c.stroke();
        c.strokeStyle='#cba15b';petals(c,256,y+s*191,33,5,a);
      }
    }
    c.restore();
  },1,1,.18);
}
function lamplight(){
  return print('lantern silk',256,'#fae1b4',c=>{
    const grad=c.createRadialGradient(256,256,24,256,256,311);
    grad.addColorStop(0,'#fff5d1');grad.addColorStop(.47,'#edd3a1');grad.addColorStop(1,'#995633');
    c.fillStyle=grad;c.fillRect(0,0,512,512);
    c.strokeStyle='#99522d8e';c.lineWidth=7;
    for(let i=0;i<4;i++){
      c.strokeRect(21,23,102,88);inkLine(c,76,0,76,182);inkLine(c,0,72,195,72);
      c.translate(512,0);c.rotate(PI/2);
    }
    c.strokeStyle='#8c532b85';c.lineWidth=4;
    petals(c,256,256,116,12,.36);petals(c,256,256,65,12,.24);
    for(let j=0;j<90;j++){c.strokeStyle=j%2?'#fff9da2a':'#3516080d';c.lineWidth=2;inkLine(c,0,j*5.8,512,j*5.8)}
  },8,1,.99);
}
function paperShade(c){
  // Suggestions of distant foliage filtered through the lattice paper.
  let seed=16181;
  const r=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  for(let j=0;j<3;j++){
    const start=r()*291,end=r()*245+230;
    c.beginPath();c.moveTo(start,516);c.quadraticCurveTo(start+44,273,end,96);
    c.strokeStyle='#4f562317';c.lineWidth=11;c.stroke();
    for(let k=0;k<185;k++){
      const x=end+(r()+r()-1)*163,y=95+(r()+r()-1)*174;
      c.fillStyle='#4647270a';c.beginPath();c.ellipse(x,y,r()*26+9,r()*12+4,r()*TAU,0,TAU);c.fill();
    }
  }
  for(let j=0;j<4;j++){
    const grad=c.createLinearGradient(0,0,0,82);
    grad.addColorStop(0,'#402d2290');grad.addColorStop(.5,'#573d291a');grad.addColorStop(1,'#36251b00');
    c.fillStyle=grad;c.fillRect(0,0,512,82);c.translate(512,0);c.rotate(PI/2);
  }
}
function pot(g,x,y,z,k,m,flowers=false){
  const G=group(g,x,y,z);G.scale.setScalar(k);
  const pts=[[.17,0],[.18,.06],[.20,.10],[.29,.34],[.31,.47],[.29,.58],[.23,.66],[.12,.71],[.11,1.02],[.15,1.09],[.16,1.13],[.12,1.13],[.09,1.07]];
  const painted=flowers||m===china;
  mesh(G,painted?porcelain(m==='#e0dcc6'||m===china):glaze(m),new T.LatheGeometry(pts.map(([u,v])=>new T.Vector2(u,v)),painted?24:15));
  for(let [H,r] of [[.06,.179],[.71,.119],[1.11,.158]])torus(G,brass,0,H,0,r,.012,PI*.5,0,0,15)
  if(flowers){
    cyl(G,walnut,0,.023,0,.248,.262,.058,16);
    cyl(G,glaze('#a6804f',true),0,.059,0,.227,.245,.029,16);
    for(let i=0;i<6;i++){
      const d=cos(2.3*i)*(.35+.08*i),h=1.64+.43*sin(i*1.14)+i*.05,z=.31*sin(3.4*i);
      const bend=[d*.46+.064*sin(i*2),1.21+.17*cos(i),z*.43];
      beam(G,walnut,[0,1.02,0],bend,.015,5);beam(G,walnut,bend,[d,h,z],.011,4);
      for(let k=1;k<=4;k++){
        const a=.2*k;const s=k%2===0?1:-1;
        let target=ball(G,i%2===0?'#5e7635':'#43592f',a*d+s*.064,1.09+a*(h-1.09),a*z,.121,.028,.042,5);
        target.rotation.z=.55*s;
      }
      for(let j=0;j<5;j++){
        const a=j*TAU/5+i*.333,r=.037+.015*sin(i*.84);
        const petal=ball(G,i%2===0?'#954034':'#db9178',d+r*cos(a),h+r*sin(a),z+.012*sin(a*3),r*1.21,r*.74,.016,5);
        petal.rotation.z=a;petal.rotation.y=.29*sin(i+j);
      }
      ball(G,brasslit,d,h,z+.027,.023,.024,.016,5);
    }
  }
}
function lantern(g,x,y,z,scale){
  const G=group(g,x,y,z);G.scale.setScalar(scale);
  const paper=lamplight();
  cyl(G,paper,0,0,0,.28,.28,.86,8);
  for(let i=0;i<8;i++)box(G,walnut,.277*cos(i*PI/4),0,.277*sin(i*PI/4),.029,.88,.029);
  for(let s of [-1,1]){
    cyl(G,walnut,0,s*.453,0,.35,.35,.09,8);
    cyl(G,brass,0,s*.505,0,.29,.29,.04,8);
    cyl(G,walnut,0,s*.553,0,.225,.225,.07,8);
  }
  for(let s of [-1,1]){
    cyl(G,glaze('#cd9957',true),0,s*.394,0,.294,.294,.027,8);
    cyl(G,glaze('#bd8743',true),0,s*.474,0,.357,.357,.024,8);
    for(let j=0;j<8;j++){
      const a=(j+.5)*PI/4;
      box(G,walnut,.262*sin(a),s*.296,.262*cos(a),.073,.073,.023,0,a,PI/4);
      ball(G,brasslit,.278*sin(a),s*.296,.278*cos(a),.017,.017,.017,4);
    }
  }
  ball(G,brass,0,-.623,0,.073,.075,.073,6);
  cyl(G,lacquer,0,-.859,0,.036,.064,.37,7);
  for(let j=0;j<9;j++){
    const a=j*TAU/9;
    beam(G,j%2?'#9d3e2c':'#88412b',[.023*cos(a),-.699,.023*sin(a)],[.079*cos(a),-1.04-.026*sin(j*2),.079*sin(a)],.012,4);
  }
  cyl(G,brass,0,-.706,0,.042,.043,.046,9);
  beam(g,brass,[x,y+.52*scale,z],[x,5.98,z],.019,6);
}
// Recessed gilded slips and stepped hardwood picture frames cast a narrow
// shadow across the silk. Their depth stays within the existing wall trim.
function frame(g,x,y,z,w,h){
  const metal=glaze('#a17e47',true);
  for(let s of [-1,1]){
    for(let [offset,height,depth,m] of [[.015,.04,.068,walnut],[.034,.019,.082,metal],[.061,.032,.06,lacquer]]){
      box(g,m,x,y+s*(h*.5+offset),z,w+offset*2,height,depth);
      box(g,m,x+s*(w*.5+offset),y,z,height,h+2*offset,depth);
    }
    for(let t of [-1,1]){
      const corner=group(g,x+s*(w*.5+.033),y+t*(h*.5+.033),z+.042);
      for(let [x,y,a,b] of [[.061,0,.149,.028],[0,.061,.028,.149],[.079,.061,.018,.079],[.061,.079,.079,.018]]){
        box(corner,metal,-x*s,-y*t,0,a,b,.014);
      }
      round(corner,metal,-s*.014,-t*.014,.012,.019,.019,.011,7);
    }
  }
}
function book(g,x,y,z,w,d,a,blue){
  const o=group(g,x,y,z,a),cover=blue?'#244a4a':'#332d30';
  box(o,'#cabb97',0,0,-.003,w-.022,.047,d-.013);
  for(let i of [-1,1])box(o,cover,0,i*.027,0,w,.009,d);
  box(o,cover,-w*.5+.009,0,0,.026,.054,d);
  for(let j=-2;j<=2;j++){
    const u=d*j*.198;
    box(o,'#d0bd8d',-.5*w+.012,.031,u,.057,.004,.007);
    box(o,'#ceb37f',-.5*w-.004,0,u,.006,.061,.008);
  }
  box(o,'#d1c5ac',w*.27,.033,-d*.155,w*.188,.003,d*.49);
  for(let i=-2;i<=2;i++)box(o,'#665441',w*.27,.035,d*(-.16+i*.075),w*.091,.002,.007,0,i*.17);
}
// The study objects are conjectural furnishings. No inscription is
// attributed to the historic hall or reproduced from a manuscript.
function brushes(parent,x,h,z){
  const stand=group(parent,x,h,z);
  cyl(stand,walnut,0,.018,0,.113,.119,.036,18);
  cyl(stand,porcelain(true),0,.115,0,.101,.098,.19,20);
  cyl(stand,ink,0,.212,0,.087,.087,.004,18);
  for(let y of [.038,.21])torus(stand,brass,0,y,0,.102,.007,PI/2,0,0,18);
  for(let j=0;j<6;j++){
    const a=j*2.49,r=.12+.021*sin(j*13),height=.41+.067*cos(j*6.97);
    const tip=[r*cos(a),height,r*sin(a)];
    beam(stand,j%2?walnut:'#a77942',[0,.058,0],tip,.01,7);
    const ferrule=group(stand,...tip);
    ferrule.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...tip).normalize());
    cyl(ferrule,brass,0,-.012,0,.013,.011,.024,7);
    cyl(ferrule,j%2?'#372a21':'#b09874',0,.03,0,.001,.014,.061,8);
  }
}
function reading(g,x,z,M,s){
  const G=group(g,x,0,z,-s*PI/2);
  const desk=table(G,0,.44,3.02,.81,.83);
  pot(desk,-1.12,.83,0,.54,verdigris,true);
  brushes(desk,-.678,.831,-.118);
  for(let i=0;i<4;i++){
    book(desk,.91,.861+i*.063,.03,.45,.62,.057*i,i%2===0);
  }
  box(desk,china,-.11,.84,.11,.83,.012,.42);
  for(let i of [-1,1])cyl(desk,china,-.11+i*.41,.865,.11,.043,.043,.48,10,PI*.5);
  for(let i=0;i<5;i++)for(let j=0;j<7-(i%3);j++){
    const mark=group(desk,-.301+.079*i,.848,-.037+j*.041,.2*sin(j*i-.68));
    box(mark,ink,0,0,0,.017,.001,.003);
    box(mark,ink,.004,.0001,.003,.002,.001,.012,0,-.17+.21*cos(i*7+j));
  }
  box(desk,'#a0422f',.132,.849,.236,.036,.002,.036);
  beam(desk,brass,[.29,.851,.25],[.51,.882,-.18],.015,6);
  box(desk,'#282826',.414,.854,-.05,.144,.046,.23);
  // Light through paper lattice windows.
  for(let k=-1;k<=1;k++){
    box(G,M.window,2.396*k,2.586,.04,2.16,3.02,.07);
    for(let a of [-1,1]){
      box(G,walnut,k*2.396+a*1.095,2.586,.13,.087,3.18,.14);
      box(G,brass,k*2.396+a*1.024,2.586,.145,.021,3.12,.068);
      box(G,walnut,k*2.396,2.586+a*1.52,.138,2.24,.103,.15);
    }
    box(G,walnut,k*2.396,2.586,.114,2.21,.051,.08);
    box(G,walnut,k*2.396,2.586,.12,.052,3.08,.075)
  }
  box(G,walnut,0,1.014,.165,7.26,.089,.33);
  drapery(G);
  for(let k of [-1,1]){
    let cabinet=table(G,2.72*k,.47,1.65,.72,1.04);
    pot(cabinet,0,1.04,0,.56,k===s?'#bfcfc9':'#bc713f');
  }
}
function botanical(flip) {
  return print(flip?'plum blossom':'bamboo',512,'#eadbbb',c=>{
    c.strokeStyle='#8a6539';c.lineWidth=7;c.strokeRect(4,4,504,504);
    c.save();c.beginPath();c.rect(8,8,496,496);c.clip();
    if(flip){c.translate(512,0);c.scale(-1,1)}
    let seed=flip?508:134;
    const R=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
    const leaf=(x,y,a,w,l)=>{
      c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);
      c.quadraticCurveTo(l*.43,-w*.74,l,0);c.quadraticCurveTo(l*.33,w,0,0);
      c.closePath();c.fillStyle=R()>.48?'#2a4237d7':'#608069cc';c.fill();c.restore();
    };
    for(let i=0;i<3;i++){
      let x=14+i*71,y=504,a=-1.45+.1*i;
      const count=4+i,h=115-i*24;
      for(let j=0;j<count;j++){
        const u=x+h*cos(a),v=y+h*sin(a);
        c.strokeStyle=flip?'#543723':'#40523b';c.lineWidth=15-1.46*j-i*2;
        inkLine(c,x,y,u,v);c.lineWidth=3;inkLine(c,u-8,v-1,u+8,v+1);
        if(flip)a+=R()*.86-.34;
        else a+=R()*.1-.038;
        for(let k=0;k<2;k++){
          let p=u,q=v;
          const turn=k===0?.59:-.24;
          const angle=a+turn+R()*.64;
          for(let n=0;n<4;n++){
            const T=angle+R()*.4;
            const r=p+cos(T)*37,t=q+sin(T)*37;c.lineWidth=3.5-n*.66;
            c.strokeStyle='#3a4536';inkLine(c,p,q,r,t);
            p=r;q=t;
            if(flip&&R()>.24) {
              const f=5+8*R();
              c.fillStyle=R()>.46?'#ab49439f':'#d28268db';
              for(let m=0;m<5;m++){
                c.beginPath();c.arc(r+f*.61*cos(TAU*m/5),t+f*.61*sin(TAU*m/5),f*.54,0,TAU);c.fill()
              }
              c.fillStyle='#765333';c.beginPath();c.arc(r,t,2.3,0,TAU);c.fill();
            }
            else if(!flip)leaf(r,t,T+(n%2?.8:-.8),7+R()*9,28+R()*48);
          }
        }
        x=u;y=v;
      }
    }
    c.restore();c.fillStyle='#a4533b';c.fillRect(flip?36:438,46,15,26);c.fillRect(flip?36:438,78,15,14);
  },1,1,.22)
}
function interior(g,M){
  const G=group(g,0,0,-14.525);
  box(G,M.paving,0,.012,0,hallSpan,.024,hallDepth);

  box(G,M.vault,0,6.02,0,12.41,.12,8.35);
  const back=-4.175;
  for(let s of [-1,1]){
    box(G,M.wall,s*6.188,3,0,.034,6,8.35);
    box(G,M.wall,s*4.102,3,4.161,4.196,6,.027);
    box(G,walnut,s*6.007,4.87,0,.37,.24,8.35);
    box(G,brass,s*6.007,4.744,0,.386,.037,8.35);
    box(G,walnut,s*6.021,.46,0,.328,.92,8.35);
    box(G,walnut,s*4.12,.46,4.1,4.155,.92,.147);
    box(G,walnut,s*4.12,5.08,4.1,4.155,.31,.21);
    // An inside view of the entrance with fluted trim.
    box(G,M.wall,s*(3.004+doorWidth/2)*.5,2.065,4.161,3.004-doorWidth/2,4.13,.027);
    box(G,walnut,(doorWidth/2+.115)*s,2.07,4.07,.19,4.14,.18);
    box(G,brass,(doorWidth/2+.115)*s,2.07,3.97,.035,4.08,.046);
    for(const k of [-1,1]){
      box(G,walnut,s*4.32+k*.402,1.853,4.118,.799,3.697,.066)
      box(G,lacquer,s*4.32+k*.402,.91,4.065,.707,1.56,.044)
      box(G,M.window,s*4.32+k*.402,2.735,4.065,.707,1.59,.044)
      escutcheon(G,s*4.32+k*.18,1.239,4.021,.8)
    }
  }
  box(G,walnut,0,5.06,4.102,4.17,1.88,.16);
  box(G,brass,0,4.21,3.99,4.48,.08,.11);
  for(let i=-2;i<=2;i++)cartouche(group(G,1.56*i,4.627,3.933,PI),0,0,0,.357);
  for(let i=-2;i<=2;i++){
    box(G,ink,i*2.384,5.72,0,.227,.47,8.35);box(G,brass,i*2.384,5.481,0,.23,.044,8.35);
  }
  for(let i=-1;i<=1;i++){
    box(G,walnut,0,5.388,i*3.42,12.404,.32,.24);
    box(G,brass,0,5.211,i*3.42,12.404,.039,.264);
  }

  const B=group(G,0,0,back+.02);
  box(B,M.wall,0,2.99,0,12.41,5.98,.032);
  for(let i=-3;i<=3;i++){
    box(B,walnut,i*1.77,.56,.026,1.77,1.12,.17);
    box(B,brass,i*1.77,.557,.116,1.62,.842,.019);
    box(B,lacquer,i*1.77,.56,.129,1.569,.799,.015);
    box(B,walnut,i*1.77,.57,.148,1.49,.711,.032);
    for(let k of [-1,1])box(B,gilt,i*1.77+.714*k,.57,.166,.023,.639,.008);
  }
  box(B,walnut,0,1.11,.08,12.3,.096,.287);
  box(B,walnut,0,4.926,.08,12.3,.216,.327);
  box(B,brass,0,4.811,.09,12.3,.046,.336);
  for(let s of [-1,1]){
    for(let x of [2.45,5.99]){
      cyl(B,walnut,x*s,2.52,.175,.14,.17,5.04,12);
      for(let Y of [.17,.34,1.1,4.32,4.53,4.674])cyl(B,brass,x*s,Y,.175,.184,.184,.064,12);
    }
    box(B,walnut,4.09*s,2.827,.062,2.48,3.096,.1);
    box(B,M.wall,4.09*s,2.827,.12,2.31,2.956,.048);
    frame(B,4.09*s,2.827,.161,2.31,2.956);
  }
  box(B,walnut,0,4.058,.173,2.7,1.075,.23);
  box(B,inscription(),0,4.058,.305,2.56,.96,.052);
  box(B,brass,0,2.27,.123,2.82,2.41,.133);
  box(B,M.wall,0,2.27,.205,2.679,2.314,.061);
  frame(B,0,2.27,.248,2.679,2.314);
  frame(B,0,4.058,.335,2.56,.96);
  // No conjectural desk, seals, incense burners, still-life paintings or lamps.
}
function weathered(){
  return print('limestone',512,'#b0a691',c=>{
    let r=345;const next=()=>(r=Math.imul(r,1664525)+1013904223>>>0)/4294967296;
    for(let i=0;i<11500;i++){
      const s=i<120?60:i<1200?14:4;
      c.fillStyle=next()>.52?'#3f332514':'#fff7df26';
      c.beginPath();c.arc(next()*512,next()*512,s*(.15+next()*.85),0,TAU);c.fill()
    }
    for(let i=0;i<27;i++){
      c.strokeStyle='#4a33261a';c.lineWidth=.8+next()*2;
      let x=512*next(),y=512*next();
      c.beginPath();c.moveTo(x,y);for(let k=0;k<13;k++){x+=22*next()-8;y+=next()*12;c.lineTo(x,y)}c.stroke();
    }
  });
}
function broken(g){
  const m=weathered();
  let seed=628765;
  const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const pale='#c7beab',grey='#9f9682',dust='#968d7c';
  function fracture(x,y,z,w,h,d,angle=0){
    const geo=new T.BoxGeometry(w,h,d,2,2,2),p=geo.attributes.position;
    const shift=new Map;
    for(let i=0;i<p.count;i++){
      const key=[p.getX(i),p.getY(i),p.getZ(i)].join(':');
      if(!shift.has(key))shift.set(key,[p.getX(i)+(.5-rnd())*Math.min(.17,w*.32),p.getY(i)+(.5-rnd())*Math.min(.26,h*.36),p.getZ(i)+(.5-rnd())*Math.min(.18,d*.4)]);
      p.setXYZ(i,...shift.get(key));
    }
    geo.computeVertexNormals();mesh(g,rnd()>.3?m:grey,geo,x,y,z,(.5-rnd())*.23,angle,(.5-rnd())*.23);
  }
  // Plinth footprint and isolated masonry. Central gap remains passable.
  for(let s of [-1,1]){
    for(let i=0;i<17;i++){
      const z=-7.54-i*.947;
      for(let x of [6.35,11.12]){
        const h=.19+.3*rnd();box(g,m,x*s,h*.5,z,.45,h,.932,0,rnd()*.04)
      }
      if(i%3===0)fracture(s*(7.1+3.35*rnd()),.21,z,.74,.52,.53,rnd()*TAU);
    }
    for(let i=0;i<5;i++)box(g,m,s*(6.89+i*.913),.19,-7.265,.88,.38,.55);
    for(let x of [7.14,10.9]){
      const X=x*s;
      box(g,pale,X,.34,-7.3,.94,.25,.86);
      fracture(X,.65,-7.3,.75,.52,.71);
      if(x===7.14&&s===1){box(g,m,X,1.72,-7.3,.62,1.84,.62);fracture(X,2.76,-7.31,.71,.41,.67)}
    }
    for(let i=0;i<5;i++)box(g,m,s*(2.56+.824*i),.15,-10.03,.794,.3,.64);
    for(let i=0;i<19;i++){
      let x=2.92+3.14*rnd(),z=-10.54+2.92*rnd();
      fracture(x*s,.12+rnd()*.14,z,.31+.71*rnd(),.17+.41*rnd(),.33+.45*rnd(),rnd()*TAU);
    }
    // Dissociated pier / arch springer fragment.
    let X=s*5.78,H=s<0?4.45:4.07;
    box(g,m,X,.59,-10.06,1.04,.7,.78);
    box(g,pale,X,.957,-10.06,1.08,.14,.84);
    box(g,m,X,(H+1)*.5,-10.06,.72,H-1,.64);
    for(let dx of [-.24,.24])box(g,pale,X+dx,(H+1)*.5,-9.73,.059,H-1,.06);
    for(let j=0;j<9;j++)box(g,m,X,H-.67-j*.22,-9.723,.136,.125,.07,0,0,.38);
    fan(g,X,H-.31,-9.74,.49,pale);
    for(let j=0;j<2;j++)box(g,m,X,H+.086+j*.16,-10.06,.88+.21*j,.16,.78+.1*j);
    const a=group(g,X-s*1.69,H-.12,-10.08,s<0?PI:0);
    arc(a,m,0,0,-.47,2.04,.71,.92,0,.65,10);
    arc(a,pale,0,0,-.52,1.48,.12,1.04,0,.61,9);
    fracture(X+s*.07,H+.674,-10.08,1.29,.72,.98,-.09);
    box(g,m,X+s*.09,H+1.08,-10.09,1.41,.19,.99,0,0,.024*s);
    // Two carved, standing columns either side of the door.
    X=2.716*s;
    let G=group(g,X,0,-9.53);
    for(let [Y,h,a,b,M] of [[.3,.28,.928,.93,m],[.51,.14,.834,.95,pale],[.76,.38,.56,.79,m],[1,.11,.56,.57,pale],[2.78,3.53,.394,.444,m],[4.59,.14,.437,.47,pale],[4.91,.52,.762,.425,m],[5.21,.12,.78,.726,pale]])cyl(G,M,0,Y,0,a,b,h,30);
    carvedVines(G,s,true);
    for(let i=0;i<7;i++)fan(group(G,0,4.54,0,i*TAU/7),0,0,.43,.573,m);
    for(let [Y,w,h] of [[5.37,1.52,.22],[5.57,1.75,.19],[5.74,1.95,.19],[5.88,2.11,.096]])box(G,m,0,Y,0,w,h,1.47,0,.052*s);
    if(s===1)fracture(X+.46,6.06,-9.53,.7,.31,1.24);
    box(g,m,s*2.711,2.63,-10.55,.745,5.2,.78);box(g,pale,s*2.712,5.23,-10.55,1.02,.23,1.15);
    box(g,m,s*3.592,5.463,-10.55,2.728,.38,1.314);
  }
  for(let j=-10;j<=10;j++){
    box(g,j%4===0?pale:m,j*1.056,.149,-23.42,1.02,.344,.51);
    if(abs(j)<6)box(g,m,j*1.056,.23,-18.82,1.028,.435,.47);
  }
  for(let i=0;i<49;i++)fracture(21.6*rnd()-10.8,.16,-19.14-rnd()*3.64,.34+.48*rnd(),.32+.43*rnd(),.51+rnd()*.363,rnd()*TAU);
}
export function palace(g,old){
  const hall=group(g,0,4.2,0);hall.name=old?'远瀛观 · 历史推演':'远瀛观 · 遗址示意';
  if(old){let M=decorations();shell(hall,M);interior(hall,M)}
  else broken(hall);
  return hall;
}

export {vinePier}
