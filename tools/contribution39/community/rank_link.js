// Keep mailbox verification out of submission forms, drafts, URLs and receipt lookup.
export function rankLink($,api,refresh){
 const box=$('rankLink'),form=$('mailForm'),notice=$('rankNotice')
 const email=$('rankEmail'),code=$('rankCode'),send=$('rankSend')
 const remove=$('rankUnlink'),again=$('rankAgain')
 const resend=$('rankResend')
 let challenge='',version=0,timer
 function countdown(){
  if(timer)clearInterval(timer)
  const end=Date.now()+60000
  function tick(){
   const seconds=Math.ceil((end-Date.now())/1000)
   resend.disabled=seconds>0
   resend.textContent=seconds>0?'重新发送（'+seconds+' 秒）':'重新发送'
   if(seconds<=0)clearInterval(timer)
  }
  timer=setInterval(tick,1000);tick()
 }
 function clear(){
  if(timer)clearInterval(timer)
  challenge='';email.value=code.value=''
  email.readOnly=false
  $('codeStep').hidden=true;send.hidden=false
  code.required=false
 }
 function close(){
  ++version
  box.open=false
  clear()
  form.hidden=remove.hidden=true
  notice.textContent=''
 }
 async function action(fn){
  const id=++version
  form.inert=true;remove.disabled=true
  try{await fn(()=>id===version&&box.open)}
  catch(e){if(id===version)notice.textContent=e.message||'连接中断，请重新打开查看绑定状态。'}
  finally{if(id===version){form.inert=false;remove.disabled=false}}
 }
 function state(linked,available){
  form.hidden=linked||!available;remove.hidden=!linked
  notice.textContent=linked?'本浏览器已绑定。同一邮箱下已获准上榜的任务会合并计数。':
    available?'':'本机暂未开通邮箱验证，仍可匿名投稿或按浏览器上榜。'
 }
 box.ontoggle=()=>{
  if(!box.open){close();return}
  action(async current=>{
   notice.textContent='正在检查本机状态…'
   const info=await api('rankStatus')
   if(current())state(info.linked,info.available)
  })
 }
 again.onclick=()=>{clear();notice.textContent='再次发送需间隔 60 秒。';email.focus()}
 form.onsubmit=e=>{e.preventDefault();submit(!!challenge)}
 resend.onclick=()=>submit(false)
 function submit(confirming){
  if(form.inert||form.hidden)return
  action(async current=>{
   notice.textContent=confirming?'正在核对验证码…':'正在发送验证码…'
   if(!confirming){
    const answer=await api('rankSend',{email:email.value.trim()})
    if(!current())return
    if(!/^[a-f0-9]{32}$/.test(answer.challenge))throw Error('未确认发送结果，请稍后再试。')
    challenge=answer.challenge;code.value='';countdown()
    $('codeStep').hidden=false;send.hidden=true;email.readOnly=true;code.required=true
    notice.textContent='验证码已发送，5 分钟内有效。'
    form.inert=false;code.focus()
    return
   }
   const result=await api('rankConfirm',{challenge,code:code.value.trim(),confirmed:true})
   if(!current())return
   if(!result.linked)throw Error('未确认绑定，请重新打开查看状态。')
   clear();state(true,true)
   await refresh()
  })
 }
 remove.onclick=()=>{
  if(!confirm('解除后，本浏览器的贡献将单独计数。原稿和上榜授权不变。确认解除？'))return
  action(async current=>{
   const result=await api('rankUnlink',{confirmed:true})
   if(!current())return
   if(result.linked!==false)throw Error('未确认解除，请重新打开查看状态。')
   clear();state(false,result.available)
   notice.textContent='已解除本机绑定，贡献恢复单独计数。'
   await refresh()
  })
 }
 return close
}
