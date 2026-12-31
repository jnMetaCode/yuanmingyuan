import {economy22} from './fit22.js'
// Decode only maps used by the chosen renderer, at most two simultaneously.
// Sky and surface limits match the software renderer's sampler.
export async function artwork(images,load,soft,base=true,park=false){
 const keys=base?['sky','earth','tiles','marble']:[]
 if(!park)keys.push('paving','rock','boulder','finish',...soft?[]:['calcite','mineral'])
 let k=0
 async function next(){while(k<keys.length){const name=keys[k++];if(!images[name])images[name]=await load(name)}}
 if(economy22)await next();else await Promise.all([next(),next()])
 return images
}
export async function readSurface(id,url,soft,fallback){
 const small=globalThis.matchMedia?.('(max-width: 820px)')?.matches||globalThis.navigator?.deviceMemory<=4
 const limit=economy22?1024:soft?(small?1024:2048):(small?2048:4096)
 if(typeof createImageBitmap==='function'&&(((soft||economy22)&&['sky','paving','finish'].includes(id))||(id==='marble'&&limit<4096))){
  try{
   const w=id==='sky'?(economy22?1024:2048):id==='marble'?limit:id==='finish'&&small?512:1024,h=id==='sky'?w/2:w
   const r=await fetch(url)
   if(!r.ok)throw Error('texture')
   const bitmap=await createImageBitmap(await r.blob(),{resizeWidth:w,resizeHeight:h,resizeQuality:'high'})
   if(bitmap.width===w&&bitmap.height===h){
     // WebGL ignores UNPACK_FLIP_Y_WEBGL on an ImageBitmap.
     if(!soft){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;canvas.getContext('2d').drawImage(bitmap,0,0);bitmap.close();return canvas}
     return bitmap
   }
   bitmap.close()
  }catch{} // local file security may allow Image but reject fetch
 }
 return fallback(url)
}
export function dropImages(images){
 for(const m of Object.values(images||{}))if(m?.close)m.close()
}
export function freeBranch(node,materials=true){
 const disposed=new Set()
 function drop(o){if(!o||disposed.has(o))return;disposed.add(o);o.dispose?.()}
 node?.traverse(o=>{
   drop(o.geometry);drop(o.shadow)
   if(materials&&o.material)for(const m of [o.material].flat()){
    if(!m||disposed.has(m))continue
    for(const v of Object.values(m))if(v?.isTexture)drop(v)
    drop(m)
   }
 })
}
