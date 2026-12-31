// The temporary, gated HTTPS test is created by proxy_test.py only.
const {chromium}=require('../play39.cjs'),assert=require('node:assert/strict')
const {PROXY_PORT:port,PROXY_GATE:gate,R}=process.env
assert(gate&&/^\d+$/.test(port))
const base='https://127.0.0.1:'+port
;(async()=>{
 const b=await chromium.launch(require('../metal39.cjs'))
 try{
  const ctx=await b.newContext({ignoreHTTPSErrors:true,serviceWorkers:'block',extraHTTPHeaders:{'X-Exercise':gate},
     viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const bad=[]
  await ctx.route('**/*',r=>{
   if(r.request().url().startsWith(base+'/'))return r.continue()
   bad.push('external');return r.abort()
  })
  ctx.on('page',tab=>tab.on('pageerror',e=>bad.push(e.name)))
  ctx.setDefaultTimeout(10000)
  const page=await ctx.newPage()
  await page.goto(base+'/feedback/index.html#HY36')
  await page.waitForSelector('[data-community]')
  assert(await page.isHidden('form'))
  await page.screenshot({path:R+'/同源入口.png'})
  const pending=ctx.waitForEvent('page')
  await page.click('[data-community]')
  const p=await pending
  await p.waitForSelector('#submit:enabled')
  assert.equal(await p.inputValue('#task'),'HY36')
  await p.fill('#body','本机临时演练核实台阶方向。');await p.check('#ok')
  await p.click('#submit');await p.waitForSelector('#receiptBox')
  await p.waitForSelector('#records article')
  const cookies=await ctx.cookies(base+'/community/api')
  assert(cookies.length===1&&cookies[0].path==='/community/api'&&cookies[0].secure&&cookies[0].httpOnly&&cookies[0].sameSite==='Strict')
  assert.equal((await ctx.cookies(base+'/park/')).length,0)
  await p.goto(base+'/community/?view=mine');await p.waitForSelector('#records article')
  assert.equal(await p.locator('#records article').count(),1)
  await page.goto(base+'/guide/index.html')
  await page.click('#write');await page.waitForSelector('[data-community]')
  await page.goto(base+'/park/index.html?soft=1&lite=1')
  await page.waitForSelector('#loading[hidden]',{state:'attached',timeout:45000})
  await page.click('#verify39');await page.waitForSelector('[data-community]')
  assert((await page.getAttribute('[data-community]','href')).startsWith(base+'/community/?task='))
  assert.deepEqual(bad,[])
  console.log('PASS mobile HTTPS from guide, park and feedback, preselected task, synthetic submit, private receipt, scoped cookie and refreshed history')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
