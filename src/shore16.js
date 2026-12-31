import {patch19} from "./lake19.js"
// 肖金亮、殷丽娜，印页 28。沿原图深色岸线手工复读。浮点数保留复算位置，不代表精度。
// Each section is a piece of the same connected polygon. Internal cuts must
// cancel in the shape test and must not grow a bank face across a channel.
const headW=[[811,1319],[821,1323]],footW=[[820,1421],[831,1416]],headE=[[1020,1309],[1024,1306]],footE=[[996,1409],[1000,1423]],footS=[[854,1431],[854,1440]]
export const seams=[headW,footW,headE,footE,footS]
export function seam16(a,b){
 return seams.some(pair=>pair.every(p=>(p[0]===a[0]&&p[1]===a[1])||(p[0]===b[0]&&p[1]===b[1])))
}
const decode=d=>d.match(/[\d.]+ [\d.]+/g).map(k=>k.split(' ').map(Number))
const patches={
 5:r=>[[790,1291],[796,1295],[803,1305],[808,1308],...headW,[832,1318],[839,1317],[853,1313],[878,1308],[894,1308],[911,1297],[918,1289],[925,1298],[936,1303],[962,1306.5],[1009,1306.5],...headE,[1021,1298],[1025,1277],[1031,1268],...r.slice(47)],
 141:()=>[...headW,[819,1326],[810,1337],[808,1344],[811,1350],[811,1355],[808,1367],[810,1381],[812,1388],[820,1400],footW[1],footW[0],[811,1406],[802,1395],[797,1382],[795,1368],[796,1342],[801,1327]],
 142:r=>[...r.slice(0,4),[806,1447],[820,1445],footS[1],footS[0],[845,1433],[838,1429],footW[1],footW[0],[824,1428],[821,1434],[806,1435],[800,1437]],
 21:r=>[...r.slice(0,34),footE[1],footE[0],[986,1415],[979,1424],[961,1431],[939,1428],[912,1437],[898,1436],[889,1438],[875,1436],[869,1432],[857,1430],...footS,[866,1441],[870,1446]],
 86:r=>[footE[1],[1011,1416],[1018,1414],[1027,1418],[1036,1415],[1048,1409],[1060,1408],[1075,1406],...r.slice(11,25),[1077,1366],[1073,1356],[1061,1344],[1048,1341],[1041,1337],[1036,1326.5],[1033,1319],headE[1],headE[0],[1024,1316],[1031,1328],[1038,1342],[1047,1348],[1059,1353],[1065,1364],[1067,1373],[1066,1391],[1063,1394],[1051,1396],[1045,1399],[1034,1396],[1025,1397],[1008,1402],footE[0]]
}
export const originals16={}
export function redraw16(waters){
 patch19(waters)
 for(const [k,change] of Object.entries(patches)){
  if(waters[k].split('M').length!==2)throw Error('岸线图层已更新，请重新配准。')
  originals16[k]=decode(waters[k])
  waters[k]='M'+change(originals16[k]).flat().join(' ')+'Z'
 }
}
// Suppress artificial divider strokes through the five open waterways on
// the relief map while leaving the closed even/odd fill paths intact.
export function bankPath16(waters){
 return waters.map((p,k)=>{
  if(!(k in patches))return p
  const r=decode(p)
  return 'M'+r[0].join(' ')+r.map((a,j)=>{
   const b=r[(j+1)%r.length]
   return (seam16(a,b)?'M':'L')+b.join(' ')
  }).join('')
 }).join(' ')
}
