// Ink, moonlight and green glass. Everything from the ears to the bell
// moves around the same pivot so the visitor can lean into a touch.
function catEye(side,open,gaze,vertical){
 ctx.save();ctx.translate(3.2+side*9,-4.1)
 ctx.scale(side*(side>0?.91:1.05),1)
 const line='M-5.8 .5 Q-.3 2.1 5.6 -1.4'
 if(open>.035){
  ctx.save();ctx.scale(1,open)
  const lids=new Path2D('M-5.8 .5 Q-2.6 -6.8 6 -3.4 Q5 4.2 -1 3.7 Q-4 3 -5.8 .5')
  ctx.fillStyle=wash(0,-5,0,4,'#075448','#31b37e','#b5f267')
  ctx.fill(lids)
  ctx.clip(lids)
  const x=side*gaze*1.75
  oval(x,-.9+vertical,1.6,4.7,'#0b1322',.02)
  circle(x-side*1.5,-2.35+vertical,1.02,'#fffcd9')
  circle(x+side*2.4,1.66,.48,'#deffa0')
  ctx.restore()
  hairline('M-5.8 .5 Q.1 '+(-9.5*open)+' 6.8 '+(-3.9*open),'#0d0c1b',.95)
 }else{
  hairline(line,'#0b0917',1.65)
  hairline('M-5 .9 Q0 2.7 5 -.6','#ab7868',.56)
 }
 ctx.restore()
}
function catFace(t,pet,voice,gaze,vertical,blink,remaining){
 const shut=smooth(remaining/.3)*Math.max(0,1-Math.abs((t+1.24)%4.6-2.3)/.13)
 for(const k of [-1,1]){
  ctx.save();ctx.translate(k*12,-12);ctx.scale(k,1)
  ctx.rotate(.045+.24*Math.max(0,sin(t*2.1+k))**14+.16*pet)
  cut('M-10 -2 Q-5 -12 8 -22 Q12 -19 10 7Z',wash(0,-22,0,1,'#37283e','#100d20'),'#281727',.8)
  cut('M-4 -5 Q0 -13 7 -18 L8 -4Z',wash(0,-17,0,-6,'#e19183','#69334a'))
  cut('M3 -3 L2 -11 L5 -8 L6 -14 L9 -3Z','#412339')
  hairline('M-5 -10 Q1 -18 8 -22','#e9b37b',.55)
  ctx.restore()
 }
 cut('M-23 -4 Q-21 -23 -2 -22 L-4 -24 L2 -22 L6 -23 L5 -21 Q20 -19 22 -5 L24 1 L21 0 L23 5 Q16 16 3 16 Q-12 16 -23 6 L-20 4 L-25 1Z',wash(-17,-19,0,16,'#473449','#241b31','#181426','#392338'),'#1c1426',.8)
 cut('M-9 -20 Q-6 -15 -5 -12 L-2 -19 L1 -11 L4 -20 L7 -14 L11 -19 Q6 -22 -9 -20','#140f20ab')
 for(const k of [-1,1]){
  ctx.save();ctx.scale(k,1)
  hairline('M9 -12 L13 -13 M16 -6 L21 -9 M17 -3 L21 -5','#8f6575',.49)
  ctx.restore()
  catEye(k,1-smooth(Math.max(shut,blink,pet*1.09)),gaze,vertical)
 }
 // A little velvet muzzle opens on the vowel of the call.
 ctx.save();ctx.translate(3+gaze*1.1,4)
 oval(0,4,4.1,3+voice,'#b19a97')
 if(voice>.01){
  oval(.1,3.1,2.65,3.55*voice,'#210f1e')
  oval(.2,3.1+2.5*voice,1.7,.93*voice,'#f19291')
 }
 for(const k of [-1,1]){
  ctx.save();ctx.scale(k,1)
  oval(3.6,1.14,4.55,3.05,wash(0,-2,0,4,'#796070','#e6c9ae'),-.1)
  for(let j=0;j<3;j++){
   circle(4+j%2*1.8,j*.95,.31,'#492635')
   const lift=(j-1)*5+1.1*sin(t*2+j+k)-pet*3
   hairline('M6 '+j+' Q18 '+(lift-2)+' 32 '+(lift*1.8+4),'#372034',.86)
   hairline('M6 '+j+' Q18 '+(lift-2)+' 32 '+(lift*1.8+4),'#ffdfac',.43)
  }
  hairline('M0 0 Q0 4 4 4','#4a2330',.62)
  ctx.restore()
 }
 cut('M-2.7 -1.9 Q-1 -3 2.6 -1.9 Q2.7 -.4 0 .88 Q-2 -.4 -2.7 -1.9Z','#d9837d','#381f31',.54)
 ctx.restore()
}
// Plan one encounter at a time. The next one inherits the landing spot
// and the star's last position. Nothing is sampled in the middle of a pose.
const kittenSize=.86
function kittenPlan(last){
 const pick=(a,b)=>a+Math.random()*(b-a)
 const x=last?.endX??-16
 const choices=last?['left','right','jump','roll','scoop','nose']:['left','right','jump','scoop']
 const pool=choices.filter(k=>k!==last?.kind&&k!==last?.previous)
 const kind=pool[Math.floor(Math.random()*pool.length)]
 const wait=last?pick(.16,1.08):pick(.05,.36)
 const side=kind==='left'?-1:kind==='right'||kind==='scoop'?1:Math.random()<.5?-1:1
 const dir=x<-17?1:x>1?-1:side
 const endX=kind==='jump'?Math.max(-34,Math.min(16,x+dir*pick(24,39))):x
 const height=pick(64,108)
 const duration=({jump:2.32,roll:3.9,scoop:1.83,nose:1.74})[kind]||1.52
 const start=last?.finish||[48,-135]
 const finish=[pick(41,90)*(Math.random()<.5?-1:1),pick(-165,-108)]
 const keys=[[0,...start]],hits=[]
 function hit(time,px,py,paw){
  keys.push([wait+time,px,py])
  hits.push({time,x:px,y:py,paw})
 }
 if(kind==='jump'){
  keys.push([wait+.68,x+dir*52,-140-height*.65])
  hit(1.14,(x+endX)/2+16+dir*46,-height-89,dir)
  keys.push([wait+1.56,endX+dir*64,-117])
 }else if(kind==='roll'){
  keys.push([wait+.71,x-61,-41])
  hit(1.43,x-15,-66,-1)
  keys.push([wait+1.77,x-14,-112])
  hit(2.12,x+5,-64,1)
  keys.push([wait+2.45,x-40,-98])
  hit(2.78,x-23,-63,-1)
  keys.push([wait+3.17,x-81,-111])
 }else if(kind==='nose'){
  hit(.97,x+19,-74,0)
 }else if(kind==='scoop'){
  keys.push([wait+.4,x+85,-58])
  hit(1.02,x+pick(66,78),-13,1)
 }else{
  keys.push([wait+.42,x+16+side*pick(50,76),pick(-136,-106)])
  hit(.91,x+16+side*pick(37,45),pick(-91,-71),side)
 }
 keys.push([wait+duration,...finish])
 return {kind,previous:last?.kind,x,endX,height,keys,hits,finish,wait,duration,speed:pick(.86,1.13)}
}
function kittenStar(plan,time){
 const keys=plan.keys
 let j=1
 while(j<keys.length-1&&time>keys[j][0])j++
 const [t,x,y]=keys[j-1],[end,a,b]=keys[j]
 const u=clamp((time-t)/(end-t))
 // Accelerate away from a paw, then float into the next turn.
 const bat=plan.hits.some(h=>plan.wait+h.time===t)
 const f=bat?1-(1-u)**2:smooth(u)
 return [blend(x,a,f)+sin(f*pi)**2*(j%2?9:-9),blend(y,b,f)-sin(f*pi)**2*8]
}
const kittenPlaySeconds=10
function visitor(t,scene){
 const now=clock(),age=now-(scene.lastPat??-100),call=now-(scene.call??-100)
 const remaining=(scene.lastTouch??scene.birth)+kittenPlaySeconds-now
 // Pause only the visitor's clock. The curtain and other room effects
 // continue on the original story clock behind the seated cat.
 if(!reduce){
  if(remaining<=0){
   scene.restTime??=Math.max(0,t+remaining)
   t=scene.restTime
  }
  t-=scene.pausedFor||0
 }
 const pet=reduce?0:smooth((now-(scene.petStart??-100))/.19)*(1-smooth((age-.49)/.84))
 const voice=reduce?0:smooth((call-.05)/.16)*(1-smooth((call-.42)/.48))
 if(!scene.plan||t<scene.planStart-1.32){
  scene.plan=kittenPlan()
  scene.planStart=1.32
 }
 let plan=scene.plan
 if(!reduce&&t>=scene.planStart+(plan.wait+plan.duration)/plan.speed){
  // Only start a chase that can finish on the sill before rest.
  // Keep a rejected plan for the next touch rather than rerolling it each frame.
  const next=scene.nextPlan??=kittenPlan(plan)
  if((next.wait+next.duration)/next.speed+.2<=remaining){
   scene.planStart=t
   plan=scene.plan=next
   scene.nextPlan=null
  }
 }
 const time=reduce?0:Math.max(0,t-scene.planStart)*plan.speed
 const q=time-plan.wait
 const pulse=(a,b,c)=>smooth((q-a)/(b-a))*(1-smooth((q-b)/(c-b)))
 const jump=plan.kind==='jump',roll=plan.kind==='roll'
 const v=clamp((t-.31)/.73),entry=sin(pi*v)
 const u=jump?clamp((q-.71)/.86):0,air=4*u*(1-u)
 const coil=jump?pulse(.11,.57,.76):0
 const land=(jump?pulse(1.49,1.69,2.2):0)+sin(pi*smooth((t-1.01)/.34))
 const down=roll?smooth((q-.17)/1.08)*(1-smooth((q-2.91)/.96)):0
 const low=plan.kind==='scoop'?pulse(.15,1.01,1.78):0
 const pop=plan.kind==='nose'?pulse(.86,.99,1.21):0
 const balance=(plan.kind==='left'?-1:plan.kind==='right'?1:0)*pulse(.38,.91,1.43)
 const playAge=now-(scene.starTap??-100)
 const lure=smooth(playAge/.46)*(1-smooth((playAge-.46)/.55))
 const playSide=scene.starSide||1
 const swing=smooth((playAge-.07)/.39)*(1-smooth((playAge-.46)/.5))
 const last=plan.hits.reduce((a,h)=>q>=h.time?h.time:a,-10)
 const elapsed=lure>.1?playAge-.46:(q-last)/plan.speed
 const swish=elapsed<0?0:1-smooth(elapsed/.38)

 // Hip and shoulders move on different arcs. On landing the feet stop
 // first, the chest absorbs the impact and the tail settles last.
 const travel=plan.endX-plan.x
 const base=blend(plan.x,plan.endX,u)-45*(1-smooth(v))
 const x=base-6*coil+1.6*coil*sin(26*q)+8*down-3*balance+4*land
 const floor=138*(1-v)-460*v*(1-v)-plan.height*air
 const y=floor-20+3.5*coil+2*land+1.6*down
 const rollAngle=down*(1.55+.055*sin(5*t))
 const reachX=16+9*balance+21*low+9*coil+21*entry+travel*(.3+.23*u)*air
 const spine=56+1.2*sin(t*2.24)-24*coil-17*land-24*low+9*air-10*air*u
 const hx=x+reachX*(1-down)-53*sin(rollAngle)+4*(scene.lean||0)*pet
 const hy=y-spine*cos(rollAngle)-10*down-3*pet+1.8*pop
 const bodyAngle=Math.atan2(hx-x,y-hy)-.278
 const span=Math.hypot(hx-x,hy-y)/57
 const C=cos(bodyAngle),S=sin(bodyAngle)
 function torso(a,b){return [x+a*C-b*span*S,y+a*S+b*span*C]}
 const lureX=blend(hx+39*playSide,hx+25+17*playSide,down)
 const lureY=blend(hy-5,hy-38,down)
 function spark(delay){
  const [a,b]=kittenStar(plan,time-plan.speed*delay)
  const z=playAge-delay
  const mix=smooth(z/.46)*(1-smooth((z-.46)/.55))
  return [blend(a,lureX,mix),blend(b,lureY,mix)-54*mix*(1-mix)]
 }
 const [sx,sy]=spark(0)
 const [watchX,watchY]=spark(.105)
 const pitch=Math.tanh((watchY-hy)/55),turn=Math.tanh((watchX-hx)/51)
 const headAngle=blend(-.04+.15*pitch*turn+.083*sin(t*2.83)+.18*low-.14*air+.16*pop+.21*pet*(scene.lean||1),-1.17+.13*sin(t*4.6),down)
 const gaze=cos(headAngle)*(sx-hx)+sin(headAngle)*(sy-hy)
 const lookY=cos(headAngle)*(sy-hy)-sin(headAngle)*(sx-hx)
 ctx.save()
 ctx.scale(kittenSize,kittenSize)
 const targets=scene.catTargets=[]
 function target(ax,ay,r){targets.push([ax,ay,r])}
 scene.cx=hx;scene.cy=hy;scene.star=[sx,sy]
 scene.starOnFace=Math.hypot(hx-sx,hy-sy)<21
 target(hx,hy-4,37);target(x,y,31);target((x+hx)/2,(y+hy)/2,29)
 oval(x-14*down,-1,39-14*air+18*down,2.4,'#2413295c')
 const curl=smooth((down-.16)/.77)
 const tx=blend(x-58+8*sin(t*2.27)+5*sin(t*3.4)-4*pet-7*air,x+64+6*sin(5*t),curl)
 const ty=Math.min(floor-6+air*38,y+blend(-14+11*sin(t*2.15)-28*coil+52*air-8*land,-12+8*sin(t*4.7),curl))
 const tail=new Path2D()
 tail.moveTo(x,y+6)
 tail.bezierCurveTo(x-39+68*curl,y+19-22*air,x-77+145*curl+air*30,y+19-19*coil+air*7,tx,ty)
 ctx.save();ctx.lineCap='round'
 ctx.strokeStyle='#21152a';ctx.lineWidth=10.5;ctx.stroke(tail)
 ctx.translate(0,-3.4);ctx.strokeStyle='#80536a';ctx.lineWidth=1;ctx.stroke(tail);ctx.restore()
 oval(tx,ty,5.4,5.9,nightInk)
 hairline('M'+(tx-4)+' '+(ty-1)+' q1 -5 5 -4','#dda170',.8)
 target(tx,ty,18);target((x+tx)/2,y+12,21)

 // A single tapered contour from the upper leg through the joint to the
 // wrist keeps a folded leg connected even in a foreshortened pose.
 function leg(ax,ay,ex,ey,px,py,coat,r){
  function edge(x,y,X,Y,width){
   const m=width/(Math.hypot(X-x,Y-y)||1)
   return [(y-Y)*m,(X-x)*m]
  }
  const [u,v]=edge(ax,ay,ex,ey,r),[i,j]=edge(ex,ey,px,py,4.1)
  const [m,n]=edge(ax,ay,px,py,5.7)
  const shape=new Path2D()
  shape.moveTo(ax+u,ay+v)
  shape.quadraticCurveTo(ex+m,ey+n,px+i,py+j)
  shape.lineTo(px-i,py-j)
  shape.quadraticCurveTo(ex-m,ey-n,ax-u,ay-v)
  shape.closePath()
  ctx.fillStyle=coat;ctx.fill(shape)
  circle(ax,ay,r,coat)
  target((ax+2*ex+px)/4,(ay+2*ey+py)/4,16)
 }
 function paw(px,py,angle,lift,pads,far){
  ctx.save();ctx.translate(px,py);ctx.rotate(angle*lift)
  const cream=far?'#cca791':'#ffdfb2'
  ctx.scale(1+.18*(1-lift),.82+.18*lift)
  cut('M-4 -6 Q-1 -4 3.8 -6 Q4 -1 6 0 C9 4 4 5.8 2 5.3 Q0 6 -2 5.4 C-8 5 -4 -2 -4 -6Z',cream)
  hairline('M-.5 5 Q0 3 -.6 2 M3.2 5 Q4 3 3 2','#aa7667',.58)
  if(pads>.01){
   ctx.globalAlpha*=pads
   oval(0,-.8,2.5,1.9,'#bf756b')
   for(let i=-1;i<=1;i++)oval(i*2.8,2.4-.62*Math.abs(i),.89,1.02,'#ce8071')
  }
  ctx.restore();target(px,py,17)
 }
 // The visible hind foot folds forward along the sill. The other rests
 // higher behind it in perspective. Each knee leads its own hock.
 function hind(k){
  const far=k>0
  const kick=(.5+.5*sin(t*6.3+k*1.65))**2
  const push=air*(1-smooth((u-(far ? .39 : .45))/.42))
  const tuck=air-push
  const hipX=x+5*k,hipY=y-2
  const kneeX=hipX+8-13*push+down*(6+3*k)
  const kneeY=hipY+5+8*push-4*tuck-down*(18+5*kick)
  // The near leg trails behind, while the far one draws up first.
  const heelX=blend(base+(far?-1:-11),x+(far?33:20),down)
              -push*(far?6:14)-tuck*(far?0:5)
  const heelY=blend(floor-(far?12:5.7),y-11-14*kick,down)
              +push*(far?18:14)+tuck*(far?6:-5)
  const px=heelX+blend(far?7:11,far?6:-5,down)-push*(far?4:10)-tuck*2
  const py=heelY+blend(far?0:1.6,-11,down)+push*10+tuck*5
  const coat=far?'#191425':'#302038'
  const sock=far?'#c5a693':'#ffe1b8'
  segment(hipX,hipY,kneeX,kneeY,10,8,coat)
  segment(kneeX,kneeY,heelX,heelY,7.7,4.7,coat)
  segment(heelX,heelY,px,py,4.8,3.85,coat)
  // The toe follows the foot, including the change of angle at landing.
  ctx.save();ctx.translate(px,py)
  ctx.rotate(Math.atan2(py-heelY,px-heelX))
  cut('M-4 -3.9 Q-.8 -3.1 3 -4.1 C7 -4 8 -1 6.6 1 Q6 3.7 3 3.7 L-4 3.7 Q-2 0 -4 -3.9Z',sock)
  hairline('M6.5 1 Q5 .2 3.3 .5 M5 3 Q4 2 2.7 2.3','#a67262',.62)
  if(down>.05){
   ctx.globalAlpha*=.65*down
   oval(.4,0,2,2.15,'#bd7368')
   for(let i=-1;i<=1;i++)oval(4-.56*Math.abs(i),i*2.1,.92,.79,'#d38572')
  }
  ctx.restore()
  target(heelX,heelY,16);target(px,py,17)
 }
 function foreleg(k){
  const far=k>0
  const [a,b]=torso(16+9*k,-32-5*air+7*down)
  const coat=far?'#191424':'#302037'
  // Keep the planted foot still under a weight shift. A relaxed wrist
  // curls outward on the way up, extending just before contact.
  const flying=air+entry
  let px=base+26+10*k+entry*20+air*(21+8*k+travel*.37)
  let py=floor-4-entry*27-air*(31+5*k+8*sin(pi*u))
  px=blend(px,hx+37+8*k+5*sin(5*t+k),down)
  py=blend(py,hy-20+6*cos(6*t+k),down)
  let raise=0
  for(const hit of plan.hits){
   if(hit.paw!==k)continue
   const dt=q-hit.time
   const before=jump?.4:roll?.38:.5,after=jump?.38:roll?.41:.53
   const f=smooth((dt+before)/before)*(1-smooth(dt/after))
   if(!f)continue
   const sweep=Math.tanh(dt*6)
   px=blend(px,hit.x-2*k+5*k*sweep,f)+k*4*f*(1-f)*(roll?3:17)
   py=blend(py,hit.y+4-7*sweep,f)-4*f*(1-f)*(roll?3:8)
   raise=Math.max(raise,f)
  }
  const extra=playSide===k?swing:0
  px=blend(px,lureX,extra)+k*4*extra*(1-extra)*13
  py=blend(py,lureY+3,extra)
  raise=Math.max(extra,raise)
  const dx=px-a,dy=py-b,dist=Math.hypot(dx,dy)||1
  const length=Math.min(54,dist)
  px=a+dx*length/dist;py=b+dy*length/dist
  const bend=Math.min(1,Math.sqrt(Math.max(0,1-(length/55)**2)))
  const lift=Math.max(raise,down,flying)
  const ex=(a+px)/2+bend*blend(-9-11*coil-9*land,k*17*raise-12*air*(1-raise),lift)+10*down
  const ey=Math.min(floor-6,(b+py)/2+bend*(4+19*lift-14*down))
  leg(a,b,ex,ey,px,py,coat,7.1)
  const angle=-k*blend(.18,2.74,smooth((35-dy)/56))
  paw(px,py,blend(angle,-k*2.87,down),lift,.68*raise+.22*down,far)
 }
 hind(1)
 foreleg(1)
 ctx.save();ctx.translate(x,y);ctx.rotate(bodyAngle);ctx.scale(1,span);ctx.translate(10,21)
 cut('M-25 -13 C-33 -33 -14 -44 -13 -60 Q-10 -86 12 -80 Q29 -66 23 -47 Q19 -29 8 -13 Q-8 2 -25 -13Z',wash(-25,-74,19,-8,'#58314a','#1b1424','#281627'))
 hairline('M-16 -47 L-14 -52','#edac76',.6)
 ctx.restore()
 hind(-1)
 ctx.save();ctx.translate(x,y);ctx.rotate(-.42*air-.9*down);ctx.scale(1-.24*air,1-.18*air)
 cut('M-17 6 C-24 -16 -2 -29 12 -14 Q22 -4 13 11 Q6 17 -6 16 Q-14 15 -17 6Z',wash(-18,-15,7,16,'#462941','#201627','#1c1424'))
 hairline('M-17 -2 Q-14 -23 5 -18 M-14 9 Q-9 16 3 14','#805264',.85)
 hairline('M-15 -10 Q-12 -15 -7 -17','#edac76',.64)
 ctx.restore()
 // Neck ruff follows the chest. The bell swings after every landing.
 ctx.save();ctx.translate(hx,hy);ctx.rotate(bodyAngle)
 cut('M-11 12 Q-10 23 -15 29 L-10 27 L-8 34 L-5 31 L2 43 L5 38 L9 41 Q18 31 17 20 L19 22 L17 10Z',wash(-8,16,6,39,'#c8a8a0','#ffebc4','#c9a8a1'))
 hairline('M-13 12 Q3 20 17 12','#a12437',4.4)
 hairline('M-12 13 Q0 19 16 13','#ed6040',1.05)
 ctx.translate(5,16);ctx.rotate(.11*sin(t*2)+.34*pet+.42*air-.46*land-.55*bodyAngle)
 circle(0,3.8,3.8,'#a66426');circle(0,3.5,3.26,'#f5bd49');circle(-1.2,2.5,1,'#fff2ae')
 hairline('M-3 5 L3 5 M0 5 L0 7','#80421c',.66)
 ctx.restore()
 foreleg(-1)
 ctx.save();ctx.translate(hx,hy);ctx.rotate(headAngle)
 catFace(t,pet,voice,Math.tanh(gaze/40)*(1-pet),Math.tanh(lookY/55),pop*(1-lure),remaining)
 ctx.restore()
 // A four-pointed spark leaves a short trail. Each catch scatters flecks.
 for(let i=12;i>0;i--){
  const [a,b]=spark(i*.013)
  circle(a,b,1.28-i*.086,i%3?'#fff9d5':'#ffb748')
 }
 if(swish>0){
  const [a,b]=spark(elapsed)
  for(let i=0;i<9;i++){
   const r=(1-swish)*(17+i%4*4)
   circle(a+r*cos(i*2.4),b+r*sin(i*2.4)+elapsed*elapsed*58,swish*1.7,i%2?'#fffcec':'#ffbd51')
  }
 }
 ctx.save();ctx.translate(sx,sy);ctx.rotate(t*.98)
 const size=8+1.3*sin(5*t)+swish*3-3*pop
 ctx.shadowBlur=13;ctx.shadowColor='#ff8425'
 ctx.scale(1-.37*pop,1-.37*pop)
 silk('M0 -11 Q1 -1 8 0 Q1 1 0 11 Q-1 1 -8 0 Q-1 -1 0 -11','#ffe291','#c57132',1.25)
 ctx.shadowBlur=0;gleam(ctx,0,0,size,'#ffb65c',1);ctx.restore()
 ctx.restore()
}

// Convert touches from the screen to the same animated joints used for drawing.
function catPoint(scene,x,y){
 if(!scene?.catMap||scene.scene!==3)return
 const p=scene.catMap.transformPoint({x:x*d,y:y*d})
 p.x/=kittenSize;p.y/=kittenSize
 if(!reduce&&!scene.petting&&!scene.starOnFace&&scene.star&&Math.hypot(p.x-scene.star[0],p.y-scene.star[1])<16){
  return {toy:true,x:p.x}
 }
 if(scene.catTargets?.some(([a,b,r])=>Math.hypot(p.x-a,p.y-b)<=r))return p
}
let catEnabled=true,catBuffers,catMix,purrVoice,meowVoice
function silenceCat(){
 if(catMix){
  const now=audio.currentTime
  catMix.gain.setTargetAtTime(0,now,.024)
  for(const source of [purrVoice,meowVoice])if(source)source.stop(now+.13)
  catMix=purrVoice=meowVoice=null
 }
}
function petSounds(scene,meow){
 if(!catEnabled||!window.AudioContext)return
 audio??=new AudioContext()
 const a=audio
 const unlocked=a.resume()
 catBuffers??=Promise.all([catSounds.meow,catSounds.purr].map(data=>{
  const bytes=Uint8Array.from(atob(data),ch=>ch.charCodeAt(0))
  return a.decodeAudioData(bytes.buffer)
 }))
 Promise.all([unlocked,catBuffers]).then(([,buffers])=>{
  if(story!==scene||!catEnabled||document.hidden)return
  if(!catMix){
   catMix=a.createGain()
   catMix.connect(a.destination)
  }
  function start(buffer,volume,rate=1){
   const source=a.createBufferSource(),gain=a.createGain()
   source.buffer=buffer;source.playbackRate.value=rate;gain.gain.value=volume
   source.connect(gain).connect(catMix);source.start()
   return source
  }
  if(meow&&!meowVoice){
   meowVoice=start(buffers[0],.7,.975+Math.random()*.06)
   meowVoice.onended=e=>{if(meowVoice===e.target)meowVoice=null}
  }
  if(!purrVoice){
   purrVoice=start(buffers[1],.94)
   purrVoice.onended=e=>{if(purrVoice===e.target)purrVoice=null}
  }
 }).catch(()=>{catBuffers=null})
}
function patCat(scene,point){
 const now=clock()
 // Every poke, stroke or star tap renews play, even during audio cooldown.
 const until=(scene.lastTouch??scene.birth)+kittenPlaySeconds
 scene.pausedFor=(scene.pausedFor||0)+Math.max(0,now-until)
 scene.restTime=null
 scene.lastTouch=now
 if(point.toy){
  scene.petting=false
  if(now-(scene.starTap??-100)>1.03){
   scene.starTap=now
   scene.starSide=point.x<scene.cx?-1:1
  }
  return
 }
 if(now-(scene.lastPat??-100)<.32)return
 const meow=now-(scene.call??-100)>1.38
 if(meow)scene.call=now
 if(now-(scene.lastPat??-100)>.6){
  scene.petStart=now;scene.lean=point.x<scene.cx?-1:1
 }
 scene.lastPat=now
 petSounds(scene,meow)
}
