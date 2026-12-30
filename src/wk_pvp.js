/* ---------- walking: fights with other people. The phone says what it hit; the server decides and tells both sides (server/wo_pvp.js).
   Here: what my shots met, what theirs do to me, who killed whom, the bags of the dead, and the sign that says "nobody can hurt you here" ---------- */
/* ---- my shots. All that is hit within a fifth of a second goes out as one message for each person ---- */
const wq_q=new Map();let wq_i=0,wq_n=0,wq_qt=-9,wq_ft=-1,wq_sayT=-9,wq_lb=null,wq_u=0;const wq_bl=[];
/* the gun a shot came from: the one on the car, the knife, or the one in the hand */
const wq_k=()=>WK.me.ride?.i==1?'mg':typeof wf_!='undefined'&&wf_.mel?'knife':S.weapon;
function wq_no(r){if(T-wq_sayT<3)return;wq_sayT=T;toast(['','You are a new player. No fights with people yet','No fights this close to your base','This player is new. Nobody can hurt them yet','This player is safe near their base'][r],1)}
/* 1: my account is new, 2: my own gate is near */
const wq_mine=()=>{if(!ON)return 0;if(netNow()<wq_u)return 1;const[x,z]=wq_gate(HOMEPIN.x,HOMEPIN.y);return Math.hypot(wkX(WK.me.x)-x,wkZ(WK.me.z)-z)<WQSAFE?2:0};
function wq_hit(o,D,head,p){if(!ON||o.mate)return;const mine=wq_mine();if(mine||o.m.pr)return wq_no(mine||o.m.pr+2);if(!p&&!(typeof wf_!='undefined'&&wf_.mel)){wq_bl.push([o,D]);return}
  if(wq_ft!=T){wq_ft=T;wq_n++}const e=wq_q.get(o.pid)||{n:0,h:0,o,f:0};head?e.h++:e.n++;e.g=wq_k();e.a=Math.atan2(o.x-WK.me.x,o.y-WK.me.z);wq_q.set(o.pid,e);o.hit=.25;WK.hot=T+8}
/* something blew up. It is mine only when I shot something that blows up a moment ago */
function wq_blast(p,R,D){const L=wq_bl.splice(0);if(!L.length)return;const g=D==240&&R>4&&R<4.4?'grenade':WK.shot&&GUN[S.weapon]?.sp?S.weapon:wq_lb&&T-wq_lb.t<9?wq_lb.g:0;if(!g)return;wq_flush();wq_n=1;for(const[o,d]of L)wq_q.set(o.pid,{n:1,h:0,o,f:d/D,g,a:Math.atan2(o.x-WK.me.x,o.y-WK.me.z)});wq_flush();WK.hot=T+8}
function wq_flush(){if(!wq_q.size){wq_n=0;return}wq_qt=T;wq_i=wq_i%1e6+1;if(NET.ok)wkSendPos();for(const[to,e]of wq_q){const pel=wq_gun(e.g)?.[4]||1;netCast('whit',{to,k:'p',g:e.g,a:r2(e.a),b:Math.min(6,Math.max(wq_n,Math.ceil((e.n+e.h)/pel))),n:e.n,h:e.h,i:wq_i,...(e.f?{f:r2(e.f)}:{})})}wq_q.clear();wq_n=0}
/* ---- what the server says ---- 'p': somebody hit me, my health is already counted there. 'h': my shot met. 'n': not allowed */
function wq_whit(m){const me=WK.me;if(m.k=='n')return wq_no(m.r|0);if(m.k=='h'){const o=wkOth.get(m.to);WK.hm=m.h?.24:.16;WK.hmh=m.h;if(o){o.hit=.2;WK.W.fx.push({k:'txt',x:o.x+rn(.2),y:o.y,z:o.py+.1,t:String(Math.round(m.d)),c:m.h?'#ffd34a':'#ffffff',a:1.1})}return}
  if(m.k=='p'){const o=wkOth.get(m.by);WK.kn=o?.nm||'';wq_hurt(m.d,m.hp,o?.x??me.x,o?.y??me.z,'player')}}
/* health that the server already took. Wounds it does not know yet (a fall, a bite) stay counted */
function wq_hurt(d,hp,x,z,by){const me=WK.me;if(me.dead)return;WK.hot=T+8;const n=wkHurtN,left=hp-n;me.hp=left+d;wkHurt(d/(1-Math.min(.6,WK.arm||0)),x,z,by);if(me.dead)return;wkHurtN=n;me.hp=left;if(WS.run)WS.run.hp=Math.max(1,hp);wkHud()}
/* ---- signs on the screen: am I safe, and who killed whom ---- */
const WQSH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l9 4v6c0 6-4 10-9 12C7 21 3 17 3 11V5z" fill="#8fd86a" stroke="#0d2a12" stroke-width="1.500"/><path d="M8 12l3 3 5-6" fill="none" stroke="#0d2a12" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',WQSK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c-5 0-9 3.500-9 8 0 3 1.500 5 3.500 6v4h11v-4C19.500 15 21 13 21 10c0-4.500-4-8-9-8z" fill="#fff"/><circle cx="8.500" cy="10.500" r="2.200" fill="#30161a"/><circle cx="15.500" cy="10.500" r="2.200" fill="#30161a"/><path d="M12 13l-1.300 2.600h2.600zM10 17v3M14 17v3" stroke="#30161a" stroke-width="1.200" fill="#30161a"/></svg>';
let wq_el=null,wq_st=0,wq_sh=0;
function wq_ui(){if(wq_el?.isConnected)return wq_el;if(!wkEl)return null;wq_el=document.createElement('div');wq_el.id='wq_top';wq_el.innerHTML=`<div class="wq_safe" hidden>${WQSH}<span></span></div><div class="wq_warn" hidden><b></b><i><u></u></i></div><div class="wq_feed"></div>`;wkEl.append(wq_el);wq_st=0;return wq_el}
/* one line for everybody who was near */
function wq_line(a,b,g,mark){const e=wq_ui()?.querySelector('.wq_feed');if(!e)return;const d=document.createElement('div');if(mark)d.className=mark;const s=(t,raw)=>{const q=document.createElement('span');if(raw)q.dataset.raw='';q.textContent=t;d.append(q)};if(a)s(a[0],a[1]);if(g&&GUN[g]){const i=new Image;i.src=pic('g',g);i.alt='';d.append(i)}else d.insertAdjacentHTML('beforeend',WQSK);s(b,1);e.append(d);while(e.children.length>4)e.firstChild.remove();setTimeout(()=>d.remove(),7000)}
/* ---- the bags of the dead: {id,x,z,y: world place,e: until when,n: whose} ---- */
const wq_sk=new Map(),wq_G={};
const wq_geo=()=>wq_G.g??=(()=>{const m=new Model();a7_sack(m,0,0,0,.62,.3,'#9a7a4a','#5a3a22');m.box(-.17,.12,-.2,.34,.2,.03,'#6a4a2a',CL,.01);m.box(-.2,.02,.13,.4,.12,.18,'#59613a',CL,.03);return m.done()})();
function wq_put(s){const o=wq_sk.get(s.id)||{};Object.assign(o,s);wq_sk.set(s.id,o);if(!o.o){o.o=new T3.Mesh(wq_geo(),MAT);o.o.castShadow=o.o.receiveShadow=true;o.o.rotation.y=s.id*2.4;scn.add(o.o)}wq_pos(o)}
const wq_pos=o=>{const x=o.x-WK.ox,z=o.z-WK.oz,y=wkGround(x,z,Math.max(o.y-WK.oy,wkGy(x,z))+.8);o.o.position.set(x,y,z)};
const wq_del=id=>{const o=wq_sk.get(id);if(o){scn.remove(o.o);wq_sk.delete(id)}};
const wq_left=o=>{const s=Math.max(0,(o.e-netNow())/1000|0);return`${s/60|0}:${String(s%60).padStart(2,'0')}`};
function wq_take(o){if(o.w)return;o.w=1;wkSendPos();netSend('wq_take',{id:o.id}).then(L=>{o.w=0;if(!WK.on)return;snd('reload',.8);snd('coin',.7);wkNoise(WK.me.x,WK.me.z,5);toast('You found: '+L.map(([k,n])=>tr(wkNm(k))+' '+n).join(', '));wkHud()},e=>{o.w=0;oops(e)});NET.last=NET.i}
if(ON){Object.assign(PUSH,{
  /* until when my account is new. After it the server tells everything near me again */
  wq_me(m){wq_u=m.u||0;wq_st=0},
  wq_sack(m){if(!WK.on)return;for(const id of m.d||[])wq_del(id);for(const[id,x,z,y,e,n]of m.a||[])wq_put({id,x,z,y,e,n})},
  wq_kill(m){if(!WK.on)return;const base=String(m.g).startsWith('base:'),me_=m.j==NET.id;if(m.by==NET.id){snd('win',.6);toast('You killed {}'.replace('{}',m.v))}
    wq_line(m.by?[m.k,1]:[base?'Base guns':'Zombies'],m.v,m.by?m.g:0,me_?'bad':m.by==NET.id?'good':'');
    if(me_){WK.kn=m.by?m.k:'';WK.kb=base;if(!WK.me.dead)wkDie(m.by?'player':base?'enemy':'zombie')}else{const o=wkOth.get(m.j);if(o){const x=m.x-WK.ox,z=m.z-WK.oz;snd('die');WK.W.fx.push({k:'die',x,y:z,a:3,m:3,u:{k:o.k,fa:o.fa,x,y:z,py:o.py}})}}}});
  /* killed while the phone had no connection */
  const n0=PUSH.news;PUSH.news=m=>{const L=m.l.filter(n=>n.t=='wq_dead');for(const n of L)setTimeout(()=>{if(mode!='walk')modal(`<h2>You were killed</h2><p>${n.by?`<b data-raw>${esc(n.by)}</b>`:'You lost the connection in a fight.'}</p><p>Everything you collected on this trip is lost.</p><button class="b green lg" data-a="ok">OK</button>`)},1200);if(L.length<m.l.length)n0({...m,l:m.l.filter(n=>n.t!='wq_dead')})}}
wkMod({name:'pvp',start(){wq_q.clear();wq_bl.length=0;wq_st=0;WK.kn='';WK.kb=0;WK.hot=0;wq_el=null},stop(){for(const id of[...wq_sk.keys()])wq_del(id);wq_el?.remove();wq_el=null},
  shift(){for(const o of wq_sk.values())wq_pos(o)},blast(p,R,D){wq_blast(p,R,D)},
  tick(dt){if(!ON)return;wq_bl.length=0;if(wq_q.size&&T-wq_qt>.2)wq_flush();
    if((wq_st-=dt)<0){wq_st=.5;const e=wq_ui();if(!e)return;const k=WK.me.dead?0:wq_mine(),q=e.querySelector('.wq_safe');if(q.hidden==!!k)q.hidden=!k;if(k){if(k!=wq_sh){q.classList.remove('sm');this.big=T+8}else if(T>this.big)q.classList.add('sm');wkTxt(q.lastChild,k==1?`New player: people cannot hurt you for ${Math.max(1,Math.ceil((wq_u-netNow())/36e5))} hours`:'Safe near your base')}wq_sh=k;for(const o of[...wq_sk.values()])if(o.e<netNow())wq_del(o.id)}},
  use(){const me=WK.me;let b=null,bd=1.7;for(const o of wq_sk.values()){const p=o.o.position,d=Math.hypot(p.x-me.x,p.z-me.z);if(d<bd&&Math.abs(p.y-me.y)<1.6){bd=d;b=o}}return b&&{t:'A lost bag',l:'Take',f:()=>wq_take(b)}},
  /* under a name: why this one cannot be hurt. Over a lost bag: whose it was and how long it stays */
  marks(at){if(!ON)return;for(const o of wkOth.values())if(o.name&&o.m.pr&&!o.mate){const p=at(o.x,o.py+1.65,o.y);if(p)tag(tr(o.m.pr==1?'New player':'Safe here'),p[0],p[1]-15,9,'#12301a','#a9e58a')}
    for(const o of wq_sk.values()){const q=o.o.position,d=Math.hypot(q.x-WK.me.x,q.z-WK.me.z);if(d>30)continue;const p=at(q.x,q.y+.75,q.z);if(p){tag(o.n,p[0],p[1],10,'#fff','#7a5a2a');tag(num(wq_left(o)),p[0],p[1]+13,9,'#fff','rgba(10,24,30,.8)')}}},
  map(){const L=[];for(const o of wkOth.values())if(o.mate&&!o.hide)L.push({x:wkX(o.x),z:wkZ(o.y),c:'#5fe07a',k:'mate',n:o.nm});for(const o of wq_sk.values())L.push({x:o.x,z:o.z,c:'#e0b060',k:'sack',n:'A lost bag'});return L},
  /* who did it, on the page that says you were killed */
  died(by){wq_q.clear();const n=by=='player'?WK.kn:'',t=n?'':WK.kb?'The guns of a base killed you.':'';WK.kn='';WK.kb=0;if(n||t)setTimeout(()=>{const h=$('#modal h2');if(!h||!WK.me.dead||$('#modal').hidden||$('#modal .wq_by'))return;const p=document.createElement('p');p.className='wq_by';if(n){const b=document.createElement('b');b.dataset.raw='';b.textContent=n;const s=document.createElement('span');s.textContent='Killed by';p.append(s,' ',b)}else p.textContent=t;h.after(p);trNode(p)},1650)}});
