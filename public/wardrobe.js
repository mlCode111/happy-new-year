// Fixed outfits by arrival order so each neighbor is recognizable in
// motion, after a screen rotation, and in the shared print.
const dyes={
 ink:'#1c243c',indigo:'#324672',teal:'#215157',moss:'#44543c',
 claret:'#732f42',berry:'#a8423c',plum:'#523553',rust:'#a75532',
 honey:'#c6893f',oat:'#cfb68b',ice:'#97b8be',umber:'#543932'
}
const wardrobe=[
 // cut, cloth, trim, headwear, optional scarf
 ['duffel','teal','honey','knit',true],
 ['dress','claret','oat','beret'],
 ['bomber','ink','honey','none',true],
 ['wool','indigo','ice','flat'],
 ['cape','rust','oat','bun'],
 ['wool','teal','oat','beret',true],
 ['shearling','umber','oat','none'],
 ['cape','plum','honey','brim'],
 ['puffer','honey','berry','pom'],
 ['sweater','claret','oat','none'],
 ['wool','ink','rust','brim',true],
 ['duffel','indigo','ice','hood'],
 ['bomber','teal','oat','knit'],
 ['puffer','berry','oat','pom'],
 ['dress','plum','honey','bun'],
 ['puffer','indigo','ice','knit',true],
 ['cape','honey','claret','beret'],
 ['shearling','umber','oat','flat'],
 ['wool','claret','oat','none'],
 ['duffel','moss','honey','hood'],
 ['cape','teal','ice','none'],
 ['sweater','rust','oat','pom'],
 ['bomber','indigo','rust','none'],
 ['dress','ink','ice','bun'],
 ['duffel','honey','teal','hood'],
 ['puffer','moss','oat','flat'],
 ['wool','berry','oat','beret'],
 ['sweater','indigo','ice','knit'],
 ['shearling','teal','oat','none'],
 ['cape','claret','honey','bun'],
 ['puffer','ice','indigo','pom'],
 ['dress','rust','oat','beret'],
 ['duffel','ink','honey','none',true],
 ['sweater','teal','oat','knit'],
 ['duffel','berry','honey','pom'],
 ['wool','umber','ice','brim',true]
].map(([style,fabric,accent,hat,scarf])=>({
 style,coat:dyes[fabric],trim:dyes[accent],hat,scarf,
 sleeve:style==='puffer'?5.6:style==='bomber'||style==='shearling'?5:4,
 pants:style==='shearling'||style==='sweater'?'#273651':'#151727'
}))

// Local origin at the shoulders. The upper garment follows the spine,
// with the lower panels trailing the hips slightly during a stride.
function dressNeighbor(p,cx,cy,s,t){
 const {coat,trim,style,scarf}=p.outfit
 const rim='#ffe0a68c',shadow='#17132888'
 const drift=(p.x-cx)/(16*s)
 const flutter=p.step*.09+sin(t*1.7+p.i)*.036
 ctx.save()
 ctx.translate(cx,cy);ctx.transform(s,0,s*drift,s,0,0)
 if(scarf){
  ctx.save()
  ctx.rotate(-.37+flutter+.1*gust(t-p.i*.08))
  cut('M-4 -3 Q-8 4 -19 3 L-17 5 L-19 7 Q-8 9 -2 2Z',trim)
  ctx.restore()
 }
 if(style==='cape'||style==='dress'){
  ctx.save();ctx.translate(0,10);ctx.transform(1,0,flutter,1,0,0)
  cut('M-5 -1 Q-7 9 -12 18 Q0 22 11 18 Q7 11 5 -1Z',style==='dress'?coat:'#232338',rim,.65)
  cut('M-3 2 L-8 18 L-4 16 Z M3 2 L5 18 L8 18Z',shadow)
  if(style==='dress')stroke([[-10,16],[0,17.5],[10,16]],trim,1.25)
  ctx.restore()
 }
 switch(style){
  case 'cape':
   cut('M-6 -1 Q0 -7 6 -1 Q8 7 13 15 Q3 22 -13 16 Q-8 8 -6 -1Z',coat,rim,.8)
   stroke([[-11,14],[0,16.5],[11,14]],trim,1.6)
   cut('M-7 -2 Q0 3 7 -2 L5 -5 L-4 -5Z',trim)
   break
  case 'dress':
   cut('M-7 0 Q0 -7 7 0 L5 12 L-5 12Z',coat,rim,.75)
   stroke([[-5,10],[5,10]],trim,2)
   cut('M-6 -2 L0 3 L6 -2Z',trim)
   break
  case 'wool':
   cut('M-7 0 Q-1 -5 7 0 L5 10 L9 27 Q5 28 1 28 L0 23 L-1 28 L-9 27 L-5 10Z',coat,rim,.8)
   stroke([[-5,11],[5,11]],shadow,2.5)
   stroke([[-5,10],[5,10]],trim,1.25)
   cut('M-6 -3 L0 5 L6 -3Z',shadow)
   break
  case 'puffer':
   cut('M-7 -1 Q0 -6 7 -1 Q10 3 8 6 Q10 10 8 12 Q10 17 7 19 Q0 21 -7 19 Q-10 16 -8 12 Q-10 9 -8 6 Q-10 2 -7 -1Z',coat,rim,.8)
   for(const y of [5,11,17]){
    stroke([[-7.5,y],[0,y+1],[7.5,y]],shadow,1.2)
    stroke([[-6,y+1],[0,y+2],[6,y+1]],'#fff0bb50',.7)
   }
   stroke([[-5,-2],[5,-2]],coat,5)
   break
  case 'sweater':
   cut('M-7 -1 Q0 -5 7 -1 Q6 5 8 13 L6 16 H-6 L-8 13 Z',coat,rim,.75)
   stroke([[-7,2],[-4,5],[0,2],[4,5],[7,2]],trim,2)
   stroke([[-6,8],[6,8]],trim,1.2)
   stroke([[-6,15],[6,15]],shadow,2)
   break
  case 'duffel':
   cut('M-6 -1 Q0 -6 6 -1 L8 23 L-8 23Z',coat,rim,.8)
   cut('M-7 -1 Q0 -6 7 -1 Q6 5 0 7 Q-7 4 -7 -1Z',shadow,rim,.65)
   stroke([[-6,16],[-3,15]],trim,1.2)
   stroke([[6,16],[3,15]],trim,1.2)
   break
  default:
   cut('M-8 0 Q0 -6 8 0 Q7 4 8 12 L6 17 H-6 L-8 12Z',coat,rim,.8)
   stroke([[-6,15],[6,15]],style==='bomber'?shadow:trim,2.6)
   stroke([[-6,-1],[0,1],[6,-1]],trim,style==='shearling'?3.6:1)
   if(style==='bomber')stroke([[-6,12],[6,12]],trim,1.1)
 }
 ctx.restore()
}
function winterHat(p,hx,hy,s,facing){
 const {coat,trim,hat,scarf}=p.outfit
 ctx.save();ctx.translate(hx,hy);ctx.scale(facing*s,s)
 const hair='#181524',edge='#ffdaa998'
 if(hat==='hood'){
  cut('M-6 5 Q-10 -8 0 -8 Q9 -8 6 5 Q0 9 -6 5Z',coat,trim,1.9)
  circle(1,0,4.4,hair)
 }else{
  circle(0,0,5.1,edge);circle(0,0,4.5,hair)
 }
 if(hat==='knit'||hat==='pom'){
  cut('M-5 -1 Q-5 -8 0 -8 Q5 -8 5 -1Z',hat==='pom'?trim:coat,edge,.66)
  stroke([[-5,-1],[5,-1]],hat==='pom'?'#ffe4ad':trim,2.4)
  if(hat==='pom')circle(-1,-8,2.6,'#ffe4ad')
 }else if(hat==='beret'){
  cut('M-7 -2 Q-8 -7 -2 -7 Q5 -7 6 -3 L5 -1 L-5 0Z',coat,edge,.9)
  circle(-2,-7,1.2,trim)
 }else if(hat==='brim'){
  cut('M-6 -1 L-4 -7 Q0 -6 4 -7 L6 -1Z',coat,edge,.8)
  stroke([[-5,-3],[5,-3]],trim,1.4)
  stroke([[-8,-1],[8,-1]],hair,2.5)
 }else if(hat==='flat'){
  cut('M-6 -1 Q-5 -9 4 -5 L8 -2 L-5 0Z',coat,edge,.8)
 }else if(hat==='bun')circle(-4,-4,3.2,hair)
 if(scarf)stroke([[-5,5],[0,6],[5,5]],trim,3.3)
 ctx.restore()
}
