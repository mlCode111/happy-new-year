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
function catFace(t,pet,voice,gaze,vertical,blink){
 const shut=Math.max(0,1-Math.abs((t+1.24)%4.6-2.3)/.13)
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
// A point on each swat is shared by the star and the paw that bats it.
// The short outbound curves give each hit a quick, light recoil.
const kittenFlight=[
 [0,42,-131], [.76,68,-105], [1.48,44,-85], [1.69,65,-127],
 [2.17,-19,-137], [2.73,-43,-82], [2.94,-69,-124],
 [3.64,23,-187], [4.16,68,-196], [4.49,62,-174],
 [4.76,86,-133], [5.21,70,-24], [5.48,32,-41], [6.05,-19,-18],
 [6.35,-66,-55], [6.86,-53,-96], [7.42,-24,-66], [7.62,-6,-98],
 [8.03,3,-57], [8.26,-36,-90], [8.64,-42,-62], [8.95,-68,-116],
 [9.55,-44,-149], [10.34,21,-122], [10.96,4,-74], [11.24,29,-110],
 [12,42,-131]
]
function kittenStar(q){
 const keys=kittenFlight
 let j=1
 while(j<keys.length-1&&q>keys[j][0])j++
 const a=keys[j-1],b=keys[j],dt=b[0]-a[0],u=(q-a[0])/dt
 const prev=keys[j-2]||keys[keys.length-2],next=keys[j+1]||keys[1]
 function coord(k){
  const start=(b[k]-prev[k])/(b[0]-prev[0]+(j===1?12:0))
  const end=(next[k]-a[k])/(next[0]-a[0]+(j===keys.length-1?12:0))
  return blend(a[k],b[k],smooth(u))+dt*u*(1-u)*((1-u)*start-u*end)
 }
 return [coord(1),coord(2)]
}
function visitor(t,scene){
 const now=clock(),age=now-(scene.lastPat??-100),call=now-(scene.call??-100)
 const pet=reduce?0:smooth((now-(scene.petStart??-100))/.19)*(1-smooth((age-.49)/.84))
 const voice=reduce?0:smooth((call-.05)/.16)*(1-smooth((call-.42)/.48))
 const q=reduce?0:Math.max(0,t-1.25)%12
 const pulse=(a,b,c)=>smooth((q-a)/(b-a))*(1-smooth((q-b)/(c-b)))
 const v=clamp((t-.35)/.68),entry=sin(pi*v)
 const u=clamp((q-4.05)/.88),air=4*u*(1-u)
 const coil=pulse(3.38,3.94,4.12),land=pulse(4.84,5.02,5.42)+sin(pi*smooth((t-1)/.28))
 const down=smooth((q-6.07)/.99)*(1-smooth((q-8.81)/1.04))
 const lean=pulse(5.37,6.02,6.54),shake=pulse(9.74,10.04,10.42)
 const left=pulse(2.26,2.73,3.16),right=pulse(.87,1.48,1.97)
 const pop=pulse(10.87,10.98,11.18)
 // A tap brings the spark back within reach. Blend with the ongoing
 // chase so a tap never restarts a jump or cuts a roll short.
 const playAge=now-(scene.starTap??-100)
 const lure=smooth(playAge/.46)*(1-smooth((playAge-.46)/.55))
 const playSide=scene.starSide||1
 const swing=smooth((playAge-.12)/.34)*(1-smooth((playAge-.46)/.39))
 const hits=[1.48,2.73,4.49,6.05,7.42,8.03,8.64,10.96]
 const elapsed=lure>.1?playAge-.46:q-hits.reduce((last,h)=>q>=h?h:last,-1)
 const swish=elapsed<0?0:1-smooth(elapsed/.38)
 // Keep the haunch grounded during the weight transfer. The crown follows
 // a wider arc than the hips, then rests on the sill beside them.
 const x=-16-48*(1-smooth(v))+46*smooth(u)-9*coil+3*coil*sin(33*q)
          -13*smooth((q-5.3)/.93)-33*smooth((q-8.81)/1.04)
 const y=-21+138*(1-v)-472*v*(1-v)-83*air
 const tilt=.54*entry+.15*right-.22*left+.23*coil-.52*lean+air*(.56*u-.21)
 const rot=blend(tilt,-1.58+.087*sin(7*q),down)
 const length=55-24*coil-19*land-15*lean+8*air+1.1*sin(t*2.3)
 const hx=x+length*sin(rot)+16*(1-down)+(scene.lean||0)*pet*4
 const hy=Math.min(-23+138*(1-v),y-length*cos(rot)-3*pet)
 const headAngle=blend(-.06+.22*sin(t*1.9)+.11*swing*playSide-.29*air+.24*lean+.17*shake*sin(32*q)+.13*pop+.22*pet*(scene.lean||1),-1.24+.21*sin(5*q),down)
 const lureX=blend(hx+38*playSide,hx+25+18*playSide,down)
 const lureY=blend(hy-8,hy-38,down)
 function spark(delay){
  const [a,b]=kittenStar(Math.max(0,q-delay))
  const z=playAge-delay
  const mix=smooth(z/.46)*(1-smooth((z-.46)/.55))
  return [blend(a,lureX,mix),blend(b,lureY,mix)-54*mix*(1-mix)]
 }
 const [sx,sy]=spark(0)
 const gaze=cos(headAngle)*(sx-hx)+sin(headAngle)*(sy-hy)
 const lookY=cos(headAngle)*(sy-hy)-sin(headAngle)*(sx-hx)
 const bodyAngle=Math.atan2(hx-x,y-hy)-.278
 const span=Math.hypot(hx-x,hy-y)/57
 const C=cos(bodyAngle),S=sin(bodyAngle)
 function torso(a,b){return [x+a*C-b*span*S,y+a*S+b*span*C]}
 const targets=scene.catTargets=[]
 function target(ax,ay,r){targets.push([ax,ay,r])}
 scene.cx=hx;scene.cy=hy;scene.star=[sx,sy]
 scene.starOnFace=Math.hypot(hx-sx,hy-sy)<21
 target(hx,hy-4,37);target(x,y,31);target((x+hx)/2,(y+hy)/2,29)
 oval(x,-1,35-15*air+15*down,2.5,'#2413295c')
 // The tip lags the base and curls up before a pounce.
 const flick=sin(t*2.35)+.32*sin(5*t)+coil*sin(20*t)
 const tx=blend(x-56+9*flick-9*pet,x+67+6*sin(5*t),down)
 const ty=Math.min(-6+138*(1-v),y+blend(-17+14*sin(t*2.15)-24*coil+38*air,-12+10*sin(t*7),down))
 const tail=new Path2D()
 tail.moveTo(x,y+5)
 tail.bezierCurveTo(x-40+70*down,y+22,x-78+146*down,y+22,tx,ty)
 ctx.save();ctx.lineCap='round'
 ctx.strokeStyle='#21152a';ctx.lineWidth=10.5;ctx.stroke(tail)
 ctx.translate(0,-3.4);ctx.strokeStyle='#80536a';ctx.lineWidth=1;ctx.stroke(tail);ctx.restore()
 oval(tx,ty,5.4,5.9,nightInk)
 hairline('M'+(tx-4)+' '+(ty-1)+' q1 -5 5 -4','#dda170',.8)
 target(tx,ty,16);target((x+tx)/2,y+12,19)

 // Mittens turn with each wrist. Pink pads appear when a paw opens.
 function mitten(ax,ay,angle,show,far){
  ctx.save();ctx.translate(ax,ay);ctx.rotate(angle)
  const fur=far?'#d4afa0':'#ffe5bf'
  oval(0,-1,5.15,5.9,fur)
  for(let i=-1;i<=1;i++)oval(i*(2.9+show*.7),2.1-Math.abs(i)*.78,2.46,2.9,fur)
  if(show>.08){
   ctx.globalAlpha*=show
   oval(0,-1.25,2.7,2,'#bb6766')
   for(let i=-1;i<=1;i++)oval(i*3.3,2.68-Math.abs(i)*.8,1.05,1.24,'#cc8075')
  }else hairline('M-1.55 4.7 L-1.6 2.7 M1.55 4.7 L1.6 2.7','#99685e',.61)
  ctx.restore();target(ax,ay,16)
 }
 // Hip, hock and hind toes fold on the way up and stretch on descent.
 function hind(k){
  const kick=.5+.5*sin(12*q+k*1.7)
  const ax=x+6+k*6+down*(12+9*k)-air*(32+4*k)
  const ay=y+16-air*(3+9*k)-down*(36+17*kick)
  segment(x,y,ax,ay,10,4.2,k>0?nightInk:'#342039')
  mitten(ax,ay,down*(pi+.24*k)+air*1.16,down,k>0)
 }
 hind(1)
 ctx.save();ctx.translate(x,y);ctx.rotate(bodyAngle);ctx.scale(1,span);ctx.translate(10,21)
 cut('M-25 -13 C-33 -33 -14 -44 -13 -60 Q-10 -86 12 -80 Q29 -66 23 -47 Q19 -29 8 -13 L4 -6 L-14 -3Z',wash(-25,-74,19,-8,'#58314a','#1b1424','#281627'))
 hairline('M-16 -47 L-14 -52','#edac76',.6)
 ctx.restore()
 oval(x,y,19,21,nightInk,down*1.5)
 ctx.save();ctx.translate(x,y);ctx.rotate(bodyAngle)
 hairline('M-15 -4 C-15 -24 12 -21 13 2 M-14 6 Q-8 12 -1 9','#75495b',.84)
 hairline('M-17 -7 Q-15 -15 -7 -18','#edac76',.6);ctx.restore()
 hind(-1)
 // Neck ruff follows the chest. The bell swings after every landing.
 ctx.save();ctx.translate(hx,hy);ctx.rotate(bodyAngle)
 cut('M-11 12 Q-10 23 -15 29 L-10 27 L-8 34 L-5 31 L2 43 L5 38 L9 41 Q18 31 17 20 L19 22 L17 10Z',wash(-8,16,6,39,'#c8a8a0','#ffebc4','#c9a8a1'))
 hairline('M-13 12 Q3 20 17 12','#a12437',4.4)
 hairline('M-12 13 Q0 19 16 13','#ed6040',1.05)
 ctx.translate(5,16);ctx.rotate(.11*sin(t*2)+.34*pet+.42*air-.46*land-.55*bodyAngle)
 circle(0,3.8,3.8,'#a66426');circle(0,3.5,3.26,'#f5bd49');circle(-1.2,2.5,1,'#fff2ae')
 hairline('M-3 5 L3 5 M0 5 L0 7','#80421c',.66)
 ctx.restore()
 function foreleg(k){
  const far=k>0
  const [a,b]=torso(15+11*k,-33-4*air)
  const coat=far?'#191323':'#332137'
  const high=pulse(7.02,7.42,7.84),back=pulse(7.54,8.03,8.45),tip=pulse(8.21,8.64,9.08)
  const bat=far?Math.max(right,back):Math.max(left,lean,high,tip)
  const jump=far?pulse(4.08,4.49,4.91):pulse(4.14,4.56,4.87)*.82
  const extra=k===playSide?swing:0
  const reach=Math.max(bat,jump)
  let px=x+23+12*k+entry*26+coil*6+air*15
  let py=y+16-entry*36-air*(26+6*k)
  px=blend(px,a+9*k+6*sin(10*q),down)
  py=blend(py,b-24+6*sin(q*11+k),down)
  // Aim at the meeting point, then finish the swipe as the star flies off.
  const hit=jump?4.49:far?(right?1.48:8.03):left?2.73:lean?6.05:high?7.42:8.64
  const [tx,ty]=kittenStar(hit)
  const follow=Math.tanh((q-hit)*5)
  px=blend(px,jump&&!far?hx-46:tx-2*k+follow*7*k,reach)
  py=blend(py,jump&&!far?hy-18:ty+4-12*follow,reach)
  px=blend(px,lureX,extra);py=blend(py,lureY+3,extra)
  // Limit the reach, keeping the elbow bent when the star slips away.
  const dx=px-a,dy=py-b,dist=Math.hypot(dx,dy)||1
  const length=Math.min(52,dist),nx=dx/dist,ny=dy/dist
  px=a+nx*length;py=b+ny*length
  const bend=Math.min(4+10*Math.max(reach,down,coil,land,extra),Math.sqrt(Math.max(0,26*26-length*length/4)))
  const ex=(a+px)*.5+k*Math.abs(ny)*bend,ey=Math.min(-8+138*(1-v),(b+py)*.5+Math.abs(nx)*bend)
  segment(a,b,ex,ey,7.1,5.1,coat)
  segment(ex,ey,px,py,5.1,4.15,coat)
  hairline('M'+(ex-2)+' '+ey+' L'+(ex+1)+' '+(ey-2),'#795168',.75)
  mitten(px,py,Math.atan2(py-ey,px-ex)-pi/2,Math.max(reach,down,extra),far)
  target(ex,ey,15)
 }
 foreleg(1);foreleg(-1)
 ctx.save();ctx.translate(hx,hy);ctx.rotate(headAngle)
 catFace(t,pet,voice,Math.tanh(gaze/40)*(1-pet),Math.tanh(lookY/55),pop*(1-lure))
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
}

// Convert touches from the screen to the same animated joints used for drawing.
function catPoint(scene,x,y){
 if(!scene?.catMap||scene.scene!==3)return
 const p=scene.catMap.transformPoint({x:x*d,y:y*d})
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
