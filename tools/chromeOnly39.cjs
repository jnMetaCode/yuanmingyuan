// Do not launch the macOS WebKit Playwright.app, even for detection.
const {realpathSync}=require('node:fs')
const {basename}=require('node:path')
module.exports=function chromeOnly(engine,path){
 if(engine!=='chromium')throw Error('本项目仅运行 Chromium，已在启动前拦截其他引擎')
 if(path&&!/^(Google Chrome( for Testing)?|Chromium|chromium|chrome|chrome-headless-shell|headless_shell)$/.test(basename(realpathSync(path))))throw Error('浏览器路径不属于 Chrome 或 Chromium')
 return path
}
