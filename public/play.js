const el=id=>document.getElementById(id)
const tones=['#ffbd70','#c7deff','#ff9982','#ffe7b8','#9cf4db','#d0adff']
const screenID=Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join('')
let chosenColor,editionYear
const tint=e=>tones[e.color??(parseInt(e.key.slice(0,4),36)%tones.length)]
for(const [i,name] of ['Amber','Ice','Coral','Champagne','Jade','Lilac'].entries()){
 const b=document.createElement('button')
 b.setAttribute('aria-label',name);b.setAttribute('aria-pressed','false')
 b.style.setProperty('--tone',tones[i])
 b.onclick=()=>{
  chosenColor=chosenColor===i?undefined:i
  for(const [j,btn] of [...el('colors').children].entries())btn.setAttribute('aria-pressed',chosenColor===j)
 }
 el('colors').append(b)
}
let events=[],historyLights=[],started=false,solo=false,last=0,ready=false,online=false,progress=0,focus=1,press=null,localCount=0,remoteCount=0,poemTimer
const clock=()=>performance.now()/1000
const seen=new Set()
let audio=null,enabled=false
function noise(power){
 if(!enabled||!audio)return
 const a=audio,b=a.createBuffer(1,a.sampleRate*1.7,a.sampleRate)
 const data=b.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-4*i/a.sampleRate)
 const source=a.createBufferSource(),filter=a.createBiquadFilter(),gain=a.createGain()
 filter.frequency.value=400;filter.frequency.exponentialRampToValueAtTime(70,a.currentTime+1)
 gain.gain.value=.25+.22*power
 source.buffer=b;source.connect(filter).connect(gain).connect(a.destination);source.start()
}
const catSound=el('sound').cloneNode(true)
catSound.id='catSound'
catSound.setAttribute('aria-label','Cat sounds')
el('sound').after(catSound)
function setCatSound(on){
 catEnabled=on
 catSound.setAttribute('aria-pressed',String(on))
 if(!on)silenceCat()
}
setCatSound(true)
catSound.onclick=()=>setCatSound(!catEnabled)
el('pat').onclick=()=>{if(story?.scene===3)patCat(story,{x:0})}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silenceCat()})
el('sound').onclick=()=>{
 audio??=new AudioContext()
 audio.resume();enabled=!enabled;el('sound').setAttribute('aria-pressed',enabled)
 setCatSound(enabled)
 if(enabled)noise(.15)
}
function say(msg){
 clearTimeout(poemTimer)
 el('poem').textContent=msg
 el('poem').classList.add('show')
 poemTimer=setTimeout(()=>el('poem').classList.remove('show'),3700)
}
function toggleBefore(){
 solo=!solo
 el('before').setAttribute('aria-pressed',solo)
 el('before').textContent=solo?'Together':'Beginning'
 document.body.classList.toggle('play',!solo)
 el('hint').textContent=''
 el('save').hidden=solo;el('draw').hidden=solo
}
el('before').onclick=toggleBefore
el('about').onclick=()=>document.querySelector('dialog').showModal()
el('close').onclick=el('return').onclick=()=>document.querySelector('dialog').close()
el('leave').onclick=closeStory
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeStory()})
el('keepsake').onclick=()=>openGallery(false)
function arrive(e,kind){
 if(seen.has(e.key))return
 seen.add(e.key)
 const past=kind==='past', own=kind==='mine'
 if(past&&!started){historyLights.push(e);return}
 const birth=clock()
 let link=null
 if(!past){
  let nearest=Infinity
  for(let other of events){
   const dist=Math.hypot((other.x-e.x)*w,(other.y-e.y)*h)
   if(dist<nearest&&dist>10){nearest=dist;link={x:other.x,y:other.y}}
  }
 }
 events.push({...e,birth,link,past,own,tone:tint(e)})
 if(events.length>512)events.shift()
 if(past)return
 if(!started){
  started=true
  document.body.classList.add('play')
  el('actions').hidden=false
  // Let earlier visitors return individually, starting with the most recent.
  const previous=historyLights.slice(-511).reverse()
  const spacing=Math.max(.16,Math.min(1.5,42/previous.length))
  for(const [i,old] of previous.entries())
   events.unshift({...old,birth:birth+3.2+i*spacing,past:true,tone:'#ffd890'})
  historyLights=[]
 }
 if(own)localCount++
 else remoteCount++
 if(!drawing)el('hint').textContent=localCount+remoteCount===1?'Draw a shape. Lift to release.':''
 if(!solo)setTimeout(()=>noise(e.p),reduce?0:730)
}
function connection(ok){
 online=ok
 el('status').textContent=ok?'Connected. The latest 512 wishes and the last midnight edition keep positions, colors, drawings, brightness, pairing, random signal IDs and times.':'Offline. New lights are only visible on this screen.'
}
async function poll(){
 try{
  const res=await fetch('/lights?after='+last,{signal:AbortSignal.timeout(6000)})
  if(!res.ok)throw Error()
  const data=await res.json()
  for(const e of data.lights){
   last=Math.max(last,e.id)
   arrive(e,ready&&data.now-e.at<5000?'other':'past')
   if(ready)rememberMeeting(e,data.now)
  }
  if(data.edition && data.edition!==editionYear){
   editionYear=data.edition
   if(ready&&!drawing&&!solo){
    el('keepsake').classList.add('ready')
    if(started){say('Our midnight sky');openGallery(true)}
   }
  }
  ready=true;connection(true)
 }catch{connection(false)}
 setTimeout(poll,document.hidden?5000:850)
}
poll()
let drawing=false,strokes=[]
const dust=[]
function mode(on){
 shapeControls.hidden=true
 drawing=on;press=null;strokes=[];dust.length=0
 document.body.classList.toggle('drawing',on)
 el('actions').hidden=on
 el('tools').hidden=!on
 el('launch').disabled=true
 el('hint').textContent=on?'Draw your firework':''
}
el('draw').onclick=()=>mode(true)
el('cancel').onclick=()=>mode(false)
el('clear').onclick=()=>mode(true)
// Normalized pen strokes. Keep disconnected details separate for encode().
function surpriseShapes(){
 const curve=(fn,count=120)=>Array.from({length:count+1},(_,i)=>fn(tau*i/count))
 const ring=(x,y,r)=>curve(a=>[x+r*cos(a),y+r*sin(a)],48)
 const star=(x,y,r,n=5)=>Array.from({length:2*n+1},(_,i)=>{
  const a=i*pi/n-pi/2,s=i%2?r*.44:r
  return [x+s*cos(a),y+s*sin(a)]
 })
 const mirror=line=>line.map(([x,y])=>[-x,y])
 const wing=[[0,-.18],[.34,-.58],[.8,-.81],[1,-.74],[.98,-.38],[.81,-.09],[.48,.04],[.77,.18],[.8,.5],[.59,.78],[.33,.69],[0,.22]]
 const snow=[]
 for(let i=0;i<6;i++){
  const a=i*pi/3
  const point=(r,d)=>[r*sin(a)+d*cos(a),-r*cos(a)+d*sin(a)]
  snow.push([[0,0],point(1,0)],[point(.8,-.22),point(.56,0),point(.8,.22)])
 }
 return [
  [curve(a=>[sin(a)**3,(-13*cos(a)+5*cos(2*a)+2*cos(3*a)+cos(4*a))/16])],
  [star(0,0,1)],
  [curve(a=>[sin(a),.6*sin(2*a)])],
  [wing,mirror(wing),[[0,.44],[0,-.45]],[[.19,-.68],[0,-.42],[-.19,-.68]]],
  snow,
  [ring(0,0,.62),curve(a=>[cos(a),.21*sin(a)-.37*cos(a)])],
  [curve(a=>[(.08+.14*a)*cos(2.6*a),(.08+.14*a)*sin(2.6*a)])],
  [star(.47,-.32,.52),[[-.06,-.36],[-1,.12]],[[-.04,-.1],[-.91,.5]],[[.14,.08],[-.65,.83]]],
  [ring(0,0,1),ring(-.36,-.22,.08),ring(.36,-.22,.08),curve(a=>[.56*cos(a/2),.16+.4*sin(a/2)],40)],
  [[[0,-.93],[.68,-.19],[0,.64],[-.68,-.19],[0,-.93],[0,.64]], [[-.68,-.19],[.68,-.19]],curve(a=>[.18*sin(a),.64+.1*a],32)],
  [curve(a=>[.63-(a<pi?1.43:.73)*Math.abs(sin(a)),cos(a)]),star(.57,-.14,.29,4)],
  [curve(a=>{const r=.71+.28*cos(4*a);return [r*cos(a+.78),r*sin(a+.78)]}),[[0,.47],[.09,.89],[.3,1.1]]],
  [curve(a=>[cos(a)*.8,sin(a)]),[[-.18,.98],[.18,.98],[.26,1.36],[-.26,1.36],[-.18,.98]],curve(a=>[.35*cos(a),sin(a)])],
  ...Array.from({length:6},(_,i)=>[curve(a=>{const r=.71+.28*cos((3+i)*a);return [r*cos(a),r*sin(a)]},180)])
 ]
}
let surpriseDeck=[],previousSurprise=-1
function nextSurprise(cx,cy){
 const shapes=surpriseShapes()
 return placeShape(shapes[pickSurprise(shapes)],cx,cy)
}
function pickSurprise(shapes){
 if(!surpriseDeck.length){
  surpriseDeck=shapes.map((_,i)=>i)
  for(let i=surpriseDeck.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   const tmp=surpriseDeck[i];surpriseDeck[i]=surpriseDeck[j];surpriseDeck[j]=tmp
  }
  if(surpriseDeck.at(-1)===previousSurprise)surpriseDeck.reverse()
 }
 previousSurprise=surpriseDeck.pop()
 return previousSurprise
}
function placeShape(lines,cx,cy){
 const points=lines.flat()
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
 const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys)
 const scale=unit*.56/Math.max(right-left,bottom-top)
 return lines.map(line=>line.map(([x,y])=>[cx+(x-(left+right)/2)*scale,cy+(y-(top+bottom)/2)*scale]))
}
const shapeControls=document.createElement('div')
shapeControls.hidden=true
shapeControls.innerHTML=`
 <button aria-label="Previous shape" style="left:1vw">‹</button>
 <button aria-label="Next shape" style="right:1vw">›</button>`
el('tools').append(shapeControls)
let shapeIndex=0
function browseShape(step){
 const shapes=surpriseShapes()
 shapeIndex=(shapeIndex+step+shapes.length)%shapes.length
 strokes=placeShape(shapes[shapeIndex],w*.5,h*.4)
 shapeControls.hidden=false
 el('hint').textContent='Shape '+(shapeIndex+1)+' of '+shapes.length
 el('launch').disabled=false
}
Array.from(shapeControls.children).forEach((button,i)=>{
 button.style.cssText+=';position:fixed;top:40%;transform:translateY(-50%);font:32px Georgia,serif;background:#070b2266;border-radius:50%;text-shadow:0 0 10px #ffc580'
 button.onclick=()=>browseShape(i?1:-1)
})
el('surprise').onclick=()=>{
 shapeIndex=pickSurprise(surpriseShapes())
 browseShape(0)
}
el('launch').onclick=()=>{
 if(!strokes.length)return
 const [x,y]=strokes[0][0]
 submit(x/w,y/h,.91,strokes)
 mode(false)
}
function submit(x,y,p,lines){
 const key=Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('')
 const e={x,y,p,key,color:chosenColor,...encode(lines)}
 arrive(e,'mine')
 fetch('/lights',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...e,screen:screenID})}).then(r=>{
  if(!r.ok)throw Error()
 }).catch(()=>{connection(false);say('This wish stays on your screen.')})
}
function send(){
 if(!press)return
 const {line,x,y,time}=press
 press=null
 if(drawing){
  strokes.push(line);el('launch').disabled=false
 }else{
  const tap=clock()-time<.55&&line.every(([a,b])=>Math.hypot(a-line[0][0],b-line[0][1])<11)
  if(tap&&discover(...line[0]))return
  if(tap&&Math.random()<.30)return submit(x,y,.91,nextSurprise(x*w,y*h))
  submit(x,y,Math.min(1,.24+(clock()-time)*.65),[line])
 }
}
function begin(x,y){
 if(!w||press)return
 if(story){
  const point=catPoint(story,x,y)
  if(point){story.petting=true;patCat(story,point)}
  else closeStory()
  return
 }
 if(solo){toggleBefore();return}
 press={x:x/w,y:y/h,time:clock(),line:[[x,y]]}
}
// Avoid a synthetic click on controls that appear under a released finger.
canvas.addEventListener("touchstart",e=>e.preventDefault(),{passive:false})
canvas.onpointerdown=e=>{
 if(!e.isPrimary)return
 canvas.setPointerCapture(e.pointerId);begin(e.clientX,e.clientY)
}
canvas.onpointermove=e=>{
 if(story?.petting&&e.isPrimary){
  const point=catPoint(story,e.clientX,e.clientY)
  if(point)patCat(story,point)
  return
 }
 if(!press||!e.isPrimary)return
 const x=clamp(e.clientX/w),y=clamp(e.clientY/h)
 const [lx,ly]=press.line.at(-1)
 if(Math.hypot(x*w-lx,y*h-ly)<2)return
 if(press.line.length<3000)press.line.push([x*w,y*h])
 const count=Math.min(45,Math.ceil(Math.hypot((x-press.x)*w,(y-press.y)*h)/2))
 for(let i=0;i<count;i++)dust.push([w*(press.x+(x-press.x)*i/count),h*(press.y+(y-press.y)*i/count),clock(),Math.random()*tau])
 press.x=x;press.y=y
 if(dust.length>600)dust.splice(0,dust.length-600)
}
canvas.onpointerup=e=>{if(e.isPrimary){if(story)story.petting=false;send()}}
canvas.onpointercancel=()=>{if(story)story.petting=false;press=null}
canvas.onkeydown=e=>{if(!e.repeat&&e.code==='Space'){e.preventDefault();begin(w*.5,h*.5)}}
canvas.onkeyup=e=>{if(e.code==='Space')send()}
function sketch(line){
 ctx.save();ctx.shadowBlur=6;ctx.shadowColor='#ffae45'
 ctx.strokeStyle=tones[chosenColor]||'#ffd194';ctx.lineWidth=1.6;ctx.lineCap='round';ctx.lineJoin='round'
 ctx.beginPath()
 for(let i=0;i<line.length;i++){
  const [x,y]=line[i]
  ctx.lineTo(x,y)
  if(i%3===0)pin(ctx,x,y,2.5,'#fff9cf')
 }
 ctx.stroke();ctx.restore()
}
function explosion(e,t){
 const x=e.x*w,y=e.y*h,R=unit*(.24+e.p*.29)
 if(t<0)return
 if(!reduce&&t<.76){
  const [sx,sy]=e.own?rooftop:[x*.32+w*.51,h*.75]
  for(let j=0;j<42;j++){
   const u=t/.76-j*.008
   if(u<0)break
   const a=1-(1-u)**1.45
   const X=sx+(x-sx)*a+sin(u*pi)*unit*.09+sin(j*53)*j*.1
   const Y=sy+(y-sy)*a-sin(u*pi)*unit*.13+cos(j*35)*j*.09
   if(!j)gleam(ctx,X,Y,13,e.tone,1)
   else pin(ctx,X,Y,2.3-j*.045,'#ffe6a6',(1-j/42)**1.7)
  }
  return
 }
 const age=t=reduce&&!e.auto?4:t-.76
 if(e.shape){
  if(!reduce||e.auto||clock()-e.birth<3.5)traceBurst(e,reduce?1:age)
 }else if(!e.past&&age<3.4){
  ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter'
  haze(ctx,0,0,R,e.tone,.54*Math.exp(-3*t))
  seed=parseInt(e.key.slice(0,6),36)%2147483646+1
  for(let i=0;i<85;i++){
   const a=i*2.4+.18*random(),r=R*(.35+.64*random())
   const vx=r*cos(a),vy=r*(.76*sin(a)-.29)
   const drag=2+random()*1.55,gravity=R*(.14+.13*random())
   const u=age-.12*random(),life=1.22+1.93*random(),size=.6+random()**3*2.5
   if(u<0||u>life)continue
   const opacity=Math.min(1,(life-u)*1.32)*Math.exp(-u*.46)
   const color=i%4?e.tone:'#ffdc9a'
   let px,py
   for(let j=0;j<11;j++){
    const v=u-j*.053
    if(v<0)break
    const d=1-Math.exp(-v*drag)
    const X=vx*d+v*3,Y=vy*d+gravity*v*v
    ctx.globalAlpha=opacity*(1-j/11)**1.55
    if(!j)pin(ctx,X,Y,size+.6,'#fff7db',opacity)
    else{
     ctx.strokeStyle=color;ctx.lineCap="round";ctx.lineWidth=size*(1-j/12)
     ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(X,Y);ctx.stroke()
     if(!(j%2))pin(ctx,X+sin(i+j)*3,Y+j*1.22,1.4,'#ffedbc',ctx.globalAlpha)
    }
    px=X;py=Y
   }
  }
  ctx.restore()
 }
 if(e.auto)return
 // Keep the burst bright, then let its star recede into the painting.
 const settle=reduce?1:smooth((age-2.2)/3.8)
 const size=blend(10+sin(age*2)*2,2.5+.65*cos(x+y),settle)
 gleam(ctx,x,y,size,e.tone,Math.min(1,t*1.6)*(1-.65*settle))
 if(e.link&&age>0&&age<4.5&&!reduce){
  const a=e.link.x*w,b=e.link.y*h
  for(let j=0;j<148;j++){
   const v=j/148,lit=clamp(1-Math.abs(v-age*.32)*3)
   if(lit>0)pin(ctx,a+(x-a)*v+2*cos(j*7),b+(y-b)*v-unit*.115*sin(v*pi)+sin(j*3)*4,1.4,'#ffdb91',lit)
  }
 }
}
function wishStar(){return [w*.52,h*.365]}
function heart(t){
 const [x,y]=wishStar(),r=unit*.09
 const pulse=.7+.29*cos(t*2.1)
 gleam(ctx,x,y,11+pulse*10,'#ffb85c',pulse)
 for(let i=0;i<64;i++){
  const a=t*.27+i*2.4,dist=r*(.1+.9*(i/64)**2)
  pin(ctx,x+cos(a)*dist,y+sin(a)*dist*.75,1.3,'#fbd59a',(.5+.47*sin(i+t*1.7))*(1-i/64))
 }
}
// Each star warms up separately. Older lights add a faint background
// without exhausting the range available to the people playing now.
function skyLevel(now){
 let fresh=0,previous=0
 for(const e of events){
  const contribution=reduce?1:smooth((now-e.birth-(e.past?0:.65))/(e.past?4.6:1.85))
  if(e.past)previous+=contribution
  else fresh+=contribution
 }
 const count=fresh+4*previous/(26+previous)
 // Reveal the rooftops with the first burst, then light the town through midnight.
 return .36*smooth(Math.min(1,count))+.64*(-Math.expm1(-count/5.5))
}
let previousFrame=0
function paint(now){
 const time=reduce?0:now
 const dt=Math.min(.1,Math.max(0,now-previousFrame))
 previousFrame=now
 const target=skyLevel(now)
 // A flurry of taps should unfold as a slow dawn, even on slow screens.
 progress=reduce?target:progress+Math.min(.245*dt,(target-progress)*(1-Math.exp(-dt*2)))
 focus=reduce?Number(!solo):focus+((solo?0:1)-focus)*(1-Math.exp(-dt*1.85))
 // Once a painting covers the sky, spend the frame on its animation.
 if(story&&(reduce||now-story.birth>=.64)){tinyStory(now);return}
 world(now,events,progress,focus)
 windowSignals(time)
 audience(now)
 companions(time)
 finale(now)
 if(!started||solo)heart(time)
 if(!solo)for(const e of events.slice(-24))filament(e,reduce?10:now-e.birth-.8)
 if(!solo)for(const e of events){
  if(e.past){
   const a=reduce?1:smooth((now-e.birth)/2.5)
   if(a>0){
    const phase=parseInt(e.key.slice(0,4),36)%97
    const glow=a*(.24+.065*sin(time*.74+phase))
    if(phase%6===0)gleam(ctx,e.x*w,e.y*h,2.1,e.tone,glow)
    else pin(ctx,e.x*w,e.y*h,1.15,e.tone,glow)
   }
  }else explosion(e,reduce?4:now-e.birth)
 }
 if(!solo&&!drawing)duet(now)
 if(story){tinyStory(now);return}
 if(departing){if(now-departing.exit<.35)tinyStory(now,departing);else departing=null}
 if(drawing){
  ctx.fillStyle=wash(0,h*.4,0,h*.74,'#02071888','#02071840','#0207180c');ctx.fillRect(0,0,w,h)
  for(const line of strokes)sketch(line)
 }
 if(press)sketch(press.line)
 if(!reduce)for(const [x,y,b,a] of dust){
  const u=(now-b)/2
  if(u<1)pin(ctx,x+u*22*sin(a),y+u*23*cos(a)+33*u*u,1.8+cos(a),'#ffd481',(1-u)**2)
 }
 if(press)gleam(ctx,press.x*w,press.y*h,10+17*Math.min(1,now-press.time),'#ffb272',1)
}
let lastFrame=-100
function frame(t){
 if(ground&&t-lastFrame>30){paint(t/1000);lastFrame=t}
 requestAnimationFrame(frame)
}
el('save').onclick=()=>{
 const a=document.createElement('a')
 a.download='We-Are-Here.png';a.href=canvas.toDataURL();a.click()
}
window.addEventListener('resize',build)
build();requestAnimationFrame(frame)
