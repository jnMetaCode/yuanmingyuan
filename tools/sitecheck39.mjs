// Exercise the actual bundled landing/feedback scripts in memory. No sockets or browser.
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {join} from 'node:path'
import vm from 'node:vm'
import {routes39} from '../src/routes39.js'
import {roof29} from '../src/atlasEvidence29.js'
import tasks from './contribution39/targets.json' with {type:'json'}
const R=process.env.R
const file=name=>read(join(R,'体验站',name),'utf8')
const paths=JSON.parse(read(join(R,'体验站清单.json')))
const script=name=>file(name).split('<script>')[1].split('</script>')[0]
const entry=script('index.html')
const urls=['https://example.invalid/','https://example.invalid/museum/v39/','http://127.0.0.1:8940/test/',new URL('https://example.invalid/展览/圆明园/').href]
for(const root of urls){
 const start=suffix=>{
  const location=new URL('index.html'+suffix,root)
  let dest
  location.replace=path=>{dest=new URL(path,location)}
  vm.runInNewContext(entry,{location,URLSearchParams})
  return dest.href
 }
 assert.equal(start(''),root+'park/index.html')
 for(const q of ['?to=hai&animal=9','?to=guan&stone=screen','?inside=JD01','?soft=1&lite=1&part=JX21','?roof=Y001']){
  assert.equal(start(q),root+'park/index.html'+q)
 }
 assert.equal(start('?task=new'),root+'feedback/index.html#new')
 assert.equal(start('?guide=1'),root+'guide/index.html')
 assert.equal(start('?guide=1#GS%2D06'),root+'guide/index.html#GS%2D06')
 assert.equal(start('#DS%2D06'),root+'feedback/index.html#DS%2D06')
 assert.equal(start('#桥栏旧名'),root+'feedback/index.html#'+encodeURIComponent('桥栏旧名'))
 assert.equal(start('?task=桥栏旧名'),start('#桥栏旧名'))
 for(const suffix of ['#DS-06','?task=DS-06','?at=DS-06','?research=1#DS-06']){
  assert.equal(start(suffix),root+'feedback/index.html#DS-06')
 }
 for(const path of ['park/','park/index.html?to=da#abc']){
  const here=new URL(path,root)
  const {park,base,tasks:book}=routes39(here)
  assert.equal(park,root+'park/index.html')
  assert.equal(new URL(book,here).href,root+'feedback/index.html')
  for(const target of ['atlas/index.html','visit/index.html','jiuzhou/index.html','park/footprints29.csv','park/alignment31.csv','park/jiuzhou31.csv','park/references29.csv']){
   assert(Object.hasOwn(paths,target))
   assert.equal(new URL(base+'/'+target,here).href,root+target)
  }
 }
}
assert.equal(routes39(new URL('http://127.0.0.1:8939/')).park,'http://127.0.0.1:8939/ymy39.html')
assert.equal(routes39(new URL('file:///test/ymy39.html')).tasks,'./共研任务.html')
const roofs=file('park/footprints29.csv').match(/(?<=\?roof=)[YCQ]\d{3}/g)
assert.equal(new Set(roofs).size,668)
for(const id of roofs)assert(roof29(id),id)
console.log('PASS actual root redirects, path helpers under root, nested path and loopback, 668 roof lookups')
class El{
 constructor(){this.value='';this.children=[];this.sel=new Map()}
 querySelector(s){if(!this.sel.has(s))this.sel.set(s,new El());return this.sel.get(s)}
 replaceChildren(...items){this.children=items}
 append(...items){this.children.push(...items)}
 setAttribute(k,v){this[k]=v}
 removeAttribute(k){delete this[k]}
 remove(){}
 focus(){}
}
for(const page of ['park/index.html','feedback/index.html'])assert(file(page).includes('<meta name="ymy-static39"'))
for(const root of urls){
 const location=new URL('feedback/index.html?legacyJoin=1',root)
 const events={},body=new El()
 const document={body,createElement:()=>new El(),querySelector:s=>s.includes('ymy-static39')?{}:null}
 vm.runInNewContext(script('feedback/index.html'),{crypto,document,location,URLSearchParams,TextDecoder,window:{addEventListener:(name,fn)=>events[name]=fn}},{displayErrors:false})
 const get=s=>body.children[0].querySelector(s)
 for(const [id,t] of Object.entries(tasks)){
  location.hash=id;events.hashchange()
  assert.equal(get('#pending39').textContent,id)
  assert.equal(get('form').hidden,t[2])
  assert(get('[data-community]').hidden&&!get('[data-community]').href)
 }
 location.hash='new';events.hashchange()
 assert(!get('[data-custom]').hidden&&!get('form').hidden&&get('[data-community]').hidden)
 location.hash='MISSING';events.hashchange()
 assert(get('form').hidden&&get('article').hidden)
}
console.log('PASS 519 task IDs on each of',urls.length,'simulated base URLs, pause and unknown states, no live destination')

// The tiny recovery links must work even if the main script is missing.
for(const root of urls){
 const location=new URL('park/index.html?to=guan&view=front&gpu=1',root)
 const handlers={},nodes={}
 const get=k=>nodes[k]??=new El()
 const document={getElementById:get,querySelector:()=>null}
 const win={addEventListener:(k,fn)=>handlers[k]=fn}
 get('startHint39').hidden=true
 vm.runInNewContext(script('park/index.html'),{
  URL,location,document,window:win,setTimeout:fn=>{handlers.timer=fn;return 1},clearTimeout(){}
 })
 assert.equal(get('lightGuide39').hash,'guan')
 assert.equal(new URL(get('lightGuide39').href,location).href,root+'guide/index.html')
 const lite=new URL(get('retry32').href)
 assert.equal(lite.searchParams.get('to'),'guan')
 assert.equal(lite.searchParams.get('view'),'front')
 assert(lite.searchParams.has('lite')&&lite.searchParams.has('soft')&&!lite.searchParams.has('gpu'))
 handlers.timer()
 assert.equal(get('startHint39').hidden,false)
 handlers.error({target:{tagName:'SCRIPT'}})
 assert.match(get('loadtext').textContent,/漫游程序没有载入/)
}
console.log('PASS startup fallback before park script, slow hint, script error, same-scene light mode')
