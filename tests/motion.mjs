import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {heroes,mapNodes} from '../js/model.js'
import {frame,manifest,size} from '../js/assets.js'
import {guardOffset,mapPose,travelTime} from '../js/motion.js'

for(const hero of heroes){
 for(let destination=0;destination<mapNodes.length;destination++){
  const g={scene:'map',hero,destination}
  const walking=new Set(manifest({...g,action:'travel'}))
  for(const url of walking)assert.ok(existsSync(new URL('../'+url,import.meta.url)),url)
  const start=mapPose(destination,0),end=mapPose(destination,travelTime)
  assert.deepEqual([start.x,start.y],mapNodes[Math.max(0,destination-1)])
  assert.deepEqual([end.x,end.y],mapNodes[destination])
  assert.ok(manifest(g).includes(frame(hero,end.action,0)))
  if(!destination)continue
  let prev=start
  for(let t=1;t<travelTime;t++){
   const pose=mapPose(destination,t)
   const dx=pose.x-prev.x
   if(prev.action===pose.action)assert.equal(pose.action,dx<0?'left':'right')
   if(destination===4)assert.equal(pose.action,'left')
   assert.ok(Math.hypot(dx,pose.y-prev.y)<1)
   const i=Math.floor(pose.phase*size(pose.action))
   assert.ok(walking.has(frame(hero,pose.action,i)))
   prev=pose
  }
 }
}
assert.equal(mapPose(4,travelTime).action,'idleLeft')
assert.equal(guardOffset(1),0)
for(let i=0;i<1000;i++)assert.ok(guardOffset(i/1000)>guardOffset((i+1)/1000))
const forest=manifest({scene:'task',level:1,hero:'ice',round:{ids:[]}})
for(let i=0;i<size('enter');i++)assert.ok(forest.includes(frame('guard','enter',i)))
assert.ok(!forest.some(url=>url.includes('/guard/run/')))
console.log('Проверены направление и кадры на всех участках карты для четырёх героев и подбег стража.')
