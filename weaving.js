// A stored portion keeps its original mana price. A release never creates power.
function keepPortion(cast,f){
 const base=cast.base*f,cost=cast.cost*f;
 const part={...cast,base,left:base,cost};
 cast.base-=base;cast.left-=base;cast.cost-=cost;
 return part
}
function storeCharge(cast,ratio,strength){
 const part=keepPortion(cast,ratio);
 if(!B.load)B.load={start:frame,cast:part,strength:strength*ratio};
 else{
  const src=B.load.cast;
  src.serial=part.serial;src.left+=part.left;src.base+=part.base;src.cost+=part.cost;
  B.load.strength+=strength*ratio
 }
}
function finishLoad(){
 const {cast,strength}=B.load;B.load=null;
 const p=tip(),c=INK[MAGIC[cast.id].color];
 if(cast.form==='bloom'){
  const x=clamp(aim.x,0,W),y=clamp(aim.y,0,FLOOR);
  const near=foes.filter(m=>liveTarget(m)&&!m.veil&&hypot(m.x-x,m.y-y)<=m.r+86);
  near.sort((m,n)=>hypot(m.x-x,m.y-y)-hypot(n.x-x,n.y-y));
  const group=near.slice(0,3);
  for(let i=0;i<6+B.p.r*2;i++){
   const a=i*T/(6+B.p.r*2);
   const u=cos(a),v=sin(a);
   spark(x+u*85,y+v*85,-u*8,-v*8,12,3.6,c,2,0)
  }
  pulse(x,y,99,c,15,'shatter',p.ang);
  shootRay(p.x,p.y,x,y,c,2.3,'weave',7);
  signal('bloom',x,y);call('prism',x,.8,9);
  for(const m of group)hit(m,strength/group.length,p.ang,c,1.14,spellIds[cast.id],m.x,m.y,cast)
 }else{
  signal('crest',p.x,p.y);
  sideSpell(cast,p.x,p.y,p.ang,strength,c,{heavy:true});
  pulse(p.x,p.y,53,c,16,'slash',p.ang);
  call('strike',p.x,.78,12)
 }
}
const spellIds=['star','tide','ray'];
function curvedShot(q){
 const {orgX:x,orgY:y,dx,dy,curveWidth:w,duration:n}=q;
 const f=q.age/n,shift=f<1?sin(PI*f)*w:0;
 q.vx=x+dx*f-sin(q.axis)*shift-q.x;
 q.vy=y+dy*f+cos(q.axis)*shift-q.y;
 q.angle=Math.atan2(q.vy,q.vx)
}
function sideSpell(cast,x,y,a,power,c,options={}){
 if(!cast||cast.revision!==B.revision)return;
 const {id}=cast,water=id===1,heavy=options.heavy;
 x=clamp(x,1,W-1);y=clamp(y,1,FLOOR-1);
 if(id===2){
  const e=rayEnd(x,y,a,0,options.len);
  shootRay(x,y,e.x,e.y,c,heavy?7.7:3.1,heavy?'arc':'weave',heavy?10:5,true);
  touchRelics(x,y,e.x,e.y,cast);
  if(e.target)primaryHit(e.target,power,a,c,1.5,'ray',e.x,e.y,cast);
  else if(!options.back)floorRay(e,a,c,3.1,cast,power);
  return
 }
 const speed=(water?[14,16,19,22][B.p.r]:18+B.p.r*1.5)*(1+rune('swift'))*(heavy?1.35:1);
 const attr={cast,kind:spellIds[id],rank:B.p.r,plain:true,water,shred:water?1.15:1,axis:a,
  width:heavy?7.9:water?5.4:3.9,span:heavy?19:13,life:112,...options};
 if(cast.form==='pair'||B.p.r>0&&['shade','rain','fan'].includes(cast.form)){
  attr.offset=options.offset||0;
  if(water)attr.pierce=1
 }
 if(options.curveWidth){
  const d=max(45,hypot(aim.x-x,aim.y-y));
  Object.assign(attr,{orgX:x,orgY:y,dx:d*cos(a),dy:d*sin(a),duration:Math.ceil(d/speed)})
 }
 launch(x,y,a,speed,c,power,attr)
}
function forkOrigins(p){
 const d=min(66,14+hypot(aim.x-p.x,aim.y-p.y)*.13);
 return [-1,1].map(s=>{
  const x=clamp(p.x-s*sin(p.ang)*d,2,W-2);
  const y=clamp(p.y+s*cos(p.ang)*d,4,FLOOR-2);
  return {x,y,ang:Math.atan2(aim.y-y,aim.x-x),s}
 })
}
function splitCast(p,cast,strength){
 const {form,id}=cast,c=INK[MAGIC[id].color],a=p.ang;
 if(!form)return strength;
 if(form==='shade'){
  const h=B.shade;
  if(!h||h.until<frame)return strength;
  cast.branches=1;
  const b=Math.atan2(aim.y-h.y,aim.x-h.x);
  sideSpell(cast,h.x,h.y,b,strength*.3,'#95dfff',{curveWidth:id===1?-28:0});
  if(B.p.r>=2&&ready('glint')){
   delaySkill('glint',16);pulse(aim.x,aim.y,29,'#b4eaff',10,'slash',a)
  }
  return strength*.7
 }
 if(form==='pair'){
  const [l,r]=forkOrigins(p);
  for(const o of [l,r]){
   sideSpell(cast,o.x,o.y,o.ang,strength*.5,o.s>0?c:'#9cfaff',{curveWidth:o.s*(id===1?53:24),offset:o.s});
   pulse(o.x,o.y,18,c,10,'cast',o.ang)
  }
  if(id!==2)call(id?'seacast':'sparkcast',p.x,.77,5);
  return 0
 }
 if(form==='fan'){
  cast.branches=2;
  for(const s of [-1,1])sideSpell(cast,p.x,p.y,a+s*.384,strength*.2,c,{fixed:true,offset:s});
  return strength*.6
 }
 if(form==='rain'){
  cast.branches=id===2?1:[1,1,2,3][B.p.r];
  queueSpell(19,{kind:form,cast,x:clamp(aim.x,1,W-1),y:clamp(aim.y,1,FLOOR-1),power:strength*.4,c});
  return strength*.6
 }
 if(form==='return')return strength*.8;
 if(form==='ink'){
  cast.ink=keepPortion(cast,.2);
  return strength*.8
 }
 const ratio=form==='bloom'?.25:.35;
 storeCharge(cast,ratio,strength);
 return strength*(1-ratio)
}
function weaveStep(){
 if(B.load&&frame-B.load.start>=(B.load.cast.form==='bloom'?48:39))finishLoad();
 if(B.shade&&B.shade.until<=frame){
  if(B.p.r===3)scatterLight(B.shade.x,B.shade.y,-PI/2,'#a4eeff',14,3.8,1.7);
  B.shade=null
 }
 const queue=B.spellQueue;
 B.spellQueue=[];
 for(const e of queue){
  if(e.revision!==B.revision)continue;
  if(e.at>frame){B.spellQueue.push(e);continue}
  const {cast,x,y,a,c,power}=e;
  if(e.kind==='echo'){
   launch(x,y,a,24,c,e.strength,{child:true,kind:'echo',width:2.9,life:77,span:9});
   flashGlyph('echo',95,x,y)
  }else if(e.kind==='return'){
   sideSpell(cast,x,y,a,power,c,{back:true,fixed:true,len:e.len});
   pulse(x,y,33,c,13,'sea',a)
  }else if(e.kind==='rain'){
   const n=cast.branches;
   for(let i=0;i<n;i++){
    const dx=(i-(n-1)*.5)*18,drop=min(y-2,cast.id===2?268:166);
    sideSpell(cast,x+dx,y-drop,Math.atan2(drop,-dx),power/n,i%2?'#a4eeff':c,{fixed:true,rain:true,offset:i+1})
   }
   pulse(x,max(5,y-110),24,c,10,'cast',PI/2)
  }
 }
 threadStep();
 if(B.ink.length)bleedInk()
}
function leaveInk(cast,x,y,u,v,c){
 if(!cast.ink)return;
 B.ink.push({cast:cast.ink,x,y,u,v,c,until:frame+33})
}
function bleedInk(){
 B.ink=B.ink.filter(q=>{
  const {cast,x,y,u,v,c,until}=q;
  if(until<=frame||cast.revision!==B.revision)return false;
  if(cast.left<=0)return true;
  for(const m of foes){
   if(!liveTarget(m)||m.veil||gapFromLine(m.x,m.y,x,y,u,v)>m.r+9)continue;
   hit(m,cast.left,Math.atan2(v-y,u-x),c,.64,spellIds[cast.id],m.x,m.y,cast);
   cast.left=0;
   break
  }
  return true
 })
}
function primaryHit(m,power,a,c,shred,kind,x,y,cast,q){
 if(!hasRune('rift')||m.veil||m.satellite||q?.tagged){
  hit(m,power,a,c,shred,kind,x,y,cast);return
 }
 const u=cos(a),v=sin(a);
 let second=null,gap=310;
 for(const o of foes){
  if(!liveTarget(o)||o===m||o.veil||o.satellite)continue;
  const dx=o.x-m.x,dy=o.y-m.y,proj=u*dx+v*dy;
  if(proj<=0||proj>=gap||abs(dx*v-dy*u)>o.r+8)continue;
  gap=proj;second=o
 }
 if(!second){hit(m,power,a,c,shred,kind,x,y,cast);return}
 const move=rune('rift');
 let extra=0;
 if(q?.pierce){
  q.pierce--;extra=.72;
  q.passed=second
 }
 hit(m,power*(1-move),a,c,shred,kind,x,y,cast);
 if(!liveTarget(second)||cast.revision!==B.revision)return;
 shootRay(x,y,second.x,second.y,c,2.1,'weave',7);
 hit(second,power*(move+extra),a,c,shred,kind,second.x,second.y,cast);
 flashGlyph('rift',69,x,y)
}
// The home leg follows recorded positions, including turns made by a petal or a bank shot.
function turnTide(q){
 const {x,y,angle:a,road}=q;
 const u=x+cos(a)*4,v=y+sin(a)*4;
 launch(u,v,a+PI,q.speed,'#65f5e6',q.returnPower,{
  cast:q.cast,kind:q.kind,rank:q.rank,water:q.water,plain:true,fixed:true,back:true,road,
  width:q.width*.85,span:10,life:road.length,shred:q.shred
 });
 if(!B.lean) pulse(x,y,18,'#64faf9',9,'sea',a)
}
