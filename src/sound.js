/* ---------- sound: every effect is embedded, so it also plays offline ---------- */
const SND={/*@@sounds*/};
const CUE={ // name: [files, volume, shortest gap in seconds]
  groan:[['zombie-1','zombie-2','zombie-3','zombie-4','zombie-5'],.5,.5],die:[['zombie-3','zombie-4','zombie-5'],.4,.35],scream:[['scream-1'],.45,3],
  rifle:[['gunshot-3','gunshot-4'],.3,.14],shot:[['gunshot-2'],.6,.1],mg:[['turret-2'],.3,.09],reload:[['reload-1','reload-2'],.6,.15],empty:[['click1'],.8,.2],
  wall:[['impactWood_heavy_000','impactWood_heavy_001','impactWood_heavy_002'],.55,.22],boom:[['explosionCrunch_001','explosionCrunch_002'],.5,.2],
  cannon:[['lowFrequency_explosion_001'],.9,.12],rocket:[['whoosh-1','whoosh-2'],.6,.1],flame:[['whoosh-3'],.22,.22],
  hammer:[['hammer-1','hammer-2','hammer-4','hammer-5'],.5,.2],done:[['jingles_HIT03'],.45,.3],coin:[['handleCoins','handleCoins2'],.9,.08],cash:[['cash-1'],.9,.2],click:[['click1'],.35,.05],
  night:[['wolf_howl-1','wolf_howl-2'],.7,1],alarm:[['alarm-1'],.4,.6],boss:[['drumroll-1'],.8,2],drum:[['drum-5'],.8,.2],dawn:[['rooster-1'],.6,1],win:[['jingles_STEEL07'],.6,1]};
let AC=null,master=null,muted=false,loops={};const BUF={},lastAt={};
try{muted=localStorage.kvzMuted=='1'}catch{}
async function startSound(){if(AC){if(AC.state=='suspended')AC.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C();AC.resume();master=AC.createGain();const cp=AC.createDynamicsCompressor();master.gain.value=muted?0:.8;master.connect(cp).connect(AC.destination);
  await Promise.all(Object.entries(SND).map(async([k,b])=>{try{const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);BUF[k]=await AC.decodeAudioData(a.buffer)}catch{}}));
  for(const[k,f]of[['crickets','crickets-4'],['fire','campfire-2']])if(BUF[f]){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=BUF[f];s.loop=true;g.gain.value=0;s.connect(g).connect(master);s.start();loops[k]=g}
  {const n=AC.sampleRate*3,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<n;i++){v=v*.985+(Math.random()*2-1)*.12;d[i]=v*Math.min(1,i/2000,(n-i)/2000)}const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=420;f.Q.value=.5;g.gain.value=0;s.connect(f).connect(g).connect(master);s.start();loops.wind=g;loops.windF=f}}
function snd(n,v=1,delay=0){if(!AC||muted||document.hidden)return;const[f,vol,gap]=CUE[n],t=AC.currentTime+delay;if(t-(lastAt[n]??-9)<gap)return;const b=BUF[f[Math.random()*f.length|0]];if(!b)return;lastAt[n]=t;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.playbackRate.value=.93+Math.random()*.14;g.gain.value=vol*v;s.connect(g).connect(master);s.start(t)}
function ambience(night,near,wind=0){if(!AC||!loops.fire)return;if(loops.wind){loops.wind.gain.setTargetAtTime(wind*.5,AC.currentTime,.6);loops.windF.frequency.setTargetAtTime(300+wind*420,AC.currentTime,.8)}loops.crickets?.gain.setTargetAtTime(night*.5,AC.currentTime,.8);loops.fire.gain.setTargetAtTime(near?.12+night*.2:0,AC.currentTime,.5)}
function setMuted(m){muted=m;try{localStorage.kvzMuted=m?'1':'0'}catch{}if(master)master.gain.setTargetAtTime(m?0:.8,AC.currentTime,.03);document.querySelectorAll('[data-a=mute]').forEach(b=>{b.setAttribute('aria-pressed',!m);b.setAttribute('aria-label',m?'Turn sound on':'Turn sound off');b.innerHTML=I(m?'mute':'sound')+(m?'Off':'On')})}
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
