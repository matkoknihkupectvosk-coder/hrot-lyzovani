// Lanovka, chata, brány, děla, skály, tyče u trati
import * as THREE from 'three';
import {LITE,W,V,std,height,normal,px,hw,pc,pw,near,PIS,NP,tb,rng,lerp,clamp,X0,PW} from'./env.js?v=16';
import {mergeVertices} from "three/addons/utils/BufferGeometryUtils.js";
import {kit,Skier} from'./skier.js?v=16';
import {crowd} from'./crowd.js?v=16';
const LX=185;
const mesh=(g,m,sc,p,ry=0)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;if(p)o.position.copy(p);o.rotation.y=ry;sc.add(o);return o};
export const at=(s,l,i=0)=>{const d=tb(i,s,1),n=Math.sqrt(1+d*d);const x=pc(i,s)+l/n,z=-s+l*d/n;return V(x,height(x,z),z)};
export const head=(s,i=0)=>Math.atan2(-(pc(i,s+2)-pc(i,s-2)),4); // natočení po trati
function text(t,w,h,bg,fg,font=.7){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font=`900 italic ${h*font}px "Barlow Condensed",Impact,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h*.54);const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=LITE?2:8;return x}
export function props(scene){
  const mat=std({vertexColors:true,roughness:.5,metalness:.15},null,'std'),matte=std({vertexColors:true,roughness:.9,envMapIntensity:.3},null,'std'),glass=std({color:0x9fb4c4,roughness:.05,metalness:.9,envMapIntensity:1},null,'std');
  const G='#5d6872',D='#1d2126',SN='#e6edf5',WD='#6b4428',WD2='#4a2e1b';W.solids=[];
  // --- lanovka ---
  const tw=[];for(let z=60;z>=-2420;z-=124)tw.push(V(LX,height(LX,z)+(z==60?6:10.5),z));
  {const k=kit();k.cyl('#48525b',.75,.95,.8,[0,.2,0]).cyl(G,.24,.42,10.6,[0,5.3,0],[0,0,0],24).rbox(G,6.4,.34,.34,[0,10.6,0],[0,0,0],.04).rbox(G,.12,1.3,.12,[-.5,11.3,0]).rbox(G,.12,1.3,.12,[.5,11.3,0]).rbox(G,2.2,.12,.12,[0,11.95,0]);
   for(const s of[-1,1]){k.rbox('#c9a21c',.10,.16,2.7,[s*2.75,10.35,0]).rbox(D,.5,.05,2.6,[s*2.1,10.2,0]);for(let i=0;i<6;i++)k.cyl(D,.21,.21,.09,[s*2.86,10.36,-1.15+i*.46],[0,0,Math.PI/2],20).cyl('#aab2b9',.07,.07,.12,[s*2.86,10.36,-1.15+i*.46],[0,0,Math.PI/2],10);k.rod(G,[s*2.1,10.9,1.25],[s*2.1,10.2,1.25],.02).rod(G,[s*2.1,11.05,-1.25],[s*2.1,11.05,1.25],.02)}
   for(let i=0;i<24;i++)k.rod('#b9c0c6',[-.2,.9+i*.4,.52],[.2,.9+i*.4,.52],.016,.016,6);k.rod('#b9c0c6',[-.2,.6,.52],[-.2,10.4,.42],.02).rod('#b9c0c6',[.2,.6,.52],[.2,10.4,.42],.02);
   k.add(new THREE.SphereGeometry(1,20,8,0,6.3,0,1.57),SN,[0,.1,0],[0,0,0],[1.7,.7,1.7]);k.rbox(SN,6.4,.12,.36,[0,10.83,0],[0,0,0],.05);k.rbox('#e8541c',.7,.7,.04,[0,3.1,.36]);
   const im=new THREE.InstancedMesh(k.geo(),mat,tw.length);tw.forEach((t,i)=>{im.setMatrixAt(i,new THREE.Matrix4().makeTranslation(t.x,t.y-10.5,t.z));W.solids.push([t.x,t.z,.55])});im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();scene.add(im)}
  const cab=u=>{const f=clamp(u,0,.99999)*(tw.length-1),i=f|0,t=f-i;return V().lerpVectors(tw[i],tw[i+1],t).setY(lerp(tw[i].y,tw[i+1].y,t)-.02-4.2*t*(1-t)*1.4)};
  const CP=[];for(let i=0;i<=(tw.length-1)*14;i++)CP.push(cab(i/(tw.length-1)/14));
  for(const s of[-1,1]){const c=new THREE.CatmullRomCurve3(CP.map(p=>V(p.x+s*2.86,p.y+.1,p.z)));mesh(new THREE.TubeGeometry(c,CP.length*2,.024,6),std({color:0x24282c,roughness:.5,metalness:.6},null,'std'),scene).receiveShadow=false}
  {const k=kit(),N=62;k.cyl(D,.05,.05,.3,[0,0,0],[Math.PI/2,0,0]).rod('#c4cad0',[0,0,0],[0,-.5,.16],.032).rod('#c4cad0',[0,-.5,.16],[0,-2.0,.34],.032).rod('#c4cad0',[-.95,-2.0,.34],[.95,-2.0,.34],.028);
   for(const s of[-1,1])k.rod('#c4cad0',[s*.95,-2.,.34],[s*.98,-3.02,.24],.026).rod('#c4cad0',[s*.98,-3.02,.24],[s*.98,-3.05,-.30],.026).rod('#c4cad0',[s*.98,-2.68,.28],[s*.98,-2.68,-.22],.02);
   for(let i=0;i<4;i++){const x=-.72+i*.48;k.rbox('#a52a1c',.44,.09,.5,[x,-3.0,-.04],[.06,0,0],.03).rbox('#a52a1c',.44,.56,.07,[x,-2.68,.25],[-.12,0,0],.03)}
   k.rod('#c4cad0',[-.95,-2.62,-.42],[.95,-2.62,-.42],.022).rod('#c4cad0',[-.95,-2.62,-.42],[-.95,-2.4,.3],.02).rod('#c4cad0',[.95,-2.62,-.42],[.95,-2.4,.3],.02).rod('#c4cad0',[-.6,-2.62,-.42],[-.6,-3.35,-.5],.018).rod('#c4cad0',[.6,-2.62,-.42],[.6,-3.35,-.5],.018).rod('#c4cad0',[-.85,-3.36,-.5],[.85,-3.36,-.5],.02);
   k.rbox(SN,1.8,.05,.3,[0,-2.94,.0],[0,0,0],.02);
   const im=new THREE.InstancedMesh(k.geo(),mat,N*2);im.castShadow=true;im.frustumCulled=false;scene.add(im);const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
   W.updLift=t=>{for(let i=0;i<N*2;i++){const s=i<N?1:-1;let u=((i%N)/N+t*4/2480)%1;if(s<0)u=1-u;const p=cab(1-u);p.x+=s*2.86;p.y+=.1;q.setFromEuler(e.set(Math.sin(t*.9+i)*.03,s>0?Math.PI:0,Math.sin(t*.7+i*2)*.02));m.compose(p,q,V(1,1,1));im.setMatrixAt(i,m);if(s>0)(W.chairM||(W.chairM=[...Array(N)].map(()=>new THREE.Matrix4())))[i].copy(m)}im.instanceMatrix.needsUpdate=true}}
  // stanice lanovky
  for(const[z,f]of[[52,1],[-2412,-1]]){const k=kit(),y=height(LX,z);k.box('#8b939a',9,1.2,12,[0,0,0]).rbox('#30383f',8.4,2.6,13.5,[0,6.0,0],[0,0,0],.5).rbox('#e8541c',8.5,.35,13.6,[0,5.0,0],[0,0,0],.1).rbox(SN,8.2,.55,13.2,[0,7.45,0],[0,0,0],.24);for(const a of[-1,1])k.rbox(G,.7,5,1.1,[0,2.6,a*3.6],[0,0,0],.1);k.box('#6b757e',3,2.7,3,[-5.6,1.7,-2]).box(SN,3.3,.3,3.3,[-5.6,3.2,-2]);
    mesh(k.geo(),mat,scene,V(LX,y,z));mesh(new THREE.BoxGeometry(2.6,1.1,.05),glass,scene,V(LX-5.6,y+2.1,z-3.53));W.solids.push([LX,z,6])}
  // --- roubenky ---
  const hut=(p,ry,S=1,smoke)=>{const k=kit(),w=9,d=7,h=3.1,r=rng(p.x|0);const g=new THREE.Group();k.box('#6f6a64',w+.5,2.6,d+.5,[0,-1,0]);for(let i=0;i<120;i++){const a=i%2?1:-1;k.rbox(['#7d7770','#5f5a55','#8c867e'][r()*3|0],.35+r()*.3,.25+r()*.15,.1,[(r()-.5)*w,-.5+r()*.8,a*(d/2+.27)],[0,0,0],.03)}
    const n=11,q=h/n;for(let i=0;i<n;i++){const y=.35+i*q+q/2,c=['#7a4d2c','#6e4526','#835432'][i%3];for(const s of[-1,1]){k.cyl(c,q*.54,q*.54,w+.9,[0,y,s*d/2],[0,0,Math.PI/2],12);k.cyl(c,q*.54,q*.54,d+.9,[s*w/2,y+q/2,0],[Math.PI/2,0,0],12)}}
    const rp=.62,rl=d/2/Math.cos(rp)+1.25;for(let i=0;i<12;i++){const y=h+.4+i*.21,ww=d-(y-h-.4)*2/Math.tan(rp);if(ww>.2)for(const s of[-1,1])k.rbox(WD,.12,.2,ww,[s*w/2,y+.1,0],[0,0,0],.02)}
    const top=h+.4+Math.tan(rp)*d/2;for(const s of[-1,1]){const cy=top-Math.sin(rp)*rl/2,cz=s*Math.cos(rp)*rl/2;k.rbox(WD2,w+2.4,.16,rl,[0,cy+.08,cz],[s*rp,0,0],.03);k.rbox(SN,w+2.5,.62,rl+.12,[0,cy+.44,cz],[s*rp,0,0],.24);for(let i=0;i<9;i++)k.rbox(WD2,.14,.2,rl-.1,[-w/2-1+i*(w+2)/8,cy-.08,cz],[s*rp,0,0],.02);
      for(let i=0;i<46;i++)k.cyl('#cfe2f2',.028*(.6+r()),.002,.18+r()*.5,[-w/2-1.1+r()*(w+2.2),top-Math.sin(rp)*rl-.05,s*(Math.cos(rp)*rl+.02)],[0,0,0],6)}
    k.box('#6f6a64',.9,2.4,.9,[2.4,top-.1,-1.2]).rbox(SN,1.1,.3,1.1,[2.4,top+1.2,-1.2],[0,0,0],.1);
    // terasa
    k.rbox(WD2,w+1,.14,3,[0,.32,d/2+1.6],[0,0,0],.02);for(let i=0;i<8;i++)k.rbox(WD,.12,1.05,.12,[-w/2-.4+i*(w+.8)/7,.9,d/2+3],[0,0,0],.015);k.rbox(WD,w+1,.1,.14,[0,1.45,d/2+3],[0,0,0],.02).rbox(SN,w+1,.10,.16,[0,1.54,d/2+3],[0,0,0],.04).rbox(WD,w+1,.08,.06,[0,.9,d/2+3],[0,0,0],.01);
    k.rbox(WD2,1.15,2.15,.14,[0,1.45,d/2+.16],[0,0,0],.02);const win=[];for(const x of[-3,-1.75,1.75,3])win.push([x,1.75,d/2+.2]);for(const[x,y,z]of win){k.rbox('#efe7d8',1.0,1.15,.08,[x,y,z],[0,0,0],.02);for(const s of[-1,1])k.rbox('#2f5a3a',.34,1.15,.06,[x+s*.68,y,z],[0,0,0],.02);k.rbox('#7c2a22',.9,.2,.26,[x,y-.7,z+.12],[0,0,0],.03).rbox(SN,.9,.08,.26,[x,y-.57,z+.12],[0,0,0],.03)}
    for(const x of[-3,3]){k.rbox(WD,1.6,.07,.75,[x,1.05,d/2+1.8],[0,0,0],.01).rbox(WD,1.6,.06,.28,[x,.75,d/2+1.1],[0,0,0],.01).rbox(WD,1.6,.06,.28,[x,.75,d/2+2.45],[0,0,0],.01)}
    mesh(k.geo(),matte,g);const wg=kit();for(const[x,y,z]of win){for(const a of[-1,1])for(const b of[-1,1])wg.box('#fff',.38,.44,.02,[x+a*.215,y+b*.25,z+.045])}
    const wm=new THREE.MeshStandardMaterial({color:0x442a14,emissive:0xffa648,emissiveIntensity:1.0,roughness:.08,envMap:W.env,envMapIntensity:.9});(W.winM||(W.winM=[])).push(wm);mesh(wg.geo(),wm,g).castShadow=false;
    g.position.copy(p);g.rotation.y=ry;g.scale.setScalar(S);scene.add(g);W.solids.push([p.x,p.z,5.6*S]);if(smoke)W.smoke=g.localToWorld(V(2.4,top+1.6,-1.2))};
  {let p=V(-47,0,-6);p.y=height(p.x,p.z)+.6;hut(p,1.15,1,1);p=at(2445,-72);p.y+=.8;hut(p,Math.PI-.5+Math.PI,1.25);p=at(2432,58);p.y+=.8;hut(p,-1.9,1);p=at(1105,52);p.y+=.7;hut(p,-1.4,.8)}
  // --- tyče podél trati ---
  {const k=kit();k.cyl('#e8541c',.022,.022,1.9,[0,.85,0],[0,0,0],10).cyl('#16181c',.0235,.0235,.25,[0,1.55,0],[0,0,0],10).cyl(SN,.03,.02,.04,[0,1.82,0]);const a=[];for(let i=0;i<NP;i++)if(i!=3)for(let s=40;s<2300;s+=i==4?16:28)for(const l of[-1,1]){const p=at(s,l*(pw(i,s)+.8),i);if(near(p.x,p.z).a>-.3)a.push(p)}
   const im=new THREE.InstancedMesh(k.geo(),mat,a.length),r=rng(3);a.forEach((p,i)=>{im.setMatrixAt(i,new THREE.Matrix4().compose(p,new THREE.Quaternion().setFromEuler(new THREE.Euler((r()-.5)*.12,0,(r()-.5)*.12)),V(1,1,1)))});im.castShadow=true;im.frustumCulled=false;scene.add(im)}
  // --- skokánky: modrá čára na hraně a praporky ---
  for(const[s,l,,pi,hwd]of W.path.k){const k=kit(),NN=Math.round(Math.min(hwd-.6,pw(pi,s)-1.6)/.22);for(let i=-NN;i<NN;i++){const a=at(s-.4,l+i*.22,pi),b=at(s-.4,l+(i+1)*.22,pi);a.y+=.012;b.y+=.012;k.rod('#1f6fe0',a.toArray(),b.toArray(),.045,.045,6)}
    for(const q of(hwd>15?[-pw(pi,s)+1,pw(pi,s)-1]:[-hwd-.4,hwd+.4]))for(const d of[0,12]){const a=at(s-d,l+q,pi).toArray();k.cyl('#1c1f24',.014,.014,1.7,[a[0],a[1]+.8,a[2]]);k.box('#ffd21f',.5,.3,.012,[a[0]+.25,a[1]+1.48,a[2]],[0,.3,0])}mesh(k.geo(),mat,scene)}
  // --- sněhová děla ---
  {const k=kit();k.cyl('#c9a21c',.10,.14,2.6,[0,1.3,0]).rbox('#c9a21c',1.5,.12,.16,[0,.1,0]).rbox('#c9a21c',.16,.12,1.5,[0,.1,0]);const Z=[-.42,0,0];
   const T=(c,a,b,h,z)=>k.cyl(c,a,b,h,[0,2.95-z*.43,z],[Math.PI/2+.42-.0,0,0],32);T('#e8b81c',.46,.46,.95,0);T('#1b1f24',.49,.49,.10,-.42);T('#1b1f24',.50,.50,.10,.44);T('#0d0f12',.41,.41,.02,-.50);T('#aeb6bd',.10,.02,.2,-.55);
   for(let i=0;i<28;i++){const a=i/28*6.283;k.cyl('#d5dbe0',.012,.012,.06,[Math.cos(a)*.46,2.95+.43*.52+Math.sin(a)*.46*.91,-.52-Math.sin(a)*.0],[Math.PI/2,0,0],6)}k.rbox('#30363c',.5,.7,.35,[0,1.7,.32],[0,0,0],.03).rbox(SN,.52,.08,.37,[0,2.1,.32],[0,0,0],.03).rod(D,[.2,1.5,.3],[.9,0,.8],.035);
   const g=k.geo();for(const[s,l]of[[180,1],[690,-1],[1240,1],[1890,-1]]){const p=at(s,l*(hw(s)+3));mesh(g,mat,scene,p,head(s)+(l>0?.9:-.9));W.solids.push([p.x,p.z,.7])}}
  // --- skály se sněhem ---
  {const r=rng(21);const im=[0,1,2].map(v=>{const g=mergeVertices(new THREE.IcosahedronGeometry(1,LITE?3:8).deleteAttribute("uv").deleteAttribute("normal")),p=g.attributes.position,c=[];const sd=V(v*7.3,v*3.1,1),pl=[...Array(13)].map(()=>[V(r()-.5,r()-.4,r()-.5).normalize(),.55+.35*r()]);
     for(let i=0;i<p.count;i++){const a=V().fromBufferAttribute(p,i);for(const[n,d]of pl){const t=a.dot(n)-d;if(t>0)a.addScaledVector(n,-t)}const w=.05*Math.sin(a.x*9+sd.x+Math.sin(a.y*7))*Math.sin(a.z*8+a.y*5)+.02*Math.sin(a.y*31+a.x*17);a.multiplyScalar(1+w);p.setXYZ(i,a.x,a.y*.8,a.z)}g.computeVertexNormals();return new THREE.InstancedMesh(g,null,90)});
   const rm=std({color:0x6a645e,roughness:.93,envMapIntensity:.3},s=>{s.uniforms.uN={value:W.noise};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ,vQN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=(instanceMatrix*vec4(position,1.)).xyz;vQN=normalize(mat3(instanceMatrix)*normal);');
     s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ,vQN;uniform sampler2D uN;float sw;').replace('#include <roughnessmap_fragment>',`vec3 a=texture2D(uN,vQ.xy*.6).xyz*abs(vQN.z)+texture2D(uN,vQ.zy*.6).xyz*abs(vQN.x)+texture2D(uN,vQ.xz*.6).xyz*abs(vQN.y);vec3 b=texture2D(uN,vQ.xy*3.).xyz*abs(vQN.z)+texture2D(uN,vQ.zy*3.).xyz*abs(vQN.x)+texture2D(uN,vQ.xz*3.).xyz*abs(vQN.y);
       diffuseColor.rgb*=.35+1.0*a.z*b.z*2.;sw=smoothstep(.42,.58,vQN.y+(a.z-.5)*.7+(b.z-.5)*.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.91,.95),sw);float roughnessFactor=.9;`).replace('#include <normal_fragment_maps>','normal=normalize(normal+vec3(a.xy-.5+(b.xy-.5)*.8,0.)*(1.1-sw*.9));')},'rock');
   const n=[0,0,0];for(let i=0;i<270;i++){const s=30+r()*2300,sd=r()<.5?-1:1,pi=i%NP,p=at(s,sd*(pw(pi,s)+4+r()*r()*90),pi),v=i%3,z=.5+r()*r()*3.4;if(near(p.x,p.z).a<z*1.6+(pi==3?6:1)||Math.abs(p.x)>PW/2-20||Math.abs(p.x-LX)<6)continue;im[v].setMatrixAt(n[v]++,new THREE.Matrix4().compose(p.setY(p.y-z*.15),new THREE.Quaternion().setFromEuler(new THREE.Euler(r()*.5,r()*6,r()*.5)),V(z*(1+r()*.6),z,z)));if(z>.8)W.solids.push([p.x,p.z,z*.95])}
   im.forEach((m,i)=>{m.material=rm;m.count=n[i];m.receiveShadow=true;m.frustumCulled=false;scene.add(m)})}
  // --- směrovky sjezdovek ---
  PIS.forEach((q,i)=>{for(const s of[300,1100]){const p=at(s,pw(i,s)+2.4,i);if(near(p.x,p.z).a<1)continue;const g=new THREE.Group(),k=kit();k.cyl(WD,.07,.08,3,[-1.1,1.3,0]).cyl(WD,.07,.08,3,[1.1,1.3,0]).rbox(WD2,2.7,.9,.07,[0,2.2,-.02],[0,0,0],.02).rbox(SN,2.8,.13,.2,[0,2.7,0],[0,0,0],.05);mesh(k.geo(),matte,g);const b=new THREE.Mesh(new THREE.PlaneGeometry(2.55,.78),std({map:text(q.n,512,156,q.c,'#ffffff',.72),roughness:.6},null,'std'));b.position.set(0,2.2,.055);g.add(b);g.position.copy(p);g.rotation.y=head(s,i)-.35;scene.add(g);W.solids.push([p.x,p.z,.5])}});
  // --- závodní trať: červené sítě, startovní chata, měření rychlosti ---
  const race=()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.clearRect(0,0,128,128);g.fillStyle='rgba(214,24,30,.16)';g.fillRect(0,0,128,128);g.strokeStyle='#e0181f';g.lineWidth=7;for(let i=-1;i<5;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32+64,128);g.moveTo(i*32+64,0);g.lineTo(i*32,128);g.stroke()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=LITE?2:8;
    const nm=std({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.8,alphaTest:.05},null,'std'),k=kit(),posts=[];k.cyl('#f4d21c',.03,.03,2.3,[0,1.1,0],[0,0,0],10);
    for(const sd of[-1,1]){const G=[],U=[],I=[];let b=0,L=0,q=null;for(let s=64;s<=2336;s+=4){const p=at(s,sd*(pw(3,s)+2.2),3);if(q)L+=p.distanceTo(q);q=p;G.push(p.x,p.y-.05,p.z,p.x,p.y+2.05,p.z);U.push(L/1.0,0,L/1.0,2.05);if(s<2336)I.push(b,b+2,b+1,b+1,b+2,b+3);b+=2;if(s%8==0)posts.push(p)}const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(G,3));e.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));e.setIndex(I);e.computeVertexNormals();const m=new THREE.Mesh(e,nm);m.renderOrder=2;scene.add(m)}
    const im=new THREE.InstancedMesh(k.geo(),mat,posts.length);posts.forEach((p,i)=>im.setMatrixAt(i,new THREE.Matrix4().makeTranslation(p.x,p.y,p.z)));im.frustumCulled=false;im.castShadow=true;scene.add(im);
    {const p=at(3,-pw(3,3)-9,3);p.y+=.6;hut(p,-1.2,.85)}
    // tabule s naměřenou rychlostí
    const s=1800,p=at(s,pw(3,s)+4.2,3),kk=kit();kk.cyl(G,.10,.12,5,[-2.1,2.3,0]).cyl(G,.10,.12,5,[2.1,2.3,0]).rbox(D,5,2.3,.25,[0,4.1,0],[0,0,0],.05).rbox(SN,5.1,.16,.4,[0,5.32,0],[0,0,0],.06);const o=mesh(kk.geo(),mat,scene,p,head(s,3)+Math.PI-.35+Math.PI);const cv=document.createElement('canvas');cv.width=512;cv.height=220;const x=cv.getContext('2d'),tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
    W.trap=(v)=>{x.fillStyle='#05070a';x.fillRect(0,0,512,220);x.fillStyle='#ffb21c';x.font='900 150px "Barlow Condensed",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(v?Math.round(v)+'':'- - -',256,96);x.font='600 44px "Barlow Condensed",Arial,sans-serif';x.fillText('km/h',256,190);tx.needsUpdate=true};W.trap(0);const b=new THREE.Mesh(new THREE.PlaneGeometry(4.6,1.98),new THREE.MeshBasicMaterial({map:tx}));b.position.set(0,4.1,.14);o.add(b);W.solids.push([p.x,p.z,.5])};
  // --- start a cíl ---
  const arch=(s,w,t,col,pi=0)=>{const p=at(s,0,pi),a=head(s,pi),g=new THREE.Group(),k=kit(),h=6;const c=new THREE.CatmullRomCurve3([V(-w,-.4,0),V(-w,h*.55,0),V(-w*.86,h*.93,0),V(-w*.6,h,0),V(w*.6,h,0),V(w*.86,h*.93,0),V(w,h*.55,0),V(w,-.4,0)]);k.add(new THREE.TubeGeometry(c,90,.62,20),col);for(const e of[-w,w])k.cyl(col,.62,.66,3.4,[e,-1.9,0],[0,0,0],20);
     for(let i=0;i<14;i++){const q=c.getPoint((i+.5)/14);k.add(new THREE.TorusGeometry(.625,.018,6,24),'#ffffff',q.toArray(),[0,0,0])}for(const s of[-1,1])k.rod(D,[s*w,3,0],[s*(w+2.5),0,2],.012).rod(D,[s*w,3,0],[s*(w+2.5),0,-2],.012);mesh(k.geo(),std({vertexColors:true,roughness:.35},null,'std'),g);
     const b=new THREE.Mesh(new THREE.PlaneGeometry(w*1.25,1.9),new THREE.MeshBasicMaterial({map:text(t,1024,Math.round(1024*1.9/(w*1.25)),'#123a6b','#ffffff'),side:THREE.DoubleSide}));b.position.set(0,h-1.75,.0);b.castShadow=true;g.add(b);g.position.copy(p);g.rotation.y=a;scene.add(g);for(const q of[-1,1]){const e=at(s,q*w,pi);W.solids.push([e.x,e.z,.7])}};
  arch(14,12,'START','#e8541c');arch(2392,15,'CÍL','#e8541c');arch(12,9,'LAVINA','#d81f2a',3);arch(2392,15,'CÍL','#d81f2a',3);arch(12,9,'VLNOBITÍ','#8a35c9',5);arch(12,8,'LIŠČÍ STEZKA','#2e8b3d',4);race();
  crowd(scene,arch,text);
}
// --- slalomové brány ---
export function gates(scene,pi_=0){const list=[],mk=(col)=>{const k=kit();k.cyl(col,.017,.017,1.85,[-.38,.92,0],[0,0,0],10).cyl(col,.017,.017,1.85,[.38,.92,0],[0,0,0],10).cyl('#111',.024,.024,.3,[-.38,.12,0]).cyl('#111',.024,.024,.3,[.38,.12,0]);const pl=new THREE.PlaneGeometry(.74,.5,12,8),p=pl.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.03*Math.sin(p.getX(i)*9+p.getY(i)*5));pl.computeVertexNormals();k.add(pl,col,[0,1.3,0]);k.add(new THREE.PlaneGeometry(.74,.06),'#ffffff',[0,1.3,.04]).add(new THREE.PlaneGeometry(.74,.06),'#ffffff',[0,1.3,-.04],[0,Math.PI,0]);return k.geo()};
  const m=std({vertexColors:true,roughness:.55,side:THREE.DoubleSide},null,'std'),g=[mk('#d01e1e'),mk('#1550d0')],G=new THREE.Group();let sd=1,i=0;
  const dh=pi_==3;for(let s=dh?120:78;s<2340;s+=dh?96+14*Math.sin(s*.7):49+6*Math.sin(s*.7)){const w=dh?3.4:Math.min(hw(s)*.30,7),W2=dh?9:7,l=dh?sd*w-sd*4.5:sd*w,c=dh?0:i%2,o=[];for(const p of[at(s,l,pi_),at(s-1,l+sd*W2,pi_)]){const q=new THREE.Mesh(g[c],m);q.castShadow=q.receiveShadow=true;q.position.copy(p);q.rotation.y=head(s,pi_);if(dh)q.scale.set(1.5,1.1,1);G.add(q);o.push(q)}
    list.push({s,l,sd,m:o,bend:0,bv:0,ok:null});sd=-sd;i++}
  scene.add(G);G.visible=false;return{list,G,pi:pi_,wide:dh?9.7:7.6}}
