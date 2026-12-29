const threshold=10
let finaleAt=null, nextShell=0, show=[],serial=0
// Each path follows a roof edge in the portrait or landscape painting.
// The last number is an adult's height at that depth in the scene.
const terraces=[
 [
  [8,1197,104,1205,49],[705,1044,843,1021,39],[340,1257,540,1285,54],
  [536,1422,733,1432,64],[9,895,209,939,34],[495,951,633,932,29],
  [634,1171,851,1118,44],[224,920,331,914,27],[731,800,849,788,23],
  [310,1431,491,1412,58],[197,804,291,795,22],[818,928,938,923,28],
  [285,1039,421,1016,38],[455,1158,548,1128,38],[733,1362,805,1345,37],
  [302,862,453,858,24],[748,1435,907,1452,51]
 ],[
  [207,733,347,733,46],[728,652,866,653,32],[1173,745,1370,745,49],
  [554,884,724,884,55],[4,697,156,697,34],[1018,835,1114,835,43],
  [552,702,734,672,38],[1384,697,1540,697,35],[584,576,647,576,21],
  [1372,567,1493,567,24],[1562,598,1666,598,27],[288,627,379,605,21],
  [769,791,835,791,34],[1119,661,1177,661,27],[1266,604,1350,604,25],
  [67,576,155,576,22],[1476,858,1629,829,44]
 ]
]
// Arrival order, spot on the path, direction of approach, pose, heights.
// The first to arrive walks farthest. A later arrival can join them.
const gatherings=[
 [[0],.68,1,'watch',[.98]],
 [[7],.35,-1,'watch',[1.04]],
 [[1,2],.57,1,'hands',[.94,1.01]],
 [[5,6,8],.47,1,'hug',[.91,1,.71]],
 [[10,13],.58,1,'hands',[.98,.77]],
 [[15],.49,-1,'watch',[1]],
 [[9,11,16],.48,-1,'hug',[1,.93,.86]],
 [[12,14],.44,-1,'hug',[.94,1]],
 [[17,18],.46,-1,'hands',[1,.93]],
 [[3,4],.45,-1,'hug',[1,.92]],
 [[19],.62,1,'watch',[1]],
 [[20,21],.35,-1,'hands',[1,.83]],
 [[22,24,26],.59,1,'hands',[1,.7,.97]],
 [[23,25,27],.51,-1,'hug',[.92,1,.82]],
 [[28,29,30],.5,1,'hug',[.96,1,.7]],
 [[31,32],.4,-1,'hands',[.95,1]],
 [[33,34,35],.46,-1,'hands',[1,.72,.93]]
]
const entrances=[]
const blend=(a,b,f)=>a+(b-a)*f
function stroke(points,color,r){
 ctx.beginPath()
 for(const [x,y] of points)ctx.lineTo(x,y)
 ctx.lineWidth=r;ctx.strokeStyle=color;ctx.stroke()
}
function circle(x,y,r,color){
 ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=color;ctx.fill()
}
// Each half-stride has one stationary boot and one swinging past it.
// Shortened first and last steps bring the body to rest over both feet.
function walker(i,age,start,end,height,groundY,dir){
 const distance=Math.abs(end-start)
 const steps=Math.max(2,Math.round(distance/(height*.345)))
 const beat=.326+.028*sin(i*3.51)
 const phase=clamp(age/((steps+1)*beat))*(steps+1)
 const pos=phase<1?.5*phase**2:phase>steps?steps-.5*(steps+1-phase)**2:phase-.5
 const k=Math.min(steps-1,Math.floor(pos)),u=pos-k
 const stride=(end-start)/steps
 const x=start+stride*pos, y=groundY(x)
 const travel=smooth(phase)*smooth(steps+1-phase)
 const feet=[-1,1].map((side,index)=>{
  const planted=k%2===index
  const contact=j=>{
   if(j<0)return start+side*height*.06
   if(j>=steps-1)return end+(j===steps-1?-dir:dir)*height*.072
   return start+(j+.5)*stride
  }
  const X=planted?contact(k):blend(contact(k-1),contact(k+1),smooth(u))
  return [X,groundY(X)-(planted?0:height*.078*sin(pi*u))]
 })
 const bob=travel*.029*height*sin(pi*u)**2
 const settle=smooth((phase-steps+.36)/1.36)
 const step=travel*sin(pos*pi)
 return {i,x,y,height,feet,dir,step,bob,settle,travel,lean:0,arms:{},outfit:wardrobe[i],coat:wardrobe[i].coat}
}
function drawPerson(p,t,width=w){
 const {i,x,y,height,step,bob,dir,feet,travel,settle,coat,lean,arms}=p
 const s=height/50
 const ink='#121527', {pants,sleeve}=p.outfit
 const sway=settle*(.46*sin(t*1.36+i)+.28*sin(t*.61-i))
 // Keep feet planted and leave joined hands in place.
 const elapsed=trackingRoof&&!reduce&&greetingId===i+1?clock()-greetingUntil+3.6:0
 const act=Math.max(0,Math.min(1,elapsed/2.4))
 const energy=act>0&&act<1?sin(Math.PI*act):0
 const role=i%4, wiggle=energy*sin(act*Math.PI*8)
 const hipY=y-18*s-bob+energy*(1.4+1.4*cos(act*Math.PI*8))*s
 const cx=x+(travel*dir*1.9+lean*3.6+sway+wiggle*2.2)*s
 const cy=hipY-(16+.38*sin(t*1.83+i))*s
 const shoulder=(5.1-travel*2.9)*s
 for(const [fx,fy] of feet){
  const hip=x+(travel?0:Math.sign(fx-x)*s*1.9)
  const bend=dir*(1+Math.max(0,1-(fy-hipY)/(18*s))*12)*travel*s
  stroke([[hip,hipY-6*s],[(hip+fx)*.5+bend,(hipY+fy)*.5],[fx,fy-2*s]],pants,4.2*s)
  stroke([[fx,fy-5*s],[fx,fy-1.5*s],[fx+dir*2.1*s,fy-1.5*s]],ink,3.4*s)
 }
 dressNeighbor(p,cx,cy,s,t)
 const hx=cx+(lean*1.6+dir*(1.6-2.6*settle))*s,hy=cy-9*s+Math.abs(lean)*s
 stroke([[cx,cy],[hx,hy]],ink,4*s)
 const facing=travel>.35?dir:(x<width*.54?1:-1)
 if(energy){
  ctx.save()
  ctx.translate(hx,hy)
  ctx.scale(s*energy,s*energy)
  for(const d of [-1,1]){
   if(role===0){
    // Floppy rabbit ears
    const ear=[[3*d,-5],[5*d+wiggle*3,-15],[7*d+wiggle*6,-21+3*d*wiggle]]
    stroke(ear,'#ffe5ca',5)
    stroke(ear,'#ef8e8a',2)
   }else if(role===1){
    const tip=[d*10+wiggle*5,-14+wiggle*d*4]
    stroke([[d*3,-5],[d*9,-9],tip],'#ffdd87',1.5)
    circle(...tip,3.6,d<0?'#71e3dd':'#ff8476')
   }else if(role===2){
    circle(d*5,-8+wiggle*d*2,5,'#ffe6b3')
    circle(d*5+wiggle,-8+wiggle*d*2,2.7,'#743940')
   }
  }
  if(role===3){
   ctx.rotate(wiggle*.36)
   ctx.fillStyle='#ef775d'
   ctx.beginPath();ctx.moveTo(-7,-5);ctx.lineTo(0,-23);ctx.lineTo(7,-5);ctx.fill()
   stroke([[-4,-11],[3,-15]],'#ffdc75',3)
   circle(0,-23,3,'#fff3be')
  }
  ctx.restore()
 }
 const left=trackingRoof&&greetingId===i+1?greetingUntil-clock():0
 const turn=reduce?Number(left>0):smooth(clamp((3.6-left)/.45))*smooth(clamp(left/.5))
 ctx.save()
 ctx.translate(hx,hy)
 ctx.rotate(turn*(wiggle*.12-facing*.07))
 ctx.translate(-hx,-hy)
 winterHat(p,hx,hy,s,facing)
 if(turn>0){
  // Reveal the near cheek first, then bring the far eye around.
  ctx.save()
  ctx.translate(hx,hy)
  ctx.scale(facing*s,s)
  ctx.beginPath()
  ctx.arc(0,0,4.55,0,Math.PI*2)
  ctx.clip()
  ctx.translate(4.5*(1-turn),.55)
  ctx.scale(turn,1)
  const skin=['#ffce99','#d99563','#f6b77f','#b87952','#ffdbad'][i%5]
  ctx.beginPath()
  ctx.moveTo(-3.9,-.35)
  ctx.quadraticCurveTo(-4,4.1,0,4.1)
  ctx.quadraticCurveTo(4,4.1,3.9,-.35)
  ctx.quadraticCurveTo(0,-1.2,-3.9,-.35)
  ctx.fillStyle=skin;ctx.fill()
  for(const side of [-1,1]){
   circle(side*2.55,1.6,.73,'#e8796588')
   if(!reduce&&Math.abs(left-2.12)<.09)stroke([[side*1.6-.5,.68],[side*1.6+.5,.68]],ink,.44)
   else circle(side*1.6,.56,.53,ink)
  }
  ctx.beginPath();ctx.moveTo(-1.23,1.96)
  ctx.quadraticCurveTo(0,3.45,1.23,1.96)
  ctx.strokeStyle='#672d30';ctx.lineWidth=.53;ctx.stroke()
  ctx.restore()
 }
 ctx.globalAlpha*=1-turn
 stroke([[hx+facing*3.4*s,hy],[hx+facing*4.7*s,hy-settle*2.6*s]],'#ffcc86',1.65*s)
 ctx.restore()
 for(const side of [-1,1]){
  const sx=cx+side*shoulder
  const point=p.point&&side===facing?settle*(.91+.09*sin(1.66*t+i)):0
  let tx=sx+(side*(2.6+12*point-2*travel)+step*side*dir*9)*s,ty=cy+(15-32*point-Math.abs(step)*2)*s
  const join=arms[side]
  if(!join&&energy){
   const lift=role===2?Math.abs(wiggle):energy
   tx=blend(tx,sx+side*(12+4*wiggle)*s,lift)
   ty=blend(ty,cy+(-10+6*wiggle*side)*s,lift)
  }
  if(join){tx=blend(tx,join.x,join.f);ty=blend(ty,join.y,join.f)}
  const elbow=[(sx+tx)*.5-(side*1.1+dir*travel*2)*s,(cy+ty)*.5+(join?2*join.f:1.4)*s]
  stroke([[sx,cy],elbow,[tx,ty]],coat,sleeve*s)
  circle(tx,ty,1.38*s,'#e4aa6d')
 }
 p.shoulder=[cx,cy]
}
function audience(now){
 const roofs=terraces[+wide]
 const [ox,oy]=place([0,0]),[ex,ey]=place([1,1])
 const sx=(ex-ox)/(wide?1671:941),sy=(ey-oy)/(wide?941:1672)
 const scale=Math.min(sx*1.1,Math.max(sx*.78,sy))
 // The crowd fills the roofs by wish five, independently of the finale.
 const crowd=[0,3,9,17,26,36][Math.min(5,localCount+remoteCount)]
 const first=entrances.length
 while(entrances.length<crowd){
  entrances.push(now+(reduce?0:(entrances.length-first)*.045))
 }
 drawGatherings(now,roofs,ox,oy,sx,sy,scale,entrances,focus,reduce,w)
}
function drawGatherings(now,roofs,ox,oy,sx,sy,scale,entrances,focus,still,width){
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round'
 for(const [n,[ids,center,dir,pose,heights]] of gatherings.entries()){
  if(entrances[ids[0]]===undefined)continue
  const [a,b,c,d,sz]=roofs[n]
  const base=sz*scale,left=ox+a*sx,right=ox+c*sx
  const groundY=x=>oy+sy*blend(b,d,(x-left)/(right-left))
  const mid=blend(left,right,center)
  const gap=base*(pose==='hands'?.59:ids.length===3?.333:.305)
  const group=[]
  const hugs=[]
  let previous=-Infinity
  for(const [j,i] of ids.entries()){
   if(entrances[i]===undefined)break
   const startTime=Math.max(entrances[i],previous+.94)
   previous=startTime
   const age=still?20:now-startTime
   if(age<0)break
   const end=mid+dir*((ids.length-1)/2-j)*gap
   const start=dir>0?left:right
   const p=walker(i,age,start,end,base*heights[j],groundY,dir)
   p.opacity=smooth(age/.44)*focus
   p.point=pose==='watch'&&i!==15
   group.push(p)
  }
  group.sort((a,b)=>a.x-b.x)
  for(let j=1;j<group.length;j++){
   const l=group[j-1],r=group[j],f=Math.min(l.settle,r.settle)
   if(!f)continue
   if(pose==='hands'){
    const hand={x:(l.x+r.x)/2,y:Math.max(l.y-l.height*.39,r.y-r.height*.39),f}
    l.arms[1]=r.arms[-1]=hand
   }else{
    const tilt=ids.length===2?.68:.46
    l.lean+=tilt*f;r.lean-=tilt*f
    const taller=l.height>r.height?l:r
    taller.arms[taller===l?1:-1]={x:taller.x,y:taller.y-taller.height*.64,f}
    hugs.push({l,r,f})
   }
  }
  for(const p of group){
   ctx.globalAlpha=p.opacity
   drawPerson(p,still?0:now,width)
  }
  for(const {l,r,f} of hugs){
   // The taller neighbor folds an arm across the other's shoulders.
   const [a,b]=l.height>r.height?[l,r]:[r,l]
   const sign=a===l?1:-1
   const [x,y]=a.shoulder,[u,v]=b.shoulder
   const handX=blend(x+sign*a.height*.08,u+sign*b.height*.12,f)
   const handY=blend(y+a.height*.26,v+b.height*.066,f)
   ctx.globalAlpha=focus*f
   const path=[[x,y],[(x+handX)/2,blend(y,handY,.46)+a.height*.025],[handX,handY]]
   stroke(path,'#e8bc844a',a.height*.105)
   stroke(path,a.coat,a.height*a.outfit.sleeve/50)
   circle(handX,handY,a.height*.04,'#edba81')
  }
 }
 ctx.restore()
}
