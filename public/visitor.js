// Ink, moonlight and green glass. Everything from the ears to the bell
// moves around the same pivot so the visitor can lean into a touch.
function catEye(side,open,gaze){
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
  oval(x,-.9,1.6,4.7,'#0b1322',.02)
  circle(x-side*1.5,-2.35,1.02,'#fffcd9')
  circle(x+side*2.4,1.66,.48,'#deffa0')
  ctx.restore()
  hairline('M-5.8 .5 Q.1 '+(-9.5*open)+' 6.8 '+(-3.9*open),'#0d0c1b',.95)
 }else{
  hairline(line,'#0b0917',1.65)
  hairline('M-5 .9 Q0 2.7 5 -.6','#ab7868',.56)
 }
 ctx.restore()
}
function catFace(t,pet,voice,gaze){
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
  catEye(k,1-smooth(Math.max(shut,pet*1.09)),gaze)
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
function visitor(t,scene){
 const v=clamp((t-.35)/.68),land=smooth((t-.97)/.26)
 const spring=sin(pi*v),press=sin(land*pi)
 const age=clock()-(scene.lastPat??-100)
 const call=clock()-(scene.call??-100)
 const pet=reduce?0:smooth((clock()-(scene.petStart??-100))/.19)*(1-smooth((age-.49)/.84))
 const voice=reduce?0:smooth((call-.05)/.16)*(1-smooth((call-.42)/.48))
 const x=-64+58*smooth(v),y=138*(1-v)-118*4*v*(1-v)+11*press
 const mothX=43+21*cos(t*1.55),mothY=-130+22*sin(t*2.1)
 const tip=-67+13*sin(t*2.2)-8*pet
 scene.cx=x;scene.cy=y
 ctx.save();ctx.translate(x,y);ctx.rotate(.68*spring)
 const tail=land*(8+10*sin(t*1.71))+spring*85-16*pet
 const p=new Path2D()
 p.moveTo(-6,-9);p.bezierCurveTo(-45,0,-82,-3,tip,-42+tail)
 ctx.strokeStyle='#24182c';ctx.lineWidth=11;ctx.stroke(p)
 ctx.save();ctx.translate(0,-3.6);ctx.strokeStyle='#644156';ctx.lineWidth=1.05;ctx.stroke(p);ctx.restore()
 oval(tip,-42+tail,5.3,6.3,nightInk)
 hairline('M'+(tip-4)+' '+(tail-43)+' q1 -5 5 -4','#dda170',.84)
 const breath=.8*sin(t*2.3)+pet*1.9
 // The far forepaw sits in shadow. Cream socks stay anchored to the sill.
 function paw(k){
  const px=15+11*k+29*spring,py=-5-50*spring*(1-v)
  segment(13+6*k,-53,px,py,6.6,4.2,k>0?'#191323':'#302035')
  ctx.save();ctx.translate(px,py)
  cut('M-4 -6 Q0 -3 4 -7 L4 0 Q12 1 9 5 H-4Z',k>0?'#c19c90':'#ffe2bb')
  hairline('M3 5 L3 3 M6 5 L6 3','#8d665b',.64)
  ctx.restore()
 }
 paw(1)
 cut('M-24 -6 C-33 -33 -14 -44 -13 -60 Q-10 -86 12 -80 Q29 -66 23 -47 Q19 -29 8 -13 L6 -1 L-14 0Z',wash(-25,-74,19,-8,'#58314a','#1b1424','#281627'))
 oval(-10,-21,19,21,nightInk)
 hairline('M-25 -25 C-25 -45 2 -42 3 -19 M-24 -15 Q-18 -9 -11 -12','#75495b',.84)
 hairline('M-27 -28 Q-25 -36 -17 -39 M-16 -47 L-14 -52','#edac76',.6)
 paw(-1)
 ctx.translate(6,-76-breath)
 cut('M-11 12 Q-10 23 -15 29 L-10 27 L-8 34 L-5 31 L2 43 L5 38 L9 41 Q18 31 17 20 L19 22 L17 10Z',wash(-8,16,6,39,'#c8a8a0','#ffebc4','#c9a8a1'))
 hairline('M-13 12 Q3 20 17 12','#a12437',4.4)
 hairline('M-12 13 Q0 19 16 13','#ed6040',1.05)
 ctx.save();ctx.translate(5,16);ctx.rotate(.08*sin(t*2)+.34*pet)
 circle(0,3.8,3.8,'#a66426');circle(0,3.5,3.26,'#f5bd49');circle(-1.2,2.5,1,'#fff2ae')
 hairline('M-3 5 L3 5 M0 5 L0 7','#80421c',.66)
 ctx.restore()
 ctx.translate((scene.lean||0)*pet*5,-3*pet)
 ctx.rotate(-.06+.155*cos(t*1.55)-.34*spring+.23*pet*(scene.lean||1))
 catFace(t,pet,voice,.61+.31*cos(t*1.55)-.69*pet)
 ctx.restore()
 gleam(ctx,mothX,mothY,7+2*cos(4*t),'#ffb65c',1)
 for(let i=1;i<18;i++)circle(43+21*cos((t-i*.035)*1.55),-130+22*sin((t-i*.035)*2.1),1.4-i*.072,'#fff9d5')
}

// Hit testing uses the inverse of the same transform as the painted sill.
// Leave a little space around the whiskers and the moving tail for fingers.
function catPoint(scene,x,y){
 if(!scene?.catMap||scene.scene!==3)return
 const p=scene.catMap.transformPoint({x:x*d,y:y*d})
 const {cx,cy}=scene
 const a=p.x-cx,b=p.y-cy
 if((a/40)**2+((b+55)/64)**2<1 ||
    (a/46)**2+((b+23)/36)**2<1 ||
    ((a+54)/39)**2+((b+20)/34)**2<1)return p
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
 if(now-(scene.lastPat??-100)<.32)return
 const meow=now-(scene.call??-100)>1.38
 if(meow)scene.call=now
 if(now-(scene.lastPat??-100)>.6){
  scene.petStart=now;scene.lean=point.x<0?-1:1
 }
 scene.lastPat=now
 petSounds(scene,meow)
}
