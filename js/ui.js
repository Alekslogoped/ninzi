import {names,labels,places,unlocked,instructions} from './model.js'
import {shieldAt,chestXY} from './art.js?shield1'
import {prop} from './assets.js?shield1'
const paths={
 sound:'<path d="M4 9h4l5-5v16l-5-5H4Z" fill="currentColor"/><path d="M16 8q4 4 0 8M19 5q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3Z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
 full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 exit:'<path d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5"/>',
 gear:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M9.6 1h4.8l.6 2.6 2.3 1.2 2.6-.8 2.4 4.1-2.1 2.1v3.6l2.1 2.1-2.4 4.1-2.6-.8-2.3 1.2-.6 2.6H9.6L9 20.4l-2.4-1.2-2.5.8-2.4-4.1 2.1-2.1v-3.6L1.7 8.1 4.1 4l2.5.8L9 3.6ZM16.2 12a4.2 4.2 0 1 0-8.4 0 4.2 4.2 0 1 0 8.4 0Z"/>',
 eye:'<path d="M1 12Q12 -4 23 12Q12 28 1 12Z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
 map:'<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15"/>',
 home:'<path d="M2 11 12 2l10 9M5 9v12h5v-7h4v7h5V9"/>',
 play:'<path d="M6 4Q6 2 8 3l13 8q1.6 1 0 2L8 21q-2 1-2-1Z" fill="currentColor" stroke-width="1"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>',
 check:'<path d="m4 12 5 5L20 6" stroke-width="4"/>'
}
export const icon=id=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[id]+'</svg>'
const control=(id,title,shape=id)=>'<button type="button" class="ctl" data-do="'+id+'" aria-label="'+title+'" title="'+title+'">'+icon(shape)+'</button>'
const big=(id,label,classes='primary')=>'<button class="'+classes+'" data-do="'+id+'">'+label+'</button>'
const heading=s=>'<h1 class="center heading">'+s+'</h1>'
const banner=text=>'<div class="center panel instruction" aria-live="polite">'+text+'</div>'
const pos=(x,y,w,h)=>' style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px"'
const target=(id,label,x,y,w,h,content='',other='')=>'<button class="target" aria-label="'+label+'" data-do="'+id+'"'+pos(x,y,w,h)+other+'>'+content+'</button>'
const paragraphs=['Повелитель Теней похитил три волшебных кристалла!','Без них Золотой Дракон превратился в камень.','Выбери ниндзя. Верни кристаллы и разбуди дракона!']
export function nav(g){
 const {scene,s,settings}=g
 let left=''
 if(['task','final','win'].includes(scene))left=control('map','На карту')
 if(['map','intro','choose'].includes(scene))left=control('home','На заставку')
 if(scene==='task'&&g.action!=='reward')left+=control('eye',g.hint?'Скрыть слово':'Показать слово')
 if(scene==='map'||g.action==='reward'){
  left+='<div class="gemrow panel">'+[0,1,2].map(i=>'<i>'+(s.completed.includes(i)&&(g.action!=='reward'||i!==g.level||g.dt>1980)?'<img src="'+prop('gem'+i)+'" alt="">':'')+'</i>').join('')+'</div>'
 }
 if(g.practice)left+=control('backstory','Вернуться в приключение','home')
 const full=document.fullscreenEnabled||document.webkitFullscreenEnabled
 const sound=control('sound',settings.mute?'Включить звук':'Выключить звук',settings.mute?'mute':'sound')
 return '<div class="corner left">'+(scene==='home'?sound:left)+'</div><div class="corner right">'+(scene==='home'?'':sound)+control('gear','Настройки педагога')+(full?control('full','Полный экран',document.fullscreenElement?'exit':'full'):'')+'</div>'
}
function logo(){
 const text=(str,y,h)=>'<g transform="translate(470 '+y+')" font-size="'+h+'"><text y="14" stroke="#51203a" stroke-width="33">'+str+'</text><text y="8" stroke="#a44213" stroke-width="27">'+str+'</text><text stroke="#6d291e" stroke-width="25">'+str+'</text><text stroke="#ffdc73" stroke-width="13">'+str+'</text><text stroke="#ac581d" stroke-width="7">'+str+'</text><text fill="url(#gold)">'+str+'</text></g>'
 return '<div class="title"><svg role="img" aria-label="Тайна Золотого Дракона" viewBox="0 0 940 452"><defs><linearGradient id="gold" x2="0" y2="100%"><stop stop-color="#ffffe3"/><stop offset=".38" stop-color="#fff79b"/><stop offset=".6" stop-color="#ffc634"/><stop offset="1" stop-color="#ff9e16"/></linearGradient></defs><g fill="url(#gold)" text-anchor="middle" stroke-linejoin="round" font-family="Russo">'+
 '<path d="M80 70 275 52 241 70 269 82 98 86 150 76ZM860 70 665 52 699 70 671 82 842 86 790 76Z" stroke="#753118" stroke-width="7"/>'+
 text('ТАЙНА',102,99)+text('ЗОЛОТОГО',250,149)+text('ДРАКОНА',404,158)+'</g></svg><div class="subtitle">Звук [Ш]</div></div>'
}
const stations=[[357,884],[950,1000],[1594,931],[1550,246],[697,371]]
export function ui(g){
 const {scene,data,s,action,round,level,settings}=g
 if(scene==='home')return logo()+'<div class="start">'+big('play',icon('play')+(data.story?'Продолжить':'Играть'))+(data.story?big('reset','Новая игра','blue'):'')+'</div>'
 if(scene==='intro')return '<div class="center panel replicas">'+paragraphs[g.line]+'</div>'+big('skip','Пропустить','blue skip')
 if(scene==='choose')return heading('Выбери ниндзя')+names.map((n,i)=>target('select'+i,n,311+432*i,502,414,677,'<span class="panel heroName">'+n+'</span>',(g.select===i?' aria-pressed="true"':' aria-pressed="false"'))).join('')+(g.select!==null?big('go','В путь!','center primary bottom'):'')
 if(scene==='map')return stations.map(([x,y],i)=>{
  const done=s.completed.includes(i),locked=!g.practice&&i>unlocked(s)
  return '<button data-do="place'+i+'" style="left:'+x+'px;top:'+y+'px" class="station '+(done?'done':locked?'':'activeStation')+'" '+(locked?'disabled':'')+'>'+(locked?icon('lock'):done?icon('check'):'')+places[i]+'</button>'
 }).join('')+big('change','Сменить ниндзя','blue skip switch')
 if(scene==='task'){
  if(action==='reward')return banner(['Красный','Зелёный','Синий'][level]+' кристалл твой!')
  const total=round.ids.length,current=round.index
  const msg=action==='retry'?'Послушай ещё раз':g.repeating?'Повтори слово!':instructions[level]
  let content=banner(msg)+'<div class="panel counter"><img alt="" src="'+prop('brick0')+'">'+(current+1)+' из '+total+'</div>'
  if(level===3){
   content+='<div class="segments">'+round.ids.map((_,i)=>'<i class="'+(i<current+Number(g.dim)?'off':'')+'"></i>').join('')+'</div>'
   content+='<div class="center answers">'+labels.map((label,i)=>big('answer'+i,'<div class="blocks">'+labels.map((_,k)=>'<i class="'+(k===i?'on':'')+'"></i>').join('')+'</div>'+label,'choice')).join('')+'</div>'
  }else if(!action){
   const [x,y,w,h]=[[1019,674,504,629],shieldAt(current).target,[1137,637,497,498]][level]
   content+=target('hit','Назвать предмет',x,y,w,h)
  }
  if((settings.captions||g.hint)&&action!=='hit')content+='<div id="hint" class="panel '+(level===3?'fight':'')+'">'+g.words.get(round.ids[current]).word+'</div>'
  return content
 }
 if(scene==='final'){
  if(action==='wake')return ''
  const colors=['Красный','Зелёный','Синий']
  return banner(action==='miss'?'Попробуй другое гнездо':instructions[4])+colors.map((name,i)=>s.stones.includes(i)?'':target('socket'+i,'Гнездо • '+name,...chestXY(i),63,63)).join('')+
   '<div class="center gems">'+colors.map((name,i)=>'<button class="ruby '+(g.selected===i?'selected':'')+'" data-do="gem'+i+'" aria-label="'+name+' кристалл" '+(s.stones.includes(i)?'disabled':'')+'><img draggable="false" src="'+prop('gem'+i)+'" alt=""></button>').join('')+'</div>'
 }
 if(scene==='win')return heading('Ты — мастер звука Ш!')+'<div class="center winBtns">'+big('reset','Сыграть ещё')+big('awaken','Повторить пробуждение','blue')+big('map','На карту','blue')+'</div>'
 return ''
}
