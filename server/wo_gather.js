// Trees, rocks and bushes that somebody took away: everybody near sees them gone. Kept in memory only; each player's own list is saved with the walk
import {G} from './rules.gen.js';
const NEAR=330;
export default function(World,OPS,QUIET){
  const walk=OPS.walk,all=w=>w.wbn??=new Map();
  OPS.walk=function(p,x){if(String(x.n)!='gather')return walk.call(this,p,x);G.wk.gatUse(all(this));const r=walk.call(this,p,x),id=String(x.a[0]),q=this.wk?.get(p.id),c=all(this).get(id);
    /* the others: chips and swings for those who see me, the fall for all who can see the place */
    if(q&&c)for(const[o,w]of this.wk)if(o!=p.id&&(q.see.has(o)||r.x&&Math.hypot(w.x-c.x,w.z-c.z)<NEAR))this.send(o,{t:'wgat',by:p.id,id,n:x.a[1],g:c.g,d:Math.round(c.d*1000)/1000});return r};
  /* what is gone around me? Asked when a walk begins and after every long way */
  OPS.wgat=function(p){const q=this.wk?.get(p.id),t=this.now(),M=all(this),L=[];if(!q||t-(q.gq||0)<1500)return 0;q.gq=t;
    /* after a restart of the server the list is empty: what this player took is put back on it */
    const own=p.st.wk?.gat?.g;if(own)for(const id of Object.keys(own).slice(-90)){if(M.get(id)?.g)continue;const m=/^(-?\d{1,5}),(-?\d{1,5})n/.exec(id);if(!m||Math.hypot((+m[1]+.5)*64-q.x,(+m[2]+.5)*64-q.z)>NEAR)continue;const c=G.wkNode(id);if(c&&G.wk.gatAlive(c,own[id],t)){G.wk.gatUse(M);G.wk.gatNote(c,1,own[id],t)}}
    const now=G.wk.gatMin(t);for(const[id,c]of M)if(c.g&&now-c.g<480&&Math.hypot(c.x-q.x,c.z-q.z)<NEAR){L.push([id,c.g]);if(L.length>299)break}return L};
  QUIET.add('wgat');
}
