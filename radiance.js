// A detached trail keeps aging after its projectile has landed.
const haloBank=new Map();
function halo(x,y,r,c,alpha=1,ratio=1){
 if(alpha<=0||r<1)return;
 let stamp=haloBank.get(c);
 if(!stamp){
  stamp=buffer(96,96);
  const s=stamp.getContext('2d'),v=s.createRadialGradient(48,48,0,48,48,48);
  for(const [p,a] of [[0,'ff'],[.14,'b0'],[.36,'52'],[.69,'16'],[1,'00']])v.addColorStop(p,c+a);
  s.fillStyle=v;s.fillRect(0,0,96,96);haloBank.set(c,stamp)
 }
 const old=g.globalAlpha;
 g.globalAlpha=old*min(1,alpha);
 g.drawImage(stamp,x-r,y-r*ratio,r*2,r*2*ratio);g.globalAlpha=old
}
function spark(x,y,vx,vy,life,size,c,mode=0,grav=.04){
 if(B.sparks.length>(B.lean?430:1050))return;
 B.sparks.push({x,y,vx,vy,life,span:life,size,c,mode,grav})
}
function scatterLight(x,y,a,c,n,v,cone=PI,heavy=0){
 if(B.lean)n=Math.ceil(n*.6);
 for(let i=0;i<n;i++){
  const phi=a+(2*Math.random()-1)*cone,speed=(.14+Math.random())*v;
  const hue=i%4?c:i%8?'#fffef2':'#ffde97';
  spark(x,y,speed*cos(phi),speed*sin(phi),10+floor(Math.random()*(heavy?34:19)),1.6+Math.random()*(heavy?3.1:2),hue,i%11===1?2:i%3===1?1:0,heavy?.098:.034)
 }
}
function pulse(x,y,r,c,life,type='ring',a=0){
 if(B.rings.length>=80)B.rings.shift();
 B.rings.push({x,y,r,c,span:life,life,type,a})
}
function label(x,y,str,c,size=1,foe=null){
 if(str==='破甲'){
  const note=B.labels.find(v=>v.stack&&frame-v.born<10&&hypot(x-v.x,y-v.y)<93);
  if(note){note.value='破甲 ×'+(++note.stack);return}
 }
 if(foe&&foe.note&&frame-foe.note.born<8&&typeof str==='number'){
  foe.note.value+=str;foe.note.scale=min(1.25,foe.note.scale+.034);
  return
 }
 if(B.labels.length>32)B.labels.shift();
 const item={x:x+Math.random()*14-7,y:y-13,born:frame,life:36,dx:(Math.random()-.5)*1.9,value:str,c,scale:size};
 B.labels.push(item);
 if(str==='破甲')item.stack=1;
 if(foe)foe.note=item
}
function lightStep(){
 B.sparks=B.sparks.filter(s=>{
  s.x+=s.vx;s.y+=s.vy;s.vx*=.957;s.vy=s.vy*.957+s.grav;
  if(s.y>FLOOR&&s.vy>0){s.y=FLOOR;s.vy*=-.43;s.vx*=.77}
  return --s.life>0
 });
 B.rings=B.rings.filter(v=>--v.life>0);
 B.rays=B.rays.filter(v=>--v.life>0);
 B.labels=B.labels.filter(v=>--v.life>0);
 B.wakes=B.wakes.filter(v=>++v.age<13);
 B.ribbons=B.ribbons.filter(q=>{
  q.fade+=.083;
  q.path.splice(0,Math.ceil(q.path.length/7));
  return q.fade<1&&q.path.length>1
 })
}
function sketch(q){
 const speed=hypot(q.vx,q.vy)||1;
 q.path.push({x:q.x,y:q.y,nx:-q.vy/speed,ny:q.vx/speed});
 if(q.path.length>q.span)q.path.shift()
}
function forget(q){
 if(q.path.length>1){q.fade=.01;B.ribbons.push(q)}
}
function ribbon(q){
 const p=q.path,n=p.length;
 if(n<2)return;
 const v=1-q.fade,r=q.width,alpha=(q.child?.58:q.water?.68:.88)*v;
 const shape=(width,clr,opacity,shift)=>{
  g.globalAlpha=opacity*alpha;
  g.beginPath();
  for(let i=0;i<n;i++){
   const o=p[i],k=i/n,w=width*(k*.84+.16)+shift*k;
   g.lineTo(o.x+o.nx*w,o.y+o.ny*w)
  }
  for(let i=n-1;i>=0;i--){
   const o=p[i],k=i/n,w=(shift-width)*k;
   g.lineTo(o.x+o.nx*w,o.y+o.ny*w)
  }
  g.fillStyle=clr;g.fill()
 };
 const last=p[n-1],first=p[0];
 const glaze=(clr,mid)=>{
  const br=g.createLinearGradient(first.x,first.y,last.x,last.y);
  br.addColorStop(0,clr+'00');br.addColorStop(.52,clr+mid);br.addColorStop(1,clr);
  return br
 };
 const tint=q.c;
 if(!B.lean&&!q.child)shape(r*2.1,glaze(tint,'5a'),.175,0);
 shape(r,glaze(tint,'99'),.76,0);
 shape(r*.34,glaze('#fffefa','66'),.97,0);
 if(q.water&&!q.child){
  shape(r*.17,glaze('#95eaff','66'),.55,-r*1.32);
  shape(r*.1,glaze(tint,'6b'),.71,r*1.46);
  for(let i=n-3;i>0;i-=3){
   const f=p[i],k=i/n;g.globalAlpha=alpha*.55*k;
   oval(f.x,f.y,10*k,5*k,'#42b2ff',Math.atan2(-f.nx,f.ny))
  }
 }
 g.globalAlpha=1
}
function crystal(x,y,r,c,angle,water){
 const u=cos(angle),v=sin(angle);
 if(water){
  oval(x,y,r*1.4,r*.82,c,angle);
  oval(x+u*r*.2,y+v*r*.2,r*.87,r*.53,'#edffff',angle);
  arc(x,y,r*1.12,angle-.83,angle+.83,'#bcfcff',1.8)
 }else{
  const points=[];
  for(let i=0;i<10;i++){
   const a=angle+i*PI/5,d=i%2?r*.48:r*1.15;
   points.push(x+cos(a)*d,y+sin(a)*d)
  }
  poly(points,c);star(x,y,r*.61,'#fffdf2',angle+.51);
  box(round(x)-1,round(y)-1,3,3,'#ffffff')
 }
}
function missileArt(q){
 const x=q.x,y=q.y,c=q.c,a=Math.atan2(q.vy,q.vx);
 const r=q.width*1.64*(1+.1*sin(frame*.31+q.age*.21));
 halo(x,y,r*4.6,c,.79);
 if(q.heavy){
  halo(x,y,73,c,.6,.5);crystal(x,y,r,c,a,q.water);
  for(const v of [-1,1])leaf(x-12*cos(a),y-12*sin(a),a+PI+v*.27,34,5,c);
  arc(x,y,17,a-1.26,a+1.26,c,4);
  arc(x,y,17,a-1,a+1,'#fffef0',1.6)
 }else if(q.water){
  crystal(x,y,r,c,a,true);
  if(q.width>=5.7){arc(x,y,r*1.6,a+1,a+4.3,'#6ecaff',1.4);arc(x,y,r*1.9,a-1.7,a+.2,'#8cfff9',1.3)}
 }else crystal(x,y,r,c,q.seed+frame*.087,false)
}
function flareArt(o){
 const f=1-o.life/o.span,u=1-f,v=1-u*u*u;
 const {x,y,c,a,type}=o,r=o.r*v;
 const s=o.r*(.18+.65*v)*u;
 halo(x,y,o.r*(.65+f),c,u*(type==='spark'?.55:.85));
 if(type==='frostbreak'){
  g.globalAlpha=u;
  arc(x,y,r,PI,T,c,3*u);
  for(let i=0;i<9;i++){
   const b=PI*.99+PI*(i+.5)/9,d=r*(.7+.3*sin(i*23));
   leaf(x+cos(b)*d,y+sin(b)*d,b,32*u,5*u,i%2?c:'#e3fcff')
  }
 }else if(type==='cast'){
  g.globalAlpha=.63*u;
  for(let i=0;i<3;i++)arc(x,y,r,i*T/3+f,i*T/3+f+1.3,c,1.65);
  star(x,y,11*u,'#fffde1',a+.61)
 }else if(type==='spark'||type==='slash'){
  g.globalAlpha=u;
  for(let i=0;i<3;i++){
   const l=(i===0?s:.67*s);
   leaf(x,y,a+2.08*i,l*1.15,o.r*.185*u,c)
  }
  star(x,y,s*.81,'#ffffe9',a-.27);
  if(type==='slash')star(x,y,s*.82,'#fff4b0',a-PI*.5)
 }else if(type==='shatter'||type==='ascend'){
  const bright=type==='shatter';
  g.globalAlpha=u;
  for(let i=0;i<(bright?10:16);i++){
   const b=i*T/(bright?10:16)+a,d=r*(.7+.3*sin(i*23));
   const h=x+cos(b)*d,j=y+sin(b)*d;
   leaf(h,j,b-.11,(bright?42:25)*u,5*u,i%2?c:'#fff7ca');
   if(!(i%2))star(h,j,5*u,c,b)
  }
  arc(x,y,r*.91,0,T,c,3*u);arc(x,y,r*.74,0,T,'#fffbb7',1.5*u);
  star(x,y,46*u*u,'#fff9ba',f);halo(x,y,o.r*1.8,c,u*.79,.13)
 }else if(type==='sea'){
  g.globalAlpha=u;
  for(let i=0;i<5;i++){
   const b=a+i*T/5+v*.7;
   arc(x,y,r,b,b+.86,c,3*u);
   arc(x,y,r*.76,b+.6,b+1.2,'#b9fffb',1.4*u);
   dot(x+cos(b)*r,y+sin(b)*r,2.2*u,'white')
  }
 }else{
  g.globalAlpha=u;
  arc(x,y,r,0,T,c,2.6*u);star(x,y,s*.58,'#fff9cf',a+f)
 }
 g.globalAlpha=1
}
function paintDust(){
 for(const s of B.sparks){
  const f=s.life/s.span,w=max(1,round(s.size*(.47+.53*f)));
  g.globalAlpha=min(1,f*1.85);
  if(s.mode===3){
   afterglow(s.x,s.y,s.life,s.c,w*1.12)
  }else if(s.mode===2){
   if(!B.lean)halo(s.x,s.y,14,s.c,.63*f);
   star(s.x,s.y,w*1.8,s.c,s.life*.038)
  }else if(s.mode===1&&f>.26){
   line(s.x,s.y,s.x-s.vx*2.1,s.y-s.vy*2.1,w*.6,s.c)
  }else box(round(s.x),round(s.y),w,w,s.c)
 }
 g.globalAlpha=1
}
function floatingText(){
 g.save();g.textAlign='center';g.lineJoin='round';
 for(const d of B.labels){
  const age=frame-d.born,u=age/36;
  const x=d.x+d.dx*age,y=d.y-45*(1-(1-u)**3)-age*.26;
  const px=round((typeof d.value==='number'?16:19)*d.scale*(1+.24*max(0,1-age*.14)));
  g.globalAlpha=min(1,d.life*.091);g.font='bold '+px+'px Georgia,"PingFang SC",sans-serif';
  g.strokeStyle='#140f27';g.lineWidth=3.2;g.strokeText(d.value,x,y);
  g.fillStyle=d.c;g.fillText(d.value,x,y)
 }
 g.restore()
}
function beamArt(r){
 const {x,y,u,v,c,style,seed}=r,dx=u-x,dy=v-y;
 const len=hypot(dx,dy)||1,tx=dx/len,ty=dy/len;
 const k=r.life/r.span,pulse=1+.14*sin(t*28+seed);
 const count=style==='arc'?max(3,round(len/32)):style==='weave'?max(4,round(len/16)):2;
 const path=new Path2D();
 path.moveTo(x,y);
 for(let j=1;j<count;j++){
  const f=j/count,h=style==='arc'?sin(j*231.04+seed*3+floor(frame/3)*76)*sin(PI*f)*12:style==='weave'?sin(f*16-t*13+seed)*sin(PI*f)*5.5:0;
  path.lineTo(x+dx*f-h*ty,y+dy*f+h*tx)
 }
 path.lineTo(u,v);
 const size=r.width*pulse;
 for(const [w,alpha,tint] of [[6,.063,c],[2.65,.21,c],[1,.93,c],[.35,.98,'#fffef5']]){
  g.strokeStyle=tint;g.lineWidth=max(.62,w*size);g.globalAlpha=alpha*k;g.stroke(path)
 }
 g.globalAlpha=1;
 halo(x,y,31,c,.64*k);halo(u,v,35,c,.84*k);
 if(r.node){
  g.globalAlpha=k;
  const a=frame*.03+seed;
  star(x,y,12,c,a);star(x,y,7,'#fffde6',a+PI/4);
  arc(x,y,12,a,a+4,c,1.35);g.globalAlpha=1
 }
}
function magicArt(){
 g.save();g.globalCompositeOperation='lighter';
 for(const q of B.ribbons)ribbon(q);
 for(const q of B.arcShots)ribbon(q);
 for(const r of B.rays)beamArt(r);
 for(const q of B.arcShots)missileArt(q);
 for(const r of B.rings)flareArt(r);
 paintDust();
 for(const w of B.wakes){
  g.globalAlpha=(1-w.age/13)*.36;
  halo(w.x,w.y,46,'#66f6ec',.5);
  star(w.x,w.y,17,'#98fff3',w.ang+PI/2)
 }
 g.restore()
}

function paintPawn(m){
 if(m.satellite){moonArt(m);return}
 if(m.veil){
  halo(m.x,m.y,130,m.col,.65);
  arc(m.x,m.y,m.r+20,0,T,'#ffefbe',2)
 }
 const {x,y,r}=m;
 if(m.spawn){
  const f=1-m.spawn/m.span;
  if(!emerging(m,f)){
   halo(x,y,r*2.1,m.col,f);
   arc(x,y,r+9,-PI/2,-PI/2+f*T,'#ffc076',2);star(x,y,10,'#ff985c',f*2)
  }
  if(f<.56)return
 }
 g.save();if(m.spawn)g.globalAlpha=1-m.spawn/m.span;
 flinch(m);
 if(m.role===0&&!m.wardTarget){
  g.translate(x,y);g.scale(.77,.77);g.translate(-x,-y)
 }
 specimen(m);regalia(m);g.restore();
 shieldArt(m);plateArt(m);chargeArt(m);
 if(m.tag>=frame&&B.p.r===2&&B.slot!==2){
  const q=t*2;
  for(let i=0;i<3;i++)arc(x,y,r+5,q+i*T/3,q+i*T/3+.55,'#ffdb85ae',1.6)
 }
}
function crest(){
 const p=hero,rank=B.p.r,a=tip(),c=INK[MAGIC[B.slot].color];
 halo(p.x,p.y,76,c,.22);
 if(B.evade){
  box(p.x-19,p.y+33,38,4,'#100d22');
  box(p.x-19,p.y+33,38*(1-B.evade/74),3,'#ffd171')
 }
 if(p.safe>0){
  arc(p.x,p.y,29,0,T,'#b8ffff8f',1.6);
  halo(p.x,p.y,41,'#9bffff',.5)
 }
 avatar();
 const w=B.hands[B.slot];
 halo(a.x,a.y,22+rank*3,c,.8);star(a.x,a.y,4+rank*.7,'#ffffde',t);
 if(w.spent){
  const f=w.mp/(B.p.mana*.27);
  arc(p.x,p.y,31,-PI/2,-PI/2+T*f,'#67ddff',2.6)
 }
}
function reticle(){
 if(!hovered||touch)return;
 const {x,y}=aim;
 for(let i=0;i<4;i++){
  const u=cos(i*PI/2),v=sin(i*PI/2);
  line(x+u*5,y+v*5,x+u*13,y+v*13,3.7,'#120c22');
  line(x+u*5,y+v*5,x+u*12,y+v*12,1.8,'#fffde6')
 }
 dot(x,y,1.9,INK[MAGIC[B.slot].color])
}
function tideDraw(){
 g=ctx;g.lineJoin=g.lineCap='round';
 const j=reduced.matches?0:B.impulse;
 g.save();
 if(j>.1)g.translate(j*cos(2.4*frame),j*sin(5.5*frame));
 ambient();paintLights();paintLinks();paintWeave();
 for(const m of foes)if(m.hp>0)paintPawn(m);
 magicArt();
 crest();showPrimed();
 paintDanger();
 floatingText();
 g.restore();
 if(B.flash)box(0,0,W,H,grad(0,0,0,H,'#ff4d3b44','#ff654500','#ff432444'));
 if(B.crown&&frame-B.crown.born<105){
  const {x,y,born}=B.crown,f=(frame-born)/105;
  halo(x,y,180,'#ffb84e',1-f);star(x,y,52*(1-f),'#fff1bd',f*.45);
  for(let i=0;i<28;i++){
   const a=T*i/28+f*.25,d=324*(1-(1-f)**3);
   const xx=x+cos(a)*d,yy=y+sin(a)*d;
   g.globalAlpha=1-f;halo(xx,yy,24,'#ffc761',.78);star(xx,yy,9,'#fff7b8',a)
  }
  g.globalAlpha=1
 }
 reticle();hudTick()
}

function sevenStars(x,y,a){
 if(B.starry>frame)return;
 B.starry=frame+16;
 for(let i=0;i<9;i++){
  const angle=a+i*T/9,r=5.8+sin(i*11)*1.2;
  spark(x,y,cos(angle)*r,sin(angle)*r,24+i%3,4.8,'#ffe682',3,.065)
 }
}
function afterglow(x,y,age,c,w){
 halo(x,y,w*4.4,c,.47);
 crystal(x,y,w,c,age*.12,false);
 if(age%2===0)box(x-1.5,y-1.5,3,3,'#fff7d8')
}
function pickLights(){
 B.heals=B.heals.filter(h=>{
  const s=++h.age;
  if(s>388)return false;
  const dx=hero.x-h.x,dy=hero.y-h.y,d=hypot(dx,dy);
  if(d<24){
   const n=min(B.p.life-hero.hp,B.p.life*.02,max(0,B.p.life*.06-B.ashSaved));
   B.ashSaved+=n;signal('firefly',h.x,h.y);
   hero.hp=min(B.p.life,hero.hp+n);B.fuel=min(B.p.wing,B.fuel+26);
   label(h.x,h.y-14,n?'+'+Math.ceil(n):'振翅','#9af9ad');pulse(h.x,h.y,37,'#7effa2',15);
   call('chime',h.x,.82,20);return false
  }
  if(d<185){
   h.x+=dx/d*min(d,10);h.y+=dy/d*min(d,10)
  }else h.y=min(FLOOR-16,h.y+.68+sin(s*.09)*.74);
  return true
 })
}
function paintLights(){
 for(const m of B.heals){
  const k=sin(t*5+m.x);
  g.globalAlpha=min(1,(388-m.age)/45);
  halo(m.x,m.y,40,'#6fffac',.9+k*.1);star(m.x,m.y,8+k,'#adffe4',0);
  box(m.x-2,m.y-2,4,4,'#fffbd6')
 }
 g.globalAlpha=1
}
function paintWeave(){
 const tier=B.p.r,stage=t*T*.47;
 g.save();g.globalCompositeOperation='lighter';
 if(B.shade&&formOf()==='shade'){
  const {x,y,until}=B.shade;
  const a=Math.atan2(aim.y-y,aim.x-x),u=cos(a),v=sin(a);
  g.globalAlpha=.5*clamp((until-frame)/12,0,1);
  if(tier)pixie(g,x,y,2,wornLook,frame,a,2,0,'',23);
  else line(x-u*9,y-v*9,x+u*18,y+v*18,3,'#badeff');
  halo(x,y,63,'#60b2ff',.88);
  arc(x,y,25,a-1.3,a+1.3,'#93eaff',3);
  for(const d of [-1,1])line(x-6*u,y-6*v,x+7*u+d*v*24,y+7*v-d*u*24,1.4,'#9ddaff');
  star(x+u*24,y+v*24,9,'#f0ffff',stage);g.globalAlpha=1
 }
 for(const q of B.ink){
  const f=clamp((q.until-frame)/33,0,1);
  g.globalAlpha=f*.32;
  line(q.x,q.y,q.u,q.v,4,q.c);
  if(!B.lean){
   const k=(q.until%9)*.11;
   box(lerp(q.x,q.u,k)-1,lerp(q.y,q.v,k)+sin(q.u+t*5)*6,2.7,2.7,q.c)
  }
 }
 g.globalAlpha=1;
 for(const q of B.spellQueue){
  if(q.kind!=='rain')continue;
  const z=(q.at-frame)/19;
  g.globalAlpha=.22+.45*(1-z);
  const y=max(q.y-131,29),wide=30-8*z;
  oval(q.x,y,wide,5,q.c+'5a');
  for(let i=-1;i<=1;i++)star(q.x+wide*i,y,5-z*2,q.c,t+i);
  for(const d of [-1,1])line(q.x-17*d,q.y-6*d,q.x-11*d,q.y-6*d,2,q.c);
  g.globalAlpha=1
 }
 if(B.tether){
  const {start:a,end:b,until}=B.tether;
  const f=(until-frame)/60;
  g.globalAlpha=min(.8,f*3);
  line(a.x,a.y,b.x,b.y,2,'#e590ff');
  for(let i=0;i<5;i++){
   const z=(i+1-f)/5;
   star(lerp(a.x,b.x,z),lerp(a.y,b.y,z),3,'#ffeedb',t+i)
  }
  g.globalAlpha=1
 }else if(B.firstPin&&liveTarget(B.firstPin.m)){
  const m=B.firstPin.m;star(m.x,m.y-m.r-12,6,'#fcc6ff',stage)
 }
 for(const m of foes){
  if(m.slowUntil>frame||m.frostNext){
   const y=m.y+m.r;
   halo(m.x,y,46,'#7fbbff',.54,.38);
   for(let j=-2;j<=2;j++)leaf(m.x+j*9,y,-PI/2+j*.32,11+(j%2)*3,3,'#adf9ff')
  }
 }
 g.restore()
}
function showPrimed(){
 const {x,y}=hero;
 if(B.load){
  const {start,cast}=B.load,floral=cast.form==='bloom',u=clamp((frame-start)/(floral?48:39),0,1),col=INK[MAGIC[cast.id].color];
  const pos=floral?{x:clamp(aim.x,10,W-10),y:clamp(aim.y,10,FLOOR)}:tip();
  arc(pos.x,pos.y,17+4*u,-PI/2,-PI/2+u*T,col,2.4);
  for(let i=0;i<6;i++){
   const a=i*PI/3+t*(floral?1.5:-2),r=floral?53-u*27:29-8*u;
   star(pos.x+cos(a)*r,pos.y+sin(a)*r,2.2+u*2,col,a)
  }
 }
 const h=B.primed;
 let k=0;
 for(const id of ['kindle','moon','surf','step']){
  if(!h[id]||h[id].until<frame)continue;
  const c=id==='kindle'?tinder[chapter]:id==='moon'?'#edbaff':'#7bfff6',u=x+12*k-8,v=y-33+sin(t*5+k)*2;
  halo(u,v,15,c,.66);star(u,v,4.5,c,t);k++
 }
 if(gifted('shell')&&B.at-B.unhurt>=360&&B.shellAbsorb<B.p.life*.06){
  for(let i=0;i<3;i++)arc(x,y,31,t+i*T/3,t+i*T/3+1.93,'#c7bcffcf',1.8)
 }
 if(B.beatUntil>frame)arc(x,y,34,-PI/2,-PI/2+T*(B.beatUntil-frame)/21,'#99ffdd',2.6);
 if(B.listenMarks.length){
  for(const {from,until} of B.listenMarks){
   const u=clamp(from.x,35,W-35),v=clamp(from.y-45,103,FLOOR-38);
   const k=(until-frame)/18;
   for(let j=0;j<2;j++){
    const r=10+k*3+j*8;
    arc(u,v,r,3.7,5.68,'#ffeb99',2)
   }
   star(u,v,6,'#fff0bb',0)
  }
 }
}
