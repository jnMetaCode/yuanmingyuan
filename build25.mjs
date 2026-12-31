import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {covers39} from './src/covers39.js'
import {readFileSync as read,writeFileSync as write,copyFileSync as cp,readdirSync,mkdirSync} from 'node:fs'
import {entries,waters} from './src/archive.js'
import {fileURLToPath} from 'node:url'
const home=fileURLToPath(new URL('.',import.meta.url))
process.chdir(home)
const out='public/park'
mkdirSync(out,{recursive:true})
cp('docs/31-房廊图斑对照.csv',out+'/alignment31.csv')
cp('docs/31-构件.csv',out+'/jiuzhou31.csv')
cp('docs/29-屋面判读.csv',out+'/footprints29.csv')
cp('docs/29-逐项来源.csv',out+'/references29.csv')
const hash=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,20)
const files=readdirSync(out).filter(k=>k.endsWith('.bin')).sort()
const expected=['figure27','hai25','palace25','pause25','screen25','water25']
if(files.join()!==expected.map(k=>k+'.bin').join())throw Error('Unexpected geometry files')
const sizes34={},meshURLs39={},packInfo39={}
mkdirSync(out+'/mesh39',{recursive:true})
for(const file of files){
 const key=file.slice(0,-4),bytes=read(out+'/'+file),data=gzipSync(bytes,{level:6})
 sizes34[key]=bytes.length
 packInfo39[key]={bytes:data.length,footer:[...data.subarray(-8)]}
 // Only the content-addressed path is requested over HTTP. Keep the original
 // name for the offline exchange tools, which use readMesh33 directly.
 meshURLs39[key]='./mesh39/'+key+'.'+hash(data)+'.bin.br27'
 write(out+'/'+meshURLs39[key],data)
 write(out+'/'+file+'.br27',data)
}
const p={define:{packInfo39:JSON.stringify(packInfo39),modelSizes34:JSON.stringify(sizes34),meshURLs39:JSON.stringify(meshURLs39)},absWorkingDir:home,entryPoints:['src/engine25.js'],bundle:true,format:'iife',target:'es2022',minify:true,metafile:true,legalComments:'eof',plugins:[{name:'publicreferences',setup(b){
 b.onLoad({filter:/archive\.js$/},()=>({contents:'export const waters='+JSON.stringify(waters)+';export const entries='+JSON.stringify(entries.map(({name,id,point,garden,leaf,modern,bridge,code,aliases})=>({name,id,point,garden,leaf,modern,bridge,code,aliases}))) }))
}}]}
const {metafile}=await build({...p,outfile:out+'/park.js'})
write('build25.json',JSON.stringify(Object.keys(metafile.inputs).filter(k=>k.startsWith('src/')),null,1)+'\n')
for(const file of Object.keys(metafile.inputs))if(/book|\.html|study|photo23|\.webp/i.test(file))throw Error(file)
const feedbackStyle=read('src/feedback39.css','utf8')
const shell=read('src/park.html','utf8').replace('</head>','<style>'+feedbackStyle+'</style></head>')
const threeVersion=JSON.parse(read('node_modules/three/package.json','utf8')).version
const credits=read('src/credits39.txt','utf8').replace('{{THREE_VERSION}}',threeVersion)
 +'\nthree.js\n'+read('node_modules/three/LICENSE','utf8')
write(out+'/credits.txt',credits)
const offlineCredits=Buffer.from(credits).toString('base64')
cp('src/park.html',out+'/index.html');cp('node_modules/three/LICENSE',out+'/three-license.txt')
const code=read(out+'/park.js','utf8')
// Detached plain-ASCII payloads avoid retaining a second, UTF-16 copy of the
// entire binary data set in the compiled script. Restore only a requested wing.
import {gzipSync} from 'node:zlib'
const images=['earth','tiles','paving','sky','marble','finish','boulder']
import {online28} from './online28.mjs'
await online28(out)
const chunks=[]
for(const name of [...files,...images.map(n=>n+'.jpg'),...['paving','sky','marble'].map(n=>'small-'+n+'.jpg')]){
 const data=read(out+'/'+(name.endsWith('.bin')?meshURLs39[name.slice(0,-4)]:name))
 // Bounded decodes keep the transient buffers short even without fromBase64.
 const part=3*96*1024
 for(let at=0;at<data.length;at+=part)chunks.push('<script type="application/octet-stream" data-pack32="'+name+'">'+data.subarray(at,at+part).toString('base64')+'</script>')
}
const local='/* '+read('node_modules/three/LICENSE','utf8')+' */\n'+`
function bytes26(el){
 const data=el.textContent
 if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(data)
 const raw=atob(data),buf=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)buf[i]=raw.charCodeAt(i)
 return buf
}
const index32=new Map(),packed29=new Map()
for(const node of document.querySelectorAll('script[data-pack32]')){
 const name=node.dataset.pack32
 if(!index32.has(name))index32.set(name,[])
 index32.get(name).push(node)
}
function take32(name,type='application/octet-stream'){
 const nodes=index32.get(name)
 if(!nodes)return
 const blob=new Blob(nodes.map(bytes26),{type})
 for(const node of nodes){node.textContent='';node.remove()}
 index32.delete(name)
 return blob
}
window.pack25={}
for(const name of ${JSON.stringify(images)}){
 Object.defineProperty(window.pack25,name,{configurable:true,get(){
  const url=URL.createObjectURL(take32((window.small33&&index32.has('small-'+name+'.jpg')?'small-':'')+name+'.jpg','image/jpeg'))
  Object.defineProperty(this,name,{enumerable:true,value:url})
  return url
 }})
}
const portable39=new Map(${JSON.stringify(files.map(f=>[meshURLs39[f.slice(0,-4)],f]))})
const fetch=async k=>{
 const name=portable39.get(k)||String(k).split('?')[0].split('/').pop()
 if(index32.has(name))packed29.set(name,take32(name))
 const packed=packed29.get(name)
 return packed?new Response(packed):window.fetch(k)
}
window.release32=()=>{
 for(const url of Object.values(window.pack25))URL.revokeObjectURL(url)
 for(const nodes of index32.values())for(const n of nodes){n.textContent='';n.remove()}
 packed29.clear();index32.clear()
}
`
const offlineShell=shell.replace('<head>','<head><meta name="offline-reference39" content="https://yuanmingyuan-evidence.vasthen67.chatgpt.site">').replace('<button id="stones36">','<a style="color:inherit" href="./study39/index.html">石雕研看 · GLB</a><button id="stones36">')
 .replace('href="./credits.txt" target="_blank" rel="noopener noreferrer">素材来源与许可 ↗',
  'href="data:text/plain;charset=utf-8;base64,'+offlineCredits+'" download="重返圆明园-素材来源与许可.txt">素材来源与许可 ↓')
write('ymy39.html',offlineShell.replace('<script src="./park.js?v=39"></script>',()=>chunks.join('\n')+'<script>(()=>{'+local+code.replaceAll('</script','<\\/script')+'})()</script>'))
console.log('files',files.length,code.length,read('ymy39.html').length)

// Standalone object viewer. Rebuild the 18 rendered thumbnails with gallery29.py.
const galleryOut='public/visit'
mkdirSync(galleryOut,{recursive:true})
const {metafile:galleryMeta}=await build({...p,entryPoints:['src/visit24.js'],outfile:galleryOut+'/gallery.js'})
for(const file of Object.keys(galleryMeta.inputs))if(/book|\.html|study|photo23|\.webp/i.test(file))throw Error(file)
write(galleryOut+'/index.html',read('src/visit24.html','utf8').replace('gallery.js?v=29','gallery.js?v='+hash(read(galleryOut+'/gallery.js'))))
cp('node_modules/three/LICENSE',galleryOut+'/three-license.txt')
const visitSources=Object.keys({...metafile.inputs,...galleryMeta.inputs}).filter(k=>k.startsWith('src/'))
write('build25.json',JSON.stringify(visitSources,null,1)+'\n')
// Offline inline plates and web lazy plates must use exactly the same renders.
const imgDir=out+'/stone36';mkdirSync(imgDir,{recursive:true})
const used=new Map()
let web=code
for(const rev of ['old','new']){
 const dir='tools/stones36/'+rev
 for(const item of readdirSync(dir).filter(n=>n.endsWith('.jpg'))){
  const raw=read(dir+'/'+item),data='data:image/jpeg;base64,'+raw.toString('base64')
  const name=rev+'-'+item
  if(!code.includes(data))throw Error('请先用 python3 tools/stones36/index.py 同步模型图 '+item)
  if(!used.has(data)){web=web.replaceAll(data,'./stone36/'+name+'?v='+hash(raw));used.set(data,name)}
  write(imgDir+'/'+name,raw)
 }
}
// Keep the portable HTML self-contained. The web entrance only loads
// the model previews once the visitor opens the picker.
mkdirSync(out+'/covers39',{recursive:true})
for(const [key,data] of Object.entries(covers39)){
 if(!/^[a-zA-Z0-9]+$/.test(key)||!data.startsWith('data:image/jpeg;base64,')||!web.includes(data))
  throw Error('Invalid model preview '+key)
 const name='covers39/'+key+'.jpg'
 const raw=Buffer.from(data.split(',')[1],'base64')
 write(out+'/'+name,raw)
 web=web.replaceAll(data,'./'+name+'?v='+hash(raw))
}
write(out+'/park.js',web)
write(out+'/index.html',shell.replace('park.js?v=39','park.js?v='+hash(web)))

// Lightweight task book opens without a server or any Three.js assets.
const feedback=await build({entryPoints:['src/taskbook39.js'],bundle:true,write:false,format:'iife',minify:true,target:'es2022'})
const taskPage=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer">
<title>提交资料 · 重返圆明园</title><link rel="icon" href="data:,">
<style>*{box-sizing:border-box}body{margin:0;padding:clamp(10px,4vw,50px) 0;background:#e7ede6;color:#14382e}
#feedback39 header{position:static}main{overflow:hidden}${feedbackStyle}</style></head>
<body><noscript>请开启 JavaScript，以便在本机查找任务和导出文字。</noscript>
<script>${feedback.outputFiles[0].text.replaceAll('</script','<\\/script')}</script></body></html>`
mkdirSync('public/feedback',{recursive:true})
write('public/feedback/index.html',taskPage)
write('共研任务.html',taskPage)

// The host's desk is local only. Do not copy it to public or the static site.
const desk=await build({entryPoints:['src/collectPage39.js'],bundle:true,write:false,format:'iife',minify:true,target:'es2022'})
write('共研整理.html',read('src/collect39.html','utf8').replace('/*ENTRY*/',()=>desk.outputFiles[0].text.replaceAll('</script','<\\/script')))

// The guide carries only model plates. No private report, document or map input.
import {scenes,stones} from './src/guideData39.js'
const guidePlates=Object.fromEntries(scenes.map(s=>[s.key,covers39[s.key]]))
for(const {image} of Object.values(stones)){
 guidePlates[image]='data:image/jpeg;base64,'+read(out+'/stone36/new-'+image+'.jpg').toString('base64')
}
const guide=await build({entryPoints:['src/guide39.js'],bundle:true,write:false,format:'iife',minify:true,target:'es2022',define:{__GUIDE_PLATES__:JSON.stringify(guidePlates)}})
const guidePage=read('src/guide39.html','utf8')
 .replace('/*STYLE*/',()=>read('src/guide39.css','utf8')+feedbackStyle)
 .replace('/*ENTRY*/',()=>guide.outputFiles[0].text.replaceAll('</script','<\\/script'))
mkdirSync('public/guide',{recursive:true})
write('游园指南.html',guidePage)
write('十三景共研.html',guidePage.replace('data-edition="local"','data-edition="single"'))
write('public/guide/index.html',guidePage.replace('data-edition="local"','data-edition="web"'))
