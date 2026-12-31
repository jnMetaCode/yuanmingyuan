import {taskPage39} from './routes39.js'
// Catalogued subjects are distinct from provisional display anchors.
// The same record drives the terminal CSV, study desk and walking overlay.
export const sources23=[
 ['故宫博物院 · 正大光明殿室内，印页 30','https://www.dpm.org.cn/Uploads/File/pdf/3d/8e/3f/3d8e3fa4b67d694e710efdd6b3ad8975.pdf#page=1'],
 ['单志刚 · 圆明园中的正大光明殿，人大清史研究所','https://iqh.ruc.edu.cn/old/qdhjylyjzx/xszl/lswh/7dca16cf3b144adc892b1d0b14d24e60.htm'],
 ['故宫博物院 · 奉三无私，PDF 第 6 页','https://www.dpm.org.cn/Uploads/File/2023/02/15/u63ec4752b8180.pdf#page=6'],
 ['故宫博物院 · 乾隆四十八年《膳底档》，PDF 第 8 页','https://www.dpm.org.cn/Uploads/File/2023/02/15/u63ec4752b8180.pdf#page=8'],
 ['故宫博物院 · 九洲清晏建筑研究，图十四、十五','https://www.dpm.org.cn/Uploads/File/2019/09/19/u5d82f1895f692.pdf#page=14'],
 ['《钦定日下旧闻考》卷八十二，电子转录','https://zh.wikisource.org/zh-hans/欽定日下舊聞考_(四庫全書本)/卷082'],
 ['《钦定日下旧闻考》卷八十三，电子转录','https://zh.wikisource.org/zh-hans/欽定日下舊聞考_(四庫全書本)/卷083'],
 ['约翰·巴罗《中国旅行记》印页 125，检索 Leadenhall','https://www.gutenberg.org/cache/epub/28729/pg28729-images.html#Page_125'],
 ['《钦定日下旧闻考》卷八十 · 正大光明与奉三无私','https://www.shidianguji.com/book/SK1000/chapter/1l9hycbgo7okb'],
 ['《钦定石渠宝笈三编》卷八十六 · 圆明园正大光明藏','https://www.shidianguji.com/book/CADAL02094657/chapter/1mgn1y28ceomg']
]
// Additional sources explain a claim or a comparison. An analogous object
// cannot establish the palace provenance, size, material or placement.
const stand29=['故宫图录 · 黄花梨五足圆高香几，印页 141（仅作形制类比）','https://www.dpm.org.cn/Uploads/File/pdf/3f/d9/f3/3fd9f3dbd42ce4584be85ea202d7ef4f.pdf#page=1']
export const extraSources29={
 ZD03:[['砂拉越森林局 · Argusianus argus（仅作羽色类比）','https://forestry.sarawak.gov.my/web/subpage/webpage_view/841']],
 ZD07:[stand29],
 ZD08:[['斯当东 · 英使团记述，卷二印页 128（座侧陈设）','https://upload.wikimedia.org/wikipedia/commons/0/0e/California_Digital_Library_%28IA_authenticaccount02stau%29.pdf#page=154'],stand29],
 ZD09:[stand29],
 PD01:[['《中国营造学社汇刊》1931 年第 2 卷第 1 期《圆明园匾额清单》印页 7（重修清单）','https://upload.wikimedia.org/wikipedia/commons/f/f9/NLC404-01J000317-6052_%E4%B8%AD%E5%9C%8B%E7%87%9F%E9%80%A0%E5%AD%B8%E7%A4%BE%E5%BD%99%E5%88%8A_1931%E5%B9%B42%E5%8D%B71%E6%9C%9F.pdf#page=105']]
}
export const outlet=taskPage39
export const records23=[
 // id, hall, name, type, period, text evidence, logic for provisional placement, need, source, display
 ['ZD01','main','正大光明','匾','1793 年见闻','宝座上悬四字匾。故宫研究记 1760 年改用紫檀木雕宋龙边铜字匾对。','沿中轴试挂。用深色木框、凸字和现代字库表示层次，宋龙纹暂缺。','尺寸、原书、雕边大样及座罩年代。',0,'board'],
 ['ZD02','main','福','斗方','1793 年见闻','巴罗记四字下有菱形福字，故宫研究称作斗方。','保留上下关系，方幅斜挂，福字正排。红底和角度为展示选择。','原迹、底色、边长及与宝座的前后距离。',7,'fu'],
 ['ZD03','main','乌木羽扇','仪仗','1793 年见闻','巴罗记宝座两侧各一柄圆扇，长柄为磨光乌木，翼羽称 Argus pheasant。此为见闻用词，未经原羽鉴定。','两层弯曲翼羽错叠。羽色、眼斑、扇托与编排均为推演。','翼羽种属、羽片排法、原支架、柄长、两扇间距和离地高度。',7,'pair'],
 ['ZD04','main','供案','家具','1793 年见闻','故宫研究记宝座前有供案。英使团记录还提及茶果。','台前试放空案，借用传统翘头案的轮廓。茶果种类、器具与摆法未核。','案面形状、木种、足形、榫接及与踏跺的净距。',0,'low'],
 ['ZD05','main','八音钟','摆件','1793 年见闻','巴罗记殿内一端桌上放着英国报时钟，提及伦敦的 Clarke。','暂借东侧尽间试放桌钟，表盘与钟壳仅示意，未模拟机芯与音乐。','复核西端或东端、款识、制作者年代、机芯与钟壳。',7,'east'],
 ['ZD06','main','蓝色古瓷瓶','摆件','1793 年见闻','巴罗记蓝色古瓷瓶两对，未明确器形和位置。','借西侧尽间同案对看四瓶，以两种轮廓区分两对。木案和分组仅供陈列。','瓶式、釉色、时代、陈列架和各自位置。',7,'west'],
 ['ZD07','main','铜鼓','摆件','1793 年见闻','巴罗用 brass kettle-drums 描述一对鼓，提示黄铜色釜形鼓身。','殿西侧暂用两座圆木矮架试托釜形鼓。矮架借圆几缩短腿部，原文未说明鼓架样式。','清宫所用器名、材质、蒙皮张紧方式、底座和陈设位置。',7,'west'],
 ['ZD08','main','三足鼎与香皿','摆件','1793 年见闻','故宫研究列有三足鼎和香炉。英使团记录称宝座两侧有鼎与香器。','座侧各试放一组，以五足圆几作临时支撑。图录仅作类比，文献未能确认器座，不能套用 1760 年所记香几。','原始清单、数量、材质、器形、支撑方式及各自位置。',0,'east'],
 ['ZD09','main','紫檀木香几','家具','1760 年改陈','故宫研究记地平宝座两边和前端下配置紫檀高香几、香几各一对。','按两侧一对、前端下一对展示高低关系。弯腿、几面及托泥仅参照同类家具。','两组的高差、所在层、相对台阶的位置及木作实样。',0,'pair'],
 ['ZD10','main','无逸篇','书法','乾隆朝著录','东壁悬乾隆御书《周书·无逸篇》。研究列长 3.46 米、宽 2.42 米。','两数暂用于竖向画芯。节选《尚书》篇首排印，另加装裱。','《石渠宝笈三编》卷八十六纵尺转录有误，待核原叶、尺寸边界和装挂方向。',1,'east'],
 ['ZD11','main','豳风图','画','早期西壁记载','《日下旧闻考》记西壁挂画。《石渠宝笈三编》该殿藏品列郎世宁、唐岱、沈源合画本。','与《大观图》分期展示。私用版借《多稼如云》作农事题材参考。无图时保留空白画芯。','核藏本与在壁画件是否一致、款识、尺寸和撤换时间。',9,'west'],
 ['ZD12','main','大观图','画','约 1830 年移挂','清晖阁圆明园全图后移至正大光明殿西壁。故宫研究据样 003-13 记框高一丈四尺，红木边、柏木心。','图框按暂尺试高 4.48 米，宽度未定。私用版借四十景图《正大光明》示意园景，原画待考。','调取样 003-13 核对图框分格、宽度、离地高度及实装记录。',0,'west'],
 ['ZD13','main','雍正御书联','楹联','雍正朝记载','心天之心而宵衣旰食 ／ 乐民之乐以和性怡情','上联在观者右手。依卷八十排字，用后期铜字匾对作材质参照。','须核对原书、挂联柱缝及改陈前后的载体。',8,'couplet'],
 ['ZD14','main','洞达心常豁','诗句','乾隆题景诗','题咏与正殿有关，尚无据证明这句诗曾悬挂。','仅在阅读栏展示，不占墙位。','需有刻诗或陈设记录后再进入场景。',1,'book'],
 ['JZ01','feng','清虚静泰','内额','奉三无私殿记载','卷八十在奉三无私殿圣训之后列清虚静泰额。','暂借奉三无私殿明间北侧试挂，横排从右读。','准确位置、木料、书迹、式样及适用年份。',8,'board'],
 ['JZ02','feng','康熙、雍正圣训','书法','乾隆御书','卷八十著录奉三无私殿内所悬圣祖与世宗圣训。','各取开篇节文，分成两轴现代排印，借东壁对读。','清代原幅数、书法、行列、左右对应及墙位。',8,'east'],
 ['JZ03','feng','涧泉与风竹','楹联','奉三无私殿记载','涧泉无操琴，泠然善也 ／ 风竹有声画，顾而乐之','依卷八十两份转录采用涧、泠，试挂于明间。与同段宝座联分列。','须核对底本、御笔字形、原挂处和年代。',8,'couplet'],
 ['JZ04','feng','紫檀木苏宴桌','宴具','1783 年正月十四','《膳底档》记紫檀木苏宴桌一张，并记录宝座扶手至桌边的距离。','在中殿展示空桌。桌面、束腰、牙条和足部仅供观察家具结构。','1783 年殿内平面、宝座扶手基准、原桌长宽和木作式样。',3,'feast'],
 ['JZ05','feng','青白玉碗与花瓶','宴具','1783 年正月十四','《膳底档》记高头七品用青白玉碗，两边花瓶一对，并列碗足距桌边的尺寸。','七碗两瓶按前、侧、近身三边距离试排。花瓶材质未定，未陈列灯笼花与其他膳品。','原尺制、碗足外缘、桌面大小、花瓶器形及摆设阶段。',3,'bowls'],
 ['JZ06','jiu','后抱厦坐凳','撤陈记录','咸丰九年','后抱厦等处坐凳有撤去指令。','保留指令线索，不在咸丰晚期后殿加凳。','查撤除回报、原数及变更图。',4,'book'],
 ['PD01','peng','镜中阁','门额','《日下旧闻考》卷八十二','卷八十二称门额。后来的重修清单列「鏡中閣」外额，另列「蓬島瑤臺」内、外额。','镜中阁门额仅记题名，未移入正殿。殿内另试挂「蓬島瑤臺」，见 PD-08。','核门址与正殿的关系、两期匾额位置及实际安装记录。',5,'book'],
 ['HJ01','han','夏日含经堂诗','诗句','乾隆十四年','石鼎闲尝煮，瑶琴静不张。','仅作阅读，诗中石鼎、瑶琴不作实物放置。','查陈设档和悬挂记录，并对校原书。',6,'book']
].map(([id,hall,name,type,time,basis,why,need,source,style])=>({id,hall,name,type,time,basis,why,need,source,style,status:style==='book'?'资料备查，未进入现场':'未核实具体位置'}))
export const names23={main:'正大光明殿',feng:'九州清晏 · 奉三无私殿',jiu:'九州清晏 · 后殿',han:'含经堂',peng:'蓬岛瑶台'}
export function item23(r,walk){
 const [name,url]=sources23[r.source]
 const extra=(extraSources29[r.id]||[]).map(([n,u])=>'<br><a target="_blank" rel="noopener noreferrer" href="'+u+'">'+n+' ↗</a>').join('')
 return `<section class="item23"><small>${names23[r.hall]}　/　${r.type}　·　${r.time}</small><h3>${r.name}</h3><p><b>${r.status}</b>　${r.basis}</p><p>${r.why}</p><p>待查　${r.need}</p><a target="_blank" rel="noopener noreferrer" href="${url}">${name} ↗</a>${extra}<div class="ops23">${r.style==='book'?'':walk===2?'<button data-place23="'+r.id+'">查看临时摆放 →</button>':walk?'<a href="?garden='+r.hall+'&pose=inside&object23='+r.id+'">进殿查看 →</a>':''}<a target="_blank" rel="noopener noreferrer" href="${outlet}#${r.id}">参与核实 · ${r.id} ↗</a></div><details class="memo23"><summary>补充依据 · 离线导出</summary><form data-note23="${r.id}"><label>出处与档页<input name="source" minlength="4" maxlength="350" required placeholder="书名、印页、档号或公开链接"></label><label>位置与疑点<textarea name="body" rows="3" minlength="8" maxlength="700" required placeholder="分期、殿名、朝向、可见标志、证据局限"></textarea></label><label><input type="checkbox" name="consent" required> 我已检查可分享范围，未填写受限或私人资料</label><div class="ops23"><button type="submit">导出核实线索 JSON</button></div><output role="status"></output></form></details></section>`
}
export function catalog23(walk,active=''){
 return `<div class="objects23"><p>共 ${records23.length} 条，按记载分期。同一组记载可一同近看，不同年代的陈设分开展示。18 组可进殿近看，另 4 条仅供阅读。匾联采用现代排印，画芯为借图或留白。题名、色彩与临时器形只供辨识，不计入复原评分。</p>${!walk?'<p>在漫游版打开「陈设核实」可进入现场。</p>':''}${Object.keys(names23).map(k=>{const list=records23.filter(r=>r.hall===k);return list.length?'<h4>'+names23[k]+'　·　'+list.length+'</h4>'+list.map(r=>'<details '+(r.id===active?'open':'')+'><summary>'+r.id+'　'+r.name+'　<small>'+r.type+'</small></summary>'+item23(r,walk)+'</details>').join(''):''}).join('')}<p>其他位置继续查清册、图样与带方位的旧照。线上核实时请在依据中写明陈设编号、年代、房间与量取端点。</p></div>`
}


if(typeof document!=='undefined')document.addEventListener('submit',e=>{
 const form=e.target
 if(!form.matches('form[data-note23]'))return
 e.preventDefault()
 const r=records23.find(x=>x.id===form.dataset.note23)
 const data=new FormData(form),source=String(data.get('source')).trim(),body=String(data.get('body')).trim(),out=form.querySelector('output')
 if(!r||!data.has('consent')||source.length<4||body.length<8){out.textContent='请写明出处、可核实内容及疑点，并检查分享范围。';return}
 const entry={task:r.id,kind:'线索',body,source,ok:true,status:'待验证'}
 const link=document.createElement('a')
 link.download=r.id+'-陈设线索.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(entry,null,2)],{type:'application/json'}))
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 out.textContent='已请求下载，未上传。可在共研站导入并检查后再提交。关闭页面不保存草稿。'
})
