/* ---------- walking: how every gun behaves when you carry it yourself. The phone and the server read the same table ----------
   What a bullet does comes from the gun and its level (gunHit); what is here is how it handles.
   n: how it works ('auto', 'semi', 'bolt', 'pump', 'one' shot and reload, 'belt', 'spin' up first, 'fire' a stream of flame). rt: seconds between two shots. mg: shots in the magazine. rl: seconds for a reload (each: seconds for one round, they go in one by one)
   sp: how far shots stray, standing still (radians). mv: more of that at a full run. bl, bm: more with every shot, and the most. rc, ry: how much one shot lifts and swings your aim. cap: the most it climbs
   R: how far a bullet flies. f0, f1, fm: full damage up to f0, falling to fm of it at f1. hd, lg: head and legs. m: damage of one bullet against gunHit. pel: pellets. nz: how far it is heard. dr: seconds to raise it. v, gr: speed and fall of a grenade or rocket */
const WFG={
  pistol:{n:'semi',rt:.26,mg:12,rl:1.5,sp:.011,mv:.022,bl:.006,bm:.03,rc:.013,ry:.005,cap:.07,R:70,f0:14,f1:42,fm:.5,hd:2.4,lg:.75,m:1,nz:32,dr:.28},
  hunt:{n:'bolt',rt:1,mg:5,rl:.62,each:1,sp:.004,mv:.04,bl:.01,bm:.02,rc:.04,ry:.008,cap:.09,R:170,f0:70,f1:150,fm:.75,hd:3,lg:.8,m:1.5,nz:52,dr:.5},
  smg:{n:'auto',rt:.085,mg:32,rl:1.9,sp:.014,mv:.016,bl:.0032,bm:.034,rc:.0062,ry:.005,cap:.085,R:60,f0:12,f1:34,fm:.45,hd:2,lg:.8,m:.8,nz:34,dr:.35},
  shot:{n:'pump',rt:.85,mg:6,rl:.52,each:1,sp:.045,mv:.012,bl:.004,bm:.01,rc:.052,ry:.012,cap:.12,R:30,f0:6,f1:24,fm:.25,hd:1.5,lg:.8,m:.27,pel:8,nz:50,dr:.45},
  ak:{n:'auto',rt:.12,mg:30,rl:2.3,sp:.009,mv:.03,bl:.0045,bm:.04,rc:.0118,ry:.0062,cap:.13,R:110,f0:32,f1:85,fm:.6,hd:2.4,lg:.75,m:.95,nz:46,dr:.5},
  carbine:{n:'auto',rt:.1,mg:30,rl:2.05,sp:.006,mv:.024,bl:.003,bm:.026,rc:.0072,ry:.0034,cap:.09,R:120,f0:36,f1:90,fm:.6,hd:2.4,lg:.75,m:.95,nz:40,dr:.42},
  sniper:{n:'bolt',rt:1.45,mg:5,rl:2.9,sp:.0015,mv:.07,bl:.01,bm:.02,rc:.07,ry:.012,cap:.12,R:240,f0:120,f1:220,fm:.8,hd:3.2,lg:.85,m:1,nz:62,dr:.75},
  mg:{n:'belt',rt:.11,mg:100,rl:4.6,sp:.013,mv:.05,bl:.0022,bm:.03,rc:.0085,ry:.008,cap:.1,R:110,f0:36,f1:90,fm:.6,hd:2,lg:.8,m:1.35,nz:55,dr:.9},
  gl:{n:'one',rt:.3,mg:1,rl:1.9,sp:.006,mv:.03,bl:0,bm:0,rc:.05,ry:.01,cap:.08,R:120,f0:99,f1:100,fm:1,hd:1,lg:1,m:1,nz:36,dr:.55,v:27,gr:9.5},
  flame:{n:'fire',rt:.115,mg:60,rl:3.6,sp:.03,mv:.02,bl:0,bm:0,rc:.0012,ry:.002,cap:.02,R:7.5,f0:4,f1:7.5,fm:.5,hd:1,lg:1,m:.62,nz:16,dr:.7},
  rpg:{n:'one',rt:.3,mg:1,rl:3.2,sp:.005,mv:.05,bl:0,bm:0,rc:.03,ry:.012,cap:.08,R:220,f0:219,f1:220,fm:1,hd:1,lg:1,m:1,nz:66,dr:.9,v:46,gr:1.6},
  mini:{n:'spin',rt:.05,mg:200,rl:5.4,sp:.022,mv:.05,bl:.0008,bm:.016,rc:.0036,ry:.006,cap:.06,R:90,f0:26,f1:75,fm:.5,hd:1.8,lg:.8,m:1.1,nz:60,dr:1.1},
  /* the gun on the back of the truck: no magazine, but it gets hot */
  mount:{n:'mount',rt:.12,mg:0,rl:0,sp:.008,mv:0,bl:.0012,bm:.016,rc:.0026,ry:.0035,cap:.03,R:150,f0:50,f1:130,fm:.65,hd:2.2,lg:.8,m:1,nz:60,dr:0}};
/* what is left of a bullet's force after d units, and by where it hits: hy is the height on the body from 0 to 1 */
const wf_fall=(g,d)=>d<=g.f0?1:d>=g.f1?g.fm:1-(1-g.fm)*(d-g.f0)/(g.f1-g.f0),wf_part=(g,hy)=>hy>.76?g.hd:hy<.34?g.lg:1;
/* the most one trigger pull can do to somebody: the server may use it to check what a phone says */
const wf_most=(k,own=1)=>{const g=WFG[k];return g?Math.ceil((own?gunHit(k):GUN[k].d*3.25)*g.m*(g.pel||1)*g.hd):0};
Object.assign(WKSV,{guns:WFG,gunMost:wf_most});
/* a grenade leaves the bag of the trip first, then the stores */
Object.assign(WKACT,{wf_nade(e){const r=WS.run;if(!r)throw 'You are not outside';const own=r.bag.grenade>0?r.bag:bag;if(!(own.grenade>0))throw 'You do not have that';own.grenade--;return own.grenade+1}});
