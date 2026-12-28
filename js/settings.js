import {bank,places,positions,labels,copy} from './model.js'
import * as audio from './sound.js'
const d=document.querySelector('dialog')
const b=(id,text,cls='')=>'<button type="button" class="'+cls+'" data-opt="'+id+'">'+text+'</button>'
const title=text=>'<header><h2 id="dialogTitle">'+text+'</h2>'+b('close','Закрыть')+'</header>'
let cb,g,draft,mode,level,ask
export function closeDialog(){
 d.close();audio.pause(document.hidden);ask=null
}
d.oncancel=e=>{e.preventDefault();closeDialog()}
export function confirmDialog(text,label,fn,cancel=closeDialog){
 audio.pause(true)
 d.innerHTML=title('Подтверждение')+'<form><p>'+text+'</p></form><footer>'+b('cancel','Отмена')+b('yes',label,'ok')+'</footer>'
 ask={fn,cancel}
 if(!d.open)d.showModal()
 d.querySelector('[data-opt=cancel]').focus()
}
function errors(){
 return draft.lists.map((list,i)=>{
  const need=draft.n-list.length
  return need?labels[i]+' — '+(need>0?'осталось отметить ':'нужно убрать ')+Math.abs(need):''
 }).filter(Boolean).join(' • ')
}
function update(){
 const msg=errors()
 d.querySelector('#errors').textContent=msg
 d.querySelector('[data-opt=apply]').disabled=!!msg
 const restart=d.querySelector('[data-opt=restart]');if(restart)restart.disabled=!!msg
 for(let i=0;i<3;i++)d.querySelector('#count'+i).textContent=draft.lists[i].length+' из '+draft.n
}
function render(){
 const y=d.scrollTop
 const checked=v=>v?'checked':''
 const row=(text,id,values,labels,selected)=>'<div class="row"><span>'+text+'</span>'+values.map((v,i)=>b(id+v,labels[i],selected===v?'sel':'')).join('')+'</div>'
 const toggle=(name,desc)=>'<label><input type="checkbox" data-config="'+name+'" '+checked(draft[name])+'>'+desc+'</label>'
 d.innerHTML=title('Настройки педагога')+'<form>'+
 row('Режим','mode',[0,1],['Приключение','Отдельное задание'],mode)+
 (mode?'<div class="row"><span>Задание</span><select id="location" aria-label="Задание">'+places.map((p,i)=>'<option value="'+i+'" '+(i===level?'selected':'')+'>'+p+'</option>').join('')+'</select></div>':'')+
 row('Сколько слов?','n',[6,9,12],[6,9,12],draft.n)+
 '<div>'+toggle('mix','Перемешать')+toggle('captions','Подписи')+'</div>'+
 '<details><summary>Выбрать слова</summary>'+
 positions.map((p,i)=>'<p>'+labels[i]+' · <span id="count'+i+'"></span></p><div class="words">'+bank([...g.words.values()],i).map(id=>'<label><input type="checkbox" data-word="'+id+'" data-list="'+i+'" '+checked(draft.lists[i].includes(id))+'>'+g.words.get(id).word+'</label>').join('')+'</div>').join('')+'</details><div class="err" id="errors" role="status"></div>'+
 row('Темп анимаций','tempo',[0.72,1,1.35],['Медленно','Обычно','Быстро'],draft.speed)+
 '<div>'+toggle('music','Музыка')+toggle('effects','Эффекты')+'</div>'+
 (g.scene==='task'&&g.action!=='reward'?'<div class="row">'+(!g.repeating&&g.round.index>0?b('repeat','Повторить слово'):'')+b('restart','Повторить главу')+'</div>':'')+
 '<details><summary>Как играть</summary><p>Попросите ребёнка назвать картинку и нажмите на неё после ответа. В битве выберите место звука [Ш]. Кнопка с глазом покажет название на один ход.</p><p>Кристалл можно перетащить или нажать сначала на него, затем на гнездо. Для выбора с клавиатуры используйте Tab и Enter, для ответа в битве — цифры 1, 2, 3.</p></details>'+
 (g.data.story?b('reset','Сбросить прогресс','warn'):'')+'</form><footer>'+
 (g.practice?b('back','В приключение'):'')+b('apply',mode?'Начать задание':g.practice?'Продолжить приключение':'Применить','ok')+'</footer>'
 update()
 d.scrollTop=y
}
export function openSettings(game,callback){
 g=game;cb=callback;ask=null
 draft=copy(g.settings);mode=g.practice?1:0;level=g.level??0
 audio.pause(true);render();d.showModal();d.scrollTop=0
}
function deliver(cmd){
 closeDialog();cb(cmd,draft,level)
}
d.onchange=e=>{
 const a=e.target,meta=a.dataset
 if(a.id==='location')level=+a.value
 if(meta.config)draft[meta.config]=a.checked
 if(meta.word){
  const list=+meta.list
  draft.lists[list]=[...d.querySelectorAll('[data-list="'+list+'"]:checked')].map(el=>el.dataset.word)
  update()
 }
}
d.onclick=e=>{
 const id=e.target.closest('button')?.dataset.opt
 if(!id)return
 if(id==='close')return closeDialog()
 if(ask){
  const on=ask;ask=null
  if(id==='yes'){closeDialog();on.fn()}else on.cancel()
  return
 }
 if(id.startsWith('mode'))mode=+id.slice(4)
 else if(id.startsWith('tempo'))draft.speed=+id.slice(5)
 else if(/^n\d/.test(id)){
  draft.n=+id.slice(1)
  draft.lists=positions.map((_,p)=>bank([...g.words.values()],p,draft.n))
 }else if(id==='apply'){
  const changed=['lists','mix','n'].some(k=>JSON.stringify(g.settings[k])!==JSON.stringify(draft[k]))
  const act=mode?'practice':g.practice?'back':'apply'
  if(changed&&g.action!=='reward'&&g.scene==='task'&&!g.practice&&!mode){
   return confirmDialog('Начать эту главу заново с новым набором слов? Завершённые главы сохранятся.','Начать заново',()=>deliver('reconfigure'),render)
  }
  deliver(act)
  return
 }else if(['back','repeat','reset','restart'].includes(id))return deliver(id)
 render()
}
