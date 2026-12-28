// Spojení hráčů bez účtů: přes Supabase se jen seznámí (kód místnosti), jízdu si pak posílají přímo mezi sebou (WebRTC).
// Když přímé spojení síť nedovolí, jede poloha pomaleji přes Supabase. V databázi se nic neukládá.
const URL_='wss://cjxylvqcmwjxzatfwnjs.supabase.co/realtime/v1/websocket',KEY='sb_publishable_1aQiqi4bKzIqoAMYruAKyg_VqrwBdaG';
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}],now=()=>performance.now();
class Supa{constructor(name,on){this.topic='realtime:'+name;this.on=on;this.n=1;this.dead=false}
  open(){return new Promise((ok,no)=>{const w=this.w=new WebSocket(`${URL_}?apikey=${KEY}&vsn=1.0.0`),T=setTimeout(()=>{no(Error('time'));w.close()},12000);let up=false;
    w.onopen=()=>{this.jr=String(this.n++);this.raw(this.topic,'phx_join',{config:{broadcast:{self:false,ack:false},presence:{key:''},private:false}},this.jr);clearInterval(this.hb);this.hb=setInterval(()=>this.raw('phoenix','heartbeat',{}),25000)};
    w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}if(m.topic!=this.topic)return;if(m.event=='phx_reply'&&m.ref==this.jr){clearTimeout(T);if(m.payload?.status=='ok'){up=true;this.up=true;ok()}else{no(Error('join'));w.close()}}else if(m.event=='broadcast'&&m.payload?.event=='h')this.on(m.payload.payload);else if(m.event=='phx_error'||m.event=='phx_close')w.close()};
    w.onclose=()=>{clearInterval(this.hb);this.up=false;clearTimeout(T);if(!up)no(Error('net'));else if(!this.dead)setTimeout(()=>this.again(),1500)}})}
  async again(){if(this.dead)return;try{await this.open();this.back?.()}catch{if(!this.dead)setTimeout(()=>this.again(),4000)}}
  raw(topic,event,payload,ref=String(this.n++)){if(this.w?.readyState==1)this.w.send(JSON.stringify({topic,event,payload,ref,join_ref:this.jr}))}
  send(p){if(this.up)this.raw(this.topic,'broadcast',{type:'broadcast',event:'h',payload:p})}
  close(){this.dead=true;clearInterval(this.hb);setTimeout(()=>this.w?.close(),150)}}
// zkušební spojení mezi okny jednoho prohlížeče
class Tabs{constructor(name,on){this.c=new BroadcastChannel(name);this.c.onmessage=e=>on(e.data)}async open(){}send(p){this.c.postMessage(p)}close(){setTimeout(()=>this.c.close(),50)}}
export class NetRoom{
  constructor(code){this.id=Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(16).padStart(2,'0')).join('');this.p={};this.m=new Map();const q=location.search;this.nop2p=q.includes('nop2p');this.sig=new(q.includes('tabs')?Tabs:Supa)('hrot-'+code.toLowerCase(),d=>{try{this.rx(d)}catch(e){console.warn('zpráva',e)}})}
  async open(){await this.sig.open();this.sig.back=()=>this.hello();this.hello(1);this.iv=setInterval(()=>{const t=now();this.hello();for(const[k,o]of this.m){if(t-o.seen>14000){o.pc?.close();this.m.delete(k)}else if(!this.nop2p&&!o.open&&this.id<k&&o.try<3&&t-o.t0>9000)this.call(o)}},4500);return this}
  meta(){const{s,...r}=this.p;return r}
  hello(ask){this.sig.send({k:'hi',f:this.id,p:this.meta(),ask:ask?1:0})}
  peer(id){let o=this.m.get(id);if(!o){if(this.m.size>=12)return null;o={id,p:{},seen:now(),try:0,t0:-1e9,view:null};this.m.set(id,o);if(!this.nop2p&&this.id<id)this.call(o)}return o}
  got(o,q){o.p={...o.p,...q};o.view=null;o.seen=now()}
  rx(d){if(!d||typeof d.f!='string'||d.f.length>40||d.f==this.id)return;if(d.k=='bye'){this.m.get(d.f)?.pc?.close();this.m.delete(d.f);return}if(d.k=='sig'){if(d.to==this.id){const o=this.peer(d.f);if(o)this.signal(o,d.d)}return}
    const o=this.peer(d.f);if(!o)return;if(d.k=='hi'&&d.p&&typeof d.p=='object'){delete d.p.s;this.got(o,d.p);if(d.ask)this.hello()}else if(d.k=='s'&&!o.open&&Array.isArray(d.s)){this.got(o,{s:d.s})}}
  // --- přímé spojení ---
  mk(o){o.pc?.close();const c=o.pc=new RTCPeerConnection({iceServers:ICE});o.open=false;o.t0=now();o.try++;c.onconnectionstatechange=()=>{if(c===o.pc&&['failed','closed'].includes(c.connectionState))o.open=false};return c}
  wire(o,ch){o.ch=ch;ch.onopen=()=>{if(o.ch===ch){o.open=true;ch.send(JSON.stringify(this.p))}};ch.onclose=()=>{if(o.ch===ch){o.open=false;o.try=Math.min(o.try,2)}};ch.onmessage=e=>{if(typeof e.data!='string'||e.data.length>4096)return;try{const q=JSON.parse(e.data);if(q&&typeof q=='object')this.got(o,q)}catch{}}}
  ice(c){return new Promise(r=>{if(c.iceGatheringState=='complete')return r();const T=setTimeout(r,2000);c.addEventListener('icegatheringstatechange',()=>{if(c.iceGatheringState=='complete'){clearTimeout(T);r()}})})}
  async call(o){try{const c=this.mk(o);this.wire(o,c.createDataChannel('h',{ordered:false,maxRetransmits:0}));await c.setLocalDescription(await c.createOffer());await this.ice(c);if(c===o.pc)this.sig.send({k:'sig',f:this.id,to:o.id,d:{type:c.localDescription.type,sdp:c.localDescription.sdp}})}catch(e){console.warn('přímé spojení',e)}}
  async signal(o,d){try{if(d?.type=='offer'){if(this.nop2p)return;const c=this.mk(o);c.ondatachannel=e=>this.wire(o,e.channel);await c.setRemoteDescription(d);await c.setLocalDescription(await c.createAnswer());await this.ice(c);if(c===o.pc)this.sig.send({k:'sig',f:this.id,to:o.id,d:{type:c.localDescription.type,sdp:c.localDescription.sdp}})}else if(d?.type=='answer'&&o.pc?.signalingState=='have-local-offer')await o.pc.setRemoteDescription(d)}catch(e){console.warn('přímé spojení',e)}}
  // --- stejné rozhraní jako místnost na odkazu Claude ---
  async presence(q){Object.assign(this.p,q);const keys=Object.keys(q),only=keys.length==1&&keys[0]=='s',t=JSON.stringify(only?q:this.p);let rest=0;for(const o of this.m.values())if(o.open&&o.ch.readyState=='open'){try{o.ch.send(t)}catch{rest++}}else rest++;
    if(!only)this.hello();else if(rest&&this.p.s){if(now()-(this.lt||0)>this.gap()){this.lt=now();this.sig.send({k:'s',f:this.id,s:this.p.s})}}}
  peers(){return[{peer:this.id,presence:this.p,sameTab:true},...[...this.m.values()].map(o=>o.view??=Object.freeze({peer:o.id,presence:o.p,sameTab:false,lag:o.open?0:Math.min(900,60+1.4*this.gap())}))]}
  // rozestup zpráv přes Supabase, aby se celá místnost vešla do bezplatného limitu
  gap(){const n=this.m.size+1;return Math.max(85,1000*n*n/48)}
  direct(){let a=0;for(const o of this.m.values())if(o.open)a++;return[a,this.m.size]}
  async leave(){this.sig.send({k:'bye',f:this.id});clearInterval(this.iv);this.sig.close();for(const o of this.m.values())o.pc?.close();this.m.clear()}
}
