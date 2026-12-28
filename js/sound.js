let context,master,noise,settings,next=0,step=0,paused=false
const voices=new Set()
export function enable(config){
 settings=config
 if(!context){
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return
  context=new Audio()
  master=context.createGain()
  master.gain.value=.5
  master.connect(context.destination)
  noise=context.createBuffer(1,context.sampleRate,context.sampleRate)
  const arr=noise.getChannelData(0)
  for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1
 }
 if(!paused)context.resume().catch(()=>{})
}
export function pause(value){
 paused=value
 if(!context)return
 if(paused)context.suspend().catch(()=>{})
 else context.resume().catch(()=>{})
}
export function clear(){
 for(const v of voices)v.stop()
 voices.clear()
 next=0
}
function note(hz,end,duration,amp,type='sine',delay=0){
 const t=context.currentTime+delay
 const g=context.createGain(),wind=type==='wind'
 const v=wind?context.createBufferSource():context.createOscillator()
 if(wind){
  const filter=context.createBiquadFilter()
  filter.type='lowpass';filter.frequency.setValueAtTime(hz,t);filter.frequency.exponentialRampToValueAtTime(end,t+duration)
  v.buffer=noise;v.connect(filter);filter.connect(g)
 }else{
  v.type=type;v.frequency.setValueAtTime(hz,t);v.frequency.exponentialRampToValueAtTime(end,t+duration)
  v.connect(g)
 }
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+(wind?.06:.012))
 g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 g.connect(master);voices.add(v);v.onended=()=>voices.delete(v)
 v.start(t);v.stop(t+duration+.02)
}
export function play(id){
 if(!context||!settings.effects||settings.mute||paused)return
 switch(id){
  case 'jump':note(215,772,.34,.125,'triangle');break
  case 'step':note(167,67,.10,.099);note(580,210,.13,.09,'wind');break
  case 'land':note(251,82,.22,.25);note(1201,390,.126,.12,'triangle',.04);break
  case 'ice':for(let i=0;i<6;i++)note(870+231*i,685+i*179,.37,.055,'sine',i*.043);break
  case 'break':for(let i=0;i<6;i++)note(220+i*89,93,.135,.115,'triangle',i*.054);break
  case 'magic':note(242,1017,.53,.08);note(594,726,.72,.067,'triangle');break
  case 'wing':note(1470,127,.63,.31,'wind');break
  case 'swing':note(3120,520,.27,.2,'wind');break
  case 'heart':note(100,43,.38,.42);note(112,40,.32,.31,'sine',.28);break
  case 'retry':note(330,294,.38,.095);note(392,392,.32,.073,'sine',.15);break
  case 'win':case 'gem':[523,659,784,1047,1319].forEach((h,i)=>note(h,h,.79,.109,'triangle',i*.114));break
  default:note(744,915,.129,.085);note(1123,1123,.18,.04,'sine',.069)
 }
}
const tune=[0,7,12,14,16,14,12,7,-3,4,9,12,14,12,9,4,-5,2,7,9,12,9,7,2,-2,5,10,14,17,14,10,5]
export function music(){
 if(!context||paused||settings.mute||!settings.music||context.currentTime<next)return
 const i=step++%32, hz=220*Math.pow(2,tune[i]/12)
 note(hz,hz,.96,.047,'triangle')
 if(i%4===0)note(hz/2,hz/2,1.46,.064)
 if(i%4===2)note(hz*2,hz*2,.84,.019)
 next=context.currentTime+.345
}
