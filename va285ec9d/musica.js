/* LA MEMORIA COMUNE (Igor, 30/12, 16.04): una sola per esercizi, giochi, enigmi e simulatore. Sta in localStorage['prof_memoria_1'].
   Due cose separate:
   · la DIFFICOLTÀ di partenza d (1-5) è della domanda: operazione e numeri. Non dipende da chi studia;
   · la PADRONANZA P[abilità] (0-1) è dello studente: sale col primo tentativo giusto, scende con l'errore.
   Regole (Igor, 30/12, 19.55): risolta al primo colpo → torna una volta sola, dopo circa un mese, poi mai più; nemmeno a fattori invertiti. Sbagliata → si salva la domanda esatta (dati, ordine, consegna) e torna IDENTICA tre volte: dopo qualche altra domanda, domani, fra 7 giorni. Giusta tutte e tre le volte, è imparata. Chi la sbaglia tre volte o più ha un ritorno in più, a 3 giorni.
   In sottrazioni e divisioni l'ordine conta: 12:3 e 3:12 sono due domande diverse.
   Chi scrive un gioco usa due funzioni: MEMORIA.prossima(abilità, genera, opzioni) e MEMORIA.esito(domanda, giusto, primo). */
const MEMORIA=(()=>{
const K='prof_memoria_1',GI=864e5,vuota=()=>({v:1,c:0,m:0,q:{},P:{},L:{}});
let S=vuota(),adesso=()=>Date.now(),base,attesa=null,blocco='';
// Non esporre al gioco riferimenti agli oggetti conservati tra due letture.
const copia=x=>x&&typeof x==='object'?JSON.parse(JSON.stringify(x)):x;
const mappa=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const valida=x=>mappa(x)&&x.v===1&&Number.isSafeInteger(x.c??0)&&(x.c??0)>=0&&
 (x.q===undefined||(mappa(x.q)&&Object.values(x.q).every(mappa)))&&
 (x.P===undefined||(mappa(x.P)&&Object.values(x.P).every(mappa)))&&
 (x.L===undefined||mappa(x.L));
// Una scrittura rifiutata resta in memoria durante questa apertura.
// Una modifica esterna ha precedenza su una copia locale in attesa.
function conferma(){
 if(blocco||attesa===null)return;
 try{
  if(typeof profiloCorrente_==='function'&&!profiloCorrente_()){blocco='profilo';return}
  localStorage.setItem(K,attesa);
  if(localStorage.getItem(K)===attesa){base=attesa;attesa=null}
 }catch(e){/* riprovare al prossimo accesso */}
}
// L'indice contiene solo riferimenti interni. Si costruisce al primo ripasso mirato.
let indice=null,elenco=null,totale=0;
function invalida(){indice=elenco=null}
function sostituisci(x){S=x;prontaCache=false;chiavi=null;pos=0;invalida();totale=Object.keys(S.q).length}
function aggiungi(r){
 let a=indice.get(r.ab);
 if(!a)indice.set(r.ab,a=[]);
 a.push(r);
}
function tutte(){return elenco??=Object.values(S.q)}
function candidati(AB){
 // Per più abilità conta l'ordine originale anche in caso di parità.
 if(AB.length!==1)return tutte();
 if(!indice){indice=new Map();for(const r of tutte())aggiungi(r)}
 return indice.get(AB[0])||[];
}
function leggi(){
 let testo;
 try{testo=localStorage.getItem(K)}catch(e){blocco='lettura';return S}
 if(testo===base&&blocco!=='dati'){
  blocco='';conferma();return S;
 }
 try{
  if(typeof profiloCorrente_==='function'&&!profiloCorrente_()){blocco='profilo';return S}
 }catch(e){blocco='lettura';return S}
 let x;
 try{x=testo===null?vuota():JSON.parse(testo)}catch(e){x=null}
 if(!valida(x)){
  // Un formato sconosciuto o guasto non va sovrascritto col profilo vuoto.
  sostituisci(vuota());base=undefined;attesa=null;blocco='dati';return S;
 }
 sostituisci({v:1,c:x.c||0,m:x.m||0,q:x.q||{},P:x.P||{},L:x.L||{}});
 base=testo;attesa=null;blocco='';pianifica();return S;
}
function scrivi(){riduci();persisti()}
function riduci(){
 if(totale>900){
  // Un esercizio riuscito al primo colpo può avere ancora il richiamo del mese.
  // Liberare prima i posti di chi ha già concluso il percorso.
  const chiuse=[],mensili=[];
  for(const k of Object.keys(S.q)){
   const r=S.q[k];
   if(r.fatta)(r.mese&&r.torna?mensili:chiuse).push(k);
  }
  function togli(lista,obiettivo){
   if(totale<=obiettivo||!lista.length)return;
   const n=Math.min(lista.length,totale-obiettivo);
   if(n===1){
    let vecchia=0;
    for(let i=1;i<lista.length;i++)if(S.q[lista[i]].quando<S.q[lista[vecchia]].quando)vecchia=i;
    lista[0]=lista[vecchia];
   }else if(n<lista.length)lista.sort((a,b)=>S.q[a].quando-S.q[b].quando);
   for(let i=0;i<n;i++)delete S.q[lista[i]];
   totale-=n;invalida();
  }
  togli(chiuse,800);
  // Se restano solo richiami ed errori, togliere il minimo per rientrare a 900.
  togli(mensili,900);
 }
}
// Il formato v1 rimane identico. Solo registra modifica le singole voci.
// Le chiavi deboli non trattengono le domande scartate o un vecchio profilo.
const frammenti=new WeakMap();
const riusabile=()=>totale>=256&&totale<=1200;
function frammento(k){
 const r=S.q[k];
 let testo=frammenti.get(r);
 if(testo===undefined){
  testo=[JSON.stringify(k),JSON.stringify(r)].join(':');
  if(testo.length<=2048)frammenti.set(r,testo);
 }
 return testo;
}
// Il primo salvataggio non deve preparare centinaia di voci sul percorso del tocco.
// Un solo lavoro in coda, anche se si cambia profilo. Nessun accesso al disco.
let prontaCache=false,inCoda=false,chiavi=null,pos=0;
function pianifica(rimanda=false){
 if(inCoda||prontaCache||!riusabile())return;
 inCoda=true;
 if(rimanda&&typeof setTimeout==='function')setTimeout(prepara,32);
 else if(typeof requestIdleCallback==='function')requestIdleCallback(prepara,{timeout:250});
 else if(typeof setTimeout==='function')setTimeout(prepara,8);
 else inCoda=false;
}
function prepara(tempo){
 inCoda=false;
 if(!riusabile()){chiavi=null;pos=0;return}
 chiavi??=Object.keys(S.q);
 const libero=tempo&&!tempo.didTimeout;
 const fine=Math.min(chiavi.length,pos+(libero?256:64));
 while(pos<fine){
  if(libero&&pos%16===0&&tempo.timeRemaining()<2)break;
  const k=chiavi[pos++];
  if(Object.prototype.hasOwnProperty.call(S.q,k))frammento(k);
 }
 if(pos===chiavi.length){prontaCache=true;chiavi=null;pos=0}
 else pianifica(pos<fine);
}
function serializza(){
 if(!riusabile())return JSON.stringify(S);
 if(!prontaCache){pianifica();return JSON.stringify(S)}
 const parti=Object.keys(S.q).map(frammento);
 return '{"v":1,"c":'+JSON.stringify(S.c)+',"m":'+JSON.stringify(S.m)+',"q":{'+
  parti.join(',')+'},"P":'+JSON.stringify(S.P)+',"L":'+JSON.stringify(S.L)+'}';
}
function persisti(){
 if(base===undefined)return;
 attesa=serializza();conferma();
}
/* 7×8 e 8×7 sono la stessa cosa da sapere; 12−5 e 5−12 no */
const gemella=q=>q.op=='×'||q.op=='+'?q.ab+'|'+[q.a,q.b].sort((x,y)=>x-y).join(q.op):q.id;
/* quanto è difficile in partenza un conto: prima 2, 5 e 10, poi 3 e 4, poi il resto, in cima le coppie che tutti sbagliano */
const difficolta=(op,a,b)=>{const m=Math.min(Math.abs(a),Math.abs(b)),M=Math.max(Math.abs(a),Math.abs(b));if(op=='×'||op==':'){const[x,y]=op==':'?[b,a/b].sort((p,q)=>p-q):[m,M];if(x<=1||[2,5,10].includes(x)||[5,10].includes(y))return x>=6||y>10?2:1;if(x<=4)return y<=5?2:3;return x*y>=56||x==6&&y>=7?5:4}
 const riporto=op=='+'?a%10+b%10>9:a%10<b%10;return Math.min(5,(M<=10?1:M<=20?2:M<=50?3:4)+(riporto?1:0))};
/* fra quanto torna: dopo qualche domanda, poi 1 e 7 giorni; chi la sbaglia spesso 1, 3 e 7 */
const giorni=r=>r.no>=3?[0,1,3,7]:[0,1,7],MESE=30,LUNGA=1500,quando=r=>{const g=giorni(r)[Math.min(giorni(r).length-1,r.serie)];return r.serie?{t:adesso()+g*GI,c:0}:{t:0,c:S.c+(r.no>=2?3:4)}};
/* mese: risolta subito, aspetta il suo unico ritorno */
const pronta=r=>(!r.fatta||r.mese)&&r.torna&&(r.torna.c?S.c>=r.torna.c:adesso()>=r.torna.t);
function registra(q,ok,primo=true){const k=gemella(q),precedente=S.q[k];
  if(precedente)frammenti.delete(precedente);
  // Una risposta anticipata vale come esercizio, ma non sostituisce un ripasso.
  // Controllare prima di contare la domanda stessa fra quelle intermedie.
  const anticipo=precedente&&precedente.no&&!precedente.fatta&&precedente.torna&&!pronta(precedente);
  // Ripetere la stessa domanda non fa trascorrere una domanda diversa.
  if(anticipo&&precedente.torna.c&&ok&&primo)precedente.torna.c++;
  S.c++;const vecchio=S.q[k]&&S.q[k].no&&!S.q[k].fatta?Math.floor((adesso()-S.q[k].quando)/GI):-1,r=S.q[k]=S.q[k]||{id:q.id,ab:q.ab,op:q.op||'',d:q.d||3,n:0,primo:null,ok:0,no:0,serie:0};
  if(!precedente){
   totale++;
   // Le chiavi intere possono inserirsi prima delle altre nella scansione.
   if(elenco){if(/^[0-9]+$/.test(k))invalida();else{elenco.push(r);if(indice)aggiungi(r)}}
  }
  if(r.primo===null)r.primo=ok&&primo?1:0;r.n++;r.quando=adesso();const p=S.P[q.ab]=S.P[q.ab]||{p:.35,n:0};p.n++;const peso=.10+.03*(q.d||3);
  if(ok&&primo){r.ok++;p.p=Math.min(1,p.p+(1-p.p)*peso);if(!r.no){const prima=!r.fatta&&r.n==1&&q.dom!==undefined&&JSON.stringify(q.dom).length<LUNGA;r.fatta=1;if(prima){r.mese=1;r.dom=copia(q.dom);r.id=q.id;r.torna={t:adesso()+MESE*GI,c:0}}else if(!r.mese||pronta(r)){delete r.mese;delete r.dom;delete r.torna}}else if(!anticipo){r.serie++;if(r.serie>=giorni(r).length){r.fatta=1;delete r.dom;delete r.torna}else r.torna=quando(r)}}
  else{if(ok)r.ok++;else r.no++;if(!r.no)r.no=1;r.serie=0;delete r.fatta;delete r.mese;p.p=Math.max(0,p.p-p.p*peso);r.id=q.id;if(q.dom!==undefined)r.dom=copia(q.dom);r.torna=quando(r)}riduci();/* recuperato: l'errore era di almeno un giorno fa, e stavolta è giusto al primo colpo */return{r,recuperato:!!(ok&&primo&&!anticipo&&vecchio>=1)}}
return{leggi:()=>copia(leggi()),
 contatore:()=>leggi().c,
 abilitaPronte(){leggi();return tutte().filter(r=>!r.mese&&pronta(r))
  .sort((a,b)=>b.no-a.no).map(r=>copia(r.ab))},
 difficolta,gemella,get stato(){return copia(S)},
 get problema(){return blocco||(attesa!==null?'scrittura':'')},
 // Il ripristino esplicito sostituisce anche le modifiche locali in attesa.
 ricarica(){base=undefined;attesa=null;blocco='';sostituisci(vuota());this.torna_=0;leggi()},
 perCopia(){leggi();if(blocco)throw Error('Memoria non leggibile');return attesa??base},set ora(f){adesso=f},
 padronanza:ab=>(leggi().P[ab]||{p:0}).p,
 /* il livello di difficoltà che questo studente può affrontare adesso, per questa abilità */tetto(ab){const x=leggi().P[ab];return!x||x.n<4?2:Math.max(1,Math.min(5,1+Math.round(x.p*4.4)))},
 /* domanda = {id, ab, op, a, b, d, dom}: dom è tutto quello che serve a ripresentarla identica */
 esito(q,ok,primo=true){
  leggi();const {r,recuperato}=registra(q,ok,primo);
  persisti();return{...copia(r),recuperato}
 },
 // Una consegna sincrona. Conserva l'ordine e applica il limite dopo ogni risposta.
 esiti(risposte){
  if(!risposte.length)return;
  leggi();
  try{for(const {q,ok,primo} of risposte)registra(q,ok,primo)}
  finally{persisti()}
 },
 /* prima le domande che devono tornare (mai due di fila, mai la stessa di prima), poi una nuova che non sia già risolta */
 prossima(ab,genera,{ultima='',giri=40,filtro}={}){leggi();/* ab può essere un elenco di abilità */const AB=[].concat(ab);
  // Un solo passaggio, a parità di errori precede la domanda più vecchia.
  let t=null;
  if(this.torna_!=1)for(const r of candidati(AB)){
   if(!AB.includes(r.ab)||r.dom===undefined||!pronta(r)||r.id==ultima||
      (r.mese&&S.c<(S.m||0))||(filtro&&!filtro(copia(r))))continue;
   if(!t||r.no>t.no||(r.no===t.no&&r.quando<t.quando))t=r;
  }
  if(t){
   this.torna_=1;
   if(t.mese){S.m=S.c+6;scrivi()}
   const ritorno=copia(t);return{dom:ritorno.dom,id:t.id,ritorno,sbagliata:t.no>0,giorni:Math.max(0,Math.floor((adesso()-t.quando)/GI))};
  }
  this.torna_=0;
  // A parità di classe scegli la più vecchia. Meglio ripetere una risolta
  // che anticipare un errore. Considera anche i fattori invertiti.
  let riserva=null,classe=Infinity,tempo=Infinity;
  for(let i=0;i<giri;i++){
   const x=genera(i);if(!x)break;
   const r=S.q[gemella(x)],ripetuta=x.id==ultima||!!(r&&r.id==ultima);
   if(!r&&!ripetuta)return{dom:x.dom,id:x.id,q:x};
   const priorita=(r&&r.torna&&!r.fatta?2:0)+(ripetuta?1:0),data=r?r.quando:0;
   if(priorita<classe||(priorita===classe&&data<tempo)){classe=priorita;tempo=data;riserva=x}
  }
  return riserva?{dom:riserva.dom,id:riserva.id,q:riserva,finite:true}:null},
 daRiprendere:ab=>Object.values(leggi().q).filter(r=>r.torna&&!r.fatta&&(!ab||r.ab==ab)).map(copia),/* solo le sbagliate: i ritorni del mese non cambiano l'ordine degli argomenti */pronte:ab=>Object.values(leggi().q).filter(r=>(!ab||r.ab==ab)&&!r.mese&&pronta(r)).map(copia),
 /* i livelli dei giochi non hanno un massimo: tre giuste su quattro al primo colpo e si sale, meno di quattro su dieci e si scende */
 livello:g=>leggi().L[g]||1,partita(g,giuste,tot){leggi();const prima=S.L[g]||1,q=tot?giuste/tot:0;S.L[g]=q>=.75?prima+1:q<.4?Math.max(1,prima-1):prima;scrivi();return{prima,adesso:S.L[g]}},
 vuota(){leggi();this.torna_=0;sostituisci(vuota());scrivi()}}})();
if(typeof module!='undefined')module.exports=MEMORIA;

/* LIVELLI SENZA TETTO (Igor, 30/12, 16.04). Ogni gioco ha un livello che sale quando la partita va bene e scende quando va male; il numero non ha un massimo.
   Qui ci sono solo i numeri: niente schermo, così si provano da soli (prove/livelli.cjs). Ogni domanda dice da sé la sua difficoltà d (1-5), che non dipende da chi gioca. */
const LIV=(()=>{const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),cas=A=>A[ri(0,A.length-1)],mix=A=>{A=[...A];for(let k=A.length-1;k>0;k--){const j=ri(0,k);[A[k],A[j]]=[A[j],A[k]]}return A};
const OP={'+':(a,b)=>a+b,'−':(a,b)=>a-b,'×':(a,b)=>a*b,':':(a,b)=>a/b},QO=['+','−','×',':'],lim=(x,a,b)=>Math.max(a,Math.min(b,x));
const conto=(n,o)=>{n=[...n];o=[...o];for(let i=0;i<o.length;)if(o[i]==='×'||o[i]===':'){n.splice(i,2,OP[o[i]](n[i],n[i+1]));o.splice(i,1)}else i++;return n.reduce((x,y,i)=>i?OP[o[i-1]](x,y):x)};
const SU='⁰¹²³⁴⁵⁶⁷⁸⁹',esp=n=>[...String(n)].map(c=>SU[c]).join(''),mg=n=>String(n).replace(/\B(?=(\d{3})+$)/g,n>9999?' ':'');
/* ── gemme: file da tante gemme. Oltre il 10 i lati crescono fino a 20×20, e il prodotto minimo cresce col livello */
const gemme=l=>{const A=lim(4+l,5,20),B=lim(5+l,6,20),giu=lim(l<3?4:l*7,4,180);let a,b,g=0;do{a=ri(l<3?2:3,A);b=ri(l<3?2:3,B)}while((a*b<giu||a%10==0&&b%10==0)&&g++<400);return{a,b}};
/* le sbagliate: ai primi livelli gli errori di una fila; più avanti finiscono con la stessa cifra di quella giusta, così l'ultima cifra non basta più */
const falsi=(a,b,l)=>{const p=a*b,V=l<4?[p+a,p-a,p+b,p-b,(a+1)*(b+1),p+10,p-10]:[p+10,p-10,p+20,p-20,...(p>120?[p+30,p-30]:[]),(a-1)*b,a*(b-1)];const L=[...new Set(V.filter(x=>x>1&&x!=p))],s=L.filter(x=>x%10==p%10);return l<4?mix(L).slice(0,3):[...mix(s),...mix(L.filter(x=>!s.includes(x)))].slice(0,3)};
/* ── bilancia: segni da rimettere. Una sola combinazione deve funzionare */
const uno=(o,l)=>{for(;;){let n,r;if(o=='+'){n=[ri(12,40+20*l),ri(5,20+15*l)]}else if(o=='−'){const b=ri(6,20+15*l);n=[b+ri(5,20+15*l),b]}else if(o=='×')n=[ri(3,lim(9+2*l,9,60)),ri(3,lim(7+l,8,25))];else{const b=ri(3,lim(7+l,8,25));n=[b*ri(3,lim(9+l,9,40)),b]}r=conto(n,[o]);if(QO.filter(p=>conto(n,[p])===r).length==1)return[n,r]}};
const piu=(k,l)=>{for(let g=0;;g++){const M=lim(7+l,9,20),n=Array.from({length:k+1},()=>ri(2,g>3000?9:M)),P=l<4?['+','×']:l<6?['+','×','−']:QO,o=Array.from({length:k},()=>cas(P));if(l<4&&k==2&&o[0]==o[1])continue;/* sempre almeno una moltiplicazione o divisione e una somma o sottrazione: conta l'ordine */if(!o.some(x=>x=='×'||x==':')||!o.some(x=>x=='+'||x=='−'))continue;
  /* la divisione deve venire intera, e niente risultati sotto lo zero */let ok=1;{const m=[...n],q=[...o];for(let i=0;i<q.length;)if(q[i]=='×'||q[i]==':'){const v=OP[q[i]](m[i],m[i+1]);if(!Number.isInteger(v))ok=0;m.splice(i,2,v);q.splice(i,1)}else i++;let s=m[0];for(let i=1;i<m.length;i++){s=OP[q[i-1]](s,m[i]);if(s<0)ok=0}}if(!ok)continue;const r=conto(n,o);if(r<1||r>999)continue;let c=0;const giro=q=>{if(q.length==k){if(conto(n,q)===r)c++;return}for(const p of QO)giro([...q,p])};giro([]);if(c!=1)continue;const sin=n.reduce((x,y,i)=>i?OP[o[i-1]](x,y):x);/* chi fa i conti in fila deve sbagliare */if(sin===r&&g<2000)continue;return[n,r]}};
const bilancia=l=>[...mix(QO).slice(0,l<4?4:3).map(o=>({t:1,o})),...(l<4?[{t:2}]:l<7?[{t:2},{t:2}]:[{t:2},{t:3}])];
/* ── pietre: quattro conti, uno sbagliato con un errore che si fa davvero. Ce n'è sempre un altro della stessa forma, ma giusto: la forma non fa la spia */
const TIPI={pre:l=>{const m=lim(5+l,6,20),a=ri(2,m),b=ri(2,m),c=ri(2,lim(5+l,6,12));return{g:`${a}+${b}×${c}=${a+b*c}`,f:`${a}+${b}×${c}=${(a+b)*c}`,c:`${a}+${b*c}=${a+b*c}`,s:`Prima la moltiplicazione: ${b} × ${c} = ${b*c}. Poi ${a} + ${b*c} = ${a+b*c}, non ${(a+b)*c}.`}},
 sot:l=>{const x=ri(20+3*l,40+6*l),y=ri(6,12+l),z=ri(2,5+l);return{g:`${x}−${y}−${z}=${x-y-z}`,f:`${x}−${y}−${z}=${x-y+z}`,c:`${x-y}−${z}=${x-y-z}`,s:`Le sottrazioni si fanno da sinistra: ${x} − ${y} = ${x-y}, poi ${x-y} − ${z} = ${x-y-z}.`}},
 pot:l=>{const p=ri(3,lim(8+l,9,25));return{g:`${p}²=${p*p}`,f:`${p}²=${2*p}`,c:`${p}×${p}=${p*p}`,s:`${p}² vuol dire ${p} × ${p} = ${p*p}, non ${p} × 2.`}},
 tab:l=>{const a=ri(6,lim(9+l,9,19)),b=ri(6,9),e=cas([-10,10,-b,b]);return{g:`${a}×${b}=${a*b}`,f:`${a}×${b}=${a*b+e}`,c:`${a}×${b}=${a*b}`,s:`${a} × ${b} fa ${a*b}, non ${a*b+e}.`}},
 div:l=>{const y=ri(2,4+(l>>2)),z=ri(2,4),k=ri(2,6+l),x=y*z*k;return{g:`${x}:${y}×${z}=${z*z*k}`,f:`${x}:${y}×${z}=${k}`,c:`${z*k}×${z}=${z*z*k}`,s:`Moltiplicazioni e divisioni si fanno da sinistra: ${x} : ${y} = ${z*k}, poi ${z*k} × ${z} = ${z*z*k}.`}},
 qua:l=>{const a=ri(2,6+l),b=ri(3,lim(5+l,6,15));return{g:`${a}+${b}²=${a+b*b}`,f:`${a}+${b}²=${(a+b)**2}`,c:`${a}+${b*b}=${a+b*b}`,s:`Prima la potenza: ${b}² = ${b*b}. Poi ${a} + ${b*b} = ${a+b*b}.`}},
 som:l=>{const a=ri(2,4+l),b=ri(2,4+l);return{g:`(${a}+${b})²=${(a+b)**2}`,f:`(${a}+${b})²=${a*a+b*b}`,c:`${a+b}²=${(a+b)**2}`,s:`Prima la parentesi: ${a} + ${b} = ${a+b}. Poi ${a+b}² = ${(a+b)**2}. Il quadrato di una somma non è la somma dei quadrati.`}},
 par:l=>{const a=ri(12+l,30+3*l),b=ri(6,10+l),c=ri(2,5);return{g:`${a}−(${b}−${c})=${a-b+c}`,f:`${a}−(${b}−${c})=${a-b-c}`,c:`${a}−${b-c}=${a-b+c}`,s:`Prima la parentesi: ${b} − ${c} = ${b-c}. Poi ${a} − ${b-c} = ${a-b+c}.`}}};
const tipi=l=>['pre','sot','pot',...(l>1?['tab']:[]),...(l>2?['div']:[]),...(l>3?['qua']:[]),...(l>5?['som','par']:[])];
const giuste=l=>({add:()=>{const a=ri(12,60+10*l),b=ri(12,39+10*l);return`${a}+${b}=${a+b}`},sot:()=>{const b=ri(11,49+6*l),a=b+ri(11,49+6*l);return`${a}−${b}=${a-b}`},per:()=>{const a=ri(3,lim(8+l,9,19)),b=ri(3,9);return`${a}×${b}=${a*b}`},div:()=>{const b=ri(3,9),c=ri(3,lim(8+l,9,25));return`${b*c}:${b}=${c}`}});
const pietre=l=>{const t=cas(tipi(l));for(;;){const x=TIPI[t](l);if(x.f===x.g||/−\d+$/.test(x.f)||+x.f.split('=')[1]<1||+x.g.split('=')[1]<1)continue;const S=[];for(let g=0;g<200&&!S.length;g++){const y=TIPI[t](l).g;if(y!=x.g&&!/=−/.test(y)&&y.split('=')[0]!=x.g.split('=')[0]&&+y.split('=')[1]>0)S.push(y)}const G=giuste(l),V=[...S,...mix(Object.keys(G)).slice(0,3-S.length).map(k=>G[k]())],k=ri(0,3),L=mix(V);if(new Set([...L,x.f]).size<4)continue;L.splice(k,0,x.f);return{t,L,k,C:x.c,S_:x.s,d:{pre:2,sot:2,pot:2,tab:3,div:4,qua:4,par:4,som:5}[t]}}};
/* ── potenze: quale vale di più? Fino al livello 6 i valori si calcolano. Poi crescono troppo: bisogna portare le due carte allo stesso esponente */
const potenze=l=>{for(let g=0;;g++){if(l<7){const B=lim(4+l,5,12),E=lim(3+(l>>1),3,8),a=ri(2,B),b=ri(2,E),c=ri(2,B),d=ri(2,E),x=a**b,y=c**d,T=lim(200*l*l,200,20000),r=Math.max(x,y)/Math.min(x,y);if(a==c||x==y||x>T||y>T||b==d||r>(l<3?4:l<5?2.6:1.9)&&g<3000)continue;/* l'occhio deve ingannare: la base grande non è sempre quella che vince */if((a>c)==(x>y)&&Math.random()<.5&&g<2000)continue;return[a,b,c,d]}
  const m=ri(2,lim(2+(l-6>>1),3,5)),n=ri(2,lim(2+(l-5>>1),3,5)),k=ri(3,6+l),a=ri(2,lim(l,7,12)),c=ri(2,lim(l,7,12)),x=a**m,y=c**n;if(m==n||a==c||x==y||x>2000||y>2000||Math.max(x,y)/Math.min(x,y)>1.6)continue;return[a,m*k,c,n*k,k]}};
const spiega=(b,e,k)=>k?`(${b}${esp(e/k)})${esp(k)} = ${mg(b**(e/k))}${esp(k)}`:(e<=5?Array(e).fill(b).join(' × '):`${b} × ${b} × … × ${b} (${e} volte)`)+' = '+mg(b**e);
const maggiore=([a,b,c,d,k])=>k?a**(b/k)>c**(d/k):a**b>c**d;
/* ── ninfee: quando era a metà, a un quarto, a un ottavo; poi al contrario; poi quante erano */
const FR=['','metà','un quarto','un ottavo','un sedicesimo','un trentaduesimo'],ninfee=l=>{const N=cas([20,24,30,40,48,60].map(x=>x+(l>9?ri(1,9+l):0))),t=l<4?'a':cas(l<6?['a','b']:['a','b','c']),k=l<2?1:l<3?2:ri(l<4?2:1,5);
 if(t=='a')return{t,N,k,v:N-k,q:`In uno stagno le ninfee raddoppiano ogni giorno. Il giorno ${N} lo coprono tutto. In che giorno ne coprivano ${FR[k]}?`,L:[...new Set([N-k,k==1?N/2|0:Math.round(N/2**k),N-k-1,N-k+1==N?N-5:N-k+1,N-5-k])].slice(0,4),h:`Torna indietro un giorno alla volta: ogni passo dimezza. Quanti passi servono per arrivare a ${FR[k]}?`,s:`Il giorno ${N-k}. ${k==1?'Il giorno dopo raddoppiano':`Da lì raddoppiano ${k} volte`}, e lo stagno è pieno.`,d:Math.min(5,2+(k>1)+(k>3))};
 if(t=='b'){const g=ri(6,20+l);return{t,N:g+k,k,v:g+k,q:`Le ninfee raddoppiano ogni giorno. Il giorno ${g} coprono ${FR[k]} dello stagno. In che giorno lo coprono tutto?`.replace('coprono metà dello','coprono metà dello'),L:[...new Set([g+k,g*2,g+k+1,g+2**k==g+k?g+k+3:g+2**k,g+k+4])].slice(0,4),h:`Parti da ${FR[k]} e raddoppia. Quante volte devi farlo per avere lo stagno intero?`,s:`Il giorno ${g+k}: da ${FR[k]} allo stagno intero si raddoppia ${k==1?'una volta':k+' volte'}.`,d:Math.min(5,3+(k>2))}}
 const a=ri(2,lim(3+(l>>2),3,9)),g=ri(4,lim(4+(l-4>>1),4,12)),v=a*2**(g-1);return{t,N:g,k:3,v,q:`Il primo giorno nello stagno ci sono ${a} ninfee. Ogni giorno raddoppiano. Quante sono il giorno ${g}?`,L:[...new Set([v,v*2,a*2*(g-1),a*g,a+2**(g-1),v/2])].filter(x=>x!==0).slice(0,4),h:`Il primo giorno sono ${a}, il secondo ${2*a}. Quante volte raddoppiano per arrivare al giorno ${g}?`,s:`Sono ${mg(v)}: si raddoppia ${g-1} volte, cioè ${a} × 2${esp(g-1)}.`,d:5}};
return{gemme,falsi,uno,piu,bilancia,pietre,potenze,spiega,maggiore,ninfee,conto,esp,mg,FR,QO}})();
if(typeof module!='undefined')module.exports=LIV;

/* MIXER (Codex, 30/12): un solo grafo per voci, musica, effetti e tasti; quando qualcuno parla il resto si abbassa */
const creaMixer=(()=>{// Prof · modulo ES autonomo, senza rete, senza avvio automatico.
// Si innesta nell'AudioContext già aperto dal motore.
const db = n => 10 ** (n / 20);
const finito = (x,lo,hi) => {
  if (!Number.isFinite(x) || x < lo || x > hi) throw RangeError('Valore audio fuori intervallo');
  return x;
};
const iniziali = Object.freeze({generale:.88, voci:1, musica:.42, ambiente:.32, effetti:.68, tasti:.5, premi:.62});
const sottoVoce = {musica:.17/.42, ambiente:.32, effetti:.48, tasti:.55, premi:.44};
const nomi = Object.keys(iniziali);
const gruppi = nomi.slice(1);
const tetto = {voci:1,musica:2,ambiente:3,effetti:4,tasti:1,premi:2};
const obiettivo = {voci:-20,musica:-23,ambiente:-28,effetti:-24,tasti:-25,premi:-23};
function canale(nome) {
  if(!gruppi.includes(nome)) throw RangeError('Canale sconosciuto: '+nome);
  return nome;
}
function misura(buffer, nome) {
  canale(nome);
  // RMS su blocchi attivi di 20 ms, con massimo 9 dB di recupero.
  const passo=Math.max(1,Math.round(buffer.sampleRate*.02));
  const dati=Array.from({length:buffer.numberOfChannels},(_,c)=>buffer.getChannelData(c));
  let picco=0, energia=0, campioni=0;
  for(let i=0;i<buffer.length;i+=passo){
    const fine=Math.min(i+passo,buffer.length);
    let q=0;
    for(const a of dati) for(let j=i;j<fine;j++){
      const x=a[j]; q+=x*x; picco=Math.max(picco,Math.abs(x));
    }
    const n=(fine-i)*dati.length;
    if(q>n*1e-5){energia+=q;campioni+=n;}
  }
  if(!Number.isFinite(picco)||!Number.isFinite(energia)) throw TypeError('Campioni non validi');
  const rms=campioni?Math.sqrt(energia/campioni):0;
  const debole=picco<db(-45)||rms===0;
  const guadagno=debole?1:Math.min(db(9),db(-3)/picco,db(obiettivo[nome])/rms);
  return {picco,rms,debole,guadagno};
}
function statoFrase(frase,t,pausa=false){
  if (!frase) throw TypeError('Frase assente');
  finito(t,0,Number.MAX_SAFE_INTEGER);
  let a=0,b=frase.ms.length;
  while(a<b){const m=(a+b)>>>1;if(frase.ms[m]<=t)a=m+1;else b=m;}
  const finita=t>=frase.durataMs;
  return {testo:finita?frase.testo:frase.testo.slice(0,a),
          bocca:pausa||finita?0:Number(frase.bocca20ms[Math.floor(t/20)]||0)/9};
}
function creaMixer(ctx,{destinazione=ctx.destination,livelli={},salva=()=>{},avvisa=()=>{}}={}){
  const valore={...iniziali}, muti=new Set(), parlanti=new Set(), cache=new WeakMap();
  const nodi=[], bus={}, riduzione={}, attivi={}, ultimi=new Map();
  let chiuso=false, inPausa=false, prima=true, brano=1;/* certi brani, sotto la voce, scendono di più (misure di Storia, 30/12) */
  const registra=n=>(nodi.push(n),n);
  const gain=x=>{const n=registra(ctx.createGain());n.gain.value=x;return n;};
  for(const k of nomi) if(Object.hasOwn(livelli,k)) valore[k]=finito(livelli[k],0,1);
  const master=gain(valore.generale), compressore=registra(ctx.createDynamicsCompressor());
  compressore.threshold.value=-8; compressore.knee.value=6; compressore.ratio.value=8;
  compressore.attack.value=.004; compressore.release.value=.18;
  // Ultima barriera morbida, senza cambiare la parte lineare sotto 0,7.
  const limite=registra(ctx.createWaveShaper());
  limite.curve=Float32Array.from({length:4097},(_,i)=>{
    const x=i/2048-1;
    return Math.abs(x)<=.7?x:Math.sign(x)*(.7+.24*Math.tanh((Math.abs(x)-.7)/.24));
  });
  const analisi=registra(ctx.createAnalyser()); analisi.fftSize=1024;
  const lettura=new Float32Array(analisi.fftSize);
  master.connect(compressore); compressore.connect(limite); limite.connect(analisi); analisi.connect(destinazione);
  for(const k of gruppi){
    bus[k]=gain(valore[k]); riduzione[k]=gain(1); attivi[k]=new Set();
    bus[k].connect(riduzione[k]); riduzione[k].connect(master);
  }
  const vivo=()=>{if(chiuso)throw Error('Mixer chiuso');};
  function cambia(n,x,secondi=.015){
    const t=ctx.currentTime,p=n.gain;
    if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);
    else {const v=p.value;p.cancelScheduledValues(t);p.setValueAtTime(v,t);}
    p.linearRampToValueAtTime(x,t+secondi);
  }
  const livello=k=>muti.has(k)?0:valore[k];
  function regola(){
    const parla=parlanti.size>0 && livello('voci')>0;
    if(parla===prima)return;
    prima=parla;
    for(const [k,f] of Object.entries(sottoVoce)) cambia(riduzione[k],parla?f*(k==='musica'?brano:1):1,parla?.055:.34);
  }
  regola();
  function voce(){
    vivo();
    const id=Symbol();parlanti.add(id);regola();
    return ()=>{if(parlanti.delete(id))regola();};
  }
  function volume(k,v){
    vivo();if(!nomi.includes(k))throw RangeError('Volume sconosciuto');
    valore[k]=finito(v,0,1);
    cambia(k==='generale'?master:bus[k],inPausa&&k==='generale'?0:livello(k));
    regola();salva({...valore});
  }
  function muto(k,si=true){
    vivo();if(!nomi.includes(k))throw RangeError('Canale sconosciuto');
    if(si)muti.add(k);else muti.delete(k);
    cambia(k==='generale'?master:bus[k],inPausa&&k==='generale'?0:livello(k));
    regola();
  }
  function ferma(k){vivo();for(const h of [...attivi[canale(k)]])h.stop();}
  function suona(k,buffer,{id='',loop=false,rate=1,volume:vol=1,normalizza=true,offset=0}={}){
    vivo();canale(k);finito(rate,.25,4);finito(vol,0,1);
    finito(offset,0,buffer.duration);if(offset===buffer.duration)throw RangeError('Offset a fine file');
    const t=ctx.currentTime;
    if(inPausa||(!loop&&(!livello(k)||!livello('generale')||vol===0)))return null;
    if(k==='tasti'&&t-(ultimi.get(k)??-Infinity)<.07)return null;
    let m={guadagno:1};
    if(normalizza){
      if(!cache.has(buffer))cache.set(buffer,new Map());
      const c=cache.get(buffer);
      if(!c.has(k))c.set(k,misura(buffer,k));m=c.get(k);
      if(m.debole)avvisa({id,canale:k,motivo:'Sorgente sotto soglia',picco:m.picco});
    }
    const set=attivi[k];
    while(set.size>=tetto[k])set.values().next().value.stop();
    const s=ctx.createBufferSource(),g=ctx.createGain();
    s.buffer=buffer;s.loop=loop;s.playbackRate.value=rate;g.gain.value=vol*m.guadagno;
    s.connect(g);g.connect(bus[k]);
    let concluso=false,rilascia=k==='voci'?voce():()=>{},risolvi;
    const fine=new Promise(ok=>{risolvi=ok;});
    function termina(causa){
      if(concluso)return;
      concluso=true;set.delete(h);rilascia();risolvi(causa);
    }
    s.onended=()=>{termina('fine');s.disconnect();g.disconnect();};
    const h={fine,tempoMs:()=>Math.max(0,Math.round((offset+(ctx.currentTime-t)*rate)*1000)) % (loop?Math.max(1,Math.round(buffer.duration*1000)):Infinity),
      stop(){
        if(concluso)return;
        termina('stop');cambia(g,0,.009);s.stop(ctx.currentTime+.01);
      }};
    set.add(h);
    try{s.start(t,offset);}catch(e){termina('errore');s.disconnect();g.disconnect();throw e;}
    ultimi.set(k,t);return h;
  }
  function stato(){
    vivo();analisi.getFloatTimeDomainData(lettura);
    let picco=0;for(const x of lettura)picco=Math.max(picco,Math.abs(x));
    return {livelli:{...valore},muti:[...muti],parlato:prima,pausa:inPausa,picco,
      riduzioneDb:compressore.reduction,attivi:Object.fromEntries(gruppi.map(k=>[k,attivi[k].size]))};
  }
  function chiudi(){
    if(chiuso)return;
    for(const k of gruppi)ferma(k);
    parlanti.clear();chiuso=true;for(const n of nodi)n.disconnect();
  }
  return {sottoBrano(x){brano=finito(x,.2,1);if(prima&&parlanti.size)cambia(riduzione.musica,sottoVoce.musica*brano,.3);},ingresso:k=>{vivo();return bus[canale(k)];},volume,muto,voce,suona,ferma,stato,chiudi,
    // Silenzio di scena. Per congelare anche il tempo usare ctx.suspend/resume dal motore.
    silenzio(si=true){vivo();inPausa=!!si;cambia(master,inPausa?0:livello('generale'));}};
}

return creaMixer})();

/* LA SALA DELLA MUSICA: pannello Audio e mix continuo di Codex, presi dalla prova 13b del Pozzo (Igor, 30/12: «va benissimo»). Un solo pannello per Prof e per il teatro; le scelte stanno nella stessa memoria.
   Chi lo usa passa S = {ctx, m, gm, pronti, prendi, suona, mix, cambiato}. Prima di ogni cosa, chi arriva dalla versione 15 si ritrova le scelte che aveva già fatto. */
try{if(!localStorage.getItem('prof_pozzo_audio_v1')){const d=JSON.parse(localStorage.getItem('mpa-prof')||'{}'),s=(d.musica===0?0:1)|(d.suoni===0?0:2)|(d.dice===0?0:4);localStorage.setItem('prof_pozzo_audio_v1',JSON.stringify({stato:s,prima:s||7,livelli:{musica:42,effetti:68,voci:100}}))}}catch(e){}
const salaMusica=(S,$,el,ICS,ICM,repertorio)=>{
// I profili cromatici sono calcolati prima della pubblicazione, mai a ogni fotogramma.
function compatibilita(a,b){
 const armonia=a.coda&&b.testa?a.coda.reduce((s,n,i)=>s+n*b.testa[i],0):.45;
 const ritmo=a.bpm2&&b.bpm?Math.abs(Math.log2(a.bpm2/b.bpm)):null;
 return {armonia,ritmo,punti:armonia-(ritmo===null?.07:Math.min(.5,ritmo*1.7))};
}
function ordinaMix(brani,i,recenti,usati){
 const v=[];
 brani.forEach((b,j)=>{
  if(i===j)return;
  const c=compatibilita(brani[i],b);
  const p=c.punti+Math.random()*.32-(recenti.includes(j)?2:0)-(usati.has(i+'-'+j)?.48:0);
  v.push({j,p});
 });
 return v.sort((a,b)=>b.p-a.p).map(k=>k.j);
}
const oggi=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
function delGiorno(brani,g,ieri){
 const G=brani.map((_,i)=>i).filter(i=>brani[i].file);
 if(!G.length)return ieri;
 const i=G[g*7%G.length];          // 7 e 24 sono primi fra loro: in 24 giorni si sentono tutte, e due giorni di fila non sono vicine nell'elenco
 return i===ieri&&G.length>1?G[(g*7+1)%G.length]:i;
}
function creaRotazione(brani,aggiorna){
 let attuale=null,previsto=null,richiesta=0,allarme,scelta=0,cicli=-1,carica=null,conta=1;
 const memoria='pozzo_brani_1',recenti=[],usati=new Set();
 try{
  const v=JSON.parse(localStorage.getItem(memoria));
  scelta=Math.max(0,brani.findIndex(b=>b.id===v?.id));
  if([-1,0,1,3,5,10,20].includes(v?.cicli))cicli=v.cicli;
  // Una musica diversa ogni giorno (Igor, 30/12, 19.55): alla prima apertura del giorno. Il primo giorno resta il tema del film; chi ha messo «Brano fisso» tiene il suo.
  if(v?.id&&v.g!==oggi()&&cicli!==0)scelta=delGiorno(brani,oggi(),scelta);
 }catch{}
 const salva=()=>{try{localStorage.setItem(memoria,JSON.stringify({id:brani[scelta].id,cicli,g:oggi()}))}catch{}};
 const ora=()=>S.ctx.currentTime;
 function annulla(){
  clearTimeout(allarme);allarme=undefined;richiesta++;carica?.abort();carica=null;
  if(previsto){
   const t=ora();
   if(t<previsto.inizio){previsto.s.stop();attuale.g.gain.cancelScheduledValues(t);attuale.g.gain.setTargetAtTime(attuale.vol,t,.04)}
   else {attuale.s.stop(Math.max(t,previsto.pieno)+.05);attuale=previsto;scelta=attuale.i}
   previsto=null;
  }
 }
 function rampa(h,t,sec,sale,ponte){
  const p=h.g.gain;
  let v=sale?0:h.vol;
  if(!sale&&t<h.pieno){v=p.value;p.cancelScheduledValues(ora())}
  p.setValueAtTime(v,t);
  for(let n=1;n<=28;n++){
   const k=n/28,u=.5-.5*Math.cos(Math.PI*k);
   const livello=sale?Math.sin(u*Math.PI/2):Math.cos(u*Math.PI/2);
   p.linearRampToValueAtTime((sale?h.vol:v)*Math.pow(livello,ponte?2.45:1.13),t+k*sec);
  }
 }
 async function leggi(i){
  if(attuale?.i===i&&!attuale.intro)return attuale.s.buffer;
  if(i===0){const b=await S.prendi('musica');if(!b)throw Error('Tema');return b}
  carica=new AbortController();
  const url=new URL(brani[i].file,location.href);
  if(url.origin!==location.origin)throw Error('Percorso');
  const r=await fetch(url,{signal:carica.signal});
  if(!r.ok)throw Error('Brano');
  return S.ctx.decodeAudioData(await r.arrayBuffer());
 }
 function avvia(i,b,automatico){
  const ctx=S.ctx,s=ctx.createBufferSource(),g=ctx.createGain(),a=attuale;
  const meta=brani[i],prima=a&&brani[a.i],taglio=meta.inizio??.05;
  s.buffer=b;s.loop=true;s.loopStart=taglio;s.loopEnd=Math.min(meta.fine??b.duration-.05,b.duration);
  const durata=s.loopEnd-taglio,vol=meta.volume??1;
  const c=a?compatibilita(prima,meta):{};
  const ponte=!!a&&a.i!==i&&(c.armonia<.64||c.ritmo>.115);
  let sec=Math.min(automatico?(ponte?4.8:7.6):1.15,durata*.26,(a?.durata||15)*.27);
  let t=Math.max(ora()+.025,automatico?a.fine-sec:0);
  if(automatico&&c.ritmo!==null&&c.ritmo<.045&&c.armonia>=.64){
   const passo=60/prima.bpm2,base=a.inizio+prima.fase-meta.beat;
   t=Math.max(ora()+.025,base+Math.floor((t-base)/passo)*passo);
   sec=Math.max(.35,a.fine-t);
  }
  const anticipo=a?.intro&&i===0?Math.max(0,t-a.inizio)%durata:0;
  const h={i,s,g,vol,durata,inizio:t-anticipo,fine:t+durata-anticipo,pieno:t+sec};
  s.connect(g);g.connect(S.gm);g.gain.value=0;
  s.onended=()=>{s.disconnect();g.disconnect()};
  rampa(h,t,sec,true,ponte);s.start(t,taglio+anticipo);
  if(a)rampa(a,t,sec,false,ponte);
  if(!automatico){
   if(a)a.s.stop(t+sec+.025);
   attuale=h;scelta=i;conta=1;S.mix?.sottoBrano?.(meta.sotto??1);salva();aggiorna(i,'');pianifica();return
  }
  previsto=h;
  const conferma=()=>{
   if(previsto!==h)return;
   if(ora()<t){allarme=setTimeout(conferma,Math.max(60,(t-ora())*1000));return}
   a.s.stop(Math.max(ora(),h.pieno)+.025);
   previsto=null;attuale=h;scelta=i;S.mix?.sottoBrano?.(meta.sotto??1);
   if(i!==a.i){
    conta=1;recenti.unshift(a.i);recenti.length=Math.min(recenti.length,6,Math.max(0,brani.length-2));
    usati.add(a.i+'-'+i);if(usati.size>brani.length*8)usati.delete(usati.values().next().value);
   }else conta++;
   salva();aggiorna(i,'');pianifica();
  };
  allarme=setTimeout(conferma,Math.max(50,(t-ora())*1000));
 }
 function pianifica(){
  clearTimeout(allarme);
  if(!attuale||attuale.intro)return;
  const h=attuale,token=richiesta;
  const verifica=async()=>{
   if(token!==richiesta||h!==attuale)return;
   const manca=h.fine-ora();
   if(manca>18||ora()<h.pieno+.08){allarme=setTimeout(verifica,Math.max(100,(manca-17.8)*1000,(h.pieno+.1-ora())*1000));return}
   allarme=null;let ordine=[];
   if(cicli===-1)ordine=ordinaMix(brani,h.i,recenti,usati);
   else if(cicli>0&&conta>=cicli)ordine=brani.slice(1).map((_,k)=>(h.i+1+k)%brani.length);
   for(const i of ordine.concat(h.i)){
    try{
     const b=await leggi(i);
     if(token!==richiesta)return;
     avvia(i,b,true);return;
    }catch{if(token!==richiesta)return}
   }
  };
  verifica();
 }
 async function scegli(i){
  if(!brani[i])return;
  annulla();
  const token=richiesta;
  if(!S.m||!S.ctx){scelta=i;salva();aggiorna(i,'');return}
  aggiorna(i,'Caricamento…');
  try{
   const b=await leggi(i);
   if(token===richiesta)avvia(i,b,false);
  }catch{
   if(token!==richiesta)return;
   if(!attuale&&i!==0)return scegli(0);
   aggiorna(attuale?.i??0,'Brano non disponibile');
   if(attuale&&!attuale.intro)pianifica();
  }
 }
 function parti(){
  if(!scelta&&!S.pronti.musica){
   const numero=richiesta+1;
   S.prendi('musica0').then(b=>{
    if(!b||attuale||numero!==richiesta)return;
    const s=S.ctx.createBufferSource(),g=S.ctx.createGain(),t=ora();
    s.buffer=b;s.connect(g);g.connect(S.gm);s.start(t);attuale={s,g,inizio:t,intro:true,i:0,vol:1,pieno:t};
   });
  }
  scegli(scelta);
 }
 function intervallo(n){
  if(![-1,0,1,3,5,10,20].includes(n))return;
  cicli=n;conta=1;salva();
  if(attuale&&!attuale.intro&&(previsto||carica&&allarme===null)){annulla();pianifica()}
 }
 return {parti,scegli,intervallo,get scelta(){return scelta},get cicli(){return cicli}};
}
function ambientePozzo(){
 // Due piani continui con inviluppi indipendenti. Nessuna modifica alle voci o ai segnali di gioco.
 for(const [id,medio,amp,secondi] of [['ambiente',.48,.105,47],['vapore',.38,.115,71]]){
  S.suona(id,{loop:true,v:medio}).then(h=>{
   if(!h)return;
   const ctx=S.ctx;
   let t=ctx.currentTime;
   const muovi=()=>{
    t=Math.max(t,ctx.currentTime);
    for(let i=0;i<5;i++){
     t+=secondi*(.64+.72*Math.random());
     h.g.gain.linearRampToValueAtTime(medio+(2*Math.random()-1)*amp,t);
    }
    setTimeout(muovi,Math.max(15000,(t-ctx.currentTime-20)*1000));
   };
   muovi();
  }).catch(()=>{});
 }
}
const audioPozzo=(()=>{
 const chiave='prof_pozzo_audio_v1';
 const gruppi={musica:{musica:1},effetti:{effetti:1,ambiente:32/68,tasti:50/68,premi:62/68},voci:{voci:1}};
 const voci=[['musica','Musica','M12 7C2 4 5 17 10 20Q16 24 11 26H21Q16 24 22 20C27 17 30 4 20 7M9 10Q16 12 23 10M12 11V19M16 11V21M20 11V19M10 19Q16 24 22 19M9 27H23M16 3L18 6L16 9L14 6Z'],
 ['effetti','Effetti sonori','M14 5Q14 2 17 4L18 6M10 11Q16 4 22 11L24 20L27 23Q16 26 5 23L8 20ZM9 18Q16 21 23 18M13 25Q16 32 19 25M12 14L11 17M25 5L26 8L29 9L26 10L25 13M4 10Q0 14 4 18M6 12Q4 14 6 16'],
 ['voci','Voci','M10 9A6 6 0 0 1 22 9V15A6 6 0 0 1 10 15ZM10 9H14M18 9H22M10 13H14M18 13H22M6 14Q6 24 16 24Q26 24 26 14M16 24V28M10 29H22M4 13H7M25 13H28M13 17Q16 19 19 17']];
 const t=$('#mut'),box=el('section');box.id='suoniPozzo';box.hidden=true;
 box.setAttribute('aria-label','Impostazioni audio');
 t.setAttribute('aria-controls',box.id);t.setAttribute('aria-expanded','false');
 const fregio='<svg class="voluta" aria-hidden="true" viewBox="0 0 80 28"><path d="M1 14Q28 24 43 12T77 13Q68 26 59 20C50 14 61 8 64 14M15 18Q37 27 50 17M29 15Q44 -1 55 6M70 10Q58 -2 48 4"/><path fill="currentColor" d="M8 16Q19 6 29 15Q19 12 8 16M38 20Q46 21 53 24Q39 27 38 20M69 14L74 10L78 14L74 18Z"/></svg>';
 const linea='<div class="orlato" aria-hidden="true"><i></i></div>';
 box.innerHTML='<div class="scrigno"><header>'+fregio+'<strong>Audio</strong>'+fregio+'<button type="button" aria-label="Chiudi audio">×</button></header>'+
 '<label class="traccia"><span>Colonna sonora</span><span class="tendina"><select aria-label="Colonna sonora"></select></span></label>'+
 '<label class="cambio"><span>Riproduzione</span><span class="tendina"><select aria-label="Riproduzione"><option value="-1">Mix continuo</option><option value="1">In sequenza</option><option value="3">Ogni 3 ascolti</option><option value="5">Ogni 5 ascolti</option><option value="10">Ogni 10 ascolti</option><option value="20">Ogni 20 ascolti</option><option value="0">Brano fisso</option></select></span></label><div class="avviso" role="status"></div>'+
 voci.map(([id,n,d])=>linea+'<div class="rigaSuono"><button type="button" role="switch" aria-label="'+n+'" data-suono="'+id+'"><span class="medaglia"><svg aria-hidden="true" viewBox="0 0 32 32"><path d="'+d+'"/></svg></span>'+n+'<i aria-hidden="true"></i></button><button type="button" data-solo="'+id+'" aria-label="Solo '+n.toLowerCase()+'">Solo</button><div class="livello"><input type="range" min="0" max="100" step="1" aria-label="Volume '+n.toLowerCase()+'" data-volume="'+id+'"><span aria-hidden="true"></span></div></div>').join('')+
 linea+'<button type="button" class="silenzio pul vi"></button></div>';
 $('#alto').append(box);
 const generale=box.querySelector('.silenzio'),lista=box.querySelector('.traccia select'),modo=box.querySelector('.cambio select'),avviso=box.querySelector('.avviso');
 repertorio.forEach((b,i)=>lista.add(new Option(b.nome,i)));
 const lettore=creaRotazione(repertorio,(i,msg)=>{lista.value=String(i);avviso.textContent=msg});
 lista.value=String(lettore.scelta);modo.value=String(lettore.cicli);
 lista.onchange=()=>{if(!(stato&1))scegli(stato|1);lettore.scegli(Number(lista.value))};
 modo.onchange=()=>lettore.intervallo(Number(modo.value));
 let stato=7,prima=7;
 const livelli={musica:42,effetti:68,voci:100};
 try{
  const a=JSON.parse(localStorage.getItem(chiave));
  if(Number.isInteger(a?.stato)&&a.stato>=0&&a.stato<=7)stato=a.stato;
  if(Number.isInteger(a?.prima)&&a.prima>0&&a.prima<=7)prima=a.prima;
  for(const k in livelli){const v=a?.livelli?.[k];if(Number.isInteger(v)&&v>=0&&v<=100)livelli[k]=v}
 }catch{}
 const salva=()=>{try{localStorage.setItem(chiave,JSON.stringify({stato,prima,livelli}))}catch{}};
 function regola(id,mixer){
  const cursore=box.querySelector('[data-volume="'+id+'"]'),v=livelli[id];
  cursore.value=v;cursore.style.setProperty('--pos',v+'%');
  cursore.setAttribute('aria-valuetext',v+'%');cursore.nextElementSibling.textContent=v+'%';
  for(const k in gruppi[id])mixer?.volume(k,v/100*gruppi[id][k]);
 }
 function applica(mixer){S.cambiato&&S.cambiato(stato);
   voci.forEach(([id],i)=>{
     const acceso=!!(stato&(1<<i));
     regola(id,mixer);
     for(const k in gruppi[id])mixer?.muto(k,!acceso);
     const sw=box.querySelector('[data-suono="'+id+'"]');
     sw.setAttribute('aria-checked',String(acceso));
     sw.parentElement.classList.toggle('spento',!acceso);
     box.querySelector('[data-solo="'+id+'"]').setAttribute('aria-pressed',String(stato===(1<<i)));
   });
   t.innerHTML=(stato?ICS:ICM)+'<span>Audio</span>';
   t.setAttribute('aria-label',stato?'Audio':'Audio disattivato');
   generale.textContent=stato?'Silenzia tutto':'Ripristina audio';
 }
 function scegli(n){
   if(stato)prima=stato;stato=n;
   if(S.ctx?.state==='suspended'&&!document.hidden)S.ctx.resume().catch(()=>{});
   applica(S.mix);salva();
 }
 function apri(si){
   box.hidden=!si;t.setAttribute('aria-expanded',String(si));
   if(si){box.scrollTop=0;lista.focus({preventScroll:true})}
 }
 t.onclick=()=>apri(box.hidden);
 box.querySelector('header button').onclick=()=>{apri(false);t.focus({preventScroll:true})};
 generale.onclick=()=>scegli(stato?0:prima);
 voci.forEach(([id],i)=>{
   const bit=1<<i;
   box.querySelector('[data-suono="'+id+'"]').onclick=()=>scegli(stato^bit);
   box.querySelector('[data-solo="'+id+'"]').onclick=()=>scegli(stato===bit?(prima===bit?7:prima):bit);
   const cursore=box.querySelector('[data-volume="'+id+'"]');
   cursore.oninput=()=>{livelli[id]=Number(cursore.value);if(!(stato&bit)&&livelli[id])scegli(stato|bit);else regola(id,S.mix)};
   cursore.onchange=salva;
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden){apri(false);t.focus({preventScroll:true})}});
 document.addEventListener('pointerdown',e=>{if(!box.hidden&&!box.contains(e.target)&&!t.contains(e.target))apri(false)},true);
 document.addEventListener('focusin',e=>{if(!box.hidden&&!box.contains(e.target)&&!t.contains(e.target))apri(false)});
 applica(null);
 return {applica,lettore,apri,rileggi(){try{const a=JSON.parse(localStorage.getItem(chiave));if(Number.isInteger(a?.stato))stato=a.stato;for(const k in livelli)if(Number.isInteger(a?.livelli?.[k]))livelli[k]=a.livelli[k]}catch{}applica(S.mix)}};
})();

return{...audioPozzo,ambiente:ambientePozzo}};

/* il teatro suona con lo stesso mixer e lo stesso pannello di Prof */
const SALA=(()=>{const brani=[{"id": "pozzo", "nome": "Il pozzo delle bolle", "inizio": 0.0, "fine": 85.4, "volume": 0.8116, "testa": [0.3196, 0.0107, 0.0475, 0.0, 0.6426, 0.406, 0.0013, 0.0123, 0.0057, 0.5634, 0.0, 0.0], "coda": [0.2834, 0.0285, 0.254, 0.0, 0.67, 0.2543, 0.0, 0.0175, 0.019, 0.5832, 0.0, 0.001], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 69.4}, {"id": "mondo_01_occidente", "nome": "Occidente", "file": "mondo_01_occidente.mp3", "inizio": 0.0, "fine": 82.2, "volume": 0.801, "testa": [0.0791, 0.0, 0.7128, 0.0, 0.0526, 0.0298, 0.1964, 0.6623, 0.0616, 0.0306, 0.0, 0.0123], "coda": [0.1658, 0.0, 0.7346, 0.0, 0.1007, 0.0295, 0.2448, 0.5784, 0.0228, 0.0393, 0.0, 0.1588], "bpm": 0, "beat": 0, "bpm2": 69.93, "fase": 66.7088}, {"id": "mondo_02_irlanda", "nome": "Irlanda", "file": "mondo_02_irlanda.mp3", "inizio": 0.0, "fine": 68.3, "volume": 0.8912, "testa": [0.0, 0.0081, 0.3366, 0.0033, 0.1041, 0.1336, 0.0, 0.1818, 0.0097, 0.9082, 0.0004, 0.0], "coda": [0.0, 0.0136, 0.5961, 0.0111, 0.1317, 0.0919, 0.0012, 0.3433, 0.007, 0.7076, 0.0, 0.0], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 52.3}, {"id": "mondo_03_scozia", "nome": "Scozia", "file": "mondo_03_scozia.mp3", "inizio": 0.0, "fine": 76.9, "volume": 0.9792, "testa": [0.0, 0.0089, 0.6106, 0.0038, 0.0745, 0.0, 0.1818, 0.2375, 0.0032, 0.7294, 0.0, 0.0025], "coda": [0.0, 0.0051, 0.6938, 0.0164, 0.104, 0.0029, 0.0958, 0.6287, 0.0131, 0.3208, 0.0, 0.0], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 60.9}, {"id": "mondo_04_galles", "nome": "Galles", "file": "mondo_04_galles.mp3", "inizio": 0.0, "fine": 83.5, "volume": 0.8553, "testa": [0.1727, 0.0, 0.0, 0.0, 0.069, 0.9056, 0.0166, 0.0632, 0.0046, 0.3754, 0.0034, 0.0012], "coda": [0.1999, 0.0, 0.0012, 0.0, 0.0731, 0.8897, 0.0162, 0.0756, 0.0051, 0.3964, 0.0044, 0.0], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 67.5}, {"id": "mondo_05_bretagna", "nome": "Bretagna", "file": "mondo_05_bretagna.mp3", "inizio": 0.0, "fine": 81.8, "volume": 0.8648, "testa": [0.0299, 0.0, 0.1217, 0.0069, 0.7191, 0.0076, 0.0037, 0.0, 0.0, 0.1385, 0.0065, 0.6692], "coda": [0.0116, 0.0037, 0.2526, 0.0016, 0.6547, 0.0, 0.1393, 0.2412, 0.0, 0.1556, 0.0, 0.6369], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 65.8}, {"id": "mondo_06_galizia", "nome": "Galizia", "file": "mondo_06_galizia.mp3", "inizio": 0.0, "fine": 82.0, "volume": 0.8584, "testa": [0.1761, 0.0039, 0.4423, 0.0, 0.0, 0.0, 0.0533, 0.81, 0.1016, 0.2978, 0.0159, 0.1235], "coda": [0.2186, 0.0, 0.6252, 0.0, 0.0392, 0.0, 0.1233, 0.6575, 0.0799, 0.319, 0.0007, 0.0641], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 66.0}, {"id": "mondo_07_arabia", "nome": "Arabia", "file": "mondo_07_arabia.mp3", "inizio": 0.0, "fine": 76.7, "volume": 0.8354, "testa": [0.104, 0.0075, 0.9371, 0.0, 0.0266, 0.0729, 0.0, 0.0595, 0.0, 0.3177, 0.0193, 0.0069], "coda": [0.2532, 0.0187, 0.6612, 0.0, 0.0352, 0.1549, 0.0094, 0.3457, 0.0, 0.5734, 0.1572, 0.0], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 60.7}, {"id": "mondo_08_persia", "nome": "Persia", "file": "mondo_08_persia.mp3", "inizio": 0.0, "fine": 78.2, "volume": 0.9862, "testa": [0.0137, 0.0146, 0.7855, 0.0, 0.0, 0.0, 0.0063, 0.2276, 0.0254, 0.5705, 0.0669, 0.012], "coda": [0.0053, 0.0169, 0.8308, 0.0, 0.0, 0.0, 0.0146, 0.1892, 0.0191, 0.5204, 0.0478, 0.0089], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 62.2}, {"id": "mondo_09_grecia", "nome": "Grecia", "file": "mondo_09_grecia.mp3", "inizio": 0.0, "fine": 80.6, "volume": 0.7896, "testa": [0.0, 0.0424, 0.6201, 0.0057, 0.2584, 0.104, 0.0628, 0.2122, 0.2963, 0.6319, 0.0, 0.0], "coda": [0.0227, 0.0355, 0.7572, 0.0, 0.3372, 0.18, 0.0165, 0.0636, 0.1634, 0.4978, 0.0, 0.0], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 64.6}, {"id": "mondo_10_sardegna", "nome": "Sardegna", "file": "mondo_10_sardegna.mp3", "inizio": 0.0, "fine": 78.0, "volume": 0.8833, "testa": [0.0042, 0.0214, 0.9244, 0.0141, 0.0094, 0.0, 0.0422, 0.3465, 0.0932, 0.1195, 0.0, 0.0], "coda": [0.0, 0.0354, 0.8494, 0.0072, 0.0056, 0.0, 0.066, 0.4645, 0.0669, 0.2287, 0.0, 0.0193], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 62.0}, {"id": "mondo_11_andalusia", "nome": "Andalusia", "file": "mondo_11_andalusia.mp3", "inizio": 0.0, "fine": 79.8, "volume": 0.7981, "testa": [0.0, 0.0, 0.0, 0.0104, 0.8733, 0.015, 0.0237, 0.1202, 0.063, 0.0232, 0.0107, 0.4662], "coda": [0.0, 0.2284, 0.0487, 0.0, 0.7706, 0.0, 0.0266, 0.0492, 0.1367, 0.2057, 0.0067, 0.5361], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 63.8}, {"id": "mondo_12_maghreb", "nome": "Maghreb", "file": "mondo_12_maghreb.mp3", "inizio": 0.0, "fine": 80.3, "volume": 0.8387, "testa": [0.007, 0.0163, 0.7678, 0.0091, 0.018, 0.1515, 0.0, 0.0, 0.008, 0.6219, 0.0081, 0.0], "coda": [0.1148, 0.018, 0.854, 0.0084, 0.0, 0.0444, 0.0, 0.1064, 0.0048, 0.4928, 0.0323, 0.0], "bpm": 69.93, "beat": 0.01, "bpm2": 69.93, "fase": 65.158}, {"id": "mondo_13_india_nord", "nome": "India del Nord", "file": "mondo_13_india_nord.mp3", "inizio": 0.0, "fine": 73.5, "volume": 0.7774, "testa": [0.0166, 0.0335, 0.9804, 0.0236, 0.1302, 0.0, 0.0092, 0.0, 0.0001, 0.1367, 0.0, 0.0325], "coda": [0.0, 0.0, 0.6231, 0.0394, 0.6679, 0.0104, 0.0185, 0.0378, 0.0101, 0.3957, 0.0, 0.0739], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 57.5}, {"id": "mondo_14_india_flauto_di_pan", "nome": "India", "file": "mondo_14_india_flauto_di_pan.mp3", "inizio": 0.0, "fine": 78.3, "volume": 0.8429, "testa": [0.0264, 0.8723, 0.0207, 0.3498, 0.2559, 0.0, 0.0175, 0.0, 0.1383, 0.005, 0.0, 0.175], "coda": [0.0218, 0.8057, 0.0291, 0.4018, 0.3915, 0.004, 0.0552, 0.0, 0.0588, 0.0, 0.0, 0.1681], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 62.3, "sotto": 0.62}, {"id": "mondo_15_indiani_america", "nome": "Indiani d’America", "file": "mondo_15_indiani_america.mp3", "inizio": 0.0, "fine": 71.4, "volume": 0.7734, "testa": [0.0019, 0.0895, 0.9335, 0.0158, 0.0012, 0.0, 0.0816, 0.0028, 0.01, 0.337, 0.0, 0.0], "coda": [0.0009, 0.0899, 0.9557, 0.0116, 0.0, 0.0006, 0.2659, 0.0003, 0.0034, 0.0878, 0.0, 0.0], "bpm": 0, "beat": 0, "bpm2": 107.39, "fase": 55.7991}, {"id": "mondo_16_ande", "nome": "Ande", "file": "mondo_16_ande.mp3", "inizio": 0.0, "fine": 81.2, "volume": 0.7757, "testa": [0.6702, 0.0005, 0.2764, 0.0, 0.259, 0.0, 0.1263, 0.413, 0.0617, 0.015, 0.0, 0.4656], "coda": [0.2575, 0.0, 0.2066, 0.0, 0.4145, 0.0, 0.0346, 0.415, 0.0386, 0.0143, 0.0085, 0.7376], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 65.2}, {"id": "mondo_17_africa_occidentale", "nome": "Africa occidentale", "file": "mondo_17_africa_occidentale.mp3", "inizio": 0.0, "fine": 84.9, "volume": 0.8115, "testa": [0.2937, 0.0, 0.0058, 0.0, 0.0188, 0.8541, 0.0205, 0.1235, 0.0134, 0.4092, 0.0244, 0.0], "coda": [0.5362, 0.0, 0.0555, 0.0, 0.0466, 0.7674, 0.0211, 0.1199, 0.0007, 0.3204, 0.0298, 0.0], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 68.9}, {"id": "mondo_18_africa_australe", "nome": "Africa australe", "file": "mondo_18_africa_australe.mp3", "inizio": 0.0, "fine": 85.9, "volume": 0.8347, "testa": [0.0889, 0.0097, 0.8963, 0.0039, 0.0133, 0.0, 0.0, 0.2827, 0.0013, 0.1484, 0.0, 0.294], "coda": [0.1813, 0.0071, 0.7243, 0.0046, 0.0351, 0.0, 0.0, 0.6195, 0.0085, 0.1688, 0.0, 0.1699], "bpm": 95.45, "beat": 0.1696, "bpm2": 0, "fase": 69.9}, {"id": "mondo_19_indonesia", "nome": "Indonesia", "file": "mondo_19_indonesia.mp3", "inizio": 0.0, "fine": 76.8, "volume": 0.8589, "testa": [0.0035, 0.047, 0.9639, 0.2586, 0.0048, 0.0007, 0.0, 0.0, 0.0, 0.0135, 0.0398, 0.0004], "coda": [0.0, 0.0207, 0.8944, 0.0772, 0.0093, 0.4198, 0.0075, 0.1145, 0.0008, 0.0638, 0.0, 0.0], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 60.8, "sotto": 0.78}, {"id": "mondo_20_norvegia_svezia", "nome": "Norvegia e Svezia", "file": "mondo_20_norvegia_svezia.mp3", "inizio": 0.0, "fine": 80.4, "volume": 0.9032, "testa": [0.078, 0.0, 0.7495, 0.0, 0.1368, 0.2094, 0.0034, 0.0144, 0.0, 0.5753, 0.196, 0.0054], "coda": [0.3066, 0.0029, 0.59, 0.0, 0.1772, 0.3458, 0.0, 0.1403, 0.0, 0.6141, 0.0996, 0.0081], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 64.4, "sotto": 0.78}, {"id": "mondo_21_finlandia", "nome": "Finlandia", "file": "mondo_21_finlandia.mp3", "inizio": 0.0, "fine": 73.6, "volume": 0.9973, "testa": [0.0078, 0.0, 0.0005, 0.0012, 0.4102, 0.0033, 0.0, 0.0, 0.0231, 0.0026, 0.007, 0.9116], "coda": [0.0049, 0.0, 0.0, 0.0016, 0.288, 0.0004, 0.0, 0.0012, 0.4942, 0.0041, 0.0106, 0.8202], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 57.6}, {"id": "mondo_22_giappone", "nome": "Giappone", "file": "mondo_22_giappone.mp3", "inizio": 0.0, "fine": 80.3, "volume": 0.9225, "testa": [0.0252, 0.0067, 0.9708, 0.0116, 0.0007, 0.045, 0.0, 0.0797, 0.0158, 0.2195, 0.0, 0.0], "coda": [0.064, 0.0022, 0.8242, 0.0, 0.0023, 0.243, 0.0043, 0.5069, 0.0152, 0.0157, 0.0, 0.0], "bpm": 0, "beat": 0, "bpm2": 109.34, "fase": 64.7789}, {"id": "mondo_23_cina", "nome": "Cina", "file": "mondo_23_cina.mp3", "inizio": 0.0, "fine": 81.3, "volume": 1.0354, "testa": [0.0, 0.0126, 0.5315, 0.0, 0.3622, 0.0076, 0.5156, 0.0105, 0.0074, 0.5615, 0.0, 0.0692], "coda": [0.0, 0.0197, 0.4826, 0.0, 0.4018, 0.0062, 0.5042, 0.014, 0.0074, 0.5822, 0.0, 0.1086], "bpm": 0, "beat": 0, "bpm2": 62.0, "fase": 65.4297, "sotto": 0.7}, {"id": "mondo_24_romania_flauto_di_pan", "nome": "Romania", "file": "mondo_24_romania_flauto_di_pan.mp3", "inizio": 0.0, "fine": 81.9, "volume": 0.8651, "testa": [0.0, 0.1634, 0.8558, 0.0143, 0.1998, 0.0017, 0.3454, 0.0151, 0.0133, 0.2848, 0.0, 0.0], "coda": [0.0, 0.227, 0.8067, 0.0055, 0.1188, 0.0, 0.2438, 0.2455, 0.0395, 0.3978, 0.0, 0.0638], "bpm": 0, "beat": 0, "bpm2": 0, "fase": 65.9, "sotto": 0.9}].map(b=>b.file?{...b,file:'../musiche/'+b.file}:b);
S.cambiato=s=>{S.scelte={musica:s&1?1:0,suoni:s&2?1:0,dice:s&4?1:0};if(DENTRO)manda({tipo:'audio',stato:s});else try{const d=JSON.parse(localStorage.getItem('mpa-prof')||'{}');Object.assign(d,S.scelte);localStorage.setItem('mpa-prof',JSON.stringify(d))}catch(e){}};
const X=salaMusica(S,$,el,ICS,ICM,brani),prepara=S.prepara.bind(S),suona=S.suona.bind(S);
S.prepara=function(){prepara();if(!this.ctx||this.mix)return;this.mix=creaMixer(this.ctx,{destinazione:this.gen});this.gm.disconnect();this.ge.disconnect();this.gv.disconnect(this.uV);for(const g of[this.gm,this.ge,this.gv])g.gain.value=1;this.gm.connect(this.mix.ingresso('musica'));this.ge.connect(this.mix.ingresso('effetti'));this.gv.connect(this.mix.ingresso('voci'));X.applica(this.mix)};
S.suona=async function(n,op={}){const u=op.uscita,c=['ambiente','vapore'].includes(n)?'ambiente':/^(clic|e_tasto)/.test(n)?'tasti':/^(giusto|vittoria|premio|e_giusto|g_serie|g_livello|g_recuperato|g_.*_giusto)/.test(n)?'premi':null,h=await suona(n,c&&this.mix?{...op,uscita:this.mix.ingresso(c)}:op);if(h&&u===this.gv&&this.mix){const via=this.mix.voce();h.s.addEventListener('ended',via,{once:true});const f=h.ferma;h.ferma=()=>{via();f&&f()}}return h};
/* quando qualcuno parla il resto lo abbassa il mixer, da solo */
S.musica=function(v){this.vm=v};
S.sfondo=async function(){if(this.m||!this.ctx)return;this.m=1;X.lettore.parti();X.ambiente()};
return X})();
