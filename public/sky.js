const canvas=document.querySelector('canvas')
let ctx=canvas.getContext('2d')
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
let place,localLight,w,h,unit,d,seed,wide,rooftop,band,river,windows,particles,stars,worldMask,field,ground,painted,background
const portraits=['vertical','horizontal'].map(file=>{
 const a=new Image();a.loading='eager';return a
})
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function pin(g,x,y,size,color,alpha=1){
 g.globalAlpha=clamp(alpha);g.fillStyle=color;g.fillRect(x-size/2,y-size/2,size,size);g.globalAlpha=1
}
function haze(g,x,y,r,color,power){
 if(power<=0||r<=0)return
 const grad=g.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,color);grad.addColorStop(1,color+'00')
 g.globalAlpha=clamp(power);g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=1
}
function gleam(g,x,y,r,color,alpha){
 if(alpha<=0)return
 g.save();g.globalCompositeOperation='lighter'
 haze(g,x,y,r*3.5,color,.1*alpha)
 haze(g,x,y,r*1.3,color,.26*alpha)
 haze(g,x,y,r*.44,color,.6*alpha)
 g.translate(x,y)
 g.fillStyle='#fff4d8';g.globalAlpha=clamp(alpha)
 g.beginPath();g.moveTo(0,-r)
 for(let i=0;i<4;i++){
  g.quadraticCurveTo(r*.04,-r*.05,r*(i%2?1:.7),0);g.rotate(pi/2)
 }
 g.fill()
 g.restore()
}
function layer(width,height){
 const a=document.createElement('canvas');a.width=width;a.height=height
 return a.getContext('2d')
}
let skyShade
function build(){
 const image=portraits[Number(innerWidth/innerHeight>1.06)]
 image.fetchPriority='high'
 if(!image.src){
  const name=image===portraits[0]?'vertical':'horizontal'
  image.onerror=()=>{image.onerror=null;image.src=name+'.png'}
  image.src=name+'.webp'
 }
 // A mobile resize can arrive after the PNG header but before its pixels.
 const readyToPaint=image.complete&&image.naturalWidth>0
 if(!readyToPaint)image.onload=build
 w=innerWidth;h=innerHeight;unit=Math.min(w,h)
 d=Math.min(devicePixelRatio||1,2,2000/Math.max(w,h))
 canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d)
 wide=w/h>1.06
 // Use the artwork's native dimensions for layout before the PNG arrives.
 const img=readyToPaint?image:{naturalWidth:wide?1671:941,naturalHeight:wide?941:1672}
 // Keep all three occupied windows in frame even on a very tall phone.
 const W=Math.max(w,Math.min(w*1.14,h*(wide?1.22:.502))),H=Math.max(h,w/(wide?2: .79))
 const left=(w-W)/2,top=(h-H)*.71
 const locate=([x,y])=>[left+x*W,top+y*H]
 // Anchor the fade to the artwork so it stays above the roofs on resize.
 const horizon=wide?.46:.45
 skyShade=ctx.createLinearGradient(0,top+H*(horizon-.10),0,top+H*horizon)
 skyShade.addColorStop(0,'rgba(0,0,0,.55)')
 skyShade.addColorStop(1,'rgba(0,0,0,0)')
 place=locate
 band=u=>locate([u,wide?.64-.43*u-.18*u*u:.505-.32*u-.105*u*u])
 river=(wide?[
  [.57,.885],[.562,.868],[.586,.845],[.653,.813],[.66,.793],
  [.632,.778],[.589,.746],[.61,.724],[.712,.687],[.734,.667],
  [.702,.638],[.568,.598],[.487,.56]
 ]:[
  [.516,.735],[.534,.723],[.655,.703],[.754,.677],[.693,.649],
  [.61,.627],[.643,.61],[.795,.58],[.926,.549],[.878,.527],
  [.605,.491]
 ]).map(locate)
 roomLayout=fitRooms(img,left,top,W,H)
 windows=roomLayout.map(([x,y,a,b])=>[x+a/2,y+b/2])
 ground=null
 if(readyToPaint){
  ground=layer(canvas.width,canvas.height);ground.scale(d,d)
  ground.drawImage(img,left,top,W,H)
 }
 setStage(img,W,H,left,top)
 seed=3781;stars=[];particles=[]
 for(let i=0;i<Math.min(380,w*h/3100);i++)stars.push([random()*w,random()*h*.77,random()*tau,random()])
 for(let i=0;i<1300;i++)particles.push([random(),random(),random(),random()*tau])
 if(!readyToPaint)return
 painted=layer(canvas.width,canvas.height)
 // Generate a multiscale ink grain field. The reveal follows both the
 // contours of a touch and the pigment density of the painting.
 const ratio=330/Math.max(w,h)
 worldMask=layer(Math.round(w*ratio),Math.round(h*ratio))
 const m=worldMask.canvas.width,n=worldMask.canvas.height
 worldMask.drawImage(ground.canvas,0,0,m,n)
 field=worldMask.getImageData(0,0,m,n)
 const waves=Array.from({length:24},(_,i)=>{
  const freq=(.06+random()*.06)*2**(i%5)
  return [freq*cos(i*24),freq*sin(i*24),random()*tau,.07/(1+i%5)]
 })
 background=new Float32Array(m*n*3)
 localLight=new Float32Array(m*n)
 for(let k=0;k<m*n;k++){
  let x=k%m,y=Math.floor(k/m),X=x*w/m,Y=y*h/n
  let grain=0
  for(const [a,b,p,weight] of waves)grain+=weight*sin(x*a+y*b+p)
  const dist=Math.hypot(X-rooftop[0],(Y-rooftop[1])*.82)/unit
  const base=.018+.052*Math.max(0,1-dist)+.9*Math.exp(-dist*dist/.041)
  const pigment=field.data[k*4]/255
  background[3*k]=base
  background[3*k+1]=grain+pigment*.21+.15-.48*y/n
  let home=0
  for(let j=0;j<3;j++){
   const [a,b]=windows[j]
   const halfWidth=(wide?[.023,.019,.028]:[.029,.047,.049])[j]
   const halfHeight=(wide?[.026,.024,.031]:[.022,.022,.023])[j]
   const q=.59*Math.max(Math.abs(X-a)/(W*halfWidth),Math.abs(Y-b)/(H*halfHeight))
   if(q<1)home=j+1+.99*smooth((1-q)*3)
  }
  if(home)background[3*k]*=1-.91*(home%1)
  background[k*3+2]=home
 }
}
function illuminate(t,lights,amount){
 const m=worldMask.canvas.width,n=worldMask.canvas.height,data=field.data
 // Deposit light near each new star. Overlapping pools blend gently.
 localLight.fill(0)
 for(const e of lights){
  if(e.past)continue
  const age=reduce?1:smooth((t-e.birth-.76)/4.6)
  if(age===0)continue
  const cx=e.x*m,cy=e.y*n
  const radius=(.14+e.p*.17)*unit*m/w*(.25+.75*age)
  const right=Math.min(m-1,Math.floor(cx+radius)),bottom=Math.min(n-1,Math.floor(cy+radius))
  for(let y=Math.max(0,Math.ceil(cy-radius));y<=bottom;y++){
   const row=1-((y-cy)/radius)**2
   for(let x=Math.max(0,Math.ceil(cx-radius));x<=right;x++){
    const weight=row-((x-cx)/radius)**2
    if(weight>0)localLight[y*m+x]+=age*weight*weight
   }
  }
 }
 const localStrength=.36*smooth(amount/.26)
 for(let i=0;i<m*n;i++){
  const offset=i*3,home=background[offset+2]
  // Ink density shifts the reveal order without imposing brightness steps.
  const grain=background[offset+1]
  const level=amount+amount*(1-amount)*Math.max(-.88,Math.min(.88,grain*1.9))
  let exposure=level+(1-level)*localStrength*localLight[i]/(1+localLight[i])
  if(home){
   const warmth=smooth((amount-.095-.14*Math.floor(home))/.32)
   exposure*=1-(home%1)*.88*(1-warmth)
  }
  const base=background[offset]
  data[i*4+3]=255*(base+(1-base)*exposure)
 }
 worldMask.putImageData(field,0,0)
 painted.globalCompositeOperation='copy'
 painted.drawImage(ground.canvas,0,0)
 painted.globalCompositeOperation="source-over"
 painted.save();painted.scale(d,d);occupants(painted,roomLayout,reduce?2.6:t);painted.restore()
 painted.globalCompositeOperation='destination-in'
 painted.drawImage(worldMask.canvas,0,0,canvas.width,canvas.height)
 ctx.drawImage(painted.canvas,0,0,w,h)
}
function along(t){
 const i=Math.floor(t*(river.length-1)),u=t*(river.length-1)-i
 const a=river[Math.max(0,i-1)],b=river[i],c=river[i+1],d=river[Math.min(i+2,river.length-1)]
 return [0,1].map(k=>b[k]+.5*u*(c[k]-a[k]+u*(2*a[k]-5*b[k]+4*c[k]-d[k]+u*(3*(b[k]-c[k])+d[k]-a[k]))))
}
let meteorStart,meteorFlight
function shootingStar(t){
 if(reduce)return
 if(meteorStart===undefined)meteorStart=t+4+5*Math.random()
 if(t<meteorStart)return
 if(!meteorFlight){
  meteorStart=t
  const angle=Math.random()*tau
  const distance=Math.min(unit*(.32+.23*Math.random()),.25*h/Math.abs(sin(angle)))
  const vx=cos(angle)*distance/w,vy=sin(angle)*distance/h
  // Choose a start that keeps both ends of the trail in the sky.
  meteorFlight={
   x:.05+Math.max(0,-vx)+Math.random()*(.9-Math.abs(vx)),
   y:.09+Math.max(0,-vy)+Math.random()*(.27-Math.abs(vy)),
   dx:vx,dy:vy,duration:.8+.55*Math.random()
  }
 }
 const m=meteorFlight,u=(t-meteorStart)/m.duration
 if(u>=1){
  meteorFlight=null
  meteorStart=t+10+20*Math.random()
  return
 }
 const fade=smooth(u/.15)*smooth((1-u)/.38)
 const dx=m.dx*w,dy=m.dy*h
 const x=m.x*w+dx*u,y=m.y*h+dy*u
 const tail=Math.min(u,.42)
 if(!tail)return
 ctx.save()
 ctx.translate(x,y)
 ctx.rotate(Math.atan2(dy,dx))
 const length=tail*Math.hypot(dx,dy)
 const trail=ctx.createLinearGradient(-length,0,0,0)
 trail.addColorStop(0,'#93baff00')
 trail.addColorStop(.7,'#cce1ff70')
 trail.addColorStop(1,'#fff3cc')
 ctx.fillStyle=trail
 for(const width of [3,.85]){
  ctx.globalAlpha=fade*(width>1?.14:.92)
  ctx.beginPath();ctx.moveTo(-length,0)
  ctx.lineTo(0,-width);ctx.lineTo(0,width);ctx.closePath();ctx.fill()
 }
 ctx.restore()
 gleam(ctx,x,y,3,'#ffe9be',fade)
}
function world(time,lights,amount,focus){
 const t=reduce?0:time,L=amount*focus
 ctx.fillStyle='#020309';ctx.fillRect(0,0,w,h)
 if(ground)illuminate(time,lights,L)
 ctx.save();ctx.globalCompositeOperation='lighter'
 for(const [x,y,phase,r] of stars){
  // Thin the field without changing the seeded sky or the city reveal.
  if(phase>4.3)continue
  const power=(.32+.09*sin(t*(.31+.47*r)+phase))*clamp((.13+L-r)*18)
  if(power<.01)continue
  if(phase<1.1)gleam(ctx,x,y,1.6+phase*1.36,'#bedcff',power)
  else pin(ctx,x,y,.7+phase*.11,'#ffe9bc',power)
 }
 // Follow the galactic band across the paper, with a gap between dust lanes.
 for(const [p,q,r,phi] of particles){
  if(p>L+.025)continue
  const u=(q+t*(.004+.003*r))%1
  const [x,axis]=band(u)
  const side=sin(phi)>0?1:-1
  const y=axis+unit*(side*(.015+.16*r**3)+.012*sin(14*u+phi+t*.28))
  const light=(.55+.45*sin(phi+t*2.2))*clamp((L+.025-p)*9)
  const starlight=(.29+.09*sin(phi+t*.81))*clamp((L+.025-p)*9)
  if(r>.984)gleam(ctx,x,y,2.1,'#ffa957',starlight)
  else pin(ctx,x,y,.4+r**4*.88,q<.6?'#ffd084':'#c6dfff',starlight)
  if(q<.12){
   const [X,Y]=along((p+t*.022)%1)
   pin(ctx,X+sin(phi)*5,Y+cos(phi)*4,1+r,'#ffde8f',light*smooth(L/.3))
   if(r>.92)haze(ctx,X,Y,14,'#ff9a3d',.48*light*smooth(L/.3))
  }
 }
 // Dim the painted galaxy and twinkles before drawing the fireworks.
 ctx.globalCompositeOperation='source-over'
 ctx.globalAlpha=1
 ctx.fillStyle=skyShade
 ctx.fillRect(0,0,w,h)
 ctx.globalCompositeOperation='lighter'
 shootingStar(t)
 windows.forEach(([x,y],i)=>haze(ctx,x,y,unit*.135,'#ffa546',(.14+.055*sin(i*17+t*2))*smooth((L-.235-.14*i)/.32)))
 ctx.restore()
}

// A separate field of calligraphic traces. The starting position, pressure
// and random signature are shared. Follow the local curl with two filaments.
function filament(e,t){
 if(t<0)return
 const s=reduce?10:t
 const alpha=smooth(s/.6)*(e.past?.075:.70-.52*smooth((s-3)/4))
 const life=clamp(s/3.6)
 const key=parseInt(e.key.slice(-6),16)
 const phase=key%727,spin=key%2?1:-1
 const x=e.x*w,y=e.y*h
 const [ox,oy]=band(.15+.7*(phase/727))
 const length=Math.hypot(x-ox,y-oy)
 const initial=Math.atan2(y-oy,x-ox)
 const turns=.65+(phase%29)*.046
 const visible=e.past?95:320
 seed=key+1
 ctx.save();ctx.globalCompositeOperation='lighter'
 for(let i=0;i<visible;i++){
  const f=i/visible
  if(f>life)break
  const p=f**1.18
  const radius=length*(1-p*.84)
  const a=initial+spin*p*turns
  const width=unit*(.005+.031*e.p)*sin(p*pi)
  const thread=i%3===1?1:-1
  const wave=sin(phase+p*14+.36*sin(t))*width*thread
  const offset=wave+width*(random()+random()-1)*1.26
  const X=ox+cos(a)*(radius+offset)+sin(phase+p*23)*width*.83
  const Y=oy+sin(a)*(radius+offset)
  const flicker=.66+.33*sin(t*1.45+random()*6+phase)
  const opacity=alpha*(1-f*f)*flicker
  pin(ctx,X,Y,.48+random()**4*1.3,i%3?e.tone:'#fff4d0',opacity)
  if(i%47===0)haze(ctx,X,Y,5,e.tone,opacity*.31)
 }
 ctx.restore()
}
