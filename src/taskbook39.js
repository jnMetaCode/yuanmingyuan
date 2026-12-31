import {feedback39} from './feedback39.js'
const open=feedback39({standalone:true})
function start(){
 let id=location.hash.slice(1)
 if(id){
  try{id=decodeURIComponent(id)}catch{ /* Leave malformed links unrecognised. */ }
 }else id=new URLSearchParams(location.search).get('task')
 if(id==='new')open.newQuestion()
 else open(id||'HY36')
}
start()
window.addEventListener('hashchange',start)
