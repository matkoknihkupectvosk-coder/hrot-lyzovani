// Hra více hráčů: místnost s kódem. Každý posílá jen svou polohu a pózu, ostatní si ji plynule dopočítají.
import * as THREE from 'three';
import {W,V,LITE,TOUCH,height,normal,clamp,lerp} from'./env.js?v=19';
import {Skier,FITS,NFIT} from'./skier.js?v=19';
import {NetRoom} from'./net.js?v=19';
const $=i=>document.getElementById(i),ABC='ABCDEFGHJKLMNPRSTUVXYZ',MAX=8;
export const TRACKS=[['Z vrcholu: červená, modrá nebo černá',0,0],['Lavina – závodní sjezd',2,3],['Obří slalom',1,0],['Liščí stezka',0,4],['Vlnobití – snowpark',0,5]];
// ---------- spojení ----------
// na odkazu z Claude jde vše přes místnosti stránky, na webu a na localhostu přes net.js (tam se hráči potkají i navzájem)
export const SITE='https://matkoknihkupectvosk-coder.github.io/hrot-lyzovani/';
let roomNs;const getRoom=()=>roomNs??=(window.claude?.use?window.claude.use('room').catch(()=>null):Promise.resolve(null));
export const online=()=>!!window.claude?.use;
async function connect(code){if(!online())return new NetRoom(code).open();
  const ns=await Promise.race([getRoom(),new Promise(r=>setTimeout(r,20000,null))]);if(!ns)throw Error('no');
  if(!ns.connected())await new Promise((ok,no)=>{const u=ns.onConnection(c=>{if(c){u();ok()}},()=>no(Error('no')));setTimeout(()=>{u();no(Error('no'))},12000)});
  return ns.join('hrot-'+code.toLowerCase())}
// ---------- hra ----------
const num=(x,a,b)=>Number.isFinite(x)?clamp(x,a,b):0,clean=s=>String(s??'').replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,14)||'Lyžař',angle=(a,b,u)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*u;
export const MSG=['Jedeme!','Počkej!','Pěkný skok!','Haha!','Au!','Ještě jednou?'];
export class Multi{
  constructor(o){Object.assign(this,o);this.R=null;this.ps=new Map();this.go=0;this.n=clean(this.store.get('name',''));if(this.n=='Lyžař')this.n='';this.res={};this.ui();if(online())getRoom()}
  get on(){return!!this.R}
  // --- vstup a odchod ---
  async enter(code,host){this.msg('Připojuji…');this.busy(1);try{this.n=clean($('mpn').value);this.store.set('name',this.n);const R=await connect(code);this.code=code;this.R=R;this.host=host;this.creator=host;this.go=null;this.seenHost=performance.now();this.last=null;this.skip=0;this.t0=Date.now();this.goMine=0;this.race=0;this.res={};
      await R.presence({n:this.n,f:this.store.get('fit',0),h:host?2:0,go:{n:0,m:0},r:[0,0],m:[this.mc??=Date.now()%1e6,0],s:null});this.iv=setInterval(()=>this.send(),66);
      R.onPeers?.(()=>{},()=>this.lost());this.msg('')}catch(e){this.R=null;this.msg(online()&&(e?.message=='no'||e?.code=='not_granted'||e?.code=='not_permitted')?'Tady se spojí jen lidé přihlášení a pozvaní v Claude. Bez účtu hrajte všichni na '+SITE.slice(8,-1):'Místnost se nepodařilo otevřít. Zkontrolujte internet a zkuste to za chvíli znovu.')}
    this.busy(0);this.draw()}
  lost(){if(!this.R)return;this.leave();this.msg('Spojení s místností se přerušilo. Připojte se znovu.');this.toast('Spojení se přerušilo','bad')}
  leave(){const R=this.R;this.R=null;clearInterval(this.iv);for(const p of this.ps.values())this.drop(p);this.ps.clear();this.G.mpr=0;$('mph').hidden=$('mpban').hidden=$('mpq').hidden=true;try{R?.leave?.()?.catch?.(()=>{})}catch{}this.draw()}
  // --- odesílání vlastní polohy ---
  send(){if(!this.R)return;const{G,P}=this,r=Math.round,vis=G.mode=='run'||G.mode=='fin'||G.mode=='count'||G.mode=='replay';
    const s=[r(performance.now()),r(P.pos.x*100),r(P.pos.y*100),r(P.pos.z*100),r(P.yaw*1000),r(P.lean*100),r(P.tuck*20),r(P.brake*20),(P.gr?0:1)|(G.crash?2:0)|(vis?4:0)|(G.fin>2.4?8:0)|(P.grab?16:0),r(P.spin*100),r(P.flip*100)],k=s.slice(1).join();
    this.q=(this.q||0)+1;if(k==this.lk&&this.q%8)return;this.lk=k;this.R.presence({s}).catch(e=>{if(['revoked','not_granted'].includes(e?.code))this.lost()})}
  // --- příjem ---
  list(){return this.R?this.R.peers().filter(p=>p.kind!='agent').slice(0,MAX+4):[]}
  sync(){const L=this.list(),seen=new Set(),now=performance.now();let hosts=0,best=null,rival=null,racing=0;
    for(const p of L){const q=p.presence||{};if(q.h){hosts++;if(!p.sameTab&&(!rival||(q.h|0)>rival.h||(q.h|0)==rival.h&&p.peer<rival.id))rival={h:q.h|0,id:p.peer}}if(q.n!==undefined&&(!best||p.peer<best.peer))best=p;if(p.sameTab){this.mine=p.peer;continue}if(q.n===undefined)continue;seen.add(p.peer);let o=this.ps.get(p.peer);
      if(!o){if(this.ps.size>=MAX-1)continue;o={id:p.peer,b:[],off:1e15};this.ps.set(p.peer,o);this.make(o,q);if(this.G.mode!='menu')this.toast(o.name+' se připojil')}
      const n=clean(q.n),f=num(q.f,0,FITS.length-1)|0;if(n!=o.name&&!o.mt)this.label(o,n);this.paint(o,f);o.h=!!q.h;o.lag=(o.lag||0)+((p.lag||0)-(o.lag||0))*.05;
      if(Array.isArray(q.m)&&Number.isFinite(q.m[0])){if(o.mn===undefined)o.mn=q.m[0];else if(q.m[0]!=o.mn){o.mn=q.m[0];const t=MSG[num(q.m[1],0,MSG.length-1)|0];this.label(o,o.name,t);o.mt=now+3200;this.toast(o.name+': '+t)}}if(o.mt&&now>o.mt){o.mt=0;this.label(o,o.name)}
      const r=Array.isArray(q.r)?q.r:[];o.rn=num(r[0],0,1e6);o.rt=num(r[1],0,3600);
      const s=q.s;if(Array.isArray(s)&&s.length==11&&s.every(Number.isFinite)&&s!==o.ls){const T=s[0],l=o.b[o.b.length-1];if(!l||T!=l[0]){if(l&&T<l[0]-5000)o.b=[],o.off=1e15;o.off=Math.min(o.off,now-T);o.b.push([T,num(s[1]/100,-760,760),num(s[2]/100,0,4000),num(s[3]/100,-2700,260),s[4]/1000,num(s[5]/100,-2,2),num(s[6]/20,0,1),num(s[7]/20,0,1),s[8]|0,num(s[9]/100,-60,60),num(s[10]/100,-60,60)]);if(o.b.length>20)o.b.shift()}o.ls=s}
      // pokyn hostitele ke startu platí pro každého v místnosti, ať je v menu, na mapě nebo jede
      if(q.h&&q.go?.n===0)this.go??=0; // hostitel ještě nic nespustil, další povel už je pro mě
      if(q.h&&q.go&&Number.isFinite(q.go.n)&&q.go.n>0){const n=q.go.n|0,m=num(q.go.m,0,TRACKS.length-1)|0;if(!this.last||n>this.last.n)this.last={n,m,by:o.name};if(this.go===null){this.go=n}else if(n>this.go){this.go=n;this.goMine=Math.max(this.goMine,n);this.toast((o.name||'Hostitel')+' spustil závod: '+TRACKS[m][0].split(/ –|:/)[0],'good');this.begin(n,m)}}
      if(this.last&&o.rn==this.last.n&&!o.rt)racing=1}
    for(const[k,o]of this.ps)if(!seen.has(k)){if(this.G.mode!='menu')this.toast(o.name+' odešel');this.drop(o);this.ps.delete(k)}
    // hostitel je jen jeden: přednost má zakladatel, a teprve když je déle pryč, převezme to někdo jiný
    if(hosts)this.seenHost=now;else if(now-this.seenHost>9000&&best?.peer==this.mine){this.host=true;this.go??=0;this.goMine=Math.max(this.goMine,this.go);this.R.presence({h:1,go:{n:this.goMine,m:this.last?.m||0}});this.seenHost=now;this.toast('Hostitel odešel, teď jste hostitel vy');this.draw()}
    if(this.host&&rival){const my=this.creator?2:1;if(rival.h>my||rival.h==my&&rival.id<this.mine){this.host=false;this.creator=false;this.R.presence({h:0});this.draw()}}
    // nahoře nabídka pro toho, kdo přišel pozdě nebo ze závodu odešel
    const b=$('mpban'),show=!!(racing&&this.last&&!this.G.mpr&&this.skip!=this.last.n&&!(this.my&&this.race==this.last.n));if(b.hidden==show){b.hidden=!show;if(show)b.firstChild.textContent='Běží závod: '+TRACKS[this.last.m][0].split(/ –|:/)[0]}}
  // --- závod ---
  launch(){if(!this.R||!this.host)return;const m=+$('mpt').value||0;this.goMine=Math.max(this.goMine,this.go||0)+1;this.go=this.goMine;this.m=m;const go={n:this.go,m};this.last={...go,by:this.n};this.R.presence({go});for(const t of[350,1200])setTimeout(()=>this.R&&this.host&&this.go==go.n&&this.R.presence({go}),t);this.begin(this.go,m)}
  begin(n,m){this.race=n;this.m=m;this.R.presence({r:[n,0]});this.close();$('mpban').hidden=true;this.prep();const[,rc,pi]=TRACKS[m];this.start(rc,pi);const ids=[this.mine,...this.ps.keys()].filter(Boolean).sort(),i=Math.max(0,ids.indexOf(this.mine));this.place((i-(ids.length-1)/2)*Math.min(2.2,11/Math.max(1,ids.length-1)));this.G.mpr=1;this.my=0;$('mph').hidden=false}
  finished(T){if(this.R&&this.G.mpr){this.my=T;this.R.presence({r:[this.race,Math.round(T*100)/100]})}}
  board(){const a=[{n:this.n||'Já',me:1,z:this.G.mpr?-this.P.pos.z:0,t:this.my,in:this.G.mpr||this.my}];for(const o of this.ps.values())a.push({n:o.name,z:o.z||0,t:o.rn==this.race?o.rt:0,in:o.rn==this.race});return a.filter(x=>x.in).sort((x,y)=>(x.t||1e9)-(y.t||1e9)||y.z-x.z)}
  // --- ostatní lyžaři ---
  make(o,q){o.fit=num(q.f,0,FITS.length-1)|0;o.k=new Skier(o.fit,LITE?'xs':true);o.k.g.visible=false;this.scene.add(o.k.g);const c=document.createElement('canvas');c.width=320;c.height=72;o.c=c;o.tx=new THREE.CanvasTexture(c);o.tx.colorSpace=THREE.SRGBColorSpace;o.tag=new THREE.Sprite(new THREE.SpriteMaterial({map:o.tx,transparent:true,depthTest:false,depthWrite:false,fog:false}));o.tag.renderOrder=20;o.tag.visible=false;this.scene.add(o.tag);this.label(o,clean(q.n));this.weather()}
  // kdo má stejnou kombinézu jako já, dostane na mé obrazovce jinou barvu
  paint(o,f){const me=this.store.get('fit',0),i=[...this.ps.keys()].indexOf(o.id),c=f==me?(f+1+Math.max(0,i))%NFIT:f,k=c==me?(c+1)%NFIT:c;if(k!=o.fit){o.fit=k;o.k.fit(k)}}
  say(i){const now=performance.now();if(!this.R||!MSG[i]||now-(this.sm||0)<900)return;this.sm=now;this.mc=(this.mc||Date.now()%1e6)+1;this.R.presence({m:[this.mc,i]});this.toast('Vy: '+MSG[i])}
  label(o,n,msg){o.name=n;if(msg)n=msg;const x=o.c.getContext('2d');x.clearRect(0,0,320,72);x.font='600 44px "Barlow Condensed","Arial Narrow",sans-serif';const w=Math.min(312,x.measureText(n).width+36);x.fillStyle=msg?'#ff4b1f':'rgba(13,24,37,.78)';x.beginPath();x.roundRect(160-w/2,6,w,60,14);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(n,160,38,290);o.tx.needsUpdate=true}
  drop(o){this.scene.remove(o.k.g,o.tag);o.tx.dispose();o.tag.material.dispose()}
  upd(dt,cam){if(!this.R)return;this.sync();const now=performance.now(),tn=this.tn||(this.tn=V());
    for(const o of this.ps.values()){const b=o.b,k=o.k;o.off+=dt*2;if(!b.length)continue;const t=now-o.off-130-(o.lag||0);let i=b.length-1;while(i>0&&b[i][0]>t)i--;const A=b[i],B=b[Math.min(i+1,b.length-1)],u=A===B?0:clamp((t-A[0])/(B[0]-A[0]||1),0,1);let ex=0,E=null;if(A===B&&i>0){E=b[i-1];ex=clamp((t-A[0])/1000,0,.35)/Math.max(.02,(A[0]-E[0])/1000)}
      const g=j=>A===B?A[j]+(E?(A[j]-E[j])*ex:0):lerp(A[j],B[j],u),fl=(u>.5?B:A)[8],vis=!!(fl&4)&&this.G.mode!='menu',air=fl&1,cr=fl&2;const jump=A!==B&&Math.hypot(B[1]-A[1],B[3]-A[3])>25;const p=k.g.position,ox=p.x,oz=p.z;p.set(jump?B[1]:g(1),jump?B[2]:g(2),jump?B[3]:g(3));o.z=-p.z;const v=dt>0?Math.min(50,Math.hypot(p.x-ox,p.z-oz)/dt):0;o.v=(o.v||0)+(v-(o.v||0))*.15;
      const d=cam.position.distanceTo(p);k.g.visible=vis&&d<700;o.tag.visible=vis&&d<600&&this.G.mode!='map'&&this.G.mode!='replay';if(!vis)continue;if(!air)p.y=height(p.x,p.z);normal(p.x,p.z,1.5,tn);const br=B[7],yaw=angle(A[4],B[4],u)+(air?g(9):0);
      this.orient(k.g,yaw-(air?0:Math.sign(B[5]||1)*br*.9),air?this.up0||(this.up0=V(0,1,0)):tn);if(air){p.y+=.85;k.g.rotateX(-g(10));k.g.translateY(-.85)}
      const q=k.p,a=(n,x,s)=>q[n]+=(x-q[n])*(1-Math.exp(-dt*s));if(cr){p.y+=.25;k.g.rotateX(-1.2);k.g.rotateY(now*.004)}a('lean',g(5),14);a('tuck',B[6],9);a('air',air?1:0,7);a('crouch',.32+Math.abs(q.lean)*.2,10);a('flail',cr?.9:0,8);a('cheer',fl&8?1:0,5);a('grab',fl&16&&air?1:0,9);q.brake=br;q.t+=dt;if(d<260)k.pose();
      if(!air&&!cr&&d<120&&Math.random()<Math.abs(q.lean)*o.v*.05+br*o.v*.06)this.emit(p.x,p.y+.1,p.z,(Math.random()-.5)*3,1+Math.random()*1.5,(Math.random()-.5)*3,.25,.3,1);
      const sc=.62*Math.max(1,d/13);o.tag.scale.set(sc*320/72,sc,1);o.tag.position.set(p.x,p.y+2.15+sc*.5,p.z);o.tag.material.opacity=clamp((600-d)/200,0,1)}
    this.ct=(this.ct||0)+dt;if(this.ct>.25){this.ct=0;this.hud();if(!$('mp-d').hidden)this.draw()}}
  // --- obrazovky ---
  ui(){const inv=online()?'<claude-share></claude-share>':'',d=document.createElement('div');d.id='mp-d';d.className='dlg';d.hidden=true;d.innerHTML=`<h2>Hra více hráčů</h2>
<div id="mpa"><label>Vaše jméno<input id="mpn" maxlength="14" autocomplete="off" placeholder="Lyžař"></label><div class="mpr"><button class="b p" id="mpc" type="button">Založit místnost</button></div><label>Kód od kamaráda<span class="mpj"><input id="mpk" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD"><button class="b" id="mpjb" type="button">Připojit</button></span></label></div>
<div id="mpb" hidden><div class="mpcode"><span>Kód místnosti</span><b id="mpcd"></b><button class="b" id="mpcp" type="button">Kopírovat</button></div><ol id="mpl"></ol><label id="mptl">Trať<select id="mpt"></select></label><p id="mpw"></p><button class="b p" id="mps" type="button">Spustit závod pro všechny</button><button class="b" id="mpf" type="button">Jen si spolu zajezdit</button><button class="b" id="mpx" type="button">Odejít z místnosti</button></div>
<p id="mpm" role="status"></p>${inv}<button class="b" id="mpz" type="button">Zavřít</button>`;document.body.append(d);
    const ban=document.createElement('div');ban.id='mpban';ban.hidden=true;ban.setAttribute('role','status');ban.innerHTML='<span></span><button class="b p" type="button">Připojit se</button><button class="b" type="button" aria-label="Zavřít nabídku">Teď ne</button>';document.body.append(ban);ban.children[1].onclick=e=>{e.stopPropagation();if(this.last&&this.R){this.go=Math.max(this.go||0,this.last.n);this.begin(this.last.n,this.last.m)}};ban.children[2].onclick=e=>{e.stopPropagation();this.skip=this.last?.n||0;ban.hidden=true};
    const pb=document.createElement('button');pb.className='b';pb.id='mppb';pb.type='button';pb.textContent='Místnost a závod';pb.hidden=true;pb.onclick=()=>{d.hidden=false;this.draw()};$('pmap').before(pb);
    const h=document.createElement('div');h.id='mph';h.hidden=true;$('hud').append(h);const b=document.createElement('button');b.id='mpo';b.type='button';b.innerHTML='Hra více hráčů <small></small>';$('mb').after(b);
    const qm=document.createElement('div');qm.id='mpq';qm.hidden=true;qm.append(...MSG.map((t,i)=>{const e=document.createElement('button');e.type='button';e.textContent=TOUCH?t:(i+1)+' '+t;e.onclick=v=>{v.stopPropagation();e.blur();this.say(i);if(TOUCH)qm.classList.remove('open')};return e}));if(TOUCH){const e=document.createElement('button');e.type='button';e.className='o';e.textContent='Vzkaz';e.onclick=v=>{v.stopPropagation();qm.classList.toggle('open')};qm.prepend(e)}$('hud').append(qm);
    const r=document.createElement('div');r.id='mprs';r.hidden=true;$('rl').before(r);
    $('mpn').value=this.n;$('mpt').replaceChildren(...TRACKS.map(([n],i)=>new Option(n,i)));
    b.onclick=()=>{d.hidden=false;$('menu').inert=true;this.draw()};$('mpz').onclick=()=>this.close();
    $('mpc').onclick=()=>{let c='';const a=crypto.getRandomValues(new Uint32Array(4));for(const x of a)c+=ABC[x%ABC.length];this.enter(c,true)};
    const join=()=>{const c=$('mpk').value.toUpperCase().replace(/[^A-Z]/g,'');if(c.length!=4)return this.msg('Kód má čtyři písmena.');this.enter(c,false)};$('mpjb').onclick=join;$('mpk').onkeydown=e=>{if(e.key=='Enter')join()};$('mpk').oninput=()=>$('mpk').value=$('mpk').value.toUpperCase();
    $('mpx').onclick=()=>{this.leave();this.msg('')};$('mps').onclick=()=>this.launch();$('mpf').onclick=()=>{this.close();this.start(0,0)};
    $('mpcp').onclick=async()=>{try{await navigator.clipboard.writeText(online()?this.code:SITE+'#'+this.code);$('mpcp').textContent='Zkopírováno'}catch{$('mpcp').textContent='Nejde to'}setTimeout(()=>$('mpcp').textContent=online()?'Kopírovat':'Kopírovat odkaz',1500)};
    if(!online()){$('mpcp').textContent='Kopírovat odkaz';const h=location.hash.slice(1).toUpperCase();if(/^[A-Z]{4}$/.test(h)){$('mpk').value=h;setTimeout(()=>{b.click();this.msg('Napište jméno a dejte Připojit.')},300)}}
    setInterval(()=>{if(this.R)this.sync();if(this.R&&!d.hidden)this.draw()},500)}
  close(){$('mp-d').hidden=true;$('menu').inert=false}
  busy(x){for(const i of['mpc','mpjb'])$(i).disabled=!!x}
  msg(t){$('mpm').textContent=t;$('mpm').hidden=!t}
  draw(){const on=this.on;$('mppb').hidden=!on;$('mpf').hidden=this.G.mode!='menu';$('mpx').style.gridColumn=this.G.mode!='menu'?'1/3':'';$('mpa').hidden=on;$('mpb').hidden=!on;$('mpo').lastElementChild.textContent=on?this.code+' · '+(this.ps.size+1)+(this.ps.size?this.ps.size<4?' hráči':' hráčů':' hráč'):'místnost s kódem';if(!on)return;$('mpcd').textContent=this.code;
    const L=[[(this.n||'Já')+' (vy)',this.host],...[...this.ps.values()].map(o=>[o.name,o.h])],k=JSON.stringify(L);if(k!=this.lL){this.lL=k;$('mpl').replaceChildren(...L.map(([n,h])=>{const e=document.createElement('li');e.textContent=n+(h?' – hostitel':'');return e}))}
    $('mps').hidden=$('mptl').hidden=!this.host;const old=!this.ps.size&&Date.now()-this.t0>4000;$('mpw').textContent=this.host?(this.ps.size?'':online()?'Pošlete kód ostatním. Jakmile se připojí, uvidíte je tady.':'Pošlete ostatním odkaz nebo kód. Jakmile se připojí, uvidíte je tady.'):old?'Nikdo tu není. Zkontrolujte kód.':'Závod spustí hostitel. Přenese vás na start, ať jste kdekoli.';$('mpw').hidden=!$('mpw').textContent}
  hud(){const h=$('mph');$('mpq').hidden=!this.R||!this.ps.size;if(!this.R||!this.ps.size&&!this.G.mpr){h.hidden=true;return}h.hidden=false;const race=this.G.mpr||this.my,B=race?this.board():[],f=t=>`${t/60|0}:${(t%60).toFixed(2).padStart(5,'0').replace('.',',')}`,me=-this.P.pos.z;
    const rows=race?B.map((x,i)=>[i+1+'. '+x.n,x.t?f(x.t):x.me?'':(x.z>=me?'+':'−')+Math.abs(Math.round(x.z-me))+' m',x.me]):[...this.ps.values()].map(o=>[o.name,'',0]);
    h.replaceChildren(...rows.slice(0,6).map(([a,b,m])=>{const e=document.createElement('div'),s=document.createElement('span'),t=document.createElement('b');s.textContent=a;t.textContent=b;if(m)e.className='me';e.append(s,t);return e}));
    const R=$('mprs');R.hidden=!this.my;if(this.my&&!$('res').hidden)R.replaceChildren(...B.map((x,i)=>{const e=document.createElement('div'),s=document.createElement('span'),t=document.createElement('b');s.textContent=i+1+'. '+x.n;t.textContent=x.t?f(x.t):'ještě jede';if(x.me)e.className='me';e.append(s,t);return e}))}
  resUi(){const race=this.R&&this.my;$('again').textContent=race?this.host?'Další závod':'Čeká se na hostitele':'Jet znovu';$('again').disabled=!!(race&&!this.host);$('mprs').hidden=!race;this.hud()}
}
