// Pád: tělo jako soustava kloubů (Verlet), pak vstávání, chůze k lyžím, zacvaknutí a zvednutí holí
import * as THREE from 'three';
import {W,V,clamp,lerp,sstep,height,normal,near} from'./env.js?v=19';
import {at} from'./props.js?v=19';
const HD=0,SL=1,EL=2,WL=3,SR=4,ER=5,WR=6,HL=7,KL=8,AL=9,TL=10,HR=11,KR=12,AR=13,TR=14,N=15;
const RAD=[.14,.10,.06,.06,.10,.06,.06,.13,.08,.085,.05,.13,.08,.085,.05];
const MASS=[.8,1.6,.6,.4,1.6,.6,.4,2,1,.8,.5,2,1,.8,.5];
const ST=[[SL,SR],[HL,HR],[SL,HL],[SR,HR],[SL,HR],[SR,HL],[HD,SL],[HD,SR],[SL,EL],[EL,WL],[SR,ER],[ER,WR],[HL,KL],[KL,AL],[HR,KR],[KR,AR],[AL,TL],[AR,TR],[KL,TL],[KR,TR]];
const MIN=[[SL,WL,.22],[SR,WR,.22],[HL,AL,.36],[HR,AR,.36],[KL,KR,.17],[AL,AR,.17],[HD,HL,.52],[HD,HR,.52],[WL,HL,.17],[WR,HR,.17],[WL,WR,.12],[WL,HD,.2],[WR,HD,.2],[EL,HL,.2],[ER,HR,.2],[KL,SL,.30],[KR,SR,.30],[SL,KR,.32],[SR,KL,.32]];
const a=V(),b=V(),c=V(),f=V(),n=V(),q=new THREE.Quaternion(),UP=V(0,1,0);
export function orientQ(out,yaw,nn){const y=nn.clone().normalize(),z=V(Math.sin(yaw),0,Math.cos(yaw));z.addScaledVector(y,-z.dot(y)).normalize();const x=V().crossVectors(y,z);return out.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))}
// [čas, pánev y,z, boky, trup, kolena, levá noha, pravá noha, levá ruka, pravá ruka]
const FL=[-.15,0,0,0],FR=[.15,0,0,0];
const PRONE=[[0,.17,.10,1.45,1.50,-1.3,[-.13,.13,.92,-1.35],[.13,.13,.92,-1.35],[-.34,.08,-.52],[.34,.08,-.52]],
 [.17,.18,.10,1.38,1.32,-1.3,[-.13,.13,.90,-1.35],[.13,.13,.90,-1.35],[-.27,.05,-.38],[.27,.05,-.38]],
 [.42,.44,.22,1.12,1.16,-1.2,[-.14,.11,.66,-1.35],[.14,.11,.66,-1.35],[-.25,.05,-.44],[.25,.05,-.44]],
 [.60,.47,.18,.55,.80,-.6,[-.15,.11,.60,-1.3],[.16,0,-.14,0],[-.30,.05,-.40],[.20,.56,-.24]],
 [.75,.56,.12,.45,.72,-.1,[-.15,.09,.40,-.9],[.16,0,-.08,0],[-.18,.52,-.18],[.20,.58,-.22]],
 [.88,.76,.13,.48,.74,.25,FL,FR,[-.19,.62,-.20],[.19,.62,-.20]],
 [1,.93,.04,.10,.16,.25,FL,FR,[-.30,.84,-.10],[.30,.84,-.10]]];
const SUPINE=[[0,.15,.10,-1.42,-1.45,1.1,[-.14,.06,-.78,1.2],[.14,.06,-.74,1.2],[-.42,.07,.25],[.42,.07,.25]],
 [.20,.15,.08,-1.0,-.62,1.3,[-.14,.02,-.66,.45],[.14,.01,-.56,.2],[-.32,.06,.36],[.32,.06,.36]],
 [.40,.17,.05,-.30,.34,1.4,[-.14,0,-.46,0],[.14,0,-.42,0],[-.24,.30,-.38],[.27,.10,.24]],
 [.58,.33,.16,.35,.90,.8,[-.15,0,-.16,0],[.15,0,-.12,0],[-.20,.34,-.46],[.32,.06,.22]],
 [.74,.52,.18,.50,.98,.4,[-.15,0,-.04,0],[.15,0,-.03,0],[-.18,.48,-.34],[.19,.48,-.34]],
 [.88,.77,.13,.46,.72,.25,FL,FR,[-.19,.62,-.20],[.19,.62,-.20]],
 [1,.93,.04,.10,.16,.25,FL,FR,[-.30,.84,-.10],[.30,.84,-.10]]];
const STAND=PRONE[6],BEND=[1,.60,.20,.80,1.28,.3,FL,FR,[-.36,.09,-.30],[.36,.09,-.30]],GRIP=[1,.90,.06,.16,.30,.25,FL,FR,[-.42,1.02,-.34],[.42,1.02,-.34]];
const mixR=(x,y,k)=>Array.isArray(x)?x.map((v,i)=>mixR(v,y[i],k)):lerp(x,y,k),ease=k=>k*k*(3-2*k);
function key(K,u){let i=0;while(i<K.length-2&&u>K[i+1][0])i++;return mixR(K[i],K[i+1],ease(clamp((u-K[i][0])/(K[i+1][0]-K[i][0]),0,1)))}
const toU=(r,w,on)=>({w,pel:V(0,r[1],r[2]),hp:r[3],cp:r[4],kh:r[5],f:[r[6].slice(),r[7].slice()],h:[V(...r[8]),V(...r[9])],on});
export class Fall{
  constructor(k,scene,fx){this.k=k;this.sc=scene;this.fx=fx;this.p=[];this.o=[];for(let i=0;i<N;i++){this.p.push(V());this.o.push(V())}this.len=null;this.cen=V();this.vel=V();this.on=false}
  start(vel,hard=1){const k=this.k,B=k.b,p=this.p;k.g.updateMatrixWorld(true);const g=(n,i)=>B[n].getWorldPosition(p[i]);
    B.head.localToWorld(p[HD].set(0,.10,0));g('uaL',SL);g('faL',EL);g('haL',WL);g('uaR',SR);g('faR',ER);g('haR',WR);g('thL',HL);g('shL',KL);g('ftL',AL);g('thR',HR);g('shR',KR);g('ftR',AR);B.ftL.localToWorld(p[TL].set(0,-.07,-.17));B.ftR.localToWorld(p[TR].set(0,-.07,-.17));
    // délky kostí z klidové kostry
    if(!this.len){const J=W.Jv,r=[];r[HD]=J.head.clone().add(V(0,.10,0));r[SL]=J.sL;r[EL]=J.eL;r[WL]=J.wL;r[SR]=J.sR;r[ER]=J.eR;r[WR]=J.wR;r[HL]=J.hL;r[KL]=J.kL;r[AL]=J.aL;r[HR]=J.hR;r[KR]=J.kR;r[AR]=J.aR;r[TL]=J.aL.clone().add(V(0,-.07,-.17));r[TR]=J.aR.clone().add(V(0,-.07,-.17));this.len=ST.map(([i,j])=>r[i].distanceTo(r[j]))}
    this.cen.addVectors(p[HL],p[HR]).multiplyScalar(.5);const sp=vel.length(),d=vel.clone().setY(0).normalize(),w=V().crossVectors(UP,d).multiplyScalar((2.5+Math.random()*3.5)*clamp(sp/12,.3,1.5)*hard).add(V((Math.random()-.5)*2,(Math.random()-.5)*5,(Math.random()-.5)*2));
    const v0=vel.clone();for(let i=0;i<N;i++){a.subVectors(p[i],this.cen);b.crossVectors(w,a).add(v0);b.x+=(Math.random()-.5)*1.5;b.y+=(Math.random()-.5)*1.5;b.z+=(Math.random()-.5)*1.5;this.o[i].copy(p[i]).addScaledVector(b,-1/120)}
    this.vel.copy(vel);this.t=0;this.still=0;this.ph=0;this.on=true;this.clk=0;this.grab=0;k.lost=true;k.up=null;
    this.gear=[...k.ski,...k.pole].map((o,i)=>{o.updateWorldMatrix(true,false);const m=o.matrixWorld.clone();this.sc.add(o);m.decompose(o.position,o.quaternion,o.scale);return{o,v:vel.clone().multiplyScalar(.7+Math.random()*.4).add(V((Math.random()-.5)*4,2+Math.random()*3,(Math.random()-.5)*4)),w:V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),r:5+Math.random()*7}});this.last=this.cen.clone()}
  hit(p,o,r,cx,cz,R){const dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);if(d<R+r&&d>1e-4){const k=(R+r-d)/d;p.x+=dx*k;p.z+=dz*k;return 1}return 0}
  rag(dt){const P=this.p,O=this.o;this.t+=dt;let imp=0;
    for(let i=0;i<N;i++){const p=P[i],o=O[i];const x=p.x,y=p.y,z=p.z;p.x+=(p.x-o.x)*.9992;p.y+=(p.y-o.y)*.9992-9.81*dt*dt;p.z+=(p.z-o.z)*.9992;o.set(x,y,z)}
    const pf=near(this.cen.x,this.cen.z).a>1?1.8:1;
    for(let it=0;it<7;it++){
      ST.forEach(([i,j],s)=>{const A=P[i],B=P[j],L=this.len[s];a.subVectors(B,A);const d=a.length()||1e-4,k=(d-L)/d,ma=1/MASS[i],mb=1/MASS[j],m=ma+mb;A.addScaledVector(a,k*ma/m);B.addScaledVector(a,-k*mb/m)});
      for(const[i,j,L]of MIN){const A=P[i],B=P[j];a.subVectors(B,A);const d=a.length()||1e-4;if(d<L){const k=(d-L)/d*.5*.6;A.addScaledVector(a,k);B.addScaledVector(a,-k)}}
      // kolena a lokty se neohýbají na druhou stranu
      a.addVectors(P[SL],P[SR]).multiplyScalar(.5);b.addVectors(P[HL],P[HR]).multiplyScalar(.5);a.sub(b);c.subVectors(P[HR],P[HL]);f.crossVectors(a,c).normalize();
      for(const[h,k,e,s]of[[HL,KL,AL,1],[HR,KR,AR,1],[SL,EL,WL,-.6],[SR,ER,WR,-.6]]){a.addVectors(P[h],P[e]).multiplyScalar(.5);b.subVectors(P[k],a);const d=b.dot(f)*Math.sign(s);if(d<.02){const m=(.02-d)*.35*Math.abs(s);P[k].addScaledVector(f,m*Math.sign(s));P[e].addScaledVector(f,-m*.5*Math.sign(s))}}
      for(let i=0;i<N;i++){const p=P[i],y=height(p.x,p.z)+RAD[i]-(pf>1?.05:.02);if(p.y<y){if(it==0){const vy=(O[i].y-p.y)/dt;if(vy>imp)imp=vy}p.y=y}}}
    // překážky
    W.treeGrid(this.cen.x,this.cen.z,t=>{if(this.cen.y<t.y+9)for(let i=0;i<N;i++)this.hit(P[i],0,RAD[i],t.x,t.z,.24*t.s)});for(const o of W.solids)if(Math.abs(o[1]-this.cen.z)<9)for(let i=0;i<N;i++)this.hit(P[i],0,RAD[i],o[0],o[1],o[2]);
    // tření o sníh
    normal(this.cen.x,this.cen.z,1.5,n);let ct=0;for(let i=0;i<N;i++){const p=P[i],o=O[i];if(p.y<height(p.x,p.z)+RAD[i]+.012){ct++;a.subVectors(p,o);const vn=a.dot(n);if(vn<0)a.addScaledVector(n,-vn*.9);const v=a.length()/dt,k=v<.32?0:Math.max(0,1-(9.5+v*.42)*pf*dt/v);o.copy(p).addScaledVector(a,-k)}}
    a.addVectors(P[HL],P[HR]).multiplyScalar(.5);this.vel.lerp(b.subVectors(a,this.cen).divideScalar(dt),.12);this.cen.copy(a);const sp=this.vel.length();
    if(imp>2.6&&this.t-(this.li||0)>.12){this.li=this.t;this.fx.thump(clamp(imp/11,.1,1),this.cen)}
    if(ct>2&&sp>1.2)this.fx.slide(this.cen,this.vel,pf>1);
    // výstroj: letí, dopadne a doklouže poblíž
    this.aim(sp<5||this.t>1.4?1:0,dt,1);
    this.still=sp<.55?this.still+dt:0}
  spotFrom(px_,pz){const m=near(px_,pz),s=clamp(-pz,8,2470),t=at(Math.min(s+30,2470),clamp(m.lat,-m.w*.7,m.w*.7),m.i),y=Math.atan2(-(t.x-px_),-(t.z-pz));this.sy=y+(m.lat>0?.5:-.5);this.spot=V(px_-Math.sin(y)*1.2,0,pz-Math.cos(y)*1.2);W.treeGrid(this.spot.x,this.spot.z,o=>this.hit(this.spot,0,.9,o.x,o.z,.26*o.s));this.spot.y=height(this.spot.x,this.spot.z);this.sn=normal(this.spot.x,this.spot.z,1.5,V());this.sq=orientQ(new THREE.Quaternion(),this.sy,this.sn)}
  aim(on,dt){if(on&&!this.lock)this.spotFrom(this.cen.x,this.cen.z);this.gear.forEach((g,i)=>{if(g.held)return;const o=g.o,p=o.position,gy=height(p.x,p.z);
      if(!on||p.y>gy+.12){g.v.y-=9.8*dt;p.addScaledVector(g.v,dt);o.rotateOnWorldAxis(g.w,g.r*dt);const y=height(p.x,p.z)+.03;if(p.y<y){p.y=y;g.v.multiplyScalar(.75);g.v.y=Math.abs(g.v.y)*.25;g.r*=.55}return}
      const s=i%2?1:-1,ski=i<2;a.set(ski?s*.15:s*.40,ski?0:.03,ski?0:-.34).applyQuaternion(this.sq).add(this.spot);b.subVectors(a,p);b.y=0;const d=b.length(),v=Math.min(d*3.2,9)*dt;if(d>1e-4)p.addScaledVector(b,Math.min(1,v/d));p.y=height(p.x,p.z)+(ski?.0:.03);
      q.copy(this.sq);if(!ski)q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(1.5,0,s*.12)));o.quaternion.slerp(q,1-Math.exp(-dt*4.5));if(d>.6&&Math.random()<.25)this.fx.dust(p)})}
  begin(){const P=this.p,k=this.k;this.ph=1;this.T=0;this.lock=1;a.addVectors(P[SL],P[SR]).multiplyScalar(.5);b.addVectors(P[HL],P[HR]).multiplyScalar(.5);const ax=a.clone().sub(b);c.subVectors(P[HR],P[HL]);f.crossVectors(ax,c).normalize();this.back=f.y>0;
    const s=this.back?-1:1;this.y0=Math.atan2(-ax.x*s,-ax.z*s);this.r0=V(b.x-Math.sin(this.y0)*.10,0,b.z-Math.cos(this.y0)*.10);this.spotFrom(b.x,b.z);
    k.g.updateMatrixWorld(true);this.snap={};for(const n in k.b){const B=k.b[n];this.snap[n]=[B.getWorldPosition(V()),B.getWorldQuaternion(new THREE.Quaternion())]}
    k.pd[0].set(-.3,-.6,.7);k.pd[1].set(.3,-.6,.7)}
  up(dt){const k=this.k;this.T+=dt;const T=this.T;this.aim(1,dt);const tA=this.back?2.7:2.5,tB=tA+.75,D=Math.hypot(this.spot.x-this.r0.x,this.spot.z-this.r0.z),tW=tB+D/.95+.25,tI=tW+1.15,tP=tI+1.15,tS=tP+.35;
    let r,w=1,on=[0,0],kp=0,yaw=this.y0;const t=T;
    if(T<tA)r=key(this.back?SUPINE:PRONE,T/tA);
    else if(T<tB){r=mixR(STAND,STAND,0);const e=Math.sin((T-tA)/(tB-tA)*Math.PI);r[8]=mixR(r[8],[-.08,1.14+Math.sin(t*19)*.09,-.24],e);r[9]=mixR(r[9],[.10,.92-Math.sin(t*19)*.09,-.24],e);r[4]+=e*(.10+Math.sin(t*19)*.03);if(Math.random()<.5)this.fx.brush(k.g.position)}
    else if(T<tW){kp=ease(clamp((T-tB)/(tW-tB),0,1));r=mixR(STAND,STAND,0);const ph=kp*D/.42*Math.PI,m=Math.min(1,kp*8,(1-kp)*8);r[6]=[-.13,Math.max(0,Math.sin(ph))*.11*m,Math.cos(ph)*.17*m,-Math.sin(ph)*.12*m];r[7]=[.13,Math.max(0,-Math.sin(ph))*.11*m,-Math.cos(ph)*.17*m,Math.sin(ph)*.12*m];r[1]-=.035+Math.abs(Math.cos(ph))*.03*m;r[4]+=.12;r[8][2]-=Math.cos(ph)*.16*m;r[9][2]+=Math.cos(ph)*.16*m;yaw=this.y0+Math.atan2(Math.sin(this.sy-this.y0),Math.cos(this.sy-this.y0))*ease(clamp((T-tB)/(tW-tB)*1.25,0,1));
      const st=Math.floor(ph/Math.PI);if(st!=this.st){this.st=st;this.fx.stepS(k.g.position)}}
    else{kp=1;yaw=this.sy;if(T<tI){const e=(T-tW)/(tI-tW);r=mixR(STAND,STAND,0);r[4]+=.34*Math.sin(e*Math.PI);r[1]-=.05;for(let i=0;i<2;i++){const u=clamp(e*2-i,0,1);r[6+i]=[i?.15:-.15,Math.sin(u*Math.PI)*.17,-Math.sin(u*Math.PI)*.05,Math.sin(u*Math.PI)*.35*(u<.6?-1:.4)];on[i]=u>.5?1:u*2;if(u>.93&&this.clk<=i){this.clk=i+1;this.fx.click()}}}
      else{on=[1,1];if(T<tP){const e=(T-tI)/(tP-tI);r=e<.5?mixR(STAND,BEND,ease(e*2)):mixR(BEND,GRIP,ease(e*2-1));if(e>.5&&!this.grab){this.grab=1;this.gear[2].held=this.gear[3].held=1;this.gt=T}}else{r=mixR(GRIP,GRIP,0);w=1-ease(clamp((T-tP)/(tS-tP),0,1))}}}
    const root=k.g.position;root.set(lerp(this.r0.x,this.spot.x,kp),0,lerp(this.r0.z,this.spot.z,kp));root.y=height(root.x,root.z)-.01;normal(root.x,root.z,1.5,n);orientQ(k.g.quaternion,yaw,n);
    k.up=toU(r,w,on);const P=k.p;for(const x of['lean','tuck','air','twist','brake','flail','plL','plR','look'])P[x]=0;P.crouch=.28;P.sus=0;k.ter=null;k.pose();
    // plynulý přechod z polohy po pádu
    if(T<.55){const e=ease(clamp(T/.55,0,1)),iq=k.g.quaternion.clone().invert();for(const nm in k.b){const B=k.b[nm],S=this.snap[nm];a.copy(B.position).applyQuaternion(k.g.quaternion).add(root).lerp(S[0],1-e).sub(root).applyQuaternion(iq);B.position.copy(a);q.copy(k.g.quaternion).multiply(B.quaternion).slerp(S[1],1-e).premultiply(iq);B.quaternion.copy(q)}}
    if(this.grab){k.g.updateMatrixWorld(true);const e=clamp((T-this.gt)/.12,0,1);for(let i=0;i<2;i++){const o=this.gear[2+i].o,h=k.ph[i];a.copy(h.p);k.g.localToWorld(a);o.position.lerp(a,e);q.copy(k.g.quaternion).multiply(h.q);o.quaternion.slerp(q,e)}}
    this.cen.copy(root).addScaledVector(UP,.5);this.yaw=yaw;return T>=tS}
  // fyzikální krok; vrací true, jakmile začne vstávat (pak se volá up())
  step(dt,fast){if(!this.ph){this.rag(dt);if(this.t>1&&this.still>.3||this.t>6.5||fast&&this.t>.8&&this.vel.length()<2.2){this.ragPose();this.begin()}}return !!this.ph}
  ragPose(){const k=this.k,P=this.p,g=k.g;g.position.copy(this.cen);g.quaternion.identity();const L=i=>V().subVectors(P[i],g.position),p=P.map((_,i)=>L(i));
    const ms=p[SL].clone().add(p[SR]).multiplyScalar(.5),mh=p[HL].clone().add(p[HR]).multiplyScalar(.5),up=ms.clone().sub(mh).normalize(),rs=p[SR].clone().sub(p[SL]),rh=p[HR].clone().sub(p[HL]),fs=V().crossVectors(up,rs).normalize(),fh=V().crossVectors(up,rh).normalize();
    k.set('hip',mh.clone().addScaledVector(up,.03),up,fh);k.set('chest',ms.clone().addScaledVector(up,-.14),up,fs);const nk=ms.clone().addScaledVector(up,.08);const hd=p[HD].clone().sub(nk).normalize().lerp(up,.35).normalize();k.set('head',nk.clone().addScaledVector(hd,.10),hd,fs);
    const ah=up.clone().add(fs);for(const[S,s,e,w,h,kn,an,t]of[['L',SL,EL,WL,HL,KL,AL,TL],['R',SR,ER,WR,HR,KR,AR,TR]]){const ua=p[e].clone().sub(p[s]),fa=p[w].clone().sub(p[e]);k.set('ua'+S,p[s],ua,ah);k.set('fa'+S,p[e],fa,ah);k.set('ha'+S,p[w],fa,ah);
      const kh=p[kn].clone().addScaledVector(p[h],-.5).addScaledVector(p[an],-.5).multiplyScalar(6).add(fh);k.set('th'+S,p[h],p[kn].clone().sub(p[h]),kh);k.set('sh'+S,p[kn],p[an].clone().sub(p[kn]),kh);k.set('ft'+S,p[an],p[kn].clone().sub(p[an]),p[t].clone().sub(p[an]))}}
  finish(){const k=this.k;this.on=false;this.lock=0;k.lost=false;k.up=null;k.g.add(...k.ski,...k.pole);for(const o of[...k.ski,...k.pole])o.scale.set(1,1,1);k.pose()}
}
