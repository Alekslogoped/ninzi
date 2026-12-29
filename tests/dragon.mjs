import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {frame,manifest} from '../js/assets.js'
import {poses} from '../js/poses.js'
import {airborne,beat,chestXY,endTime,finalPose,flight,introPose,pose,project,terrace} from '../js/dragon.js'
import {heroes} from '../js/model.js'

const bounds=new Map()
for(const [name,series] of Object.entries(poses)){
 for(const [i,entry] of series.entries()){
  const data=readFileSync(new URL('../'+frame('dragon',name,i),import.meta.url))
  assert.equal(data.toString('ascii',12,16),'VP8X')
  assert.ok(data[20]&16,'Нужен прозрачный фон')
  const w=2*(data.readUIntLE(24,3)+1),h=2*(data.readUIntLE(27,3)+1)
  bounds.set(entry,{w,h,data})
  assert.equal(entry.length,10)
  for(let slot=1;slot<=4;slot++){
   const x=entry[slot*2]-entry[0],y=entry[1]-entry[slot*2+1]
   assert.ok(x>0&&y>0&&x<w&&y<h)
  }
 }
}
// No jumps at the boundaries between the separately rendered sequences.
for(const [from,to] of [['look','wake'],['wake','leap'],['leap','fly']]){
 assert.deepEqual(poses[from].at(-1),poses[to][0])
 assert.ok(bounds.get(poses[from].at(-1)).data.equals(bounds.get(poses[to][0]).data))
}
for(const s of ['sleep','blink','look']){
 for(const p of poses[s])for(let i=0;i<3;i++)assert.deepEqual(project(p,i+1,terrace),chestXY(i))
}
const g={scene:'final',s:{stones:[0,1,2]},action:'wake',lookAt:0}
for(const hero of heroes){
 const ending=new Set(manifest({...g,hero}))
 const intro=new Set(manifest({scene:'intro'}))
 for(let ms=0;ms<endTime;ms+=8){
  g.t=ms+800
  const p=finalPose(g,ms),view=flight(ms)
  assert.ok(ending.has(frame('dragon',p.name,p.i)))
  const [x,y]=project(p.data,0,view)
  const {w,h}=bounds.get(p.data)
  assert.ok(x>0&&y>0&&x+w*view.scale<1920&&y+h*view.scale<1080,p.name+' '+ms)
  const a=introPose(ms)
  assert.ok(intro.has(frame('dragon',a.name,a.i)))
 }
 for(let ms=0;ms<beat;ms+=25)assert.equal(finalPose(g,airborne+ms).i,finalPose(g,airborne+ms+beat).i)
}
assert.equal(pose('fly',1).i,0)
console.log('Проверены гнёзда, переходы и границы экрана для четырёх всадников. Всего кадров дракона — '+bounds.size+'.')
