// People on foot: who is where, who sees whom, who sits in whose car, and the rules of a walk. Positions live in memory only; the bag and health are saved with the player
import {G} from './rules.gen.js';
const SEE=170,FAST=34;/* units a second: a little more than the fastest car */
const LOT=FAST*5+15,CROWD=24;/* the most way somebody can have saved up; how many others one phone is told about, the nearest first */
const num=(...a)=>a.every(Number.isFinite),r2=v=>Math.round(v*100)/100;
export default function(World,OPS,QUIET){
  /* how much health somebody can have, and how much of a hit the vest and helmet stop. Read while the rules hold this player */const worn=q=>{q.mx=G.wk.wq_mx();q.ar=Math.max(0,Math.min(.6,+G.wk.armor?.()||0))};
  const now=w=>w.now(),day=w=>Math.floor(w.now()/864e5);
  /* the walker of this player. After a lost connection or a restart it is made again from what was saved. If the body was still standing there, it goes on.
     Way is a purse: it fills with time and every step costs. run.t1 is when he was last heard, so breaking the connection earns nothing */
  const at=(w,p)=>{const M=w.wk??=new Map(),run=p.st.wk?.run;let q=M.get(p.id);if(q){if(q.gone&&w.on.has(p.id)){q.gone=0;q.t=w.now()-1000;again(w,p,q)}return q}
    if(!q&&run&&w.on.has(p.id)){q={x:run.x,z:run.z,y:0,a:0,p:0,s:0,g:'',t:w.now(),see:new Set(),c:run.car?[run.car[0],run.car[1],0,run.car[2],0,p.st.wk.car?.gun|0]:null,cr:[0,0,0],seat:null,
      mb:Math.min(LOT,20+FAST*Math.max(1,(w.now()-(run.t1??w.now()-5000))/1000)),vw:new Map(),oq:new Map(),qt:0,nt:0,h:[]};q.wq_cb=q.mb;M.set(p.id,q);again(w,p,q);w.run(p,()=>worn(q))}return q};
  /* tell this phone about everybody again, and until when it is new here */
  const again=(w,p,q)=>{q.vw.clear();q.oq.clear();q.nt=0;q.sk=q.kb=null;w.send(p.id,{t:'wq_me',u:p.created?p.created+G.wk.WQNEW:0})};
  /* a walker: x,z,y place, a,p where they look, s bits (1 crouching, 2 at the wheel, 4 moving, 8 shooting, 16 hidden), g gun, see: who is near,
     c: their own car [x,z,y,angle,speed,gun level,gun angle], cr: who sits in it [driver, gunner, beside], seat: {d: whose car, i: which seat},
     vw: whom this phone was told about and when, oq: places waiting to be sent, h: the last second of places, gone: the connection was lost in a fight and the body still stands there */
  /* how good the vest and the helmet are: only for how somebody looks */const gear=o=>['vest','helm'].map(k=>Math.max(0,Math.min(10,o.st.wk?.l?.[k]|0)));
  const full=(w,id,q)=>{const o=w.get(id);return{t:'w',id,n:o.name,x:q.x,z:q.z,y:q.y,a:q.a,p:q.p,s:q.s&32735,g:q.g,c:q.c,r:q.seat?[q.seat.d,q.seat.i]:0,mt:0,pr:w.wq_prot(o,q),b:q.gone?1:0,m:q.tm|0,cl:o.clan||0,ge:gear(o)}};
  const tell=(w,to,id,q,f=full(w,id,q))=>{const r=w.get(to);const{cl,...m}=f;m.mt=cl&&cl==r.clan?1:0;w.send(to,m)};
  /* who is near is looked up once a second or after a few steps. In a crowd a phone hears of the nearest only; clan mates and people in the same car come first */
  const show=(w,rid,r)=>{const me=w.get(rid);let L=[...r.see];if(L.length>CROWD){const k=id=>{const o=w.wk.get(id);return Math.hypot(o.x-r.x,o.z-r.z)-(r.cr.includes(id)||o.cr.includes(rid)?1e4:me.clan&&w.idx.get(id)?.clan==me.clan?1e3:0)-(r.vw.has(id)?6:0)};L=L.map(id=>[k(id),id]).sort((a,b)=>a[0]-b[0]).slice(0,CROWD).map(q=>q[1])}
    const S=new Set(L);for(const id of[...r.vw.keys()])if(!S.has(id)){r.vw.delete(id);r.oq.delete(id);w.send(rid,{t:'woff',id})}for(const id of L)if(!r.vw.has(id)){r.vw.set(id,w.now());r.oq.delete(id);tell(w,rid,id,w.wk.get(id))}};
  const look=(w,p,q,t)=>{q.nt=t;q.nx=q.x;q.nz=q.z;for(const[id,o]of w.wk){if(id==p.id)continue;if(Math.hypot(o.x-q.x,o.z-q.z)<SEE){const n=!q.see.has(id);q.see.add(id);o.see.add(p.id);if(n||!o.vw.has(p.id)&&o.see.size<=CROWD)show(w,id,o)}else if(q.see.delete(id)){o.see.delete(p.id);if(o.vw.delete(p.id)){o.oq.delete(p.id);w.send(id,{t:'woff',id:p.id})}}}show(w,p.id,q)};
  /* places go out as short lists: [who, time of the sender, x, z, y, turned, up or down, bits] and for a moving car [x, z, y, angle, speed] behind it. Everything else about a person is sent in full, and only when it changes.
     People further away are told less often */
  const flow=(w,o,oid,t)=>{if(o.oq.size){w.send(oid,{t:'wd',l:[...o.oq.values()]});o.oq.clear();o.qt=t}};
  const spread=(w,p,q,t)=>{const f=full(w,p.id,q),{x:_1,z:_2,y:_3,a:_4,p:_5,s:_6,c:_7,m:_8,...rest}=f,sig=JSON.stringify([rest,q.c?q.c[5]:-1]),nu=q.sg!==undefined&&sig!=q.sg;q.sg=sig;const cs=q.c?q.c.slice(0,5).join():'';if(cs!=q.lc){q.lc=cs;q.ct=t}
    /* who stands still is not told about again and again */const mo=[q.x,q.z,q.y,q.a,q.p,q.s&32735].join();if(mo!=q.mo){q.mo=mo;q.mt=t}else if(!nu&&!(q.s&8)&&t-q.mt>1300)return;
    const e=[p.id,q.tm|0,q.x,q.z,q.y,q.a,q.p,q.s&32735];if(q.c&&t-q.ct<1500)e.push(...q.c.slice(0,5));
    for(const id of q.see){const o=w.wk.get(id);if(!o||!o.vw.has(p.id))continue;if(nu){o.oq.delete(p.id);o.vw.set(p.id,t);tell(w,id,p.id,q,f);continue}
      const d=Math.hypot(o.x-q.x,o.z-q.z),gap=d<45||q.cr.includes(id)||o.cr.includes(p.id)?0:d<95?250:600,shot=q.s&8&&d<110;if(!shot&&t-o.vw.get(p.id)<gap-20)continue;o.vw.set(p.id,t);const w8=o.oq.get(p.id);if(w8&&w8[7]&8){const c=[...e];c[7]|=8;o.oq.set(p.id,c)}else o.oq.set(p.id,e);if(t-o.qt>=80)flow(w,o,id,t)}};
  const crew=(w,d,why,more)=>{const q=w.wk.get(d);if(!q)return;const c=w.get(d)?.st.wk?.car;for(const id of new Set([d,...q.cr,...q.see]))if(id)w.send(id,{t:'wcrew',d,cr:q.cr,why,k:G.wk.car.kind({car:c}),hp:Math.ceil((c?.hp??1)*100),...more})};
  const out=(w,id)=>{const q=w.wk.get(id),s=q?.seat;if(!s)return;q.seat=null;const o=w.wk.get(s.d);if(o){if(o.cr[s.i]==id)o.cr[s.i]=0;if(o.c&&s.d!=id){q.x=o.c[0];q.z=o.c[1]}}return s.d};
  const CS=(w,d)=>{const s=w.get(d)?.st.wk;return G.wk.car.K[G.wk.car.kind(s)].s};World.prototype.carCrew=function(d,why,more){crew(this,d,why,more)};World.prototype.carOut=function(id){return out(this,id)};World.prototype.walkAt=function(p){return at(this,p)};
  Object.assign(OPS,{
    /* one action of a walk; the same rule already ran on the phone when it plays offline */
    walk(p,x){const q=at(this,p),n=String(x.n),run0=p.st.wk?.run,had=run0?{...run0.bag}:{};let r;this.run(p,()=>{const e={t:now(this),day:day(this),x:q?.x??p.st.wk?.run?.x??-1e9,z:q?.z??p.st.wk?.run?.z??-1e9};r=G.walk(n,x.a,e);if(q)worn(q)});
      const run=p.st.wk.run;if(!run){if(n=='hurt'&&run0)this.wq_fell(p,q||run0,had);this.walkOff(p)}else if(n=='go'){const o=at(this,p);if(o&&o==q)again(this,p,o);if(o)this.run(p,()=>worn(o))}
      /* wounds are told every second and a half: they need no copy of the whole game back, unless something else was asked a moment ago */if(q){const t=now(this);if(n=='hurt'&&run&&t-(q.lo||0)>2000&&t-(q.lm||0)<8000){this.wqq=p.id;queueMicrotask(()=>{this.wqq=0})}else q.lm=t;if(n!='hurt')q.lo=t;if(n=='wf_nade'&&r)q.gn=[...(q.gn||[]).slice(-3),t]}return r},
    /* where I am, a few times a second. Answers nothing; others near me are told */
    wpos(p,x){const q=at(this,p),t=now(this);if(!q||!num(x.x,x.z,x.y,x.a))return;const dt=Math.max(0,Math.min(6,(t-q.t)/1000)),host=q.seat&&q.seat.d!=p.id?this.wk.get(q.seat.d):null,foot=!q.seat&&this.wq_hot(p.id,t);q.t=t;
      /* in a fight on foot nobody runs like a car */q.mb=Math.min(foot?16:LOT,q.mb+(foot?10:FAST)*dt);q.wq_cb=Math.min(LOT,q.wq_cb+FAST*dt);q.px=q.x;q.pz=q.z;
      if(host?.c){q.x=host.c[0];q.z=host.c[1]}else{const d=Math.hypot(x.x-q.x,x.z-q.z);if(d>q.mb+3){this.send(p.id,{t:'wback',x:q.x,z:q.z});this.wq_move(p,q,t);return}q.mb-=d;q.x=r2(x.x);q.z=r2(x.z)}
      Object.assign(q,{y:r2(Math.max(-300,Math.min(9000,x.y))),a:r2(Math.atan2(Math.sin(x.a),Math.cos(x.a))),p:num(x.p)?r2(Math.max(-1.6,Math.min(1.6,x.p))):q.p,s:x.s&32767,tm:Number.isInteger(x.t)&&x.t>=0&&x.t<2e9?x.t:t%1e9|0});if(typeof x.g=='string'&&G.wk.wq_isg(x.g))q.g=x.g;const run=p.st.wk.run;
      if(Array.isArray(x.c)&&x.c.length==5&&num(...x.c)){const d=q.c?Math.hypot(x.c[0]-q.c[0],x.c[1]-q.c[1]):Math.hypot(x.c[0]-q.x,x.c[1]-q.z);if(d<=(q.c?q.wq_cb+3:SEE)){if(q.c)q.wq_cb-=d;q.c=[...x.c.slice(0,3).map(r2),Math.round(x.c[3]*1e3)/1e3,r2(Math.max(-9,Math.min(FAST,x.c[4]))),p.st.wk.car?.gun|0];if(run)run.car=[q.c[0],q.c[1],q.c[3]]}}
      if(run){run.x=q.x;run.z=q.z;run.t1=t;p.dirty=1}
      if(t-q.nt>1000||t<q.nt||Math.hypot(q.x-q.nx,q.z-q.nz)>6)look(this,p,q,t);spread(this,p,q,t);flow(this,q,p.id,t);this.wq_move(p,q,t)},
    /* sit down in a car: d = whose car, i = 0 wheel (owner only), 1 gun, 2 beside or behind the driver, 3 and 4 the back (which ones there are depends on the car). d 0 = get out. More of the cars is in wo_car.js */
    wseat(p,x){const q=at(this,p),d=Number(x.d)||0,i=x.i|0;if(!q)throw 'You are not outside';if(!d){const h=out(this,p.id);if(h)crew(this,h);return 0}if(!CS(this,d).includes(i))throw 'Not allowed';
      const mine=d==p.id,o=this.wk.get(d);if(!o?.c)throw 'The car is gone';if(!mine){if(!p.clan||this.get(d).clan!=p.clan)throw 'Only clan mates can get in';if(!i)throw 'Only the owner can drive'}
      if(o.cr[i]&&o.cr[i]!=p.id)throw 'This seat is taken';if(q.seat?.d!=d){if(Math.hypot(o.c[0]-q.x,o.c[1]-q.z)>9)throw 'Too far away';if(Math.abs(o.c[4])>5)throw 'The car is too fast'}
      const h=out(this,p.id);o.cr[i]=p.id;q.seat={d,i};crew(this,d,mine?0:p.id);if(h&&h!=d)crew(this,h);return 1},
    /* the dead that walk on my phone, for those near me: u = [[number,kind,x,z,height,angle,health 0 to 100]], d = who died. The list is remembered: only what was told can bite (wo_pvp.js) */
    wzed(p,x){const q=at(this,p),t=now(this);if(!q||q.gone||!q.see.size)return;const u=[],M=q.zl??=new Map();if(Array.isArray(x.u))for(const e of x.u.slice(0,30))if(Array.isArray(e)&&e.length>=7&&e.length<10&&Number.isInteger(e[0])&&typeof e[1]=='string'&&Object.hasOwn(G.Z,e[1])&&num(...e.slice(2))&&Math.hypot(e[2]-q.x,e[3]-q.z)<220){
        let z=M.get(e[0]);if(z&&(z.k!=e[1]||Math.hypot(e[2]-z.x,e[3]-z.z)>9*Math.min(3,(t-z.t)/1000)+4))z=null;if(!z)M.set(e[0],z={k:e[1],t0:t});z.x=e[2];z.z=e[3];z.t=t;u.push(e)}if(M.size>60)for(const[k,z]of M)if(t-z.t>4000)M.delete(k);while(M.size>120)M.delete(M.keys().next().value);
      const d=Array.isArray(x.d)?x.d.slice(0,40).filter(Number.isInteger):[];for(const i of d)M.delete(i);const m={t:'wz',id:p.id,u,d};for(const id of q.see){const o=this.wk.get(id);if(o?.vw.has(p.id)&&Math.hypot(o.x-q.x,o.z-q.z)<130)this.send(id,m)}}
  });for(const k of['wpos','wseat','wzed'])QUIET.add(k);
  const me0=World.prototype.me;World.prototype.me=function(p){if(this.wqq==p.id){this.wqq=0;return}return me0.call(this,p)};
  World.prototype.wq_at=function(p){return at(this,p)};World.prototype.wq_tell=function(q,id){for(const o of q.see)if(this.wk.get(o)?.vw.has(id))tell(this,o,id,q)};
  World.prototype.walkOff=function(p){const q=this.wk?.get(p.id);if(!q)return;const h=out(this,p.id);for(const id of q.cr)if(id&&id!=p.id){out(this,id);this.send(id,{t:'wseat',d:0})}this.wk.delete(p.id);if(h&&h!=p.id)crew(this,h);for(const id of q.see){const o=this.wk.get(id);o?.see.delete(p.id);o?.vw.delete(p.id);o?.oq.delete(p.id);this.send(id,{t:'woff',id:p.id})}};
  const bye=World.prototype.bye;World.prototype.bye=function(c){const id=c.id&&this.on.get(c.id)==c?c.id:0,p=id&&this.get(id);bye.call(this,c);/* in the middle of a fight the body stays for a while */if(p&&!this.wq_stay(p))this.walkOff(p)};
  /* bullets fired outside are taken from the store by day too, not only while a night is fought at home */
  const night=OPS.night;OPS.night=function(p,x){if(p.st.wk?.run&&x.a>0){p.st.s.ammo=Math.max(0,p.st.s.ammo-Math.min(3000,+x.a));p.dirty=1;x={...x,a:0}}return night.call(this,p,x)};
}
