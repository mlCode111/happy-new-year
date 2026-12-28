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
// Undertow. The couple pivots at the waist. Both faces are drawn from
// the point where their lips meet, with the necks tucked behind the clothes.
function undertowPose(t){
 const beat=t%9
 const part=1-smooth((beat-.35)/2.1)+smooth((beat-5.1)/2.6)
 return {part,angle:.064*part+.019*sin(t*1.34),rise:-12*part+3*sin(1.34*t-.6)}
}
function lovers(t,part){
 const plum='#30172e',ink='#211429',gold='#ffbf56'
 const wind=sin(1.46*t-.35)
 // Back of his jacket, and the far arm supporting her shoulders.
 silk('M294 222 Q391 177 441 276 Q481 351 484 475 L453 653 L290 613 L329 424 L262 328Z',wash(336,264,436,510,'#5d2037',ink,'#481736'))
 silk('M314 256 C265 299 255 318 186 314 C176 330 196 373 251 379 L344 388Z',ink)
 ctx.save()
 ctx.translate(286,241);ctx.rotate(.115*part);ctx.translate(-286,-241-7*part)
 const smile=part*3
 silk(`M185 195 C191 211 194 220 199 228 C204 236 203 239 201 248 Q199 254 205 253 Q211 251 211 256 Q211 259 ${209+smile} ${262-smile} Q${209+smile} ${265-smile} ${212+smile} ${267-smile} Q${216+smile} ${270-smile} 221 267 Q223 266 227 270 C239 282 249 261 262 252 Q280 248 321 308 L369 221 Q299 228 281 183Z`,wash(208,260,269,207,'#542033','#35182d',ink))
 silk('M196 220 Q179 216 180 199 Q170 209 164 195 Q174 202 180 189 C191 169 217 145 252 160 Q249 154 242 152 Q253 150 259 160 Q269 153 277 160 Q270 157 266 163 C295 174 281 204 309 216 Q289 216 282 238 Q269 227 256 233 C266 213 248 201 243 219 L236 217 Q218 213 215 193 Q211 210 190 211Z',ink)
 hairline('M170 200 Q182 210 196 195 M188 182 Q216 151 238 159 M191 211 Q210 208 215 193 Q218 210 230 213','#824038',1.25)
 hairline('M200 223 Q203 216 216 214 M246 219 Q250 206 256 216','#90463e',1.6)
 hairline('M206 232 Q215 235 221 222','#db8961',1.6)
 hairline(`M${212+smile} ${265-smile} Q217 264 221 ${261-smile}`,'#b95549',1.55)
 ctx.restore()
 silk('M306 214 Q337 222 379 217 C338 253 420 296 472 365 L433 428 Q354 426 278 326 Q312 306 306 214',wash(339,225,441,396,'#ffb835','#ef651b','#a52426'))
 silk('M304 217 Q319 275 343 302 L306 287Z','#b44122')
 // A short seam of uneven tesserae, with one lapis accent.
 const foil=wash(328,232,366,308,'#fff5ad','#efa42d','#fff093','#db7d20')
 silk('M331 238 L347 234 L350 252 L334 255Z M345 272 L357 268 L364 280 L350 284Z M365 287 L375 296 L366 305 L357 293Z',foil)
 silk('M338 258 L346 255 L349 265 L341 267Z','#542237')
 silk('M351 255 L358 254 L360 263 L353 264Z','#19605a')
 // Loose strands follow the dip a little later than her head.
 ctx.save()
 ctx.translate(235,316);ctx.rotate(-.1*part);ctx.translate(-235,-316+5*part)
 ctx.save();ctx.translate(140,286);ctx.rotate(.044*wind);ctx.translate(-140,-286)
 silk('M164 278 C136 230 111 259 104 282 C94 313 32 297 14 348 C-8 412 40 464 82 466 C36 410 166 438 179 358 Q193 336 164 271Z',wash(24,339,166,417,ink,'#371930','#59213a'))
 silk(`M118 267 C108 340 13 305 ${21+7*wind} 399 C29 345 151 366 146 280Z`,'#492038')
 hairline(`M136 258 C96 347 14 314 26 ${417+9*wind} M141 272 C189 379 37 349 ${67+9*wind} 444 M159 324 C164 390 69 383 85 ${420+4*wind}`,'#c26b47',1.55)
 hairline('M105 269 C94 322 35 284 8 359 M172 351 C156 422 72 391 89 454','#582139',1.8)
 ctx.restore()
 silk(`M125 263 C144 237 163 254 178 255 C184 255 188 249 193 248 Q197 247 196 253 Q195 260 202 261 Q${210-smile} ${258+smile} ${212-smile} ${265+smile} Q${216-smile} ${268+smile} 214 273 Q213 276 218 278 C234 286 205 300 216 311 Q225 323 258 325 L235 370 C195 325 154 356 124 316 Q108 291 125 263`,wash(143,320,209,263,ink,'#442038','#722b39'))
 silk('M116 296 Q110 263 142 250 C134 270 148 286 172 298 Q148 303 166 324 L145 346Z',plum)
 hairline('M142 250 Q134 277 167 297 M162 259 Q171 264 180 262','#a95245',1.35)
 hairline('M173 267 Q180 275 187 268 M177 270 Q173 271 170 269','#e39461',1.55)
 hairline(`M${212-smile} ${266+smile} Q208 271 ${202-smile} ${271-smile}`,'#df7660',1.6)
 circle(175,313,5.4,gold);circle(174,312,2.7,'#ffe09a')
 ctx.restore()
 // The bodice and skirt share the same outer curve.
 silk('M224 315 C286 325 361 387 358 459 C348 656 158 647 -50 892 L-60 697 C141 604 359 599 288 438 C264 394 170 400 224 315',wash(206,338,328,548,'#fc4b2b','#9b102c','#d01928'))
 silk('M221 321 Q301 335 345 453 C322 411 223 398 221 321',wash(231,322,315,418,'#93112e','#520f2d','#d5262a'))
 // Raised arm arcs over his shoulder, relaxed fingers trailing past it.
 silk('M216 330 C242 298 273 261 297 235 Q346 183 387 151 L420 135 Q428 135 454 146 Q461 151 452 150 L430 144 Q439 148 451 158 Q452 162 445 159 L425 148 Q434 153 442 163 Q442 167 435 163 L419 152 L407 155 Q428 163 420 166 Q410 162 401 164 Q392 166 385 164 C333 206 315 276 250 348 C229 373 203 355 216 330',wash(214,340,395,153,'#421b32',ink,plum))
 hairline('M223 358 Q202 348 222 323 M349 190 Q351 194 355 196','#d48143',1.9)
 // The near arm cradles the waist. Thumb and fingertips overlap the sash.
 silk('M370 218 C410 201 452 281 478 324 Q502 362 473 384 C426 413 384 432 341 461 L311 471 Q302 469 310 463 Q298 464 306 456 Q296 455 305 448 Q301 443 311 437 L326 429 Q303 431 305 424 Q318 417 340 416 C375 394 391 371 420 353 C390 325 333 244 370 218',wash(359,226,414,406,'#351931',ink,'#321631'))
 hairline('M308 448 L324 440 M309 456 L327 448 M311 463 L329 456','#63303a',1.4)
 hairline('M349 411 Q362 420 366 444','#e4a64e',3.2)
 hairline('M355 406 Q370 416 373 439','#ffe6a2',1.3)
}
function embrace(t){
 // 648 x 810 artwork, fitted edge-to-edge to the shared window.
 ctx.save();ctx.scale(252/648,252/648);ctx.translate(-324,-810)
 const {angle,rise,part}=undertowPose(t)
 const wave=sin(t*.91),drift=cos(t*1.13)
 ctx.fillStyle=wash(315,0,370,695,'#ffae70','#ffdab0','#ffde96','#ec8151')
 ctx.fillRect(-1,-2,650,815)
 silk(`M-2 185 C58 ${84+13*wave} 145 147 246 -4 H-2Z`,wash(46,0,138,133,'#ff6041','#ff9858','#ffcc92'))
 silk('M-2 112 Q42 64 161 -2 H-2Z','#e73d2dbb')
 silk(`M279 56 C399 -6 689 143 529 ${406+17*wave} L657 438 V-6 H442 Q362 -7 279 56`,wash(423,16,562,390,'#e02e20','#fd7040','#ffc367'))
 silk(`M308 42 C509 -72 714 196 514 ${431+16*drift} C656 210 531 28 308 42`,wash(448,0,571,347,'#a9162b','#ef3721','#ff9640'))
 silk('M449 -3 Q616 41 654 186 V-3Z','#e73c28')
 // Gold leaf turns edge-on as it falls. Keep the space between faces clear.
 for(let j=0;j<14;j++){
  const v=(t*.052+j*.618)%1
  const x=(j%2?533:76)+61*sin(j*31+v*5)
  ctx.save();ctx.translate(x,680*v-15);ctx.rotate(6*v+j)
  ctx.scale(.13+.87*Math.abs(sin(t*1.5+j)),.55+.55*(j%3))
  silk('M-5 -6 L4 -7 L6 4 L-4 6Z',j%3?'#fff7b6':'#ef9c23')
  ctx.restore()
 }
 ctx.save()
 ctx.translate(345,446+rise);ctx.rotate(angle);ctx.translate(-345,-446)
 lovers(t,part)
 ctx.restore()
 // Long independent folds cross behind and in front of the hem.
 silk(`M-4 550 C123 ${617+13*drift} 223 534 257 501 Q232 598 -4 673Z`,'#ffbd77')
 silk(`M-4 685 C122 ${576+12*wave} 306 596 348 467 C345 608 105 669 67 816 H-4Z`,wash(172,541,221,760,'#8f1028','#d02227','#ff5831'))
 silk(`M-4 799 C87 663 334 612 334 480 C394 652 563 ${248+24*wave} 652 193 L655 819 H-4Z`,wash(311,448,449,757,'#90132a','#e52e23','#9a132c'))
 silk(`M38 817 C106 ${642+17*wave} 451 631 490 427 C467 650 176 692 165 817Z`,wash(180,668,351,772,'#fc5e36','#ff9a3d','#ff612b'))
 silk(`M98 817 C268 ${631+25*drift} 460 723 550 481 Q614 319 655 309 V817Z`,wash(448,492,564,792,'#af152d','#f54228','#b61129'))
 silk(`M243 815 C317 ${675+11*drift} 560 767 655 485 Q566 716 450 815Z`,wash(345,742,650,556,'#f35930','#ff9641','#de2724'))
 hairline(`M-1 759 C124 621 259 ${644+8*wave} 330 520`,'#fd9744',1.7)
 // A single broken trail of gilt follows the sweep of the dress.
 for(let j=0;j<9;j++){
  const v=j/8
  ctx.save();ctx.translate(125+212*v,747-109*v-26*v*v+9*wave)
  ctx.rotate(-.52+.22*sin(j*9));ctx.scale(.8+.32*cos(9*j),1)
  silk('M-6 -8 L5 -9 L7 7 L-5 6Z',j===4?'#531430':wash(-4,-7,4,7,'#ffdb65','#fff1a1','#e68b2a'))
  if(j%3===0)circle(1,0,3,'#9b291f')
  ctx.restore()
 }
 ctx.restore()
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
  if(scene.scene===1)ctx.globalAlpha*=.55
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
 const kiss=scene.scene===1
 if(!kiss)roomGround(i,t)
 if(i===1&&!kiss){
  const halo=ctx.createRadialGradient(0,-47,8,0,-30,177)
  halo.addColorStop(0,'#fff6be')
  halo.addColorStop(.62,'#ffcf65dc')
  halo.addColorStop(1,'#ff702900')
  ctx.fillStyle=halo;ctx.fillRect(-180,-225,360,450)
 }
 ctx.save()
 const base=cat?[146,164,181][i]:[151,225,225][i]
 const zoom=cat?1.56:[1.17,360/252,1.29][i]
 ctx.translate(0,base);ctx.scale(zoom,zoom)
 if(cat){
  scene.catMap=ctx.getTransform().inverse()
  ctx.beginPath();ctx.rect(-126,-324,252,325);ctx.clip()
  oval(0,2,99,5.1,'#24182e')
  hairline('M-84 1 Q0 -2 84 1','#f4b355',1.35)
 }
 shadows(scene,t)
 ctx.restore()
 if(!kiss)roomFront(i,t)
 if(i===1&&!kiss){
  for(const dir of [-1,1]){
   ctx.save();ctx.scale(dir,1)
   ctx.translate(0,3*sin(.76*t+dir))
   silk('M184 33 Q152 175 28 230 H184Z',wash(155,85,100,231,'#ffbd66','#f44328','#5e193c'))
   silk('M184 130 Q146 203 70 230 H184Z',wash(130,161,165,223,'#fa6a33','#32132d'))
   hairline('M180 91 Q150 185 57 223','#ffe89e',1.1)
   ctx.restore()
  }
 }
 ctx.strokeStyle='#ffe6a69e';ctx.lineWidth=.8;ctx.strokeRect(-179,-224,358,448)
 ctx.restore()
}
