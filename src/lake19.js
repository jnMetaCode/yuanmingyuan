// 圆明园管理处《圆明园历史桥梁形制研究》印 28，map-30.webp，2408 × 1895。
// 岸线中心读图数字保留图面精度。外圈按顺时针视觉逆向，从西南水口向南。
// Mask the labels first. The two visible lips at each covered neck close
// the main water polygon only. These chords do NOT trace a physical dam.
const south=[
 [1406,953],[1408,962],[1412,976],[1418,1010],[1420,1038],[1422,1068],[1429,1088],
 [1451,1087],[1479,1089],[1493,1088],[1519,1089],[1541,1094],[1557,1098],[1562,1105],
 [1595,1106],[1615,1108],[1630,1106],[1652,1105],[1665,1102],[1681,1100],[1705,1101],
 [1716,1099],[1734,1095],[1752,1087],[1764,1079],[1776,1075],[1782,1074],
 [1788,1076],[1797,1083],[1801,1083],[1814,1080],[1826,1075],[1831,1071],
 [1863,1053],[1869,1048],[1886,1043],[1904,1036],[1916,1030],[1922,1026],[1929,1020],[1940,1012],[1947,1010]
]
const east=[
 [1955,997],[1952,985],[1957,972],[1959,966],[1959,940],[1957,930],
 [1961,915],[1964,906],[1967,895],[1968,888],[1966,876],[1965,861],[1967,850],[1966,842],
 [1962,837],[1961,828],[1961,816],[1956,811],[1950,804],[1951,790],[1952,787],[1948,774],
 [1949,762],[1946,750],[1944,738],[1942,719],[1942,702],[1939,694],[1943,678],[1942,654],[1941,638],
 [1938,614],[1933,609],[1930,591],[1928,571],[1924,569],[1921,553],[1918,546],[1913,541],
 [1904,533],[1885,517],[1871,505],[1858,493],[1854,486],[1841,480],[1832,485],[1826,485]
]
const north=[
 [1807,476],[1790,469],[1777,464],[1763,456],[1750,447],[1732,442],[1710,441],[1699,443],
 [1682,445],[1665,450],[1644,453],[1629,457],[1611,462],[1602,466],[1586,469],[1571,471],
 [1559,472],[1555,471],[1529,476],[1524,478],[1509,480],[1490,485],[1480,492],[1467,501],
 [1458,509],[1453,511],[1445,512],[1432,513],[1421,516],[1407,534]
]
const west=[
 [1407,543],[1410,560],[1409,572],[1405,584],[1399,596],[1386,614],[1382,626],[1380.5,640],[1382,656],
 [1384,676],[1384.5,685],[1382,697],[1378,710],[1373,734],[1371,746],[1366,758],[1364,771],
 [1377,770],[1384,776],[1389,794],[1390,810],[1393,825],[1394.5,842],[1395,858],[1398,873],
 [1398,885],[1400,899],[1399,917],[1393,925],[1386,932],[1377,937],[1368,935],[1366,949],[1386,951]
]
export const outline19=[...south,...east,...north,...west]
export function patch19(waters){
 const d=waters[0].split('M')
 if(d.length!==5||!d[1].startsWith('1368 946 ')||!d[1].endsWith('1369 943Z'))throw Error('福海外岸原图已变，请重新核对岛岸与基图。')
 d[1]=outline19.flat().join(' ')+'Z'
 waters[0]=d.join('M')
}

// Indexed polyline distance on the same plate. All tint samples stay on
// the existing display planes. No bathymetry, beach or retaining wall added.
export function lakeLight19(rings,mXY,waterY){
 const tiles=new Map(), tile=(x,y)=>(x>>4)+256*(y>>4)
 for(const r of rings.slice(0,4))for(let i=0;i<r.length;i++){
  const [x,y]=r[i],[u,v]=r[(i+1)%r.length],a=u-x,b=v-y,k=1/(a*a+b*b||1)
  for(let a0=(Math.min(x,u)-14)>>4;a0<=((Math.max(x,u)+14)>>4);a0++)
  for(let b0=(Math.min(y,v)-14)>>4;b0<=((Math.max(y,v)+14)>>4);b0++){
   const id=a0+256*b0
   if(!tiles.has(id))tiles.set(id,[])
   tiles.get(id).push([x,y,a,b,k])
  }
 }
 const proximity=(x,y)=>{
  const list=tiles.get(tile(x,y))
  if(!list)return 0
  let sq=196
  for(const [u,v,a,b,k] of list){
   const t=Math.min(1,Math.max(0,((x-u)*a+(y-v)*b)*k))
   sq=Math.min(sq,(x-u-a*t)**2+(y-v-b*t)**2)
  }
  return (1-Math.sqrt(sq)/14)**3
 }
 const wet='#407471',dry='#bace8e'
 return function(B,isWet,[a,b,c,d]){
  if(Math.max(d[0],c[0])<1346||Math.min(a[0],b[0])>1984||b[1]<420||a[1]>1126)return false
  const count=Math.max(1,Math.ceil((b[1]-a[1])/3))
  let prev
  for(let j=0;j<=count;j++){
   const t=j/count,y=a[1]+(b[1]-a[1])*t,L=a[0]+t*(b[0]-a[0]),R=d[0]+t*(c[0]-d[0])
   const row=[]
   function emit(x){
    const [u,v]=mXY([x,y]),p=proximity(x,y)
    const w=isWet?1-.78*p+.13*Math.sin(u*.093+Math.cos(.079*v))+.055*Math.cos(.15*v+.04*u):1-.45*p
    row.push([x,B.point([u,isWet?waterY:0,v],isWet?wet:dry,w)])
   }
   emit(L)
   for(let x=Math.ceil((L+.0001)/3)*3;x<R-.0001;x+=3){
    if(x%24===0||tiles.has(tile(x,y)))emit(x)
   }
   emit(R)
   // Stitch each pair of sample rows with a monotone triangulation.
   if(prev)for(let i=0,n=0;i+1<prev.length||n+1<row.length;){
    const p=prev[i][1],q=row[n][1]
    if(n+1===row.length||i+1<prev.length&&prev[i+1][0]<=row[n+1][0])B.face(p,q,prev[++i][1])
    else B.face(p,q,row[++n][1])
   }
   prev=row
  }
  return true
 }
}
