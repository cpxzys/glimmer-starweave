// Warm-up, recovery and the price of one action in the shared attack budget.
const signatures={
 moth:[24,88,1],delver:[38,98,1.5],lampet:[32,103,1],ram:[30,72,.75],
 medic:[38,125,1],grub:[36,80,.89],raider:[41,112,1.6],
 jelly:[31,121,1.6],fin:[24,86,1],spore:[37,113,1.7],ferryman:[35,104,1.4],
 coil:[35,99,1.4],vitriole:[32,125,1.3],lure:[46,149,2.7],
 prism:[49,134,2.4],skink:[31,81,1],speculum:[26,124,1.5],owl:[29,91,1],
 auger:[40,102,1.6],watchman:[40,107,1.8],veil:[36,146,1.7],
 coal:[28,102,1.5],imp:[30,88,1.5],bellows:[33,110,1.9],cinderer:[39,101,1.6],
 soot:[39,123,1.3],harper:[44,127,2.2],wisp:[42,142,3.4]
};
const chargers=new Set(['ram','owl','auger','imp','skink']);
const rockBound=new Set(['medic','grub','delver','speculum','skink','watchman','ferryman','vitriole','cinderer','harper','soot']);
function seat(m){
 const options=[];
 for(const p of B.steps){
  if(p[3]==='cap')continue;
  const y=p[1]-m.r;
  for(const u of [.26,.74]){
   const x=p[0]+p[2]*u;
   const crowded=foes.some(b=>b!==m&&b.hp>0&&hypot(x-b.x,y-b.y)<74);
   const score=abs(x-m.x)+abs(y-m.y)*1.8+(crowded?900:0)+(hypot(hero.x-x,hero.y-y)<243?1400:0);
   options.push({p,x,y,score})
  }
 }
 const spot=options.reduce((a,b)=>a.score<b.score?a:b);
 m.x=spot.x;m.y=spot.y;m.perch=spot.p;
 m.walker=true;m.walkDir=m.face=m.x<hero.x?1:-1
}
function pace(m){
 const p=m.perch;
 if(!p)return;
 if(p.off||m.charge&&m.kind==='skink'&&(m.x<p[0]||m.x>p[0]+p[2])){
  m.perch=null;m.fall=true;m.vy=1.68;
  if(p.off){m.action=null;m.wind=0;m.castAt=m.age+24}
  return
 }
 m.y=p[1]-m.r;m.vy=0;
 if(m.charge)return;
 if(m.x<p[0]+m.r+5)m.walkDir=1;
 if(m.x>p[0]+p[2]-m.r-5)m.walkDir=-1;
 m.vx=m.action?0:m.walkDir*m.speed*.5;
 m.x=clamp(m.x,p[0]+m.r,p[0]+p[2]-m.r)
}
function perchBelow(x,y){
 let deck=B.floor;
 for(const p of B.steps)if(x>p[0]&&x<p[0]+p[2]&&p[1]>y&&p[1]<deck[1])deck=p;
 return deck
}
function takeFlight(m){
 if(m.shell){
  if(!--m.shell){
   m.hp=round(m.maxHp*.38);m.castAt=m.age+20;m.r=m.oldR;
   pulse(m.x,m.y,63,'#ff8b42',17,'ascend');label(m.x,m.y-38,'复燃','#ffc979');call('coals',m.x,.52)
  }
  return true
 }
 if(m.wardTarget){
  const to=m.wardTarget;
  if(!liveTarget(to)||m.guardEnd<=frame||B.dash&&gapFromLine(hero.x,hero.y,m.x,m.y,to.x,to.y)<21){
   to.weaver=null;m.wardTarget=null;pulse(to.x,to.y,63,'#d1adff',16,'shatter');
   if(B.dash){label(to.x,to.y-34,'断幕','#eedbff');B.evade=max(0,B.evade-24)}
  }
 }
 if(m.jump){
  const j=m.jump,k=++j.tick/j.span;
  m.x=lerp(j.x,j.u,k);m.y=lerp(j.y,j.p[1]-m.r,k)-j.lift*4*k*(1-k);
  if(k>=1){
   m.perch=j.p;m.jump=null;
   pulse(m.x,m.y,58,'#fccc7d',11,'shatter');call('strike',m.x,.63,10);
   for(const dir of [-1,1]){
    const q=danger(m.x,m.y,dir===1?0:PI,5.57,.84,'thorn',0,0,m.name);
    q.wave=1;q.range=76
   }
  }
  return true
 }
 if(m.fall){
  m.vx*=.97;m.x=clamp(m.x+m.vx,m.r,W-m.r);
  const p=perchBelow(m.x,m.y+m.r-1);
  m.vy=min(12,m.vy+.51);m.y+=m.vy;
  if(m.y+m.r>=p[1]){m.fall=false;m.perch=p;m.vy=0;m.y=p[1]-m.r;m.charge=0}
  return true
 }
 return false
}
function allyFor(m,ward){
 let target=null,best=-1;
 for(const o of foes){
  if(o===m||!liveTarget(o)||o.satellite||o.shell||o.kind===m.kind||o.weaver)continue;
  const dist=hypot(o.x-m.x,o.y-m.y);
  if(dist>744)continue;
  const score=(ward?(o.tier?2:1)+o.hp/o.maxHp:(1-o.hp/o.maxHp)*2)+1-dist/744;
  if(score>best){best=score;target=o}
 }
 return target
}
function lockSkill(m){
 const k=m.kind;
 m.length=signatures[k][0];m.action=k;m.cycle++;m.fire=m.age+m.length;
 m.aimX=hero.x;m.aimY=hero.y;
 m.targetAngle=Math.atan2(hero.y-m.y,hero.x-m.x);
 if(k==='skink')m.targetAngle=m.face===1?0:PI;
 if(k==='raider')m.copy=B.slot;
 if(k==='veil'||k==='medic')m.friend=allyFor(m,k==='veil');
 if(k==='grub'){
  const p=perchBelow(hero.x,hero.y+12);
  m.drop=p;m.aimX=clamp(hero.x,p[0]+m.r,p[0]+p[2]-m.r)
 }
 if(k==='prism'||k==='harper'||k==='raider')call('warn',m.x,.46,32)
}
function newArea(kind,x,y,r,tell,span,by,extra={}){
 B.areas.push({kind,x,y,r,tell,span,by,age:0,...extra})
}
function lockedRay(m,theta,ink){
 newArea('beam',m.x,m.y,8,10,15,m.name,{u:m.x+cos(theta)*1660,v:m.y+sin(theta)*1660,ink})
}
function pitch(m,x,y,lift,style,action){
 const dx=x-m.x,dy=y-m.y,duration=clamp(round(hypot(dx,dy)/8.3),41,102);
 const arcHeight=clamp(min(m.y,y)-100,6,lift);
 const gravity=arcHeight/(duration**2)*8,vx=dx/duration,vy=dy/duration-gravity*(duration+1)*.5;
 const q=danger(m.x,m.y,Math.atan2(vy,vx),hypot(vx,vy),.79,style,0,0,m.name);
 Object.assign(q,{vx,vy,gravity,landing:action,r:action?10:7})
}
function enemyRain(m,n){
 for(let i=-n;i<=n;i++){
  const x=clamp(m.aimX,35+n*81,W-35-n*81)+i*81;
  danger(x,104,PI/2,6.86,.73,'sun',25+abs(i)*6,0,m.name).rain=1
 }
}
function castSkill(m,a){
 const {kind:k,x,y}=m,s=B.d.velocity,ds=m.role===0?.88:1;
 const pellet=(dir,speed,style,delay=0,bend=0)=>danger(x,y,dir,speed,.82*ds,style,delay,bend,m.name);
 m.castAt=m.age+signatures[k][1]+floor(random()*19);
 if(chargers.has(k)){
  const [ticks,speed]={ram:[29,11.5],owl:[32,14],skink:[37,12.9],auger:[41,13.3],imp:[30,13.9]}[k];
  m.charge=ticks;m.burstSpeed=speed;
  if(k==='owl')sprayFan(m,2,a,.89,4.1,'shard',9);
  call(k==='auger'?'quarry':'hiss',x,.43,18);
  return
 }
 if(k==='moth'){
  pellet(a,4.34,'thorn');m.vx=-sin(a)*5;m.vy=cos(a)*5
 }else if(k==='delver'){
  for(let j=0;j<3;j++)pellet(a,s+.75,'thorn',j*9)
 }else if(k==='lampet'){
  pitch(m,m.aimX,m.aimY,116,'sun','sap')
 }else if(k==='medic'){
  const v=m.friend;
  if(v&&liveTarget(v)){
   const q=pellet(Math.atan2(v.y-y,v.x-x),4.87,'bless');
   q.blessing=v;q.r=11;call('chime',x,.57,19)
  }else sprayFan(m,2,a,.38,s)
 }else if(k==='grub'){
  const p=m.drop.off?B.floor:m.drop;
  m.perch=null;
  m.jump={p,x,y,u:m.aimX,span:40,tick:0,lift:min(154,min(y,p[1])-105)}
 }else if(k==='raider'){
  if(m.copy===0)sprayFan(m,5,a,.179,s+.23);
  if(m.copy===1)for(const side of [-1,1])pellet(a+side*.32,s,'drop',0,-side*.008);
  if(m.copy===2)lockedRay(m,a,'#f46dea');
  call('raycast',x,.62,14)
 }else if(k==='jelly'){
  const q=pellet(a,3.9,'drop');q.split=49;q.r=13
 }else if(k==='fin'){
  for(const dir of [-.15,.15])pellet(a+dir,s+.23,'thorn').bounce=1
 }else if(k==='spore'){
  const q=pellet(a,5.24,'spore');q.split=57;q.r=11
 }else if(k==='ferryman'){
  for(const j of [-1,0,1])pitch(m,m.aimX+j*75,m.aimY,108+35*j,'drop',null)
 }else if(k==='coil'){
  const q=pellet(a,5.83,'arc');q.split=36;q.r=9
 }else if(k==='vitriole'){
  pitch(m,m.aimX,m.aimY,108,'spore','acid')
 }else if(k==='lure'){
  circleWave(m,13,a,a,3.68,.003);
  circleWave(m,15,a+.19,a-.29,2.74,-.004);call('chime',x,.61,10)
 }else if(k==='prism'){
  lockedRay(m,a,'#ef7fff')
 }else if(k==='speculum'){
  m.mirror=frame+71;
  for(const dir of [-1,1])pellet(a+dir*.36,s,'shard',9,-dir*.009)
 }else if(k==='watchman'){
  for(const dir of [-1,0,1])pellet(a+dir*.24,s*1.29,'glaive',abs(dir)*6).back=48+dir*7
 }else if(k==='veil'){
  const v=m.friend;
  if(v&&liveTarget(v)&&!v.weaver){
   m.guardEnd=frame+122;m.wardTarget=v;v.weaver=m;
   pulse(v.x,v.y,v.r+11,'#d7b4ff',20);call('prism',x,.52,25)
  }else sprayFan(m,4,a,.212,s,'shard')
 }else if(k==='coal'){
  pitch(m,m.aimX,m.aimY,69,'sun','coal')
 }else if(k==='bellows'){
  for(let i=-3;i<=3;i++)pellet(a+i*.211,4.44,'sun',abs(i)*4,i*.002).boost=.037
 }else if(k==='cinderer'){
  for(const i of [-1,1])pitch(m,m.aimX+i*73,m.aimY,154,'sun','iron')
 }else if(k==='soot'){
  for(let i=-2;i<=2;i++)pellet(a+i*.16,5.56,'ash',i*i*4,.0045*i)
 }else if(k==='harper'){
  enemyRain(m,2);call('whistle',x,.55,19)
 }else if(k==='wisp'){
  for(let i=0;i<11;i++){
   const dir=a+i*T/11;
   pellet(dir,4.63,'sun',0,.007);
   pellet(dir+PI/11,4.44,'sun',19,-.006)
  }
  call('vent',x,.51,19)
 }
 m.friend=null
}
function shedTrail(m){
 const {kind:k,x,y}=m;
 if(k==='auger'&&m.charge%7===2){
  const a=m.targetAngle+PI/2*(m.charge%2?1:-1);
  danger(x,y,a,3.41,.62,'shard',19,0,m.name)
 }
 if(k==='imp'&&m.charge%8===5){
  newArea('cinder',x,y,35,20,56,m.name)
 }
 if(k==='skink'&&m.charge%12===2){
  danger(x,y,-PI/2,4.2,.68,'shard',9,0,m.name)
 }
}
function phaseSkin(m){
 if(m.kind!=='soot'||m.lives)return false;
 m.lives=1;m.shell=110;m.hp=round(.18*m.maxHp);
 m.armor=m.broken=m.charge=m.wind=m.pushX=m.pushY=0;m.oldR=m.r;m.r=16;m.action=null;
 pulse(m.x,m.y,64,'#ff8c52',18,'shatter');label(m.x,m.y-34,'火心','#ffca81');call('coals',m.x,.58,12);
 return true
}
function handleWard(m,a){
 if(m.mirror>frame&&-cos(a)*m.face>.42){
  if(m.reflectAt<=frame){
   pulse(m.x,m.y,38,'#fabcff',13,'spark');call('prism',m.x,.48,17);
   danger(m.x,m.y,a+PI,5.24,.61,'glaive',16,0,m.name);m.reflectAt=frame+38
  }
  return .29
 }
 if(m.weaver&&liveTarget(m.weaver))return .38;
 return 1
}
function popShot(q){
 const {x,y,a,by,style}=q;
 const c=style==='arc'?'#ffda66':style==='spore'?'#cef861':'#fd8ab3';
 scatterLight(x,y,a,c,12,3.2);
 pulse(x,y,38,c,11,'ring');call(style==='arc'?'volt':'bubbles',x,.45,18);
 if(style==='arc'){
  for(const dir of [-.59,0,.59])danger(x,y,a+dir,6.28,.68,'arc',4,0,by)
 }else if(style==='spore'){
  for(let j=-2;j<=2;j++)danger(x,y,a+j*.28,5.09,.64,'spore',4,0,by)
 }else{
  for(let j=0;j<6;j++)danger(x,y,a+j*T/6,3.64,.62,'drop',3,.003,by)
 }
}
// Returns false once a shot has become a floor effect, delivery or split.
function moveShot(q){
 if(q.blessing){
  const v=q.blessing;
  if(!liveTarget(v)||v.shell)return false;
  q.a=Math.atan2(v.y-q.y,v.x-q.x);
  q.x+=cos(q.a)*q.speed;q.y+=sin(q.a)*q.speed;
  if(hypot(hero.x-q.x,hero.y-q.y)<32){
   const gain=min(B.p.life-hero.hp,Math.ceil(B.p.life*.048));
   hero.hp+=gain;B.evade=max(0,B.evade-23);
   label(hero.x,hero.y-42,gain?'截取 +'+gain:'截取','#8dffc4');pulse(hero.x,hero.y,49,'#79ffaf',18);
   call('chime',hero.x,.67,18);return false
  }
  if(hypot(q.x-v.x,q.y-v.y)<v.r+4){
   v.hp=min(v.maxHp,v.hp+v.maxHp*(v.tier?.052:.29));
   pulse(v.x,v.y,47,'#85ffa6',13);label(v.x,v.y-32,'愈合','#9dffbd');return false
  }
  return true
 }
 if(q.gravity){
  q.vy+=q.gravity;
  q.x+=q.vx;q.y+=q.vy;
  q.a=Math.atan2(q.vy,q.vx);
  if(q.landing&&q.vy>0){
   const p=perchBelow(q.x,q.y-q.vy-.25);
   if(q.y>=p[1]){
    const k=q.landing;
    newArea(k,q.x,p[1]-6,k==='acid'?63:k==='iron'?67:84,k==='acid'?12:32,k==='acid'?156:11,q.by,{deck:p});
    scatterLight(q.x,p[1],-PI/2,k==='acid'?'#d8fc7d':'#ff9951',8,3.8,1.33,1);
    return false
   }
  }
  return true
 }
 if(q.back){
  if(q.age===q.back){q.a+=PI;starBurst(q,'#c9dfff')}
  if(q.age>2*q.back+9)return false
 }
 if(q.boost)q.speed+=q.boost;
 if(q.split&&q.style==='spore'&&q.age>=37)q.speed*=.69;
 q.x+=q.speed*cos(q.a);q.y+=q.speed*sin(q.a);
 const edge=q.x<7||q.x>W-7||q.y<98||q.y>FLOOR-7;
 if(q.split&&(q.age>=q.split||edge)){popShot(q);return false}
 if(q.bounce&&edge){
  if(q.x<7||q.x>W-7)q.a=PI-q.a;
  if(q.y<98||q.y>FLOOR-7)q.a=-q.a;
  q.x=clamp(q.x,7,W-7);q.y=clamp(q.y,98,FLOOR-7);
  q.bounce--;starBurst(q,'#ffd990')
 }
 return !q.range||q.age<q.range
}
function starBurst(q,c){
 pulse(q.x,q.y,31,c,9,'spark');scatterLight(q.x,q.y,q.a,c,7,2.6);call('chain',q.x,.48,14)
}
function areaStep(){
 B.areas=B.areas.filter(h=>{
  const age=++h.age-h.tell;
  if(age>=h.span||h.deck?.off)return false;
  if(h.deck)h.y=h.deck[1]-6;
  if(h.kind==='squall')h.y=B.surface;
  if(age<0)return true;
  const {kind,x,y,r,by}=h;
  if(kind==='maul'){
   if(!age){
    pulse(x,y,r,'#82eaff',14,'frostbreak');call('strike',x,.71,15);
    for(const side of [-1,1]){
     const q=danger(x,y-9,side===1?0:PI,5.97,.73,'shard',4,0,by);
     q.wave=1;q.range=68
    }
   }
   if(hero.y<y+6&&hypot(hero.x-x,hero.y-y)<r+11)wound(x,y,.92,by);
   return true
  }
  if(kind==='squall'){
   if(!age)call('volt',x,.82,16);
   if(hero.y+14>y&&abs(hero.x-x)<r)wound(x,y,.81,by);
   return true
  }
  if(!age){
   call(kind==='beam'?'raycast':kind==='acid'?'hiss':kind==='cinder'?'coals':'eruption',x,.5,15);
   if(kind!=='beam'&&kind!=='acid'&&kind!=='cinder'){
    const c=kind==='sap'?'#ffc34b':'#ff723b';
    pulse(x,y,r,c,17,'shatter');scatterLight(x,y,-PI/2,c,18,5,1.75,1);
    if(kind==='iron')for(const s of [-1,1])danger(x,y,-PI/2+s*.88,4.38,.55,'sun',0,0,by);
    if(h.deck?.[3]==='char')h.deck.hot=59
   }
  }
  if(kind==='beam'){
   if(gapFromLine(hero.x,hero.y,x,y,h.u,h.v)<r+10)wound(x,y,.99,by)
  }else if(kind==='acid'){
   if(abs(hero.x-x)<r&&abs(hero.y+13-y)<23)wound(x,y,.62,by)
  }else if(hypot(hero.x-x,hero.y-y)<r+9)wound(x,y,.75,by);
  return true
 })
}


const sentinels=[
 ['pincers','roots','rush'],['squall','wake','rush'],['maul','rush','hail'],['quill','spiral','rush']
];
function eliteStrike(m,action,a){
 const {x,y,name,phase}=m;
 if(action==='pincers'){
  for(const side of [-1,1])for(let j=0;j<2;j++){
   const dir=a+side*(.51+.21*j);
   const q=danger(x,y,dir,5.26,.76,'thorn',j*10,-side*.013,name);
   q.bounce=1;q.range=174
  }
  call('chain',x,.72,17)
 }else if(action==='squall'){
  const v=clamp(m.aimX,156,W-156);
  newArea('squall',v,B.surface,143,44,45,name);
  for(const s of [-1,1]){
   const drop=danger(x,y,a+s*.44,4.61,.68,'drop',5,s*-.004,name);drop.r=10
  }
  call('volt',v,.54,17)
 }else if(action==='maul'){
  const v=clamp(m.aimX,133,W-133);
  const target=phase===1?[0]:[-104,104];
  for(const off of target){
   const p=perchBelow(v+off,m.aimY-28);
   newArea('maul',v+off,p[1],77,37,11,name,{deck:p})
  }
  call('spellIce',x,.51,14)
 }else if(action==='quill'){
  for(let i=-2;i<=2;i++){
   const q=danger(x,y,a+i*.239,5.77,.77,'feather',abs(i)*6,i*.002,name);
   q.back=57+abs(i)*4
  }
  call('whistle',x,.53,17)
 }
}

