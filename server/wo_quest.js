// Daily tasks that only the server can count, because the rule itself runs in another server part: riding with a clan mate and building outside. The rest is counted in src/wr_quest.js
import {G} from './rules.gen.js';
export default function(World,OPS,QUIET){
  /* one more for today's task k, but only while it is on today's list and not full. The player's phone is told */
  const count=(w,p,k)=>{let on=0;w.run(p,()=>{const t=G.wk.quest.tasks().find(t=>t[0]==k);if(t&&(G.wk.quest.DAY.p[k]||0)<t[2]){on=1;G.track(k)}});if(on)w.pushMe(p)};
  const seat=OPS.wseat;OPS.wseat=function(p,x){const r=seat.call(this,p,x),d=Number(x?.d)||0;/* r is only true when somebody really sat down; the seat itself already checked the clan */if(r&&d&&d!=p.id&&this.wk?.get(p.id)?.seat?.d==d){count(this,p,'ride');const o=this.get(d);if(o)count(this,o,'ride')}return r};
  const bld=OPS.wbld;if(bld)OPS.wbld=function(p,x){const r=bld.call(this,p,x);if(x?.o=='put')count(this,p,'build');return r};
}
