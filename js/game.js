// Postup hráčem: vločky, úkoly, medaile, výbava, duch nejlepší jízdy a opakovaný záběr
import * as THREE from 'three';
import {W,V,clamp,lerp,height,fogU} from'./env.js?v=19';
import {Skier,SKIS,FITS} from'./skier.js?v=19';
export const MED={free0:[107,119,136],free1:[101,112,128],free2:[120,132,150],gs:[134,148,168],dh:[96,104,118],free3:[96,104,118],free4:[112,124,145],free5:[102,112,130]};
export const MN=['Zlatá','Stříbrná','Bronzová'],MC=['#e2b012','#9fb0bd','#b9713a'];
export const medal=(k,t)=>t?MED[k].findIndex(x=>t<=x):-1;
export const TASKS=[
 ['cisto0','Projeďte Hrotovou bez pádu',150,e=>e.fin&&e.pl==0&&!e.falls&&!e.race],
 ['cisto1','Projeďte Medvědí bez pádu',120,e=>e.fin&&e.pl==1&&!e.falls],
 ['cisto2','Zvládněte Komín s boulemi bez pádu',250,e=>e.fin&&e.pl==2&&!e.falls],
 ['v100','Rozjeďte to na 100 km/h',120,e=>e.top>=100],
 ['v125','Rozjeďte to na 125 km/h',300,e=>e.top>=125],
 ['sjezd','Dojeďte závodní sjezd bez pádu',300,e=>e.fin&&e.race==2&&!e.falls],
 ['past','Projeďte měřením na Lavině přes 130 km/h',350,e=>e.trap>=130],
 ['les','Projeďte Liščí stezku bez pádu',250,e=>e.fin&&e.pl==4&&!e.falls&&!e.race],
 ['park','Udělejte ve Vlnobití pět skoků v jedné jízdě',250,e=>e.parkJ>=5],
 ['v360','Skočte vrut 360°',150,e=>e.spin>=360],
 ['v720','Skočte vrut 720°',400,e=>e.spin>=720],
 ['salto','Dejte zadní salto',250,e=>e.flip<0],
 ['kombo','Spojte salto s vrutem v jednom skoku',400,e=>e.flip&&e.spin>=180],
 ['vzduch','Buďte ve vzduchu 2 sekundy',200,e=>e.airT>=2],
 ['prasan','Ujeďte 600 metrů v prašanu na jednu jízdu',200,e=>e.powder>=600],
 ['tesne','Prosvištěte pětkrát těsně kolem stromu',200,e=>e.near>=5],
 ['brany','Dojeďte slalom bez minuté brány',300,e=>e.fin&&e.race&&!e.pen],
 ['noc','Dojeďte do cíle pod reflektory',150,e=>e.fin&&e.tod==2],
 ['duch','Porazte svého ducha',250,e=>e.beat],
 ['lavina','Utečte lavině až do cíle',500,e=>e.av],
 ['grab','Držte grab ve vzduchu celou sekundu',200,e=>e.grab>=1],
 ['kombo4','Dostaňte kombo na ×4',250,e=>e.combo>=4],
 ['serie','Splňte denní výzvu tři dny po sobě',500,e=>e.day>=3],
 ['vlocky10','Najděte 10 zlatých vloček',300,e=>e.zv>=10],
 ['vlocky30','Najděte všech 30 zlatých vloček',1500,e=>e.zv>=30]];
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
export class Prog{
  constructor(store,ui){this.s=store;this.ui=ui;this.fl=store.get('fl',0);this.done=new Set(store.get('done',[]));this.own=new Set(store.get('own',['s0']));this.ski=store.get('ski',0);if(!this.own.has('s'+this.ski))this.ski=0}
  save(){this.s.set('fl',this.fl);this.s.set('done',[...this.done]);this.s.set('own',[...this.own]);this.s.set('ski',this.ski)}
  add(n){this.fl+=Math.round(n);this.save()}
  ev(e){for(const[id,t,x,f]of TASKS)if(!this.done.has(id)&&f(e)){this.done.add(id);this.add(x);this.ui.toast('Úkol splněn: '+t+'  +'+x+' vloček','good');this.ui.coin()}}
  tasks(best){$('tl').replaceChildren(...TASKS.map(([id,t,x])=>{const d=el('div',this.done.has(id)?'ok':'');d.append(el('span','',t),el('b','',this.done.has(id)?'Hotovo':'+'+x));return d}));
    $('ml').replaceChildren(...[['free0','Hrotová'],['free1','Medvědí'],['free2','Komín'],['free4','Liščí stezka'],['free5','Vlnobití'],['gs','Obří slalom'],['dh','Sjezd']].map(([k,n])=>{const m=medal(k,best[k]),d=el('div'),i=el('i');i.style.background=m<0?'#0d182522':MC[m];const nx=m==0?null:MED[k][m<0?2:m-1];d.append(i,el('span','',n),el('b','',best[k]?this.ui.fmt(best[k]):'–'),el('small','',m==0?'Zlato máte':MN[m<0?2:m-1]+' do '+this.ui.fmt(nx)));return d}))}
  shop(){const it=[...SKIS.map((k,i)=>({id:'s'+i,n:'Lyže '+k.n,d:k.d,p:k.p,c:k.c,on:this.ski==i,use:()=>{this.ski=i;this.save();this.ui.ski(i)}})),...[['Zlatá',1200],['Ledová',1200],['Duhová',2000],['Neonová',1600]].map(([n,p],j)=>({id:'f'+(6+j),n:'Kombinéza '+n,d:'Jen pro parádu',p,c:FITS[6+j],on:this.ui.fitNow()==6+j,use:()=>this.ui.fit(6+j)}))];
    $('fc').textContent=this.fl+' vloček';$('sl').replaceChildren(...it.map(o=>{const h=this.own.has(o.id)||!o.p,b=el('button',o.on?'on':''),i=el('i'),t=el('span');i.style.background=`linear-gradient(135deg,${o.c[0]} 0 45%,${o.c[1]} 45% 78%,${o.c[2]} 78%)`;t.append(el('b','',o.n),el('small','',o.d));b.append(i,t,el('em','',o.on?'Používáte':h?'Vzít si':o.p+' vloček'));b.disabled=!h&&this.fl<o.p;b.onclick=()=>{if(!h){this.fl-=o.p;this.own.add(o.id);this.ui.coin()}o.use();this.save();this.shop()};return b}))}
}
// ---------- duch ----------
export class Ghost{
  constructor(scene,store){this.st=store;this.k=new Skier(1,true);const m=new THREE.MeshBasicMaterial({color:0x7fc4ff,transparent:true,opacity:.34,depthWrite:false,blending:THREE.NormalBlending});m.fog=false;this.k.g.traverse(o=>{if(o.isMesh){o.material=m;o.castShadow=o.receiveShadow=false;o.renderOrder=4}});this.k.g.visible=false;scene.add(this.k.g);this.d=null;this.rec=[]}
  sel(key){this.d=this.st.get('gh_'+key,null);this.key=key;this.i=0}
  begin(){this.rec=[];this.n=0;this.d=null;this.key=null;this.k.g.visible=false}
  record(t,P){if(t>=this.n*.1&&this.n<2400){this.n++;const r=Math.round;this.rec.push(r(P.pos.x*10),r(P.pos.y*20),r(P.pos.z*10),r(P.yaw*200),r(P.lean*100),r(P.tuck*20)+(P.gr?0:100)+(P.crash?200:0),r(P.spin*50),r(P.flip*50))}}
  save(key){this.st.set('gh_'+key,this.rec)}
  upd(t,show,orient){const d=this.d,k=this.k;if(!d||!show){k.g.visible=false;return}const f=t/.1,i=Math.min(f|0,d.length/8-2);if(i<0||f>d.length/8+15){k.g.visible=false;return}const u=clamp(f-i,0,1),g=j=>lerp(d[i*8+j],d[i*8+8+j],u);k.g.visible=true;const p=k.g.position.set(g(0)/10,g(1)/20,g(2)/10),fl=d[i*8+5],air=fl%200>=100?1:0;
    if(!air)p.y=height(p.x,p.z);orient(k.g,(d[i*8+3]+Math.atan2(Math.sin((d[i*8+11]-d[i*8+3])/200),Math.cos((d[i*8+11]-d[i*8+3])/200))*200*u)/200+(air?g(6)/50:0));if(air&&g(7)){p.y+=.85;k.g.rotateX(-g(7)/50);k.g.translateY(-.85)}
    k.p.lean+=(g(4)/100-k.p.lean)*.3;k.p.tuck=(fl%100)/20;k.p.air+=(air-k.p.air)*.2;k.p.crouch=.4;k.p.t+=.016;k.p.flail=fl>=200?.8:0;k.pose()}
  // náskok (+ ztráta) proti duchovi ve stejném místě trati
  delta(t,z){const d=this.d;if(!d)return null;const n=d.length/8;while(this.i<n-1&&d[this.i*8+2]/10>z)this.i++;while(this.i>0&&d[(this.i-1)*8+2]/10<=z)this.i--;if(this.i<1||this.i>=n-1)return null;const a=d[this.i*8-6]/10,b=d[this.i*8+2]/10;return t-(this.i-1+clamp((a-z)/(a-b||1),0,1))*.1}
}
// ---------- opakovaný záběr ----------
const F=150,NF=600,q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),v1=V(),v2=V();
export class Replay{
  constructor(){this.b=new Float32Array(F*NF);this.n=0;this.on=false}
  clear(){this.n=0;this.mark=0}
  rec(k,P,dt){const o=(this.n%NF)*F,b=this.b;let i=o;const T=(p,q)=>{b[i++]=p.x;b[i++]=p.y;b[i++]=p.z;b[i++]=q.x;b[i++]=q.y;b[i++]=q.z;b[i++]=q.w};T(k.g.position,k.g.quaternion);for(const n in k.b)T(k.b[n].position,k.b[n].quaternion);for(const g of[...k.ski,...k.pole]){if(g.parent===k.g){v1.copy(g.position).applyQuaternion(k.g.quaternion).add(k.g.position);q1.copy(k.g.quaternion).multiply(g.quaternion);T(v1,q1)}else T(g.position,g.quaternion)}b[i++]=P.pos.x;b[i++]=P.pos.y;b[i++]=P.pos.z;b[i++]=P.vel.length();b[i++]=P.gr?1:0;b[i++]=dt;b[i++]=P.vel.x;b[i++]=P.vel.z;this.n++}
  start(k){const lo=Math.max(0,this.n-NF+2);if(this.n-lo<60)return false;let a=lo,z=this.n-1;if(this.mark&&this.mark>lo+20){a=Math.max(lo,this.mark-150);z=Math.min(this.n-1,this.mark+230)}else a=Math.max(lo,z-420);this.a=a;this.z=z;this.t=a;this.on=true;this.cut=-1;this.k=k;return true}
  // vrací false po skončení
  step(dt,cam,emit){const k=this.k,b=this.b,fr=(i,o)=>b[(clamp(i|0,this.a,this.z)%NF)*F+o];const st=b[((this.t|0)%NF)*F+F-3+0]||1/60;this.t+=.42*dt/Math.max(1/120,fr(this.t,145)||1/60);if(this.t>=this.z)return false;const i0=this.t|0,u=this.t-i0,A=(i0%NF)*F,B=((i0+1)%NF)*F;let i=0;const T=(p,q)=>{p.set(lerp(b[A+i],b[B+i],u),lerp(b[A+i+1],b[B+i+1],u),lerp(b[A+i+2],b[B+i+2],u));q1.set(b[A+i+3],b[A+i+4],b[A+i+5],b[A+i+6]);q2.set(b[B+i+3],b[B+i+4],b[B+i+5],b[B+i+6]);q.copy(q1.slerp(q2,u));i+=7};
    T(k.g.position,k.g.quaternion);for(const n in k.b)T(k.b[n].position,k.b[n].quaternion);const iq=k.g.quaternion.clone().invert();for(const g of[...k.ski,...k.pole]){T(v2,g.quaternion);if(g.parent===k.g){g.position.copy(v2).sub(k.g.position).applyQuaternion(iq);g.quaternion.premultiply(iq)}else g.position.copy(v2)}
    const p=v1.set(fr(i0,140),fr(i0,141),fr(i0,142)),sp=fr(i0,143),gr=fr(i0,144),vx=fr(i0,146),vz=fr(i0,147);const e=(this.t-this.a)/(this.z-this.a),cut=Math.min(2,e*3|0);const hx=k.b.hip.position.clone().applyQuaternion(k.g.quaternion).add(k.g.position);
    if(cut!=this.cut){this.cut=cut;const m=this.a+(cut+.62)/3*(this.z-this.a);this.c=V(fr(m,140),0,fr(m,142));const d=V(fr(m,146),0,fr(m,147)).normalize();if(!d.lengthSq())d.set(0,0,-1);this.d=d;const s=cut%2?-1:1;this.c.x+=-d.z*5.2*s;this.c.z+=d.x*5.2*s;this.c.y=height(this.c.x,this.c.z)+(cut==0?.55:1.9)}
    if(cut==1){const an=Math.atan2(vx,vz)+.5+(e*3-1)*2.0;cam.position.set(hx.x+Math.sin(an)*3.7,0,hx.z+Math.cos(an)*3.7);cam.position.y=Math.max(height(cam.position.x,cam.position.z)+.4,hx.y+.35);cam.fov=46}else{cam.position.copy(this.c);cam.fov=clamp(2*Math.atan(2.1/Math.max(3,cam.position.distanceTo(hx)))*57.3,9,52)}
    cam.lookAt(hx);cam.updateProjectionMatrix();
    if(gr&&sp>3)for(let j=0;j<sp*.5;j++)if(Math.random()<.5)emit(p.x+(Math.random()-.5)*.6-vx*.03,p.y+.05,p.z+(Math.random()-.5)*.6-vz*.03,vx*.25+(Math.random()-.5)*2,.6+Math.random()*2,vz*.25+(Math.random()-.5)*2,Math.random()<.25?.14:.014,Math.random()<.25?.2:.9,Math.random()<.25?1:0);return true}
}
