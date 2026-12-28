export const heroes=['fire','bamboo','ice','moon']
export const names=['Мастер огня','Мастер бамбука','Мастер льда','Мастер луны']
export const places=['Огненный вулкан','Бамбуковый лес','Ледяная крепость','Битва за храм','Храм дракона']
export const worlds=['volcano','forest','ice','battle','temple']
export const positions=['start','middle','end']
export const labels=['В начале','В середине','В конце']
export const instructions=['Чтобы прыгнуть, назови предмет!','Назови картинку на щите!','Назови предмет и разбей лёд!','Где слышишь звук Ш?','Вставь кристаллы в гнёзда!']
export const sockets=[[.374,.5864],[.343,.6386],[.405,.6402]]
export const mapNodes=[[347,745],[970,876],[1500,838],[1442,362],[767,255]]
export const route=[[347,745],[504,684],[609,771],[824,882],[970,876],[1101,833],[1230,895],[1380,886],[1500,838],[1422,749],[1210,592],[1456,466],[1442,362],[1246,315],[1044,263],[911,304],[767,255]]
export const storeKey='ninzi.sh.2'
export const copy=o=>JSON.parse(JSON.stringify(o))
export function shuffle(arr){
 const a=arr.slice()
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
export const bank=(words,p,n=12)=>words.filter(w=>w.position===positions[p]).slice(0,n).map(w=>w.id)
export function defaults(words,n=6){
 return {n,lists:positions.map((_,i)=>bank(words,i,n)),mix:false,captions:false,music:true,effects:true,mute:false,speed:1}
}
export function session(hero=0){
 return {hero,scene:'choose',completed:[],rounds:{},chapter:0,stones:[],won:false}
}
export function restore(words){
 const fallback={settings:defaults(words),story:null}
 try{
  const raw=JSON.parse(localStorage.getItem(storeKey))
  if(!raw?.settings?.lists||!raw.settings.lists.flat().every(id=>words.some(w=>w.id===id)))return fallback
  return raw
 }catch{return fallback}
}
export function save(data){
 try{localStorage.setItem(storeKey,JSON.stringify(data));return true}catch{return false}
}
export function makeRound(level,settings,rounds){
 if(level<3){
  const ids=settings.lists[level].slice()
  return {ids:settings.mix?shuffle(ids):ids,index:0}
 }
 // Каждая тройка содержит все три позиции, максимум две одинаковых на стыке.
 const pools=positions.map((_,p)=>shuffle(rounds[p]?.ids||settings.lists[p]))
 const ids=[]
 for(let i=0;i<settings.n/3;i++)ids.push(...shuffle(pools.map(pool=>pool[i])))
 return {ids,index:0}
}
export function award(s,l){
 if(!s.completed.includes(l))s.completed.push(l)
}
export function unlocked(s){
 return Math.min(4,[0,1,2,3,4].find(i=>!s.completed.includes(i))??4)
}
