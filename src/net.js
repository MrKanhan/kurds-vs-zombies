/* ---------- online: the server keeps the truth. A tap runs here at once, so it feels instant, and runs again on the server, whose answer wins ---------- */
const NET={ws:null,i:0,last:0,wait:new Map(),off:0,scale:1,ok:0,acc:0,fresh:1,seen:0,sp0:0,pick:null,kills:{},ammo:0,shield:0,season:1,id:0,slot:-1,base:{},tries:0,hb:0,fl:0,news:[],sig:'',busy:0};
const netNow=()=>Date.now()+NET.off,netClock=()=>netNow()*NET.scale/6e4*12/DAYMIN%24;
const store=(k,v)=>{try{if(v===undefined)return localStorage[k]||'';v===null?localStorage.removeItem(k):localStorage[k]=v}catch{return''}};
function netUrl(){const h=(IN_APP?store('kvzHost')||HOST_URL:'')||(IN_APP?'':location.origin);return h?h.replace(/\/+$/,'').replace(/^http/,'ws')+'/ws':''}
const bar1=(t,b)=>{const e=$('#netbar');e.hidden=!t;if(t)e.innerHTML=`<i></i><span>${t}</span>${b||''}`};
function netOpen(){clearTimeout(NET.rt);const u=netUrl();if(!u){bar1('This app needs the address of the game server.','<button class="b sun" data-a="nhost">Set address</button>');return}let w;try{w=new WebSocket(u)}catch{return netLost()}NET.ws=w;const kill=setTimeout(()=>w.close(),12000);
  w.onopen=()=>{clearTimeout(kill);netSend('hello',{k:store('kvzKey')}).then(netHello).catch(()=>w.close())};
  w.onmessage=e=>{if(e.data=='o')return;let m;try{m=JSON.parse(e.data)}catch{return}if(m.i){const q=NET.wait.get(m.i);NET.wait.delete(m.i);if(m.me&&m.i>=NET.last)netApply(m.me);if(q)m.e?q[1](m.e):q[0](m.r)}else PUSH[m.t]?.(m)};
  w.onclose=()=>{clearTimeout(kill);if(NET.ws==w)netLost()}}
function netLost(){NET.ws=null;NET.ok=0;for(const q of NET.wait.values())q[1]('No connection. Trying again.');NET.wait.clear();rtcStop();if(NET.gone)return;bar1('Connecting to the server',IN_APP&&NET.tries>1?'<button class="b sun" data-a="nhost">Set address</button>':'');if(raid?.guest||raid?.ral)rallyOff();NET.rt=setTimeout(netOpen,Math.min(15000,700*1.7**NET.tries++))}
function netSend(a,x,c){return new Promise((ok,no)=>{if(NET.ws?.readyState!=1)return no('No connection. Trying again.');const m={i:++NET.i,a,x};if(c)m.c=c;NET.wait.set(m.i,[ok,no]);NET.ws.send(JSON.stringify(m))})}
const netCast=(a,x)=>NET.ws?.readyState==1&&NET.ws.send(JSON.stringify({a,x}));
const oops=e=>{NET.busy=0;toast(typeof e=='string'?e:'Something went wrong',1);if(typeof e!='string')console.error(e)};
function netHello(r){NET.tries=0;NET.off=r.now-Date.now();NET.scale=S.speed=r.scale;bar1('');
  if(!r.id){NET.ok=NET.acc=0;if(store('kvzKey')&&mode!='title')location.reload();return}
  const first=!NET.acc;NET.ok=NET.acc=1;NET.id=r.id;NET.slot=r.slot;NET.reg=r.reg;NET.ses=r.ses;S.name=r.name;KU[r.name]??=r.name;$('#myname').textContent=r.name;netApply(r.me);
  if(first){HOME.u=[];NET.pick=null;const b=$('#tlogo .b.red');if(b)b.textContent='Continue';park();for(const k in shown)delete shown[k]}netWorld();dial();top();if(VC.room)A.vjoin(VC.room)}
/* the server's picture of my game */
function netApply(m){NET.shield=m.sh;NET.season=S.season=m.sn;Object.assign(gov,{on:m.gv.on,tax:m.gv.tax,vault:m.gv.vault,laws:m.gv.laws});if(m.cl){if(!clan)clan={};Object.assign(clan,m.cl)}else clan=null;
  if(mode=='raid'&&raid&&!raid.done)return;const d=JSON.stringify([S.def,S.team]);unpackState(m.st,1);if(sel&&!HOME.b.includes(sel))sel=null;if(d!=JSON.stringify([S.def,S.team])&&mode!='title')park();
  top();dots();if(panel&&document.activeElement?.tagName!='INPUT')draw();if(sel||ghost)selbar()}
/* what this phone counted since the last report: zombies shot, bullets fired, damage taken */
function netReport(){const r={},h=[];if(Object.keys(NET.kills).length){r.k=NET.kills;NET.kills={}}const a=NET.ammo-S.ammo;if(a>.5){r.a=r2(a);NET.ammo=S.ammo}for(const b of HOME.b)if(b.rh!=null&&b.hp<b.rh-.4){h.push([b.id,r2(b.hp)]);b.rh=b.hp}if(h.length)r.h=h;return Object.keys(r).length?r:null}
function netFlush(){if(!NET.ok||mode=='raid')return;const r=netReport();if(r)netCast('night',r)}
const netCtx=()=>({sel:sel?.id,hs:hsel,bs:bsel,rc:roadC,gh:ghost&&{k:ghost.k,x:ghost.x,y:ghost.y,f:ghost.from?.id}});
function netAct(n,a,f,wait){if(NET.in)return f(...a);if(!NET.ok)return toast('No connection. Trying again.',1);const c=netCtx();netFlush();
  if(!wait){NET.in=1;try{f(...a)}finally{NET.in=0}NET.ammo=S.ammo;for(const b of HOME.b)b.rh=b.hp}else if(NET.busy)return;else NET.busy=1;
  const p=netSend('act',{n,a},c);NET.last=NET.i;p.then(ui=>{if(wait){NET.busy=0;for(const[k,...q]of ui||[])k=='toast'?toast(...q):(snd('win'),reveal(...q))}}).catch(oops);return p}
for(const n of['up','rush','fix1','fix','fixclose','buyammo','place','equip','gunup','gunbuy','train','def','shop','job','hup','hstar','hget','hteam','feed','gear','res','reshour','claim','hclaim','march','donate','helpall','collect','wallup','round','law','tax'])if(ON){const f=A[n];A[n]=(...a)=>{netAct(n,a,f)}}
for(const n of['call','hcall','open1','dch','cgift','rch','gift','vault'])if(ON){const f=A[n];A[n]=(...a)=>{netAct(n,a,f,1)}}
const netKill=k=>{NET.kills[k]=(NET.kills[k]||0)+1},netHall=()=>{netFlush();netSend('hall',{}).catch(oops);NET.last=NET.i},netDawn=(g,al)=>{netFlush();netSend('dawn',{g,al}).catch(oops);NET.last=NET.i};
const netSoon=()=>{clearTimeout(NET.so);NET.so=setTimeout(()=>{if(NET.ok&&mode!='raid'){netFlush();netSend('tick',{}).catch(()=>{});NET.last=NET.i}},700)};
/* coming in when the night is already running: only the zombies still to come attack */
function netNight(){NET.sp0=0;if(NET.fresh)S.spawned=NET.sp0=Math.floor(Math.min(1,Math.max(0,S.clock-12.15)/8.5)*nightTotal())}
const netStayed=()=>S.spawned-NET.sp0>=nightTotal()*.5;
function netTick(dt){if(mode=='home'||mode=='map'){if(NET.acc&&++NET.seen>3)NET.fresh=0}NET.hb+=dt;NET.fl+=dt;if(NET.fl>4){NET.fl=0;if(NET.ok)netFlush()}if(NET.hb>25){NET.hb=0;if(NET.ok){NET.ws.send('p');if(mode!='raid'&&mode!='title'){netSoon();netWorld()}}}
  if(NET.news.length&&mode=='home'&&!panel&&$('#modal').hidden&&!ghost)netNews(NET.news.shift())}
/* ---- the shared map, rankings and market ---- */
async function netWorld(){if(!NET.ok)return;let w;try{w=await netSend('world',{})}catch{return}
  for(const s in NET.base){const p=PINS[s];for(const k in p)delete p[k];Object.assign(p,NET.base[s])}NET.base={};for(const p of PINS)p.dead=0;for(const i of w.d)if(PINS[i])PINS[i].dead=1;
  for(const[id,slot,nm,l,pw,loot,sh,cl]of w.p){const p=PINS[slot];if(!p)continue;NET.base[slot]={...p,dead:0};KU[nm]??=nm;if(id==NET.id){p.me=1;continue}Object.assign(p,{pid:id,nm,tg:0,l:Math.min(6,Math.max(1,l)),pw,loot,sh,mate:cl&&cl==w.cl?1:0,dead:0,zm:Math.max(p.zm,430),zn:Math.max(p.zn,300)})}
  for(const c in CITY){RANK[c]=w.r[c].filter(r=>r[0]!=S.name);GOVN[c]=w.g[c]||'';for(const r of w.r[c])KU[r[0]]??=r[0]}HUNTR.length=0;HUNTR.push(...w.h.filter(r=>r[0]!=S.name));NET.season=S.season=w.sn;
  const g=JSON.stringify([w.p.map(p=>[p[0],p[1],p[3]]),w.d]);if(g!=NET.sig){NET.sig=g;if(mapOn)syncPins()}if(panel=='castle'||panel=='quests')draw()}
const netMarket=m=>{LIST=m.l.filter(o=>o[1]!=NET.id).map(([id,,w,k,q,c])=>({id,w,k,q,c}));for(const o of LIST)if(o.w!='Caravan')KU[o.w]??=o.w;MINE=m.l.filter(o=>o[1]==NET.id).map(([id,,,k,q,c])=>({id,k,q,c}));if(panel=='market'&&document.activeElement?.tagName!='INPUT')draw()};
const netClans=l=>{CLANS.length=0;CLANS.push(...l);for(const c of l)KU[c[0]]??=c[0];if(panel=='clan'&&!clan)draw()};
if(ON){LIST=[];RAL=[];MEMB.length=CHAT.length=CLANS.length=0;for(const k in ROOMS)ROOMS[k].m=[];for(const c in RANK)RANK[c]=[];clan=null;S.day=1;
  const open0=open;open=(p,t)=>{open0(p,t);if(!NET.ok)return;if(p=='market')netSend('market',{}).then(netMarket).catch(()=>{});if(p=='clan'&&!clan)netSend('clans',{}).then(netClans).catch(()=>{});if(p=='castle'||p=='quests')netWorld()}}
const PUSH={me(m){netApply(m.me)},market:netMarket,toast(m){toast(m.x,m.bad)},news(m){for(const n of m.l)n.t=='raid'||n.t=='gov'?NET.news.push(n):netNews(n)},world:()=>netWorld(),
  clan(m){MEMB.length=0;for(const[n,k,pw,on,role]of m.m){KU[n]??=n;MATE[n]=k;if(n!=S.name)MEMB.push({n,k,pw,on,role})}CHAT.length=0;CHAT.push(...m.c);KU[m.n]??=m.n;if(panel=='clan'&&clan&&document.activeElement?.id!='msg'&&(tab.clan=='memb'||tab.clan=='talk')){draw();msgEnd()}},
  chat(m){CHAT.push([m.n,m.x]);while(CHAT.length>30)CHAT.shift();if(panel=='clan'&&tab.clan=='talk'&&ch=='chat'){const v=$('#msg')?.value,f=document.activeElement?.id=='msg';draw();msgEnd();const e=$('#msg');if(e&&v){e.value=v}if(f)e?.focus()}else if(m.n!=S.name)toast(`${m.n} wrote in the clan chat`)},
  rally(m){RAL=m.l.map(r=>({...r,left:Math.max(0,(r.end-netNow())/1000)}));const me=RAL.find(r=>r.who.includes(S.name));if(me){rally=me;if(mode!='raid')drawRally()}else if(rally){rally=null;if($('#modal').classList.contains('rally'))close()}if(panel=='clan'&&tab.clan=='rally')draw()},
  go:rallyGo,rl:m=>rallyMsg(m),rend:rallyShow,rcancel(){rallyOff()},rooms(m){for(const k in ROOMS)ROOMS[k].m=m.r[k]||[];if(panel=='clan'&&tab.clan=='talk'&&document.activeElement?.id!='msg')draw();voiceBar()},sig:m=>rtcSig(m),
  bye(){NET.gone=1;bar1('This account was opened on another device.','<button class="b sun" data-a="nreload">Play here</button>')}};
function netNews(n){if(n.by)KU[n.by]??=n.by;if(n.t=='sold'){snd('coin');return toast(`Sold for ${fmt(n.c)} coins: ${ITEM[n.k].n}`)}if(n.t=='gov')return modal(`<div class="rays"></div><h2>The castle is yours</h2><p>You were the strongest player in ${CITY[n.c].n}. You govern the city for the next 30 days.</p><button class="b green lg" data-a="castle1">Open the castle</button>`,'win');
  if(n.t=='raid'){snd('alarm');modal(`<h2>${n.by} ${n.s?'raided your base':'attacked and lost'}</h2>${stars(n.s,'big')}<p>${n.s?`They took ${fmt(n.c)} coins and destroyed ${n.p}% of your base.`:'Your guards held the wall.'}</p><p>A shield protects your base for 8 hours.</p><div class="two"><button class="b dim" data-a="ok">Close</button><button class="b red" data-a="revenge:${n.sl}">Revenge</button></div>`)}}
/* ---- account ---- */
const fld=(id,l,m,v='')=>`<label class="nf"><span>${l}</span><input id="${id}" maxlength="${m}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${v}" data-raw></label>`;
function netEnter(){if(!NET.ws||NET.ws.readyState!=1)return toast('Connecting to the server',1);if(NET.acc){setMode('home');park();return}
  modal(`<h2>Your base</h2><div class="acts"><button class="b red lg" data-a="nform:guest">Play as guest</button><button class="b green" data-a="nform:reg">Register</button><button class="b sun" data-a="nform:in">Log in</button></div><p><small>A guest base stays on this phone. Register to play it on any phone.</small></p>`,'side')}
const pwf=(id,l,a)=>`<label class="nf"><span>${l}</span><span class="pw"><input id="${id}" type="password" maxlength="100" autocomplete="${a}" autocapitalize="off" spellcheck="false" data-raw><button type="button" class="b dim" data-a="npeek:${id}" aria-label="Show password"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></span></label>`,guestWarn=()=>NET.acc&&!NET.reg?'<p><small>You play as a guest. Register first, or this base will be lost.</small></p>':'';
/* open a base with a code or a login: from the title at once, from inside another base with a fresh start */
async function netUse(k){store('kvzKey',k);if(NET.acc)return location.reload();netHello(await netSend('hello',{k}));close();netEnter()}
const codeBox=()=>`<div class="code" data-raw>${esc(store('kvzKey'))}</div>`;
function netSettings(){return NET.acc?NET.reg?`<span>Account</span><button class="b sun" data-a="nacc">${esc(S.name)}</button>`:`<span>You play as a guest</span><button class="b green" data-a="nform:up">Register</button><span>Your secret code</span><button class="b sun" data-a="ncode">Show</button>`:''}
Object.assign(A,ON?{
  nform(k){const T={guest:['Choose your name','Start'],reg:['Register','Create account'],in:['Log in','Log in'],up:['Save your progress','Register'],pw:['Change password','Save']}[k];
    modal(`<h2>${T[0]}</h2><form class="nform" data-k="${k}">${k=='up'?`<p>Your name is ${esc(S.name)}. Choose a password, then you can log in on any phone.</p>`:k=='pw'?'':fld('nname','Your name',14).replace('autocomplete="off"',k=='guest'?'autocomplete="off"':'autocomplete="username"')}${k=='pw'&&NET.ses?pwf('nold','Old password','current-password'):''}${k=='guest'?'':pwf('npw',k=='pw'?'New password':'Password',k=='in'?'current-password':'new-password')}${k=='in'?guestWarn():''}<div class="two"><button type="button" class="b dim" data-a="nback:${k}">Back</button><button type="button" class="b ${k=='guest'?'red':'green'}" data-a="nsend:${k}">${T[1]}</button></div></form>${k=='in'?'<button class="b dim" data-a="nlogin">I have a code</button>':''}`,NET.acc?'':'side')},
  nback(k){if(!NET.acc)netEnter();else if(k=='up'||!NET.reg)A.settings();else A.nacc()},npeek(id){const e=$('#'+id);e.type=e.type=='password'?'text':'password';e.focus()},
  async nsend(k){if(NET.busy)return;const n=$('#nname')?.value.trim(),p=$('#npw')?.value;if(k!='in'&&p!=null&&[...p].length<8)return toast('Use at least 8 characters for the password',1);NET.busy=1;try{
    if(k=='guest'||k=='reg'){const r=await netSend('join',k=='reg'?{n,p}:{n});store('kvzKey',r.k);NET.new=1;NET.busy=0;NET.acc=0;netHello(r);NET.pick=r.pick;drop()}
    else if(k=='in'){const r=await netSend('login',{n,p});await netUse(r.k)}
    else{await netSend('setpw',{p,o:$('#nold')?.value});NET.reg=1;snd('win');modal(`<h2>Your progress is saved</h2><p>Log in as ${esc(S.name)} on any phone to play this base.</p><button class="b green lg" data-a="ok">Close</button>`)}}catch(e){oops(e)}NET.busy=0},
  nacc(){modal(`<h2>Account</h2><p>You are logged in as ${esc(S.name)}.</p><div class="acts"><button class="b sun" data-a="nform:pw">Change password</button>${NET.ses?'':'<button class="b dim" data-a="ncode">Your secret code</button>'}<button class="b red" data-a="nout">Log out</button></div><button class="b green lg" data-a="ok">Close</button>`)},
  async nout(){try{await netSend('logout',{});store('kvzKey',null);location.reload()}catch(e){oops(e)}},
  nlogin(){modal(`<h2>Open your account</h2>${fld('ncode','Your secret code',40)}${guestWarn()}<div class="two"><button class="b dim" data-a="nback">Back</button><button class="b green" data-a="ncheck">Open</button></div>`,NET.acc?'':'side')},
  async ncheck(){if(NET.busy)return;NET.busy=1;try{const k=$('#ncode').value.trim().toUpperCase();await netSend('check',{k});await netUse(k)}catch(e){oops(e)}NET.busy=0},
  ncode(){modal(`<h2>Your secret code</h2>${codeBox()}<p>${NET.reg?'If you forget your password, this code opens your base. Never show it to anyone.':'Keep this code. With it you can open your base on another phone. Never show it to anyone.'}</p><div class="two"><button class="b sun" data-a="ncopy">Copy</button>${NET.reg?'':'<button class="b dim" data-a="nform:in">Open another account</button>'}</div><button class="b green lg" data-a="ok">Close</button>`)},
  ncopy(){navigator.clipboard?.writeText(store('kvzKey')).then(()=>toast('Copied'),()=>toast('Write the code down',1))},nreload(){location.reload()},
  nhost(){modal(`<h2>Game server</h2>${fld('nh','Address',120,esc(store('kvzHost')||HOST_URL||'http://192.168.1.10:8787'))}<button class="b green lg" data-a="nhsave">Connect</button>`,'side')},nhsave(){const v=$('#nh').value.trim();if(!/^https?:\/\/[\w.:-]+\/?$/.test(v))return toast('Start with http:// or https://',1);store('kvzHost',v);location.reload()},
  begin(){NET.pick=null;setMode('home');park();if(NET.new){NET.new=0;modal(`<h2>Keep your secret code</h2><p>${NET.reg?'If you forget your password, this code opens your base. Never show it to anyone.':'This code is the only key to your base. Write it down, or register to log in with a password.'}</p>${codeBox()}<div class="two"><button class="b sun" data-a="ncopy">Copy</button>${NET.reg?'':'<button class="b sun" data-a="nform:up">Register</button>'}<button class="b green" data-a="ok">I saved it</button></div>`)}},
  revenge(i){close();setMode('map');const p=PINS[i];if(!p?.pid)return;flyMap(p.x+10*SX(),p.y+3,170,900);pinSheet(p)},castle1(){close();open('castle',S.city)},
  useb(){if(bsel=='xp')open('heroes','heroes');else if(bsel=='key')A.hcall();else netAct('useb',[],()=>{},1)},
  async buy(id){if(NET.busy)return;NET.busy=1;const l=LIST.find(l=>l.id==id);if(S.coins<l.c){NET.busy=0;return pay(l.c)}try{const p=netSend('buy',{id:+id});NET.last=NET.i;await p;snd('cash');toast(`Bought from ${l.w}`)}catch(e){oops(e)}NET.busy=0},
  async list(){if(NET.busy)return;if(have(sell.k)<sell.q)return toast('You do not have that many',1);NET.busy=1;try{const p=netSend('list',{k:sell.k,q:sell.q,c:sell.c});NET.last=NET.i;await p;snd('coin');toast('On sale. Other players can buy it now.')}catch(e){oops(e)}NET.busy=0},
  async unlist(i){const m=MINE[i];if(!m||NET.busy)return;NET.busy=1;try{const p=netSend('unlist',{id:m.id});NET.last=NET.i;await p}catch(e){oops(e)}NET.busy=0},
  async join(i){try{const p=netSend('cjoin',{id:CLANS[i][7]});NET.last=NET.i;await p;snd('win');toast(`You joined ${CLANS[i][0]}`);tab.clan='talk';draw()}catch(e){oops(e)}},
  async mkclan(){const n=$('#cname').value.trim();mk1.n=n;if(S.coins<800)return pay(800);try{const p=netSend('cmake',{n,c:mk1.c,i:mk1.i});NET.last=NET.i;await p;snd('win');toast(`Clan created: ${n}`);tab.clan='talk';draw()}catch(e){oops(e)}},
  async leaveclan(){A.vleave(1);try{const p=netSend('cleave',{});NET.last=NET.i;await p;clan=null;tab.clan='join';toast('You left the clan');open('clan','join')}catch(e){oops(e)}},
  unrally(){netSend('rleave',{}).catch(()=>{});rally=null;close()},gorally(){netSend('rgo',{}).catch(oops)},
  mic(){VC.mic=+!VC.mic;RTC.st?.getAudioTracks().forEach(t=>t.enabled=!!VC.mic);if(VC.mic&&!RTC.st)toast('The browser did not allow the microphone here',1);voiceBar();if(panel=='clan')draw()},
  deaf(){VC.deaf=+!VC.deaf;for(const p of RTC.pc.values())p.el.muted=!!VC.deaf;voiceBar();if(panel=='clan')draw()},
  async vjoin(k){if(VC.room)A.vleave(1);VC.room=k;VC.mic=1;if(!RTC.st)try{RTC.st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch{VC.mic=0;toast('No microphone. You can only listen.',1)}
    try{const r=await netSend('vjoin',{r:k});for(const id of r)rtcPeer(id,1);snd('done');toast('Voice connected')}catch(e){VC.room=null;rtcStop();oops(e)}voiceBar();if(panel=='clan')draw()},
  vleave(q){if(!VC.room)return;VC.room=null;rtcStop();netSend('vleave',{}).catch(()=>{});if(!q)snd('click');voiceBar();if(panel=='clan'&&!q)draw()}
}:{});
if(ON){const rt0=A.retreat;A.retreat=()=>{if(raid?.guest){raid.done=1;A.map()}else rt0()};const ra0=A.radar;A.radar=i=>RADAR[i].t=='hunt'&&!RADAR[i].st?ra0(i):void netAct('radar',[i],ra0);const mp0=A.map;A.map=()=>{mp0();netWorld()}}
const netChat=t=>{netSend('chat',{x:t}).catch(oops)};
/* ---- battles ---- */
async function netRaid(p,siege){if(NET.busy)return;NET.busy=1;netFlush();try{const r=await netSend('raid',siege?{sg:1}:{pin:p.id});NET.busy=0;startRaid({...p,...r,rid:r.rid},siege)}catch(e){oops(e)}}
async function netRoad(c,i,o){if(NET.busy)return;NET.busy=1;netFlush();try{const r=await netSend('road',{c,i,h:o.hunt?.id});NET.busy=0;startRoad(c,i,{hunt:o.hunt,rid:r.rid})}catch(e){oops(e)}}
function netRaidEnd(r,s,lost){netSend('raidend',{rid:r.p.rid,pct:r.pct,hq:W.b.some(b=>b.k=='hq'&&b.hp<=0),lost,used:r.used,kills:S.kills-r.k0,b:r.p.snap&&W.b.map(b=>[b.sid,r2(b.hp/b.max)])}).catch(oops);NET.last=NET.i}
function netRoadEnd(r,s){netSend('roadend',{s,used:r.used,kills:S.kills-r.k0}).catch(oops);NET.last=NET.i}
/* rallies: the player who opened the rally runs the battle, and the others see it live and send their orders to it */
const KIX=Object.keys(U),SHK=['b','flame','rocket','big','acid'],FXK=['boom','burn','ring','heal'];
function netRally(r){if(r.id!=null)return void netSend('rjoin',{id:r.id}).catch(oops);netSend('rally',{pin:r.pin?.id,stop:r.stop}).catch(oops)}
function netRallyTick(dt=.016){netTick(dt);for(const r of RAL)r.left=Math.max(0,(r.end-netNow())/1000);if(rally){const e=$('#rleft');if(e)e.textContent=Math.ceil(rally.left)}}
function rallyGo(m){const me=m.who.indexOf(S.name),ral={id:m.id,host:m.host==S.name,who:m.who,al:m.who.filter(n=>n!=S.name)};rally=null;close();const g=m.g;
  if(g.stop)startRoad(...g.stop,{rid:m.id,ral});else if(g.boss)startRoad(null,0,{rid:m.id,ral,hunt:{n:g.nm,l:g.l,r:RW.boss(g.l),z:'brood',ral:1}});else startRaid({...PINS[g.pin],...g,rid:m.id,ral},0,ral.al)}
function netBattle(ral){raid.k0=S.kills;if(!ral)return;raid.ral=ral;raid.al=ral.al;raid.on=1;raid.sp=1;raid.out0={};raid.sn=0;if(!ral.host){raid.guest=1;raid.Q={length:raid.Q?.length||0};raid.eu=new Map();W.u=[]}raidBar();toast(ral.host?'Your clan is with you. Attack together!':'Send your fighters. Everyone attacks together!')}
const guestSend=(o,k,x,y)=>{netCast('rl',{o,k,x:r2(x),y:r2(y),w:HERO[k]?r2(heroPow(k)*(1+facB())):0});if(o=='dep'){snd('reload',.7);raidPulse()}};
function rallyMsg(m){const r=raid,d=m.d;if(!r||r.done||mode!='raid')return;if(r.guest)return rallySee(d);const n=m.f;if(!n)return;
  if(d.o=='dep'&&TEAM[d.k]&&U[d.k]&&W.u.length<110){const u=spawn(W,d.k,d.x,d.y,'h',HERO[d.k]?2:3);u.own=n;u.opw=Math.max(1,Math.min(9,+d.w||1));buff(u);if(r.road){u.post={x:d.x,y:d.y};u.fa=Math.PI/2}const o=r.out0[n]??={};o[d.k]=(o[d.k]||0)+1}
  if(d.o=='cast')cast(W.u.find(u=>u.k==d.k&&u.own==n&&u.hp>0),W);if(d.o=='thr'&&THROW[d.k]){bag[d.k]++;throwIt(d.k,d.x,d.y)}}
function hostTick(dt){const r=raid;if((r.sn-=dt)>0)return;r.sn=.15;r.nn=(r.nn||0)+1;const w=W,ix=new Map(r.ral.who.map((n,i)=>[n,i]));
  const u=w.u.filter(u=>u.hp>0).map(u=>[u.nid??=r.nid=(r.nid||0)+1,KIX.indexOf(u.k),r2(u.x),r2(u.y),Math.ceil(u.hp/u.max*100),r2(u.fa||0),(u.team=='h'?1:0)|(u.hr?2:0)|(u.boss?4:0)|(u.mv?8:0)|(u.atk>.6?16:0)|(u.slow>0?32:0),u.team=='h'?ix.get(u.own||S.name)??0:-1,r2(u.sz||1),u.hr?Math.floor((u.sk||0)*100):0]);
  const s=[];for(const q of w.shots)if(!q.nt){q.nt=1;if(s.length<26)s.push([SHK.indexOf(q.k),r2(q.x),r2(q.y),r2(q.z),r2(q.tx),r2(q.ty)])}const f=[];for(const q of w.fx)if(!q.nt){q.nt=1;const i=FXK.indexOf(q.k);if(i>=0&&f.length<16)f.push([i,r2(q.x),r2(q.y),r2(q.a),q.s||q.R||1,q.c||''])}
  const b=[];w.b.forEach((q,i)=>{const h=Math.ceil(q.hp/q.max*100);if(h!=q.nh||r.nn%20==0){q.nh=h;b.push([i,h])}});
  netCast('rl',{u,s,f,b,m:r.road?[r.wave,r.Q.length,r2(r.hp)]:[r2(r.left),r2(r.pct)]})}
function rallySee(d){const r=raid,w=W,seen=new Set();for(const[n,k,x,y,hp,fa,fl,ow,sz,sk]of d.u){seen.add(n);let u=r.eu.get(n);if(!u){u={k:KIX[k],x,y,l:1,max:100,t:Math.random()*9,flash:0,hit:0,atk:0,dmg:0};r.eu.set(n,u);w.u.push(u)}if(hp<u.hp)u.hit=.1;Object.assign(u,{tx:x,ty:y,hp,tf:fa,team:fl&1?'h':u.k in Z||!r.road?w.bt=='h'?'z':'e':'z',hr:fl&2?1:0,boss:fl&4?1:0,mv:fl&8?1:0,slow:fl&32?.3:0,own:ow<0?'':r.ral.who[ow],sz,sk:sk/100});if(fl&16)u.atk=1}
  for(const[n,u]of r.eu)if(!seen.has(n)){r.eu.delete(n);w.u.splice(w.u.indexOf(u),1);w.fx.push({k:'die',x:u.x,y:u.y,a:1.6,m:1.6,z:isZ(u.k),u});if(isZ(u.k)){snd('die');S.kills++}}
  for(const[k,x,y,z,tx,ty]of d.s){w.shots.push({x,y,z,k:SHK[k],a:0,L:Math.hypot(tx-x,ty-y),tx,ty});snd({b:'rifle',flame:'flame',rocket:'rocket',big:'cannon'}[SHK[k]]||'rifle',.6)}for(const[k,x,y,a,s,c]of d.f)w.fx.push({k:FXK[k],x,y,a,m:a,s,R:s,c});
  for(const[i,h]of d.b){const b=w.b[i];if(!b)continue;const n=b.max*h/100;if(n<b.hp)b.sh=.15;b.hp=n}if(r.road)[r.wave,r.Q.length,r.hp]=d.m;else[r.left,r.pct]=d.m}
function guestStep(dt){const r=raid,w=W;if(r.done)return;if(r.road)r.en=Math.min(10,r.en+dt*.85*(1+gl('boots')*.04));for(const u of w.u){if(u.tx==null)continue;const k=Math.min(1,dt*9);u.x+=(u.tx-u.x)*k;u.y+=(u.ty-u.y)*k;const d=u.tf-(u.fa??u.tf);u.fa=(u.fa??u.tf)+Math.atan2(Math.sin(d),Math.cos(d))*k;u.t+=dt*Math.max(.6,U[u.k].sp);u.hit-=dt;u.atk=Math.max(0,u.atk-dt*4)}
  for(const s of w.shots){s.a+=dt*({b:34,flame:9,rocket:10,big:9,acid:7}[s.k])/Math.max(1,s.L);if(s.a>=1&&(s.k=='big'||s.k=='rocket'))snd('boom',.7)}w.shots=w.shots.filter(s=>s.a<1);for(const f of w.fx)f.a-=dt;w.fx=w.fx.filter(f=>f.a>0);for(const b of w.b){if(b.sh>0)b.sh-=dt}
  acc+=dt;if(acc>.12){acc=0;raidTop();raidPulse()}}
function netRallyEnd(r){const s=score(r),lost={},al={};for(const u of W.u)if(u.team=='h'){const o=al[u.own||S.name]??={};o[u.k]=(o[u.k]||0)+1}r.out0[S.name]={};for(const k in r.had)if(!HERO[k])r.out0[S.name][k]=r.had[k]-r.force[k];for(const n in r.out0){lost[n]={};for(const k in r.out0[n])if(!HERO[k])lost[n][k]=Math.max(0,r.out0[n][k]-(al[n]?.[k]||0))}
  netSend('rallyend',{s,pct:r.pct,hq:W.b.some(b=>b.k=='hq'&&b.hp<=0),lost,used:r.used,kills:S.kills-r.k0,b:r.p.snap&&W.b.map(b=>[b.sid,r2(b.hp/b.max)])}).catch(oops)}
function rallyShow(m){const r=raid;if(!r||mode!='raid')return m.me&&netApply(m.me);r.done=1;if(m.me)netApply(m.me);park();snd(m.s?'win':'boss');if(!r.road)return raidShow(r,m.s,m.o);if(!m.s)return roadLost(r);if(r.guest)r.c=null;roadShow(r,m.s,m.o.L,m.o.note)}
function rallyOff(){if(!raid?.ral||raid.done)return;raid.done=1;setMode('home');park();toast('The rally ended. The leader lost the connection.',1)}
/* ---- voice: straight from phone to phone inside the clan, the server only introduces them ---- */
const RTC={pc:new Map(),st:null},ICE=[{urls:['stun:stun.cloudflare.com:3478','stun:stun.l.google.com:19302']}];
const meter=s=>{try{startSound();const a=AC.createAnalyser();a.fftSize=256;AC.createMediaStreamSource(s).connect(a);return a}catch{return null}},loud=a=>{if(!a)return 0;const b=RTC.bf??=new Uint8Array(256);a.getByteTimeDomainData(b);let m=0;for(const v of b)m=Math.max(m,Math.abs(v-128));return m>7};
function rtcPeer(id,call){let p=RTC.pc.get(id);if(p)p.c.close();const c=new RTCPeerConnection({iceServers:NET.ice||ICE}),el=new Audio();el.autoplay=true;el.muted=!!VC.deaf;p={c,el,q:[],n:''};RTC.pc.set(id,p);const say=d=>netCast('sig',{to:id,d});
  if(RTC.st)for(const t of RTC.st.getTracks())c.addTrack(t,RTC.st);else c.addTransceiver('audio',{direction:'recvonly'});c.onicecandidate=e=>e.candidate&&say({ice:e.candidate});c.ontrack=e=>{el.srcObject=e.streams[0]||new MediaStream([e.track]);el.play().catch(()=>{});p.an=meter(el.srcObject)};c.onconnectionstatechange=()=>{if(c.connectionState=='failed'&&call&&RTC.pc.get(id)==p&&VC.room)rtcPeer(id,1)};
  if(call)c.createOffer().then(o=>c.setLocalDescription(o)).then(()=>say({sdp:c.localDescription})).catch(console.error);return p}
async function rtcSig({f,n,d}){if(!VC.room)return;if(d.bye){RTC.pc.get(f)?.c.close();RTC.pc.delete(f);return}let p=RTC.pc.get(f);if(d.sdp?.type=='offer')p=rtcPeer(f);if(!p)return;p.n=n;try{if(d.sdp){await p.c.setRemoteDescription(d.sdp);for(const i of p.q)await p.c.addIceCandidate(i);p.q=null;if(d.sdp.type=='offer'){await p.c.setLocalDescription(await p.c.createAnswer());netCast('sig',{to:f,d:{sdp:p.c.localDescription}})}}else if(d.ice)p.q?p.q.push(d.ice):await p.c.addIceCandidate(d.ice)}catch(e){console.error(e)}}
function rtcStop(){for(const p of RTC.pc.values()){p.c.close();p.el.srcObject=null}RTC.pc.clear();RTC.st?.getTracks().forEach(t=>t.stop());RTC.st=RTC.an=null}
function rtcTick(){if(T-(RTC.t||0)<.15)return;RTC.t=T;if(RTC.st&&!RTC.an)RTC.an=meter(RTC.st);const on={};on[S.name]=VC.mic&&loud(RTC.an);for(const p of RTC.pc.values())on[p.n]=!VC.deaf&&loud(p.an);document.querySelectorAll('[data-v]').forEach(e=>e.classList.toggle('talk',!!on[e.dataset.v]))}
function netBoot(){document.addEventListener('submit',e=>{const k=e.target.dataset?.k;if(k){e.preventDefault();A.nsend(k)}},true);document.addEventListener('keydown',e=>{if(e.key!='Enter')return;const f=e.target.closest?.('.nform');if(f){e.preventDefault();A.nsend(f.dataset.k)}else if(e.target.id=='ncode'){e.preventDefault();A.ncheck()}});HOME.u=[];park();netOpen();addEventListener('online',()=>{if(!NET.ws)netOpen()});document.addEventListener('visibilitychange',()=>{if(document.hidden)netFlush();else if(!NET.ws)netOpen();else if(NET.ok)netSoon()})}
