// Making things outside: the server looks if a workbench of the player or of their clan stands close by (camps: wo_build.js)
import {G} from './rules.gen.js';
export default function(World,OPS){
  const walk=OPS.walk;OPS.walk=function(p,x){const q=this.wk?.get(p.id);
    /* q.wb: the camps this walker sees, camp -> 1 if it is theirs. Places of pieces are in half units */
    G.wk.benchAt=(X,Z)=>{for(const[i,mine]of q?.wb||[]){const c=mine&&this.wpC?.get(i);if(c?.l)for(const e of c.l.values())if(e.k=='bench'&&Math.hypot(e.x/2-X,e.z/2-Z)<7)return true}return false};
    try{return walk.call(this,p,x)}finally{G.wk.benchAt=undefined}};
}
