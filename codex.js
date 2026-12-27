const atelierKey='starweave.loadouts.1';
const panelHints=['最多携带一枚塑形。点选其他塑形可直接替换。','触发最多两枚。追击伤害不会再次触发符文。','调律可自由组合，也可以只装四枚调律。','任选两种被动，带 ◆ 的生存天赋至多一项。','点选载入整套，再到其他分类自由改动。'];
const specificHints={
 storm:'积满 1.1 秒直击量，间隔至少 0.8 秒，不折返。',echo:'每次施法只回响一次，多发共享威力。',hunt:'蓄满 0.9 秒直击量引爆，脱靶后需重新累积。',
 moon:'冷却 2.4 秒。空切法杖不会发出月刃。',shear:'冷却 1.8 秒。两道光必须来自不同次施法。',thread:'冷却 1.8 秒。同时只会留下一条连线。',surf:'冷却 2.2 秒。闪身穿过多枚弹只获得一次。',step:'冷却 2 秒。横浪在平台断口消散。',kindle:'冷却 2.5 秒，保留 2 秒。每个机关只借一次。',page:'冷却 2 秒。最多命中三体，伤害均分。',frost:'每个敌人冷却 3 秒，减速持续 0.55 秒。',share:'冷却 2 秒。连续切换不会产生额外魔力。',lure:'侧翼、回程与天坠保留手动瞄准。',quick:'单发威力和耗魔等比降低，持续总量不变。',dawn:'只增强削甲，碎片不会连锁引爆护甲。',rift:'本身能够穿透时，沿用原有穿透次数。',ember:'每八层为一境，换装不会恢复次数。'
};
function testKit(){
 const from=B.freeze;
 if(!onField()&&from!=='pause')return;
 const mode=B.free?'trialKit':canSwap()?'exchange':'viewKit';
 openBook(mode,from)
}
function openBook(mode,from=false){
 const trial=mode==='trialKit',reward=mode==='rune',swap=mode==='exchange';
 const passive=reward&&[8,16,24].includes(B.level),optional=reward&&B.level>=24;
 const title=trial?'自由配装':swap?'战前整备':!reward?'随身法印':(optional?'改选':'择取')+(passive?'天赋':'符文');
 const sub=trial?'全部开放　·　四枚符文，两项被动':swap?'最多交换两枚符文，开战后锁定':reward?optional?'等价替换，保留当前搭配也能继续':passive?'本局持续生效':'三杖共享　·　每八层进阶':'三把法杖共享当前搭配';
 dialog(mode,trial?'自由试法　/　杖阶 '+RANK[B.p.r]:'第 '+B.level+' 层　/　'+(B.boss?species[chief(chapter)][0]:B.room.name),title,sub);
 const book=B.book={mode,trial,from,reward,passive,optional,swap,view:mode==='viewKit',kit:kitOf(B),spare:B.spare.slice(),page:0,
  focus:null,switches:0,rank:(reward?min(31,B.level):B.p.lv-1)>>3,hint:'',armed:null};
 if(trial)book.custom=readLoadouts();
 if(reward)book.focus=B.choice[0];
 else if(!trial)book.focus=B.gifts[0]||B.talents[0]||'shade';
 else if(B.gifts.length){book.focus=B.gifts[0];book.page=lexicon[book.focus].school}
 $('tInfo').innerHTML='<div id="kitBody"><div id="kitLeft"><div id="kitTabs"></div><div id="kitGrid"></div><div id="kitNote" role="status"></div><div id="kitRack"></div></div><aside id="kitRight"><div id="kitWands"></div><div id="kitArt"></div><div id="kitDetail"></div><div id="kitMask"></div></aside></div>';
 book.screen=buffer(364,138);book.screen.setAttribute('aria-hidden','true');$('kitArt').append(book.screen);
 if(trial){
  btn('应用并继续  E',commitKit);
  btn('全部卸下',()=>{book.kit={gifts:[],talents:[],mask:7,slot:book.kit.slot};book.armed=null;drawBook('已清空，应用后生效')});
  btn('取消',closeBook)
 }else if(reward){
  btn('确认并继续',take);
  btn('重抽',redraw);
  if(optional)btn('保留原搭配',skipChoice)
 }else{
  btn(book.view?'返回  E':'确认整备  E',commitKit);
  if(swap)btn('取消',closeBook)
 }
 drawBook()
}
function closeBook(){
 const from=B.book.from;
 resume();
 if(from==='pause')pause()
}
function readLoadouts(){
 const empty=[null,null,null];
 try{
  const all=JSON.parse(localStorage.getItem(atelierKey));
  if(!Array.isArray(all)||all.length!==3)return empty;
  return all.map(k=>k&&k.gifts.every(v=>runeList.includes(v))&&k.talents.every(v=>talentList.includes(v))&&fitKit(k.gifts)&&fitTalents(k.talents)&&[0,1,2].includes(k.slot)&&Number.isInteger(k.mask)&&k.mask>=0&&k.mask<8?k:null)
 }catch{return empty}
}
function saveLoadout(i){
 const b=B.book;
 if(b.custom[i]&&b.confirm!==i){
  b.confirm=i;setBookHint('再次点「保存」会替换自选 '+(i+1));return
 }
 b.confirm=null;b.custom[i]=kitOf(b.kit);
 try{localStorage.setItem(atelierKey,JSON.stringify(b.custom))}
 catch{drawBook('此浏览器已禁用本地保存，本次配装仍可应用。');return}
 drawBook('已保存到本机 · 自选 '+(i+1))
}
function setBookHint(s){
 $('kitNote').textContent=s
}
function study(id){
 const b=B.book,k=lexicon[id];
 b.focus=id;b.start=performance.now();b.seal=badge(id);
 const d=$('kitDetail');
 d.style.setProperty('--hue',glyphColor(id));
 const category=k.protect?'◆ 生存':k.school===3?traits[floor(k.n/4)]:schools[k.school];
 const intro=b.view&&!b.kit.gifts.length?'效果示例':k.school===0?k.stats[b.kit.slot]:k.school===3?'被动天赋':'杖阶 '+RANK[b.rank];
 d.innerHTML='<div class="kitCaption"><strong>'+k.name+'</strong><span>'+category+'　·　'+intro+'</span></div><p>'+k.text+'</p><b>'+valueLine(id,b.rank)+'</b><small>'+(specificHints[id]||'')+'</small>';
 d.firstChild.prepend(b.seal);previewStep(true)
}
function attachInspect(el,id){
 el.onpointerenter=e=>{if(e.pointerType!=='touch')study(id)};
 el.onfocus=()=>study(id)
}
function glyphButton(id,host,fn,style=''){
 const meta=lexicon[id];
 const el=btn('',()=>{study(id);fn(id)},host);
 el.className=style;el.style.setProperty('--hue',glyphColor(id));
 el.dataset.id=id;el.setAttribute('aria-label',meta.name);
 const tag=meta.protect?'◆ ':'';
 el.append(badge(id));el.insertAdjacentHTML('beforeend','<b>'+tag+meta.name+'</b>');
 attachInspect(el,id);return el
}
function markGlyph(el,active){el.setAttribute('aria-pressed',String(active))}
function drawBook(hint=''){
 const b=B.book,k=b.kit;
 for(const id of ['kitTabs','kitGrid','kitWands','kitRack','kitMask'])$(id).replaceChildren();
 $('kitGrid').dataset.page=b.page;
 if(b.trial)trialGrid();
 else if(b.reward)draftGrid();
 else swapGrid();
 for(let i=0;i<3;i++){
  const el=btn(MAGIC[i].name,()=>{k.slot=i;drawBook()},'kitWands');
  el.prepend(iconGem(i));markGlyph(el,k.slot===i)
 }
 const mask=$('kitMask');
 mask.hidden=b.view||b.passive;
 if(!mask.hidden){
  const form=k.gifts.find(isForm);
  const word=form?lexicon[form].name+'生效':'塑形开关';
  mask.innerHTML='<span>'+word+'</span>';
  MAGIC.forEach((m,i)=>{
   const el=btn(m.name,()=>{k.mask^=1<<i;drawBook(m.name+'杖已'+(k.mask&(1<<i)?'启用塑形':'还原基础弹道'))},'kitMask');
   el.disabled=!form;
   markGlyph(el,!!form&&!!(k.mask&(1<<i)))
  })
 }
 drawRack();
 if(b.focus)study(b.focus);
 if(hint)setBookHint(hint)
}
function trialGrid(){
 const b=B.book,k=b.kit,list=chapters[b.page];
 schools.forEach((name,i)=>{
  const el=btn(name,()=>{b.page=i;b.armed=null;b.confirm=null;b.focus=i<4?chapters[i][0]:recipes[0].gifts[0];drawBook()},'kitTabs');
  el.dataset.school=i;
  el.style.setProperty('--hue',palette[i]);
  el.insertAdjacentHTML('beforeend','<i>'+(i===4?recipes.length:chapters[i].length)+'</i>');
  markGlyph(el,i===b.page)
 });
 setBookHint(panelHints[b.page]);
 if(b.page===4){drawRecipes();return}
 if(!b.focus)b.focus=list[0];
 for(const id of list){
  const el=glyphButton(id,'kitGrid',tryGlyph,'sealCard');
  const meta=lexicon[id];
  const caption=meta.school===0?meta.stats[k.slot]:meta.school===3?traits[floor(meta.n/4)]+'天赋':valueLine(id,b.rank);
  el.insertAdjacentHTML('beforeend','<small>'+caption+'</small>');
  markGlyph(el,k.gifts.includes(id)||k.talents.includes(id))
 }
}
function drawRecipes(){
 const b=B.book;
 const load=(kit,name)=>{
  b.kit=kitOf(kit);b.armed=null;b.confirm=null;b.focus=kit.gifts[0]||kit.talents[0]||'shade';
  drawBook('已载入「'+name+'」，可继续微调。按 E 应用。')
 };
 recipes.forEach((r,i)=>{
  const el=btn('',()=>load(r,r.name),'kitGrid');
  el.className='formula';el.dataset.recipe=i;
  el.innerHTML='<strong>'+r.name+'</strong><i>'+MAGIC[r.slot].name+'杖</i><small>'+r.text+'</small><div></div>';
  for(const id of r.gifts.concat(r.talents))el.lastChild.append(badge(id));
  attachInspect(el,r.gifts[0]);
  markGlyph(el,r.gifts.every(id=>b.kit.gifts.includes(id))&&r.talents.every(id=>b.kit.talents.includes(id)))
 });
 for(let i=0;i<3;i++){
  const kit=b.custom[i],name='自选 '+(i+1);
  const el=btn(name,()=>load(kit,name),'kitGrid');
  el.className='savedKit';
  el.disabled=!kit;el.insertAdjacentHTML('beforeend','<small>'+(kit?'载入':'空')+'</small>');
  const save=btn('保存',()=>saveLoadout(i),'kitGrid');
  save.className='storeKit';save.disabled=!b.kit.gifts.length&&!b.kit.talents.length
 }
}
function tryGlyph(id){
 const b=B.book,k=b.kit,meta=lexicon[id],passive=meta.school===3;
 const list=passive?k.talents:k.gifts,legal=passive?fitTalents:fitKit;
 const current=list.indexOf(id);
 b.armed=null;b.confirm=null;
 if(current!==-1){
  list.splice(current,1);drawBook('已卸下「'+meta.name+'」');return
 }
 if(legal(list.concat(id))){list.push(id);drawBook('已装入「'+meta.name+'」');return}
 const possible=list.filter(old=>legal(list.map(v=>v===old?id:v)));
 if(possible.length===1){
  list[list.indexOf(possible[0])]=id;
  drawBook('「'+meta.name+'」已替换「'+lexicon[possible[0]].name+'」');return
 }
 b.armed={id,possible,kind:'trial'};
 drawBook('选择下方高亮的槽位，换入「'+meta.name+'」')
}
function drawRack(){
 const b=B.book,box=$('kitRack');
 for(const [tag,list,cap] of [['符文',b.kit.gifts,4],['天赋',b.kit.talents,2],['备用',b.spare,b.trial?0:2]]){
  if(!cap)continue;
  const row=document.createElement('div');row.className='kitRow';row.id='kit'+tag;
  row.innerHTML='<span>'+tag+' <i>'+list.length+'/'+cap+'</i></span>';box.append(row);
  for(let i=0;i<cap;i++){
   const id=list[i];
   if(!id){
    row.insertAdjacentHTML('beforeend','<span class="emptySeal">＋</span>');continue
   }
   const el=glyphButton(id,row.id,key=>rackTap(key,tag),'rackSeal');
   el.classList.toggle('pickSlot',!!b.armed?.possible.includes(id));
   el.classList.toggle('originSlot',b.fromSlot===id);
   el.classList.toggle('newSlot',id===b.rewardId||id===b.stored)
  }
 }
}
function rackTap(id,tag){
 const b=B.book,k=b.kit,a=b.armed;
 if(b.view)return;
 if(a&&a.possible.includes(id)){
  if(a.kind==='reserve'){
   b.spare[b.spare.indexOf(id)]=a.id;b.stored=a.id
  }else if(a.kind==='swap'){
   const back=b.spare.indexOf(a.id);
   b.spare[back]=id;k.gifts[k.gifts.indexOf(id)]=a.id;
   b.switches++
  }else{
   const list=lexicon[id].school===3?k.talents:k.gifts;
   list[list.indexOf(id)]=a.id;
   if(a.kind==='draft')b.rewardId=a.id
  }
  b.armed=null;b.fromSlot=null;b.focus=a.id;
  drawBook('已换入「'+lexicon[a.id].name+'」');return
 }
 if(a&&a.kind!=='swap'){setBookHint('点选高亮槽位完成替换，或按 Esc 取消。');return}
 if(b.trial){tryGlyph(id);return}
 if(tag==='备用'){
  if(b.passive){setBookHint('下次择取符文或首领战前可调换。');return}
  if(b.reward&&!b.rewardId){setBookHint('先选择本次奖励，再从备用栏调换。');return}
  if(b.swap&&b.switches===2){setBookHint('本次已交换两枚。可取消整备后重选。');return}
  if(b.fromSlot===id){b.fromSlot=null;b.armed=null;drawBook();return}
  const possible=k.gifts.filter(old=>fitKit(k.gifts.map(v=>v===old?id:v)));
  if(!possible.length){setBookHint('当前没有符合条件的替换位。');return}
  b.armed={id,kind:'swap',possible};b.fromSlot=id;
  drawBook('选择高亮的符文，将「'+lexicon[id].name+'」换上场。')
 }
}
function commitKit(){
 const b=B.book;
 if(b.view){closeBook();return}
 if(b.armed){setBookHint('先点高亮位置完成替换，或按 Esc 取消替换。');return}
 const k=b.kit;
 const changed=B.mask!==k.mask||B.gifts.join()!==k.gifts.join()||B.talents.join()!==k.talents.join();
 if(changed){
  releaseMagic();
  B.gifts=k.gifts.slice();B.talents=k.talents.slice();B.spare=b.spare.slice();B.mask=k.mask;
  if(!gifted('firefly'))B.heals.length=0;
  if(b.swap)B.swapped=true
 }
 if(!changed&&B.slot!==k.slot)changingHand(k.slot);
 B.slot=k.slot;closeBook();refreshHUD();
 if(changed)toast(b.swap?'整备完成':'法印已应用',kitNames(B.gifts.concat(B.talents))||'原始法术',76)
}
function bookKey(e){
 if(e.repeat)return;
 const b=B.book,k=e.code;
 if(k==='Escape'){
  if(b.armed){b.armed=null;b.fromSlot=null;drawBook();return}
  if(!b.reward)closeBook();
  else if(b.optional)skipChoice();
  return
 }
 if(k==='KeyE'&&!b.reward){commitKit();return}
 if(k==='Enter'&&!e.target.closest('button')){
  if(b.reward)take();else commitKit();
  return
 }
 if(['Digit1','Digit2','Digit3'].includes(k)){
  b.kit.slot=Number(k[5])-1;drawBook()
 }
}
