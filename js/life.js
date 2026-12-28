// Život v areálu: lidé na lanovce, rolba s majákem, světla pro večerní lyžování
import * as THREE from 'three';
import {LITE,W,V,std,height,normal,pw,near,rng,clamp,fogU} from'./env.js?v=17';
import {kit,seatGeo,riderMat} from'./skier.js?v=17';
import {at,head} from'./props.js?v=17';
import {orientQ} from'./fall.js?v=17';
export const LAMP=60;
export function life(scene){
  // --- lidé na sedačkách ---
  const[sg,kg]=seatGeo(),r=rng(77),N=62,seats=[];for(let i=0;i<N;i++){const c=r();for(let j=0;j<4;j++)if(r()<(c<.25?0:c<.6?.5:.95))seats.push([i,j,(r()*4|0)])}
  const im=[1,2,3,4].map(f=>{const m=new THREE.InstancedMesh(sg,riderMat(f),90);m.frustumCulled=false;m.castShadow=false;m.count=0;scene.add(m);return m}),sk=new THREE.InstancedMesh(kg,W.skiMat,200);sk.frustumCulled=false;sk.count=0;scene.add(sk);
  const M=new THREE.Matrix4(),T=seats.map(([,j])=>new THREE.Matrix4().makeTranslation(-.72+j*.48,-2.80,-.02)),p=V();
  W.updRiders=cam=>{const n=[0,0,0,0];let k=0;if(!W.chairM)return;seats.forEach(([i,j,f],q)=>{const c=W.chairM[i];p.setFromMatrixPosition(c);if(p.distanceToSquared(cam.position)>(LITE?22500:230400)||k>=200||n[f]>=90)return;M.multiplyMatrices(c,T[q]);im[f].setMatrixAt(n[f]++,M);sk.setMatrixAt(k++,M)});im.forEach((m,i)=>{m.count=n[i];m.instanceMatrix.needsUpdate=true});sk.count=k;sk.instanceMatrix.needsUpdate=true};
  // --- rolba ---
  const k=kit(),R='#d8261c',D='#15181c',G='#2a2f35',Y='#f2b705',S='#e9eff5';
  for(const s of[-1,1]){k.rbox(D,1.05,.16,5.1,[s*1.45,.10,0],[0,0,0],.05).rbox(D,1.05,.14,4.3,[s*1.45,1.0,0],[0,0,0],.05).cyl(D,.50,.50,1.04,[s*1.45,.56,2.45],[0,0,Math.PI/2],24).cyl(D,.46,.46,1.04,[s*1.45,.56,-2.45],[0,0,Math.PI/2],24);
    for(let i=0;i<5;i++)k.cyl(G,.36,.36,.9,[s*1.45,.46,-1.7+i*.85],[0,0,Math.PI/2],20).cyl('#7d868e',.12,.12,1.0,[s*1.45,.46,-1.7+i*.85],[0,0,Math.PI/2],12);for(let i=0;i<20;i++){k.rbox('#8b949c',1.12,.07,.05,[s*1.45,.01,-2.5+i*.263],[0,0,0],.01).rbox('#8b949c',1.12,.07,.05,[s*1.45,1.09,-2.1+i*.22],[0,0,0],.01)}}
  k.rbox(R,1.75,.75,4.6,[0,.95,.1],[0,0,0],.12).rbox(R,2.5,.5,2.0,[0,1.45,1.35],[0,0,0],.10).rbox(R,2.2,.35,1.9,[0,1.42,-1.2],[0,0,0],.12).rbox(G,2.1,.10,1.7,[0,1.72,1.35],[0,0,0],.03);for(let i=0;i<6;i++)k.rbox(D,1.5,.03,.08,[0,1.79,.75+i*.24],[0,0,0],.01);
  k.rbox(R,2.05,.14,1.95,[0,2.98,-.95],[0,0,0],.06).rbox(S,1.9,.07,1.8,[0,3.07,-.95],[0,0,0],.03);for(const s of[-1,1])k.rod(R,[s*.95,1.6,-1.95],[s*.95,2.95,-1.65],.05).rod(R,[s*.95,1.6,-.05],[s*.95,2.95,-.10],.05).rod(D,[s*1.05,2.1,-1.9],[s*1.55,2.35,-1.95],.02).rbox(D,.28,.42,.06,[s*1.62,2.4,-1.95],[0,0,0],.02);
  k.rbox(R,4.7,1.05,.12,[0,.62,-3.55],[-.18,0,0],.03).rbox(R,.95,1.0,.12,[-2.7,.62,-3.75],[-.18,.5,0],.03).rbox(R,.95,1.0,.12,[2.7,.62,-3.75],[-.18,-.5,0],.03).rbox('#9aa3ab',4.7,.10,.16,[0,.10,-3.48],[0,0,0],.02);for(const s of[-1,1])k.rod(Y,[s*.6,.75,-2.2],[s*.9,.65,-3.45],.07).rod('#c4cad0',[s*.35,1.2,-2.1],[s*.45,1.0,-3.45],.04);
  k.rbox(D,4.9,.42,.75,[0,.38,3.35],[0,0,0],.12).rbox(D,5.0,.05,.9,[0,.12,3.95],[.10,0,0],.02);for(const s of[-1,1])k.rod(Y,[s*.7,.95,2.3],[s*.9,.5,3.2],.07);k.cyl(D,.05,.06,1.4,[.95,2.3,1.9],[0,0,0],12);for(let i=0;i<4;i++)k.cyl('#f4f6f8',.10,.10,.08,[-.75+i*.5,3.12,-1.9],[Math.PI/2,0,0],16);k.cyl('#ff9a1f',.09,.10,.16,[0,3.20,-.6],[0,0,0],16);
  const g=new THREE.Group(),mb=new THREE.Mesh(k.geo(),std({vertexColors:true,roughness:.38,metalness:.15,envMapIntensity:.8},null,'std'));mb.castShadow=mb.receiveShadow=true;g.add(mb);const gk=kit();gk.box('#fff',1.82,1.15,.03,[0,2.28,-1.84]).box('#fff',.03,1.1,1.6,[-.96,2.3,-.95]).box('#fff',.03,1.1,1.6,[.96,2.3,-.95]);const gl=new THREE.Mesh(gk.geo(),std({color:0x20303c,roughness:.06,metalness:.85,envMapIntensity:1.1},null,'std'));gl.children;gl.rotation.x=0;g.add(gl);scene.add(g);
  const C=W.cat={g,s:1500,d:-1,v:3.4,yaw:0},so=[0,0,2.5];W.solids.push(so);const nn=V();
  W.updCat=dt=>{C.s+=C.d*C.v*dt;if(C.s<620)C.d=1;if(C.s>2150)C.d=-1;const l=(C.d<0?.62:-.62)*pw(0,C.s);C.l=(C.l??l)+(l-(C.l??l))*dt*.25;const p=at(C.s,C.l,0);normal(p.x,p.z,2.5,nn);const y=head(C.s,0)+(C.d<0?Math.PI:0);C.yaw+=Math.atan2(Math.sin(y-C.yaw),Math.cos(y-C.yaw))*Math.min(1,dt*.8);g.position.copy(p);orientQ(g.quaternion,C.yaw,nn);so[0]=p.x;so[1]=p.z};
  // --- stožáry s reflektory ---
  const L=[];for(let i=0;i<6;i++)for(let j=0;j<40;j++){const s=j*LAMP+30;if(s>2400)continue;const sd=j%2?1:-1,q=at(s,sd*(pw(i,s)+2.2),i);if(near(q.x,q.z).a<1||L.some(o=>o.p.distanceTo(q)<14))continue;L.push({p:q,i,s,sd,y:head(s,i)+(sd>0?Math.PI/2:-Math.PI/2)})}
  const lk=kit();lk.cyl(G,.07,.12,8.6,[0,4.2,0],[0,0,0],14).cyl('#48525b',.22,.26,.5,[0,.1,0]).rbox(G,1.5,.09,.09,[0,8.45,0],[0,0,0],.02);for(const s of[-1,1])lk.rbox(D,.52,.38,.20,[s*.45,8.55,-.14],[-.62,0,0],.03).rbox('#fff6dc',.44,.30,.02,[s*.45,8.485,-.235],[-.62,0,0],.004);
  const li=new THREE.InstancedMesh(lk.geo(),std({vertexColors:true,roughness:.5,metalness:.2},null,'std'),L.length);L.forEach((o,i)=>{li.setMatrixAt(i,new THREE.Matrix4().compose(o.p,new THREE.Quaternion().setFromEuler(new THREE.Euler(0,o.y,0)),V(1,1,1)));W.solids.push([o.p.x,o.p.z,.22])});li.frustumCulled=false;li.castShadow=true;scene.add(li);W.lamps=L;
  // záře reflektorů, majáku a světlometů
  const NG=L.length+4,gp=new Float32Array(NG*3),gc=new Float32Array(NG*4);L.forEach((o,i)=>{const f=V(-Math.sin(o.y),0,-Math.cos(o.y));gp.set([o.p.x+f.x*.35,o.p.y+8.45,o.p.z+f.z*.35],i*3);gc.set([1,.90,.70,2.6],i*4)});
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(gp,3).setUsage(THREE.DynamicDrawUsage));gg.setAttribute('c',new THREE.BufferAttribute(gc,4).setUsage(THREE.DynamicDrawUsage));const uH={value:900};
  const pt=new THREE.Points(gg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uH,uNt:fogU.uNt},vertexShader:'attribute vec4 c;varying vec4 C;uniform float uH,uNt;void main(){C=c;vec4 m=viewMatrix*vec4(position,1.);m.xyz*=.985;gl_Position=projectionMatrix*m;gl_PointSize=min(c.a*uH/-m.z,700.);if(c.a<0.?false:(uNt<.5&&c.a>2.5)||c.a<=0.)gl_Position=vec4(2.,2.,2.,1.);}',
   fragmentShader:'varying vec4 C;uniform float uNt;void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p);if(d>1.)discard;float g=pow(1.-d,3.)*.55+exp(-d*d*260.)*7.;g+=exp(-abs(p.y)*26.)*exp(-abs(p.x)*4.)*.25*(1.-d);gl_FragColor=vec4(C.rgb*g*mix(.5,1.,uNt),1.);}'}));pt.frustumCulled=false;pt.renderOrder=7;scene.add(pt);const q=V();
  W.updGlow=(t,hp)=>{uH.value=hp;const n=L.length;g.updateMatrixWorld();const put=(i,x,y,z,r,gr,b,s)=>{g.localToWorld(q.set(x,y,z));gp.set([q.x,q.y,q.z],(n+i)*3);gc.set([r,gr,b,s],(n+i)*4)};const f=Math.pow(Math.max(0,Math.sin(t*6.5)),6);put(0,0,3.25,-.6,1,.45,.05,.2+f*2.2);put(1,-.6,3.12,-1.98,1,.93,.8,fogU.uNt.value>.5?2.4:0);put(2,.6,3.12,-1.98,1,.93,.8,fogU.uNt.value>.5?2.4:0);put(3,0,3.12,-1.98,1,.93,.8,0);gg.attributes.position.needsUpdate=gg.attributes.c.needsUpdate=true}
}
