import assert from 'node:assert/strict'
import fs from 'node:fs'
import {session,defaults,makeRound,award,unlocked,heroes,positions} from '../js/model.js'
import {manifest} from '../js/assets.js'
const words=JSON.parse(fs.readFileSync(new URL('../words.json',import.meta.url)))
const dict=new Map(words.map(w=>[w.id,w]))
assert.equal(dict.size,36)
assert.equal(new Set(words.map(w=>w.image)).size,36)
assert.equal(new Set(words.map(w=>fs.readFileSync(new URL('../'+w.image,import.meta.url)).toString('base64'))).size,36)
for(const [word,expected] of Object.entries({'шар':'start','шапка':'start','уши':'middle','машина':'middle','мышь':'end','тушь':'end','ёрш':'end'})){
 assert.equal(words.find(w=>w.word===word).position,expected)
}
const files=new Set()
for(const n of [6,9,12]){
 const options=defaults(words,n)
 for(let run=0;run<400;run++){
  const s=session()
  options.mix=run%2===1
  for(let l=0;l<=3;l++){
   assert.equal(unlocked(s),l)
   const round=makeRound(l,options,s.rounds)
   s.rounds[l]=round
   assert.equal(round.ids.length,n)
   assert.equal(new Set(round.ids).size,n)
   if(l<3&&!options.mix)assert.deepEqual(round.ids,options.lists[l])
   if(l===3){
    const order=round.ids.map(id=>dict.get(id).position)
    for(const [i,p] of positions.entries()){
     const ids=round.ids.filter(id=>dict.get(id).position===p)
     assert.equal(ids.length,n/3)
     assert(ids.every(id=>s.rounds[i].ids.includes(id)))
    }
    for(let i=2;i<n;i++)assert(new Set(order.slice(i-2,i+1)).size>1)
   }
   award(s,l);award(s,l)
   assert.equal(s.completed.length,l+1)
   if(run===0)for(const hero of heroes){
    for(const scene of ['home','intro','choose','map','task','final','win']){
     for(const path of manifest({scene,hero,round,level:l,words:dict}))files.add(path)
    }
   }
  }
 }
}
for(const path of files)assert(fs.existsSync(new URL('../'+path,import.meta.url)),path)
console.log('Проверено 1200 кампаний, 36 разных картинок и '+files.size+' путей к игровым ресурсам.')
