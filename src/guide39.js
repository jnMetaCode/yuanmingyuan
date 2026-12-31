import {scenes,stones} from './guideData39.js'
import {feedback39,questions} from './feedback39.js'
import tasks from '../tools/contribution39/targets.json' with {type:'json'}

const plates=__GUIDE_PLATES__
const get=id=>document.getElementById(id)
const mode=get('guide39').dataset.edition
const path=mode==='web'?'../park/index.html':location.protocol==='file:'?'./ymy39.html':'../ymy39.html'
const flags=[],buttons=[],seen=new Set()
let index=0,part=false,drafts=new Set()
const current=()=>part?stones[scenes[index].key]:scenes[index]
function update(){
 get('notes').textContent='草稿与备份 · '+drafts.size
 get('write').textContent=drafts.has(current().id)?'继续记录':'提交资料'
 scenes.forEach(({key,id},i)=>{
  flags[i].hidden=!drafts.has(id)&&!drafts.has(stones[key]?.id)
 })
}
const open=feedback39({
 localOnly:mode!=='web'||!document.querySelector('meta[name="ymy-community"][content="/community/"]'),prompts:Object.fromEntries(scenes.map(s=>[s.id,s.question])),
 onDrafts:ids=>{drafts=new Set(ids);update()}
})
function show(i,detail=false){
 index=(i+scenes.length)%scenes.length
 const {key,view,id:sceneId}=scenes[index],stone=stones[key]
 part=Boolean(detail&&stone)
 const {id,question,limit}=current(),name=tasks[sceneId][0]
 seen.add(key)
 get('progress').textContent='已看 '+seen.size+' / '+scenes.length+' 景'
 get('number').textContent=String(index+1).padStart(2,'0')+' / '+scenes.length
 get('name').textContent=name
 get('image').src=plates[part?stone.image:key]
 get('image').alt=name+(part?' · '+stone.label:'')+'模型示意'
 get('swap').hidden=!stone
 if(stone)get('swap').textContent=part?'返回全景':'细看'+stone.label
 get('topic').textContent=id+'　'+tasks[id][1]
 get('question').textContent=part?questions[id][1]:question
 get('limit').textContent=limit
 if(mode!=='single'&&!(mode==='web'&&location.protocol==='file:')){
  const walk=get('walk')
  walk.hidden=false
  walk.textContent=part?'三维看石雕 ↗':'进入三维 ↗'
  walk.href=path+'?to='+key+(part?'&stone='+stone.image:'&view='+view)
 }
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)))
 update()
}
function fromHash(){
 let id=location.hash.slice(1)
 try{id=decodeURIComponent(id)}catch{ /* Unrecognised anchors use the first scene. */ }
 const i=scenes.findIndex(s=>s.key===id||s.id===id||stones[s.key]?.id===id)
 show(i<0?0:i,i>=0&&stones[scenes[i].key]?.id===id)
}
scenes.forEach(({key,id},i)=>{
 const b=document.createElement('button'),img=document.createElement('img'),flag=document.createElement('b')
 img.src=plates[key];img.alt=''
 flag.textContent='草稿';flag.hidden=true
 b.append(img,tasks[id][0],flag)
 b.onclick=()=>{show(i);get('prev').focus({preventScroll:true});get('stage').scrollIntoView({block:'start'})}
 get('list').append(b);buttons.push(b);flags.push(flag)
})
get('prev').onclick=()=>show(index-1)
get('next').onclick=()=>show(index+1)
get('swap').onclick=()=>show(index,!part)
get('write').onclick=()=>open(current().id)
get('unlisted39').onclick=()=>open.newQuestion()
get('notes').onclick=()=>open(current().id,true)
window.addEventListener('hashchange',fromHash)
fromHash()
