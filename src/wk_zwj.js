/* ---------- walking: the newer kinds of dead join the ones outside. How often each is met by day and by night is written on the kind itself (Z[k].day, Z[k].night in sim.js) ---------- */
for(const k in Z)for(const t of['day','night'])if(Z[k][t]&&!WKZ_[t][k])WKZ_[t][k]=Z[k][t];
/* the bodies are made ready one by one when a walk starts, so the first crowd does not stutter */
wkMod({name:'zwj',start(){wj_early(['walker','runner','crawler','hound'],LOWQ);wj_early(['walker','runner','soldier','stalker','spitter'],0)},stop(){}});
