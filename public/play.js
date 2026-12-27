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
// Each miniature is drawn on a 100-unit square. Q marks a quadratic bend.
const wishPrints=[
 ['Whale of stars','4 52 Q 12 22 50 39 Q 73 53 78 36 Q 69 29 70 18 Q 83 19 85 29 Q 90 19 99 21 Q 98 35 87 39 Q 80 78 41 78 Q 10 78 4 52','6 56 Q 19 63 27 55','37 63 Q 50 88 62 67','22 31 Q 19 14 7 20','26 30 Q 30 9 43 14','52 13 56 4 60 13 69 17 60 21 56 30 52 21 43 17 52 13'],
 ['Moon cradle','63 3 Q -10 26 25 79 Q 60 120 96 57 Q 57 85 40 47 Q 32 20 63 3','67 18 71 32 84 36 71 40 67 54 63 40 50 36 63 32 67 18'],
 ['Paper crane','2 41 22 25 40 53 34 4 64 48 99 29 60 72 45 92 42 70 20 35 2 41','40 53 60 72 34 4','42 70 40 53'],
 ['A heart takes flight','50 86 Q -3 48 30 33 Q 42 28 50 42 Q 58 28 70 33 Q 103 48 50 86','24 39 1 16 Q 2 55 29 68','76 39 99 16 Q 98 55 71 68','6 42 20 50','94 42 80 50'],
 ['Midnight jellyfish','7 46 Q 14 4 52 4 Q 91 4 93 46','7 46 Q 21 60 35 46 Q 50 60 65 46 Q 80 60 93 46','24 53 Q 5 66 25 84','43 53 Q 62 69 36 96','61 53 Q 43 69 68 88','80 53 Q 94 63 79 76'],
 ['A door in the sky','20 96 20 31 Q 20 -8 55 5 Q 80 10 80 31 80 71 55 71 55 87 20 96 20 31 55 19 55 71','80 71 94 71 94 83 81 83 81 95 64 95','43 55 46 55'],
 ['Fox of the north','7 5 40 29 60 29 93 5 86 50 98 60 50 94 2 60 14 50 7 5','14 50 Q 39 50 50 87 Q 61 50 86 50','26 42 36 46','74 42 64 46'],
 ['Message in a bottle','52 21 65 8 90 33 77 46 71 40 62 49 Q 70 59 59 70 33 96 Q 20 98 4 71 38 37 Q 46 29 53 39 61 30 52 21','23 65 45 43 59 57 37 79 23 65 44 64 45 43'],
 ['The sky gardener','51 97 Q 42 64 54 34','47 76 Q 15 84 7 48 Q 40 44 47 76','49 61 Q 64 35 94 42 Q 83 69 49 61','54 34 34 22 48 20 54 3 60 20 75 22 54 34'],
 ['Saturn’s swing','25 26 Q 25 -6 50 3 Q 75 3 75 26 Q 75 49 50 49 Q 25 49 25 26','25 22 Q -28 48 50 34 Q 128 14 75 17','35 46 35 90 65 90 65 46','27 90 73 90'],
 ['The listening sea','2 83 Q 50 87 41 54 Q 33 32 19 55 Q 23 3 69 23 Q 93 37 98 83 2 83','55 41 Q 76 61 48 83','72 39 Q 87 59 76 82','13 28 21 16 32 13'],
 ['A pocket of time','13 5 87 5 Q 86 35 58 50 Q 86 65 87 95 13 95 Q 14 65 42 50 Q 14 35 13 5','20 26 80 26','21 93 50 71 79 93','50 48 50 57','50 63 50 65'],
 ['The flying house','28 66 50 46 72 66 66 66 66 94 34 94 34 66 28 66','42 52 Q -11 13 23 6 Q 47 1 42 52','58 52 Q 111 13 77 6 Q 53 1 58 52','50 46 Q 23 -9 57 2 Q 74 8 50 46','46 94 46 78 55 78 55 94'],
 ['A cup of galaxies','9 52 78 52 Q 77 94 44 94 Q 10 94 9 52','78 58 Q 111 48 87 75 71 78','39 42 Q 3 17 43 6 Q 81 -2 72 23 Q 63 42 44 30 Q 36 18 53 17'],
 ['Cosmic snail','3 81 Q 22 75 12 51 Q 10 6 50 13 Q 82 19 75 62 89 44 Q 105 50 93 69 Q 88 84 68 85 3 81','75 62 Q 40 89 29 55 Q 21 27 48 30 Q 69 36 53 53 43 51','84 49 80 28','93 46 99 26'],
 ['Lantern fish','4 58 Q 39 16 72 51 96 31 96 82 72 64 Q 32 97 4 58','27 40 Q 44 57 27 75','14 46 Q 13 2 54 16 54 24','47 30 54 23 61 30 54 37 47 30'],
 ['The last train home','9 73 9 28 42 28 42 48 65 48 60 23 82 23 77 48 90 48 90 73 9 73','19 73 Q 19 99 39 91 Q 46 86 45 73','56 73 Q 56 99 76 91 Q 83 86 82 73','69 14 Q 51 2 35 14 19 8'],
 ['Key to tomorrow','43 57 Q 9 66 6 36 Q 0 9 30 5 Q 64 3 58 42 96 80 80 96 68 84 75 77 65 67 58 74 43 57','19 30 31 17 44 30 31 43 19 30'],
 ['Library of dreams','50 93 Q 26 74 3 81 3 34 Q 30 30 50 50 Q 70 30 97 34 97 81 Q 74 74 50 93 50 50','31 26 22 8 42 20','58 24 68 3 79 9 58 24'],
 ['Two paths, one sunrise','1 54 99 54','19 54 Q 19 -7 72 27 Q 82 36 81 54','50 12 50 1','14 25 5 16','86 25 95 16','50 54 Q 78 64 41 73 Q 16 81 5 97','50 54 Q 97 66 67 79 Q 53 87 80 97']
]
function surpriseShapes(){
 return wishPrints.map(([, ...paths])=>paths.map(path=>{
  const tokens=path.split(' ')
  let i=0
  const point=()=>[+tokens[i++],+tokens[i++]]
  const line=[point()]
  while(i<tokens.length){
   if(tokens[i]==='Q'){
    i++
    const start=line.at(-1),control=point(),end=point()
    for(let j=1;j<=16;j++){
     const t=j/16,u=1-t
     line.push(start.map((v,k)=>u*u*v+2*t*u*control[k]+t*t*end[k]))
    }
   }else line.push(point())
  }
  return line
 }))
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
 el('hint').textContent=wishPrints[shapeIndex][0]+' · '+(shapeIndex+1)+'/'+shapes.length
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
