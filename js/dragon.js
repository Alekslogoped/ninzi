import {poses} from './poses.js'

// Milliseconds on the game clock. The same timings drive the rig, camera, rider and sound.
export const eyeTime=670, revealTime=1850, takeoffTime=1700, beat=1000
export const airborne=revealTime+takeoffTime, endTime=airborne+4*beat
export const jumpStart=1670, jumpTime=965
const clamp=u=>Math.max(0,Math.min(1,u))
const ease=u=>(u=clamp(u),u*u*(3-2*u))
const pulse=u=>(1-Math.cos(u*2*Math.PI))*.5
const mix=(a,b,p)=>a+(b-a)*p
export function pose(name,p){
 const series=poses[name]
 const i=name==='fly'?Math.round(p*series.length)%series.length:Math.round(clamp(p)*(series.length-1))
 return {name,i,data:series[i]}
}
export function introPose(t){
 if(t<2030)return pose('gold',pulse(t/2030))
 if(t<3830)return pose('wake',1-(t-2030)/1800)
 if(t<4500)return pose('look',1-(t-3830)/700)
 return pose('sleep',pulse((t-4500)/2980))
}
export function finalPose(g,t){
 if(g.s.stones.length<2)return pose('sleep',pulse(g.t/2980))
 const since=g.t-(g.lookAt??-eyeTime)
 if(since<eyeTime)return pose('look',since/eyeTime)
 if(g.action!=='wake'||t<0){
  const blink=(since+1130)%3700
  return blink<232?pose('blink',pulse(blink/232)):pose('look',1)
 }
 if(t<revealTime)return pose('wake',t/revealTime)
 if(t<airborne)return pose('leap',(t-revealTime)/takeoffTime)
 return pose('fly',(t-airborne)/beat)
}
// Coordinates in the source rig (Y up). The projection is shared by the
// renderer, gem hit testing, and the saddle so that a turn cannot detach them.
export const terrace={x:1146,y:859,scale:.646}
export function project(data,slot,{x,y,scale}){
 return [x+(data[slot*2]-675)*scale,y-data[slot*2+1]*scale]
}
export const chestXY=i=>project(poses.sleep[0],i+1,terrace)
export function flight(t){
 const lift=ease((t-2690)/1160),travel=ease((t-2760)/4650)
 const beats=(t-airborne)/beat, rise=Math.cos(2*Math.PI*(beats-.05))
 return {
  x:terrace.x-382*travel,
  y:terrace.y-34*lift-30*rise*lift-7*Math.sin(travel*Math.PI),
  scale:mix(terrace.scale,.625,ease((t-2640)/1280)),
  pan:ease((t-2800)/1510), travel, lift
 }
}
