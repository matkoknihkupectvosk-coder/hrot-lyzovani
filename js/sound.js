// Zvuk ze skutečných nahrávek (Freesound, licence CC0 – seznam v snd/ZDROJE.txt). Jen startovní pípnutí je generované.
const LOOPS=['glide','glide2','carve','brake','powder','wind','alps','lift','engine','crowd','bells'];
const cl=(x,a,b)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export class Sound{
  constructor(){this.raw={};this.meta=null;this.ld=(async()=>{const get=async f=>{for(let i=0;;i++)try{const r=await fetch('./snd/'+f,{cache:'no-cache'});if(!r.ok)throw Error(f);return r}catch(e){if(i>8)throw e;await new Promise(r=>setTimeout(r,400+i*250))}};this.meta=await(await get('snd.json')).json();await Promise.all([...LOOPS,'shots'].map(async n=>{this.raw[n]=await(await get(n+'.mp3')).arrayBuffer()}))})().catch(e=>console.warn('Zvuky se nenačetly',e))}
  init(ctx){if(this.c){this.c.resume?.();return this.rdy}const c=this.c=ctx||new (window.AudioContext||window.webkitAudioContext)();
    const cp=c.createDynamicsCompressor();cp.threshold.value=-15;cp.ratio.value=3.5;cp.attack.value=.006;cp.release.value=.22;const lm=c.createDynamicsCompressor();lm.threshold.value=-5;lm.knee.value=0;lm.ratio.value=20;lm.attack.value=.001;lm.release.value=.09;const og=c.createGain();og.gain.value=1.12;
    this.m=c.createGain();this.m.gain.value=1;this.m.connect(cp);cp.connect(og);og.connect(lm);lm.connect(c.destination);this.L={};this.gu=0;
    return this.rdy=(async()=>{await this.ld;if(!this.meta)return;const B={};await Promise.all(Object.keys(this.raw).map(async n=>{B[n]=await c.decodeAudioData(this.raw[n].slice(0))}));this.sh=B.shots;
      for(const n of[...LOOPS,'aval']){const b=n=='aval'?'powder':n,s=c.createBufferSource();s.buffer=B[b];s.loop=true;s.loopStart=.08;s.loopEnd=.08+this.meta.loop[b];const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=16000;f.Q.value=.3;const g=c.createGain();g.gain.value=0;const p=c.createStereoPanner();s.connect(f).connect(g).connect(p).connect(this.m);s.start(0,.08+Math.random()*this.meta.loop[b]*.9);this.L[n]={g:g.gain,f:f.frequency,r:s.playbackRate,p:p.pan}}this.ok=1})()}
  set(n,g,rate,cut,pan,tc=.07){const l=this.L[n],t=this.c.currentTime;l.g.setTargetAtTime(g<.0005?0:g,t,tc);if(rate)l.r.setTargetAtTime(rate,t,.12);if(cut)l.f.setTargetAtTime(cut,t,.08);if(pan!=null)l.p.setTargetAtTime(cl(pan,-.8,.8),t,.12)}
  upd(P,G,dt,E={}){if(!this.ok)return;const v=P.vel.length(),out=G.mode=='menu'?.45:G.mode=='map'?0:1,on=G.mode=='run'||G.mode=='fin'||G.mode=='count'?1:0,g=P.gr&&!G.crash?on:0,pw=E.pf||0,L=Math.abs(P.lean),sk=Math.abs(P.skid||0),hard=1-pw;
    this.gu+=((Math.sin(G.t*.8)+Math.sin(G.t*2.1+1)*.6+Math.sin(G.t*4.7)*.25)-this.gu)*Math.min(1,(dt||.016)*3);const gust=1+this.gu*.13;
    // skluz po trati, v oblouku přebírá zvuk hran, při brzdění smyk, mimo trať měkký prašan
    const ed=sm(.12,.75,L)*sm(3,13,v),br=cl(P.brake*sm(2,11,v)+sk*.05,0,1);
    this.set('glide',g*hard*sm(.3,12,v)*.66*(1-ed*.45)*(1-br*.6),.74+v*.0135,1400+v*330,-P.lean*.15);
    this.set('glide2',g*hard*sm(4,26,v)*.42*(1-ed*.5)*(1-br*.6),.82+v*.011,2200+v*330,P.lean*.15);
    this.set('carve',g*hard*ed*(.42+.62*sm(8,30,v))*(1-br*.7),.86+v*.0085,2600+v*300+L*3500,-P.lean*.35);
    this.set('brake',g*hard*br*.95,.84+v*.011,3500+v*420);
    this.set('powder',g*pw*sm(1,17,v)*(.75+L*.45+P.brake*.5),.78+v*.013,900+v*170);
    this.set('wind',on*(cl(v*v*.00082,0,.98)+(P.gr?0:.10))*gust,.80+v*.0085,700+v*210);
    this.set('aval',out*(E.aval||0)*1.5*gust,.30+(E.aval||0)*.10,260+(E.aval||0)*900,0,.25);this.set('alps',out*(E.snow?.75:.34)*gust*(1-sm(12,32,v)*.5),1);
    this.set('lift',out*(E.lift||0)*.55,1,0,E.liftP);this.set('engine',out*(E.eng||0)*.8,1,0,E.engP);this.set('crowd',out*(E.crowd||0)*.85,1);this.set('bells',out*(E.bells??E.crowd??0)*.6,1)}
  shot(n,v,rate=1,cut=0,at=0,pan=0,i=-1){if(!this.ok)return;const A=this.meta.shot[n],a=A[i<0?Math.random()*A.length|0:i%A.length],c=this.c,s=c.createBufferSource(),g=c.createGain(),p=c.createStereoPanner(),t=c.currentTime+at;s.buffer=this.sh;s.playbackRate.value=rate;g.gain.value=v;p.pan.value=pan;let o=s;if(cut){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;s.connect(f);o=f}o.connect(g).connect(p).connect(this.m);s.start(t,a[0]+.025,a[1]-.03)}
  beep(f,l,v=.10,at=0){if(!this.c)return;const c=this.c,o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.setValueAtTime(v,t+l*.8);g.gain.linearRampToValueAtTime(0,t+l);o.connect(g).connect(this.m);o.start(t);o.stop(t+l+.02)}
  // pípne ve chvíli, kdy se právě připravený snímek opravdu ukáže na obrazovce
  beepShown(f,l,v){const t0=performance.now();requestAnimationFrame(()=>{const gap=Math.min(.3,(performance.now()-t0)/1000),c=this.c;this.beep(f,l,v,Math.max(0,gap-(c?.outputLatency||c?.baseLatency||0)))})}
  // dopad: silný = tělo do tvrdého sněhu, slabý = rozprsknutí sněhu
  hit(v){const t=this.c?.currentTime||0;if(t-(this.lh||0)<.07)return;this.lh=t;const r=.88+Math.random()*.26;if(v>.28)this.shot('fall',cl(v*1.5,.3,1.25),r);this.shot('puff',cl(v*1.1,.05,.8),r*.9,3000+v*9000)}
  gate(){this.shot('bind',.5,1.5+Math.random()*.2,0,0,0,0);this.shot('puff',.35,1.3)}
  step(){this.shot('step',.8,.93+Math.random()*.14)}
  click(){this.shot('bind',1)}
  whoosh(){}
  teleport(){this.shot('puff',.6,.8)}
  coin(){this.beep(1175,.08,.05);setTimeout(()=>this.beep(1568,.14,.05),80)}
  cheer(){this.shot('cheer',.9)}
  mute(x){this.c&&(x?this.c.suspend():this.c.resume())}
  toggle(){if(this.m)this.m.gain.value=this.m.gain.value?0:1}
}
