// What players build outside. One row of the database is one camp: owner, square of the map, last visit and all its pieces. Camps are read when a walker comes near, forgotten when nobody is there,
// and written together with everything else in flush(). The rules are in src/wr_build.js
import {G} from './rules.gen.js';
const SEE=150,LOSE=200,SQ=128,H=36e5,sq=(x,z)=>Math.floor(x/SQ)+','+Math.floor(z/SQ),int=Number.isInteger;
export default function(World,OPS,QUIET){
  const B=G.wk.build,clanOf=(w,id)=>w.idx.get(id)?.clan||0,mate=(w,p,c)=>c.o==p.id||!!p.clan&&clanOf(w,c.o)==p.clan;
  /* the heads of all camps stay in memory: {i,o,x,z,t,k: how many pieces,n: next number,l: pieces or null when not read yet,w: must be written} */
  const all=w=>{if(w.wpC)return w.wpC;w.sql('CREATE TABLE IF NOT EXISTS wpcamp(id INTEGER PRIMARY KEY,o INTEGER,q TEXT,x REAL,z REAL,t INTEGER,k INTEGER,d TEXT)');w.wpC=new Map();w.wpQ=new Map();w.wpT=0;for(const r of w.sql('SELECT id,o,x,z,t,k FROM wpcamp'))put(w,{i:r.id,o:r.o,x:r.x,z:r.z,t:r.t,k:r.k,n:0,l:null,w:0});return w.wpC};
  const put=(w,c)=>{w.wpC.set(c.i,c);const k=sq(c.x,c.z);w.wpQ.get(k)?.add(c)||w.wpQ.set(k,new Set([c]))};
  const drop=(w,c)=>{w.wpC.delete(c.i);w.wpQ.get(sq(c.x,c.z))?.delete(c);w.sql('DELETE FROM wpcamp WHERE id=?',c.i);cast(w,c,{off:1});for(const q of w.wk?.values()||[]){q.wb?.delete(c.i);q.wbs=0}};
  const body=(w,c)=>{if(!c.l){const r=w.sql('SELECT d FROM wpcamp WHERE id=?',c.i)[0],d=r?JSON.parse(r.d):{n:1,p:[]};c.n=d.n;c.l=new Map(d.p.map(e=>[e[0],B.open(e)]))}return c};
  const near=(w,x,z,r)=>{all(w);const L=[],now=w.now();for(let i=Math.floor((x-r)/SQ);i<=Math.floor((x+r)/SQ);i++)for(let j=Math.floor((z-r)/SQ);j<=Math.floor((z+r)/SQ);j++)for(const c of[...w.wpQ.get(i+','+j)||[]])if(now-c.t>B.OLD)drop(w,c);else if(Math.hypot(c.x-x,c.z-z)<r)L.push(c);return L};
  const cast=(w,c,m,not)=>{const s=JSON.stringify({t:'wbld',c:c.i,...m});for(const[id,q]of w.wk||[])if(id!=not&&q.wb?.has(c.i))w.on.get(id)?.send(s)};
  const mark=(w,c)=>{c.w=1;c.k=c.l.size;w.later()};
  /* what the rules need to know. Nothing in it comes from the phone */
  const env=(w,p,q)=>({t:w.now(),x:q.x,z:q.z,y:q.y,me:p.id,camps:near(w,q.x,q.z,75).map(c=>body(w,c)),mate:c=>mate(w,p,c),count:o=>{let n=0,k=0;for(const c of w.wpC.values())if(c.o==o){k++;n+=c.l?c.l.size:c.k}return{n,c:k}},walkers:[...w.wk].filter(([id,o])=>id!=p.id&&Math.hypot(o.x-q.x,o.z-q.z)<14).map(([,o])=>[o.x,o.z,o.y]),
    add(c){c.i=w.sql('INSERT INTO wpcamp(o,q,x,z,t,k,d) VALUES(?,?,?,?,?,0,?) RETURNING id',c.o,sq(c.x,c.z),c.x,c.z,c.t,'{"n":1,"p":[]}')[0].id;put(w,c);for(const o of w.wk.values())if(Math.hypot(o.x-c.x,o.z-c.z)<SEE)o.wbs=0;return c},touch:c=>mark(w,c)});
  const head=(w,p,c)=>[c.o,w.idx.get(c.o)?.name||'',mate(w,p,c)?1:0,c.x,c.z];
  /* tell a walker which camps came into sight, which are gone, and where the camps of the own clan are */
  const look=(w,p,q)=>{const now=w.now(),first=!q.wb;q.wb??=new Map();q.wbx=q.x;q.wbz=q.z;q.wbt=now;q.wbs??=0;all(w);const L=near(w,q.x,q.z,SEE);if(first)w.send(p.id,{t:'wbld',all:L.map(c=>c.i)});
    for(const c of L){const mt=mate(w,p,c)?1:0;if(mt&&now-c.t>6*H&&Math.hypot(c.x-q.x,c.z-q.z)<60){body(w,c);c.t=now;mark(w,c)}const o=q.wb.get(c.i);if(o==null)w.send(p.id,{t:'wbld',c:c.i,h:head(w,p,c),l:[...body(w,c).l.values()].map(e=>B.pack(e))});else if(o!=mt)w.send(p.id,{t:'wbld',c:c.i,h:head(w,p,c)});q.wb.set(c.i,mt)}
    for(const i of[...q.wb.keys()]){const c=w.wpC.get(i);if(!c||Math.hypot(c.x-q.x,c.z-q.z)>LOSE){q.wb.delete(i);w.send(p.id,{t:'wbld',c:i,off:1})}}
    const my=[];for(const c of w.wpC.values())if(mate(w,p,c))my.push([c.x,c.z,c.o==p.id?1:0]);const s=JSON.stringify(my);if(s!=q.wbm){if(q.wbm||my.length)w.send(p.id,{t:'wbld',my:my.slice(0,60)});q.wbm=s}};
  const see=(w,p)=>{const q=w.wk?.get(p.id);if(q&&(!q.wb||!q.wbs||q.wbc!=(p.clan||0)||w.now()-q.wbt>1e4||Math.hypot(q.x-q.wbx,q.z-q.wbz)>12)){q.wbc=p.clan||0;look(w,p,q);q.wbs=1}};
  /* a bucket that fills with r a second up to m. Says how much of n may be taken */
  const take=(w,q,k,n,r,m)=>{const now=w.now(),b=(q.wbb??={})[k]??={v:m,t:now};b.v=Math.min(m,b.v+(now-b.t)/1000*r);b.t=now;const g=Math.max(0,Math.min(n,b.v));b.v-=g;return g};
  const pos=OPS.wpos;OPS.wpos=function(p,x){pos.call(this,p,x);see(this,p)};
  Object.assign(OPS,{
    /* o = what to do (see wp_OP), a = its numbers. The answer carries the bag, so the whole game need not be sent */
    wbld(p,x){const q=this.wk?.get(p.id),op=String(x.o);if(!q||!p.st.wk?.run)throw 'You are not outside';if(take(this,q,'o',1,5,12)<1)throw 'Too fast. Wait a moment.';see(this,p);const v=env(this,p,q);let r,b;
      if(B.BAG.has(op))this.run(p,S=>{r=B.run(v,op,x.a);b={bag:{...G.WS.run.bag},am:S.ammo}});else r=B.run(v,op,x.a);if(b){b.st={};for(const k of['wood','stone','ore','fiber','steel','gear'])b.st[k]=p.st.bag[k]||0}
      const c=r.c,m={};if(r.l)m.l=r.l.map(e=>B.pack(e));if(r.d)m.d=r.d;if(r.l||r.d)cast(this,c,m,p.id);if(c&&!c.l.size)drop(this,c);if(c&&!q.wb.has(c.i)&&c.l.size){q.wbs=0;see(this,p)}return{c:c?.i,...m,r:r.r,b}},
    /* hits on what somebody built: k 'g' bullets, 'x' a blast, 'z' the dead on my phone. l = [[camp,piece,damage]]. The gun in the saved game says how much is possible */
    wbhit(p,x){const q=this.wk?.get(p.id),k=x.k;if(!q||!p.st.wk?.run||!Array.isArray(x.l)||!['g','x','z'].includes(k)||take(this,q,'h',1,8,16)<1)return;const L=x.l.slice(0,k=='x'?14:8).filter(e=>Array.isArray(e)&&e.length==3&&int(e[0])&&int(e[1])&&Number.isFinite(e[2])&&e[2]>0);if(!L.length)return;
      const s=p.st.s.weapon,g=q.seat?.i==1?{d:80,ps:480,R:120}:B.gun(s,p.st.g[s]?.[0]||1),R=k=='z'?60:g.R;if(k=='x'&&take(this,q,'x',1,1.1,2)<1)return;const camps=new Map(near(this,q.x,q.z,R+45).map(c=>[c.i,c])),v={touch:c=>mark(this,c)},T=new Map(),D=k=='x'?g.sp?g.d:150:0;let spill=null,p0=null;
      for(const[ci,pi,d0]of L){const c=camps.get(ci);if(!c)continue;const e=body(this,c).l.get(pi);if(!e||k!='z'&&mate(this,p,c))continue;if(Math.hypot(e.x/2-q.x,e.z/2-q.z)>R)continue;if(k=='x'){p0??=e;if(Math.hypot(e.x-p0.x,e.z-p0.z)>28)continue}
        const d=k=='x'?Math.min(d0,D):k=='z'?take(this,q,'z',d0,60,160):take(this,q,'g',d0,g.ps,g.ps*1.2+g.d);if(d<=0)continue;const h0=e.h,r=B.hurt(v,c,e,d,k),m=T.get(c)||T.set(c,{l:new Map(),d:[]}).get(c);
        if(r.d){m.d.push(...r.d);if(r.r&&k!='z')for(const n in r.r)(spill??={})[n]=(spill[n]||0)+r.r[n]}else{const M=B.max(e.k,e.m)/8;if(Math.ceil(h0/M)!=Math.ceil(e.h/M))m.l.set(e.i,e)}
        if(k!='z'&&this.now()-(c.al||0)>6e4){c.al=this.now();for(const i of this.members(clanOf(this,c.o)||-1).map(i=>i.id).concat(c.o))this.send(i,{t:'toast',x:'Your camp is under attack',bad:1})}}
      for(const[c,m]of T){for(const i of m.d)m.l.delete(i);if(m.l.size||m.d.length)cast(this,c,{l:[...m.l.values()].map(e=>B.pack(e)),d:m.d});if(!c.l.size)drop(this,c)}
      if(spill){let got;this.run(p,()=>{got=B.spill(spill)});if(got.length)this.send(p.id,{t:'wbld',got,bag:p.st.wk.run.bag})}}
  });QUIET.add('wbld');QUIET.add('wbhit');
  /* all changed camps in one go. Once an hour the old ones are cleared away */
  const fl=World.prototype.flush;World.prototype.flush=function(){fl.call(this);if(!this.wpC)return;const now=this.now(),W=[...this.wk?.values()||[]];if(now-this.wpT>H){this.wpT=now;for(const c of[...this.wpC.values()])if(now-c.t>B.OLD)drop(this,c)}
    for(const c of this.wpC.values()){if(c.w){c.w=0;this.sql('UPDATE wpcamp SET t=?,k=?,d=? WHERE id=?',c.t,c.l.size,JSON.stringify({n:c.n,p:[...c.l.values()].map(e=>B.pack(e,1))}),c.i)}if(c.l&&!W.some(q=>Math.hypot(q.x-c.x,q.z-c.z)<300))c.l=null}};
}
