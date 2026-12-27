// 所有几何尺寸以 390 × 844 的画面为基准，四周多绘制一圈供震动和宽屏裁切。
window.OfficeArt=function(c){
'use strict';
const ink='#392128',wood='#824331',cream='#fff5cf',gold='#ffbf2b',red='#f54426',mint='#49d5af',skin='#ffb16a',hair='#332433',pi=Math.PI;
const {sin,cos}=Math;
let time=0,wave=0,home=false,redLight=false,slack=0,mode='phone',scared=false;
function at(x,y,angle,scale,draw,sy=scale){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,sy);draw();c.restore()}
function fade(a,draw){c.save();c.globalAlpha*=Math.max(0,Math.min(1,a));draw();c.restore()}
function grad(y,h,...colors){const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g}
function paint(p,f,s,l){if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke(p)}}
function path(d,f,s=ink,l=2.6){paint(new Path2D(d),f,s,l)}
function line(d,s=ink,l=2){path(d,null,s,l)}
function rect(x,y,w,h,r,f,s=ink,l=2.5){const p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,f,s,l)}
function dot(x,y,r,f,s=null,l=2,ry=r){const p=new Path2D();p.ellipse(x,y,r,ry,0,0,pi*2);paint(p,f,s,l)}
function text(v,x,y,size,f=ink,s=null,l=2,angle=0){at(x,y,angle,1,()=>{
 c.font='750 '+size+'px system-ui, sans-serif';c.textBaseline='middle';c.textAlign='center';
 if(s){c.strokeStyle=s;c.lineWidth=l;c.strokeText(v,0,0)}c.fillStyle=f;c.fillText(v,0,0);
})}
function bold(v,x,y,size,f=ink,outline=cream,width=4,angle=0){text(v,x,y,size,f,outline,width,angle);text(v,x,y,size,f,f,size*.032,angle)}
function glow(x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,0,g,null)}
function star(x,y,r,f=gold,angle=0){at(x,y,angle,r/10,()=>path('M0 -14 Q2 -2 10 0 Q2 2 0 14 Q-2 2 -10 0 Q-2 -2 0 -14Z',f,ink,1.7))}
function heart(x,y,r,angle=0){at(x,y,angle,r/10,()=>{path('M0 10 C-25 -4 -6 -16 0 -6 C6 -16 25 -4 0 10Z','#ff4770',ink,1.7);dot(-5,-4,2,'#fff')})}
function rays(x,y,n,color,length,r=0){at(x,y,r,1,()=>{for(let i=0;i<n;i++){c.rotate(pi*2/n);path('M0 27 L-19 '+length+' L26 '+length+' Z',color,null)}})}
function note(x,y,r,color='#ffdf68',a=0){at(x,y,a,r,()=>{rect(-18,-16,36,35,1,'#96541c32',null);path('M-19 -18H18V9L9 18H-19Z',color,'#af683d',1.4);path('M9 18V9H18','#fffbca','#b17c42',1);rect(-8,-22,16,7,0,'#fffcdbb0',null);line('M-11 -6H11M-11 0H4M-11 6H1','#a95c35',1.6)})}
function clock(x,y,str){at(x,y,-.045,1,()=>{
 dot(2,4,34,'#85563d42');dot(0,0,33,'#458978','#754533',2.8);dot(0,0,28,'#fff7d4','#905637',1.6);
 for(let i=0;i<12;i++)at(0,0,pi*i/6,1,()=>line('M0 -24v'+(i%3?2:4),wood,i%3?1.4:2.6));
 const [h,m]=str.split(':').map(Number);at(0,0,(h+m/60)*pi/6,1,()=>line('M0 1V-14',ink,3.8));at(0,0,m*pi/30,1,()=>line('M0 0V-20',ink,2.4));dot(0,0,3.5,red,ink,1);
})}
function plant(x,y,r){at(x,y,0,r,()=>{
 dot(0,3,33,'#73341a49',null,0,7);
 for(let i=0;i<7;i++)at(0,-28,[1,-1.12,.49,-.49,0,.89,-.72][i],i>4?.58:1,()=>{
   path('M0 0 Q-27 -30 -3 -63 Q16 -52 9 -23 Q7 -8 0 0Z',grad(-62,57,i%2?'#bfec65':'#78d865','#268867'),'#47452a',2.6);
   line('M0 -6Q-5 -23 -1 -46','#427849',1.9);line('M-7 -39L-6 -46','#faffb0',2.3);
 });
 path('M-23 -32H23L17 -3Q0 4 -17 -3Z',grad(-34,34,'#f5c473','#fffad4'),'#583223',2.6);rect(-26,-37,52,10,4,cream,'#583223',2.6);
 dot(-6,-16,1.8,ink);dot(6,-16,1.8,ink);line('M-3 -14q3 4 6 0',ink,1.4);
})}
function room(s){
 const warm=s.mode==='endless'?0:s.shiftIndex;
 rect(-100,-140,600,1180,0,grad(-100,700,'#ffe69f','#ffe9b8','#ffd391','#ed985e'),null);
 rays(192,135,24,'#fffada51',500,time*.015);
 for(let i=0;i<55;i++)for(let j=0;j<11;j++)dot((i%2)*4+j*42,i*9,1.05,'#c4752233');
 const base=home?428:448;
 rect(-100,base,600,300,0,'#e6ad77',null);rect(-100,base-10,600,15,0,'#d59365','#ae6841',2);
 for(let i=-5;i<5;i++)line('M'+(200+i*66)+' '+(base+5)+' l'+(i*42)+' 112','#c98853',1.8);
 at(-10,home?142:145,-.055,1,()=>{
  rect(-116,-8,235,255,5,'#c2814d','#a9592f',3);rect(-111,-3,223,245,4,'#ffffdb','#eeae5e');
  rect(-108,1,214,237,0,grad(0,240,'#66ccef','#fff6c7','#ffec86'),null);
  for(let i=0;i<6;i++)rect(i*25-20,142+cos(i*7)*24,23,110,0,'#e1bc8e',null);
  for(let i=0;i<13;i++){const y=i*17;path('M-110 '+y+' h217l5 9h-224Z',i%2?'#fff6bc':'#ffedac','#d3954a',1.4)}
  line('M85 2v150M91 2v146','#bc8948',1.4);dot(85,154,3,'#99704a');rect(-112,234,237,15,2,'#fff4c6','#ab673b',2.2);
 });
 rect(125,home?247:267,105,112,5,'#efa657','#bb7243',2.2);rect(131,home?253:273,93,100,2,'#d39054','#ffd792',2);
 note(151,home?274:301,.98,'#ffeb65',-.09);note(197,home?281:309,1,'#ff9875',.12);note(162,home?320:343,.9,'#b2f1c3',.09);
 for(let i=0;i<5;i++)path('M-100 '+(190+i*40)+'l550 220v'+(i%2?19:31)+'l-550 -220Z','#fffacf55',null);
 glow(41,275,247,'#fffddb99');plant(60,home?432:438,1.32);
 clock(home?66:151,home?270:235,s.clock);
 if(warm)fade(.055*warm,()=>rect(-100,-140,600,800,0,'#ff6e22',null));
}
function mug(x,y,r,fill=cream){at(x,y,.06,r,()=>{
 path('M20 -15Q47 -19 39 0Q32 14 19 11',null,ink,10);path('M20 -15Q47 -19 39 0Q32 14 19 11',null,fill,5);
 path('M-24 -22L-20 14Q0 24 20 14L24 -22Z',fill,ink,3);dot(0,-22,24,'#693825',ink,3,6);line('M-14 -22q8 -4 18 -2','#f4b576',2);
 text('薪',0,0,19,red);for(let i=0;i<3;i++)at(i*12-12,-33-sin(time*4+i)*4,0,1,()=>line('M0 0C10 -12 -9 -12 1 -24','#fffadc',3));
})}
function silhouette(fake){
 path('M-56 173Q-85 55 -32 48Q-65 27 -43 0Q-38 -28 -8 -32Q24 -38 37 -14Q50 -20 53 1L47 10Q62 39 31 50Q64 50 63 99Q91 135 58 173Z','#3e3239',ink,3);
 path('M-26 54L-5 92L27 53Z','#f4d998',null);path('M-10 62L5 62L1 72L12 111L-3 124L-16 109L-6 72Z',red,ink,2.4);
 for(const i of [-1,1])at(i*21,14,-i*.21,i,()=>{rect(-18,-9,36,19,4,'#fff9b4',ink,3);line('M-7 6L4 -7M1 6L12 -7','white',3)},1);
 line('M-7 37Q0 31 8 37','#f8ac72',3);
 path('M38 65Q68 98 74 55L97 72Q88 124 50 108Z','#3e3239');
 if(fake)mug(44,54,.78);else at(78,50,0,.82,()=>{rect(-16,-12,34,31,7,ink);rect(11,-8,14,16,6,null,ink,5);line('M-6 -19q8 -8 0 -18','#fff5cd',3)});
}
function door(t,reveal){
 const x=home?233:210, y=home?234:204, h=home?227:263;
 const p=t?(redLight?1:t.elapsedMs/t.warnMs):home?.88:0, fake=t&&t.kind!=='real';
 if(t){fade(.1+.46*p,()=>at(275,434,-.12,1,()=>{
   path('M-46 -20H56L-46 31L-146 27Z','#583339',null);
   at(-40-106*p,8+20*p,.07,.44+.53*p,()=>{
    dot(0,0,86,'#533338',null,0,18);dot(-74,0,38,'#533338',null,0,12);
   });
  }))}
 at(x,y,0,1,()=>{
  rect(-5,-4,150,h+5,4,'#b5754e','#904728',3);rect(1,1,138,h,2,'#ffe1a1','#764633',2.6);
  rect(7,6,126,h-10,1,grad(0,h,'#8edac3','#f3e6aa','#79b29f'),'#6d4432',2.3);
  c.save();c.beginPath();c.rect(8,7,124,h-12);c.clip();
  path('M5 100L67 4H94L8 146ZM15 163L133 9V29L16 182Z','#ffffff45',null);
  if(p||reveal){
   const q=reveal?.96:p;
   let dx=reveal?(reveal.kind==='passby'?155: -136)*reveal.progress:0;
   at((home?70:59)+dx,home?76:107-q*17,home?-.13:sin(time*4)*.038,home?.82:.48+q*.63,()=>{
     fade(.16+.84*q,()=>silhouette(fake||reveal));
   });
   if(!redLight)rect(7,6,126,h,0,'rgba(246,255,217,'+(1-q)*.43+')',null);
   if(t?.kind==='bluff'){c.setLineDash([4,5]);line('M103 124 Q137 58 93 58 H78',cream,3);c.setLineDash([]);line('M87 50L76 58L87 66',cream,3)}
  }
  c.restore();
  rect(25,12,91,28,6,'#317367',ink,2.3);text('老板办公室',70,26,14,cream,cream,.5);
  rect(9,135,10,31,4,'#835037');rect(9,138,28,8,4,'#ffc556');
  if(redLight){
   path('M133 3L163 -5L163 277L133 261Z','#ab6041',ink,2.7);
   path('M137 11L158 5L158 262L137 256Z','#8eac91',wood,2);dot(151,135,5,gold,ink,2);
  }
  if(p){fade(p,()=>{rect(137,4,3+p*3,h,1,'#ffff9c',null);glow(139,128,42,'#ffef84d9')})}
 });
}
function monitor(x,y,left,s){at(x,y,left?.12:-.12,left?1:-1,()=>{
 rect(-12,64,29,100,3,'#565567');rect(-40,150,84,10,4,'#827589');
 rect(-72,-16,155,150,9,'#56536a',ink,3.5);rect(-76,-16,153,146,8,'#77728b',ink,3.5);
 rect(-69,-9,139,122,3,left?'#263751':'#fcf6d9',ink,2.8);
 rect(-68,-8,137,13,2,left?'#596078':'#2b9986',null);
 for(let j=0;j<3;j++)dot(-58+9*j,-2,2.5,['#ff6958','#ffd467','#69ebb8'][j]);
 if(left){
  for(let i=0;i<14;i++){
   const y=10+((i*7+(s.holding?0:time*65))%98);
   let x=-62;for(let k=0;k<4;k++){let w=8+(i*13+k*3)%20;rect(x,y,w,2.8,1,['#ff955f','#80dfff','#f58cf2','#ffe885','#5af0be'][(k+i)%5],null);x+=w+4}
  }
 }else{
  for(let i=0;i<12;i++)line('M-66 '+(10+i*8)+'h132','#80b7a7',.7);
  for(let i=0;i<6;i++)line('M'+(-62+i*23)+' 6v104','#80b7a7',.7);
  rect(-63,15,78,47,2,'#fffce6','#2f9477',1.4);
  for(let i=0;i<6;i++){const h=10+i*4+5*sin(time*4+i);rect(-58+i*12,56-h,8,h,1,[mint,'#ff8060',gold][i%3],null)}
  line('M-56 29L-40 36L-29 20L-12 26L6 18','#e54c29',2.2);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)rect(-59+i*22,68+j*8,12,3,1,i===1?'#eb7453':'#417876',null);
 }
 path('M-64 110L-17 -6H13L-34 110Z','#ffffff18',null);dot(0,121,3,'#a0ffad');
 note(-47,127,.8,left?'#ffe261':'#ffa079',.05);
},1)}
function table(y){
 rect(-100,y,600,650,0,grad(y,390,'#efaa64','#ffca82','#ec965b','#ffc17a'),wood,3);
 for(let i=0;i<70;i++)at((i*139)%550-110,y+7+i*6,-.03,.65+sin(i)*.25,()=>line('M-100 1q50 3 70 0t79 0t74 -2','#b95a252f',2.5));
 for(let i=0;i<10;i++)line('M-90 '+(y+30+i*53)+'l580 -14','#a051252f',1.5);
 rect(-100,y+172,600,20,3,'#c37343',wood,3);rect(-100,y+192,600,190,2,'#d9854d',wood,3);
 rect(29,y+203,331,78,10,'#ef9d57',wood,2.3);rect(149,y+217,92,15,7,'#b05733',wood,2);rect(148,y+215,92,11,5,'#ffca79',wood,2);
 star(57,y+235,13,cream,.23);heart(326,y+242,14,.25);
}
function keyboard(y,working){at(192,y,-.035,1,()=>{
 path('M-103 -26H100L119 21V29L114 34H-114L-119 28V20Z','#534354',ink,3);
 path('M-103 -28H100L118 23L112 27H-114L-118 23Z','#302936',ink,3);
 for(let i=0;i<5;i++)for(let j=0;j<14;j++){
  const jump=working?Math.max(0,sin(time*28+i*3+j*8)*4):0;
  const x=(j-7)*(14+i*.52),dy=i*10-23-jump;
  rect(x,dy,13,9.5,2,['#ff6e96','#ffd253','#84ffc2','#6abfff','#c687ff'][(j+Math.floor(time*3))%5],null);
  rect(x,dy-1,12,7,1.7,j===0||j===13?'#ff986f':i===4?mint:'#fff4cb',ink,1.1);
  rect(x+4,dy+1,4,1.7,.6,'#986763',null);
 }
 rect(-42,17,80,8,2,'#88e9d2',ink,1.1);
});at(337,y,-.25,1,()=>{dot(3,4,18,'#6f332c54',null,0,27);dot(0,0,17,cream,ink,2.4,25);line('M0 -24V-4M-16 -4H16',ink,1.5);rect(-3,-17,6,10,2,mint,ink,1.5)})}
function tea(x,y,r){at(x,y,.08,r,()=>{
 path('M-24 -55L-18 7Q0 15 18 7L24 -55Z',grad(-50,60,'#fff1cc','#ffca72','#de8546'),ink,3);
 for(let i=0;i<8;i++)dot(-13+(i%4)*8+Math.floor(i/4)*3,3-Math.floor(i/4)*8,4.2,'#502631');
 rect(-13,-90,8,40,2,'#fa6952',ink,2.4);rect(-27,-60,54,10,4,'#fff7d7',ink,3);line('M15 -44L13 -18','#fff8d4',4);
 dot(-3,-28,13,'#fff7c8',ink,1.6);heart(-3,-28,7,-.1);
})}
function clutter(y){
 at(361,y-24,.08,1,()=>{for(let i=0;i<4;i++){rect(-43,-i*11,99,11,2,'#fff1c6','#794331',1.8);line('M-38 '+(4-i*11)+'h65','#daaa73',1.4);rect(-47,-i*11-3,100,4,1,i%2?'#65c8aa':'#ff8854',wood,1.4)}});
 plant(370,y-58,.55);note(365,y+44,.81,'#ffdf5c',.19);
 at(46,y-43,-.16,1,()=>{rect(-22,-33,43,54,5,'#87bea3',ink,2);rect(-26,15,52,10,4,'#d5edbb',ink,2)});
 dot(36,y+27,31,'#7b332239',null,0,10);tea(30,y+18,.94);
}
function drop(x,y,r){at(x,y,.17,r,()=>{path('M0 -12 Q-13 8 0 9Q12 8 0 -12Z','#6ddaf5',ink,1.7);dot(-2,3,2,'#fff')})}
function eyes(work,game){
 for(const i of [-1,1])at(35*i,1,0,i,()=>{
  dot(0,7,22,'#c46b4b',null,0,12);
  dot(17,22,17,'#ff8969',null,0,9);
  line('M8 24l4 -6M16 25l4 -6M24 25l4 -6','#ee5943',2);
  if(scared||work){
    dot(0,-1,22,'#fffdf4',ink,3.3,scared?24:21);
    dot(-4,scared?2:3,scared?3.6:8,ink);if(!scared)dot(-6,0,2.7,'white');
    line('M-20 -26Q2 -37 17 -26',ink,5);
  }else if(game){
    dot(0,0,22,ink);star(0,0,16,gold);
  }else if(mode==='fanmilk')line('M-17 3Q-5 -15 16 -2',ink,5);
  else{
    path('M-21 5Q-5 28 17 8L21 -6Q5 0 -21 5Z','#fffeed',ink,2.6);
    dot(i===1?-9:5,6,7.6,ink,null,0,7);dot(i===1?-11:3,3,2,'#fff');
    line('M-21 5Q3 0 23 -8',ink,4.8);
    if(i===1)line('M-14 -13Q-1 -27 18 -21',ink,5.6);else line('M-15 -9Q-4 -6 17 -14',ink,5.4);
  }
 },1);
}
function face(work){
 const hot=!work&&mode==='spicy',sleep=!work&&mode==='sleepmask',wind=!work&&mode==='fanmilk';
 for(const i of [-1,1])at(81*i,12,-.16*i,i,()=>{dot(0,0,17,skin,ink,3.6,19);line('M1 -4Q12 -9 7 4L2 5','#ac503d',2.6)},1);
 path('M-78 -34Q-78 -76 -8 -73Q73 -76 79 -29L81 6C100 65 42 68 0 69Q-99 70 -80 7Z',grad(-49,120,...(scared?['#4199bd','#9de2df','#ffda9d']:['#ffa564','#ffe6aa','#ffd293','#ffad64'])),ink,4);
 path('M-75 -24Q-24 -62 66 -28L74 -9Q62 -18 51 -24Q48 -17 32 -15L34 -24Q15 -13 -17 -16L-12 -25L-63 -14L-72 7Z','#ee874956',null);
 if(!sleep)eyes(work,mode==='gamepad'&&!work);
 if(scared){
  for(let i=-3;i<=3;i++)line('M'+(i*15)+' -36v12','#374365',2.3);
  path('M-24 48Q-18 19 -2 30Q13 20 25 48L16 45L9 52L-1 45L-13 50Z','#532836',ink,3);
 }else if(work){
  path('M-20 32L18 30Q14 50 -17 44Z','white',ink,3);line('M-9 34v8M4 32v10','#cc8e72',1.4);line('M-27 33l5 -6M21 26l6 6',ink,2.6);
  drop(67,2+8*wave,1.1);drop(-84,-13+8*wave,.68);
 }else if(sleep){
  rect(-80,-20,160,34,13,'#26324b');path('M-64 -19Q-40 -30 0 -22Q63 -35 66 -7Q72 27 35 26Q14 27 0 15Q-23 31 -49 23Q-77 16 -64 -19Z',grad(-26,54,'#8f69cf','#4c3d8d'),ink,4);
  text('摸',0,-2,26,cream,cream,1);star(-42,0,9);star(42,0,9);dot(-7,43,9,'#723337',ink,2,7);
  const r=9+(time%2)*12;dot(8+r*.77,34+r*.5,r,'#b9faffb5','#457498',2);dot(5+r*.52,34,r*.28,'#fff');
 }else if(wind){dot(1,37,10,'#fc6f6c',ink,3,7);line('M-9 32Q1 37 9 32',ink,2)}
 else {
  if(hot)path('M-34 26Q3 45 41 18Q39 67 -1 59Q-33 58 -34 26Z','#f53724','#e73c20',6);
  path('M-33 25Q-2 42 39 17Q32 56 3 55Q-22 55 -33 25Z','#6a2033',ink,3.5);
  path('M-27 29Q-1 42 36 21L30 31Q-4 46 -22 35Z','#fffaf0',null);
  path('M-12 49Q2 40 20 48Q7 59 -12 49Z','#ff7480',null);line('M34 16l9 3M-36 29l4 -7',ink,3);
 }
 if(!sleep)line('M-3 18L-1 15L3 18','#ad4d31',2.4);
 // 后脑和刘海分层，风扇只吹动上层发梢。
 path('M-79 11Q-96 -8 -92 -38L-101 -31Q-108 -67 -78 -77Q-91 -82 -89 -95Q-73 -85 -46 -96Q-18 -111 15 -96Q56 -108 78 -78L92 -84L87 -70Q109 -41 81 8L73 -17L64 -40Q53 -26 29 -24L35 -37Q14 -22 -12 -29L-5 -41Q-33 -26 -58 -31L-54 -44Q-73 -34 -79 11Z',grad(-110,95,'#523439','#302431','#211c28'),ink,4);
 path('M-84 -55Q-59 -87 -19 -83L-36 -75Q-6 -88 27 -76L14 -73Q56 -71 67 -52Q37 -64 17 -59L25 -65Q-6 -60 -31 -57L-24 -64Q-59 -59 -84 -55Z','#654447',null);
 line('M-76 -64l9 -6M-62 -71l11 -4M64 -40l5 10','#986254',3);
 at(-14,-92,(wind?.7+.43*sin(time*23):.11*wave),1,()=>{
  path('M-2 0Q-6 -34 20 -31Q38 -26 23 -16Q25 -29 13 -24Q4 -19 6 0',hair,ink,3);
  path('M1 1Q-11 -25 -29 -18Q-16 -15 -8 3',hair,ink,3);
 });
 if(wind)at(38,-43,.4*sin(time*29),1,()=>path('M0 -6Q-22 26 -73 18Q-37 5 -20 -15',hair,null));
}
function hand(x,y,a,r=1){at(x,y,a,r,()=>{
 path('M-17 12Q-24 -3 -13 -8Q-8 -19 1 -14Q9 -19 14 -8Q21 -6 17 4Q22 13 5 17Q-9 20 -17 12Z',grad(-14,31,'#ffe7aa','#ffae62'),ink,3.2);
 line('M-12 -7Q-5 -10 -4 -2M0 -12L5 -5M12 -6L13 1','#b95838',1.9);
})}
function phone(x,y,a,r=1){at(x,y,a,r,()=>{
 rect(-30,-46,60,93,10,'#33786d',ink,3.6);rect(-30,-46,56,88,9,grad(-45,90,'#70efc9','#21b7a6'),ink,3);
 rect(-24,-40,23,22,6,'#247d74',ink,1.6);dot(-16,-33,5,ink);dot(-9,-25,5,ink);dot(-17,-35,1.5,'white');dot(-7,-34,2,cream);
 path('M-13 5Q0 -7 10 5L17 -2L17 13L10 7Q1 20 -13 5Z','#ffde67',ink,2);dot(-6,5,1.6,ink);line('M10 -38h9v15','#d0ffef',3);
})}
function bag(x,y,a,r){at(x,y,a,r,()=>{
 path('M-35 -42L-26 -39L-16 -43L-8 -38L4 -42L10 -37L26 -44L34 -42L30 -8L36 42L-35 42L-30 4Z',grad(-42,84,'#ff7741','#fa3020','#bc1723'),ink,3.6);
 path('M-30 -21L31 -33L32 11L-31 23Z','#ffe74d',ink,1.8);bold('辣条',1,-4,23,'#d11e18',cream,3,-.19);line('M-26 34H27M-27 29H6','#ffaf37',2);line('M-25 -33v8','#fff5b1',3);
})}
function pad(){
 path('M-58 3Q-48 -26 -23 -15H23Q49 -26 58 3L73 41Q72 65 52 55L25 33H-25L-54 56Q-78 60 -71 35Z','#564c9c',ink,4);
 rect(-23,-9,46,33,7,'#262443');rect(-15,-4,30,5,2,'#39f6ed',null);line('M-49 7h21M-39 -4v22',ink,7);
 for(let i=0;i<4;i++)dot(39+10*cos(i*pi/2),8+10*sin(i*pi/2),4,[red,mint,'#7beaff',gold][i],ink,1.6);
}
function flame(x,y,r){at(x,y,.28+wave*.1,r,()=>{
 path('M-20 0Q14 -13 21 -45L26 -26Q54 -34 46 -55Q80 10 27 18Q7 21 -20 0Z',grad(-46,58,'#f52d20','#ff9d19'),ink,2.3);
 path('M-7 2Q27 -6 33 -22L35 -9L48 -14Q34 17 -7 2Z','#fff17a',null)
})}
function props(){
 if(mode==='phone'){
  glow(-32,56,88,'#fff89a65');phone(-41,87,-.25);hand(-70,92,.08);hand(-10,101,-.5);
 }else if(mode==='spicy'){
  bag(-51,101,-.2,1);hand(-77,109,.2);at(0,0,sin(time*12)*.045,.94+.06*sin(time*13),()=>{
   line('M13 42Q54 40 82 72',ink,13);line('M13 42Q54 40 82 72','#e94412',9);line('M12 40Q43 39 75 65','#ffad24',3);hand(81,72,-.8);
   for(let i=0;i<5;i++)dot(25+i*8,42+i*i*.85,1.5,'#981919');
  });flame(52,36,.78+.14*wave);
 }else if(mode==='gamepad'){
  glow(0,90,100,'#7bffffbb');at(0,88,.12*wave,1,()=>{pad();hand(-62,32,.23);hand(62,32,-.23)});
 }else if(mode==='sleepmask'){hand(-50,138,.04);hand(44,139,-.14)}
 else {
  tea(58,107,1.1);line('M4 38L22 27L49 34','#603031',8);line('M4 38L22 27L49 34','#f67260',4);hand(75,88,-.46);
  rect(-89,52,17,75,5,mint);dot(-80,48,36,'#a8fff0',ink,3);
  at(-80,48,time*21,1,()=>{for(let i=0;i<4;i++){c.rotate(pi/2);path('M0 0Q-18 -28 0 -30Q21 -30 0 0Z','#329a99',ink,1.7)}});
  dot(-80,48,7,cream,ink,1.8);hand(-80,104,-.3);line('M-95 0q-16 -22 8 -38M-109 8q-19 -17 -8 -31','#efffff',3);
 }
}
function person(x,y,r,boost=0){
 const work=slack<.5,sy=sin(time*(mode==='sleepmask'?3:16)),swing=home?.04:mode==='gamepad'?.14:.054;
 at(x,y,0,r,()=>{
  at(5,57,-.09*slack,1,()=>{rect(-86,-93,182,202,40,'#315465',ink,4);rect(-79,-92,160,194,35,grad(-90,210,'#74dac3','#367c79'),ink,3)});
  if(!work&&!scared){at(94,96,.48+wave*.12,slack,()=>{
   path('M-7 62L-22 -14H17L41 74Z','#445674',ink,4);rect(-21,-34,38,34,5,'#fff4ce',ink,3);
   rect(-24,-71,49,53,20,'#472e35',ink,3.8);rect(-11,-85,43,68,20,'#8b5643',ink,3.5);for(let i=0;i<5;i++)line('M-3 '+(-70+i*10)+'h25','#553133',3);
  })}
  at(-13*slack+4,8*(1-slack)+wave*2,-slack*.115+swing*sy*slack,1+boost,()=>{
   path('M-58 143L-62 97Q-63 64 -30 50H31Q66 57 70 102L64 144Z',grad(58,85,'#c1d8da','#fffbe7','#a9d4df'),ink,4);
   path('M-40 59L-19 94L1 70L21 94L43 59Z','#fffdf4',ink,2.7);
   path('M-9 74H10L6 85L14 129L1 141L-11 129L-5 85Z','#ee5141',ink,2.6);
   line('M29 69L41 105L55 78','#277a85',4);rect(22,101,36,28,4,'#fffdee',ink,2);rect(24,103,32,7,2,'#3abda9',null);dot(32,119,5,'#ea965a');line('M41 116h10M41 121h7',ink,1.4);
   for(const i of [-1,1])at(58*i,93,0,i,()=>{
    path('M-10 -30Q18 -40 33 10L0 19Z','#fffbea',ink,3);
    if(work||mode==='sleepmask')path('M1 19L33 10Q44 51 -14 56L-22 30Z',skin,ink,3);
    else if(i===-1||mode==='gamepad')path('M0 19L32 10Q38 43 14 44Q-3 45 -9 29L-8 7Z',skin,ink,3);
   },1);
   at(0,(!work&&mode==='sleepmask'?sy*10:sy*1.3),work?.01*sy:.025*wave,1,()=>face(work));
   if(!work&&!scared){
    if(mode==='phone')path('M90 103Q87 139 12 122L-7 91L24 94L58 112Z',skin,ink,3);
    if(mode==='spicy'||mode==='fanmilk')path('M59 111Q67 139 84 134Q103 130 90 80L69 77L66 98L55 103Z',skin,ink,3);
    at(0,0,0,Math.min(1,slack*1.4),props);
   }
  });
  
 });
}
function title(){
 at(193,128+wave*1.4,-.065,1,()=>{
  const chars=[...('老板还有3秒转身')];
  const xs=[-91,-30,29,88,-110,-34,40,112],ys=[-40,-39,-39,-38,26,25,26,27];
  for(let layer=0;layer<5;layer++)chars.forEach((ch,i)=>{
   const n=i===4, size=n?112:i<4?51:66;
   const f=i<4?'#fff9de':n?'#ffdb3b':'#ff6936';
   const shade=i<4?'#e39a4f':n?'#ff8521':'#b8231b';
   const outline=[ink,'#fffadc',ink,shade,f][layer];
   text(ch,xs[i],ys[i]+[5,2,3,3,0][layer],size,layer===4?f:outline,outline,[20,16,10,2,2][layer],[-.07,.02,-.03,.08,-.14,-.03,.055,.105][i]);
  });
  star(-147,-43,13,'#ffcf29',-.11);star(149,-30,9,gold,.12);
  line('M-138 -75l-7 -14M-151 -66l-14 -6M139 -51l10 -11M148 -43l14 -4',ink,4);
 });
 at(201,218,-.045,1,()=>{
  path('M-135 -9H135L127 2L135 16H-135L-125 3Z','#2b836d',ink,2.5);
  rect(-119,-16,238,30,5,'#37ac87',ink,2.7);text('带薪摸鱼，才是打工人的体面',0,-1,15,'#ffffe4','#ffffe4',.55);
 });
}
function angryBoss(){
 at(207,153,-.06,1.28,()=>{
  path('M-130 160Q-126 48 -64 43L54 43Q142 39 139 160Z','#423846',ink,5);
  path('M-51 56L3 151L50 55Z','#fff4d4',ink,4);path('M-18 68L10 68L5 84L16 120L3 145L-18 115L-9 84Z',red,ink,3);
  path('M-94 100L-86 61L-48 44L1 146L-83 105L-67 93Z','#665366',ink,4);path('M49 47L80 53L96 95L68 92L82 110L3 149Z','#665366',ink,4);
  for(const i of [-1,1])dot(i*88,1,18,skin,ink,4,22);
  path('M-83 -29Q-93 -81 -44 -78Q-5 -103 48 -69Q96 -66 83 6C122 99 -114 94 -84 4Z',grad(-85,165,'#ffba65','#e95332','#ffbe77'),ink,4);
  path('M-83 2Q-109 -31 -93 -65L-102 -75Q-81 -70 -60 -85Q-9 -120 48 -84Q94 -99 95 -53L104 -57Q106 -18 83 1L74 -36L65 -55Q29 -38 8 -61Q-8 -46 -30 -53L-26 -62Q-43 -46 -68 -48Z',hair,ink,4);
  line('M-74 -69Q-38 -95 -5 -85L-15 -81Q20 -88 42 -73','#75424a',5);
  for(const i of [-1,1])at(i*41,-5,i*-.19,i,()=>{
   path('M-36 -11L31 -18L27 8Q21 22 -20 17Q-32 14 -36 -11Z',grad(-13,32,'#fff','#fff2b9','#ff9c35'),ink,4);
   line('M-22 12L8 -13M-6 11L19 -11','white',6);line('M-34 -13L21 -34',ink,9);line('M-32 -12L10 -27','#331622',4);
  },1);
  line('M-10 1L10 1',ink,5);path('M-4 5L-13 22L8 21','#f37942',ink,3);
  path('M-36 44Q0 15 34 43Q0 39 -36 44Z','#490e1c',ink,3);
  line('M-10 55Q-2 58 10 55','#96372c',3);
  at(46,-54,.1,1,()=>{for(let i=0;i<4;i++){c.rotate(pi/2);line('M3 -14Q3 -4 15 -3',cream,6);line('M3 -14Q3 -4 15 -3',red,3)}});
  mug(98,100,1.32);hand(70,104,.14,1.28);
  at(-26,82,.02,1.19,()=>{
   path('M-36 -11Q-20 -44 3 -26L30 0Q38 11 25 20Q25 37 8 34Q-12 41 -23 28Q-47 26 -36 -11Z',skin,ink,4);
   line('M25 20Q12 15 7 5M8 33Q-7 24 -7 16',ink,3);path('M-22 3L-35 -12Q-47 -36 -20 -41Q0 -45 16 -12L17 1','#ffb869',ink,3.3);dot(-18,-24,19,'#ffd591',ink,3,18);dot(-24,-29,9,'#fff0b8',null,0,4);
  });
 });
}
function caught(age){
 rect(-100,-150,600,1150,0,grad(-30,880,'#842336','#ff5734','#ffbe66','#ffbd74'),null);
 rays(192,173,31,'#ffda624d',880,0);
 for(let i=0;i<27;i++)dot(197+200*cos(i*2.4),105+165*sin(i*2.4),38+sin(i*7)*19,'#511625a3');
 at(195,160,0,1+Math.max(0,1-age/400)*.25,()=>{c.translate(-195,-160);angryBoss()});
 star(33,99,16);bold('!',353,65,53,'#fff9a1',ink,6,.19);
 at(64,265,.24,.63,()=>face(false));
 at(31,142+wave*5,-.29,.68,()=>{
  path('M0 32Q-24 14 -18 -5Q-19 -30 3 -29Q30 -27 21 -5L17 8Q12 19 24 21Q13 31 1 17Z','#e7fffb',ink,3);dot(-7,-9,2,ink);dot(7,-9,2,ink);dot(0,-1,3,ink);
 });
 const fling=Math.max(0,1-age/740);phone(352-120*fling,236+wave*3-145*sin(fling*pi),.39+fling*7,.61);bag(29+fling*120,366-225*sin(fling*pi),.34+fling*8,.48);
 if(age<900){const fly=Math.min(1,age/900);at(354-fly*317,260-220*Math.sin(fly*pi),fly*8,.44,()=>keyboard(0,false))}
 if(age>450)for(let i=0;i<38;i++)dot(196+(131+i%9*5)*cos(i*3.1),327+67*sin(i*3.1)-23*cos(i*3.1),1+i%4,'#b01719');
 if(age<300)fade(1-age/300,()=>rect(-100,-130,600,1150,0,'#ff2b1c',null));
}
function effects(s,x,y){
 const t=s.threat;
 if(slack>.1){
  fade(slack,()=>{
   for(let i=0;i<32;i++)at(x,y,i*pi/16,1,()=>{
    const d=163+sin(time*7+i*6.7)*29;
    path('M0 '+d+'L-6 530L7 530Z','#fffac79e',null);
   });
   for(const i of [-1,1]){glow(195+215*i,700,212,'#ff50868f');glow(195+215*i,229,197,'#ffe23e80')}
  });
 }
 if(redLight){
  const k=t.elapsedMs/t.redWindowMs;
  path('M270 312L-140 795L500 815Z','#ff130e42',null);
  const yy=394+315*k;
  rect(-100,yy-50,600,53,0,grad(yy-50,53,'#ff060000','#ff0000bd'),null);rect(-100,yy,600,3,0,'#fff5be','#ff1313',3);
  for(let i=0;i<2;i++){glow(i*390,320,227,'#ff0000a6');glow(i*390,700,210,'#ff0018c9')}
  c.save();c.translate(195,422);c.scale(1,2.08);let g=c.createRadialGradient(0,0,135,0,0,229);g.addColorStop(0,'#fa090900');g.addColorStop(1,'#ff0404bd');rect(-300,-300,600,600,0,g,null);c.restore();
  line('M237 312H317','#ff1003',6);line('M239 312H311','#fffcc1',1.8);
 }
}
function decor(x,y){
 if(slack<.5)return;
 if(home){
   heart(x-112,y-70+wave*4,15,-.27);heart(x-92,y-92,8,.16);star(x+109,y+4,12,cream);star(x-111,y+33,9,gold);
   bold('?!',356,296+wave*3,27,'#ffdc30',ink,5,.18);
 }else if(mode==='fanmilk'){
   for(let i=0;i<5;i++){c.beginPath();c.ellipse(x-21,y-136,76-i*5,16-i*2,0,0,pi*2);c.strokeStyle=['#ff5566','#ffb532','#ffeb56','#7bf493','#5cd3ff'][i];c.lineWidth=5;c.stroke()}
   bold('飞升',x-23,y-143,24,gold,ink,5,-.12);
 }else if(mode==='spicy'){
  bold('嘶哈!',x+128,y-66+wave*4,28,'#ffed49',ink,6,.16);star(x-128,y-39,12,gold,.15);
 }else if(mode==='gamepad'){bold('KO!',x-116,y-68,35,gold,ink,5,-.25);bold('↑↑↓↓←→←→',x+78,y-111,18,cream,ink,4,.1)}
}
function particle(o){
 const {x,y,k,r,a,v,life,color}=o;
 fade(Math.min(1,life*4),()=>{
  if(k==='heart')heart(x,y,r,a);else if(k==='star')star(x,y,r,color,a);
  else if(k==='text')bold(v,x,y,r,color,ink,4,a);
  else if(k==='video')at(x,y,a,r/10,()=>{rect(-10,-9,20,18,4,color,ink,2);path('M-3 -5L5 0L-3 5Z',cream,null)});
  else if(k==='coin'){dot(x,y,r,gold,ink,2);text('¥',x,y,r*1.4)}
  else if(k==='oil')at(x,y,a,1,()=>{dot(0,0,r,color,'#ad2911',1.3,r*1.6);dot(-1,-1,r*.42,'#fff497')});
  else at(x,y,a,1,()=>rect(-r,-r*.5,2*r,r,1,color,ink,.8));
 });
}
function frame(s,fx){
 time=fx.time/1000;wave=sin(time*3);home=s.status==='idle';redLight=s.threat?.phase==='red';slack=home?1:fx.slack;mode=home?'phone':fx.mode;scared=s.status==='caught';
 c.lineJoin=c.lineCap='round';
 const x=home?180:191,y=home?399:488,deskY=home?477:565;
 const zoom=1+.052*fx.slow;
 at(195+fx.shakeX,422+fx.shakeY,0,zoom,()=>{
  c.translate(-195,-422);
  if(scared)caught(fx.age);
  else{
   room(s);door(s.threat,fx.reveal);table(deskY);
   monitor(17,deskY-113,true,s);monitor(370,deskY-(home?98:125),false,s);
   if(!home&&slack>.5&&s.holdMs>=2200){bag(80,619,-.38,.62);bag(111,628,.69,.47)}
   
   if(s.status!=='victory')person(x,y,home?1.04:1.1,fx.boost);
   const ky=home?547:670;
   rect(71,ky-12,240,50,0,grad(ky-12,50,'#ffbd71','#ffc57d'),null);
   keyboard(ky,slack<.5);
   if(slack<.5&&s.status!=='victory')for(const i of [-1,1])for(let j=3;j>=0;j--){const a=sin(time*38+i*1.3-j*.7);fade(j?.19:1,()=>hand(193+i*47+9*a,ky-13+10*a,i*.2,1.25))}
   clutter(home?536:632);decor(x,y);
   if(home)title();else effects(s,x,y);
   if(s.status==='victory'){
    mode='phone';rays(195,191,27,'#fff8a897',460);at(197,190,-.06,1.26,()=>face(false));star(56,159,14);star(330,85,19);heart(334,211,19,.15);
   }
  }
  fx.particles.forEach(o=>{if(s.status!=='victory'||o.x<112||o.x>273||o.y<153||o.y>264)particle(o)});
  if(fx.flash)fade(fx.flash,()=>rect(-100,-140,600,1160,0,'#fff7d4',null));
  for(const o of fx.labels){fade(Math.min(1,o.life*4),()=>{
   at(195,o.y+Math.max(0,1-o.life)*-18,-.06,1+.11*Math.sin(Math.min(1,o.age/.28)*pi),()=>{
    bold(o.v,0,2,o.r,ink,cream,9);bold(o.v,0,0,o.r,o.color,ink,5);
   });
  })}
 });
}
function poster(s){
 c.lineJoin=c.lineCap='round';home=true;scared=s.status==='caught';mode='phone';slack=1;
 c.save();c.scale(3,3);rect(0,0,360,640,0,grad(0,640,'#ffeeb5','#ffc569','#ff9952'),null);rays(180,205,26,'#fff9cb70',560);
 at(180,172,0,.81,()=>{c.translate(-200,-150);if(scared)angryBoss();else person(209,140,1)});
 bold('老板还有 3 秒转身',180,37,30,'#fc5627',ink,6,-.045);
 star(36,127,12);star(318,163,14);rect(18,259,324,351,20,cream,ink,3);
 at(180,264,-.09,1,()=>{rect(-105,-27,210,54,5,'#fff4d0','#d62619',4);bold(scared?'当场抓包':'准点下班！',0,0,37,'#d62619','#fff4d0',1)});
 text('我的带薪摸鱼得分',180,322,16);bold(Math.floor(s.score),180,373,67,red,ink,4);
 const rank=BossCore.ratingFor(s.score,s.shiftsCleared,s.mode);
 text('薪水 ¥'+s.salary+'    求生连击 ×'+s.maxCombo,180,435,19);text(rank.grade+' 级 · '+rank.title,180,474,22,'#137963');
 line('M46 504H314','#d39853',2);text(scared?'老板：'+s.caughtInfo.line:'摸鱼一时爽，一直摸鱼一直爽！',180,539,14);text('带薪摸鱼，才是打工人的体面',180,577,15,wood);
 text('按住摸鱼 · 松手工作 · 你能撑到几点？',180,625,12);c.restore();
}
return {frame,poster};
};
