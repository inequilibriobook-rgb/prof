/* LUCE: uno sfondo dipinto illuminato da luci vere che si muovono.
   LUCE(canvas, 'immagine', {buio, forza, fuga:[x,y]}) → {punta(luci), ferma()}
   luci = [[x, y, intensità], …] in punti dello schermo rispetto al canvas: le dà il lampadario a ogni quadro.
   rilievo: la mappa delle altezze dei fregi fatta da attrezzi/fregio.py (rosso e verde la direzione della faccia, blu l'oro): stelle, cordoni e foglie si accendono faccia per faccia e luccicano quando il lampadario dondola.
   Dove la mappa non c'è il rilievo si ricava dal dipinto: i bordi rivolti verso una fiamma si accendono, gli altri restano in ombra. fuga: il punto lontano della prospettiva, dove la luce del lampadario arriva appena; lì le vetrate brillano da sole. */
/* Sui dispositivi lenti gli archi si dipingono solo al caricamento
   e quando cambia il formato. La luce mobile è già sulla lampada. */
function archiLeggeri(c,src,buio,forza,taglio){
 const x=c.getContext('2d',{alpha:false}),i=new Image;
 let via=true,pronta=false,ultimoW=0,ultimoH=0;
 function disegna(){
  if(!via||!pronta)return;
  const w=c.offsetWidth,h=c.offsetHeight;if(!w||!h||w===ultimoW&&h===ultimoH)return;
  ultimoW=w;ultimoH=h;
  const d=Math.min(devicePixelRatio||1,1.25,1240/Math.max(w,h));
  c.width=Math.round(w*d);c.height=Math.round(h*d);
  const a=i.naturalWidth,b=i.naturalHeight,s=Math.max(w/a,h/b);
  x.setTransform(c.width/w,0,0,c.height/h,0,0);
  x.drawImage(i,(w-a*s)*taglio[0],(h-b*s)*taglio[1],a*s,b*s);
  const l=x.createRadialGradient(w/2,h*.24,0,w/2,h*.24,Math.max(w,h*.83));
  l.addColorStop(0,'rgba(255,191,85,'+Math.min(.22,.15*forza)+')');
  l.addColorStop(.38,'rgba(25,10,26,.05)');
  l.addColorStop(1,'rgba(8,3,14,'+Math.max(0,Math.min(.85,1-buio))+')');
  x.fillStyle=l;x.fillRect(0,0,w,h);
 }
 i.onload=()=>{pronta=true;disegna()};i.src=src;
 return{punta:disegna,ferma(){via=false;i.onload=null}};
}
const LUCE=(c,src,{buio=.5,forza=1,fuga=[.5,.62],taglio=[.5,0],rilievo=''}={})=>{
if(window.PROF_LENTO===1)return archiLeggeri(c,src,buio,forza,taglio);
const g=c.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!g)return null;let via=1,pronta=0,LL=[],AR=1;const NL=8;
const sh=(k,s)=>{const q=g.createShader(k);g.shaderSource(q,s);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(q));return q},P=g.createProgram();
g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 p;varying vec2 s;void main(){s=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}'));
g.attachShader(P,sh(g.FRAGMENT_SHADER,`precision highp float;varying vec2 s;uniform sampler2D T,M;uniform float Q;uniform vec4 R;uniform vec2 Z,E,F;uniform vec3 L[${NL}];uniform float B,K;
float l(vec2 q){return dot(texture2D(T,q).rgb,vec3(.4,.4,.2));}
void main(){vec2 q=R.xy+s*R.zw;vec3 o=texture2D(T,q).rgb;vec2 n=vec2(l(q+vec2(E.x,0.))-l(q-vec2(E.x,0.)),l(q+vec2(0.,E.y))-l(q-vec2(0.,E.y)));vec4 rv=texture2D(M,q);float o_=rv.b*Q;vec3 rn=vec3((rv.rg-.5)*2.,0.);float si=smoothstep(.06,.2,length(rn.xy)+o_)*Q;rn.z=sqrt(max(.04,1.-dot(rn.xy,rn.xy)));float br=0.;vec2 m=s*Z;                      /* m: punti dello schermo */
 float lon=mix(.22,1.,smoothstep(.04,.42,length((q-F)*vec2(.67,1.))));float a=0.;
 for(int i=0;i<${NL};i++){if(L[i].z<=0.)continue;vec2 d=L[i].xy-m;float r=length(d)/Z.x;vec2 u=d/max(length(d),1.);float ri=clamp(.55+dot(-n,u)*5.5,.12,1.9);vec3 ld=normalize(vec3(d,Z.x*.16));ri=mix(ri,clamp(dot(rn,ld)*1.5,.08,1.9),si);float f_=L[i].z/(1.+r*r*17.);a+=f_*ri;br+=f_*pow(max(dot(rn,normalize(ld+vec3(0.,0.,1.))),0.),28.)*o_;}
 a*=lon*K;br*=lon*K;vec3 w=vec3(1.,.80,.46);float ve=smoothstep(.15,.06,length((q-F)*vec2(.95,1.)));gl_FragColor=vec4(o*max(B,ve*1.12)+mix(o,vec3(l(q)),.42)*a*w*2.9+w*a*a*.010+vec3(1.,.86,.58)*br*.42,1.);}`));
g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);const l=g.getAttribLocation(P,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
const U={};for(const k of['R','Z','E','F','L','B','K','T','M','Q'])U[k]=g.getUniformLocation(P,k);const i=new Image;i.onload=()=>{const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,i);for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);AR=i.naturalWidth/i.naturalHeight;g.uniform2f(U.E,1.6/i.naturalWidth,1.6/i.naturalHeight);pronta=1;disegna();
 if(rilievo){const m=new Image;m.onload=()=>{if(!via)return;g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,m);for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);g.activeTexture(g.TEXTURE0);g.uniform1i(U.M,1);g.uniform1f(U.Q,1);disegna()};m.src=rilievo}};i.src=src;
const disegna=()=>{if(!pronta||!via||!c.offsetWidth)return;const W=c.offsetWidth,H=c.offsetHeight,d=Math.min(devicePixelRatio||1,2.5)*PASSO.k,w=Math.round(W*d),h=Math.round(H*d);if(c.width!=w||c.height!=h){c.width=w;c.height=h;g.viewport(0,0,w,h)}
 const a=W/H;let rw=1,rh=1;if(a<AR)rw=a/AR;else rh=AR/a;g.uniform4f(U.R,(1-rw)*taglio[0],(1-rh)*taglio[1],rw,rh);g.uniform2f(U.Z,W,H);g.uniform2f(U.F,...fuga);g.uniform1f(U.B,buio);g.uniform1f(U.K,forza);const A=new Float32Array(NL*3);LL.slice(0,NL).forEach((v,j)=>A.set(v,j*3));g.uniform3fv(U.L,A);g.drawArrays(g.TRIANGLE_STRIP,0,4)};
let alt=0;return{punta(L){LL=L;if(alt^=1)disegna()},ferma(){via=0;const e=g.getExtension('WEBGL_lose_context');e&&e.loseContext()}}};
