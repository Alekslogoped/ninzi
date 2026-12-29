import {poses} from './poses.js'
import {heroes,worlds} from './model.js'
import {mapActions} from './motion.js'
const sizes={idle:6,idleLeft:6,blink:2,blinkLeft:1,run:8,left:16,right:16,enter:22,jump:10,land:4,strike:10,skill:12,throw:9,block:6,win:8,mount:32,saddle:12,trophy:2,cast:10,shock:6,fall:6}
export const frame=(id,action,i)=>'assets/characters/'+id+'/'+action+'/'+String(i+1).padStart(2,'0')+'.webp'
export const size=action=>sizes[action]
export const bg=id=>'assets/world/'+id+'.webp'
export const prop=id=>'assets/props/'+id+'.png'
export const images=new Map()
const pending=new Map()
async function read(url){
 const im=new Image()
 const dragon=url.includes('/dragon/')
 im.src=dragon?url+'?gold2':url===prop('shield')?url+'?amethyst1':url
 await im.decode()
 if(url.includes('/characters/')&&window.createImageBitmap&&innerWidth<1500){
  const w=dragon?Math.round(im.width*Math.min(1,Math.max(.56,innerWidth/1560))):Math.min(im.width,576)
  const h=Math.round(im.height*w/im.width)
  try{
   const bitmap=await createImageBitmap(im,{resizeWidth:w,resizeHeight:h,resizeQuality:'high'})
   if(dragon){bitmap.sourceWidth=im.width;bitmap.sourceHeight=im.height}
   return bitmap
  }catch{}
 }
 return im
}
export async function load(list,valid,progress){
 const keep=new Set(list)
 for(const [url,asset] of images){
  if(!keep.has(url)){asset.close?.();images.delete(url)}
 }
 let done=0
 const todo=[...keep]
 async function worker(){
  while(todo.length&&valid()){
   const url=todo.shift()
   if(!images.has(url)){
    if(!pending.has(url))pending.set(url,read(url).finally(()=>pending.delete(url)))
    let im=await pending.get(url)
    if(!valid())return
    images.set(url,im)
   }
   progress(++done,keep.size)
  }
 }
 await Promise.all(Array.from({length:6},worker))
}
export function manifest(g){
 const {scene,level,hero,round,words}=g
 const urls=[bg(scene==='map'?'map':scene==='task'?worlds[level]:'temple')]
 const add=(id,...acts)=>acts.forEach(act=>{
  const count=id==='dragon'?poses[act].length:sizes[act]
  for(let i=0;i<count;i++)urls.push(frame(id,act,i))
 })
 const items=(...ids)=>urls.push(...ids.map(prop))
 const series=(id,n)=>items(...Array.from({length:n},(_,i)=>id+i))
 if(scene==='home')urls.push(bg('statue'))
 if(scene==='intro'){
  add('shadow','idle','blink','cast')
  add('dragon','sleep','gold','look','wake')
 }
 if(scene==='choose')for(const id of heroes)add(id,'idle','blink','skill')
 if(scene==='map')add(hero,...mapActions(g.destination,g.action==='travel'))
 if(scene==='task'){
  add(hero,'idle','blink','win')
  urls.push(...round.ids.map(id=>words.get(id).image))
  series('brick',4)
  if(level===0){add(hero,'run','jump','land');items('platform');series('chest',7)}
  if(level===1){add(hero,'throw');add('guard','idle','enter','shock');items('shield','star');series('bud',7)}
  if(level===2){add(hero,'left','right','strike');items('ice')}
  if(level===3){add(hero,'strike','block');add('shadow','idle','blink','cast','shock','fall')}
 }
 if(scene==='final'){
  add('dragon','sleep','look','blink','wake','leap','fly')
  add(hero,'idle','blink','mount','saddle')
  urls.push(bg('map'))
 }
 if(scene==='win'){add(hero,'trophy');items('brick0')}
 if(!['home','choose','win'].includes(scene))series('gem',3)
 return urls
}
