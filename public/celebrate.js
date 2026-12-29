const digits='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
// Keep original stroke detail locally, with a compact point cloud for /lights.
const sparkCache=new Map()
function rememberShape(shape,sparks){
 if(sparkCache.size>=48)sparkCache.delete(sparkCache.keys().next().value)
 sparkCache.set(shape,sparks)
 return sparks
}
function encode(lines){
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity,total=0
 for(const line of lines)for(let i=0;i<line.length;i++){
  const [x,y]=line[i]
  left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom)
  if(i)total+=Math.hypot(x-line[i-1][0],y-line[i-1][1])
 }
 const span=Math.max(right-left,bottom-top)
 if(span<14)return null
 const cx=(left+right)/2,cy=(top+bottom)/2
 const dots=[],spacing=Math.max(span/64,total/528)
 for(const line of lines){
  let next=0
  for(let i=1;i<line.length;i++){
   const [x,y]=line[i-1],dx=line[i][0]-x,dy=line[i][1]-y
   const len=Math.hypot(dx,dy)
   while(next<len){
    dots.push([x+dx*next/len,y+dy*next/len])
    next+=spacing
   }
   next-=len
  }
  if(line.length)dots.push(line.at(-1))
 }
 const length=Math.min(144,dots.length)
 let shape=''
 for(let i=0;i<length;i++){
  const [x,y]=dots[Math.round(i*(dots.length-1)/(length-1))]
  shape+=digits[Math.round(31.5+61*(x-cx)/span)]+digits[Math.round(31.5+61*(y-cy)/span)]
 }
 rememberShape(shape,dots.map(([x,y])=>[16*(x-cx)/span,16*(y-cy)/span,Math.random(),Math.random()]))
 return {shape,x:Math.min(.71,Math.max(.29,cx/w)),y:Math.min(.5,Math.max(.2,.30*unit/h,cy/h))}
}
function sharedSparks(shape){
 const sparks=[]
 for(let i=0;i<shape.length;i+=2){
  const x=16*(digits.indexOf(shape[i])-31.5)/61,y=16*(digits.indexOf(shape[i+1])-31.5)/61
  const [a,b]=sparks.at(-1)||[x,y]
  const gap=Math.hypot(x-a,y-b)
  const n=gap>0&&gap<1.2?Math.min(4,Math.ceil(gap*4)):1
  for(let j=1;j<=n;j++)sparks.push([a+(x-a)*j/n,b+(y-b)*j/n,Math.random(),Math.random()])
 }
 return rememberShape(shape,sparks)
}
function traceBurst(e,t){
 if(t<0||t>4.54)return
 const sparks=sparkCache.get(e.shape)||sharedSparks(e.shape)
 const scale=Math.min(w*.041,h*.023,w*Math.min(e.x,1-e.x)/8.4,h*e.y/8.4)
 renderShapeSparks(sparks,t+Math.min(.3,Math.max(0,t-1.5)),e.x*w,e.y*h,scale,e.tone)
}
function renderShapeSparks(sparks,age,cx,cy,scale,tone){
 ctx.save()
 ctx.translate(cx,cy)
 ctx.globalCompositeOperation='lighter'
 for(const [x,y,a,b] of sparks){
  const u=age-a*.12
  if(u<=0)continue
  const opacity=clamp((3.45+b*.96-u)/1.15)*(.81+.19*sin(10*u+a*tau))
  if(!opacity)continue
  for(let j=0;j<4;j++){
   const v=u-j*.038
   if(v<=0)break
   const spread=1-Math.exp(-v*(5+a))
   const fall=Math.max(0,v-2.1)**2
   const X=scale*((x+.14*(a-.5))*spread+fall*(b-.5))
   const Y=scale*((y+.14*(b-.5))*spread-1.3*sin(pi*spread)+fall*(1.5+a))
   const r=Math.max(1,scale*.095)*(1+a*.65)
   if(!j&&b>.72)haze(ctx,X,Y,r*5,tone,opacity*.42)
   pin(ctx,X,Y,r,b>.52?'#fff6dd':tone,opacity*(1-j/4)**2)
  }
 }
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
 show=show.filter(e=>now-e.birth<5.3)
 for(const e of show)explosion(e,now-e.birth)
}
