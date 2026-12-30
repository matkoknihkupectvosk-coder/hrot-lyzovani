// Lyžař: skinovaný model, vázání, lyže, hole, procedurální animace (IK)
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {LITE,W,V,std,clamp,lerp} from'./env.js?v=19';
const B=['hip','chest','head','uaL','faL','haL','uaR','faR','haR','thL','shL','ftL','thR','shR','ftR'];
const M4=THREE.Matrix4,_m=new M4(),_x=V(),_y=V(),_z=V();
function basis(d,h,q){_y.copy(d).normalize();_z.copy(h).addScaledVector(_y,-h.dot(_y)).normalize();_x.crossVectors(_y,_z);return q.setFromRotationMatrix(_m.makeBasis(_x,_y,_z))}
let bind,geoHi,geoLo,geoXs,geoCr,geoCr2,skiG,poleG;
function geo(buf){const d=new DataView(buf),nv=d.getUint32(0,true),ni=d.getUint32(4,true);let o=8;const g=new THREE.BufferGeometry(),t=(C,n)=>{const a=new C(buf,o,n);o+=a.byteLength;return a};
  g.setAttribute('position',new THREE.BufferAttribute(t(Float32Array,nv*3),3));g.setIndex(new THREE.BufferAttribute(t(Uint32Array,ni),1));
  g.setAttribute('normal',new THREE.BufferAttribute(t(Int8Array,nv*4),4,true));g.setAttribute('part',new THREE.BufferAttribute(t(Uint8Array,nv*4),4,true));
  g.setAttribute('skinIndex',new THREE.BufferAttribute(t(Uint8Array,nv*4),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(t(Uint8Array,nv*4),4,true));g.boundingSphere=new THREE.Sphere(V(0,1,0),2);return g}
export function kit(){const L=[];const k={add(g,col,p=[0,0,0],r=[0,0,0],s=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const m=new M4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),V(...s));g.applyMatrix4(m);
   for(const a of Object.keys(g.attributes))if(!['position','normal'].includes(a))g.deleteAttribute(a);const c=new THREE.Color(col),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));L.push(g);return k},
   box:(c,w,h,d,p,r)=>k.add(new THREE.BoxGeometry(w,h,d),c,p,r),
   rbox(c,w,h,d,p,r,b=.004){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);const g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelSize:b,bevelThickness:b,bevelSegments:2,steps:1});g.translate(0,0,-(d-2*b)/2);return k.add(g,c,p,r)},
   cyl:(c,a,b,h,p,r,n=16)=>k.add(new THREE.CylinderGeometry(a,b,h,n),c,p,r),
   rod(c,a,b,ra,rb=ra,n=8){const A=V(...a),D=V(...b).sub(A),g=new THREE.CylinderGeometry(rb,ra,D.length(),n);g.translate(0,D.length()/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),D.clone().normalize()));return k.add(g,c,a)},
   geo:()=>mergeGeometries(L)};return k}
export const SKIS=[{n:'GS 27',d:'Vyvážené na všechno',c:['#ffffff','#10151d','#ff4b1f'],p:0,sp:1,gr:1,pw:1,tr:1,w:1},{n:'PRACH',d:'Široké, v prašanu skoro nebrzdí',c:['#7fd6e8','#0b3a4a','#ffffff'],p:900,sp:1.03,gr:.95,pw:.45,tr:1,w:1.3},{n:'BLESK',d:'Závodní, nejrychlejší',c:['#ffd21f','#15181d','#e0261c'],p:1600,sp:.88,gr:1.12,pw:1.15,tr:.9,w:.95},{n:'VRUT',d:'Vyšší skoky a rychlejší vruty',c:['#ff5fae','#2a1050','#8ef04a'],p:1600,sp:1.04,gr:.95,pw:.9,tr:1.35,w:1.1}];
function skiTop(C=['#fff','#10151d','#ff4b1f'],NM='GS 27'){const c=document.createElement('canvas');c.width=128;c.height=2048;const g=c.getContext('2d');g.fillStyle=C[0];g.fillRect(0,0,128,2048);
  const poly=(col,...p)=>{g.fillStyle=col;g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.fill()};
  poly(C[1],[0,0],[128,0],[128,520],[0,760]);poly(C[2],[0,760],[128,520],[128,610],[0,850]);poly(C[1],[0,1380],[128,1180],[128,2048],[0,2048]);poly(C[2],[0,1330],[128,1130],[128,1160],[0,1360]);
  g.fillStyle='rgba(255,255,255,.10)';for(let i=0;i<60;i++)g.fillRect(0,i*34,128,1);
  const tx=(s,y,z,col)=>{g.save();g.translate(64,y);g.rotate(-Math.PI/2);g.font=`900 italic ${z}px "Barlow Condensed",Impact,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(s,0,0);g.restore()};
  tx('HROT',330,112,'#fff');tx(NM,1650,92,'#fff');tx('R 21 m · 177 cm',1920,26,'#ff8a66');const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=LITE?2:8;return t}
function gear(){
  // lyže: profil s vykrojením, zahnutá špička, hrany a skluznice
  const n=72,L=1.77,F=.98,p=[],u=[],ix=[],prof=[[-.5,0],[-.5,.32],[-.40,1],[.40,1],[.5,.32],[.5,0]];
  for(let i=0;i<=n;i++){const t=i/n,z=-F+t*L;let w=.068+.040*Math.pow(Math.abs(t-.56)/.5,2.2);if(t<.085)w*=Math.sqrt(1-Math.pow(1-t/.085,2.4))*.985+.015;if(t>.985)w*=.93;
    const y=t<.15?.115*Math.pow((.15-t)/.15,2.1):t>.965?.02*Math.pow((t-.965)/.035,2):0,h=.006+.013*Math.exp(-Math.pow((t-.56)/.28,2)*1.4);
    for(const[a,b]of prof){p.push(a*w,y+b*h,z);u.push(a+.5,1-t)}}
  for(let i=0;i<n;i++)for(let k=0;k<6;k++){const a=i*6+k,b=i*6+(k+1)%6;ix.push(a,a+6,b,b,a+6,b+6)}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();{const a=g.attributes.position.array,b=new Float32Array(a.length);for(let i=0;i<a.length;i+=3)b[i+1]=Math.pow(Math.abs(a[i+2]+.02),2)*.10;g.morphAttributes.position=[new THREE.BufferAttribute(b,3)];g.morphTargetsRelative=true}
  const k=kit(),D='#15181d',Mt='#aeb4bb',O='#ff4b1f';
  k.rbox(D,.062,.016,.60,[0,.026,-.02]);
  k.rbox(D,.066,.030,.10,[0,.046,-.225]).rbox(Mt,.052,.012,.05,[0,.068,-.235]).cyl(Mt,.012,.012,.07,[0,.055,-.262],[0,0,Math.PI/2]).rbox(O,.034,.018,.035,[0,.076,-.215]).rbox(D,.018,.022,.05,[-.027,.058,-.185],[0,.35,0]).rbox(D,.018,.022,.05,[.027,.058,-.185],[0,-.35,0]);
  k.rbox(D,.062,.036,.11,[0,.048,.205]).rbox(Mt,.044,.052,.03,[0,.082,.182]).rbox(O,.030,.052,.026,[0,.092,.225],[.35,0,0]).rbox(D,.036,.014,.055,[0,.112,.255],[.5,0,0]).cyl(Mt,.009,.009,.066,[0,.076,.2],[0,0,Math.PI/2]);
  for(const s of[-1,1])k.rod(Mt,[s*.040,.04,.12],[s*.046,.036,.27],.0032).rbox(D,.008,.016,.05,[s*.047,.036,.28]);
  skiG=[g,k.geo()];
  const q=kit(),PL=1.16;q.rod('#e9edf2',[0,-.11,0],[0,-PL+.10,0],.0085,.0052,14).rod(O,[0,-.30,0],[0,-.52,0],.0090,.0084,14).rod('#b7bcc2',[0,-PL+.10,0],[0,-PL,0],.005,.0012);
  for(let i=0;i<7;i++)q.cyl(D,.0165,.015,.015,[0,.055-i*.021,0],0||[0,0,0],14);q.cyl(D,.022,.017,.018,[0,.072,0]).cyl(D,.015,.012,.03,[0,-.10,0]);
  q.add(new THREE.TorusGeometry(.030,.0045,8,24),D,[0,-PL+.075,0],[Math.PI/2,0,0]).cyl(D,.004,.030,.02,[0,-PL+.085,0],[0,0,0],6);
  q.add(new THREE.TorusGeometry(.052,.0045,6,20),D,[0,.012,.03],[0,Math.PI/2,0],[1,1.25,.55]);poleG=q.geo()}
export function initSkier(){geoLo=geo(W.skl);geoHi=LITE?geoLo:geo(W.sk);geoXs=geo(W.skx);geoCr=geo(W.skc);geoCr2=geo(W.skd);gear();
  const J=Object.fromEntries(Object.entries(W.J).map(([k,v])=>[k,V(...v)]));W.Jv=J;const f=V(0,0,-1),u=V(0,1,0);
  bind={hip:[J.hip,u,f],chest:[J.chest,u,f],head:[J.head,u,f]};
  for(const s of'LR'){bind['ua'+s]=[J['s'+s],J['e'+s].clone().sub(J['s'+s]),f];bind['fa'+s]=[J['e'+s],J['w'+s].clone().sub(J['e'+s]),f];bind['ha'+s]=[J['w'+s],J['w'+s].clone().sub(J['e'+s]).setZ(0),f];
    bind['th'+s]=[J['h'+s],J['k'+s].clone().sub(J['h'+s]),f];bind['sh'+s]=[J['k'+s],J['a'+s].clone().sub(J['k'+s]),f];bind['ft'+s]=[J['a'+s],u,f]}
  for(const k in bind)bind[k][3]=basis(bind[k][1],bind[k][2],new THREE.Quaternion()).invert();
  W.kitMat=std({vertexColors:true,roughness:.42,metalness:.1},null,'std');W.skiMat=std({map:skiTop(),roughness:.24,envMapIntensity:.8},null,'std')}
export const NFIT=6;export const FITS=[['#d8381e','#141a24','#f3f4f6','#1a1f29'],['#0f5fc4','#0b1a33','#ffd23c','#e9ecef'],['#f2b705','#1c1f24','#1c1f24','#2b3038'],['#0f8f74','#0c2a2a','#ffffff','#3a2f2a'],['#e9ecef','#7a1f3d','#7a1f3d','#101319'],['#6b2fb3','#20123a','#ff6ad5','#15171c'],['#c9a227','#1a1408','#fff3c4','#14110a'],['#f4f7fa','#cfd8e0','#1fb6ff','#e6ecf1'],['#ff3d7f','#ffb400','#00d5c8','#3b1c6b'],['#23282e','#0c0e10','#7dff3a','#101214']];
const srgb=c=>new THREE.Color(c);
function skierMat(cU,baked){return std({roughness:.8,envMapIntensity:.75},s=>{Object.assign(s.uniforms,cU,{uN:{value:W.noise}});
      s.vertexShader=s.vertexShader.replace('#include <common>',(baked?'attribute vec3 bpos,bnrm;\n':'')+'#include <common>\nattribute vec4 part;varying vec4 vP;varying vec3 vB,vBN;').replace('#include <begin_vertex>',baked?'#include <begin_vertex>\nvP=part;vB=bpos;vBN=bnrm;':'#include <begin_vertex>\nvP=part;vB=position;vBN=normal;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
       varying vec4 vP;varying vec3 vB,vBN;uniform vec3 uC1,uC2,uC3,uC4;uniform sampler2D uN;float pR,pM,pF;
       vec3 trip(float k){vec3 w=pow(abs(vBN),vec3(4.));w/=w.x+w.y+w.z;return texture2D(uN,vB.zy*k).xyz*w.x+texture2D(uN,vB.xz*k).xyz*w.y+texture2D(uN,vB.xy*k).xyz*w.z;}
       float ln(float d,float w){float a=fwidth(d)+1e-5;return 1.-smoothstep(w-a,w+a,abs(d));}
       vec3 paint(){int p=int(floor(vP.x*12.75+.5));vec3 b=vB,c=vec3(.5);float ax=abs(b.x);pR=.78;pM=0.;pF=1.;
        if(p==0){float yk=1.375+ax*.22-step(0.,b.z)*.02;c=b.y>yk?uC2:uC1;float arm=ax-.30;if(arm>0.&&b.y<1.27+(.42-ax)*-.0+.0)c=mix(c,uC1,0.);
          float st=b.y-yk+.022;c=mix(c,uC3,ln(st,.008));if(ax>.505&&ax<.525)c=uC3;if(ax>=.525)c=uC2;
          c*=1.-.55*ln(b.y-yk,.0016);if(b.z<0.&&ax<.2){float z=ln(b.x,.0045)*step(b.y,1.58);c=mix(c,vec3(.02),z);float te=step(.5,fract(b.y*220.));c=mix(c,vec3(.5),ln(b.x,.0018)*te*step(b.y,1.58));
            float pk=ln(ax-.115-(b.y-1.05)*.25,.004)*step(1.0,b.y)*step(b.y,1.13);c=mix(c,vec3(.03),pk);
            float lg=step(.055,b.x)*step(b.x,.125)*step(1.325,b.y)*step(b.y,1.345);c=mix(c,uC3,lg);}
          c*=1.-.35*ln(b.y-1.20-.0*b.x,.0013);if(b.y<.952)c=mix(c,vec3(.03),.75);pR=.62;}
        else if(p==1){c=uC4;float side=ln(b.z-.01,.011)*step(.2,ax);c=mix(c,uC1,side);if(b.y<.25)c*=.45;c*=1.-.45*ln(b.y-.40,.0014);if(b.z<-.02&&b.y>.44&&b.y<.64)c*=.82;pR=.70;}
        else if(p==2){float ox=(ax-.15);bool sh=b.y<.105;c=sh?vec3(.045):uC3*.9;pR=.30;pF=.15;if(b.y<.034){c=vec3(.03);pR=.6;}
          for(int i=0;i<4;i++){float y=i==0?.105:i==1?.13:i==2?.2:.262,z=i==0?-.075:i==1?-.025:i==2?-.02:-.035,t=i==0?.5:i==1?.6:.1;float q=abs(b.y-y-(b.z-z)*t);if(q<.0092&&b.y>.075){c=vec3(.03);if(ax>.196&&b.z<.0){c=vec3(.62);pM=1.;pR=.32;}}}}
        else if(p==3){c=vec3(.03);if(b.y>1.055-(.62-ax)*.9)c=uC1;if(b.y<.93)c=vec3(.045,.043,.04);c=mix(c,uC3,ln(ax-.60,.006)*.9);pR=.66;}
        else if(p==4){c=uC3;float s=b.x+.018;if(abs(b.x)<.03)c=uC1;if(abs(abs(b.x)-.036)<.003)c=vec3(.02);if(b.y<1.688+b.z*.25)c=vec3(.025);pR=.20;pF=.0;if(b.y<1.688+b.z*.25){pR=.75;pF=1.;}
          if(length(b-vec3(0.,1.70,.005))<.112)c=vec3(.02);}
        else if(p==5){vec2 q=vec2(b.x,b.y-1.672);float e=max(abs(q.x)-.079,abs(q.y)-.035);pF=0.;if(e>0.||vBN.z>-.2){c=vec3(.025);pR=.45;}else{c=mix(vec3(1.,.30,.05),vec3(.55,.12,.75),clamp(q.y*14.+.5,0.,1.));c=mix(c,vec3(.1,.6,.9),clamp(-q.y*20.-.2,0.,.6));pR=.045;pM=1.;}}
        else if(p==6){c=mix(vec3(.03),uC3,step(.4,fract(b.x*12.))*ln(b.y-1.685,.008));pR=.8;}
        else if(p==7){c=b.y<1.648-.3*max(0.,b.z)?uC2*1.2+.01:vec3(.62,.36,.25);if(b.y<1.60&&b.y>1.592)c=uC3;pR=.85;}
        else{c=uC2*.8+.012;if(ln(b.y-1.36,.003)>.5||ln(b.y-1.22,.002)>.5)c=vec3(.02);if(b.z>.24&&abs(b.x)<.03&&b.y>1.13&&b.y<1.25)c=uC1;if(b.z<.12&&b.z>-.2)c=vec3(.03);pR=.82;}
        return c;}`)
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor=vec4(paint(),1.);{vec3 n=trip(4.);diffuseColor.rgb*=.86+.28*n.z;float sn=smoothstep(.60,.78,trip(1.6).z+max(vBN.y,0.)*.12);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8),sn*pF*.10);}')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=pR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=pM;')
      .replace('#include <normal_fragment_maps>','{vec3 a=trip(16.)-.5,b=trip(2.6)-.5;vec2 wv=vec2(sin((vB.x+vB.y)*3300.),sin((vB.y-vB.x)*3300.))*.05*smoothstep(.0012,.0002,fwidth(vB.y));normal=normalize(normal+(vec3(a.xy,0.)*.24+vec3(b.xy,0.)*.30+vec3(wv,0.))*pF);}')
      .replace('#include <lights_fragment_maps>','irradiance*=vP.y*vP.y;iblIrradiance*=vP.y;radiance*=mix(vP.y,1.,.3);')
      .replace('#include <opaque_fragment>','{float fr=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);outgoingLight+=diffuseColor.rgb*vec3(.5,.62,.85)*fr*.45*pF*vP.y*mix(1.,.5,uNt);outgoingLight+=diffuseColor.rgb*vec3(1.,.90,.72)*uNt*vP.y*(.16+.42*max(dot(normal,normalize((viewMatrix*vec4(.2,1.,.1,0.)).xyz)),0.)+.30*fr);}\n#include <opaque_fragment>')},baked?'skierB':'skier')}
export class Skier{
  constructor(fit=0,lo=false){this.g=new THREE.Group();this.cU={uC1:{value:srgb('#fff')},uC2:{value:srgb('#fff')},uC3:{value:srgb('#fff')},uC4:{value:srgb('#fff')}};this.fit(fit);
    const mat=skierMat(this.cU);
    this.mesh=new THREE.SkinnedMesh(lo=='cr'?geoCr:lo=='cr2'?geoCr2:lo=='xs'?geoXs:lo?geoLo:geoHi,mat);this.mesh.castShadow=this.mesh.receiveShadow=true;this.mesh.frustumCulled=false;
    this.b={};const bones=B.map(n=>{const b=new THREE.Bone();this.b[n]=b;this.g.add(b);return b});const inv=B.map(n=>new M4().makeTranslation(...bind[n][0].clone().negate().toArray()));
    this.g.add(this.mesh);this.mesh.bind(new THREE.Skeleton(bones,inv),new M4());
    this.ski=[0,1].map(()=>{const s=new THREE.Group();for(const[i,g]of skiG.entries()){const m=new THREE.Mesh(g,i?W.kitMat:W.skiMat);m.castShadow=true;m.receiveShadow=true;s.add(m)}this.g.add(s);return s});this.ter=null;
    this.pole=[0,1].map(()=>{const m=new THREE.Mesh(poleG,W.kitMat);m.castShadow=true;this.g.add(m);return m});
    this.p={crouch:.3,lean:0,twist:0,tuck:0,air:0,brake:0,arms:0,look:0,pitch:0,plL:0,plR:0,flail:0,grab:0,t:Math.random()*9,walk:0};this.fb=[V(),V()];this.pd=[V(.2,-.6,.7),V(.2,-.6,.7)];this.ph=[0,1].map(()=>({p:V(),q:new THREE.Quaternion()}));this.pose()}
  // stín hráče kreslí lehčí model se stejnou kostrou
  shadowMesh(){const m=new THREE.SkinnedMesh(geoLo,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));m.frustumCulled=false;m.castShadow=true;m.bind(this.mesh.skeleton,new M4());return m}
  skis(i){const k=SKIS[i],m=i?(k.m||(k.m=std({map:skiTop(k.c,k.n),roughness:.24,envMapIntensity:.8},null,'std'))):W.skiMat;for(const s of this.ski){s.children[0].material=m;s.children[0].scale.x=k.w}}
  flex(a,b){this.ski[0].children[0].morphTargetInfluences[0]=a;this.ski[1].children[0].morphTargetInfluences[0]=b}
  fit(i){const f=FITS[i%FITS.length];['uC1','uC2','uC3','uC4'].forEach((k,n)=>this.cU[k].value.copy(srgb(f[n])))}
  set(n,o,d,h){const b=this.b[n];b.position.copy(o);basis(d,h,b.quaternion).multiply(bind[n][3])}
  pose(){const P=this.p;for(const k of['air','flail','cheer','tuck','brake','plL','plR'])if(Math.abs(P[k])<.004)P[k]=0;const J=W.Jv,L=P.lean,t=P.t,Q=new THREE.Quaternion(),E=THREE.Euler;
    const gb=P.grab||0,cr=clamp(P.crouch+P.tuck*.55+gb*.75,0,1.1),st=lerp(.15,.13,P.tuck)+P.brake*.03+P.air*.03+Math.abs(L)*.05;
    // pánev
    const hh=lerp(.985,.60,cr),hipU=V(Math.sin(L*.72),Math.cos(L*.72),-(.10+cr*.28)).normalize();
    const pel=V(Math.sin(L)*hh,Math.cos(L)*hh+.045,.02+cr*.17-P.air*.03);
    const pyaw=P.twist*.35,chF=V(-Math.sin(pyaw),0,-Math.cos(pyaw));
    const anks=[],skiQ=[];
    [-1,1].forEach((s,i)=>{const lead=s*L*.16+(P.air?s*.03:0);const e=L*1.02+(P.flail?Math.sin(t*9+i*2)*.4*P.flail:0);
      const q=skiQ[i]=new THREE.Quaternion().setFromEuler(new E(P.air*(.12+.05*Math.sin(t*3+i))+(P.flail?Math.sin(t*7+i*3)*.5*P.flail:0),P.flail?s*.3*P.flail:P.plow?s*P.plow*.32:0,-e,'YXZ'));
      const f=this.fb[i].set(s*st+(P.plow?s*.06*P.plow:0),P.flail*Math.max(0,Math.sin(t*8+i*3))*.25+ (P.air?.02:0)+Math.max(0,s*L)*.0,-lead);
      if(gb){f.y+=gb*(s>0?.26:.12);f.x-=gb*s*.03;q.multiply(new THREE.Quaternion().setFromEuler(new E(gb*.28,0,gb*s*-.22)))}anks[i]=V(J.aL.x*s*-1-s*.15,J.aL.y+.045,J.aL.z).applyQuaternion(q).add(f)});
    // terén pod každou lyží zvlášť a pérování těla
    if(this.ter&&!P.air)[-1,1].forEach((s,i)=>{const T=this.ter[i];this.fb[i].y+=T.y;skiQ[i].multiply(new THREE.Quaternion().setFromEuler(new E(T.p,0,0)));anks[i]=V(J.aL.x*s*-1-s*.15,J.aL.y+.045,J.aL.z).applyQuaternion(skiQ[i]).add(this.fb[i])});
    pel.y+=(P.sus||0)+(this.ter?(this.ter[0].y+this.ter[1].y)*.32:0);pel.z+=P.susz||0;
    const U=this.up,uw=U?U.w:0;if(U){pel.lerp(U.pel,uw);hipU.lerp(V(0,Math.cos(U.hp),-Math.sin(U.hp)),uw).normalize();
      [-1,1].forEach((s,i)=>{const f=U.f[i];this.fb[i].lerp(V(f[0],f[1]-.045*(1-U.on[i]),f[2]),uw);skiQ[i].slerp(new THREE.Quaternion().setFromEuler(new E(f[3],0,0)),uw);anks[i]=V(J.aL.x*s*-1-s*.15,J.aL.y+.045,J.aL.z).applyQuaternion(skiQ[i]).add(this.fb[i])})}
    const hj=s=>V(s*.10,-.03,0).applyQuaternion(this.b.hip.quaternion).add(pel);
    for(let k=0;k<5;k++){this.set('hip',pel,hipU,chF);let m=0,mi=0;[-1,1].forEach((s,i)=>{const d=hj(s).distanceTo(anks[i])-.815;if(d>m){m=d;mi=i}});if(m<=0)break;pel.addScaledVector(V().subVectors(anks[mi],hj(mi?1:-1)).normalize(),m*1.05)}
    // trup a hlava
    const pit=.16+cr*.62+P.tuck*.52+gb*.42+P.pitch-(P.sus||0)*.9,cu=V(Math.sin(L*.38)*Math.cos(pit),Math.cos(L*.38)*Math.cos(pit),-Math.sin(pit)).normalize(),cy=P.twist,cF=V(-Math.sin(cy),-.2,-Math.cos(cy));
    if(U)cu.lerp(V(0,Math.cos(U.cp),-Math.sin(U.cp)),uw).normalize();
    if(P.twist)cu.applyAxisAngle(V(0,1,0),cy*.6);
    const ch=pel.clone().addScaledVector(hipU,.14).addScaledVector(cu,.20);this.set('chest',ch,cu,cF);const cq=this.b.chest.quaternion,cw=v=>v.sub(J.chest).applyQuaternion(cq).add(ch);
    const hd=cw(J.head.clone());const hu=V(Math.sin(L*.15),1,-(.12+P.tuck*.25)).normalize();if(U)hu.lerp(V(0,Math.cos(U.cp*.62),-Math.sin(U.cp*.62)),uw).normalize();this.set('head',hd,hu,V(-Math.sin(P.look),-.16+P.tuck*.12,-Math.cos(P.look)));
    // ruce
    [-1,1].forEach((s,i)=>{const S=i?'R':'L',sh=cw(J['s'+S].clone()),pl=i?P.plR:P.plL,bal=clamp(-s*L*1.1,-.5,.5);
      const o=V(s*lerp(.24,-.09,P.tuck),lerp(-.30,-.15,P.tuck)-pl*.10+Math.sin(t*1.7+i)*.008+bal*.12,lerp(-.36,-.44,P.tuck)-pl*.08);
      if(P.air){o.lerp(V(s*(.40+.05*Math.sin(t*5+i)),-.10+.06*Math.sin(t*4+i*2),-.22),P.air*.8)}
      if(P.flail)o.lerp(V(s*.4,Math.sin(t*9+i*2)*.35,Math.cos(t*8+i)*.35),P.flail);if(P.cheer)o.lerp(V(s*.16,.44+.05*Math.sin(t*9+i),-.1),P.cheer);
      o.applyAxisAngle(V(0,1,0),cy);const w=sh.clone().add(o);if(gb&&s>0)w.lerp(V(.13,.10,-.02).applyQuaternion(skiQ[1]).add(this.fb[1]),gb);else if(gb)w.lerp(sh.clone().add(V(-.46,.22,.05)),gb);if(U)w.lerp(U.h[i],uw);else if(gb<.05)w.y=Math.max(w.y,.34);const a=.293,b=.263;let d=V().subVectors(w,sh),l=d.length();if(l>.545){d.multiplyScalar(.545/l);l=.545;w.copy(sh).add(d)}
      d.normalize();const c=clamp((a*a+l*l-b*b)/(2*a*l),-1,1),hint=V(s*.75,-.65,.35).applyAxisAngle(V(0,1,0),cy);hint.addScaledVector(d,-hint.dot(d)).normalize();
      const e=sh.clone().addScaledVector(d,a*c).addScaledVector(hint,a*Math.sqrt(1-c*c));
      const pd=V(s*.30,-.60,.74).lerp(V(s*.24,.02,1),P.tuck).lerp(V(s*.16,-1,-.10),pl).lerp(V(s*.35,-.5,.8),P.air*.6);if(P.cheer)pd.lerp(V(s*.3,1,.2),P.cheer);if(P.flail>.02)pd.lerp(V(s*(.5+.4*Math.sin(t*5)),-.35+.5*Math.sin(t*6+i),.6),Math.min(1,P.flail*1.4));pd.applyAxisAngle(V(0,1,0),cy*.45).normalize();
      if(P.flail<.7){pd.x+=L*.10;pd.normalize();this.pd[i].lerp(pd,pl>.05?.45:.22).normalize();pd.copy(this.pd[i]);
        // hrot hole nesmí pod sníh; při píchnutí se ho právě dotkne
        const LN=1.08,lim=pl>.3?-.03:.07,my=(lim-w.y)/LN;if(P.air<.4&&!(P.cheer>.05)&&(pd.y<my||pl>.3)){pd.y=clamp(my,-.985,.6);const h=Math.hypot(pd.x,pd.z)||1,k=Math.sqrt(1-pd.y*pd.y)/h;pd.x*=k;pd.z*=k}
        // a nesmí jít skrz nohy
        const mn=.30+Math.abs(L)*.12,tx=(w.x+pd.x*.75-Math.sin(L)*.35)*s;if(tx<mn&&!P.tuck){pd.x+=s*(mn-tx)/.75*.8;pd.normalize()}}else this.pd[i].copy(pd);
      const ua=V().subVectors(e,sh),fa=V().subVectors(w,e),up=pd.clone().negate();this.set('ua'+S,sh,ua,V(0,.7,-.7).applyAxisAngle(V(0,1,0),cy));this.set('fa'+S,e,fa,up);
      const hdir=fa.clone().normalize().addScaledVector(up,-fa.clone().normalize().dot(up)*.8);this.set('ha'+S,w,hdir,up);
      const pm=this.lost?{position:this.ph[i].p,quaternion:this.ph[i].q}:this.pole[i];{pm.position.copy(V(s*.707,-.707,-.05).multiplyScalar(.10).add(V(-s*.707,-.707,0).multiplyScalar(.022)).applyQuaternion(this.b['ha'+S].quaternion)).add(w);basis(up,V(0,.3,1),pm.quaternion)}});
    // nohy
    [-1,1].forEach((s,i)=>{const S=i?'R':'L',h=hj(s),a=anks[i],A=.4115,Bk=.4135;let d=V().subVectors(a,h),l=Math.min(d.length(),.822);d.normalize();const c=clamp((A*A+l*l-Bk*Bk)/(2*A*l),-1,1);
      const kv=U?lerp(.25,U.kh,uw):.25;const hint=V(L*.5+s*(.10+P.plow*-.25||.06),kv,-1);hint.addScaledVector(d,-hint.dot(d)).normalize();const k=h.clone().addScaledVector(d,A*c).addScaledVector(hint,A*Math.sqrt(1-c*c));
      const kh=V(0,U?kv:.15,-1);this.set('th'+S,h,V().subVectors(k,h),kh);this.set('sh'+S,k,V().subVectors(a,k),kh);this.b['ft'+S].position.copy(a);this.b['ft'+S].quaternion.copy(skiQ[i]);
      if(!this.lost){this.ski[i].position.copy(this.fb[i]);this.ski[i].quaternion.copy(skiQ[i])}})}
}

// sedící lyžař pro lanovku: jednou „vyfocená“ geometrie, pak jen instance
export function seatGeo(){const k=new Skier(0,'xs');k.lost=true;k.p.crouch=.2;k.p.look=.25;k.up={w:1,pel:V(0,0,0),hp:-.12,cp:.02,kh:.7,f:[[-.13,-.60,-.40,-.10],[.13,-.60,-.38,-.05]],h:[V(-.20,.24,-.34),V(.20,.24,-.34)],on:[1,1]};k.pose();k.g.updateMatrixWorld(true);k.mesh.skeleton.update();
  const s=k.mesh.geometry,n=s.attributes.position.count,p=new Float32Array(n*3),v=V(),g=new THREE.BufferGeometry();for(let i=0;i<n;i++){k.mesh.getVertexPosition(i,v);p.set([v.x,v.y,v.z],i*3)}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(s.index);g.computeVertexNormals();
  const nn=new Float32Array(n*3);for(let i=0;i<n;i++)nn.set([s.attributes.normal.getX(i),s.attributes.normal.getY(i),s.attributes.normal.getZ(i)],i*3);g.setAttribute('bpos',new THREE.BufferAttribute(new Float32Array(s.attributes.position.array),3));g.setAttribute('bnrm',new THREE.BufferAttribute(nn,3));g.setAttribute('part',s.attributes.part);
  const q=[];for(const x of k.ski){const h=k.fb[k.ski.indexOf(x)];const c=skiG[0].clone();c.morphAttributes={};c.rotateX(-.08);c.translate(h.x,h.y,h.z);q.push(c)}return[g,mergeGeometries(q)]}
export const riderMat=f=>{const c={};['uC1','uC2','uC3','uC4'].forEach((k,n)=>c[k]={value:srgb(FITS[f][n])});return skierMat(c,true)};

// „vyfotí“ postavu v dané póze do obyčejné geometrie
export function bake(k){k.g.updateMatrixWorld(true);k.mesh.skeleton.update();const s=k.mesh.geometry,n=s.attributes.position.count,p=new Float32Array(n*3),nn=new Float32Array(n*3),v=V(),g=new THREE.BufferGeometry();for(let i=0;i<n;i++){k.mesh.getVertexPosition(i,v);p.set([v.x,v.y,v.z],i*3);nn.set([s.attributes.normal.getX(i),s.attributes.normal.getY(i),s.attributes.normal.getZ(i)],i*3)}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(s.index);g.computeVertexNormals();g.setAttribute('bpos',s.attributes.position);g.setAttribute('bnrm',new THREE.BufferAttribute(nn,3));g.setAttribute('part',s.attributes.part);return g}
// divák: barvy oblečení má každá instance svoje, fandění počítá grafická karta
export function crowdMat(uCh,uTm){const m=skierMat({},true),o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.uniforms.uCh=uCh;s.uniforms.uTm=uTm;
  s.fragmentShader=s.fragmentShader.replace('uniform vec3 uC1,uC2,uC3,uC4;','varying vec3 uC1,uC2,uC3,uC4;');
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 posB,nrmB;attribute vec4 iK;attribute vec2 iP;vec3 uk(float k){vec3 c=vec3(mod(k,256.),mod(floor(k/256.),256.),floor(k/65536.))/255.;return c*c;}uniform float uCh,uTm;varying vec3 uC1,uC2,uC3,uC4;')
   .replace('#include <uv_vertex>','#include <uv_vertex>\nuC1=uk(iK.x);uC2=uk(iK.y);uC3=uk(iK.z);uC4=uk(iK.w);float cJ=smoothstep(iP.y,iP.y+.25,uCh*1.2),cT=uTm*(6.+3.*iP.x)+iP.x*50.,cA=cJ*(.62+.38*sin(cT));')
   .replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(mix(normal,nrmB,cA));')
   .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=mix(position,posB,cA);transformed.y+=cJ*.14*max(0.,sin(cT*1.0+1.));transformed.x+=.02*position.y*sin(uTm*(.7+iP.x)+iP.y*30.);transformed.z+=.015*position.y*sin(uTm*(.5+iP.y)+iP.x*30.);')};
  m.customProgramCacheKey=()=>'crowd';return m}
