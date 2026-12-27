// Terrain is rendered from the same moving top edges that support the player and catch icicles.
const roomTints=[
 ['#80ffe2','#8ad9be','#b2f775','#ffbb65','#8ceccb','#fcd66c','#ffce85','#c5ef92'],
 ['#72e5ff','#6edcff','#6ee8b5','#90d8ff','#77bfff','#feb0ce','#88fff7','#6ceef2'],
 ['#b1deff','#d3f6ff','#ecbbff','#adefff','#acbfff','#f6d999','#98ffd1','#b3dfff'],
 ['#ff9959','#ff7943','#ffc567','#ffb453','#ff9169','#ffb578','#ffe593','#ff9a66']
];
function bakePlank(p,rand){
 const w=p[2],shape=p[3],saved=g,stamp=buffer(Math.ceil(w/2)+12,69);
 const a=chapter,hue=B.tint;
 const deck=shape==='lift'||shape==='raft',cap=shape==='cap',crystal=a===2||shape==='crack',coal=a===3;
 const dark=['#17222b','#101730','#192345','#271523'][a];
 const stone=deck?'#594337':cap?'#506943':crystal?'#395886':coal?'#613245':a?'#24536b':'#325659';
 const ledge=deck?'#e4b272':cap?'#bafd74':crystal?'#a6deff':shape==='char'?'#ff7752':hue;
 g=stamp.getContext('2d');g.setTransform(.5,0,0,.5,6,15);
 if(!deck){
  for(let i=0;i<w;i+=5){
   const f=sin(PI*i/w),deep=14+round((14+rand()*15)*f*f);
   const shade=rand();
   box(i,7,5,deep+5,dark);
   box(i,7,4,deep*.61,shade<.54?stone:stone+'95');
   if(crystal&&shade>.61){
    const d=deep+10+floor(rand()*28);
    poly([i,11,i+7,10,i+2,d],'#4474a7');box(i+2,16,2,(d-21)*.7,'#97cde2')
   }
   if(shade>.8&&a<2){
    const h=16+floor(rand()*27);
    box(i,deep,2,h,stone);
    for(let j=0;j<h-3;j+=7)box(i+(j%2?-4:1),deep+j,5,4,a?'#59aaa6':'#579164')
   }
  }
 }else{
  for(const side of [10,w-39]){
   box(side,8,30,17,'#22192a');
   box(side+4,12,22,8,stone);
   box(side+8,14,13,4,shape==='raft'?'#71eaea':'#ffb457')
  }
  box(7,14,w-14,4,'#c19965')
 }
 for(let i=0;i<w;i+=22){
  const ww=min(21,w-i);
  box(i,0,ww,15,'#070f20');box(i,1,ww,10,stone);
  box(i,3,ww,2,ledge+'bb');box(i,8,ww*.81,2,'#080c2588');
  if(rand()>.32)box(i+1,12,ww-2,3,stone+'dd')
 }
 box(0,0,w,2,ledge);box(0,1,w,1,'#fff1d48c');
 if(cap){
  for(let i=0;i<w;i+=8){
   const h=floor(7+8*sin(PI*i/w));box(i,1,8,h,'#60b491');
   box(i,1,6,4,ledge);box(i,h-4,5,5,'#355263');
   if(rand()<.4)box(i,-3,5,5,'#f8ffc5')
  }
 }else if(!deck){
  for(let i=7;i<w-10;i+=7){
   const u=rand();
   if(u>.65)box(i,-3,6,4,ledge+'aa');
   if(!a&&u>.59)box(i+2,-7,2,7,'#7cd89d');
   if(a===1&&u>.76){box(i,-10,3,11,'#65b693');box(i+3,-14,4,6,'#90f2b3')}
   if(coal&&u>.86)box(i,8,3,15,ledge+'a6')
  }
 }
 for(const x of [6,w-10]){
  box(x-3,-6,10,19,dark);box(x-1,-9,6,12,stone);
  box(x,-8,4,4,'#fff3c1');box(x-1,1,6,2,ledge)
 }
 g=saved;p.stamp=stamp
}
function terrainArt(){
 const col=B.tint;
 for(const p of B.platforms){
  const [x,y,w,tag]=p,u=x+w/2;
  if(p.off){
   if(p.off<=32){
    g.globalAlpha=.3+.15*cos(p.off*.48);
    line(x,y,x+w,y,2.8,col);g.globalAlpha=1
   }
   continue
  }
  if(tag==='lift'){
   for(const i of [x+9,x+w-9]){
    line(i,0,i,y-6,3,'#0b102699');
    for(let j=y-14;j>0;j-=19)box(i-2,j,4,7,'#c29f6b88');
    halo(i,y-7,29,'#ffac4f',.57)
   }
  }
  g.imageSmoothingEnabled=false;
  g.drawImage(p.stamp,x-12,y-30,p.stamp.width*2,138);
  g.imageSmoothingEnabled=true;
  halo(u,y,w*.74,col,.21,.15);
  for(const i of [x+8,x+w-8])halo(i,y-5,25,col,.59);
  if(tag==='cap'){
   for(let k=-1;k<=1;k++){
    const xx=u+k*21,o=sin(t*4+k)*2;
    line(xx-5,y-11+o,xx,y-17+o,2,'#ecffb9');line(xx,y-17+o,xx+5,y-11+o,2,'#ecffb9')
   }
  }else if(tag==='crack'){
   const n=3+floor(p.load/8);
   for(let i=1;i<n;i++){
    const xx=x+w*((i*.382)%1);
    line(xx,y-1,xx-7,y+7,3,'#0c2d60');line(xx-7,y+7,xx-2,y+15,2,'#17335b')
   }
   if(p.load>5)box(x,y-2,w*min(1,p.load/plateLife()),4,'#ffab74')
  }else if(tag==='char'){
   const f=p.hot?1:p.load/plateLife();
   box(x,y-3,w,3,'#e9513e');
   if(f>0){
    box(x,y-4,w*f,5,'#ffcc58');
    for(let j=0;j<9;j++){
     const xx=x+(j+.6)*w/10,ht=(12+8*sin(t*19+j*4))*f;
     leaf(xx,y,-1.56,ht,6*f,'#fc4d38');leaf(xx,y,-1.53,ht*.64,4*f,'#ffe062')
    }
   }
  }else{
   g.save();g.translate(u,y+8);g.rotate(PI/4);
   box(-8,-8,16,16,'#0f1727');box(-6,-6,12,12,col+'94');box(-4,-4,8,8,'#101832');
   star(0,0,4+sin(t*2+p.index),col);g.restore()
  }
 }
}
function battleSky(){
 const z=chapter,d=realmCatalog[z],view=B.room.view;
 B.tint=roomTints[z][(B.room.level-1)%8];
 const lastG=g,image=buffer(W,H);g=image.getContext('2d',{alpha:false});
 const c=B.tint;
 const back=view<4?vistas[d.art[view]]:vistas['atlas'+z];
 g.imageSmoothingEnabled=true;
 if(view<4){
  if(view===3){
   const sw=back.width*.81,sh=back.height*.81;
   g.drawImage(back,(back.width-sw)/2,0,sw,sh,0,0,W,H)
  }else g.drawImage(back,0,0,W,H)
 }else{
  const j=view-4,sw=back.width/2,sh=back.height/2;
  g.drawImage(back,j%2*sw+4,floor(j/2)*sh+4,sw-8,sh-8,0,0,W,H)
 }
 box(0,0,W,H,grad(0,0,0,H,'#03071be0','#050a1c88','#080b2096','#060a1c9c','#030611'));
 g.drawImage(shade,0,0);
 const flag=['#28474a','#1d4357','#2f476c','#573039'][z];
 let v=97142+B.room.level;
 const rand=()=>((v=(Math.imul(v,1664525)+1013904223)>>>0)/4294967296);
 for(const p of B.platforms)bakePlank(p,rand);
 for(let i=0;i<W;i+=7){
  const h=6+floor(rand()*33);
  box(i,FLOOR+4,7,h,flag+'99');box(i,FLOOR+9,4,h*.72,flag);
  if(rand()>.82)box(i,FLOOR-2,4,5,c+'c2')
 }
 for(let i=0;i<W;i+=32){
  box(i,FLOOR,31,14,'#0a1625');box(i,FLOOR+1,30,10,flag);box(i,FLOOR+2,29,2,c+'ae');
  if(rand()>.3)box(i,FLOOR+7,23,2,'#10172d99')
 }
 for(let i=0;i<10;i++)halo(i*159,FLOOR,161,c,.18,.29);
 box(0,FLOOR,W,1,c);box(0,FLOOR+15,W,100,grad(0,FLOOR+15,0,H,'#02041500','#030615dc','#040817'));
 g=lastG;B.back=image
}
function weatherArt(){
 const sky=B.room.sky,c=B.tint;
 const wet=sky==='rain'||sky==='storm',gust=sky==='sleet',snow=chapter===2;
 const falling=wet||snow||sky==='leaf'||sky==='ash';
 const airflow=B.blow*46+(gust?-70:sky==='ash'?34:8);
 if(sky==='aurora'||sky==='kelp'||sky==='mist'||sky==='steam'||sky==='spore'){
  const hot=sky==='steam',r=sky==='aurora'?2.5:1.44;
  for(let i=0;i<5;i++){
   const y=299+sin(t*.23+i*2)*108;
   halo(90+i*315+cos(t*.21+i)*100,y,166,hot?'#b29983':c,hot?.13:.12,r)
  }
 }
 if(sky==='storm'&&B.at%350<7&&B.at>0&&!reduced.matches)box(0,0,W,H,'#87ccff15');
 const lean=B.lean?47:84,clock=reduced.matches?.24*t:t;
 for(let i=0;i<lean;i++){
  const x=(i*719.4+sin(i+clock*.7)*19+clock*airflow%W+W)%W;
  const speed=wet?410:gust?123:snow?44:30;
  const y=((i*239.1+(falling?1:-1)*clock*(speed*(.49+i%13/13))%H+H)%H);
  const w=1+floor((sin(t*1.6+i*.241)+1)*1.58);
  g.globalAlpha=.1+.12*w;
  if(wet||gust)line(x,y,x+(gust?7:4),y-(gust?6:16),1.3,c);
  else if(sky==='leaf'||sky==='ash')leaf(x,y,t*1.8+i,w*2.6,w*(sky==='leaf'?.92:.6),i%3?c:'#da7d59');
  else if(chapter===1&&w>=3)arc(x,y,w+.7,0,5,c,1.12);
  else if(sky==='diamond'&&w>=3)star(x,y,w,c,i);
  else{
   if(w===4&&i%2===0)halo(x,y,12,c,.53);
   box(round(x),round(y),w,w,i%3||snow?c:'#ffda88')
  }
 }
 g.globalAlpha=1
}
function fluidArt(){
 const y=B.surface;
 if(!y)return;
 const hot=chapter===3,c=hot?'#ff9441':'#40e4fc';
 const tint=grad(0,y,0,FLOOR+49,...(hot?['#ff9f339e','#bd352bc5','#5b1728fe']:['#4fcafb43','#0b6ae58a','#082856b7']));
 box(0,y,W,FLOOR+40-y,tint);
 for(let x=0;x<W;x+=8){
  const k=sin(x*.036+t*3.1)+sin(x*.061-t*2.8);
  box(x,y-2+k*2,9,hot?5:3,hot?'#ffce65':'#8ff5ff');
  if(k>.46)box(x,y+9+7*k,13,2,c+'a5')
 }
 for(let i=0;i<26;i++){
  const x=i*56,y1=y+sin(t*2.5+i)*3;
  halo(x,y1,61,c,hot?.51:.26,.62);
  if(hot)box(x+sin(t+i)*20,y1-(t*47+i*32)%44,3,4,'#ffd559')
 }
}
function ambient(){
 g.drawImage(B.back,0,0);
 weatherArt();fluidArt();terrainArt();paintDevices();paintAreas()
}

