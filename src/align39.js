// Screen space only. The holdout never enters the fit. Inputs alternate image and model.
export function similarity39(p){
 if(p.length!==6||!p.every(q=>q.length===2&&q.every(Number.isFinite)))throw Error('请依次选取三对点')
 const [a,b,c,d,e,f]=p
 const dx=c[0]-a[0],dy=c[1]-a[1],u=d[0]-b[0],v=d[1]-b[1],den=dx*dx+dy*dy
 if(Math.min(den,u*u+v*v)<24**2)throw Error('两处基准太近，请重新选点')
 const m=(dx*u+dy*v)/den,n=(dx*v-dy*u)/den
 const scale=Math.hypot(m,n)
 if(scale<.5||scale>4)throw Error('比例超出 0.5 至 4 倍，请改选相近视角')
 if(Math.min(...[a,c].map(t=>Math.hypot(t[0]-e[0],t[1]-e[1])),...[b,d].map(t=>Math.hypot(t[0]-f[0],t[1]-f[1])))<12)throw Error('检查点太近，请另选一处')
 const angle=Math.atan2(n,m)
 const tx=b[0]-m*a[0]+n*a[1],ty=b[1]-n*a[0]-m*a[1]
 const project=([x,y])=>[m*x-n*y+tx,n*x+m*y+ty]
 const [x,y]=project(e)
 return {scale,angle,project,error:Math.hypot(x-f[0],y-f[1])}
}
