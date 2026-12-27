const liveTarget=m=>m.hp>0&&m.spawn<=0;
function nearest(x,y,limit,skip=null,marked=false){
 let best=null,d2=limit*limit;
 for(const m of foes){
  if(!liveTarget(m)||m===skip||marked&&m.tag<frame)continue;
  const w=(m.x-x)**2+(m.y-y)**2;
  if(w<d2){best=m;d2=w}
 }
 return best
}
function launch(x,y,a,s,c,power,attr){
 const q={revision:B.revision,x,y,vx:s*cos(a),vy:s*sin(a),angle:a,speed:s,power,c,age:0,life:84,
  width:3.65,span:11,fade:0,path:[],seed:(B.castSeed++*2.39996323)%T,tagged:null,skip:0,shred:1,...attr};
 if(q.cast?.form==='return'&&!q.back){
  q.road=[];q.homeX=x;q.homeY=y;
  q.turnAt=hypot(q.aimX-x,q.aimY-y)+(q.water?178:53);
  q.returnPower=q.power*.25
 }
 sketch(q);B.arcShots.push(q);
 return q
}
function castStars(p,rank,budget,salvo,cast){
 const {x,y,ang:a}=p,n=max(1,[1,2,5,7][rank]-(cast.branches||0)),speed=18+rank*1.5;
 const focus=rank===3?nearest(aim.x,aim.y,209):null;
 for(let i=0;i<n;i++){
  const j=i-(n-1)/2;
  const delta=j*[0,.122,.172,.307][rank]+(rank===3?.11*sin(salvo*1.74+j):0);
  const hue=rank===0?'#ffe495':rank===1?(i?'#ffd980':'#86f8ff'):INK[(i+salvo*2)%7];
  const pivot=rank===3?focus:rank===2?nearest(aim.x,aim.y,149,null,true):null;
  launch(x,y,a+delta,(speed-abs(j)*1.2)*(1+rune('swift')),hue,budget/n,{cast,
   width:rank<2?4.5:3.7,span:rank>=2?15:10,
   kind:'star',rank,offset:j,axis:a,aimX:aim.x,aimY:aim.y,lock:pivot,
   guidance:rank===3?.17:rank===2?.103:0,life:rank===3?74:82
  })
 }
 call('sparkcast',x,.85,5);pulse(x,y,24,INK[3],10,'cast',a);
 scatterLight(x,y,a,'#ffdf90',6,4,.8)
}
function castWater(p,rank,budget,nth,cast){
 const {x,y,ang:a}=p,n=max(1,[1,3,6,8][rank]-(cast.branches||0));
 const focus=rank===3?nearest(aim.x,aim.y,198):rank===2?nearest(aim.x,aim.y,135,null,true):null;
 const speed=[13.4,16,19,22][rank]*(1+rune('swift')),distance=hypot(aim.x-x,aim.y-y);
 const radius=min(1,distance/336+.32);
 for(let i=0;i<n;i++){
  const phi=i*T/n+nth*.24;
  const theta=rank===0?a:rank===1?a+(i-(n-1)/2)*.83:a+phi;
  launch(x,y,theta,speed*(rank>=2?.8:1),i%2?'#47f3ff':'#499dff',budget/n,{
   kind:'tide',cast,rank,offset:rank===1?i-(n-1)/2+1:i,axis:a,phi,water:true,width:rank===0?7.2:5.45,
   span:rank>1?17:13,life:rank===0?114:93,pierce:rank===0?2:1,
   aimX:aim.x,aimY:aim.y,lock:focus,launchX:x,launchY:y,
   spin:rank>=2?(nth%2?-1:1):0,curveSize:radius,shred:1.15,
   bloom:round((rank>=2?radius*(12+rank):rank===1?8:0)/(1+rune('swift'))),
   speed
  })
 }
 call('seacast',x,.97,10);
 pulse(x,y,35+rank*5,'#60edff',17,'sea',a);scatterLight(x,y,a,'#75f4ff',9,2.7,PI)
}
function steer(q,a,turn,speed){
 const d=a-q.angle;
 q.angle+=clamp(Math.atan2(sin(d),cos(d)),-turn,turn);
 q.vx=cos(q.angle)*speed;q.vy=sin(q.angle)*speed
}
function bendStar(q){
 const t=q.age,u=q.offset;
 if(q.rank===1){
  const a=q.axis+u*.26*cos(t*.37);
  steer(q,a,.15,q.speed);return
 }
 if(q.rank<2||t<(q.rank===3&&hypot(q.x-q.aimX,q.y-q.aimY)>260?5+abs(u):4))return;
 if(!q.lock||!liveTarget(q.lock)){
  q.lock=q.rank===3?(nearest(q.aimX,q.aimY,221)||nearest(q.x,q.y,245)):nearest(q.x,q.y,250,null,true)
 }
 if(q.lock){
  const m=q.lock,dist=hypot(m.y-q.y,m.x-q.x);
  const a=Math.atan2(m.y-q.y,m.x-q.x);
  const drift=q.rank===3?sin(q.seed+t*.129)*min(.24,max(0,(dist-118)/1150)):0;
  steer(q,a+drift,q.guidance*(dist<120?1.68:1),q.speed*(dist<88&&abs(sin(a-q.angle))>.59?.61:1))
 }else if(t<19)steer(q,q.axis-u*.043,.061,q.speed)
}
function bendWater(q){
 const t=q.age;
 if(!q.rank){
  const a=q.axis+sin(q.seed+t*.26)*.044;
  steer(q,a,.025,q.speed);return
 }
 if(t<=q.bloom){
  const part=t/q.bloom;
  if(q.rank===1)steer(q,q.axis+(q.offset-1)*cos(part*PI)*.7,.19,q.speed);
  else{
   const a=q.axis+q.phi+q.spin*1.75*part;
   const v=q.speed*(.96-part*.43);
   q.vx=cos(a)*v+cos(q.axis)*q.speed*part*.46;
   q.vy=sin(a)*v+sin(q.axis)*q.speed*part*.46;
   q.angle=Math.atan2(q.vy,q.vx)
  }
  return
 }
 if(q.tagged&&t<q.skip+3)return;
 if(q.lock&&!liveTarget(q.lock))q.lock=null;
 if(!q.lock&&q.rank>=2){
  const marker=q.rank===2;
  q.lock=nearest(q.aimX,q.aimY,marker?122:205,q.tagged,marker)||
   nearest(q.x,q.y,marker?162:258,q.tagged,marker)
 }
 const dx=(q.lock?q.lock.x:q.aimX)-q.x,dy=(q.lock?q.lock.y:q.aimY)-q.y;
 const near=hypot(dx,dy);
 if(!q.lock&&(q.past||near<q.speed*1.4||dx*q.vx+dy*q.vy<0&&t>q.bloom+19)){q.past=true;return}
 const turn=q.rank===1?.123:.227+max(0,.11*(1-(t-q.bloom)/10));
 const pace=q.speed*(.68+.32*min(1,(t-q.bloom)/9));
 steer(q,Math.atan2(dy,dx),turn,pace)
}
function shootRay(x,y,u,v,c,width,style,life=3,node=false,seed=0){
 if(B.rays.length>54)B.rays.shift();
 B.rays.push({x,y,u,v,c,width,style,life,span:life,node,seed})
}
function rayEnd(x,y,a,rank,reach=Infinity){
 const u=cos(a),v=sin(a);
 let nearestHit=min(reach,(u<0?-x:W-x)/(u||1e-8),(v<0?-y:FLOOR-y)/(v||1e-8)),target=null;
 for(const m of foes){
  if(!liveTarget(m))continue;
  const dx=m.x-x,dy=m.y-y,proj=dx*u+dy*v,h=abs(dx*v-dy*u),r=m.r+4;
  if(proj+r<=0||h>=r)continue;
  const chord=Math.sqrt(r*r-h*h);
  if(proj+chord<0)continue;
  const hit=max(0,proj-chord);
  if(hit<nearestHit){nearestHit=hit;target=m}
 }
 if(!target&&rank===3){
  const m=nearest(aim.x,aim.y,54);
  if(m)return {x:m.x,y:m.y,target:m}
 }
 return {x:x+u*nearestHit,y:y+v*nearestHit,target}
}
function floorRay(e,a,c,width,cast,power){
 if(!hasRune('bank')||e.y<FLOOR-.1||e.target||sin(a)<.01)return;
 const out=rayEnd(e.x,e.y-1,-a,0);
 shootRay(e.x,e.y,out.x,out.y,c,width*.79,'line',3,true,.3);
 if(!cast)return;
 touchRelics(e.x,e.y,out.x,out.y,cast);
 if(out.target)primaryHit(out.target,power*rune('bank'),-a,c,1,'ray',out.x,out.y,cast);
 pulse(e.x,e.y,27,c,12,'sea',a);
 flashGlyph('bank',60,e.x,e.y)
}
function fadeHeat(){
 if(hasRune('lure')&&B.beam?.target&&B.fc)B.heat={who:B.beam.target,units:B.fc,until:frame+9};
 B.beam=null;B.fc=0;B.pulseClock=0
}
function channel(p,rank,strength,cast){
 const {x,y,ang:a}=p;
 let end=rayEnd(x,y,a,rank);
 const pair=formOf()==='pair';
 let pairHits=0;
 if(pair){
  for(const o of forkOrigins(p)){
   const e=rayEnd(o.x,o.y,o.ang,0);
   if(e.target)pairHits++;
   if(o.s<0||!end.target)end=e;
   if(!cast)shootRay(o.x,o.y,e.x,e.y,o.s<0?'#90faff':'#ff91ee',3.6,'weave',2,true)
  }
 }
 const m=end.target;
 const same=m&&B.beam?.target===m;
 warmBeam(m);B.beam=end;
 B.pulseClock=same?(B.pulseClock||0)+1:0;
 const hot=B.fc/87,normal=strength*(.91+hot*.35);
 if(cast){
  strength=splitCast(p,cast,normal);
  if(cast.revision!==B.revision)return;
  if(!pair){
   touchRelics(x,y,end.x,end.y,cast);
   if(cast.form==='return'){
    const len=hypot(end.x-x,end.y-y),b=Math.atan2(end.y-y,end.x-x);
    const extra=m?min(m.r,16):0;
    queueSpell(7,{kind:'return',cast,x:end.x+cos(b)*extra,y:end.y+sin(b)*extra,a:b+PI,len:len+extra,power:normal*.2,c:'#70ffe8'})
   }
   leaveInk(cast,x,y,end.x,end.y,'#ff87ff')
  }
 }
 if(pair){
  if(cast){
   call('raycast',x,.65,10);
   if(m)beamSurge(m,normal*pairHits*.5,a,hot,cast,rank)
  }
  return
 }
 const count=[1,2,2,3][rank],width=3.15+hot*2.4;
 for(let i=0;i<count;i++){
  const phase=(i===1?-1:1)*(.79+sin(t*6)*.27);
  const h=count===1||i===2?0:(rank===3?59:rank===2?28:13)*phase;
  const originX=clamp(x-h*sin(a)-abs(h)*cos(a)*.43,12,W-12),originY=clamp(y+h*cos(a)-abs(h)*sin(a)*.43,25,FLOOR-12);
  const color=rank===0?'#ffe692':i===0?'#fd66eb':i===1?'#ffbd35':'#48e8ff';
  const style=i===2?'arc':i===0&&rank?'weave':'line';
  shootRay(originX,originY,end.x,end.y,color,width*(i===1?.72:1),style,2,!!h,i*PI);
  if(frame%2===i%2){
   const f=Math.random();
   spark(lerp(originX,end.x,f),lerp(originY,end.y,f),cos(a)*5+Math.random(),sin(a)*5-1,12,2.4,color,0,-.05)
  }
 }
 floorRay(end,a,'#80eaff',width,cast,strength);
 if(!cast)return;
 call('raycast',x,.65,10);
 if(m){
  primaryHit(m,strength,a,'#ff98e1',1.56,'ray',end.x,end.y,cast);
  if(cast.revision!==B.revision)return;
  beamSurge(m,cast.form==='fan'?strength:normal,a,hot,cast,rank)
 }else scatterLight(end.x,end.y,a+PI,'#ffd8af',4,4,1.2)
}
function beamSurge(m,strength,a,hot,cast,rank){
  if(rank===3&&B.pulseClock>=36){
   B.pulseClock-=36;
   shatterWave(m.x,m.y,135,strength/(.91+hot*.35)*2.2*4/cast.period,'#ffcb65',null);
   pulse(m.x,m.y,105,'#ffdb85',18,'shatter',a);call('prism',m.x,.86,17)
  }
  if(rank>=2){
   let from=m;
   const seen=new Set([m]);
   for(let i=0;i<(rank===2?1:3)&&cast.revision===B.revision;i++){
    let next=null,d=rank===2?221:283;
    for(const o of foes)if(liveTarget(o)&&!seen.has(o)){
     const distance=hypot(o.x-from.x,o.y-from.y);
     if(distance<d){d=distance;next=o}
    }
    if(!next)break;
    seen.add(next);
    const c=i%2?'#ce8eff':'#65e8ff';
    shootRay(from.x,from.y,next.x,next.y,c,2.2,'arc',6,true,i);
    hit(next,strength*(.41-i*.075),Math.atan2(next.y-from.y,next.x-from.x),c,1,'refract');
    from=next
   }
  }
}
function discharge(){
 const id=B.slot,p=tip(),hand=B.hands[id],{r,haste,dps,mana}=B.p;
 const held=(down||B.trigger>0)&&B.phase!=='lost';
 inputBeat(held);
 if(!held||hand.spent){fadeHeat();return}
 const period=(id===2?4:round([13,21][id]/haste))/(1+rune('quick'));
 let cast=null;
 if(hand.delay<=0){
  const cost=mana*[.185,.175,.215][id]*period/60*(B.beatUntil>frame?.5:1);
  if(hand.mp<cost){
   hand.spent=true;hand.pause=11;B.trigger=0;fadeHeat();
   if(B.load)finishLoad();flushEcho();
   sound.play('mana',.6);
   return
  }
  hand.mp-=cost;hand.pause=19;hand.delay+=period;hand.casts++;B.spent+=cost;
  hero.kick=id===2?1:4;
  cast=castToken(id,dps*period/60,cost,period);
  B.lastCast={id,a:p.ang};
  takeEcho(p,cast);tapPlank();
  if(cast.revision!==B.revision)return;
  if(id!==2){
   const power=splitCast(p,cast,cast.base*(id===0?1.08:1.17));
   if(power&&id===0)castStars(p,r,power,hand.casts,cast);
   if(power&&id===1)castWater(p,r,power,hand.casts,cast)
  }
 }
 if(id===2)channel(p,r,dps*period/60,cast)
}
function releaseMagic(){
 for(const q of B.arcShots){
  forget(q);
  scatterLight(q.x,q.y,q.angle,q.c,3,2.5,.9)
 }
 B.arcShots.length=0;B.trigger=0;
 B.listenMarks=[];B.flare={};B.brake=false;B.coyote=0;
 for(const m of foes){m.slowUntil=0;m.tag=-1}
 resetWeave()
}
function flyingMagic(){
 weaveStep();
 const n=B.arcShots.length;
 for(let i=0;i<n;i++){
  const q=B.arcShots[i];q.age++;
  if(q.revision!==B.revision){q.dead=true;forget(q);continue}
  if(q.back){
   const goal=q.road.pop();
   q.vx=goal.x-q.x;q.vy=goal.y-q.y;q.angle=Math.atan2(q.vy,q.vx)
  }else if(q.road)q.road.push({x:q.x,y:q.y});
  if(q.curveWidth)curvedShot(q);
  if(!q.plain&&q.kind==='star')bendStar(q);
  if(!q.plain&&q.kind==='tide')bendWater(q);
  if(q.cast&&!q.fixed&&!q.lured&&!q.bounced&&hasRune('lure')){
   const m=nearest(q.x,q.y,rune('lure'),q.tagged,true);
   if(m){
    const a=Math.atan2(m.y-q.y,m.x-q.x);
    if(cos(a-q.angle)>.72){
     steer(q,a,PI/12,q.speed);q.lured=true;
     flashGlyph('lure',69,m.x,m.y)
    }
   }
  }
  if(q.curve)steer(q,q.angle+q.curve,.13,q.speed);
  if(q.kind==='shard'&&q.lock&&liveTarget(q.lock))steer(q,Math.atan2(q.lock.y-q.y,q.lock.x-q.x),.21,q.speed);
  const x=q.x,y=q.y;
  // A new tide fans out from the ground, riding the surface without losing half its petals.
  if(!q.back&&y+q.vy>=FLOOR-1&&q.vy>0){
   if(q.water&&q.bloom&&q.age<=q.bloom+5){
    q.vy=-abs(q.vy)*.75;
    q.angle=Math.atan2(q.vy,q.vx);
    if(!q.lift){q.lift=true;q.bloom=q.age;pulse(q.x,FLOOR,24,q.c,13,'sea')}
   }else if(hasRune('bank')&&!q.bounced&&!q.child&&!q.tagged&&!q.back){
    q.bounced=true;q.vy=-q.vy;q.angle=-q.angle;q.power*=rune('bank');
    q.lock=null;q.axis=q.angle;q.past=true;q.curveWidth=0;q.plain=true;
    flashGlyph('bank',60,q.x,FLOOR-9)
    pulse(q.x,FLOOR,37,'#94ffff',14,'sea')
   }
  }
  if(q.y+q.vy>FLOOR&&q.kind==='star'&&q.rank>=2&&q.age<10&&q.aimY<FLOOR-28){
   q.vy=-.55*abs(q.vy);q.angle=Math.atan2(q.vy,q.vx)
  }
  let f=1,foe=null;
  const dd=q.vx*q.vx+q.vy*q.vy;
  for(const m of foes){
   if(!liveTarget(m)||m===q.passed||m===q.tagged&&q.age<=q.skip||q.quota?.get(m)>=2)continue;
   const dx=m.x-x,dy=m.y-y,r=m.r+q.width;
   if(abs(dx)>abs(q.vx)+r||abs(dy)>abs(q.vy)+r)continue;
   const u=(dx*q.vx+dy*q.vy)/dd;
   const h2=(dx-q.vx*u)**2+(dy-q.vy*u)**2;
   if(h2>=r*r)continue;
   const half=Math.sqrt((r*r-h2)/dd);
   if(u+half<0||u-half>f)continue;
   f=max(0,u-half);foe=m
  }
  q.x+=q.vx*f;q.y+=q.vy*f;sketch(q);
  if(q.cast){
   touchRelics(x,y,q.x,q.y,q.cast);
   if(q.cast.ink){
    if(!q.stroke)q.stroke={x,y};
    if(q.age%3===0||foe||q.y>FLOOR-1){
     leaveInk(q.cast,q.stroke.x,q.stroke.y,q.x,q.y,q.c);
     q.stroke=null
    }
   }
  }
  const dead=--q.life<=0||q.x<-12||q.x>W+12||q.y<-12||q.y>FLOOR+4;
  if(foe){
   if(q.quota)q.quota.set(foe,(q.quota.get(foe)||0)+1);
   if(q.cast)primaryHit(foe,q.power,q.angle,q.c,q.shred,q.kind,q.x,q.y,q.cast,q);
   else hit(foe,q.power,q.angle,q.c,q.shred,q.kind||'trace',q.x,q.y);
   if(q.revision!==B.revision){q.dead=true;forget(q);continue}
   if(q.kind==='star'&&q.offset!==undefined)starBreak(q,foe);
   if(q.water){
    pulse(q.x,q.y,24+q.rank*3,q.c,11,'sea',q.angle);
    if(q.rank===3&&q.offset!==undefined)shatterWave(q.x,q.y,79,q.power*.27,q.c,foe)
   }
   if(q.pierce>0){
    q.tagged=foe;q.skip=q.age+12;q.pierce--;q.power*=.72;
    q.x=x+q.vx;q.y=y+q.vy;q.lock=null;
    if(q.water)q.past=true
   }else q.dead=true
  }
  if(dead){
   q.dead=true;
   if(q.x>=-5&&q.y>=-5&&q.x<=W+5){scatterLight(q.x,min(q.y,FLOOR),q.angle+PI,q.c,5,3,1.1);pulse(q.x,min(q.y,FLOOR),17,q.c,9,'spark',q.angle)}
  }
  if(q.road&&!q.back&&(q.dead||hypot(q.x-q.homeX,q.y-q.homeY)>=q.turnAt)){
   turnTide(q);q.dead=true
  }
  if(q.dead){forget(q);continue}
  if(!B.lean||i%2===0){
   const d=Math.random(),w=q.width*(Math.random()-.5)*1.76;
   spark(lerp(x,q.x,d)+w,lerp(y,q.y,d)-w,q.vx*.054+w*.15,q.vy*.054-w*.15,14+round(d*9),1.4+2*d,q.c,i%4===0&&frame%5===0?2:0,.034)
  }
 }
 B.arcShots=B.arcShots.filter(q=>!q.dead)
}
function starBreak(q,m){
 if(q.rank===0||q.rank===3)shatterWave(q.x,q.y,q.rank===0?57:94,q.power*(q.rank===0?.2:.34),q.c,m);
 if(q.rank===0)return;
 const count=q.rank===1?2:1;
 for(let i=0;i<count;i++){
  const other=nearest(q.x,q.y,q.rank===3?249:126,m);
  const a=q.rank>=2&&other?Math.atan2(other.y-q.y,other.x-q.x):q.angle+(q.rank===1?(i===0?.57:-.57):1.4+q.offset*.63);
  launch(q.x,q.y,a,14,q.c,q.power*.38,{child:true,tagged:m,skip:30,life:15,width:2.33,span:6,kind:'shard',lock:q.rank===3?other:null})
 }
 if(q.rank===3&&q.offset===0){
  pulse(q.x,q.y,64,q.c,16,'ring',q.angle);
  sevenStars(q.x,q.y,q.angle)
 }
}
