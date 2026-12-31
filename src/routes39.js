// Page links use relative URLs. Only clipboard links need an absolute URL.
// The offline build supplies its historical public reference origin separately.
export function routes39(loc,offlineOrigin=''){
 const file=loc?.protocol==='file:'
 const preview=!file&&['127.0.0.1','localhost','[::1]'].includes(loc?.hostname)
  &&['/','/ymy39.html'].includes(loc.pathname)
 const base=file?offlineOrigin:'..'
 const tasks=file?'./共研任务.html':'../feedback/index.html'
 const park=file?offlineOrigin+'/park/index.html':preview?loc.origin+'/ymy39.html':
  loc?.href?new URL('../park/index.html',loc.href).href:'../park/index.html'
 return {base,tasks,park}
}
const offline=globalThis.location?.protocol==='file:'?
 globalThis.document?.querySelector?.('meta[name="offline-reference39"]')?.content:''
export const {base:baseURL,tasks:taskPage39,park:parkURL39}=routes39(globalThis.location,offline)
