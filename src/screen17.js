// 观水法中屏. 《大美圆明园》文件页 493 以五联手绘的引线定位中联，
// 文件页 494 的主图提示可见轮廓与遮挡次序。两图不能表明绝对尺度。
// Control points below are manually read on a 1300 px wide reproduction
// of p.494 (print 467). The visible inset is approximately [84,409]–[720,1815].
// Image right = local -X. We retain V16's inset and bend around the same axis.
// The third coordinate is a layer/design parameter within the old relief
// envelope. It is NOT depth from a scan, photometry, or a measured section.
// Only the visible face is modelled. No new back or hidden registration pins.
import {reliefLight23} from './bounce23.js'
import * as T from 'three'
import {mesh} from './kit.js'

const {sqrt,cos,sin,PI,max,min,abs}=Math
const tau=PI*2
export function centralTrophy17(panel,stone,old){
  const pos=[],tri=[]
  // Ordered regular patches, assembled into a single indexed mesh. Local
  // normals should face -Z, including where a traced path reverses direction.
  function face(nx,ny,profile,edge=0){
    const start=pos.length/3
    let signed=0
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const [x,y,z]=profile(i/nx,j/ny,i,j)
      const a=pos.length/3
      pos.push((402-max(86,min(718,x)))*1.093/636,
         4.016+(1112-max(414,min(1811,y)))*3.095/1406,-.255-.00114*z)
      if(i&&j){
        const p=(a-nx-2)*3,q=(a-nx-1)*3,r=(a-1)*3
        signed+=(pos[q]-pos[p])*(pos[r+1]-pos[p+1])-(pos[q+1]-pos[p+1])*(pos[r]-pos[p])
      }
    }
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const a=start+j*(nx+1)+i,b=a+1,c=b+nx,d=c+1
      if(signed>0)tri.push(a,c,b,c,d,b)
      else tri.push(a,b,c,c,b,d)
    }
    // Return an exposed silhouette to the existing stone bed. No reverse
    // design is inferred. Duplicate boundary normals keep the lip crisp.
    if(edge){
      const outline=[]
      if(edge===1){
        for(let i=0;i<nx;i++)outline.push(start+i)
        for(let j=0;j<ny;j++)outline.push(start+nx+j*(nx+1))
        for(let i=nx;i>0;i--)outline.push(start+ny*(nx+1)+i)
        for(let j=ny;j>0;j--)outline.push(start+j*(nx+1))
      }else{
        for(let i=nx;i>0;i--)outline.push(start+ny*(nx+1)+i)
      }
      if(signed>0)outline.reverse()
      const base=pos.length/3
      for(let k of outline){
        const i=k*3
        pos.push(pos[i],pos[i+1],pos[i+2],pos[i],pos[i+1],-.247)
      }
      for(let i=0;i<outline.length;i++){
        const a=base+2*i,b=base+2*((i+1)%outline.length)
        tri.push(a,a+1,b,b,a+1,b+1)
      }
    }
  }
  // t is the normalised radial distance. All oval surfaces meet the
  // underpinning stone at their foot. Small positive radius avoids a fan of
  // coincident vertices at the centre of a roundel.
  function oval(x,y,w,h,z,d,rot=0,n=16,k=5){
    const c=cos(rot),s=sin(rot)
    const start=pos.length/3
    face(n,k,(u,v)=>{
      const a=u*tau,r=sin(.005+(PI/2-.005)*v),X=w*r*cos(a),Y=h*r*sin(a)
      return [x+X*c-Y*s,y+X*s+Y*c,z+d*sqrt(max(0,1-r*r))]
    },2)
    const hub=pos.length/3
    pos.push((402-x)*1.093/636,4.016+(1112-y)*3.095/1406,-.255-.00114*(z+d))
    for(let i=0;i<n;i++)tri.push(hub,start+i+1,start+i)
  }
  // Catmull-Rom path in reproduced-page pixels. Each node optionally
  // sets local half width. z is the foot, h the rise of the carving.
  function strip(points,w,z,h,n=0,m=4,flutes=0){
    n=n||max(4,2*points.length)
    const path=new T.CatmullRomCurve3(points.map(([x,y,r=w])=>new T.Vector3(x,y,r)))
    const rows=Array.from({length:n+1},(_,i)=>{
      const p=path.getPoint(i/n),t=path.getTangent(i/n),l=Math.hypot(t.x,t.y)||1
      return [p.x,p.y,t.x/l,t.y/l,max(.35,p.z)]
    })
    face(m,n,(u,v,i,j)=>{
      const [x,y,dx,dy,r]=rows[j],a=PI*(u-.5),t=sin(a)*r
      const ridge=flutes<0?1-.049*cos((-flutes*v+.38*abs(2*u-1))*tau):flutes?1-.115*cos(flutes*tau*u):1
      const rise=h*cos(a)**.86*min(1,r/w*1.2)*ridge
      return [x-dy*t,y+dx*t,z+rise]
    },1)
  }
  function arch(x,y,w,h,rot,z,r,start=0,end=tau,n=24){
    const c=cos(rot),s=sin(rot)
    strip(Array.from({length:n+1},(_,i)=>{
      const a=start+(end-start)*i/n,X=w*cos(a),Y=h*sin(a)
      return [x+X*c-Y*s,y+X*s+Y*c]
    }),r,z,r*1.55,n)
  }
  // V20. Visible contours only. Page 494 in the site's 1300 px working
  // image. Each station gives two edges of the same cross section and a
  // modelling rise, not a depth reading. Straight ledges remain straight.
  function pair(stations,n,m,foot,fold=0,hem=0){
    const rail=k=>new T.CatmullRomCurve3(stations.map(p=>new T.Vector3(p[k],p[k+1],p[4])),false,'catmullrom',.32)
    const left=rail(0),right=rail(2)
    face(m,n,(u,v)=>{
      const a=left.getPoint(v),b=right.getPoint(v)
      const t=.5-.5*cos(PI*u)
      const roll=sin(PI*u)**.68
      const bulge=fold?1+fold*sin(PI*(5*t+v*.38)):1
      return [a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t+hem*roll*v**5,foot+a.z*roll*bulge]
    },1)
  }
  // The two banner silhouettes are different in the photograph. The
  // short left hem turns back on itself; the right one drops below the sword.
  pair([[169,669,180,661,4],[157,707,203,707,9],[146,764,235,768,13],
    [144,841,276,836,14],[137,914,304,890,14],[147,943,266,928,12],
    [199,953,248,950,10],[222,961,233,970,5]],32,20,2,.39)
  strip([[180,723,1],[183,819,3],[188,912,3],[157,916,4],[139,926,1]],4,9,9,20)
  strip([[203,750,1],[212,826,3],[222,944,2]],3,12,8,12)
  strip([[231,876,3],[242,1048,8],[221,1095,19],[188,1103,15],[153,1092,2]],19,5,12,22,6)
  pair([[640,674,653,675,5],[601,757,662,728,11],[515,908,662,834,14],
    [544,980,648,915,16],[550,1084,637,1018,15],[554,1177,634,1115,14],
    [547,1293,615,1191,11],[560,1286,602,1204,7],[571,1269,574,1260,4]],36,20,2,.36)
  strip([[565,849,1],[585,941,3],[600,1052,2]],3,9,8,14)
  strip([[613,777,1],[625,863,3],[617,972,2]],3,9,9,14)
  strip([[603,1089,1],[591,1170,3],[573,1261,2]],3,8,8,14)
  // Straight stave fragments end at the armour and reappear at the lower edges.
  strip([[174,654],[358,990]],10,13,22,7,8)
  strip([[637,668],[458,990]],10,13,22,7,8)
  strip([[218,1455],[123,1652,8],[119,1660,1]],10,6,17,8,6)
  strip([[588,1447],[692,1640,8],[701,1654,1]],10,6,17,8,6)
  pair([[127,565,130,565,2],[141,622,169,604,27],[154,629,172,622,28],[163,649,184,640,19]],9,6,6)
  pair([[692,548,694,549,2],[654,590,677,617,26],[651,614,666,625,30],[627,653,648,665,19]],10,6,6)
  strip([[162,654],[183,644]],7,14,20,6,6)
  strip([[626,654],[648,667]],7,14,20,6,6)
  pair([[164,659,183,654,12],[161,677,186,673,28],[142,700,177,702,26]],9,9,12,.08)
  pair([[628,660,646,666,11],[619,689,646,696,26],[616,710,663,724,24]],9,9,12,.09)
  strip([[170,705,1],[151,735,4],[136,743,3],[123,770,5],[100,800,1]],5,3,7,15,4)
  // V21. In the upper register the cut edges of a folded band do not
  // remain parallel and most of the face lies on a shallow plane. Reading
  // edge pairs directly avoids circular extrusions and rolled-over corners.
  // [ax, ay, bx, by] are plate coordinates. The last two entries are a
  // DISPLAY tilt in the same arbitrary relief units used above. Section
  // shape, the width of the bevel and the order of obscured parts remain
  // uncertain. No measurement of a lost or concealed face is implied.
  const rim=[[0,-1],[.035,-.42],[.089,-.093],[.132,0],[.29,.1],
    [.5,.145],[.71,.1],[.868,0],[.911,-.093],[.965,-.42],[1,-1]]
  const blade=[[0,-1],[.072,-.51],[.135,-.4],[.454,.054],[.5,.095],
    [.546,.054],[.865,-.4],[.928,-.51],[1,-1]]
  function cut(stations,lip=6,section=rim,steps=4){
    const rail=k=>new T.CatmullRomCurve3(stations.map(p=>new T.Vector3(p[k],p[k+1],p[4+k/2])),false,'catmullrom',.41)
    const A=rail(0),B=rail(2)
    face(section.length-1,steps*(stations.length-1),(_,v,i)=>{
      const a=A.getPoint(v),b=B.getPoint(v),[t,h]=section[i]
      const d=min(lip,.81*min(a.z,b.z),.35*Math.hypot(b.x-a.x,b.y-a.y))
      return [a.x+t*(b.x-a.x),a.y+t*(b.y-a.y),a.z+t*(b.z-a.z)+h*d]
    },1)
  }
  // 37. Follow the doubled return at the turned-up hem, behind the shaft.
  // A broad, shallow fold avoids a free-standing wire between the flags.
  cut([[145,920,140,929,15,11],[160,913,162,924,19,13],[187,908,182,919,21,17],
    [182,840,190,827,20,17],[178,767,180,755,13,12]],4)
  cut([[553,857,557,860,12,11],[557,921,567,917,22,19],
    [570,982,579,978,20,16],[578,1031,581,1028,13,11]],5)
  cut([[615,792,618,789,14,13],[623,872,637,861,22,15],
    [620,961,631,947,19,14],[615,990,619,984,12,11]],5)
  // The long tails and the loops have different changes of plane. The
  // outside section overlaps its own return where visible on the page.
  cut([[389,608,419,608,16,15],[388,644,420,643,22,21],
    [389,701,421,704,22,20],[389,734,420,733,18,17]],7)
  for(const x of [396,411])strip([[x,612],[x+1,725]],2,21,3,7,4)
  cut([[119,489,123,526,18,13],[139,482,145,514,25,20],
    [158,485,161,520,24,23],[179,494,185,527,17,13]],6)
  cut([[169,490,177,527,21,14],[180,482,183,513,27,25],
    [196,488,194,533,24,27],[214,506,211,541,18,20],[235,517,217,539,12,13]],6)
  cut([[206,536,221,516,18,21],[221,541,228,521,24,23],
    [236,530,215,510,28,26],[242,504,216,485,25,30],[241,472,217,461,21,26],
    [252,447,225,448,13,23]],6)
  cut([[220,459,244,466,20,23],[235,442,251,471,29,22],
    [254,442,268,485,31,24],[271,454,282,492,26,21],
    [289,465,303,496,24,17],[307,477,309,491,20,14]],6)
  cut([[307,478,285,496,16,11],[312,494,286,502,19,16],[303,518,283,513,20,14],
    [295,530,281,519,17,13],[284,522,280,516,12,11]],5)
  cut([[251,475,295,494,10,8],[256,508,281,517,12,15],[269,551,300,532,16,19],
    [293,585,314,570,18,23],[327,607,343,586,18,22],[367,616,367,593,14,16]],6)
  cut([[432,589,436,608,14,19],[466,585,477,609,20,24],
    [490,579,512,599,25,28],[509,551,531,569,25,27],
    [518,526,537,533,19,25],[519,502,531,525,14,20]],7)
  cut([[519,531,536,529,21,18],[504,509,530,509,21,23],
    [505,485,536,498,24,22],[520,470,549,494,29,22],
    [546,461,568,482,28,20],[568,448,587,474,26,21],
    [590,445,600,470,21,17],[601,452,606,475,14,16]],6)
  cut([[584,475,599,452,16,21],[578,505,612,480,24,27],
    [573,529,602,519,24,31],[583,554,602,532,28,27],
    [599,564,611,544,26,24],[621,565,620,535,23,21],
    [640,553,639,518,28,18],[656,535,651,513,18,15]],7)
  cut([[645,540,671,528,9,16],[643,514,668,513,13,20],
    [650,484,675,483,21,22],[658,469,687,468,17,14]],6)
  cut([[636,467,648,491,23,19],[653,460,659,500,26,23],
    [674,461,671,491,26,22],[692,469,677,481,21,15]],5)
  // Broad rear faces are visible between the two turns of the lower bow.
  cut([[218,616,225,643,16,19],[236,603,237,652,15,18],
    [265,610,265,649,14,14],[297,605,297,643,11,12],
    [341,615,341,641,11,13],[380,610,378,626,12,15]],4)
  cut([[423,608,421,620,12,14],[462,614,464,639,14,19],
    [505,611,509,655,16,18],[546,602,549,661,13,17],
    [572,606,577,646,17,20]],4)
  cut([[218,616,243,623,29,33],[216,630,248,628,27,32],
    [225,648,251,627,33,31],[246,657,263,627,37,34],
    [269,655,286,623,33,35],[295,650,302,621,34,36],
    [323,658,328,628,36,36],[349,649,353,628,39,31],
    [377,632,376,622,37,32],[393,625,381,614,31,26]],7)
  cut([[221,637,236,619,26,34],[215,615,243,618,32,39],
    [225,599,256,623,37,35],[242,595,271,624,39,35],
    [272,596,295,613,37,34],[292,584,310,615,40,37],
    [311,585,332,625,39,40],[340,596,354,627,36,40],
    [361,596,370,622,35,39],[377,598,384,614,29,34]],7)
  cut([[429,619,437,616,32,24],[459,642,457,627,37,31],
    [481,648,483,632,38,31],[503,658,511,644,36,31],
    [525,660,534,633,39,35],[555,669,556,631,37,38],
    [578,663,559,627,39,35],[590,644,563,618,33,31],
    [580,615,564,607,26,23]],7)
  cut([[429,601,434,616,29,36],[449,609,458,626,33,36],
    [473,611,481,634,35,36],[504,607,503,640,38,37],
    [530,585,526,624,40,38],[557,587,542,616,41,36],
    [575,597,559,619,39,38],[581,612,559,628,37,32],
    [574,630,554,631,36,29]],8)
  // Blade edges and the short axe in the opening above the helmet. Keep
  // the left spear shaft behind the overlapping central plume.
  cut([[236,681,239,680,19,19],[242,707,265,712,23,29],
    [258,750,293,760,27,32],[274,783,301,787,28,32],[293,820,321,821,26,31],
    [330,889,344,879,22,28]],13,blade)
  cut([[291,659,293,659,14,14],[304,682,314,682,23,24],
    [308,714,322,712,24,24],[338,786,351,776,21,22]],9,blade)
  cut([[293,727,296,729,28,28],[314,710,319,719,30,30],
    [339,688,351,708,32,35]],8,blade)
  strip([[450,846],[484,748],[510,694],[515,671,6]],9,11,19,16,8)
  cut([[515,696,554,694,28,20],[498,731,553,718,24,29],
    [511,744,542,740,26,30],[515,762,527,757,23,24]],8)
  cut([[458,898,478,902,21,21],[504,801,528,811,25,30],
    [510,791,538,798,26,28],[540,765,548,775,30,27],[558,739,560,740,20,20]],13,blade)
  // Central junction. Keep the visible shallow surface inside the broken
  // outline. Its present dark tone cannot establish a through-hole. Stop at
  // the surviving outline and do not add chips or a presumed lost device.
  cut([[363,528,445,524,12,10],[366,566,456,562,15,14],
    [376,586,444,589,18,16]],6)
  cut([[394,453,416,453,19,15],[381,477,427,477,20,21],
    [379,502,431,502,24,20],[365,528,440,513,33,29],
    [381,547,424,536,39,34],[405,553,418,543,31,25]],8)
  cut([[367,528,379,539,28,23],[364,556,376,550,26,22],
    [365,577,376,570,22,20],[377,590,390,579,27,22]],5)
  cut([[431,504,415,519,31,27],[451,527,434,535,30,29],
    [460,557,443,553,29,27],[456,579,437,574,30,26],
    [438,605,417,599,36,28],[420,617,410,613,35,31]],6)
  cut([[366,591,414,575,29,26],[377,610,424,591,46,45],
    [390,616,419,608,40,41],[406,621,416,618,27,33]],7)
  // Page 494, central damaged knot and the two sloping inner ribbon edges.
  // The plate shows a shadow, not the depth or contents of the missing area.
  cut([[371,545,439,540,18,16],[375,563,440,556,13,12],
    [380,577,433,570,20,18],[389,585,426,578,24,24]],5)
  cut([[372,588,377,595,22,27],[388,578,397,591,29,33],[415,575,425,590,32,29],
    [443,561,448,572,24,23]],5)
  strip([[387,622,1],[355,639,5],[326,650,3],[292,648,1]],5,28,9,20,6)
  strip([[428,622,1],[465,643,5],[506,655,4],[538,660,1]],5,27,10,22,6)
  // Two hilts crossing behind the cuirass. These do not replace the cannon.
  strip([[183,1004],[307,1124],[529,1371,6]],16,17,21,8,6,2)
  strip([[154,969,9],[208,1027]],12,30,30,5,6)
  for(let i=0;i<7;i++)strip([[157+i*6,987+i*6],[174+i*6,970+i*6]],3,55,6,2,4)
  strip([[154,976],[144,997],[153,1028],[178,1046],[206,1040],[232,1012]],7,28,23,16)
  strip([[194,1047],[234,1012]],13,38,33,5)
  strip([[682,993,11],[619,1054,13],[576,1091,19],[498,1166],[339,1346,1]],17,22,26,11,6,2)
  strip([[565,1024,15],[568,1047,7],[606,1067,11],[643,1108,5]],10,32,22)
  oval(679,1000,15,17,29,24)
  // Shoulder openings, gorget, flared waist and skirt. Visible contours
  // are deliberately asymmetric where the front of the shield intervenes.
  face(24,16,(u,v)=>{
    const t=2*u-1,a=abs(t),w=134+11*(1-v)**5+54*v**4
    const y=1023+357*v-45*a*a*(v**3)+8*cos(17*t)*v**6-30*a*a*(1-v)**4
    return [410+t*w,y,8+65*(1-.35*v)*sqrt(max(0,1-t*t)) + 14*v**6*cos(10*t)]
  },1)
  for(const k of [-1,1]){
    const q=x=>410+k*x, path=p=>p.map(([x,y,r])=>[q(x),y,r])
    strip(path([[149,1007],[105,1019],[91,1081],[111,1150],[148,1170,9]]),18,38,44,18)
    strip(path([[143,1006],[99,1029],[82,1094],[104,1154],[145,1186,2]]),7,67,22,18)
    // The shoulder edges meet the band as a continuous scalloped
    // profile. The outer outline of each shoulder is read separately.
    const outer=k<0 ? [[151,1016],[127,1022],[123,1048],[111,1064],[115,1084],[106,1095],
      [116,1120],[125,1143],[140,1153]] :
      [[145,1010],[122,1029],[118,1054],[103,1069],[109,1092],[97,1103],
      [107,1137],[128,1141],[130,1162],[146,1163],[153,1182]]
    const edge=path(outer)
    strip(edge,15,32,32,25,6)
    for(let j=1;j<edge.length-1;j+=2){
      const [x,y]=edge[j],a=j/edge.length-.45
      oval(x+k*5,y,17,15,36,32,k*a,14,4)
    }
    strip(path([[45,1014],[45,1092,8]]),6,69,10,5)
    oval(q(45),1090,8,9,63,17,0,9,4)
  }
  oval(405,992,62,49,21,49,0)
  strip([[362,1076],[404,1076],[454,1071]],3,70,8,4)
  cut([[349,986,354,1014,74,71],[372,1004,376,1044,78,76],
    [404,1014,408,1055,82,81],[433,1005,443,1045,78,79],
    [469,984,473,1028,73,71],[484,991,503,1015,61,54]],7)
  cut([[354,977,349,995,82,84],[377,989,374,1009,89,86],
    [408,993,409,1017,93,91],[438,987,440,1011,88,87],[461,974,474,995,81,79]],6)
  cut([[357,955,357,980,83,91],[376,968,380,993,91,94],
    [402,974,405,998,94,96],[430,969,432,994,93,94],[451,948,454,978,84,90]],6)
  strip([[352,1002,2],[375,1025,4],[408,1033,4],[442,1028,4],[486,1002,1]],4,77,11,22,6)
  // Collar overlaps the breastplate. The scallops follow the edge on
  // the plate, and die away on both sides, before the shoulder returns.
  cut([[345,990,358,1029,72,71],[365,1014,366,1043,82,86],
    [383,1020,386,1050,85,90],[407,1028,406,1059,90,94],
    [428,1025,426,1056,87,90],[455,1013,452,1047,82,85],
    [490,996,475,1029,68,78],[507,999,505,1011,65,68]],8)
  strip([[354,1031,2],[374,1042,7],[398,1051,9],[422,1052,9],[452,1041,6],[477,1022,2]],8,80,16,28,8)
  for(const k of [-1,1]){
    const x=405+46*k
    cut([[x-5,1033,x+6,1031,75,74],[x-7,1072,x+8,1073,83,82],
      [x-6,1091,x+8,1090,86,82],[x-1,1097,x+4,1096,78,76]],4)
  }
  for(let j=0;j<3;j++){
    strip([[389,1287+j*34],[457,1272+j*36],[512,1244+j*39],[544,1201+j*43]],8,28,28,9)
  }
  // V38. Waist lappets in the opening below the shield. The lower
  // edges in fig. 494 overlap and turn, instead of ending as straight spikes.
  // Coordinates are in the reproduced page, not a measured section.
  for(const [x,y,w] of [[491,1373,17],[518,1367,18],[547,1352,19],[572,1331,18]]){
    pair([[x-w-2,y-21,x+w-8,y-29,13],[x-w,y-2,x+w,y-10,25],
      [x-w+4,y+9,x+w+1,y+4,24],[x-w+4,y+12,x+w-2,y+7,20],[x-w+5,y+13,x+w-3,y+9,14]],16,12,26,.04,7)
    strip([[x-9,y-9,1],[x-5,y+1,3],[x+3,y+8,2],[x+8,y+10,1]],3,44,10,14,6)
  }
  // Read each exposed fold separately. Keep the torn tips that cross
  // the rear barrel at image left short, and tuck the right into the cannon.
  const drops=[
    [254,1373,246,1419,239,1432,12],[280,1390,290,1438,274,1458,15],
    [300,1399,328,1438,337,1462,13],[327,1411,355,1465,362,1480,15],
    [366,1416,389,1471,400,1513,18],[400,1415,422,1488,431,1524,20],
    [437,1412,453,1469,462,1514,20],[472,1392,491,1446,506,1474,19],
    [503,1379,518,1416,537,1456,19],[532,1366,555,1414,573,1444,17],
    [566,1346,587,1386,607,1426,21]]
  for(const [x,y,m,h,b,d,r] of drops){
    // L0022 and B494 show short flared tabs over the rear barrel.
    // Ease their broad lower hems, leaving the front cannon unobstructed.
    const z=x<335?44:8
    const half=x<335?r*1.24:r
    pair([[x-r,y,x+r,y-5,7],[m-r,h-14,m+r,h-22,26],
        [b-half,d-6,b+half,d-12,24],[b-half+1,d,b+half-1,d-4,17]],18,14,z,.09,x<335?3:0)
    strip([[x-6,y+3,1],[m-5,h-19,3],[b-5,d-7,4],[b,d-3,1]],4,z+21,9,19,6)
  }
  strip([[296,1438,3],[314,1443,7],[328,1445,12],[331,1463,3]],8,60,15,16,8)
  strip([[359,1476,3],[374,1483,7],[383,1476,13],[395,1484,14],[405,1505,5]],10,54,25,24,9)
  // Separate right tunic bands. The ends disappear behind the shield.
  strip([[478,1265,2],[513,1252,6],[534,1233,5],[545,1207,1]],5,43,15,27,7)
  strip([[487,1325,3],[521,1310,6],[546,1288,6],[550,1268,1]],6,44,14,26,7)
  // Domed, slotted helmet. The grille facets and both narrowing rims
  // are separate traces, with a recessed dark ground immediately behind.
  oval(404,910,64,73,47,58,0,23,9)
  oval(404,879,59,39,60,62,.04,32,10)
  oval(402,810,45,50,20,75,.18,21,7)
  strip([[346,913,5],[369,868],[404,853,44],[446,869],[461,923,6]],34,62,59,23,8)
  strip([[348,921],[370,910],[402,898],[438,906],[461,921]],15,94,36,19,6)
  for(let j=-3;j<=3;j++){
    const x=403+10.9*j,a=j*j,b=133-a*2
    cut([[x-4,905+.88*a,x+4,905+.88*a,b-5,b-5],
      [x+.3*j-4.3,930,x+.3*j+4.2,930,b+2,b],
      [x-3.5,957-1.2*a,x+4.8,957-1.2*a,b-6,b-8]],6)
  }
  for(const k of [-1,1]){
    oval(405+48*k,930,11,15,91,43,-.3*k,11)
    strip([[405+49*k,923],[405+38*k,888],[405+17*k,879,1]],4,114,13,8)
  }
  strip([[357,927,5],[374,908],[402,903],[439,910],[451,930,4]],6,109,29,20)
  strip([[357,936,5],[376,957],[402,964],[433,957],[454,934,5]],10,93,39,17,6)
  strip([[373,959,2],[402,975],[434,957,2]],5,97,21,14)
  cut([[357,920,360,924,111,116],[372,905,377,910,132,138],
    [402,895,403,902,137,140],[439,903,435,910,131,137],[452,918,451,924,111,115]],4)
  strip([[354,926,2],[369,898,7],[398,883,9],[431,889,6],[459,912,2]],7,112,17,28,8)
  // Overlapping curls of the plume, with rachis / folded barb detail.
  const plumes=[
    [[403,837,7],[429,799,26],[429,767,19],[448,780,12],[443,812,2]],
    [[395,844,9],[369,825,31],[369,773,27],[407,749,24],[420,766,12],[397,787,3]],
    [[400,845,7],[446,826,19],[460,803,16],[461,788,3]],
    [[390,849,4],[363,831,15],[351,845,13],[335,859,3]],
    [[425,842,5],[451,844,18],[469,829,1]],
    [[432,845,4],[453,864,15],[462,852,3]]]
  plumes.forEach((path,j)=>{
    const foot=48+j*6
    const ribs=j<2?13:7
    strip(path,16,foot,55,ribs*5,10,-ribs)
  })
  // On the printed plate the crest is widest at image-left. It overlaps
  // the curls to either side. Keep this edge asymmetric. The centres of
  // overlapping elements remain approximate, including the damaged tip.
  pair([[388,724,408,724,55],[363,734,424,734,66],[350,750,433,750,70],
      [347,765,431,765,66],[353,778,422,778,67],[369,789,408,789,54],
      [388,793,394,795,36]],22,16,42,.022)
  strip([[434,747,2],[453,769,15],[447,791,16],[425,809,10],[424,819,2]],15,68,50,32,7,-8)
  strip([[388,774,1],[373,761,5],[382,742,7],[401,735,1]],6,99,18,16,6)
  strip([[406,794,8],[418,811,6],[408,824,7],[394,847,2]],7,106,20,12)
  
  strip([[373,876,3],[395,850,10],[422,822,15],[411,796,2]],11,90,54,12,6)
  // Raised bands immediately above the visor. No completion of the fine
  // central motifs, where damage and the halftone obscure their outlines.
  strip([[355,918,3],[365,899,4],[381,891,4],[402,889,3.5],[421,891,3.6],[438,901,4],[453,917,2]],4,114,13,25,6)
  strip([[340,923,2],[350,931,6],[359,922,6],[362,911,2]],7,88,23,12,6)
  strip([[454,930,3],[462,920,6],[458,909,2]],6,86,24,10,6)
  // Shield in front of the wearer's right arm, inclined clockwise as seen.
  // Foliage on the medallion follows the raised clusters in the plate.
  const rot=.685,c=cos(rot),s=sin(rot)
  // V36. L0022 and L0434 show a layered shield and sparse leaf relief.
  // Trace lips on a continuous elliptic bed. Depth offsets are interpretive.
  const lips=[[.787,0],[.802,1.1],[.814,4.8],[.824,5.2],[.835,3],[.844,.4],
    [.857,.5],[.865,4],[.872,9],[.887,10],[.898,7],[.912,3],[.929,1],
    [.94,3],[.954,10],[.967,15],[.975,15],[.985,10],[.996,1],[1,0]]
  oval(335,1280,184,123,7,146,rot,92,28)
  face(156,lips.length-1,(u,v,i,j)=>{
    const [r,d]=lips[j],a=tau*u,X=184*r*cos(a),Y=123*r*sin(a)
    return [335+X*c-Y*s,1280+X*s+Y*c,7+146*sqrt(max(0,1-r*r))+d-.3]
  })
  // V18. Direct traces on the p.494 crop (4078×5817, left 440, top 2910,
  // width 1760, height 2490, shown at 1110 px). No physical scale inferred.
  const worldX=u=>1300/4078*(440+u*1760/1110)
  const worldY=v=>1300/4078*(2910+v*1760/1110)
  const trace=path=>path.map(([x,y,r])=>[worldX(x),worldY(y),r])
  // Surfaces follow the existing dome. A local raised groove is bounded
  // within the previous envelope, not a measured relief or undercut.
  function sprig(path,lift,n=9,m=6,notch=.37){
    const line=new T.CatmullRomCurve3(trace(path).map(([x,y,r])=>new T.Vector3(x,y,r)))
    const rows=Array.from({length:n+1},(_,i)=>{
      const p=line.getPoint(i/n),t=line.getTangent(i/n),l=Math.hypot(t.x,t.y)
      return [p.x,p.y,-t.y/l,t.x/l,max(.15,p.z)]
    })
    face(m>=5?10:m,n,(u,v,i,j)=>{
      const [px,py,a,b,w]=rows[j],t=2*u-1
      const spread=m>=5?(.83+.36*sin(PI*v))*(1-.79*v**6):1
      const dt=spread*w*t,x=px+a*dt,y=py+b*dt
      const X=(x-335)*c+(y-1280)*s,Y=(y-1280)*c-(x-335)*s
      const base=7+146*sqrt(max(0,1-(X/184)**2-(Y/123)**2))
      const ridge=m>=5 ? (1-notch*Math.exp(-72*t*t))*(1-.18*abs(t))*
        sqrt(max(0,1-t*t))*(.6+.4*sin(PI*v))*(1-.63*v**7) :
        (1-.105*cos(tau*t))*sqrt(max(0,1-t*t))
      return [x,y,min(165,base-2+lift*ridge*min(1,w*.6))]
    },1)
  }
  // Individual lobe directions on the visible face; avoid the previous
  // evenly spaced wheel of small stems. No inferred reverse design.
  const leaves=[
    [[294,656],[259,630],[231,594],[245,567],[265,600],[218,622],[202,646],[241,654]],
    [[341,648],[347,612],[347,565],[317,557],[332,586],[368,551],[370,583]],
    [[412,668],[438,626],[451,592],[431,580],[424,606],[481,616],[504,638],[464,640]],
    [[433,717],[479,704],[525,702],[521,668],[486,683],[543,730],[523,750],[493,736]],
    [[453,772],[488,795],[542,803],[558,762],[512,776],[522,834],[474,847],[479,813]],
    [[392,786],[405,816],[411,872],[379,845],[385,816],[431,867],[452,853],[446,835]],
    [[333,754],[309,795],[293,831],[263,806],[296,786],[329,856],[357,852],[350,827]],
    [[312,712],[267,721],[222,731],[220,697],[249,708],[230,763],[256,748]]
  ]
  for(const [A,B,C,...lobes] of leaves){
    sprig([[...A,1.9],[...B,9],[(B[0]+C[0]*3)*.25,(B[1]+C[1]*3)*.25,6],[...C,1.8]],10,12)
    for(const D of lobes){
      const bx=B[0],by=B[1]
      const dx=D[0]-bx,dy=D[1]-by,swirl=(dx*(by-A[1])-dy*(bx-A[0])>0?1:-1)*.084
      sprig([[(A[0]*.6+bx*.4),(A[1]*.6+by*.4),1.4],
        [bx+.28*dx-dy*swirl,by+.28*dy+dx*swirl,5.8],
        [bx+.66*dx+dy*swirl,by+.66*dy-dx*swirl,7.1],
        [bx+.89*dx+dy*.62*swirl,by+.89*dy-dx*.62*swirl,5.6],
        [...D,1.4]],9.5,10,5)
    }
  }
  for(const tip of [
    [[225,595,4],[217,561,4],[204,543,2],[217,533,2],[227,542,1]],
    [[504,795,3],[568,796,3],[587,784,2],[599,797,1]],
    [[495,832,3],[512,872,3],[509,899,2],[529,902,1]],
    [[221,623,3],[183,639,3],[166,620,2],[177,611,1]]
  ])sprig(tip,12,14,4)
  // V39 L0022: rounded outer scroll enclosing a quiet centre.
  for(const rim of [
    [[322,696],[305,707],[286,684],[301,650],[331,641],[354,658]],
    [[358,661],[353,651],[379,643],[408,654],[427,678],[427,713],[412,717]],
    [[415,736],[433,721],[452,730],[457,759],[441,785],[412,790],[402,770]],
    [[408,769],[378,778],[345,767],[322,747],[318,721],[327,718]]
  ])sprig(rim.map(a=>[...a,7.1]),14,16,6,.08)
  // The small rolled inner lip is incomplete under the surrounding leaves.
  // No emblem has been invented for the visually quiet central area.
  for(const rim of [
    [[336,674],[343,668],[365,666],[383,672],[396,683]],
    [[344,697],[344,718],[357,735],[379,745],[395,741]],
    [[402,692],[411,703],[408,713],[403,719]],
    [[412,725],[425,723],[437,734],[435,750],[426,759],[405,760]]
  ])sprig(rim.map((a,i)=>[...a,i&&i<rim.length-1?4.1:1.4]),9,20,4)
  // Separately traced folded streamers behind the cannon. Only the
  // segments between the two occluding silhouettes are represented.
  function fold(a,z,h=24,n=16){strip(trace(a),12,z,h,n,6,2)}
  fold([[265,1093,11],[213,1133,17],[207,1195,12],[251,1234,16],[294,1249,4]],13)
  fold([[268,1137,4],[221,1185,14],[284,1239,18],[295,1301,15],[264,1342,15],
    [215,1324,15],[166,1286,13],[124,1311,2]],18,24,28)
  fold([[185,1304,6],[162,1339,10],[139,1388,12],[116,1420,7],[90,1436,1]],9)
  fold([[148,1360,5],[104,1388,10],[59,1375,2]],11)
  fold([[745,1219,13],[806,1267,13],[868,1220,15],[910,1237,17],[939,1306,14],
        [913,1349,16],[864,1390,2]],17,24,24)
  fold([[812,1220,4],[850,1195,12],[896,1199,16],[934,1252,11],[941,1305,8]],10)
  fold([[941,1308,8],[918,1354,11],[871,1395,14],[918,1434,13],[966,1374,4]],10)
  fold([[907,1420,4],[960,1402,11],[1001,1366,1]],10)
  fold([[905,1428,4],[946,1456,10],[985,1460,2]],9)
  // Shot is modelled only where visible in the lower opening. The printed
  // view does not establish a count behind the two crossing cannon.
  // Front-visible group, not a physical inventory. Low sloping bed
  // behind the balls, kept inside the V16 panel, no clipped bottom row.
  pair([[384,1621,420,1622,3],[304,1704,492,1704,7],
    [236,1761,555,1761,7],[222,1809,580,1809,3]],16,12,0,.04)
  const rows=[[248,292,338,382,427,471,516,558],[272,315,358,401,444,487,530],
    [302,339,379,421,462,503],[352,394,435],[384,423]]
  rows.forEach((row,i)=>row.forEach((x,j)=>{
    const y=1787-i*36+1.7*sin(2.8*j+2*i)
    oval(x,y,24.4-i*.55,21.6-i*.52,4,31-i*1.3,.095*sin(j),20,9)
  }))
  // Each cannon is a series of tilted half-elliptical rings. The muzzles
  // turn toward the observer, a recessed lip and bore replacing blade tips.
  // In the printed image bottom-left to upper-right crosses in front.
  function cannon(front){
    const X=front?147:665,Y=1766,x=front?656:143,y=front?1390:1380
    const dx=x-X,dy=y-Y,l=Math.hypot(dx,dy),u=dx/l,v=dy/l
    const ring=(t,r,offset,round=.22)=>[X+dx*t-v*r+u*round*offset,Y+dy*t+u*r+v*round*offset]
    const depth=t=>front?27+64*sin(PI*t):16+7*cos(PI*t)
    const stations=[[-.059,7],[-.048,36],[-.03,55],[.006,67],[.029,66],[.034,62],[.04,57],
      [.053,59],[.057,58],[.061,52],[.07,52],[.074,55],[.081,55],[.086,51],
      [.16,50],[.26,48],[.48,44],[.65,41],[.79,38],[.853,37],[.858,42],[.865,42],[.871,37],
      [.88,37],[.884,40],[.889,40],[.895,37],[.906,37],[.909,40],[.915,40],[.92,36],
      [.934,37],[.944,38],[.953,40],[.966,43],[.975,45],[.989,45],[.998,42],[1,39],[1,27],[.996,24],[.976,22],[.94,21],[.939,.2]]
    face(34,stations.length-1,(w,_,i,j)=>{
      const [t,R]=stations[j],a=(w-.5)*PI,r=R*sin(a),h=R*cos(a)
      const [px,py]=ring(t,r,h,-.46)
      return [px,py,depth(t)+h*1.31]
    },1)
    const ang=Math.atan2(v,u)+PI*.5
    // The oblique inner plane recedes into the relief.
    const lip=[[0,7],[.44,7],[.56,9],[.62,13],[.67,18],[.75,20],[.89,19],[.97,15],[1,10]]
    face(46,lip.length-1,(u,_,i,j)=>{
      const [rad,h]=lip[j],p=42*cos(tau*u)*max(.005,rad),q=23*sin(tau*u)*max(.005,rad)
      return [x+cos(ang)*p-sin(ang)*q,y+sin(ang)*p+cos(ang)*q,depth(1)+h+.21*q]
    })
  }
  cannon(false);cannon(true)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setIndex(tri)
  geo.computeVertexNormals()
  reliefLight23(geo,old)
  const o=mesh(panel,stone,geo,0,0,0)
  o.name='观水法中屏 · 交叉炮身、盾与羽盔'
  o.userData.relief17={source:'大美圆明园 493–494 / LZ53 L0022、L0434 原图',status:'推测生成 · 未测刻深',part:'中央联可见正面，V24 按既有形体计算近接遮蔽与天空补光',measuredDepth:false,
    survey:false,photometricSurvey:false,light:'V24 model horizons, no relief or texture from image intensity',period:old?'沿用可见纹样推演，早期面貌待核':'现存图版摹形，配补待核'}
}
