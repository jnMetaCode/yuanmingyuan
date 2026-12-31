// Network build. Keep the fully embedded offline bundle independent of URL assets.
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {execFileSync} from 'node:child_process'
export async function online28(out){
 const canvas=await import('@napi-rs/canvas').catch(e=>{if(e.code!=='ERR_MODULE_NOT_FOUND')throw e})
 const small={paving:768,sky:1024,marble:1024,finish:512}
 for(const [id,width] of Object.entries(small)){
   if(!canvas){
    execFileSync('magick',[out+'/'+id+'.jpg','-resize',String(width),'-quality','91',out+'/small-'+id+'.jpg'])
    continue
   }
   const {createCanvas,loadImage}=canvas
   const image=await loadImage(out+'/'+id+'.jpg')
   const h=Math.round(image.height/image.width*width)
   const c=createCanvas(width,h)
   const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,width,h)
   write(out+'/small-'+id+'.jpg',c.toBuffer('image/jpeg',91))
 }
 write(out+'/index.html',read('src/park.html','utf8'))
}
