import * as T from 'three'
const palette={stone:'#bba999',ivory:'#e5d8c9',white:'#f7f0e9',gold:'#cf9b4a',bronze:'#734932',dark:'#3d362e',glass:'#284143',wood:'#593524',red:'#793a28',jade:'#427969',tile:'#226562',roof:'#214e52',brick:'#887864'}
const lib=new Map()
export function mat(a,rough,metal){
 if(a?.isMaterial)return a
 const key=a+':'+rough+':'+metal
 if(!lib.has(key)){
 const m=new T.MeshStandardMaterial({color:palette[a]??a,roughness:rough??({gold:.34,bronze:.39,glass:.23,tile:.4,roof:.52,jade:.52,wood:.57}[a]??.84),metalness:metal??({gold:.42,bronze:.58,glass:.31}[a]??0)})
 m.name=String(a); lib.set(key,m)}
 return lib.get(key)
}
export function mesh(g,m,o,x=0,y=0,z=0,rx=0,ry=0,rz=0){let b=new T.Mesh(o,mat(m));b.position.set(x,y,z);b.rotation.set(rx,ry,rz);g.add(b);return b}
const cube=new T.BoxGeometry(),bases=new Map()
function cached(key,make){if(!bases.has(key))bases.set(key,make());return bases.get(key)}
export function box(g,m,x,y,z,w,h,d,...r){const b=mesh(g,m,cube,x,y,z,...r);b.scale.set(w,h,d);return b}
export function cyl(g,m,x,y,z,rt,rb,h,n=16,...r){let R=Math.max(rt,rb)||1;const b=mesh(g,m,cached('c'+[rt/R,rb/R,n],()=>new T.CylinderGeometry(rt/R,rb/R,1,n)),x,y,z,...r);b.scale.set(R,h,R);return b}
export function ball(g,m,x,y,z,w,h,d,n=10){const b=mesh(g,m,cached('s'+n,()=>new T.SphereGeometry(1,n,Math.max(4,Math.round(n*.6)))),x,y,z);b.scale.set(w,h,d);return b}
export function beam(g,m,a,b,r,n=8){const v=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)),s=cyl(g,m,(b[0]+a[0])/2,(b[1]+a[1])/2,(b[2]+a[2])/2,r,r,v.length(),n);s.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return s}
export function torus(g,m,x,y,z,r,tube,rx=0,ry=0,rz=0,seg=24){return mesh(g,m,cached('t'+[r,tube,seg],()=>new T.TorusGeometry(r,tube,6,seg)),x,y,z,rx,ry,rz)}
export function rand(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
