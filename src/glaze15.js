import * as T from 'three'

// The five Ping et al. sherds (2025, doi:10.1038/s40494-025-01803-x)
// support a glazed ceramic finish, not a colour calibration or layout.
// Keep the existing colour assignments. Roughness, joints and low amplitude
// firing variation below are rendering parameters, not measured quantities.
export function glazed(m,name,roughness,relief){
  if(m.isMaterial){
    m.name=name
    m.userData.glaze15=true
    m.metalness=0
    m.roughness=roughness
    m.bumpMap=m.map
    m.bumpScale=relief
    m.map.anisotropy=4
  }
  return m
}

// Eight repeats in each axis. Align longitudinal variation to the crests
// already modelled by hyHall. Never stamp transverse joints on the finials.
function finish(field){
  const size=field?512:128
  const data=new Uint8ClampedArray(size*size*4)
  let state=214214
  function noise(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296-.5}
  const widths=Array.from({length:64},()=>noise())
  const starts=Array.from({length:8},()=>noise())
  for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++,k+=4){
    let u=(i+.5)/size,v=(j+.5)/size
    let x=u*8,col=Math.floor(x+.5)&7
    let y=v*8+.055*starts[col]+.008*Math.cos(6.283185*x)
    let row=Math.floor(y)&7
    const t=y-Math.floor(y),trough=.5-.5*Math.cos(6.283185*x)
    const drift=Math.sin((4*u+3*v)*6.283185)*Math.cos((7*u-v)*6.283185)
    // One shadow beneath an overlapping course, then a narrow light rim.
    const light=field?226+drift*6+widths[row*8+col]*31-35*trough*trough
       -87*Math.exp(-t*25)+32*Math.exp(-((t-.945)**2)*560)-19*(t**6):235+drift*7
    const a=light+noise()*11
    data[k]=data[k+1]=data[k+2]=a;data[k+3]=255
  }
  const tex=new T.DataTexture(new Uint8Array(data.buffer),size,size)
  tex.colorSpace=T.SRGBColorSpace
  tex.generateMipmaps=true
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.needsUpdate=true
  return tex
}

export function roofFinish(original,field){
  const m=original.clone()
  m.map=finish(field)
  return glazed(m,field?'海晏堂 · 坡面':'海晏堂 · 脊饰',field?.33:.37,field?.004:.002)
}
