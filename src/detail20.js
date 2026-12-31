// Study cameras and local shadow atlas centres. Values are in model coordinates only.
export const column20={x:1.85,y:7.45,z:-14.31,fov:48,heading:.436,pitch:.085}
export const relief20={x:0,y:4.85,z:39.65,fov:59,heading:Math.PI,pitch:0}
export function zone20(pos){
 if(Math.abs(pos.x)>5)return 0
 if(pos.z>=34&&pos.z<=42&&pos.y>3.5)return 1
 if(pos.z<-10&&pos.z>-16&&pos.y>5)return 2
 return 0
}
export const local20=[[0,0,9.35,136],[0,4,41.05,17.6],[1,7.5,-16.4,20]]
