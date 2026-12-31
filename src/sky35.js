// Diffuse sky at a floor point from a vertical rectangular aperture.
// Integral of d*y/(d²+y²+t²)² over t in [a,b], y in [lo,hi]. Relative
// exposure only. No calibrated luminance, glass or paper transmission.
function strip(d,x,a,b,y) {
 const r=Math.sqrt(y*y+d*d)
 return (Math.atan((b-x)/r)-Math.atan((a-x)/r))/r
}
export function form35(d,x,a,b,lo,hi){
 if(d<=0||hi<=lo||a>=b)return 0
 return .5*d*(strip(d,x,a,b,lo)-strip(d,x,a,b,hi))
}
// Only wingKit31 uses this regular pattern of transoms and window sills.
// A closed centre bay has paper above its lower solid leaf.
export function aperture35(h,cpu){
 const D=h.deep*.5,bay=h.b[0],top=h.column-.64,mid=h.opening
 const [X,Y,Z]=cpu?[-.82,.62,-.365]:[-.53,.69,.45]
 const c=Math.cos(h.rad),s=Math.sin(h.rad),xSun=X*c+Z*s,zSun=Z*c-X*s
 const facing=zSun>0?1:-1,absZ=Math.abs(zSun)
 const panes=[]
 const n=Math.round(h.width/bay)
 for(const side of [1,-1])for(let i=0;i<n;i++){
  const u=bay*(i-(n-1)*.5),door=u===0&&(side===1||h.through)
  const w=door?mid:bay*.5-.095
  panes.push({side,a:u-w,b:u+w,lo:door?0:.78,door})
 }
 // Sample smooth indirect transport on a coarse grid. Two adjacent scanlines
 // are needed at once. Evaluate the sharp direct component at full field resolution.
 const row=new Map(),step=.125
 function sample(i,j){
  const key=i+8192*j
  if(row.has(key))return row.get(key)
  const x=i*step,z=j*step
  let sky=0
  for(const p of panes){
   const dist=Math.max(.075,D-p.side*z)
   sky+=form35(dist,x,p.a,p.b,p.lo,top)*(p.door?1:.48)
  }
  if(row.size>1600)row.clear()
  row.set(key,sky)
  return sky
 }
 const result={sky:0,sun:0}
 return function light(x,z){
  const u=x/step,v=z/step,i=Math.floor(u),j=Math.floor(v),r=u-i,t=v-j
  result.sky=(1-t)*((1-r)*sample(i,j)+r*sample(i+1,j))+t*((1-r)*sample(i,j+1)+r*sample(i+1,j+1))
  result.sun=0
  if(absZ<.001)return result
  const len=(D-facing*z)/absZ
  const hit=x+xSun*len,y=len*Y
  if(y<0||y>top||Math.abs(hit)>=h.width*.5)return result
  const pen=.055+len*.025
  for(const p of panes)if(p.side===facing&&hit>=p.a&&hit<=p.b&&y>=p.lo){
   const edge=Math.min(hit-p.a,p.b-hit,top-y,p.door?1:y-p.lo)
   result.sun=Math.min(1,edge/pen)*(p.door?1:.18)
   break
  }
  return result
 }
}
