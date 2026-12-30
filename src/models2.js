/* ---------- heroes, more zombies, the eagle, more items, road scenery ---------- */
const HL={ // look of each hero: cloth, trousers, belt; hat; gun
  kawan:{c:['#7a2f22','#3a2420','#f5b52e'],hat:'turbanred',m:'#3a2a22',beard:'#3a2a22',gun:'hammer',cape:'#c9301f',pad:'#c8902c',apron:1},
  rojda:{c:['#2f5a48','#24382f','#f5b52e'],hat:'hair',hair:'#2a1a14',scarf:'#e8b83a',gun:'sniper',cape:'#1f7a5a',pad:'#3f7a60'},
  siyar:{c:['#28497a','#1c2f52','#e9d9a8'],hat:'turban',m:'#1d1210',gun:'carbine',cape:'#f0e4c4',pad:'#d8a63a',horse:['#8a5a34','#2c1a12','#c9301f']},
  zerin:{c:['#f1efe6','#5d8a86','#17a06b'],hat:'hair',hair:'#5a3018',scarf:'#17a06b',gun:'pistol',cross:1},
  baz:{c:['#8a5a24','#4d3318','#c9301f'],hat:'helmet',hc:'#5d6b42',m:'#2a1a12',gun:'rpg',pad:'#5d6b42'},
  shilan:{c:['#6a3a86','#3c2350','#f5b52e'],hat:'hair',hair:'#120c10',scarf:'#d8408a',gun:'mg',pad:'#8a5ab0',belt2:1},
  hemin:{c:['#c98a1f','#4a4a52','#333d47'],hat:'helmet',hc:'#f5b52e',gun:'shot',goggles:1,tools:1},
  nazdar:{c:['#3a3f4a','#23262e','#1f8a98'],hat:'hair',hair:'#7a4a22',scarf:'#1f8a98',gun:'smg',cape:'#1f8a98',horse:['#2c2a30','#141216','#1f8a98']}
};
function horse(m,[hc,mane,cloth]){for(const[x,z,b]of[[-.13,.34,3],[.13,.34,4],[-.13,-.38,4],[.13,-.38,3]]){m.limb(b,x,.62,z);m.rod([x,.64,z],[x,.32,z+(z<0?-.05:.02)],.085,hc,a8_LE,.055);m.rod([x,.32,z+(z<0?-.05:.02)],[x,.07,z],.05,hc,a8_LE,.04);m.cyl(x,0,z,.06,.05,.08,mane)}
  m.limb(0);m.at(0,.74,-.02);m.ball(0,0,0,.235,hc,a8_LE,.95,2.05,14);m.o();m.box(-.25,.66,-.26,.5,.3,.42,cloth,CL,.07);m.box(-.255,.67,-.24,.51,.05,.38,C.gold,CL,.01);
  m.limb(5,0,.85,.38);m.rod([0,.8,.36],[0,1.22,.66],.15,hc,a8_LE,.1);m.rod([0,1.22,.62],[0,1.08,.94],.1,hc,a8_LE,.065);m.ball(0,1.07,.94,.07,hc,a8_LE);for(const s of[-1,1]){m.loc(new T3.ConeGeometry(.035,.13,6),s*.06,1.36,.6,hc,a8_LE);m.ball(s*.08,1.2,.74,.022,'#120c0a')}for(let i=0;i<6;i++)m.ball(0,.94+i*.075,.36+i*.045,.075,mane,HR,1.2,.8,7);m.rod([-.09,1.12,.8],[.09,1.12,.8],.018,C.gold,MT);
  m.limb(0);m.rod([0,.84,-.48],[0,.72,-.68],.06,mane,HR,.075);m.rod([0,.72,-.68],[0,.36,-.72],.075,mane,HR,.03)}
function heroHead(m,h){const hy=1;
  if(h.hat=='turban'||h.hat=='turbanred'){const c=h.hat=='turban'?C.white:'#d8402c';m.loc(new T3.TorusGeometry(.17,.085,8,18).rotateX(Math.PI/2),0,1.12,0,c,CL);m.loc(new T3.TorusGeometry(.13,.07,8,16).rotateX(Math.PI/2),0,1.2,0,c,CL);m.ball(0,1.18,0,.15,'#241a18',CL,.8);for(let i=0;i<16;i++){const a=i/16*6.283;m.ball(Math.cos(a)*.25,1.12,Math.sin(a)*.25,.02,h.hat=='turban'?'#20242a':C.gold,PL,1,1,5)}m.ball(0,1.15,.25,.04,C.gold,MT);m.at(.13,1,-.18,.3,0,.2);m.box(-.06,-.3,-.02,.13,.36,.04,c,CL,.015);m.o()}
  if(h.hat=='hair'){m.ball(0,1.05,-.03,.212,h.hair,HR,1.03);m.ball(0,1.13,.06,.16,h.hair,HR,.6);for(let i=0;i<7;i++)m.ball(.06+Math.sin(i)*.02,.95-i*.075,-.21-i*.008,.075-i*.006,h.hair,HR,1,1,8);m.ball(.07,.42,-.27,.045,h.scarf,CL);m.loc(new T3.TorusGeometry(.205,.032,6,18).rotateX(Math.PI/2-.25),0,1.12,0,h.scarf,CL);for(let i=0;i<7;i++){const a=-1+i*.33;m.ball(Math.sin(a)*.215,1.115,Math.cos(a)*.215,.022,C.gold,MT,1,1,6)}}
  if(h.hat=='helmet'){m.ball(0,1.07,0,.225,h.hc,MT,.95);m.cyl(0,1.02,0,.235,.235,.04,h.hc,MT,18);m.box(-.17,.96,-.18,.04,.16,.2,C.wood2,CL,.01);m.box(.13,.96,-.18,.04,.16,.2,C.wood2,CL,.01)}
  if(h.goggles){for(const s of[-1,1]){m.at(s*.08,1.12,.19,Math.PI/2);m.cyl(0,-.03,0,.065,.065,.06,C.dark,MT,12);m.cyl(0,.03,0,.05,.05,.012,'#7fe0ff',GLO,12)}m.o()}
  if(h.beard){m.ball(0,.9,.11,.12,h.beard,HR,1.1,.8);m.ball(0,.82,.13,.07,h.beard,HR,1.3)}if(h.hat=='hair')m.ball(0,.915,.185,.026,'#b8443c',PL,.5)}
function heroGear(m,h){m.limb(0);if(h.pad)for(const s of[-1,1]){m.ball(s*.235,.84,0,.1,h.pad,MT,.75);m.ball(s*.235,.88,0,.035,C.gold,MT)}
  if(h.cape){m.at(0,.86,-.17,.16,0,0);for(let i=0;i<5;i++)m.box(-.24+i*.096,-.62-Math.abs(i-2)*-.03,-.02-(i%2)*.02,.098,.62,.03,h.cape,CL,.012);m.box(-.24,-.6,-.045,.48,.05,.03,C.gold,CL,.01);m.o()}
  if(h.scarf)m.loc(new T3.TorusGeometry(.13,.05,7,14).rotateX(Math.PI/2),0,.86,.01,h.scarf,CL);
  if(h.apron){m.box(-.14,.42,.16,.28,.36,.04,'#5a3a22',CL,.02);m.box(-.05,.6,.2,.1,.1,.02,C.gold,MT,.01)}
  if(h.cross){m.box(-.04,.6,.17,.08,.18,.03,'#17a06b',GLO,.005);m.box(-.09,.65,.17,.18,.08,.03,'#17a06b',GLO,.005)}
  if(h.belt2)for(const q of[-1,1])for(let i=0;i<7;i++){m.at(q*(-.17+i*.055),.84-i*.05,.175,0,0,q*.7);m.box(-.015,-.05,0,.03,.1,.03,C.gold,MT,.005)}m.o();
  if(h.tools){m.cyl(.2,.34,.08,.03,.03,.24,C.steel,MT,8);m.box(-.27,.4,.02,.08,.12,.14,'#6b4a2c',CL,.02);m.box(-.16,.5,-.34,.32,.34,.14,C.gold,MT,.04);m.rod([.1,.8,-.3],[.12,1.35,-.34],.012,C.dark);m.ball(.12,1.36,-.34,.03,'#ff4a3a',GLO)}}
function heroGun(m,h){if(h.gun!='hammer')return GM[h.gun](m);m.at(.06,.6,.24,-.5,.4,.25);m.rod([0,-.4,0],[0,.62,0],.034,C.wood2,WD);m.box(-.27,.5,-.13,.54,.26,.26,C.steel,MT,.05);m.box(-.3,.56,-.15,.07,.14,.3,C.gold,MT,.02);m.box(.23,.56,-.15,.07,.14,.3,C.gold,MT,.02);m.ball(0,.63,.135,.06,'#ff7a1c',GLO);m.ball(0,.63,-.135,.06,'#ff7a1c',GLO)}
/* bodies of the new zombies */
function undeadBody(m,k,sk,sh,w){m.limb(0);wj_body(m,k,sk,sh,wj_now?.v??-1);
  if(k=='bomber'){m.ball(0,.56,.08,.36,sk,LF,1.02,.98,16);for(const[x,y,z,r]of[[.16,.7,.36,.09],[-.2,.52,.34,.11],[.05,.42,.42,.08],[.32,.5,.2,.08],[-.3,.74,.16,.07],[.1,.62,-.24,.1]])m.ball(x,y,z,r,'#d6ff4a',GLO);m.box(-.3,.3,-.2,.6,.09,.46,'#5a3a22',CL,.03)}
  if(k=='burner'){for(const[x,y,z,r]of[[0,.75,.16,.06],[.1,.58,.17,.05],[-.12,.62,.16,.045],[.17,.84,.05,.05],[-.2,.8,.03,.05],[0,.5,-.17,.07],[.08,.8,-.15,.06]])m.ball(x,y,z,r,'#ff6a18',GLO);m.rod([-.12,.86,.12],[.12,.5,.17],.018,'#ffb03a',GLO);m.rod([.1,.86,.12],[-.02,.6,.18],.014,'#ff8a2b',GLO)}
  if(k=='frost'||k=='ogre'){const B=k=='ogre'?1.5:1;for(const[x,y,z,a,b,l]of[[.2,.86,-.04,0,-.5,.34],[-.2,.86,-.04,0,.5,.3],[.1,.9,-.14,-.5,-.25,.4],[-.1,.9,-.14,-.5,.25,.36],[0,.74,-.2,-.9,0,.34]]){m.at(x*w,y,z,a,0,b);m.loc(new T3.ConeGeometry(.06*B,l*B,5),0,l*B/2,0,'#d8f6ff',MT)}m.o();if(k=='ogre'){m.loc(new T3.TorusGeometry(.24,.12,8,14).rotateX(Math.PI/2),0,.87,-.02,'#f4f8fa',LF);m.box(-.27,.36,-.2,.54,.2,.42,'#e6eef2',LF,.07)}}
  if(k=='shield'){m.limb(1,-.22,.82,0);m.at(-.02,.62,.6,-.06,.06,0);m.box(-.34,-.52,0,.6,1.06,.06,'#3f5a72',MT,.06);m.box(-.27,.16,.05,.46,.2,.03,'#a8dcea',MT,.01);m.box(-.27,-.28,.05,.46,.08,.02,C.gold,MT,.01);m.box(-.3,-.44,.05,.52,.05,.02,'#22303c',MT,.005);m.o();m.limb(0);m.box(-.2,.52,-.16,.4,.34,.34,'#2c3844',CL,.05)}
  if(k=='leaper'){for(const s of[-1,1]){m.limb(s<0?1:2,s*.22,.82,0);for(let i=-1;i<2;i++)m.rod([s*.17+i*.04,.8,.55],[s*.17+i*.06,.66,.82],.02,'#e8e0ee',PL,.004)}m.limb(0);for(let i=0;i<5;i++)m.loc(new T3.ConeGeometry(.04,.17,5).rotateX(-1),0,.5+i*.09,-.2,'#d8cfe4',PL)}
  if(k=='caller'){m.loc(new T3.ConeGeometry(.34,.86,12,1,true),0,.42,0,sh,CL);m.loc(new T3.TorusGeometry(.2,.06,8,14).rotateX(Math.PI/2),0,.87,0,'#1d3028',CL);m.limb(2,.22,.82,0);m.rod([.2,.12,.52],[.2,1.36,.46],.028,C.wood2,WD);m.ball(.2,1.46,.46,.13,'#cfe0b0',LF,1.05);m.ball(.15,1.47,.57,.04,'#7dff5a',GLO);m.ball(.25,1.47,.57,.04,'#7dff5a',GLO);for(let i=0;i<4;i++){const a=i*1.57;m.ball(.2+Math.cos(a)*.13,1.3,.46+Math.sin(a)*.13,.035,'#7dff5a',GLO)}for(let i=0;i<5;i++)m.ball(-.12+i*.06,.78-Math.abs(i-2)*-.02,.19,.04,'#e6ddc4',PL,1,1,6)}
  if(k=='crusher'){for(const s of[-1,1]){m.limb(s<0?1:2,s*.3,.82,0);m.at(s*.23,.78,.62,.3,0,0);m.box(-.2,-.2,-.2,.4,.4,.4,'#8d8578',BR,.07);m.o()}m.limb(0);m.box(-.34,.5,-.2,.68,.4,.42,'#8d8578',BR,.07);m.box(-.12,.6,.2,.24,.2,.04,'#ff8a2b',GLO,.02);for(const s of[-1,1]){m.ball(s*.36,.92,0,.17,'#a79f90',PS,.8);m.loc(new T3.ConeGeometry(.07,.24,6),s*.36,1.08,0,C.steel,MT)}m.rod([-.3,.5,.18],[.3,.84,.2],.035,C.steel2,MT);m.rod([.3,.5,.18],[-.3,.84,.2],.035,C.steel2,MT)}
}
function undeadHead(m,k,hy,sk){if(wj_head(m,k,hy,sk,wj_now?.v??-1)){wj_end(m,k,sk);return 1}wj_end(m,k,sk);m.limb(5,0,.88,0);
  if(k=='caller'){m.ball(0,hy+.05,-.05,.235,'#1d3028',CL,1.08);m.loc(new T3.ConeGeometry(.16,.34,10).rotateX(-.5),0,hy+.26,-.12,'#1d3028',CL);return 1}
  if(k=='burner'){for(let i=0;i<8;i++){const a=i*.8;m.rod([Math.cos(a)*.1,hy+.13,Math.sin(a)*.1-.02],[Math.cos(a)*.13,hy+.34+(i%3)*.06,Math.sin(a)*.13-.05],.045,i%2?'#ff7a1c':'#ffc03a',GLO,.004)}return 1}
  if(k=='frost'||k=='ogre'){for(let i=0;i<7;i++){const a=i*.9;m.at(Math.cos(a)*.11,hy+.14,Math.sin(a)*.11-.02,Math.sin(a)*.4,0,-Math.cos(a)*.4);m.loc(new T3.ConeGeometry(.045,.24+(i%3)*.07,5),0,.1,0,i%2?'#e8fbff':'#a8e4f8',MT)}m.o();if(k=='ogre'){for(const s of[-1,1]){m.rod([s*.15,hy+.1,0],[s*.33,hy+.22,.02],.06,'#d9cfb8',PL,.045);m.rod([s*.33,hy+.22,.02],[s*.36,hy+.42,.06],.045,'#d9cfb8',PL,.008);m.rod([s*.07,hy-.13,.2],[s*.08,hy-.01,.25],.022,'#fff6dc',PL,.006)}m.ball(0,hy-.16,.13,.14,'#f4f8fa',LF,.9)}return 1}
  if(k=='shield'){m.ball(0,hy+.06,0,.222,'#2f3d4c',MT,.95);m.box(-.16,hy-.02,.17,.32,.13,.05,'#8fc8dc',MT,.02);m.cyl(0,hy+.04,0,.24,.235,.035,'#22303c',MT,18);return 1}
  if(k=='leaper'){for(const s of[-1,1])m.rod([s*.17,hy+.03,-.02],[s*.3,hy+.24,-.1],.06,sk,LF,.006);m.ball(0,hy+.11,-.05,.17,'#241f33',LF,.7);return 1}
  if(k=='crusher'){m.ball(0,hy+.05,-.01,.23,C.steel2,MT,.95);for(const s of[-1,1]){m.rod([s*.18,hy+.12,0],[s*.38,hy+.2,.05],.065,'#e6ddc4',PL,.05);m.rod([s*.38,hy+.2,.05],[s*.44,hy+.4,.14],.05,'#e6ddc4',PL,.006)}m.box(-.025,hy-.05,.2,.05,.3,.03,C.gold,MT,.01);return 1}
  if(k=='bomber'){m.ball(0,hy+.12,-.03,.16,'#4a5228',LF,.6);m.ball(.1,hy+.13,.12,.05,'#d6ff4a',GLO);return 1}
  return 0}
const BEAST={
  hound(m){const f='#5a5046',s='#7a3a34',d='#2c2622';for(const[x,z,b]of[[-.13,.28,3],[.13,.28,4],[-.12,-.32,4],[.12,-.32,3]]){m.limb(b,x,.44,z);m.rod([x,.46,z],[x*1.05,.24,z+(z<0?-.07:.03)],.075,f,LF,.045);m.rod([x*1.05,.24,z+(z<0?-.07:.03)],[x*1.05,.05,z+.01],.042,f,LF,.032);m.ball(x*1.05,.04,z+.05,.05,d,PL,.7,1.4)}
    m.limb(0);m.at(0,.5,0);m.ball(0,0,.02,.18,f,LF,.98,2.05,12);m.o();m.ball(.11,.54,-.02,.11,s,PL,.8,1.3);for(let i=0;i<4;i++)m.rod([.15,.46,-.12+i*.08],[.12,.62,-.12+i*.08],.014,'#e6ddc4');for(let i=0;i<6;i++)m.loc(new T3.ConeGeometry(.045,.16,5).rotateX(-.4),0,.71,.24-i*.1,d,LF);m.rod([0,.56,-.36],[0,.78,-.62],.05,f,LF,.012);
    m.limb(5,0,.6,.34);m.rod([0,.55,.28],[0,.74,.46],.13,f,LF,.12);m.ball(0,.77,.5,.155,f,LF,.95,1.1);m.box(-.075,.68,.58,.15,.09,.22,f,LF,.03);m.box(-.065,.6,.56,.13,.05,.2,s,PL,.02);for(let i=0;i<4;i++)for(const q of[-1,1])m.loc(new T3.ConeGeometry(.014,.06,4).rotateX(Math.PI),q*.055,.665,.62+i*.045,'#fff6dc');m.ball(0,.74,.8,.03,'#120c0a');for(const q of[-1,1]){m.loc(new T3.ConeGeometry(.055,.18,5),q*.095,.94,.44,f,LF);m.ball(q*.075,.81,.62,.036,'#ff3a2a',GLO)}},
  brood(m){const P='#5c2a4a',D='#33162c',G='#b6f03a';for(let i=0;i<8;i++){const s=i<4?-1:1,j=i%4,z=.34-j*.24,b=(j+(s>0))%2?3:4;m.limb(b,s*.22,.5,z);let p=[s*.22,.5,z];[[.52,.82,z*1.35,.06],[.74,.42,z*1.7,.05],[.86,0,z*1.95,.012]].forEach(([x,y,q,r],n)=>{const e=[s*x,y,q];m.rod(p,e,[.085,.065,.05][n],n?'#7a3a5e':P,LF,r);if(n<2)m.ball(...e,.075-n*.012,D,LF);p=e})}
    m.limb(0);m.at(0,.66,-.42,-.25,0,0);m.ball(0,0,0,.42,P,LF,.95,1.25,16);m.o();for(const[x,y,z,r]of[[.2,.95,-.3,.12],[-.22,.92,-.5,.14],[.05,1.05,-.62,.12],[.32,.72,-.62,.1],[-.34,.68,-.3,.1],[0,.82,-.92,.11],[-.12,1.05,-.2,.08]])m.ball(x,y,z,r,G,GLO);m.ball(0,.55,.12,.27,P,LF,.85,1.1);
    m.limb(5,0,.62,.32);m.ball(0,.66,.42,.21,'#8a4a6e',LF,1);for(const[x,y,r]of[[-.08,.74,.05],[.08,.74,.05],[-.14,.66,.034],[.14,.66,.034],[-.05,.82,.03],[.05,.82,.03]])m.ball(x,y,.58,r,'#ff3a5a',GLO);for(const s of[-1,1]){m.rod([s*.09,.55,.56],[s*.13,.44,.72],.045,'#e6ddc4',PL,.03);m.rod([s*.13,.44,.72],[s*.03,.34,.76],.03,'#e6ddc4',PL,.004)}for(let i=0;i<5;i++){const a=-.8+i*.4;m.at(Math.sin(a)*.13,.84,.36,0,0,-a*.6);m.loc(new T3.ConeGeometry(.035,.26,5),0,.1,0,C.gold,MT)}m.o()}
};
/* the guardian eagle; wings are body part 9 and beat */
function eagle(){const m=new Model(),b='#6b4426',d='#3a2416',g='#d99a2e';m.at(0,.5,-.02,.25,0,0);m.ball(0,0,0,.17,b,HR,1,2,12);m.o();m.ball(0,.5,.2,.14,'#8a5a2e',HR);for(let i=-2;i<3;i++){m.at(i*.055,.46,-.3,0,-i*.16,0);m.box(-.04,-.012,-.36,.08,.03,.42,i%2?d:'#c9a878',HR,.01)}m.o();
  m.limb(5,0,.6,.3);m.ball(0,.64,.36,.115,g,HR,1.02,1.1);m.ball(0,.68,.3,.1,'#c07a24',HR);m.loc(new T3.ConeGeometry(.045,.15,7).rotateX(Math.PI/2+.5),0,.615,.49,'#ffc63a',MT);for(const s of[-1,1]){m.ball(s*.07,.67,.43,.022,'#1a0f0a');m.box(s*.07-.03,.69,.4,.06,.014,.06,d,PL,.003)}
  for(const s of[-1,1]){m.limb(9,s*.12,.56,.06);m.at(s*.12,.56,.06);const X=(a,z,w,l,c)=>m.box(s>0?a:-a-w,-.012,z,w,.028,l,c,HR,.01);X(0,-.16,.34,.3,b);X(.32,-.14,.34,.26,'#7d5230');for(let i=0;i<8;i++)X(.04+i*.082,-.42-Math.min(i,4)*.018,.08,.32,i%2?d:'#5a3820');for(let i=0;i<6;i++){m.at(s*(.12+.62),.56,.06,0,s*(-.05-i*.17),0);m.box(s>0?0:-.46+i*.02,-.012,-.08,.46-i*.02,.02,.075,i%2?d:'#5a3820',HR,.01)}m.o()}
  m.limb(0);for(const s of[-1,1]){m.rod([s*.07,.38,.02],[s*.07,.26,.08],.035,g,PL,.025);for(let i=-1;i<2;i++)m.rod([s*.07,.26,.08],[s*.07+i*.04,.2,.15],.014,'#ffc63a',PL,.004)}return m.done()}
/* road scenery */
Object.assign(BM,{
  post(m){m.cyl(1.5,0,1.5,1.5,1.45,.1,'#a88a58',PS,20);m.box(.35,.1,.35,1.5,.9,1.6,'#66743f',CL,.05);m.gable(.3,1,.3,1.6,.6,1.7,'#5a6838',CL,.08);m.arch('x',1.85,.1,1.15,.7,.8,'#2a3020',CL,.03);for(let r=0;r<2;r++)for(let i=0;i<13;i++){const a=-1.25+i*.21+r*.1;m.at(1.5+Math.cos(a)*1.25,.26+r*.24,1.5+Math.sin(a)*1.25,0,-a,0);m.ball(0,0,0,.2,r?C.sand:'#b39459',CL,.68,1.25,8)}m.o();m.rod([1.1,1.4,2.4],[1.1,3.1,2.4],.035,C.wood2,WD);m.rod([1.1,0,2.4],[1.1,1.5,2.4],.045,C.wood2,WD);for(const[y,c]of[[2.76,C.red],[2.5,C.white],[2.24,C.green]])m.box(1.1,y,2.385,.95,.26,.03,c,CL,.005);const s=[];for(let i=0;i<42;i++){const r=i%2?.12:.2,a=i/42*6.283;s.push([1.58+Math.cos(a)*r,2.63+Math.sin(a)*r])}m.ext(s,2.42,.02,C.gold,CL);m.box(2.1,.1,.5,.4,.36,.4,C.plank,WD);m.box(2.16,.46,.55,.3,.26,.3,'#5d6b42',MT);m.cyl(2.2,.1,2.5,.2,.2,.5,'#b5432c',MT,12)},
  barr(m,l){m.box(.08,0,0,.84,.3,1,'#9c9484',PS,.08);m.box(.22,.3,0,.56,.46+l*.03,1,l>3?C.steel:'#b5ac9a',l>3?MT:PS,.08);for(let i=0;i<4;i++)m.box(.215,.42,.02+i*.25,.57,.16,.12,i%2?C.gold:'#22262a',PS,.01);m.rod([.1,.8,.5],[1.1,.55,.5],.03,C.wood2,WD,.006);m.rod([.1,.7,.1],[1.12,.36,.1],.03,C.wood2,WD,.006);m.rod([.1,.7,.9],[1.12,.36,.9],.03,C.wood2,WD,.006)}
});

/* road scenery that only stands in quest-road towns: burnt-out cars, sandbags, street junk, power poles, shuttered shops, drifts.
   road.js builds them into one mesh per stop, so a whole street costs one draw call */
const a10_rust=['#6b4630','#58392b','#4a3a34','#70503a','#3a2e2a'];
const a10M={
  /* v: 0 saloon with its bonnet up, 1 pick-up, 2 saloon, 3 minibus. burn: still glowing inside. r: dice */
  car(m,v,burn,r){const R=()=>a10_rust[r()*5|0],k='#0d0c0b',gl=burn?'#8a2a08':k,gt=burn?GLO:PL,P=RK;
    if(v==3){m.box(-.46,.16,-1.05,.92,.74,2.1,R(),P,.1);m.box(-.47,.52,-.95,.94,.25,1.9,gl,gt,.02);for(const z of[-.99,-.5,-.02,.46,.9])m.box(-.475,.47,z,.95,.34,.08,R(),P,.01);m.box(-.36,.52,1.02,.72,.25,.05,gl,gt,.01)}
    else{m.box(-.45,.15,-1.05,.9,.32,2.1,R(),P,.09);
      if(v==1){m.box(-.41,.45,0,.82,.33,.72,R(),P,.1);m.box(-.42,.52,.06,.84,.19,.6,gl,gt,.02);for(const z of[.02,.34,.66])m.box(-.425,.47,z,.85,.3,.06,R(),P,.01);m.box(-.35,.52,.69,.7,.2,.05,gl,gt,.01);
        for(const x of[-.45,.4])m.box(x,.45,-1.03,.05,.2,1,R(),P,.01);m.box(-.45,.45,-1.05,.9,.2,.05,R(),P,.01)}
      else{m.box(-.41,.45,-.62,.82,.31,1.1,R(),P,.12);m.box(-.42,.51,-.54,.84,.19,.94,gl,gt,.02);for(const z of[-.6,-.1,.4])m.box(-.425,.47,z,.85,.3,.07,R(),P,.01);m.box(-.35,.51,.45,.7,.2,.05,gl,gt,.01);m.box(-.35,.51,-.65,.7,.2,.05,gl,gt,.01);
        if(!v){m.at(0,.47,.5,-.8,0,0);m.box(-.4,0,0,.8,.03,.52,R(),P,.01);m.o();m.box(-.3,.3,.6,.6,.16,.36,'#171412',PL,.02)}}}
    [[-.43,-.66],[.43,-.66],[-.43,.68],[.43,.68]].forEach(([x,z],i)=>{if(i==(v+1)%4)return;m.loc(new T3.CylinderGeometry(.17,.17,.1,10).rotateZ(Math.PI/2),x,.17,z,'#1c1a19',PL);m.loc(new T3.CylinderGeometry(.09,.09,.12,8).rotateZ(Math.PI/2),x,.17,z,'#5a5048',P)});
    m.box(-.43,.2,1.03,.86,.1,.05,'#2b2725',PL,.02);m.box(-.43,.2,-1.08,.86,.1,.05,'#2b2725',PL,.02);
    if(burn)m.ball(0,.36,.1,.15,'#ff7a1c',GLO,.6,2.2,6)},
  bags(m,n,rows,r){for(let j=0;j<rows;j++)for(let i=0;i<n-j;i++){m.at(i*.4+j*.2+(r()-.5)*.05,.09+j*.16,(r()-.5)*.07,0,(r()-.5)*.3,0);m.ball(0,0,0,.21,['#b39a68','#a48c5c','#bca474','#978256'][r()*4|0],CL,.48,.66,7)}m.o()},
  /* 0 oil drums, 1 tyres, 2 rubble, 3 crates on a pallet, 4 a concrete road block */
  junk(m,v,r){const bx=(x,y,z,w,h,d,c,mt=PL)=>m.loc(new T3.BoxGeometry(w,h,d),x+w/2,y+h/2,z+d/2,c,mt);
    if(v==0){m.cyl(0,0,0,.2,.2,.52,a10_rust[r()*5|0],RK,9);m.cyl(0,.5,0,.21,.21,.03,'#2a2624',PL,9);m.at(.55,.2,.1,0,r()*3,1.57);m.cyl(0,-.26,0,.2,.2,.52,'#4a5560',RK,9);m.o()}
    else if(v==1){const n=2+(r()*2|0);for(let i=0;i<n;i++)m.loc(new T3.TorusGeometry(.2,.085,5,10).rotateX(Math.PI/2),(r()-.5)*.08,.085+i*.165,(r()-.5)*.08,'#19191b',PL);m.at(.5,.2,.1,1.3,r()*3,0);m.loc(new T3.TorusGeometry(.2,.085,5,10).rotateX(Math.PI/2),0,0,0,'#19191b',PL);m.o()}
    else if(v==2){for(let i=0;i<9;i++){const w=.1+r()*.22;m.at((r()-.5)*.9,0,(r()-.5)*.9,r()*.5,r()*6,r()*.5);bx(-w/2,0,-w/2,w,w*.6,w*1.4,['#9a9488','#7d776c','#b3a48a','#6a5a4a'][i%4],BR)}m.o();m.rod([0,.03,0],[.5,.3,.2],.012,'#5a3526',PL,.012,4)}
    else if(v==3){bx(-.4,0,-.3,.8,.07,.6,'#8a6a48',WD);bx(-.3,.07,-.25,.5,.4,.5,'#96744e',WD);m.at(.3,.07,.2,0,.5,.3);bx(0,0,0,.45,.35,.4,'#7d5f3e',WD);m.o()}
    else{const f=r()<.4;m.at(0,f?.28:0,0,0,0,f?1.4:0);m.ext([[-.3,0],[.3,0],[.12,.8],[-.12,.8]],-.6,1.2,'#a39c8e',PS);m.o()}},
  /* a wooden power pole: two cross arms with insulators, sometimes a transformer. ln: how far its top leans */
  pole(m,ln,tr){const w='#5a4a3c';m.rod([0,0,0],[ln,4.4,0],.08,w,WD,.055,7);for(const[y,h]of[[4.05,.52],[3.6,.38]])m.rod([ln*y/4.4,y,-h],[ln*y/4.4,y,h],.035,w,WD,.035,5);
    for(const z of[-.44,0,.44])m.cyl(ln*.92,4.08,z,.035,.03,.1,'#d8d2c4',PS,6);for(const z of[-.3,.3])m.cyl(ln*.82,3.63,z,.035,.03,.1,'#d8d2c4',PS,6);
    if(tr){m.cyl(ln*.65,2.85,.25,.17,.17,.46,'#7d8386',PS,10);m.box(ln*.65-.2,2.8,-.05,.4,.05,.5,w,WD,.01)}},
  /* a wire that hangs between two points */
  wire(m,a,b,sag,rad=.016){let p=a;for(let i=1;i<=7;i++){const t=i/7,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];m.rod(p,q,rad,'#151515',PL,rad,4);p=q}},
  /* a low concrete shop: two bays with rolled shutters (one left half open), a faded sign, an awning on some, a water tank, a dish and bare columns on the roof.
     l 4 and 5 have a second floor with dark windows and a balcony. It fills the same 2 x 2 ground as a house */
  shop(m,l){const W=['#cdc2ac','#b7b1a4','#d2c5a4','#bfb096','#a9b1ad'][l-1],S=['#4a6f78','#6b6f72','#7a4a34','#3f5a48','#56627a'][l-1],S2='#'+new T3.Color(S).multiplyScalar(.72).getHexString(),G=['#a8382c','#2f5f8a','#c9962e','#3f7a4a','#8a3a6a'][l-1],A=['#b0483a','#3d6a8c','#c8a040','#4a7a52','#9a9484'][l-1],two=l>3,H=two?2.45:1.3,k='#15171a',bx=(x,y,z,w,h,d,c,mt=PL)=>m.loc(new T3.BoxGeometry(w,h,d),x+w/2,y+h/2,z+d/2,c,mt);
    m.box(-.04,0,-.02,2.08,.07,2.2,'#8c867a',PS,.02);m.box(.04,.07,.1,1.92,H,1.8,W,PL,.03);
    for(const[x,z,w,d]of[[.02,.08,1.96,.08],[.02,1.84,1.96,.08],[.02,.08,.08,1.84],[1.9,.08,.08,1.84]])m.box(x,H+.07,z,w,.14,d,W,PL,.02);bx(.1,H+.06,.16,1.8,.02,1.68,'#8f8a80',PS);
    for(let b=0;b<2;b++){const x=.14+b*.92,op=(b+l)%3==0?.42:0,n=op?5:9;bx(x-.04,.07,1.88,.88,.97,.03,'#3a3d40');if(op)bx(x,.07,1.9,.8,op,.02,k);for(let i=0;i<n;i++)bx(x,.07+op+i*.1,1.9,.8,.092,i%2?.03:.04,i%2?S:S2)}
    bx(.08,1.05,1.9,1.84,.2,.05,G);bx(.2,1.1,1.95,.55,.1,.006,'#e6dec8');bx(1.2,1.1,1.95,.4,.1,.006,'#e6dec8');
    if(l%2){m.at(.1,1.02,1.94,.4,0,l==3?.07:0);for(let i=0;i<6;i++)bx(i*.3,0,0,.3,.025,.62,i%2?A:'#d6ccb6',CL);m.o();for(const x of[.14,1.86])m.rod([x,.07,2.5],[x,.8,2.51],.018,'#4a4f54',PL,.018,5)}
    bx(.3,H+.07,.4,.4,.04,.4,'#6a6f72');m.cyl(.5,H+.11,.6,.2,.2,.42,l%2?'#e6e2d8':'#2a2c2e',PS,10);
    m.rod([1.45,H+.07,.8],[1.45,H+.32,.8],.02,'#55585a',PL,.02,5);m.at(1.45,H+.34,.8,.8,.6,0);m.loc(new T3.SphereGeometry(.26,10,4,0,6.3,0,.9).scale(1,.5,1).rotateX(Math.PI),0,.13,0,'#cfcac0',PL);m.o();
    m.box(1.96,.75,.6,.14,.22,.34,'#b9b6ae',PL,.02);
    for(const[x,z]of[[.1,.14],[1.78,.14]]){bx(x,H+.07,z,.12,.3,.12,'#9b958a',PS);for(let i=0;i<3;i++)m.rod([x+.03+i*.03,H+.37,z+.06],[x+.02+i*.035,H+.62,z+.05+i*.01],.008,'#5a3a2a',PL,.008,4)}
    if(two){for(const x of[.25,1.15]){bx(x,1.6,1.885,.6,.5,.03,k);bx(x-.03,1.57,1.89,.66,.04,.05,W);bx(x+.29,1.6,1.9,.025,.5,.02,'#5a5550')}
      bx(.1,1.42,1.9,1.8,.05,.4,'#9a948a',PS);for(let i=0;i<10;i++)m.rod([.14+i*.19,1.47,2.27],[.14+i*.19,1.72,2.27],.012,'#3a3d40',PL,.012,4);m.rod([.12,1.72,2.27],[1.88,1.72,2.27],.015,'#3a3d40',PL,.015,4)}},
  /* snow or sand blown against a kerb or a wall */
  drift(m,r){m.ball(0,0,0,.8+r()*.7,'#b99a68',PL,.1+r()*.06,.4+r()*.3,18)}
};
BM.a10shop=(m,l)=>a10M.shop(m,l);

const carC=['#a83a2e','#d8d0bc','#3a6a86','#c9962e','#5a6a58'];
/* more things for the bag */
const crate=(m,c,t,g)=>{m.at(0,0,0,0,.5,0);m.box(-.5,0,-.34,1,.44,.68,c,WD,.05);m.loc(new T3.CylinderGeometry(.34,.34,1,16,1,false,0,Math.PI).rotateZ(Math.PI/2).rotateX(-Math.PI/2),0,.44,0,c,WD);for(const x of[-.42,.3]){m.box(x,-.01,-.36,.12,.46,.72,t,MT,.02);m.loc(new T3.CylinderGeometry(.36,.36,.12,16,1,false,0,Math.PI).rotateZ(Math.PI/2).rotateX(-Math.PI/2),x+.06,.44,0,t,MT)}m.box(-.51,.38,-.36,1.02,.1,.72,t,MT,.02);m.box(-.12,.28,.33,.24,.26,.06,t,MT,.03);m.ball(0,.41,.4,.05,g,GLO);m.o()};
Object.assign(IM,{
  chest1(m){crate(m,'#8d5a34',C.steel,'#ffe27a')},chest2(m){crate(m,'#2f6f9a','#dfe8ec','#9ff0ff')},chest3(m){crate(m,'#a3241c',C.gold,'#ffe27a')},
  steel(m){for(const[x,y,z,r]of[[-.24,0,0,.3],[.26,0,.02,.3],[0,.24,0,.3]]){m.at(x,y,z,0,r,0);m.box(-.23,0,-.4,.46,.22,.8,'#a9bcc8',MT,.07)}m.o()},
  cloth(m){[['#2f6f9a',0],['#e6b554',.17],['#b0342a',.34]].forEach(([c,y],i)=>{m.at(0,y,0,0,.4+i*.12,0);m.box(-.45,0,-.32,.9,.16,.64,c,CL,.07)});m.o()},
  battery(m){m.at(0,0,0,0,.5,0);m.box(-.4,0,-.26,.8,.56,.52,'#2b3a44',MT,.05);m.box(-.42,.42,-.28,.84,.12,.56,'#e0552e',MT,.03);m.cyl(-.22,.54,0,.08,.08,.1,C.steel,MT);m.cyl(.22,.54,0,.08,.08,.1,C.steel,MT);m.ext([[.02,.38],[-.12,.18],[0,.18],[-.04,.04],[.12,.24],[.01,.24]],.265,.02,'#ffe27a',GLO);m.o()},
  grenade(m){m.at(0,.38,0,0,.3,-.2);m.ball(0,0,0,.32,'#4e6b34',MT,1.18,1,14);for(let i=-1;i<2;i++)m.loc(new T3.TorusGeometry(.315-Math.abs(i)*.03,.025,6,18).rotateX(Math.PI/2),0,i*.16,0,'#36491f',MT);m.cyl(0,.34,0,.12,.1,.14,C.steel2,MT);m.box(-.05,.42,-.02,.34,.05,.08,C.steel,MT,.01);m.rod([.27,.46,.02],[.36,.02,.02],.03,C.steel,MT);m.loc(new T3.TorusGeometry(.1,.018,6,14),-.18,.44,.03,C.gold,MT);m.o()},
  molotov(m){m.at(0,0,0,0,0,-.18);m.cyl(0,0,0,.2,.2,.5,'#3f8f5a',MT,16);m.ball(0,.5,0,.2,'#3f8f5a',MT,.7);m.cyl(0,.56,0,.075,.07,.24,'#3f8f5a',MT);m.cyl(0,.12,0,.207,.207,.2,'#f1e2ba',PL,16);m.cyl(0,.76,0,.075,.06,.12,C.white,CL);m.ball(0,.96,0,.12,'#ff7a1c',GLO,1.4);m.ball(.02,.93,.05,.07,'#ffe27a',GLO,1.4);m.o()},
  strike(m){m.at(0,.4,0,.35,.6,0);m.rod([0,0,-.5],[0,0,.3],.13,'#5d6b42',MT,.15);m.loc(new T3.ConeGeometry(.15,.3,12).rotateX(Math.PI/2),0,0,.45,C.red,MT);for(let i=0;i<4;i++){m.at(0,.4,0,.35,.6,i*1.571);m.box(-.015,.1,-.56,.03,.2,.24,C.gold,MT,.01)}m.o()},
  tea(m){m.cyl(0,0,0,.42,.36,.05,'#f3efe4',MT,24);m.cyl(0,.05,0,.16,.2,.2,'#a8391a',MT,18);m.cyl(0,.25,0,.17,.13,.12,'#a8391a',MT,18);m.cyl(0,.37,0,.13,.19,.2,'#c24a20',MT,18);m.cyl(0,.57,0,.19,.21,.06,'#e8f4f4',MT,18);for(const y of[.04,.36])m.loc(new T3.TorusGeometry(y>.1?.135:.17,.014,6,18).rotateX(Math.PI/2),0,y+.02,0,C.gold,MT);m.box(.2,.05,.1,.12,.1,.12,C.white,PL,.02);m.rod([-.3,.07,.1],[-.05,.12,.3],.016,C.gold,MT)},
  pom(m){m.ball(0,.36,0,.36,'#c2272b',PL,.95,1,16);for(let i=0;i<6;i++){const a=i*1.047;m.at(Math.cos(a)*.07,.74,Math.sin(a)*.07,Math.sin(a)*.5,0,-Math.cos(a)*.5);m.loc(new T3.ConeGeometry(.045,.15,5),0,0,0,'#d85a3a',PL)}m.at(.32,.16,.26,.3,.5,0);m.ball(0,0,0,.2,'#e8c090',PL,.9);for(let i=0;i<10;i++){const a=i*.63;m.ball(Math.cos(a)*.1*(i%2+.6),Math.sin(a)*.1*(i%2+.6),.17,.045,'#e0203a',GLO,1,1,6)}m.o()},
  silver(m){m.at(0,.46,0,.15,.2,0);for(let i=0;i<15;i++){const a=.35+i/14*(6.283-.7)+Math.PI/2,x=Math.cos(a)*.4,y=Math.sin(a)*.4;m.ball(x,y,0,.055,i%2?'#e6eef2':'#8ec9d8',MT,1,1,8);if(y<0)m.cyl(x,y-.18,0,.035,.05,.1,'#cfdbe2',MT,6)}m.cyl(0,-.58,0,.13,.13,.03,'#e6eef2',MT,16);m.at(0,.02,.03,.15,.2,0);m.ball(0,0,0,.1,'#1f8a98',GLO,1,.5);m.o()},
  walnut(m){[[-.2,.24,.05],[.24,.22,.12],[.02,.22,-.26],[.03,.54,-.02]].forEach(([x,y,z],i)=>{m.at(x,y,z,i,.5*i,i*.7);m.ball(0,0,0,.23,'#b5793c',PS,1.08,1,10);m.loc(new T3.TorusGeometry(.225,.03,6,18),0,0,0,'#8a5626',PS)});m.o()},
  saffron(m){m.cyl(0,0,0,.26,.26,.42,'#cfe6ea',MT,18);m.cyl(0,.03,0,.235,.235,.3,'#d8401c',CL,18);m.cyl(0,.42,0,.28,.26,.12,C.gold,MT,18);for(let i=0;i<6;i++){const a=i*1.05;m.at(.38,.12,.22,.9,a,0);m.ball(0,.1,0,.07,'#9a5ac8',PL,.5,2,6)}m.o();m.ball(.38,.14,.24,.04,'#ff8a1c',GLO)},
  hour(m){m.at(0,.5,0,0,.4,-.15);for(const y of[-.5,.42])m.cyl(0,y,0,.3,.3,.08,C.gold,MT,18);m.loc(new T3.ConeGeometry(.23,.44,18).rotateX(Math.PI),0,.2,0,'#bfe8f4',MT);m.loc(new T3.ConeGeometry(.23,.44,18),0,-.2,0,'#bfe8f4',MT);m.loc(new T3.ConeGeometry(.17,.2,14),0,-.31,0,'#ffb52e',GLO);for(let i=0;i<4;i++){const a=i*1.571+.4;m.rod([Math.cos(a)*.25,-.45,Math.sin(a)*.25],[Math.cos(a)*.25,.45,Math.sin(a)*.25],.028,C.wood,WD)}m.o()},
  xp(m){m.at(0,.42,0,-.9,.45,0);m.box(-.4,-.36,-.12,.8,.8,.05,'#a3241c',CL,.02);m.box(-.36,-.33,-.07,.72,.74,.15,C.white,WD,.02);m.box(-.4,-.36,.08,.8,.8,.05,'#a3241c',CL,.02);m.box(-.41,-.36,-.12,.07,.8,.25,'#7a1712',CL,.02);const s=[];for(let i=0;i<10;i++){const r=i%2?.1:.24,a=i/10*6.283+Math.PI/2;s.push([Math.cos(a)*r+.03,Math.sin(a)*r+.04])}m.ext(s,.13,.03,C.gold,MT);m.o()},
  torch(m){m.at(0,0,0,0,0,-.3);m.rod([0,-.1,0],[0,.6,0],.06,C.wood,WD,.09);m.cyl(0,.52,0,.11,.17,.16,C.steel2,MT,12);m.cyl(0,.5,0,.13,.13,.04,C.gold,MT,12);m.ball(0,.8,0,.2,'#ff5a14',GLO,1.35);m.ball(0,.78,.06,.13,'#ffb52e',GLO,1.5);m.ball(.03,1.06,0,.07,'#ff8a1c',GLO,1.7);m.o()},
  key(m){m.at(0,.5,0,0,.35,-.8);m.loc(new T3.TorusGeometry(.19,.065,8,20),0,.3,0,C.gold,MT);m.ball(0,.3,0,.07,C.red,GLO);m.rod([0,.1,0],[0,-.55,0],.055,C.gold,MT);m.box(0,-.52,-.035,.22,.09,.07,C.gold,MT,.01);m.box(0,-.34,-.035,.16,.09,.07,C.gold,MT,.01);m.o()},
  shard(m){m.at(0,.5,0,0,.3,.12);m.loc(new T3.OctahedronGeometry(.36,0).scale(.75,1.45,.55),0,0,0,'#ffb52e',MT);m.loc(new T3.OctahedronGeometry(.2,0).scale(.7,1.4,.6),0,.02,.12,'#fff0a8',GLO);m.o()},
  helmet(m){m.at(0,.3,0,.1,.5,0);m.ball(0,.08,0,.44,'#6b7a48',MT,.85,1.1,18);m.cyl(0,.0,0,.47,.46,.06,'#4b572f',MT,20);m.box(-.44,-.26,-.1,.06,.3,.2,C.wood2,CL,.02);m.box(.38,-.26,-.1,.06,.3,.2,C.wood2,CL,.02);m.ball(0,.14,.46,.07,C.gold,MT);m.o()},
  vest(m){m.at(0,.05,0,0,.4,0);m.box(-.36,0,-.18,.72,.7,.36,'#566a4a',CL,.1);for(const s of[-1,1])m.box(s*.24-.08,.62,-.16,.16,.26,.32,'#566a4a',CL,.05);m.box(-.26,.3,.17,.52,.3,.06,C.steel,MT,.03);for(let i=0;i<3;i++)m.box(-.28+i*.2,.06,.16,.16,.18,.09,'#3f5036',CL,.02);m.box(-.38,.24,-.2,.76,.05,.4,C.wood2,CL,.01);m.o()},
  boots(m){for(const s of[-1,1]){m.at(s*.22,0,s*.06,0,.5,0);m.cyl(0,.12,-.08,.14,.15,.5,'#6b4226',CL,14);m.box(-.14,.06,-.22,.28,.2,.56,'#6b4226',CL,.09);m.box(-.15,0,-.23,.3,.08,.6,'#241a16',PL,.02);m.cyl(0,.54,-.08,.17,.17,.09,'#c6a669',CL,14);for(let i=0;i<3;i++)m.box(-.08,.26+i*.09,.05,.16,.03,.04,C.gold,CL,.005)}m.o()},
  flag(m){m.rod([-.3,0,0],[-.3,1.15,0],.04,C.wood2,WD);m.ball(-.3,1.18,0,.07,C.gold,MT);m.at(-.28,.56,0,0,.25,0);m.box(0,.36,-.015,.82,.18,.03,C.red,CL,.01);m.box(0,.18,-.015,.82,.18,.03,C.white,CL,.01);m.box(0,0,-.015,.82,.18,.03,C.green,CL,.01);const s=[];for(let i=0;i<42;i++){const r=i%2?.1:.17,a=i/42*6.283;s.push([.41+Math.cos(a)*r,.27+Math.sin(a)*r])}m.ext(s,.02,.02,C.gold,CL);m.o()},
  flask(m){m.loc(new T3.ConeGeometry(.42,.66,20),0,.33,0,'#bfe8f4',MT);m.loc(new T3.ConeGeometry(.36,.44,20),0,.24,.02,'#38c46a',GLO);m.cyl(0,.52,0,.12,.12,.3,'#dff2f8',MT,16);m.cyl(0,.8,0,.16,.16,.06,C.wood,WD,16);m.ball(.1,.5,.2,.06,'#b6ffcf',GLO);m.ball(-.09,.62,.1,.04,'#b6ffcf',GLO)},
  radar(m){m.cyl(0,0,0,.34,.26,.14,C.steel2,MT,16);m.rod([0,.1,0],[0,.5,0],.07,C.steel,MT);m.at(0,.62,0,.9,.5,0);m.loc(new T3.SphereGeometry(.5,20,8,0,6.3,0,1.05).scale(1,.62,1).rotateX(Math.PI),0,.3,0,C.white,MT);m.rod([0,.02,0],[0,.4,0],.025,C.dark,MT);m.ball(0,.42,0,.07,'#ff4a3a',GLO);m.o()},
  medal(m){m.box(-.2,.5,-.02,.18,.5,.04,C.red,CL,.01);m.box(.02,.5,-.02,.18,.5,.04,C.green,CL,.01);m.at(0,.36,.03,0,.25,0);m.loc(new T3.CylinderGeometry(.32,.32,.08,24).rotateX(Math.PI/2),0,0,0,C.gold,MT);const s=[];for(let i=0;i<10;i++){const r=i%2?.1:.22,a=i/10*6.283+Math.PI/2;s.push([Math.cos(a)*r,Math.sin(a)*r])}m.ext(s,.04,.04,'#fff0a8',MT);m.o()},
  scroll(m){m.at(0,.46,0,-.35,.35,0);m.box(-.34,-.4,-.02,.68,.82,.04,'#f6e6bd',PL,.01);m.rod([-.44,.42,0],[.44,.42,0],.075,'#e6cf94',PL);m.rod([-.44,-.42,0],[.44,-.42,0],.075,'#e6cf94',PL);for(const y of[-.42,.42])for(const s of[-1,1])m.ball(s*.47,y,0,.07,C.red,MT);for(let i=0;i<3;i++){m.box(-.24,.18-i*.2,.02,.1,.1,.02,i<2?'#3f9a2c':'#c0a870',PL,.01);m.box(-.08,.21-i*.2,.02,.32,.04,.015,'#8a6a3a',PL,.004)}m.o()},
  gift(m){m.at(0,0,0,0,.5,0);m.box(-.4,0,-.4,.8,.56,.8,C.red,CL,.04);m.box(-.44,.54,-.44,.88,.17,.88,'#e0483c',CL,.04);m.box(-.08,-.005,-.445,.16,.72,.89,C.gold,CL,.01);m.box(-.445,-.005,-.08,.89,.72,.16,C.gold,CL,.01);for(const s of[-1,1]){m.at(0,.76,0,0,.5,s*.8);m.loc(new T3.TorusGeometry(.14,.05,7,14),s*.16,.04,0,C.gold,CL)}m.o()},
  lock(m){m.box(-.32,0,-.13,.64,.5,.26,C.gold,MT,.06);m.loc(new T3.TorusGeometry(.2,.055,8,18,Math.PI),0,.5,0,C.steel,MT);m.cyl(0,.2,.12,.06,.06,.03,C.dark);m.box(-.025,.1,.12,.05,.14,.03,C.dark)},
  wood(m){[[-.24,.15,0],[.24,.15,0],[0,.4,0]].forEach(([x,y],i)=>{m.at(x,y,0,0,.45,0);m.rod([0,0,-.5],[0,0,.5],.16,'#8d5a34',WD,.16,12);m.loc(new T3.CylinderGeometry(.13,.13,.02,12).rotateX(Math.PI/2),0,0,.505,'#e0b070',PL)});m.o()},
  wreck(m){const c=carC[0];m.at(0,.02,0,0,.0,.05);m.box(-.44,.16,-1,.88,.3,2,'#8a5a42',MT,.08);m.box(-.38,.44,-.5,.76,.32,.95,'#7a4c38',MT,.1);m.box(-.34,.5,.42,.68,.22,.05,'#1c2024',PL);m.box(-.4,.5,-.4,.8,.2,.7,'#1c2024',PL,.02);for(const[x,z]of[[-.42,-.6],[.42,-.6],[-.42,.62]])m.loc(new T3.CylinderGeometry(.19,.19,.14,12).rotateZ(Math.PI/2),x,.18,z,'#1d2024',PL);m.o()},
  lamp(m){m.rod([0,0,0],[0,2.6,0],.05,C.dark,MT,.035);m.rod([0,2.6,0],[.5,2.72,0],.03,C.dark,MT);m.box(.36,2.66,-.08,.3,.05,.16,C.steel2,MT,.01);m.box(.4,2.64,-.05,.22,.025,.1,'#ffd98a',WIN,.004)},
  eagle(m){const g=eagle(),A=g.attributes;m.p=[...A.position.array];m.n=[...A.normal.array];m.c=[...A.color.array];m.m=[...A.mt.array];m.b=new Array(A.position.count*4).fill(0)}
});

/* ---------- a8: flat marks on a hull (seams, grilles, slits): one quad, drawn both ways round ---------- */
const a8_qd=(m,a,b,c,d,col,mt=PL)=>{const k=new T3.Color(col),v=p=>V(...p);m.tri(v(a),v(b),v(c),k,mt);m.tri(v(a),v(c),v(d),k,mt);m.tri(v(a),v(c),v(b),k,mt);m.tri(v(a),v(d),v(c),k,mt)};
const a8_px=(m,x,y0,y1,z0,z1,col,mt)=>a8_qd(m,[x,y0,z0],[x,y1,z0],[x,y1,z1],[x,y0,z1],col,mt),a8_py=(m,y,x0,x1,z0,z1,col,mt)=>a8_qd(m,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],col,mt),a8_pz=(m,z,x0,x1,y0,y1,col,mt)=>a8_qd(m,[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],col,mt);
/* ---------- a8: wear on the sculpted figures ---------- */
const a8_h3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.545;return s-Math.floor(s)};
const a8_n3=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z),L=(a,b,t)=>a+(b-a)*t,g=(i,j,k)=>a8_h3(X+i,Y+j,Z+k);return L(L(L(g(0,0,0),g(1,0,0),u),L(g(0,1,0),g(1,1,0),u),v),L(L(g(0,0,1),g(1,0,1),u),L(g(0,1,1),g(1,1,1),u),v),w)};
/* living people: shoes become leather */
function a8_wear(m,n0){for(let i=n0;i<m.m.length;i++)if(m.m[i]==PL)m.m[i]=a8_LE}
/* the dead: paler colours that keep their hue */
const a8_pale=([sk,sh,tr])=>{const f=(c,g,t)=>'#'+new T3.Color(c).lerp(new T3.Color(g),t).getHexString();return[f(sk,'#98a08c',.25),f(sh,'#6a6156',.12),f(tr,'#4a443c',.12)]};
/* the dead: rotting skin, rags with holes that show the flesh, and dark hollows round the eyes. Works triangle by triangle so a surface kind never blends into another */
function a8_rot(m,sk){const n=m.m.length,P=m.p,K=m.c,T=m.m,S=new T3.Color(sk),E=[[0,0,0,0],[0,0,0,0]];
  for(let i=0;i<n;i++)if(T[i]==GLO||T[i]>a8_ZS+.3&&T[i]<a8_ZS+.5){const e=E[P[i*3]>0?1:0];e[0]+=P[i*3];e[1]+=P[i*3+1];e[2]+=P[i*3+2];e[3]++}
  for(let t=0;t<n;t+=3){const a=T[t];if(a==SK){T[t]=T[t+1]=T[t+2]=a8_ZS;continue}if((a|0)!=CL)continue;
    const x=(P[t*3]+P[t*3+3]+P[t*3+6])/3,y=(P[t*3+1]+P[t*3+4]+P[t*3+7])/3,z=(P[t*3+2]+P[t*3+5]+P[t*3+8])/3,h=a8_n3(x*9+5,y*9,z*9)*.7+a8_n3(x*23,y*23+7,z*23)*.3;
    if(h>.69){for(let j=t;j<t+3;j++){T[j]=a8_ZS;const q=.34+.2*a8_h3(P[j*3]*40,P[j*3+1]*40,P[j*3+2]*40);K[j*3]=S.r*q*.9+.03;K[j*3+1]=S.g*q*.72;K[j*3+2]=S.b*q*.7}}
    else{const d=h>.64?.5:1;for(let j=t;j<t+3;j++){T[j]=a8_ZC+(T[j]-CL);K[j*3]*=d;K[j*3+1]*=d;K[j*3+2]*=d}}}
  for(const e of E){if(!e[3])continue;const ex=e[0]/e[3],ey=e[1]/e[3],ez=e[2]/e[3];for(let i=0;i<n;i++){if(T[i]!=a8_ZS)continue;const d=Math.hypot(P[i*3]-ex,P[i*3+1]-ey,P[i*3+2]-ez),f=1-Math.min(1,Math.max(0,(d-.018)/.04));if(f>0){const q=1-.8*f;K[i*3]*=q;K[i*3+1]*=q;K[i*3+2]*=q}}}}
