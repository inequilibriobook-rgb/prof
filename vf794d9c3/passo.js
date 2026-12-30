/* PASSO: tiene l'app fluida sul telefono che ha davanti, e sceglie le immagini della misura giusta.
   PASSO.k va da 1 a 0,5: moltiplica i punti con cui si disegnano le scene. Se i quadri arrivano lenti si scende di un gradino alla volta, finché serve; se scendere non cambia niente (risparmio energetico: il telefono si ferma a 30 quadri apposta) si torna a 1 e non si tocca più.
   GRANDI: le immagini che hanno anche la copia piccola; PICCOLO è vero quando lo schermo non ha abbastanza punti per accorgersi della differenza. */
const GRANDI=["f_castello", "f_officina", "f_cancello", "muro", "s_muro", "muro_vetro"],PICCOLO=Math.max(innerHeight,innerWidth*1.5)*Math.min(devicePixelRatio||1,3)<=2030,misura=n=>PICCOLO&&GRANDI.includes(n)?n+'_p':n;
{const s=document.documentElement.style;for(const n of['f_castello','f_officina','f_cancello'])s.setProperty('--'+n,`url("${new URL(`img/${misura(n)}.avif`,location.href.split('#')[0]).href}")`)}
const PASSO={k:1,m:0,riparti(){}};(()=>{let u=0,n=0,s=0,prima=0,base=0,fermo=0,salta=20;const da0=()=>{prima=base=fermo=n=s=0;salta=6};PASSO.riparti=da0;const p=t=>{requestAnimationFrame(p);const d=t-u;u=t;if(fermo)return;if(document.hidden||d>600||salta>0){salta--;n=s=0;return}s+=d;n++;if(s<700||n<4)return;const m=s/n;PASSO.m=m;n=s=0;      /* si decide ogni 0,7 secondi, non ogni 50 quadri: su un telefono lento 50 quadri sono un'eternità */
 if(!base)base=m;if(prima&&m>prima*.9){if(m>base*.8)PASSO.k=1;fermo=1;return}
 if(m>25&&PASSO.k>.5){prima=m;PASSO.k=Math.max(.5,PASSO.k-.25);salta=4}else if(prima)fermo=1};requestAnimationFrame(p)})();
