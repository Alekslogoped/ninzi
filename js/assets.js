import {heroes,worlds} from './model.js'
const sizes={idle:6,blink:2,run:8,jump:10,land:4,strike:10,skill:12,throw:9,block:6,win:8,ride:4,trophy:2,cast:10,shock:6,fall:6,sleep:6,look:7,gold:6,wake:13,fly:12}
export const frame=(id,action,i)=>'assets/characters/'+id+'/'+action+'/'+String(i+1).padStart(2,'0')+'.webp'
export const size=action=>sizes[action]
export const bg=id=>'assets/world/'+id+'.webp'
export const prop=id=>'assets/props/'+id+'.png'
export const images=new Map()
const pending=new Map()
async function read(url){
 const im=new Image()
 im.src=url
 await im.decode()
 if(url.includes('/characters/')&&window.createImageBitmap&&innerWidth<1500){
  const w=Math.min(im.width,url.includes('/dragon/')?900:576)
  try{return await createImageBitmap(im,{resizeWidth:w,resizeHeight:w,resizeQuality:'high'})}catch{}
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
  for(let i=0;i<sizes[act];i++)urls.push(frame(id,act,i))
 })
 const items=(...ids)=>urls.push(...ids.map(prop))
 const series=(id,n)=>items(...Array.from({length:n},(_,i)=>id+i))
 if(scene==='home')urls.push(bg('statue'))
 if(scene==='intro'){
  add('shadow','idle','blink','cast')
  add('dragon','sleep','gold','wake')
 }
 if(scene==='choose')for(const id of heroes)add(id,'idle','blink','skill')
 if(scene==='map')add(hero,'idle','blink','run')
 if(scene==='task'){
  add(hero,'idle','blink','win')
  urls.push(...round.ids.map(id=>words.get(id).image))
  series('brick',4)
  if(level===0){add(hero,'run','jump','land');items('platform');series('chest',7)}
  if(level===1){add(hero,'throw');add('guard','idle','run','shock');items('shield','star');series('bud',7)}
  if(level===2){add(hero,'run','strike');items('ice')}
  if(level===3){add(hero,'strike','block');add('shadow','idle','blink','cast','shock','fall')}
 }
 if(scene==='final'){
  add('dragon','sleep','look','wake','fly')
  add(hero,'idle','blink','jump','ride')
  urls.push(bg('map'))
  series('brick',4)
 }
 if(scene==='win'){add(hero,'trophy');items('brick0')}
 if(!['home','choose','win'].includes(scene))series('gem',3)
 return urls
}
