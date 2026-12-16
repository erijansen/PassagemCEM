(()=>{
'use strict';
const projects=[
['PE','Recife','Nova Vila Naval de Recife','3–4','Três torres residenciais estão dispostas em lotes sucessivos junto à água. A proposta reúne estacionamento, blocos baixos de apoio e uma faixa ajardinada com caminhos ao longo da margem.',-.59,.43],
['PE','Cais de Santa Rita · Recife','Nova CPPE','5','A nova sede da Capitania dos Portos de Pernambuco acompanha a frente do cais. A perspectiva destaca três volumes alongados, com alturas diferentes, faixas horizontais de janelas e uma área central coberta.',-.18,.32],
['CE','Fortaleza','Vila Naval de Fortaleza','6–7','O conjunto residencial combina torres de diferentes alturas com varandas contínuas. A área de convivência entre os edifícios inclui quadra cercada, bancos, canteiros e brinquedos.',-2.53,.38],
['PB','Praia do Jacaré','Prédio de PNR','8–9','O edifício de Próprios Nacionais Residenciais ocupa uma das extremidades do conjunto. O projeto aproxima as moradias da quadra poliesportiva e das áreas verdes, com estacionamento ao lado.',1.93,.35],
['PB','Praia do Jacaré','Nova CPPB','9–10','A proposta para a Capitania dos Portos da Paraíba combina fachadas envidraçadas, marquises e um pavilhão com cobertura curva. As perspectivas mostram o pátio de circulação entre os blocos.',-.39,.40],
['AL','Maceió · Terreno do EPM','Nova CPAL','11–12','A nova Capitania dos Portos de Alagoas é organizada em torno de um pátio. O edifício principal se destaca pelas faixas de vidro e pelo volume vertical na entrada. Blocos menores e fileiras de estacionamento completam a implantação.',-.63,.47],
['AL','Maceió · Terreno PNR CPAL-01','Residências para oficiais e HT','12','A proposta concentra as unidades em uma torre de planta compacta. A perspectiva mostra varandas sobrepostas, esquadrias escuras, um núcleo vertical lateral e vagas no térreo, junto às áreas ajardinadas.',.82,.46],
['RN','Natal','Nova CPRN','13–14','O estudo para a Capitania dos Portos do Rio Grande do Norte indica o aproveitamento de um galpão existente, um bloco administrativo e um segundo galpão. A maquete representa a disposição geral dos volumes, sem definir fachadas.',0,1.19]
];
const C={stone:0xe0dbd0,white:0xfaf8f0,roof:0xc9cdd0,wall:0xdad5c9,glass:0x527584,deep:0x243c4a,trim:0xabafa9,grass:0x87a670,road:0x66717a,walk:0xd5cebf,water:0x508c9e,wood:0xb37c52};
const pi=Math.PI, sin=Math.sin,cos=Math.cos;
function model(id){
 const tris=[];let seed=42;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 let tx=0,tz=0,angle=0;
 function local(x,z,a,f){let old=[tx,tz,angle];tx=x;tz=z;angle=a;f();[tx,tz,angle]=old}
 function point(x,y,z){return [tx+x*cos(angle)-z*sin(angle),y,tz+x*sin(angle)+z*cos(angle)]}
 function tri(a,b,c,color){
 const u=b.map((v,i)=>v-a[i]),v=c.map((n,i)=>n-a[i]);
 let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0],len=Math.hypot(nx,ny,nz);
 if(!len)return;
 const lum=.77+.09*ny/len+.28*Math.max(0,(-.56*nx+.78*ny+.29*nz)/len);
 const ch=n=>Math.min(255,Math.round((n&255)*lum));
 tris.push([a,b,c,ch(color>>16),ch(color>>8),ch(color),nx/len,ny/len,nz/len]);
 }
 function face(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
 function box(x,z,w,d,y,h,col){
 let X=w/2,Z=d/2,H=y+h;
 let a=point(x-X,y,z-Z),b=point(x+X,y,z-Z),c=point(x+X,y,z+Z),e=point(x-X,y,z+Z),A=point(x-X,H,z-Z),B=point(x+X,H,z-Z),D=point(x+X,H,z+Z),E=point(x-X,H,z+Z);
 face(A,E,D,B,col);if(h<=0)return;
 face(e,c,D,E,col);face(b,a,A,B,col);face(c,b,B,D,col);face(a,e,E,A,col);face(a,b,c,e,col)
 }
 const pad=(x,z,w,d,c,y=.02)=>box(x,z,w,d,y,0,c);
 function ground(w,d,c=C.walk){box(0,0,w,d,-1.55,1.55,0xb3aca0);pad(0,0,w,d,c,.001)}
 function tree(x,z,r=1.5){
 box(x,z,.29,.29,0,2.9,0x735948);
 let h=2.35+r*.35,top=point(x,h+1.16*r,z),base=point(x,h-.88*r,z),green=[0x50734b,0x799855,0x69884f,0x40694e][Math.floor(rand()*4)];
 let ring=Array.from({length:7},(_,i)=>point(x+r*cos(i*2*pi/7),h+rand()*.45,z+r*sin(i*2*pi/7)));
 let upper=ring.map(([u,v,w])=>[.75*u+.25*top[0],v+r*.54,.75*w+.25*top[2]]);
  ring.forEach((p,i)=>{let j=(i+1)%7,q=ring[j];tri(upper[i],top,upper[j],green);face(p,upper[i],upper[j],q,green);tri(q,base,p,green)})
 }
 function row(x,z,n,dx,dz){for(let i=0;i<n;i++)tree(x+i*dx,z+i*dz,1.15+rand()*.77)}
 function park(x,z,n){
 pad(x,z,n*2.8+1,6.2,C.road,.07);
 for(let j=0;j<=n;j++){let a=x+(j-n/2)*2.8;pad(a,z,.08,5.3,C.white,.10);if(j===n||rand()<.21)continue;
 let c=[0xf1ede7,0x8496a4,0x364650,0xb2bbc1,0xe6e7ea][Math.floor(rand()*5)];
 box(a+1.4,z,1.77,4.1,.18,.72,c);box(a+1.4,z,1.57,2.6,.9,.49,C.deep);box(a+1.4,z,1.56,1.96,1.39,.09,c)}
 }
 function roof(x,z,w,d,y){box(x,z,w,d,y,.35,C.white);box(x,z,w-.65,d-.65,y+.35,.055,C.roof);for(let f of [-1,1]){box(x,z+f*(d/2-.11),w,.22,y+.35,.55,C.white);box(x+f*(w/2-.11),z,.22,d,y+.35,.55,C.white)}}
 function block(x,z,w,d,n,col=C.stone,step=3.75){
 const h=step*n;box(x,z,w,d,0,h,col);
 for(let i=0;i<n;i++){
 let y=i*step;
 for(let f of [-1,1]){
 box(x,z+f*d/2,w-.5,.15,y+.88,step*.5,C.glass);
 for(let a=-w/2+1;a<w/2;a+=2.1)box(x+a,z+f*(d/2+.13),.09,.12,y+.85,step*.53,C.trim);
 box(x+f*w/2,z,.15,d-.55,y+.88,step*.5,C.glass)}
 box(x,z,w+.65,d+.7,y+step-.46,.39,C.white)
 }
 roof(x,z,w+.92,d+1,h)
 }
 function canopy(x,z,w,d,h){for(let f of [-1,1])for(let i=0;i<5;i++)box(x+(i-2)*(w-.9)/4,z+f*(d/2-.6),.31,.31,0,h,C.white);box(x,z,w,d,h,.42,C.white)}
 // Footprints are traced in a local x/z plane. Positive z is the front.
 function patch(points,c,y=.06){
  const p=points.map(([x,z])=>point(x,y,z));
  for(let i=1;i<p.length-1;i++){
   let u=p[i],v=p[i+1],a=p[0];
   if((u[2]-a[2])*(v[0]-a[0])<(u[0]-a[0])*(v[2]-a[2]))tri(a,v,u,c);else tri(a,u,v,c)
  }
 }
 function disk(x,z,r,c,y=.12,rz=r){patch(Array.from({length:32},(_,i)=>[x+r*cos(i*pi/16),z+rz*sin(i*pi/16)]),c,y)}
 function strip(x,z,X,Z,w,col,y=.12){
  let h=.5*w/Math.hypot(X-x,Z-z),a=(Z-z)*h,b=(x-X)*h;
  patch([[x+a,z+b],[X+a,Z+b],[X-a,Z-b],[x-a,z-b]],col,y)
 }
 function path(path,w,col,y=.12){for(let i=1;i<path.length;i++)strip(...path[i-1],...path[i],w,col,y)}
 function palm(x,z,h=5){
  box(x,z,.22,.22,0,h,0x937659);
  for(let i=0;i<11;i++){
   let a=i*2.4,u=cos(a),v=sin(a),r=h*(.34+rand()*.21);
   let p=point(x,h,z),t=point(x+r*u,h+rand()*1.6-.97,z+r*v);
   let l=point(x+r*.52*u+v*.42,h+.7,z+r*.52*v-u*.42),b=point(x+r*.52*u-v*.42,h+.7,z+r*.52*v+u*.42);
   face(p,l,t,b,0x507d39);face(p,b,t,l,0x6d9345)
  }
 }
 function green(x,z,w,d){box(x,z,w,d,.08,.31,0xd6d1bc);pad(x,z,w-.33,d-.33,0x6e9040,.4)}
 function parking(x,z,n,rot=0){local(x,z,rot,()=>park(0,0,n))}
 function sign(x,z,y,w,h,text){
  const ctx=document.createElement('canvas').getContext('2d');
  ctx.canvas.width=1200;ctx.canvas.height=90;
  ctx.fillStyle='white';ctx.textBaseline='middle';ctx.font='bold 64px Arial,sans-serif';ctx.textAlign='center';
  ctx.fillText(text,600,45,1180);
  let mask=ctx.getImageData(0,0,1200,90).data;
  const A=point(x-w/2,y+h/2,z),B=point(x-w/2,y-h/2,z),D=point(x+w/2,y-h/2,z),E=point(x+w/2,y+h/2,z);
  face(A,B,D,E,C.white);
  tris.at(-2).push(mask,false);tris.at(-1).push(mask,true)
 }
 function barrel(x,z,w,d,y,rise){
  for(let i=0;i<20;i++){
   let [a,b]=[i,i+1].map(j=>(j-10)*pi/20);
   let l=z+sin(a)*d/2,r=z+sin(b)*d/2,Y=y+rise*cos(a),H=y+rise*cos(b);
   face(point(x-w/2,Y,l),point(x-w/2,H,r),point(x+w/2,H,r),point(x+w/2,Y,l),i%3===0?0xd1cbc5:C.white)
  }
  for(let f of [-1,1])for(let j=0;j<=4;j++)box(x+(j-2)*(w-.8)/4,z+f*(d/2-.5),.22,.26,0,y+.55,C.trim)
 }
 function roundEnd(x,z,r,y,h,c){
  let p=Array.from({length:19},(_,i)=>[x-r*cos((i-9)*pi/18),z+r*sin((i-9)*pi/18)]);
  patch(p,c,y+h);
  for(let i=1;i<p.length;i++){
   let [a,b]=p[i-1],[u,v]=p[i];
   face(point(a,y,b),point(u,y,v),point(u,y+h,v),point(a,y+h,b),c)
  }
 }
 function court(x,z){
  pad(x,z,17,28,0x3470a3,.13);pad(x,z,14,25,C.white,.14);pad(x,z,13.8,24.8,0x339574,.15);
  pad(x,z,9.5,21,C.white,.16);pad(x,z,9.27,20.78,0xd59e70,.17);
  disk(x,z,1.67,C.white,.18);disk(x,z,1.54,0x3367a0,.19);pad(x,z,14,.12,C.white,.21);
  for(let f of [-1,1]){
   pad(x,z+f*9.2,4.5,5.5,0x3d6ca1,.18);
   disk(x,z+f*6.5,1.95,C.white,.19);disk(x,z+f*6.5,1.83,0x3d6ca1,.2);
   for(let i=-14;i<=14;i+=3.5)box(x+f*8.5,z+i,.083,.083,0,4.25,C.deep);
   for(let i=-8;i<=8;i+=4)box(x+i,z+f*14,.08,.08,0,4.25,C.deep);
   for(let j=1;j<=4;j++){box(x+f*8.5,z,.058,28,j,.05,C.road);box(x,z+f*14,17,.07,j,.05,C.road)}
   box(x,z+f*11,.16,.16,0,3,0xeeeeee);box(x,z+f*11,1.8,.13,2.88,1,C.white)
  }
 }
 function residence(x,z,w,d,n,a,type){
  local(x,z,a,()=>{
   const rec=type===0,ce=type===1,pb=type===2,al=type===3,H=n*3.1;
   const wall=al ? 0xd9ccba:ce?0xe6c9a9:pb?0xc3cdd2:0xe9e6dd;
   const rail=al ? 0x323333:ce?0xd8bca4:0xa4bec1;
   const N=rec?6:ce?7:pb?5:4;
   const hw=w/2,hd=d/2;
   box(0,0,w-1,d-1,0,H,wall);
   for(let j=0;j<n;j++){
    let y=j*3.1;
    box(0,0,w,d,y,.21,C.white);
    for(let f of [-1,1]){
     for(let i=0;i<N;i++){
      let x=(i-(N-1)/2)*w/N,bal=rec?i!==2&&i!==3:ce?i===2||i===3||i===4:pb?i===1||i===3:i<2;
      let glass=al ? 0x667073:ce?0xb89f86:0x83949c;
      let bw=w/N;
      if(ce&&j<4)box(x,f*(hd-.47),bw,.14,y+.2,2.86,0xcc8c6c);
      box(x,f*(hd-.29),bw*(bal ? .93:.64),.28,y+(bal ? .26:1),bal?2.37:1.21,glass);
      if(bal){
       box(x,f*(hd+.42),bw+.02,1.89,y,.27,C.white);
       box(x,f*(hd+1.28),bw,.1,y+.27,.68,rail);
       box(x,f*(hd+1.28),bw,.14,y+.96,.09,al?C.deep:C.white);
       box(x,f*(hd-.11),.08,.1,y+.25,2.53,C.white)
      }
     }
     if(ce){
      box(0,f*(hd+.12),w+.5,1.42,y,.42,C.white);
      for(let u of [-1,1])box(u*w*.22,f*(hd+.4),.4,1.86,y,3.1,C.white)
     }
     if(rec)for(let j of [-1,1]){
      box(j*w*.166,f*(hd+.32),1.04,2.58,y,3.1,C.white);
      box(j*w*.103,f*(hd+.26),1.1,1.68,y,3.1,0x344b59)
     }
     for(let j=0;j<3;j++)box(f*(hw-.39),(j-1)*d*.26,.26,ce?1.02:1.47,y+1,1.18,0x4d5960);
     if(al||pb||ce){
      box(f*(hw+.10),-d*.12,1.54,d*.85,y,.28,C.white);
      box(f*(hw-.33),-.13*d,.5,d*.78,y+.23,2.36,al ? 0x404344:pb?0x617988:0xdcbd9f);
      for(let l=0;l<5;l++)box(f*(hw-.01),d*(l*.162-.46),.14,.13,y+.22,2.78,al ? 0xc9c0b2:C.white);
      box(f*(hw+.82),-.12*d,.09,d*.83,y+.3,.77,rail)
     }
    }
   }
   roof(0,0,w+(rec?.54:1.95),d+2.79,H);
   let cx=al?hw-.8:0;
   box(cx,-d*.32,al?3.9:w*.29,4.7,al?0:H,al?H+2.8:2.3,wall);
   if(al)for(let i=0;i<n;i++)box(cx+1.97,-d*.33,.09,1.1,i*3.1+1,1.18,C.deep);
   if(rec){for(let f of [-1,1])roof(f*w*.345,0,w*.295,d+2.59,H+.62)}
   if(pb){box(0,hd+.56,1.23,1.05,0,H,0x435567);box(0,0,w*.75,d*.6,H+.5,1.52,C.glass)}
   roof(cx,-d*.32,al?4:w*.29,4.7,H+(al?2.8:2.3))
  })
 }
 if(id===0){
  // Recife, p. 4 — curved waterfront, three separate courts and boulevard
  ground(158,100,C.water);
  const shore=[[-79,48],[-52,46],[-37,43],[-17,37],[6,28],[26,18],[43,8],[58,-2],[79,-20]];
  patch([[-79,-50],...shore,[79,-50]],0x80925b,.025);path(shore,1.2,0x999995,.21);
  pad(0,-44,158,12,C.road,.05);pad(-66,0,25,92,C.walk,.05);pad(-69,-3,11,92,C.road,.065);
  disk(-68,9,10,C.road);disk(-68,9,6.7,C.walk,.15);disk(-68,9,6,0x64844b,.17);palm(-68,9,6);
  for(let i=-70;i<78;i+=7)pad(i,-44,4,.2,C.white,.08);
  pad(-3,-17,99,35,C.road,.056);pad(-9,3,86,9,C.road,.065);
  for(let [x,z] of [[-42,-12],[-3,-14],[25,-16]]){
   pad(x,z,20,24,C.grass,.079);residence(x,z,20,9.4,16,.96,0);
   park(x,z-15,7);parking(x+11.6,z,7,pi/2)
  }
  park(-9,4,9);park(-41,4,7);row(-51,-36,18,5.5,0);row(-46,9,11,6.5,0);
  for(let x of [-44,-24])block(x,16,13,7,1);block(-12,15,5,5,1);
  canopy(-52,10,6.4,7,4.2);
  path([[-52,35],[-45,34],[-36,29],[-29,28],[-17,29],[-8,25],[1,17],[12,16],[22,11],[39,1],[46,-4]],2.4,0xe4d9c2,.15);
  for(let i=0;i<9;i++)disk(28,11,6-i*.54,i%2?C.grass:C.walk,.12+i*.06,3.2-i*.32);
  for(let i=0;i<23;i++){let x=i*3.67-51;tree(x,38-(x+53)*.31+sin(i*2)*1.52,1.45)}
  row(-46,-27,3,4,0);row(-48,24,7,5,0);row(-34,-21,4,0,5);row(-17,-24,5,0,5);row(14,-24,4,0,5);row(40,-30,6,0,4);
  for(let i=0;i<12;i++)palm(-57,-34+i*6,4.6);
  patch([[47,-35],[78,-35],[78,-22],[47,1]],0xc8c4be,.09)
 }else if(id===1){
  // Recife, p. 5
  ground(142,46,0x929a6c);pad(0,14,142,18,0x637f76,.05);pad(0,-18,142,10,C.road);
  for(let i=-68;i<70;i+=8)pad(i,-18,4,.16,C.white,.07);
  pad(0,-11,138,2.3,0xb3ae9c,.2);box(0,4.75,142,.68,-.2,.79,0xb4ae9f);
  for(let [x,w,floors] of [[-43,35,2],[-3,11,2],[33,20,2],[50,14,3]]){
   block(x,-4,w,12,floors,0x899598,4.1);
   for(let i=0;i<floors;i++){
    box(x,2.18,w,.2,4.1*i+.92,1.78,0x9baea7);
    box(x,2.24,w+.1,.32,4.1*i+2.7,1.4,0x69747c)
   }
   box(x+w*.2,2.32,1.88,.8,0,4.1*floors+1.25,0x2e393d);
   for(let i=0;i<floors;i++)box(x+w*.2,2.76,.58,.1,i*4.1+1,1.29,0xadbab6);
   box(x-w*.05,2.12,w*.26,.22,.17,2.5,0x425457)
  }
  barrel(-16.5,-4,16,12.4,7.1,1.36);pad(-16.5,-4,16,13,0x546270,.1);
  pad(-25,-2,3.4,24,C.walk,.14);box(-25,11,3.4,13,.15,.52,0xbd9c80);
  box(-11,10,1,10,.23,.4,0x664137);box(-11,15,4,1,.23,.4,0x664137);
  pad(9,-3,9,17,0xb39b87,.13);canopy(13,-10,10,4,4.7);
  for(let x of [-62,-30,5,9,13,60])palm(x,1.6,5.4);
  box(18,0,.12,.12,0,9,C.white)
 }else if(id===2){
  // Fortaleza, p. 7
  ground(82,76,0xc9c6bf);
  const lot=[[-37,-19],[5,-21],[19,-36],[27,-33],[25,-22],[36,-22],[26,29],[-30,34]];
  patch(lot,C.grass,.05);path([...lot,lot[0]],1.1,C.white,.16);
  strip(-39,-34,-31,37,4,C.road,.08);strip(-37,37,40,31,5.3,C.road,.08);
  pad(-1,2,4.9,49,C.road,.1);strip(-29,28,26,24,5,C.road,.13);
  residence(14,-15,22,10,16,-.91,1);residence(14,9,20,10,16,-.91,1);residence(-17,13,17,9,9,-.91,1);
  local(-17,-9,pi/2,()=>court(0,0));
  pad(-16,2,27,3.1,C.walk,.13);pad(1,3,2.6,43,C.walk,.14);
  for(let x of [-26,-19,-12,-5]){box(x,2,2.4,.71,.17,.4,C.white);box(x,2,2.4,.71,.57,.09,C.wood)}
  row(27,-20,6,-.6,6);row(-29,6,5,.8,4);park(13,24,7);
  pad(-27,9,5.7,6,0xe5cc98,.13);
  for(let f of [-1,1])box(-27+f*2,9,.21,.21,0,3,C.wood);box(-27,9,4.4,.2,3,.22,C.wood);
  box(-27,9,1.3,.68,.76,.16,C.wood);for(let f of [-1,1])box(-27+f*.59,9,.06,.06,.77,2.3,C.deep)
 }else if(id===3){
  // Jacaré, p. 9
  ground(93,77,C.grass);pad(0,21,93,34,0x484c51);pad(-26,-16,39,43,0x484c51);
  pad(42,-16,5,44,C.walk);pad(0,3,92,1.3,C.white,.07);
  residence(20,-13,23,11,6,-.55,2);
  local(4,-27,pi/2,()=>court(0,0));
  for(let x of [-40,-30,-19,-10])parking(x,-9,8,pi/2);
  for(let z of [13,27])for(let x of [-31,0,32])park(x,z,9);
  for(let x of [-15,16]){green(x,21,1.5,28);for(let z of [11,18,25,32])palm(x,z,4.6)}
  row(-42,-35,13,6.7,0);green(25,-1,18,2);row(-41,-24,5,6,0);path([[35,-32],[37,-16],[31,-6],[30,3]],1.6,C.walk,.18)
 }else if(id===4){
  // Jacaré, pp. 9–10 — curved eaves and the public service wing
  ground(110,80,0x41464f);pad(0,-37,110,6,C.grass);
  block(-14,-25,45,12,2,0xc8c7b9,4.2);
  box(-13,-18.3,49,3,4.05,.37,C.white);
  box(-15,-25,51,15,8.35,.52,0xeae6dc);roundEnd(-40.5,-25,7.5,8.35,.53,0xeae6dc);
  box(-40,-18,.68,6.8,0,8.5,0xb5b09f);
  box(-14,-18.83,33,.35,5.2,2.18,0x3f515e);
  box(-11,-18.56,27,.29,7.41,.98,0x6e7b7a);
  sign(-11,-18.37,7.91,19,1.17,'Capitania dos Portos da Paraíba');
  for(let x of [-32,-24,-16,-8,0,7])box(x,-17.6,.23,.23,0,4.06,C.white);
  canopy(22,-25,27,14,8.3);canopy(-34,15,14,40,7.7);
  block(-34,16,12,19,2,0xcfcfc7);box(-34,15,14.3,40,7.65,.3,C.roof);
  block(23,21,37,12,2,0xe1ded7,3.85);block(36,11,11,12,2,C.stone,3.85);
  box(4.4,21,.83,15,0,9,0xbfb9ac);box(16,27.48,23,.86,3.2,1.55,0x526563);
  sign(16,27.96,4.1,18,1.06,'Capitania dos Portos da Paraíba');
  sign(21,27.96,3.43,8,.47,'Atendimento ao Público');
  for(let x=6;x<28;x+=1.3)box(x,28.3,1.32,1.5,0,1.95+.49*rand(),0x557942);
  box(16,28.3,23,1.2,0,1.92,0x60764e);
  green(-12,12,3,38);for(let z=-5;z<=29;z+=6)palm(-12,z,5);
  green(18,35,33,2);park(28,0,11);park(28,-10,11);
  for(let i=0;i<3;i++)box(-45,11+i*3,8,1,.12,.19,C.walk)
 }else if(id===5){
  // Maceió, p. 12
  ground(106,65,0x979896);pad(-50,0,6,65,0xcabd9e);strip(-52,-32,-52,32,3,C.water,.12);
  patch([[-50,-32],[-46,-32],[-48,0],[-53,32]],C.grass,.13);
  pad(50,0,6,65,C.road);pad(0,-30,93,5,C.grass);
  box(-27,-22,36,9,.04,.36,0x849d5a);row(-42,-22,4,5.7,0);
  block(-9,-23,16,8,1);
  block(12,-15,10,24,3,0xb9bcbf,3.6);
  box(16.6,-2,5.5,4,0,11.1,0xdfddd8);
  block(31,-15,19,20,2,0xe0dfd9,4.0);block(23,-9,11,9,2,0xe0dfd9,4);
  box(31,-4.5,21.8,.99,6.15,1.84,0x384550);
  sign(31,-3.96,7.08,20.6,1.32,'CAPITANIA DOS PORTOS DE ALAGOAS');
  box(18.6,-.24,9.2,5,3.55,.6,C.deep);
  for(let x of [15,22])box(x,1.85,.24,.25,0,3.55,C.deep);
  box(16.5,2.6,.09,.09,0,9,C.white);box(17.85,2.6,2.6,.09,7,1.6,0x267246);
  face(point(16.83,7.8,2.7),point(17.85,7.19,2.7),point(18.87,7.8,2.7),point(17.85,8.41,2.7),0xf5c234);
  for(let i=0;i<16;i++)tri(point(17.85,7.8,2.8),point(17.85+.34*cos(i*pi/8),7.8+.34*sin(i*pi/8),2.8),point(17.85+.34*cos((i+1)*pi/8),7.8+.34*sin((i+1)*pi/8),2.8),0x223b75);
  for(let x of [-40,-31,-21])parking(x,13,11,pi/2);
  green(31,8,18,4);for(let x of [25,30,35])palm(x,8);
  for(let j=0;j<8;j++)pad(38,1+j*.9,2.5,.4,C.white,.18);
  canopy(-1,20,25,12,5.4);block(29,22,19,9,1);
  parking(44,16,8,pi/2);row(44,-25,4,0,5);
  disk(-7,2,4,0xbdbbb0);for(let i=0;i<8;i++)strip(-7,2,-7+3.9*cos(i*pi/4),2+3.9*sin(i*pi/4),.45,C.white,.18)
 }else if(id===6){
  // PNR CPAL-01
  ground(32,31,0xd7d4ca);
  residence(-1,-2,12.2,11.6,10,0,3);
  green(-12,-2,6,22);green(11,-6,7,15);green(-1,-13,24,3);
  row(-12,-10,4,0,5);row(11,-11,3,0,4.4);row(-6,-13,4,4,0);
  pad(-5,12,19,6,0x9e9a92);
  for(let i=0;i<=6;i++)pad(-14.5+i*3.12,12,.09,6,C.white,.09);
  pad(11,11,9,9,0xe8e4db,.12);for(let f of [-1,1])strip(11+f*1.5,6.5,11+f*1.5,15,.06,C.trim,.17);
  green(5.4,10,1.3,8);green(-5,7.8,10,1.03);palm(10,1,5.1);palm(-12,6,4.7)
 }else{
  // Natal, p. 14 — site study, not a proposed facade
  ground(116,76,0xb7b7ac);
  const boundary=[[-41,-34],[21,-34],[21,-15],[54,-15],[54,36],[49,36],[14,8],[-14,8],[-14,-6],[-43,-6]];
  pad(-10,-20,62,28,0x879277,.05);pad(3.5,1,35,14,0x879277,.05);
  patch([[12,-15],[54,-15],[54,36],[49,36],[12,6]],0x858983,.06);
  pad(-51,0,14,76,0x457d8d,.13);strip(-45,-38,-45,38,2,C.walk,.17);
  path([...boundary,boundary[0]],.31,C.white,.2);
  pad(-8,-16,49,12,C.road,.075);
  for(let z of [-30,-25,-20,-15,-10])row(-42,z,3,2.7,.2);
  pad(-32,-7,33,3,C.road,.09);
  box(-20,-24,38,7.6,.02,4.8,C.wall);roof(-20,-24,38,7.6,4.8);
  box(9,-13,7.6,24,.03,6.4,C.wall);roof(9,-13,7.6,24,6.4);
  box(31,2,13,8,.03,4.9,C.stone);roof(31,2,13,8,4.9);
  pad(33,-6,22,5,0x91aa67,.15);
  park(-12,-16,6);park(-12,-9,6);park(-7,-31,14);parking(-11,1,4,pi/2);parking(17,-19,8,pi/2);
  parking(44,9,6,pi/2);strip(11,3,51,35,4,C.road,.19);strip(51,34,51,-12,3,C.road,.18)
 }
 return tris
}
// Orthographic projection and per-pixel depth test. All dimensions are relative.
function scene(id){
 const tris=model(id),pts=[...new Set(tris.flatMap(t=>t.slice(0,3)))];
 const ranges=[0,1,2].map(k=>{let a=pts.map(p=>p[k]);return [Math.min(...a),Math.max(...a)]});
 const center=ranges.map(([a,b])=>(a+b)/2);
 for(const p of pts)for(let i=0;i<3;i++)p[i]-=center[i];
 const S=1250,L=projection(-1.09,.9),span=Math.hypot(...ranges.map(r=>r[1]-r[0])),scale=(S-4)/span,shadow=new Float32Array(S*S).fill(-Infinity);
 function projection(a,e){return [[cos(a),0,-sin(a)],[sin(a)*sin(e),-cos(e),cos(a)*sin(e)],[sin(a)*cos(e),sin(e),cos(a)*cos(e)]]}
 function dot(p,u){return p[0]*u[0]+p[1]*u[1]+p[2]*u[2]}
 function project(p,M,k,x,y){return [x+dot(p,M[0])*k,y+dot(p,M[1])*k,dot(p,M[2])*k]}
 for(let p of pts)p.light=project(p,L,scale,S/2,S/2);
 function paint(w,h,M,k,ox,oy,depth,rgba){
 let light=!rgba;
 if(!light)for(const p of pts)p.screen=project(p,M,k,ox,oy);
 for(let t of tris){
 if(light&&t[9])continue;
 if(t[6]*M[2][0]+t[7]*M[2][1]+t[8]*M[2][2]<=0)continue;
 let a=t[0].light,b=t[1].light,c=t[2].light;
 let A=light?a:t[0].screen,B=light?b:t[1].screen,D=light?c:t[2].screen;
 let x0=Math.max(0,Math.ceil(Math.min(A[0],B[0],D[0]))),x1=Math.min(w-1,Math.floor(Math.max(A[0],B[0],D[0]))),y0=Math.max(0,Math.ceil(Math.min(A[1],B[1],D[1]))),y1=Math.min(h-1,Math.floor(Math.max(A[1],B[1],D[1])));
 const u=B[0]-A[0],v=B[1]-A[1],q=D[0]-A[0],r=D[1]-A[1],det=u*r-v*q;
 if(Math.abs(det)<.00001)continue;
 const du=r/det,dv=-v/det;
 for(let y=y0;y<=y1;y++){
 let f=((x0-A[0])*r-(y-A[1])*q)/det,g=((y-A[1])*u-(x0-A[0])*v)/det;
 for(let x=x0,pos=y*w+x;x<=x1;x++,pos++,f+=du,g+=dv){
 if(f<-.000001||g<-.000001||f+g>1.000001)continue;
 const l=1-f-g,z=l*A[2]+f*B[2]+g*D[2];if(z<=depth[pos])continue;
 if(t[9]){
   const U=t[10]?f+g:g,V=t[10]?f:f+g;
   let ink=t[9][((Math.min(89,V*90|0)*1200+Math.min(1199,U*1200|0))*4)+3];
   if(!ink||ink<60)continue;
   let j=4*pos;rgba[j]=rgba[j+1]=rgba[j+2]=253;rgba[j+3]=255;depth[pos]=z;continue
 }
 depth[pos]=z;if(light)continue;
 let sx=Math.round(l*a[0]+f*b[0]+g*c[0]),sy=Math.round(l*a[1]+f*b[1]+g*c[1]),sz=l*a[2]+f*b[2]+g*c[2]+4.6;
 let m=sy*S+sx,br=1-.047*((shadow[m]>sz)+(shadow[m+1]>sz)+(shadow[m-1]>sz)+(shadow[m-S]>sz)+(shadow[m+S]>sz));
 let j=pos*4;rgba[j]=br*t[3];rgba[j+1]=br*t[4];rgba[j+2]=(br*.8+.2)*t[5];rgba[j+3]=255;
 }
 }
 }
 }
 paint(S,S,L,scale,S/2,S/2,shadow,null);
 return (w,h,a,e,zoom=1,dx=0,dy=0,focus=null)=>{
 const M=projection(a,e);let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 for(let p of pts){let x=dot(p,M[0]),y=dot(p,M[1]);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 let k=Math.min(w/(x1-x0),h/(y1-y0))*.9*zoom,buf=new Uint8ClampedArray(w*h*4);
 if(focus){
 const p=focus.map((v,i)=>v-center[i]);
 x0=x1=dot(p,M[0]);y0=y1=dot(p,M[1]);
 }
 paint(w,h,M,k,w*(.5+dx)-(x1+x0)*k/2,h*(.5+dy)-(y1+y0)*k/2,new Float32Array(w*h).fill(-Infinity),buf);return buf
 }
}
// Interface
const source='arquivos/projetos-dn015/Projetos-Area-Com3DN.pdf';
const css=`
:host{display:block;min-width:0;font:15px/1.55 system-ui,sans-serif;color:#183452;--ink:#0d345d;--line:#d9e4ed}
*{box-sizing:border-box}h3,p{margin:0}button,select,a{font:inherit;color:inherit}button,select{cursor:pointer;border:1px solid var(--line);background:white;border-radius:9px;padding:9px 14px;font-size:14px;font-weight:650;min-height:41px}
button:hover,select:hover{background:#eaf3fd}button:focus-visible,select:focus-visible,canvas:focus-visible{outline:3px solid #ecae42;outline-offset:2px}
.intro{border-left:3px solid #3086c2;background:#eff6fc;padding:15px 18px;margin:8px 0 22px;border-radius:0 10px 10px 0}
.filters,.actions,.bar,.foot,.heading{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.filters{margin:12px 0 18px}.filters button[aria-pressed=true],.primary{background:#103b65;color:white;border-color:#103b65}
.count{margin-left:auto;color:#56718d;font-size:13px}
article{padding:20px 0;display:grid;grid-template-columns:minmax(158px,22%) 1fr auto;gap:24px;align-items:center;border-top:1px solid var(--line)}
article[hidden],[hidden]{display:none!important}
.preview{width:100%;aspect-ratio:1.52;display:block;background:linear-gradient(150deg,#f3f8fb,#e5edf5);border-radius:12px}
small{font-weight:700;color:#39709a;text-transform:uppercase;letter-spacing:.085em;font-size:11px}
h3{color:var(--ink);font-size:20px;line-height:1.26;margin:5px 0 8px}article p{color:#405974}
.primary{display:inline-flex;align-items:center;gap:8px;white-space:nowrap;padding:12px 17px}.primary:hover{background:#19578c}
dialog{color:var(--ink);border:0;padding:0;border-radius:17px;background:#fff;width:min(1300px,95vw);height:min(890px,94dvh);max-width:100%;max-height:100%;box-shadow:0 26px 80px #03193144;overflow:hidden}
dialog[open]{display:flex;flex-direction:column}dialog::backdrop{background:#06172dc2}
dialog.wide{width:100vw;height:100dvh;border-radius:0}
#shell{display:flex;flex:1;flex-direction:column;min-height:0;background:white}#shell:fullscreen{width:100vw;height:100vh}.heading{background:#103458;color:white;padding:13px 19px;flex-wrap:nowrap}
.heading div{flex:1}.heading b{font-size:17px;display:block;line-height:1.2}.heading span{font-size:12px;color:#cee2f2}
.heading button{background:#ffffff13;color:white;border-color:#ffffff40;min-height:38px}.heading button:hover{background:#ffffff30}
.bar{padding:10px 14px;border-bottom:1px solid var(--line)}.bar button,.bar select{font-size:13px;padding:6px 12px;min-height:36px}
.actions{margin-left:auto}.stage{position:relative;flex:1;min-height:0;background:radial-gradient(ellipse at 50% 42%,#fff,#e0ebf4)}
.stage canvas,.stage iframe{position:absolute;inset:0;display:block;width:100%;height:100%;border:0}
.stage canvas{touch-action:none;cursor:grab}.stage canvas:active{cursor:grabbing}
.foot{font-size:13px;justify-content:space-between;padding:12px 18px;border-top:1px solid var(--line);color:#526a81}
.foot a{font-weight:650;color:#135c96}
@media(max-width:860px){article{grid-template-columns:32% 1fr;gap:14px}article button{grid-column:2;justify-self:start}.actions{margin:0}.foot{font-size:12px}}
@media(max-width:600px){article{display:flex;flex-direction:column;align-items:stretch}.preview{max-height:215px;object-fit:contain}.primary{justify-content:center}.count{width:100%}
dialog{width:100vw;height:100dvh;border-radius:0}.heading{padding:10px}.heading b{font-size:15px}.heading button{font-size:13px;padding:5px 10px}
.bar,.actions{gap:5px}.bar{padding:7px}.bar button,.bar select{padding:4px 9px}.foot{padding:7px 11px;gap:3px}}
@media(max-height:520px){.foot{display:none}.bar,.heading{padding:5px 10px}.heading span{display:none}}
`;
const icon='<svg width="19" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 1 22 6.5V17.5L12 23 2 17.5V6.5Z M2 6.5 12 12 22 6.5 M12 12V23"/></svg>';
function put(canvas,buf,w,h){
 canvas.width=w;canvas.height=h;canvas.getContext('2d').putImageData(new ImageData(buf,w,h),0,0)
}
class DNArchitecture extends HTMLElement{
 connectedCallback(){
 if(this.shadowRoot)return;
 const root=this.attachShadow({mode:'open'}),$=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
 root.innerHTML='<style>'+css+'</style><div class="intro"><strong>Projetos em cinco estados · Dezembro de 2026</strong><p>As maquetes interpretam as perspectivas e plantas do documento. As dimensões, as alturas e as faces não visíveis são aproximadas. Para Natal, a referência é apenas o estudo de implantação.</p></div>'+
 '<nav class="filters" aria-label="Filtrar projetos por estado">'+['Todos','PE','CE','PB','AL','RN'].map(x=>'<button aria-pressed="'+(x==='Todos')+'">'+x+'</button>').join('')+'<span class="count" aria-live="polite">8 maquetes</span></nav>'+
 projects.map(([uf,place,title,pages,summary],i)=>'<article><canvas class="preview" width="480" height="316" data-id="'+i+'" role="img" aria-label="Maquete de '+title+'"></canvas><div><small>'+place+' · '+uf+' &nbsp; / &nbsp; Pág. '+pages+'</small><h3>'+title+'</h3><p>'+summary+'</p></div><button class="primary" aria-label="Visualizar em 3D: '+title+'">'+icon+'Visualizar em 3D</button></article>').join('')+
 `<dialog aria-labelledby="maquete-titulo"><div id="shell">
 <div class="heading"><div><b id="maquete-titulo"></b><span></span></div><button id="full">Tela cheia</button><button id="close" aria-label="Fechar visualizador">✕</button></div>
 <div class="bar"><select aria-label="Vista da maquete"><option>Perspectiva</option><option>Frontal</option><option>Lateral</option><option>Superior</option><option disabled>Livre</option></select>
 <button id="less" aria-label="Reduzir">−</button><button id="reset" title="Restaurar vista inicial">100%</button><button id="more" aria-label="Ampliar">+</button>
 <div class="actions"><button id="detail">Letreiro</button><button id="move">Mover</button><button id="compare">Ver referência</button></div></div>
 <div class="stage"><canvas tabindex="0" aria-label="Maquete 3D. Use as setas para girar, mais e menos para zoom e zero para restaurar."></canvas></div>
 <div class="foot"><span>Arraste para girar · Use a roda ou dois dedos para ampliar · 100% restaura a vista</span><a target="_blank" rel="noopener">Abrir PDF ↗</a></div>
 </div></dialog>`;
 const dialog=$('dialog'),stage=$('.stage'),canvas=$('.stage canvas'),view=$('select'),reset=$('#reset'),move=$('#move'),full=$('#full'),compare=$('#compare');
 const observer=new IntersectionObserver(entries=>{for(let {target,isIntersecting} of entries)if(isIntersecting){
 observer.unobserve(target);let id=Number(target.dataset.id);
 setTimeout(()=>{if(target.isConnected)put(target,scene(id)(600,395,projects[id][5],projects[id][6]),600,395)},0)
 }},{rootMargin:'160px'});
 all('.preview').forEach(x=>observer.observe(x));
 all('.filters button').forEach(b=>b.onclick=()=>{
 all('.filters button').forEach(x=>x.setAttribute('aria-pressed',String(b===x)));
 let n=0;all('article').forEach((x,i)=>{x.hidden=b.textContent!=='Todos'&&b.textContent!==projects[i][0];if(!x.hidden)n++});$('.count').textContent=n+(n===1?' maquete':' maquetes')
 });
 let focus=null,render,id,a,e,zoom,dx,dy,pan=false,frame=0,timer=0,ref='',pointers=new Map();
 const clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
 function draw(moving=false){
 cancelAnimationFrame(frame);
 frame=requestAnimationFrame(()=>{
 if(!dialog.open||!render||canvas.hidden||!canvas.clientWidth)return;
 let w=canvas.clientWidth,h=canvas.clientHeight,k=Math.min(moving ? .76 : 1.8,Math.sqrt((moving?310000:1900000)/(w*h)));
 w=Math.max(1,Math.round(w*k));h=Math.max(1,Math.round(h*k));put(canvas,render(w,h,a,e,zoom,dx,dy,focus),w,h)
 });clearTimeout(timer);if(moving)timer=setTimeout(()=>draw(),145)
 }
 function preset(i=0){
 focus=null;
 [a,e]=[[projects[id][5],projects[id][6]],[0,.045],[pi/2,.045],[0,pi/2]][i];
 view.selectedIndex=i;zoom=1;dx=dy=0;reset.textContent='100%';pan=false;move.textContent='Mover';canvas.style.cursor='grab';draw()
 }
 function magnify(f){zoom=clamp(zoom*f,.5,12);reset.textContent=Math.round(zoom*100)+'%';draw(true)}
 function rotate(x,y){a-=x;e=clamp(e+y,.025,pi/2);view.selectedIndex=4;draw(true)}
 function toggleRef(show){
 detail.hidden=show||![4,5].includes(id);$('.stage iframe')?.remove();canvas.hidden=show;compare.textContent=show?'Voltar ao 3D':'Ver referência';
 for(let x of [view,reset,move,$('#more'),$('#less')])x.hidden=show;
 if(show){let f=document.createElement('iframe');f.title='Página de referência · '+projects[id][2];f.src=ref;stage.append(f)}else draw()
 }
 all('.primary').forEach((b,i)=>b.onclick=()=>{
 id=i;which=0;detail.textContent='Letreiro';let [uf,place,title,pages]=projects[i];$('.heading b').textContent=title;
 $('.heading span').textContent=place+' · '+uf+' · '+(i===7?'Implantação aproximada':'Maquete ilustrativa')+' · Pág. '+pages;
 ref=source+'#page='+[4,5,7,9,10,12,12,14][i]+'&view=Fit';$('.foot a').href=ref;
 dialog.showModal();render=scene(i);preset();toggleRef(false);$('#close').focus()
 });
 $('#close').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{pointers.clear();render=null;toggleRef(false);dialog.classList.remove('wide');full.textContent='Tela cheia';if(root.fullscreenElement)document.exitFullscreen().catch(()=>{})});
 dialog.onclick=ev=>{if(ev.target===dialog){let r=dialog.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dialog.close()}};
 // Native dialog elements cannot enter fullscreen directly.
 full.onclick=async()=>{
 if(root.fullscreenElement){await document.exitFullscreen();return}
 if(!dialog.classList.contains('wide')&&$('#shell').requestFullscreen){try{await $('#shell').requestFullscreen();dialog.classList.add('wide');full.textContent='Restaurar';return}catch{}}
 full.textContent=dialog.classList.toggle('wide')?'Restaurar':'Tela cheia'
 };
 $('#shell').onfullscreenchange=()=>{if(!root.fullscreenElement){dialog.classList.remove('wide');full.textContent='Tela cheia'}draw()};
 view.onchange=()=>preset(view.selectedIndex);reset.onclick=()=>preset();$('#more').onclick=()=>magnify(1.22);$('#less').onclick=()=>magnify(1/1.22);
 move.onclick=()=>{pan=!pan;move.textContent=pan?'Girar':'Mover';canvas.style.cursor=pan?'move':'grab'};
 const detail=$('#detail');
 let which=0;
 detail.onclick=()=>{
 const second=id===4&&which++%2===1;
 preset();a=0;e=.023;
 focus=id===5?[31,7,-3.96]:second?[16,4,27.96]:[-11,8,-18.37];
 zoom=Math.min(11,(id===5?4.4:4.8)*Math.max(1,stage.clientWidth/stage.clientHeight*.44));
 reset.textContent=Math.round(zoom*100)+'%';view.selectedIndex=4;
 detail.textContent=id===4?(second?'Sede':'Atendimento'):'Letreiro';draw()
 };
 compare.onclick=()=>toggleRef(!canvas.hidden);
 canvas.onwheel=ev=>{ev.preventDefault();magnify(Math.exp(-ev.deltaY*.0014))};
 canvas.onpointerdown=ev=>{canvas.setPointerCapture(ev.pointerId);pointers.set(ev.pointerId,[ev.clientX,ev.clientY])};
 canvas.onpointermove=ev=>{
 let prev=pointers.get(ev.pointerId);if(!prev)return;
 let x=ev.clientX,y=ev.clientY;pointers.set(ev.pointerId,[x,y]);
 if(pointers.size>1){let [u,v]=[...pointers.entries()].find(([key])=>key!==ev.pointerId)[1];magnify(Math.hypot(x-u,y-v)/Math.max(1,Math.hypot(prev[0]-u,prev[1]-v)))}
 else if(pan||ev.shiftKey){dx=clamp(dx+(x-prev[0])/canvas.clientWidth,-2,2);dy=clamp(dy+(y-prev[1])/canvas.clientHeight,-2,2);draw(true)}
 else rotate((x-prev[0])*.009,(y-prev[1])*.007)
 };
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=ev=>{pointers.delete(ev.pointerId);draw()};
 canvas.onkeydown=ev=>{let commands={ArrowLeft:()=>rotate(-.15,0),ArrowRight:()=>rotate(.15,0),ArrowUp:()=>rotate(0,-.11),ArrowDown:()=>rotate(0,.11),'+':()=>magnify(1.2),'-':()=>magnify(1/1.2),'0':()=>preset()};if(Object.hasOwn(commands,ev.key)){ev.preventDefault();commands[ev.key]()}};
 const resize=new ResizeObserver(()=>draw());resize.observe(stage);
 this.cleanup=()=>{observer.disconnect();resize.disconnect();cancelAnimationFrame(frame);clearTimeout(timer);if(dialog.open)dialog.close()}
 }
 disconnectedCallback(){this.cleanup?.()}
}
customElements.define('dn-arquitetura',DNArchitecture);
})();
