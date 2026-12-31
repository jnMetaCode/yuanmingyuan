// Synthetic boundary checks only. The isolated browser drill verifies full file decoding.
import assert from 'node:assert/strict'
import {materialZip,fileIssue,materialPicker} from '../src/material39.js'
import {runtime,bundle} from './notesMock39.mjs'
const file=(type,header)=>new File([Uint8Array.from(header),new Uint8Array(20)],'private-name',{type})
const jpg=file('image/jpeg',[255,216,255])
for(const [entry,ext] of [[jpg,'jpg'],[file('image/png',[137,80,78,71,13,10,26,10]),'png'],[file('application/pdf',[37,80,68,70,45]),'pdf']]){
 const result=await (await materialZip(entry,'模拟资料')).text()
 assert(result.includes('附件.'+ext)&&result.includes('资料说明.txt')&&!result.includes('private-name'))
}
assert.match(fileIssue({type:'image/png',size:0}),/空/)
assert.equal(fileIssue({type:'image/png',size:12*1024*1024}),'')
assert.match(fileIssue({type:'image/png',size:12*1024*1024+1}),/超过/)
await assert.rejects(materialZip(file('image/png',[255,216,255]),'模拟'),/不符/)
await assert.rejects(materialZip(file('text/html',[60]),'模拟'),/只支持/)
const {get}=runtime(),picker=materialPicker(get)
const select=(...files)=>{get('[data-material]').files=files;get('[data-material]').onchange()}
select(jpg,jpg)
assert(get('[data-save]').disabled)
select(jpg)
const save=(source='本人拍摄')=>picker.pack('只在本机使用测试数据',source,'模拟',()=>assert.fail('stale export'))
await assert.rejects(save('书'),/出处/)
await assert.rejects(save(),/确认/)
get('[data-consent]').checked=true
const pending=save()
picker.reset()
await pending
assert(!picker.active&&!get('[data-consent]').checked)
console.log('PASS size, format, headers, fixed names, multi-file rejection, source, permission, cancel during export')
for(const [mounted,staticOnly] of [[true,false],[true,true],[false,false]]){
 const {context,body}=runtime()
 context.location=new URL('https://example.invalid/feedback/#HY36')
 context.document.querySelector=s=>s.includes('ymy-static39')?staticOnly:mounted
 bundle('共研任务.html',context)
 const ui=k=>body.children[0].querySelector(k),hasService=mounted&&!staticOnly
 assert.equal(ui('form').hidden,hasService)
 assert.equal(ui('[data-community]').hidden,!hasService)
 if(hasService){
  assert.equal(ui('[data-community]').href,'https://example.invalid/community/?task=HY36')
  ui('[data-local-option]').click()
  assert.equal(ui('form').hidden,false)
 }
}
console.log('PASS mounted, explicitly static and unconfigured HTTPS routing, no requests')
