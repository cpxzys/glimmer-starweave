// Each 24-pixel seal has its own silhouette, legible at two times scale.
const seals={
 shade:'M4 15L9 4L10 12L6 19H3ZM12 12L16 6L20 3L19 9L14 19H10ZM15 21H19L21 17',
 rain:'M4 4L4 14L2 12M6 12L4 14M12 2V21L8 17M16 17L12 21M20 4V14L18 12M22 12L20 14',
 return:'M2 9H15L18 12L15 15H6V20L2 16M6 5H17L22 10V15L18 19H11',
 crest:'M3 9L7 5H17L21 9M5 13L11 8L18 13M2 19L12 12L22 19M8 21L12 18L16 21',
 fan:'M12 21L2 8L5 5L12 20L19 5L22 8L12 21M10 10L12 2L14 10L12 14Z',
 pair:'M3 4L7 5L16 18L21 20M21 4L17 5L8 18L3 20M7 3L17 21M17 3L7 21',
 ink:'M4 18L13 6L20 3L18 11L6 20ZM7 17L16 8M10 20H18L21 17M3 21H5',
 bloom:'M12 8L9 5L12 2L15 5ZM8 12L5 9L2 12L5 15ZM16 12L19 9L22 12L19 15ZM12 16L9 19L12 22L15 19ZM7 7L17 17M7 17L17 7',
 echo:'M14 3L19 8V15L14 20H8L3 15V9L7 6H12L15 9V14L12 16H9L7 13L9 10H11M19 4L22 7',
 hunt:'M7 3L3 7V16L7 20M17 3L21 7V16L17 20M12 6L17 12L12 18L7 12ZM2 12H8M16 12H22M12 2V6M12 18V22',
 storm:'M14 2L4 13H11L8 22L20 9H13ZM3 5H7M17 18H21',
 comet:'M3 15L6 12H10L13 15V18L10 21H6L3 18ZM6 9L12 3M10 9L17 2M14 11L21 4M16 15L21 10',
 moon:'M18 3L11 4L5 10V16L10 21H17L22 15L16 17L11 14L10 10L13 6ZM18 6V12M15 9H21',
 shear:'M3 2L8 11L18 18L22 18L13 14L7 7ZM21 2L16 11L6 18L2 18L11 14L17 7ZM10 21H14',
 thread:'M2 16L5 12L8 16L5 20ZM16 7L19 3L22 7L19 11ZM7 14L17 8M11 6L14 18',
 surf:'M2 16L7 13L11 6L16 4H19L22 8H17L15 12L18 16L21 17M2 20L7 17L14 20L19 19M6 6L8 4',
 step:'M2 17H9L13 21L17 17H22M13 2V13L8 8M18 8L13 13M2 9L6 13M20 11L22 9',
 kindle:'M8 20L4 16V11L8 6V12L13 6L14 2L20 11V16L16 20H8ZM9 19L12 13L15 17V20',
 page:'M4 3H16L20 7V12L16 10L12 14L9 10L4 13ZM4 17L9 14L12 18L17 14L20 17V21H4Z',
 frost:'M12 2V22M4 7L20 17M4 17L20 7M9 4L12 7L15 4M9 20L12 17L15 20M3 10L7 9L6 5M21 14L17 15L18 19',
 dawn:'M2 17H22M5 20H19M7 16V12L10 9H14L17 12V16M12 2V6M3 6L6 9M21 6L18 9M2 13H4M20 13H22',
 flow:'M12 2L5 12V17L9 21H15L19 17V12ZM5 14L9 12L14 15L19 13M9 17L11 19',
 bank:'M2 20H22M3 5L11 16L20 4M14 5L20 4L21 10M3 14L5 16',
 lure:'M3 6V15L8 20H15L20 15V6H16V13L13 16H10L7 13V6ZM9 7H15M12 3V11',
 quick:'M3 4L10 12L3 20M9 4L16 12L9 20M15 4L22 12L15 20',
 swift:'M2 17L18 4L22 4L20 9L6 19ZM2 11L9 5M11 20L17 15M2 21H4',
 share:'M3 8H20L15 3M20 8L17 11M21 16H4L9 21M4 16L7 13',
 rift:'M6 3L12 9L10 15L16 21M12 3L18 9L16 15L22 21M2 12H7M20 12H22',
 wind:'M2 8H14L16 5L14 3H11L10 5M4 12H19L21 10V8M2 16H13L16 18L14 21H11L10 19',
 swiftlet:'M2 4L10 9L12 14L14 9L22 4L18 13L12 18L6 13ZM8 21H16',
 reverse:'M3 20L13 10L21 8V3L10 7L6 12L4 18M8 15H13L19 10M8 19H12',
 fold:'M5 4L11 10L9 15L4 10ZM19 4L13 10L15 15L20 10ZM8 16L12 21L16 16',
 warmth:'M3 18H21M6 21H18M5 14L8 10L6 6M11 14L14 9L11 3M17 14L20 10L18 6',
 cup:'M4 4H20L18 12L15 15H9L6 12ZM12 15V20M8 21H16M7 8H17',
 stream:'M2 6L7 12H16L21 7M6 3L10 8H14L18 3M9 13V18L12 21L15 18V13',
 tempo:'M6 3H18V7L13 12L18 17V21H6V17L11 12L6 7ZM8 6H16M8 19L12 16L16 19',
 listen:'M9 16L7 12V8L11 4H16L20 8V12L14 18V21H10M11 10L13 8L16 10L12 14M3 6L2 12L4 16',
 current:'M3 8L6 5L11 8L16 5L21 8M3 15L7 12L12 15L17 12L21 15M3 21L7 18L12 21L17 18L21 21',
 footprint:'M4 9L5 5L9 3L12 5L10 12L5 11ZM5 15L9 16L8 20H5ZM15 9L19 7L21 10L20 15L16 16ZM16 19H20L19 21H16Z',
 deft:'M4 12L6 10L9 13V5L11 3L13 5V10L16 8L20 11V16L15 21H10L4 15ZM17 3H21M19 1V5',
 firefly:'M9 12L3 5L2 11L7 15L10 14M15 12L21 5L22 11L17 15L14 14M12 7L9 15L12 21L15 15ZM10 3L12 5L14 3',
 ember:'M12 22L5 17L3 10L8 14L7 7L14 2L13 9L18 6L21 14L16 20ZM12 20L9 17L12 13L15 17Z',
 shell:'M12 2L21 6V12L18 18L12 22L6 18L3 12V6ZM12 6L17 9L16 14L12 18L8 14L7 9Z',
 bitter:'M12 21L3 12V7L6 4H9L12 7L15 4H18L21 7V12ZM12 7L9 12H14L11 17'
};
function glyphColor(id){
 const s=lexicon[id];
 return s.protect?'#ffacb1':palette[s.school]
}
function badge(id){
 const canvas=buffer(24,24),p=canvas.getContext('2d');
 canvas.className='seal';canvas.setAttribute('aria-hidden','true');
 p.lineWidth=1.65;p.lineJoin=p.lineCap='round';p.strokeStyle=glyphColor(id);
 p.stroke(new Path2D(seals[id]));
 p.fillStyle='#fffee4';p.fillRect(11,11,2,2);
 return canvas
}
function previewStep(force=false){
 const book=B.book,screen=book.screen;
 if(!screen)return;
 const now=performance.now();
 if(!force&&(reduced.matches||now-book.drawAt<32))return;
 book.drawAt=now;
 const prev=g;
 g=screen.getContext('2d');g.imageSmoothingEnabled=false;
 const q=book.focus,slot=book.kit.slot,u=reduced.matches?.72:((now-book.start)%1320)/1320;
 const c=INK[MAGIC[slot].color],f=min(1,u*1.56),s=sin(PI*f);
 const w=364,h=138;
 box(0,0,w,h,grad(0,0,0,h,'#071529','#122239','#142c42'));
 for(let i=0;i<38;i++){
  const x=i*79%w,y=9+i*i*11%114;
  if(i%9===0)star(x,y,2.7,'#b5efff66',0);
  else box(x,y,1.6,1.6,i%2?'#80acf4aa':'#80fbf85e')
 }
 for(let i=0;i<26;i++){
  const k=sin(i*1.7)*5;
  box(i*15,121+k,16,24,'#08152b');
  box(i*15,121+k,15,2,'#31545f')
 }
 const shot=(x,y,v,z,b=f,color=c,scale=1,bend=0)=>{
  if(b<=0)return;
  const point=t=>[lerp(x,v,t),lerp(y,z,t)+sin(t*PI)*bend];
  let [a,d]=point(b);
  g.globalAlpha=u>.8?min(1,(1-u)*5):1;
  for(let i=0;i<13;i++){
   const start=max(0,b-i*(slot===2?.083:.024)),end=max(0,b-(i+1)*(slot===2?.083:.024));
   if(start<=0)break;
   const [l,o]=point(start),[r,k]=point(end);
   const size=scale*(slot===2?2.55:3.7*(1-i/14));
   line(l,o,r,k,size*3,color+'36');line(l,o,r,k,size,color);
   if(i%3===0)box(l,o+sin(i*8)*5,2,1.6,'#eefffd')
  }
  halo(a,d,22*scale,color,.72);
  if(slot===1){dot(a,d,6*scale,color);dot(a,d,4*scale,'#dffdfd')}
  else star(a,d,6*scale,'#fffbe1',0);
  g.globalAlpha=1
 };
 const mark=(x,y,rad=13,col='#ff9aac')=>{
  halo(x,y,rad*2.6,col,.33);
  poly([x-rad,y,x,y-rad,x+rad,y,x,y+rad],'#3f274e',col,1.5);
  star(x,y,rad*.63,col,0)
 };
 const caster=(x,y,angle=0)=>pixie(g,x,y,2,wornLook,round(u*78),angle,2,0,'',25);
 const talent=lexicon[q].school===3;
 if(talent){
  const col=glyphColor(q),run=['wind','reverse','swiftlet','fold','current','footprint'].includes(q);
  const x=run?43+f*180:81,y=q==='fold'?30+f*70:q==='reverse'?98-66*f:q==='swiftlet'||q==='footprint'?97-56*s:78;
  if(run)for(let i=0;i<4;i++)line(x-15,y+i*5-6,x-33-i*9,y+i*5-14,2,'#9bfdef79');
  if(q==='shell'||q==='ember'||q==='bitter'){
   halo(x,y,57,col,.5);arc(x,y,33,-1.57,-1.57+T*f,col,2.7)
  }
  if(q==='listen'||q==='deft'){
   mark(181,67,13,'#ffc578');
   if(q==='listen')for(let i=0;i<2;i++)arc(181,67,17+(u*20+i*14)%28,3.76,5.66,'#ffe495',2);
   else arc(181,67,25,-PI/2,-PI/2+T*f,'#85e8ff',2)
  }
  if(q==='current')for(let i=0;i<5;i++){
   const l=250-((u*290+i*37)%225);
   line(l,36+i*16,l+32,36+i*16,1.6,'#83f6e885')
  }
  if(q==='fold'||q==='footprint'){
   const r=q==='fold'?217:54;
   line(r-35,123,r+40,123,6,'#4da398');
   if(q==='footprint')for(let i=0;i<4;i++)box(104+i*7,121,4,3,'#b4fff5')
  }
  if(['cup','tempo','stream','warmth'].includes(q)){
   const heat=q==='warmth',fill=heat?max(.5,1-u):q==='tempo'?1-.5*f:q==='cup'?min(.85,u*.7):f;
   box(120,90,101,8,'#041227');
   box(122,92,97*fill,4,heat?'#ffc989':'#84ebff');
   if(q==='cup')box(141,88,2,12,'#fae8a2');
   if(q==='stream')for(const s of [-1,1])shot(223,94+s*18,133,94,f,'#78ebff',.51)
  }
  if(q==='bitter'||q==='ember'){
   box(135,66,85,8,'#452132');
   box(137,68,q==='bitter'?17+(f>.8?6:0):max(2,55*(1-f)),4,'#ff888e');
   if(f>=.82)star(158,67,9,'#ffefa8',u*T)
  }
  if(q==='firefly')for(let i=0;i<3;i++)star(lerp(237+i*28,x,f),lerp(52+i*24,y,f)-s*24,8,'#89ffd9',0);
  caster(x,y);
  if(!run&&!lexicon[q].protect)shot(x+20,y,255,68,min(1,1.47*f));
  halo(296,68,63,col,.34);
  arc(296,68,36,0,T,col+'7a',1.5);arc(296,68,42,u*T,u*T+4.6,col,2);
  g.drawImage(book.seal,272,44,48,48)
 }else{
  const reach=q==='shade'||q==='shear'?198:q==='thread'?146:270;
  const goal=70;
  mark(reach,goal);
  caster(29,goal);
  if(q==='shade'||q==='shear'){
   g.globalAlpha=.62;caster(333,goal,PI);g.globalAlpha=1;
   shot(307,goal,reach,goal,f,'#87eaff',.84,slot===1?24:0)
  }
  if(q==='rain')shot(reach,8,reach,goal,clamp(2*f-1,0,1),'#acebff',.97,slot===1?-17:0);
  if(q==='return')shot(reach+30,goal,50,goal,clamp(u*3-1.55,0,1),'#64ffdb',1,slot===1?24:0);
  if(q==='crest'||q==='bloom'){
   arc(56,goal,17,-PI/2,-PI/2+T*max(.002,f),c,2);
   halo(56,goal,42,c,.64*f)
  }
  if(q==='fan'||q==='pair')for(const k of [-1,1]){
   const pair=q==='pair';
   shot(52,goal+(pair?k*24:0),reach,goal+(pair?0:k*61),f,k<0?c:'#86fafd',.8,pair&&slot!==2?k*(slot===1?25:13):0)
  }
  if(q==='bank'){
   shot(52,goal,163,117,min(1,2*f));
   shot(163,117,reach,goal,max(0,2*f-1),'#92ffeb')
  }else if(q!=='pair'){
   const progress=q==='crest'?max(0,2.8*f-1.8):q==='swift'||q==='quick'?min(1,f*1.38):f;
   shot(52,goal,reach,goal,progress,c,q==='crest'?1.65:1,q==='lure'?-26:slot===1?-17:0)
  }
  if(q==='echo'||q==='quick')shot(52,goal,reach,goal,max(0,u*1.59-.42),'#fff2c2',.75,slot===1?16:0);
  if(q==='ink')for(let i=0;i<f*23;i++)star(56+i*9,goal+sin(i*3)*4,2+sin(i+u*10),c,0);
  if(q==='flow'||q==='share')shot(reach,goal,52,goal,max(0,2*u-.96),'#76eaff',.56,19);
  if(q==='thread'){
   mark(319,goal,11);
   const z=clamp((u-.45)*2.5,0,1);
   mark(232,22+z*84,9,'#b8fbff');
   if(f>.71){
    line(reach,goal,319,goal,2,'#ea87ff');
    star(232,goal,4+11*max(0,1-6*abs(z-.56)),'#ffebfd',u*T)
   }
  }
  if(q==='kindle')mark(119,goal,9,'#ff9442');
  if(q==='frost')for(let i=-2;i<=2;i++){
   const left=reach+i*9;
   line(left,goal+28,left+i*3,goal+28-f*(i%2?16:23),3,'#8af4ff')
  }
  if(q==='rift')mark(335,goal,9);
  if(q==='rift'||q==='storm'){
   if(q==='storm')mark(332,40,9);
   shot(reach,goal,332,q==='rift'?goal:40,min(1,max(0,u*3-1.85)),'#b1f8ff',.73);
   if(q==='storm'){mark(316,98,9);shot(332,40,316,98,max(0,u*4-2.79),'#fff19b',.63)}
  }
  if(q==='step')shot(32,113,reach+43,113,f,'#99f5ff');
  if(q==='hunt'||q==='dawn')arc(reach,goal,24,-PI/2,-PI/2+T*max(.01,f),'#f8d689',2.5);
  if(u>.59){
   const a=(u-.59)/.41;
   const color=q==='frost'?'#8cfcff':q==='kindle'?'#ff906c':c;
   g.globalAlpha=1-a;
   if(q==='shear')for(const d of [-1,1])line(reach-35,goal+d*29,reach+35,goal-d*29,3,'#ffe6ac');
   if(q==='moon')arc(reach-44+a*74,goal,39,-1.32,1.32,'#f8d9ff',4);
   if(q==='page')line(57,goal+9,343,goal-8,3.6,'#ffefc1');
   if(q==='surf')arc(reach,goal,12+52*a,-1.1,1.1,'#96f5e8',3);
   halo(reach,goal,65,color,.74);
   for(let i=0;i<13;i++){
    const theta=q==='surf'?(i-6)*.19:i*2.4,len=a*(i%3*13+27);
    const dx=cos(theta)*len,dy=sin(theta)*len;
    if(q==='bloom'||q==='surf'||q==='comet')line(reach+.4*dx,goal+.4*dy,reach+dx,goal+dy,2,color);
    star(reach+dx,goal+dy,3.5,color,theta)
   }
  }
 }
 g.globalAlpha=1;g=prev
}
