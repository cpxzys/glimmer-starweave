// A room owns its drops and defence limits. Cooldowns and the revive belong to the run.
const ready=id=>!B.cool[id]||B.cool[id].end<=frame;
function delaySkill(id,ticks){B.cool[id]={end:frame+ticks,ticks}}
function flashGlyph(id,interval,x,y){
 if(B.flare[id]>frame-interval)return;
 signal(id,x,y)
}
function signal(id,x=hero.x,y=hero.y){
 B.proc[id]=(B.proc[id]||0)+1;
 if(B.flare[id]>frame-37)return;
 B.flare[id]=frame;
 const color=palette[lexicon[id].school];
 pulse(x,y,23,color,11,'cast');
 if(!B.lean&&B.noteAt<=frame){
  label(x,y-20,lexicon[id].name,color,.83);B.noteAt=frame+24
 }
}
function newRoomSkills(){
 B.proc={};B.flare={};B.noteAt=0;
 B.ashSaved=0;B.shellAbsorb=0;B.killedHere=0;B.bitterCount=0;
 B.unhurt=0;B.airy=0;B.summit=hero.y;B.dipping=false;B.brake=false;B.coyote=0;
 B.listenMarks=[];B.comboCount=0;B.revision=0;
 resetWeave()
}
function resetWeave(){
 B.shade=null;B.load=null;B.chargeArc=0;B.ink=[];B.tether=null;B.firstPin=null;
 B.spellQueue=[];B.sketches=[];B.primed={};B.heat=null;B.warm=null;
 B.after=null;B.lastCast=null;B.holding=false;B.wasDown=false;B.released=-1000;
 B.beatUntil=0;B.beam=null;B.fc=B.pulseClock=0;B.reverseTime=B.reverseReady=0;
 for(const m of foes){m.stamp=0;m.markAt=-90;m.cross=null;m.rime=0;m.rimeLast=-100;m.frostNext=false}
}
function changingHand(n){
 const old=B.slot;
 if(old===2&&gifted('warmth')&&B.beam?.target&&B.fc>0)
  B.warm={until:frame+84,who:B.beam.target,units:B.fc*.5};
 if(B.load)finishLoad();
 flushEcho();
 B.heat=null;B.pulseClock=0;
 if(B.phase!=='fight')return;
 if(hasRune('moon')&&B.lastCast&&ready('moon')&&B.lastCast.id===old){
  B.primed.moon={angle:B.lastCast.a,slot:n,since:B.castId,until:Infinity}
 }else delete B.primed.moon;
 if(hasRune('share')&&ready('share')){
  const a=B.hands[old],b=B.hands[n],mp=min(a.mp,B.p.mana-b.mp,B.p.mana*rune('share'));
  if(mp>.01){
   a.mp-=mp;b.mp+=mp;delaySkill('share',120);signal('share');
   pulse(hero.x,hero.y,49,'#72eaff',14,'sea')
  }
 }
}
function flyBy(){
 if(hasRune('surf')&&ready('surf')){
  B.primed.surf={until:frame+90,since:B.castId};delaySkill('surf',132);
  signal('surf')
 }
 if(gifted('reverse')){B.reverseReady=frame+90;B.reverseDir=cos(B.direction)}
}
function onDeck(p){
 if(!p)return;
 if(B.airy>=48&&gifted('swiftlet')&&ready('swiftlet')){
  B.fuel=min(B.p.wing,B.fuel+.1*B.p.wing);
  delaySkill('swiftlet',120);signal('swiftlet')
 }
 if(hero.y-B.summit>=140&&hasRune('step')&&ready('step')){
  B.primed.step={plank:p,x:hero.x,until:Infinity};delaySkill('step',120);signal('step')
 }
}
function traction(delta,input){
 return delta* (gifted('current')&&delta*input<0?.8:1)
}
function springStep(p,x,y,flying){
 if(gifted('fold')){
  if(y>.48&&!B.dipping&&!p.ground){
   B.brake=true;B.diveStart=frame;p.vy=max(p.vy,9);signal('fold')
  }
  if(y>.48&&frame-B.diveStart>8)B.brake=false;
  if(B.brake){
   if(flying)B.brake=false;
   else{B.dive=0;p.vy=max(p.vy,10)}
  }
 }
 B.dipping=y>.48;
 if(gifted('current')&&p.ground&&!x&&chapter!==2&&!B.blow)p.vx*=.76;
 if(gifted('footprint')&&B.coyote>frame&&flying){
  if(!p.ground){p.vy=min(p.vy,-1.36);signal('footprint')}
  B.coyote=0
 }
 if(B.reverseReady>frame&&flying&&(x*B.reverseDir<0||abs(B.reverseDir)<.25)){
  B.reverseReady=0;B.reverseTime=frame+24;signal('reverse')
 }
 if(B.reverseTime>frame&&flying)p.vy-=.295
}
function recoverMana(){
 const need=gifted('stream')&&B.hands[B.slot].mp<B.p.mana*.25;
 for(let i=0;i<3;i++){
  const w=B.hands[i],held=B.slot===i;
  if(w.delay>0)w.delay--;
  if(w.pause>0)w.pause--;
  else{
   const supply=B.p.recovery*(held?1:1.55)/60;
   const part=need&&!held?.15*supply:0;
   if(part){
    B.hands[B.slot].mp+=part;
    flashGlyph('stream',100)
   }
   w.mp=min(B.p.mana,w.mp+supply-part)
  }
  if(w.spent&&w.mp>=B.p.mana*.27)w.spent=false
 }
}
function receiveHit(n){
 if(gifted('shell')&&B.at-B.unhurt>=360&&B.shellAbsorb<B.p.life*.06){
  const saved=min(n,B.p.life*.03,B.p.life*.06-B.shellAbsorb);
  n-=saved;B.shellAbsorb+=saved;signal('shell');call('prism',hero.x,.72)
 }
 B.unhurt=B.at;
 if(n>=hero.hp&&gifted('ember')&&B.reviveAt!==chapter){
  const hand=B.hands[B.slot];hand.mp=0;hand.spent=true;hand.pause=19;
  B.reviveAt=chapter;signal('ember');
  pulse(hero.x,hero.y,99,'#ff9360',25,'ascend');call('relay',hero.x,1);
  return max(0,hero.hp-1)
 }
 return n
}
function bitterHeart(){
 if(gifted('bitter')&&hero.hp<B.p.life*.30&&B.bitterCount<2){
  hero.hp+=B.p.life*.03;B.bitterCount++;signal('bitter');call('chime',hero.x,.6)
 }
}
function shedLight(x,y){
 if(gifted('firefly'))B.heals.push({x,y,age:0})
}
function listenAhead(from,tag,ticks){
 if(!gifted('listen')||ticks<1||ticks>18||from.earTag===tag)return;
 from.earTag=tag;
 B.listenMarks.push({from,until:frame+ticks});
 signal('listen',from.x,from.y);call('chime',from.x,.46,16)
}
function inputBeat(held){
 if(held&&!B.holding){
  const w=B.hands[B.slot];
  if(gifted('cup')&&w.spent&&w.mp>=.20*B.p.mana){w.spent=false;signal('cup')}
  const gap=frame-B.released;
  if(gifted('tempo')&&gap>=15&&gap<=36&&ready('tempo')){
   B.beatUntil=frame+21;delaySkill('tempo',168);signal('tempo')
  }
 }
 if(!held&&B.holding){
  B.released=frame;
  if(B.load)finishLoad();
  B.shade=null;
  flushEcho()
 }
 B.holding=held
}
function warmBeam(m){
 const same=m&&B.beam?.target===m;
 const rise=1+rune('quick');
 if(same)B.fc=min(87,B.fc+rise);
 else{
  const heat=B.fc;
  if(B.beam?.target&&heat&&hasRune('lure'))B.heat={who:B.beam.target,units:heat,until:frame+9};
  B.fc=0;
  if(m){
   for(const k of ['warm','heat'])if(B[k]?.who===m&&B[k].until>=frame){
    B.fc=max(B.fc,B[k].units);B[k]=null;signal(k==='heat'?'lure':'warmth',m.x,m.y)
   }
   if(B.beam?.target&&heat&&hasRune('swift')&&ready('swift')){
    B.fc=max(B.fc,heat*rune('swift'));delaySkill('swift',60);signal('swift',m.x,m.y)
   }
  }
 }
}

