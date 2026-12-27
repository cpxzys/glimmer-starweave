// Every branch spends from the same cast. Only the caster can create a fresh allowance.
function castToken(id,base,cost,period){
 return {id,serial:++B.castId,revision:B.revision,base,left:base,cost,period,form:formOf(id)}
}
function queueSpell(ticks,spell){
 B.spellQueue.push({...spell,at:frame+ticks,revision:B.revision})
}
function takeEcho(p,cast){
 const strength=cast.base*rune('echo');
 if(!strength)return;
 if(cast.id===2){
  if(!B.after)B.after={strength:0,start:frame};
  Object.assign(B.after,{x:p.x,y:p.y,a:p.ang,c:'#ffc1f5'});
  B.after.strength+=strength;
  if(frame-B.after.start+cast.period>=15)flushEcho()
 }else queueSpell(7,{kind:'echo',x:p.x,y:p.y,a:p.ang,strength,c:INK[MAGIC[cast.id].color]})
}
function flushEcho(){
 if(!B.after)return;
 queueSpell(7,{kind:'echo',...B.after});B.after=null
}
function borrowFire(serial){
 if(!hasRune('kindle')||!ready('kindle'))return false;
 B.primed.kindle={until:frame+120,since:serial};delaySkill('kindle',150);
 pulse(hero.x,hero.y,44,tinder[chapter],15,'sea');
 return true
}
const tinder=['#ffc566','#77faff','#99bfff','#ff7939'];
function armShot(id,cast){
 const effect=B.primed[id];
 if(!effect||effect.since>=cast.serial||effect.until<frame)return;
 delete B.primed[id];return effect
}
function cutAcross(id,x,y,a,l,h,width,color,cap=3){
 const u=cos(a),v=sin(a),x1=x-l*u,y1=y-l*v,x2=x+h*u,y2=y+h*v;
 const targets=foes.filter(m=>liveTarget(m)&&!m.satellite&&!m.veil&&gapFromLine(m.x,m.y,x1,y1,x2,y2)<m.r+width);
 targets.sort((m,n)=>(m.x-n.x)*u+(m.y-n.y)*v);targets.length=min(cap,targets.length);
 shootRay(x1,y1,x2,y2,color,id==='page'?2.9:4.2,'weave',11,true);
 pulse(x,y,63,color,13,'slash',a);call('blade',x,.72,10);
 runeWave(id,targets,x,y,a,color)
}
function runeWave(id,targets,x,y,a,c){
 signal(id,x,y);
 const power=rune(id)*B.p.dps;
 const revision=B.revision;
 for(const m of targets){
  if(revision!==B.revision)break;
  hit(m,power/targets.length,a,c,id==='page'?0:.62,id==='page'?'page':'splash')
 }
}
function tapPlank(){
 const saved=B.primed.step;
 if(!saved)return;
 delete B.primed.step;
 const [x,y,w]=saved.plank;
 if(saved.plank.off)return;
 const list=foes.filter(m=>liveTarget(m)&&!m.veil&&!m.satellite&&m.x>=x&&m.x<=x+w&&m.y<=y&&y-m.y<m.r+65);
 for(const dir of [x,x+w])shootRay(saved.x,y-7,dir,y-7,'#aaf7ff',4.3,'arc',13,true);
 for(let i=x+7;i<x+w;i+=16)spark(i,y-3,0,-3.5-Math.random()*3,15,3.2,'#70faff',2,.08);
 call('seahit',saved.x,.68,12);runeWave('step',list,saved.x,y-13,0,'#aaf7ff')
}
function stampede(m,a){
 const c='#78ffea',vx=cos(a),vy=sin(a);
 const near=foes.filter(o=>{
  if(!liveTarget(o)||o.veil||o.satellite)return false;
  const x=o.x-m.x,y=o.y-m.y;
  return hypot(x,y)<174+o.r&&(x*vx+y*vy>=.47*hypot(x,y)||m===o)
 });
 near.sort((u,v)=>hypot(u.x-m.x,u.y-m.y)-hypot(v.x-m.x,v.y-m.y));
 for(let i=-2;i<=2;i++)shootRay(m.x,m.y,m.x+cos(a+i*.46)*140,m.y+sin(a+i*.46)*140,c,2.6,'weave',10,false,i);
 pulse(m.x,m.y,116,c,16,'sea',a);
 runeWave('surf',near.slice(0,3),m.x,m.y,a,c)
}
function scatterComet(m,a){
 const n=2+B.p.r;
 const near=foes.filter(o=>o!==m&&liveTarget(o)&&!o.satellite&&!o.veil&&hypot(o.x-m.x,o.y-m.y)<284);
 near.sort((u,v)=>hypot(u.x-m.x,u.y-m.y)-hypot(v.x-m.x,v.y-m.y));
 signal('comet',m.x,m.y);delaySkill('comet',33);
 const quota=new Map();
 for(let i=0;i<n;i++){
  const target=i<near.length*2?near[i%near.length]:null;
  const angle=target?Math.atan2(target.y-m.y,target.x-m.x)+(i<near.length?-.22:.22):a+i*T/n;
  launch(m.x,m.y,angle,16,'#ffaaf0',B.p.dps*rune('comet')/n,{kind:'shard',lock:target,quota,child:true,life:22,width:3,span:9})
 }
}
function pinThread(m,cast){
 if(!ready('thread')||B.tether||m.satellite||m.hp<=0)return;
 const first=B.firstPin;
 if(!first||!liveTarget(first.m)){
  B.firstPin={m,serial:cast.serial};return
 }
 if(first.m===m)return;
 B.tether={start:first.m,end:m,until:frame+60};B.firstPin=null;
 delaySkill('thread',108);call('chime',m.x,.55,14)
}
function threadStep(){
 if(!B.tether)return;
 const {start:a,end:b,until}=B.tether;
 if(until<frame||!liveTarget(a)||!liveTarget(b)){B.tether=null;return}
 for(const m of foes){
  if(m===a||m===b||!liveTarget(m)||m.veil||m.satellite)continue;
  if(gapFromLine(m.x,m.y,a.x,a.y,b.x,b.y)>m.r+2)continue;
  B.tether=null;
  shootRay(a.x,a.y,b.x,b.y,'#ffc2ff',4,'arc',12,true);
  pulse(m.x,m.y,62,'#ffe2ff',15,'shatter');call('volt',m.x,.68);
  runeWave('thread',[m],m.x,m.y,Math.atan2(b.y-a.y,b.x-a.x),'#ffd8ff');
  break
 }
}
function splitMoon(m,a,cast){
 if(!ready('shear'))return;
 const prev=m.cross||[];
 if(prev.some(h=>h.serial!==cast.serial&&h.until>=frame&&cos(h.a-a)<-.17364818)){
  delaySkill('shear',108);m.cross=null;
  for(const side of [-1,1])pulse(m.x,m.y,72,'#fff0be',15,'slash',a+side*.73);
  call('blade',m.x,.81,14);runeWave('shear',[m],m.x,m.y,a,'#fff3ad')
 }else{
  m.cross=prev.filter(h=>h.until>=frame&&!(h.serial===cast.serial&&cos(h.a-a)>.985));
  m.cross.push({serial:cast.serial,a,until:frame+42})
 }
}
function coldTouch(m,cast,a){
 if(m.satellite)return;
 if(m.frostNext&&m.frostNext!==cast.serial){
  m.frostNext=0;
  pulse(m.x,m.y,43,'#98eeff',16,'frostbreak');
  hit(m,B.p.dps*.06,a,'#8ee6ff',.5,'splash')
 }
 if(m.frostAt>frame||m.hp<=0||m.veil)return;
 if(!(m.rimeLast>=frame-max(11,cast.period+6)))m.rime=frame;
 m.rimeLast=frame;
 if(frame-m.rime<33)return;
 m.frostAt=frame+180;signal('frost',m.x,m.y+m.r);
 pulse(m.x,m.y+m.r,41,'#96eeff',17,'frostbreak');call('prism',m.x,.49,16);
 if(m.role===3)m.frostNext=cast.serial;
 else{m.slowUntil=frame+33;m.slowBy=rune('frost')*(m.role===2?.5:1)}
}
function recordHit(m,cast,a,amount,broken){
 const credit=min(cast.left,amount);
 if(cast.revision!==B.revision||B.crown)return;
 const lethal=!m.hp&&!m.satellite;
 cast.left-=credit;
 m.tag=frame+78;
 if(credit>0&&hasRune('flow')){
  const w=B.hands[cast.id];
  w.mp=min(B.p.mana,w.mp+cast.cost*rune('flow')*credit/cast.base);
  flashGlyph('flow',78)
 }
 if(broken){
  if((m.role===2||m.satellite)&&!m.summoned)bitterHeart();
  if(!B.devices.some(d=>triggerRadius[d.kind]))borrowFire(cast.serial);
  if((m.satellite||m.role>=2)&&hasRune('page')&&ready('page')){
   delaySkill('page',120);
   cutAcross('page',hero.x,hero.y,tip().ang,0,854,12,'#fff1ad')
  }
 }
 if(cast.revision!==B.revision||B.crown)return;
 if(lethal&&hasRune('comet')&&ready('comet'))scatterComet(m,a);
 if(credit>0&&hasRune('storm')){
  B.chargeArc+=credit/B.p.dps;
  if(B.chargeArc>=1.1&&ready('storm')){
   B.chargeArc-=1.1;delaySkill('storm',48);stormRune(m)
  }
 }
 if(B.primed.moon?.slot===cast.id){
  const old=armShot('moon',cast);
  if(old){delaySkill('moon',144);cutAcross('moon',m.x,m.y,old.angle,135,255,24,'#f3baff')}
 }
 if(armShot('surf',cast))stampede(m,a);
 if(!liveTarget(m)||m.veil||cast.revision!==B.revision)return;
 if(armShot('kindle',cast)){
  pulse(m.x,m.y,58,tinder[chapter],16,chapter===2?'frostbreak':'shatter',a);
  runeWave('kindle',[m],m.x,m.y,a,tinder[chapter])
 }
 if(credit>0&&hasRune('hunt')&&liveTarget(m)&&!m.veil){
  if(frame-m.markAt>54)m.stamp=0;
  m.stamp+=credit/B.p.dps;m.markAt=frame;
  if(m.stamp>=.9){
   m.stamp-=.9;
   pulse(m.x,m.y,66,'#c6ff7a',14,'shatter',a);
   runeWave('hunt',[m],m.x,m.y,a,'#d8ff83')
  }
 }
 if(hasRune('shear')&&liveTarget(m)&&!m.veil)splitMoon(m,a,cast);
 if(hasRune('thread'))pinThread(m,cast);
 if(hasRune('frost')&&liveTarget(m)&&!m.veil)coldTouch(m,cast,a)
}
