// Local test harness. Only expose Chromium. Never log full command lines, page URLs or profiles.
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const {basename,join}=require('node:path')
const {appendFileSync}=require('node:fs')
const guard=require('./chromeOnly39.cjs')
function log(event,info={}){
 if(process.env.R)appendFileSync(join(process.env.R,'chrome39.jsonl'),JSON.stringify({
  time:new Date().toISOString(),script:basename(process.argv[1]),runner:process.pid,event,...info
 })+'\n')
}
exports.chromium={async launch(options={}){
 guard('chromium',options.executablePath)
 if(options.channel||options.headless!==true)throw Error('仅支持默认 Chromium 或指定 Chrome 无界面运行')
 log('start',{engine:'chromium'})
 let instance
 try{
  instance=await chromium.launch(options)
  const session=await instance.newBrowserCDPSession()
  const cmd=await session.send('Browser.getBrowserCommandLine')
  const executable=basename(cmd.arguments[0])
  guard('chromium',cmd.arguments[0])
  const info=await session.send('SystemInfo.getProcessInfo')
  await session.detach()
  log('ready',{executable,version:instance.version(),browser:info.processInfo.find(p=>p.type==='browser')?.id})
  instance.once('disconnected',()=>log('disconnected'))
  return instance
 }catch(e){
  log('failed')
  if(instance)await instance.close().catch(()=>{})
  throw e
 }
}}
