(()=>{
'use strict';
const projects=[
['PE','Recife','Nova Vila Naval de Recife','3–4','Três torres residenciais estão dispostas em lotes sucessivos junto à água. A proposta reúne estacionamento, blocos baixos de apoio e uma faixa ajardinada com caminhos ao longo da margem.',.99,.46],
['PE','Cais de Santa Rita · Recife','Nova CPPE','5','A nova sede da Capitania dos Portos de Pernambuco acompanha a frente do cais. A perspectiva destaca três volumes alongados, com alturas diferentes, faixas horizontais de janelas e uma área central coberta.',-.29,.31],
['CE','Fortaleza','Vila Naval de Fortaleza','6–7','O conjunto residencial combina torres de diferentes alturas com varandas contínuas. A área de convivência entre os edifícios inclui quadra cercada, bancos, canteiros e brinquedos.',.48,.38],
['PB','Praia do Jacaré','Prédio de PNR','8–9','O edifício de Próprios Nacionais Residenciais ocupa uma das extremidades do conjunto. O projeto aproxima as moradias da quadra poliesportiva e das áreas verdes, com estacionamento ao lado.',.07,.34],
['PB','Praia do Jacaré','Nova CPPB','9–10','A proposta para a Capitania dos Portos da Paraíba combina fachadas envidraçadas, marquises e um pavilhão com cobertura curva. As perspectivas mostram o pátio de circulação entre os blocos.',.48,.34],
['AL','Maceió · Terreno do EPM','Nova CPAL','11–12','A nova Capitania dos Portos de Alagoas é organizada em torno de um pátio. O edifício principal se destaca pelas faixas de vidro e pelo volume vertical na entrada. Blocos menores e fileiras de estacionamento completam a implantação.',-.66,.49],
['AL','Maceió · Terreno PNR CPAL-01','Residências para oficiais e HT','12','A proposta concentra as unidades em uma torre de planta compacta. A perspectiva mostra varandas sobrepostas, esquadrias escuras, um núcleo vertical lateral e vagas no térreo, junto às áreas ajardinadas.',.76,.34],
['RN','Natal','Nova CPRN','13–14','O estudo para a Capitania dos Portos do Rio Grande do Norte indica o aproveitamento de um galpão existente, um bloco administrativo e um segundo galpão. A maquete representa a disposição geral dos volumes, sem definir fachadas.',.14,1.05]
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
 const lum=.68+.12*ny/len+.28*Math.max(0,(-.56*nx+.78*ny+.29*nz)/len);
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
 let h=2.5+r*.38,top=point(x,h+1.5*r,z),base=point(x,h-.88*r,z),green=[0x50734b,0x799855,0x69884f,0x40694e][Math.floor(rand()*4)];
 let ring=Array.from({length:7},(_,i)=>point(x+r*cos(i*2*pi/7),h+rand()*.45,z+r*sin(i*2*pi/7)));
 ring.forEach((p,i)=>{let q=ring[(i+1)%7];tri(p,top,q,green);tri(q,base,p,green)})
 }
 function row(x,z,n,dx,dz){for(let i=0;i<n;i++)tree(x+i*dx,z+i*dz,1.15+rand()*.77)}
 function park(x,z,n){
 pad(x,z,n*2.8+1,6.2,C.road,.07);
 for(let j=0;j<=n;j++){let a=x+(j-n/2)*2.8;pad(a,z,.08,5.3,C.white,.10);if(j===n||rand()<.38)continue;
 let c=[0xf1ede7,0x8496a4,0x364650,0xb2bbc1,0xe6e7ea][Math.floor(rand()*5)];
 box(a+1.4,z,1.77,4.1,.18,.72,c);box(a+1.4,z,1.57,2.6,.9,.49,C.deep);box(a+1.4,z,1.56,1.96,1.39,.09,c)}
 }
 function roof(x,z,w,d,y){box(x,z,w,d,y,.35,C.white);box(x,z,w-.65,d-.65,y+.35,.055,C.roof);for(let f of [-1,1]){box(x,z+f*(d/2-.11),w,.22,y+.35,.55,C.white);box(x+f*(w/2-.11),z,.22,d,y+.35,.55,C.white)}}
 function tower(x,z,w,d,n,a,style){
 local(x,z,a,()=>{
 let H=3*n,al=style===3,ce=style===1,pb=style===2,wall=ce?0xd4ad8a:pb?0xb2bec3:al?0xd2caba:C.stone;
 box(0,0,w-1,d-1,0,H,wall);
 for(let i=0;i<n;i++){
 let y=i*3;
 box(0,0,w+.15,d+.25,y,.24,C.white);
 for(let f of [-1,1]){
 let front=f*(d/2-.45),bal=f*(d/2+.34),N=Math.floor(w/3.2);
 box(0,front,w-.9,.15,y+.52,1.96,al?0x33444c:ce?0x866b5d:C.glass);
 for(let j=0;j<=N;j++){let X=(j/N-.5)*(w-1);
 box(X,front,.48,.45,y+.22,2.78,wall);
 if(j<N)box(X+(w-1)/N/2,front,.085,.28,y+.5,2,C.deep)}
 box(0,bal,w,1.92,y,.35,ce?C.white:al?0xc1b6a6:C.white);
 box(0,bal+f*.89,w,.1,y+.35,.67,ce?0xd3bda8:al?0x4a5151:0xb8c6c4);
 box(0,bal+f*.89,w,.13,y+1,.09,al?C.deep:C.white);
 if(al) for(let j=-2;j<=2;j++)box(j*w/5,bal+f*.93,.10,.12,y,2.98,0x453e37);
 box(f*(w/2-.14),0,.13,d*.66,y+.84,1.40,ce?0x82776a:C.glass);
 for(let j=-1;j<=1;j++)box(f*(w/2-.07),d*j*.27,.18,.38,y,3,C.white);
 }
 }
 for(let f of [-1,1])box(f*(w/2-.44),0,.5,d+.4,0,H+.35,C.white);
 if(style===0){for(let f of [-1,1]){box(f*w*.18,0,1.12,d+2.8,0,H+.43,C.white);box(0,f*(d/2+1.33),w*.23,.21,0,H,C.deep);for(let i=1;i<n;i++)box(0,f*(d/2+1.48),w*.24,.24,i*3,.24,C.white)}}
 roof(0,0,w+.3,d+2.74,H);
 let core=al?w/2-.65:0;
 box(core,-d*.24,al?3.7:w*.29,4.3,al?0:H,al?H+2.8:2.35,C.wall);
 if(al)for(let i=0;i<n;i++)box(core+1.88,-d*.24,.08,.86,i*3+1,.98,C.deep);
 roof(core,-d*.24,al?3.75:w*.29,4.36,H+(al?2.8:2.35))
 })
 }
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
 function court(x,z){
 pad(x,z,17,28,0x378980,.12);pad(x,z,14,24,C.white,.14);pad(x,z,13.72,23.7,0xd38b61,.16);pad(x,z,14,.13,C.white,.20);
 for(let f of [-1,1]){
 pad(x,z+f*9.2,5,5.5,0x3e7197,.18);
 for(let i=-14;i<=14;i+=3.5)box(x+f*8.5,z+i,.11,.11,0,3.7,C.deep);
 box(x+f*8.5,z,.1,28,3.65,.1,C.deep);box(x,z+f*11,.16,.16,0,3,0xeeeeee);box(x,z+f*11,1.8,.13,2.88,1,C.white)}
 }
 function canopy(x,z,w,d,h){for(let f of [-1,1])for(let i=0;i<5;i++)box(x+(i-2)*(w-.9)/4,z+f*(d/2-.6),.31,.31,0,h,C.white);box(x,z,w,d,h,.42,C.white)}
 if(id===0){
 ground(126,83,C.grass);pad(0,35,126,13,C.water);pad(0,-12,118,50,C.road);
 for(let j=-1;j<=1;j++){
 let x=j*38;pad(x,-13,32,40,C.grass,.08);park(x,-31,10);park(x,5,10);
 tower(x,-13,22,10,16,-.53,0);row(x-14,9,6,5,0);
 block(x-4,17,19,7,1);row(x-12,23,4,7,0)}
 pad(0,26,126,2.7,C.walk,.1);row(-59,-39,18,6.75,0)
 }else if(id===1){
 ground(135,42,C.grass);pad(0,13,135,16,C.water);pad(0,-17,135,7,C.road);pad(0,4,135,1.5,C.walk,.11);
 block(-44,-4,33,12,2,0xb2bdbc);block(-5,-4,12,12,2);canopy(-19,-4,15.8,12,7.9);
 block(30,-4,20,12,2);block(48,-4,16,12,3);box(-38,2,2.6,1,0,8.7,C.deep);box(40,2,2,1.1,0,12,C.deep);
 pad(-27,4,3,33,C.wood,.18);pad(10,-4,10,17,C.walk,.05);row(6,-9,3,3.5,0);row(-63,-10,4,0,4);row(60,-7,3,0,4)
 }else if(id===2){
 ground(87,74,C.walk);pad(0,-33,86,6,C.road);park(0,-33,22);
 tower(-24,-14,20,12,16,-.31,1);tower(7,-17,20,12,16,-.31,1);tower(31,9,21,9,9,1.24,1);
 court(7,15);pad(-23,17,28,28,C.grass);row(-34,5,5,0,6);row(20,3,6,0,6);
 for(let i=0;i<4;i++){box(-12,5+i*7,3,1,0,.5,C.white);box(-12,5+i*7,3,1,.5,.1,C.wood)}
 for(let f of [-1,1])box(-24+f*2,17,.3,.3,0,3,C.wood);box(-24,17,5,.35,3,.28,C.wood);box(-24,17,1.4,.85,.65,.16,C.wood);for(let f of [-1,1])box(-24+f*.64,17,.06,.06,.65,2.4,C.deep)
 }else if(id===3){
 ground(66,55,C.grass);pad(-23,0,19,55,C.road);park(-23,19,6);park(-23,-19,6);
 pad(2,0,29,29,C.walk,.06);tower(1,-4,19,12,6,-.55,2);court(22,6);row(-12,-21,8,5,0);row(-12,22,8,5,0);row(-14,-12,6,0,5);pad(0,18,3,19,C.walk,.07)
 }else if(id===4){
 ground(99,66,C.road);pad(0,29,99,8,C.walk);
 block(-15,-17,53,13,2);box(-14,-10,55,2,3.93,.4,C.white);canopy(-42,-12,9,17,7.75);
 box(-44,-4,1,5,0,9,C.wall);block(29,14,28,11,2);canopy(36,-15,21,15,6);
 box(17,20,1.2,4,0,9,0xbcb5a7);
 for(let i=0;i<16;i++){let a=(i-8)*pi/16,b=(i-7)*pi/16;
 let pts=[a,b].map(t=>[-28+9*sin(t),6.4+1.7*cos(t)]);
 let [[x,y],[u,v]]=pts;
 face(point(x,y,3),point(x,y,23),point(u,v,23),point(u,v,3),C.white);
 }
 for(let f of [-1,1])for(let j=0;j<5;j++)box(-28+f*8.93,3+j*5,.32,.32,0,6.46,C.white);
 park(0,14,9);row(-13,26,10,6,0);pad(1,-2,22,3,C.grass,.2);row(-8,-2,4,5.2,0)
 }else if(id===5){
 ground(88,62,C.road);pad(0,27,88,7,C.grass);pad(0,-28,88,5,C.grass);
 block(19,-17,32,15,3);block(-3,-15,11,14,2);box(4,-9,5,4,0,12.8,C.white);canopy(12,-6,11,6,3.55);
 block(2,17,22,10,1);block(28,17,14,10,1);
 for(let j=-1;j<=1;j++)park(-26,3+j*10,9);
 canopy(-25,-21,25,7,3.3);row(-39,-27,13,6,0);row(40,-25,8,0,6);row(-6,26,7,7,0);pad(23,7,24,3,C.grass,.09);row(14,7,5,4,0);
 }else if(id===6){
 ground(35,34,C.walk);pad(0,-14,35,5,C.grass);pad(-14,0,5,33,C.grass);
 tower(0,-3,13,12,10,0,3);park(0,12,8);row(-14,-12,5,0,5);row(14,-11,4,0,5);row(-8,-15,4,5,0);
 for(let j=0;j<6;j++)box(-10+j*4,16,.1,.1,0,1,C.deep)
 }else{
 ground(104,68,C.grass);pad(-45,0,14,68,C.water);pad(8,0,86,63,C.road);
 pad(-29,-17,16,24,C.grass,.05);row(-34,-25,4,0,5);row(-29,-24,4,0,5);
 box(-6,-20,33,8,0,6,C.wall);roof(-6,-20,33,8,6);box(18,-11,7,25,0,7.6,C.wall);roof(18,-11,7,25,7.6);box(35,5,12,8,0,5,C.stone);roof(35,5,12,8,5);
 park(-4,-6,10);park(6,-28,16);park(35,18,8);pad(-20,18,28,26,C.grass,.1);row(-30,11,4,6,0)
 }
 return tris
}
// Orthographic projection and per-pixel depth test. All dimensions are relative.
function scene(id){
 const tris=model(id),pts=tris.flatMap(t=>t.slice(0,3));
 const ranges=[0,1,2].map(k=>{let a=pts.map(p=>p[k]);return [Math.min(...a),Math.max(...a)]});
 const center=ranges.map(([a,b])=>(a+b)/2);
 for(const p of new Set(pts))for(let i=0;i<3;i++)p[i]-=center[i];
 const S=880,L=projection(-1.09,.9),span=Math.hypot(...ranges.map(r=>r[1]-r[0])),scale=(S-4)/span,shadow=new Float32Array(S*S).fill(-Infinity);
 function projection(a,e){return [[cos(a),0,-sin(a)],[sin(a)*sin(e),-cos(e),cos(a)*sin(e)],[sin(a)*cos(e),sin(e),cos(a)*cos(e)]]}
 function dot(p,u){return p[0]*u[0]+p[1]*u[1]+p[2]*u[2]}
 function project(p,M,k,x,y){return [x+dot(p,M[0])*k,y+dot(p,M[1])*k,dot(p,M[2])*k]}
 for(let p of new Set(pts))p.light=project(p,L,scale,S/2,S/2);
 function paint(w,h,M,k,ox,oy,depth,rgba){
 let light=!rgba;
 for(let t of tris){
 if(t[6]*M[2][0]+t[7]*M[2][1]+t[8]*M[2][2]<=0)continue;
 let a=t[0].light,b=t[1].light,c=t[2].light;
 let A=light?a:project(t[0],M,k,ox,oy),B=light?b:project(t[1],M,k,ox,oy),D=light?c:project(t[2],M,k,ox,oy);
 let x0=Math.max(0,Math.ceil(Math.min(A[0],B[0],D[0]))),x1=Math.min(w-1,Math.floor(Math.max(A[0],B[0],D[0]))),y0=Math.max(0,Math.ceil(Math.min(A[1],B[1],D[1]))),y1=Math.min(h-1,Math.floor(Math.max(A[1],B[1],D[1])));
 const u=B[0]-A[0],v=B[1]-A[1],q=D[0]-A[0],r=D[1]-A[1],det=u*r-v*q;
 if(Math.abs(det)<.00001)continue;
 const du=r/det,dv=-v/det;
 for(let y=y0;y<=y1;y++){
 let f=((x0-A[0])*r-(y-A[1])*q)/det,g=((y-A[1])*u-(x0-A[0])*v)/det;
 for(let x=x0,pos=y*w+x;x<=x1;x++,pos++,f+=du,g+=dv){
 if(f<-.000001||g<-.000001||f+g>1.000001)continue;
 const l=1-f-g,z=l*A[2]+f*B[2]+g*D[2];if(z<=depth[pos])continue;
 depth[pos]=z;if(light)continue;
 let sx=Math.round(l*a[0]+f*b[0]+g*c[0]),sy=Math.round(l*a[1]+f*b[1]+g*c[1]),sz=l*a[2]+f*b[2]+g*c[2]+2.3;
 let m=sy*S+sx,br=1-.06*((shadow[m]>sz)+(shadow[m+1]>sz)+(shadow[m-1]>sz)+(shadow[m-S]>sz)+(shadow[m+S]>sz));
 let j=pos*4;rgba[j]=br*t[3];rgba[j+1]=br*t[4];rgba[j+2]=(br*.8+.2)*t[5];rgba[j+3]=255;
 }
 }
 }
 }
 paint(S,S,L,scale,S/2,S/2,shadow,null);
 return (w,h,a,e,zoom=1,dx=0,dy=0)=>{
 const M=projection(a,e);let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 for(let p of pts){let x=dot(p,M[0]),y=dot(p,M[1]);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 let k=Math.min(w/(x1-x0),h/(y1-y0))*.9*zoom,buf=new Uint8ClampedArray(w*h*4);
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
 <div class="actions"><button id="move">Mover</button><button id="compare">Ver referência</button></div></div>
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
 let render,id,a,e,zoom,dx,dy,pan=false,frame=0,timer=0,ref='',pointers=new Map();
 const clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
 function draw(moving=false){
 cancelAnimationFrame(frame);
 frame=requestAnimationFrame(()=>{
 if(!dialog.open||!render||canvas.hidden||!canvas.clientWidth)return;
 let w=canvas.clientWidth,h=canvas.clientHeight,k=Math.min(moving ? .76 : 1.8,Math.sqrt((moving?310000:1900000)/(w*h)));
 w=Math.max(1,Math.round(w*k));h=Math.max(1,Math.round(h*k));put(canvas,render(w,h,a,e,zoom,dx,dy),w,h)
 });clearTimeout(timer);if(moving)timer=setTimeout(()=>draw(),145)
 }
 function preset(i=0){
 [a,e]=[[projects[id][5],projects[id][6]],[0,.045],[pi/2,.045],[0,pi/2]][i];
 view.selectedIndex=i;zoom=1;dx=dy=0;reset.textContent='100%';pan=false;move.textContent='Mover';canvas.style.cursor='grab';draw()
 }
 function magnify(f){zoom=clamp(zoom*f,.5,5);reset.textContent=Math.round(zoom*100)+'%';draw(true)}
 function rotate(x,y){a+=x;e=clamp(e+y,.025,pi/2);view.selectedIndex=4;draw(true)}
 function toggleRef(show){
 $('.stage iframe')?.remove();canvas.hidden=show;compare.textContent=show?'Voltar ao 3D':'Ver referência';
 for(let x of [view,reset,move,$('#more'),$('#less')])x.hidden=show;
 if(show){let f=document.createElement('iframe');f.title='Página de referência · '+projects[id][2];f.src=ref;stage.append(f)}else draw()
 }
 all('.primary').forEach((b,i)=>b.onclick=()=>{
 id=i;let [uf,place,title,pages]=projects[i];$('.heading b').textContent=title;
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
 canvas.onkeydown=ev=>{let commands={ArrowLeft:()=>rotate(-.15,0),ArrowRight:()=>rotate(.15,0),ArrowUp:()=>rotate(0,.11),ArrowDown:()=>rotate(0,-.11),'+':()=>magnify(1.2),'-':()=>magnify(1/1.2),'0':()=>preset()};if(Object.hasOwn(commands,ev.key)){ev.preventDefault();commands[ev.key]()}};
 const resize=new ResizeObserver(()=>draw());resize.observe(stage);
 this.cleanup=()=>{observer.disconnect();resize.disconnect();cancelAnimationFrame(frame);clearTimeout(timer);if(dialog.open)dialog.close()}
 }
 disconnectedCallback(){this.cleanup?.()}
}
customElements.define('dn-arquitetura',DNArchitecture);
})();
