// The fox and windows share the sky's touch surface. Only a short tap
// opens a scene, so a drawing can still cross any roof or window.
let departing=null,foxTaps=0,foxStart=-100,roseAt=-100,story=null,lastStory=-1
const stories=['A dance for one','Midnight Kiss','A little closer to the stars','A visitor at the sill']
const lit=i=>started && progress>.235+.14*i+.048
let foxClip,foxCall,lastYip=-1
async function foxYip(){
 if(!enabled||!audio||clock()-lastYip<.18)return
 lastYip=clock()
 const tap=lastYip
 try{
  const ready=audio.resume()
  foxClip??=audio.decodeAudioData(Uint8Array.from(atob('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kZYuqfXLxg+7cknaC38HGfEoSvEcpV5JzMeXxRWoVdG7v5loqRTNwDN7tMgc0qMYii8e3Rq2g2DNYx+pe1l7lWhQ2MBqUH3Rp4YjnBjV36qzMxB0jt1rs9ViOmzoKg6hLdAuuS4tarebUIsqPk1j8Yg9lVNVbZERVShyKSIhRWx8Glc0vxUAR0nHCSr/84TE8iqcIhQQ2wwVyaSkLguSP7lHFseajpJ4XS5hArqfCZpvtE2WQchztSTQhqrTi3NmDnMrKVVGppbp8nadiJckjz4zyx2rs6pRRKglLp7ZpLouSrE6UkNM+lFGuWRNhjDsSLSwduoLNkalJLzrGllxuBkUFrpysUkcwWQqBCTJxkDGDQA6AGn158SLsZPPurGmMT66PKmjK2y0b0o5F3I1EopI0r5hC58FbMllXjvOP3Ks0vmgol6N23SNmun/84TE+i4UKggI2kydMU0Jolupe78yZRdo1HEfKMHOh6sijOUdU2Ye5HOegkuaOJSWRnUSj6rHVNphL3aqo40hXdRry5WyVXg5UosxVHUWjSOJc2dhtO3GCnbNLjpPXOis7EirXI0JOFAxowuTDnoxAlWwaYnioSrCRZrVOCwGMBgbUOX0vBui61YldOpMxRKvDwRTRNCO5y6hhS4YiSkVn+NlMrr7auKDpuzZtGvXLOWRvqF0H+HyUyCgscgjMiv/84TE9CvcOfzK4wwYwXeYLH04lFEgZCaCrOcXi4gpJQs8sg2d5gaNTMKSzTBCZ1gZaFjWaBkHQkd2VUQ07uMNiRyanQSo3JMtaGpoUUdMyWe9GNtUBNsdMHU7N0PORCXdhCY+Bw7ZyAw46aJSbol3FheByiQdJYgNalsKn8VY4s5OxjHGFTZwAppawSGeVlyGLgMLcdoL3AApAKkgniABkyEEHheOsIismTI5GY+mXLqCCFwZDqOSdhUmSDsOKB7/84TE9y9EJeQA6xB9jxQclJwlBMalgKYuFkcNjmqrEnBk7USNOA0Ewk2Hi80izacuEiJR9ouicWgS7abjVrWlLGxqiRulWRaW2mS9P+ctJzrw1SXmNbTZlmdRLTUWLtGuztpQSVbbJqiRS5aqfm0cl6ok5hE0jnp0X2W060fJaMo+a1mqqltKSOxlcDDSokkqTEFNRVmaZC4GhQGKTaA/7wNjbC8D7w5C4S7zguk9T7w5Iww4JBhIGQWjRpTw2y3/84TE7S9L8eAAywx5qiQKKFCyCakiJxpZiZGrWRyP8pLDI1DBQYRyNWChgToZHf/8yZbHIyNZHIyZWB1DI///yZWjoZMoYKDRyMmshkf///k1sMjJlBAnQyP////nmTLJUMjVgdEqsf/+loiLJSsQcsVo1UxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TE3iRriYACwYbRVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU='),c=>c.charCodeAt(0)).buffer)
  const [buffer]=await Promise.all([foxClip,ready])
  if(!enabled||tap!==lastYip||document.hidden||story)return
  const source=audio.createBufferSource(),volume=audio.createGain()
  source.buffer=buffer
  source.playbackRate.value=.96+Math.random()*.09
  volume.gain.value=.6
  source.connect(volume).connect(audio.destination)
  if(foxCall)foxCall.stop()
  foxCall=source
  source.onended=()=>{if(foxCall===source)foxCall=null}
  source.start()
 }catch{foxClip=null}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)foxCall?.stop()})
document.getElementById('sound').addEventListener('click',()=>{if(enabled)foxCall?.stop()})
function discover(x,y){
 const s=stage.size
 if(Math.hypot(x-stage.x+(56-foxStep)*s,y-stage.y+44*s)<Math.max(27,61*s)){
  foxYip()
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
    const color=a.tone===b.tone&&k?'#c4efff':e.tone
    clapSparks(center,sign,color,age)
   }
  }
 }
}

// One palm, mirrored at the point of contact. Sample each contour by length.
const clapOutline=(()=>{
 const dots=[]
 // Cubic contours for three soft fingers, a thumb and a rolled cuff.
 function contour(x,y,curves){
  let gap=0
  for(const [a,b,c,d,u,v] of curves){
   let px=x,py=y
   for(let j=1;j<=24;j++){
    const t=j/24,r=1-t
    const X=r**3*x+3*r*r*t*a+3*r*t*t*c+t**3*u
    const Y=r**3*y+3*r*r*t*b+3*r*t*t*d+t**3*v
    const len=Math.hypot(X-px,Y-py)
    while(gap<len){
     dots.push([px+(X-px)*gap/len,py+(Y-py)*gap/len])
     gap+=2.25+.38*Math.sin(dots.length*2.37)
    }
    gap-=len
    px=X;py=Y
   }
   x=u;y=v
  }
 }
 contour(15,27,[
  [13,21,0,20,0,1],[0,-8,0,-19,0,-27],
  [0,-38,12,-38,12,-27],[12,-21,11,-10,13,-11],
  [15,-12,13,-31,15,-37],[17,-46,29,-44,28,-33],
  [27,-23,23,-11,25,-10],[27,-9,30,-26,34,-29],
  [40,-34,47,-28,44,-20],[41,-12,35,-2,37,1],
  [39,4,46,-10,53,-7],[62,-3,56,6,48,12],
  [43,16,40,23,37,25]])
 contour(12,27,[
  [19,28,32,23,38,23],[46,23,48,33,41,36],
  [36,39,22,43,14,41],[6,40,5,29,12,27]])
 contour(37,1,[[31,2,26,7,27,13]])
 contour(9,1,[[12,4,17,4,20,2]])
 return dots
})()
function clapSparks([cx,cy],side,color,t){
 const size=Math.min(unit/244,cx/78,(w-cx)/78,cy/72)
 const open=1-smooth(clamp((t-.57)/.48))+.62*smooth(clamp((t-1.15)/.54))
 const angle=.22*open,spread=1-Math.exp(-7*t)
 ctx.save()
 ctx.translate(cx,cy)
 ctx.globalCompositeOperation='lighter'
 for(let i=0;i<clapOutline.length;i++){
  const [x,y]=clapOutline[i],phase=i*17.9
  const fall=Math.max(0,t-1.85)**2
  const X=side*size*((x*cos(angle)-(y-25)*sin(angle)+9*open)*spread+fall*6*sin(phase))
  const Y=size*((25+x*sin(angle)+(y-25)*cos(angle))*spread+fall*(19+7*cos(phase)))
  const glow=clamp(t*6)*clamp((3.15+.3*sin(phase)-t)/.95)*(.74+.26*cos(phase+t*(7+2*sin(i))))
  pin(ctx,X,Y,Math.max(.95,size*(.92+.21*sin(i*4.7))),i%6?color:'#fff7de',glow)
  if(i%10===0)haze(ctx,X,Y,4*size,color,.3*glow)
 }
 const hit=t-1.05
 if(hit>=0&&hit<.8){
  const light=(1-hit/.8)**2
  if(side===1)gleam(ctx,0,-16*size,22*size,'#fff3ae',light)
  for(let i=0;i<18;i++){
   const a=.16+i*.146,r=size*(9+hit*(52+31*sin(13*i)))
   pin(ctx,side*r*sin(a),-16*size-r*cos(a)+hit*hit*18*size,2.3,i%2?color:'#ffe493',light)
  }
 }
 ctx.restore()
}
