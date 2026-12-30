/* PASSO: tiene l'app fluida sul telefono che ha davanti, e sceglie le immagini della misura giusta.
   PASSO.k va da 1 a 0,5: moltiplica i punti con cui si disegnano le scene. Se i quadri arrivano lenti si scende di un gradino alla volta, finché serve; se scendere non cambia niente (risparmio energetico: il telefono si ferma a 30 quadri apposta) si torna a 1 e non si tocca più.
   GRANDI: le immagini che hanno anche la copia piccola; PICCOLO è vero quando lo schermo non ha abbastanza punti per accorgersi della differenza. */
const GRANDI=["f_castello", "f_officina", "f_cancello", "muro", "s_muro", "muro_vetro"],PICCOLO=Math.max(innerHeight,innerWidth*1.5)*Math.min(devicePixelRatio||1,3)<=2030,misura=n=>PICCOLO&&GRANDI.includes(n)?n+'_p':n;
{const s=document.documentElement.style;for(const n of['f_castello','f_officina','f_cancello'])s.setProperty('--'+n,`url("${new URL(`img/${misura(n)}.avif`,location.href.split('#')[0]).href}")`)}
const PASSO={k:1,m:0,riparti(){}};(()=>{let u=0,n=0,s=0,salta=20,prima=0,base=0,fermo=0,su=0,tetto=1;const azzera=()=>{n=s=0};
PASSO.riparti=()=>{prima=base=fermo=su=0;azzera();salta=6};
const p=t=>{requestAnimationFrame(p);const d=t-u;u=t;if(document.hidden||salta>0||d>600&&!PASSO.lento){PASSO.lento=d>600&&!document.hidden;salta--;azzera();return}PASSO.lento=0;s+=Math.min(d,1200);n++;if(s<700||n<(s>1500?2:4))return;const m=s/n;PASSO.m=m;azzera();      /* si decide ogni 0,7 secondi, non ogni 50 quadri: su un telefono lento 50 quadri sono un'eternità */
 /* va liscio ed eravamo scesi: si risale di un gradino e si guarda (sul Redmi di Igor restava a metà finezza senza bisogno) */
 if(PASSO.k<tetto&&m<19.5){if(++su>=3){su=0;PASSO.k=Math.min(tetto,PASSO.k+.25);PASSO.prova=PASSO.k;prima=0;fermo=0;salta=5}return}su=0;
 if(PASSO.prova&&m>22&&PASSO.k===PASSO.prova){tetto=PASSO.k=PASSO.prova-.25;PASSO.prova=0;salta=5;return}      /* troppo: si torna indietro e non ci si riprova più */
 if(fermo)return;if(!base)base=m;if(prima&&m>prima*.9){if(m>base*.8){PASSO.k=Math.min(1,tetto);prima=0}fermo=1;return}
 if(m>25&&PASSO.k>.5){prima=m;PASSO.k=Math.max(.5,PASSO.k-.25);salta=4}else if(prima)fermo=1};requestAnimationFrame(p)})();
