/* VIVO: il motore delle cose che si muovono. Una scena è una lista di pezzi scritta in JSON (cartella scene/); il motore li appende, li fa dondolare, bruciare, girare, galleggiare e brillare.
   Per animare un oggetto nuovo non si scrive codice: si dà l'immagine, si scrive dove sono i pezzi e che cosa fanno.
   VIVO(canvas, scena, {dir, luce}) → {ferma(), scena}; luce(tutta, da sinistra, da destra, inclinazione, posto e forza di ogni fiamma) a ogni quadro, per illuminare anche lo sfondo
   scena = {w,h, margine, tutto:'immagine intera', base:'immagine senza i pezzi mobili', perno:[x,y], dondolo:[gradi, secondi],
     pezzi:[{r:[x0,y0,x1,y1], p:[x,y] perno, fa:'pende'|'gira'|'ondeggia'|'galleggia'|'respira', forza:1, sec:4, gemma:1}],
     fili:[[x0,y0,x1,y1, freccia, quante perle]], fiamme:[[x, y, altezza, grossezza=1]], luce:raggio della luce sul metallo, gemme:quanti secondi in media fra due scintille}
   Tutto è a caso ma liscio: nessun pezzo si muove mai insieme a un altro. Con «riduci movimento» la scena resta ferma. */
const VIVO=(()=>{
/* --- caso liscio --- */
const f1=(k,s)=>{const v=Math.sin(k*127.1+s*311.7)*43758.5453;return v-Math.floor(v)},ru=(t,s)=>{const i=Math.floor(t),u=t-i,w=u*u*(3-2*u);return f1(i,s)*(1-w)+f1(i+1,s)*w};
/* --- fiamme: una sola tela per tutte le scene, un riquadro a fiamma --- */
const FW=176,FH=264,FN=8;let fc,g,U,UA;const fuoco=()=>{if(fc!==undefined)return;fc=document.createElement('canvas');fc.width=FW*FN;fc.height=FH;g=fc.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!g){fc=null;return}
const sh=(k,s)=>{const q=g.createShader(k);g.shaderSource(q,s);g.compileShader(q);return q},P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=p;gl_Position=vec4(p*2.-1.,0,1);}'));g.attachShader(P,sh(g.FRAGMENT_SHADER,`precision highp float;varying vec2 u;uniform float t;uniform float ar;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){return n(p)*.55+n(p*2.1+7.)*.28+n(p*4.3+3.)*.17;}
/* una fiamma: sente l'aria del movimento (ar), prende i soffi che attraversano la stanza da un lato all'altro, ha velo, corpo, cuore, base azzurra e stoppino */
void main(){float k=floor(u.x*${FN}.),s=k*17.3;vec2 q=vec2((fract(u.x*${FN}.)*2.-1.)*1.3333,u.y);
 float sof=smoothstep(.62,.95,n(vec2(t*.33-k*.16,3.)));                                                   /* soffio: arriva a una fiamma dopo l'altra */
 float v=.80+.55*n(vec2(t*.9+s,s))+sof*.8,al=.76+.17*n(vec2(t*1.7+s,2.))+.05*n(vec2(t*6.+s,5.))-sof*.17,y=q.y/al;
 float so=(n(vec2(t*.55+s,9.))-.5)*.55+(n(vec2(t*2.3+s,4.))-.5)*.24+ar+sof*(n(vec2(floor(t*.33),1.))>.5?1.:-1.)*.75;
 float tur=f(vec2(q.x*1.05+s,q.y*2.3-t*2.1*v))-.5,fin=f(vec2(q.x*2.6+s,q.y*4.6-t*3.6*v))-.5;
 float x=q.x-so*pow(max(y,0.),1.7)*.62-tur*.80*smoothstep(.16,1.,y)-fin*.20*smoothstep(.35,1.,y);
 float w=1.50*pow(max(y,0.)+.012,.46)*pow(max(1.-y,0.),1.02),d=abs(x)/max(w,.001),su=step(0.,y)*step(y,1.);
 float corpo=(1.-smoothstep(.60,1.02,d))*su*(1.-smoothstep(.80,1.,y)*.65);
 float velo=(1.-smoothstep(.75,1.75,d))*su*smoothstep(.02,.30,y)*(1.-smoothstep(.70,1.,y))*.30;
 float cuore=(1.-smoothstep(.0,.72,d))*(1.-smoothstep(.40,.90,y));
 vec3 c=mix(vec3(1.,.27,.02),vec3(1.,.66,.14),smoothstep(1.05,.42,d));c=mix(c,vec3(1.,.90,.52),smoothstep(.62,.10,d)*(1.-smoothstep(.55,1.,y)));c=mix(c,vec3(1.,.98,.88),cuore*.92);
 float ze=(1.-smoothstep(.0,.42,d))*smoothstep(.03,.10,y)*(1.-smoothstep(.13,.26,y));c=mix(c,vec3(1.,.52,.16),ze*.55);      /* zona scura attorno allo stoppino */
 float bu=smoothstep(.15,.0,y);c=mix(c,vec3(.16,.34,1.),bu*.80);float a=max(corpo*mix(1.,.55,bu),velo);c=mix(c,vec3(1.,.38,.06),step(corpo,velo)*.8);
 float lin=1.-smoothstep(.0,.055,abs(q.x-.02*sin(q.y*40.)))*1.;lin*=smoothstep(.135,.11,q.y);c=mix(c,vec3(.10,.04,.03),lin*.75);a=max(a,lin*.85*step(q.y,.12));
 a*=.91+.09*n(vec2(t*9.+s,1.));gl_FragColor=vec4(c*a,a);}`));
g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);const l=g.getAttribLocation(P,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);U=g.getUniformLocation(P,'t');UA=g.getUniformLocation(P,'ar');g.viewport(0,0,fc.width,FH)};
/* --- che cosa sa fare un pezzo: rende [rotazione, dx, dy, scala] --- */
const FA={pende:(t,o,an,w)=>[-an*(1.15+.75*o.m)-Math.cos(t*w-.5)*.014*o.m+Math.sin(t*o.v*2.1+o.f)*.018*o.m,0,0,1],
gira:(t,o)=>[t*2*Math.PI/(o.sec||30)*(o.forza||1),0,0,1],ondeggia:(t,o)=>[(Math.sin(t*2*Math.PI/(o.sec||4)+o.f)*.7+ru(t*.7,o.f)*.6-.3)*.05*(o.forza||1),0,0,1],
galleggia:(t,o)=>[Math.sin(t*.6+o.f)*.02,(ru(t*.25,o.f)-.5)*14*(o.forza||1),Math.sin(t*2*Math.PI/(o.sec||5)+o.f)*7*(o.forza||1),1],respira:(t,o)=>[0,0,0,1+Math.sin(t*2*Math.PI/(o.sec||4)+o.f)*.012*(o.forza||1)]};
/* macchie di luce e perle disegnate una volta sola: a ogni quadro si copiano, non si ricalcolano */
const tondo=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');f(x,n/2);return c},macchia=(n,...S)=>tondo(n,(x,r)=>{const G=x.createRadialGradient(r,r,0,r,r,r);S.forEach(([a,c])=>G.addColorStop(a,c));x.fillStyle=G;x.fillRect(0,0,2*r,2*r)}),
LUM=macchia(256,[0,'rgba(255,214,120,.62)'],[.35,'rgba(255,160,50,.26)'],[1,'rgba(255,130,30,0)']),ALO=macchia(192,[0,'rgba(255,196,90,.55)'],[.3,'rgba(255,140,40,.20)'],[1,'rgba(255,110,20,0)']),FAV=macchia(32,[0,'rgba(255,224,150,1)'],[.35,'rgba(255,150,50,.7)'],[1,'rgba(255,90,20,0)']),
PERLE=[0,1,2,3,4].map(i=>tondo(48,(x,r)=>{const l=i/4,G=x.createRadialGradient(r*.65,r*.6,r*.1,r,r,r);G.addColorStop(0,'#fff');G.addColorStop(.35,`rgb(${225+30*l|0},${215+30*l|0},255)`);G.addColorStop(.8,'#9a86c8');G.addColorStop(1,'#4a3670');x.fillStyle=G;x.beginPath();x.arc(r,r,r-.5,0,7);x.fill()}));
const COL=['255,255,255','205,190,255','170,220,255','255,226,170'];
/* Percorso esplicito per la lampada sui telefoni lenti. I pezzi vengono
   composti una volta per misura. A ogni quadro muoviamo il lampadario
   intero e sei fiammelle, senza trasferire una superficie WebGL al 2D. */
function lampadaLeggera(c,S,dir,luce){
 const x=c.getContext('2d'),strato=document.createElement('canvas'),y=strato.getContext('2d');
 const W=S.w,H=S.h,M=S.margine||0,Z=W+2*M,[px,py]=S.perno||[W/2,0];
 const [amp,periodo]=S.dondolo||[0,6],fiamme=S.fiamme||[],immagini=new Map();
 const pezzi=(S.pezzi||[]).filter((p,i)=>!p.gemma||i<8||Math.abs(p.p[0]-px)<20);
 const riduci=matchMedia('(prefers-reduced-motion:reduce)');
 let vivo=true,sporco=true,ultimo=-Infinity,id=0,fermo=false;
 function carica(n){
  if(!n)return null;
  if(immagini.has(n))return immagini.get(n);
  const a=new Image;immagini.set(n,a);a.onload=()=>{sporco=true};a.src=dir+n;return a;
 }
 const base=carica(S.base||S.tutto),parti=pezzi.map(p=>carica(p.img||S.tutto));
 const f=document.createElement('canvas');f.width=48;f.height=88;
 const z=f.getContext('2d'),g=z.createLinearGradient(0,0,0,88);
 g.addColorStop(0,'#ffb341');g.addColorStop(.4,'#ffffeb');g.addColorStop(.82,'#fff4ab');g.addColorStop(1,'#ff962c');
 z.fillStyle=g;z.beginPath();z.moveTo(25,1);z.bezierCurveTo(22,28,-14,69,24,86);z.bezierCurveTo(55,80,30,31,25,1);z.fill();
 function prepara(w,h,k){
  strato.width=w;strato.height=h;y.setTransform(k,0,0,k,k*M,0);
  y.drawImage(base,0,0,W,S.bh||H);
  for(const [a,b,d,e,freccia,n] of S.fili||[]){
   const quanti=Math.max(2,Math.round(n*.72));
   for(let j=0;j<=quanti;j++){
    const u=j/quanti,r=j%4?5:7;
    y.drawImage(PERLE[(j*3)%5],a+(d-a)*u-r,b+(e-b)*u+4*freccia*u*(1-u)-r,2*r,2*r);
   }
  }
  pezzi.forEach((p,i)=>{
   const im=parti[i];if(!im?.naturalWidth)return;
   const [a,b,d,e]=p.r,[sx,sy]=p.da||[a,b];
   y.drawImage(im,sx,sy,p.dw||d-a,p.dh||e-b,a,b,d-a,e-b);
  });
  y.globalCompositeOperation='lighter';y.globalAlpha=.68;
  for(const [a,b,r] of fiamme)y.drawImage(ALO,a-1.6*r,b-2*r,3.2*r,3.2*r);
  y.globalCompositeOperation='source-over';y.globalAlpha=1;sporco=false;
 }
 function quadro(ms){
  if(!vivo)return;
  id=requestAnimationFrame(quadro);
  if(document.hidden||!c.isConnected||!base?.naturalWidth||ms-ultimo<24)return;
  const w=c.offsetWidth,h=c.offsetHeight;if(!w||!h)return;
  const d=Math.min(devicePixelRatio||1,1.35,520/w),cw=Math.round(w*d),ch=Math.round(h*d),k=cw/Z;
  if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch;sporco=true}
  const calmo=riduci.matches;
  if(calmo&&fermo&&!sporco)return;
  if(sporco)prepara(cw,ch,k);
  ultimo=ms;fermo=calmo;
  const t=calmo?2:ms/1000,an=Math.sin(t*2*Math.PI/periodo)*amp*Math.PI/180;
  x.resetTransform();x.clearRect(0,0,cw,ch);x.save();
  x.translate((M+px)*k,py*k);x.rotate(an);x.translate(-(M+px)*k,-py*k);
  x.drawImage(strato,0,0);x.scale(k,k);x.translate(M,0);
  let somma=0,sx=0,ns=0;
  const fp=[],cos=Math.cos(an),sin=Math.sin(an);
  fiamme.forEach(([a,b,r],i)=>{
   const l=.81+.11*Math.sin(t*6.2+i*2)+.055*Math.cos(t*9.1+i),h=r*(.72+.35*l);
   x.globalAlpha=l;x.drawImage(f,a-r*.21,b-h,r*.42,h);
   somma+=l;if(a<W/2){sx+=l;ns++}
   const X=a-px,Y=b-r*.6-py;
   fp.push([(px+X*cos-Y*sin+M)*w/Z,(py+X*sin+Y*cos)*w/Z,l]);
  });
  if(!calmo&&pezzi.length){
   const i=Math.floor(t/2),p=pezzi[i%pezzi.length],u=t/2-i;
   if(u<.27){x.globalAlpha=Math.sin(u*Math.PI/.27);x.drawImage(FAV,p.p[0]-17,p.p[1]+13,34,34)}
  }
  x.restore();
  if(luce)luce(somma/(fp.length||1),sx/(ns||1),(somma-sx)/(fp.length-ns||1),an,fp);
 }
 id=requestAnimationFrame(quadro);
 return{scena:S,ferma(){vivo=false;cancelAnimationFrame(id);for(const im of immagini.values())im.onload=null;immagini.clear();strato.width=strato.height=0}};
}
return(c,S,{dir='img/',luce}={})=>{
if(window.PROF_LENTO===1&&S.base&&S.fiamme?.length)return lampadaLeggera(c,S,dir,luce);
const x=c.getContext('2d'),I=n=>{const i=new Image;i.src=dir+n;return i},T=S.tutto&&I(S.tutto),B=S.base?I(S.base):T,W=S.w,H=S.h,M=S.margine||0,FI=S.fiamme||[],BR=[],FA_=[],PZ=(S.pezzi||[]).map(p=>({...p,f:Math.random()*6.3,v:.9+.35*Math.random(),m:(p.forza||1)*Math.min(1.7,.7+(p.r[2]-p.r[0])*(p.r[3]-p.r[1])/7000)}));
if(FI.length)fuoco();const GEM=PZ.filter(p=>p.gemma),[pX,pY]=S.perno||[W/2,0],[aD,sD]=S.dondolo||[0,6],w=2*Math.PI/sD;let via=1,ult=0,pros=.6;const CALMO=matchMedia('(prefers-reduced-motion:reduce)').matches;
const quadro=ms=>{if(!via)return;requestAnimationFrame(quadro);if(!c.isConnected||!c.offsetWidth||document.hidden||ms-ult<24||!B.complete||!B.naturalWidth||T&&!T.complete)return;const dt=Math.min(.1,(ms-ult)/1000);ult=ms;const t=CALMO?2:ms/1000,d=Math.min(devicePixelRatio||1,3)*PASSO.k,cw=Math.round(c.offsetWidth*d),ch=Math.round(c.offsetHeight*d);if(c.width!=cw||c.height!=ch){c.width=cw;c.height=ch}
 const k=cw/(W+2*M);x.setTransform(k,0,0,k,M*k,0);x.clearRect(-M,0,W+2*M,H*2);const an=Math.sin(t*w)*aD*Math.PI/180;x.save();x.translate(pX,pY);x.rotate(an);x.translate(-pX,-pY);
 const L=FI.map((f,i)=>.55+.45*ru(t*2.6+i*9,i)*(.6+.4*ru(t*7.5,i+20)));x.drawImage(B,0,0,W,S.bh||H);
 if(FI.length&&S.luce){x.globalCompositeOperation='source-atop';FI.forEach(([a,b],i)=>{const r=S.luce;x.globalAlpha=L[i];x.drawImage(LUM,a-r,b-r-30,2*r,2*r)});x.globalAlpha=1;x.globalCompositeOperation='source-over'}
 /* fili di perle: una curva fra due ganci; la pancia resta indietro quando il lampadario va */
 (S.fili||[]).forEach(([x0,y0,x1,y1,fr,n],j)=>{const s=-an*fr*1.5+Math.sin(t*1.9+j*2)*fr*.03;for(let i=0;i<=n;i++){const u=i/n,b=4*u*(1-u),X=x0+(x1-x0)*u+s*b,Y=y0+(y1-y0)*u+fr*b,r=i%5==2?6.4:4.6,l=.5+.5*Math.sin(t*2.3+i*1.7+j*3);x.drawImage(PERLE[Math.min(4,l*5|0)],X-r,Y-r,2*r,2*r)}});
 for(const p of PZ){const[q,dx,dy,z]=(FA[p.fa]||FA.pende)(t,p,an,w),[x0,y0,x1,y1]=p.r,pw=x1-x0,ph=y1-y0,[sx,sy]=p.da||[x0,y0],im=p.img?(p._i||(p._i=I(p.img))):T;if(!im.complete)continue;x.save();x.translate(p.p[0]+dx,p.p[1]+dy);x.rotate(q);if(z!=1)x.scale(z,z);x.translate(-p.p[0],-p.p[1]);x.drawImage(im,sx,sy,p.dw||pw,p.dh||ph,x0,y0,pw,ph);
  if(p.gemma){const l=Math.max(0,Math.sin(t*p.v*1.3+p.f*3))**6*.55;if(l>.02){x.globalCompositeOperation='lighter';x.globalAlpha=l;x.drawImage(im,sx,sy,p.dw||pw,p.dh||ph,x0,y0,pw,ph);x.globalAlpha=1;x.globalCompositeOperation='source-over'}}x.restore()}
 if(FI.length&&g){g.uniform1f(U,t);g.uniform1f(UA,aD?Math.cos(t*w)*.42:0);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLE_STRIP,0,4);x.globalCompositeOperation='lighter';FI.forEach(([a,b,h],i)=>{const r=h*(1.25+.55*L[i]);x.globalAlpha=L[i];x.drawImage(ALO,a-r,b-h*.45-r,2*r,2*r)});x.globalAlpha=1;x.globalCompositeOperation='source-over';
  FI.forEach(([a,b,h,gr=1],i)=>{const hh=h*1.42,ww=hh*FW/FH*gr;x.save();x.translate(a,b+2);x.rotate(-an);x.drawImage(fc,(i%FN)*FW,0,FW,FH,-ww/2,-hh,ww,hh);x.restore()})}
 /* faville: ogni tanto una si stacca, sale e si spegne */
 if(FI.length&&!CALMO&&Math.random()<dt*.55){const f=FI[Math.random()*FI.length|0];FA_.push({x:f[0]+(Math.random()-.5)*8,y:f[1]-f[2]*.8,t:0,s:Math.random()*9,v:26+22*Math.random()})}
 x.globalCompositeOperation='lighter';for(let i=FA_.length;i--;){const b=FA_[i];b.t+=dt/1.5;if(b.t>1){FA_.splice(i,1);continue}b.y-=b.v*dt;b.x+=Math.sin(b.t*9+b.s)*14*dt;const r=5*(1-b.t*.6);x.globalAlpha=1-b.t;x.drawImage(FAV,b.x-r,b.y-r,2*r,2*r)}x.globalAlpha=1;x.globalCompositeOperation='source-over';
 pros-=dt;if(pros<0&&!CALMO&&GEM.length){pros=(S.gemme||.4)*(.3+1.4*Math.random());const p=GEM[Math.random()*GEM.length|0].r;BR.push({x:p[0]+(p[2]-p[0])*(.25+.5*Math.random()),y:p[1]+(p[3]-p[1])*(.35+.45*Math.random()),t:0,s:(p[2]-p[0])*(.5+.5*Math.random()),c:COL[Math.random()*4|0]})}
 x.globalCompositeOperation='lighter';for(let i=BR.length;i--;){const b=BR[i];b.t+=dt/.75;if(b.t>1){BR.splice(i,1);continue}const a=Math.sin(b.t*Math.PI),r=b.s*(.5+.5*a);x.save();x.translate(b.x,b.y);x.rotate(b.t*.6);const G=x.createRadialGradient(0,0,0,0,0,r*.6);G.addColorStop(0,`rgba(${b.c},${a})`);G.addColorStop(1,`rgba(${b.c},0)`);x.fillStyle=G;x.fillRect(-r,-r,2*r,2*r);x.fillStyle=`rgba(${b.c},${a*.9})`;for(let j=0;j<4;j++){x.rotate(Math.PI/2);x.beginPath();x.moveTo(-r*.045,0);x.lineTo(0,-r);x.lineTo(r*.045,0);x.fill()}x.restore()}x.globalCompositeOperation='source-over';x.restore();if(luce){const s=[0,0],n=[0,0];FI.forEach((f,i)=>{const k=f[0]<W/2?0:1;s[k]+=L[i];n[k]++});const q=c.offsetWidth/(W+2*M),C_=Math.cos(an),S_=Math.sin(an);luce(L.length?L.reduce((a,b)=>a+b)/L.length:0,n[0]?s[0]/n[0]:0,n[1]?s[1]/n[1]:0,an,FI.map((f,i)=>{const X=f[0]-pX,Y=f[1]-f[2]*.6-pY;return[(pX+X*C_-Y*S_+M)*q,(pY+X*S_+Y*C_)*q,L[i]]}))}};
requestAnimationFrame(quadro);return{ferma(){via=0;if(g){g.getExtension('WEBGL_lose_context')?.loseContext();fc=undefined;g=null}},scena:S}}})();
