// A navigable study inside the existing wing envelopes, in palace packet metres.
// The drawing of the south front does not establish any of these openings.
export const crossZ=-22, halfOpening=1.26
export const passageStudy=typeof location==='undefined'||new URLSearchParams(location.search).get('passage')!=='0'
export function passageFloor(a,z){
 const d=Math.abs(z-crossZ)
 if(!passageStudy||a>11.52)return false
 if(a<5.51)return d<2.39
 if(a<8.86)return d<halfOpening-.4
 return d<3.59
}
export const instrumentProof='<span class="tag">推测生成 · 未核实具体位置</span><h2>陈设线索 · 天文大表</h2><p>陈辉引述的分置记录把天文大表列在远瀛观，把画幅列在水法。不能据此把画挂到明殿。Harrison 对英使礼品的研究提到钟、球体和行星装置，也区分了最初展示和后续陈列。</p><p>这里只画器类示意。外形、表针读数、球体、支架与摆放位置均为推测生成，未核实具体位置。没有证据把这一组条案与礼品确定为同一时期的布置。</p><div class="sources"><a target="_blank" rel="noopener noreferrer" href="https://www.dpm.org.cn/Uploads/File/2024/07/22/u669dceefced49.pdf#page=20">陈辉《清代圆明园中的收藏与陈设》印页 234</a><a target="_blank" rel="noopener noreferrer" href="https://ora.ox.ac.uk/objects/uuid%3A4d8b8ce8-ae73-4daf-99ac-0321959a8645/files/m6f9bfb820c48a3faca109e1c99d2d5f5#page=20">Harrison · 使团礼品研究，文件页 4、17、20</a></div>'
export const passageProof='<h1>远瀛观 · 明殿与两翼</h1>'+(!passageStudy?'<p>当前为旧版封墙对照，左右不能通行。切回通行推演可试走。</p>':'')+'<span class="tag">通行推演 · 未核实具体位置</span><h2>从明殿往哪走？</h2><p>面向后墙，走到明殿中段，向左进西侧间，向右进东侧间。可点「左间」「右间」自动走到窗前，移动即可中断。两侧门洞、窗格、采光和走道尺寸都是推测生成。</p><h2>依据到哪里为止？</h2><p>铜版图第十四图能辨中殿和两翼，不能看清内墙。公开图录提及东西侧廊，也提示两张装修图的关系待厘清。前檐次间的券门与殿内侧向通道是两个问题。</p><p>已撤下无出处的山水及花盘。条案、瓶、毯和护墙分格只作尺度参照。收起试陈可单看建筑。原有封墙也没有定论。</p>'+instrumentProof+'<div class="sources"><a target="_blank" rel="noopener noreferrer" href="https://www.mhymy.com/dasl/ysltd/12043.html">远瀛观装修平面图 · 公开说明及补充说明</a></div><div class="types30"><button id="passageProof39">参与核实 · 动线 YY-08</button></div>'
