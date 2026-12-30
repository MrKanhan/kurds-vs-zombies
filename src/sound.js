/* ---------- sound: every effect is embedded, so it also plays offline ---------- */
const SND={/*@@sounds*/};
/* name: [files, volume, shortest gap in seconds, more]. A file may be [name, start, length]: one step or one cry out of a longer recording.
   more, only used outside on foot (wk_snd.js): r = how far away it is still at full strength, R = where it can no longer be heard (world units), p = importance 0 to 3,
   n = how many at once, e = how much comes back from the hills, k = speed (deeper or higher), q = how much that differs each time */
const CUE={
  groan:[['zombie-1','zombie-2','zombie-3','zombie-4','zombie-5','gmoan2',['gmoan1',.2,2.3],'roar-5'],.5,.5,{r:5,R:62,p:1,n:6,e:.12,q:.09}],
  die:[['zombie-3','zombie-4','zombie-5',['dscream2',0,1.5],'gasp-2'],.4,.35,{r:6,R:70,p:1,n:4,e:.15,q:.1}],
  scream:[['scream-1','wscream1',['wscream2',0,.72],['wscream2',1.1,1.65],['dscream1',0,1.75],['dscream2',0,1.5]],.45,3,{r:13,R:150,p:2,n:3,e:.55,k:.97,q:.09}],
  growl:[['roar-1','roar-4','roar-5','mgrowl2','zombie-2'],.45,.6,{r:6,R:70,p:1,n:5,e:.15,k:1.05,q:.1}],
  brute:[['mgrowl1','roar-2','roar-3','mgrowl2'],.62,.8,{r:10,R:110,p:2,n:3,e:.4,k:.74,q:.06}],
  bite:[['roar-4','roar-5',['wbreak1',0,.3],'zombie-3'],.55,.3,{r:4,R:40,p:2,n:3,k:1.12,q:.1}],flesh:[['squish-1','squish-2','squish-3','squish-4','eat-1','eat-2','eat-4','bone2'],.6,.12,{r:3,R:26,p:1,n:4,q:.12}],
  gurgle:[['mgrowl2',['gmoan1',.2,2.3],'eat-2','breath-3'],.5,.6,{r:5,R:50,p:1,n:3,k:.7,q:.1}],
  hound:[[['dgrowl1',0,.75],['dgrowl1',1.4,1],['dgrowl2',0,1.35],['dgrowl2',1.85,1.05]],.6,.4,{r:5,R:60,p:1,n:4,k:.86,q:.08}],bark:[['dog-1','dog-2','dog-3','dog-4'],.6,.2,{r:9,R:110,p:1,n:4,e:.4,k:.8,q:.08}],
  horde:[['crowd'],.5,2,{r:16,R:240,p:1,n:2,e:.5}],pain:[['grunt1','grunt2','gasp-1','gasp-2'],.55,.7,{r:5,R:50,p:2,n:2,q:.06}],pant:[['breath-3'],.4,3.4,{r:3,R:20,p:2,n:1,k:1.1,q:.04}],
  heart:[[['heartbeat-1',0,.42]],.9,.45,{r:3,R:12,p:3,n:2,k:1.35,q:.01}],thud:[['impactWood_heavy_000','soft1','bfall2'],.6,.2,{r:5,R:60,p:1,n:3}],fall:[['bfall1','bfall2','soft1'],.5,.2,{r:4,R:40,p:0,n:3,q:.1}],
  rifle:[['gunshot-3','gunshot-4'],.3,.14,{r:26,R:420,p:3,n:7,e:.8,q:.05}],shot:[['gunshot-2'],.6,.1,{r:26,R:460,p:3,n:5,e:.9,q:.05}],mg:[['turret-2'],.3,.09,{r:24,R:360,p:3,n:7,e:.6,q:.05}],
  reload:[['reload-1','reload-2'],.6,.15,{r:3,R:24,p:1,n:3}],bolt:[['reload-1'],.5,.3,{r:3,R:20,p:1,n:2,k:1.25}],empty:[['click1'],.8,.2,{r:3,R:16,p:1,n:2}],casing:[[['casing-1',0,.5],['casing-1',.55,.4],['casing-1',1.6,.45]],.5,.09,{r:2,R:14,p:0,n:3,q:.12}],
  wall:[['impactWood_heavy_000','impactWood_heavy_001','impactWood_heavy_002'],.55,.22,{r:6,R:90,p:1,n:4,e:.2}],boom:[['explosionCrunch_001','explosionCrunch_002'],.5,.2,{r:30,R:560,p:3,n:5,e:1}],
  cannon:[['lowFrequency_explosion_001'],.9,.12,{r:30,R:560,p:3,n:4,e:1}],rocket:[['whoosh-1','whoosh-2'],.6,.1,{r:20,R:240,p:2,n:4,e:.4}],flame:[['whoosh-3'],.22,.22,{r:8,R:80,p:2,n:3}],
  far:[['dist1','dist2'],.5,4,{r:90,R:900,p:0,n:2,e:.5}],metal:[['metal1','metal2'],.45,.2,{r:5,R:70,p:1,n:3,e:.2,q:.12}],
  chop:[['wood_chop-2','wood_chop-3','wood_chop-4','wood_chop-5'],.8,.12,{r:6,R:90,p:2,n:4,e:.35,q:.07}],mine:[['impactMining_000','impactMining_001','impactMining_002','impactMining_003'],.8,.12,{r:6,R:90,p:2,n:4,e:.35,q:.07}],
  treefall:[['tree1','tree2'],.8,.5,{r:12,R:170,p:2,n:3,e:.4,k:.9}],crumble:[['tree2','impactMining_002','explosionCrunch_002'],.55,.4,{r:9,R:120,p:2,n:3,e:.3,k:.8}],leaves:[['leaves-1','leaves-2','leaves-3'],.5,.2,{r:3,R:28,p:0,n:3,q:.12}],dig:[['dig-1'],.6,.2,{r:4,R:40,p:1,n:2,q:.1}],
  door:[['doorOpen_1','doorOpen_2'],.7,.2,{r:4,R:50,p:1,n:3}],doorclose:[['doorClose_1','doorClose_2'],.7,.2,{r:4,R:50,p:1,n:3}],creak:[['creak1','creak2','creak3'],.4,.4,{r:4,R:44,p:0,n:2,k:.85,q:.14}],box:[['doorOpen_2','creak2'],.6,.3,{r:3,R:30,p:1,n:2,k:1.1}],pick:[['handleSmallLeather','handleSmallLeather2'],.7,.1,{r:3,R:20,p:1,n:3,q:.1}],
  build:[['hammer-1','hammer-2','wood_chop-4','impactWood_heavy_001'],.6,.15,{r:5,R:80,p:2,n:3,e:.2}],breaks:[['wbreak1',['wbreak2',1,1.4]],.8,.2,{r:8,R:110,p:2,n:3,e:.3}],
  plane:[['airplane-1'],.75,8,{r:70,R:900,p:3,n:2,e:.2}],drop:[['airplane-1'],.75,8,{r:70,R:900,p:3,n:2,e:.2}],dropland:[['bfall1','car_crash-2'],.9,.5,{r:14,R:220,p:3,n:2,e:.5,k:.82}],
  carstart:[['car_start-1'],.6,1,{r:6,R:80,p:2,n:2}],engine:[['idle2'],.5,1.5,{r:7,R:150,p:2,n:3}],horn:[['car_horn-1'],.8,.35,{r:22,R:320,p:3,n:3,e:.6,k:.8,q:.01}],skid:[['tire_skid-1','tire_skid-2','tire_skid-3'],.4,.7,{r:8,R:120,p:2,n:2,e:.2,k:.9}],crash:[['car_crash-1','car_crash-2'],.8,.5,{r:14,R:200,p:3,n:3,e:.4}],
  step:[['footstep_snow_000','footstep_snow_001','footstep_snow_002','footstep_snow_003','footstep_snow_004'],.3,.1,{r:3,R:26,p:0,n:5,k:.86,q:.1}],stepg:[['footstep_grass_000','footstep_grass_001','footstep_grass_002','footstep_grass_003','footstep_grass_004'],.5,.1,{r:3,R:24,p:0,n:5,q:.1}],
  steps:[['footstep_concrete_000','footstep_concrete_001','footstep_concrete_002','footstep_concrete_003'],.42,.1,{r:3,R:28,p:0,n:5,e:.1,q:.08}],stepw:[['footstep_wood_000','footstep_wood_001','footstep_wood_002','footstep_wood_003'],.4,.1,{r:3,R:28,p:0,n:5,k:1.1,q:.08}],
  stepr:[[['gravel2',0,.3],['gravel2',.8,.4],['gravel2',2.1,.4],['gravel2',2.5,.42]],.45,.1,{r:3,R:28,p:0,n:5,q:.1}],stepa:[[['water1',0,.32],['water1',.62,.35],['water1',1.03,.3],['water1',1.38,.32],['water2',.6,.4],['water2',1.8,.3]],.9,.1,{r:4,R:34,p:0,n:5,k:.9,q:.1}],
  bird:[['bird-1','bird-2','bird-3','bird-4','bird-5'],.24,1.5,{r:9,R:70,p:0,n:3,e:.15,q:.08}],crow:[['crow-1'],.3,.35,{r:12,R:120,p:0,n:3,e:.3,q:.08}],owl:[['owl-1','owl-2'],.4,5,{r:14,R:130,p:0,n:1,e:.45}],thunder:[['thunder-1'],2.2,2,{r:200,R:2400,p:3,n:2,e:.6,k:.85}],
  sting:[['horror1'],.32,20,{r:9,R:9,p:3,n:1,q:.02}],sting2:[['horror2'],.3,20,{r:9,R:9,p:3,n:1,q:.02}],
  hammer:[['hammer-1','hammer-2','hammer-4','hammer-5'],.5,.2,{r:5,R:80,p:1,n:3,e:.2}],done:[['jingles_HIT03'],.45,.3],coin:[['handleCoins','handleCoins2'],.9,.08],cash:[['cash-1'],.9,.2],click:[['click1'],.35,.05],
  night:[['wolf_howl-1','wolf_howl-2'],.7,1,{r:40,R:420,p:1,n:2,e:.7,q:.05}],alarm:[['alarm-1'],.4,.6,{r:22,R:240,p:2,n:2,e:.3}],boss:[['drumroll-1'],.8,2],drum:[['drum-5'],.8,.2],dawn:[['rooster-1'],.6,1,{r:20,R:240,p:0,n:1,e:.3}],win:[['jingles_STEEL07'],.6,1]};
CUE.whoosh=CUE.rocket;CUE.hurt=CUE.pain;CUE.pickup=CUE.pick;CUE.open=CUE.box;
/* what the base needs at once. All the rest is opened one by one when somebody goes out for a walk (wn_more) */
const wn_need=()=>{const L=new Set(['crickets-4','campfire-2']);for(const k of['groan','die','scream','growl','rifle','shot','mg','reload','empty','wall','boom','cannon','rocket','flame','hammer','done','coin','cash','click','night','alarm','boss','drum','dawn','win'])for(const f of CUE[k][0])L.add(Array.isArray(f)?f[0]:f);return L};
let AC=null,master=null,muted=false,loops={},wn_fx=null,wn_amb=null,wn_ambF=null;const BUF={},lastAt={},wn_vol={all:1,fx:1,amb:1};
try{muted=localStorage.kvzMuted=='1';const v=JSON.parse(localStorage.kvzVol||'{}');for(const k in wn_vol)if(v[k]>=0&&v[k]<=1)wn_vol[k]=+v[k]}catch{}
/* a slider is squared, so the middle also sounds like the middle */
const wn_g=k=>wn_vol[k]**2;
function wn_setVol(k,v){if(!(k in wn_vol))return;wn_vol[k]=Math.max(0,Math.min(1,+v||0));try{localStorage.kvzVol=JSON.stringify(wn_vol)}catch{}if(!AC)return;const n=k=='all'?master:k=='fx'?wn_fx:wn_amb;n.gain.setTargetAtTime(k=='all'?(muted?0:.8*wn_g('all')):wn_g(k),AC.currentTime,.03)}
async function wn_open(k){if(BUF[k]||!SND[k])return;try{const s=atob(SND[k]),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);BUF[k]=await(LOWQ&&wn_need.L&&!wn_need.L.has(k)&&wn_need.oc||AC).decodeAudioData(a.buffer)}catch{}}
async function startSound(){if(AC){if(AC.state=='suspended')AC.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C();AC.resume();master=AC.createGain();const cp=AC.createDynamicsCompressor();master.gain.value=muted?0:.8*wn_g('all');master.connect(cp).connect(AC.destination);
  wn_fx=AC.createGain();wn_fx.gain.value=wn_g('fx');wn_fx.connect(master);wn_amb=AC.createGain();wn_amb.gain.value=wn_g('amb');wn_amb.connect(master);wn_ambF=AC.createBiquadFilter();wn_ambF.type='lowpass';wn_ambF.frequency.value=20000;wn_ambF.connect(wn_amb);
  const L=wn_need.L=wn_need();/* on a weak phone the sounds of the walk are kept at half size */if(LOWQ)try{wn_need.oc=new OfflineAudioContext(1,1,24000)}catch{}await Promise.all([...L].map(wn_open));
  for(const[k,f]of[['crickets','crickets-4'],['fire','campfire-2']])if(BUF[f]){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=BUF[f];s.loop=true;g.gain.value=0;s.connect(g).connect(wn_ambF);s.start();loops[k]=g}
  {const n=AC.sampleRate*3,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<n;i++){v=v*.985+(Math.random()*2-1)*.12;d[i]=v*Math.min(1,i/2000,(n-i)/2000)}const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=420;f.Q.value=.5;g.gain.value=0;s.connect(f).connect(g).connect(wn_ambF);s.start();loops.wind=g;loops.windF=f}wn_need.ok=1}
/* one of the takes of a sound, never the same twice in a row: [buffer, start, length], or nothing while it is not open yet */
const wn_last={};function wn_pick(n){const f=CUE[n][0],i0=Math.random()*f.length|0;for(let j=0;j<f.length;j++){const i=(i0+j)%f.length,e=f[i],a=Array.isArray(e),b=BUF[a?e[0]:e];if(!b||i===wn_last[n]&&f.length>1&&j<f.length-1)continue;wn_last[n]=i;return[b,a?e[1]:0,a?Math.min(e[2],b.duration-e[1]):b.duration,a]}return null}
/* play a sound. at = {x, y (or z), py}: where it happens, used outside on foot. An unknown name is simply silent */
function snd(n,v=1,delay=0,at){const q=Object.hasOwn(CUE,n)&&CUE[n];if(!q||!AC||muted||document.hidden)return;if(WK.on&&wn_route(n,v,delay,at))return;const t=AC.currentTime+delay;if(t-(lastAt[n]??-9)<q[2])return;const b=wn_pick(n);if(!b)return;lastAt[n]=t;const s=AC.createBufferSource(),g=AC.createGain(),k=(q[3]?.k||1)*(.93+Math.random()*.14);s.buffer=b[0];s.playbackRate.value=k;wn_env(g.gain,q[1]*v,t,b,k);s.connect(g).connect(wn_fx);if(WK.on)wn_own(n,g,v);s.start(t,b[1],b[2]);s.onended=()=>g.disconnect()}
/* a piece cut out of a longer recording gets soft ends, so it does not click */
function wn_env(p,v,t,b,k){p.value=v;if(!b[3])return;const L=b[2]/k;p.setValueAtTime(b[1]?0:v,t);if(b[1])p.linearRampToValueAtTime(v,t+.008);p.setValueAtTime(v,t+L*.8);p.linearRampToValueAtTime(0,t+L)}
function ambience(night,near,wind=0){if(!AC||!loops.fire||WK.on)return;if(loops.wind){loops.wind.gain.setTargetAtTime(wind*.5,AC.currentTime,.6);loops.windF.frequency.setTargetAtTime(300+wind*420,AC.currentTime,.8)}loops.crickets?.gain.setTargetAtTime(night*.5,AC.currentTime,.8);loops.fire.gain.setTargetAtTime(near?.12+night*.2:0,AC.currentTime,.5)}
function setMuted(m){muted=m;try{localStorage.kvzMuted=m?'1':'0'}catch{}if(master)master.gain.setTargetAtTime(m?0:.8*wn_g('all'),AC.currentTime,.03);document.querySelectorAll('[data-a=mute]').forEach(b=>{b.setAttribute('aria-pressed',!m);b.setAttribute('aria-label',m?'Turn sound on':'Turn sound off');b.innerHTML=I(m?'mute':'sound')+(m?'Off':'On')})}
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
