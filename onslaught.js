function makeEnemy(n,role,x,y){
 const d=B.d,r=d.r,minor=role===0,hard=role>=2,boss=role===3;
 const group=B.room.roster;
 const kind=boss?chief(r):hard?kinds[r*5+3]:group[B.regular++%group.length];
 const m=beast(kind,x,y,B.id++);
 
 const raw=minor?17*(d.hp**.64):boss?1110:hard?145:38;
 const hp=round(raw*(minor?1:d.hp));
 const has=hard||!minor&&r>=1&&n%3===0;
 const coat=has?round((boss?258:hard?66:19)*d.armor):0;
 const first=boss?14:hard?19-r*4+n%4*7:B.regular===1?4:minor?12+n%8:10+n*7%23-r*2;
 Object.assign(m,{
  role,spawn:23+n%3*4,span:23+n%3*4,hp,maxHp:hp,
  armor:coat,base:coat,broken:0,tag:-1,stamp:0,offset:n*2.04+seedFloat(0,2),
  face:hero.x<x?-1:1,patrol:seedFloat(.8,1.26),speed:(minor?1.45:1.13)+d.r*.31+d.lv*.013,
  hits:0,noise:0,burst:0,targetAngle:0,pushX:0,pushY:0,flash:0,zone:r,wind:0,
  age:0,castAt:first,cycle:0,action:null,charge:0,rotation:role===2?(B.room.level+floor(n/7))%3:0,
  guard:Math.atan2(hero.y-y,hero.x-x),arc:boss?1.42:1.2,blocked:0,flank:0,
  markAt:-80,walker:false,phase:1,sleeping:false,reflectAt:0
 });
 if(!boss)m.pigment=adaptedSkin(kind);
 if(minor)m.r=16;
 if(rockBound.has(kind))seat(m);
 return m
}
function planSpawn(n,role,at){
 let x=0,y=0;
 for(let i=0;i<16;i++){
  x=role===3?1030:seedFloat(90,W-90);
  y=role===3?318:seedFloat(161,650);
  if(hypot(hero.x-x,hero.y-y)<327&&role!==3)continue;
  if(foes.some(m=>m.hp>0&&hypot(m.x-x,m.y-y)<m.r+72))continue;
  if(!B.spawns.some(m=>hypot(m.x-x,m.y-y)<76))break
 }
 if(hypot(hero.x-x,hero.y-y)<240)x=hero.x>W*.5?121:W-121;
 B.spawns.push({x,y,n,role,at})
}
function beginRound(first=false){
 B.at=0;B.seed=(90832+B.level*137+(B.free?0:B.rewardSeed))>>>0;B.d=threats(B.level);
 chapter=B.d.r;B.pool=2+chapter*2.8;B.id=0;
 B.boss=B.free?B.boss:B.level%8===0;
 B.stepKills=0;B.crown=null;B.still=0;B.lastPos=hero.x;B.lastHeight=hero.y;
 B.refundAt=0;
 const n=(B.level-1)%8;
 const count=B.endless?[5,10,17,27][chapter]:[4,9,15,23][chapter]+floor(n*(1+chapter*.23));
 const squad=B.boss?1:count;
 B.number=squad;
 B.regular=0;B.swapped=false;enterRoom();newRoomSkills();
 if(!first)adjustPower(B.level,false);
 battleSky();
 for(let i=0;i<squad;i++){
  const e=B.endless?1+floor(chapter*.7):max(0,chapter-1)+(n===3||n===6||chapter===1&&n>0?1:0);
  const part=[6,7,9,11][chapter];
  const role=B.boss?3:i%part===0&&floor(i/part)<e?2:i%3===2?0:1;
  planSpawn(i,role,B.endless?0:floor(i/part)*[97,126,162,192][chapter])
 }
 spawnStep();
 if(first||B.boss){
  if(!first){
   release();hero.safe=max(54,hero.safe);
   toast('第 '+B.level+' 层　·　'+species[chief(chapter)][0],B.room.tip,180)
  }
  B.phase='wait';
  for(const m of foes)m.spawn=0
 }else{
  B.phase='fight';hero.safe=max(54,hero.safe);
  const up=B.level%8===1;
  toast('第 '+B.level+' 层　'+B.room.name+(up?'　·　'+MAGIC[B.slot].forms[chapter]+' 进阶':B.boss?'　·　'+species[chief(chapter)][0]:''),B.room.tip,B.boss||up?157:129)
 }
 if(!B.boss)linkSquad();
 refreshHUD()
}
function spawnStep(){
 if(!foes.length&&B.spawns.length&&B.spawns[0].at>B.at&&!B.endless){const advance=B.spawns[0].at-B.at;for(const s of B.spawns)s.at-=advance}
 B.spawns=B.spawns.filter(s=>{
  if(s.at>B.at)return true;
  if(hypot(hero.x-s.x,hero.y-s.y)<174){
   s.x=hero.x>W/2?seedFloat(88,398):seedFloat(W-398,W-88)
  }
  const m=makeEnemy(s.n,s.role,s.x,s.y);
  foes.push(m);return false
 })
}
function shatterWave(x,y,range,power,c,ignore){
 for(const m of foes){
  if(!liveTarget(m)||m===ignore)continue;
  const d=hypot(m.x-x,m.y-y);
  if(d>=range+m.r*.5)continue;
  hit(m,power*(1-.35*d/range),Math.atan2(m.y-y,m.x-x),c,.55,'splash')
 }
}
function hit(m,power,a,c,shred,type,x=m.x,y=m.y,cast){
 if(!liveTarget(m)||cast&&cast.revision!==B.revision)return;
 const direct=type==='star'||type==='tide'||type==='ray';
 const indirect=!direct&&type!=='device';
 if(m.satellite){
  if(type==='page')return;
  const effective=min(m.hp,power*(direct?1:.32));
  hitMoon(m,effective,a,c);
  if(direct&&cast)recordHit(m,cast,a,effective,!m.hp);
  return
 }
 if(m.veil>0){
  if(frame>=m.noise){m.noise=frame+6;pulse(x,y,25,'#ffc280',10,'cast')}
  return
 }
 if(type!=='device')power*=handleWard(m,a);
 const shield=m.armor>0;
 if(covered(m))power*=indirect?.24:.9;
 if(plateUp(m)){
  const front=cos(a-m.guard)<-cos(m.arc);
  if(front||indirect){
   power*=indirect?.36:.7;
   shred*=.68;
   m.blocked=m.age+5
  }else{
   shred*=1.68;m.flank=m.age+8
  }
 }
 const delta=power*shred*(direct?1+rune('dawn'):1)*(m.wards?.length?.25:1);
 m.armor=max(0,m.armor-delta);
 const broken=shield&&!m.armor,crit=direct&&++m.hits%7===0;
 if(broken){
  m.broken=m.tier===2?147:111;B.broken++;
  if(m.tier)shatterPlate(m);
  if(m.role===2){
   B.evade=0;
   m.action=null;m.wind=0;m.charge=0;m.castAt=m.age+34
  }
  pulse(m.x,m.y,m.r*2.4,'#ffca68',19,'shatter',a);
  scatterLight(m.x,m.y,a,'#ffbe5a',26,8,PI,1);
  label(m.x,m.y-m.r-19,m.disarmed?'日核失衡':'破甲','#ffde89',1.08);
  call('splinter',m.x,1,12);B.impulse=max(B.impulse,3.3)
 }
 const opening=direct&&m.disarmed?1.47:1.31;
 const factor=m.exposed?1.68:broken?1.62:shield?(m.tier===2?.26:.51):m.broken?opening:1;
 const threshold=m.tier===2?m.maxHp*bossBreaks[m.zone][m.phase-1]:0;
 const dealt=min(m.hp-threshold,power*factor*(crit?1.5:1)*(m.wards?.length?.28:1));
 m.hp=max(0,m.hp-dealt);B.hitCount++;B.total+=dealt;
 if(direct){
  m.tag=frame+78;
  if(frame>m.noise){
   m.noise=frame+3;m.hit=6;
   m.reaction={at:frame,type:broken?'break':shield?'block':crit?'burst':'hit',ang:a,weight:m.tier===2?.41:crit?.86:.58};
   const shove=m.tier?.26:shield?.59:1.58;
   m.pushX+=cos(a)*shove;m.pushY+=sin(a)*shove
  }
 }
 const cc=shield&&!broken?'#a3dafa':crit?'#ffcf62':c;
 if(m.burst<=frame&&type!=='splash'){
  m.burst=frame+2;
  pulse(x,y,crit?49:shield?22:32,cc,9,crit?'slash':'spark',a+.3);
  scatterLight(x,y,a,cc,crit?11:6,crit?7.7:4.9,1.3);
  scatterLight(x,y,a+PI,cc,4,2.9,1.5);
  if(!broken)call(type==='tide'?'seahit':crit?'strike':'wallop',x,crit?.81:.57,crit?7:4);
  if(crit)B.impulse=max(B.impulse,1.88)
 }
 if(type!=='splash'||m.hp===0)
  label(m.x,m.y-m.r,max(1,round(dealt)),crit?'#ffce55':shield?'#b2e6f6':'#fff5d9',crit?1.28:1,m);
 if(!m.hp){
  if(phaseSkin(m))return;
  slain(m,a,c)
 }
 else if(threshold&&m.hp<=threshold+.001){turnBoss(m);return}
 if(direct&&cast){
  recordHit(m,cast,a,min(power,dealt),broken);
  if(broken&&hasRune('dawn')&&cast.revision===B.revision){
   signal('dawn',m.x,m.y);
   shatterWave(m.x,m.y,159,B.p.dps*.19,'#ffd674',m)
  }
 }
}
function slain(m,a,c){
 if(m.wardTarget){m.wardTarget.weaver=null;m.wardTarget=null}
 B.kills++;B.stepKills++;B.chainTime=144;B.chain++;B.maxChain=max(B.maxChain,B.chain);
 const r=m.tier===2?184:m.tier===1?94:54;
 B.impulse=max(B.impulse,m.tier?5:1.83);
 scatterLight(m.x,m.y,a,m.col,m.tier?36:15,m.tier?10:6,PI,1);
 scatterLight(m.x,m.y,a,c,m.tier?20:9,8,1.17);
 pulse(m.x,m.y,r,c,m.tier?21:15,m.tier?'shatter':'ring',a);
 if(m.tier===2){
  B.hazards=[];B.bolts=[];call('eruption',m.x,.91,30);
  B.crown={x:m.x,y:m.y,born:frame};
  for(const b of foes)if(b!==m&&b.hp>0){pulse(b.x,b.y,45,b.col,17);b.hp=0}
  B.spawns=[]
 }else call(m.tier?'quarry':'shardfall',m.x,m.tier?.97:.74,7);
 if(m.tier||B.refundAt<=B.at){
  const w=B.hands[B.slot];w.mp=min(B.p.mana,w.mp+B.p.mana*(m.tier?.12:.033));
  B.refundAt=B.at+17
 }
 if(!m.summoned&&m.role!==3&&++B.killedHere%3===0)shedLight(m.x,m.y);
 if(m.tier===1||B.chain%8===0&&!B.endless){
  const gain=m.tier===1?10:7;
  hero.hp=min(B.p.life,hero.hp+Math.ceil(B.p.life*gain/100));
  label(hero.x,hero.y-26,'+'+gain+'%','#a6ff93')
 }
 if(B.endless)planSpawn(B.number++,m.role,B.at+58+floor(random()*47))
}
function danger(x,y,a,speed,k=1,style='thorn',delay=0,bend=0,by='荆刺'){
 const size=style==='sun'?9:style==='drop'||style==='tide'?8:6.3;
 const q={x,y,a,speed,k,style,r:size,delay,bend,age:0,by};
 B.bolts.push(q);B.tally++;return q
}
function sprayFan(m,amount,a,spread,speed,style='thorn',delay=0){
 for(let i=0;i<amount;i++){
  const b=a+(i-(amount-1)/2)*spread;
  danger(m.x+cos(b)*m.r*.54,m.y+sin(b)*m.r*.54,b,speed,.9,style,delay,0,m.name)
 }
}
function circleWave(m,n,offset,skip,speed,spin=0){
 for(let i=0;i<n;i++){
  const a=offset+i*T/n;
  if(abs(Math.atan2(sin(a-skip),cos(a-skip)))<.39)continue;
  danger(m.x,m.y,a,speed,.8,'drop',0,spin,m.name)
 }
}
function sunWheel(m,n,angle,spin,tell,span){
 B.hazards.push({kind:'ray',x:m.x,y:m.y,n,angle,spin,tell,span,age:0,name:m.name})
}
function tideGate(m,side,gap,lag){
 const x=side>0?W-9:9;
 for(let i=0;i<17;i++){
  const y=119+38*i;
  if(abs(y-gap)<82)continue;
  danger(x,y,side>0?PI:0,6.25,.82,'tide',32+lag,0,m.name)
 }
}
function iceReach(x){
 let floor=FLOOR;
 for(const [start,y,width] of B.steps)if(x>=start&&x<=start+width)floor=min(floor,y);
 return floor-98
}
function warnings(m,n,fall){
 const step=W/n,offset=seedFloat(.2,.8);
 for(let j=0;j<n;j++){
  const x=(j+offset)*step;
  B.hazards.push({kind:fall?'hail':'root',x,y:fall?98:FLOOR,age:-abs(j-floor(n/2))*4,tell:43,span:30,
   reach:fall?iceReach(x):173+seedFloat(0,166),name:m.name})
 }
}
function arm(m){
 const r=B.d.r;
 let action;
 if(m.role===3){
  const cycles=[
   ['roots','rush','crown','rush'],
   ['wake','fan','surge','wake'],
   ['hail','mirror','rush','hail'],
   ['corona','spiral','fan','zenith']
  ];
  action=cycles[r][m.cycle%4]
 }else if(m.role===2){
  action=sentinels[r][(m.cycle+m.rotation)%3]
 }else return lockSkill(m);
 m.action=action;m.cycle++;m.aimX=hero.x;m.aimY=hero.y;
 const lead=action==='rush'?7:3;
 m.targetAngle=Math.atan2(hero.y+lead*hero.vy-m.y,hero.x+lead*hero.vx-m.x);
 m.length=m.role===3?40:32;
 m.fire=m.age+m.length;
 if(m.tier)call('warn',m.x,.72,17)
}
function fireEnemy(m){
 const {x,y,action,targetAngle:a,phase}=m,r=B.d.r,s=B.d.velocity;
 const rage=m.phase>=2,big=m.tier===2;
 m.action=null;m.wind=0;
 if(!m.tier)return castSkill(m,a);
 const rate=big?(rage?45:58):76;
 m.castAt=m.age+rate+floor(random()*21);
 if(!big&&action===sentinels[r][0])return eliteStrike(m,action,a);
 if(action==='rush'){
  m.charge=big?44:26;
  m.burstSpeed=big?16:12.6;
  if(big)call('horn',m.x,.67,25);
  return
 }
 if(action==='fan'){
  const n=rage?11:9;
  sprayFan(m,n,a,.183,s+.42,r===1?'drop':'sun');
  sprayFan(m,n-1,a,.184,s*.86,r===1?'drop':'sun',21)
 }else if(action==='roots')warnings(m,big?rage?9:7:5,false);
 else if(action==='crown'){
  circleWave(m,16,a,a+.41,3.58,.007);sprayFan(m,5,a,.26,4.5,'thorn',19)
 }else if(action==='wake'){
  circleWave(m,big?25:15,a,a,s*.88,.004);
  if(big)circleWave(m,rage?30:23,a+.18,a-.55,s*.63,-.0055)
 }else if(action==='surge'){
  const side=m.x>hero.x?1:-1;
  const gap=clamp(hero.y+hero.vy*20,218,FLOOR-115);
  tideGate(m,side,gap,0);
  if(rage)tideGate(m,-side,clamp(gap+(gap>410?-117:117),207,FLOOR-98),67);
  call('surge',x,.63,20)
 }else if(action==='hail'){
  warnings(m,big?10:6,true);
  if(big)sprayFan(m,7,a,.235,s*.82)
 }else if(action==='mirror'){
  sunWheel(m,rage?4:3,a-.26,.0037,49,72)
 }else if(action==='spiral'){
  B.hazards.push({kind:'spin',x,y,angle:a,tell:0,span:big?78:46,age:0,name:m.name,direction:m.cycle%2?1:-1})
 }else if(action==='corona'||action==='zenith'){
  if(action==='zenith'){
   const spin=m.cycle%3?.008:-.008;
   sunWheel(m,5,a-.44,spin,43,101);
   circleWave(m,20,a,a,3.71,-spin*.6)
  }else sunWheel(m,4,a-.38,m.cycle%3?.008:-.008,55,98);
  m.castAt+=43
 }
 call(big?'cry':'hiss',x,big?.58:.45,22)
}
function squadStep(){
 const d=B.d;
 B.pool=min(13,B.pool+d.density/554);
 if(!B.boss&&B.at%10===1)linkSquad();
 prowl();
 for(const m of foes){
  if(m.hp<=0)continue;
  if(m.spawn>0){
   if(!--m.spawn){pulse(m.x,m.y,43,m.col,12,'ring');scatterLight(m.x,m.y,PI/2,m.col,9,2.4)}
   continue
  }
  m.age++;
  if(m.hit)m.hit--;
  if(m.broken>0&&!--m.broken&&m.tier===2&&m.hp>m.maxHp*.16){
   m.disarmed=false;m.armor=m.base*.8;alight(m)
  }
  if(m.tier===2){
   if(!m.action&&!m.charge&&!m.veil)listenAhead(m,m.castAt,m.castAt-m.age);
   if(bossStep(m))continue
  }
  if(m.satellite)continue;
  if(!m.tier&&takeFlight(m))continue;
  if(m.perch?.off){pace(m);continue}
  if(m.tier)trackPlate(m);
  if(m.tier===1){
   const phase=m.hp>m.maxHp*.62?1:m.hp>m.maxHp*.28?2:3;
   if(m.phase!==phase){
    m.phase=phase;
    pulse(m.x,m.y,78,m.col,21,'ascend');
    call('cry',m.x,.57,35);
    m.castAt=min(m.castAt,m.age+21)
   }
  }
  if(!(m.mirror>frame)&&!m.charge)m.face=hero.x<m.x?-1:1;
  if(!m.action&&!m.charge&&m.age>=m.castAt){
   if(m.tier)arm(m);
   else{
    const near=chargers.has(m.kind)&&hypot(m.x-hero.x,m.y-hero.y)<356;
    const cost=signatures[m.kind][2]*(1+chapter*.47)*(near?.6:1);
    if(B.pool>=cost||near&&m.role===0||m.kind===B.room.roster[0]&&m.cycle===0&&m.id<=1){
     B.pool=max(0,B.pool-cost);arm(m)
    }
   }
  }
  if(m.action){
   m.wind=1-(m.fire-m.age)/m.length;
   if(m.fire-m.age>22&&m.action!=='skink'&&m.action!=='grub'){
    const lead=m.action==='rush'||chargers.has(m.kind)?8:5;
    m.aimX=hero.x;m.aimY=hero.y;
    m.targetAngle=Math.atan2(hero.y+lead*hero.vy-m.y,hero.x+lead*hero.vx-m.x)
   }
   if(m.age===m.fire)fireEnemy(m);
   if(m.jump)continue
  }
  if(m.charge){
   const speed=m.burstSpeed*min(1,m.charge/6+.09);
   m.vx=cos(m.targetAngle)*speed;m.vy=sin(m.targetAngle)*speed;
   m.charge--;if(!m.tier)shedTrail(m);
   if(m.role===3&&m.charge%6===0){
    const b=m.targetAngle+PI/2;
    danger(m.x,m.y,b,3.1,.83,'drop',4,0,m.name);
    danger(m.x,m.y,b+PI,3.1,.83,'drop',4,0,m.name)
   }
   spark(m.x,m.y,-m.vx*.2,-m.vy*.2,20,4,'#ff9b58',1);
   if(!m.charge){m.vx*=.24;m.vy*=.24}
  }else{
   const k=m.age*.014*m.patrol+m.offset;
   const d=hypot(hero.y-m.y,hero.x-m.x)||1;
   const desired=m.role===0?143:m.role===1?306+57*(m.id%4):274;
   const pull=clamp((d-desired)/125,-1,1);
   let vx=m.speed*(pull*(hero.x-m.x)/d+cos(k)*.63),vy=m.speed*(pull*(hero.y-m.y)/d+sin(k*1.8)*.56);
   if(m.role===0){vx*=1.46;vy*=1.46}
   if(m.kind==='fin'||m.kind==='coil')vy+=clamp((B.surface-63-m.y)*.019,-2.1,2.1);
   if(m.kind==='owl'||m.kind==='imp'||m.kind==='bellows')vy+=clamp((hero.y-202-m.y)*.014,-2.4,1.6);
   if(m.kind==='jelly'||m.kind==='lure'){vx*=.51;vy=vy*.55+cos(k*2.6)*1.55}
   if(m.role===3){
    vx=(W*.5+cos(k*.73)*351-m.x)*.013;
    vy=(310+sin(k*1.12)*134-m.y)*.015
   }
   for(const o of foes){
    if(m===o||!liveTarget(o))continue;
    const d2=(m.x-o.x)**2+(m.y-o.y)**2;
    const span=m.r+o.r+25;
    if(d2>=span*span)continue;
    const len=Math.sqrt(d2)||1;
    const sep=(1-len/span)*(o.tier===2?6:2.5);
    vx+=sep*(m.x-o.x)/len;vy+=sep*(m.y-o.y)/len
   }
   const brake=m.action?.16:m.broken?.69:1;
   m.vx=lerp(m.vx,clamp(vx,-4,4)*brake,.10);
   m.vy=lerp(m.vy,clamp(vy,-4,4)*brake,.10)
  }
  const pad=m.r+7,paceFactor=m.slowUntil>frame?1-m.slowBy:1;
  m.x=clamp(m.x+m.vx*paceFactor+m.pushX,pad,W-pad);m.y=clamp(m.y+m.vy*paceFactor+m.pushY,101+pad,FLOOR-pad);
  m.pushX*=.82;m.pushY*=.82;
  if(m.perch)pace(m);
  if(m.charge&&m.role===3&&!m.zone&&!hero.safe&&hypot(m.x-hero.x,m.y-hero.y)<m.r*.87+13){
   wound(m.x,m.y,1.24,m.name);
   m.charge=0;m.vx*=-.5;m.vy*=-.5;m.castAt=m.age+29
  }
  if(m.charge&&(m.x===pad||m.x===W-pad||m.y===101+pad||m.y===FLOOR-pad)){
   m.charge=0;m.vx=m.vy=0;scatterLight(m.x,m.y,m.targetAngle+PI,m.col,10,5);
   if(m.tier){m.castAt+=43;pulse(m.x,m.y,54,'#ffcd87',16)}
   if(m.role===3&&m.zone===0){
    if(m.armor){m.armor=.01;hit(m,B.p.dps*.31,m.targetAngle,'#fff0c4',1,'splash')}
    if(!m.veil&&m.hp>0){
     m.exposed=54;m.castAt=m.age+55;
     label(m.x,m.y-m.r-18,'撞晕','#ffdc89');
     pulse(m.x,m.y,93,'#ffde7c',22,'shatter')
    }
   }
  }
  if(hypot(m.x-hero.x,m.y-hero.y)<m.r*.87+13)wound(m.x,m.y,m.charge?1.24:m.tier?1:.74,m.name)
 }
 foes=foes.filter(m=>m.hp>0)
}
function alight(m){
 pulse(m.x,m.y,m.r+33,'#8ee7ff',19,'cast');
 scatterLight(m.x,m.y,-PI/2,'#9deaff',16,3.2)
}
function dangerStep(){
 B.hazards=B.hazards.filter(h=>{
  if(++h.age<0)return true;
  const clock=h.age-h.tell;
  if(h.kind==='hail'&&clock<=7)h.reach=iceReach(h.x);
  if(clock>=h.span)return false;
  if(h.kind==='spin'){
   if(clock%7===1)for(let i=0;i<4;i++)
    danger(h.x,h.y,h.angle+h.direction*clock*.031+PI*.5*i,4.84,.84,'sun',0,0,h.name);
   return true
  }
  if(clock<0)return true;
  if(h.kind==='ray'){
   if(clock===0)call('vent',h.x,.9,20);
   const dist=hypot(hero.x-h.x,hero.y-h.y);
   const a=Math.atan2(hero.y-h.y,hero.x-h.x)-h.angle-h.spin*clock;
   const gap=abs(a-round(a*h.n/T)*T/h.n);
   if(dist*sin(gap)<17&&dist>34)wound(h.x,h.y,B.d.r===2?.94:1.14,h.name+'的光轮')
  }else{
   const fall=h.kind==='hail';
   if(clock===0)call(fall?'spellIce':'strike',h.x,.64,12);
   if(fall&&clock===7&&B.d.r===2){
    const end=h.y+h.reach;
    pulse(h.x,end,34,'#77e7ff',13,'frostbreak');
    for(const side of [-1,1]){
     danger(h.x,end-7,-PI/2+.84*side,4.1,.61,'shard',11,0,'冰棱碎片');
     if(end===FLOOR)danger(h.x,end-7,-PI/2+.37*side,3.73,.61,'shard',17,0,'冰棱碎片')
    }
   }
   if(abs(hero.x-h.x)<19&&(!fall||hero.y<h.y+h.reach)&&abs(hero.y-h.y)<h.reach*min(1,(clock+1)/7)+17)wound(h.x,h.y,fall?.95:1.04,h.name+(fall?'的冰雨':'的地刺'))
  }
  return true
 });
 const incoming=B.bolts;B.bolts=[];
 const flying=incoming.filter(q=>{
  if(q.age>360)return false;
  if(q.delay>0){q.delay--;return true}
  q.a+=q.bend;q.age++;
  if(!moveShot(q))return false;
  if(q.blessing)return true;
  if(q.style==='shard'&&q.age===86){
   scatterLight(q.x,q.y,q.a,'#ffc4df',3,1.75);return false
  }
  if(q.age>360||q.x<-16||q.x>W+16||q.y<-16||q.y>FLOOR){
   if(q.y>FLOOR)scatterLight(q.x,FLOOR,-PI/2,'#ff9464',3,2);
   return false
  }
  if(((q.x-hero.x)/(9+q.r))**2+((q.y-hero.y)/(16+q.r))**2<1){
   if(B.dash){
    if(!B.brushed){
     B.brushed=true;flyBy();
     hero.hp=min(B.p.life,hero.hp+Math.ceil(.036*B.p.life));
     const w=B.hands[B.slot];w.mp=min(B.p.mana,w.mp+B.p.mana*.08);
     B.evade-=12;
     label(hero.x,hero.y-19,'闪避','#abffef');
     call('chime',hero.x,.65,14)
    }
    pulse(q.x,q.y,26,'#afffff',12)
   }else wound(q.x,q.y,q.k,q.by);
   return false
  }
  return true
 });
 B.bolts.push(...flying)
}
function chargeArt(m){
 const {x,y,action:a,wind:f,targetAngle:angle,r}=m;
 if(m.charge)halo(x,y,r*2.1,'#ff492d',.81);
 if(!a)return;
 if(!m.tier){skillWarning(m);return}
 const rush=a==='rush',len=(m.role===3?530:rush?235:121);
 g.save();g.translate(x,y);g.rotate(angle);
 if(rush||a==='fan'||a==='pincers'||a==='quill'){
  g.globalAlpha=.49+f*.42;
  g.setLineDash([6,9]);g.lineDashOffset=-frame;
  line(0,0,len,0,rush?2:1.2,'#ff9654');
  g.setLineDash([]);g.globalAlpha=1
 }
 halo(r,0,29,'#ff594c',.53+.47*f);
 star(r+5,0,5+f*11,'#ffe399',t*2);
 arc(0,0,r+8,-PI*f,PI*f,'#ff9473',2.3);
 g.restore()
}
function shieldArt(m){
 const {x,y,r}=m;
 if(m.armor>0){
  const a=t*.84+m.offset,n=m.tier===2?7:4;
  for(let i=0;i<n;i++){
   const f=i*T/n+a,dist=r+9;
   g.save();g.translate(x+cos(f)*dist,y+sin(f)*dist);g.rotate(f);
   poly([-3,-9,5,0,-3,9,-1,0],'#3377af');poly([-2,-9,3,0,-2,6,-1,0],'#c5faff');
   g.restore()
  }
 }else if(m.broken>0&&m.tier){
  const k=3+sin(t*6)*1.7;
  star(x,y-r-9,6+k,'#ffca62');star(x,y-r-9,4,'white',.64)
 }
 if(m.stamp&&frame-m.markAt<=54&&hasRune('hunt'))for(let i=0;i<min(floor(m.stamp*8),7);i++){
  const a=PI*i/4+t;box(round(x+cos(a)*(r+3)),round(y+sin(a)*(r+3)),3,3,'#edffa6')
 }
}
function paintDanger(){
 g.save();g.beginPath();g.rect(0,86,W,FLOOR-86+6);g.clip();
 for(const h of B.hazards){
  if(h.age<0||h.kind==='spin')continue;
  const v=h.age-h.tell;
  const fading=min(1,(h.span-v)*.14);
  const x=h.x,y=h.y;
  g.save();g.translate(x,y);
  if(h.kind==='ray'){
   const frost=B.d.r===2,core=frost?'#a8f7ff':'#fff5cd',edge=frost?'#d061ff':'#ff723d';
   g.rotate(h.angle+max(0,v)*h.spin);
   for(let j=0;j<h.n;j++){
    g.rotate(T/h.n);
    if(v<0){
     g.globalAlpha=.65+.32*sin(frame*.35);
     line(37,0,1800,0,1.7,frost?'#ff9cef':'#ffb075');
     for(let k=0;k<8;k++)star(59+((k*135+frame*4)%1080),0,4,core);
     const s=h.spin>0?1:-1;
     for(const d of [107,267,427]){
      const y=s*(12+sin(frame*.28)*3);
      line(d-6,y,d,y+s*6,2.2,core);line(d+6,y,d,y+s*6,2.2,core)
     }
    }else{
     g.globalAlpha=fading;
     line(34,0,1800,0,27,edge+'53');line(34,0,1800,0,12,edge);
     line(34,0,1800,0,6,core);line(34,0,1800,0,2,'#ffffff')
    }
   }
   halo(0,0,59,edge,.79)
  }else{
   const fall=h.kind==='hail';
   if(!fall)g.scale(1,-1);
   if(v<0){
    line(0,0,0,h.reach,1.2,'#ff865b95');halo(0,4,35,'#ff794b',.88);
    if(fall&&h.y+h.reach<FLOOR){
     line(-14,h.reach,14,h.reach,2,'#9affff');
     star(0,h.reach-3,6,'#c7ffff')
    }
    star(0,9,8+sin(frame*.4)*2,'#ffce94');
    const r=16*(-v/h.tell)+5;
    line(-r,16,0,24,2.4,'#ffaf6a');line(r,16,0,24,2.4,'#ffaf6a')
   }else{
    const len=h.reach*min(1,(v+1)/7);
    g.globalAlpha=fading;
    line(0,0,0,len,25,'#ff704433');
    poly([-13,0,-9,len*.78,0,len,8,len*.72,14,0],fall?'#4dc0ff':'#f7764a');
    poly([-6,0,-3,len*.66,0,len,4,len*.61,6,0],'#fff1ca');
    star(0,len,10,'#ffcf8a')
   }
  }
  g.restore()
 }
 g.restore();
 for(const q of B.bolts){
  const {x,y,a,r}=q;
  if(q.delay){
   if(q.style==='tide'&&q.delay<=32){
    const u=cos(a);
    line(x,y,x+u*(42-q.delay),y,1.5,'#ffba91');
    star(x+u*2,y,7,'#ffad84',q.delay*.04)
   }else if(q.rain){
    const phase=min(1,q.delay/32);
    halo(x,y,23,'#ff8249',.78);star(x,y,9,'#ffd582',phase*.5);
    line(x,y,x,FLOOR,1,'#ff8e684f');
    line(x-7,y+16,x,y+23,2,'#ff9557');line(x+7,y+16,x,y+23,2,'#ff9557')
   }else if(q.style==='shard'){
    line(x,y,x+cos(a)*35,y+sin(a)*35,1.4,'#ffb570a8');
    star(x,y,5,'#ffddd4',frame*.041)
   }else if(q.delay<14)star(x,y,6,'#ffc07d',frame*.041);
   continue
  }
  if(shotDetail(q))continue;
  const u=cos(a),v=sin(a);
  const c=q.style==='thorn'?'#ff6154':q.style==='drop'||q.style==='tide'?'#ff6399':q.style==='shard'?'#ff598c':'#ff992f';
  halo(x,y,r*4.5,c,.91);
  line(x,y,x-24*u,y-24*v,r*.82,c+'7c');
  dot(x,y,r+1.8,'#3a1027');dot(x,y,r+.4,c);dot(x+u,y+v,r*.6,'#fff4b5');
  if(q.style==='shard'){
   leaf(x-u*5,y-v*5,a,16,3,'#ffecee');
   line(x-8*v,y+8*u,x+8*v,y-8*u,2,'#ffb4cf')
  }else if(q.style==='thorn')leaf(x+u*2,y+v*2,a+PI,r*2.5,r*.79,'#fff3b1');
  else arc(x,y,r+1,a-1.42,a+1.42,'#ffe694',1.5)
 }
}
