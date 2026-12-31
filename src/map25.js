import {rings,roofs} from './folioData.js'
import {water} from './parkLand.js'
import {spans} from './parkPoints.js'
import {itinerary} from './tour12.js'
import {stops} from './places25.js'
import {pixel} from './imperialPlan.js'

const trace=(c,r)=>{c.moveTo(...r[0]);for(let i=1;i<r.length;i++)c.lineTo(...r[i]);c.closePath()}
const dot=(c,x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
// Keep all coordinates in plate units, render directly into the visible target.
// A second full plate bitmap easily costs 30 MB before browser compositing.
function drawBase(c){
 c.save()
 c.fillStyle='#d8dcd2';c.fillRect(0,0,3225,2324)
 c.fillStyle='#ecedda';c.lineWidth=5;c.strokeStyle='#456f5a';c.beginPath()
 for(const r of rings)trace(c,r)
 c.fill();c.stroke()
 c.beginPath();for(const r of water)trace(c,r)
 c.fillStyle='#84b8b2';c.fill('evenodd');c.strokeStyle='#598e87';c.lineWidth=1;c.stroke()
 c.fillStyle='#a58861';c.beginPath();for(const r of roofs.flat())trace(c,r);c.fill()
 c.strokeStyle='#a6885a'
 for(const [x,z,u,v,w] of spans){c.beginPath();c.lineWidth=w*1.9;c.moveTo(x,z);c.lineTo(u,v);c.stroke()}
 for(const track of itinerary){c.beginPath();c.strokeStyle='#b44738';c.lineWidth=2.8;c.moveTo(...track.points[0]);for(const pt of track.points.slice(1))c.lineTo(...pt);c.stroke()}
 c.restore()
}
export function map25(el,state,small=false,sel=null){
 const c=el.getContext('2d'),w=el.width,h=el.height,[x,y]=pixel(state.x,state.z)
 c.save();c.fillStyle='#e0e4da';c.fillRect(0,0,w,h)
 const s=small?1.05:w/3225
 if(small)c.translate(w/2-s*x,h/2-s*y)
 c.scale(s,s);drawBase(c)
 const d=small?9:18
 c.font='600 '+(small?23:33)+'px serif';c.textBaseline='middle'
 const offsets={qin:[52,-2],lou:[54,-40],xing:[-203,3],shang:[-90,-60],main:[60,24],yuan:[-170,-24],peng:[35,12],han:[42,4],da:[50,-14],guan:[54,8],ying:[50,-69],hai:[-144,2],lake:[-88,18]}
 for(const t of stops){
  const [u,v]=t.p
  if(!small&&['feng','jiu'].includes(t.key))continue
  if(small&&Math.hypot(u-x,v-y)>180)continue
  dot(c,u,v,d+3,'#fbf5df');dot(c,u,v,d,t.added?'#b34e2a':'#174b40')
  if(small&&t!==sel)continue
  const [i,j]=small?[17,18]:offsets[t.key]||[40,-24]
  c.lineWidth=5;c.strokeStyle='#fff9e8';c.fillStyle='#183f38'
  const txt=small?t.name:t.site
  c.strokeText(txt,u+i,v+j);c.fillText(txt,u+i,v+j)
 }
 c.translate(x,y);c.rotate(state.heading);c.beginPath();c.moveTo(0,-d*2.5);c.lineTo(-1.1*d,1.2*d);c.lineTo(0,d*.7);c.lineTo(d*1.1,1.2*d);c.closePath()
 c.fillStyle='#c6361f';c.fill();c.lineWidth=2;c.strokeStyle='white';c.stroke()
 c.restore()
 if(small){c.fillStyle='#224334';c.font='bold 26px serif';c.fillText('北',w/2-13,36)}
}
export function compare25(el,t,hit=null,show=true){
 if(!el)return
 const c=el.getContext('2d'),w=el.width,h=el.height,[x,y]=t.p
 const s=t.key==='lake'?.55:t.west?4:6.3
 c.save();c.clearRect(0,0,w,h);c.translate(w/2,h/2);c.scale(s,s);c.translate(-x,-y);drawBase(c)
 if(t.hall?.base){
  const [j,k]=t.hall.base,ring=roofs[j]?.[k]
  if(ring){c.lineWidth=4/s;c.strokeStyle='#974323';c.beginPath();trace(c,ring);c.stroke()}
 }
 if(show&&t.hall){
  c.save();c.translate(x,y);c.rotate(t.hall.rad)
  c.fillStyle='#144e4a45';c.strokeStyle='#0b5048';c.lineWidth=3/s
  const a=t.hall.width/.9115,b=t.hall.deep/.9115
  c.fillRect(-a/2,-b/2,a,b);c.strokeRect(-a/2,-b/2,a,b);c.restore()
 }
 if(t.archive?.point){const [u,v]=t.archive.point;dot(c,u,v,7/s,'white');dot(c,u,v,5/s,'#876424')}
 dot(c,x,y,5/s,'#093f35')
 if(hit){const [u,v]=pixel(hit.x,hit.z);dot(c,u,v,9/s,'white');dot(c,u,v,6/s,'#b33723')}
 c.restore()
 c.fillStyle='#f8f8efd9';c.fillRect(11,11,123,32)
 c.fillStyle='#1c453a';c.font='600 18px sans-serif';c.fillText('图北 ↑　投影',20,34)
}
