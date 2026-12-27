// World units and timers use the same fixed 60 Hz clock as the climb.
let B=null;
const RANK=['Ⅰ','Ⅱ','Ⅲ','Ⅳ'], BENCH=[1,12,21,32], FLOOR=749;
const INK=['#61fce2','#6fc0ff','#ff89dc','#ffdf79','#bd99ff','#b6ff72','#55eaff','#ff9656'];
const MAGIC=[
 {name:'星辰',color:3,forms:['光梭','双子星','流星群','星河倾泻'],
  text:['直射 · 星屑溅射','交织双星 · 碎星','扇形星雨 · 命中追迹','七色星群 · 追击星爆']},
 {name:'潮汐',color:6,forms:['空鸣珠','潮汐环','深海涡流','万潮归一'],
  text:['脉冲 · 穿透','三重回旋 · 再入','六瓣涡流 · 聚潮','八向绽放 · 追潮回响']},
 {name:'光束',color:2,forms:['光丝','双极射线','棱光射线','极昼'],
  text:['持续照射 · 熔甲','双光交织 · 灼烧','棱镜折射 · 分光','三色汇流 · 过载爆发']}
];
const lerp=(x,y,f)=>x+(y-x)*f;
function scaleAt(lv,a,b,c,d,e){
 const i=lv<=8?0:lv<=16?1:lv<=24?2:3,table=[a,b,c,d,e];
 return table[i]*(table[i+1]/table[i])**((lv-(i?i*8:1))/(i?8:7))
}
function powers(lv){
 const r=(lv-1)>>3;
 return {lv,r,dps:67*scaleAt(lv,1,1.6,2.7,4.6,8),life:round(scaleAt(lv,100,135,185,260,360)),
  mana:round(scaleAt(lv,108,130,155,190,230)),haste:1+.013*(lv-1),
  recovery:scaleAt(lv,18,22,27,34,42),wing:80+lv*2}
}
function threats(lv){
 return {lv,r:(lv-1)>>3,hp:scaleAt(lv,1,1.8,3.3,6,11),
  armor:scaleAt(lv,1,1.9,3.7,7,13),hit:scaleAt(lv,8,14,26,48,88),
  density:scaleAt(lv,6,12,24,48,96),velocity:3.5+lv*.073}
}
function createBattle(free,slot,power,enemy,boss){
 const p=powers(power);
 return {free,p,d:threats(enemy),level:enemy,slot,boss,gifts:[],talents:[],spare:[],mask:7,redraws:2,cool:{},reviveAt:-1,castId:0,phase:'wait',
  at:0,seed:90241,castSeed:0,broken:0,kills:0,chain:0,maxChain:0,
  chainTime:0,hitCount:0,total:0,played:0,fc:0,choice:[],heals:[],
  hands:MAGIC.map(()=>({mp:p.mana,delay:0,pause:0,casts:0,spent:false})),
  beam:null,arcShots:[],sparks:[],labels:[],ribbons:[],rays:[],
  bolts:[],hazards:[],rings:[],spawns:[],steps:[],wakes:[],
  trigger:0,impulse:0,recharge:0,dive:0,
  fuel:p.wing,dash:0,evade:0,flash:0,transition:0,kitAt:0,
  chargeArc:0,pool:0,number:0,id:0,lastNoise:{},tally:0,
  lastToast:0,toastDuration:0,modeHint:0,freeze:false,spent:0,rewardSeed:Math.floor(Math.random()*0xffffffff)}
}
function random(){
 B.seed=(Math.imul(B.seed,1664525)+1013904223)>>>0;
 return B.seed/4294967296
}
function seedFloat(a,b){return lerp(a,b,random())}
function choose(a){return a[floor(random()*a.length)]}
function freshKnight(){
 hero={x:W*.393,y:FLOOR-22,vx:0,vy:0,hp:B.p.life,safe:0,kick:0,ground:true,wet:0,thrust:0,land:0,lean:0};
 B.fuel=B.p.wing;B.evade=0;B.dash=0;B.flash=B.impulse=0;
 camX=camY=0;shake=damageTint=0;awake=false;
 aim.x=1040;aim.y=395;hovered=false
}
function adjustPower(lv,full){
 const old=B.p,p=B.p=powers(lv);
 for(const w of B.hands){
  w.mp=full?p.mana:min(p.mana,w.mp*p.mana/old.mana+.18*p.mana);
  if(full){w.pause=w.delay=0;w.spent=false}
 }
 hero.hp=full?p.life:min(p.life,Math.ceil(hero.hp*p.life/old.life)+Math.ceil(p.life*(lv%8===1||B.boss?1:.078)));
 B.fuel=full||B.boss?p.wing:min(p.wing,B.fuel+30);
 if(p.r!==old.r){
  pulse(hero.x,hero.y,145,INK[MAGIC[B.slot].color],28,'ascend');
  scatterLight(hero.x,hero.y,0,'#fff3a7',36,5.8,PI,1);
  call('relay',hero.x,.85,20)
 }
 refreshHUD()
}
function tip(){
 const x=hero.x,y=hero.y,ang=Math.atan2(aim.y-y,aim.x-x);
 return {x:clamp(x+24*cos(ang),1,W-1),y:min(FLOOR-1,y+24*sin(ang)),ang}
}
function chooseWand(n){
 if(B.slot===n||!onField())return;
 changingHand(n);
 B.slot=n;B.beam=null;B.fc=0;
 call('swap',hero.x,.9,5);
 pulse(hero.x,hero.y,44,INK[MAGIC[n].color],14,'cast');
 refreshHUD()
}
function dash(){
 if(B.evade||!onField())return;
 wakeBattle();
 const [x,y]=motion();
 const a=x||y?Math.atan2(y,x):tip().ang;
 B.brushed=false;B.dash=9;B.evade=74;B.direction=a;
 if(formOf()==='shade'){
  B.shade={x:hero.x,y:hero.y,until:frame+72};
  signal('shade')
 }
 hero.safe=max(hero.safe,13);B.fuel=min(B.p.wing,B.fuel+9);
 call('blade',hero.x,.64,14)
}
function motion(){
 const key=(a,b)=>+(keys.has(a)||keys.has(b));
 return [clamp(key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+joy.x,-1,1),
  clamp(key('KeyS','ArrowDown')-max(+keys.has('Space'),key('KeyW','ArrowUp'))+joy.y,-1,1)]
}
function knight(){
 const p=hero;
 const [x,y]=motion();
 if(p.safe)p.safe--;if(p.kick)p.kick--;
 if(B.evade)B.evade--;
 if(B.dive)B.dive--;
 if(B.flash)B.flash--;
 B.impulse*=.77;
 const oldY=p.y,stood=p.ground,deck=p.plank;
 if(!stood){B.airy++;B.summit=min(B.summit,p.y)}
 planetForces();
 if(B.dash){
  const wind=gifted('wind'),v=(11+B.dash*.9)*(wind?1.15:1);
  if(wind&&B.dash<=4&&(x||y)){
   const a=Math.atan2(y,x)-B.direction;
   B.direction+=clamp(Math.atan2(sin(a),cos(a)),-.14,.14)
  }
  p.vx=v*cos(B.direction);p.vy=v*sin(B.direction);B.dash--;
  B.wakes.push({x:p.x,y:p.y,ang:B.direction,age:0});
  if(wind&&B.dash===8)signal('wind');
  if(B.dash===0){p.vx*=.35;p.vy*=.32}
 }else{
  const flying=y<-.1&&B.fuel>0;
  if(flying)B.fuel=max(0,B.fuel-1);
  else B.fuel=min(B.p.wing,B.fuel+(p.ground?3.1:.43));
  if(y>.48)B.dive=10;
  springStep(p,x,y,flying);
  drive(p,x,flying,y>.28,p.wet,p.ground?(chapter===2?ICE:1):0);
  if(flying&&frame%2===0)spark(p.x+(Math.random()-.5)*17,p.y+18,-p.vx*.2,2.2+Math.random(),17,2.3,'#85fcff',0,.024)
 }
 p.x=clamp(p.x+p.vx,24,W-24);p.y=clamp(p.y+p.vy,100,FLOOR-22);
 if(p.x===24||p.x===W-24)p.vx=0;
 if(p.y===100)p.vy=max(0,p.vy);
 p.ground=false;p.plank=null;
 if(!B.dive&&p.vy>=0)for(const plank of B.steps){
  const [l,h,w,shape]=plank;
  if(p.x<l-7||p.x>l+w+7||oldY+22>h+1||p.y+22<h)continue;
  p.y=h-22;
  if(!stood&&B.phase==='fight')onDeck(plank);
  B.brake=false;
  if(shape==='cap'&&B.phase==='fight'){
   p.vy=-11.35;B.fuel=min(B.p.wing,B.fuel+31);
   pulse(p.x,h,48,'#95ffac',16,'sea');call('chime',p.x,.68,12)
  }else{p.ground=true;p.plank=plank}
  break
 }
 if(p.y>=FLOOR-22)p.ground=true;
 if(deck&&stood&&!p.ground&&p.vy>=0&&!B.dive&&!B.dash&&!deck.off&&gifted('footprint'))B.coyote=frame+7;
 if(p.ground){
  B.brake=false;B.airy=0;B.summit=p.y;
  if(p.vy>4)scatterLight(p.x,p.y+21,-PI/2,'#c6fafe',8,2.7,1.5);
  p.vy=0
 }

 recoverMana();
 if(B.chainTime&&!--B.chainTime)B.chain=0
}
function wound(x,y,k,by){
 if(hero.safe||B.phase!=='fight'||hero.hp<=0||B.crown)return;
 const n=receiveHit(round(B.d.hit*k));
 hero.hp=max(0,hero.hp-n);hero.safe=46;
 hero.vx=hero.x<x?-3.8:3.8;hero.vy=-2;
 B.flash=20;B.impulse=4;B.chain=B.chainTime=0;
 scatterLight(hero.x,hero.y,Math.atan2(hero.y-y,hero.x-x),'#ff594f',17,5,1.5,1);
 label(hero.x,hero.y-20,'−'+Math.ceil(n),'#ff9989',1.22);
 sound.play('hurt',.9);
 if(!hero.hp){B.cause=by;B.phase='lost';release();B.transition=36;call('quarry',hero.x,.9,12)}
}
function call(id,x,amp=.72,gap=6){
 if(B.lastNoise[id]>frame)return;
 B.lastNoise[id]=frame+gap;foley(id,x,0,amp)
}
function cleanse(){
 for(const k of ['arcShots','sparks','labels','heals','ribbons','rays','bolts','hazards','rings','spawns','wakes'])B[k].length=0;
 B.beam=null;B.trigger=B.fc=B.impulse=0
}
