function stormRune(m){
 const seen=new Set([m]);
 let from=m;
 signal('storm',m.x,m.y);
 const revision=B.revision;
 for(let i=0;i<rune('storm')&&B.revision===revision;i++){
  let next,d=249;
  for(const o of foes)if(liveTarget(o)&&!seen.has(o)){
   const dist=hypot(o.x-from.x,o.y-from.y);
   if(dist<d){next=o;d=dist}
  }
  if(!next)return;
  seen.add(next);
  const c=i%2?'#d5aaff':'#9afcff';
  shootRay(from.x,from.y,next.x,next.y,c,3.6,'arc',11,true,i);call('volt',from.x,.72,16);
  hit(next,B.p.dps*.072,Math.atan2(next.y-from.y,next.x-from.x),c,.75,'splash');
  from=next
 }
}
const bossBreaks=[[.66,.33,0],[.66,.33,0],[.66,.33,0],[.71,.42,.19,0]];
const omens=[
 ['苔角重铸','诱使鹿王撞上边界，震落它的角甲'],
 ['镜海双生','击碎两枚潮珠，伞皇就会失去护甲'],
 ['霜影掠空','射碎冰晶，截断光线并获得半秒保护'],
 ['日轮分裂','击碎全部日核，绕背破甲，趁失衡集中直击']
];
function turnBoss(m){
 B.revision++;resetWeave();
 shedLight(hero.x<W/2?W-134:134,263);
 B.fury=m.phase+1;
 m.phase++;m.veil=33;m.action=null;m.wind=0;m.charge=0;m.exposed=0;
 m.armor=m.base;m.broken=0;m.disarmed=false;m.cycle=m.phase-1;m.stamp=0;
 m.phaseAt=m.age;m.castAt=m.age+45;
 B.hazards=B.hazards.filter(h=>!h.satellite&&h.kind!=='spin');
 B.bolts=B.bolts.filter(q=>q.age>0&&hypot(q.x-hero.x,q.y-hero.y)>246);
 for(const child of m.wards||[])child.hp=0;
 m.wards=[];
 const [title,info]=m.phase===4?['日蚀终幕','击破三枚日核，借消散的弹幕穿过日蚀']:omens[m.zone];
 toast(title,info,115);
 pulse(m.x,m.y,144,m.col,24,'ascend');
 call('cry',m.x,.81,22)
}
function addMoon(m,angle){
 const kind=m.zone===1?'jelly':m.zone===2?'prism':'wisp';
 const child=beast(kind,m.x,m.y,B.id++);
 const health=round(B.d.hp*(m.zone===1?45:m.zone===2?51:61));
 Object.assign(child,{zone:m.zone,satellite:true,r:22,spawn:0,role:4,hp:health,maxHp:health,armor:0,
  owner:m,theta:angle,age:0,markAt:-90,noise:0,tag:-1,spin:m.zone===1?.014:m.zone===2?.0045:.011});
 m.wards.push(child);foes.push(child);placeMoon(child)
}
function placeMoon(child){
 const m=child.owner,a=child.theta+child.age*child.spin*(m.phase===2?1:-1);
 const k=child.age<25?.4+.6*(1-(1-child.age/25)**2):1;
 const r=m.zone===2?224:173;
 child.x=clamp(m.x+cos(a)*r*k,39,W-39);
 child.y=clamp(m.y+sin(a)*r*k,133,FLOOR-44)
}
function hitMoon(m,power,a,c){
 const owner=m.owner;
 m.hp=max(0,m.hp-power);
 if(frame>=m.noise){
  m.noise=frame+5;m.hit=5;
  scatterLight(m.x,m.y,a,c,7,5,1.1);pulse(m.x,m.y,31,c,12,'spark',a);
  call('prism',m.x,.44,8)
 }
 if(m.hp>0)return;
 m.dead=true;
 pulse(m.x,m.y,78,'#ffe192',19,'shatter',a);
 call('splinter',m.x,.86,16);B.impulse=3;
 owner.wards=owner.wards.filter(o=>o.hp>0);
 B.hazards=B.hazards.filter(h=>h.source!==m.id);
 B.evade=0;
 const n=B.bolts.length,range=m.zone===2?418:260;
 if(m.zone>=2){
  hero.safe=max(hero.safe,30);
  pulse(hero.x,hero.y,53,'#a3faff',18,'ring')
 }
 B.bolts=B.bolts.filter(q=>{
  if(hypot(q.x-m.x,q.y-m.y)>range)return true;
  scatterLight(q.x,q.y,q.a,'#fff4aa',4,2.35);return false
 });
 if(n>B.bolts.length){
  pulse(m.x,m.y,range,'#91fcff',18);
  label(m.x,m.y-16,'消弹 ×'+(n-B.bolts.length),'#98f8ff')
 }
 if(m.zone===3){
  const gain=owner.phase===4?7:4;
  hero.hp=min(B.p.life,hero.hp+Math.ceil(B.p.life*gain/100));
  B.fuel=B.p.wing;
  label(hero.x,hero.y-23,'+'+gain+'%','#b3ff9c')
 }
 if(!owner.wards.length&&owner.hp){
  B.hazards=B.hazards.filter(h=>!h.satellite);
  for(const q of B.bolts)if(hypot(q.x-owner.x,q.y-owner.y)<247){q.age=361;pulse(q.x,q.y,18,'#c1eeff',9)}
  owner.castAt=owner.age+15;
  if(owner.zone===3&&owner.armor){
   owner.disarmed=true;
   owner.guard=Math.atan2(m.y-owner.y,m.x-owner.x);
   owner.armor=min(owner.armor,owner.base*.32);
   label(owner.x,owner.y-owner.r-17,'绕盾反击','#9decff');
   alight(owner)
  }else if(owner.armor){
   owner.armor=.01;
   hit(owner,B.p.dps*.24,a,'#ffdb76',1,'splash')
  }
 }
}
function bossStep(m){
 if(m.exposed){
  m.exposed--;m.vx=m.vy=0;
  return true
 }
 if(m.veil>0){
  m.veil--;
  m.x=lerp(m.x,hero.x>720?452:988,.075);
  m.y=lerp(m.y,317,.083);
  if(!m.veil){
   m.guard=Math.atan2(hero.y-m.y,hero.x-m.x);
   if(m.zone){
    const n=m.phase===4?3:2;
    for(let i=0;i<n;i++)addMoon(m,PI*.08+i*T/n);
    m.moonClock=0;m.castAt=m.age+105
   }else{
    m.cycle=1;m.castAt=m.age+3;alight(m)
   }
  }
  return true
 }
 if(!m.wards?.length&&m.zone===2&&m.age%119===46){
  const aimAt=Math.atan2(hero.y-m.y,hero.x-m.x);
  for(const side of [-1,1]){
   for(let j=0;j<5;j++)danger(m.x,m.y,aimAt+side*(.33+.2*j),4.27,.66,'drop',12,-side*.003,m.name)
  }
 }
 if(!m.wards?.length&&m.zone===3&&m.age%105===51){
  const a=Math.atan2(hero.y-m.y,hero.x-m.x);
  for(let i=-2;i<=2;i++)danger(m.x,m.y,a+i*.24,5.18,.82,'sun',19,.001,m.name);
  call('warn',m.x,.62,22)
 }
 if(!m.wards?.length)return false;
 const z=m.zone;
 m.moonClock++;
 for(const child of m.wards){
  placeMoon(child);
  if(z===1&&m.moonClock%83===19){
   const a=Math.atan2(hero.y-child.y,hero.x-child.x);
   sprayFan(child,3,a,.21,4.66,'drop',15)
  }
  if(z===2)for(const h of B.hazards)if(h.source===child.id){
   h.x=child.x;h.y=child.y
  }
  if(z===2&&m.moonClock%142===26){
   const a=Math.atan2(hero.y-child.y,hero.x-child.x);
   B.hazards.push({x:child.x,y:child.y,kind:'ray',angle:a,spin:.0029,n:2,tell:45,age:0,span:54,name:'霜晶',satellite:true,source:child.id})
  }
 }
 if(z===3&&m.moonClock%81===8){
  const gap=Math.atan2(hero.y-m.y,hero.x-m.x);
  const n=m.phase===4?26:18;
  for(let i=0;i<n;i++){
   const a=i*T/n;
   if(abs(Math.atan2(sin(a-gap),cos(a-gap)))<.39)continue;
   danger(m.x,m.y,a,3.54,.62,'sun',13,m.phase===4?-.004:.002,m.name)
  }
 }
 if(z===3&&m.moonClock%172===19){
  const a=Math.atan2(hero.y-m.y,hero.x-m.x);
  B.hazards.push({kind:'ray',x:m.x,y:m.y,n:m.phase===3?6:m.phase===4?5:4,angle:a+(m.phase===3?.36:-.36),spin:m.phase===3?-.0085:m.phase===4?.0105:.007,tell:49,span:98,age:0,name:m.name,satellite:true});
  call('warn',m.x,.9,20)
 }
 if(m.moonClock>=400){
  // Expiring wards launch one last volley and leave the boss protected.
  for(const child of m.wards){
   const a=Math.atan2(hero.y-child.y,hero.x-child.x);
   sprayFan(child,5,a,.19,4.62,'sun',8);pulse(child.x,child.y,49,child.col,16,'ring');child.hp=0
  }
  m.wards=[];m.castAt=m.age+15;
  B.hazards=B.hazards.filter(h=>!h.satellite)
 }
 m.x=lerp(m.x,720+cos(m.age*.014)*286,.024);
 m.y=lerp(m.y,367+sin(m.age*.018)*71,.026);
 m.face=hero.x<m.x?-1:1;
 return true
}
function moonArt(m){
 const {x,y,owner,r}=m;
 g.save();
 line(x,y,owner.x,owner.y,3,'#0f163399');
 g.setLineDash([5,7]);g.lineDashOffset=frame*.9;
 line(x,y,owner.x,owner.y,1.6,'#fff3aaa6');g.setLineDash([]);
 const a=frame*.037;
 const c=m.zone===3?'#ffa049':owner.col;
 halo(x,y,64,c,.73);dot(x,y,r,'#1d1838');
 arc(x,y,r,0,T,'#f2cc70',2);
 const palette=m.hit>2?'#fff9e8':c;
 for(let i=0;i<4;i++){
  const b=i*PI/2+a;
  arc(x,y,r+6,b,b+1.08,palette,2.6);star(x+cos(b)*(r+6),y+sin(b)*(r+6),4,'#fff5ad',b)
 }
 if(owner.zone===1){
  dot(x,y,15,'#3a94e5');halo(x,y,20,'#4efffb',.95);
  arc(x,y,12,3.3,5.3,'#fffde2',3);
  dot(x+7,y+6,3,'#beffff')
 }else if(owner.zone===2){
  poly([x,y-19,x+12,y,x,y+19,x-12,y],palette);
  poly([x,y-19,x+4,y,x,y+19,x-7,y],'#faffff')
 }else{
  dot(x,y,14,palette);dot(x+3,y-2,12,'#391837');star(x+2,y-1,8,'#ffefb3',t)
 }
 g.restore()
}
function prowl(){
 if(B.level<5||!foes.length)return;
 if(hypot(hero.x-B.lastPos,hero.y-B.lastHeight)>122){
  B.lastPos=hero.x;B.lastHeight=hero.y;B.still=0
 }else if(++B.still>=204-B.level*2&&foes.some(liveTarget)){
  B.still=0;
  if(chapter===0){
   for(let j=-1;j<=1;j++)B.hazards.push({kind:'root',x:hero.x+j*63,y:FLOOR,age:-abs(j)*6,tell:43,span:26,reach:FLOOR-hero.y+74,name:'伏藤'})
  }else if(chapter===1){
   for(let i=-1;i<=1;i++)danger(hero.x+i*60,FLOOR-7,-PI/2,5.2,.68,'drop',23+i*6,0,'暗涌').split=round((FLOOR-hero.y)/5.2)+22
  }else if(chapter===2){
   for(let i=-1;i<=1;i++){
    const x=clamp(hero.x+i*105,18,W-18);
    B.hazards.push({kind:'hail',x,y:98,age:-abs(i)*7,tell:52,span:24,reach:iceReach(x),name:'冰晶'})
   }
  }else enemyRain({aimX:hero.x,name:'天火'},2);
  call('warn',hero.x,.61,16)
 }
 if(chapter===1&&!B.boss&&(B.at-117)%320===0){
  const from=hero.x>W*.5?0:W;
  for(let i=0;i<10;i++){
   const y=165+i*60;
   if(abs(y-hero.y)<73)continue;
   danger(from,y,from?PI:0,4.56,.67,'tide',30+i,0,'侧潮')
  }
 }
}
