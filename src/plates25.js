// BnF persistent item links only. The three albums use different numbering.
// Source links were read in the catalogue, not generated from adjacent ARKs.
// Gallery access may depend on the network. No images are bundled here.
function sheets(name,leaf,print,gouache,one,two,three,viewer,extra){
 const catalogue='https://catalogue.bnf.fr/ark:/12148/'
 return [
  ['法国国家图书馆 · '+name+'，1744 绢本第 '+leaf+' 景',catalogue+one],
  ['Gallica · 上册第 '+leaf+' 幅图咏，馆方阅览入口','https://gallica.bnf.fr/ark:/12148/'+viewer],
  ['法国国家图书馆 · 1745 木版第 '+print+' 幅，依绢本刻印',catalogue+two],
  ['法国国家图书馆 · 1750–1792 水粉第 '+gouache+' 幅',catalogue+three],
  ...extra
 ]
}
export const plates25={
 qin:sheets('勤政亲贤',2,11,4,'cb43801641r','cb43829291j','cb43833764s','btv1b550083335',[
  ['园方 · 《圆明园研究》94 期图 4，勤政殿院落','https://www.yuanmingyuanpark.cn/xs/ktsb/202602/t20260203_4804592.html'],
  ['故宫 · 贺艳、吴祥艳《勤政亲贤》，图 3 遗址线索','https://www.dpm.org.cn/explode/others/209534.html']
 ]),
 lou:sheets('镂月开云',4,5,34,'cb438142480','cb43830556w','cb43834032g','btv1b55008355w',[
  ['园方 · 《圆明园研究》35 期图 4-22，楠木与二色瓦','https://www.yuanmingyuanpark.cn/xs/ktsb/201611/t20161113_4171370.html']
 ]),
 shang:sheets('上下天光',8,40,11,'cb43815205z','cb43830664s','cb43834165q','btv1b550083602',[
  ['故宫 · 贺艳图 2，考古队遗址实测平面图','https://www.dpm.org.cn/Uploads/File/2020/04/16/u5e9802859e8c1.pdf'],
  ['故宫 · 图 8-1，乾隆初期复原鸟瞰','https://www.dpm.org.cn/Uploads/File/2020/04/16/u5e9802859e8c1.pdf#page=8']
 ]),
 xing:sheets('杏花春馆',9,22,25,'cb43815232v','cb43830727v','cb43834168r','btv1b55008361h',[
  ['故宫 · 西院曲尺平面考据，国图样式雷第 91 包 1 号线索','https://www.dpm.org.cn/Uploads/File/pdf/c5/9e/b1/c59eb10f457567723074ce3f5ebf45b0.pdf']
 ])
}
