// Castles of computer players: how many each city has, what they do to each other, their raids on real players, and what players may do to them.
// Their trucks, sleep, growth and strength are worked out from the time (src/wr_npc.js), so only real events are kept: a few numbers for each castle, 100 castles in one row. A big world writes them every ten minutes, a small one at once: the live server falls asleep between two messages of a few players, and then only what is written counts
import {G} from './rules.gen.js';
const V=G.wk.npc,MIN=6e4,H=36e5,D=24*H,CID=V.C,PER=5,LEAST=5,MOST=V.most,ROW=100,RAIDS=1000;
const R=Math.random,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),near=(d,m)=>cl(1-d/m);
export default function(World,OPS,QUIET){
  /* m: pin number -> castle {s,g,b,al,k,u (see wr_npc.js), f0,ft: how full the stores were and when, gr: [player,until] who made them angry, gn: the castle that robbed them, tb: number of the last robbed trip, lv: when it moves away, v: version of the last change}
     w: raids between castles now, r: raids on players on their way, by: city -> castles, v: version, v0: version when the server started, gone: [[version,pin]] */
  const open=w=>{if(w.npc)return w.npc;const now=w.now(),v=Math.floor(now/1e3)+60,q=w.npc={m:new Map(),w:[],r:[],by:Object.fromEntries(CID.map(c=>[c,[]])),v,v0:v,gone:[],bad:new Set(),hot:new Set(),/* the last moment anybody played: the time asleep counts too */t:[...w.idx.values()].reduce((a,i)=>Math.max(a,i.last||0),0),saved:now};w.sql('CREATE TABLE IF NOT EXISTS npcs(k INTEGER PRIMARY KEY,d TEXT)');
    for(const p of G.PINS)if(p.wv)V.put(p.id,null);
    for(const r of w.sql('SELECT k,d FROM npcs')){let l;try{l=JSON.parse(r.d)}catch{continue}if(r.k==RAIDS){q.r=l.r;q.w=l.w;continue}for(const[i,g,b,al,k,u,f0,ft,gr,gn,tb,lv]of l){const n={s:V.first+r.k*ROW+i,g,b,al,k,u,f0,ft,gr,gn,tb,lv,v};if(G.PINS[n.s]?.wv)put(w,q,n,1)}}return q};
  const row=n=>Math.floor((n.s-V.first)/ROW),pin=n=>G.PINS[n.s];
  const mark=(w,q,n)=>{n.v=q.v;soil(w,q,row(n))},SMALL=200,soil=(w,q,k)=>{q.bad.add(k);if(q.m.size<SMALL)w.later()};
  /* a new version for everybody who asks; it also grows over a restart (that is why it starts a minute ahead) */
  const next=(w,q)=>q.v=Math.max(q.v+1,Math.floor(w.now()/1e3));
  const put=(w,q,n,old)=>{q.m.set(n.s,n);const p=pin(n);q.by[p.c].push(n);V.put(n.s,n,w.now());if(!old)mark(w,q,n)};
  const drop=(w,q,n)=>{q.m.delete(n.s);const L=q.by[pin(n).c];L.splice(L.indexOf(n),1);q.gone.push([q.v,n.s]);if(q.gone.length>300)q.v0=q.gone.shift()[0];soil(w,q,row(n));V.put(n.s,null)};
  /* something other players can see has changed */
  const show=(w,q,n)=>{next(w,q);mark(w,q,n);V.put(n.s,n,w.now())};
  const fill=(w,n,d)=>{const t=w.now();n.f0=Math.round(cl(V.fill(n,t)+d)*100)/100;n.ft=t},older=(n,h)=>{n.b=V.rnd(n.b-h*H)};
  const safe=(n,t)=>n.k&&n.u>t,save=(w,q,ks)=>{for(const k of[...ks]){q.bad.delete(k);q.hot.delete(k);if(k==RAIDS){w.sql('INSERT INTO npcs(k,d) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET d=excluded.d',k,JSON.stringify({r:q.r,w:q.w}));continue}const l=[];for(let i=0;i<ROW;i++){const n=q.m.get(V.first+k*ROW+i);if(n)l.push([i,n.g,n.b,n.al,n.k,n.u,n.f0,n.ft,n.gr,n.gn,n.tb,n.lv])}w.sql('INSERT INTO npcs(k,d) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET d=excluded.d',k,JSON.stringify(l))}};
  /* these rows must be written with the next flush */const hot=(w,q,...ks)=>{for(const k of ks){q.bad.add(k);q.hot.add(k)}w.later()};
  /* in a fight: raided by a player, raiding or being raided by another castle, or on the way to a player */
  const busy=(q,n,t)=>n.busy>t||q.w.some(e=>e.s==n.s||e.to==n.s)||q.r.some(e=>e.s==n.s);
  /* ---- how many: five for every player of the city ---- */
  const people=(w,q,t)=>{const at=Object.fromEntries(CID.map(c=>[c,[]]));for(const i of w.idx.values())at[i.city]?.push(i);let ch=0;
    CID.forEach((c,ci)=>{const L=q.by[c],want=Math.max(LEAST,Math.min(MOST,at[c].length*PER));let add=Math.min(want-L.length,L.length<LEAST?LEAST:4);
      while(add-->0){if(!ch){ch=1;next(w,q)}/* they settle near a real player, but not on top of each other */const i=q.lone?.[c]||(at[c].length?at[c][R()*at[c].length|0]:null),o=i&&G.PINS[i.slot]||G.CITY[c];let b=null,bs=1e9;for(let j=0;j<MOST;j++){const p=G.PINS[V.first+ci*MOST+j];if(!p||q.m.has(p.id))continue;let d=far(p,o);if(d<11)d+=40;d*=.6+R()*.9;if(d<bs){bs=d;b=p}}if(q.lone)q.lone[c]=0;if(!b)break;
        const n={s:b.id,g:R()*64|0,b:0,al:0,k:0,u:0,f0:Math.round((.3+R()*.6)*100)/100,ft:t,gr:0,gn:0,tb:0,lv:0};n.b=V.born(n,(i?.pow||3300)*(.55+R()*.8),t);put(w,q,n)}
      /* nobody lives near this player: the castle that is farthest from everybody packs up and settles here. Only in an empty city; later there are neighbours everywhere */if(at[c].length&&L.length==want&&want<=60){const i=at[c][R()*at[c].length|0],o=G.PINS[i.slot];if(o&&L.filter(n=>far(pin(n),o)<50).length<Math.min(4,want)){let b=null,bd=65;for(const n of L){if(n.gr||n.al||n.k||busy(q,n,t))continue;let d=1e9;for(const j of at[c]){const p=G.PINS[j.slot];if(p)d=Math.min(d,far(pin(n),p))}if(d>bd){bd=d;b=n}}if(b){if(!ch){ch=1;next(w,q)}drop(w,q,b);(q.lone??={})[c]=i}}}
      const left=L.filter(n=>n.lv);if(L.length<=want){for(const n of left){n.lv=0;soil(w,q,row(n))}return}
      /* too many: the weakest get two hours to move away, and nobody leaves in the middle of a fight */
      const over=L.length-want;for(const n of left.slice(over)){n.lv=0;soil(w,q,row(n))}if(left.length<over)for(const n of L.filter(n=>!n.lv).sort((a,b)=>V.pow(a,t)-V.pow(b,t)).slice(0,over-left.length)){n.lv=t+2*H+R()*2*H;soil(w,q,row(n))}
      let k=4;for(const n of left)if(n.lv&&n.lv<t&&!busy(q,n,t)&&k-->0){if(!ch){ch=1;next(w,q)}drop(w,q,n)}})};
  /* ---- what they do to each other. Each castle thinks about it every five hours or so ---- */
  const think=(w,q,n,t)=>{if(safe(n,t)&&n.k==2||n.lv||V.sleep(n,t)||busy(q,n,t))return;const c=V.char(n),P=V.pow(n,t),A=pin(n),L=q.by[A.c];let best=null,bs=.18;
    /* a raid: near, about as strong, with full stores. Whoever robbed them comes first */
    const mood=[.35,1,.3,.4][c]*(1.2-.6*V.fill(n,t));for(const o of L){if(o==n||n.al&&o.al==n.al||safe(o,t)||o.lv)continue;const d=far(A,pin(o));if(d>70)continue;const x=V.pow(o,t)/P,rev=o.s==n.gn?2.4:1;if(x>1.5||x<.45)continue;const s=mood*rev*(.35+.65*near(d,70))*(1-Math.abs(x-.85)*.9)*(.4+.6*V.fill(o,t))*(.6+R()*.8);if(s>bs){bs=s;best=o}}
    if(best&&q.w.length<40){const d=far(A,pin(best)),T=cl(d/.05*1e3,1.5*MIN,8*MIN),x=P/V.pow(best,t);next(w,q);q.w.push({v:q.v,s:n.s,to:best.s,t0:t,t1:t+T,t2:t+2*T,win:R()<cl(.5+(x-1)*.7+(best.s==n.gn?.12:0),.12,.88)?1:0});soil(w,q,RAIDS);return}
    /* friends: join the alliance of a neighbour, or start one */
    if(!n.al&&R()<.5){const o=L.filter(o=>o!=n&&far(A,pin(o))<60&&o.s!=n.gn&&o.gn!=n.s).sort((a,b)=>far(A,pin(a))-far(A,pin(b)))[R()*3|0];if(!o)return;if(!o.al){const used=new Set(L.map(n=>n.al));let a=0;for(let i=1;i<=V.tags&&!a;i++){const j=1+(i*7+n.s)%V.tags;if(!used.has(j))a=j}if(!a)return;o.al=a;show(w,q,o)}if(L.filter(x=>x.al==o.al).length<8){n.al=o.al;show(w,q,n)}}
    else if(n.al&&R()<.04){n.al=0;show(w,q,n)}};
  const wars=(w,q,t)=>{for(const e of q.w){if(e.done||e.t1>t)continue;e.done=1;soil(w,q,RAIDS);const a=q.m.get(e.s),b=q.m.get(e.to);if(!a||!b||safe(b,t)){e.win=0;continue}if(a.gn==b.s)a.gn=0;if(e.win){const f=V.fill(b,t);fill(w,b,-.5*f);fill(w,a,.3*f);older(b,-2);older(a,1);b.k=1;b.u=t+3*H;b.gn=a.s;show(w,q,b);show(w,q,a)}else{fill(w,a,-.1);q.bad.add(row(a))}}q.w=q.w.filter(e=>e.t2>t&&q.m.has(e.s)&&q.m.has(e.to));
    for(const L of Object.values(q.by))for(const n of L)if(n.k&&n.u<=t){n.k=0;show(w,q,n)}};
  /* ---- raids on real players. Only w.npcRaid (worker.js) turns them on ----
     At most one in 12 hours for a player and two while he is away; never in the first 24 hours, under a shield, in a truce or after three days without him; only castles about as strong or weaker */
  const fair=(w,i,p,t)=>!((p.sh||0)>t||t-(p.created||0)<D||p.busy>t||p.raid&&t-p.raid.t0<4*MIN||w.gov[p.city].laws.truce);
  const plan=(w,q,t,dt)=>{let left=2;for(const i of w.idx.values()){const on=w.on.has(i.id);if(!i.pow||t-(i.nr||0)<12*H||(i.sh||0)>t||!on&&((i.na||0)>=2||t-i.last>3*D)||R()>dt/((on?2.5:5)*H))continue;const p=w.get(i.id);if(!p||q.r.some(r=>r.p==i.id)||!fair(w,i,p,t))continue;
      const o=G.PINS[i.slot];let best=null,bs=.05;for(const n of q.by[i.city]||[]){if(safe(n,t)||n.lv||busy(q,n,t))continue;const mad=n.gr&&n.gr[0]==i.id&&n.gr[1]>t;if(!mad&&V.sleep(n,t))continue;const x=V.pow(n,t)/i.pow;if(x<.55||x>1.15)continue;const s=(mad?2.5:[.35,1,.35,.35][V.char(n)])*(.3+.7*near(far(o,pin(n)),160))*(1-Math.abs(x-.9))*(.7+R()*.6);if(s>bs){bs=s;best=n}}
      if(!best)continue;const r={s:best.s,p:i.id,t0:t,t1:t+Math.round((3+R()*2)*MIN),mad:best.gr&&best.gr[0]==i.id?1:0};q.r.push(r);i.nr=t;if(!on)i.na=(i.na||0)+1;p.dirty=1;hot(w,q,RAIDS);warn(w,q,r);if(--left<=0)return}};
  const warn=(w,q,r)=>{const n=q.m.get(r.s);if(n)w.send(r.p,{t:'npcr',s:r.s,by:V.name(n),l:V.lv(V.pow(n,w.now())),pw:V.pow(n,w.now()),t0:r.t0,t1:r.t1,mad:r.mad})};
  /* the raid is over. x = what the player's phone saw when he fought himself, or nothing: then it is worked out here, with the same buildings, loot and damage as a raid of a player */
  const settle=(w,q,r,x)=>{q.r=q.r.filter(e=>e!=r);hot(w,q,RAIDS);const t=w.now(),n=q.m.get(r.s),p=w.get(r.p),i=p&&w.idx.get(r.p);if(!n||!p)return;const by=V.name(n);if(!x&&(!fair(w,i,p,t)||safe(n,t)))return void w.send(p.id,{t:'npcx',s:r.s});
    const on=w.on.has(p.id),last=i.last;let snap,loot,res=x;w.run(p,()=>{snap=G.snap();loot=G.loot()});if(!res){const P=V.pow(n,t);res=V.fight(snap,V.force(P,n.s+Math.floor(t/H)),V.lv(P),r.t0%1e6)}
    const[s,pct]=w.stars(res),coins=/* a wall that held costs nothing */s?Math.round(loot*Math.max(.33,pct)*(on?1:.6)):0;if(s)p.sh=t+8*H;w.run(p,()=>G.hit(res.b,coins));if(!on)i.last=last;w.pushMe(p);w.news(p,{t:'raid',npc:1,by,sl:r.s,s,c:coins,p:Math.round(pct*100)});
    if(n.gr&&n.gr[0]==p.id)n.gr=0;fill(w,n,s?.35:-.15);if(s){older(n,3)}else{n.k=1;n.u=t+H}show(w,q,n);hot(w,q,row(n))};
  const raids=(w,q,t)=>{for(const r of[...q.r]){if(t<r.t1)continue;/* a player at home may fight himself: his phone says so, and has three minutes */if(r.f?t<r.f+190e3:w.on.has(r.p)&&t<r.t1+20e3)continue;settle(w,q,r)}};
  const tick=w=>{const q=open(w),t=w.now();if(t-q.t<5000)return;const dt=q.t?Math.min(t-q.t,6*H):5000;q.t=t;people(w,q,t);wars(w,q,t);
    const N=q.m.size;let k=N*dt/(5*H);k=Math.min(12,Math.floor(k)+(R()<k%1?1:0));if(k){const L=[...q.m.values()];while(k--)think(w,q,L[R()*L.length|0],t)}
    raids(w,q,t);if(w.npcRaid)plan(w,q,t,Math.min(dt,10*MIN));/* after a quiet night nobody stands at the gate at once */
    /* their strength on the map moves on, a few at a time */q.at=((q.at||0)+1)%60;let j=0;for(const n of q.m.values())if(j++%60==q.at)V.put(n.s,n,t);
    if(q.bad.size&&t-q.saved>10*MIN)w.later()};
  const world=World.prototype.world;World.prototype.world=function(){world.call(this);/* this runs before every message of every player: a mistake here must never stop them */try{tick(this)}catch(e){console.error('npc',e?.stack||e)}};
  const flush=World.prototype.flush;World.prototype.flush=function(){flush.call(this);const q=this.npc;if(!q||!q.bad.size)return;if(q.m.size<SMALL||this.now()-q.saved>10*MIN){save(this,q,q.bad);q.saved=this.now()}else save(this,q,q.hot)};
  const login=World.prototype.login;World.prototype.login=function(c,p,...a){const r=login.call(this,c,p,...a),q=this.npc;this.idx.get(p.id).na=0;const e=q?.r.find(e=>e.p==p.id);if(e)this.soon(()=>warn(this,q,e));return r};
  /* ---- players raid them: the same way as any base on the map ---- */
  const at=(w,id)=>{const q=open(w),p=Number.isInteger(id)?G.PINS[id]:null;return p?.wv?{q,p,n:q.m.get(id)}:null};
  const target=World.prototype.target;World.prototype.target=function(p,id){const a=at(this,id),t=this.now(),n=a?.n;if(!a)return target.call(this,p,id);if(!n||n.k==2&&n.u>t)throw 'This place is gone from the map';if(this.gov[p.city].laws.truce&&a.p.c==p.city)throw 'Your city truce forbids this raid';if(n.k==1&&n.u>t)throw 'A shield protects this base';if(n.busy>t)throw 'Someone is attacking this base right now';
    return{pin:id,npc:1,nm:V.name(n),t:'base',l:V.lv(V.pow(n,t)),loot:V.loot(n,t),seed:V.seed(n)}};
  const hold=World.prototype.hold;World.prototype.hold=function(p,t){if(!t.npc)return hold.call(this,p,t);const n=at(this,t.pin)?.n;if(n)n.busy=this.now()+200e3};
  const wound=World.prototype.wound;World.prototype.wound=function(p,t,x,s,pct){if(!t.npc)return wound.call(this,p,t,x,s,pct);const a=at(this,t.pin),n=a?.n,now=this.now();if(!n)return;n.busy=0;n.gr=[p.id,now+3*D];if(pct>0)fill(this,n,-V.fill(n,now)*pct);if(s){older(n,-3*s);n.k=s==3?2:1;n.u=now+(s==3?3:2)*H}show(this,a.q,n);hot(this,a.q,row(n));if(s)this.send(p.id,{t:'world'})};
  /* a truck that a walker stopped: each trip pays one time, for whoever was first */
  const walk=OPS.walk;OPS.walk=function(p,x,c){if(x.n!='npcloot')return walk.call(this,p,x,c);const id=Array.isArray(x.a)?x.a[0]:null,a=at(this,id),n=a?.n;if(!n)throw 'Nothing is here';/* fb: the same for its owner on foot (a number below zero) */const f=x.a[1]<0?'fb':'tb';/* on foot two turns are allowed: only a newer one pays again */if(f=='fb'?n.fb<0&&x.a[1]>=n.fb:n[f]===x.a[1])throw 'It is empty';const r=walk.call(this,p,x,c);n[f]=x.a[1];n.gr=[p.id,this.now()+D];fill(this,n,-.05);soil(this,a.q,row(n));return r};
  /* ---- what the phones get to know ----
     x.n = [version, which cities it already has as bits]. The answer has what changed in those cities, new raids between castles, and one more city in full, so no answer is large */
  const world_=OPS.world;OPS.world=function(p,x,c){const r=world_.call(this,p,x,c);if(Array.isArray(x.n)){const n=answer(this,p,x.n);if(n)r.n=n}return r};
  const answer=(w,p,[v,has])=>{const q=open(w),t=w.now();v=Number.isFinite(v)?v:0;has=has&7;if(v<q.v0||v>q.v||!has)has=v=0;let s='',f=-1;const o=[CID.indexOf(p.city),0,1,2].find(c=>!(has>>c&1));CID.forEach((c,i)=>{const all=i===o;if(all)f=i;else if(!(has>>i&1))return;for(const n of q.by[c])if(all||n.v>v)s+=V.pack(n)});
    const g=q.gone.filter(e=>e[0]>v&&has>>CID.indexOf(G.PINS[e[1]].c)&1).map(e=>e[1]),W=q.w.filter(e=>e.v>v&&e.t2>t).map(e=>[e.s,e.to,e.t0,e.t1,e.win]);const m=o==null?has:has|1<<o;return s||g.length||W.length||o!=null||q.v!=v?{v:q.v,m,f,s,...(g.length?{g}:{}),...(W.length?{w:W}:{})}:null};
  Object.assign(OPS,{
    /* the sheet of one castle */
    npci(p,x){const a=at(this,x.s),n=a?.n,t=this.now();if(!n)throw 'This place is gone from the map';const T=V.trip(n,t),e=a.q.w.find(e=>e.s==x.s&&e.t2>t),P=V.pow(n,t);return{l:V.lv(P),pw:P,loot:V.loot(n,t),c:V.char(n),al:n.al,sh:n.k==1&&n.u>t?n.u:0,mad:n.gr&&n.gr[0]==p.id&&n.gr[1]>t?1:0,d:e?['war',V.name(a.q.m.get(e.to))]:V.sleep(n,t)?['sleep']:T?[['go','load','back'][T.ph],T.to]:['home']}},
    /* a computer player stands at my gate. s: I am at home and fight him myself. Without it, or if nothing comes back, the server works it out */
    npcdef(p,x){const q=open(this),t=this.now(),r=q.r.find(e=>e.p==p.id);if(!r)return 0;if(x.s){if(r.f||t<r.t1-15e3||!fair(this,0,p,t))return 0;r.f=t;hot(this,q,RAIDS);const n=q.m.get(r.s);if(!n)return 0;const P=V.pow(n,t);return{f:V.force(P,n.s+Math.floor(t/H)),l:V.lv(P)}}
      if(!r.f||t-r.f<8e3)return 0;const b=Array.isArray(x.b)?x.b.slice(0,300).filter(e=>Array.isArray(e)&&Number.isFinite(e[0])&&Number.isFinite(e[1])):[];settle(this,q,r,{pct:+x.pct||0,hq:x.hq===true,b});return 1}
  });for(const k of['npci','npcdef'])QUIET.add(k);
}
