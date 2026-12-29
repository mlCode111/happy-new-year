// A fixed print layout, independent of the viewer's orientation, clock,
// and animation settings. Each wish carries its own palette and geometry.
function printSky(lights,year){
 const g=layer(1080,1920),image=portraits[0]
 const ratio=1080/941
 g.scale(ratio,ratio)
 g.drawImage(image,0,0,941,1672)
 coverFigure(g,image,0,0,1,1,false)
 occupants(g,panes[0],2.6)
 const night=g.createLinearGradient(0,0,0,1400)
 night.addColorStop(0,'#010718ee');night.addColorStop(.33,'#030a1fbb')
 night.addColorStop(.64,'#07112554');night.addColorStop(1,'#04092225')
 g.fillStyle=night;g.fillRect(0,0,941,1673)
 // Draw the same shadows on each print, without rescaling the live canvas.
 const live=ctx
 try{
  ctx=g
  drawGatherings(0,terraces[0],0,0,1,1,1,Array(Math.min(36,lights.length)).fill(0),1,true,941)
  g.save();g.translate(207,1212);g.scale(.74,.74);g.translate(-330,-678)
  g.lineJoin='round';scarf(2)
  g.save();g.translate(foxStep,foxStep*.08);seatedFox(2,0,false);g.restore()
  prince(2,0);g.restore()
 }finally{ctx=live}
 const sketches=lights.filter(e=>e.shape)
 // Feature the newest drawing and a more intricate one opposite a burst.
 // Spread smaller traces across the band even if everyone drew in the middle.
 const detail=e=>{
  const cells=new Set()
  for(let i=0;i<e.shape.length;i+=2)cells.add((digits.indexOf(e.shape[i])>>3)*8+(digits.indexOf(e.shape[i+1])>>3))
  return cells.size
 }
 const drawings=[sketches.at(-1),null,sketches.slice(0,-1).sort((a,b)=>detail(b)-detail(a))[0]]
 const anchors=[[462,461,253],[728,567,225],[208,665,186]]
 const position=e=>{
  if(!e.shape)return [51+839*e.x,318+e.y*531]
  const u=(parseInt(e.key.slice(0,5),36)%809)/809
  const v=(parseInt(e.key.slice(-5),36)%821)/821
  return [49+843*u,704-311*u+193*(v-.5)]
 }
 const dots=new Map()
 g.save();g.globalCompositeOperation='lighter'
 for(const e of lights){
  const [x,y]=position(e),color=tint(e)
  dots.set(e.key,[x,y])
  if(dots.has(e.match)){
   const [a,b]=dots.get(e.match)
   g.beginPath();g.moveTo(a,b)
   g.quadraticCurveTo((x+a)/2,Math.min(y,b)-85,x,y)
   g.strokeStyle=color+'72';g.lineWidth=1.4;g.stroke()
  }
  const radius=2+6*e.p
  gleam(g,x,y,radius,color,.72)
  if(e.shape&&!drawings.includes(e)){
   for(let i=0;i<e.shape.length;i+=2){
    pin(g,x+(digits.indexOf(e.shape[i])-31.5)*.46,y+(digits.indexOf(e.shape[i+1])-31.5)*.46,1.3,color,.32)
   }
  }
 }
 for(const [n,[x,y,r]] of anchors.entries()){
  const e=drawings[n]||lights.at(-1-n)||lights[0]
  if(!e)continue
  let value=parseInt(e.key.slice(-6),36)%2147483646+1
  function rand(){value=value*16807%2147483647;return value/2147483647}
  const color=tint(e)
  haze(g,x,y,r*.95,color,.14)
  if(drawings[n]){
   for(let i=0;i<e.shape.length;i+=2){
    const a=x+(digits.indexOf(e.shape[i])-31.5)*r/61
    const b=y+(digits.indexOf(e.shape[i+1])-31.5)*r/61
    gleam(g,a,b,2+rand()*3,color,.91)
    for(let j=0;j<9;j++)pin(g,a+(rand()-.5)*18,b+(rand()-.5)*19,2.2,color,rand())
   }
  }else{
   for(let i=0;i<110;i++){
    const angle=i*2.4+.3*rand(),length=r*(.26+.49*rand()),bend=rand()*.46+.08
    for(let j=0;j<41;j++){
     const u=j/40
     const a=x+cos(angle)*length*u,b=y+sin(angle)*length*u+length*bend*u*u
     pin(g,a+rand()*2,b+rand()*2,1.3+rand()*1.6,color,u*.8)
     if(j===40)gleam(g,a,b,1.6+rand()*3,color,.8)
    }
   }
  }
 }
 g.restore()
 g.fillStyle='#fff2d2';g.textAlign='center';g.font='82px Dusk,serif'
 g.fillText('We Are Here',470,165)
 g.font='italic 30px Georgia,serif';g.fillStyle='#ffdd9f'
 g.fillText('Into '+year,470,224)
 for(const x of [225,715])gleam(g,x,215,10,'#ffc064',1)
 return g.canvas.toDataURL()
}
// Keep one clean frame between blooms, without encoding PNGs during play.
let bloomFrame, capturedBirth=-Infinity
function rememberBloom(now){
 if(!started||solo||drawing||story||departing||press)return
 let latest=capturedBirth
 for(const list of [events,show]){
  for(let i=list.length-1;i>=0;i--){
   const e=list[i]
   if(e.past)continue
   if(e.birth<=latest||now-e.birth>2)break
   if(reduce||now-e.birth>=1.43){latest=e.birth;break}
  }
 }
 if(latest===capturedBirth)return
 capturedBirth=latest
 if(!bloomFrame)bloomFrame=document.createElement('canvas')
 if(bloomFrame.width!==canvas.width)bloomFrame.width=canvas.width
 if(bloomFrame.height!==canvas.height)bloomFrame.height=canvas.height
 bloomFrame.getContext('2d').drawImage(canvas,0,0)
}
function keepsakeFrame(){
 const now=clock()
 const visible=e=>!e.past&&now-e.birth>=1.15&&now-e.birth<=2.15
 if(!bloomFrame||(!solo&&!drawing&&!story&&!departing&&!press&&(reduce||show.some(visible)||events.some(visible))))return canvas
 return bloomFrame
}
let printing=0
async function openGallery(frozen){
 const id=++printing
 const gallery=el('gallery')
 if(!gallery.open)gallery.showModal()
 el('download').disabled=true
 el('caption').textContent='Gathering the stars…'
 el('keepsake').classList.remove('ready')
 if(!frozen){
  el('print').src=keepsakeFrame().toDataURL('image/png')
  el('edition').textContent='Our shared sky'
  el('caption').textContent='A moment from our sky'
  el('switch').hidden=!editionYear
  el('switch').textContent='Midnight edition'
  el('switch').onclick=()=>openGallery(true)
  el('download').disabled=false
  el('download').onclick=()=>{
   const a=document.createElement('a')
   a.download='We-Are-Here.png';a.href=el('print').src;a.click()
  }
  return
 }
 const image=portraits[0]
 if(!image.src)image.src='vertical.png'
 try{
  const [data]=await Promise.all([
   fetch('/midnight',{signal:AbortSignal.timeout(5000)}).then(r=>r.ok?r.json():null).catch(()=>null),
   image.decode(),document.fonts.load('82px Dusk')
  ])
  if(id!==printing||!gallery.open)return
  const year=data?.year||new Date(data?.now||Date.now()).getUTCFullYear()+1
  const lights=data?.lights||[]
  if(!lights.length)throw Error()
  el('print').src=printSky(lights,year)
  el('edition').textContent=frozen&&data?'Midnight · '+year:'Our shared sky'
  el('caption').textContent=lights.length+(lights.length===1?' wish':' wishes')+'  ·  '+(!data?'On this screen':frozen?'January 1, 00:00 UTC':'Still growing')
  el('switch').hidden=!editionYear
  el('switch').textContent=frozen?'Live sky':'Midnight edition'
  el('switch').onclick=()=>openGallery(!frozen)
  el('download').disabled=false
  el('download').onclick=()=>{
   const a=document.createElement('a')
   a.download='We-Are-Here-'+year+'.png';a.href=el('print').src;a.click()
  }
 }catch{el('caption').textContent='Could not gather the stars. Close and try again.'}
}
document.getElementById('dismiss').onclick=()=>document.getElementById('gallery').close()
