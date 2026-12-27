// Source-pixel bounds of the lantern-lit rooms in each painting.
const panes=[
 [[172,1298,55,72],[755,1210,92,69],[406,1487,92,74]],
 [[233,816,81,60],[776,675,58,45],[1224,771,95,59]]
]
let roomLayout
function fitRooms(img,left,top,W,H){
 return panes[+wide].map(([x,y,a,b])=>[
  left+x*W/img.naturalWidth,top+y*H/img.naturalHeight,
  a*W/img.naturalWidth,b*H/img.naturalHeight
 ])
}
// Draw into the city before its light mask is applied, including on the print.
function occupants(g,layout,t){
 const live=ctx
 try{
  ctx=g
  layout.forEach(([x,y,a,b],i)=>{
   ctx.save();ctx.translate(x+a/2,y+b)
   const s=b/72,r=a/(2*s)
   ctx.scale(s,s)
   ctx.beginPath();ctx.rect(-r,-72,2*r,73);ctx.clip()
   ctx.lineCap='round';ctx.lineJoin='round'
   ctx.fillStyle=wash(0,-72,0,0,['#bd6532','#bf782f','#ce6b45'][i],'#ffcf72','#ffebac','#eea556')
   ctx.fillRect(-r,-72,2*r,73)
   const light=ctx.createRadialGradient(0,-34,2,0,-34,48)
   light.addColorStop(0,'#fff5c8');light.addColorStop(.65,'#fff4bd55');light.addColorStop(1,'#80303236')
   ctx.fillStyle=light;ctx.fillRect(-r,-72,r*2,72)
   for(const side of [-1,1]){
    ctx.save();ctx.translate(side*r,-72);ctx.scale(-side,1)
    cut('M0 0 H10 Q9 18 3 41 Q6 51 6 72 H0Z','#7c2a3370')
    hairline('M6 0 Q6 24 2 39 L4 72','#ffda85',1)
    ctx.restore()
   }
   for(let k=0;k<7;k++){
    const u=k/6
    circle((u-.5)*r*1.65,-66+6*sin(pi*u),1.2+sin(2*t+k)*.4,'#fff3b5')
   }
   ctx.translate(0,-1)
   ;[smallDance,smallPair,smallFamily][i](t)
   stroke([[-r,1],[r,1]],'#3a2230',4)
   ctx.restore()
  })
 }finally{ctx=live}
}
function smallDance(t){
 ctx.save();ctx.translate(0,-1);ctx.scale(.26,.26)
 // A full dancer, with a narrower sweep to fit the tall casement.
 ctx.scale(.85,1)
 dance(t)
 ctx.restore()
}
function smallCoat(x,side,tall,tilt,skirt){
 ctx.save();ctx.translate(x,0);ctx.scale(side*tall,tall)
 profile(1,-47,1,.29,tilt,skirt?'bun':'short')
 if(skirt){
  cut('M-3 -42 Q-9 -40 -5 -31 Q-3 -25 -12 -10 Q-4 -6 11 -10 Q6 -20 5 -30 Q8 -41 2 -42Z',velvet)
  cut('M-6 -11 L-3 -11 L-3 -3 L0 0 H-6Z M1 -11 L5 -11 L5 -3 L9 0 H2Z',nightInk)
  hairline('M-5 -30 Q1 -28 5 -30 M-9 -13 Q1 -10 8 -13','#c67242',1.25)
 }else{
  cut('M-6 -20 L6 -20 L6 -3 L10 0 H2 L0 -15 L-2 -3 L0 0 H-7Z',nightInk)
  cut('M-7 -16 Q-6 -26 -7 -36 Q-6 -43 0 -42 Q6 -43 6 -35 L8 -16Z',velvet)
  hairline('M-4 -42 L4 -38 L5 -32','#c56735',2)
  for(let k=0;k<3;k++)circle(3,-29+4*k,.8,'#ffe18b')
 }
 ctx.restore()
}
function smallPair(t){
 const sway=sin(t*1.1)
 smallCoat(-9,1,1.1,.25+.09*sway,false)
 smallCoat(8,-1,1,-.25+.1*sway,true)
 segment(12,-38,9,-30,2.7,2,nightInk)
 segment(9,-30,-8,-41,2,1.5,nightInk)
 segment(-13,-40,-9,-29,3.2,2.5,nightInk)
 segment(-9,-29,11,-27+sway,2.5,1.6,nightInk)
 hairline('M-15 -37 Q-15 -24 9 -26','#bb6642',1.1)
 for(const k of [-1,1])circle(13+k,-50+k,1.2,'#e9853f')
}
function smallFamily(t){
 const hop=Math.pow(Math.max(0,sin(1.6*t)),4)
 smallCoat(-24,1,1.03,.16,true)
 smallCoat(24,-1,1.1,.2,false)
 for(const k of [-1,1]){
  segment(28*k,-39,32*k,-22,2.7,1.3,nightInk)
  segment(20*k,-39,16*k,-31-hop*4,2.8,2,nightInk)
  segment(16*k,-31-hop*4,10*k,-27-hop*7,2,1.4,nightInk)
  circle(10*k,-27-hop*7,1.85,nightInk)
 }
 ctx.save();ctx.translate(0,-7*hop)
 for(const k of [-1,1]){
  segment(k*2,-11,k*(3+hop*4),-1,2.1,1.55,nightInk)
  segment(3*k,-21,10*k,-27,2,1.3,nightInk)
 }
 profile(0,-26,1,.207,-.33,'short')
 cut('M-4 -21 Q0 -24 4 -21 L6 -9 H-6Z','#592235')
 stroke([[-4,-21],[4,-21]],'#df783b',1.6)
 ctx.restore()
}
