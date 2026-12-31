import vm from 'node:vm'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
class Node {
 constructor(){this.children=[];this.elements=new Map();this.value='';this.files=[]}
 append(...children){this.children.push(...children)}
 add(item){this.append(item)}
 replaceChildren(...items){this.children=items}
 setAttribute(k,v){this[k]=v}
 removeAttribute(k){delete this[k]}
 remove(){}
 focus(){}
 click(){if(!this.disabled)this.onclick?.()}
 showModal(){this.open=true}
 close(){this.open=false;this.onclose?.()}
 querySelector(k){
  if(!this.elements.has(k))this.elements.set(k,new Node())
  return this.elements.get(k)
 }
}
export function runtime(){
 const body=new Node(),events=new Map(),downloads=[]
 const get=id=>body.querySelector(id)
 const window={
  addEventListener:(name,f)=>events.set(name,f),
  removeEventListener:(name,f)=>{if(events.get(name)===f)events.delete(name)}
 }
 const document={body,getElementById:get,querySelector:()=>null,createElement:()=>new Node()}
 const context={crypto,window,document,TextDecoder,TextEncoder,URLSearchParams,Blob,Option:class{},location:{protocol:'file:',hash:'#HY36',search:''},
  setTimeout(){},URL:{createObjectURL:b=>{downloads.push(b);return 'blob:sample'}}}
 function protectedNow(){
  let called=false
  events.get('beforeunload')?.({preventDefault(){called=true}})
  return called
 }
 return {context,downloads,get,protectedNow,events,body}
}
export function bundle(name,context){
 const html=read(name,'utf8')
 assert(!/localStorage|sessionStorage|sendBeacon|fetch\(|XMLHttpRequest/.test(html))
 vm.runInNewContext(html.split('<script>')[1].split('</script>')[0],context,{filename:name,displayErrors:false})
}
