import {route,mapNodes} from './model.js'

export const travelTime=1620
const paths=mapNodes.slice(1).map((_,i)=>{
 const points=route.slice(4*i,4*i+5)
 let length=0
 const legs=points.slice(1).map(([x,y],j)=>{
  const [x0,y0]=points[j],dx=x-x0,dy=y-y0
  const start=length
  length+=Math.hypot(dx,dy)
  return {x0,y0,dx,dy,start,end:length,action:dx<0?'left':'right'}
 })
 return {legs,length,idle:legs.at(-1).action==='left'?'idleLeft':'idle'}
})

// On phones, decode only the poses used on this stretch of the road.
export function mapActions(destination,travelling){
 const path=paths[destination-1]
 const actions=path?.idle==='idleLeft'?['idleLeft','blinkLeft']:['idle','blink']
 if(path&&travelling)actions.push(...new Set(path.legs.map(leg=>leg.action)))
 return actions
}

// One continuous stride cycle per pair of footsteps, including around bends.
export function mapPose(destination,elapsed){
 const path=paths[destination-1]
 if(!path||elapsed>=travelTime){
  const [x,y]=mapNodes[destination]
  return {x,y,action:path?.idle??'idle'}
 }
 const progress=Math.max(0,elapsed)/travelTime,distance=progress*path.length
 const {x0,y0,dx,dy,start,end,action}=path.legs.find(leg=>distance<=leg.end)
 const f=(distance-start)/(end-start)
 return {x:x0+dx*f,y:y0+dy*f,action,phase:(.125+4*progress)%1}
}

// Match the guard's last planted step, then slow to a stop as he turns.
export function guardOffset(t){
 const brake=.56
 return 388*(t<brake?1-2*t/(1+brake):(1-t)**2/(1-brake**2))
}
