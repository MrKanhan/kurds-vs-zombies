/* ---------- walking: the space of sound. Every sound has a place: it is quieter and duller far away, comes from its own side, is muffled behind walls, and loud ones come back from the hills.
   For the other parts (places are local, like WK.me and WK.W.u; all of them are safe before the sound is on, and with unknown names):
   wkSnd(name,x,z,vol,{y: height, u: a unit to stay with, k: speed, R: how far it carries, delay, key}) plays once and gives back {move(x,z,y),vol(v),rate(k),stop()}
   wkSndLoop(key,name,x,z,vol,{y,k,R}) keeps a sound going: call it every frame, it fades away by itself when the calls stop
   wn_voice(u,'idle'|'see'|'scream'|'hurt'|'die'|'bite') is the voice of one of the dead, by its kind and size
   Cars, steps, the voices of the dead, birds, wind and the fear when you are hunted are done here by watching the game: nobody has to call them.
   WK.surf=(x,z)=>'grass'|'dirt'|'gravel'|'stone'|'wood'|'water' (world units) may be set by the land to name the ground; nothing back = guessed here ---------- */
const wn_MAX=LOWQ?14:28,wn_V=[],wn_L=new Map(),wn_B={},wn_no={live:0,move(){},vol(){},rate(){},stop(){}},wn_gap={};
let wn_out=null,wn_in=null,wn_t=0,wn_job=null,wn_tn=0,wn_st0=0,wn_hist=null,wn_amt={};
/* the hills give loud sounds back; a room answers quickly */
function wn_rooms(){if(wn_out||!AC)return;const ir=(L,f)=>{const n=AC.sampleRate*L|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<n;i++){const t=i/AC.sampleRate,c=f(t);v+=((Math.random()*2-1)-v)*c[1];d[i]=v*c[0]}return b},bus=(b,g)=>{const c=AC.createConvolver(),q=AC.createGain();c.buffer=b;q.gain.value=g;c.connect(q).connect(wn_fx);return c};
  if(LOWQ){/* a weak phone gets a plain echo */const d=AC.createDelay(1),f=AC.createBiquadFilter(),g=AC.createGain(),o=AC.createGain();d.delayTime.value=.34;f.type='lowpass';f.frequency.value=1100;g.gain.value=.34;o.gain.value=.5;d.connect(f).connect(g).connect(d);f.connect(o).connect(wn_fx);wn_out=wn_in=d;return}
  wn_out=bus(ir(2.4,t=>[(t<.12?0:Math.exp(-t*2.3)*(.22+[.21,.47,.83,1.3].reduce((a,q)=>a+Math.exp(-(((t-q)/.035)**2))*1.6,0))),.32*Math.exp(-t*1.1)+.03]),.9);wn_in=bus(ir(.45,t=>[Math.exp(-t*13),.45]),.55)}
/* how much stands between your ears and that place: 0 free, 1 behind a wall or a hill. What stands right at the sound does not count: a car is inside its own box */
function wn_wall(x,y,z){const e=eye.position,d=V(x-e.x,y-e.y,z-e.z),L=d.length();if(L<1.2||L>150)return 0;const rb=WK.rb,t=wkRay(e.clone(),d.multiplyScalar(1/L),L,1),q=WK.rb;WK.rb=rb;if(t>=L-1.7)return 0;return q&&q[6]!='w'&&q[6]!='f'?.35:1}
/* loudness and dullness of a voice, about ten times a second */
function wn_tune(v,now,first){const e=eye.position;if(v.u){v.x=v.u.x;v.z=v.u.y;v.y=(v.u.py??0)+1}const d=Math.hypot(v.x-e.x,v.y-e.y,v.z-e.z);v.d=d;
  if(first||(v.wt-=.1)<=0){v.wt=.35;v.o=wn_wall(v.x,v.y,v.z);if(WK.me.inside&&v.o<1&&d>4&&!wn_same(v))v.o=Math.max(v.o,.55);/* thunder and far guns come through a wall */if(v.r>=90)v.o*=.45}
  const f=Math.max(0,1-d/v.R),a=v.r/(v.r+Math.max(0,d-v.r))*Math.min(1,f*3),g=v.v*a*(1-.6*v.o),hz=Math.max(350,19000/(1+d/(18+v.r))*(1-v.o)+v.o*(420+9000/(8+d)));v.g=g;
  if(first){v.gn.gain.value=g;v.lp.frequency.value=hz;v.pn.positionX?(v.pn.positionX.value=v.x,v.pn.positionY.value=v.y,v.pn.positionZ.value=v.z):v.pn.setPosition(v.x,v.y,v.z);v.ec&&(v.ec.gain.value=v.e*(.35+.65*(1-f)))}
  else{v.gn.gain.setTargetAtTime(g,now,.06);v.lp.frequency.setTargetAtTime(hz,now,.08);if(v.pn.positionX){v.pn.positionX.setTargetAtTime(v.x,now,.04);v.pn.positionY.setTargetAtTime(v.y,now,.04);v.pn.positionZ.setTargetAtTime(v.z,now,.04)}else v.pn.setPosition(v.x,v.y,v.z)}}
/* is that place in the same house as me */
const wn_same=v=>{const h=wkInside(),x=wkX(v.x),z=wkZ(v.z);return h&&Math.abs(x-h[0])<h[2]&&Math.abs(z-h[1])<h[3]};
function wn_make(n,q,b,x,y,z,vol,o,loop){const c=q[3]||{},s=AC.createBufferSource(),ev=AC.createGain(),lp=AC.createBiquadFilter(),gn=AC.createGain(),pn=AC.createPanner(),v={n,x,y,z,u:o.u,r:c.r||4,R:o.R||c.R||60,p:c.p||0,v:q[1]*vol,b0:q[1],e:c.e||0,s,lp,gn,pn,wt:0,loop,live:1};
  s.buffer=b[0];s.loop=!!loop;s.playbackRate.value=v.k=(o.k||1)*(c.k||1)*(loop?1:1+rn(c.q??.07));lp.type='lowpass';lp.Q.value=.3;pn.panningModel=LOWQ?'equalpower':'HRTF';pn.rolloffFactor=0;s.connect(ev).connect(lp).connect(gn).connect(pn).connect(wn_fx);
  if(v.e&&wn_out){v.ec=AC.createGain();gn.connect(v.ec).connect(WK.me.inside?wn_in:wn_out)}wn_tune(v,0,1);const dl=(o.delay||0)+(v.d>25&&!loop?Math.min(2.5,v.d/252):0),t=AC.currentTime+dl;if(loop){ev.gain.value=0;ev.gain.setTargetAtTime(1,t,.12);s.start(t,Math.random()*b[0].duration)}else{wn_env(ev.gain,1,t,b,v.k);s.start(t,b[1],b[2])}
  v.ev=ev;s.onended=()=>{v.live=0;pn.disconnect();v.ec?.disconnect();const i=wn_V.indexOf(v);if(i>=0)wn_V.splice(i,1)};
  v.move=(x,z,y)=>{if(Number.isFinite(x+z)){v.u=null;v.x=x;v.z=z;if(Number.isFinite(y))v.y=y}};v.vol=a=>{if(a>=0)v.v=v.b0*a};v.rate=k=>{if(k>0&&v.live)s.playbackRate.setTargetAtTime(k*(c.k||1),AC.currentTime,.09)};v.stop=(f=.12)=>{if(!v.live)return;v.live=0;const t=AC.currentTime;ev.gain.cancelScheduledValues(t);ev.gain.setTargetAtTime(0,t,f/3);try{s.stop(t+f*1.6)}catch{}};wn_V.push(v);return v}
function wkSnd(n,x,z,vol=1,o){o=o||{};const q=Object.hasOwn(CUE,n)&&CUE[n];if(!q||!AC||!WK.on||muted||document.hidden||!wn_fx||!Number.isFinite(x+z)||!(vol>0))return wn_no;
  if(n=='engine'&&!o.key&&wkCarsAll().some(c=>Math.hypot(c.x-x,c.y-z)<3))return wn_no;/* cars already have their engine, see wn_cars */
  const c=q[3]||{},e=eye.position,y=Number.isFinite(o.y)?o.y:Number.isFinite(o.u?.py)?o.u.py+1:wkGy(x,z)+1,d=Math.hypot(x-e.x,y-e.y,z-e.z),R=o.R||c.R||60;if(!(d<R))return wn_no;
  const now=AC.currentTime;if(now-(wn_gap[n]??-9)<Math.min(.06,q[2]*.25))return wn_no;const b=wn_pick(n);if(!b)return wn_no;
  /* too many at once: the least important and quietest one makes room */
  const g=q[1]*vol*(c.r||4)/((c.r||4)+Math.max(0,d-(c.r||4))),L=wn_V.filter(v=>v.live&&!v.loop),S_=L.filter(v=>v.n==n),pool=S_.length>=(c.n||3)?S_:L.length>=wn_MAX?L:null;if(pool){let w=null,s=(c.p||0)*.5+g;for(const v of pool){const a=v.p*.5+v.g;if(a<s){s=a;w=v}}if(!w)return wn_no;w.stop(.05)}
  wn_gap[n]=lastAt[n]=now;wn_rooms();return wn_make(n,q,b,x,y,z,vol,o,0)}
/* a buffer that runs in a circle without a gap: its end is mixed into its beginning */
const wn_ring={};function wn_loop(f){if(wn_ring[f])return wn_ring[f];const b=BUF[f];if(!b)return null;const r=b.sampleRate,x=Math.min(b.length*.25,r*.6)|0,cut=Math.min(b.length*.1,r*.06)|0,a=b.getChannelData(0),n=b.length-x-2*cut,o=AC.createBuffer(1,n,r),d=o.getChannelData(0);for(let i=0;i<n;i++)d[i]=a[i+cut+x];for(let i=0;i<x;i++){const t=i/x;d[n-x+i]=d[n-x+i]*Math.cos(t*1.5708)+a[i+cut]*Math.sin(t*1.5708)}return wn_ring[f]=o}
function wkSndLoop(key,n,x,z,vol=1,o){o=o||{};const q=Object.hasOwn(CUE,n)&&CUE[n];if(!q||!AC||!WK.on||!wn_fx||!Number.isFinite(x+z))return;let v=wn_L.get(key);const y=Number.isFinite(o.y)?o.y:wkGy(x,z)+1;if(!v?.live){const e=eye.position,R=o.R||q[3]?.R||60;if(!(vol>.01)||Math.hypot(x-e.x,z-e.z)>R*.97||wn_L.size>=(LOWQ?5:10))return;const f=q[0][0],b=wn_loop(Array.isArray(f)?f[0]:f);if(!b)return;wn_rooms();v=wn_make(n,q,[b,0,b.duration],x,y,z,vol,o,1);wn_L.set(key,v)}
  v.x=x;v.y=y;v.z=z;v.v=q[1]*vol;v.at=T;if(o.k&&Math.abs(o.k-(v.kk||0))>.004){v.kk=o.k;v.rate(o.k)}if(v.d>v.R)v.stop(.3)}
/* ---- a plain snd() while you are outside. Gives 1 when it is dealt with here; 0 = it is your own sound, close to your ears ---- */
function wn_route(n,v,delay,at){if(WK.hs){/* the fight at your base goes on without you: it is heard from there */if(!WK.home)return 1;const x=at?at.x:15+rn(7),z=at?at.y??at.z:15+rn(7);if(n=='die'&&at?.k)wn_voice(at,'die');else wkSnd(n,x,z,v,{delay});return 1}
  if(at){if(n=='die'&&at.k){wn_voice(at,'die');wkSnd('fall',at.x,at.y,.8,{delay:.4,y:at.py})}else wkSnd(n,at.x,at.y??at.z,v,{delay,y:Number.isFinite(at.py)?at.py+.8:undefined});return 1}
  if(n=='engine'||n=='step')return 1;/* cars and steps are done here */
  if(n=='groan'||n=='scream'||n=='growl'){const u=wn_near(60);if(u)wn_voice(u,n=='scream'?'scream':'see');return 1}return 0}
/* your own gun: the hills answer, the empty shell falls, a slow gun is worked again */
function wn_own(n,g,v){const e=CUE[n][3]?.e;wn_rooms();if(e&&wn_out){const q=AC.createGain();q.gain.value=e*(WK.me.inside?.9:.75);g.connect(q).connect(WK.me.inside?wn_in:wn_out);setTimeout(()=>q.disconnect(),6000)}if(v>1&&(n=='rifle'||n=='shot'||n=='mg')&&!WK.me.ride){const k=S.weapon;if(['hunt','sniper','shot'].includes(k))snd('bolt',.8,.42);if(Math.random()<.6)snd('casing',.7,.3+Math.random()*.25)}}
/* ---- the dead. Every one has a voice of its own: kind gives the words, size and chance the pitch ---- */
const wn_K={walker:[],runner:['growl','scream',1.1],crawler:['gurgle','growl',1.25],spitter:['gurgle','growl',1.05],screamer:['groan','scream',1.12],hound:['hound','bark',1,'hound'],leaper:['growl','growl',1.18],bomber:['gurgle','growl',.85],armored:['groan','brute',.95],brute:['brute','brute',1],giant:['brute','brute',.8],digger:['gurgle','growl',.9],burner:['gurgle','scream',.95]};
function wn_voice(u,w){if(!u||!AC||!WK.on)return;const k=wn_K[u.k]||[],s=(Z[u.k]?.s||1)*(u.sz||1),big=s>1.5,now=AC.currentTime;if(w!='die'&&w!='bite'&&now-(u.vx_??-9)<.8)return;u.vx_=now;u.vp??=.86+Math.random()*.28;
  const n=w=='die'?(big?'brute':k[0]=='hound'?'hound':'die'):w=='bite'?(k[0]=='hound'?'bark':big?'brute':'bite'):w=='scream'?(k[1]=='bark'?'night':'scream'):w=='see'?(k[1]||(Math.random()<.28?'scream':'growl')):w=='hurt'?(k[0]=='hound'?'bark':big?'brute':'growl'):k[0]||'groan';
  return wkSnd(n,u.x,u.y,w=='idle'?.75:w=='hurt'?.7:1,{u:w=='die'?null:u,y:(u.py??0)+1,k:u.vp*(k[2]||1)*(big&&!k[0]?.8:1)*(w=='die'?.86:1),R:u.k=='screamer'&&w!='idle'?230:undefined})}
const wn_dead=()=>WK.home&&Math.hypot(WK.me.x-15,WK.me.z-15)<110?[...WK.W.u,...HOME.u]:WK.W.u,wn_near=R=>{let b=null,bd=R;for(const u of wn_dead())if(u.team=='z'&&u.hp>0){const d=Math.hypot(u.x-WK.me.x,u.y-WK.me.z);if(d<bd){bd=d;b=u}}return b};
/* watch the dead: who has just seen you, who bites, who is hit. This also works for the dead that another phone moves */
function wn_watch(dt){const me=WK.me;let fear=0;for(const u of wn_dead()){if(u.team!='z'||u.hp<=0||!isZ(u.k))continue;const d=Math.hypot(u.x-me.x,u.y-me.z);if(d>130)continue;const hunt=u.st=='hunt'||u.rz&&d<14,w=u.w_??={s:0,a:0,h:0,t:1+Math.random()*7,p:0};
    if(hunt&&!w.s&&Math.random()<.8)wn_voice(u,'see');w.s=hunt?1:0;const a=u.atk||0;if(a>.75&&w.a<=.75&&d<45){wn_voice(u,'bite');if(d<3)wkSnd('flesh',u.x,u.y,.7,{y:(u.py??0)+.9})}w.a=a;if(u.hit>0&&w.h<=0&&Math.random()<.4)wn_voice(u,'hurt');w.h=u.hit||0;
    if((w.t-=dt)<0){w.t=hunt?1.6+Math.random()*3.2:5+Math.random()*11;if(d<62)wn_voice(u,hunt&&Math.random()<.45?'see':'idle')}
    if(u.mv&&d<15){w.p+=dt*(hunt?3.1:1.5);if(w.p>1){w.p=0;wkSnd(wn_sf(u.x,u.y,u.py),u.x,u.y,(.5+(Z[u.k].s||1)*.3)*(hunt?1.2:.8),{y:(u.py??0)+.1})}}
    if(hunt)fear+=Math.max(0,1-d/38)*(1+((Z[u.k].s||1)-1)*1.2)}return fear}
/* ---- the ground under a foot ---- */
const wn_SF={grass:'stepg',dirt:'step',gravel:'stepr',stone:'steps',wood:'stepw',water:'stepa',snow:'step'};
function wn_sf(x,z,y){const wx=wkX(x),wz=wkZ(z),g=wkH(wx,wz),q=WK.surf?.(wx,wz,y);if(q&&wn_SF[q])return wn_SF[q];if(y!=null&&y+WK.oy-g>.35)return'stepw';if(y!=null&&y+WK.oy-g>.03&&WK.me.inside)return'steps';if(WK.home&&Math.hypot(x-15,z-15)<16)return'step';if(g>180)return'step';const t=wkTownAt(wx,wz);if(t&&Math.hypot(t.x-wx,t.z-wz)<t.r*.9)return'stepr';return g>125?'stepr':vn(wx*.011+3,wz*.011)>.66||vn(wx*.006+9,wz*.006)>.7?'step':'stepg'}
/* ---- cars: every engine follows its speed through four gears ---- */
function wn_cars(dt){const me=WK.me;for(const c of wkCarsAll()){const mine=wkIn()==c,v=Math.abs(c.v||0),on=mine||(c.cr||[]).some(Boolean)||v>.6,w=c.w_??={v:0,on:0,k:.8,b:0,t:0},pw=w.on;if(on&&!pw&&mine&&me.car)wkSnd('carstart',c.x,c.y,.9,{u:c});if(mine!=!!w.m){w.m=mine;wkSnd('doorclose',c.x,c.y,.8,{y:c.py+.6,k:.9})}w.on=on?1:0;
    const top=WKC0.top,g=Math.min(3,v/top*4|0),f=v/top*4-g,up=c.v>w.v+.01?1:0,k=.72+f*.5+g*.09+(v<.6?0:.06);w.k+=(k-w.k)*Math.min(1,dt*7);w.g=lerp(w.g||0,up,Math.min(1,dt*4));if(on)wkSndLoop('eng'+c.pid,'engine',c.x,c.y,(.42+v/top*.5+w.g*.3)*(mine?.8:1),{y:c.py+.6,k:w.k});
    const s=c.v||0;if(Math.abs(w.v)>5&&(s*w.v<0||Math.abs(s)<Math.abs(w.v)*.3)&&Math.abs(s-w.v)>5&&!(mine&&!me.car))wkSnd('crash',c.x,c.y,Math.min(1,Math.abs(w.v)/11),{y:c.py+.5});
    if(mine&&me.car){const I_=WK.in,K=I_.keys,br=I_.brake||K.KeyS||K.ArrowDown||K.Space,tn=Math.abs((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+(I_.x||0));w.t-=dt;if(w.t<0&&(br&&!w.b&&s>6.5||tn>.8&&s>top*.75)){w.t=1.4;wkSnd('skid',c.x,c.y,Math.min(1,s/12),{u:c})}w.b=br?1:0}w.v=s}}
/* ---- far away, and all around: beds that run in a circle and fade by place, hour and weather ---- */
/* the far crowd of the dead is mixed here out of the single voices, a little every frame */
function wn_crowd(){if(BUF.crowd||!BUF['zombie-5']||!BUF.gmoan2)return;const r=22050,n=r*9;const j=wn_job??={i:0,b:AC.createBuffer(1,n,r)};const F=['zombie-1','zombie-2','gmoan2','zombie-3','mgrowl2','zombie-5','gmoan1','roar-3'],b=BUF[F[j.i%F.length]];if(j.i>=(LOWQ?16:30)){const d=j.b.getChannelData(0);let l=0,m=0;for(let k=0;k<2;k++)for(let i=0;i<n;i++){l+=(d[i]-l)*.24;d[i]=l}for(let i=0;i<n;i++)m=Math.max(m,Math.abs(d[i]));m=.6/(m||1);for(let i=0;i<n;i++)d[i]*=m;BUF.crowd=j.b;wn_job=null;return}
  if(b){const a=b.getChannelData(0),d=j.b.getChannelData(0),k=b.sampleRate/r*(.5+Math.random()*.32),o=Math.random()*n|0,g=.35+Math.random()*.65,L=Math.min(n,(a.length-1)/k|0);for(let i=0;i<L;i++)d[(o+i)%n]+=a[i*k|0]*g*Math.min(1,i/3000,(L-i)/3000)}j.i++}
function wn_bed(k,f,vol,rate=1,hz=0){const a=wn_B[k];if(vol<.004&&!a)return;if(!a){const b=typeof f=='string'?wn_loop(f):f;if(!b)return;const s=AC.createBufferSource(),g=AC.createGain(),p=AC.createBiquadFilter();s.buffer=b;s.loop=true;p.type='lowpass';p.frequency.value=hz||18000;g.gain.value=0;s.playbackRate.value=rate;s.connect(p).connect(g).connect(wn_ambF);s.start(0,Math.random()*b.duration);wn_B[k]={s,g,p,q:0,v:0};return wn_bed(k,f,vol,rate,hz)}
  if(Math.abs(a.v-vol)>.002){a.v=vol;a.g.gain.setTargetAtTime(vol,AC.currentTime,1.1)}a.q=vol<.004?a.q+.1:0;if(a.q>8){a.s.stop();a.g.disconnect();delete wn_B[k]}}
/* the weather, whatever way it is written: a word, or {k: word, v: how strong} or {rain, dust, wind, fog, snow: 0 to 1} */
function wn_wx(){const w=WK.wx;if(!w)return{rain:0,dust:0,wind:0,th:0};const n=q=>Math.max(0,Math.min(1,+q||0));if(typeof w=='object'&&w.rain!=null)return{rain:n(w.rain),dust:n(w.dust),wind:Math.max(n(w.wind),n(w.dust)*.9),th:w.fl!=null?0:n(w.storm)};/* where the weather makes lightning, it calls thunder() itself */
  const o=typeof w=='object'?w:{k:w},k=String(o.k||''),v=n(o.v??o.n??1),d=/dust|sand/i.test(k)?v:0,q=!d&&/rain|storm|thunder/i.test(k)?v:0;return{rain:q,dust:d,wind:Math.max(d*.9,q*.45),th:/thunder|storm/i.test(k)?q:0}}
/* fear: three low strings that lean on each other, and a slow pulse */
function wn_fear(l){let f=wn_B.fear;if(!f){if(l<.03)return;const g=AC.createGain(),p=AC.createBiquadFilter(),q=AC.createGain(),lf=AC.createOscillator(),lg=AC.createGain(),o=[92.5,98,138.6].map((h,i)=>{const s=AC.createOscillator();s.type='sawtooth';s.frequency.value=h;s.detune.value=rn(7);const a=AC.createGain();a.gain.value=[.5,.42,.3][i];s.connect(a).connect(p);s.start();return s});p.type='lowpass';p.frequency.value=200;p.Q.value=1.2;lf.frequency.value=1.5;lg.gain.value=0;lf.connect(lg).connect(q.gain);lf.start();g.gain.value=0;p.connect(q).connect(g).connect(wn_amb);f=wn_B.fear={g,p,lg,lf,o,q:0}}
  const t=AC.currentTime;f.g.gain.setTargetAtTime(.17*l,t,.7);f.p.frequency.setTargetAtTime(170+l*l*620,t,.9);f.lg.gain.setTargetAtTime(l>.45?.45*l:0,t,.8);f.lf.frequency.setTargetAtTime(1.3+l*1.5,t,1);f.q=l<.03?f.q+.1:0;if(f.q>8){for(const s of[...f.o,f.lf])s.stop();f.g.disconnect();delete wn_B.fear}}
/* once in a while something is heard from somewhere: [name, seconds between, how far, how high, loudness] */
function wn_now(k,dt,min,max,f){wn_amt[k]=(wn_amt[k]??Math.random()*max)-dt;if(wn_amt[k]<0){wn_amt[k]=min+Math.random()*(max-min);f()}}
const wn_some=(n,a,b,h,v,o)=>{const q=Math.random()*6.283,d=a+Math.random()*(b-a),x=WK.me.x+Math.cos(q)*d,z=WK.me.z+Math.sin(q)*d;return wkSnd(n,x,z,v,{y:wkGy(x,z)+h,...o})};
function wn_air(dt,n){const me=WK.me,X=wkX(me.x),Z_=wkZ(me.z),w=wn_wx(),ins=me.inside?1:0,t=wkTownAt(X,Z_,260),dT=t?Math.hypot(t.x-X,t.z-Z_):1e9,town=t?Math.max(0,Math.min(1,1.35-dT/t.r)):0,high=sst(60,190,wkH(X,Z_)),now=AC.currentTime,car=wkIn(),spd=car?Math.min(1,Math.abs(car.v)/14):0,day=1-n,c=WK.ch.get(WK.ci+','+WK.cj),wood=Math.min(1,(c?.p.n||[]).reduce((a,q)=>a+(q.k=='tree'?1:0),0)/14),calm=1-Math.max(w.rain,w.dust);
  /* inside a house the world outside is dull */
  wn_ambF.frequency.setTargetAtTime(ins?900:car&&WK.view=='1'?3800:19000,now,.25);
  const gust=.5+.5*Math.sin(T*.13)*Math.sin(T*.31+2),wind=Math.min(1,.1+high*.5+w.wind*.7+spd*.45+gust*.12);loops.wind?.gain.setTargetAtTime(wind*(ins?.3:.5),now,.7);loops.windF?.frequency.setTargetAtTime(280+wind*520+gust*120,now,.9);
  loops.crickets?.gain.setTargetAtTime(n*calm*(.34-town*.16-high*.2)*(car?.4:1),now,1.2);const hf=WK.home?Math.max(0,1-Math.hypot(me.x-15,me.z-15)/26):0;loops.fire?.gain.setTargetAtTime(hf*(.1+n*.2),now,.5);
  wn_bed('gale','wind-4',Math.max(w.dust*.55,high*.16,w.wind*.24,town*n*.07)*(ins?.7:1),w.dust>.3?1.18:.92,w.dust>.3?6000:2400);wn_bed('rain','rain-1',w.rain*.5);wn_bed('gust','wind-1',(.05+high*.14+n*.05)*(.4+gust)*calm,.8);
  if(w.th>.2)wn_now('th',dt,9,26,()=>{if(now-(lastAt.thunder??-99)>8)wn_some('thunder',120,900,60,w.th)});
  /* by day birds in the trees, crows over the ruins; at night an owl, wolves, and the crowd in the towns */
  if(day>.5&&calm>.5&&!car){wn_now('bird',dt,town?7:2.6-wood,town?18:9-wood*4,()=>wn_some('bird',9,30,4,.55+wood*.45));if(town>.2)wn_now('crow',dt,9,30,()=>{const b=wn_some('crow',18,55,9,.8);if(b.live&&Math.random()<.7)wkSnd('crow',b.x,b.z,.6,{y:b.y,delay:.7+Math.random()*.5})})}
  if(n>.5&&calm>.4){wn_now('owl',dt,16,46,()=>wn_some('owl',22,60,6,.9));wn_now('wolf',dt,40,110,()=>wn_some('night',150,330,2,.9));wn_now('dogs',dt,30,80,()=>town>0&&wn_some('bark',60,105,1,.7))}
  if(town>.25){wn_now('creak',dt,8,24,()=>wn_some('creak',5,18,1.6,.5+gust*.5));wn_now('tin',dt,16,50,()=>wn_some('metal',12,46,2,.4+gust*.5))}
  wn_now('war',dt,70,190,()=>wn_some('far',340,800,5,.9));
  /* somewhere in the next town they are many */
  if(t&&(n>.35||town>.6)){const a=dT>20?Math.atan2(t.z-Z_,t.x-X):T*.02,d=Math.max(46,Math.min(150,dT-t.r*.4));wkSndLoop('horde','horde',me.x+Math.cos(a)*d,me.z+Math.sin(a)*d,(n*.95+.12)*Math.min(1,t.s/2.4)*(car?.5:1),{y:me.y+3,k:.94})}}
/* ---- you: steps, breath, heart, pain ---- */
function wn_me(dt){const me=WK.me,m=wkMaxHp(),h=wn_hist??={hp:me.hp,air:0,al:0};if(me.hp<h.hp-1.5&&!me.dead){snd('pain',Math.min(1,.5+(h.hp-me.hp)/40))}h.hp=me.hp;if(me.dead)return;if(!me.air&&h.air>.25){wkSnd(wn_sf(me.x,me.z,me.y),me.x,me.z,1.5,{y:me.y});snd('thud',Math.min(.7,h.air*.5))}h.air=me.air?h.air+dt:0;
  const l=me.hp/m;if(l<.3)wn_now('heart',dt,.48+l*1.6,.5+l*1.6,()=>{snd('heart',1.1-l*1.6);snd('heart',.7-l,.0)});else wn_amt.heart=0;if(l<.2||me.st<.14&&!wkIn())snd('pant',l<.2?.8:.9)}
/* ---- one tick ---- */
wkMod({name:'snd',start(){wn_hist=null;wn_tn=wn_st0=0;wn_amt={bird:1,war:30,wolf:20};for(const k in wn_gap)delete wn_gap[k];wn_more()},
  stop(){for(const v of[...wn_V])v.stop(.3);wn_L.clear();for(const k in wn_B){const b=wn_B[k];b.g.gain.setTargetAtTime(0,AC.currentTime,.12);for(const s of b.o?[...b.o,b.lf]:[b.s])s.stop(AC.currentTime+.7);delete wn_B[k]}wn_ambF?.frequency.setTargetAtTime(20000,AC.currentTime,.2)},
  /* lightning struck: dl seconds until it is heard, v how loud */
  thunder(dl,v){wn_some('thunder',120,900,60,v??1,{delay:Math.max(0,+dl||0)})},
  foot(run){const me=WK.me;wkSnd(wn_sf(me.x,me.z,me.y),me.x,me.z,me.crouch?.35:run?1.25:.8,{y:me.y,k:run?1.06:1});const c=!me.inside&&!me.crouch&&WK.ch.get(WK.ci+','+WK.cj);if(c&&c.p.n)for(const q of c.p.n)if(q.k=='bush'&&Math.hypot(q.x-wkX(me.x),q.z-wkZ(me.z))<.9){wkSnd('leaves',me.x,me.z,run?.8:.5,{y:me.y+.4});break}},
  tick(dt){if(!AC||!loops.wind||document.hidden)return;wn_more();wn_cars(dt);if((wn_t-=dt)>0)return;const d=.1-wn_t;wn_t=.1;wn_crowd();const n=dark(),now=AC.currentTime,fear=wn_watch(d);
    for(const o of wkOth.values())if(!o.hide&&o.mv){const q=Math.hypot(o.x-WK.me.x,o.y-WK.me.z);if(q<26&&(o.w_=(o.w_||0)+d*2.6)>1){o.w_=0;wkSnd(wn_sf(o.x,o.y,o.py),o.x,o.y,o.m?.s&1?.3:.95,{y:o.py+.1})}}
    const l=WK.me.dead?0:Math.min(1,fear*.55);wn_tn+=(l-wn_tn)*Math.min(1,d*(l>wn_tn?1.1:.16));if(l>.5&&now-(wn_st0||-60)>45){wn_st0=now;snd(fear>2.6?'sting2':'sting')}wn_fear(wn_tn);wn_me(d);wn_air(d,n);
    for(const[k,v]of wn_L)if(!v.live||T-v.at>.4){v.stop(.35);wn_L.delete(k)}for(const v of wn_V)if(v.live)wn_tune(v,now)},
  /* your ears are where the camera is. This runs after the camera has moved */
  draw(){if(!AC)return;const L=AC.listener,e=eye.position,f=wkDir();if(L.positionX){L.positionX.value=e.x;L.positionY.value=e.y;L.positionZ.value=e.z}else L.setPosition(e.x,e.y,e.z);if(L.forwardX){L.forwardX.value=f.x;L.forwardY.value=f.y;L.forwardZ.value=f.z;L.upX.value=0;L.upY.value=1;L.upZ.value=0}else L.setOrientation(f.x,f.y,f.z,0,1,0)},
  shift(dx,dy,dz){for(const v of wn_V){v.x+=dx;v.y+=dy;v.z+=dz;const p=v.pn;if(p.positionX)for(const[a,q]of[[p.positionX,v.x],[p.positionY,v.y],[p.positionZ,v.z]]){a.cancelScheduledValues(0);a.value=q}else p.setPosition(v.x,v.y,v.z)}}});
/* the sounds of the walk are opened one after the other, the most needed first, so nothing stops for them */
let wn_busy=0;async function wn_more(){if(wn_busy||!AC||!wn_need.ok)return;wn_busy=1;wn_rooms();const A_=['step','stepg','stepr','steps','bark','hound','bite','flesh','gurgle','brute','pain','engine','bird','owl','horde'],K=[...A_,...Object.keys(CUE).filter(k=>!A_.includes(k))];for(const k of K)for(const f of CUE[k][0]){const n=Array.isArray(f)?f[0]:f;if(BUF[n]||!SND[n])continue;await wn_open(n);await new Promise(r=>setTimeout(r,12))}for(const f of['wind-4','rain-1','wind-1'])await wn_open(f)}
/* the gun of another player */
const wn_gun=k=>{const g=GUN[k];return!g?'rifle':g.k=='flame'?'flame':g.k=='rocket'?'rocket':g.k=='big'?'cannon':['smg','mg','mini'].includes(k)?'mg':['shot','sniper'].includes(k)?'shot':'rifle'};
/* ---- the sliders ---- */
WKTAB.push(['sound','Sound']);WKPN.sound=()=>`<header><h2>Sound</h2><button class="b sun" data-a="mute" aria-pressed="${!muted}">${I(muted?'mute':'sound')}${muted?'Off':'On'}</button></header><div class="wnv">${[['all','Everything'],['fx','Guns, steps and zombies'],['amb','Wind, birds and rain']].map(([k,l])=>`<label><span>${l}</span><input type="range" min="0" max="100" step="5" value="${Math.round(wn_vol[k]*100)}" data-wnv="${k}" style="--v:${Math.round(wn_vol[k]*100)}%"><b data-raw>${Math.round(wn_vol[k]*100)}</b></label>`).join('')}</div>`;
document.addEventListener('input',e=>{const k=e.target.dataset?.wnv;if(!k)return;const v=e.target.value;startSound();wn_setVol(k,v/100);e.target.style.setProperty('--v',v+'%');e.target.nextElementSibling.textContent=v});
document.addEventListener('change',e=>{const k=e.target.dataset?.wnv;if(!k)return;e.target.blur();if(k!='amb')snd('rifle',.8)});
