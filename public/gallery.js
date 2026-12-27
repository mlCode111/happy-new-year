// Each plate is 360 by 450, centered on the origin. The ornaments follow
// their own clock and never consume the random stream for the shared sky.
const roomImages=['gold','bloom'].map(name=>{
 const img=new Image()
 img.fetchPriority='low';img.src=name+'.png'
 return img
})
let dotPrint
function dotField(){
 const g=layer(1080,1350),live=ctx
 try{
  ctx=g;g.scale(3,3);g.translate(180,225)
  g.fillStyle='#100e22';g.fillRect(-180,-225,360,450)
  const inks=['#f33b26','#ff9532','#ffe292','#fb7449','#fff7bf']
  // A spiralled field of widening dots, each ring a little out of register.
  for(let j=0;j<31;j++){
   const r=130+j*7.7,n=Math.round(tau*r/8)
   for(let k=0;k<n;k++){
    const a=(k+j*.41)*tau/n
    const x=r*cos(a),y=r*sin(a)-5
    const b=.5+.5*sin(7*a+.48*j+1.3*sin(3*a-.24*j))
    circle(x,y,.63+2.8*b**1.4,inks[Math.floor(2+1.99*cos(a*4+j*.21))])
   }
  }
  const sun=g.createRadialGradient(0,21,15,0,-5,130)
  sun.addColorStop(0,'#fff5a8');sun.addColorStop(.73,'#ffcf51');sun.addColorStop(1,'#ff832b')
  circle(0,-5,126,sun)
  for(let j=1;j<15;j++){
   const r=127-j*6,n=Math.floor(r)
   for(let k=0;k<n;k++){
    const a=(k+.5*j)*tau/n
    circle(r*cos(a),-5+r*sin(a),(.34+2*(1-j/15)**3)*(1+.12*sin(k*7)),'#e3422199')
   }
  }
  // Rippling vermilion folds at either side of the stage.
  for(const dir of [-1,1]){
   g.save();g.scale(dir,1)
   const edge=u=>-119+u*286+sin(u*6+dir*.56)*32
   const side=u=>186-125*u+22*sin(u*5+.3)
   g.beginPath();g.moveTo(203,-150)
   for(let k=0;k<=100;k++)g.lineTo(side(k/100),edge(k/100))
   g.lineTo(200,200);g.closePath();g.clip()
   g.fillStyle=wash(50,0,160,80,'#ab142b','#ff5725','#e82424')
   g.fillRect(0,-225,200,450)
   for(let j=0;j<12;j++){
    for(let k=0;k<42;k++){
     const u=(k+(j%2)*.5)/42,x=side(u)+6+j*12
     const y=edge(u)+7*sin(u*10+.51*j)+j*5
     const b=.5-.5*cos(6*u-.38*j)
     oval(x,y,1.5+2.87*b,1+2.35*b,'#161022',-.58+.43*sin(u*7))
    }
   }
   g.restore()
  }
  // A pool of coral light under the dancer keeps her shoes distinct.
  cut('M-180 148 Q-90 129 -54 116 Q0 92 54 116 Q90 129 180 148 V226 H-180Z',wash(0,107,0,153,'#fa5322','#ffb638','#ec3c21'))
  g.fillStyle='#140f23';g.fillRect(-180,151,360,80)
  for(let j=0;j<11;j++){
   const y=153+j**1.7*1.5
   for(let k=-40;k<=40;k++){
    const x=(4+j*2.2)*(k+.5*(j%2))
    oval(x,y+.00037*x*x,1+j*.92,.48+j*.33,inks[Math.abs(k+17*j)%5])
   }
  }
  for(let k=0;k<30000;k++){
   g.fillStyle=k%2?'#15062313':'#fff7ba17'
   g.fillRect(181*sin(k*43.77)*1.3,225*sin(k*17.65)*1.23,.68,.68)
  }
  return g.canvas
 }finally{ctx=live}
}
function orbits(t){
 if(!dotPrint)dotPrint=dotField()
 ctx.drawImage(dotPrint,-180,-225,360,450)
 for(let j=0;j<3;j++){
  for(let k=0;k<82;k++){
   const a=t*(.13+.08*j)+k*tau/82
   const r=125+6*j+sin(6*a-t*.7)*5
   circle(r*cos(a),r*sin(a)-5,1.5+sin(3*a+t),['#fff9d2','#ed2f22','#ffe354'][j])
  }
 }
}
function roomGround(i,t){
 if(!i){orbits(t);return}
 const img=roomImages[i-1]
 if(img.naturalWidth)ctx.drawImage(img,-180,-225,360,450)
 else{
  ctx.fillStyle=i===1?wash(0,-225,0,225,'#2d224a','#ffcc64','#af511c'):wash(0,-225,0,225,'#716390','#ffc090','#a43b42')
  ctx.fillRect(-180,-225,360,450)
 }
 if(i===1){
  for(let j=0;j<115;j++){
   const a=j*2.4+.034*t,r=100+26*sin(j*83)
   const x=r*cos(a),y=r*sin(a)+9
   const b=(1+sin(1.91*j+t*1.6))/2
   ctx.save();ctx.translate(x,y);ctx.rotate(a+t*.4)
   ctx.fillStyle=j%3?'#fffaad':'#b87416'
   ctx.fillRect(-1,-1,b*3.8,b*3.8);ctx.restore()
   if(j%6===0)gleam(ctx,x,y,5,'#ffe370',b**5*.6)
  }
 }else{
  haze(ctx,0,-142,50,'#ffefa6',.23+.12*cos(t))
  for(let j=0;j<47;j++){
   const u=(j*.618+t*.038)%1,x=(.5-u)*130*sin(j*27)+36*sin(j*7+5*u)
   circle(x,165-u*300,.45+j%4*.32,'#fff5c9cc')
  }
 }
}
function roomFront(i,t){
 if(i===1&&roomImages[0].naturalWidth){
  ctx.save()
  ctx.clip(new Path2D('M-180 128 Q-142 115 -113 144 Q-93 138 -78 155 Q-61 144 -51 163 Q-44 154 -36 163 Q-25 152 -12 164 Q-3 152 4 167 Q13 162 17 165 Q23 150 38 162 Q44 151 60 158 Q66 139 82 149 Q93 135 118 144 L180 117 V225 H-180Z'))
  ctx.drawImage(roomImages[0],-180,-225,360,450);ctx.restore()
  for(let j=0;j<27;j++)gleam(ctx,157*cos(j*3.7),182+27*sin(j*8),6,'#ffc22d',.8*Math.max(0,cos(t*2+j*6.8))**6)
 }
 if(i===2){
  const sway=4*sin(t*.65)
  ctx.save();ctx.translate(0,sway)
  cut('M-191 123 C-96 124 -133 218 78 238 L-193 244Z',wash(-110,143,-160,216,'#ffca8b','#d95943','#722541'))
  cut('M189 145 C116 125 139 223 -37 238 L192 245Z',wash(76,161,120,254,'#fff1ce','#ff8563','#ad3440'))
  ctx.restore()
  for(let j=0;j<13;j++){
   const u=(t*.054+j*.618)%1
   const x=(j%2?1:-1)*(130+33*sin(j*4+u*3))
   ctx.save();ctx.translate(x,250-u*440);ctx.rotate(j+u*8)
   ctx.scale(.45+.55*sin(pi*u),.75+.2*cos(j+u*16))
   cut('M0 0 Q-11 -8 -4 -19 Q9 -12 0 0',wash(-5,-15,4,0,'#fff5ca','#fa8165a0'))
   ctx.restore()
  }
 }
}
// Pattern tiles stay attached to the moving cloth.
const textiles=new Map()
function brocade(type){
 if(textiles.has(type))return textiles.get(type)
 const g=layer(144,144),live=ctx
 try{
  ctx=g;g.scale(3,3)
  g.fillStyle=type?'#342239':'#191628';g.fillRect(0,0,48,48)
  const enamel=['#e9972d','#f6d375','#a32f26','#065362','#fff3ae','#be772c']
  if(type){
   for(let j=0;j<4;j++)for(let k=0;k<4;k++){
    const x=k*12+6,y=j*12+6,n=(k*3+j*5)%6
    circle(x,y,5.9,enamel[n]);circle(x,y,5.1,'#251728')
    circle(x,y,4.5,enamel[(n+2)%6])
    for(let l=0;l<5;l++)circle(x+2.7*cos(l*tau/5),y+2.7*sin(l*tau/5),1.25,'#ffdf88')
    circle(x,y,1.5,'#692329')
   }
  }else{
   for(let j=0;j<4;j++)for(let k=0;k<6;k++){
    const n=k+6*j,ht=n%3===1?6:11
    g.fillStyle=enamel[[0,1,5,4,1,3,0][n%7]];g.fillRect(k*8+.45,j*12,7,ht)
    g.fillStyle=n%2?'#272039':'#885326'
    g.fillRect(k*8+2,j*12+1.5,4,ht-3)
    if(ht===6)circle(k*8+4,j*12+9,2.3,'#ffdf81')
   }
  }
 }finally{ctx=live}
 const pattern=ctx.createPattern(g.canvas,'repeat')
 pattern.setTransform(new DOMMatrix().scale(1/3))
 textiles.set(type,pattern)
 return pattern
}
// At full extension the moving foot carries the left panel out with it.
// The hem and the visible lower-leg region use the same curve.
function skirtShape(air,lift,ankle){
 const sweep=smooth((lift-.08)/.88)
 const left=blend(-67+12*air,ankle-23,sweep),right=66+14*air
 const ly=89+9*air-16*sweep,ry=86-12*air
 const hem='M'+left+' '+ly+' C'+(left+13)+' '+(ly+17)+' -34 112 -5 106 Q30 112 '+right+' '+ry
 const edge=' C28 75 21 55 11 38 L-12 38 C-22 '+(69-17*sweep)+' '+(left+24)+' '+(ly-14)+' '+left+' '+ly+'Z'
 const below=new Path2D(hem+' L140 156 V220 H-150 V155Z')
 return {left,right,ly,ry,sweep,below,cloth:new Path2D(hem+edge)}
}
function dottedSkirt({left,right,ly,ry,sweep,cloth}){
 ctx.save()
 ctx.translate(0,7)
 ctx.fillStyle=wash(left,70,right,90,'#803743','#27162d','#631d36')
 ctx.fill(cloth);ctx.strokeStyle='#ed9340';ctx.lineWidth=1;ctx.stroke(cloth)
 ctx.restore()
 ctx.save();ctx.clip(cloth)
 ctx.fillStyle=wash(left,62,right,90,'#a10f28','#ff4425','#c90f2a','#fd5628')
 ctx.fillRect(-125,37,225,88)
 // Fan the print out across the folds, lifting the dots with the fabric.
 for(let j=0;j<7;j++){
  const v=(j+.48)/7
  // The weave stretches with the dress. Keep dot identities fixed.
  const spacing=4.8+6.9*v
  for(let k=-10;k<=10;k++){
   const p=k+.5*(j%2)
   const x=p*spacing*(p<0?1+.24*sweep:1)
   const u=Math.min(1,Math.abs(x)/Math.max(8,(x<0?-left:right)*v**.8+9))
   const y=39+v*(67+((x<0?ly:ry)-105)*u*u)
   const r=1.36+2.35*v
   oval(x,y,r,r*(1-.26*u*u),(k+2*j)%6?'#1b0b20':'#ffefb0',-.35*Math.sign(x)*u)
  }
 }
 ctx.restore()
}
