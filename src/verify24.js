import * as T from 'three'
import {gaps24} from './gaps24.js'
import {reviewText,places} from './rubric.js'
import {keyHall,pixel} from './imperialPlan.js'
import {outlet} from './objects23.js'

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const keys=['HY','DS','GS','YY','ZD','JZ','FH','PD','HJ']
export function pick24(scene,cam,cv,e){
 const b=cv.getBoundingClientRect(),ray=new T.Raycaster(),objs=[]
 cam.updateMatrixWorld(true);scene.updateMatrixWorld(true)
 scene.traverseVisible(o=>{if(o.isMesh&&!o.userData.skip24&&o.material?.visible!==false&&o.material?.opacity!==0&&o.material?.colorWrite!==false)objs.push(o)})
 ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},cam)
 ray.near=cam.near;ray.far=cam.far
 return ray.intersectObjects(objs,false)[0]
}
export function describe24(hit){
 const {object:o,faceIndex,point}=hit, path=[]
 for(let p=o;p;p=p.parent)path.push(p)
 const flag=k=>path.find(x=>x.userData[k]!=null)?.userData[k],names=path.map(p=>p.name).filter(Boolean)
 const h=keyHall(flag('hall24')),r=flag('ranges24')||[],z=flag('zodiacIndex'),hai=flag('hai24')
 let label=r.findLast?.(a=>a[0]<=faceIndex)?.[1]||names.find(n=>/[一-龥]/.test(n))||hai||'',id,extra=''
 const tree=/树|林影|枝|叶簇|树干/.test(label)
 if(Number.isInteger(z)){
  label='鼠牛虎兔龙蛇马羊猴鸡狗猪'[z]+' · '+(/robe/.test(o.material?.name)?'石身':'生肖组')
  id=({6:'HY-F1',11:'HY-F2',3:'HY-F3'})[z]||(/robe/.test(o.material?.name)?'HY-07':'HY-06')
  extra=id.includes('F')?'暂停修改。保留旧形作比较，不将现有网格认作原件扫描。':'形体、座次和喷口分开核实，现有塑形仍待原件对照。'
 }else if(tree)id='ALL-02'
 else if(h){
  const code=['ZD','JZ','','PD','HJ'][h.site],cat=/顶|檐下|屋|瓦/.test(label)?0:/台明|踏跺|基座/.test(label)?1:/柱身|柱础/.test(label)?2:/梁枋|柱头/.test(label)?3:/御座|宝座|座罩/.test(label)?4:5
  id=code+'-0'+({ZD:[7,5,4,5,8,6],JZ:[5,4,6,6,8,6],PD:[3,4,4,6,8,8],HJ:[3,5,4,6,8,7]})[code][cat]
  extra=h.name+' · 模型设 '+h.b.length+' 间，面宽参数 '+h.width.toFixed(3)+' 模型米，台面相对本地面 '+h.platform.toFixed(3)+' 模型米。整殿参数不代表所点构件实测尺寸。'
  label=h.name+(label&&label!==h.name?' · '+label:'')
 }else if(hai)id=/楼/.test(hai)?'HY-02':/水面/.test(hai)?'HY-05':'HY-10'
 else if(names.includes('screen')){
  id=/御座|宝座/.test(label)?'GS-05':/中屏|旗幡|板心/.test(label)?'GS-06':'GS-04'
  label=label||'弧形石屏及御座组'
  extra='《大美圆明园》494 页可核纹样和明暗。建模仍按图像推演。核验册内「中屏」可叠合查差，缺两面原始点云。'
 }else if(names.includes('arch')||names.includes('pool')){
  id=/鱼/.test(label)?'DS-06':names.includes('pool')?'DS-04':/盘/.test(label)?'DS-05':'DS-07'
  label=label||(names.includes('pool')?'主池组':'石龛与水盘组')
 }else if(names.includes('palace')||names.includes('terrace')){
  id=/葡萄/.test(label)?'YY-06':names.includes('terrace')?'YY-05':'YY-04';label=label||'远瀛观建筑组'
 }else if(/福海/.test(label))id='FH-10'
 else if(/水面与岛岸|水岸示意/.test(label)){
  const [u,v]=pixel(point.x,point.z)
  if(u>=1290&&u<=2040&&v>=300&&v<=1180){
   id='FH-10';extra='点位处于福海研究图矩形范围内，仍需按水系和岛岸辨认具体区段。'
  }else id='ALL-04'
 }
 else if(/石材|石板|石铺/.test(label)||names.includes('court'))id='ALL-01'
 else id='ALL-04'
 const [subject,known,need,sources]=gaps24[id],site=places[keys.indexOf(id.split('-')[0])]
 const title=label||'场景环境 · 分组待细化'
 if(id==='ALL-04')extra='此面尚无单独对照档案。暂列全园地形与场景配准，提交时请附所处景点及截屏说明。'
 const links=sources.filter(a=>/^https?:/.test(a[1])).map(a=>'<a href="'+esc(a[1])+'" target="_blank" rel="noopener noreferrer">'+esc(a[0])+' ↗</a>').join('　')
 const xyz=point.toArray().map(v=>v.toFixed(2)).join(' / ')
 return {title,z,id,extra,html:'<section class="inspect24"><small>'+esc(site||'全园共用')+'　/　'+id+'　·　关联核查项</small><h3>'+esc(subject)+'</h3><p><b>未核实具体位置</b>　'+(r.length?'定位到合并网格内的面组。':'定位到构件组。')+'下列依据供对照，未逐面认证。</p><p><b>已有记录</b>　'+esc(known)+'</p><p><b>当前模型</b>　'+esc(extra)+' 当前场景 XYZ 为 '+xyz+'，三角面 '+faceIndex+'。坐标仅供本版复现，无地理基准。</p><p><b>还需核实</b>　'+esc(need)+'</p>'+links+(site?reviewText({name:site}):'')+'<div class="ops23">'+(Number.isInteger(z)?'<button id="zoom24">近看生肖</button>':'')+'<a target="_blank" rel="noopener noreferrer" href="'+outlet+'#'+id+'">提供证据 · '+id+' ↗</a></div></section>'}
}
