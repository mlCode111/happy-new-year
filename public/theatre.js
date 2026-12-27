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
function dance(t){
 const q=t*1.34,flow=sin(q),rise=.5-.5*cos(q),x=6*flow
 const hip=-94-8*rise,shoulder=hip-54,lean=5*sin(q-.4)
 const dark=wash(0,-175,20,-23,'#422036','#211629','#341f35')
 oval(0,0,53,4,'#8e46378a')
 // The supporting foot stays on the sill as the other extends behind.
 segment(x+3,hip,-1,-47,10,6,nightInk)
 segment(-1,-47,2,-9,6,3.6,nightInk)
 cut('M-2 -14 L6 -11 Q8 -5 15 -4 Q20 1 12 1 L1 1 Q-3 0 -2 -14',nightInk)
 const kneeX=x-24-14*rise,kneeY=hip+42-13*rise
 const toeX=kneeX-13-29*rise,toeY=kneeY+35-31*rise
 const dress=skirtShape(sin(q-.91),rise,toeX-x-lean)
 // The rear leg can appear below the swinging hem, never through its side.
 ctx.save();ctx.translate(x+lean,shoulder);ctx.clip(dress.below)
 ctx.translate(-x-lean,-shoulder)
 segment(x-4,hip,kneeX,kneeY,10,5.7,velvet)
 segment(kneeX,kneeY,toeX,toeY,5.7,3.6,velvet)
 ctx.save();ctx.translate(toeX,toeY);ctx.rotate(.95*rise+.15)
 cut('M-4 -3 Q-5 1 -3 6 L-1 15 Q1 18 3 14 L4 4 L3 -3Z',velvet)
 ctx.restore()
 ctx.restore()
 ctx.save();ctx.translate(x+lean,shoulder)
 const reach=sin(q-.74)
 arm(4,2,35,-15-14*reach,57-11*reach,-45-19*reach,-1.1-.46*reach,.88,velvet)
 profile(3,-23,1,.93,-.23-.14*reach,'bun')
 cut('M-10 -4 Q-7 -6 3 -7 Q19 -1 17 14 Q10 30 11 42 L15 53 Q2 60 -16 50 Q-6 39 -13 24 Q-22 3 -10 -4Z',dark)
 dottedSkirt(dress)
 for(let k=0;k<4;k++)circle(0,4+k*9,1.65,'#ffcc46')
 hairline('M-11 40 Q0 44 11 40',burnish,1.3)
 const handX=-62+30*rise,handY=24-86*rise
 arm(-9,4,-38+3*rise,14-43*rise,handX,handY,-3.1+1.42*rise,.89,nightInk)
 ctx.restore()
 const gx=x+lean+63-15*reach,gy=shoulder-74-19*reach
 gleam(ctx,gx,gy,8+2*sin(3*t),'#ffd680',.95)
 for(let j=1;j<=22;j++)circle(gx-3.3*j,gy+sin(j*.19+t)*8+j*.36,.38+(23-j)*.112,j%3?'#fff8cc':'#fc4125')
}
function embrace(t){
 const join=smooth((t-.2)/2.1)
 const sway=3.3*sin(1.55*t)*join
 const x=-39+14.8*join+sway,y=35-12.4*join+sway
 const shoulder=-167+1.6*sin(t*1.7)
 oval(0,-1,67,5,'#8a4b4077')
 // One reaches out first, then the second settles against their shoulder.
 ctx.save();ctx.translate(x,shoulder)
 profile(3+3*join,-25+6*join,1,1.19,.14+.24*join,'short',join>.65)
 cut('M-41 171 Q-22 120 -22 99 Q-24 65 -22 19 Q-25 -5 -9 -6 L8 -5 Q25 3 18 44 L23 104 L18 104 L21 170Z',brocade(0),'#391a27',1.6)
 cut('M-12 -7 L3 -12 L16 3 L10 9Z','#492332')
 hairline('M-13 -7 L8 7 L1 11 L13 37','#865043',1.2)
 hairline('M-22 100 Q-7 104 19 100 M-10 107 L-12 168','#623546',.84)
 for(let i=0;i<3;i++)circle(10,42+i*16,1.08,'#b97c50')
 ctx.restore()
 ctx.save();ctx.translate(y,shoulder+14)
 profile(-3-3*join,-25+6*join,-1,1.08,-.28+.24*join,'wave',join>.65)
 cut('M-19 164 Q-27 118 -14 65 Q-11 43 -18 26 Q-27 2 -6 -7 L10 -6 Q25 0 18 31 Q9 55 20 74 Q39 104 58 163Z',brocade(1),'#59233a',1.35)
 for(let j=0;j<8;j++){
  const u=j/7,px=4+17*sin(u*2),py=-34+33*u
  circle(px,py,3.35,'#e8aa36');circle(px,py,2.45,j%2?'#b6321b':'#ffefad');circle(px,py,1,'#472238')
 }
 cut('M-12 -8 C-7 5 20 4 23 -7 Q20 -14 11 -12Z','#913d36')
 hairline('M-12 -8 Q9 5 23 -7','#dd8a52')
 hairline('M-11 65 Q0 68 16 65 M1 70 Q-9 128 -16 155 M9 69 Q12 133 23 156','#97554b',.9)
 ctx.restore()
 const fold=smooth((t-.56)/1.68)
 arm(y+8,shoulder+20,y-20,shoulder+24-13*fold,x+24-26*fold,shoulder+37-30*fold,-2.9,1.14,'#3a1e31')
 arm(x-9,shoulder+12,x+4,shoulder+58-14*join,y-11+18*join,shoulder+56-14*join,-.45,1.31,'#201524')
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
 ctx.strokeStyle='#ffe6a69e';ctx.lineWidth=.8;ctx.strokeRect(-179,-224,358,448)
 ctx.restore()
}
