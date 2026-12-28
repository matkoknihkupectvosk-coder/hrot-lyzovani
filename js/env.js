// Prostředí: terén, obloha, mlha, stromy, skály
import * as THREE from 'three';
// telefon a tablet: dotykové ovládání a úspornější grafika (tu zapne i nízká kvalita po obnovení stránky)
export const TOUCH=/[?&]mobil/.test(location.search)||(matchMedia('(pointer:coarse)').matches&&navigator.maxTouchPoints>0),LITE=TOUCH||(()=>{try{return localStorage.hrot_q=='"low"'}catch{return false}})();
export const PW=1500,PH=2900,X0=-750,Z0=250,SZ=12288,CZ=-2400;
// rozměry obrazu: při „zvětšení“ na telefonu se celá hra otočí o 90°, aby lišty prohlížeče zabíraly kratší stranu
export const VP={w:innerWidth,h:innerHeight,rot:false,want:false};
export function viewport(){const a=innerWidth,b=innerHeight,r=VP.rot=VP.want&&b>a,B=document.body,S=document.documentElement.style;VP.w=r?b:a;VP.h=r?a:b;
  B.style.cssText=r?`position:fixed;left:0;top:0;width:${b}px;height:${a}px;transform-origin:0 0;transform:translateX(${a}px) rotate(90deg)`:'';
  S.setProperty('--vw',VP.w/100+'px');S.setProperty('--vh',VP.h/100+'px');for(const[c,v]of[['w700',VP.w<=700],['w820',VP.w<=820],['w560',VP.w<=560],['h860',VP.h<=860],['h520',VP.h<=520],['rot',r]])B.classList.toggle(c,v)}
export const vxy=e=>VP.rot?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const W={};           // sdílený svět
// osy, sklony a šířky sjezdovek jsou v jedné tabulce (pistes.bin), stejnou čte i terén na grafické kartě
export const NP=6,TBN=2801,tb=(i,s,k)=>{s=clamp(s,0,TBN-1.001);const j=s|0,o=(i*TBN+j)*3+k,T=W.pis;return T[o]+(T[o+3]-T[o])*(s-j)};
export const pc=(i,s)=>tb(i,s,0),pw=(i,s)=>tb(i,s,2),px=s=>pc(0,s),hw=s=>pw(0,s);
export const PIS=[{n:'Hrotová',c:'#e0261c',t:'Červená',d:'Rychlá, pět skoků'},{n:'Medvědí',c:'#1668e3',t:'Modrá',d:'Široká a pohodová'},{n:'Komín',c:'#15181d',t:'Černá',d:'Prudká, s boulemi'},{n:'Lavina',c:'#e8640c',t:'Závodní',d:'Sjezd nad 130 km/h'},{n:'Liščí stezka',c:'#2e8b3d',t:'Lesní',d:'Úzká a klikatá'},{n:'Vlnobití',c:'#8a35c9',t:'Snowpark',d:'Skoky, vlny, U-rampa'}];
export function near(x,z){const s=clamp(-z,0,2600);let b={a:1e9};for(let i=0;i<NP;i++){const c=pc(i,s);if(Math.abs(x-c)>300)continue;const sl=tb(i,s,1),lat=(x-pc(i,s))/Math.sqrt(1+sl*sl),w=pw(i,s),a=Math.abs(lat)-w;if(a<b.a)b={a,i,lat,w,s}}if(b.i==null){let q=1e9;for(let i=0;i<NP;i++){const d=Math.abs(x-pc(i,s));if(d<q){q=d;b={a:d-pw(i,s),i,lat:x-pc(i,s),w:pw(i,s),s}}}}return b}
export function height(x,z){let a=clamp(x-X0,0,PW-1.01),b=clamp(Z0-z,0,PH-1.01),i=a|0,j=b|0,u=a-i,v=b-j,P=W.play,k=j*PW+i;
  return (P[k]*(1-u)+P[k+1]*u)*(1-v)+(P[k+PW]*(1-u)+P[k+PW+1]*u)*v}
export function normal(x,z,e=1.2,o=V()){return o.set(height(x-e,z)-height(x+e,z),2*e,height(x,z-e)-height(x,z+e)).normalize()}
export const SUNC=[2.75,2.35,1.85],SKYC=[.30,.43,.68];

// ---------- atmosférická perspektiva společná pro všechny materiály ----------
export const fogU={uSun:{value:V()},uHaze:{value:1},uSC:{value:V(1,1,1)},uAC:{value:V(1,1,1)},uNt:{value:0},uGd:{value:0},uPc:{value:V(0,0,0)}};
const FOGFN=`uniform vec3 uSun,uSC,uAC;uniform float uHaze,uNt;varying vec3 vFR;
vec3 aerial(vec3 c,vec3 r){float d=length(r);vec3 v=r/max(d,.001);float hf=exp(-max(cameraPosition.y+r.y*.5-1450.,0.)/900.);
 float od=d*uHaze*hf;vec3 ext=exp(-od*vec3(.000050,.000078,.000125));float s=max(dot(v,uSun),0.);
 vec3 ins=vec3(.42,.62,.98)*.80*uAC+vec3(1.5,1.12,.72)*uSC*(pow(s,6.)*.55+pow(s,48.)*.5);
 ins=mix(ins,vec3(.86,.9,.97)*.95*uAC,clamp((uHaze-1.)/14.,0.,1.));return c*ext+ins*(1.-ext);}`;
THREE.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFR;\n#endif';
THREE.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFR=transpose(mat3(viewMatrix))*mvPosition.xyz;\n#endif';
THREE.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\n'+FOGFN+'\n#endif';
THREE.ShaderChunk.fog_fragment='#ifdef USE_FOG\ngl_FragColor.rgb=aerial(gl_FragColor.rgb,vFR);\n#endif';
const oldBC=THREE.Material.prototype.onBeforeCompile;
export function patch(m,fn,key){m.onBeforeCompile=s=>{Object.assign(s.uniforms,fogU);fn&&fn(s)};m.customProgramCacheKey=()=>key||'std';return m}
export const std=(o,fn,key)=>patch(new THREE.MeshStandardMaterial({envMap:W.env,envMapIntensity:.55,...o}),fn,key);

// ---------- šumové textury ----------
function noiseTex(n=512){const r=rng(7),L=[];for(let o=0;o<6;o++){const s=8<<o,a=new Float32Array(s*s);for(let i=0;i<a.length;i++)a[i]=r();L.push([s,a])}
  const h=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=0,am=.5;for(const[s,a]of L){const fx=x*s/n,fy=y*s/n,i=fx|0,j=fy|0;let u=fx-i,w=fy-j;u=u*u*(3-2*u);w=w*w*(3-2*w);
    const g=(p,q)=>a[(q%s)*s+p%s];v+=am*lerp(lerp(g(i,j),g(i+1,j),u),lerp(g(i,j+1),g(i+1,j+1),u),w);am*=.56}h[y*n+x]=v}
  const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x,dx=h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n],dy=h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x];
    d[k*4]=clamp(128+dx*900,0,255);d[k*4+1]=clamp(128+dy*900,0,255);d[k*4+2]=clamp(h[k]*230,0,255);d[k*4+3]=r()*255}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=LITE?2:8;t.needsUpdate=true;return t}

// výšky v úsporném balení: v každém řádku první hodnota a pak rozdíly (po 2 mm, změny rozdílů v jednom bajtu)
function unpack(b){const f=new Int32Array(b,0,PH),d=new Int8Array(b,PH*4,PW*PH),x=new Int16Array(b.slice(PH*4+PW*PH)),o=new Float32Array(PW*PH);let k=0,e=0;for(let j=0;j<PH;j++){let q=f[j],v=0;for(let i=0;i<PW;i++,k++){v+=d[k]==-128?x[e++]:d[k];q+=v;o[k]=q/500}}return o}
function bytes(t){if(Uint8Array.fromBase64)return Uint8Array.fromBase64(t).buffer;const s=atob(t),n=s.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=s.charCodeAt(i);return a.buffer}
export async function load(onp){
  const files=['pistes.bin','play.bin','far.bin','trees.bin','path.json',LITE?'skier_lo.bin':'skier.bin','skier_lo.bin','skier_xs.bin','divak.bin','divak2.bin','skier.json'];let done=0,by=0,top=0;const tot=files.length+2,SUM=LITE?7.8e6:14.6e6,show=()=>onp(top=Math.max(top,.45*done/tot+.55*Math.min(1,by/SUM))),tick=x=>{done++;show();return x};
  // průběžné stahování, aby se ukazatel hýbal i na pomalém internetu
  const text=async r=>{if(!r.body?.getReader)return r.text();const R=r.body.getReader(),D=new TextDecoder();let s='';for(;;){const{done:e,value:v}=await R.read();if(e)return s+D.decode();by+=v.length;s+=D.decode(v,{stream:true});show()}};
  // iCloud může soubor na ploše chvíli stahovat, proto se načítání opakuje
  const again=async(f,n=12)=>{for(let i=0;;i++)try{return await f()}catch(e){if(i>=n)throw e;await new Promise(r=>setTimeout(r,400+i*250))}};
  const get=f=>again(()=>fetch('./'+(f.endsWith('.bin')?'data/'+f.slice(0,-3)+'txt':f)+'?v=16').then(async r=>{if(!r.ok)throw Error(f);return f.endsWith('json')?r.json():bytes((await text(r)).trim())})).then(tick);
  const tl=new THREE.TextureLoader(),tex=f=>again(()=>new Promise((a,b)=>tl.load('./'+f+'?v=16',a,0,()=>b(Error(f))))).then(tick);
  const [pis,play,far,trees,path,sk,skl,skx,skc,skd,skj,fj,lm]=await Promise.all([...files.map(get),tex(LITE?'far_m.jpg':'far.jpg'),tex('light.png')]);
  Object.assign(W,{pis:new Float32Array(pis),play:unpack(play),far:new Uint16Array(far),trees:new Float32Array(trees),path,sk,skl,skx,skc,skd,J:skj.J,fj,lm,sun:V(...path.sun),noise:noiseTex()});
  fogU.uSun.value.copy(W.sun)}

// ---------- obloha ----------
export function sky(scene,renderer){
  const mat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...fogU,uN:{value:W.noise},uT:{value:0}},
   vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
   fragmentShader:`varying vec3 d;uniform vec3 uSun,uSC,uAC;uniform float uHaze,uT,uNt,uGd;uniform sampler2D uN;float hs(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
   void main(){vec3 v=normalize(d);float h=max(v.y,0.);float s=max(dot(v,uSun),0.);
    vec3 c=mix(vec3(.62,.80,1.02)*.92,vec3(.10,.235,.56),pow(clamp(h*1.5,0.,1.),.52))*uAC;
    c+=uGd*vec3(1.5,.52,.14)*exp(-h*5.5)*(.25+.75*pow(max(dot(normalize(v.xz),normalize(uSun.xz)),0.),2.))+uGd*vec3(.55,.18,.30)*exp(-h*3.)*.45;
    if(uNt>.5){vec3 q=v*170.,i=floor(q);float r=hs(i);vec3 o=fract(q)-.5;c+=step(.985,r)*smoothstep(.32,.0,length(o))*vec3(.8,.9,1.1)*(.4+2.*hs(i+3.))*(.8+.2*sin(uT*3.+r*900.))*smoothstep(.0,.18,v.y);c+=vec3(.95,.97,1.)*smoothstep(.99958,.99966,s)*1.5+vec3(.10,.14,.22)*pow(s,60.);}
    c+=uSC*vec3(1.3,.92,.55)*(pow(s,5.)*.20*(1.-h)+pow(s,40.)*.30+pow(s,350.)*1.1);c+=(1.-uNt)*uSC*vec3(1.,.93,.82)*smoothstep(.99985,.99994,s)*50.;
    vec2 p=v.xz/(v.y+.18);vec2 q=p*vec2(.10,.24)+uT*.0006;vec2 w=texture2D(uN,q*.6).xy-.5;
    float n=texture2D(uN,q+w*.35).b*.62+texture2D(uN,q*3.1+w*.5).b*.3+texture2D(uN,q*9.).b*.12;
    float ci=smoothstep(.50,.80,n)*smoothstep(.02,.22,v.y)*.75;c=mix(c,vec3(1.18,1.13,1.08)*mix(uAC,uSC,.45)+uSC*vec3(1.,.7,.4)*pow(s,8.)*.7,ci*(1.-.6*uNt));
    float o=clamp((uHaze-1.)/14.,0.,1.);c=mix(c,mix(vec3(.82,.86,.93),vec3(.6,.66,.76),h)*.95*uAC,o*.96);
    gl_FragColor=vec4(c,1.);}`});
  const m=new THREE.Mesh(new THREE.SphereGeometry(1,48,32),mat);m.frustumCulled=false;m.renderOrder=9;scene.add(m);W.skyMat=mat;
  // odrazová mapa: obloha nad sněhem
  const es=new THREE.Scene(),m2=new THREE.Mesh(new THREE.SphereGeometry(50,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:mat.uniforms,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:mat.fragmentShader.replace('*50.','*12.').replace('gl_FragColor=vec4(c,1.)','c=mix(vec3(.80,.86,.98)*.95,c,smoothstep(-.05,.03,v.y));gl_FragColor=vec4(c,1.)')}));
  es.add(m2);const pm=new THREE.PMREMGenerator(renderer);W.env=pm.fromScene(es,.02).texture;
  const L=new THREE.DirectionalLight(new THREE.Color(...SUNC),Math.PI);L.castShadow=true;L.shadow.mapSize.set(LITE?1024:2048,LITE?1024:2048);const c=L.shadow.camera;c.left=c.bottom=LITE?-36:-52;c.right=c.top=LITE?36:52;c.near=10;c.far=420;L.shadow.bias=-.00009;L.shadow.normalBias=.035;scene.add(L,L.target);
  const H=new THREE.HemisphereLight(new THREE.Color(...SKYC),new THREE.Color(.40,.42,.48),Math.PI);scene.add(H);W.sunL=L;W.hemi=H;
  scene.fog=new THREE.Fog(0xffffff,1,1e5)}

// ---------- terén ----------
export function terrain(scene){
  const P=W.play,ht=new THREE.DataTexture(P,PW,PH,THREE.RedFormat,THREE.FloatType);ht.needsUpdate=true;
  const nd=new Uint16Array(PW*PH*4),hf=THREE.DataUtils.toHalfFloat;
  for(let j=0;j<PH;j++)for(let i=0;i<PW;i++){const k=j*PW+i,a=P[j*PW+Math.max(i-1,0)],b=P[j*PW+Math.min(i+1,PW-1)],c=P[Math.max(j-1,0)*PW+i],d=P[Math.min(j+1,PH-1)*PW+i];
    nd[k*4]=hf((a-b)/2);nd[k*4+1]=hf((d-c)/2);nd[k*4+2]=hf(a+b+c+d-4*P[k]);nd[k*4+3]=15360}
  const nt=new THREE.DataTexture(nd,PW,PH,THREE.RGBAFormat,THREE.HalfFloatType);nt.magFilter=THREE.LinearFilter;nt.minFilter=THREE.LinearMipmapLinearFilter;nt.generateMipmaps=true;nt.anisotropy=LITE?2:8;nt.needsUpdate=true;
  W.lm.flipY=false;W.lm.anisotropy=LITE?2:8;W.lm.needsUpdate=true;
  const pd=new Float32Array(TBN*NP*4);for(let i=0;i<TBN*NP;i++){pd[i*4]=W.pis[i*3];pd[i*4+1]=W.pis[i*3+1];pd[i*4+2]=W.pis[i*3+2]}const pit=new THREE.DataTexture(pd,TBN,NP,THREE.RGBAFormat,THREE.FloatType);pit.needsUpdate=true;
  const U={uPi:{value:pit},uH:{value:ht},uNr:{value:nt},uL:{value:W.lm},uN:{value:W.noise},uTm:{value:0}};W.terU=U;
  U.uTr={value:null};U.uQ={value:1};U.uCt={value:V()};const mkMat=PT=>patch(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.72,metalness:0}),s=>{Object.assign(s.uniforms,U);const DF=(PT?'#define PATCH\n':'')+'uniform sampler2D uTr;uniform vec3 uPc;\n';s.vertexShader=DF+s.vertexShader;s.fragmentShader=DF+s.fragmentShader;
   s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
    uniform highp sampler2D uH;varying vec3 vW;
    float hh(ivec2 p){return texelFetch(uH,clamp(p,ivec2(0),ivec2(${PW-1},${PH-1})),0).r;}
    float hgt(vec2 w){vec2 g=vec2(w.x-(${X0}.),${Z0}.-w.y);vec2 f=fract(g);ivec2 i=ivec2(floor(g));return mix(mix(hh(i),hh(i+ivec2(1,0)),f.x),mix(hh(i+ivec2(0,1)),hh(i+ivec2(1,1)),f.x),f.y);}`)
    .replace('#include <begin_vertex>',`vec3 transformed=position;{vec2 w=(instanceMatrix*vec4(position,1.)).xz;transformed.y=hgt(w)+position.y;
#ifdef PATCH
 vec4 tq=texture2D(uTr,(w-uPc.xy)/(2.*uPc.z)+.5);transformed.y+=tq.g-tq.r;
#else
 if(uPc.z>0.&&max(abs(w.x-uPc.x),abs(w.y-uPc.y))<uPc.z-1.3)transformed.y-=1.6;
#endif
 vW=vec3(w.x,transformed.y,w.y);}`);
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    uniform sampler2D uNr,uL,uN;varying vec3 vW;float gSun=1.;float gRs=1.;float gIn=0.;float mSh=1.;uniform vec3 uCt;uniform float uQ;uniform float uTm;float gMask;vec3 gN;float gAO;float gBk;
    uniform highp sampler2D uPi;vec3 pt(int i,float s){s=clamp(s,0.,2799.);int k=int(s);return mix(texelFetch(uPi,ivec2(k,i),0).xyz,texelFetch(uPi,ivec2(k+1,i),0).xyz,s-float(k));}
    float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
    float mh(vec2 p,float k){return texture2D(uN,p*.17).b*.34*k+texture2D(uN,p*.9+.3).b*.075*(.45+.55*k);}
    float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}`)
   .replace('#include <normal_fragment_begin>',`

    vec2 tuv=vec2((vW.x-(${X0}.)+.5)/${PW}.,(${Z0}.-vW.z+.5)/${PH}.);vec4 nr=texture2D(uNr,tuv);vec3 lm=texture2D(uL,tuv).rgb;gMask=lm.b;gAO=lm.g;gBk=lm.r;
    float dist=length(vW-cameraPosition);vec2 sl=nr.xy;
    float S=-vW.z;float dcx=0.,lat=1e5,bA=1e5,wd=20.;int pid=0;for(int i=0;i<6;i++){float c0=texelFetch(uPi,ivec2(int(clamp(S,0.,2800.)),i),0).x;if(abs(vW.x-c0)>190.)continue;vec3 q=pt(i,S);float l=(vW.x-q.x)/sqrt(1.+q.y*q.y),a=abs(l)-q.z;if(a<bA){bA=a;lat=l;dcx=q.y;pid=i;wd=q.z;}}if(bA>9e4){lat=1e3;}vec2 along=normalize(vec2(dcx,-1.)),acr=vec2(-along.y,along.x);
    vec4 n1=texture2D(uN,vW.xz*.021),n2=texture2D(uN,vW.xz*.17),n3=texture2D(uN,vW.xz*1.3);
    // prašan mimo trať
    vec2 wq=vec2(vW.x*.82+vW.z*.57,vW.z*.82-vW.x*.57);vec4 sa=texture2D(uN,wq*vec2(.24,.045)+n1.xy*.35);
    float wind=smoothstep(.44,.62,n1.b);
    vec2 pw=(n1.xy-.5)*.85+(n2.xy-.5)*.42*smoothstep(170.,40.,dist)+(n3.xy-.5)*.26*smoothstep(28.,4.,dist)+vec2(.82,.57)*(sa.x-.5)*.95*wind*smoothstep(150.,30.,dist);
    // upravená trať: manšestr od rolby, přejezdy, rozježděná místa
    float fade=smoothstep(.040,.012,max(fwidth(lat),1e-5));float wear=smoothstep(.42,.60,texture2D(uN,vec2(lat*.030,S*.0045)).b+.10*(n2.b-.5));
    float cord=sin(lat*62.8318/.95+n1.b*2.);vec2 gr=acr*cos(lat*62.8318/.95+n1.b*2.)*.26*fade*(1.-wear*.8);
    float pass=abs(fract(lat/5.2+.02*n1.b)-.5);gr+=acr*.16*smoothstep(.485,.5,pass)*sign(fract(lat/5.2)-.5);
    vec4 tr=texture2D(uN,vec2(lat*.42,S*.018)),tr2=texture2D(uN,vec2(lat*1.9+S*.05,S*.05));
    gr+=(acr*(tr.x-.5)*.42+acr*(tr2.x-.5)*.30*smoothstep(60.,15.,dist))*(.25+wear)*smoothstep(260.,60.,dist)+(n2.xy-.5)*.10+(n3.xy-.5)*.07*smoothstep(16.,3.,dist);
    // hrudky odhrnutého sněhu
    vec4 cl=texture2D(uN,vW.xz*.62+n1.xy);float clump=smoothstep(.60,.74,cl.b)*wear*smoothstep(70.,18.,dist);gr+=(cl.xy-.5)*.75*clump;
    sl+=mix(pw*1.12,gr,gMask);
    // mikrostíny: krátký pochod k nízkému slunci po výšce sněhu
    if(dist<40.*uQ&&uNt<.5){vec2 sd=normalize(uSun.xz);float k=mix(1.,.16+.5*clump,gMask),h0=mh(vW.xz,k),o=0.;float tl=.40;
      for(int i=0;i<4;i++){float t=.020*pow(2.4,float(i))*(1.+.2*h13(floor(vW*300.)));o=max(o,(mh(vW.xz+sd*t,k)-h0-t*tl)/(t*.30+.006));}
      float c0=sin(lat*62.8318/.95+n1.b*2.),c1=sin((lat+dot(sd,acr)*.030)*62.8318/.95+n1.b*2.);o=max(o,(c1-c0-.75)*.55*fade*(1.-wear)*gMask);
      mSh=1.-.80*clamp(o,0.,1.)*smoothstep(40.*uQ,12.*uQ,dist);}
    // staré vykrojené stopy lyžařů na trati i volné stopy v prašanu
    float cav=0.;if(dist<270.*uQ&&bA<45.){float fwl=max(length(fwidth(vW.xz)),1e-4);for(int i=0;i<9;i++){float fi=float(i)+float(pid)*20.;float h1=h11(fi+1.3),h2=h11(fi*3.7+2.1),h3=h11(fi*7.1+.7);bool on=i<6;
      float A=on?1.6+h1*wd*.32:3.+h1*5.,lam=on?9.+h2*11.:7.+h2*5.,off=on?(h3-.5)*wd*1.35:(i==7?-1.:1.)*(wd+9.+h3*24.);float ph=S/lam+h1*40.+1.3*sin(S/170.+h2*9.);
      float c=off+A*sin(ph),slp=A*cos(ph)/lam,dd=(lat-c)/sqrt(1.+slp*slp);if(abs(dd)>.8+fwl*2.)continue;float tw=(on?.035+.10*pow(abs(sin(ph)),2.):.085)+fwl*.8;float e=abs(dd)-.17;float g=exp(-e*e/(tw*tw));
      float pres=on?smoothstep(.38,.5,textureLod(uN,vec2(S*.0011+h1*7.,h2*9.),0.).b)*gMask:(1.-gMask);float am=pres*min(1.,.05/tw+.12)*smoothstep(270.*uQ,90.*uQ,dist);
      sl+=acr*sign(dd)*(-2.*e/tw)*g*(on?.34:.62)*am;cav+=g*am*(on?.10:.20);}}
    cav=min(cav,.3);
    #ifdef PATCH
    {vec2 pu=(vW.xz-uPc.xy)/(2.*uPc.z)+.5;float px=1.6/1024.,wl=2.*uPc.z;
     #define TH(o) (dot(texture2D(uTr,pu+(o)).rg,vec2(-1.,1.)))
     float h0=TH(vec2(0.));vec2 gd=vec2(TH(vec2(px,0.))-TH(vec2(-px,0.)),TH(vec2(0.,px))-TH(vec2(0.,-px)))/(2.*px*wl);sl-=clamp(gd,-1.6,1.6);vec4 tq=texture2D(uTr,pu);gIn=smoothstep(.002,.02,tq.r+tq.g);
     sl+=(n3.xy-.5)*.55*gIn+(texture2D(uN,vW.xz*4.).xy-.5)*.35*gIn;cav+=clamp(tq.r*1.7,0.,.20);
     vec2 sd=normalize(uSun.xz)/wl;float oc=0.;for(int i=1;i<5;i++){float t=.035*float(i*i)*.55;oc=max(oc,(TH(sd*t)-h0-t*.5)/(.012+t*.12));}mSh*=1.-.85*clamp(oc,0.,1.);}
    #endif
    gN=normalize(vec3(sl.x,1.,sl.y));vec3 normal=normalize((viewMatrix*vec4(gN,0.)).xyz);vec3 nonPerturbedNormal=normal;float faceDirection=1.;
    diffuseColor.rgb*=mix(1.,.95+.05*cord,gMask*fade)*(1.-.04*wear*gMask)*(.92+.15*n1.b)*(1.-cav)*(1.-.10*(1.-smoothstep(.35,.55,n3.b))*smoothstep(22.,5.,dist))*(1.+.06*clump);if(pid==3){float dl=abs(abs(lat)-(wd-2.2)),fw=fwidth(lat);float bl=(1.-smoothstep(.07,.07+max(fw,.05),dl))*min(1.,.25/max(fw,.01))*step(30.,S)*step(S,2392.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.16,.62),bl*(.62+.3*n2.b));}diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.90,.96,1.05),.5*(1.-wear)*gMask);`)
   .replace('#include <normal_fragment_maps>','')
   .replace('vec4 diffuseColor = vec4( diffuse, opacity );',`vec4 diffuseColor=vec4(.90,.94,.985,1.);`)
   .replace('#include <roughnessmap_fragment>',`float roughnessFactor=.68;`)
   .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\(([^;]*)\) : 1\.0;/,(m,a)=>
     `{float rs=(directLight.visible&&receiveShadow)?getShadow(${a}):1.;vec3 sc=abs(vDirectionalShadowCoord[i].xyz/vDirectionalShadowCoord[i].w-.5);float k=smoothstep(.42,.49,max(sc.x,sc.y));gSun=mix(rs,gBk,k);gRs=mix(rs,1.,k);directLight.color*=(1.-uNt)*gSun*mix(vec3(mSh),vec3(1.),vec3(.0,.10,.22));}`))
   .replace('#include <lights_fragment_maps>','irradiance*=mix(gAO*gAO,1.,.12);')
   .replace('#include <opaque_fragment>',`
    {vec3 o0=outgoingLight;vec3 Vd=normalize(cameraPosition-vW);vec3 Hv=normalize(Vd+uSun);float sN=max(dot(gN,uSun),0.);
     // rozptyl světla ve sněhu
     float wrap=max((dot(gN,uSun)+.35)/1.35,0.)-sN;outgoingLight+=vec3(.08,.19,.40)*wrap*gSun*1.35;
     outgoingLight+=vec3(1.3,1.05,.8)*pow(max(dot(-Vd,uSun),0.),8.)*sN*gSun*.35;
     // jiskření krystalků
     float g=0.;if(dist<32.*uQ&&gSun>.02&&uNt<.5)for(int k=0;k<2;k++){float sc=(k==0?190.:70.);float dm=(k==0?7.:32.);vec3 c=floor(vW*sc);float r=h13(c),r2=h13(c+17.);vec3 rn=normalize(gN+(vec3(r,h13(c+5.),r2)-.5)*1.5);
       g+=pow(max(dot(rn,Hv),0.),420.)*step(.80,h13(c+3.))*smoothstep(dm,dm*.25,dist)*(k==0?20.:12.)*(k==0?1.:smoothstep(3.,8.,dist));}
     outgoingLight+=mix(vec3(1.),.35+1.3*vec3(h13(floor(vW*70.)),h13(floor(vW*70.)+9.),h13(floor(vW*70.)+21.)),.55)*min(g*1.5,16.)*smoothstep(.25,.85,gSun);outgoingLight+=vec3(1.5,1.25,.95)*pow(max(dot(gN,Hv),0.),60.)*.30*gSun;outgoingLight=o0+(outgoingLight-o0)*uSC;}
    // odlesk oblohy, měkké přisvícení stínů od okolního sněhu a vítr nesoucí poprašek
    {vec3 Vd=normalize(cameraPosition-vW);float fr=pow(1.-max(dot(gN,Vd),0.),5.);outgoingLight+=uAC*vec3(.42,.60,.92)*fr*.22*gAO;outgoingLight+=uAC*vec3(.16,.13,.10)*(1.-gSun)*gAO*.55;
     // reflektory podél tratí
     if(uNt>.5){vec3 LL=vec3(0.);float gl=0.;float k0=floor(S/60.);for(int j=-1;j<2;j++){float ki=k0+float(j),ls=ki*60.+30.;if(ls<20.||ls>2400.)continue;float sd=mod(ki,2.)*2.-1.;float dl=sd*(pt(pid,ls).z+2.2)-lat;vec3 lv=vec3(0.,8.4,0.)+vec3(along.x,0.,along.y)*(ls-S)+vec3(acr.x,0.,acr.y)*dl;float d2=dot(lv,lv);vec3 ln=lv/sqrt(d2);float at=1000.*clamp(pow(wd/27.,1.8),.09,1.)/(d2+300.)*smoothstep(4200.,1500.,d2);
        LL+=vec3(1.,.89,.70)*at*max((dot(gN,ln)+.45)/1.45,0.);gl+=at*pow(max(dot(gN,normalize(ln+Vd)),0.),70.);}
       float nr=smoothstep(26.,12.,length(vW.xz-uCt.xz));outgoingLight+=diffuseColor.rgb*LL*mix(1.,gRs,.8*nr)*mix(1.,mSh,.5)+vec3(1.,.92,.78)*gl*.25*mix(1.,gRs,nr);}
     vec2 wd=vec2(.82,.57);vec2 q=vec2(dot(vW.xz,wd),dot(vW.xz,vec2(-wd.y,wd.x)));float dr=texture2D(uN,vec2(q.x*.018-uTm*.105,q.y*.11)+texture2D(uN,q*.02-uTm*.01).xy*.10).b*texture2D(uN,vec2(q.x*.05-uTm*.21,q.y*.32)).b;
     dr=smoothstep(.27,.50,dr)*smoothstep(3.,14.,length(vW-cameraPosition))*smoothstep(260.,60.,length(vW-cameraPosition));outgoingLight=mix(outgoingLight,vec3(1.62,1.52,1.42)*mix(uAC,uSC,gSun)*(.30+.70*gSun)+vec3(.0,.04,.12)*uAC,dr*.22);}
    #include <opaque_fragment>`)},PT?'terrainP':'terrain');const mat=mkMat(0);
  // instancované dlaždice se stupni detailu
  const C=50,mk=(n,C=50)=>{const g=new THREE.BufferGeometry(),p=[],ix=[],m=n+3;for(let j=0;j<m;j++)for(let i=0;i<m;i++){const e=i==0||j==0||i==m-1||j==m-1;p.push(clamp(i-1,0,n)*C/n,e?-2.5:0,-clamp(j-1,0,n)*C/n)}
    for(let j=0;j<m-1;j++)for(let i=0;i<m-1;i++){const a=j*m+i;ix.push(a,a+1,a+m,a+1,a+m+1,a+m)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3==1?1:0),3));g.setIndex(ix);return g};
  const lods=[100,50,25,LITE?6:10].map(n=>{const m=new THREE.InstancedMesh(mk(n),mat,1800);m.frustumCulled=false;m.receiveShadow=true;m.count=0;scene.add(m);return m});
  const cs=[];for(let j=0;j<PH/C;j++)for(let i=0;i<PW/C;i++){const x=X0+i*C,z=Z0-j*C;let a=1e9,b=-1e9;for(let v=0;v<=5;v++)for(let u=0;u<=5;u++){const h=height(x+u*10,z-v*10);a=Math.min(a,h);b=Math.max(b,h)}cs.push({x,z,b:new THREE.Box3(V(x,a-4,z-C),V(x+C,b+3,z))})}
  const M=new THREE.Matrix4(),F=new THREE.Frustum(),PV=new THREE.Matrix4();
  W.updTerrain=cam=>{PV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);F.setFromProjectionMatrix(PV);const n=[0,0,0,0];
    for(const c of cs){if(!F.intersectsBox(c.b))continue;const d=c.b.distanceToPoint(cam.position),l=LITE?(d<40?1:d<190?2:3):d<130?1:d<420?2:3;M.makeTranslation(c.x,0,c.z);lods[l].setMatrixAt(n[l]++,M)}
    lods.forEach((m,i)=>{m.count=n[i];m.instanceMatrix.needsUpdate=true})};
  // jemná plocha kolem lyžaře, do které se stopy opravdu vyryjí
  {const H2=13,rt=new THREE.WebGLRenderTarget(1024,1024,{type:THREE.HalfFloatType,magFilter:THREE.LinearFilter,minFilter:THREE.LinearFilter,depthBuffer:false});U.uTr.value=rt.texture;W.trScene=new THREE.Scene();const oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),pm=new THREE.InstancedMesh(mk(LITE?128:192,H2*2),Object.assign(mkMat(1),{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),1);pm.frustumCulled=false;pm.receiveShadow=true;scene.add(pm);const c0=new THREE.Color();
   W.updPatch=(R,p,on)=>{pm.visible=on;const c=fogU.uPc.value;if(!on||Math.abs(p.x)>PW/2-25){pm.visible=false;c.z=0;return}c.set(Math.round(p.x*2)/2,Math.round(p.z*2)/2,H2);U.uCt.value.copy(p);pm.setMatrixAt(0,new THREE.Matrix4().makeTranslation(c.x-H2,0,c.y+H2));pm.instanceMatrix.needsUpdate=true;
     R.getClearColor(c0);const a=R.getClearAlpha();R.setClearColor(0,0);R.setRenderTarget(rt);R.clear();R.render(W.trScene,oc);R.setRenderTarget(null);R.setClearColor(c0,a)}}
  // vzdálené hory
  const st=LITE?2:1,n=512/st,g=new THREE.PlaneGeometry(SZ,SZ,n,n).rotateX(-Math.PI/2),q=g.attributes.position;
  for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i)+CZ;let y=1000+W.far[((i/(n+1)|0)*513+i%(n+1))*st]/20;if(x>X0+20&&x<X0+PW-20&&z<Z0-20&&z>Z0-PH+20)y-=12;q.setXYZ(i,x,y,z)}
  g.computeBoundingSphere();W.fj.flipY=false;W.fj.anisotropy=LITE?2:16;W.fj.wrapS=W.fj.wrapT=THREE.ClampToEdgeWrapping;W.fj.needsUpdate=true;
  const fm=new THREE.ShaderMaterial({fog:false,uniforms:{...fogU,uF:{value:W.fj},uN:{value:W.noise}},vertexShader:`varying vec3 vW,vFR;void main(){vW=position;vec4 m=viewMatrix*vec4(position,1.);vFR=position-cameraPosition;gl_Position=projectionMatrix*m;}`,
   fragmentShader:FOGFN+`varying vec3 vW;uniform sampler2D uF,uN;void main(){if(vW.x>${X0+6}.&&vW.x<${X0+PW-8}.&&vW.z<${Z0-6}.&&vW.z>${Z0-PH+8}.)discard;
    vec3 c=texture2D(uF,vec2(vW.x/${SZ}.+.5,(vW.z-(${CZ}.))/${SZ}.+.5)).rgb;c=c*c*3.2;float n=texture2D(uN,vW.xz*.012+vW.y*.01).b+texture2D(uN,vW.xz*.05).b;c*=.72+.28*n;c*=mix(uAC,uSC,smoothstep(.22,1.0,max(c.r,c.b)));
    float o=clamp((uHaze-1.)/14.,0.,1.);c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.72,.76,.82),o*.7);
    gl_FragColor=vec4(aerial(c,vFR),1.);}`});
  const f=new THREE.Mesh(g,fm);f.frustumCulled=false;f.renderOrder=8;scene.add(f)}

// ---------- smrky ----------
function boughTex(snow){const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),r=rng(snow?5:4);
  g.fillStyle='rgba(38,50,38,0)';g.clearRect(0,0,1024,512);g.lineCap='round';
  const needles=(x0,y0,x1,y1,len)=>{const L=Math.hypot(x1-x0,y1-y0),a=Math.atan2(y1-y0,x1-x0),n=L/1.7|0;
    for(let i=0;i<n;i++){const t=i/n,x=lerp(x0,x1,t),y=lerp(y0,y1,t),l=len*(1-.45*t)*(.75+.5*r()),v=r();
      for(const s of[-1,1]){const b=a+s*(.55+.45*r());g.strokeStyle=`hsl(${108+v*38},${20+16*r()}%,${9+15*v+6*t}%)`;g.lineWidth=1.5+r()*.9;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(b)*l,y+Math.sin(b)*l);g.stroke()}}};
  const tw=[];for(let i=0;i<30;i++){const t=.03+i/31*.95,x=1010*t,w=(1-Math.pow(t,1.7))*.96+.05;for(const s of[-1,1]){const a=s*(.80+.22*r()-.25*t),l=Math.min(235*w*(.72+.4*r()),245);tw.push([x,256,x+Math.cos(a)*l,256+Math.sin(a)*l,l])}}
  for(const[x,y,X,Y,l]of tw){g.strokeStyle='#33261b';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();const a=Math.atan2(Y-y,X-x);
    for(let k=.22;k<.95;k+=.13)for(const s of[-1,1]){const q=l*.30*(1.1-k),b=a+s*.75,mx=lerp(x,X,k),my=lerp(y,Y,k);needles(mx,my,mx+Math.cos(b)*q,my+Math.sin(b)*q,11)}needles(x,y,X,Y,14)}
  g.strokeStyle='#2c2018';g.lineWidth=6;g.beginPath();g.moveTo(0,256);g.lineTo(1000,256);g.stroke();needles(60,256,1020,256,15);
  if(snow){const blob=(x,y,q)=>{const v=r();g.fillStyle=`rgba(${226+v*22|0},${234+v*16|0},${246+v*8|0},.95)`;g.beginPath();for(let k=0;k<9;k++){const a=k/9*6.283,m=q*(.72+.5*r());g[k?'lineTo':'moveTo'](x+Math.cos(a)*m,y+Math.sin(a)*m*.85)}g.fill()};
    for(const[x,y,X,Y,l]of tw){if(r()<.10)continue;for(let k=.04;k<.93;k+=.028){if(r()<.13)continue;blob(lerp(x,X,k)+(r()-.5)*9,lerp(y,Y,k)+(r()-.5)*9,(17-9*k)*(.6+.75*r()))}}for(let x=0;x<985;x+=9)blob(x,256+(r()-.5)*12,21*(1.15-x/1100)*(.7+.6*r()))}
  // rozlití barvy do průhledných okrajů proti světlým lemům
  const im=g.getImageData(0,0,1024,512),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=snow?120:34;d[i+1]=snow?130:44;d[i+2]=snow?135:34;d[i+3]=0}
  const t=new THREE.DataTexture(new Uint8Array(d.buffer),1024,512);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=LITE?2:8;t.needsUpdate=true;return t}
function spruce(seed,H,R,dens){const r=rng(seed),p=[],n=[],u=[],c=[],ix=[];
  const quad=(o,dir,side,up,len,wid,sn,ao,droop,fold)=>{const b=p.length/3,sg=wid>.3&&sn?3:2;for(let i=0;i<=sg;i++){const t=i/sg;for(let k=-1;k<=1;k++){
      const w=wid*(.35+.65*Math.sin(Math.min(1,.18+t*1.0)*Math.PI*.62)),y=-droop*len*(t*t*1.0-.35*t*t*t*t)*1.0-Math.abs(k)*w*fold;
      const v=V().copy(o).addScaledVector(dir,len*t).addScaledVector(side,k*w).addScaledVector(up,y);p.push(v.x,v.y,v.z);
      const nn=V(v.x*.55,.75+.25*sn,v.z*.55).addScaledVector(side,k*.35).normalize();n.push(nn.x,nn.y,nn.z);u.push(t,.5+k*.5);const a=ao*(.42+.58*t);c.push(a,a,a)}}
    for(let i=0;i<sg;i++)for(let k=0;k<2;k++){const a=b+i*3+k;ix.push(a,a+3,a+1,a+1,a+3,a+4)}};
  let y=H*.07,tw=0;const Y=V(0,1,0);while(y<H*.975){const t=y/H,ra=R*Math.pow(1-t,.82)*(.86+.28*r())+.12,k=Math.max(4,Math.round((7-2.5*t)*dens));tw+=.7+r();
    for(let i=0;i<k;i++){const a=tw+i/k*6.283+(r()-.5)*.5,len=ra*(.78+.36*r()),pit=lerp(-.16,.62,t*t)+(r()-.5)*.16;const dir=V(Math.cos(a)*Math.cos(pit),Math.sin(pit),Math.sin(a)*Math.cos(pit)),side=V(-Math.sin(a),0,Math.cos(a)),up=V().crossVectors(side,dir).multiplyScalar(-1);if(up.y<0)up.negate();
      const o=V(0,y+(r()-.5)*.25,0),ao=.55+.45*t;quad(o,dir,side,up,len,len*.60+.16,1,ao,.30*(1-t)+.10,.22);
      if(t<.9)quad(V().copy(o).addScaledVector(Y,-.10),dir,V().copy(side).multiplyScalar(.55).addScaledVector(Y,-.8).normalize(),up,len*.88,len*.34,0,ao*.62,.34*(1-t)+.1,0)}
    y+=lerp(.52,.26,t)*(H/15)*(.85+.3*r())}
  // špička
  for(let i=0;i<3;i++){const a=i*2.09;quad(V(0,H*.955,0),V(0,1,0),V(Math.cos(a),0,Math.sin(a)),V(Math.sin(a),0,-Math.cos(a)),H*.055,.13,1,1,0,0)}
  const g=new THREE.BufferGeometry();for(const[k,a,s]of[['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));g.setIndex(ix);
  const tr=new THREE.CylinderGeometry(.035,H*.0125+.05,H*.95,9,6);tr.translate(0,H*.475-.4,0);return[g,tr]}
export const TR_R=LITE?36:62;
export function trees(scene,renderer){
  const bt=boughTex(1),wood=std({color:0x4a3a2d,roughness:.95,envMapIntensity:.2},s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n{float nd=length(vViewPosition);if(nd<4.5&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>smoothstep(1.8,4.5,nd))discard;}')},'wood');
  const lf=(o)=>{const m=std({map:bt,alphaTest:.42,side:THREE.DoubleSide,roughness:.82,vertexColors:true,envMapIntensity:.18,alphaToCoverage:true,...o},s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);{float nd=length(vViewPosition);if(nd<4.5&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>smoothstep(1.8,4.5,nd))discard;}')
     .replace('#include <opaque_fragment>','{vec3 r=normalize(transpose(mat3(viewMatrix))*(-vViewPosition));outgoingLight+=uSCT*diffuseColor.rgb*vec3(1.2,1.,.6)*pow(max(dot(r,uSunT),0.),3.)*.22;}\n#include <opaque_fragment>').replace('#include <common>','#include <common>\nuniform vec3 uSunT,uSCT;');s.uniforms.uSunT=fogU.uSun;s.uniforms.uSCT=fogU.uSC},'leaf');return m};
  const leaf=lf({});const at0=(s,l)=>{const d=(px(s+1)-px(s-1))/2,n=Math.sqrt(1+d*d);return[px(s)+l/n,-s+l*d/n]},clr=[...[[0,34],[5,34]].map(([s,l])=>[...(()=>{const c=pc(3,s),w=pw(3,s);return[c-w-9,-s]})(),12]),[-47,-6,11],[185,52,11],[185,-2412,11],[...at0(2445,-72),13],[...at0(2432,58),11],[...at0(1105,52),10],...[0,1,2,3,4,5].map(i=>[pc(i,300)+pw(i,300)+3,-300,5]),...[[180,1],[690,-1],[1240,1],[1890,-1]].map(([s,q])=>[...at0(s,q*(hw(s)+3)),4.5])];
  W.trees=(()=>{const o=[];for(let i=0;i<W.trees.length;i+=4){const x=W.trees[i],z=W.trees[i+1];if(!clr.some(c=>Math.hypot(c[0]-x,c[1]-z)<c[2]))o.push(x,z,W.trees[i+2],W.trees[i+3])}return new Float32Array(o)})();
  const defs=[[11,16.5,3.3,1.05],[12,17.5,2.8,1.1],[13,14.5,3.5,1],[14,18,3.0,1]],T=W.trees,N=T.length/4;
  const vars=defs.map(d=>spruce(...d));
  // předrenderované vzdálené stromy: 4 druhy × 8 pohledů
  const cw=LITE?128:256,ch=LITE?256:512,rt=new THREE.WebGLRenderTarget(cw*8,ch*4,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,anisotropy:4});
  const sc=new THREE.Scene(),L=new THREE.DirectionalLight(new THREE.Color(...SUNC),Math.PI);L.position.copy(W.sun).multiplyScalar(60);L.castShadow=true;L.shadow.mapSize.set(1024,1024);Object.assign(L.shadow.camera,{left:-12,right:12,top:14,bottom:-14,near:1,far:120});L.target.position.set(0,8,0);L.position.y+=8;L.shadow.normalBias=.05;sc.add(L,L.target,new THREE.HemisphereLight(new THREE.Color(...SKYC),new THREE.Color(.40,.42,.48),Math.PI));
  const HM=19,WM=HM/2,cam=new THREE.OrthographicCamera(-WM/2,WM/2,HM-.4,-.4,1,100);const oc=new THREE.Color();renderer.getClearColor(oc);const oa=renderer.getClearAlpha();renderer.setClearColor(0x28302c,0);
  const li=lf({alphaToCoverage:false});li.fog=wood.fog=false;const w2=wood.clone();w2.fog=false;patch(w2,null,'std');
  renderer.setRenderTarget(rt);renderer.clear();renderer.autoClear=false;rt.scissorTest=true;
  vars.forEach(([g,t],v)=>{const a=new THREE.Mesh(g,li),b=new THREE.Mesh(t,w2);for(const m of[a,b]){m.castShadow=m.receiveShadow=true;sc.add(m)}
    for(let k=0;k<8;k++){const an=k/8*Math.PI*2;cam.position.set(Math.sin(an)*50,14,Math.cos(an)*50);cam.position.y=0;cam.lookAt(0,0,0);rt.viewport.set(k*cw,v*ch,cw,ch);rt.scissor.set(k*cw,v*ch,cw,ch);renderer.setRenderTarget(rt);renderer.render(sc,cam)}sc.remove(a,b)});
  renderer.setRenderTarget(null);renderer.autoClear=true;renderer.setClearColor(oc,oa);wood.fog=true;
  // blízké stromy
  const near=vars.map(([g,t])=>[g,t].map((q,i)=>{const m=new THREE.InstancedMesh(q,i?wood:leaf,420);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;if(!i)m.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:bt,alphaTest:.45,side:THREE.DoubleSide});scene.add(m);return m}));
  const cell=20,grid=new Map(),list=[];
  const ia=new Float32Array(N*4),ib=new Float32Array(N*2);for(let i=0;i<N;i++){const x=T[i*4],z=T[i*4+1],s=T[i*4+2],v=T[i*4+3]*3.999|0,y=height(x,z)-.15;ia.set([x,y,z,s],i*4);const lx=clamp(x-X0|0,0,PW-1);ib.set([v,T[i*4+3]*37%1],i*2);const o={x,y,z,s,v,i};list.push(o);const k=(x/cell|0)+','+(z/cell|0);(grid.get(k)||grid.set(k,[]).get(k)).push(o)}
  W.treeGrid=(x,z,f)=>{const a=x/cell|0,b=z/cell|0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=grid.get((a+i)+','+(b+j));if(l)for(const o of l)f(o)}};
  const ig=new THREE.InstancedBufferGeometry();ig.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));ig.setIndex([0,1,2,0,2,3]);ig.setAttribute('a',new THREE.InstancedBufferAttribute(ia,4));ig.setAttribute('b',new THREE.InstancedBufferAttribute(ib,2));ig.instanceCount=N;
  const uP={value:V()};const im=new THREE.Mesh(ig,new THREE.ShaderMaterial({alphaToCoverage:true,uniforms:{...fogU,uA:{value:rt.texture},uP,uL:{value:W.lm}},vertexShader:`attribute vec4 a;attribute vec2 b;varying vec2 u;varying vec3 vFR;varying float vS;uniform vec3 uP;uniform sampler2D uL;
    void main(){vec2 d=cameraPosition.xz-a.xz;float l=length(d);vec2 e=d/l;vec3 r=vec3(e.y,0.,-e.x);float an=atan(e.x,e.y)/6.28318*8.;float k=mod(floor(an+.5),8.);
     u=vec2((k+position.x*.985+.5)/8.,(b.x+position.y*.985+.0075)/4.);vec3 w=a.xyz+(r*position.x*${WM.toFixed(2)}+vec3(0.,position.y*${HM}.-.4,0.))*a.w;
     vS=.86+.28*b.y;vFR=w-cameraPosition;gl_Position=distance(uP.xz,a.xz)<${TR_R}.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:FOGFN+`varying vec2 u;varying float vS;uniform sampler2D uA;void main(){vec4 c=texture2D(uA,u);float a=clamp((c.a-.32)/max(fwidth(c.a),.05)+.5,0.,1.);if(a<.05)discard;vec3 l=c.rgb/max(c.a,.25)*vS;l*=mix(uAC,uSC,smoothstep(.18,.9,max(l.r,l.b)));gl_FragColor=vec4(aerial(l,vFR),a);}`}));
  im.frustumCulled=false;im.renderOrder=7;scene.add(im);
  const M=new THREE.Matrix4(),last=V(1e9);W.updTrees=(p,force)=>{if(!force&&last.distanceToSquared(p)<9)return;last.copy(p);uP.value.copy(p);const n=[0,0,0,0];
    for(const o of list){const dx=o.x-p.x,dz=o.z-p.z;if(dx*dx+dz*dz<TR_R*TR_R&&n[o.v]<420){M.makeScale(o.s,o.s,o.s).setPosition(o.x,o.y,o.z);near[o.v][0].setMatrixAt(n[o.v],M);near[o.v][1].setMatrixAt(n[o.v]++,M)}}
    near.forEach((a,i)=>a.forEach(m=>{m.count=n[i];m.instanceMatrix.needsUpdate=true}))}}
