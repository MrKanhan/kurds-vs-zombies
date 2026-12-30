// Air drops: the rule (src/wr_drop.js) knows where they are. The server only remembers who opened one first, in memory and in a small table
import {G} from './rules.gen.js';
export default function(World,OPS,QUIET){
  /* the opened ones that still stand: id -> [who, when it is gone] */
  const book=w=>{if(!w.drp){w.sql('CREATE TABLE IF NOT EXISTS drops(id TEXT PRIMARY KEY,pid INTEGER,t INTEGER) WITHOUT ROWID');w.drp=new Map(w.sql('SELECT id,pid,t FROM drops WHERE t>?',w.now()).map(r=>[r.id,[r.pid,r.t]]));w.drq=[]}return w.drp};
  const walk=OPS.walk;OPS.walk=function(p,x){if(String(x.n)!='drop')return walk.call(this,p,x);const M=book(this),d=G.wk.dropOf(String(x.a?.[0])),o=d&&M.get(d.id);if(o&&o[0]!=p.id)throw 'Somebody opened it first';if(this.wk?.get(p.id)?.seat)throw 'Get out of the car first';
    /* nothing in here waits for anything, so two players can never both be first */
    const r=walk.call(this,p,x);if(r?.L&&!o){const now=this.now(),end=d.t0+G.wk.WO.life;for(const[k,q]of M)if(q[1]<now)M.delete(k);M.set(d.id,[p.id,end]);this.drq.push([d.id,p.id,end]);this.later();/* one short message per opened crate: also to those who are still on their way */for(const id of this.wk.keys())this.send(id,{t:'wdrop',id:d.id,by:p.id})}return r};
  /* which ones are open. Asked for when a walk starts or the connection is back */
  OPS.wdrop=function(){const now=this.now(),L=[];for(const[k,q]of book(this))if(q[1]>now)L.push([k,q[0]]);return L.slice(0,80)};QUIET.add('wdrop');
  /* written together with the players, so a crate is never marked open without its goods */
  const fl=World.prototype.flush;World.prototype.flush=function(){fl.call(this);const q=this.drq;if(!q?.length)return;this.drq=[];for(const r of q)this.sql('INSERT OR IGNORE INTO drops(id,pid,t) VALUES(?,?,?)',...r);this.sql('DELETE FROM drops WHERE t<?',this.now())};
}
