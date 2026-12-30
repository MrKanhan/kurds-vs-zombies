// Teleport: the rule (src/wr_tele.js) counts the ten seconds and picks the spot. Here the walker and the car are put there, and everybody near the old and the new place is told
export default function(World,OPS){
  const walk=OPS.walk;OPS.walk=function(p,x){if(String(x.n)!='tele')return walk.call(this,p,x);const q=this.walkAt(p),op=x.a?.[0];if(!q||q.gone)throw 'You are not outside';
    if(op!==0&&(q.seat||q.s&2))throw 'Get out of the car first';if(op===2&&q.cr.some(Boolean))throw 'Somebody sits in your car';
    const r=walk.call(this,p,x);if(op!==2||!r||typeof r!='object')return r;
    q.x=q.px=r.x;q.z=q.pz=r.z;q.mb=q.wq_cb=20;q.h=[];q.zl?.clear();if(r.c&&q.c)q.c=[r.x+3.4,r.z,q.c[2],0,0,q.c[5]];q.nt=0;p.dirty=1;this.later();return r};
}
