// Room data is immutable. A moving slab, a broken bridge and an armed trap belong to one visit.
const trapTiming={
 bell:[24,26],press:[49,34],saw:[58,128],vine:[44,34],pod:[32,1],mine:[34,1],sun:[28,1],
 jet:[49,100],gust:[57,96],eddy:[54,129],shock:[54,53],icicle:[39,27],
 mirror:[53,47],wheel:[61,101],vent:[49,68],rainfire:[48,1]
};
const triggerRadius={bell:28,pod:24,mine:23,sun:25,icicle:20};
const trapNames={bell:'悬钟',press:'矿锤',saw:'轨道锯',vine:'棘根',pod:'孢囊',mine:'浮雷',sun:'烈阳芯',
 jet:'水闸',gust:'风口',eddy:'涡眼',shock:'导电池',icicle:'悬冰',mirror:'镜光',wheel:'赤轮',vent:'喷焰',rainfire:'流火'};
function enterRoom(){
 const floorNo=B.boss?8*chapter+8:min(B.level,chapter*8+7);
 const room=B.room=ROOM[floorNo-1];
 B.platforms=room.steps.map((s,i)=>{
  const p=Object.assign(s.slice(),{base:s[1],index:i,off:0,load:0,hot:0});
  p[1]=platformY(p,0,0);return p
 });
 B.steps=B.platforms.slice();B.floor=[0,FLOOR,W];
 B.devices=room.devices.map(([kind,x,y,period,offset,u,v])=>{
  const [tell,span]=trapTiming[kind]||[0,0];
  return {kind,x,y,u,v,period,tell,span,age:-offset||-1,armed:false,rest:0,cy:y,struck:new Set()}
 });
 B.areas=[];B.surface=room.surface;B.blow=0;B.splashAt=0;
 hero.plank=null;hero.wet=0;B.fury=1;
 if(B.surface&&hero.y>B.surface-35){
  const deck=B.steps.filter(p=>p[1]<=B.surface-13).reduce((p,q)=>abs(p[0]+p[2]/2-hero.x)<abs(q[0]+q[2]/2-hero.x)?p:q);
  hero.x=deck[0]+deck[2]/2;hero.y=deck[1]-22;hero.vy=0;hero.ground=true;hero.plank=deck
 }
}
function supportingY(x,y=95){
 let h=FLOOR;
 for(const [start,top,width] of B.steps)if(x>=start&&x<=start+width&&top>y)h=min(h,top);
 return h
}
function platformY(p,at,tide){
 if(p[3]==='lift')return round(p.base+sin(at*.018+p.index*2)*103);
 if(p[3]==='raft')return round(p.base+tide+sin(at*.05+p.index)*6);
 return p.base
}
function plateLife(){return gifted('footprint')?71:53}
function tileMotion(){
 const at=B.at,room=B.room;
 if(room.surface){
  B.surface=room.surface+(chapter===1?sin(at*.023)*22+sin(at*.008)*14:sin(at*.019)*36+sin(at*.009)*19);
 }
 let update=false;
 for(const p of B.platforms){
  const shape=p[3],old=p[1];
  p[1]=platformY(p,at,room.surface?B.surface-room.surface:0);
  if(p.off){
   if(!--p.off){update=true;p.load=0;p.hot=0;scatterLight(p[0]+p[2]/2,p[1],-PI/2,'#94ebfd',9,1.9)}
   continue
  }
  if(hero.plank===p&&hero.ground){
   hero.y+=p[1]-old;
   if(shape==='crack'||shape==='char'){
    p.load++;
    if(p.load===14)call(shape==='crack'?'prism':'coals',hero.x,.48,18);
    if(p.load===53&&gifted('footprint'))signal('footprint',hero.x,p[1]-8);
    if(p.load>=plateLife()){
     if(shape==='char'&&!p.hot){p.hot=58;call('coals',hero.x,.73,20)}
     if(shape==='crack'){
      p.off=173;update=true;hero.plank=null;hero.ground=false;
      call('splinter',hero.x,.71,18);
      for(let x=p[0];x<p[0]+p[2];x+=10)spark(x,p[1],seedFloat(-.8,.8),.5,36,6,'#beefff',0,.23)
     }
    }
   }
  }else if(!p.hot)p.load=max(0,p.load-.65);
  if(p.hot){
   if(!--p.hot){p.load=0;p.off=96;update=true;call('sparkPit',p[0],.42)}
   else if(abs(hero.y+22-p[1])<13&&hero.x>p[0]-3&&hero.x<p[0]+p[2]+3)wound(hero.x,p[1],.53,'灼热栈桥')
  }
 }
 if(update)B.steps=B.platforms.filter(p=>!p.off)
}
function planetForces(){
 const p=hero;
 p.wet=chapter===1?clamp((p.y+14-B.surface)/38,0,1):0;
 if(p.wet&&B.splashAt<=B.at&&p.vy>3){
  B.splashAt=B.at+35;call('river',p.x,.63,14);
  scatterLight(p.x,B.surface,-PI/2,'#70dcff',12,3.7,1.32,1);
  p.vy*=.61
 }
 if(p.wet>.5)B.fuel=min(B.p.wing,B.fuel+.78);
 if(chapter===3&&B.surface&&p.y+15>B.surface&&B.phase==='fight'&&!B.dash){
  wound(p.x,B.surface,.58,'熔岩');p.vy=-8;B.fuel=min(B.p.wing,B.fuel+33);
  call('coals',p.x,.8,27);scatterLight(p.x,B.surface,-PI/2,'#ff9849',15,5,1.44,1)
 }
 if(B.phase!=='fight'||B.dash)return;
 const [ax,ay]=motion();
 p.vx+=traction(B.blow,ax);
 for(const d of B.devices){
  const dx=d.x-p.x,dy=d.y-p.y;
  if(d.kind==='spring'||d.kind==='draft'){
   if(abs(dx)<55&&dy<396&&dy>0&&p.thrust>-.42){
    p.vy=max(-9,p.vy-1.46);
    B.fuel=min(B.p.wing,B.fuel+2.37);
    if(B.at%20===4)call(d.kind==='draft'?'hiss':'bubbles',p.x,.26,20)
   }
  }else if(d.armed&&d.age>=d.tell){
   if(d.kind==='jet'&&abs(dy)<66)p.vx+=traction(d.x?-.98:.98,ax);
   if(d.kind==='eddy'){
    const len=hypot(dx,dy);
    if(len<154){
     const scale=(1-len/185)*1.06/max(15,len);
     p.vx+=traction((dx-dy*.47)*scale,ax);p.vy+=traction((dy+dx*.47)*scale,ay)
    }
   }
  }
 }
}
function gapFromLine(x,y,l,h,u,v){
 const dx=u-l,dy=v-h,k=clamp(((x-l)*dx+(y-h)*dy)/(dx*dx+dy*dy||1),0,1);
 return hypot(x-l-k*dx,y-h-k*dy)
}
function startTrap(d){
 d.armed=true;d.age=0;d.struck.clear();
 if(d.kind==='wheel')d.angle=Math.atan2(hero.y-d.y,hero.x-d.x)-.28;
 if(d.kind==='icicle')d.end=supportingY(d.x,d.y+16)-9;
 if(d.kind==='bell'||d.kind==='press')d.end=FLOOR-22;
 if(d.kind==='rainfire')d.u=clamp(hero.x,168,W-168);
 const tone={shock:'volt',icicle:'prism',press:'chain',saw:'chain',jet:'bubbles',mirror:'prism',eddy:'pearl',bell:'chime',gust:'whistle'};
 call(tone[d.kind]||'warn',d.x,.49,15)
}
function touchRelics(x,y,u,v,cast){
 const deft=gifted('deft');
 if(deft&&motion()[1]>.48)return;
 for(const d of B.devices){
  if(!triggerRadius[d.kind]||d.armed||d.rest)continue;
  const dist=gapFromLine(d.x,d.y,x,y,u,v);
  if(dist>triggerRadius[d.kind]+(deft?6:0))continue;
  if(dist>triggerRadius[d.kind])signal('deft',d.x,d.y);
  if(!d.borrowed&&borrowFire(cast?.serial??B.castId))d.borrowed=true;
  startTrap(d);pulse(d.x,d.y,35,'#ffe7a3',10,'spark')
 }
}
function sweepBullets(x,y,r){
 let count=0;
 B.bolts=B.bolts.filter(q=>{
  if(q.blessing||hypot(q.x-x,q.y-y)>r)return true;
  count++;scatterLight(q.x,q.y,-PI/2,'#99fff2',3,2.6);
  return false
 });
 if(count)label(x,y-13,'消弹 ×'+count,'#b3f8ff')
}
function trapImpact(d,r,c,dmg){
 const {x,cy:y,kind}=d,blast=kind==='mine'||kind==='pod'||kind==='sun';
 B.impulse=max(B.impulse,3.4);
 call(kind==='bell'?'quarry':kind==='icicle'?'splinter':blast?'eruption':'strike',x,.71,10);
 const ice=kind==='icicle';
 pulse(x,y,r,c,22,ice?'frostbreak':'shatter');scatterLight(x,y,-PI/2,c,21,6,ice?1.26:1.72,1);
 if(blast||kind==='bell')sweepBullets(x,y,r*1.23);
 if((!ice||hero.y<d.end+9)&&hypot(x-hero.x,y-hero.y)<r+9)wound(x,y,.71,trapNames[kind]);
 for(const m of foes){
  if(!liveTarget(m)||m.veil||m.satellite||d.struck.has(m)||ice&&m.y>=d.end+9||hypot(x-m.x,y-m.y)>r+m.r)continue;
  d.struck.add(m);
  hit(m,B.p.dps*dmg,Math.atan2(m.y-y,m.x-x),c,1.54,'device')
 }
}
function trapFall(d,tick){
 const ice=d.kind==='icicle',x=d.x,bell=d.kind==='bell',w=ice?18:bell?32:48;
 const duration=d.span-7;
 if(tick>=duration)return;
 if(ice)d.end=supportingY(x,d.cy-3)-9;
 d.cy=lerp(d.y,d.end,min(1,(tick+1)/duration)**2);
 const y=d.cy;
 if((!ice||hero.y<d.end+9)&&abs(x-hero.x)<w+10&&abs(y-hero.y)<(ice?29:44))wound(x,y,.85,trapNames[d.kind]);
 for(const m of foes){
  if(!liveTarget(m)||m.satellite||d.struck.has(m)||m.veil||ice&&m.y>=d.end+9||abs(m.x-x)>w+m.r||abs(m.y-y)>35+m.r)continue;
  d.struck.add(m);
  const deer=m.kind==='hart';
  if(deer){
   m.armor=min(m.armor,.01);m.charge=0;m.action=null;m.wind=0;
   m.exposed=64;m.castAt=m.age+68;label(m.x,m.y-63,'钟震','#ffd681')
  }
  hit(m,B.p.dps*(deer?.47:1.75),PI/2,'#ffda8b',1.56,'device')
 }
 if(tick===duration-1)trapImpact(d,ice?52:94,ice?'#a4edff':'#ffbd70',1.24)
}
function fieldClock(){
 B.blow=0;
 for(const d of B.devices){
  const {kind,x,y}=d;
  if(kind==='spring'||kind==='draft')continue;
  if(d.rest){d.rest--;continue}
  if(!d.armed){
   if(d.period){
    d.age++;
    listenAhead(d,B.at-d.age,-d.age);
    if(d.age>=0)startTrap(d)
   }
   continue
  }
  const tick=++d.age-d.tell;
  if(tick<0){
   if(kind==='icicle')d.end=supportingY(x,y+16)-9;
   continue
  }
  if(tick>=d.span){
   d.armed=false;d.age=d.period?d.tell+d.span-d.period:-1;d.cy=y;
   if(!d.period)d.rest=kind==='bell'?369:292;
   continue
  }
  if(kind==='press'||kind==='bell'||kind==='icicle')trapFall(d,tick);
  else if(kind==='pod'||kind==='mine'||kind==='sun'){
   trapImpact(d,kind==='pod'?119:144,kind==='mine'?'#7cfff0':kind==='sun'?'#ff9954':'#b2fb69',1.34)
  }else if(kind==='saw'){
   d.cx=lerp(x,W-x,tick/d.span);
   if(!tick)call('chain',x,.8,10);
   if(hypot(hero.x-d.cx,hero.y-y)<39)wound(d.cx,y,.85,'轨道锯')
  }else if(kind==='vine'||kind==='vent'){
   const limit=kind==='vine'?214:332;
   d.height=limit*min(1,(tick+1)/9,(d.span-tick)/10);
   if(!tick)call(kind==='vine'?'strike':'vent',x,.71,8);
   if(abs(hero.x-x)<(kind==='vine'?30:41)&&hero.y+15>y-d.height)wound(x,y,.74,trapNames[kind])
  }else if(kind==='eddy'){
   if(hypot(hero.x-x,hero.y-y)<38)wound(x,y,.62,'深潮涡眼')
  }else if(kind==='shock'){
   if(!tick)call('volt',x,.86,8);
   if(abs(hero.x-x)<202&&hero.y+14>B.surface)wound(x,y,.83,'带电水域')
  }else if(kind==='mirror'){
   if(!tick)call('raycast',x,.88,8);
   if(gapFromLine(hero.x,hero.y,x,y,d.u,d.v)<16)wound(x,y,.91,'晶镜折光')
  }else if(kind==='wheel'){
   d.spin=d.angle+tick*.012;
   if(!tick)call('vent',x,.67,10);
   const len=hypot(hero.x-x,hero.y-y),gap=Math.atan2(hero.y-y,hero.x-x)-d.spin;
   if(len>41&&len<373&&len*abs(sin(gap))<16)wound(x,y,.81,'赤轮焰刃')
  }else if(kind==='gust')B.blow=x?-.43:.43;
  else if(kind==='rainfire'){
   for(let k=-2;k<=2;k++)danger(d.u+k*81,106,PI/2,6.41,.67,'sun',abs(k)*4,0,'流火')
  }
 }
}


// Point sources sit where the prop is, and don't compete with a weapon tell.
const soundmarks=[
 ['river',370],['chain',267],['bubbles',243],['sparkPit',211],['cave',328],['core',343],['chime',298],['cave',405],
 ['bubbles',189],['river',220],['cave',251],['pearl',313],['volt',305],['bubbles',171],['chime',304],['surge',398],
 ['prism',312],['spellIce',281],['chime',264],['whistle',338],['cave',323],['chain',266],['prism',324],['whistle',395],
 ['coals',214],['hiss',215],['sparkPit',206],['chain',261],['coals',236],['whistle',296],['vent',249],['coals',391]
];
function roomNoise(){
 const [id,period]=soundmarks[B.room.level-1];
 if(B.at%period!==47||B.phase!=='fight')return;
 const props=B.devices;
 const anchor=props[floor(B.at/period)%props.length];
 call(id,anchor.x,B.boss?.15:.28,23)
}
