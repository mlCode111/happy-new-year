// Coordinates on the two original paper paintings. Borrow a strip of nearby
// sky behind the moving silhouette, leaving the roof edge and windows intact.
let stage
function setStage(image,W,H,left,top){
 const sx=W/image.naturalWidth,sy=H/image.naturalHeight
 const [x,y]=wide?[441,733]:[207,1212]
 if(ground)coverFigure(ground,image,left,top,sx,sy,wide)
 const size=.74*Math.min(sx*1.08,Math.max(sx*.97,sy))
 stage={x:left+sx*x,y:top+sy*y,size}
 rooftop=[stage.x+size*23,stage.y-size*109]
}
function coverFigure(ground,image,left,top,sx,sy,wide){
 ground.save()
 ground.translate(left,top);ground.scale(sx,sy)
 ground.clip(new Path2D(wide
  ?'M409 731 L403 720 L428 673 L446 676 L445 708 L438 733 L430 733 L433 721 L421 732Z'
  :'M187 1206 L198 1151 L213 1151 L213 1213 L194 1212 L195 1205 Z'))
 ground.drawImage(image,wide?-46:-31,wide?0:-2)
 ground.restore()
}

const paperCuts=new Map()
function cut(path,color,edge,width=1){
 if(!paperCuts.has(path))paperCuts.set(path,new Path2D(path))
 const shape=paperCuts.get(path)
 ctx.fillStyle=color;ctx.fill(shape)
 if(edge){ctx.lineWidth=width;ctx.strokeStyle=edge;ctx.stroke(shape)}
}

// Profiles adapted from the supplied illustration. The reference pose is
// anchored at the prince's shoes (330, 678) and the fox's haunches.
const outline='#473427'
function wash(x,y,u,v,...colors){
 const g=ctx.createLinearGradient(x,y,u,v)
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
 return g
}
// The brush bends from the base outward. Integrating the tangent keeps
// its length constant even when its white tip curls right up.
function foxBrush(t,look,trail=0){
 const upper=[],lower=[]
 let x=272,y=661
 const sweep=.5+.5*sin(1.75*t+.82*sin(t*.83))
 for(let i=0;i<=32;i++){
  const u=i/32
  const bend=.33+.38*sweep+.24*look-.13*gust(t-.4*u)
  const angle=blend(-.28+u*bend+u*u*(.56+.2*sin(3.2*t-u*4))+.1*u*sin(t*4-5*u),-.81+.56*u+.21*sin(pi*u),trail)
  const width=(5.3+6.3*sin(pi*u))*(1-smooth((u-.73)/.27))
  upper.push([x+width*sin(angle),y-width*cos(angle)])
  lower.push([x-width*sin(angle),y+width*cos(angle)])
  x-=2.16*cos(angle);y-=2.16*sin(angle)
 }
 function tuft(points,fill,edge){
  ctx.beginPath()
  for(const p of points)ctx.lineTo(...p)
  ctx.fillStyle=fill;ctx.fill()
  if(edge){ctx.lineWidth=1.5;ctx.strokeStyle=outline;ctx.stroke()}
 }
 tuft([...upper,...lower.slice().reverse()],wash(262,657,257,681,'#ffbf3f','#f78a14','#b5450b'),true)
 const notch=(i,f)=>upper[i].map((v,k)=>v+(lower[i][k]-v)*f)
 tuft([...upper.slice(22),...lower.slice(22).reverse(),notch(24,.75),notch(21,.56),notch(24,.42),notch(20,.22)],'#fff1bc')
}
// The same gust reaches the hair, the scarf and finally the fox.
const gust=t=>.56*sin(1.68*t)+.31*sin(2.81*t+.8)+.13*sin(4.9*t)
const princeStep=19
const foxStep=-6
function foxEar(side,t,look){
 const phase=(t+(side<0?.8:2.45))%(side<0?5.36:4.31)
 const pulse=(p,d)=>Math.exp(-(((phase-p)/d)**2))
 const flick=.39*pulse(.95,.115)+.29*pulse(1.28,.09)
 ctx.save()
 ctx.translate(6*side-2,-17)
 ctx.rotate(.18-.1*gust(t-.33)+side*(.24+flick-.14*look))
 ctx.scale(side,1)
 cut('M-7 -3 Q-4 -13 3 -21 Q8 -12 6 2 L3 5Z',wash(0,-21,0,-1,'#713019','#ed690c','#ffa325'),'#512811',1.25)
 cut('M-2 -13 L3 -21 L5 -11 L2 -15Z','#47211a')
 cut('M-4 -6 L2 -16 L2 -7Z','#ffce72')
 ctx.restore()
}
function foxHead(t,look,x,y,rotation,turn=1,skyward=false){
 ctx.save();ctx.translate(x,y-10)
 ctx.scale(turn<0?-1:1,1)
 ctx.rotate(rotation*Math.abs(turn));ctx.translate(0,10)
 foxEar(-1,t,look);foxEar(1,t,look)
 const z=Math.abs(turn)
 cut('M-10 0 L-17 -4 L-13 -7 L-16 -9 L-12 -12 Q-12 -24 1 -24 Q12 -24 14 -13 L15 -8 Q15 2 4 3 L-6 5 L-4 2Z',wash(-14,-8,9,-19,'#c65212','#ff8e13','#ffc145'),'#543222',1.4)
 if(skyward){
  // A sliver of pale cheek beyond the right ear, seen from behind.
  cut('M11 -14 Q15 -13 18 -11 Q16 -6 10 -4 L12 -8 L8 -7Z','#ffe2a0','#91441e',.8)
  cut('M-10 -12 Q-1 -21 11 -15 L14 -8 L10 -9 L13 -4 L4 1 L-3 2Z',wash(-8,0,8,-17,'#e56811','#ff9417','#ffc653'))
 }else if(z>.12){
  ctx.save();ctx.globalAlpha*=smooth((z-.12)/.56);ctx.translate(4,0);ctx.scale(.57+.43*z,1)
  cut('M2 -19 Q7 -18 10 -14 L22 -10 Q15 1 1 3 L-6 1Z','#ff9c1e')
  hairline('M9 -15 L22 -10 Q15 1 2 3',outline,1.2)
  cut('M-11 -7 Q-3 -12 6 -8 Q14 -6 21 -10 Q14 1 1 3 L-6 1 L-3 -1Z','#fff0c2')
  hairline('M11 -5 Q15 -5 18 -7','#7b492c',.85)
  oval(21,-10,3,2.45,'#2d1e22',-.28)
  circle(5,-14,2.1,'#301b18');circle(5.48,-14.83,.72,'#fff9d1')
  ctx.restore()
 }
 ctx.restore()
}
function restingBody(){
 const fur=wash(253,648,299,645,'#a93c17','#ef7215','#ffac2b','#ce5211')
 cut('M272 609 Q271 621 265 629 L269 627 Q264 635 262 645 C245 658 250 676 270 677 Q282 679 292 675 Q307 665 293 646 Q294 636 290 627 L294 630 Q289 619 292 611Z',fur,outline,1.55)
 cut('M269 616 Q282 623 292 614 L288 625 L285 622 L280 631 L277 625 L272 627Z','#ffb542')
 hairline('M261 651 Q249 668 267 672 M292 650 Q302 663 289 671','#b54815',1.25)
 hairline('M282 633 Q277 644 280 653','#ffc46299',1.6)
}
function seatedFox(t,look,landscape=wide,aim=1.08){
 ctx.save()
 if(!landscape)ctx.translate(0,-3.8)
 ctx.transform(1,0,-.075,1,.075*677,0)
 restingBody()
 foxBrush(t,look)
 foxHead(t,look,283,615,.14-.045*(aim-1)-.055*look+.025*sin(t*.79),1,true)
 ctx.restore()
}
function princePose(){
 const left=greetingId===0?greetingUntil-clock():0
 const age=3.6-left
 const phase=(delay,duration,back)=>reduce?Number(left>0):
  smooth(clamp((age-delay)/duration))*smooth(clamp(left/back))
 const head=phase(0,.76,.88),body=phase(.13,.86,.68)
 const pivot=Math.sin(Math.PI*body)
 const sway=reduce?0:body*Math.sin(age*3.2)
 return {head,body,pivot,sway,shift:2.6*body+3.1*pivot+.55*sway,
  dip:2.3*pivot+.55*sway,tilt:.065*body+.085*pivot}
}
function turnShoulders(pose){
 const {shift,dip,tilt,pivot}=pose
 ctx.translate(shift,dip)
 ctx.rotate(tilt)
 ctx.scale(1-.19*pivot,1)
}
function prince(t,look,aim=1.13,pose=princePose()){
 ctx.save();ctx.translate(330+princeStep,581)
 const sage=wash(-14,43,16,40,'#899744','#cad269','#b3bf55','#819344')
 const skin='#f7c58a'
 // Relaxed shoulders and two heels seen from the neighboring roof.
 cut('M-15 93 L-3 93 L-2 99 Q-9 102 -17 99Z M4 93 L16 93 L19 98 Q12 101 4 99Z','#352329',outline)
 cut('M-12 36 L13 36 Q13 67 18 95 Q11 98 3 96 L0 56 L-2 96 Q-10 98 -18 95 Q-12 61 -12 36Z',sage,outline,1.45)
 cut('M-12 39 L13 39 L12 45 Q1 42 -12 46Z M0 55 L5 86 L3 95Z','#63723888')
 hairline('M-9 66 L-12 91 M11 76 L13 91','#7e8c41',.9)
 // Pivot above the belt. The feet stay rooted to the roof.
 turnShoulders(pose)
 for(const side of [-1,1]){
  ctx.save();ctx.scale(side,1)
  ctx.translate(11,9);ctx.rotate(-.09*pose.body+side*.19*pose.pivot-.035*pose.sway);ctx.translate(-11,-9)
  cut('M12 19 L19 20 L19 46 Q23 54 17 55 Q13 54 14 47Z',skin,outline,1.15)
  cut('M7 4 Q19 4 21 23 L12 25 L7 14Z',sage,outline,1.2)
  ctx.restore()
 }
 cut('M-9 3 Q0 0 10 4 Q16 9 13 24 L14 36 Q0 40 -14 36 L-13 24 Q-16 8 -9 3Z',sage,outline,1.35)
 hairline('M-11 11 Q0 15 11 11 M1 14 L0 32 M-11 26 L-7 33 M12 27 L9 33','#788741',.9)
 cut('M-14 33 Q0 36 14 33 L14 39 Q0 42 -14 39Z','#ca852c','#603416',1.1)
 cut('M-6 -13 L-6 4 L6 4 L7 -13Z',skin,outline,1)
 // Back of the head, with just the right cheek catching the light.
 ctx.save();ctx.translate(2,-18)
 const remaining=greetingId===0?greetingUntil-clock():0
 const turn=pose.head,arc=Math.sin(Math.PI*turn)
 ctx.translate(-2*turn+2.5*arc,turn+2*arc+.6*pose.sway)
 ctx.rotate((1-turn)*(.13-.05*(aim-1)-.065*look+.018*sin(t*.9))-.14*turn+.11*arc)
 ctx.save();ctx.globalAlpha*=1-turn
 cut('M6 -13 Q21 -14 20 1 Q20 11 9 14 L-6 11Z',wash(9,12,20,-5,'#e89c52','#ffda99','#fff0bd'),outline,1.2)
 ctx.restore()
 const gold=wash(-9,16,5,-23,'#d98b1a','#ffc62b','#ffdf4a','#fff49a')
 ctx.save();ctx.transform(1,-.05*gust(t),.07*gust(t),1,0,0)
 cut('M-13 13 L-20 14 L-17 8 L-26 7 L-21 2 L-27 -3 L-21 -6 L-25 -13 L-17 -12 L-18 -20 L-10 -17 L-7 -25 L-1 -21 L5 -27 L7 -20 L15 -23 L14 -17 L22 -16 L18 -11 L23 -7 L18 -6 Q17 1 13 5 L16 8 L10 9 L9 15 L4 13 L0 17 L-5 14 L-12 18Z',gold,'#925818',1.25)
 cut('M-18 -7 L-12 -8 L-13 -14 L-7 -12 L-3 -19 L2 -15 L10 -18 L6 -12 L13 -11 Q1 -12 -6 -5 L-8 -9Z','#fff195')
 hairline('M-19 1 L-12 5 L-13 1 M-7 10 L-3 7 L-2 11 M5 9 Q10 6 11 1','#de941d',1)
 ctx.restore()
 if(turn>0){
  ctx.save()
  ctx.translate(16*(1-Math.sin(turn*Math.PI/2)),arc)
  ctx.scale(.13+.87*Math.sin(turn*Math.PI/2),1)
  ctx.globalAlpha*=Math.min(1,turn*4)
  cut('M-16 -5 Q-18 2 -15 8 Q-10 17 0 17 Q12 17 16 6 L16 -7 L10 -4 L7 -11 Q4 -5 -3 -3 L-2 -9 Q-7 -3 -12 -2 L-11 -8Z',wash(-11,14,8,-8,'#eea35e','#ffda99','#fff0bd'),outline,1.1)
  ctx.translate(4*(1-turn),0)
  for(const side of [-1,1]){
   circle(side*10,7,3,'#f4876166')
   if(!reduce&&Math.abs(remaining-2)<.09)hairline('M'+(side*7-2)+' 3 q2 1 4 0','#533321',1.4)
   else{
    circle(side*7,3,1.65,'#372535')
    circle(side*7+.45,2.4,.48,'#fff7da')
   }
  }
  hairline('M-4 9 Q0 13 4 9','#934629',1.4)
  ctx.restore()
 }
 ctx.restore()
 cut('M-11 -3 Q-2 1 8 -3 L11 5 Q2 9 -12 5Z','#ffd536','#965818',1.3)
 cut('M-12 -3 Q-21 0 -14 6 L-9 5 L-8 -2Z','#ffba19','#98541a',1.15)
 ctx.restore()
}
function scarf(t){
 // Integrate the fabric along the breeze. The ripple reaches the hem last.
 const upper=[],lower=[],ridge=[]
 let x=320+princeStep,y=583
 for(let i=0;i<=36;i++){
  const u=i/36
  const a=.85-.095*gust(t-u*.86)+.46*sin(t*2.5-7*u)+.14*sin(4*t-10*u)
  const width=4+u*(4+1.1*sin(3*t-6*u))
  const dx=sin(a)*width,dy=cos(a)*width
  upper.push([x-dx,y-dy]);lower.push([x+dx,y+dy]);ridge.push([x+.4*dx,y+.4*dy])
  x-=1.59*cos(a);y+=1.59*sin(a)
 }
 const ribbon=new Path2D()
 for(const p of [...upper,ridge[30],...lower.reverse()])ribbon.lineTo(...p)
 ribbon.closePath()
 ctx.fillStyle=wash(338,582,273,641,'#e89a0e','#ffde34','#fff284','#ffc220')
 ctx.fill(ribbon);ctx.lineWidth=1.25;ctx.strokeStyle='#955416';ctx.stroke(ribbon)
 stroke(ridge.slice(0,31),'#d6921b80',1.35)
}
function companions(t){
 const {x,y,size}=stage
 let look=0
 if(!reduce&&!solo){
  const launch=events.findLast(e=>e.own)
  if(launch){
   const age=t-launch.birth
   look=smooth(age/.55)*(1-smooth((age-1.2)/1.8))
  }
 }
 ctx.save()
 ctx.translate(x,y);ctx.scale(size,size);ctx.translate(-330,-678)
 ctx.lineJoin='round'
 const [starX,starY]=wishStar()
 const aim=(dx,dy)=>Math.atan2(y+dy*size-starY,starX-x-dx*size)
 ctx.save()
 ctx.transform(1,0,-.055,1,.055*680,0)
 const pose=princePose()
 ctx.translate(330+princeStep,581)
 turnShoulders(pose)
 ctx.translate(-330-princeStep,-581)
 scarf(t)
 ctx.restore()
 playFox(t,look,aim(-49+foxStep,-73))
 ctx.transform(1,0,-.055,1,.055*680,0)
 prince(t,look,aim(princeStep,-115),pose)
 ctx.restore()
}
