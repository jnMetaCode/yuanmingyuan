// V27. Re-evaluate the earlier parametric roof, using the dimensions,
// tapered tubes, UVs and palette of V24 palace.js. Values are inherited
// model parameters. Neither crest heights nor glaze colours have been
// verified against the original building. No historical shape is inferred
// from the appearance of the compressed mesh.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {abs,pow,sin,cos,PI}=Math, TAU=PI*2
function inkLine(c,x1,y1,x2,y2){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}

function finish(key,size,base,draw,rx=1,ry=1){
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas'); canvas.width=canvas.height=size
  const c=canvas.getContext('2d')
  if(!c)return null
  c.fillStyle=base;c.fillRect(0,0,size,size);c.scale(size/512,size/512)
  draw(c)
  const img=c.getImageData(0,0,size,size),p=img.data
  let seed=24401
  const strength=key==='glaze joint'?17:13
  for(let i=0;i<p.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const v=(seed/4294967296-.5)*strength
    p[i]+=v;p[i+1]+=v;p[i+2]+=v
  }
  c.putImageData(img,0,0)
  const t=new T.CanvasTexture(canvas)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
}
function tileCourses(base,hue,key){
  return finish(key,512,base,c=>{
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
}
function firedRoll(){
  return finish('glaze joint',256,'#e3e3dc',c=>{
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
}
function roll(tube,shade,length){
  const {uv}=tube.attributes;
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
}

// Extract only the three original glaze batches. Stone, ridge metalwork,
// finials and other ornaments already present in the packet are untouched.
function assemble(){
  const sets={teal:[],amber:[],rolls:[]}
  function roof(key,base,x,y,z,width,depth,h,topW,topD,bend,ribs=0){
    const frame=new T.Matrix4().multiplyMatrices(base,new T.Matrix4().makeTranslation(x,y,z))
    const main=width>11&&h>3
    const upturn=main?.33:width>10?.146:.063;
    const tiles=['#47747a','#83a59d','#556f84','#668d92','#9e584e','#559186','#536c96','#bb9d70','#516c7b','#86a7a5','#638791','#577293'];
    const point=(k,u,t)=>{
      const a=width+(topW-width)*t,b=depth+(topD-depth)*t;
      const x=[u*a,a*.5,-u*a,-a*.5][k],z=[b*.5,-u*b,-b*.5,u*b][k];
      return [x,h*pow(t,bend)+pow(abs(u)*2,5)*upturn*(1-t),z+(main?.75*t:0)];
    };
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
      sets[key].push(geo.applyMatrix4(frame))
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

        roll(tube,tile,slope.getLength())
        sets.rolls.push(tube.applyMatrix4(frame))
      }
    }
  }
  const translate=(x,y,z)=>new T.Matrix4().makeTranslation(x,4.2+y,z-7.5)
  for(const s of [-1,1]){
    const link=translate(s*7.48,0,-10.01), G=translate(s*10.75,0,-7)
    const o=translate(s*(10.75+1.117),9.49,-7-3.634).scale(new T.Vector3(1.126,.973,1.061))
    roof('teal',G,0,8.23,-10.98,5.48,12.04,1.76,.85,8.47,1.23,22);
    roof('teal',G,.862*s,8.42,-3.35,6.168,6.42,.804,4.685,5.014,1.14,25);
    roof('teal',o,0,3.34,0,4.816,5.144,1.921,.428,.476,.846,19);
    roof('teal',link,0,6.923,-6.824,2.12,14.16,.53,.65,12.092,1.17,8);
  }
  const g=translate(0,6.84-8.6,0)
  const start=Object.fromEntries(Object.entries(sets).map(([k,arr])=>[k,arr.reduce((s,g)=>s+g.index.count/3,0)]))
  roof('teal',g,0,8.91,-17,14.65,15.37,.51,13.29,14.02,1.11,32);
  roof('amber',g,0,9.384,-17,13.752,15.21,1.865,10.331,11.11,1.347);
  roof('teal',g,0,11.664,-16.595,11.705,13.006,5.826,1.761,2.03,1.39,35);

  const result={}
  for (const [key,arr] of Object.entries(sets)){
    const geo=mergeGeometries(arr)
    const ranges=start[key]?[[0,'远瀛观 · 历史推演']]:[]
    ranges.push([start[key],'远瀛观 · 重檐屋面试配'])
    result[key]={geo,ranges}
  }
  return result
}
const keys=new Map([['远瀛观 · teal','teal'],['远瀛观 · amber','amber'],['palace glaze','rolls']])
export function restoreRoof27(scene,i,options={}){
  if(i!==1||scene.userData.glazedRoof27)return
  const palace=scene.getObjectByName('palace')
  if(!palace)return
  const batches=palace.children.filter(o=>o.isMesh&&keys.has(o.material.name))
  if(batches.length!==3||new Set(batches.map(o=>o.material.name)).size!==3)return
  const parts=assemble()
  for(const o of batches){
    const m=o.material,key=keys.get(m.name)
    const {geo,ranges}=parts[key]
    const map=key==='teal'?tileCourses('#244854','#547673','teal'):
      key==='amber'?tileCourses('#bc885b','#efc58d','amber'):firedRoll()
    o.geometry.dispose()
    o.geometry=geo
    o.userData.ranges24=ranges
    if(map){
      m.map=map
      map.anisotropy=options.low?1:4
      m.color.set(0xffffff)
      if(!options.low){m.bumpMap=map;m.bumpScale=key==='rolls'?.006:.007}
    }
    m.userData.glaze15=true
    m.needsUpdate=true
  }
  scene.userData.glazedRoof27=true
}
