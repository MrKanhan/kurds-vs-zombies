/* ---------- walking: the fingers. Where every button stands, what each finger does, the running lock, looking around while you walk on, two guns at hand, and the page "Change buttons" ----------
   All fingers go through one list, kh_p: number of the finger -> what it does. So any number of them work together, and kh_free() lets go of everything at once.
   Places are kept as: side it hangs on (l r c), how far from there, top or bottom (t b), how far, size. s as the side: a place beside the guns in the middle, counted from them.
   A size of two numbers is a block that is only made larger as a whole. For left hands everything that does not hang at the top changes sides */
const KHT={wy_menu:['l',31,'t',31,46],wkme:['l',84,'t',31,46],wkexit:['r',178,'t',31,[96,46]],wy_mini:['r',62,'t',60,[106,106]],kh_hp:['c',0,'b',15,[208,20]]},
  KHL={foot:{...KHT,wkpad:['l',90,'b',90,[128,128]],kh_fire2:['l',33,'b',187,52],wkfire:['r',106,'b',106,86],weaimb:['r',98,'b',188,54],wkjump:['r',36,'b',142,54],wkcr:['r',40,'b',42,54],wfrl:['r',100,'b',28,46],wfml:['r',178,'b',101,46],wkviewb:['r',164,'b',158,46],kh_eyeb:['r',36,'b',206,46],wesideb:['r',158,'b',216,46],wkuseb:['r',226,'b',182,58],wkrideb:['r',214,'b',246,50],wkbar:['c',0,'b',53,[190,46]],kh_heal:['s',-1,'b',50,46],wkbagb:['s',-2,'b',50,46],kh_thr:['s',1,'b',50,46],wy_moreb:['s',2,'b',50,46]},
    car:{...KHT,wkpad:['l',90,'b',90,[128,128]],wkgas:['r',62,'b',84,88],wkbrk:['r',156,'b',56,72],wghb:['r',150,'b',136,50],wghorn:['r',212,'b',104,46],wkrideb:['r',42,'b',188,54],wkseatb:['r',108,'b',192,48],wkviewb:['r',168,'b',200,46],wkbar:['c',0,'b',53,[190,46]],kh_heal:['s',-1,'b',50,46],wkbagb:['s',-2,'b',50,46],wy_moreb:['l',137,'t',31,46]},
    gun:{...KHT,kh_fire2:['l',46,'b',120,64],wkfire:['r',106,'b',106,86],weaimb:['r',98,'b',188,54],wkrideb:['r',38,'b',168,54],wkseatb:['r',160,'b',232,48],wkviewb:['r',164,'b',158,46],kh_heal:['s',-1,'b',50,46],wkbagb:['s',-2,'b',50,46],wy_moreb:['s',2,'b',50,46]}},
  /* one place, several buttons: the first one that is of use now gets it, the others wait behind More */
  KHG={kh_heal:['whcureb','wheatb'],kh_thr:['wfnd','whbotb','wfst']},
  /* sign and name on the page "Change buttons" */
  KHN={wy_menu:['more','Menu'],wkme:['me','Profile'],wkexit:['exit','Exit'],wy_mini:['map','Map'],kh_hp:['heart','Health'],wkpad:['','Stick'],kh_fire2:['fire','Shoot left'],wkfire:['fire','Shoot'],weaimb:['weaimb','Aim'],wkjump:['jump','Climb'],wkcr:['crouch','Hide'],wfrl:['wfrl','Reload'],wfml:['wfml','Knife'],wkviewb:['view','View'],kh_eyeb:['eye','Look around'],wesideb:['wesideb','Side'],wkuseb:['use','Take'],wkrideb:['ride','Ride'],wkbar:['gun','Guns'],kh_heal:['whcureb','Heal'],wkbagb:['bag','Bag'],kh_thr:['wfnd','Throw'],wy_moreb:['plus','More'],wkgas:['gas','Gas'],wkbrk:['brake','Brake'],wghb:['wghb','Handbrake'],wghorn:['wghorn','Horn'],wkseatb:['seat','Seat']};
WKI.eye=WKI.view;/* the eye looks around; the head between two arrows changes between your own eyes and the view from behind */
WKI.view='<circle cx="12" cy="9.500" r="3.300" fill="#ffc94a"/><path d="M6.500 18.500c0-6 11-6 11 0z" fill="#ffc94a"/><path d="M2.500 13.500A9.800 9.800 0 0 1 16.500 3.300M21.500 10.500A9.800 9.800 0 0 1 7.500 20.700" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/><path d="M14.800.300l5 3.800-5.600 2.700zM9.200 23.700l-5-3.800 5.600-2.700z" fill="#fff"/>';
WKI.fire='<g transform="rotate(42 12 12)"><path d="M7.800 10c0-4.200 2-7.600 4.200-9.600 2.200 2 4.200 5.400 4.200 9.600z" fill="#fff"/><path d="M7.800 11.400h8.400v7.400H7.800z" fill="#ffc94a"/><path d="M6.900 20.200h10.200v2.800H6.900z" fill="#fff"/></g>';
WKI.lock='<path d="M12 2l7 7.500h-4.500V15h-5V9.500H5z" fill="#fff"/><rect x="5" y="17" width="14" height="5" rx="2.500" fill="#ffc94a"/>';
WKI.menu='<path d="M4 6h16M4 12h16M4 18h16" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/>';KHN.wy_menu[0]='menu';
/* ---- places ---- */
let kh_m='foot',kh_c=kh_load(),kh_e=null;const kh_gw={};
/* what was kept is never trusted: unknown names, wrong numbers and other nonsense are left out */
function kh_load(){const o={foot:{},car:{},gun:{}};try{const j=JSON.parse(store('kvzBtn')||'{}'),n=(v,a,b,d)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):d;for(const m in o)for(const k in KHL[m]){const q=j?.[m]?.[k];if(!q||typeof q!='object')continue;const r={s:n(q.s,.6,1.8,1),o:n(q.o,kh_low(k),1,1)};if(/^[lrc]$/.test(q.h)&&/^[tb]$/.test(q.v)&&Number.isFinite(q.x)&&Number.isFinite(q.y))Object.assign(r,{h:q.h,v:q.v,x:n(q.x,-900,900,0),y:n(q.y,0,700,0)});o[m][k]=r}}catch{}return o}
/* the ways out can never be made nearly invisible */
function kh_low(k){return k=='wy_menu'||k=='wkexit'?.7:.3}
/* how much larger than drawn: [blocks, round buttons]. A finger needs 44 real pixels, and the column under the small map must fit in. On a narrow screen the stick gets a little smaller, so that the row beside it has room */
const kh_sz=()=>{const a=Math.min([.88,1,1.14][wy_o.sz]??1,VH/345);const b=Math.max(a,44/K/46);return[Math.min(a,Math.max(.75,((VW-kh_in[1]-kh_in[3])/2-187*b-18)/154)),b]};
let kh_in=[0,0,0,0];/* what the edges of the screen take away: top, right, bottom, left */
/* where a thing stands now: its middle, its size, and how much it is scaled */
function kh_box(m,id,c=kh_c){const D=KHL[m]?.[id];if(!D)return null;const q=c[m][id]||{},own=q.h!=null,z=D[4],blk=Array.isArray(z),[a,b]=kh_sz(),f=44/K,free=id=='wkpad'||id=='kh_hp'||id=='wy_mini',u=blk&&free?a:b,k=blk?Math.max(free?.5:f/46,(id=='wkbar'?a:u)*(q.s||1)):1,d=blk?0:Math.max(f,z*b*(q.s||1)),w=blk?z[0]*k:d,g=blk?z[1]*k:d,[t,r,o,l]=kh_in;
  let h=own?q.h:D[0],x=own?q.x:D[1],v=own?q.v:D[2],y=own?q.y:D[3];if(wy_o.left&&D[2]!='t'){if(h=='l')h='r';else if(h=='r')h='l';else if(own)x=-x}
  const M=(VW+l-r)/2;let X=h=='l'?l+x*u:h=='r'?VW-r-x*u:M+x*u;if(h=='s'){const G=kh_box(m,'wkbar',{foot:{},car:{},gun:{}})?.w||0;X=M+Math.sign(x)*(wy_o.left?-1:1)*((G||190*a)/2+7+(Math.abs(x)-.5)*(d+7)-3.5)}
  const Y=v=='t'?t+y*u:VH-o-y*u,C=(p,A,B)=>A>B?(A+B)/2:Math.max(A,Math.min(B,p));return{x:C(X,l+w/2+3,VW-r-w/2-3),y:C(Y,t+g/2+3,VH-o-g/2-3),w,g,k,blk,o:q.o??1}}
function kh_put(e,b){const s=e.style;s.opacity=b.o==1?'':b.o;if(b.blk){s.left=b.x.toFixed(1)+'px';s.top=b.y.toFixed(1)+'px';s.transform=`translate(-50%,-50%) scale(${b.k.toFixed(3)})`}else{s.left=(b.x-b.w/2).toFixed(1)+'px';s.top=(b.y-b.w/2).toFixed(1)+'px';s.width=s.height=b.w.toFixed(1)+'px';s.setProperty('--d',b.w.toFixed(1)+'px')}}
/* everything to its place. It runs when the screen, the settings or the way you move change, not in every frame */
function kh_place(){if(!wkEl||!KHL[kh_m])return;const css=(k,v)=>wkEl.style.setProperty(k,v.toFixed(1)+'px'),[a,b]=kh_sz(),[t,r,o,l]=kh_in;for(const id in KHL[kh_m]){const e=document.getElementById(KHG[id]?kh_gw[id]:id);if(e)kh_put(e,kh_box(kh_m,id))}
  kh_padAt();/* for the lines and cards of the other parts: how high the bar at the bottom is, and how wide the middle is free */
  css('--f',44/K);css('--kb',o+Math.max(53*b+Math.max(46*a,44/K)/2,50*b+Math.max(46*b,44/K)/2)+7);css('--kt',t+31*b+Math.max(46*b,44/K)/2+8);css('--kw',Math.min(330,2*(VW/2-Math.max(r,l)-(239*b+8))));css('--kc',Math.min(304,2*(VW/2-Math.max(r,l)-(205*b+8))));css('--kr',r+(kh_m=='foot'?255*b+12:200));css('--kl',l+90*a+64*a+12);stage.style.setProperty('--wb',wkEl.style.getPropertyValue('--kb'));stage.style.setProperty('--wt',t.toFixed(1)+'px');stage.style.setProperty('--wl',l.toFixed(1)+'px');wkEl.dataset.m=kh_m;wkEl.classList.toggle('left',!!wy_o.left);wkEl.classList.toggle('arr',!!wy_o.arr)}
/* the stick, and the mark of the running lock over it. While a finger holds it, it stays where the finger came down */
const kh_s={x:0,y:0,lk:0,far:0,k:1};
function kh_padAt(x,y){const e=$('#wkpad'),b=kh_box(kh_m,'wkpad');if(!e||!b)return;if(x==null){x=b.x;y=b.y}kh_s.x=x;kh_s.y=y;kh_s.k=b.k;kh_put(e,{...b,x,y});const r=$('#wkrun'),d=Math.max(44*kh_sz()[0],44/K),q=74*b.k+d/2;/* no room over it: then it stands beside it */let rx=x,ry=y-q;if(ry<kh_in[0]+d/2){ry=y;rx=x+(wy_o.left?-q:q)}kh_put(r,{x:rx,y:ry,w:d,o:b.o});kh_s.lx=rx;kh_s.ly=ry}
/* ---- what the fingers do ---- */
const kh_p=new Map(),kh_h={fire:0,gas:0,brake:0,hb:0};let kh_fr=0,kh_late=0,kh_ui=0,kh_wp=0;
const KHK={wkfire:'fire',kh_fire2:'fire',weaimb:'aim',kh_eyeb:'eye',wkgas:'gas',wkbrk:'brake',wghb:'hb',wkpad:'stick',wkrun:'run'},
  /* these open a page or end something: they act when the finger leaves them, all others at the first touch */
  KHPG=new Set(['wy_menu','wkme','wkset','wkbagb','wy_mini','wkexit','wkgunb','whupb','wgcarb','wkbuild','wy_moreb','wm_line','wm_card','wkseatb','wkrideb']);
/* the thing under a finger and what it means, or nothing */
function kh_role(t){const e=t.closest?.('#wkpad,button');if(!e||e.closest('#wkpane,#wy_map,#wy_ph,#kh_ed'))return null;/* the row of things to build slides by itself under one finger. Next to a finger on the stick it needs help */if(e.closest('#wplist'))return kh_p.size?['list',e]:null;const k=KHK[e.id];return k?[k,e]:e.dataset.a?[KHPG.has(e.id)||e.closest('#wpmat')?'page':'tap',e]:null}
/* tell the game what is held. Only when it changes, so mouse, keys and gamepad keep their own */
function kh_sync(){const n={fire:0,gas:0,brake:0,hb:0};for(const p of kh_p.values())if(p.k in n)n[p.k]=1;for(const k in n)if(n[k]!=kh_h[k])WK.in[k]=kh_h[k]=n[k]}
function kh_down(ev){if(!WK.on||kh_e||wkEl.hidden)return;const r=kh_role(ev.target);if(!r)return;const[k,e]=r,ms=ev.pointerType=='mouse';/* a mouse makes its own click */if(ms&&(k=='tap'||k=='page'||k=='run'))return;if(ms&&ev.button)return;ev.preventDefault();startSound();
  if(k=='stick')return kh_stick(ev);const o=pt(ev),I_=WK.in,p={k,e,o,o0:o,t:performance.now(),fr:kh_fr};kh_p.set(ev.pointerId,p);e.classList.add('dn');
  if(k=='tap')kh_click(e);else if(k=='run')kh_run();else if(k=='aim'){if(I_.aim&&wy_o.aim!=2){I_.aim=0;p.off=1}else I_.aim=1}else if(k=='eye'){kh_F.on=1;wkEl.classList.add('kh_look')}else kh_sync()}
/* press it the normal way, whatever else is on the screen. A thing behind More closes that window */
function kh_click(e){e.click();if(e.parentNode?.id=='wkmore')$('#wkmore').hidden=true}
const kh_free1=p=>p.e?.classList.remove('dn');
function kh_move(ev){const p=kh_p.get(ev.pointerId);if(!p)return;const n=pt(ev),I_=WK.in;if(p.k=='stick')return kh_stickTo(n);const x=n[0]-p.o[0],y=n[1]-p.o[1];
  if(p.k=='list'){if(!p.mv&&Math.abs(n[0]-p.o0[0])<9)return;p.mv=1;p.o=n;p.e.closest('#wplist').scrollLeft-=x;return}
  if(!p.mv){if(p.k=='page')return;/* a finger that only rests does not turn your head */if(p.k!='look'&&p.k!='fire'&&p.k!='eye'&&Math.hypot(n[0]-p.o0[0],n[1]-p.o0[1])<9)return;p.mv=1;if(p.k!='look'&&p.k!='fire'&&p.k!='eye'){p.o=n;return}}
  p.o=n;if(p.k=='eye'){kh_F.y-=x*.0062*wy_o.look;kh_F.p+=y*.0052*wy_o.look*(wy_o.inv?-1:1);if(WK.view=='1')kh_F.y=Math.max(-2.1,Math.min(2.1,kh_F.y))}
  else if(p.k=='look'||p.k=='aim'||p.k=='tap'){I_.lx+=x*.0062;I_.ly+=y*.0052}else if(p.k=='fire'){I_.lx+=x*.0055;I_.ly+=y*.0045}}
function kh_up(ev){const id=ev.pointerId,p=kh_p.get(id);if(!p)return;kh_p.delete(id);kh_free1(p);const ok=ev.type=='pointerup',I_=WK.in;
  if(p.k=='stick')return kh_stickOff(ok);if(p.k=='eye'){if(![...kh_p.values()].some(q=>q.k=='eye'))kh_eyeOff();return}
  if(p.k=='aim'){if(!p.off&&(wy_o.aim==2||!ok||!wy_o.aim&&(p.mv||performance.now()-p.t>260)))I_.aim=0;return}
  if(p.k=='list'){if(ok&&!p.mv&&p.e.isConnected)kh_click(p.e);return}
  if(p.k=='page'){if(ok&&p.e.isConnected&&!p.e.hidden){const r=p.e.getBoundingClientRect(),m=16*K;if(ev.clientX>r.left-m&&ev.clientX<r.right+m&&ev.clientY>r.top-m&&ev.clientY<r.bottom+m)kh_click(p.e)}return}
  /* a touch shorter than one picture still fires once */if(p.k=='fire'&&p.fr==kh_fr&&ok){kh_late=1;return}kh_sync()}
/* let go of everything: a window opens, the phone rings, you get into a car, you die */
function kh_free(){for(const p of kh_p.values()){kh_free1(p);if(p.k=='aim'&&!p.off)WK.in.aim=0}const st=[...kh_p.values()].some(p=>p.k=='stick');kh_p.clear();kh_late=0;kh_sync();if(st||kh_s.lk)kh_stickOff(0);kh_lock(0);kh_eyeOff();if(typeof wb_I!='undefined')wb_I.hold=0}
/* ---- the stick ---- */
/* the part of the picture where a finger takes the stick */
const kh_zone=p=>!wy_o.arr&&!$('#wkpad').hidden&&(wy_o.left?VW-p[0]:p[0])<VW*.42&&p[1]>VH*.36;
function kh_stick(ev){if([...kh_p.values()].some(p=>p.k=='stick'))return;const p=pt(ev);kh_lock(0);kh_p.set(ev.pointerId,{k:'stick'});kh_s.ran=0;kh_s.far=0;const e=$('#wkpad');e.classList.add('dn');
  if(wy_o.arr){const b=kh_box(kh_m,'wkpad');kh_s.x=b.x;kh_s.y=b.y}else kh_padAt(p[0],p[1]);kh_stickTo(p)}
function kh_stickTo(p){const e=$('#wkpad'),s=e.querySelector('s'),I_=WK.in,me=WK.me,R=56*kh_s.k;let x=(p[0]-kh_s.x)/R,y=(p[1]-kh_s.y)/R;const L=Math.hypot(x,y),foot=!wkIn()&&!wy_s.ph;
  /* far up: you run. Up to the mark: you go on running when the finger leaves */
  if(foot&&y<-1.3&&Math.abs(x)<1.5){if(!me.run&&me.st>.06){me.run=1;me.crouch=0;kh_s.ran=1}}const far=foot&&!wy_o.arr&&!wp_b&&y<-1.62&&Math.abs(x)<1.1?1:0;if(far!=kh_s.far){kh_s.far=far;$('#wkrun').classList.toggle('arm',!!far)}
  if(L>1){x/=L;y/=L}const dz=L<.16;if(wy_o.arr&&!dz){const a=Math.round(Math.atan2(y,x)/(Math.PI/4))*Math.PI/4;x=Math.cos(a);y=Math.sin(a)}I_.x=dz?0:x;I_.y=dz?0:-y;s.style.transform=wy_o.arr?'':`translate(${(x*38).toFixed(1)}px,${(y*38).toFixed(1)}px)`;const D={u:y<-.35,d:y>.35,l:x<-.35,r:x>.35};for(const k in D)e.querySelector('.'+k).classList.toggle('on',!dz&&D[k])}
function kh_stickOff(ok){const e=$('#wkpad'),I_=WK.in;I_.x=I_.y=0;if(!e)return;e.classList.remove('dn');const far=kh_s.far;kh_s.far=0;$('#wkrun').classList.remove('arm');e.querySelector('s').style.transform='';e.querySelectorAll('i').forEach(q=>q.classList.remove('on'));if(ok&&far)kh_lock(1);else if(kh_s.ran)WK.me.run=0;kh_s.ran=0;kh_padAt()}
/* ---- running on without a finger ---- */
function kh_lock(on){if(on&&(wkIn()||WK.me.dead||wy_o.arr))return;if(!on==!kh_s.lk)return;kh_s.lk=on;const e=$('#wkpad');$('#wkrun').classList.toggle('lk',!!on);e.classList.toggle('lk',!!on);if(on){WK.me.run=1;WK.me.crouch=0;WK.in.y=1;WK.in.x=0}else{WK.me.run=0;WK.in.y=0}}
/* the mark itself can be tapped too. With arrows it is a plain button for running */
function kh_run(){if(wy_o.arr)return A.wkrun();if([...kh_p.values()].some(p=>p.k=='stick'))return;kh_lock(kh_s.lk?0:1);wkHud()}
/* ---- looking around while you walk on: only the camera turns. Your way and your shots stay as they were ---- */
const kh_F={y:0,p:0,on:0};
function kh_eyeOff(){if(!kh_F.on)return;kh_F.on=0;kh_F.y=Math.atan2(Math.sin(kh_F.y),Math.cos(kh_F.y));wkEl?.classList.remove('kh_look')}
{const f=wkAim;wkAim=dt=>{const F=kh_F,me=WK.me;if(!F.on&&(F.y||F.p)){const k=Math.exp(-dt*13);F.y*=k;F.p*=k;if(Math.abs(F.y)+Math.abs(F.p)<.006)F.y=F.p=0}if(!F.y&&!F.p||wy_s.ph||me.dead)return f(dt);const y=me.yaw,p=me.pitch;F.p=Math.max(-1.2-p,Math.min(1.2-p,F.p));me.yaw=y+F.y;me.pitch=p+F.p;try{f(dt)}finally{me.yaw=y;me.pitch=p}}}
/* from behind, a shot follows the middle of the picture. While that looks elsewhere, it goes straight from your own eyes */
{const f=wf_sight;wf_sight=(R,mt)=>{const F=kh_F,me=WK.me;if(!F.y&&!F.p||WK.view=='1'||wf_.sc)return f(R,mt);const d=wf_dir(),h=new T3.Vector3(me.x,me.y+(mt?1.17:me.crouch?WKV.low:WKV.eye),me.z);return{o:h,d,L:wkRay(h,d,R,1)}}}
/* ---- the picture itself, called from ui.js: the stick on one side, looking everywhere else. On a computer a click takes hold of the mouse ---- */
function wkDown(e){if(e.pointerType=='mouse'){if(document.pointerLockElement==cv)return;if(!wkUiOpen()&&!WK.me.dead)try{cv.requestPointerLock()?.catch?.(()=>{})}catch{}}if(kh_e||wkPn)return;const p=pt(e);if(e.pointerType!='mouse'&&kh_zone(p)&&![...kh_p.values()].some(q=>q.k=='stick')){startSound();return kh_stick(e)}kh_p.set(e.pointerId,{k:'look',o:p,o0:p})}
addEventListener('pointermove',e=>{if(!WK.on)return;if(document.pointerLockElement==cv){WK.in.lx+=e.movementX*.0023;WK.in.ly+=e.movementY*.0021;return}kh_move(e)});
for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(WK.on)kh_up(e)});
/* no finger on the glass any more: nothing may stay pressed, even if a message got lost */
for(const k of['touchend','touchcancel'])addEventListener(k,e=>{if(!WK.on||e.touches.length||!kh_p.size)return;setTimeout(()=>{if(!kh_late&&kh_p.size&&!kh_tc)kh_free()},60)},{passive:true});
let kh_tc=0;addEventListener('touchstart',e=>{kh_tc=e.touches.length},{passive:true,capture:true});for(const k of['touchend','touchcancel'])addEventListener(k,e=>{kh_tc=e.touches.length},{passive:true,capture:true});
{const f=modal;modal=(...a)=>{if(WK.on)kh_free();return f(...a)}}
/* ---- made once, together with the buttons ---- */
function kh_build(){wkEl.addEventListener('pointerdown',kh_down,true);/* the browser makes a click of its own only for a finger that is alone on the glass. Here every finger counts, so that late click is switched off */wkEl.addEventListener('touchstart',e=>{if(!kh_e&&e.cancelable&&kh_role(e.target))e.preventDefault()},{passive:false});wkEl.insertAdjacentHTML('afterbegin','<div id="kh_left"></div>')}
/* called at the end of wkHud */
function kh_hud(){const me=WK.me,m=me.car?'car':me.ride?'gun':'foot';let put=0;if(m!=kh_m){kh_m=m;kh_free();if(m!='foot')WK.in.aim=0;put=1}
  for(const g in KHG){const w=KHG[g].find(i=>{const e=document.getElementById(i);return e&&!e.hidden})||'';if(w==kh_gw[g]||[...kh_p.values()].some(p=>KHG[g].includes(p.e?.id)))continue;kh_gw[g]=w;put=1;for(const i of KHG[g]){const e=document.getElementById(i);if(!e)continue;const to=i==w&&KHL[m][g]?'wkacts':'wkmore';if(e.parentNode.id!=to){e.removeAttribute('style');$('#'+to).append(e)}}}
  if(put)kh_place();{const L=$('#wkmore'),n=[...L.children].some(e=>!e.hidden),b=$('#wy_moreb');if(b.hidden==n)b.hidden=!n;if(!n&&!L.hidden)L.hidden=true}
  /* the little lists of the other parts stand together on the left */{const L=$('#kh_left');for(const i of['whsur','wgcrew','wodrop']){const e=document.getElementById(i);if(e&&e.parentNode!=L)L.append(e)}}
  /* a task of two lines pushes the messages under it down */{const e=$('#wm_line');if(e&&!e.khO){e.khO=new ResizeObserver(()=>stage.style.setProperty('--kx',Math.max(0,e.offsetHeight-24)+'px'));e.khO.observe(e)}}
  kh_guns()}
/* ---- two guns at hand. Tap the other one to take it; tap the one in your hand to choose among all your guns ---- */
let kh_g=(store('kvzGuns')||'').split(',').slice(0,2),kh_ga=0;
function kh_guns(){const own=Object.keys(guns).filter(k=>guns[k].own),w=S.weapon,s=kh_g+'';kh_g=kh_g.filter((k,i)=>own.includes(k)&&kh_g.indexOf(k)==i);let i=kh_g.indexOf(w);if(i<0){if(kh_g.length<2){kh_g.push(w);i=kh_g.length-1}else kh_g[i=Math.min(kh_ga,1)]=w}if(kh_g.length<2){const k=own.find(k=>!kh_g.includes(k));if(k)kh_g.push(k)}kh_ga=i;if(kh_g+''!=s)store('kvzGuns',kh_g+'');
  const o=kh_g[1-i],a=$('#wkgunb'),b=$('#kh_g2'),off=!o||!!wkIn();a.style.order=i;b.style.order=1-i;if(b.hidden!=off)b.hidden=off;a.classList.toggle('solo',!o);if(o){const g=b.querySelector('img'),p=pic('g',o);if(g.src!=p)g.src=p;b.dataset.a='kh_gun:'+o;wkTxt(b.querySelector('i'),String(typeof WFG!='undefined'&&WFG[o]?wf_mag(o):fmt(S.ammo)))}}
Object.assign(A,{kh_gun(k){if(!guns[k]?.own||k==S.weapon)return;S.weapon=k;draw();snd('reload',.7);WK.me.cool=.4;wkHud()}});
/* ---- every frame. The first part runs before you move, the last one after ---- */
WK.mods.unshift({name:'touch0',tick(){const u=wkUiOpen()?1:0,b=wp_b?1:0;if(u&&!kh_ui||b!=kh_wp)kh_free();kh_ui=u;kh_wp=b;if(kh_s.lk){const me=WK.me;if(me.crouch||me.dead||me.climb?.k=='l'||me.car||me.ride)kh_lock(0);else{WK.in.y=1;if(!me.run&&me.st>.4)me.run=1}}}});
wkMod({name:'touch',start(){kh_m='';kh_free();kh_ui=kh_wp=0;kh_F.y=kh_F.p=0},stop(){kh_open(0);kh_free()},died(){if(kh_e)A.kh_save(1);kh_free()},tick(){kh_fr++;if(kh_late){kh_late=0;kh_sync()}}});
addEventListener('blur',()=>{if(WK.on)kh_free()});document.addEventListener('visibilitychange',()=>{if(WK.on)kh_free()});
/* ---- the page "Change buttons": pictures of all buttons that can be moved. kh_e: {c: the places while you work, m: which of the three sets, k: the chosen one} ---- */
const KHM=[['foot','On foot'],['car','Driving'],['gun','On the car gun']];
function kh_open(on){if(!wkEl||!on==!kh_e)return;let e=$('#kh_ed');if(!on){kh_e=null;e.hidden=true;e.textContent='';wkEl.classList.remove('ked');if(WK.on)wkHud();return}
  if(WK.me.dead)return;wkPanel(null);kh_free();kh_e={c:JSON.parse(JSON.stringify(kh_c)),m:kh_m,k:''};if(!e){wkEl.insertAdjacentHTML('beforeend','<section id="kh_ed" aria-label="Change buttons"></section>');e=$('#kh_ed');kh_drag(e)}e.hidden=false;wkEl.classList.add('ked');kh_draw()}
function kh_draw(){const E_=kh_e,e=$('#kh_ed');if(!E_)return;const p=E_.p||[];e.innerHTML=Object.keys(KHL[E_.m]).map(k=>{const[ic,n]=KHN[k];return`<div class="kh_x${KHL[E_.m][k][4][0]?' blk':''}" data-k="${k}">${ic?wkSv(ic):''}<b>${n}</b></div>`}).join('')+`<div id="kh_pn"><header><h2>Change buttons</h2><p></p></header><div class="kh_tb">${KHM.map(([k,n])=>`<button data-a="kh_tab:${k}" class="${k==E_.m?'on':''}" aria-pressed="${k==E_.m}">${n}</button>`).join('')}</div><div class="kh_st"><span>Size</span><button data-a="kh_val:s:-0.1" aria-label="Smaller">${wkSv('minus')}</button><b data-raw></b><button data-a="kh_val:s:0.1" aria-label="Bigger">${wkSv('plus')}</button><span>See-through</span><button data-a="kh_val:o:0.1" aria-label="Less">${wkSv('minus')}</button><b data-raw></b><button data-a="kh_val:o:-0.1" aria-label="More">${wkSv('plus')}</button></div><footer><button class="b dim" data-a="kh_reset">Reset</button><button class="b dim" data-a="kh_close">Cancel</button><button class="b green" data-a="kh_save">Save</button></footer></div>`;trNode(e);if(p.length)kh_pnAt(...p);kh_show()}
function kh_pnAt(x,y){const p=$('#kh_pn'),[t,r,o,l]=kh_in;x=Math.max(l+4,Math.min(VW-r-p.offsetWidth-4,x));y=Math.max(t+4,Math.min(VH-o-p.offsetHeight-4,y));kh_e.p=[x,y];p.style.left=x+'px';p.style.top=y+'px';p.style.right='auto'}
/* do two of them lie on each other */
const kh_hit=(a,b)=>{if(!a.blk&&!b.blk||a.w==a.g&&b.w==b.g)return Math.hypot(a.x-b.x,a.y-b.y)<(a.w+b.w)/2-2;const R=(r,c)=>{const x=Math.max(Math.abs(c.x-r.x)-r.w/2,0),y=Math.max(Math.abs(c.y-r.y)-r.g/2,0);return Math.hypot(x,y)<c.w/2-2};if(a.w!=a.g&&b.w!=b.g)return Math.abs(a.x-b.x)<(a.w+b.w)/2-2&&Math.abs(a.y-b.y)<(a.g+b.g)/2-2;return a.w!=a.g?R(a,b):R(b,a)};
function kh_show(){const E_=kh_e,L=[...$('#kh_ed').querySelectorAll('.kh_x')].map(e=>[e,kh_box(E_.m,e.dataset.k,E_.c)]);let bad=0;for(const[e,b]of L){e.style.opacity=b.o;e.style.left=b.x-b.w/2+'px';e.style.top=b.y-b.g/2+'px';e.style.width=b.w+'px';e.style.height=b.g+'px';e.style.setProperty('--d',Math.min(b.w,b.g)+'px');const h=L.some(q=>q[0]!=e&&kh_hit(b,q[1]));e.classList.toggle('bad',h);e.classList.toggle('on',e.dataset.k==E_.k);bad|=h}
  const p=$('#kh_pn'),q=E_.c[E_.m][E_.k]||{},v=p.querySelectorAll('.kh_st b');v[0].textContent=E_.k?Math.round((q.s||1)*100)+'%':'–';v[1].textContent=E_.k?Math.round((1-(q.o??1))*100)+'%':'–';p.querySelector('.kh_st').classList.toggle('off',!E_.k);const w=p.querySelector('header p'),t=bad?'Red ones lie on each other':E_.k?KHN[E_.k][1]:'Drag a button to its new place. Tap it for size.';if(w.dataset.t!=t){w.dataset.t=t;w.textContent=t;w.className=bad?'bad':'';trNode(w)}}
/* a new middle for the chosen one, kept as a distance from the nearest edge so that it fits other screens too */
function kh_set(x,y){const E_=kh_e,k=E_.k,D=KHL[E_.m][k],b=kh_box(E_.m,k,E_.c),[t,r,o,l]=kh_in,a=kh_sz(),u=b.blk&&(k=='wkpad'||k=='kh_hp'||k=='wy_mini')?a[0]:a[1],M=(VW+l-r)/2,q=E_.c[E_.m][k]??={s:1,o:1};x=Math.max(l+b.w/2+3,Math.min(VW-r-b.w/2-3,x));y=Math.max(t+b.g/2+3,Math.min(VH-o-b.g/2-3,y));
  let h=Math.abs(x-M)<VW*.17?'c':x<M?'l':'r',X=h=='c'?x-M:h=='l'?x-l:VW-r-x;const v=y<VH*.45?'t':'b';if(wy_o.left&&D[2]!='t'){if(h=='c')X=-X;else h=h=='l'?'r':'l'}Object.assign(q,{h,x:r2(X/u),v,y:r2((v=='t'?y-t:VH-o-y)/u)})}
function kh_drag(e){let id=null,k,o,b;e.addEventListener('pointerdown',ev=>{if(id!=null||!kh_e||ev.target.closest('button'))return;const x=ev.target.closest('.kh_x'),h=ev.target.closest('#kh_pn');if(!x&&!h){kh_e.k='';return kh_show()}ev.preventDefault();id=ev.pointerId;o=pt(ev);k=x?1:2;if(x){kh_e.k=x.dataset.k;b=kh_box(kh_e.m,kh_e.k,kh_e.c);kh_show()}else b={x:h.offsetLeft,y:h.offsetTop};try{e.setPointerCapture(id)}catch{}});
  e.addEventListener('pointermove',ev=>{if(ev.pointerId!==id||!kh_e)return;const n=pt(ev),x=n[0]-o[0],y=n[1]-o[1];if(k==1){if(!b.mv&&Math.hypot(x,y)<5)return;b.mv=1;$('#kh_pn').classList.add('dim');kh_set(b.x+x,b.y+y);kh_show()}else kh_pnAt(b.x+x,b.y+y)});
  for(const q of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(q,ev=>{if(ev.pointerId!==id)return;id=null;$('#kh_pn')?.classList.remove('dim')})}
Object.assign(A,{kh_edit(){kh_open(1)},kh_close(){kh_open(0)},kh_tab(m){if(!kh_e||!KHL[m])return;kh_e.m=m;kh_e.k='';kh_draw()},kh_reset(){if(!kh_e)return;kh_e.c[kh_e.m]={};kh_e.k='';kh_draw()},
  kh_val(k,d){const E_=kh_e;if(!E_?.k)return;const q=E_.c[E_.m][E_.k]??={s:1,o:1};if(k=='s')q.s=r2(Math.max(.6,Math.min(1.8,(q.s||1)+ +d)));else q.o=r2(Math.max(kh_low(E_.k),Math.min(1,(q.o??1)+ +d)));kh_show()},
  kh_save(q){if(!kh_e)return;const c=kh_e.c;store('kvzBtn',JSON.stringify(c));kh_c=kh_load();kh_open(0);kh_place();if(!q)toast('Saved')}});
