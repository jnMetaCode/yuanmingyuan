// Local coordinates: vertical Y, muzzle toward +Z. These are published
// bounds for detached objects, not measured fountain installation levels.
import book17 from './bounds17.js'
export const letterScale=.718
export const drawingScale=48/35
export const cm=100*letterScale*drawingScale
export const names9='鼠牛虎兔龙蛇马羊猴鸡狗猪'
export const catalogue={
 0:{h:30,l:40,source:'佳士得 2008 年藏品资料，第 4 页',url:'https://www.christies.com/presscenter/pdf/09262008/112357.pdf#page=4',lim:'可核高、长。图录无铜颈装配断面或量测端点。'},
 1:{h:43.1,source:'佳士得牛首图录 1789540',url:'https://www.christies.com/en/lot/lot-1789540',lim:'原文在高度后另列展座。按铜件高度试配，展座口径仍需馆方复核。'},
 3:{h:46.5,l:35,source:'Authenticité 转录 2008 年展售资料',url:'https://authenticite.fr/authenticite_fr_actu_view-la_collection_yves_saint_laurent_et_pierre_berge-210-1.html',lim:'二手记录。原件长度的起止点与兔耳量法待核。'},
 8:{h:45.7,source:'佳士得猴首图录 1789539',url:'https://www.christies.com/en/lot/lot-1789539',lim:'图录另列展座。人民政协网也载通高 45.7 厘米，缺少宽、长和测量姿态。',cross:'https://www.rmzxw.com.cn/c/2016-02-04/694213.shtml'}
}
export const metallography='https://zyk.bjhd.gov.cn/ywdt/hdyw/202012/t20201201_4436861.shtml'
export const notes9=[
 '鼠首吻部向前收细。耳廓与颈段交界仍是估计。',
 '对照角根、鼻翼和露齿。侧面角度、横向跨度缺测。',
 '有虎首斜面，牙列和鬃毛可比较。原件量取端点未知。',
 '收窄面盘，衔接眼窝与耳根。照片透视和耳后曲面不确定。',
 '版画能见位置。角、须、鬃及面部未获原件核验。',
 '颈部轮廓与节纹无法从原画逐项确认。',
 '检测支持红铜整体铸造。鬃毛与颌部据照片推演，未取得三维扫描。',
 '角的曲率与下颌须长缺少原件依据。',
 '展照可比眉弓、眼窝和短吻。毛纹与颈底尚缺实测。',
 '冠、喙和颈部转折缺乏原件视角。',
 '耳形、颈部和口鼻长度仅为推拟。',
 '图像可对照下垂耳廓与鼻盘，缺少量测截面。'
]
// V8 full copper mesh bounds from tools/dimcheck, centimetres, rounded.
export const baseline=[[33.76,46.55,43.55],[63.53,49.52,51.90],[42.93,46.08,43.62],[32.05,57.80,43.94],[54.63,56,50.37],[28.82,36.93,38.59],[43.33,45.55,56.39],[48.85,47.12,46.93],[34.23,42.16,40.1],[26.06,47.29,44.40],[46.14,40.67,45.46],[39.58,43.97,53.23]]
export function bounds(g){
 g.computeBoundingBox()
 const b=g.boundingBox
 return b.max.clone().sub(b.min).multiplyScalar(cm).toArray()
}
export function calibrate(i,geometries,mouth){
 const ref=catalogue[i]
 if(!ref)return
 const g=geometries[1],dims=bounds(g)
 // Constrain available axes only. Keep unmeasured widths proportional to
 // the length where known. The insert under the stone collar is uncertain.
 const sy=ref.h/dims[1],sz=ref.l?ref.l/dims[2]:sy,sx=sz
 const y0=g.boundingBox.min.y,dy=i===0?.055:i===3?.026:0
 const oy=(1-sy)*y0+dy
 for(const geom of geometries.slice(1,3)){
  geom.scale(sx,sy,sz)
  geom.translate(0,oy,0)
  geom.computeBoundingBox();geom.computeBoundingSphere()
 }
 mouth[0]*=sx;mouth[1]=mouth[1]*sy+oy;mouth[2]*=sz
}
export const objectMarks=i=>[20,'鼠牛虎兔马猴猪'.includes(names9[i])?10:0,10,10,catalogue[i]?10:0]
export const sumMark=i=>objectMarks(i).reduce((a,b)=>a+b,0)
const fmt=a=>a.toFixed(2)+' cm'
export function objectCard(i,fig){
 const note=book17[names9[i]],t=catalogue[i],model=bounds(fig.children[1].geometry),prev=baseline[i]
 return [names9[i]+'首 · 实物对读',
 '<p>'+notes9[i]+'</p>'+(note?'<p>《大美圆明园》印页 '+note.printPage+' 记长、宽、高 '+note.book.join(' × ')+' 厘米。量测口径待核，未强制缩放。<a href="?v17=head&id='+i+'">进入七首对读 ↗</a></p>':'')+(t?'<table class="spans"><tr><th>方向</th><th>图录</th><th>第八版</th><th>当前模型</th></tr>'+
 [[1,'通高',t.h],[2,'前后长',t.l],[0,'宽度',null]].map(([a,n,q])=>'<tr><td>'+n+'</td><td>'+(q?fmt(q):'待测')+'</td><td>'+fmt(prev[a])+'</td><td>'+fmt(model[a])+'</td></tr>').join('')+
 '</table><p><a href="'+t.url+'" target="_blank" rel="noopener">'+t.source+' ↗</a>　'+t.lim+'</p>':note?'<p>现模型原轴长、宽、高 '+note.raw.map(x=>x.toFixed(2)).join(' × ')+' 厘米，未按图录定标。</p>':'<p>未取得可用于本件的尺寸记录。镜头中的大小仍是推测。</p>')+
 (i===6?'<p><a target="_blank" rel="noopener" href="'+metallography+'">北京大学检测结果 ↗</a>　马首约含 98% 铜，约 1% 铅。鬃毛部分由铜梗支撑。铜含量没有直接换算成材质参数。</p>':'')+
 '<p>本尊证据试评 '+sumMark(i)+' / 100，待补证。座次、铜首、石身、喷水、尺寸各 20 分，依次得 '+objectMarks(i).join('、')+' 分。试配尺寸只约束铜件整体包围框。颈底埋入量、朝向与侧面宽度仍有推定。</p><div class="deep"><button data-panel="reg">核对两排座次</button><button data-panel="time">切换坐像</button></div>']
}
