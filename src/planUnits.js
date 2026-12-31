// Plate 3. The diagrams do not establish a site survey datum.
// Millimetre digits arise from converting the annotations, not from a scan.
export const ruler=.32
export const metre=chi=>Number((chi*ruler).toFixed(4))
export const hallSpan=metre(38.8),hallDepth=metre(26.1)
export const eastBays=[12.5,14.2,15,10.55].map(metre)
export const planNotes=[
 ['明殿面宽',38.8,12.418,hallSpan],['明殿进深',26.1,8.348,hallDepth],
 ...[12.5,14.2,15,10.55].map((v,i)=>['东翼南起第'+(i+1)+'段',v,[4,4.54,4.8,3.38][i],eastBays[i]]),
 ['明殿北侧分隔带',10.35,null,null],['东翼南端间净宽',13.7,null,null]]
