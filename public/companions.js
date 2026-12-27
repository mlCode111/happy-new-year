// Coordinates on the two original paper paintings. Borrow a strip of nearby
// sky behind the moving silhouette, leaving the roof edge and windows intact.
let stage
function setStage(image,W,H,left,top){
 const sx=W/image.naturalWidth,sy=H/image.naturalHeight
 const [x,y]=wide?[441,733]:[207,1212]
 coverFigure(ground,image,left,top,sx,sy,wide)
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
function foxHead(t,look,x,y,rotation,turn=1){
 ctx.save();ctx.translate(x,y-10)
 ctx.scale(turn<0?-1:1,1)
 ctx.rotate(rotation*Math.abs(turn));ctx.translate(0,10)
 foxEar(-1,t,look);foxEar(1,t,look)
 const z=Math.abs(turn)
 cut('M-10 0 L-17 -4 L-13 -7 L-16 -9 L-12 -12 Q-12 -24 1 -24 Q12 -24 14 -13 L15 -8 Q15 2 4 3 L-6 5 L-4 2Z',wash(-14,-8,9,-19,'#c65212','#ff8e13','#ffc145'),'#543222',1.4)
 if(z>.12){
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
 const fur=wash(255,648,292,646,'#c04b16','#ff971b','#ffb12c','#ad480e')
 cut('M286 643 Q294 647 293 671 Q300 671 299 677 H286 L281 650Z','#a33d13',outline,1.4)
 cut('M271 611 Q271 620 264 627 Q258 635 258 646 C245 651 246 673 262 676 Q274 679 285 675 L285 658 Q298 640 287 612Z',fur,outline,1.6)
 cut('M280 613 L290 610 Q296 628 294 641 L291 638 Q291 645 284 651 Q287 634 278 627 L282 628 L277 621Z',wash(284,620,291,647,'#fff1b4','#ffda78','#fff0c4'))
 cut('M274 638 Q280 657 278 676 L291 677 Q293 673 286 671 L284 647',wash(278,642,284,677,'#ff9b1d','#c25416','#522529'))
 hairline('M278 657 L278 676 L291 677 Q293 673 286 671 L285 651',outline,1.25)
 hairline('M256 648 Q269 642 274 655 Q277 663 270 670','#b74616',1.3)
}
function seatedFox(t,look,landscape=wide,aim=1.08){
 ctx.save()
 if(!landscape)ctx.translate(0,-3.8)
 restingBody()
 foxBrush(t,look)
 foxHead(t,look,281,615,-.76*aim-.1*look+.035*sin(t*.79))
 ctx.restore()
}
function prince(t,look,aim=1.13){
 ctx.save();ctx.translate(330+princeStep,581)
 const sage=wash(-14,43,16,40,'#899744','#cad269','#b3bf55','#819344')
 const skin='#f7c58a'
 // The far foot points into the light. The nearer leg carries the weight.
 cut('M3 94 Q15 89 22 96 L22 99 H2Z M-16 93 Q-4 92 5 97 L5 100 H-16Z','#2d2021',outline)
 cut('M-7 36 L12 34 Q11 59 17 94 Q12 98 3 96 L-4 61Z','#859545',outline,1.45)
 cut('M-11 36 L7 35 Q3 59 -2 96 Q-11 99 -19 95 Q-12 61 -11 36Z',sage,outline,1.5)
 cut('M-10 39 L5 38 L-5 54 L-2 43 L-10 45Z M-6 71 L-6 95 L-11 96Z','#71803477')
 cut('M9 19 L15 19 Q17 31 17 47 Q16 54 13 51 L8 26Z',skin,outline,1.15)
 cut('M-6 1 Q-14 5 -13 18 L-11 35 L12 35 Q16 30 13 27 L15 17 Q14 6 6 1Z',sage,outline,1.4)
 cut('M-11 33 Q0 36 13 32 L13 38 Q0 41 -11 38Z','#cb8525','#603416',1.15)
 cut('M9 34 L14 33 L14 37 L9 38Z','#fdcc55',outline,.8)
 cut('M-11 20 L-12 47 Q-14 53 -10 56 L-7 55 L-6 52 L-5 53 Q-3 49 -6 46 L-3 21Z',skin,outline,1.2)
 cut('M-5 5 Q-15 5 -16 23 L-3 26 L0 13 Q1 9 -5 5Z',wash(-15,19,0,15,'#91a248','#d3dd74'),outline,1.25)
 hairline('M-14 20 L-4 23 M11 11 L10 27','#778242',.95)
 circle(11,23,1.1,'#805932')
 cut('M-7 -14 L-6 3 L5 2 L6 -13Z',skin,outline,1.1)
 // Rotate around the ear so the head stays joined to the collar.
 ctx.save();ctx.translate(0,-18)
 ctx.rotate(-.64*aim-.095*look+.018*sin(t*.9))
 cut('M-11 -7 Q-3 -20 11 -14 Q17 -11 17 -2 L21 2 Q22 4 18 4 Q18 14 11 14 L-4 12 L-12 6Z',wash(2,12,14,-8,'#efa765','#ffda9b','#fff0bd'),outline,1.35)
 oval(9,6,3.5,1.85,'#f2996988')
 oval(12,-1,1.65,2.12,'#3d2820')
 circle(12.45,-1.8,.54,'#fff9e1')
 hairline('M9 -6 Q11 -8 14 -7 M13 8 Q15 9 17 8','#80422a',.92)
 const gold=wash(-10,13,4,-23,'#e9991d','#ffcb29','#fff596')
 // Locks trail away from the forehead, independently of the head tilt.
 ctx.save();ctx.transform(1,-.08*gust(t),.08*gust(t),1,0,0)
 cut('M8 -13 Q1 -20 1 -25 L-6 -21 L-12 -25 L-14 -19 L-22 -22 L-20 -15 L-28 -15 L-23 -9 L-30 -6 L-23 -3 L-28 1 L-23 4 L-25 9 L-12 8Z',gold,'#986019',1.2)
 ctx.restore()
 cut('M-7 14 L-14 18 L-14 13 L-21 14 L-19 9 L-25 6 L-20 2 Q-24 -10 -14 -16 Q-7 -22 1 -21 L8 -25 L9 -20 L16 -22 L15 -17 Q22 -16 22 -10 L15 -12 L15 -8 L9 -11 L7 -6 L3 -8 L1 2 L-4 1 L-5 9Z',gold,'#976222',1.3)
 cut('M-20 -5 L-23 -11 L-16 -10 L-18 -16 L-9 -15 L-4 -19 L6 -18 L-2 -14 L3 -12 L-10 -10 L-9 -6 L-15 -8Z','#fff091')
 cut('M-2 7 C-10 8 -10 -3 -4 -2 Q-1 -2 0 1',skin,'#b57339',1.15)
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
 scarf(t)
 playFox(t,look,aim(-49+foxStep,-73))
 prince(t,look,aim(princeStep,-115))
 ctx.restore()
}
