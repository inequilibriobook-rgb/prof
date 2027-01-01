/* GIRO: un oggetto che ha un peso suo, come montato su un giroscopio. Quando la mano muove il telefono lui resta indietro, dopo un attimo rincorre, dondola e si ferma; più il gesto è brusco, più corre.
   GIRO(scatola, anelli) → {ferma()}   anelli = [{e: elemento (oppure f: funzione che riceve i tre angoli), g: quanto si muove (negativo = al contrario), k: molla, c: freno, ritardo: secondi, max: gradi, z: profondità}]
   GIRO.permesso() va chiamato dentro un tocco: l'iPhone lo chiede. Senza sensori segue il dito o il mouse; con «riduci movimento» resta fermo. */
const GIRO=(()=>{const f=(B,AN,{ruote=[],luce,poi}={})=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return{ferma(){}};let via=1,W=[0,0,0],sens=0,coda=[],u=0,corsa=0,ult=null;
const vel=(x,y,z)=>{sens=performance.now();coda.push([sens,x,y,z]);if(coda.length>40)coda.shift()},
moto=e=>{const r=e.rotationRate;if(!r||r.alpha==null&&r.beta==null)return;removeEventListener('deviceorientation',giro);vel(r.alpha!=null?r.beta||0:0,r.gamma||0,r.alpha||0)},
/* se il telefono non dà la velocità, la si ricava da due posizioni */
giro=e=>{if(e.beta==null)return;const n=performance.now(),d=(a,b)=>{let x=a-b;return x>180?x-360:x<-180?x+360:x};if(ult){const t=Math.max(.008,(n-ult[0])/1000);vel(d(e.beta,ult[1])/t,d(e.gamma,ult[2])/t,d(e.alpha||0,ult[3])/t)}ult=[n,e.beta,e.gamma,e.alpha||0]};
let px=null;const dito=e=>{if(performance.now()-sens<400&&!dito.mio)return;const n=performance.now();if(px&&n-px[0]<120){const t=Math.max(.008,(n-px[0])/1000);dito.mio=1;vel(-(e.clientY-px[2])/innerHeight*70/t,(e.clientX-px[1])/innerWidth*70/t,0);dito.mio=0}px=[n,e.clientX,e.clientY]};
addEventListener('devicemotion',moto);addEventListener('deviceorientation',giro);addEventListener('pointermove',dito,{passive:true});
for(const a of AN){a.a=[0,0,0];a.v=[0,0,0];if(a.e)a.e.style.willChange='transform'}
const passo=n=>{if(!via)return;requestAnimationFrame(passo);const dt=Math.min(.04,(n-u)/1000||.016);u=n;if(document.hidden)return;const t=n/1000;let forte=0;
 for(const a of AN){let w=[0,0,0],q=0;const h=n-(a.ritardo||0)*1000;for(const c of coda)if(c[0]<=h&&c[0]>h-70){w[0]+=c[1];w[1]+=c[2];w[2]+=c[3];q++}if(q)w=w.map(x=>x/q);const m=Math.hypot(...w);forte=Math.max(forte,m);
  /* gesti piccoli: quasi niente. Gesti decisi: la spinta cresce più che in proporzione */
  const sp=m<4?0:a.g*(.55+Math.min(1.6,m/170));for(let i=0;i<3;i++){const ma=(a.max||24)*(i==2?.38:1);a.v[i]+=(-w[i]*sp*2.7-a.k*a.a[i])*dt;a.v[i]*=Math.exp(-a.c*dt);a.a[i]+=a.v[i]*dt;if(Math.abs(a.a[i])>ma){a.a[i]=ma*Math.sign(a.a[i]);a.v[i]*=-.25}}
  /* anche fermo in mano respira appena: si capisce che è sospeso */
  const r=a.g>0?1:-.6,x=a.a[0]+Math.sin(t*.9)*1.5*r,y=a.a[1]+Math.sin(t*.67+1)*2.1*r,z=a.a[2]+Math.sin(t*.51+2)*.8*r;if(a.f)a.f(x,y,z,a);else a.e.style.transform=`perspective(900px) rotateX(${x.toFixed(2)}deg) rotateY(${y.toFixed(2)}deg) rotateZ(${z.toFixed(2)}deg)${a.z?` translateZ(${a.z}px)`:''}`}
 if(luce&&AN[0]){luce.style.transform=`translate3d(${(AN[0].a[1]*2.2).toFixed(1)}%,${(-AN[0].a[0]*2.2).toFixed(1)}%,0)`}
 /* le ruote dentate prendono velocità con il gesto e la perdono piano */
 corsa+=(Math.min(9,forte/38)-corsa)*Math.min(1,dt*(forte/38>corsa?7:.9));for(const e of ruote)for(const x of e.getAnimations?.()||[])x.playbackRate=1+corsa;f.stato=AN;poi&&poi(dt,corsa,n)};
requestAnimationFrame(passo);return{ferma(){via=0;removeEventListener('devicemotion',moto);removeEventListener('deviceorientation',giro);removeEventListener('pointermove',dito);AN.forEach(a=>{if(a.e){a.e.style.transform='';a.e.style.willChange=''}})}}};
f.permesso=()=>{for(const E of[window.DeviceMotionEvent,window.DeviceOrientationEvent])try{const p=E&&E.requestPermission&&E.requestPermission();p&&p.catch&&p.catch(()=>{})}catch(e){}};
/* GIRO.morbido (Igor, 31/12, 14.11): lo scandaglio segue l'inclinazione del telefono, ma con calma. Parte un terzo di secondo dopo, parte lento e poi accelera; più si inclina, più lontano deve andare e più corre, perché il tempo è sempre lo stesso. Se il telefono resta inclinato, piano piano torna in piano.
   L'inclinazione si legge dalla direzione della gravità: niente salti, nemmeno col telefono in piedi. Senza sensori segue il dito. */
f.morbido=(B,AN,{poi}={})=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return{ferma(){}};let via=1,ora=[0,0],zero=null,visto=0,u=0,int=[0,0],um=0;const S=[],R=Math.PI/180,G=180/Math.PI;
const pos=e=>{if(e.beta==null)return;visto=performance.now();const b=e.beta*R,g=e.gamma*R;ora=[Math.asin(Math.max(-1,Math.min(1,Math.sin(b))))*G,Math.asin(Math.max(-1,Math.min(1,Math.cos(b)*Math.sin(g))))*G]},
moto=e=>{const r=e.rotationRate;if(!r||performance.now()-visto<700)return;const n=performance.now(),dt=Math.min(.1,(n-(um||n))/1000);um=n;/* iPhone dà alpha per l'asse x; gli altri beta */int[0]+=(r.beta||0)*dt;int[1]+=(r.gamma||0)*dt;ora=[...int]},
dito=e=>{if(performance.now()-visto<1500)return;ora=[-(e.clientY/innerHeight-.5)*46,(e.clientX/innerWidth-.5)*46]};
addEventListener('deviceorientation',pos);addEventListener('devicemotion',moto);addEventListener('pointermove',dito,{passive:true});
for(const a of AN){a.q=[0,0,0,0];a.v=[0,0,0,0]}
const passo=n=>{if(!via)return;requestAnimationFrame(passo);const dt=Math.min(.04,(n-u)/1000||.016);u=n;if(document.hidden)return;const t=n/1000;if(!zero)zero=[...ora];
 /* il «dritto» si sposta piano verso come si tiene il telefono adesso */for(const i of[0,1])zero[i]+=(ora[i]-zero[i])*dt*.16;S.push([n,ora[0]-zero[0],ora[1]-zero[1]]);while(S.length>2&&S[1][0]<n-900)S.shift();let corsa=0;
 for(const a of AN){const h=n-(a.ritardo==null?.33:a.ritardo)*1000;let j=S.length-1;while(j>0&&S[j][0]>h)j--;const m=a.max||26,g=a.g||1;
  for(const i of[0,1]){const w0=S[j][0]<=h?S[j][1+i]*g:0,w=m*Math.tanh(w0/m);/* due molle in fila, senza rimbalzo: partenza da fermo, poi accelera */const k=a.k||5.2;let x=a.q[i],y=a.v[i];a.v[i]+=(k*k*(w-x)-2*k*y)*dt;a.q[i]+=a.v[i]*dt;x=a.q[i+2];y=a.v[i+2];a.v[i+2]+=(k*k*(a.q[i]-x)-2*k*y)*dt;a.q[i+2]+=a.v[i+2]*dt}
  corsa=Math.max(corsa,Math.hypot(a.v[2],a.v[3])/16);a.f(a.q[2]+Math.sin(t*.8)*1.2,a.q[3]+Math.sin(t*.6+1)*1.6,Math.max(-9,Math.min(9,a.q[3]*.18))+Math.sin(t*.45+2)*.6)}
 f.stato=AN;poi&&poi(dt,Math.min(9,corsa),n)};
requestAnimationFrame(passo);return{ferma(){via=0;removeEventListener('deviceorientation',pos);removeEventListener('devicemotion',moto);removeEventListener('pointermove',dito)}}};
return f})();
