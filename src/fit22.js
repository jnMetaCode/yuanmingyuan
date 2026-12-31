// Read before resource allocation, keep the preferred mode local to the browser.
export const economy22=(()=>{
 if(typeof window==='undefined')return false
 const q=new URLSearchParams(window.location.search)
 if(q.has('lite'))return q.get('lite')==='1'
 try{return localStorage.getItem('ymy22.lite')==='1'}catch{return false}
})()
export function contextHelp22(){
 if(typeof window==='undefined')return
 document.addEventListener('webglcontextlost',e=>{
  if(!['view','eview'].includes(e.target.id)||document.getElementById('lost22'))return
  const box=document.createElement('dialog');box.id='lost22'
  box.innerHTML='<h3>显示设备中断了三维绘制</h3><p>可用节省内存模式重新打开当前入口。尚未保存的机位可能丢失。</p><a>以节省模式重开</a>　<button>关闭提示</button>'
  const u=new URL(window.location.href);u.searchParams.set('lite','1')
  box.querySelector('a').href=u.href;box.querySelector('button').onclick=()=>box.remove()
  box.style.cssText='font:16px/1.7 system-ui;padding:24px;max-width:min(92vw,420px);color:#13392e;background:#fffdf5'
  document.body.append(box);box.showModal()
 },true)
}
