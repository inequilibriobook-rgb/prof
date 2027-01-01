/* Personaggi vivi: un dipinto solo, mosso da uno shader. Respiro, testa, nappina, palpebre, bocca guidata dalla voce.
   PUPAZZO(canvas, facce) → {faccia(n), voce(quanto si apre, quanto è larga), disegna(t)}. Da una posa all'altra si passa sempre per un disegno di mezzo (VIA), sfumando, mai di colpo (Igor, 30/12, 10.46) */
const FACCE={
volpe_1:{b:[[388,356],[402,376],[430,405],[470,424],[517,433]],g:30,R:78,o:[[404,277,42,18,.56],[545,313,30,14,-.04]],n:1,t:[600,690],nap:[185,95,85,490,85,9,0]},
volpe_2:{b:[[371,318],[410,364],[450,386],[492,396],[523,388]],g:-46,R:72,o:[[400,261,43,23,.38],[545,294,33,18,.02]],n:1,t:[600,690],nap:[172,100,112,385,62,5,1]},
volpe_5:{b:[[347,307],[375,352],[425,388],[490,401],[558,362]],g:27,R:64,o:[[400,258,43,23,.38],[546,294,33,18,.02]],n:1,t:[600,690],nap:[172,100,112,385,62,5,1]},
volpe_3:{b:[[446,360],[480,371],[525,375],[570,366],[607,357]],g:11,R:26,o:[[433,266,46,23,0],[577,256,28,20,-.3]],n:1,t:[650,790],nap:[172,120,95,570,70,6,0]},
volpe_4:{b:[[401,355],[418,384],[450,420],[490,441],[527,450]],g:28,R:66,o:[[440,283,43,22,.55],[583,335,35,17,.12]],n:1,t:[650,790],nap:[248,90,130,500,80,8,0]},
ipazia:{b:[[430,369],[448,379],[472,389],[500,392],[523,389]],g:15,R:70,o:[[436,259,38,14,.24],[546,285,25,14,.32]],n:0}};
/* disegni di passaggio: se il file non c'è si sfuma direttamente */
const VIA={'volpe_1>volpe_2':'volpe_m12','volpe_2>volpe_1':'volpe_m12','volpe_1>volpe_3':'volpe_m13','volpe_3>volpe_1':'volpe_m13','volpe_1>volpe_4':'volpe_m14','volpe_4>volpe_1':'volpe_m14','volpe_1>volpe_5':'volpe_m12','volpe_5>volpe_1':'volpe_m12','volpe_2>volpe_5':null,'volpe_5>volpe_2':null,'ipazia_2>ipazia_4':null,'ipazia_4>ipazia_2':null,'ipazia_3>ipazia_2':'ipazia_0','ipazia>*':'ipazia_m1','*>ipazia':'ipazia_m1'},via=(a,b)=>a+'>'+b in VIA?VIA[a+'>'+b]:VIA[a+'>*']||VIA['*>'+b]||(a.startsWith('volpe')?'volpe_0':'ipazia_0'),
MEZZO={b:[[0,-900],[1,-900],[2,-900],[3,-900],[4,-900]],g:0,R:10,o:[[-900,-900,1,1,0],[-900,-900,1,1,0]],n:0},FA=n=>FACCE[n]||MEZZO;
/* Ipazia: le altre pose hanno lo stesso viso, spostato di pochi punti (misurato il 30/12 sovrapponendo i disegni) */
for(const[k,dx,dy]of[['ipazia_0',0,-1],['ipazia_2',4,-3],['ipazia_3',-14,-1],['ipazia_4',-6,-5]]){const f=FACCE.ipazia;FACCE[k]={...f,b:f.b.map(([x,y])=>[x+dx,y+dy]),o:f.o.map(([x,y,...z])=>[x+dx,y+dy,...z])}}
FACCE.ipazia_2.b=[[421,360],[444,371],[472,381],[500,385],[526,380]];FACCE.ipazia_4.o=[[430,247,40,19,.24],[544,279,28,17,.30]];
const nove=b=>{if(b.length===9)return b.flat();const r=[];for(let i=0;i<9;i++){const x=b[0][0]+(b[b.length-1][0]-b[0][0])*i/8;let k=0;while(k<b.length-2&&x>b[k+1][0])k++;const t=(x-b[k][0])/(b[k+1][0]-b[k][0]||1);r.push(x,b[k][1]+(b[k+1][1]-b[k][1])*t)}return r};
/*BOCCHE*/for(const[k,b]of Object.entries({"volpe_1":[[388,361.8],[404,379.1],[420,394.5],[436,406.6],[452,415.2],[468,421.3],[484,425.0],[500,427.5],[517,432.1]],"volpe_5":[[347,306.2],[373,348.4],[399,374.7],[426,390.4],[452,399.1],[478,402.0],[505,399.5],[531,386.1],[558,364.7]],"volpe_3":[[446,360.0],[466,364.2],[486,371.4],[506,374.8],[526,375.7],[546,372.9],[566,366.6],[586,358.8],[607,358.5]],"volpe_4":[[401,357.1],[416,386.3],[432,408.3],[448,424.3],[464,434.2],[479,440.2],[495,444.8],[511,450.8],[527,450.2]],"ipazia":[[430,368.9],[441,372.7],[453,375.8],[464,377.8],[476,380.3],[488,383.6],[499,386.2],[511,389.9],[523,390.4]],"ipazia_0":[[430,368.7],[441,372.5],[453,375.5],[464,377.8],[476,380.3],[488,383.6],[499,386.1],[511,389.6],[523,390.2]],"ipazia_2":[[421,356.7],[434,360.7],[447,364.0],[460,366.5],[473,369.7],[486,373.5],[499,376.2],[512,378.8],[526,380.1]],"ipazia_3":[[416,368.9],[427,372.5],[439,375.2],[450,377.6],[462,380.1],[474,383.6],[485,386.0],[497,389.5],[509,388.8]],"ipazia_4":[[424,370.3],[435,371.7],[447,372.9],[458,373.8],[470,376.4],[482,379.4],[493,383.7],[505,389.2],[517,389.0]]}))FACCE[k].b=b;/*FINE*/
/*OCCHI*/const OCCHI={"volpe_1":[358,235,223,97,[397.4,275.2],[536.1,314.6]],"volpe_5":[352,213,232,102,[401.2,259.8],[536.4,296.6]],"volpe_3":[0,0,0,0,[448.5,262.8],[583.4,254.0]],"volpe_4":[393,236,235,121,[441.7,284.9],[578.5,337.2]],"ipazia":[398,231,172,72,[438.7,261.7],[537.4,290.3]],"ipazia_0":[399,230,171,72,[439.3,261.4],[537.5,289.9]],"ipazia_2":[401,229,173,70,[438.2,259.2],[541.7,286.4]],"ipazia_3":[382,232,174,69,[422.9,261.8],[522.8,290.2]],"ipazia_4":[0,0,0,0,[425.9,245.0],[537.3,278.8]],"volpe_m12":[0,0,0,0,[396.8,273.9],[537.5,309.9]],"volpe_m13":[0,0,0,0,[452.2,262.5],[583.1,271.0]],"volpe_m14":[0,0,0,0,[419.6,286.6],[556.2,332.3]],"volpe_0":[0,0,0,0,[437.3,290.1],[587.5,291.2]],"ipazia_m1":[0,0,0,0,[448.7,260.7],[547.4,289.3]]};/*FINE_OCCHI*/
const PUPAZZO=(c,url)=>{
const leggero=window.PROF_LENTO===1;
const g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:!leggero,preserveDrawingBuffer:leggero||/prova/.test(location.hash)});if(!g)return null;
const FS=`precision highp float;varying vec2 u;uniform sampler2D T;uniform vec2 B[9];uniform vec4 S;uniform vec4 G;uniform vec4 X;uniform vec2 HT;uniform vec4 N1;uniform vec3 N2;uniform vec3 W;uniform sampler2D OC;uniform vec4 R;uniform float Z;uniform vec4 A;
/* G: ampiezza bocca, raggio, voce, chiusura · S: respiro, testa, nappina(1/0), tempo · C: angoli occhi · X: luce calda, luce viola, spento, donna */
float bo(float x){for(int i=0;i<8;i++){vec2 a=B[i],b=B[i+1];if(x<=b.x){float s=clamp((x-a.x)/(b.x-a.x),0.,1.);return mix(a.y,b.y,s);}}return B[8].y;}
float bl(float x){return(bo(x-9.)+bo(x-4.)+bo(x)*2.+bo(x+4.)+bo(x+9.))/6.;}
void main(){vec2 p=(u*1.08-vec2(.05,.05))*1024.;
 float pet=smoothstep(1024.,560.,p.y);p.y+=S.x*5.*pet;p.x=512.+(p.x-512.)*(1.-S.x*.006*smoothstep(420.,700.,p.y));
 float te=smoothstep(560.,410.,p.y)*(1.-smoothstep(HT.x,HT.y,p.x-max(0.,300.-p.y)*.6));vec2 r=p-vec2(450.,540.);float a=S.y*te;p=vec2(450.,540.)+vec2(r.x*cos(a)-r.y*sin(a),r.x*sin(a)+r.y*cos(a));
 if(S.z>.5){vec2 ab=N1.zw-N1.xy;float s_=clamp(dot(p-N1.xy,ab)/dot(ab,ab),0.,1.),di=distance(p,N1.xy+ab*s_),fuori=dot(p-N1.xy,ab)/dot(ab,ab);float na=(1.-smoothstep(N2.x*.62,N2.x,di))*(1.-smoothstep(1.,1.12,fuori))*smoothstep(-.05,.06,fuori)*(N2.z>.5?sin(3.14159*s_):pow(s_,1.25));p.x+=na*N2.y*(sin(S.w*1.7)*.72+sin(S.w*2.9+1.)*.28);}
 /* nel passaggio fra due pose le teste si sovrappongono sugli occhi: A è la rotazione, la scala e lo spostamento che porta gli occhi di questo disegno sul punto giusto */
 {float tt=smoothstep(600.,430.,p.y);vec2 pa=vec2(A.x*p.x-A.y*p.y,A.x*p.y+A.y*p.x)+A.zw;p=mix(p,pa,tt);}
 vec2 q=p;vec4 mb=vec4(0.);float x0=B[0].x,x1=B[8].x,s=((p.x-x0)/(x1-x0)-.5)/W.x+.5;
 if(s>0.&&s<1.&&G.z>.01&&p.y>B[0].y-90.&&p.y<B[8].y+190.){float yl=bl(p.x),d=p.y-yl;float pr=pow(max(0.,sin(3.14159*pow(s,X.w>.5?.95:.80))),.72);
  if(G.x>0.){float gp=G.x*G.z*pr;if(X.w>.5&&d<0.)q.y=p.y+gp*.16*(1.-smoothstep(0.,26.,-d));
   if(d>=0.){if(d<gp){float f=d/max(gp,.01);vec3 in_=mix(vec3(.10,.015,.03),vec3(.30,.05,.08),f);float tg=smoothstep(.45,.8,f)*smoothstep(.12,.35,s)*(1.-smoothstep(.72,.95,s));in_=mix(in_,vec3(.80,.32,.36),tg*.9);
     if(X.w>.5){float hd=min(gp*.52,9.),e=1.-smoothstep(hd-W.z*1.2,hd+W.z*.4,d),la=smoothstep(.10,.26,s)*(1.-smoothstep(.74,.92,s));vec3 dn=vec3(.90,.855,.785)*mix(.72,1.,smoothstep(0.,3.2,d))*mix(.80,1.,la);float sep=1.-.10*smoothstep(.40,.5,abs(fract((s-.5)*7.4)-.5))*la;in_=mix(in_,dn*sep,e*smoothstep(.07,.15,s)*(1.-smoothstep(.85,.95,s))*smoothstep(2.5,4.5,gp));}
     else{float de=(1.-smoothstep(.0,.30,f))*step(3.,gp)*smoothstep(.10,.2,s)*(1.-smoothstep(.80,.92,s));in_=mix(in_,vec3(.90,.86,.80),de*.55);}float md=min(d,gp-d),bd=smoothstep(W.z,W.z+2.4,md);mb=vec4(mix(vec3(.16,.03,.04),in_,bd),smoothstep(0.,W.z*1.35,md)*smoothstep(0.,.05,min(s,1.-s)));q.y=yl;}
    else q.y=p.y-gp*(1.-smoothstep(0.,G.y,d-gp));}}
  else{float c_=-G.x*(1.-G.z)*pr;if(d>0.)q.y=p.y+c_*smoothstep(0.,58.,d)*(1.-smoothstep(58.,58.+G.y,d));}}
 vec4 o=texture2D(T,q/1024.);if(Z>.5){vec2 e=(p-R.xy)/R.zw;if(e.x>0.&&e.x<1.&&e.y>0.&&e.y<1.)o=texture2D(OC,vec2(e.x,(clamp(e.y,.006,.994)+Z-1.)*.5));}o=mix(o,vec4(mb.rgb,1.),mb.a);if(q.x<1.||q.y<1.||q.x>1023.||q.y>1023.)o=vec4(0.);
 float ca=(1.-smoothstep(0.,620.,p.x))*(.55+.45*smoothstep(1000.,300.,p.y)),vi=smoothstep(420.,1000.,p.x);o.rgb*=1.+ca*X.x*vec3(1.,.72,.42)+vi*X.y*vec3(.45,.3,1.);o.rgb*=mix(1.,.52,X.z);o.rgb=mix(o.rgb,vec3(dot(o.rgb,vec3(.3,.5,.2)))*vec3(.80,.72,1.),X.z*.35);
 o*=(1.-smoothstep(930.,1015.,p.y))*W.y;gl_FragColor=o;}`;
const sh=(k,s)=>{const x=g.createShader(k);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x},P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=p;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}'));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);g.useProgram(P);
const U=k=>g.getUniformLocation(P,k);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);const ap=g.getAttribLocation(P,'p');g.enableVertexAttribArray(ap);g.vertexAttribPointer(ap,2,g.FLOAT,false,0,0);
g.uniform1i(U('T'),0);g.uniform1i(U('OC'),1);
const TX={},OX={},M={v:0,vv:0,bat:0,chi:0,pross:2,spento:0,sp:0,nome:null,dopo:null,sfa:Math.random()*9,salto:0};
const carica=n=>TX[n]?Promise.resolve():(async()=>{const i=new Image;i.src=url(n);await i.decode();const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);TX[n]=x;if(OCCHI[n]&&OCCHI[n][2]&&!OX[n])try{const j=new Image;j.src=url('occhi_'+n);await j.decode();const y=g.createTexture();g.bindTexture(g.TEXTURE_2D,y);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,j);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);OX[n]=y}catch(e){}})();
const usa=n=>{const f=FA(n);g.uniform2fv(U('B'),new Float32Array(nove(f.b)));const t=f.t||[650,790],na=f.nap||[180,90,90,480,70,0,0];g.uniform2f(U('HT'),t[0],t[1]);g.uniform4f(U('N1'),na[0],na[1],na[2],na[3]);g.uniform3f(U('N2'),na[4],na[5],na[6])},metti=n=>{M.nome=n;M.tr=null},uu={W:U('W'),R:U('R'),Z:U('Z'),A:U('A'),S:U('S'),G:U('G'),X:U('X')};
let tp=0;const uno=(n,t,al,sal,E,F=FA(n))=>{usa(n);const zo=OCCHI[n],ox=OX[n],bt=M.bat>0&&ox&&(!M.tr||cambioNetto(M.tr))?(M.bat<.26||M.bat>.74?1:2):0;g.uniform1f(uu.Z,bt);if(ox){g.uniform4f(uu.R,zo[0],zo[1],zo[2],zo[3]);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,ox);g.activeTexture(g.TEXTURE0)}
 const qi=zo&&zo.slice(4);if(E&&qi){const dx=E[1][0]-E[0][0],dy=E[1][1]-E[0][1],ex=qi[1][0]-qi[0][0],ey=qi[1][1]-qi[0][1],m=dx*dx+dy*dy,a=(ex*dx+ey*dy)/m,b=(ey*dx-ex*dy)/m;g.uniform4f(uu.A,a,b,qi[0][0]-(a*E[0][0]-b*E[0][1]),qi[0][1]-(a*E[0][1]+b*E[0][0]))}else g.uniform4f(uu.A,1,0,0,0);const z=t+M.sfa,luc=.11;g.bindTexture(g.TEXTURE_2D,TX[n]);g.uniform3f(uu.W,M.la||1,al,1106/Math.max(60,c.width));/* 30/12, 13.51: il corpo sta fermo. Un solo cambio di posa quando comincia la battuta, poi si muovono soltanto la bocca e le palpebre */g.uniform4f(uu.S,0,0,0,0);g.uniform4f(uu.G,F.g,F.R,M.vv,F.g?M.chi:0);g.uniform4f(uu.X,luc,.13,M.sp,n.startsWith('ipazia')?1:0);g.drawArrays(g.TRIANGLE_STRIP,0,4)};
const mor=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
/* Sul telefono lento teniamo il disegno nel framebuffer. Si aggiorna
   solo la zona della bocca, salvo posa, palpebre, luce o dimensioni nuove. */
let precedente=null;
function ridotto(t,forza,cw,ch){
 const ox=OX[M.nome],occhi=M.bat&&ox?(M.bat<.26||M.bat>.74?1:2):0;
 const bocca=M.vv<=.01?0:Math.max(1,Math.round(M.vv*9)),larghezza=bocca?Math.round(M.la*12):12,ombra=M.sp;
 const pieno=!precedente||forza||M.tr||precedente.nome!==M.nome||
   precedente.w!==cw||precedente.h!==ch||precedente.occhi!==occhi||precedente.ombra!==ombra;
 if(!pieno&&precedente.bocca===bocca&&precedente.larghezza===larghezza)return true;
 if(!pieno&&t-precedente.t<.050&&bocca!==0)return true;
 precedente=M.tr?null:{nome:M.nome,w:cw,h:ch,occhi,ombra,bocca,larghezza,t};
 if(pieno)return false;
 // Lo shader limita ogni variazione della bocca a queste ordinate in pixel del dipinto.
 const b=FA(M.nome).b,y0=Math.max(0,Math.floor((b[0][1]-90+51.2)*ch/1105.92)-2);
 const y1=Math.min(ch,Math.ceil((b[b.length-1][1]+190+51.2)*ch/1105.92)+2);
 if(y1<=y0)return true;
 g.enable(g.SCISSOR_TEST);g.scissor(0,ch-y1,cw,y1-y0);
 try{g.clear(g.COLOR_BUFFER_BIT);uno(M.nome,t,1,0)}finally{g.disable(g.SCISSOR_TEST)}
 return true;
}
// Il cambio fra braccia incompatibili avviene al culmine del gesto.
const cambioNetto=T=>!!T&&!T.m&&(
 (T.a==='ipazia_2'&&(T.b==='ipazia'||T.b==='ipazia_3'))||
 (T.b==='ipazia_2'&&(T.a==='ipazia'||T.a==='ipazia_3')));
const disegna=(t,forza)=>{if(!M.nome)return;const dt=Math.min(.1,Math.max(0,t-tp));tp=t;M.vv+=(M.v-M.vv)*Math.min(1,dt*(M.v>M.vv?30:20));M.la=(M.la||1)+((M.lar||1)-(M.la||1))*Math.min(1,dt*18);M.sp+=(M.spento-M.sp)*Math.min(1,dt*7);M.vl=(M.vl||0)+(M.vv-(M.vl||0))*Math.min(1,dt*2.2);
 M.pross-=dt;if(M.pross<0&&M.bat<=0){M.bat=.0001;M.pross=3.5+Math.random()*4}if(M.bat>0){M.bat+=dt/.21;M.chi=Math.sin(Math.min(1,M.bat)*Math.PI);if(M.bat>=1){M.bat=0;M.chi=0}}
 if(M.dopo&&!M.tr&&TX[M.dopo]){if(M.dopo===M.nome)M.dopo=null;else{const m=null;M.tr={a:M.nome,m:m&&TX[m]?m:null,b:M.dopo,t:0};M.dir=-(M.dir||1);M.dopo=null;if(M.bat<=0)M.bat=.0001}}
 if(forza)Object.assign(M,forza);const w=c.clientWidth,h=c.clientHeight,d=leggero?Math.min(devicePixelRatio||1,1.25,460/Math.max(1,w,h)):Math.min(devicePixelRatio||1,2.5)*(typeof PASSO=='undefined'?1:PASSO.k),cw=Math.round(w*d),ch=Math.round(h*d);if(!cw)return;
 if(leggero&&(!ch||ridotto(t,forza,cw,ch)))return;
 if(c.width!=cw||c.height!=ch){c.width=cw;c.height=ch}g.viewport(0,0,cw,ch);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);/* somma di due disegni con pesi che fanno sempre uno: dove il corpo è lo stesso resta pieno */
 const T=M.tr;if(!T)return uno(M.nome,t,1,0);T.t+=dt;const D=T.m?.62:.36,u=Math.min(1,T.t/D),sal=Math.sin(Math.PI*u);
 const occ=n=>OCCHI[n]&&OCCHI[n].slice(4),fra=(a,b,k)=>a&&b?a.map((p,i)=>[p[0]+(b[i][0]-p[0])*k,p[1]+(b[i][1]-p[1])*k]):null;
 if(cambioNetto(T)){
  // Gli occhi continuano sulla stessa traiettoria. Una sola figura per quadro.
  uno(u<.5?T.a:T.b,t,1,sal,fra(occ(T.a),occ(T.b),mor(u)));
 }else if(T.m){const k1=mor(u/.42),k2=mor((u-.56)/.44),f1=mor((u-.10)/.20),f2=mor((u-.68)/.20),A_=occ(T.a),M_=occ(T.m),B_=occ(T.b);if(u<.5){const E=fra(A_,M_,k1);if(f1<1)uno(T.a,t,1-f1,sal,E);if(f1>0)uno(T.m,t,f1,sal,E)}else{const E=fra(M_,B_,k2);if(f2<1)uno(T.m,t,1-f2,sal,E);if(f2>0)uno(T.b,t,f2,sal,E)}}else{const E=fra(occ(T.a),occ(T.b),mor(u)),f=mor((u-.32)/.36);if(f<1)uno(T.a,t,1-f,sal,E);if(f>0)uno(T.b,t,f,sal,E)}
 if(u>=1){M.nome=T.b;M.tr=null}};
// Una decodifica tardiva non deve riportare il personaggio alla battuta precedente.
let richiesta=0;
function faccia(n){
 const id=++richiesta;
 M.dopo=null;
 if(n===M.nome&&!M.tr)return;
 carica(n).then(()=>{
  if(id!==richiesta)return;
  if(!M.nome)metti(n);else M.dopo=n
 },()=>{/* Se manca il disegno, resta visibile la posa già caricata. */})
}
return{carica,metti,faccia,voce:(x,l)=>{M.v=x;M.lar=Math.min(l||1,M.nome&&M.nome.startsWith('ipazia')?1.05:9)},spento:x=>M.spento=x,disegna,M}};
