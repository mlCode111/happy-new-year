// The fox and windows share the sky's touch surface. Only a short tap
// opens a scene, so a drawing can still cross any roof or window.
let departing=null,foxTaps=0,foxStart=-100,roseAt=-100,story=null,lastStory=-1
const stories=['A dance for one','A midnight embrace','A little closer to the stars','A visitor at the sill']
const lit=i=>started && progress>.235+.14*i+.048
function discover(x,y){
 const s=stage.size
 if(Math.hypot(x-stage.x+(56-foxStep)*s,y-stage.y+44*s)<Math.max(27,61*s)){
  if(!reduce&&clock()-foxStart<foxDuration)queuedFox=true
  else startPounce()
  return true
 }
 const i=windows.findIndex(([a,b],i)=>lit(i)&&Math.abs(x-a)<Math.max(23,unit*.054)&&Math.abs(y-b)<Math.max(22,unit*.05))
 if(i<0)return false
 const scene=lastStory===i?3:i
 lastStory=scene
 story={scene,i,birth:clock()}
 document.body.classList.add('story')
 document.body.classList.toggle('visiting',scene===3)
 el('sceneName').textContent=stories[scene]
 el(scene===3?'pat':'leave').focus({preventScroll:true})
 return true
}
function closeStory(){
 if(!story)return
 if(!reduce)departing={...story,exit:clock()}
 story=null
 silenceCat()
 document.body.classList.remove('story','visiting')
 canvas.focus({preventScroll:true})
}
function playFox(t,look,aim){
 const age=clock()-foxStart,chase=foxTaps%2===0
 if(queuedFox&&age>=foxDuration){
  queuedFox=false
  startPounce()
 }
 ctx.save();ctx.translate(foxStep,wide?0:foxStep*.08)
 if(reduce||age>=foxDuration||age<0)seatedFox(t,look,wide,aim)
 else pounce(t,look,age,chase,aim)
 ctx.restore()
 const bloom=clock()-roseAt
 if(bloom>=0&&bloom<10){
  const bud=reduce?1:smooth(bloom/.6)*(1-smooth((bloom-8)/2))
  ctx.save();ctx.translate(312,678);ctx.scale(.84*bud,.84*bud)
  oval(0,0,14,2,'#0f132280')
  cut('M-10 -12 L10 -12 L7 0 H-7Z',wash(-10,0,10,0,'#873e32','#dc8150','#a34b34'),'#432432',1.3)
  cut('M-12 -15 H12 V-10 H-12Z','#edaa69','#572a23',1.3)
  ctx.translate(0,-14)
  stroke([[0,0],[-3,-19],[0,-35]],'#45613a',3.8)
  cut('M-2 -13 Q-18 -9 -16 -23 Q-4 -24 -2 -13 M-2 -20 Q2 -33 14 -29 Q13 -14 -2 -20','#709f56','#29492d')
  haze(ctx,0,-39,35,'#ffa858',.54)
  cut('M0 -33 Q-11 -36 -12 -49 L-7 -47 Q-5 -57 6 -51 L12 -52 Q13 -35 0 -33','#d82f40','#682134',1.5)
  cut('M-11 -49 Q0 -48 5 -42 Q1 -46 11 -51 Q6 -32 -11 -49','#ff8173')
  gleam(ctx,6,-53,4,'#fff2cd',.8+.2*sin(t*3))
  ctx.restore()
 }
}
function windowSignals(t){
 if(solo||drawing||story)return
 for(const [i,[x,y]] of windows.entries()){
  if(!lit(i))continue
  const a=.5+.5*cos(t*2+i*2)
  haze(ctx,x,y,unit*.1,'#ffaf46',.16+.19*a)
  gleam(ctx,x+unit*.026,y-unit*.032,3+3*a,'#ffb349',a*.88)
 }
}
// The server pairs two distinct live screens once. Both screens use
// the timestamp of the later star to run the same two-colour flight.
let meetings=[]
const paired=new Set()
function rememberMeeting(e,serverNow){
 if(!e.match||paired.has(e.key)||serverNow-e.at>4000)return
 const a=events.find(v=>v.key===e.match),b=events.find(v=>v.key===e.key)
 if(!a||!b)return
 paired.add(e.key)
 const birth=clock()+1.3-(serverNow-e.at)/1000
 meetings.push({a,b,birth,x:.24+.26*(a.x+b.x),y:.17+.104*(a.y+b.y)})
 if(enabled)setTimeout(()=>{if(!solo)noise(.8)},Math.max(0,(birth+1.85-clock())*1000))
}
function duet(now){
 meetings=meetings.filter(m=>now-m.birth<5.7)
 for(const {a,b,birth,x,y} of meetings){
  const t=now-birth
  if(t<0)continue
  const center=[x*w,y*h]
  for(const [k,e] of [a,b].entries()){
   const sign=k?1:-1
   if(t<2.4&&!reduce){
    for(let j=0;j<62;j++){
     const u=(t-.009*j)/1.85
     if(u<0||u>1)continue
     const f=smooth(u),arc=unit*.235*sin(pi*u)*sign
     const X=blend(e.x*w,center[0],f)+arc*cos(3*pi*u)
     const Y=blend(e.y*h,center[1],f)+arc*.52*sin(3*pi*u)
     if(j===0)gleam(ctx,X,Y,14,e.tone,1)
     else pin(ctx,X+sin(j*43)*j*.055,Y+cos(j*9)*j*.055,4-j*.057,e.tone,1-j/62)
    }
   }
   if(t>=1.85||reduce){
    const age=reduce?1.1:t-1.85
    if(age>3.5)continue
    const shell={...e,x,y,p:.65,shape:null,auto:true,tone:a.tone===b.tone&&k?'#c4efff':e.tone}
    ctx.save();ctx.translate(center[0],center[1])
    ctx.rotate(sign*.3);ctx.scale(.73,.86)
    ctx.translate(-center[0]+sign*unit*.075,-center[1])
    explosion(shell,.76+age)
    ctx.restore()
    if(age<2){
     for(let j=0;j<140;j++){
      const v=pi*j/139, r=unit*.011*(1-Math.exp(-age*5))
      const X=center[0]+sign*r*16*sin(v)**3
      const Y=center[1]-r*(13*cos(v)-5*cos(2*v)-2*cos(3*v)-cos(4*v))
      pin(ctx,X+1.5*sin(j),Y+1.5*cos(3*j),2.2,e.tone,clamp(2-age))
      if(j%15===0)gleam(ctx,X,Y,4,e.tone,clamp(2-age))
     }
    }
   }
  }
 }
}
