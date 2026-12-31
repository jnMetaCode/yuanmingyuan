import design from './design38.json' with {type:'json'}
export {design}
export const designOf=name=>design.find(d=>d.name===name)?.parts.reduce((s,n)=>s+n,0)
