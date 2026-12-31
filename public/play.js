function skyChinese(){return document.documentElement.lang.startsWith('zh')}
function skyText(en){return skyChinese()?chineseCopy[en]||en:en}
// 新年快乐, drawn as individual firework strokes in a square.
const newYearStrokes=[
 '13 1 16 5','4 8 26 8','8 11 11 17','22 11 18 17','2 18 26 18','4 25 25 25','15 19 15 43 10 41','9 30 2 38','20 30 25 36','44 3 30 8 30 26 27 42','30 19 47 19','39 19 39 45',
 '65 1 56 15','63 7 96 7','62 19 94 19','63 19 63 31','54 31 99 31','78 8 78 46',
 '5 65 2 76','15 64 19 71','11 54 11 98','22 64 40 64 40 79','18 79 47 79','31 54 31 75 Q 31 90 18 98','32 79 Q 37 91 47 97',
 '92 54 62 60 58 76 98 76','79 63 79 98 72 96','67 83 55 94','88 83 99 94'
]
const el=id=>document.getElementById(id)
const tones=['#ffbd70','#c7deff','#ff9982','#ffe7b8','#9cf4db','#d0adff']
const screenID=Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join('')
let chosenColor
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
 greetingVoice=enabled
 if(!enabled)stopGreeting()
 setCatSound(enabled)
 if(enabled)noise(.15)
}
function say(msg){
 clearTimeout(poemTimer)
 el('poem').textContent=msg
 el('poem').classList.add('show')
 poemTimer=setTimeout(()=>el('poem').classList.remove('show'),3700)
}
function wishCountdown(){
 const left=threshold-localCount-remoteCount
 return !started||solo||left<=0?'':skyChinese()?`再许 ${left} 个愿，见证一点魔法`:left+' '+(left===1?'wish':'wishes')+' until a little magic'
}
// Restart this tab only. Initial polling treats saved wishes as history.
el('before').removeAttribute('aria-pressed')
el('before').onclick=()=>window.location.reload()
el('about').onclick=()=>document.querySelector('dialog').showModal()
el('close').onclick=el('return').onclick=()=>document.querySelector('dialog').close()
el('leave').onclick=closeStory
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeStory()})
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
 if(!drawing)el('hint').textContent=wishCountdown()
 if(!solo)setTimeout(()=>noise(e.p),reduce?0:730)
}
function connection(ok){
 online=ok
 const hint=skyChinese()?'轻触夜空许愿。三秒内，来自不同屏幕的两个心愿会相伴盘旋，绽成一朵玫瑰。选择「绘制」画出自己的烟花，或试试「惊喜」。点点屋顶上的人，听一句新年祝福。轻拍狐狸两次，再去亮着灯的窗里看看，回来时或许会发现一个秘密。':'Touch the sky to make a wish. Wishes from different screens launched within three seconds of each other can spiral together. Open Draw to sketch a shape or choose Surprise. Click a character to say hello. Tap the fox twice. Visit a glowing window, then return for a secret.'
 const message=ok?hint:hint+(skyChinese()?' 暂时无法分享心愿。':' Sharing is offline.')
 if(el('status').textContent!==message)el('status').textContent=message
}
async function poll(){
 try{
  const res=await fetch('lights?after='+last,{signal:AbortSignal.timeout(6000)})
  if(!res.ok)throw Error()
  const data=await res.json()
  for(const e of data.lights){
   last=Math.max(last,e.id)
   arrive(e,ready&&data.now-e.at<5000?'other':'past')
   if(ready)rememberMeeting(e,data.now)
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
 el('hint').textContent=on?skyText('Draw your firework'):wishCountdown()
}
el('draw').onclick=()=>mode(true)
el('cancel').onclick=()=>mode(false)
el('clear').onclick=()=>mode(true)
// Normalized pen strokes. Keep disconnected details separate for encode().
// Each miniature is drawn on a 100-unit square. Q marks a quadratic bend.
const wishPrints=(()=>{
 const loop=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(tau*i/n)).flat().join(' ')
 const oval=(x,y,a,b=a)=>loop(20,t=>[x+a*cos(t),y+b*sin(t)])
 const flake=crystal=>Array.from({length:6},(_,i)=>{
  const a=i*pi/3
  const arm=(r,d=0)=>[50+r*sin(a)+d*cos(a),50-r*cos(a)+d*sin(a)]
  return (crystal?[[arm(0),arm(24),arm(36,9),arm(49),arm(36,-9),arm(24)],[arm(17),arm(17*cos(pi/3),17*sin(pi/3))]]:
   [[arm(0),arm(49)],[arm(41,-10),arm(31),arm(41,10)],[arm(29,-9),arm(20),arm(29,9)]])
   .map(line=>line.flat().join(' '))
 }).flat()
 const constellation=(points,links)=>[
  ...links.map(ids=>ids.map(i=>points[i]).flat().join(' ')),
  ...points.map(([x,y],i)=>oval(x,y,i%3===0?4:2.7))
 ]
 // Single-line lettering leaves air between the rows of sparks.
 const letters={
  H:['0004','0222','2024'],A:['041024','0222'],P:['0400202202'],
  Y:['001220','1214'],N:['04002420'],E:['20000424','0222'],
  W:['0004122420'],R:['0400202202','1224']
 }
 const greeting=['HAPPY','NEW','YEAR'].flatMap((word,row)=>
  [...word].flatMap((letter,col)=>letters[letter].map(path=>
   [...path].map((v,i)=>i%2?+v+row*6:+v+col*3.6-word.length*1.8).join(' '))))
 return [
 ['Whale of stars','4 52 Q 12 22 50 39 Q 73 53 78 36 Q 69 29 70 18 Q 83 19 85 29 Q 90 19 99 21 Q 98 35 87 39 Q 80 78 41 78 Q 10 78 4 52','6 56 Q 19 63 27 55','37 63 Q 50 88 62 67','22 31 Q 19 14 7 20','26 30 Q 30 9 43 14','52 13 56 4 60 13 69 17 60 21 56 30 52 21 43 17 52 13'],
 ['First snow',...flake(false)],
 ['Hummingbird','100 27 74 39 Q 72 55 61 65 Q 52 72 37 73 15 96 21 78 3 84 32 61 42 49 Q 14 44 4 5 Q 43 15 51 44 Q 60 23 73 34 100 27','42 27 Q 43 15 39 3 Q 56 17 55 38','63 38 65 38'],
 ['Happy New Year',...greeting],
 ['Heartbeat','50 94 Q -16 43 9 18 Q 30 -2 50 26 Q 70 -2 91 18 Q 116 43 50 94','19 49 34 49 43 34 54 66 63 49 81 49'],
 ['First step','27 43 Q 26 24 50 27 Q 84 32 66 69 Q 67 102 44 96 Q 26 91 36 71 Q 40 61 27 43',oval(29,14,8,10),oval(48,10,6,8),oval(63,13,5,7),oval(76,20,4,6),oval(84,31,4,5)],
 ['Plum blossom',loop(120,t=>{const r=33-14*cos(5*t);return [50+r*sin(t),50+r*cos(t)]}),oval(50,50,8)],
 ['Crystal cube','50 2 93 26 93 74 50 98 7 74 7 26 50 2','7 26 50 50 93 26','50 50 50 98'],
 ['Big Dipper',...constellation([[5,15],[26,20],[40,34],[58,41],[96,32],[89,61],[66,68]],[[0,1,2,3,4,5,6,3]])],
 ['Butterfly','50 45 Q 26 6 4 11 Q -1 46 24 54 Q 4 68 22 88 Q 39 97 50 60 Q 61 97 78 88 Q 96 68 76 54 Q 101 46 96 11 Q 74 6 50 45','50 74 50 37 Q 48 24 39 19','50 37 Q 52 24 61 19','24 54 50 50 76 54'],
 ['Ice lantern',...flake(true)],
 ['A heart takes flight','50 86 Q -3 48 30 33 Q 42 28 50 42 Q 58 28 70 33 Q 103 48 50 86','24 39 1 16 Q 2 55 29 68','76 39 99 16 Q 98 55 71 68','6 42 20 50','94 42 80 50'],
 ['Smiley face',loop(72,t=>[50+47*cos(t),50+47*sin(t)]),oval(33,37,3,7),oval(67,37,3,7),'22 56 Q 50 96 78 56'],
 ['Moon lotus','50 83 Q 9 48 50 4 Q 91 48 50 83','50 83 Q 9 84 3 28 Q 21 31 32 42','50 83 Q 91 84 97 28 Q 79 31 68 42','15 91 85 91'],
 ['Orion',...constellation([[52,5],[20,20],[77,26],[40,52],[50,49],[60,46],[28,92],[73,86]],[[1,0,2,5,4,3,1],[6,3],[5,7]])],
 ['Infinity',loop(96,t=>[48*sin(t),23*sin(2*t)])],
 ['Christmas tree','50 0 53 7 61 8 55 13 57 21 50 17 43 21 45 13 39 8 47 7 50 0','50 19 28 44 39 44 19 64 33 64 9 86 43 86 43 99 57 99 57 86 91 86 67 64 81 64 61 44 72 44 50 19','38 45 Q 50 54 63 47','33 65 Q 50 77 67 65'],
 ['Diamond dawn','1 33 21 9 79 9 99 33 50 93 1 33 99 33','50 93 29 33 50 9 71 33 50 93'],
 ['Cassiopeia',...constellation([[5,23],[27,69],[49,37],[70,61],[95,11]],[[0,1,2,3,4]])],
 ['Three orbits',...Array.from({length:3},(_,i)=>loop(64,t=>{const a=i*pi/3;return [48*cos(t)*cos(a)-17*sin(t)*sin(a),48*cos(t)*sin(a)+17*sin(t)*cos(a)]}))]
 ]
})()
function surpriseShapes(){
 return wishPrints.map(([name, ...paths])=>(skyChinese()&&name==='Happy New Year'?newYearStrokes:paths).map(path=>{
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
 el('hint').textContent=skyText(wishPrints[shapeIndex][0])+' · '+(shapeIndex+1)+'/'+shapes.length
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
 fetch('lights',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...e,screen:screenID})}).then(r=>{
  if(!r.ok)throw Error()
 }).catch(()=>{connection(false);say(skyText('This wish stays on your screen.'))})
}
// Stable IDs follow the prince, the 36 walkers, then the five window visitors.
const greetings=[
 ['fr-FR','Bonne année !'],['en-US','Happy New Year!'],['zh-CN','新年快乐！'],
 ['es-ES','¡Feliz Año Nuevo!'],['hi-IN','नया साल मुबारक हो!'],['ar-EG','سنة جديدة سعيدة!'],
 ['pt-BR','Feliz Ano Novo!'],['ja-JP','明けましておめでとうございます！'],['de-DE','Frohes neues Jahr!'],
 ['ko-KR','새해 복 많이 받으세요!'],['it-IT','Buon anno!'],['ru-RU','С Новым годом!'],
 ['bn-BD','শুভ নববর্ষ!'],['tr-TR','Mutlu yıllar!'],['vi-VN','Chúc mừng năm mới!'],
 ['id-ID','Selamat Tahun Baru!'],['th-TH','สวัสดีปีใหม่!'],['nl-NL','Gelukkig nieuwjaar!'],
 ['pl-PL','Szczęśliwego Nowego Roku!'],['uk-UA','З Новим роком!'],['el-GR','Καλή χρονιά!'],
 ['sw-KE','Heri ya mwaka mpya!'],['sv-SE','Gott nytt år!'],['ro-RO','La mulți ani!'],
 ['da-DK','Godt nytår!'],['fi-FI','Hyvää uutta vuotta!'],['cs-CZ','Šťastný nový rok!'],
 ['hu-HU','Boldog új évet!'],['he-IL','שנה טובה!'],['fa-IR','سال نو مبارک!'],
 ['ur-PK','نیا سال مبارک ہو!'],['ta-IN','இனிய புத்தாண்டு வாழ்த்துகள்!'],['fil-PH','Manigong Bagong Taon!'],
 ['mr-IN','नवीन वर्षाच्या शुभेच्छा!'],['te-IN','నూతన సంవత్సర శుభాకాంక్షలు!'],['gu-IN','નવા વર્ષની શુભકામનાઓ!'],
 ['pa-IN','ਨਵਾਂ ਸਾਲ ਮੁਬਾਰਕ!'],['nb-NO','Godt nytt år!'],['hr-HR','Sretna Nova godina!'],
 ['bg-BG','Честита Нова година!'],['lt-LT','Laimingų Naujųjų metų!'],['ca-ES','Bon any nou!']
]
const speakers=new Map()
const bubble=document.createElement('div')
bubble.setAttribute('role','status')
bubble.dir='auto'
bubble.style.cssText='position:fixed;z-index:12;pointer-events:none;box-sizing:border-box;width:max-content;max-width:min(88vw,310px);min-width:min(112px,88vw);padding:14px 26px;text-align:center;text-wrap:balance;color:#fff2cf;text-shadow:0 1px 4px #060923;font:italic 16px/1.32 Georgia,serif;overflow-wrap:anywhere;opacity:0;transition:opacity .2s'
const orbit=document.createElement('canvas')
orbit.setAttribute('aria-hidden','true')
orbit.style.cssText='position:absolute;inset:-12px auto auto -12px;z-index:-1;pointer-events:none'
const greetingText=document.createElement('span')
bubble.append(orbit,greetingText)
function drawOrbit(width,height,tip,age){
 const g=orbit.getContext('2d'),scale=Math.min(3,window.devicePixelRatio||1)
 const W=width+24,H=height+40
 if(orbit.width!==Math.ceil(W*scale)||orbit.height!==Math.ceil(H*scale)){
  orbit.width=Math.ceil(W*scale);orbit.height=Math.ceil(H*scale)
  orbit.style.width=W+'px';orbit.style.height=H+'px'
 }
 g.setTransform(scale,0,0,scale,0,0)
 g.clearRect(0,0,W,H)
 g.save()
 const x=width/2,y=height/2,a=x-4,b=y-3
 g.translate(x+12,y+12)
 const t=reduce?0:age,fade=reduce?0:smooth((t-3.03)/.57)
 const blue=g.createRadialGradient(-8,5,1,0,0,a)
 blue.addColorStop(0,'#292d56fa');blue.addColorStop(1,'#0a102beb')
 g.globalAlpha=1-fade
 g.fillStyle=blue;g.beginPath();g.ellipse(0,0,a,b,0,0,tau);g.fill()
 for(const k of [-1,1]){
  g.beginPath();g.ellipse(0,0,a+3*k,b-k,k*(.041+.009*sin(t*1.6)),0,tau)
  g.lineWidth=k===1?.85:1.12;g.strokeStyle=k===1?'#edb958':'#ffdd88';g.stroke()
 }
 g.shadowColor='#ffa839';g.shadowBlur=5*scale
 for(let j=0;j<3;j++){
  const angle=[-2.18,-.32,2.37][j]+.036*sin(2*t+j)
  const r=4+1.3*sin(t*3+j*2)
  g.save();g.translate(a*cos(angle),b*sin(angle))
  g.fillStyle='#fff6d4';g.beginPath();g.moveTo(0,-r)
  for(let k=0;k<4;k++){g.quadraticCurveTo(.12*r,-.12*r,r,0);g.rotate(pi/2)}
  g.fill();g.restore()
 }
 const anchor=Math.max(-.77*a,Math.min(.77*a,tip-x+5))
 const rim=b*Math.sqrt(1-(anchor/a)**2)
 for(let j=0;j<4;j++){
  const u=j/3
  g.fillStyle='#ffe6a0';g.beginPath()
  g.arc(blend(anchor,tip-x,u)+2*sin(pi*u),blend(rim,y+10,u),1.8-.4*j,0,tau);g.fill()
 }
 if(fade>0){
  g.globalAlpha=sin(pi*fade)
  for(let i=0;i<34;i++){
   const v=i*2.4
   g.fillRect((a+9*fade)*cos(v),b*sin(v)-fade*(6+i%8),1+i%2,1+i%2)
  }
 }
 g.restore()
}
document.body.append(bubble)
let greetingId=null,greetingUntil=0,greetingVoice=true,greetingSpeech
function stopGreeting(){
 greetingId=null
 bubble.style.opacity=0
 if(greetingSpeech)window.speechSynthesis?.cancel()
 greetingSpeech=null
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopGreeting()})
function followGreeting(){
 if(greetingId===null)return
 const p=speakers.get(greetingId)
 if(!p||clock()>greetingUntil||drawing||solo||!!story!==(greetingId>=37))return stopGreeting()
 const width=bubble.offsetWidth
 const left=Math.max(8,Math.min(w-width-8,p.x+(p.lean||0)-width/2))
 bubble.style.left=left+'px'
 bubble.style.top=Math.max(6,p.y-p.height-(p.clearance||0)-bubble.offsetHeight-16)+'px'
 const age=clock()-greetingUntil+3.6
 greetingText.style.opacity=reduce?1:1-smooth((age-3.03)/.48)
 drawOrbit(width,bubble.offsetHeight,p.x+(p.lean||0)-left,age)
}
// Voice casting follows the speaker IDs, including the 36 roof neighbors.
const feminineGreetings=new Set([2,5,6,8,9,12,14,15,17,19,21,22,24,27,30,32,34,35,37,39,40])
function greetingCast(id,lang,voices){
 const child=id===0||id===41
 const role=child?'child':feminineGreetings.has(id)?'female':'male'
 const locale=lang.toLowerCase(),language=locale.split('-')[0]
 // Web Speech has no standard gender field. Use explicit labels and
 // familiar system voice names, with the device's language as fallback.
 function label(v){
  const name=v.name||''
  if(/\b(child|kid|boy|girl)\b/i.test(name))return 'child'
  if(/\b(female|woman|samantha|victoria|zira|aria|jenny|tingting|xiaoxiao|monica|paulina|kyoko|yuna|amelie|audrey|anna|milena|luciana|alice|lekha|yelda|ioana|zosia|laura|catarina|daria|kalpana|heera|huihui|helena|sabina|susan|hortense|hazel|sara|damayanti|kanya|satu|joana|alva|tessa|moira|karen)\b/i.test(name))return 'female'
  if(/\b(male|man|daniel|david|alex|mark|guy|thomas|paul|henri|jorge|diego|stefan|martin|luca|otoya|ichiro|yuri|pavel|felipe|rishi|kangkang|yunxi|aaron|fred|oliver|ravi|bruno|iván|juan|henrik|filip|kacper|andrei|milan|ivan)\b/i.test(name))return 'male'
  return ''
 }
 let voice,best=-1
 for(const v of voices){
  const tag=v.lang.toLowerCase().replaceAll('_','-')
  if(tag.split('-')[0]!==language)continue
  const type=label(v)
  const score=(tag===locale?2:0)+(type===role?8:!type?4:child&&type==='female'?3:0)
  if(score>best){best=score;voice=v}
 }
 const matched=voice&&label(voice)===role
 return {voice,pitch:matched?1:child?1.21:role==='female'?1.08:.89}
}
function greetAt(x,y){
 let best=Infinity,id=null
 for(const [key,p] of speakers){
  if(ground&&!story&&x<stage.x-18*stage.size&&Math.hypot(x-stage.x+(56-foxStep)*stage.size,y-stage.y+44*stage.size)<Math.max(27,61*stage.size))return false
  if(!!story!==(key>=37))continue
  const dx=x-p.x,dy=y-p.y
  // A diagonal segment follows each tilted figure from head to waist.
  const lean=p.lean||0
  const along=clamp((dx*lean-dy*p.height)/(lean*lean+p.height*p.height||1))
  const distance=Math.hypot(dx-lean*along,dy+p.height*along)
  const score=distance+.05*Math.abs(dy+p.height*.55)
  if(distance<=p.radius&&score<best){best=score;id=key}
 }
 if(id===null)return false
 stopGreeting()
 const [lang,message]=greetings[id]
 greetingId=id;greetingUntil=clock()+3.6
 bubble.lang=lang;greetingText.dir='auto';greetingText.textContent=message
 followGreeting();bubble.style.opacity=1
 const synth=window.speechSynthesis
 if(greetingVoice&&synth&&window.SpeechSynthesisUtterance){
  const speech=new SpeechSynthesisUtterance(message)
  speech.lang=lang
  const {voice,pitch}=greetingCast(id,lang,synth.getVoices())
  speech.pitch=pitch
  if(voice)speech.voice=voice
  speech.rate=.94
  greetingSpeech=speech
  speech.onend=speech.onerror=()=>{if(greetingSpeech===speech)greetingSpeech=null}
  synth.speak(speech)
 }
 return true
}
// Track actual walking positions only during the interactive sky render.
const renderNeighbor=drawPerson
drawPerson=function(p,t,width){
 const id=p.i+1
 let figure=p,clearance=0
 if(trackingRoof&&id===greetingId){
  const left=greetingUntil-clock()
  const lift=reduce?Number(left>0):smooth(clamp((3.6-left)/.32))*smooth(clamp(left/.48))
  const zoom=1+.75*lift
  // Scale around the feet while keeping shared hand targets in world coordinates.
  figure={...p,height:p.height*zoom,bob:p.bob*zoom,
   feet:p.feet.map(([x,y])=>[p.x+(x-p.x)*zoom,y])}
  clearance=figure.height*.34*lift
 }
 if(trackingRoof&&p.opacity>.15)speakers.set(id,{x:p.x,y:p.y,height:figure.height,clearance,radius:Math.max(15,figure.height*.25)})
 renderNeighbor(figure,t,width)
 p.shoulder=figure.shoulder
}
let trackingRoof=false
function trackRoom(now){
 if(story.scene===3||(!reduce&&now-story.birth<.55))return
 const i=story.scene,k=Math.min(w*.94,h*(h<=530?.49:.55))/360
 const scale=k*[1.17,1.39,1.29][i],base=h*.433+k*[151,180,225][i]
 const t=reduce?2.6:Math.max(0,now-story.birth-.47)
 function add(id,x,feet,height,radius){
  speakers.set(id,{x:w/2+x*scale,y:base+feet*scale,height:height*scale,radius:radius*scale})
 }
 if(i===0)add(37,6*sin(t*1.34),0,195,49)
 if(i===1){
  const {angle,rise}=undertowPose(t)
  const unit=k*360/648
  function point(x,y){
   const u=x-345,v=y-446
   return [w/2+unit*(21+u*cos(angle)-v*sin(angle)),
           h*.433+unit*(41+rise+u*sin(angle)+v*cos(angle))]
  }
  function partner(id,hx,hy,wx,wy){
   const [x,y]=point(wx,wy),[a,b]=point(hx,hy)
   speakers.set(id,{x,y,height:y-b,lean:a-x,radius:72*unit})
  }
  partner(38,237,197,415,394)
  partner(39,161,290,299,449)
 }
 if(i===2){
  const q=t%8.5,lift=smooth((q-.35)/1.65)*(1-smooth((q-4.2)/1.8))
  add(40,-43+6*lift,0,170+14*lift,39)
  add(41,12+16*lift,-43-76*lift,121,33)
 }
}

function allowsStroke(x,y){
 if(drawing)return true
 if(!stage||x<0||x>w||y<0||y>=place([0,wide?.46:.45])[1])return false
 for(const [id,p] of speakers){
  if(id>=37)continue
  const dy=Math.max(0,p.y-p.height-y,y-p.y)
  if(Math.hypot(x-p.x,dy)<p.radius+13)return false
 }
 const s=stage.size
 return Math.hypot(x-stage.x+(56-foxStep)*s,y-stage.y+44*s)>Math.max(38,73*s)
}
function send(endX,endY){
 if(!press)return
 const {line,x,y,time,blocked}=press
 press=null
 const [sx,sy]=line[0]
 endX=endX??x*w
 endY=endY??y*h
 if(blocked||!allowsStroke(endX,endY)||!allowsStroke(sx,sy)){
  if(!drawing&&clock()-time<.55&&Math.hypot(endX-sx,endY-sy)<11&&
     line.every(([a,b])=>Math.hypot(a-sx,b-sy)<11)){
   if(!greetAt(sx,sy))discover(sx,sy)
  }
  return
 }
 if(drawing){
  strokes.push(line);el('launch').disabled=false
 }else{
  const tap=clock()-time<.55&&line.every(([a,b])=>Math.hypot(a-line[0][0],b-line[0][1])<11)
  if(tap&&(greetAt(...line[0])||discover(...line[0])))return
  if(tap&&Math.random()<.30)return submit(x,y,.91,nextSurprise(x*w,y*h))
  submit(x,y,Math.min(1,.24+(clock()-time)*.65),[line])
 }
}
function begin(x,y){
 if(!w||press)return
 if(story){
  if(greetAt(x,y))return
  const point=catPoint(story,x,y)
  if(point){story.petting=true;patCat(story,point)}
  else closeStory()
  return
 }
 press={blocked:!allowsStroke(x,y),x:x/w,y:y/h,time:clock(),line:[[x,y]]}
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
 if(press.blocked||!allowsStroke(e.clientX,e.clientY)){
  press.blocked=true
  if(Math.hypot(e.clientX-press.line[0][0],e.clientY-press.line[0][1])>=11)press=null
  return
 }
 const x=clamp(e.clientX/w),y=clamp(e.clientY/h)
 const [lx,ly]=press.line.at(-1)
 if(Math.hypot(x*w-lx,y*h-ly)<2)return
 if(press.line.length<3000)press.line.push([x*w,y*h])
 const count=Math.min(45,Math.ceil(Math.hypot((x-press.x)*w,(y-press.y)*h)/2))
 for(let i=0;i<count;i++)dust.push([w*(press.x+(x-press.x)*i/count),h*(press.y+(y-press.y)*i/count),clock(),Math.random()*tau])
 press.x=x;press.y=y
 if(dust.length>600)dust.splice(0,dust.length-600)
}
canvas.onpointerup=e=>{if(e.isPrimary){if(story)story.petting=false;send(e.clientX,e.clientY)}}
canvas.onpointercancel=()=>{if(story)story.petting=false;press=null}
canvas.onkeydown=e=>{if(!e.repeat&&e.code==='Space'){e.preventDefault();begin(...wishStar())}}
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
  if(!reduce||e.auto||clock()-e.birth<4.54)traceBurst(e,reduce?1:age)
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
let greetingSparks
function paintFinalGreeting(t){
 const zh=skyChinese()
 // Let the opening volley unfold, then launch the shaped shell.
 if(t>6.45)return
 const age=reduce?1.4:t-1.25
 if(age<0||age>5.2)return
 const shell={x:.5,y:.34,tone:'#ffda87',p:.4,auto:true}
 if(age<.76){explosion(shell,age);return}
 if(!greetingSparks){
  greetingSparks=[]
  const lines=surpriseShapes()[wishPrints.findIndex(([name])=>name==='Happy New Year')]
  for(const line of lines)for(let i=1;i<line.length;i++){
   const [x,y]=line[i-1],dx=line[i][0]-x,dy=line[i][1]-y
   const n=Math.ceil(Math.hypot(dx,dy)*(zh ? .85 : 4))
   for(let j=0;j<=n;j++){
    const k=j/n
    // Chinese paths span a 100 by 100 grid. Center them in 20 spark units.
    const px=x+dx*k,py=y+dy*k
    greetingSparks.push([zh?(px-50)/5:px+.8,zh?(py-50)/5:py-8,Math.random(),Math.random()])
   }
  }
 }
 const scale=zh?Math.min(w*.036,h*.020):Math.min(w*.041,h*.023)
 renderShapeSparks(greetingSparks,age-.76,w*.5,h*shell.y,scale,shell.tone)
}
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
 if(ground)windowSignals(time)
 trackingRoof=true
 if(ground)audience(now)
 trackingRoof=false
 if(ground)speakers.set(0,{x:stage.x+princeStep*stage.size,y:stage.y,height:137*stage.size,radius:Math.max(15,26*stage.size)})
 if(ground)companions(time)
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
 if(finaleAt!==null&&!solo&&!drawing&&!story)paintFinalGreeting(now-finaleAt)
 if(story){tinyStory(now);return}
 if(departing){if(now-departing.exit<.35)tinyStory(now,departing);else departing=null}
 if(drawing){
  ctx.fillStyle=wash(0,h*.4,0,h*.74,'#02071888','#02071840','#0207180c');ctx.fillRect(0,0,w,h)
  for(const line of strokes)sketch(line)
 }
 if(press&&!press.blocked)sketch(press.line)
 if(!reduce)for(const [x,y,b,a] of dust){
  const u=(now-b)/2
  if(u<1)pin(ctx,x+u*22*sin(a),y+u*23*cos(a)+33*u*u,1.8+cos(a),'#ffd481',(1-u)**2)
 }
 if(press&&!press.blocked)gleam(ctx,press.x*w,press.y*h,10+17*Math.min(1,now-press.time),'#ffb272',1)
}
let lastFrame=-100
function frame(t){
 if(stage&&t-lastFrame>30){speakers.clear();paint(t/1000);if(story)trackRoom(t/1000);followGreeting();lastFrame=t}
 requestAnimationFrame(frame)
}
el('dismiss').onclick=()=>el('gallery').close()
el('save').onclick=()=>{
 const snapshot=canvas.toDataURL('image/png')
 el('edition').textContent=skyText('Preview')
 el('print').src=snapshot
 el('caption').textContent=skyText('Save this moment to your device?')
 el('download').disabled=false
 el('download').onclick=()=>{
  const a=document.createElement('a')
  a.download='We-Are-Here.png';a.href=snapshot;a.click()
  el('gallery').close()
 }
 el('gallery').showModal()
}
window.addEventListener('resize',build)
build();requestAnimationFrame(frame)

if(document.getElementById('language')){
 const sceneTitles=stories.slice()
 window.refreshSkyText=()=>{
  sceneTitles.forEach((name,i)=>stories[i]=skyText(name))
  greetingSparks=undefined
  connection(ready?online:true)
  el('hint').textContent=!started&&!drawing?skyText(openingHint):!drawing?wishCountdown():shapeControls.hidden?skyText('Draw your firework'):skyText(wishPrints[shapeIndex][0])+' · '+(shapeIndex+1)+'/'+wishPrints.length
 }
 setSkyLanguage(document.documentElement.lang)
}
