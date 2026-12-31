/* Motore delle scene animate: strati ritagliati da un dipinto, luci vere, aria. Un solo contesto WebGL, nessuna libreria.
   SCENA(contenitore, dati, immagini) → {ferma, riparti, tempo(t), via}. Se WebGL manca restano le immagini ferme di sfondo. */
const SCENA=(box,S,IMG,opz={})=>{
const c=document.createElement('canvas');c.setAttribute('aria-hidden','true');c.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';const g=c.getContext('webgl',{alpha:!!opz.alfa,antialias:true,premultipliedAlpha:true,powerPreference:'low-power',preserveDrawingBuffer:!!opz.prova});if(!g)return null;box.append(c);
/* Solo sul profilo lento. Lascia intatti il testo, i personaggi e il regolatore. */
const leggera=window.PROF_LENTO===1;
const NL=12,VS=`attribute vec2 p;uniform vec4 R;uniform vec2 V,P,Q;uniform float A;varying vec2 u,w;void main(){u=p;vec2 s=R.xy+p*R.zw;vec2 d=s-Q;float k=cos(A),j=sin(A);s=Q+vec2(d.x*k-d.y*j,d.x*j+d.y*k);w=s;s+=P;gl_Position=vec4(s.x*V.x*2.-1.,1.-s.y*V.y*2.,0,1);}`.replace('s.x*V.x*2.-1.','(s.x-O.x)*V.x*2.-1.').replace('1.-s.y*V.y*2.','1.-(s.y-O.y)*V.y*2.').replace('uniform float A;','uniform float A;uniform vec2 O;'),
FS=`precision highp float;varying vec2 u,w;uniform sampler2D T;uniform vec4 R,L[${NL}],F[${NL}],K;uniform float t,vento,tipo,forza;uniform vec3 M;uniform float nl,sc;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}
vec3 luce(vec3 col){vec3 a=vec3(0.);for(int i=0;i<${NL};i++){if(float(i)>=nl)break;if(L[i].w<=0.)continue;vec2 d=(w-L[i].xy)/L[i].w;float q=1./(1.+3.*dot(d,d));a+=q*(L[i].z-1.)*vec3(1.,.78,.5);}return col*(1.+a*forza);}
void main(){vec2 q=u;if(tipo>5.5){gl_FragColor=vec4(texture2D(T,q).rgb*sc,1.);return;}   /* il cielo già dipinto */
if(tipo>4.5){vec2 d=u*2.-1.;float r=length(d);float v=pow(max(0.,1.-r),2.2)*K.x;gl_FragColor=vec4(M*v*sc,0.);return;}                              /* alone */
if(tipo>3.5){vec2 d=u*2.-1.;float r=length(d),s=max(0.,1.-r),x=max(0.,1.-abs(d.x*d.y)*60.)*s*s;gl_FragColor=vec4(M*(x+pow(s,6.)*1.4)*K.x,0.);return;}     /* scintilla */
if(tipo>2.5){vec2 p=w/K.w;float y=u.y;vec3 cie=mix(vec3(.12,.06,.36),vec3(.42,.25,.86),y);cie+=vec3(.8,.75,1.)*step(.9965,h(floor(w*.55)))*smoothstep(.42,.08,length(fract(w*.55)-.5))*max(0.,.5+.5*sin(t*2.+h(floor(w*.55))*40.))*(1.-y);
 vec2 dm=(w-K.xy)/K.z;float rm=length(dm);vec3 lu=vec3(.93,.90,1.)*(.80+.28*fb(dm*2.3+3.));float bor=smoothstep(1.,.93,rm);cie=mix(cie+vec3(.55,.45,.95)*.55/(1.+rm*rm*.9),lu,bor);
 float nu=fb(vec2(p.x*2.2-t*.05,p.y*4.6)+.5*fb(p*3.+t*.02)),n2=fb(vec2(p.x*4.4-t*.10+7.,p.y*8.));float co=smoothstep(.44,.66,nu*.74+n2*.34+(y-.5)*.16);vec3 nc=mix(vec3(.10,.05,.27),vec3(.86,.76,1.),smoothstep(.42,.80,n2)*.38+.62/(1.+rm*rm*.22));cie=mix(cie,nc,co*.9);gl_FragColor=vec4(cie*(1.+K.w*0.),1.);return;}   /* cielo */
if(tipo>1.5){float y=u.y*R.w,lib=M.x>0.?u.x:1.-u.x;float pes=smoothstep(0.,1.,u.y)*lib;                                                                 /* tenda: onde che scendono, più ampie dove è libera */
 float o=sin(y*.021-t*1.25+u.x*5.)*3.2+sin(y*.043-t*1.9+u.x*9.)*1.5+n(vec2(y*.01,t*.5))*5.;q.x+=(o*(.35+vento*1.9)*pes+vento*9.*pes*M.x)/R.z;q.y+=sin(u.x*14.+t*1.1)*.9*vento*pes/R.w;}
if(tipo>.5&&tipo<1.5){for(int i=0;i<${NL};i++){if(F[i].z<=0.)continue;vec2 l=vec2(u.x*R.z,u.y*R.w)-F[i].xy;float a=-l.y/F[i].z;if(a>0.&&a<1.6&&abs(l.x)<F[i].z*.8){float z=t*5.+float(i)*7.3;float s=(n(vec2(z,1.))-.5)*1.1+(n(vec2(z*2.3,4.))-.5)*.5+vento*.5;float b=smoothstep(0.,1.2,a);q.x+=s*b*F[i].z*.42/R.z;q.y+=(n(vec2(z*1.7,9.))-.45)*a*F[i].z*.30/R.w;}}}      /* fiammelle */
if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)discard;vec4 o=texture2D(T,q);o.rgb=luce(o.rgb);
if(K.w>.5&&tipo<.5){float or=smoothstep(.10,.34,(o.r-o.b))*o.a;float x=(w.x*.8+w.y*.45)/900.-fract(t*.075)*3.2+1.;o.rgb+=or*o.rgb*exp(-x*x*90.)*1.5;}                    /* riflesso che passa sull'oro */
if(tipo>1.5)o.rgb*=1.+.16*sin(q.y*9.-t*1.2+q.x*4.)*vento;o.rgb*=sc;gl_FragColor=o;}`;
/* due programmi corti per ciò che non ha bisogno di quello grande: una figura senza luci né riflessi, e un alone. Sono quasi tutti i punti dello schermo */
const FS1=`precision mediump float;varying vec2 u;uniform sampler2D T;uniform float sc;void main(){gl_FragColor=texture2D(T,u)*vec4(sc,sc,sc,1.);}`,FS5=`precision mediump float;varying vec2 u;uniform vec4 K;uniform vec3 M;uniform float sc;void main(){vec2 d=u*2.-1.;float r=length(d);if(r>=1.)discard;float s=1.-r;gl_FragColor=vec4(M*(pow(s,2.2)*K.x*sc),0.);}`;
const sh=(k,s)=>{const x=g.createShader(k);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x},PRO=F=>{const P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,F));g.bindAttribLocation(P,0,'p');g.linkProgram(P);const u={P};for(const k of['R','V','P','Q','A','O','T','L','F','K','t','vento','tipo','forza','M','nl','sc'])u[k==='P'?'P_':k]=g.getUniformLocation(P,k);return u},GRANDE=PRO(FS),FIGURA=PRO(FS1),ALONE=PRO(FS5);let u=GRANDE;const usa=p=>{if(u!==p){u=p;g.useProgram(p.P)}};g.useProgram(GRANDE.P);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.enable(g.BLEND);
const TX={},carica=async()=>{await Promise.all(Object.entries(IMG).map(async([k,s])=>{const i=new Image;i.src=s;await i.decode();const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);TX[k]=x}))};
/* rumore liscio nel tempo: serve a vento e candele */
const r1=x=>{const s=Math.sin(x*127.1)*43758.5453;return s-Math.floor(s)},n1=x=>{const i=Math.floor(x),f=x-i,k=f*f*(3-2*f);return r1(i)*(1-k)+r1(i+1)*k};
const vento=t=>{const a=n1(t*.16+3),b=n1(t*.5+11);return Math.max(0,a-.34)*1.1*(.65+.7*b)},fiamma=(t,i)=>{const z=t*3.1+i*17.7;let v=1+(n1(z)-.5)*.42+(n1(z*3.3+5)-.5)*.26;if(n1(t*.37+i*3.1)>.86)v-=.35*n1(z*5);return Math.max(.35,v-.18*vento(t))};
const Pv=leggera?Math.min(14,S.polvere||0):S.polvere||0,pol=Array.from({length:Pv},(_,i)=>({x:r1(i+.1),y:r1(i+.7),z:.4+r1(i+.3)*1.2,f:r1(i+.9)*9}));let mx=0,my=0,tx=0,ty=0,W=0,H=0;
/* La trasformazione CSS del cielo non cambia la misura del suo contenitore.
   Cambiare width o height azzera il canvas anche assegnando lo stesso valore. */
let ultimoTempo=null,chiusa=false,kk=1;const mis=()=>{const b={width:box.clientWidth,height:box.clientHeight},d=Math.min(leggera&&!opz.nitido?1.5:Infinity,Math.min(devicePixelRatio||1,opz.nitido||2.2)*PASSO.k);kk=PASSO.k;W=Math.max(1,b.width);H=Math.max(1,b.height);const w=Math.max(1,Math.round(W*d)),h=Math.max(1,Math.round(H*d));
if(c.width===w&&c.height===h)return false;
if(c.width!==w)c.width=w;
if(c.height!==h)c.height=h;
g.viewport(0,0,w,h);return true};
const cam={k:1,x:S.w/2,y:S.h/2,acceso:1,alza:0,scuro:1};
/* il cielo costa: venti rumori per ogni punto. Si dipinge una volta sulla sua tela e poi, un decimo per quadro, la si rinnova: le nuvole si muovono lo stesso e il telefono non fatica */
const CI={},dipingi=(s,t)=>{let o=CI.o;const f=(leggera?1.5:2.5)*Math.min(1,PASSO.k+.2),w=Math.min(1024,Math.round(s.r[2]*f)),h=Math.min(1024,Math.round(s.r[3]*f));if(!o){o=CI.o={w,h,b:[0,1].map(()=>{const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);const q=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,q);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,x,0);return{x,q}}),i:0,n:0,t}}
 const N=10,pr=!o.pronto;if(o.n==0)o.t=t;g.bindFramebuffer(g.FRAMEBUFFER,o.b[1-o.i].q);g.viewport(0,0,o.w,o.h);g.disable(g.BLEND);g.bindTexture(g.TEXTURE_2D,null);if(!pr){g.enable(g.SCISSOR_TEST);g.scissor(0,Math.floor(o.h*o.n/N),o.w,Math.ceil(o.h/N)+1)}
 g.uniform4f(u.R,...s.r);g.uniform2f(u.P_,0,0);g.uniform2f(u.Q,0,0);g.uniform1f(u.A,0);g.uniform2f(u.O,s.r[0],s.r[1]+s.r[3]);g.uniform2f(u.V,1/s.r[2],-1/s.r[3]);g.uniform1f(u.t,o.t);g.uniform1f(u.tipo,3);g.uniform4f(u.K,...s.luna,s.scala||150);g.drawArrays(g.TRIANGLE_STRIP,0,4);
 g.disable(g.SCISSOR_TEST);g.enable(g.BLEND);g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,c.width,c.height);g.uniform1f(u.t,t);if(pr||++o.n>=N){o.i=1-o.i;o.n=0;o.pronto=1}return o.b[o.i].x};
const disegna=t=>{ultimoTempo=t;if(kk!==PASSO.k)mis();const m=S.margine||26,k=Math.max(W/(S.w-2*m),H/(S.h-2*m*.6)),vw=W/k,vh=H/k,ox=(S.w-vw)/2,oy=S.alto?m*.4:(S.h-vh)/2;mx+=(tx-mx)*.05;my+=(ty-my)*.05;const px=mx+Math.sin(t*.11)*.45,py=my*.6+Math.sin(t*.083+1)*.3,v=vento(t);
usa(GRANDE);g.uniform1f(u.t,t);g.uniform1f(u.vento,v);g.uniform1f(u.sc,cam.scuro);const cie=S.strati.find(s=>s.tipo=='cielo'),dip=cie&&cie.r[2]<1000?dipingi(cie,t):null;
const VI=[1,1,0,0],zoom=z=>{const e=Math.pow(cam.k,1+z*.22),q=Math.min(1,Math.max(0,(cam.k-1)/1.2)),c=q*q*(3-2*q),X=(cam.x-ox)*(1-c)+vw/2*c,Y=(cam.y-oy)*(1-c)+vh/2*c;VI[0]=e/vw;VI[1]=e/vh;let ax=cam.x-X/e,ay=cam.y-Y/e;if(cam.fisso){VI[2]=cam.x-cam.fisso[0]*vw/e;VI[3]=cam.y-cam.fisso[1]*vh/e;return}if(cam.k>1.02&&z<1){ax=Math.max(8,Math.min(S.w-8-vw/e,ax));ay=Math.max(4,Math.min(S.h-4-vh/e,ay))}VI[2]=ax;VI[3]=ay},giu=s=>s.ancora?oy+vh-S.h-cam.alza/k:0;
const LU=[],LA=new Float32Array(NL*4);let q=0;S.strati.forEach((s,si)=>{const dy=giu(s);if(s.candele){const a=pend(s,t,v),k_=Math.cos(a),j=Math.sin(a);s.candele.forEach((f,i)=>{const dx=f[0]-s.perno[0],dy_=f[1]-f[2]*.55-s.perno[1],X=s.perno[0]+dx*k_-dy_*j,Y=s.perno[1]+dx*j+dy_*k_,I=fiamma(t,q+i*1.7)*cam.acceso;LU.push([X,Y,I,f[2],si,1]);if(q<NL)LA.set([X,Y+dy,1+(I-1),f[3]||150],q++*4)})}
if(s.lume)s.lume.forEach((f,i)=>{const I=(1+(n1(t*2.3+i*9)-.5)*.10+(n1(t*9+i)-.5)*.05)*cam.acceso;LU.push([f[0],f[1],I,f[2],si,f[4]||1]);if(q<NL)LA.set([f[0],f[1]+dy,1+I*(f[5]||1.2),f[3]],q++*4)})});
g.uniform1f(u.nl,q);const luci=dy=>{if(!q)return;usa(GRANDE);const a=new Float32Array(LA);for(let i=0;i<NL;i++)a[i*4+1]-=dy;g.uniform4fv(u.L,a)};
let DY=0;const quad=(R,z,tipo,o={})=>{/* Non scartare gli oggetti su perno. Margine per gli arrotondamenti GPU. */
if(leggera&&!o.A){
 const x=R[0]+px*z*m*.9-VI[2],y=R[1]+py*z*m*.5+DY-VI[3];
 if(x+R[2]<-2||y+R[3]<-2||x>1/VI[0]+2||y>1/VI[1]+2)return
}
const nudo=tipo<.5&&!q&&!(o.K&&o.K[3]>.5);usa(tipo==5?ALONE:nudo||tipo==6?FIGURA:GRANDE);g.uniform2f(u.V,VI[0],VI[1]);g.uniform2f(u.O,VI[2],VI[3]);g.uniform4f(u.R,...R);g.uniform2f(u.P_,px*z*m*.9,py*z*m*.5+DY);g.uniform2f(u.Q,...(o.Q||[0,0]));g.uniform1f(u.A,o.A||0);g.uniform1f(u.sc,cam.scuro);if(u!==FIGURA){g.uniform4f(u.K,...(o.K||[0,0,0,0]));g.uniform3f(u.M,...(o.M||[0,0,0]))}if(u===GRANDE){g.uniform1f(u.tipo,tipo);g.uniform1f(u.forza,o.f??.7)}if(o.T)g.bindTexture(g.TEXTURE_2D,TX[o.T]);g.drawArrays(g.TRIANGLE_STRIP,0,4)};
g.clearColor(...(opz.alfa?[0,0,0,0]:[...(S.buio||[.03,.02,.06]),1]));g.clear(g.COLOR_BUFFER_BIT);
S.strati.forEach((s,si)=>{DY=giu(s);zoom(s.z);luci(DY);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);if(s.tipo=='cielo'){if(dip){g.bindTexture(g.TEXTURE_2D,dip);quad(s.r,s.z,6);return}quad(s.r,s.z,3,{K:[...s.luna,s.scala||150]});return}
if(s.candele){usa(GRANDE);const FF=new Float32Array(NL*4);s.candele.forEach((f,i)=>FF.set([f[0]-s.r[0],f[1]-s.r[1],f[2],0],i*4));g.uniform4fv(u.F,FF)}
quad(s.r,s.z,s.candele?1:s.tipo=='tenda'?2:0,{T:s.n,Q:s.perno,A:s.perno?pend(s,t,v):0,M:[s.lato||1,0,0],K:[0,0,0,s.riflesso?1:0],f:s.f??.7});
g.blendFunc(g.ONE,g.ONE);for(const[X,Y,I,z,,k2]of LU.filter(l=>l[4]==si)){const r=z*(3.4+.5*I);quad([X-r,Y-r,2*r,2*r],s.z,5,{K:[.34*I*I*k2,0,0,0],M:[1,.56,.20]});const r2=z*10;quad([X-r2,Y-r2,2*r2,2*r2],s.z,5,{K:[.085*I*k2,0,0,0],M:[1,.45,.16]})}
if(s.raggi)for(const[X,Y,r,k]of s.raggi)quad([X-r,Y-r,2*r,2*r],s.z,5,{K:[k*(.85+.15*Math.sin(t*.4)),0,0,0],M:[.42,.30,1]});
if(s.gemme)s.gemme.forEach(([X,Y,r,...co],i)=>{const a=Math.max(0,Math.sin(t*(.55+.13*i)+i*2.1))**9;if(a>.01)quad([X-r,Y-r,2*r,2*r],s.z,4,{K:[a*1.1,0,0,0],M:co})})});
DY=0;zoom(1);g.blendFunc(g.ONE,g.ONE);for(const p of pol){const X=((p.x+t*.006*p.z+.02*Math.sin(t*.3+p.f)+v*.02*p.z)%1)*S.w,Y=S.h*(1-((p.y+t*.008*p.z)%1)),a=(.5+.5*Math.sin(t*.9+p.f*3))*.55,r=4.4*p.z+1.6;quad([X-r,Y-r,2*r,2*r],1.2+p.z*.5,5,{K:[a,0,0,0],M:[1,.78,.45]})}},
pend=(s,t,v)=>(Math.sin(t*(s.passo||.9)+(s.fase||0))*.011+Math.sin(t*(s.passo||.9)*.53+2)*.006)*(1+v*2.6)*(s.ampio||1);
const mv=e=>{tx=(e.clientX/innerWidth*2-1)*-.8;ty=(e.clientY/innerHeight*2-1)*-.8},ro=new ResizeObserver(()=>{
 if(!chiusa&&mis()&&ultimoTempo!==null)disegna(ultimoTempo)
});
const via=()=>{chiusa=true;ro.disconnect();removeEventListener('pointermove',mv);g.getExtension('WEBGL_lose_context')?.loseContext();c.remove()};
return carica().then(()=>{mis();ro.observe(box);addEventListener('pointermove',mv,{passive:true});return{cam,via,disegna,dove:(x,y,z)=>{const m=S.margine||26,k=Math.max(W/(S.w-2*m),H/(S.h-2*m*.6)),vw=W/k,vh=H/k,e=Math.pow(cam.k,1+z*.22),ox=(S.w-vw)/2,oy=S.alto?m*.4:(S.h-vh)/2,q=Math.min(1,Math.max(0,(cam.k-1)/1.2)),c=q*q*(3-2*q),X=(cam.x-ox)*(1-c)+vw/2*c,Y=(cam.y-oy)*(1-c)+vh/2*c;let ax=cam.x-X/e,ay=cam.y-Y/e;if(cam.k>1.02){ax=Math.max(8,Math.min(S.w-8-vw/e,ax));ay=Math.max(4,Math.min(S.h-4-vh/e,ay))}return[(x-ax)*e/vw,(y-ay)*e/vh,e]}}})};
