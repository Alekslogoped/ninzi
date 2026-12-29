import {eyeTime,airborne,endTime,beat,jumpStart} from './dragon.js'
import {heroes,session,restore,save,award,makeRound,unlocked,positions} from './model.js'
import {travelTime} from './motion.js'
import {load,manifest,prop} from './assets.js?motion1'
import {paint,chestXY} from './art.js?motion1'
import {ui,nav} from './ui.js?logoland1'
import {openSettings,confirmDialog} from './settings.js'
import * as sound from './sound.js'
const $=s=>document.querySelector(s),stage=$('#stage'),loader=$('#loader'),dialog=$('#dialog')
let epoch=0,last=0,drag=null,suppress=0,retry,scale
const g={scene:'home',level:0,t:0,dt:0,busy:true,practice:false,selected:null,select:null,action:'',hint:false}
function resize(){
 scale=Math.min(innerWidth/1920,innerHeight/1080)
 stage.style.setProperty('--scale',scale)
 const canvas=$('#world')
 const raster=Math.min(1,Math.max(.5,scale*(devicePixelRatio||1)))
 canvas.width=Math.round(1920*raster)
 canvas.height=Math.round(1080*raster)
 canvas.getContext('2d').setTransform(canvas.width/1920,0,0,canvas.height/1080,0,0)
 if(!g.busy)paint(g)
}
resize()
addEventListener('resize',resize)
document.addEventListener('fullscreenchange',()=>{resize();updateNav()})
document.addEventListener('visibilitychange',()=>{last=0;sound.pause(document.hidden||dialog.open)})
function updateNav(){$('#nav').innerHTML=nav(g)}
function buttons(){
 $('#ui').innerHTML=ui(g);updateNav()
}
function store(){
 if(!save(g.data))stage.title='Сохранение недоступно. Прогресс останется до закрытия страницы.'
}
function stable(){
 if(g.scene!=='home'&&g.scene!=='intro'&&g.s)g.s.scene=g.scene
 store()
}
function lost(fn){
 g.busy=true
 loader.hidden=false
 loader.innerHTML='Не удалось загрузить игру<button class="blue" data-do="reload">Повторить</button>'
 retry=fn
}
function begin(action='',duration=0){
 stage.setAttribute("aria-busy",!!action)
 g.action=action;g.dt=0;g.duration=duration;g.cue=0;g.dim=false
}
function arrive(){
 g.hint=false
 begin('arrive',[310,652,511,876][g.level])
}
async function show(scene,travel=false){
 const v=++epoch
 cancelDrag();sound.clear()
 g.busy=true;g.t=0;g.hint=false;g.line=0;g.scene=scene;g.repeating=false;g.selected=null
 g.hero=heroes[g.s?.hero||0]
 g.level=g.s?.chapter||0
 begin()
 if(scene==='choose')g.select=g.s.chosen?g.s.hero:null
 if(scene==='map'){
  g.destination=unlocked(g.s)
  if(travel&&g.destination)begin('travel',travelTime)
 }
 if(scene==='task'){
  g.round=g.s.rounds[g.level]
  if(!g.round||g.round.index>=g.round.ids.length)return show('map')
  arrive()
 }
 if(scene==='final'){
  if(g.s.stones.length===3)return show('win')
  g.lookAt=-eyeTime;g.waitForEyes=0
 }
 if(scene==='intro')begin('intro',9630)
 stable()
 loader.textContent='Загрузка…'
 loader.hidden=false
 $('#nav').replaceChildren();$('#ui').replaceChildren()
 try{
  await load(manifest(g),()=>v===epoch,(n,m)=>{if(m>8)loader.textContent='Загрузка… '+Math.floor(n*100/m)+'%'})
  if(v!==epoch)return
  g.busy=false;last=0
  buttons();paint(g);loader.hidden=true
  if(scene==='win')sound.play('win')
  if(scene==='intro')sound.play('magic')
 }catch(error){
  if(v===epoch){console.error(error);lost(()=>show(scene))}
 }
}
function resume(){
 g.practice=false
 g.s=g.data.story
 show(g.s?.scene||'home')
}
function start(){
 g.data.story=null;g.s=session()
 g.practice=false
 show('intro')
}
function reset(){
 confirmDialog('Начать новую игру? Все кристаллы и пройденные главы будут сброшены.','Новая игра',start)
}
function choose(){
 if(!g.data.story&&!g.practice)g.data.story=g.s
 show('choose')
}
function level(i,restart=false){
 const s=g.s
 if(i>unlocked(s)&&!g.practice)return
 s.chapter=i
 if(i===4){
  if(restart||s.stones.length===3)s.stones=[]
  return show('final')
 }
 const old=s.rounds[i]
 if(restart||!old||old.index>=old.ids.length){
  // При повторной игре учитываем текущую длину. Пройденные наборы храним до замены.
  s.rounds[i]=makeRound(i,g.settings,s.rounds)
 }
 show('task')
}
function options(cmd,draft,i){
 if(cmd==='reset')return reset()
 if(cmd==='repeat'){
  g.repeating=true
  g.round={...g.s.rounds[g.level],index:g.s.rounds[g.level].index-1}
  arrive();buttons();return
 }
 if(cmd==='back')return resume()
 g.data.settings=draft;g.settings=draft
 sound.enable(draft);sound.clear();store()
 if(cmd==='practice'){
  const h=g.s?.hero??g.data.story?.hero??0
  g.practice=true;g.s=session(h);g.s.chosen=true
  if(i===4)g.s.completed=[0,1,2,3]
  return level(i,true)
 }
 if(cmd==='reconfigure'||cmd==='restart')return level(g.level,true)
 buttons()
}
function afterHit(){
 if(g.repeating){
  g.repeating=false;g.round=g.s.rounds[g.level]
  arrive();buttons();return
 }
 const r=g.round
 r.index++
 if(r.index<r.ids.length){
  stable();arrive();buttons();return
 }
 const first=!g.s.completed.includes(g.level)
 award(g.s,g.level)
 g.s.scene='map';store()
 if(g.level===3)return show('map',first&&!g.practice)
 g.travel=first&&!g.practice
 begin('reward',2320);buttons()
}
function answer(p){
 if(g.scene!=='task'||g.action)return
 if(g.level===3){
  if(positions[p]!==g.words.get(g.round.ids[g.round.index]).position){
   begin('retry',905);sound.play('retry');buttons();return
  }
 }else if(p!=null)return
 g.hint=false
 const finalBattle=g.level===3&&g.round.index===g.round.ids.length-1
 begin('hit',finalBattle?2340:[1623,1480,1563,1420][g.level]);buttons()
}
function insert(i,j){
 if(g.scene!=='final'||g.action||i===null||g.s.stones.includes(i))return
 g.selected=null
 if(i!==j){
  sound.play('retry');begin('miss',828);buttons();return
 }
 g.s.stones.push(i)
 if(g.s.stones.length===2)g.lookAt=g.t
 if(g.s.stones.length===3){
  award(g.s,4);g.s.won=true;g.s.scene='win';store()
  g.waitForEyes=Math.max(0,eyeTime-(g.t-g.lookAt))
  begin('wake',endTime+g.waitForEyes);sound.play('gem')
 }else{
  sound.play(g.s.stones.length===1?'heart':'magic')
  stable()
 }
 buttons()
}
function transition(){
 switch(g.action){
  case 'intro':return choose()
  case 'hit':return afterHit()
  case 'reward':return show('map',g.travel)
  case 'wake':return show('win')
  default:begin();buttons()
 }
}
const cues={
 intro:[[1070,'magic'],[2422,'ice'],[3280,'land']],
 travel:Array.from({length:8},(_,i)=>[i*travelTime/8,'step']),
 wake:[[390,'ice'],[1140,'gem'],[jumpStart,'jump'],[2780,'wing'],...Array.from({length:4},(_,i)=>[airborne+(i+.34)*beat,'wing'])],
 reward:[[481,'gem'],[2004,'click']],
 skill:[[231,'swing']],
 hit:[
  [[38,'step'],[302,'jump'],[984,'land'],[1124,'break'],[1319,'click']],
  [[332,'swing'],[852,'break'],[1300,'click']],
  [[34,'step'],[257,'step'],[664,'swing'],[875,'ice'],[1310,'click']],
  [[301,'swing'],[973,'magic'],[1307,'click'],[1520,'break']]
 ]
}
function tick(now){
 requestAnimationFrame(tick)
 const elapsed=last?Math.min(135,now-last):0
 last=now
 if(g.busy||document.hidden||dialog.open)return
 sound.music()
 const delta=elapsed*g.settings.speed
 g.t+=delta;g.dt+=delta
 if(g.action){
  const list=g.action==='hit'?cues.hit[g.level]:cues[g.action]
  const time=g.dt-(g.action==='wake'?g.waitForEyes:0)
  while(list?.[g.cue]&&time>=list[g.cue][0])sound.play(list[g.cue++][1])
  if(g.action==='intro'){
   const l=Math.min(2,Math.floor(g.dt/3210))
   if(g.line!==l){g.line=l;buttons()}
  }
  if(g.action==='hit'&&g.level===3&&!g.dim&&g.dt>988){g.dim=true;buttons()}
  if(g.action==='reward'&&g.dt>1980&&!g.dim){g.dim=true;updateNav()}
  if(g.dt>=g.duration)transition()
 }
 if(!g.busy)paint(g)
}
function dispatch(id){
 if(id==='reload')return retry()
 if(g.busy||dialog.open)return
 sound.enable(g.settings)
 if(id==='sound'){
  g.settings.mute=!g.settings.mute;sound.clear();store();updateNav();sound.play('click');return
 }
 if(id==='full'){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  else if(document.webkitFullscreenElement)document.webkitExitFullscreen()
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})
  else document.documentElement.webkitRequestFullscreen?.()
  return
 }
 if(id==='gear'){cancelDrag();return openSettings(g,options)}
 if(id==='eye'){
  if(g.action==='hit'||g.action==='reward')return
  g.hint=!g.hint;return buttons()
 }
 if(id==='reset')return reset()
 if(id==='play'){sound.play('click');return g.data.story?resume():start()}
 if(id==='home'){g.practice=false;g.s=g.data.story;return show('home')}
 if(id==='skip')return choose()
 if(id==='map')return show('map')
 if(id==='awaken')return level(4,true)
 if(id==='backstory')return resume()
 if(id==='change')return choose()
 if(id==='go'&&g.select!==null){
  g.s.chosen=true;g.s.hero=g.select;return show('map')
 }
 if(id==='hit')return answer()
 const i=Number(id.slice(-1))
 if(id.startsWith('place'))return level(i)
 if(id.startsWith('select')){
  g.select=i;begin('skill',1030);buttons()
  return
 }
 if(id.startsWith('answer'))return answer(i)
 if(id.startsWith('gem')&&!g.action){
  g.selected=g.selected===i?null:i;sound.play('click');buttons()
 }
 if(id.startsWith('socket'))return insert(g.selected,i)
}
stage.addEventListener('click',e=>{
 const id=e.target.closest('button')?.dataset.do
 if(!id||(id.startsWith('gem')&&e.detail&&performance.now()<suppress))return
 dispatch(id)
})
addEventListener('keydown',e=>{
 if(e.repeat||dialog.open||g.busy)return
 if(e.key==='Escape'&&['task','final','win'].includes(g.scene)){dispatch('map');return}
 if(g.scene==='task'&&g.level===3&&/^[123]$/.test(e.key))dispatch('answer'+(Number(e.key)-1))
 if(g.scene==='task'&&g.level<3&&(e.key==='Enter'||e.key===' ')&&!e.target.closest('button')){e.preventDefault();dispatch('hit')}
 if(g.scene==='home'&&e.key==='Enter'&&!e.target.closest('button'))dispatch('play')
 if(g.scene==='final'&&e.key==='Escape'){g.selected=null;buttons()}
})
function point(e){
 const rect=stage.getBoundingClientRect()
 return [(e.clientX-rect.left)/scale,(e.clientY-rect.top)/scale]
}
function cancelDrag(){$('#drag')?.remove();drag=null}
stage.addEventListener('pointerdown',e=>{
 const source=e.target.closest('.ruby:enabled')
 if(!source||g.action||drag||e.button!==0)return
 const i=+source.dataset.do.slice(-1)
 drag={id:e.pointerId,i,start:point(e),moving:false}
 source.setPointerCapture(e.pointerId)
 sound.enable(g.settings)
})
stage.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const [x,y]=point(e)
 if(!drag.moving&&Math.hypot(x-drag.start[0],y-drag.start[1])>13){
  drag.moving=true
  const img=new Image();img.src=prop('gem'+drag.i);img.id='drag';stage.append(img)
 }
 if(drag.moving){
  $('#drag').style.left=x+'px';$('#drag').style.top=y+'px'
 }
})
stage.addEventListener('pointercancel',cancelDrag)
stage.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const {moving,i}=drag
 if(!moving)return cancelDrag()
 const [x,y]=point(e)
 const distances=[0,1,2].map(j=>{const [a,b]=chestXY(j);return Math.hypot(x-a,y-b)})
 const j=distances.indexOf(Math.min(...distances))
 suppress=performance.now()+290
 if(i!==j||distances[j]>116){
  const [sx,sy]=drag.start
  $('#drag').animate([{left:x+'px',top:y+'px'},{left:sx+'px',top:sy+'px'}],{duration:264,easing:'ease-out'}).onfinish=()=>$('#drag')?.remove()
  drag=null;insert(i,-1)
 }else{cancelDrag();insert(i,j)}
})
async function boot(){
 try{
  const res=await fetch('words.json')
  if(!res.ok)throw Error(res.status)
  const words=await res.json()
  // Версия рисунков для слов хранится отдельно от анимации.
  const version='?v=bricks1'
  g.words=new Map(words.map(w=>[w.id,{...w,image:w.image+version}]))
  g.data=restore(words);g.settings=g.data.settings;g.s=g.data.story
  await Promise.all([document.fonts.load('64px Russo'),document.fonts.load('36px Nunito')])
  show('home');requestAnimationFrame(tick)
 }catch(e){console.error(e);lost(boot)}
}
boot()
