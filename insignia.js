// Keep tells close to the enemy. Only committed beams and lunges draw their line of attack.
function skillWarning(m){
 const {x,y,r,kind:k,wind:f,targetAngle:a}=m;
 const c=k==='medic'&&m.friend?'#92ff93':k==='veil'?'#cfacff':k==='prism'||k==='raider'&&m.copy===2?'#fc95fc':'#ff975c';
 const u=cos(a),v=sin(a);
 if(k==='grub'){
  const v=m.drop[1];
  zoneRing(m.aimX,v,47,f,c)
 }else if(m.friend&&liveTarget(m.friend)){
  tellLine(x,y,m.friend.x,m.friend.y,3,f,c)
 }else if(k==='prism'||k==='raider'&&m.copy===2){
  tellLine(x,y,x+1650*u,y+1650*v,9,f,c)
 }else if(chargers.has(k)){
  const len=k==='auger'?494:k==='owl'?395:302;
  tellLine(x,y,x+u*len,y+v*len,11,f,c);
  for(const j of [-1,1]){
   const d=41+len*f*.74;
   line(x+u*(d-13)-v*7*j,y+v*(d-13)+u*7*j,x+u*d,y+v*d,2,c)
  }
 }else if(k==='harper'){
  for(let i=-2;i<=2;i++)star(clamp(m.aimX,197,W-197)+i*81,109,7+f*4,c,t)
 }else if(k==='wisp'||k==='lure'){
  for(let i=0;i<8;i++)star(x+cos(a+i*PI/4)*(r+12),y+sin(a+i*PI/4)*(r+12),3+2*f,c)
 }
 arc(x,y,r+7,-PI/2,T*f-PI/2,c,2.6);
 const l=x+u*(r+5),h=y+v*(r+5);
 halo(l,h,27,c,.9);star(l,h,5+f*9,c,t);star(l,h,3+f*4,'#ffefcb')
}
function shotDetail(q){
 const {x,y,a,r,style:k}=q;
 const u=cos(a),v=sin(a);
 if(q.blessing){
  const b=q.blessing;
  line(x,y,b.x,b.y,2,'#8dff9e9a');
  halo(x,y,31,'#72ffa0',.9);dot(x,y,10,'#21533d');
  box(x-8,y-3,16,6,'#a2ff9a');box(x-3,y-8,6,16,'#d4ffbf')
 }else if(q.wave){
  const ice=k==='shard';
  halo(x,y,39,ice?'#68d6ff':'#ffac4a',.67);
  poly([x-12,y+17,x,y-15,x+14,y+17],ice?'#ab66ff':'#e37333');leaf(x,y+14,-PI/2,27,4,ice?'#cbfcff':'#ffdd71')
 }else if(k==='feather'){
  halo(x,y,29,'#ff4b37',.79);
  leaf(x-18*u,y-18*v,a-.08,29,6,'#ee4933');
  leaf(x-15*u,y-15*v,a,24,3,'#ffb549');
  line(x-17*u,y-17*v,x+10*u,y+10*v,1.6,'#fffcc4')
 }else if(k==='glaive'){
  const s=t*10;
  halo(x,y,34,'#fa82ce',.72);
  dot(x,y,7,'#841667');arc(x,y,9,s,s+4.55,'#ff63c2',4);
  for(const j of [-1,1])leaf(x,y,s+j*PI/2,15,4,'#ffeafa');
  if(q.back&&abs(q.age-q.back)<10)arc(x,y,17,0,T,'#cdecff',1.5)
 }else if(k==='arc'){
  halo(x,y,34,'#ffbb4b',.88);
  const amp=5*sin(q.age*2);
  line(x,y,x-u*15-v*amp,y-v*15+u*amp,3,'#ffca4e');
  line(x-u*15-v*amp,y-v*15+u*amp,x-u*35,y-v*35,2,'#ffdd6d');
  dot(x,y,8,'#f66237');star(x,y,11,'#fff09a',a)
 }else if(q.split||k==='spore'){
  const c=k==='spore'?'#def96a':'#fe7ba3';
  halo(x,y,r*3,c,.66);
  dot(x,y,r,'#1c1024c4');arc(x,y,r,0,T,c,2.6);
  dot(x-.27*r,y-.3*r,r*.26,'#fff2b4');dot(x+.23*r,y+.32*r,r*.4,c);
  if(q.split)arc(x,y,r+5,-PI/2,T*q.age/q.split-PI/2,'#ffb076',2)
 }else if(q.bounce){
  halo(x,y,31,'#ff8b47',.74);
  leaf(x-u*10,y-v*10,a,25,6,'#ff7b40');leaf(x-u*4,y-v*4,a,17,3,'#fff4b7');
  line(x-6*v,y+6*u,x+6*v,y-6*u,2,'#ffda6f')
 }else if(k==='ash'||q.landing){
  const c=k==='ash'?'#fc6970':'#f58328';
  halo(x,y,r*3.8,c,.76);
  leaf(x,y,a+PI,r*2.7,r*.7,c);dot(x,y,r,'#fc6534');
  leaf(x-u*4,y-v*4,a,r+3,r*.57,'#ffeeb1')
 }else return false;
 return true
}
function regalia(m){
 if(m.shell||m.satellite||m.spawn)return;
 const {kind:k,x,y,r}=m,lead=k===B.room.roster[0];
 const f=t*2.7+m.id;
 g.save();g.translate(round(x),round(y));
 if(!m.tier&&lead){
  if(k==='lampet'||k==='coal'||k==='jelly'||k==='spore'){
   const tint=k==='spore'?'#bcf477':k==='jelly'?'#7ef5ff':'#ffbb58';
   for(const a of [-1,1]){
    const v=sin(f+a*.72)*6;
    arc(a*8,10+cos(f)*3,12,a>0?.2:1.6,a>0?1.44:2.8,tint,2);
    box(13*a+round(v),25+round(v*.41),3,4,tint)
   }
  }else if(k==='medic'){
   const dy=-31+round(2*sin(f));
   box(-7,dy-2,14,4,'#aaff99');box(-2,dy-7,4,14,'#aaff99')
  }else if(k==='watchman'||k==='prism'||k==='speculum'||k==='veil'){
   for(let i=0;i<3;i++){
    const a=f*.41+i*T/3;
    const u=round(cos(a)*30),v=round(sin(a)*24);
    poly([u-3,v,u,v-6,u+3,v,u,v+5],k==='veil'?'#d8b7ff':'#c1f3ff')
   }
  }else if(k==='wisp'||k==='lure'){
   for(let i=0;i<8;i++){
    const a=f*.68+i*T/8;
    leaf(cos(a)*25,sin(a)*25,a+.3,7,2.5,k==='wisp'?'#ff9b49':'#ffda73')
   }
  }else if(k==='coil'){
   for(let i=-1;i<=1;i++)star(i*14,13*sin(f+i)-18,4,'#ffe785',f)
  }else if(k==='raider'){
   const c=['#ffdd7b','#65ffff','#f695fe'][m.action?m.copy:B.slot];
   star(m.face*24,-12,9,c,f);halo(m.face*24,-12,26,c,.6)
  }else if(k==='harper'){
   for(let j=0;j<2;j++)arc(m.face*14,-5,15+j*5+sin(f)*3,(m.face<0?PI:0)-.52,(m.face<0?PI:0)+.52,'#ffd794',1.8)
  }else if(k==='imp'||k==='bellows'||k==='soot'){
   for(let i=-1;i<=1;i++)box(round(i*13+6*cos(f+i)),-16-floor((t*32+i*8+35)%19),3,4,'#ff9c54')
  }
 }
 if(m.tier===2){
  const n=m.phase+1;
  for(let i=0;i<n;i++){
   const a=f*.18+i*T/n,b=71+sin(f+i)*6;
   star(cos(a)*b,sin(a)*b,4+i,m.col,a)
  }
 }
 g.restore()
}

// Tint the bright planes and edge light in the pixel palette, keeping the outline and eyes intact.
const localColors=new Map();
function adaptedSkin(kind){
 const name='@'+B.room.level+kind;
 if(localColors.has(name))return localColors.get(name);
 const source=denKinds.includes(kind)?lurkerPalette[kind]:caveSkins[kind][0];
 const key=parseInt(B.tint.slice(1),16);
 const rgb=source.split(' ').map((hex,i)=>{
  if(i===0||i===9)return '#'+hex;
  const v=parseInt(hex,16);
  const top=max(v>>16,(v>>8)&255,v&255);
  const influence=i===7||i===8?.56:.19;
  const part=b=>round(lerp(v>>b&255,(key>>b&255)*top/255,influence));
  return '#'+((part(16)<<16)|(part(8)<<8)|part(0)).toString(16).padStart(6,'0')
 });
 const pigment={name,colors:['#100f1b',...rgb]};
 localColors.set(name,pigment);
 return pigment
}
function emerging(m,f){
 if(!denKinds.includes(m.kind))return false;
 const egg=m.kind==='imp'||m.kind==='spore';
 drawNest({kind:m.kind,x:m.x,y:egg?m.y:m.y+m.r,phase:f<.6?1:2,progress:f<.6?f/.6:(f-.6)/.4,egg,id:m.id});
 return true
}

