/* Personaggi vivi: un dipinto solo, mosso da uno shader. Respiro, testa, nappina, palpebre, bocca guidata dalla voce.
   PUPAZZO(canvas, facce) → {faccia(n), voce(quanto si apre, quanto è larga), disegna(t)}. Da una posa all'altra si passa sempre per un disegno di mezzo (VIA), sfumando, mai di colpo (Igor, 30/12, 10.46) */
const FACCE={
volpe_1:{b:[[388,356],[402,376],[430,405],[470,424],[517,433]],g:30,R:78,o:[[404,277,42,18,.56],[545,313,30,14,-.04]],n:1,t:[600,690],nap:[185,95,85,490,85,9,0]},
volpe_2:{b:[[371,318],[410,364],[450,386],[492,396],[523,388]],g:-46,R:72,o:[[400,261,43,23,.38],[545,294,33,18,.02]],n:1,t:[600,690],nap:[172,100,112,385,62,5,1]},
volpe_3:{b:[[446,360],[480,371],[525,375],[570,366],[607,357]],g:11,R:26,o:[[433,266,46,23,0],[577,256,28,20,-.3]],n:1,t:[650,790],nap:[172,120,95,570,70,6,0]},
volpe_4:{b:[[401,355],[418,384],[450,420],[490,441],[527,450]],g:28,R:66,o:[[440,283,43,22,.55],[583,335,35,17,.12]],n:1,t:[650,790],nap:[248,90,130,500,80,8,0]},
ipazia:{b:[[430,369],[448,379],[472,389],[500,392],[523,389]],g:15,R:70,o:[[436,259,38,14,.24],[546,285,25,14,.32]],n:0}};
/* disegni di passaggio: se il file non c'è si sfuma direttamente */
const VIA={'volpe_1>volpe_2':'volpe_m12','volpe_2>volpe_1':'volpe_m12','volpe_1>volpe_3':'volpe_m13','volpe_3>volpe_1':'volpe_m13','volpe_1>volpe_4':'volpe_m14','volpe_4>volpe_1':'volpe_m14','ipazia>*':'ipazia_m1','*>ipazia':'ipazia_m1'},via=(a,b)=>VIA[a+'>'+b]||VIA[a+'>*']||VIA['*>'+b]||(a.startsWith('volpe')?'volpe_0':'ipazia_0'),
MEZZO={b:[[0,-900],[1,-900],[2,-900],[3,-900],[4,-900]],g:0,R:10,o:[[-900,-900,1,1,0],[-900,-900,1,1,0]],n:0},FA=n=>FACCE[n]||MEZZO;
const PUPAZZO=(c,url)=>{const g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:/prova/.test(location.hash)});if(!g)return null;
const FS=`precision highp float;varying vec2 u;uniform sampler2D T;uniform vec2 B[5];uniform vec4 O1,O2;uniform vec4 S;uniform vec4 G;uniform vec2 C;uniform vec4 X;uniform vec2 HT;uniform vec4 N1;uniform vec3 N2;uniform vec2 W;
/* G: ampiezza bocca, raggio, voce, chiusura · S: respiro, testa, nappina(1/0), tempo · C: angoli occhi · X: luce calda, luce viola, spento, donna */
float bo(float x){for(int i=0;i<4;i++){vec2 a=B[i],b=B[i+1];if(x<=b.x){float s=clamp((x-a.x)/(b.x-a.x),0.,1.);return mix(a.y,b.y,s);}}return B[4].y;}
float bl(float x){return(bo(x-9.)+bo(x-4.)+bo(x)*2.+bo(x+4.)+bo(x+9.))/6.;}
vec2 oc(vec2 q,vec4 o,float an,float ch){if(ch<.01)return q;vec2 d=q-o.xy;if(abs(d.x)>o.z*1.7+o.w||abs(d.y)>o.z*1.3+o.w*3.2)return q;float k=cos(an),j=sin(an);vec2 e=vec2(d.x*k+d.y*j,-d.x*j+d.y*k)/o.zw;if(abs(e.x)>1.12||e.y>1.2||e.y<-3.)return q;
 float h=max(0.,1.-e.x*e.x*.8),to=-h,L=mix(to,h*.72,ch);float y=e.y;if(y<L&&y>=to)y=to-(L-y)*.42;else if(y<to)y=y-(L-to)*.42*(1.-smoothstep(0.,2.,to-y));e.y=y;e*=o.zw;return o.xy+vec2(e.x*k-e.y*j,e.x*j+e.y*k);}
void main(){vec2 p=(u*1.08-vec2(.05,.05))*1024.;
 float pet=smoothstep(1024.,560.,p.y);p.y+=S.x*5.*pet;p.x=512.+(p.x-512.)*(1.-S.x*.006*smoothstep(420.,700.,p.y));
 float te=smoothstep(560.,410.,p.y)*(1.-smoothstep(HT.x,HT.y,p.x-max(0.,300.-p.y)*.6));vec2 r=p-vec2(450.,540.);float a=S.y*te;p=vec2(450.,540.)+vec2(r.x*cos(a)-r.y*sin(a),r.x*sin(a)+r.y*cos(a));
 if(S.z>.5){vec2 ab=N1.zw-N1.xy;float s_=clamp(dot(p-N1.xy,ab)/dot(ab,ab),0.,1.),di=distance(p,N1.xy+ab*s_),fuori=dot(p-N1.xy,ab)/dot(ab,ab);float na=(1.-smoothstep(N2.x*.62,N2.x,di))*(1.-smoothstep(1.,1.12,fuori))*smoothstep(-.05,.06,fuori)*(N2.z>.5?sin(3.14159*s_):pow(s_,1.25));p.x+=na*N2.y*(sin(S.w*1.7)*.72+sin(S.w*2.9+1.)*.28);}
 vec2 q=p;vec4 mb=vec4(0.);float x0=B[0].x,x1=B[4].x,s=((p.x-x0)/(x1-x0)-.5)/W.x+.5;
 if(s>0.&&s<1.&&G.z>.01&&p.y>B[0].y-90.&&p.y<B[4].y+190.){float yl=bl(p.x),d=p.y-yl;float pr=pow(max(0.,sin(3.14159*pow(s,X.w>.5?.95:.80))),.72);
  if(G.x>0.){float gp=G.x*G.z*pr;if(X.w>.5&&d<0.)q.y=p.y+gp*.16*(1.-smoothstep(0.,26.,-d));
   if(d>=0.){if(d<gp){float f=d/max(gp,.01);vec3 in_=mix(vec3(.10,.015,.03),vec3(.30,.05,.08),f);float tg=smoothstep(.45,.8,f)*smoothstep(.12,.35,s)*(1.-smoothstep(.72,.95,s));in_=mix(in_,vec3(.80,.32,.36),tg*.9);
     float de=(1.-smoothstep(.0,.30,f))*step(3.,gp)*smoothstep(.10,.2,s)*(1.-smoothstep(.80,.92,s));in_=mix(in_,vec3(.93,.88,.82)*(X.w>.5?1.:.95),de*(X.w>.5?.95:.55));float bd=smoothstep(0.,2.2,min(d,gp-d));mb=vec4(mix(vec3(.10,.02,.03),in_,bd),1.);}
    else q.y=p.y-gp*(1.-smoothstep(0.,G.y,d-gp));}}
  else{float c_=-G.x*(1.-G.z)*pr;if(d>0.)q.y=p.y+c_*smoothstep(0.,58.,d)*(1.-smoothstep(58.,58.+G.y,d));}}
 q=oc(q,O1,C.x,G.w);q=oc(q,O2,C.y,G.w);
 vec4 o=mb.a>.5?mb:texture2D(T,q/1024.);if(q.x<1.||q.y<1.||q.x>1023.||q.y>1023.)o=vec4(0.);
 float ca=(1.-smoothstep(0.,620.,p.x))*(.55+.45*smoothstep(1000.,300.,p.y)),vi=smoothstep(420.,1000.,p.x);o.rgb*=1.+ca*X.x*vec3(1.,.72,.42)+vi*X.y*vec3(.45,.3,1.);o.rgb*=mix(1.,.52,X.z);o.rgb=mix(o.rgb,vec3(dot(o.rgb,vec3(.3,.5,.2)))*vec3(.80,.72,1.),X.z*.35);
 o*=(1.-smoothstep(930.,1015.,p.y))*W.y;gl_FragColor=o;}`;
const sh=(k,s)=>{const x=g.createShader(k);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x},P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=p;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}'));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);g.useProgram(P);
const U=k=>g.getUniformLocation(P,k);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);const ap=g.getAttribLocation(P,'p');g.enableVertexAttribArray(ap);g.vertexAttribPointer(ap,2,g.FLOAT,false,0,0);
const TX={},M={v:0,vv:0,bat:0,chi:0,pross:2,spento:0,sp:0,nome:null,dopo:null,sfa:Math.random()*9,salto:0};
const carica=n=>TX[n]?Promise.resolve():(async()=>{const i=new Image;i.src=url(n);await i.decode();const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);TX[n]=x})();
const usa=n=>{const f=FA(n);g.uniform2fv(U('B'),new Float32Array(f.b.flat()));g.uniform4f(U('O1'),...f.o[0].slice(0,4));g.uniform4f(U('O2'),...f.o[1].slice(0,4));g.uniform2f(U('C'),f.o[0][4],f.o[1][4]);const t=f.t||[650,790],na=f.nap||[180,90,90,480,70,0,0];g.uniform2f(U('HT'),t[0],t[1]);g.uniform4f(U('N1'),na[0],na[1],na[2],na[3]);g.uniform3f(U('N2'),na[4],na[5],na[6])},metti=n=>{M.nome=n;M.tr=null},uu={W:U('W'),S:U('S'),G:U('G'),X:U('X')};
let tp=0;const uno=(n,t,al,sal,F=FA(n))=>{usa(n);const z=t+M.sfa,luc=.10+.05*Math.sin(z*3.1)*Math.sin(z*7.7);g.bindTexture(g.TEXTURE_2D,TX[n]);g.uniform2f(uu.W,M.la||1,al);g.uniform4f(uu.S,Math.sin(z*1.45)*.9-sal*1.9,Math.sin(z*.63)*.014+Math.sin(z*1.07+1)*.007+(M.vl||0)*.010+sal*.028*(M.dir||1),F.n,z);g.uniform4f(uu.G,F.g,F.R,M.vv,F.g?M.chi:0);g.uniform4f(uu.X,luc,.12+.05*Math.sin(z*.5),M.sp,n.startsWith('ipazia')?1:0);g.drawArrays(g.TRIANGLE_STRIP,0,4)};
const mor=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const disegna=(t,forza)=>{if(!M.nome)return;const dt=Math.min(.1,Math.max(0,t-tp));tp=t;M.vv+=(M.v-M.vv)*Math.min(1,dt*(M.v>M.vv?30:20));M.la=(M.la||1)+((M.lar||1)-(M.la||1))*Math.min(1,dt*18);M.sp+=(M.spento-M.sp)*Math.min(1,dt*7);M.vl=(M.vl||0)+(M.vv-(M.vl||0))*Math.min(1,dt*2.2);
 M.pross-=dt;if(M.pross<0&&M.bat<=0){M.bat=.0001;M.pross=1.8+Math.random()*3.6}if(M.bat>0){M.bat+=dt/.21;M.chi=Math.sin(Math.min(1,M.bat)*Math.PI);if(M.bat>=1){M.bat=0;M.chi=0}}
 if(M.dopo&&!M.tr&&TX[M.dopo]){if(M.dopo===M.nome)M.dopo=null;else{const m=via(M.nome,M.dopo);M.tr={a:M.nome,m:TX[m]?m:null,b:M.dopo,t:0};M.dir=-(M.dir||1);M.dopo=null;if(M.bat<=0)M.bat=.0001}}
 if(forza)Object.assign(M,forza);const w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio||1,2.5)*(typeof PASSO=='undefined'?1:PASSO.k),cw=Math.round(w*d),ch=Math.round(h*d);if(!cw)return;if(c.width!=cw||c.height!=ch){c.width=cw;c.height=ch}g.viewport(0,0,cw,ch);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);/* somma di due disegni con pesi che fanno sempre uno: dove il corpo è lo stesso resta pieno */
 const T=M.tr;if(!T)return uno(M.nome,t,1,0);T.t+=dt;const D=T.m?.62:.36,u=Math.min(1,T.t/D),sal=Math.sin(Math.PI*u);
 if(T.m){const k1=mor(u/.36),k2=mor((u-.60)/.40);if(k1<1)uno(T.a,t,1-k1,sal);if(k1>0&&k2<1)uno(T.m,t,k1*(1-k2),sal);if(k2>0)uno(T.b,t,k2,sal)}else{const k=mor(u);if(k<1)uno(T.a,t,1-k,sal);if(k>0)uno(T.b,t,k,sal)}
 if(u>=1){M.nome=T.b;M.tr=null}};
return{carica,metti,faccia:n=>{if(n==M.nome&&!M.dopo&&!M.tr)return;carica(n).then(()=>{if(!M.nome)metti(n);else M.dopo=n})},voce:(x,l)=>{M.v=x;M.lar=l||1},spento:x=>M.spento=x,disegna,M}};
