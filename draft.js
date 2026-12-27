const milestones=[2,5,8,11,16,19,24,28];
function canSwap(){return !B.free&&B.boss&&B.phase==='wait'&&!B.swapped&&(B.spare.length>0||B.gifts.some(isForm))}
function pickOptions(list,tal){
 const legal=id=>tal?fitTalents(list.concat(id)):fitKit(list.concat(id));
 const pool=(tal?talentList:runeList).filter(k=>!list.includes(k)&&!B.spare.includes(k));
 const used=B.offered||[];
 const full=[24,28].includes(B.level);
 const chooseFrom=filter=>{
  const sorted=pool.filter(filter);
  const addable=full?pool:pool.filter(legal);
  const fresh=sorted.filter(id=>!used.includes(id));
  const unused=addable.filter(id=>!used.includes(id));
  const eligible=fresh.length?fresh:unused.length?unused:sorted.length?sorted:addable;
  B.rewardSeed=(Math.imul(1664525,B.rewardSeed)+1013904223)>>>0;
  const id=eligible[floor(B.rewardSeed/4294967296*eligible.length)];
  pool.splice(pool.indexOf(id),1);return id
 };
 if(B.level===2)return [chooseFrom(isForm),chooseFrom(isForm),chooseFrom(k=>['quick','dawn','flow','echo','hunt','swift','rift'].includes(k))];
 const linked={
  shade:'shear moon page dawn surf wind reverse',rain:'swift step frost kindle rift fold swiftlet',return:'thread storm shear lure quick',crest:'page hunt dawn echo moon tempo warmth',fan:'comet rift storm echo thread',pair:'kindle page hunt bank dawn deft',
  ink:'thread frost storm rift echo',bloom:'surf hunt swift dawn moon tempo',moon:'share warmth shade',shear:'shade return wind',
  surf:'wind reverse shade bloom',step:'swiftlet fold footprint rain',page:'dawn crest bitter',kindle:'deft listen pair',comet:'storm fan firefly',hunt:'crest quick echo pair lure',storm:'thread return fan',frost:'ink quick',echo:'swift hunt fan flow dawn',thread:'return ink rift',quick:'hunt frost tempo flow return echo',swift:'rain echo warmth hunt pair bank',flow:'cup stream hunt quick echo frost storm',share:'moon warmth',rift:'fan thread shade return storm',dawn:'page bitter crest echo moon pair',bank:'pair rain'
 };
 const combo=new Set(B.gifts.flatMap(k=>linked[k]?.split(' ')||[]));
 const next=(k)=>full||legal(k);
 const single=k=>['hunt','echo','dawn','page','shear','moon','flow','swift','surf','frost'].includes(k);
 const one=chooseFrom(k=>next(k)&&combo.has(k)||!combo.size&&next(k)&&(tal?lexicon[k].n<8:single(k)));
 const two=chooseFrom(k=>next(k)&&(tal?lexicon[k].protect!==lexicon[one].protect:single(k)));
 const three=chooseFrom(k=>next(k)&&(tal?floor(lexicon[k].n/4)!==floor(lexicon[one].n/4)&&floor(lexicon[k].n/4)!==floor(lexicon[two].n/4):lexicon[k].school!==lexicon[two].school));
 return [one,two,three]
}
function award(){
 const passive=[8,16,24].includes(B.level);
 B.offered=null;
 B.choice=pickOptions(passive?B.talents:B.gifts,passive);
 openBook('rune')
}
function redraw(){
 if(!B.redraws)return;
 const b=B.book;
 B.redraws--;B.offered=B.choice;
 B.choice=pickOptions(b.passive?B.talents:B.gifts,b.passive);
 openBook('rune')
}
function draftGrid(){
 const b=B.book,head=$('kitTabs');
 head.innerHTML='<strong>'+(b.passive?'天赋三选一':'符文三选一')+'</strong><small>'+ (b.optional?'可放弃本次替换':b.passive?'生存天赋最多一项':'装备一枚后，可再选一枚备用')+'</small>';
 B.choice.forEach((id,i)=>{
  const k=lexicon[id],col=glyphColor(id),tile=document.createElement('div');
  tile.id='offer'+i;tile.className='offer';tile.style.setProperty('--hue',col);
  $('kitGrid').append(tile);
  const pick=glyphButton(id,tile.id,selectOffer,'draftItem');
  pick.insertAdjacentHTML('beforeend','<i>'+(b.passive?traits[floor(k.n/4)]+'天赋':schools[k.school])+'</i><small>'+k.text+'</small><em>'+valueLine(id,b.rank)+'</em>');
  markGlyph(pick,b.rewardId===id);
  if(!b.passive){
   const stash=btn(b.rewardId===id?'已选奖励':b.stored===id?'已收备用':'收入备用',()=>stashOffer(id),tile.id);
   stash.className='stashSeal';stash.disabled=!b.rewardId||id===b.rewardId;
   markGlyph(stash,id===b.stored);attachInspect(stash,id)
  }
 });
 const [done,roll]=$('tButtons').children;
 done.disabled=!b.rewardId||!!b.armed;
 roll.textContent='重抽 · 余 '+B.redraws+' 次';roll.disabled=B.redraws<=0;
 setBookHint(b.rewardId?(b.passive?'这项天赋会在下一层生效。':'点备用符文后，再点上方高亮槽位即可互换。'):'点选一张牌查看效果，确认后进入第 '+(B.level+1)+' 层。')
}
function selectOffer(id){
 const b=B.book;
 const k=b.kit,passive=b.passive;
 k.gifts=B.gifts.slice();k.talents=B.talents.slice();b.spare=B.spare.slice();
 b.stored=null;b.rewardId=null;b.armed=null;b.fromSlot=null;
 const list=passive?k.talents:k.gifts,legal=passive?fitTalents:fitKit;
 if(legal(list.concat(id))){
  list.push(id);b.rewardId=id;
  drawBook(passive?'已选「'+lexicon[id].name+'」，下一层生效。':'已选「'+lexicon[id].name+'」，还可将另外一枚收入备用。');return
 }
 const possible=list.filter(old=>legal(list.map(v=>v===old?id:v)));
 b.armed={kind:'draft',id,possible};
 drawBook('点选下方高亮槽位，以「'+lexicon[id].name+'」替换其中一项。')
}
function stashOffer(id){
 const b=B.book;
 b.focus=id;b.armed=null;b.fromSlot=null;
 if(b.stored){
  b.kit.gifts=b.preStash.gifts.slice();b.spare=b.preStash.spare.slice();
  const removed=b.stored;b.stored=null;
  if(removed===id){drawBook('已取消收入备用。');return}
 }
 b.preStash={gifts:b.kit.gifts.slice(),spare:b.spare.slice()};
 if(b.spare.length<2)b.spare.push(id);
 else{
  b.armed={kind:'reserve',id,possible:b.spare.slice()};
  drawBook('备用栏已满。点选要替换的备用符文，或按 Esc 保留原搭配。');return
 }
 b.stored=id;drawBook('已收「'+lexicon[id].name+'」为备用，确认后随你进入下一层。')
}
function take(){
 const b=B.book;
 if(!b.rewardId||b.armed)return;
 B.gifts=b.kit.gifts.slice();B.mask=b.kit.mask;B.talents=b.kit.talents.slice();B.spare=b.spare.slice();
 B.slot=b.kit.slot;resume();nextWave();call('core',hero.x,1,4)
}
function skipChoice(){resume();nextWave()}
function swapGrid(){
 const b=B.book,head=$('kitTabs');
 if(b.swap)head.innerHTML='<strong>'+species[chief(chapter)][0]+'</strong><small>'+(b.spare.length?'已调换 '+b.switches+' / 2':'当前没有备用符文')+'</small>';
 else{
  const next=milestones.find(k=>k>=B.level);
  head.innerHTML='<strong>本局搭配</strong><small>'+(next?'下一次选择　·　第 '+next+' 层后':'本局的法印已集齐')+'</small>'
 }
 if(B.boss){
  const ids=['comet','thread','storm'],crowd=b.kit.gifts.filter(k=>ids.includes(k));
  const reserve=b.spare.filter(k=>['hunt','page','echo','dawn','flow','moon','frost'].includes(k));
  const comment=b.swap&&crowd.length&&reserve.length?'「'+lexicon[crowd[0]].name+'」偏向清群，单挑可换「'+lexicon[reserve[0]].name+'」。':omens[chapter][1]+'。';
  $('kitGrid').innerHTML='<div class="bossBrief"><b>'+omens[chapter][0]+'</b><span>'+B.room.tip+'</span><small>'+comment+'</small></div>'
 }
 const all=b.kit.gifts.concat(b.kit.talents);
 if(!all.length){
  $('kitGrid').innerHTML='<div class="firstOffer"><b>第 2 层后获得首枚符文</b><p>第 5、11、19 层再各选一枚。<br>第 8、16 层击败首领后获得被动天赋。<br>第 24、28 层可改选一项已有能力。</p></div>'
 }
 for(const id of all){
  const k=lexicon[id],el=glyphButton(id,'kitGrid',key=>rackTap(key,'在用'),'collected');
  el.insertAdjacentHTML('beforeend','<small>'+valueLine(id,B.p.r)+'</small>');
  el.classList.toggle('pickSlot',!!b.armed?.possible.includes(id))
 }
 setBookHint(b.swap?(b.spare.length?'点一枚备用符文，再选要换下的符文。确认后锁定本场。':'右下可以单独切换三把杖的塑形效果。'):B.boss?'本场配装已锁定。':'选择新符文时、首领战前可调换备用。')
}
