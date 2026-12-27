// A plate faces the last threat. During a tell, the bearer commits to that side.
function trackPlate(m){
 if(!m.armor||m.action||m.charge)return;
 const aim=Math.atan2(hero.y-m.y,hero.x-m.x)-m.guard;
 const turn=m.role===3?.009:.017;
 m.guard+=clamp(Math.atan2(sin(aim),cos(aim)),-turn,turn)
}
function plateUp(m){
 return m.role>=2&&m.armor>0&&!m.veil&&!m.wards?.length
}
function linkSquad(){
 for(const m of foes)if(m.role===1)m.cover=null;
 for(const leader of foes){
  if(leader.role!==2||!leader.armor||!liveTarget(leader))continue;
  const dist=m=>(leader.x-m.x)**2+(leader.y-m.y)**2;
  const nearby=foes.filter(m=>m.role===1&&!m.cover&&liveTarget(m)&&dist(m)<310**2);
  nearby.sort((a,b)=>dist(a)-dist(b));
  for(const m of nearby.slice(0,3))m.cover=leader
 }
}
function covered(m){
 return m.cover?.armor>0&&m.cover.hp>0
}
function shatterPlate(m){
 const span=m.role===3?169:119;
 let count=0;
 B.bolts=B.bolts.filter(q=>{
  if(hypot(m.x-q.x,m.y-q.y)>span)return true;
  scatterLight(q.x,q.y,q.a,'#aefff7',3,2.8);
  count++;return false
 });
 if(count)pulse(m.x,m.y,span,'#7ef9fe',17,'ring');
 if(m.role!==2)return;
 for(const o of foes)if(o.cover===m){
  o.cover=null;
  shootRay(m.x,m.y,o.x,o.y,'#98faff',2.2,'arc',10,true);
  pulse(o.x,o.y,o.r+15,'#77e9ff',13,'shatter')
 }
}
function plateArt(m){
 const {x,y,r,guard}=m;
 if(plateUp(m)){
  const raised=m.age<m.blocked,span=m.arc;
  const col=raised?'#fffada':'#73dfff';
  const ring=r+15+(raised?3:0);
  g.save();g.translate(x,y);g.rotate(guard);
  arc(0,0,ring,-span,span,'#041730c9',8);
  arc(0,0,ring,-span,span,'#2ca9ff',5);
  arc(0,0,ring+2,-span,span,col,2.5);
  for(const a of [-span,span])star(cos(a)*ring,sin(a)*ring,5,col,a);
  poly([ring-4,-10,ring+7,0,ring-4,10,ring-1,0],col);
  if(m.age<m.flank)star(-r-11,0,10,'#fff3ac',t*2);
  g.restore()
 }else if(covered(m)){
  const a=Math.atan2(m.cover.y-y,m.cover.x-x);
  arc(x,y,r+6,a-.84,a+.84,'#81deffc4',2.6);
  star(x+cos(a)*(r+7),y+sin(a)*(r+7),4,'#d3fbff',a)
 }
}
function paintLinks(){
 for(const m of foes)if(covered(m)){
  const c=m.cover,k=((frame+m.id*21)%75)/75;
  line(m.x,m.y,c.x,c.y,2,'#06153748');
  line(m.x,m.y,c.x,c.y,1,'#63d7ff77');
  star(lerp(c.x,m.x,k),lerp(c.y,m.y,k),3,'#b2f9ff')
 }
}
