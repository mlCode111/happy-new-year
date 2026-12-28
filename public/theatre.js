const velvet='#341d30',nightInk='#191525',burnish='#e2a35e'
function silk(path,color,edge,width=.65){
 const p=new Path2D(path)
 ctx.fillStyle=color;ctx.fill(p)
 if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke(p)}
}
function oval(x,y,rx,ry,color,angle=0){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,tau);ctx.fill()
}
function hairline(path,color=burnish,weight=.65){
 ctx.lineCap='round';ctx.strokeStyle=color;ctx.lineWidth=weight
 ctx.stroke(new Path2D(path))
}
function kissExpression({lid,smile,kiss},wave){
 const skin=wash(-5,10,14,-4,'#713644',wave?'#e69769':'#d08554','#ffda98')
 const corner=7.5-2.2*smile
 const mouth=7.7+2.3*kiss-1.1*smile
 const lip=12.05+.8*kiss
 cut(`M-9 24 Q-4 14 -9 7 C-21 -6 -10 -22 4 -17 Q14 -15 12 -6 Q11 -3 15 1.8 Q16 3.1 12.2 3.6 Q11.6 5 12.2 5.8 Q${lip+.6} 6.4 ${lip} 7 Q${lip+.4} 8.5 11 9 Q11.2 14 5 13 Q0 13 6 24Z`,skin)
 oval(4,2-smile,4.1,2.4,'#d949423b',-.25)
 const open=1-lid,high=-2.1-3.9*open+.35*smile
 hairline(`M4 -7 Q7 ${-9.7+.8*lid} 10.7 -7.3`,'#623037',wave?.76:1.1)
 if(open>.03){
  ctx.save();ctx.globalAlpha*=open
  oval(8.3,-3.8,2.35,open*.95,'#ffe4bc')
  oval(9,-3.8+(wave?-.12:.16),1,open*1.08,'#301725')
  ctx.restore()
 }
 hairline(`M5 -3.9 Q8.2 ${high} 11 -3.9`,'#341928',.95)
 if(wave)hairline(`M6 ${-3.65-.55*open} Q5 -3.65 4.2 -4.65`,'#341928',.54)
 hairline('M12 -3 Q13 0 15 2 Q15.5 3 12 3.6','#995039',.52)
 cut(`M${mouth} ${corner} Q10.8 6.4 12 5.9 L${lip} 7 Q11.7 9.8 ${mouth} ${corner}`,wave?'#b03940':'#a04b3b')
 hairline(`M${mouth} ${corner} Q10 7.8 ${lip} 7`,'#662632',.64)
}
function profile(x,y,side,scale,angle,style,closed=false){
 ctx.save();ctx.translate(x,y);ctx.scale(side*scale,scale);ctx.rotate(angle)
 const hair=style==='bun'||style==='wave'
 if(typeof closed==="object")kissExpression(closed,hair)
 else{
 // Forehead, lashes, bridge of the nose, lips and chin.
 cut('M-9 23 Q-5 12 -9 7 C-22 -6 -10 -23 4 -17 Q14 -15 13 -6 L12 -4 Q12 -2 16 2 Q17 3 13 4 L13 6 L12 7 L13 8 L11.6 9 Q12 15 5 13 L2 13 Q-1 18 6 24Z',velvet)
 hairline('M13 -8 Q13 -6 12 -4 Q12 -2 16 2 L13 4 M11 11 Q10 14 4 13','#cf8c66',.52)
 // The lid follows the brow bone. Only the fine tips cross the profile.
 hairline('M6 -6.5 Q8 -8 11.3 -6.9','#95534a',.48)
 if(closed){
  hairline('M6.3 -3.9 Q9.5 -2.2 12 -3.6','#d28e61',.54)
  cut('M6 -3.8 Q10 -2.4 13.6 -3.8 Q12 -2.2 9.6 -2.5 Q7 -2.7 6 -3.8',nightInk)
  hairline('M10.5 -2.8 Q12 -2.1 13 -2.4',nightInk,.32)
 }else{
  cut('M6 -3.8 Q9 -5.1 11.8 -4 Q9.6 -2.7 6 -3.8','#cb815f')
  oval(10.2,-3.88,.7,.73,nightInk)
  cut('M5.8 -3.6 Q7.8 -5.2 10.2 -4.8 Q12.2 -4.3 14.6 -5.6 Q13 -3.8 10.6 -4 Q8.4 -4.5 5.8 -3.6',nightInk)
  if(hair)hairline('M11 -4.3 Q12.9 -4.2 13.8 -4.8 M10 -4.5 Q12 -4.7 13 -5.8',nightInk,.33)
 }
 }
 const outlineHair=typeof closed==='object'?brushCut:cut
 if(typeof closed==='object'){
  hairline(hair?'M-14 -12 Q-28 1 -20 14 Q-17 23 -22 29 M7 -14 Q14 -11 14 -6':'M-16 -6 Q-16 -19 -3 -19 M4 -19 Q17 -19 18 -10','#41212a',.55)
 }
 if(hair){
  if(style==='wave')outlineHair('M-11 -14 C-24 -8 -16 5 -23 14 C-32 31 -12 46 -29 60 Q-11 53 -5 24 L0 9Z',nightInk)
  else{
   oval(-12,-15,9.5,8.5,nightInk,-.51)
   hairline('M-20 -12 Q-22 -24 -10 -23 M-18 -17 Q-10 -4 -8 -18','#8e503e',.7)
   outlineHair('M-14 -9 C-25 5 -10 6 -20 16 Q-13 14 -14 6Z',nightInk)
  }
  outlineHair('M-9 12 C-21 5 -19 -11 -10 -16 C-3 -23 10 -22 15 -10 Q7 -11 4 -6 Q-1 -2 -2 6 Q-5 6 -9 12Z',nightInk)
  hairline('M-13 5 Q-17 -9 -5 -15 M-11 7 Q-10 -4 1 -9 M1 -19 Q9 -18 13 -13','#724034')
  circle(-2,5,1.25,burnish)
  stroke([[-2,6],[-2,10]],'#dc9848',.62);circle(-2,10.4,.94,'#ffe796')
 }else{
  outlineHair('M-9 12 Q-17 7 -16 -6 L-18 -4 Q-19 -10 -13 -14 L-16 -16 Q-10 -20 -6 -18 L-6 -21 C3 -17 11 -24 16 -14 Q20 -10 14 -8 L8 -11 Q11 -7 1 -7 L0 0 Q-7 -5 -5 5Z',nightInk)
  hairline('M-12 -14 Q-6 -18 2 -17 M6 -18 Q17 -19 16 -11','#784737',.8)
 }
 ctx.restore()
}
// Two tapered sections share an elbow. A posed hand finishes the wrist.
function segment(x,y,X,Y,a,b,color){
 const length=Math.hypot(X-x,Y-y)
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(Y-y,X-x))
 ctx.beginPath();ctx.moveTo(0,-a)
 ctx.bezierCurveTo(length*.31,-a*1.12,length*.67,-b*.91,length,-b)
 ctx.arc(length,0,b,-pi/2,pi/2)
 ctx.bezierCurveTo(length*.68,b*1.05,length*.4,a,0,a)
 ctx.arc(0,0,a,pi/2,pi*1.5);ctx.fillStyle=color;ctx.fill();ctx.restore()
}
function arm(x,y,ex,ey,wx,wy,angle,s=1,shade=velvet){
 segment(x,y,ex,ey,7.3*s,4.9*s,shade)
 segment(ex,ey,wx,wy,4.9*s,2.8*s,shade)
 ctx.save();ctx.translate(wx,wy);ctx.rotate(angle);ctx.scale(s,s)
 cut('M-1 -2 Q2 -2 5 -5 L9 -6 L6 -3 Q10 -3 16 -5 Q17 -4 12 -2 L16 -2 Q15 0 11 1 L13 1 Q9 4 4 3 L-2 2Z',shade)
 ctx.restore()
}
// A single waist seam anchors the bodice, folds, print and both hems.
function dancingSilk(q,lift){
 const lag=.5-.5*cos(q-.34)
 const left=-.63-.53*lift-.21*lag,right=.66+.09*sin(q-.5)-.15*lag
 function fabric(u,v){
  const a=left+(right-left)*u+.05*v*sin(q-.55*v)
  const pleat=cos(12*pi*u)
  const length=v*(73+v*(2.3*pleat+2*sin(3*pi*u+q-.6)))
  return [(u-.5)*21+length*sin(a),length*cos(a)]
 }
 function panel(from,to,depth){
  const path=new Path2D()
  path.moveTo(...fabric(from,0))
  for(let i=0;i<=48;i++)path.lineTo(...fabric(from+(to-from)*i/48,depth))
  path.lineTo(...fabric(to,0));path.closePath()
  return path
 }
 const lining=panel(0,1,1.065),silkPanel=panel(0,1,1)
 ctx.fillStyle='#552039';ctx.fill(lining)
 ctx.strokeStyle=burnish;ctx.lineWidth=.95;ctx.stroke(lining)
 ctx.fillStyle=wash(-65,28,46,38,'#99122c','#ff512a','#c61032','#fe6331')
 ctx.fill(silkPanel)
 ctx.save();ctx.clip(silkPanel)
 for(let j=0;j<7;j++){
  const v=(j+.55)/7
  const count=5+j*2
  for(let k=0;k<count;k++){
   const u=(k+.5+.18*(j%2))/count
   const [x,y]=fabric(u,v),r=1.24+1.87*v
   oval(x,y,r*.88,r,(k+j*2)%7?'#241023':'#fff0ae',left+(right-left)*u)
  }
 }
 for(let i=0;i<6;i++){
  ctx.fillStyle='#530c322e';ctx.fill(panel((i+.48)/6,(i+.88)/6,1))
  ctx.fillStyle='#ffd58421';ctx.fill(panel(i/6,(i+.19)/6,1))
 }
 ctx.restore()
 ctx.strokeStyle='#ffb35e';ctx.lineWidth=.85;ctx.stroke(silkPanel)
}
function dance(t){
 const q=t*.97,lift=.5-.5*cos(q),flow=sin(q)
 const x=-4+3*lift+1.3*flow,hip=-94-6*lift
 const waist=hip-13,lean=.025+.21*lift+.022*flow
 oval(0,0,49,3.5,'#8e46378a')
 // Solve the knee between a moving hip and a fixed ankle.
 const dx=2-(x+3),dy=-10-hip
 const bend=Math.sqrt(Math.max(0,46*46/(dx*dx+dy*dy)-.25))
 const kx=x+3+dx/2+dy*bend,ky=hip+dy/2-dx*bend
 segment(x+3,hip,kx,ky,8,5,nightInk)
 segment(kx,ky,2,-10,5,3.1,nightInk)
 cut('M-1 -12 L5 -12 Q6 -5 15 -3 Q20 0 13 0 H1 Q-2 0 -1 -12',nightInk)
 // The raised leg unfolds behind the fabric, ending in a pointed toe.
 const thigh=.32+.81*lift,shin=thigh+.17+.12*flow
 const kneeX=x-4-44*sin(thigh),kneeY=hip+44*cos(thigh)
 const ankleX=kneeX-41*sin(shin),ankleY=kneeY+41*cos(shin)
 segment(x-4,hip,kneeX,kneeY,8,5,velvet)
 segment(kneeX,kneeY,ankleX,ankleY,5,3,velvet)
 ctx.save();ctx.translate(ankleX,ankleY);ctx.rotate(shin+.1)
 cut('M-3 -2 Q-5 4 -1 14 Q1 18 2 13 L3 -2Z',velvet)
 ctx.restore()
 ctx.save();ctx.translate(x,waist)
 // Rotate around the waist. Upper arms and forearms trace linked arcs.
 ctx.save();ctx.rotate(lean);ctx.translate(0,-42)
 function port(sx,sy,a,b){
  const ex=sx+32*cos(a),ey=sy+32*sin(a)
  const wx=ex+30*cos(b),wy=ey+30*sin(b)
  const hand=b+.16
  arm(sx,sy,ex,ey,wx,wy,hand,.76,velvet)
  return [wx+16*cos(hand),wy+16*sin(hand)]
 }
 const reach=.5-.5*cos(q+.38)
 const [fx,fy]=port(9,3,.16-1.06*reach,-.47-1.07*reach)
 profile(2,-22,1,.89,-.1-.33*reach,'bun')
 cut('M-11 -3 Q-3 -7 8 -5 Q19 1 14 15 Q8 30 11 43 L-11 43 Q-7 31 -14 15 Q-18 4 -11 -3Z',wash(-14,10,15,32,'#57233a','#201428','#481e35'))
 hairline('M-10 0 Q0 10 11 0',burnish,1)
 for(let j=0;j<4;j++)circle(1,9+8*j,1.2,'#ffcc65')
 const sweep=.5-.5*cos(q-.42)
 port(-10,4,2.35+.62*sweep,2.82+.57*sweep)
 const gx=fx+7,gy=fy-9
 gleam(ctx,gx,gy,7+sin(3*t),'#ffd680',.95)
 for(let j=1;j<=19;j++)circle(gx-3.1*j,gy+sin(j*.19+t)*5+j*.36,.4+(20-j)*.1,j%3?'#fff8cc':'#fc4125')
 ctx.restore()
 dancingSilk(q,lift)
 ctx.rotate(lean)
 cut('M-11 -3 Q0 0 11 -3 L12 3 Q0 6 -12 3Z',burnish)
 ctx.restore()
}
// Fixed marks in garment coordinates keep the ink still as the couple sways.
const kissInks=new Map()
function brushedCloth(type){
 if(kissInks.has(type))return kissInks.get(type)
 const n=432,g=layer(n,n)
 g.scale(3,3);g.fillStyle=brocade(type);g.fillRect(0,0,144,144)
 const sheet=g.getImageData(0,0,n,n),src=sheet.data.slice()
 let seed=539+type
 const tooth=()=>((seed=seed*16807%2147483647)/2147483647-.5)
 for(let y=0;y<n;y++){
  const a=tau*y/n
  for(let x=0;x<n;x++){
   const b=tau*x/n
   const u=x+Math.round(1.85*sin(4*a+sin(6*b))+1.05*sin(13*a+4*b)+.8*cos(31*a-17*b)+tooth()*1.45)
   const v=y+Math.round(1.65*cos(5*b+sin(7*a))+1.1*cos(11*b+5*a)+.7*sin(32*b+19*a)+tooth()*1.45)
   const i=4*(y*n+x),j=4*(((v+n)%n)*n+(u+n)%n)
   const light=tooth()*28+6*sin(13*a+4*b)
   for(let c=0;c<3;c++)sheet.data[i+c]=src[j+c]+light
  }
 }
 g.putImageData(sheet,0,0)
 const paint=ctx.createPattern(g.canvas,'repeat')
 paint.setTransform(new DOMMatrix().scale(1/3))
 kissInks.set(type,paint)
 return paint
}
function brushCut(path,fill,edge='#341825',weight=.64){
 if(!kissInks.has(path)){
  const guide=document.createElementNS('http://www.w3.org/2000/svg','path')
  guide.setAttribute('d',path)
  const length=guide.getTotalLength(),steps=Math.ceil(length/1.3)
  const shape=new Path2D(),strays=new Path2D()
  const r=length>200?1:.46
  for(let i=0;i<=steps;i++){
   const d=length*i/steps,{x,y}=guide.getPointAtLength(d)
   const u=x+r*(.65*sin(d*.41)+.36*cos(d*1.73)+.16*sin(i*14))
   const v=y+r*(.66*cos(d*.33)+.3*sin(d*1.9))
   if(i===0)shape.moveTo(u,v)
   else shape.lineTo(u,v)
   if(sin(d*.32)>.15)strays.lineTo(u+r*1.2,v-.6*r)
   else strays.moveTo(u+r*1.2,v-.6*r)
  }
  shape.closePath()
  kissInks.set(path,{shape,strays})
 }
 const {shape,strays}=kissInks.get(path)
 ctx.save();ctx.fillStyle=fill;ctx.fill(shape)
 ctx.strokeStyle=edge;ctx.lineWidth=weight*.68;ctx.stroke(shape)
 ctx.globalAlpha*=.64;ctx.lineWidth=weight*.54;ctx.stroke(strays)
 ctx.restore()
}
function embrace(t){
 const join=smooth((t-.2)/2.1)
 const sway=3.3*sin(1.55*t)*join
 const x=-39+14.8*join+sway,y=35-12.4*join+sway
 const shoulder=-167+1.6*sin(t*1.7)
 oval(0,-1,67,5,'#8a4b4077')
 // Meet at a shared lip position, then ease apart while holding hands.
 const kiss=smooth((t-1.38)/1.12)*(1-smooth((t-4.15)/1.3))
 function leanIn(side,scale,angle,style){
  const time=t+(side===1?0:.15)
  const blink=1-smooth(Math.abs((time+(side===1?2.8:2.23))%(side===1?4.7:5.1)-3.45)/.16)
  const lid=Math.max(blink,smooth((time-1.57)/.51)*(1-smooth((time-4.64)/.57)))
  const smile=(1-kiss)*(.37+.18*sin(time*2)+.46*smooth((time-4.45)/.92))
  const a=blend(angle+.046*sin(time*1.81)*side,side===1?.31:-.51,kiss)
  const dx=side*scale*(12.6*cos(a)-7*sin(a))
  const dy=scale*(12.6*sin(a)+7*cos(a))
  const hx=blend(side*(3+3*join),sway-1-(side===1?x:y)-dx,kiss)
  const hy=blend(-25+3*join,-9-(side===1?0:14)-dy,kiss)
  profile(hx,hy,side,scale,a,style,{lid,smile,kiss})
  return [hx,hy]
 }
 ctx.save();ctx.translate(x,shoulder)
 leanIn(1,1.19,.14+.13*join,'short')
 brushCut('M-41 171 Q-22 120 -22 99 Q-24 65 -22 19 Q-25 -5 -9 -6 L8 -5 Q25 3 18 44 L23 104 L18 104 L21 170Z',brushedCloth(0),'#391a27',1.6)
 brushCut('M-12 -7 L3 -12 L16 3 L10 9Z','#492332')
 hairline('M-13 -7 L8 7 L1 11 L13 37','#865043',1.2)
 hairline('M-22 100 Q-7 104 19 100 M-10 107 L-12 168','#623546',.84)
 for(let i=0;i<3;i++)circle(10,42+i*16,1.08,'#b97c50')
 ctx.restore()
 ctx.save();ctx.translate(y,shoulder+14)
 const [headX,headY]=leanIn(-1,1.08,-.28-.08*join,'wave')
 brushCut('M-19 164 Q-27 118 -14 65 Q-11 43 -18 26 Q-27 2 -6 -7 L10 -6 Q25 0 18 31 Q9 55 20 74 Q39 104 58 163Z',brushedCloth(1),'#59233a',1.35)
 for(let j=0;j<8;j++){
  const u=j/7,px=headX+10+17*sin(u*2),py=headY-15+33*u
  circle(px,py,3.18+.48*sin(j*4),'#e8aa36');circle(px+.38*cos(j),py,2.27+.3*cos(j*3),j%2?'#b6321b':'#ffefad');circle(px,py,1,'#472238')
 }
 brushCut('M-12 -8 C-7 5 20 4 23 -7 Q20 -14 11 -12Z','#913d36')
 hairline('M-12 -8 Q9 5 23 -7','#dd8a52')
 hairline('M-11 65 Q0 68 16 65 M1 70 Q-9 128 -16 155 M9 69 Q12 133 23 156','#97554b',.9)
 ctx.restore()
 const fold=smooth((t-.56)/1.68)
 arm(y+8,shoulder+20,y-20,shoulder+24-13*fold,x+24-26*fold,shoulder+37-30*fold,-2.9,1.14,'#3a1e31')
 arm(x-9,shoulder+12,x+4,shoulder+58-14*join,y-11+18*join,shoulder+56-14*join,-.45,1.31,'#201524')
 ctx.save()
 ctx.translate(x-9,shoulder+12)
 ctx.rotate(Math.atan2(46-14*join,13))
 hairline('M1 -7 Q7 -8 14 -6 M9 -5 Q19 -6 28 -4 M17 6 L24 4.5 M26 5 L31 4','#b1734d99',.62)
 ctx.restore()
 const cuff=y-11+18*join
 for(let j=0;j<3;j++){
  const u=j*.2+.21
  const px=blend(x+4,cuff,u),py=shoulder+58-14*join-2*u
  circle(px,py,1.7,'#edb85d')
 }
 hairline('M'+(x-18)+' '+(shoulder+13)+' Q'+(x-11)+' '+(shoulder+53)+' '+(x+5)+' '+(shoulder+56-4*join),'#895242')
}
function reachStars(t){
 t=t%8.5
 const lift=smooth((t-.35)/1.65)*(1-smooth((t-4.2)/1.8))
 const breathe=sin(t*tau*3/8.5)*2
 const x=-43+6*lift,y=-128-14*lift+breathe
 const bx=x+55+10*lift,by=y+3-62*lift+sin(t*tau*2/8.5)*2
 ctx.save();ctx.translate(x,y)
 profile(-2,-26,1,1.14,-.12-.42*lift,'bun')
 cut('M-82 169 C-71 118 -15 82 -20 30 Q-26 -3 -8 -8 L9 -6 Q24 7 17 34 Q12 65 38 97 L77 166Z',wash(-30,18,30,92,'#201839','#56305c','#2e2148'))
 cut('M-14 -5 C-51 35 13 48 -80 161 C3 115 1 62 -14 -5',wash(-31,32,2,64,'#352653','#965076','#eb7a71'))
 cut('M-9 -8 C6 11 -24 86 59 162 C27 78 7 64 18 25 Q19 -2 -9 -8',wash(19,22,-16,60,'#3d2047','#a54252','#ff9674'))
 cut('M-1 19 C-2 57 6 97 68 144 C54 125 17 98 -1 19',wash(27,55,-8,83,'#ffb374','#922e48'))
 hairline('M-11 6 C-23 32 8 79 -53 137','#ffbb97',.7)

 ctx.restore()
 arm(x+7,y+10,bx-10,y+21-45*lift,bx+11,by+3,-.87,1.24,velvet)
 ctx.save();ctx.translate(bx,by);ctx.rotate(.19+.18*lift)
 const kick=sin(t*tau*4/8.5)
 segment(0,20,18,33,8,5,nightInk)
 segment(18,33,28+kick*6,49-4*kick,5,3.7,nightInk)
 segment(-5,18,-8,39,7,5,velvet)
 segment(-8,39,4+kick*7,51,5,3.9,velvet)
 oval(32+kick*6,49-4*kick,8,4.4,nightInk,-.44)
 oval(8+kick*7,51,7.2,4.5,nightInk,-.24)
 profile(1,-24,1,.79,-.51,'short')
 cut('M-10 -12 Q1 -17 13 -10 Q18 7 17 24 Q3 32 -16 22Z',wash(-9,-12,13,23,'#b22035','#f25835','#9d2141'))
 hairline('M-14 18 Q3 24 16 17','#dd9352',1.6)
 arm(7,-7,24,-15-8*lift,28,-34-7*lift,-1.38,.66)
 arm(-8,-5,-19,4,-27,12,2.8,.62)
 ctx.restore()
 arm(x-9,y+14,x+20,y+45-46*lift,bx-7,by+13,-.74,1.16,nightInk)
 gleam(ctx,bx+46,by-50-60*(1-lift)+4*sin(t*1.8),9+2*sin(t*3),'#ffcb53',1)
}
const miniatures=[dance,embrace,reachStars,visitor]
// Paint a fine pigment grain into the shadows, with a little reflected
// light around the edges. The texture stays still as the actors move.
let stageInk,grain
function shadows(scene,t){
 if(!stageInk){
  stageInk=layer(756,975)
  stageInk.scale(3,3);stageInk.translate(126,324)
  stageInk.lineJoin='round';stageInk.lineCap='round'
  const tile=layer(184,184)
  let value=6703
  for(let i=0;i<184*184;i++){
   value=value*16807%2147483647
   tile.fillStyle=value%2?'#ecb774':'#030925'
   tile.globalAlpha=.088*(value%71)/70
   tile.fillRect(i%184,Math.floor(i/184),1,1)
  }
  grain=stageInk.createPattern(tile.canvas,'repeat')
 }
 const panel=ctx
 try{
  ctx=stageInk
  ctx.clearRect(-126,-324,252,325)
  miniatures[scene.scene](t,scene)
  ctx.save()
  ctx.globalCompositeOperation='source-atop'
  ctx.fillStyle=grain;ctx.fillRect(-126,-324,252,325)
  ctx.restore()
 }finally{ctx=panel}
 ctx.save()
 ctx.shadowColor='#a0563033';ctx.shadowBlur=5;ctx.shadowOffsetX=2;ctx.shadowOffsetY=2
 ctx.drawImage(stageInk.canvas,-126,-324,252,325)
 ctx.restore()
}
const kissPainting=new Image()
kissPainting.src='midnight-kiss.svg'
function watercolorKiss(t){
 ctx.save();ctx.translate(-180,-225)
 ctx.drawImage(kissPainting,0,0,360,450)
 if(!reduce){
  // Glints follow the gold leaf on the window and embroidered silk.
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(const [i,[x,y]] of [[76,57],[181,22],[194,86],[106,116],[90,144],[103,196],[141,190],[172,216],[141,250],[196,261],[176,306],[216,356],[98,353],[59,408],[156,398],[228,211]].entries()){
   const light=Math.max(0,sin(t*1.56+i*7.2))**8
   if(light>.02)gleam(ctx,x,y,2.7,'#ffcb56',light*.84)
  }
  for(const [x,y,delay,r] of [[291,37,0,32],[261,94,2.2,19],[314,108,3.8,14]]){
   const age=(t+5.6-delay)%5.6
   if(age>2.5)continue
   const u=age/2.5
   haze(ctx,x,y,r*.84,'#ffc376',.5*Math.exp(-age*4))
   for(let j=0;j<28;j++){
    const a=j*2.4,R=r*(.82+.18*sin(j*13))
    for(let k=0;k<6;k++){
     const v=u-k*.014
     if(v<=0)continue
     const span=R*(1-Math.exp(-6*v))
     ctx.globalAlpha=.83*(1-u)*(1-k/6)
     circle(x+span*cos(a)-3*v*v,y+span*sin(a)+r*.7*v*v,.76-k*.084,j%3?'#ffcf6c':'#fff6dc')
    }
   }
   ctx.globalAlpha=1
  }
  ctx.restore()
  for(let j=0;j<9;j++){
   const u=(t*.085+j*.618)%1
   ctx.save();ctx.translate((j%2?36:296)+24*sin(u*7+j),450*u)
   ctx.rotate(j+u*8);ctx.scale(.45+.4*cos(u*11+j),.85)
   ctx.globalAlpha*=.76*sin(pi*u)
   silk('M0 0 Q-5 -3 -1 -9 Q5 -6 0 0',j%3?'#e84a31':'#ffbd41')
   ctx.restore()
  }
 }
 ctx.restore()
}
function tinyStory(now,scene=story){
 const age=now-scene.birth
 const f=reduce?1:smooth(age/.64)*(scene.exit?1-smooth((now-scene.exit)/.35):1)
 if(!f)return
 const i=scene.i,cat=scene.scene===3
 const t=reduce?2.6:Math.max(0,age-.47)
 const size=Math.min(w*.94,h*(h<=530?.49:.55))
 const [sx,sy]=windows[i]
 ctx.save()
 ctx.fillStyle='rgba(3,5,16,'+f+')';ctx.fillRect(0,0,w,h)
 ctx.translate(blend(sx,w*.5,f),blend(sy,h*.433,f))
 const scale=size/360*(.11+.89*f)
 ctx.scale(scale,scale)
 ctx.lineJoin='round';ctx.lineCap='round'
 ctx.globalAlpha=f
 ctx.beginPath();ctx.rect(-180,-225,360,450);ctx.clip()
 if(scene.scene===1&&kissPainting.complete&&kissPainting.naturalWidth){
  watercolorKiss(t)
 }else{
 roomGround(i,t)
 ctx.save()
 const base=cat?[146,164,181][i]:[151,180,225][i]
 const zoom=cat?1.56:[1.17,1.39,1.29][i]
 ctx.translate(0,base);ctx.scale(zoom,zoom)
 if(cat){
  scene.catMap=ctx.getTransform().inverse()
  ctx.beginPath();ctx.rect(-126,-324,252,325);ctx.clip()
  oval(0,2,99,5.1,'#24182e')
  hairline('M-84 1 Q0 -2 84 1','#f4b355',1.35)
 }
 shadows(scene,t)
 ctx.restore()
 roomFront(i,t)
 }
 ctx.strokeStyle='#ffe6a69e';ctx.lineWidth=.8;ctx.strokeRect(-179,-224,358,448)
 ctx.restore()
}
