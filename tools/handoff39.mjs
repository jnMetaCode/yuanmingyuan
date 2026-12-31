import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import {build} from 'esbuild'
import {desk39} from '../src/collect39.js'
import tasks from './contribution39/targets.json' with {type:'json'}
import {saveNotes,readNotes,noteText,loadNotes,importFields,maxBytes} from './contribution39/community/handoff.js'

const sample={task:'HY36',text:'模拟观察石盆前沿的放射槽\n核查侧面轮廓。',source:'模拟对照图 3'}
const file=(raw,name='note.txt')=>new File([raw],name)
const txt=noteText(sample,tasks)
const original='重返圆明园 · 第 39 版 · 体验反馈\n本机文字记录，未提交、未审核\nHY36　海晏堂 · 贝壳形石盆前沿与出水口\n\n观察与疑问\n'+sample.text+'\n\n公开出处\n'+sample.source
assert.equal(txt,original)
assert.deepEqual(await loadNotes(file('\ufeff'+txt.replaceAll('\n','\r\n')),tasks),[sample])
const open=Object.keys(tasks).filter(k=>!tasks[k][2])
const all=open.map(task=>({...sample,task,text:'柱'.repeat(1500),source:'图'.repeat(240)}))
const backup=saveNotes(all,tasks)
assert(Buffer.byteLength(backup)<=maxBytes)
assert.deepEqual(await loadNotes(file(backup,'notes.json'),tasks),all)
for(const task of open){
 const row={...sample,task}
 assert.deepEqual(readNotes(noteText(row,tasks),tasks),[row])
}
assert.throws(()=>saveNotes([sample,sample],tasks))
assert.throws(()=>readNotes(JSON.stringify({version:39,revision:'39.6/HY36'}),tasks),/石雕/)
for(const task of ['__proto__','constructor',null,42,'HY-F1','HY-F2','HY-F3','HY36/']){
 assert.throws(()=>saveNotes([{...sample,task}],tasks))
}
for(const value of [txt.replace('HY36','GS-06'),txt.replace('未审核','可作参考'),'{}',txt.replace('核查','\0')]){
 assert.throws(()=>readNotes(value,tasks))
}
await assert.rejects(loadNotes(file(txt,'a.pdf'),tasks))
await assert.rejects(loadNotes(file(new Uint8Array([255,254,254])),tasks))
await assert.rejects(loadNotes({size:maxBytes+1,name:'note.txt'},tasks))
const unsafe={...sample,privateName:'个人称呼',contact:'example@example.invalid',joinRank:true,nickname:'模拟昵称',approved:true,ok:true,share:true,action:'review',picture:true,excerpt:'xx',attachment:'private'}
const altered=JSON.parse(saveNotes([sample],tasks));altered.notes=[unsafe]
const fields=importFields(readNotes(JSON.stringify(altered),tasks)[0],tasks)
assert.deepEqual(fields,{task:'HY36',body:sample.text,source:sample.source})
for(const text of ['😀'.repeat(4),'a'.repeat(701)])assert.throws(()=>importFields({...sample,text},tasks))
if(process.argv.includes('--sample')){process.stdout.write(JSON.stringify(fields));process.exit(0)}
console.log('PASS 516 TXT task round trips, largest draft set, paused/unknown, malformed, no transferred permissions')

const desk=desk39()
assert(desk.add(txt));assert(!desk.add('\ufeff'+txt.replaceAll('\n','\r\n')))
assert(desk.add(noteText({...sample,text:'另一处模拟观察',source:''},tasks)))
assert(desk.add(noteText({...sample,task:'GS-06'},tasks)))
const [first]=desk.entries('HY36 图 3')
first.phase='待查出处';first.memo='<img src=x>模拟备注'
assert.equal(desk.entries('模拟备注','待查出处').length,1)
assert.equal(desk.total,3)
const saved=desk.backup()
assert.throws(()=>desk.restore(saved))
desk.clear()
assert.throws(()=>desk.restore(saved.replace('GS-06','HY-F1')))
assert.equal(desk.total,0)
desk.restore(saved);assert.equal(desk.total,3)
assert.deepEqual(desk.entries('待查出处'),[])
assert.equal(desk.entries('模拟备注')[0].memo,first.memo)
desk.remove(desk.entries('另一处')[0]);assert.equal(desk.total,2)
assert.throws(()=>desk.add(backup))
assert(desk.undo());assert.equal(desk.backup(),saved);assert(!desk.undo())
desk.remove(desk.entries('模拟备注')[0])
assert(!desk.backup().includes('模拟备注'))
assert(desk.add(txt));assert(!desk.undo())
desk.remove(desk.entries()[0]);desk.clear();assert(!desk.undo())
desk.add(txt);desk.remove(desk.entries()[0]);desk.restore(saved);assert(!desk.undo())
assert.equal(desk.backup(),saved)
console.log('PASS removal undo keeps order and notes, erased on new rows, restore or clear')
console.log('PASS same task different feedback retained, exact duplicate skipped, filter, private backup and atomic restore')

// Evaluate the actual built organizer and the community client with inert DOM doubles.
class Element{
 constructor(){this.children=[];this.files=[];this.value='';this.checked=false;this.firstElementChild={}}
 add(child){this.children.push(child)}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 setAttribute(key,v){this[key]=v}
 removeAttribute(key){delete this[key]}
 setCustomValidity(){}
 reset(){this.onreset?.();for(const key of ['ok','allow','picture'])get(key).checked=false}
 get options(){return this.children}
}
const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id)}
const doc={getElementById:get,createElement:()=>new Element(),querySelectorAll:()=>[],querySelector:()=>new Element()}
const context={confirm:()=>true,document:doc,clearTimeout,setTimeout,TextDecoder,TextEncoder,URLSearchParams,Option:class{},window:{addEventListener(){}},scrollTo(){},location:{search:'?task=HY36'}}
const host=fs.readFileSync('共研整理.html','utf8')
assert(!/fetch\(|sendBeacon|XMLHttpRequest|<script src|localStorage|sessionStorage/.test(host))
vm.runInNewContext(host.split('<script>')[1].split('</script>')[0],{...context})
get('notes').files=[file(txt),file(txt),file('不符合格式'),file(noteText({...sample,task:'DS-06'},tasks))]
await get('notes').onchange()
assert.equal(get('count').textContent,2)
assert.match(get('msg').textContent,/新增 2 条，重复 1 条。未读入第 3 份/)
get('query').value='DS-06';get('query').oninput();assert.equal(get('cards').children.length,1)
const card=get('cards').children[0]
card.children[4].value='模拟整理人备注';card.children[4].oninput()
card.children[3].children[1].onclick()
assert.equal(get('count').textContent,1)
assert.equal(get('undo').hidden,false)
get('undo').onclick()
assert.equal(get('undo').hidden,true)
assert.equal(get('count').textContent,2)
assert(get('cards').children.some(c=>c.children[4].value==='模拟整理人备注'))
nodes.clear()
const calls=[]
const client=await build({entryPoints:['tools/contribution39/community/app.js'],bundle:true,format:'iife',write:false})
vm.runInNewContext(client.outputFiles[0].text,{...context,fetch:async u=>{
 calls.push(u);assert.equal(u,'catalog');return {ok:true,json:async()=>({tasks})}
}})
await new Promise(resolve=>setImmediate(resolve))
assert.equal(get('task').value,'HY36',get('notice').textContent)
const pick=async data=>{get('noteFile').files=[file(data)];await get('noteFile').onchange()}
await pick(noteText({...sample,task:'DS-06'},tasks))
assert.match(get('noteState').textContent,/编号不一致/)
get('contact').value='example@example.invalid'
await pick(txt)
assert.match(get('noteState').textContent,/未覆盖/)
assert.equal(get('contact').value,'example@example.invalid')
get('contact').value=''
get('ok').checked=get('allow').checked=true
await pick(txt)
assert.equal(get('body').value,sample.text)
assert.equal(get('source').value,sample.source)
assert(!get('ok').checked&&!get('allow').checked&&!get('picture').checked)
await pick(txt);assert.match(get('noteState').textContent,/未覆盖/)
assert.deepEqual(calls,['catalog'])
console.log('PASS organizer mock and community form mock, preview only, authorization reset, no submission')
