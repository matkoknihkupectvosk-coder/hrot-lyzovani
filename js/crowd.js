// Cílové prostory a diváci: fandící dav (instance s vlastním oblečením), tribuny, stany, vlajky, tabule s časem
import * as THREE from 'three';
import {LITE,W,V,std,height,pw,rng,clamp} from'./env.js?v=18';
import {kit,Skier,bake,crowdMat,FITS} from'./skier.js?v=18';
import {at,head} from'./props.js?v=18';
const CAP=[24,24,24,19,12.5,22];
export const FEN0=2322,FEN1=2478;
export const fence=(i,s)=>Math.min(pw(i,s)-1,CAP[i]);
const D='#1d2126',SN='#e6edf5',WD='#6b4428',WD2='#4a2e1b',GR='#8b959e';
export function crowd(scene,arch,text){
  const mat=std({vertexColors:true,roughness:.5,metalness:.15},null,'std'),matte=std({vertexColors:true,roughness:.9,envMapIntensity:.3},null,'std'),T=W.crT={value:0},r=rng(909);
  const mesh=(g,m,par=scene)=>{const q=new THREE.Mesh(g,m);q.castShadow=q.receiveShadow=true;par.add(q);return q};
  // --- lidé ---
  const [base,base2]=['cr','cr2'].map(lo=>{const k=new Skier(0,lo);k.lost=true;k.p.crouch=.02;k.p.cheer=0;k.pose();const a=bake(k);k.p.cheer=1;k.p.t=0;k.pose();const b=bake(k);a.setAttribute('posB',b.attributes.position);a.setAttribute('nrmB',b.attributes.normal);return a});
  const col=[...FITS,['#a8231c','#a8231c','#f1f1f1','#22314d'],['#244b8f','#e9e4d8','#c43a2e','#2a2d33'],['#3f6b3a','#26331f','#e0b13a','#4a3b2a'],['#d9d2c3','#6e5a45','#b0412f','#2c2a28'],['#e2762b','#253a5e','#f4f4f4','#1c2230'],['#5b8fb3','#e8eef2','#17324a','#39424c']].map(f=>f.map(c=>new THREE.Color(c)));
  W.crowds=[];const NR=LITE?1:15;
  const group=(all,fin=0)=>{if(LITE)all=all.filter((_,i)=>i%9<5);const ch={};for(const o of all){const k=Math.floor(-o.p.z/22)+'_'+Math.round(o.p.x/30);(ch[k]||(ch[k]=[])).push(o)}for(const k in ch)part(ch[k],fin)};
  const part=(list,fin)=>{const mk=base=>{const g=new THREE.BufferGeometry();for(const k in base.attributes)g.setAttribute(k,base.attributes[k]);g.setIndex(base.index);g.boundingSphere=new THREE.Sphere(V(0,1,0),1.5);return g},g=mk(base),g2=mk(base2),n=list.length,C=new Float32Array(n*4),pack=c=>Math.round(Math.sqrt(c.r)*255)+256*Math.round(Math.sqrt(c.g)*255)+65536*Math.round(Math.sqrt(c.b)*255),ph=new Float32Array(n*2),u={value:.1},cm=crowdMat(u,T),im=new THREE.InstancedMesh(g,cm,n),i2=new THREE.InstancedMesh(g2,cm,n),c=V(),Q=new THREE.Quaternion(),E=new THREE.Euler();
    list.forEach((o,i)=>{const h=.88+r()*.16;im.setMatrixAt(i,new THREE.Matrix4().compose(o.p,Q.setFromEuler(E.set(0,o.y+(r()-.5)*.7,0)),V(h*(.96+r()*.1),h,h)));const f=col[r()*col.length|0],f2=col[r()*col.length|0];for(let k=0;k<4;k++)C[i*4+k]=pack((k==3?f2:f)[k]);ph[i*2]=r();ph[i*2+1]=r();c.add(o.p)});
    const aK=new THREE.InstancedBufferAttribute(C,4),aP=new THREE.InstancedBufferAttribute(ph,2);for(const q of[g,g2]){q.setAttribute('iK',aK);q.setAttribute('iP',aP)}i2.instanceMatrix=im.instanceMatrix;i2.receiveShadow=true;i2.visible=false;im.castShadow=true;im.receiveShadow=true;im.computeBoundingSphere();i2.boundingSphere=im.boundingSphere;scene.add(im,i2);c.divideScalar(n);W.crowds.push({im,i2,u,c,n,R:im.boundingSphere.radius,fin})};
  // postaví řadu lidí podél trati; oy = natočení k trati
  const row=(out,pi,sd,s0,s1,off,rows,dens)=>{for(let k=0;k<rows;k++)for(let s=s0+r();s<s1;s+=(.72+r()*.5)/dens){if(r()<k*.16)continue;const p=at(s,sd*(off(s)+k*.78+r()*.3),pi);p.y-=.03;out.push({p,y:head(s,pi)+sd*1.35+(r()-.5)*.2})}};
  // --- vlajky ---
  const flags=[];const flag=(s,l,pi,c)=>flags.push([at(s,l,pi),c]);
  // --- tabule s časem ---
  const cv=document.createElement('canvas');cv.width=768;cv.height=320;const x=cv.getContext('2d'),tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=LITE?2:8;
  W.board=(t,a='CÍL')=>{x.fillStyle='#05070a';x.fillRect(0,0,768,320);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffffff';x.font='italic 800 78px "Barlow Condensed",Impact,sans-serif';x.fillText(a,384,66);x.fillStyle='#ffb21c';x.font='900 190px "Barlow Condensed",Impact,sans-serif';x.fillText(t,384,212);tx.needsUpdate=true};W.board('0:00,00');
  const led=new THREE.MeshBasicMaterial({map:tx});
  const F=(s,l,pi)=>{const g=new THREE.Group();g.position.copy(at(s,l,pi));g.rotation.y=head(s,pi);scene.add(g);return g};
  const tent=(s,l,pi,c1,c2,ry)=>{const g=F(s,l,pi),k=kit();g.rotation.y+=ry;for(const a of[-1,1])for(const b of[-1,1])k.cyl(GR,.03,.03,3,[a*1.45,.95,b*1.45]);
    const cone=(c,y,h,R)=>{const q=new THREE.ConeGeometry(R,h,4,1,true);q.rotateY(Math.PI/4);k.add(q,c,[0,y,0])};cone(c1,3.05,1.2,2.3);k.box(c2,3.25,.34,.03,[0,2.32,1.63]).box(c2,3.25,.34,.03,[0,2.32,-1.63]).box(c2,.03,.34,3.25,[1.63,2.32,0]).box(c2,.03,.34,3.25,[-1.63,2.32,0]).box(c1,3,2.1,.03,[0,1.2,-1.5]);
    k.rbox(WD,2.9,.08,.7,[0,1.05,1.25],[0,0,0],.02).rbox(c1,2.8,1,.05,[0,.5,1.5],[0,0,0],.02);for(let i=0;i<9;i++)k.cyl(['#f4f4f4','#c43a2e','#3a78c4'][i%3],.045,.038,.11,[-1.2+i*.3,1.15,1.15+(i%2)*.2]);k.cyl('#b9c0c6',.16,.16,.42,[.95,1.3,.95],[0,0,0],20).cyl(D,.05,.05,.08,[.95,1.55,.95]);k.add(new THREE.SphereGeometry(.12,10,6),SN,[0,3.66,0]);
    const m=mesh(k.geo(),matte,g);m.material=tentM;W.solids.push([g.position.x,g.position.z,1.7])};const tentM=std({vertexColors:true,roughness:.8,side:THREE.DoubleSide,envMapIntensity:.4},null,'std');
  const stand=(out,s,sd,pi,c,L=22,N=5)=>{const l=fence(pi,s)+3.4,g=F(s,sd*l,pi),k=kit();g.rotation.y+=sd>0?-Math.PI/2:Math.PI/2; // místní +z míří k trati
    // stupně stoupají od trati (−z)
    for(let i=0;i<N;i++){const y=.5+i*.45,z=-i*.85;k.rbox('#9aa3ab',L,.06,.8,[0,y,z],[0,0,0],.015).rbox(c,L,.07,.3,[0,y+.42,z-.2],[0,0,0],.02).box('#7d868e',L,.42,.03,[0,y-.2,z+.4]);for(let q=0;q<=8;q++)k.cyl(GR,.03,.03,y+1,[-L/2+.1+q*(L-.2)/8,(y-1)/2,z-.3],[0,0,0],8);
      for(let q=-L/2+.4;q<L/2-.3;q+=.62+r()*.25)if(r()<.86){const p=V(q,y+.03,z+.12);out.push({g,p})}}
    const zb=-N*.85+.35,yb=.5+N*.45;for(let q=0;q<=8;q++)k.cyl(GR,.035,.035,yb+3.4,[-L/2+.1+q*(L-.2)/8,(yb+3.4)/2-1+.0,zb]);k.rbox(c,L+.6,.07,5.4,[0,yb+2.55,zb+2.35],[.10,0,0],.02).rbox(SN,L+.6,.10,5.4,[0,yb+2.64,zb+2.35],[.10,0,0],.04).box(c,L,yb+1.9,.04,[0,(yb+1.9)/2,zb-.03]);for(const e of[-1,1])k.rod(GR,[e*L/2,1.4,.4],[e*L/2,yb+.95,zb],.025).rod(GR,[e*L/2,.4,.4],[e*L/2,1.4,.4],.025);
    mesh(k.geo(),mat,g);g.updateMatrixWorld();for(let q=-L/2;q<=L/2;q+=3){const p=g.localToWorld(V(q,0,-1.8));W.solids.push([p.x,p.z,2.2])}};
  const board=(s,sd,pi,c)=>{const g=F(s,sd*(fence(pi,s)+3.2),pi),k=kit();g.rotation.y+=sd*.22;for(const a of[-1,1])k.cyl(GR,.10,.12,6.4,[a*2.2,2.2,-.2]);k.rbox(D,5.6,2.6,.25,[0,4.6,0],[0,0,0],.05).rbox(c,5.7,.22,.32,[0,3.2,0],[0,0,0],.04).rbox(SN,5.75,.18,.45,[0,5.98,0],[0,0,0],.07);mesh(k.geo(),mat,g);const b=new THREE.Mesh(new THREE.PlaneGeometry(5.3,2.21),led);b.position.set(0,4.62,.14);g.add(b);W.solids.push([g.position.x,g.position.z,.5])};
  // --- cíle ---
  const FIN=[{pi:0,c:'#0f4fa8',c2:'#e8541c',t:'HROT  ·  LYŽE Z HOR  ·  HROT  ·  LYŽE Z HOR',rows:3,d:1,s0:2382,s1:2456},{pi:3,c:'#b3141f',c2:'#f4d21c',t:'LAVINA  ·  ZÁVODNÍ SJEZD  ·  LAVINA  ·  HROT',rows:3,d:1.15,s0:2376,s1:2462},{pi:4,c:'#23703a',c2:'#e8762b',t:'LIŠČÍ STEZKA  ·  HROT  ·  LIŠČÍ STEZKA  ·  HROT',rows:2,d:.75,s0:2384,s1:2432},{pi:5,c:'#6d28a8',c2:'#19c2c9',t:'VLNOBITÍ  ·  SNOWPARK  ·  VLNOBITÍ  ·  HROT',rows:3,d:.95,s0:2380,s1:2444}];
  for(const f of FIN){const{pi}=f,out=[],st=[];
    // mantinely s nápisy
    const t=text(f.t,2048,128,f.c,'#ffffff',.62);t.wrapS=THREE.RepeatWrapping;const g=[],u=[],ix=[],pk=kit();let b=0;for(const sd of[-1,1]){let L=0,q=null;for(let s=FEN0;s<=FEN1;s+=3){const p=at(s,sd*fence(pi,s),pi);if(q)L+=p.distanceTo(q);q=p;g.push(p.x,p.y-.05,p.z,p.x,p.y+1.05,p.z);u.push(-sd*L*.06,0,-sd*L*.06,1);if(s<FEN1)ix.push(b,b+2,b+1,b+1,b+2,b+3);b+=2;const o=at(s,sd*(fence(pi,s)+.07),pi);pk.cyl(GR,.022,.022,1.5,[o.x,o.y+.4,o.z],[0,0,0],7)}}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(g,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));q.setIndex(ix);q.computeVertexNormals();mesh(q,std({map:t,side:THREE.DoubleSide,roughness:.7},null,'std'));mesh(pk.geo(),mat);
    // čára v cíli: sytý pruh na sněhu
    {const p=[],i2=[],w=Math.min(fence(pi,2392),pi==4?9:14);let n=0;for(let l=-w;l<=w+.01;l+=.5,n++){for(const e of[0,1.5]){const a=at(2391.6+e,l,pi);p.push(a.x,a.y+.025,a.z)}if(l<w)i2.push(n*2,n*2+2,n*2+1,n*2+1,n*2+2,n*2+3)}const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));lg.setIndex(i2);lg.computeVertexNormals();const m=mesh(lg,std({color:f.c2,roughness:.9,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4},null,'std'));m.castShadow=false}
    const S={0:[2410,-1],3:[2408,1]}[pi];if(S)stand(st,S[0],S[1],pi,f.c,pi==3?26:20,pi==3?6:4);
    const off=s=>fence(pi,s)+.75;for(const sd of[-1,1]){const cut=S&&S[1]==sd?(pi==3?13:10)+1:0;if(cut){row(out,pi,sd,f.s0,S[0]-cut,off,f.rows,f.d);row(out,pi,sd,S[0]+cut,f.s1,off,f.rows,f.d);row(out,pi,sd,S[0]-cut,S[0]+cut,off,2,f.d)}else row(out,pi,sd,f.s0,f.s1,off,f.rows,f.d)}
    // místo pro tabuli
    const bs=S?-S[1]:1;board(2425,bs,pi,f.c);const bp=at(2425,bs*(fence(pi,2425)+3.2),pi);
    for(const o of st){const p=o.g.localToWorld(o.p.clone());out.push({p,y:o.g.rotation.y+Math.PI})}
    group(out.filter(o=>Math.hypot(o.p.x-bp.x,o.p.z-bp.z)>1.2),1);
    for(const sd of[-1,1])for(let s=2384;s<2470;s+=17)flag(s,sd*(fence(pi,s)+(S&&S[1]==sd&&Math.abs(s-S[0])<16?9:3.6)),pi,(s/17|0)%2?f.c:f.c2);
    for(let i=0;i<(pi==4?2:3);i++)tent(2440+i*5.5,(S?-S[1]:-1)*(fence(pi,2440)+6.2),pi,i%2?'#f1f1ee':f.c,i%2?f.c:f.c2,(S?-S[1]:-1)>0?-Math.PI/2:Math.PI/2);
  }
  arch(2392,14,'CÍL','#8a35c9',5);
  // dřevěná brána na konci Liščí stezky
  {const g=F(2392,0,4),k=kit(),w=9;for(const e of[-1,1]){k.cyl(WD,.24,.28,6.4,[e*w,2.6,0],[0,0,0],18).cyl(WD,.17,.2,5.2,[e*(w+1.1),1.9,-.6],[0,0,e*.24],16).cyl(SN,.27,.26,.2,[e*w,5.9,0],[0,0,0],18);const p=at(2392,e*w,4);W.solids.push([p.x,p.z,.4])}k.cyl(WD,.2,.2,2*w+1.6,[0,5.3,0],[0,0,Math.PI/2],18).cyl(WD,.15,.15,2*w,[0,3.55,0],[0,0,Math.PI/2],16).rbox(SN,2*w+1.5,.14,.34,[0,5.53,0],[0,0,0],.06);for(let i=-3;i<4;i+=2)k.rod('#c9a56a',[i*1.6,5.2,.05],[i*1.6,4.95,.05],.03);k.rbox(WD2,10.5,1.35,.12,[0,4.4,.12],[0,0,0],.04);mesh(k.geo(),matte,g);const b=new THREE.Mesh(new THREE.PlaneGeometry(10.1,1.1),std({map:text('CÍL  ·  LIŠČÍ STEZKA',1024,112,'#5a3820','#fff3d6',.72),roughness:.8},null,'std'));b.position.set(0,4.4,.19);g.add(b)}
  // stupně vítězů u závodní trati
  {const g=F(2466,0,3),k=kit();[['1',0,1.1,'#d9a514'],['2',-2.1,.75,'#a9b3bc'],['3',2.1,.5,'#b0713a']].forEach(([n,X,h,c])=>{k.rbox('#f2f4f6',2,h+.6,1.6,[X,h/2-.3,0],[0,0,0],.04).rbox(c,2.02,.08,1.62,[X,h,0],[0,0,0],.02);const m=new THREE.Mesh(new THREE.PlaneGeometry(.8,Math.min(.8,h*.9)),std({map:text(n,128,128,'#f2f4f6',c,.95)},null,'std'));m.position.set(X,h/2,.815);g.add(m)});k.rbox('#b3141f',9,3.2,.12,[0,1.9,-1.6],[0,0,0],.03).rbox(SN,9.1,.14,.3,[0,3.55,-1.6],[0,0,0],.05);mesh(k.geo(),mat,g);const b=new THREE.Mesh(new THREE.PlaneGeometry(8.6,1.3),std({map:text('LAVINA  ·  HROT',1024,155,'#b3141f','#ffffff',.75)},null,'std'));b.position.set(0,2.6,-1.53);g.add(b);for(let i=-4;i<5;i+=2)W.solids.push([...(p=>[p.x,p.z])(at(2466,i,3)),1.1])}
  // reproduktory ve snowparku
  for(const e of[-1,1]){const g=F(2399,e*(fence(5,2399)-2.2),5),k=kit();g.rotation.y+=Math.PI/2*e*-.4;for(let i=0;i<3;i++){k.rbox(D,1.3,1.05,.9,[0,.5+i*1.08,0],[0,0,0],.05).cyl('#30363c',.42,.42,.04,[0,.5+i*1.08,.455],[Math.PI/2,0,0],28).cyl('#0c0e10',.33,.12,.05,[0,.5+i*1.08,.47],[Math.PI/2,0,0],28).cyl('#8a35c9',.13,.13,.05,[0,.5+i*1.08,.48],[Math.PI/2,0,0],18)}k.rbox(SN,1.32,.08,.92,[0,3.2,0],[0,0,0],.03);mesh(k.geo(),mat,g);W.solids.push([g.position.x,g.position.z,.85])}
  // --- hloučky fanoušků podél trati ---
  for(const[pi,s,sd,n,a]of[[3,640,1,12,3.1],[3,1275,-1,14,3.1],[3,1275,1,10,3.1],[3,1915,1,16,3.1],[3,1915,-1,12,3.1],[5,350,1,9,1.2],[5,625,-1,11,1.2],[5,905,1,12,1.2],[5,1620,-1,12,5.5],[5,1985,1,14,1.2],[0,2085,1,9,1.6]]){const o=[];row(o,pi,sd,s-n*.6,s+n*.6,z=>pw(pi,z)+a,2,.95);group(o);if(r()<.8)flag(s+n*.6+1.5,sd*(pw(pi,s)+a+1),pi,pi==3?'#b3141f':pi==5?'#6d28a8':'#0f4fa8')}
  // vlajky: žerď a látka vlající ve větru
  {const pk=kit();pk.cyl('#c4cad0',.022,.03,5.2,[0,2.2,0],[0,0,0],8);const pi=new THREE.InstancedMesh(pk.geo(),mat,flags.length),fg=new THREE.PlaneGeometry(.95,3,8,12);fg.translate(.5,3.1,0);const fm=std({roughness:.75,side:THREE.DoubleSide},s=>{s.uniforms.uTm=T;s.vertexShader='uniform float uTm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float a=position.x,f=instanceMatrix[3][0]*.7+instanceMatrix[3][2];transformed.z+=a*.16*sin(a*5.-uTm*6.+f+position.y*1.3);transformed.x-=a*.05*(1.+sin(uTm*3.+f));transformed.y-=a*a*.10;}')},'flagW');
    const fi=new THREE.InstancedMesh(fg,fm,flags.length),M=new THREE.Matrix4(),c=new THREE.Color();flags.forEach(([p,co],i)=>{pi.setMatrixAt(i,M.makeTranslation(p.x,p.y,p.z));fi.setMatrixAt(i,M.makeRotationY(-.35+r()*.2).setPosition(p));fi.setColorAt(i,c.set(co))});for(const m of[pi,fi]){m.castShadow=true;m.frustumCulled=false;scene.add(m)}}
  // fandění: čím blíž jezdec, tím víc lidí skáče
  W.updCrowd=(t,dt,P,cam,fin,run)=>{T.value=t;let near=0,sum=0;for(const g of W.crowds){const d=Math.max(0,Math.hypot(P.x-g.c.x,P.z-g.c.z)-g.R),q=Math.hypot(cam.x-g.c.x,cam.z-g.c.z)-g.R;g.im.visible=q<NR;g.i2.visible=q>=NR&&q<480;const w=g.fin&&fin&&d<70?1.1:run?.12+.75*clamp(1-d/85,0,1):.12;g.u.value+=(w-g.u.value)*Math.min(1,dt*1.8);sum+=clamp(1-Math.max(0,q)/100,0,1)**1.5*g.n*(.4+.6*g.u.value)}W.crNear=1-Math.exp(-sum/45)}
}
