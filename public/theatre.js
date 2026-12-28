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
function profile(x,y,side,scale,angle,style,closed=false){
 ctx.save();ctx.translate(x,y);ctx.scale(side*scale,scale);ctx.rotate(angle)
 const hair=style==='bun'||style==='wave'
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
 if(hair){
  if(style==='wave')cut('M-11 -14 C-24 -8 -16 5 -23 14 C-32 31 -12 46 -29 60 Q-11 53 -5 24 L0 9Z',nightInk)
  else{
   oval(-12,-15,9.5,8.5,nightInk,-.51)
   hairline('M-20 -12 Q-22 -24 -10 -23 M-18 -17 Q-10 -4 -8 -18','#8e503e',.7)
   cut('M-14 -9 C-25 5 -10 6 -20 16 Q-13 14 -14 6Z',nightInk)
  }
  cut('M-9 12 C-21 5 -19 -11 -10 -16 C-3 -23 10 -22 15 -10 Q7 -11 4 -6 Q-1 -2 -2 6 Q-5 6 -9 12Z',nightInk)
  hairline('M-13 5 Q-17 -9 -5 -15 M-11 7 Q-10 -4 1 -9 M1 -19 Q9 -18 13 -13','#724034')
  circle(-2,5,1.25,burnish)
  stroke([[-2,6],[-2,10]],'#dc9848',.62);circle(-2,10.4,.94,'#ffe796')
 }else{
  cut('M-9 12 Q-17 7 -16 -6 L-18 -4 Q-19 -10 -13 -14 L-16 -16 Q-10 -20 -6 -18 L-6 -21 C3 -17 11 -24 16 -14 Q20 -10 14 -8 L8 -11 Q11 -7 1 -7 L0 0 Q-7 -5 -5 5Z',nightInk)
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
function embrace(t,scene){
 // Work in the same 360 by 450 paper frame as the window.
 ctx.save();ctx.translate(-126,-320);ctx.scale(.7,.7)
 const join=smooth((t-.2)/2.1),breath=sin(t*1.55)
 const sway=join*5*sin(t*.93),wave=sin(t*1.24-.7)
 ctx.save();ctx.translate(180,225);roomGround(1,t);ctx.restore()
 // A luminous center echoes the other two windows.
 const glow=ctx.createRadialGradient(146,156,14,168,190,231)
 glow.addColorStop(0,'#fffacb')
 glow.addColorStop(.42,'#ffe78cde')
 glow.addColorStop(.76,'#ff9b3799')
 glow.addColorStop(1,'#ff553300')
 ctx.fillStyle=glow;ctx.fillRect(0,0,360,450)
 silk('M121 0H360V175Q250 113 121 0','#21103799')
 silk('M0 0L360 161L281 187Q164 98 0 14Z','#fff3ac55')
 // Curved paper folds frame the same landing place on both visits.
 for(const side of [-1,1]){
  ctx.save();ctx.translate(side===1?0:360,0);ctx.scale(side,1)
  silk('M0 0 Q57 68 27 189 Q12 264 70 373 L0 408Z',wash(0,0,50,330,'#28143b','#f44429','#391535'))
  silk('M0 80 Q34 220 8 338 L0 362Z','#ff7950')
  hairline('M1 4 Q53 84 26 189 Q12 269 69 373','#fce296',1.2)
  ctx.restore()
 }
 silk('M0 375 Q180 366 360 375 V450 H0Z',wash(0,370,0,450,'#ffda68','#ff7427','#651230'))
 silk('M0 392 Q180 384 360 392 V450 H0Z','#1c0c2a')
 hairline('M0 391 Q180 383 360 391','#ffe39a',1.6)
 for(let j=0;j<44;j++){
  const x=j*8.4
  circle(x,404+5*sin(j*.32),1.5+sin(j*.85),j%3?'#ff9a34':'#ffe57e')
 }
 // Reflected sparks slowly open, fall and vanish.
 const phase=(t+.8)%5.4/5.4
 ctx.save();ctx.translate(311,49);ctx.globalAlpha=smooth(phase*8)*(1-smooth((phase-.52)/.36))
 for(let j=0;j<15;j++){
  const a=j*2.4,r=(26+11*sin(j*7))*(1-Math.exp(-phase*8))
  const x=cos(a)*r,y=sin(a)*r+35*phase*phase
  hairline('M'+x*phase+' '+y*phase+' Q'+x*.65+' '+(y*.44-5)+' '+x+' '+y,'#ffd572',.64)
  circle(x,y,.86,'#fff0b6')
 }
 ctx.restore()
 if(scene.scene===3){ctx.restore();return}
 ctx.save();ctx.translate(42,17);ctx.scale(.85,.85)
 // Both figures settle toward the same shoulder, feet anchored.
 const apart=1-join
 ctx.transform(1,0,-sway/425,1+breath*.004,sway,-breath*1.7)
 // Enlarge the original enamel tiles into two offset fields of color.
 const blue=brocade(0),red=brocade(1)
 blue.setTransform(new DOMMatrix().translate(100,100).rotate(-9).scale(.69))
 red.setTransform(new DOMMatrix().translate(143,226).rotate(18).scale(.73))
 ctx.save();ctx.transform(1,0,.033*apart,1,-14*apart,0)
 silk('M86 424Q59 368 82 268Q79 217 65 145Q42 78 104 44Q156 64 154 113L140 228Q108 339 139 423Z',blue)
 silk('M86 424Q35 324 123 192Q115 271 90 332Q78 360 86 424','#17102f99')
 silk('M86 424L101 417L122 426Z','#dba65d')
 ctx.save();ctx.translate(110,52);ctx.rotate(.12*join+.02*breath);ctx.translate(-110,-52)
 silk('M98 46L116 24L153 19L151 33L146 42L144 49L141 48L134 53L123 49L112 68Z','#ffbe75')
 silk('M97 47Q109 37 115 24C117 1 148 1 160 16Q177 35 152 36L154 24Q146 31 123 29Z','#221b1b')
 hairline('M139 34Q140 39 145 39','#321a24',1.2)
 ctx.restore();ctx.restore()
 ctx.save();ctx.transform(1,0,-.042*apart,1,18*apart,0)
 silk('M128 423L144 413L155 425L124 426Z','#e4a27e')
 // The head inclines as the shoulder comes to rest.
 ctx.save();ctx.translate(155,104);ctx.rotate(.18*apart-.018*breath);ctx.translate(-155,-104)
 silk('M149 109Q154 93 141 81L161 67L181 116Z','#c17d5a')
 silk('M125 54Q116 64 124 74L123 81L127 81L132 90Q140 89 155 75L160 60Z','#ffdbad')
 silk('M120 71C107 41 153 32 165 61Q170 78 181 77Q168 102 145 74Q131 60 124 58Z','#241a1b')
 oval(170,75,13,12,'#30211d')
 hairline('M127 73Q131 74 135 68','#321a24',1.2)
 ctx.restore()
 const tip=316+8*wave,hem=321+11*sin(t*1.24-1.3)
 silk(`M116 154 Q128 84 173 106 C203 133 151 168 159 208 Q166 306 ${tip} ${hem} Q264 439 147 426 Q72 320 116 154Z`,red)
 silk(`M173 109Q188 138 146 190 Q117 322 ${tip-57} ${hem+72} Q195 442 147 426 Q71 321 116 154 Q130 99 173 109`,'#e42a3025')
 silk('M117 167Q105 305 157 424Q91 349 108 254Z','#391535ac')
 silk('M144 136Q136 155 125 179L70 155Q77 177 126 197Q163 169 177 126Z','#ff9a34')
 ctx.restore()
 // His forearm closes over her sleeve.
 ctx.save();ctx.translate(0,apart*13+breath*.7)
 silk('M92 61Q47 110 78 155Q103 189 151 141L148 125Q86 159 95 119Q101 84 112 69Z',wash(77,80,145,146,'#191628','#391535'))
 silk('M148 125Q154 116 166 111L161 118Q176 113 182 117L165 121Q182 118 185 123L166 125Q183 125 184 129L165 129Q181 131 181 134Q164 131 151 141Z','#ffe2b8')
 ctx.restore()
 for(let i=0;i<4;i++){
  ctx.save();ctx.translate(192+i*4,147-i*9+4*sin(t+i));ctx.rotate(.5+i)
  ctx.fillStyle='#ffe788';ctx.globalAlpha=.62+.32*sin(t*2+i);ctx.fillRect(-1,-1,3,3);ctx.restore()
 }
 ctx.restore();ctx.restore()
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
function shadows(scene,t,paintScene=miniatures[scene.scene]){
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
  paintScene(t,scene)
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
 if(i===1){
  ctx.save();ctx.scale(1/.7,1/.7);ctx.translate(0,162.5)
  shadows(scene,t,embrace)
  ctx.restore()
 }else roomGround(i,t)
 if(i!==1||cat){
 ctx.save()
 const base=cat?[146,154,181][i]:[151,180,225][i]
 const zoom=cat?1.56:[1.17,1.39,1.29][i]
 ctx.translate(0,base);ctx.scale(zoom,zoom)
 if(cat){
  scene.catMap=ctx.getTransform().inverse()
  ctx.beginPath();ctx.rect(-126,-324,252,325);ctx.clip()
  if(i===1)oval(-18,0,63,2.2,'#36172b99')
  else{
   oval(0,2,99,5.1,'#24182e')
   hairline('M-84 1 Q0 -2 84 1','#f4b355',1.35)
  }
 }
 shadows(scene,t)
 ctx.restore()
 if(i!==1)roomFront(i,t)
 }
 if(i===1){
  for(const side of [-1,1]){
   ctx.save();ctx.scale(side,1);ctx.translate(0,2*sin(t*.73))
   silk('M181 104 Q151 143 132 172 Q100 210 20 228 H185Z',wash(148,139,165,221,'#fff2ad','#ff6334','#391535'))
   hairline('M180 113 Q142 212 63 222','#fff0aa',1.3)
   ctx.restore()
  }
 }
 ctx.strokeStyle='#ffe6a69e';ctx.lineWidth=.8;ctx.strokeRect(-179,-224,358,448)
 ctx.restore()
}
