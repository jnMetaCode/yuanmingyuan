// Isolated local Chrome. Count frames with scene draw calls separately from RAF callbacks.
const {chromium}=require('./play39.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
const base='http://127.0.0.1:8939/'
const launch={executablePath:process.env.CHROMIUM||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--enable-gpu','--use-angle=metal','--disable-background-networking','--disable-sync','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']}
require('./chromeOnly39.cjs')('chromium',launch.executablePath)
module.exports=launch
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
async function run(){
 const out=fs.mkdtempSync(process.env.R+'/metal-')
 const b=await chromium.launch(launch)
 try{
  const gpu=(await (await b.newBrowserCDPSession()).send('SystemInfo.getInfo')).gpu
  const driver=gpu.auxAttributes.glRenderer
  assert.match(driver,/Metal Renderer: Apple/)
  console.log(out,driver)
  for(const mode of ['full','lite']){
   const errors=[],p=await b.newPage({viewport:{width:1360,height:900},deviceScaleFactor:1})
   p.on('pageerror',e=>errors.push(e.message))
   await p.route(/^https?:/,r=>r.request().url().startsWith(base)?r.continue():r.abort())
   await p.addInitScript(()=>{
    const gl=WebGL2RenderingContext.prototype
    window.stats={draws:0,lost:0}
    document.addEventListener('webglcontextlost',()=>stats.lost++,true)
    for(const k of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
     const draw=gl[k]
     gl[k]=function(...args){if(this.canvas.id==='scene')stats.draws++;return draw.apply(this,args)}
    }
   })
   const start=Date.now()
   await p.goto(base+'?'+mode+'=1')
   await p.waitForSelector('#loading[hidden]',{state:'attached',timeout:60000})
   const ready=Date.now()-start
   const actual=await p.evaluate(()=>{
    const cv=document.querySelector('#scene'),g=cv.getContext('webgl2')
    return {driver:g?.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),memory:cv.dataset.memory,width:cv.width,height:cv.height}
   })
   assert.match(actual.driver,/Metal Renderer: Apple/)
   const snap=async name=>{await p.waitForTimeout(850);await p.screenshot({path:out+'/'+mode+'-'+name+'.png'})}
   const sample=ms=>p.evaluate(async ms=>{
    const cv=document.querySelector('#scene'),flow=+cv.dataset.waterFrame||0
    const tick=()=>new Promise(r=>requestAnimationFrame(r))
    let start=await tick(),last=start,base=stats.draws,draw=base,prev=start,heap=0,raf=0
    const times=[]
    while(last-start<ms){
     last=await tick();raf++
     if(stats.draws>draw){times.push(last-prev);prev=last;draw=stats.draws}
     heap=Math.max(heap,performance.memory?.usedJSHeapSize||0)
    }
    times.sort((a,b)=>a-b)
    return {elapsedMs:last-start,raf,drawFrames:times.length,drawCalls:draw-base,drawHz:times.length*1000/(last-start),p50Ms:times[Math.floor(times.length*.5)],p95Ms:times[Math.floor(times.length*.95)],flow:(+cv.dataset.waterFrame||0)-flow,heapBytes:heap,lost:stats.lost}
   },ms)
   await snap('hai')
   const water=await sample(Number(process.env.FLOW_MS||12000))
   await p.keyboard.down('w')
   const walk=await sample(2100)
   await p.keyboard.up('w');await snap('walk')
   for(const id of ['goHall','goYing','enter','goGuan','goHai']){
    await p.locator('#'+id).evaluate(el=>el.click());await snap(id)
   }
   const result={mode,ready,actual,water,walk,errors}
   console.log(JSON.stringify(result))
   fs.writeFileSync(out+'/'+mode+'.json',JSON.stringify(result,null,2))
   assert(water.flow>0&&walk.drawFrames>0&&walk.flow>0&&walk.lost===0);assert.deepEqual(errors,[])
   await p.close()
  }
 }finally{await b.close()}
}
