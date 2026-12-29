import {introPose,finalPose,flight,project,jumpStart,jumpTime,airborne,beat} from './dragon.js'
export {chestXY} from './dragon.js'
import {images,frame,size,prop,bg} from './assets.js?motion1'
import {heroes,worlds} from './model.js'
import {mapPose,guardOffset,travelTime} from './motion.js'
const c=document.querySelector('canvas').getContext('2d',{alpha:false})
const PI=Math.PI,sin=Math.sin,cos=Math.cos
export const sat=v=>Math.min(1,Math.max(0,v))
const ease=u=>(u=sat(u),u*u*(3-2*u))
const lerp=(a,b,u)=>a+(b-a)*u
const gemColors=['#ff3750','#31ff9c','#39aaff']
let clock=0
function draw(key,x,y,w,h=0,ax=.5,ay=.5,angle=0,alpha=1){
 const im=images.get(key)
 if(!im||!alpha||!w)return
 if(!h)h=w*im.height/im.width
 c.save();c.globalAlpha=sat(alpha);c.translate(x,y)
 if(angle)c.rotate(angle)
 c.drawImage(im,-w*ax,-h*ay,w,h)
 c.restore()
}
function fit(key,x,y,bound,alpha=1,angle=0){
 const im=images.get(key)
 if(im)draw(key,x,y,bound*Math.min(1,im.width/im.height),0,.5,.5,angle,alpha)
}
function glow(x,y,r,color,opacity=1){
 if(r<=0)return
 const grad=c.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,color);grad.addColorStop(1,color+'00')
 c.save();c.globalAlpha=sat(opacity);c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function shade(x,y,w){
 c.save();c.translate(x,y);c.scale(1,.158);glow(0,0,w,'#170e2e',.76);c.restore()
}
function spark(x,y,r,col,alpha=1){
 c.save();c.globalAlpha=sat(alpha);c.translate(x,y);c.beginPath()
 for(let i=0;i<8;i++){let a=i*PI/4,d=i%2?r*.24:r;c.lineTo(d*cos(a),d*sin(a)*1.25)}
 c.fillStyle=col;c.fill();c.restore()
}
function dots(t,snow=false){
 for(let i=1;i<=36;i++){
  const x=(i*997+53*sin(i*2+t*.0004)+1920)%1920
  const y=(i*217+(snow?1:-1)*t*(.017+i%5*.009)%1080+1080)%1080
  const r=2+i%5
  const a=.56+.41*sin(i*4+t*.0017)
  if(snow){c.fillStyle='#ffffffaa';c.beginPath();c.arc(x,y,r,0,7);c.fill()}
  else {glow(x,y,r*4,'#ffaf34',a);spark(x,y,r,'#fff4a4',a)}
 }
}
function burst(x,y,u,col='#fff2a1',rad=180){
 if(u<=0||u>=1)return
 for(let i=0;i<20;i++){
  const a=i*2.4,r=rad*(1-(1-u)**2)*(.5+i%4*.19)
  spark(x+r*cos(a),y+r*sin(a)+u*u*52,6+9*(1-u),col,1-u)
 }
}
function bricks(x,y,u,kind=1,amount=16){
 if(u<=0||u>=1)return
 for(let i=0;i<amount;i++){
  const dx=sin(14*i+5)*u*(120+15*i),dy=630*u*u-(300+25*(i%10))*u
  fit(prop('brick'+kind),x+dx,y+dy,52+13*(i%4),sat(3-3*u),i+u*i)
 }
}
function hero(id,x,y,height,act='idle',p,angle=0,alpha=1){
 if(act==='idle'||act==='idleLeft'){
  const delay=(heroes.indexOf(id)+2)*267
  const blink=id!=='guard'&&(clock+delay)%(3300+delay)<139
  if(blink)act=act==='idleLeft'?'blinkLeft':'blink'
  p=blink?0:(clock/(1470+delay*.44))%1
 }
 let n=size(act)
 const k=Math.min(n-1,Math.floor(sat(p||0)*n))
 const w=height/(id==='shadow'?.636:.575)
 draw(frame(id,act,k),x,y,w,w,id==='shadow'?.55:.46,.857,angle,alpha)
}
function cycle(a,s=145){return (clock/(s*size(a)))%1}
function dragon(pose,view){
 const key=frame('dragon',pose.name,pose.i),im=images.get(key)
 const [x,y]=project(pose.data,0,view)
 const scale=view.scale*2
 draw(key,x,y,(im.sourceWidth||im.width)*scale,(im.sourceHeight||im.height)*scale,0,0)
}
function bgPlate(key,offset=0){
 draw(bg(key),960+offset,540,1920+Math.abs(offset)*2,1080+Math.abs(offset)*1.13)
}
function gem(i,x,y,r,a=1){
 glow(x,y,r,gemColors[i],a*.67);fit(prop('gem'+i),x,y,r,a)
}
function home(t){
 shade(1368,926,565)
 draw(bg('statue'),1360,557,1005)
 const u=(t%5200)/5200
 for(let i=0;i<3;i++){
  let x=[1171,1140,1195][i],y=[582,628,628][i]
  glow(x,y,73,'#d34eff',.22+.18*sin(i+t*.003))
 }
 const x=1030+u*616,y=710-u*315+42*sin(u*16)
 glow(x,y,43,'#e156ff',sin(PI*u));spark(x,y,13,'#fff5ff',sin(PI*u))
}
function intro(t){
 const x=1260,y=877,view={x,y,scale:.665},pose=introPose(t)
 shade(x,y,470);shade(379,871,273)
 hero('shadow',379,871,532,t<1700?'cast':'idle',sat(t/1650))
 dragon(pose,view)
 for(let i=0;i<3;i++){
  let [sx,sy]=project(pose.data,i+1,view),u=ease((t-1050-i*243)/1250)
  const xx=lerp(sx,215,u),yy=lerp(sy,416,u)-222*sin(u*PI)
  glow(xx,yy,99,'#c080ff',sin(PI*u))
  gem(i,xx,yy,54+43*sin(u*PI),sat((1-u)*6))
 }
 burst(233,424,(t-2600)/760,'#e69bff')
}
function choose(g){
 for(let pass=0;pass<2;pass++)heroes.forEach((id,i)=>{
  const selected=g.select===i
  if(Number(selected)!==pass)return
  const u=sat(g.dt/1030)
  const x=311+432*i,y=718+(selected?36:0)
  if(selected){
   glow(x,535,332,'#fff697',.69)
   c.beginPath();c.ellipse(x,y-3,175,39,0,0,PI*2);c.strokeStyle='#ffdb55';c.lineWidth=9;c.stroke()
   burst(x,561,u,'#ffef79',210)
  }
  shade(x,y,202)
  hero(id,x,y,selected?504:434,selected&&g.action==='skill'?'skill':'idle',u)
 })
}
function map(g){
 const {x,y,action,phase}=mapPose(g.destination,g.action==='travel'?g.dt:travelTime)
 glow(x,y,138,'#ffca25',.84)
 shade(x,y,116)
 hero(g.hero,x,y,205,action,phase)
}
// The shield has transparent side margins. Keep its visible face, pointer
// target and projectile in the same coordinate system in all three lanes.
const shieldWidth=460,shieldHeight=398
export function shieldAt(index){
 const guard=[1390,1557,1223][index%3],x=guard-154,y=639
 return {guard,x,y,target:[x,y,388,shieldHeight]}
}
// Width and offsets within the tapered ivory panel, keyed by word, not turn.
const shieldArt={
 car:[248,4,-17],porridge:[248,-7,8],pear:[248,4,5],ears:[248,1,0],
 cat:[230,12,-1],horse:[224,7,-4],cherry:[248,-4,0],sack:[248,0,-5],
 pillow:[234,0,-6],tower:[248,1,3],cannon:[248,-1,1],rooster:[240,11,-1]
}
function lava(g,item,act,t,arrival){
 const fly=sat((t-307)/677),follow=ease((t-1080)/528),step=act?follow:0
 const pan=step*655
 const start=364,stop=1019
 const y=817
 for(let i=0;i<4;i++){
  const broken=act&&i===0&&t>1030
  if(!broken)draw(prop('platform'),start+655*i-pan,y-49,496,0,.5,0)
  else bricks(start-pan,y+45,(t-1030)/542,3)
 }
 let px=start,py=y,pose='idle',p=0,angle=0
 if(act){
  px+=74*sat(t/202)+581*fly-pan
  py-=221*4*fly*(1-fly)
  if(t<207){pose='run';p=t/207}
  else if(t<984){pose='jump';p=(t-207)/777}
  else if(t<1259){pose='land';p=(t-984)/275}
  if(g.round.index%3===2)angle=PI*2*ease((fly-.07)/.82)
  burst(stop-pan,y-10,(t-970)/390)
 }
 shade(px,y,210-89*sin(PI*fly))
 if(angle){
  c.save();c.translate(px,py-216);c.rotate(angle);hero(g.hero,0,216,432,pose,p);c.restore()
 }else hero(g.hero,px,py,432,pose,p)
 if(!act||t<400){
  const bob=sin(clock*.0027)*11,op=act?sat(1-(t-155)/234):arrival
  const x=stop,y=553+bob
  glow(x,y,253,'#fff7c4',op);glow(x,y,195,'#fffdf3',op)
  fit(item,x,y,315,op)
 }
}
function forest(g,item,act,t,arrival){
 const {guard,x,y}=shieldAt(g.round.index)
 const entry=g.action==='arrive'?sat(t/g.duration):1
 const approach=guardOffset(entry)
 const [bound,dx,dy]=shieldArt[g.round.ids[g.round.index]]??[208,0,-6]
 const aimX=x+dx,aimY=y+dy
 const s=act?sat((t-358)/492):0
 const hit=act&&t>=850,dt=t-850
 shade(374,874,222)
 hero(g.hero,374,874,486,act&&t<793?'throw':'idle',sat(t/793))
 if(!hit||dt<267){
  const p=hit?sat(dt/267):0
  const gx=guard+approach+p*54
  shade(gx,878,235)
  hero('guard',gx,885,626,entry<1?'enter':hit?'shock':'idle',hit?p:entry,-.19*p,1-p)
 }
 if(!hit){
  const scale=c.canvas.width/1920
  c.save()
  c.shadowColor='#1b073263';c.shadowBlur=12*scale
  c.shadowOffsetX=4*scale;c.shadowOffsetY=8*scale
  draw(prop('shield'),x+approach,y,shieldWidth,shieldHeight,.5,.5,0,arrival)
  c.shadowColor='#3c1a301f';c.shadowBlur=8*scale
  c.shadowOffsetX=0;c.shadowOffsetY=6*scale
  fit(item,aimX+approach,aimY,bound,arrival)
  c.restore()
 }else{
  for(const sign of [-1,1]){
   c.save();c.translate(x+sign*dt*.45,y+dt*dt*.0012);c.rotate(sign*dt*.002)
   c.beginPath();c.rect(sign<0?-shieldWidth/2:0,-shieldHeight/2,shieldWidth/2,shieldHeight);c.clip()
   draw(prop('shield'),0,0,shieldWidth,shieldHeight,.5,.5,0,sat(1-dt/480));c.restore()
  }
  burst(aimX,aimY,sat(dt/519));bricks(aimX,aimY,sat((dt-154)/605))
 }
 if(act&&t<871)fit(prop('star'),lerp(489,aimX,s),lerp(649,aimY,s)-95*sin(PI*s),124,1,s*11)
}
function ice(g,item,act,t,arrival){
 const u=act?sat((t-877)/627):0,hit=act&&t>=877
 const x=1137,y=637
 gem(2,1341,406,134)
 const total=g.round.ids.length,remaining=total-g.round.index
 for(let j=0;j<remaining;j++){
  const xx=1349+((j%3)-1)*195,yy=745-Math.floor(j/3)*162
  draw(prop('ice'),xx,yy,207,183,.5,.5,0,j===remaining-1?1-u:.87)
 }
 const returning=t>=1141
 const walk=!act?0:returning?1-ease((t-1141)/386):ease(t/410)
 const px=363+344*walk
 shade(px,875,225)
 if(!act||t>=1527)hero(g.hero,px,875,459)
 else if(t<410||returning)hero(g.hero,px,875,459,returning?'left':'right',((returning?1-walk:walk)+.125)%1)
 else hero(g.hero,px,875,459,'strike',sat((t-410)/731))
 if(!hit){
  const w=lerp(268,474,arrival),xx=lerp(1327,x,arrival),yy=lerp(621,y,arrival)
  draw(prop('ice'),xx,yy,w,w)
  fit(item,xx,yy+11,269,arrival)
 }else{
  burst(x,y,u,'#beffff',264);bricks(x,y,u,2,23)
  if(u<.29){
   draw(prop('ice'),x,y,474,474,.5,.5,0,1-u*3)
   c.strokeStyle='#2676ba';c.lineWidth=6
   for(let j=0;j<9;j++){c.beginPath();c.moveTo(x-105,y);c.lineTo(x+134*cos(j),y+105*sin(j));c.lineTo(x+173*cos(j+.23),y+178*sin(j+.23));c.stroke()}
  }
 }
}
function sphere(x,y,w,col){
 glow(x,y,w*.71,col,.77)
 const grad=c.createRadialGradient(x-46,y-61,4,x,y,w/2)
 grad.addColorStop(0,'#fff');grad.addColorStop(.74,'#f9eeff');grad.addColorStop(.9,'#e1bdff');grad.addColorStop(1,col)
 c.beginPath();c.arc(x,y,w/2,0,7);c.fillStyle=grad;c.fill();c.strokeStyle='#fce3ff';c.lineWidth=6;c.stroke()
}
function battle(g,item,act,t,arrival){
 const wrong=g.action==='retry'
 const u=act?ease((t-403)/582):0,deflect=act?ease(t/395):0
 const end=g.round.index+1===g.round.ids.length
 const loss=act&&t>1235&&end
 shade(333,808,216)
 hero(g.hero,333,808,434,act&&t<814?'strike':wrong?'block':'idle',sat(t/(wrong?839:814)))
 if(wrong){
  c.save();c.globalAlpha=.82*sin(PI*sat(t/835));glow(339,584,302,'#8cfff9',.69)
  c.beginPath();c.arc(339,584,247,0,7);c.lineWidth=12;c.strokeStyle='#a6ffef';c.stroke();c.restore()
 }
 if(!loss||t<1713){
  let pose=loss?'fall':u===1?'shock':arrival<1?'cast':'idle'
  shade(1585,824,227)
  hero('shadow',1585,824,503,pose,loss?(t-1235)/478:u===1?(t-985)/402:arrival,0,loss?1-(t-1235)/478:1)
 }
 if(loss){
  bricks(1598,606,(t-1403)/811,1,23)
  const p=sat((t-1625)/657)
  fit(prop('brick1'),1533-p*566,810-sin(PI*p)*161,115,1,p*6)
 }
 if(!act||u<1){
  const x=act?960-345*deflect+905*u:1394-434*arrival
  const y=act?481+89*deflect-83*u:372+109*arrival
  const w=act?390-188*deflect:115+275*arrival
  sphere(x,y,w,'#c141fc')
  fit(item,x,y,263,act?1-deflect:arrival)
 }
 if(act)burst(1508,481,(t-976)/524,'#eeafff')
}
function reward(g){
 const level=g.level,t=g.dt
 const u=sat(t/715),grab=ease((t-1364)/725)
 const x=1050
 if(level===0){
  draw(prop('platform'),392,764,608,0,.5,0)
  draw(prop('platform'),x,764,606,0,.5,0)
 }else if(level===2){
  for(let k of [-1,1])draw(prop('ice'),1262+k*(138+521*u),613,282,466,.5,.5,0,1-u)
 }
 shade(398,820,224);hero(g.hero,398,820,465,'win',cycle('win',132))
 if(level<2)draw(prop((level?'bud':'chest')+Math.round(6*u)),x,781,351,0,.5,1)
 const xx=lerp(x,216+81*level,grab),yy=lerp(641-216*ease(t/870),80,grab)
 burst(x,428,sat((t-535)/887))
 gem(level,xx,yy,lerp(193,67,grab),sat((u-.32)*2))
}
function final(g){
 const active=g.action==='wake',count=g.s.stones.length
 const t=active?g.dt-(g.waitForEyes||0):0,pose=finalPose(g,t)
 const view=flight(t),{x,y,scale,pan,lift,travel}=view
 const jump=active?sat((t-jumpStart)/jumpTime):0
 if(pan>0){
  draw(bg('map'),960-645+1240*travel,940-pan*92-514*travel,3420,1924,.5,.5,0,pan)
  c.fillStyle='rgba(162,211,255,'+(.27*pan)+')';c.fillRect(0,0,1920,1080)
  for(let i=0;i<6;i++)glow((825*i+t*.41)%2320-200,840+123*sin(i*29),184,'#ffffff',pan*.28)
 }
 if(lift<1){
  c.save()
  c.translate(x,858);c.scale(1-lift*.82,1-lift*.82)
  shade(1,-4,541);shade(-104,0,118);shade(-291,-13,105);shade(88,-11,111)
  c.restore()
 }
 dragon(pose,view)
 for(let i=0;i<3;i++){
  const [sx,sy]=project(pose.data,i+1,view)
  if(g.s.stones.includes(i))gem(i,sx,sy,80*scale)
  else{
   const strong=i===g.selected
   glow(sx,sy,strong?60:36,gemColors[i],strong?.85:.46)
   c.beginPath()
   for(let j=0;j<6;j++)c.lineTo(sx+24*cos(j*PI/3+PI/6),sy+24*sin(j*PI/3+PI/6))
   c.closePath();c.strokeStyle=gemColors[i];c.lineWidth=strong?7:4;c.stroke()
  }
 }
 const [sx,sy]=project(pose.data,1,view)
 if(count>0&&t<1670)glow(sx,sy+26,133,'#ffcf36',(.19+.1*sin(clock/245))*sat(2-t/825))
 if(active){
  burst(sx,sy+20,sat((t-342)/1230),'#fff892',466)
  burst(x-56,843,sat((t-2710)/758),'#fff7db',265)
  for(let i=0;i<21;i++){
   const v=sat((t-151-i*54)/630),a=i*2.4,d=120+(i%5)*76
   if(v>0&&v<1)spark(sx+cos(a)*v*d,sy+sin(a)*d*v-76*v,16,'#fff4af',sin(v*PI))
  }
 }
 const [backX,backY]=project(pose.data,4,view)
 const wobble=lift*sin((t-airborne)*PI*2/beat-1.1)
 const arc=sat((jump-.105)/.895),seatTime=t-jumpStart-jumpTime
 const hx=lerp(368,backX+10,arc*(1.31-.31*arc))
 const hy=lerp(891,backY+29,arc)-463*4*arc*(1-arc)
 if(arc<.4)shade(368,892,178*(1-ease(arc/.4)))
 c.save();c.translate(hx,hy)
 if(jump===1)shade(0,-40,87)
 const stance=jump===1?'saddle':jump?'mount':'idle'
 hero(g.hero,0,0,lerp(362,scale*325,ease(arc/.59)),stance,jump===1?(seatTime%beat)/beat:jump,.043*wobble)
 c.restore()
}
export function paint(g){
 const {scene,level,action,dt,t}=g
 clock=t
 bgPlate(scene==='map'?'map':scene==='task'?worlds[level]:'temple',scene==='task'&&level===0?9*sin(t/1744):0)
 if(scene!=='map'&&scene!=='choose')dots(t,scene==='task'&&level===2)
 if(scene==='home')home(t)
 if(scene==='intro')intro(t)
 if(scene==='choose')choose(g)
 if(scene==='map')map(g)
 if(scene==='task'){
  if(action==='reward')return reward(g)
  const key=g.words.get(g.round.ids[g.round.index]).image
  const act=action==='hit'
  const arrival=action==='arrive'?ease(dt/g.duration):1
  ;[lava,forest,ice,battle][level](g,key,act,dt,arrival)
  if(act){
   const u=ease((dt-837)/501)
   const origin=level===1?shieldAt(g.round.index):{x:991,y:604}
   if(u>0&&u<1)fit(prop('brick0'),lerp(origin.x,107,u),lerp(origin.y,189,u)-197*sin(PI*u),86-21*u,1,u*5)
  }
 }
 if(scene==='final')final(g)
 if(scene==='win'){
  glow(960,520,618,'#ffed71',.88)
  shade(960,826,303);hero(g.hero,960,823,559,'trophy',0)
  for(let i=0;i<25;i++)fit(prop('brick0'),(369*i+64)%1920,(137*i+t*.136)%1210-65,36+i%3*11,.84,i+t/680)
 }
}
