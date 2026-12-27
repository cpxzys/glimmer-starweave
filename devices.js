// Each mechanism has a small, readable silhouette even with its glow turned off.
const relicSprites={
 bell:['211728 53334a 944640 c6763d f9ad4a ffd575 fff6c0 8affda',[
 '.......222.......','......32523......','......31513......','.....344443.....','....26656662....','....24546542....','...2564465442...','...2624646422...','...2625855232...','...2528885232...','...2524844232...','..356664466543..','..245444444332..','.36555555555432.','2777666666655552','2222222222222222','......3443......','.......65.......']],
 hammer:['1b1429 37223b 59445a 855044 ca743f f9a34b ffd378 88cacb',[
 '.......2222.......','......355553......','......386623......','...222266562222...','.3333333443333333.','277655533335556772','286322331133223682','286532236632235682','286553267762355682','286532236632235682','286322331133223682','255544433334445552','277777777777777772','225522255552225522','..22....22....22..']],
 pod:['191b31 354532 348559 69bd55 c9fb61 fffbb0 c69849 f9dd8f',[
 '......112......','...3...23..3...','...234323432...','....1455541....','..13434433321..','.2345533444321.','.2466655443421.','146566555433331','145554445343231','145544555333231','134445454333721','123334343337721','..32234333772..','...322882223...','....34..343....','....3.....3....']],
 mine:['111a38 214367 328796 42dfc5 b9ffdf 684851 ff8159 ffdd8a',[
 '.......35.......','.......24.......','..42..1331..34..','..332244442233..','...2342332322...','...2421666122...','..342167776123..','2434316788712343','3433216788712323','..322167776123..','...2221666122...','...1342222332...','..232233332232..','..33..1221..23..','.......33.......','.......32.......']],
 icicle:['182345 394478 437ce1 73cafa d0f5ff fffffd bc9cf6 d6cffc',[
 '13321233333321133','..2344554433323..','..235455434332...','..235455434332...','...2545443432....','...2545473332....','...2545434332....','....44543332.....','....45543332.....','....45644332.....','.....465332......','.....465342......','......5543.......','......554........','......553........','.......53........','.......53........','.......5.........']],
 mirror:['222140 494675 676aac 98ddff d8feff ad7fe8 efcaff fffedd',[
 '......4......','.....354.....','....35543....','...3523343...','..352274433..','..423766432..','.34267776623.','.52667877662.','5426778777624','.52667877662.','.34267776623.','..422766432..','..352274433..','...3523343...','....35543....','.....354.....','......4......']],
 sun:['2f1936 642947 92233a ca472b f57929 ffba4b ffe07b ffffd8',[
 '........6........','..6.....7.....6..','...5...474...5...','....5..575..5....','....355444553....','....533464335....','....535676535....','..4454678764544..','67774578887547776','..4454678764544..','....535676535....','....533464335....','....355444553....','....5..575..5....','...5...474...5...','..6.....7.....6..','........6........']]
};
const prints=new Map();
function relicPixel(kind,x,y,scale=3){
 let pic=prints.get(kind);
 if(!pic){
  const [palette,rows]=relicSprites[kind],colors=palette.split(' ');
  pic=buffer(max(...rows.map(s=>s.length)),rows.length);
  const p=pic.getContext('2d');
  rows.forEach((row,v)=>{
   const shift=floor((pic.width-row.length)/2);
   for(let u=0;u<row.length;u++)if(row[u]!=='.'){
    p.fillStyle='#'+colors[+row[u]-1];p.fillRect(u+shift,v,1,1)
   }
  });prints.set(kind,pic)
 }
 const smooth=g.imageSmoothingEnabled;
 g.imageSmoothingEnabled=false;
 g.drawImage(pic,round(x-pic.width*scale/2),round(y-pic.height*scale/2),pic.width*scale,pic.height*scale);
 g.imageSmoothingEnabled=smooth
}
function zoneRing(x,y,r,f,c){
 g.save();
 g.globalAlpha=.083+.083*f;dot(x,y,r,c);g.globalAlpha=.78;
 arc(x,y,r,0,T,c,1.55);
 g.setLineDash([4,9]);arc(x,y,max(2,r*(1-f)),0,T,c,2.25);
 g.setLineDash([]);
 for(let j=0;j<4;j++){
  const a=j*PI*.5+t*.56;
  star(x+r*cos(a),y+r*sin(a),4,c,a)
 }
 g.restore()
}
function tellLine(x,y,u,v,width,f,c){
 g.save();g.globalAlpha=.1+f*.1;line(x,y,u,v,width*2,c);
 g.globalAlpha=.64+.29*f;g.setLineDash([8,8]);g.lineDashOffset=-frame*.86;
 line(x,y,u,v,1.9,c);g.restore()
}
function realRay(x,y,u,v,width,c){
 line(x,y,u,v,width*2.55,c+'3b');line(x,y,u,v,width*1.35,c);
 line(x,y,u,v,width*.57,'#ffe7ba');line(x,y,u,v,width*.17,'#fffefb')
}
function pillars(d,f,on){
 const {kind:k,x,y}=d,ice=k==='icicle',bell=k==='bell',w=ice?16:bell?28:49;
 const color=ice?'#8ae8ff':'#ffb84b';
 const h=round(d.cy)+(d.armed&&!on?sin(frame*.73)*f*5:0);
 if(!ice){
  box(x-4,75,8,h-84,'#170f1a');box(x-3,75,3,h-84,'#95624d');
  for(let j=79;j<h-12;j+=14)box(x-5,j,10,6,'#ad8056')
 }
 if(d.armed&&!on){
  tellLine(x,y,x,d.end,w,f,'#ff7845');
  line(x-w,d.end,x+w,d.end,3,'#ffce7d');
  const top=h+(d.end-h)*f;
  for(const i of [-1,1])line(x+i*12,top-9,x,top+2,3,'#ffbd72')
 }
 if(d.armed&&on)line(x,y,x,h,17,color+'59');
 halo(x,h,62,color,d.armed?.79:.34);
 relicPixel(ice?'icicle':bell?'bell':'hammer',x,h,ice?2:bell?3:4);
 if(!d.armed&&triggerRadius[k])star(x+15,h-11,5+sin(t*4)*2,'#fffabd',.5);
 if(d.armed&&!on)arc(x,h,w+6,-PI/2,-PI/2+f*T,'#ff8b5a',2.8)
}
function sawWheel(x,y,n,r,c,fill,spin){
 g.save();g.translate(x,y);g.rotate(spin);
 dot(0,0,r-4,'#251426');
 for(let j=0;j<n;j++){
  g.rotate(T/n);
  poly([r*.59,-5,r+.5,-3,r*.75,6,r*.45,9],c);
  poly([r*.67,-4,r-3,-3,r*.75,4],fill)
 }
 dot(0,0,r*.63,'#361b2e');arc(0,0,r*.57,0,T,fill,3);
 dot(0,0,r*.32,c);box(-3,-3,6,6,'#fff0b6');g.restore()
}
function sprout(d,f,on){
 const {x,y}=d,hot=d.kind==='vent',w=hot?37:26,c=hot?'#ff8b41':'#b9ed70';
 halo(x,y-12,76,c,d.armed?.82:.31);
 for(let j=-2;j<=2;j++){
  const h=10+6*(2-abs(j));
  box(x+j*13-6,y-h,12,h,'#29192b');box(x+j*13-6,y-h,12,4,hot?'#c1613b':'#488462');
  if(!hot)leaf(x+j*12,y-h,-PI/2+j*.39,9,4,'#9eec88')
 }
 if(!d.armed)return;
 if(!on){
  tellLine(x,y,x,y-(hot?332:214),w,f,'#ff975e');
  for(let i=0;i<9;i++)box(x+sin(i*4)*w,y-17-(i*12+frame*2)%74,4,5,c);
  return
 }
 const h=d.height;
 for(let j=-2;j<=2;j++){
  const u=x+j*w*.38,v=y-h*(1-abs(j)*.112+.055*sin(t*17+j));
  poly([u-13,y,u-10,y-h*.44,u+sin(j)*14,v,u+9,y-h*.37,u+13,y],hot?'#f74a1dbe':'#48843d');
  poly([u-7,y,u+sin(j)*14,v,u+6,y],hot?'#ffb639':'#d5f97c');
  if(!hot)for(let i=0;i<3;i++)leaf(u,lerp(v,y,.23+.23*i),j>0?-.55:PI+.55,14,5,'#f7cd7f');
  else leaf(u,y,-1.58,h*.67,8,'#fff0ab')
 }
 halo(x,y-h*.4,78,c,.7,h/110)
}
function upward(d){
 const {x,y}=d,hot=d.kind==='draft',c=hot?'#ffc06a':'#6cfcff';
 halo(x,y-55,92,c,.39,3.9);
 for(let j=-3;j<=3;j++){
  const h=41-abs(j)*9;
  box(x+j*14-7,y-h,13,h,hot?'#6a3035':'#144466');
  box(x+j*14-7,y-h,13,4,c);
  if(abs(j)>=2)box(x+j*14-4,y-h+4,3,h-4,hot?'#db622e':'#1f7589')
 }
 for(let j=0;j<24;j++){
  const u=x+sin(j*27+t*2)*48,v=(j*17+frame*(2.39+j%3))%376;
  g.globalAlpha=(1-v/380)*.84;
  if(hot)leaf(u,y-v,-1.55,13,3,c);
  else arc(u,y-v,2+j%4,0,T,c,1.6)
 }
 for(let i=0;i<3;i++){
  const h=(i*121+frame*1.81)%359;
  g.globalAlpha=(1-h/365)*.9;
  line(x-14,y-h,x,y-h-10,3,c);line(x+14,y-h,x,y-h-10,3,c)
 }
 g.globalAlpha=1
}
function sluice(d,f,on){
 const {x,y,kind}=d,gust=kind==='gust',sign=x?-1:1,c=gust?(chapter===2?'#b2d9ff':'#ffb360'):'#58f7ff';
 const h=gust?248:65;
 if(!gust){
  for(let j=-2;j<=2;j++){
   box(x+(x?-25:0),y+j*26-12,25,24,'#16415e');
   box(x+sign*20-5,y+j*26-9,10,18,'#6a9eac');
   box(x+sign*20-3,y+j*26-5,6,10,c)
  }
  halo(x,y,70,c,.62)
 }
 if(!d.armed)return;
 const u=on?1:f*.36+.23;
 if(!gust)box(0,y-h,W,h*2,on?'#48cfff38':'#69baff13');
 for(let j=0;j<(gust?56:23);j++){
  const l=x+sign*((j*347+frame*(on?12:2))%W),v=y+sin(j*7.55+t*.72)*h;
  line(l,v,l+sign*(on?79:30),v,on?2:1,c+(on?'67':'44'))
 }
 for(let j=0;j<9;j++){
  const l=(j*170+sign*frame*(on?8:2)+W*100)%W;
  const v=y+(gust?(j%3-1)*154:0);
  for(let m=0;m<2;m++){
   const a=l+sign*m*17;
   g.globalAlpha=u;line(a,v-12,a+sign*10,v,3,c);line(a,v+12,a+sign*10,v,3,c)
  }
 }
 g.globalAlpha=1
}
function paintDevices(){
 for(const d of B.devices){
  const {kind:k,x,y,armed}=d,f=armed?min(1,d.age/d.tell):0,on=f===1;
  if(d.rest)continue;
  if(k==='bell'||k==='press'||k==='icicle')pillars(d,f,on);
  else if(k==='mine'||k==='sun'||k==='pod'){
   const c=k==='mine'?'#6cfdda':k==='sun'?'#ff893c':'#c0fe62';
   if(armed)zoneRing(x,y,k==='pod'?119:144,f,'#ff9963');
   halo(x,y,64,c,armed?.99:.53);
   relicPixel(k,x,y+sin(t*2+x)*2,3);
   if(armed)star(x,y,6+15*f,'#fff8cc',t);
   else star(x-16,y-12,4+sin(t*5+x)*1.66,'#ffffe9')
  }else if(k==='saw'){
   for(let j=0;j<W;j+=32){
    box(j,y,30,4,'#653847');box(j,y,16,1,'#db8c56')
   }
   if(armed&&!on)tellLine(x,y,W-x,y,28,f,'#ff7743');
   const l=on?d.cx:x+(x?-15:15);
   halo(l,y,64,'#fb6936',.75);
   sawWheel(l,y,14,36,'#ff8752','#fff1af',on?t*7:t)
  }else if(k==='vine'||k==='vent')sprout(d,f,on);
  else if(k==='draft'||k==='spring')upward(d);
  else if(k==='gust'||k==='jet')sluice(d,f,on);
  else if(k==='eddy'){
   halo(x,y,117,'#259ada',armed?.52:.21);
   if(armed&&!on)zoneRing(x,y,151,f,'#99eafd');
   for(let j=0;j<3;j++){
    const a=-t*(on?4:1)+j*T/3;
    for(let i=0;i<9;i++){
     const r=(on?145:62)*(1-i/10),b=a-i*.23;
     arc(x,y,r,b-.32,b+.27,i>5?'#ff9b84':on?'#6ae8ffbe':'#76efff56',1+i*.4)
    }
   }
   if(on){dot(x,y,31,'#102149ca');arc(x,y,34,0,T,'#ff907c',2.6);star(x,y,11,'#ffd985',t)}
  }else if(k==='shock'){
   const v=B.surface;
   for(const j of [-1,1]){
    const l=x+j*196;
    box(l-8,y-46,16,46,'#66415a');box(l-9,y-45,18,6,'#ffca72');
    star(l,y-46,armed?14:6,'#fff3a6',t)
   }
   if(!armed)continue;
   box(x-202,v,404,y-v,on?'#ffcc3b4f':'#ffe4672a');
   line(x-202,v,x+202,v,on?6:2,'#ffcf45');
   for(let i=-4;i<=4;i++){
    const a=x+i*43,b=v+14+(i%2===0?16:0);
    poly([a-2,b+3,a+7,b-12,a+3,b-3,a+8,b-3,a-3,b+11,a,b+3],'#ffe668')
   }
   if(on)for(let j=0;j<4;j++){
    let h=v;
    for(let u=x-196;u<x+193;u+=23){
     const b=lerp(v,y,(j+.5+sin(u*.27+frame)*.41)/4);
     line(u,h,u+23,b,2.3,'#fff7a2');h=b
    }
   }
  }else if(k==='mirror'){
   if(on)realRay(x,y,d.u,d.v,15,'#f064eb');
   else if(armed)tellLine(x,y,d.u,d.v,15,f,'#ff88d6');
   for(const [l,h] of [[x,y],[d.u,d.v]]){
    halo(l,h,62,'#d068ff',armed?.9:.42);relicPixel('mirror',l,h,3);
    if(armed)star(l,h,9+f*12,'#fff8ff',t)
   }
  }else if(k==='wheel'){
   if(armed)for(const j of [-1,1]){
    const a=on?d.spin:d.angle,u=cos(a)*j,v=sin(a)*j;
    if(on)realRay(x+42*u,y+42*v,x+373*u,y+373*v,17,'#ff642e');
    else tellLine(x+42*u,y+42*v,x+373*u,y+373*v,16,f,'#ff9b4c');
    for(const len of [139,283]){
     const l=x+u*len-v*29,h=y+v*len+u*29;
     for(const s of [-1,1])line(l+u*s*6,h+v*s*6,l-v*7,h+u*7,2.4,'#ffda76')
    }
   }
   halo(x,y,67,'#ff7528',.63);sawWheel(x,y,12,32,'#cb5741','#ff994b',t*.6);relicPixel('sun',x,y,2)
  }else if(k==='rainfire'){
   halo(x,y,53,'#ff7d52',.52);relicPixel('sun',x,y,2);
   if(!armed)continue;
   for(let i=-2;i<=2;i++){
    const l=d.u+i*81;
    tellLine(l,108,l,FLOOR,9,f,'#ff8348');
    star(l,106,8+f*7,'#ffd995',t)
   }
  }
 }
}
function paintAreas(){
 for(const h of B.areas){
  const {kind:k,x,y,r,tell}=h,f=min(1,h.age/tell),on=f===1;
  if(k==='maul'){
   const h=y-81*(1-f)-19;
   if(!on){tellLine(x-r,y,x+r,y,9,f,'#ffae6e');arc(x,y,r,PI,T,'#ff9b7c',2)}
   for(let i=-1;i<=1;i++){
    const a=x+18*i;
    box(a-9,h-25,18,35,'#224988');box(a-7,h-28,15,32,'#568cea');
    box(a-4,h-14,11,18,'#acf3ff');box(a-2,h-10,6,10,'#d2faff')
   }
   halo(x,h,69,'#96eeff',.76)
  }else if(k==='squall'){
   box(x-r,y,r*2,FLOOR-y,on?'#a068ff66':'#f0e25844');
   line(x-r,y,x+r,y,on?4:2,'#ffe892');
   for(const j of [-1,0,1]){
    const v=x+91*j;
    star(v,y-5,10,'#fff5ae',f);
    if(on)for(let i=0;i<4;i++){
     const l=y+(FLOOR-y)*i/4;
     line(v+26*sin(i+frame),l,v+26*sin(i+1+frame),l+(FLOOR-y)/4,3.1,'#fbe9ae')
    }
   }
  }else if(k==='beam'){
   if(on)realRay(x,y,h.u,h.v,r*1.47,h.ink);
   else tellLine(x,y,h.u,h.v,r+3,f,h.ink);
   star(x,y,13,'#ffe3ec',t);
  }else if(k==='acid'){
   halo(x,y,r,'#b4ec38',.72,.54);
   box(x-r,y-4,2*r,10,on?'#a1e538b7':'#c9f74748');
   for(let j=-5;j<=5;j++)arc(x+j*10,y-4-4*sin(j+frame*.1),5,PI,T,'#effb81',2)
  }else{
   const c=k==='sap'?'#ffcb55':'#ff823e';
   if(!on)zoneRing(x,y,r,f,c);
   else{
    halo(x,y,r+16,c,.91);
    arc(x,y,r,0,T,'#ff9752bf',2.45);
    for(let i=-4;i<=4;i++)leaf(x+i*r/5,y,-PI/2+.18*sin(i+t*15),r*(.7+sin(i+t*17)*.31),6,c)
   }
   star(x,y-4,9+4*f,'#ffdf84',.7)
  }
 }
}
