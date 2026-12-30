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
f.permesso=()=>{for(const E of[window.DeviceMotionEvent,window.DeviceOrientationEvent])try{const p=E&&E.requestPermission&&E.requestPermission();p&&p.catch&&p.catch(()=>{})}catch(e){}};return f})();
