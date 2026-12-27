let foxDuration=0,queuedFox=false
function startPounce(){
 foxTaps++
 foxStart=clock()
 foxDuration=foxTaps%2?1.26:2.38
 if(foxTaps%2===0)roseAt=foxStart+(reduce?0:2.08)
}
// Key poses in the coordinates of the drawing. The feet stay on the roof
// through anticipation and push-off. The tail trails the hips in flight.
function pounce(t,look,age,chase,aim){
 const reach=Math.min(80,Math.max(34,stage.x/stage.size-143))
 const returnTrip=chase&&age>1.18
 const a=returnTrip?age-1.18:age
 const take=.3,flight=chase?.425:.46
 const u=clamp((a-take)/flight)
 const arc=4*u*(1-u)
 const crouch=smooth(a/.2)*(1-smooth((a-.2)/.12))
 const land=smooth((a-take-flight+.04)/.115)*(1-smooth((a-take-flight-.075)/.25))
 const press=crouch+land
 const push=smooth((a-.19)/.13)*(1-smooth(u/.52))
 const tuck=smooth(u/.35)*(1-smooth((u-.6)/.4))
 const air=arc*(chase?29:35)
 const offset=chase?-reach*(returnTrip?1-u:u):-12*arc
 const dx=chase?(returnTrip?1:-1):-1
 const turn=dx*(.19*crouch+.11*land+arc*(chase?.39:.15))
 const pitch=dx*arc*(chase?17:6)
 const floor=wide?0:-3.8+.08*offset
 const hip=659+press*1.4-air-push*5
 const head=615+press*14-push*10-air+tuck*3
 ctx.save()
 ctx.translate(offset,floor)
 const neck=281+pitch+turn*17
 // Share the seated contour and compress it from the paws up at takeoff.
 const stretch=smooth(arc/.45)
 ctx.save()
 ctx.globalAlpha=1-smooth((stretch-.5)*2)
 ctx.translate(0,677-air)
 ctx.transform(1,0,(281-neck)/62,(677-air-head)/62,0,0)
 ctx.translate(0,-677)
 restingBody()
 ctx.restore()
 ctx.save()
 ctx.globalAlpha=smooth(stretch*2)
 // Shadow shrinks and softens as paws leave the tiles.
 ctx.fillStyle='rgba(8,10,19,'+(.44-.25*arc)+')'
 ctx.beginPath();ctx.ellipse(271,677,32-10*arc,3,0,0,tau);ctx.fill()
 for(const k of [-1,1]){
  const ankle=675-air-push*2+tuck*7
  const legX=275+k*(10+2*tuck)-pitch*.5
  stroke([[275+10*k,hip],[legX+dx*6*tuck,ankle-9],[legX,ankle]],'#a84218',7.5)
  stroke([[legX,ankle],[legX+4*dx*tuck,ankle-1]],'#582722',5.2)
 }
 // A changing back line connects the lifted neck to the folded hind legs.
 // The forelegs are seen in foreshortening behind the chest.
 const unfold=smooth((u-.36)/.51)
 for(const k of [-1,1]){
  const reach=dx*(5+12*unfold)+k*9
  const pawX=neck+reach, pawY=Math.min(674,head+28+unfold*24-arc*14)
  const elbowX=neck+k*9-dx*4
  ctx.save();ctx.globalAlpha*=smooth(arc/.44)
  stroke([[neck+k*6,head+11],[elbowX,head+21],[pawX,pawY]],'#b55017',7)
  stroke([[pawX,pawY],[pawX+dx*3,pawY+2]],'#52231c',4.5)
  ctx.restore()
 }
 const torso=new Path2D()
 torso.moveTo(neck-8,head-3)
 torso.bezierCurveTo(neck-4,head+11,262+pitch*.42,hip-32,259,hip-12)
 torso.bezierCurveTo(245+9*arc,hip-4,251+8*arc,hip+18-8*arc,270,hip+17-8*arc)
 torso.bezierCurveTo(294-7*arc,hip+19-8*arc,304-9*arc,hip-3,290,hip-10)
 torso.bezierCurveTo(295,hip-25,neck+7,head+11,neck+8,head-1)
 ctx.fillStyle=wash(253,hip,295,hip,'#c85a16','#ff9e1f','#f88716','#ad480e')
 ctx.fill(torso);ctx.strokeStyle=outline;ctx.lineWidth=1.5;ctx.stroke(torso)
 ctx.save();ctx.translate(neck,head);ctx.scale(dx,1)
 cut('M-3 -2 L7 -4 Q12 9 10 19 L8 16 L3 29 Q5 17 -3 12 L0 13Z','#ffecb5')
 ctx.restore()
 ctx.restore()
 ctx.save()
 ctx.translate(0,hip-659-4*arc)
 foxBrush(t,look,Math.min(1,arc*(1.08-.56*u)))
 ctx.restore()
 const follow=smooth(age/.27)*(1-smooth((age-foxDuration+.34)/.34))
 const facing=chase?2*smooth((age-.92)/.38)-1:-1
 const tilt=blend(-.76*aim-.1*look,-.38+.45*u,follow)
 foxHead(t,Math.max(look,arc),neck,head,tilt+.035*sin(t*.79),blend(1,facing,follow))
 ctx.restore()
 // A single spark leads each bound and comes to rest at the rose.
 for(let j=18;j>=0;j--){
  const time=Math.max(0,age-j*.007),v=clamp(time/foxDuration)
  const starX=chase?268-(reach+7)*sin(pi*clamp(v/.81))**2+(86+princeStep-foxStep)*smooth((v-.65)/.3):239+37*cos(v*pi)
  const starY=chase?565-28*sin(tau*v)**2+68*smooth((v-.63)/.26):570-31*sin(pi*v)-54*smooth((v-.51)/.37)
  const fade=smooth(v/.1)*(1-smooth((v-.76)/.18))
  if(!j)gleam(ctx,starX,starY,12,'#ffc344',fade)
  else pin(ctx,starX+sin(j)*3,starY+cos(j*3)*3,3,'#ffe899',fade*(1-j/19))
 }
}
