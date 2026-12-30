// Dotykové ovládání: levý palec zatáčí, pravý má skok, sjezdový postoj a brzdu
import {TOUCH,VP,vxy} from'./env.js?v=19';
const $=i=>document.getElementById(i);
// Zvětšení: celá obrazovka tam, kde ji prohlížeč umí, jinak (iPhone) otočený obraz při zamčeném telefonu na výšku
function enlarge({resize,store,pause}){
  const D=document,root=D.documentElement,req=root.requestFullscreen||root.webkitRequestFullscreen,can=!!req&&!!(D.fullscreenEnabled||D.webkitFullscreenEnabled),is=()=>!!(D.fullscreenElement||D.webkitFullscreenElement),B=[];
  if(!can&&!TOUCH)return{add(){},big(){}};
  const lab=()=>B.forEach(b=>{const on=can?is():VP.want;b.lastElementChild.textContent=on?'Zmenšit obraz':'Zvětšit obraz';b.setAttribute('aria-label',on?'Zmenšit obraz':'Zvětšit obraz')});
  const help=D.createElement('div');help.className='dlg';help.id='bigh';help.hidden=true;help.innerHTML='<h2>Větší obraz</h2><ol><li>Držte telefon <b>na výšku</b>.</li><li>Zapněte v Ovládacím centru <b>zámek otáčení</b>.</li><li>Otočte telefon na šířku. Hra už je natočená a zabere skoro celý displej.</li></ol><button class="b p" type="button">Rozumím</button>';D.body.append(help);help.querySelector('button').onclick=()=>help.hidden=true;
  const rot=v=>{pause(true);VP.want=v;store.set('big',v?1:0);resize();lab();help.hidden=!v};
  const big=async()=>{if(!can)return rot(!VP.want);try{if(is())await (D.exitFullscreen||D.webkitExitFullscreen).call(D);else{await req.call(root,{navigationUI:'hide'});if(TOUCH)await screen.orientation?.lock?.('landscape')?.catch(()=>{})}}catch{if(TOUCH&&!is())rot(!VP.want)}lab()};
  for(const n of['fullscreenchange','webkitfullscreenchange'])D.addEventListener(n,()=>{lab();setTimeout(resize,120)});
  return{big,add(b){b.addEventListener('click',e=>{e.stopPropagation();b.blur();big()});B.push(b);lab();return b}}}
export function mobile({K,G,P,pause,resize,openReplay,camera,store}){
  const BG=enlarge({resize,store,pause}),ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',mk=c=>{const b=document.createElement('button');b.type='button';b.className=c;b.innerHTML=ICO+'<span></span>';return BG.add(b)};
  if(BG.big.length||BG.add.length){const a=mk('b big'),b=mk('b big');if(a)$('bt').parentElement.after(a);if(b)$('pmap').after(b)}
  if(!TOUCH){if(document.fullscreenEnabled){const k=document.querySelector('.keys'),b=document.createElement('b'),t=document.createElement('span');b.textContent='F';t.textContent='celá obrazovka';k.append(b,t)}return{upd(){},big:BG.big}};document.body.classList.add('t');
  // --- prvky ---
  const el=(c,h='',tag='div')=>{const e=document.createElement(tag);e.className=c;e.innerHTML=h;return e},hud=$('hud'),
    ic={up:'<path d="M12 5v14M6 13l6 6 6-6"/>',jump:'<path d="M12 19V6M6 11l6-6 6 6"/>',br:'<path d="M5 8h14M5 16h14"/>',l:'<path d="M15 5l-7 7 7 7"/>',r:'<path d="M9 5l7 7-7 7"/>',gr:'<path d="M7 12V7a1.5 1.5 0 013 0v4-6a1.5 1.5 0 013 0v6-5a1.5 1.5 0 013 0v8c0 4-2 6-5 6s-5-2-7-6"/>',pz:'<path d="M9 6v12M15 6v12"/>',cam:'<path d="M4 8h4l2-2h4l2 2h4v10H4z"/><circle cx="12" cy="13" r="3"/>'},svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ic[k]}</svg>`;
  const zone=el('tz'),base=el('tj','<i></i><b></b>'),knob=base.lastChild;zone.append(base);
  const btn=(c,k,t,code)=>{const b=el('tb '+c,svg(k)+`<span>${t}</span>`,'button');b.type='button';b.setAttribute('aria-label',t);
    const on=e=>{e.preventDefault();e.stopPropagation();try{b.setPointerCapture(e.pointerId)}catch{}K[code]=1;b.classList.add('on')},off=e=>{e.preventDefault();K[code]=0;b.classList.remove('on')};b.addEventListener('pointerdown',on);for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,off);return b};
  const bj=btn('tj1','jump','Skok','Space'),bu=btn('tu','up','Rychle','ArrowUp'),bd=btn('td','br','Brzda','ArrowDown'),al=btn('tl','l','Vlevo','ArrowLeft'),ar=btn('tr','r','Vpravo','ArrowRight'),bg=btn('tg','gr','Grab','KeyG');
  const tap=(c,k,t,f)=>{const b=el('ts '+c,svg(k),'button');b.type='button';b.setAttribute('aria-label',t);b.addEventListener('click',e=>{e.stopPropagation();f()});return b};
  const top=el('tt');top.append(tap('','pz','Pauza',()=>pause(true)),tap('','cam','Změnit kameru',camera));{const b=mk('ts');if(b)top.append(b)}
  hud.append(zone,al,ar,bj,bu,bd,bg,top);
  // --- plovoucí páčka: objeví se tam, kam položíte palec ---
  let id=null,x0=0;const R=58,put=(x,y)=>{base.style.left=x-zone.offsetLeft+'px';base.style.top=y-zone.offsetTop+'px';base.style.bottom='auto'},move=d=>{knob.style.transform=`translate(calc(-50% + ${d}px),-50%)`};
  const end=e=>{if(e&&e.pointerId!==id)return;id=null;G.pad=0;move(0);base.classList.remove('on');base.style.left=base.style.top=base.style.bottom=''};
  zone.addEventListener('pointerdown',e=>{if(id!==null)return;e.preventDefault();id=e.pointerId;try{zone.setPointerCapture(id)}catch{}{const[x,y]=vxy(e);x0=x;put(x,y)};base.classList.add('on')});
  zone.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;let d=vxy(e)[0]-x0;if(d>R){x0+=d-R;d=R}if(d<-R){x0+=d+R;d=-R}move(d);const a=Math.abs(d)/R;G.pad=a<.07?0:Math.sign(d)*Math.pow((a-.07)/.93,1.25)});
  for(const n of['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(n,end);
  // --- volba ovládání, celá obrazovka, nápověda ---
  const sel=document.createElement('select');sel.id='tcs';sel.setAttribute('aria-label','Ovládání');sel.innerHTML='<option value="0">Zatáčení: páčka</option><option value="1">Zatáčení: šipky</option>';const mode=v=>{document.body.classList.toggle('ar',v==1);store.set('tc',+v)};sel.value=store.get('tc',0);mode(sel.value);sel.onchange=()=>mode(sel.value);document.querySelector('.opt').append(sel);
  document.querySelector('.keys').innerHTML='<b>Levý palec</b><span>zatáčení, ve vzduchu vruty</span><b>Skok</b><span>podržet a pustit, po pádu rychleji vstát</span><b>Rychle</b><span>sjezdový postoj, ve vzduchu přední salto</span><b>Brzda</b><span>ve vzduchu zadní salto</span><b>Tip</b><span>nejlíp se hraje na šířku</span>';
  $('rep').lastElementChild.textContent='Ťuknutím zpět do hry';document.querySelector('#mside p').textContent='Ťukněte na bod nebo na sjezdovku a jste tam.';
  addEventListener('pointerdown',()=>{if(G.mode=='replay')openReplay()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});for(const n of['gesturestart','contextmenu','dblclick'])document.addEventListener(n,e=>e.preventDefault());
  let air=null;const lab=(b,t)=>{b.lastChild.textContent=t};
  return{big:BG.big,upd(){const a=!P.gr&&P.air>.12&&!G.crash&&G.mode=='run';if(a!==air){air=a;lab(bu,a?'Salto vpřed':'Rychle');lab(bd,a?'Salto vzad':'Brzda');hud.classList.toggle('air',a);if(!a)K.KeyG=0}const c=!!G.crash;if(bj.c!==c){bj.c=c;lab(bj,c?'Vstát':'Skok')}bj.style.setProperty('--c',P.charge||0);hud.classList.toggle('play',G.mode=='run'||G.mode=='count')},release(){end();for(const b of[bj,bu,bd,al,ar,bg])b.classList.remove('on')}}
}
