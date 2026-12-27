let recover,heldAim,oldLevel;
const meters=Array.from(document.querySelectorAll('.tMeter'));
const onField=()=>B&&!B.freeze&&(B.phase==='wait'||B.phase==='fight'||B.phase==='clear');
function iconGem(id){
 const bit=buffer(24,24),s=bit.getContext('2d');
 const col=INK[MAGIC[id].color];
 const put=(x,y,c,w=1,h=1)=>{s.fillStyle=c;s.fillRect(round(x),round(y),w,h)};
 const jewel=(x,y,c)=>{
  put(x-1,y-4,c,3,9);put(x-4,y-1,c,9,3);
  put(x-2,y-2,c,5,5);
  put(x,y-3,'#fffeec',1,7);put(x-2,y,'#ffffe6',5,1)
 };
 {
  for(let i=0;i<12;i++){
   put(2+i,19-i,'#593454',3,3);put(3+i,19-i,'#d5844d',2,2);
   put(3+i,19-i,i%4?'#ffd983':'#fff6c3')
  }
  put(2,20,col,2,2);
  if(id===0){
   for(let i=0;i<5;i++){put(8+i,7+i,'#efb069',1,3);put(13+i,12+i,'#efb069',2,2)}
   put(11,4,'#fff4d6');put(20,12,col,2,2);jewel(16,7,col)
  }else if(id===1){
   for(let i=0;i<18;i++){
    const f=i*.27+.4;
    put(15+6*cos(f),7+6*sin(f),i>9?'#69efff':'#6085fe',2,2)
   }
   put(14,5,col,4,5);put(15,4,'#e5ffff',2,4);put(18,10,'#daffff',2,1);put(20,2,col,2,2)
  }else{
   for(let i=0;i<8;i++){
    put(11+i,11-i,col,2,2);put(9+i,11-i*1.33,'#88edff');put(12+i*1.28,14-i,'#ffce77')
   }
   put(16,5,'#fff6fe',2,3);put(10,12,'#fffabc',3,2)
  }
 }
 return bit
}
function toast(head,body='',n=95){
 B.lastToast=frame;B.toastDuration=n;
 $('tToast').innerHTML=head+(body?'<small>'+body+'</small>':'')
}
function setFlag(list,selected){
 Array.from($(list).children).forEach((el,i)=>el.setAttribute('aria-pressed',String(selected===i)))
}
function refreshHUD(){
 const {p,d,slot,level,boss,free}=B,s=MAGIC[slot];
 $('tName').textContent=RANK[p.r]+'  '+s.forms[p.r];
 $('tName').style.color=INK[s.color];
 $('tDesc').textContent=formOf()?lexicon[formOf()].name+' · '+s.name+'杖':s.text[p.r];
 $('tRoute').textContent=(B.endless?'无尽试法':free?'试法 '+B.room.level:'第 '+level+' / 32 层')+'　·　'+B.room.name;
 $('tWaves').innerHTML=Array.from({length:8},(_,i)=>'<i class="'+(i<((d.lv-1)%8)+1?'lit':'')+'"></i>').join('');
 $('tRelics').replaceChildren();
 for(const id of B.gifts.concat(B.talents)){
  const el=document.createElement('span');
  el.dataset.glyph=id;el.style.color=palette[lexicon[id].school];
  el.textContent=lexicon[id].name;
  if(isForm(id)&&!formOf())el.className='sleeping';
  $('tRelics').append(el)
 }
 $('tMode').textContent='法杖 Lv.'+p.lv+'　'+(free?(boss?'首领':'敌潮')+' Lv.'+d.lv+'　'+(p.lv===d.lv?'同级':p.lv>d.lv?'压级':'越级'):'符文 '+B.gifts.length+'/4　天赋 '+B.talents.length+'/2');
 $('tMode').style.color=free&&p.lv!==d.lv?'#ffb378':'';
 $('tOptions').hidden=!free;
 $('tBook').hidden=free;
 $('tBook').textContent=canSwap()?'整备 E':'法印 E';
 $('tSignals').hidden=free;
 $('tSignals').innerHTML='<b>1 2 3</b> 换杖　　 <b>W A S D</b> 飞行　　 <b>Shift</b> 闪身　　 <b>按住左键</b> 施法';
 $('tBoss').setAttribute('aria-pressed',String(boss));
 setFlag('tSpells',slot);setFlag('tRanks',p.r);setFlag('tBands',d.r);
 $('tSound').innerHTML=icon(enabled?'sound':'mute');
 for(let i=0;i<MAGIC.length;i++){
  const w=MAGIC[i];
  $('tSpells').children[i].title=w.name+'　'+w.forms[p.r]+'　'+w.text[p.r]
 }
 hudTick()
}
function setText(el,txt){if(el.textContent!==txt)el.textContent=txt}
function hudTick(){
 const h=B.hands[B.slot];
 for(const el of $('tRelics').children){
  const id=el.dataset.glyph,primed=B.primed[id]?.until>=frame;
  const timer=B.cool[id],cooling=timer?.end>frame;
  el.classList.toggle('primed',primed);
  el.classList.toggle('fired',!el.classList.contains('sleeping')&&B.flare[id]>frame-30);
  el.classList.toggle('faded',!primed&&(cooling||id==='ember'&&B.reviveAt===chapter));
  if(cooling&&frame%3===0)el.style.setProperty('--fill',1-(timer.end-frame)/timer.ticks)
 }
 const ratios=[hero.hp/B.p.life,h.mp/B.p.mana,B.fuel/B.p.wing];
 for(let i=0;i<3;i++){
  const w=ratios[i];
  const el=meters[i];el.children[1].firstChild.style.transform='scaleX('+w.toFixed(3)+')';
  setText(el.lastElementChild,i===1?String(floor(h.mp)):Math.ceil(w*100)+'%');
  el.lastElementChild.style.color=w<.24?'#ff856a':''
 }
 for(let i=0;i<3;i++){
  const btn=$('tSpells').children[i],w=B.hands[i];
  btn.lastElementChild.style.transform='scaleX('+(w.mp/B.p.mana).toFixed(3)+')';
  btn.style.opacity=w.spent?'.52':'1'
 }
 const boss=foes.find(m=>m.role===3&&m.hp>0);
 const n=foes.length+B.spawns.length;
 setText($('tEnemy'),boss?boss.name+' '+RANK[boss.phase-1]+'　·　'+(boss.veil?'蓄势':boss.exposed?'撞晕':boss.wards?.length?'击碎'+['','潮珠','冰晶','日核'][boss.zone]+' × '+boss.wards.length:boss.armor?'绕盾破甲':boss.broken?(boss.disarmed?'日核失衡 ':'破绽 ')+Math.ceil(boss.broken/60)+'s':'狂暴'):B.endless?'击破 '+B.kills+'　·　场上 '+foes.length:'击破 '+B.stepKills+' / '+B.number+'　·　剩余 '+n);
 const combo=$('tStreak');
 if(B.chain>=2){
  if(combo.dataset.qty!=B.chain){
   combo.dataset.qty=B.chain;combo.innerHTML=B.chain+' <span>连破</span>'
  }
  combo.style.opacity=min(1,B.chainTime/30)
 }else combo.style.opacity=0;
 const msg=$('tPickup');
 const empty=h.spent?'魔力见底　·　<b>换杖</b> 继续施法':'';
 const line=B.phase==='wait'?(B.free?B.room.tip+'　·　<b>E</b> 自由配装':B.boss?B.room.tip+(canSwap()?'　·　<b>E</b> 调换备用':'')+'　·　施法开战':touch?'左侧摇杆移动　·　按住右侧目标施法':'按住左键施法　 ·　 <b>W</b> 飞起　 ·　 <b>S</b> 穿过平台　 ·　 击破本层敌群'):empty;
 if(line!==B.modeHint){B.modeHint=line;msg.hidden=!line;msg.innerHTML=line}
 const left=B.toastDuration-frame+B.lastToast;
 const overlap=hero.y<229&&abs(hero.x-W*.5)<246;
 $('tToast').style.opacity=clamp(left/14,0,1)*(overlap?.2:1)
}
function btn(text,fn,host='tButtons'){
 const el=document.createElement('button');el.textContent=text;
 el.onclick=()=>{el.blur();sound.unlock();sound.play('click',.53);fn()};
 $(host).append(el);return el
}
function dialog(mode,brow,title,lead){
 B.freeze=mode;B.beam=null;B.trigger=0;release();
 $('tPanel').dataset.mode=mode;
 $('tBrow').textContent=brow;$('tTitle').textContent=title;$('tLead').textContent=lead;
 $('tInfo').replaceChildren();$('tButtons').replaceChildren();$('tDialog').hidden=false
}
function resume(){
 document.activeElement.blur();B.freeze=false;$('tDialog').hidden=true;
 B.book=null;
 acc=0;last=performance.now();B.trigger=0;B.fc=0;release()
}
function home(){
 resume();
 B=null;recover();chapter=oldLevel;
 Object.assign(aim,heldAim);hovered=false;pilot.hall=true;pilot.started=false;
 $('game').classList.remove('tidal');$('game').classList.add('atHall');$('tideHUD').hidden=true;
 $('scoreToggle').innerHTML=icon(enabled?'sound':'mute');chooseJourney(pilot.start);scoreMix()
}
function pause(){
 if(!B||B.freeze||B.phase==='lost'||B.phase==='won')return;
 dialog('pause',realmCatalog[chapter].name+'　·　'+(B.endless?'无尽试法':'第 '+B.room.level+' 层')+'　·　'+B.room.name,'潮声暂歇',B.room.tip);
 const tips=[
  ['法杖 Lv.'+B.p.lv,'强度 ×'+(B.p.dps/67).toFixed(2)+'　生命上限 '+B.p.life+'　魔力上限 '+B.p.mana],
  ['移动','A / D 移动，W 飞行，S 下穿。Shift 闪身穿过飞弹可回生命和魔力。'],
  ['施法','按住左键瞄准，数字 1、2、3 或滚轮换杖。闲置法杖回魔更快。'],
  ['破甲','绕过蓝盾打侧背。击碎精英护甲能切断蓝线、消除附近飞弹并重置闪身。'],
  B.free?['自由试法','G 选层，Q 同阶，F 调整敌阶。B 切换首领，E 自由搭配，R 重置。']:
  ['成长','每层升级，每八层进阶。E 查法印，首领战前可调换备用符文。']
 ];
 if(B.gifts.length||B.talents.length)tips.push(['法印',kitNames(B.gifts.concat(B.talents))+'<br>金色底线表示已蓄好，短线增长表示冷却中。']);
 $('tInfo').innerHTML='<dl>'+tips.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>';
 btn('继续战斗',resume);btn(B.free?'自由配装':'查看法印',testKit);if(B.free)btn('选择层数',floorMenu);btn(B.free?'三十二层':'自由试法',()=>start(!B.free));btn('返回标题',home)
}
function summary(won){
 dialog('end','万象法潮　·　'+(B.free?'自由试法':'第 '+B.level+' 层'),won?(B.free?B.boss?'首领击破':'本层肃清':'四境潮平'):'你已陨落',
  won?(B.free?'试试其他法杖，或挑战更高强度的敌潮。':'第三十二层的余光，落入了你的法杖。'):'最后一击来自'+B.cause+'。');
 const entries=[['击破',B.kills],['最长连破',B.maxChain],['破甲',B.broken],['战斗时间',clockText(B.played)]];
 $('tInfo').innerHTML=entries.map(([k,v])=>'<div class="tResult"><b>'+v+'</b>'+k+'</div>').join('');
 btn(won?'再来一局':'重新开始',()=>B.free?again():start(false));if(B.free)btn('选择层数',floorMenu);btn(B.free?'从第一层开始':'自由试法',()=>start(!B.free));btn('返回标题',home)
}
function clockText(ticks){return floor(ticks/3600)+'′ '+String(floor(ticks/60)%60).padStart(2,'0')+'″'}
function wakeBattle(){
 if(B.phase!=='wait')return;
 awake=true;B.phase='fight';
 $('tBook').textContent='法印 E';B.toastDuration=0;
 if(B.boss)toast(species[chief(chapter)][0],B.room.tip,112);
 else if(!B.free)toast(B.room.name,B.room.tip,148);
 last=performance.now();acc=0
}
function restart(free,slot,power,enemy,boss,gifts=[],single=false,talents=[],mask=7){
 if(free&&gifts===B?.gifts){talents=B.talents;mask=B.mask}
 resumeIfNeeded();
 B=createBattle(free,slot,power,enemy,boss);B.gifts=gifts.slice();B.talents=talents.slice();B.mask=mask;
 B.single=single;B.endless=free&&!boss&&!single;
 frame=t=acc=0;last=performance.now();foes=[];
 freshKnight();beginRound(true);
 tideDraw();scoreMix()
}
function resumeIfNeeded(){
 if(B?.freeze)resume();else release()
}
function start(free){restart(free,0,free?32:1,free?32:1,false)}
function again(){restart(true,B.slot,B.p.lv,B.level,B.boss,B.gifts,B.single)}
function enter(free){
 if(!pilot.ready||B)return;
 document.activeElement.blur();sound.unlock();release();heldAim={...aim};oldLevel=chapter;recover=stash();
 pilot.hall=false;pilot.started=true;
 $('game').classList.remove('atHall');$('game').classList.add('tidal');$('tideHUD').hidden=false;
 start(free)
}
function nextWave(){
 B.level++;cleanse();foes=[];
 B.dash=0;B.evade=0;B.flash=0;B.dive=0;
 beginRound()
}
function clearStep(){
 B.phase='clear';B.transition=B.boss?132:64;
 B.bolts=[];B.hazards=[];
 if(B.boss){call('relay',hero.x,.87,21);toast('首领击破','第 '+B.level+' 层　·　'+realmCatalog[chapter].name,105)}
 else toast('第 '+B.level+' 层　·　肃清','三杖升级　·　强度 +'+round(100*(powers(B.level+1).dps/B.p.dps-1))+'%　·　生命上限 +'+(powers(B.level+1).life-B.p.life),52)
}
function tick(){
 frame++;t=frame/60;
 if(B.phase==='wait'){lightStep();if(abs(joy.x)+abs(joy.y)>.12)wakeBattle();return}
 lightStep();
 if(B.phase==='lost'||B.phase==='won'){
  B.impulse*=.77;
  if(B.flash)B.flash--;
  if(--B.transition<=0)summary(B.phase==='won');
  return
 }
 if(B.phase==='fight'){
  B.at++;B.played++;tileMotion();fieldClock();roomNoise();
  if(B.listenMarks.length)B.listenMarks=B.listenMarks.filter(m=>m.until>=frame);
  if(B.phase==='lost'){releaseMagic();return}
 }
 knight();
 if(B.phase==='lost'){releaseMagic();return}
 pickLights();
 if(B.phase==='fight'){
  spawnStep();discharge();
  if(B.trigger)B.trigger--;
  flyingMagic();squadStep();
  if(B.phase==='fight'&&foes.length){areaStep();dangerStep()}
  if(B.phase==='lost'){
   releaseMagic();B.bolts=[];B.hazards=[];
   return
  }
  if(!foes.length&&!B.spawns.length){
   releaseMagic();B.areas=[];B.hazards=[];B.bolts=[];B.blow=0;
   for(const d of B.devices){d.armed=false;d.cy=d.y}
   if(B.single||B.boss&&(B.free||B.level===32)){
    B.phase='won';B.transition=B.boss?126:75;release();B.trigger=0;call('relay',hero.x,1,7);
    toast(B.boss?'首领击破':'本层肃清','',B.boss?95:58)
   }else clearStep()
  }
 }else{
  if(!--B.transition){
   if(milestones.includes(B.level))award();else nextWave()
  }
 }
}
function loop(){
 if(B.freeze||document.hidden){
  acc=0;
  if(B.book&&!document.hidden)previewStep();
  return
 }
 while(acc>=1000/60&&!B.freeze){tick();acc-=1000/60}
 drawPhase=max(0,acc*60/1000);
 if(frame%45===0)B.lean=framePeriod>21.7;
 tideDraw()
}
function trialLevel(i,boss){return boss?(i+1)*8:BENCH[i]}
function tryRank(i){
 if(!B.free||!onField())return;
 const lv=trialLevel(i,B.boss);
 if(lv===B.level&&lv===B.p.lv&&!B.single)return;
 restart(true,B.slot,lv,lv,B.boss,B.gifts)
}
function tryThreat(i){
 if(!B.free||!onField())return;
 restart(true,B.slot,B.p.lv,trialLevel(i,B.boss),B.boss,B.gifts)
}
function toggleChief(){
 if(!B.free||!onField())return;
 const boss=!B.boss;
 restart(true,B.slot,trialLevel(B.p.r,boss),trialLevel(B.d.r,boss),boss,B.gifts)
}
function floorMenu(){
 if(!B.free)return;
 const back=B.freeze==='end'?()=>summary(B.phase==='won'):B.freeze==='pause'?()=>{resume();pause()}:resume;
 dialog('floors','万象法潮　·　自由试法','选择层数','按主线的等级、敌人和波次试战一层，保留法杖、符文和天赋。');
 $('tInfo').innerHTML='<div id="tFloorsGrid"></div>';
 for(const room of ROOM){
  const {level:lv,name,tip}=room,z=(lv-1)>>3,boss=lv%8===0;
  if(lv%8===1){
   const title=document.createElement('strong');
   title.textContent=realmCatalog[z].name;
   title.style.color=roomTints[z][0];
   $('tFloorsGrid').append(title)
  }
  const el=btn('',()=>restart(true,B.slot,lv,lv,boss,B.gifts,true),'tFloorsGrid');
  el.innerHTML='<i>'+String(lv).padStart(2,'0')+'</i><b>'+name+'</b>';
  el.title=species[room.roster[0]][0]+'　·　'+tip;
  el.style.setProperty('--region',roomTints[z][0]);
  if(boss)el.className='tKeeper';
  el.setAttribute('aria-current',String(B.room===room));
  el.onfocus=el.onpointerenter=()=>{$('tLead').textContent=el.title}
 }
 btn('返回',back)
}
function key(e){
 if(e.metaKey||e.ctrlKey||e.altKey||e.code==='Tab')return;
 const k=e.code;
 if(B.freeze){
  if(B.free&&k==='KeyG'&&!e.repeat&&['end','pause'].includes(B.freeze)){floorMenu();return}
  if(B.freeze==='floors'&&(k==='Escape'||k==='KeyG')&&!e.repeat){$('tButtons').firstChild.click();return}
  if(B.book){bookKey(e);return}
  if(B.freeze==='pause'&&k==='KeyE'&&!e.repeat){testKit();return}
  if(B.freeze==='pause'&&k==='Escape'&&!e.repeat)resume();
  return
 }
 e.preventDefault();
 if(e.repeat||!onField())return;
 sound.unlock();
 if(k==='Escape'||k==='KeyP'){pause();return}
 if(['KeyW','KeyS','KeyA','KeyD','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k)){
  keys.add(k);wakeBattle();return
 }
 if(k==='ShiftLeft'||k==='ShiftRight')dash();
 if(k==='Digit1'||k==='Digit2'||k==='Digit3')chooseWand(+k[5]-1);
 if(k==='KeyE'){testKit();return}
 if(!B.free)return;
 if(k==='KeyG')floorMenu();
 if(k==='KeyQ')tryRank((B.p.r+1)%4);
 if(k==='KeyF')tryThreat((B.d.r+1)%4);
 if(k==='KeyR')again();
 if(k==='KeyB')toggleChief()
}
function wheel(e){
 e.preventDefault();
 if(!onField()||performance.now()-pilot.scroll<154)return;
 pilot.scroll=performance.now();chooseWand((B.slot+(e.deltaY>0?1:2))%3)
}
function touchTarget(e){
 if(!onField()||e.button!==0)return;
 pointer=e.pointerId;canvas.setPointerCapture(pointer);point(e);
 down=true;B.trigger=1;wakeBattle()
}
function attach(){
 $('tideStart').disabled=$('tideFree').disabled=false;
 $('tideStart').onclick=()=>enter(false);$('tideFree').onclick=()=>enter(true);
 $('tPause').onclick=()=>{pause();$('tPause').blur()};
 $('tSound').onclick=()=>{$('audio').click();$('tSound').innerHTML=icon(enabled?'sound':'mute');$('tSound').blur()};
 $('tFloors').onclick=()=>{if(onField())floorMenu()};
 $('tBoss').onclick=toggleChief;
 $('tBook').onclick=$('tRunes').onclick=testKit;
 $('tRepeat').onclick=()=>{if(onField())again()};
 for(let i=0;i<3;i++){
  const el=btn('',()=>chooseWand(i),'tSpells');el.className='tHand';
  el.setAttribute('aria-label',MAGIC[i].name+'法杖');
  el.innerHTML='<span>'+(i+1)+'</span>';el.append(iconGem(i),document.createElement('i'));
  meters[i].firstElementChild.innerHTML=rackIcon(['health','magicPower','flight'][i])
 }
 for(let j=0;j<4;j++){
  btn(RANK[j],()=>tryRank(j),'tRanks').title='双方同步至 '+RANK[j]+' 阶';
  btn(RANK[j],()=>tryThreat(j),'tBands').title='只调整敌人至 '+RANK[j]+' 阶'
 }
 window.addEventListener('blur',()=>{if(B&&B.phase!=='wait')pause()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&B&&B.phase!=='wait')pause()})
}
return {attach,enter,key,wheel,point:touchTarget,dash,loop,tip,get live(){return !!B},get quiet(){return !!B?.freeze},
 get resolution(){return B.phase==='won'||B.boss&&B.phase==='clear'},
 get climb(){return (B.room.level-1)%8},
 get fury(){return B.fury||1},
 song(music,late,end){
  if(this.resolution)return end;
  if(B.boss&&B.phase!=='wait')return 'duel'+chapter;
  return this.climb>=3?late:music
 }};

