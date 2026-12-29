const digits='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
// Encode an evenly spaced point cloud. Separate pen strokes stay separate.
function encode(lines){
 let dots=[],left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
 for(const line of lines){
  for(let j=0;j<line.length;j++){
   const [x,y]=line[j], [a,b]=line[j-1]||line[j]
   const steps=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/3))
   for(let k=1;k<=steps;k++)dots.push([a+(x-a)*k/steps,b+(y-b)*k/steps])
   left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom)
  }
 }
 const span=Math.max(right-left,bottom-top)
 if(span<14)return null
 const cx=(left+right)/2,cy=(top+bottom)/2
 const length=Math.min(144,dots.length)
 let shape=''
 for(let i=0;i<length;i++){
  const [x,y]=dots[Math.round(i*(dots.length-1)/(length-1))]
  shape+=digits[Math.round(31.5+61*(x-cx)/span)]+digits[Math.round(31.5+61*(y-cy)/span)]
 }
 return {shape,x:Math.min(.71,Math.max(.29,cx/w)),y:Math.min(.5,Math.max(.2,.30*unit/h,cy/h))}
}
function traceBurst(e,t){
 if(t<0||t>3.55)return
 const color=e.tone,R=unit*(.38+.19*e.p)
 ctx.save();ctx.translate(e.x*w,e.y*h);ctx.globalCompositeOperation='lighter'
 haze(ctx,0,0,R*.65,color,.44*Math.exp(-3*t))
 seed=parseInt(e.key.slice(0,6),36)%2147483646+1
 const n=e.shape.length/2
 for(let i=0;i<Math.max(215,n*3);i++){
  const k=(i%n)*2
  const a=random()*tau,r=random()**2*R*.041
  const x=R*(digits.indexOf(e.shape[k])-31.5)/61+r*cos(a)
  const y=R*(digits.indexOf(e.shape[k+1])-31.5)/61+r*sin(a)
  const u=t-.13*random(),life=2.1+1.35*random(),size=.7+2.1*random()
  const drag=3.3+random()*2,drift=random()-.5
  if(u<=0||u>=life)continue
  const fade=clamp((life-u)/1.12)*(.72+.28*sin(9*u+a))
  for(let j=0;j<5;j++){
   const v=u-j*.041
   if(v<0)break
   const spread=1-Math.exp(-v*drag)
   const fall=Math.max(0,v-1.32)**2
   const X=x*spread+fall*R*.1*drift
   const Y=y*spread+R*(fall*(.18+.11*drift)-.09*sin(spread*pi))
   const opacity=fade*(1-j/5)**2
   if(j===0&&i%8===0)haze(ctx,X,Y,9,color,opacity*.47)
   pin(ctx,X,Y,size*(1-j*.13),j||i%4?color:'#fffadc',opacity)
  }
 }
 ctx.restore()
}
function newYearGreeting(t){
 if(t>=6.5||(!reduce&&t<.76))return
 const size=Math.min(w*.094,h*.079),y=h*.153
 ctx.save()
 ctx.globalCompositeOperation='source-over'
 ctx.globalAlpha=reduce?1:Math.min(1,(t-.76)/.46,(6.5-t)/1.25)
 ctx.translate(w/2,y)
 ctx.font='italic '+size+'px Georgia,serif'
 ctx.textAlign='center'
 ctx.textBaseline='middle'
 ctx.shadowColor='#070a22'
 ctx.shadowBlur=size*.3
 ctx.strokeStyle='#0b1029aa'
 ctx.lineWidth=size*.075
 ctx.strokeText('Happy New Year',0,0,w*.79)
 ctx.shadowColor='#ffae46'
 ctx.shadowBlur=size*.22
 ctx.fillStyle='#fff1bf'
 ctx.fillText('Happy New Year',0,0,w*.79)
 ctx.restore()
}
function finale(now){
 if(finaleAt===null&&localCount+remoteCount>=threshold&&progress>.53&&!solo&&!drawing){
  finaleAt=now;nextShell=now+1.35
  if(!reduce){
   const opening=[[.12,.39,.08],[.22,.21,.24],[.34,.46,.12],[.5,.28,.53],[.66,.46,.12],[.78,.21,.24],[.88,.39,.08]]
   const seed=100000+Math.floor(Math.random()*899990)
   opening.forEach(([x,y,p],i)=>{
    show.push({x,y,key:String(seed+i),p,tone:tones[i%tones.length],shape:null,birth:now,auto:true})
   })
   if(enabled)setTimeout(()=>{if(!solo&&!drawing)noise(.21)},760)
  }
  el('poem').classList.remove('show')
  el('keepsake').classList.add('ready')
  el('hint').textContent=''
 }
 if(finaleAt===null||solo||drawing)return
 if(reduce){
  // Hold a quiet, fully opened tableau for reduced-motion viewers.
  const custom=events.findLast(e=>e.shape&&!e.past)?.shape
  for(const [i,x] of [.23,.52,.78].entries()){
   explosion({x,y:[.34,.24,.37][i],key:'31415'+i,p:.27,tone:tones[i],
    shape:i===1?custom:null,auto:true},1.49)
  }
  newYearGreeting(now-finaleAt)
  return
 }
 if(now>=nextShell){
  const shapes=events.filter(e=>e.shape&&!e.past)
  const pattern=serial%3===1&&shapes.length?shapes[Math.floor(serial/3)%shapes.length].shape:null
  const x=.2+.6*((serial*.618+.18)%1)
  const key=(100000+Math.floor(Math.random()*900000)).toString()
  const y=serial<2 ? .345 : Math.max(.27*unit/h,.18+.21*Math.random())
  show.push({x:pattern ? .3+x*.4 : x,y,key,p:.24+.53*Math.random(),tone:tones[serial%tones.length],shape:pattern,birth:now,auto:true})
  serial++
  nextShell=now+.93+Math.random()*.72
  if(enabled)setTimeout(()=>{if(!solo&&!drawing)noise(.15)},745)
 }
 show=show.filter(e=>now-e.birth<4.5)
 for(const e of show)explosion(e,now-e.birth)
 newYearGreeting(now-finaleAt)
}
