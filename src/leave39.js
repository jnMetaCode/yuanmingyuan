// Register only while there are unsaved edits. A download request is not
// evidence that a file was written. Never persist a copy in browser storage.
export function exitNotice39(){
 let active=false
 function warn(e){
  if(active){e.preventDefault();e.returnValue=''}
 }
 return value=>{
  if(active===value)return
  active=value
  if(active)window.addEventListener('beforeunload',warn)
  else window.removeEventListener?.('beforeunload',warn)
 }
}
