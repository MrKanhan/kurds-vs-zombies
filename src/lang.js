/* ---------- languages: English and Central Kurdish (Sorani), right to left ---------- */
/* The game is written in English. In Kurdish mode every text on the stage is looked up here as it appears.
   # stands for a number, {} for a name or another phrase that is looked up on its own. */
let LANG='en';
const DIG='٠١٢٣٤٥٦٧٨٩',num=s=>LANG=='ku'?String(s).replace(/\d/g,d=>DIG[d]):String(s),FD=()=>LANG=='ku'?'Vazirmatn':'Lalezar',SX=()=>LANG=='ku'?-1:1;
const KU=Object.assign(Object.create(null),{/*@@ku*/});
const MISS=new Set(),KP=[],trC=new Map();
function trRaw(s){const n=[],k=s.replace(/\d+(?:,\d{3})*(?:\.\d+)?/g,m=>(n.push(m),'#'));let v=KU[k];if(v==null){const l=k[0].toLowerCase()+k.slice(1),u=k[0].toUpperCase()+k.slice(1);v=KU[l]??KU[u]}if(v!=null){let i=0;return v.replace(/#(\d)?/g,(_,j)=>num(n[j?j-1:i++]??''))}
  if(!/[A-Za-z]/.test(k))return num(s);
  for(const[re,t]of KP){const m=re.exec(s);if(m){let i=1;return t.replace(/\{(\d)?\}|#/g,(x,j)=>{const q=m[j?+j:i++]??'';return x=='#'?num(q):tr(q)})}}
  const P=s.split(/(?<=[.!?])\s+/);if(P.length>1)return P.map(tr).join(' ');MISS.add(k);return s}
function tr(s){if(LANG!='ku'||!s)return s;s=String(s);const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),k=m[2];if(!k)return s;let v=trC.get(k);if(v==null){v=trRaw(k);if(trC.size>4000)trC.clear();trC.set(k,v)}return m[1]+v+m[3]}
const ATT=['aria-label','placeholder','title','alt'];
function trNode(n){if(n.nodeType==3){const p=n.parentElement;if(!p||p.lang=='ckb'||p.closest('[data-raw]'))return;if(LANG=='ku'){if(n.nodeValue===n.kuV)return;const v=tr(n.nodeValue);if(v!==n.nodeValue){n.enV=n.nodeValue;n.kuV=v;n.nodeValue=v}}else if(n.enV!=null&&n.nodeValue===n.kuV){n.nodeValue=n.enV;n.enV=n.kuV=null}return}
  if(n.nodeType!=1||n.lang=='ckb')return;for(const a of ATT){const v=n.getAttribute(a);if(!v)continue;const c=(n.enA??={});if(LANG=='ku'){if(c[a+'k']!==v){const t=tr(v);if(t!==v){c[a]=v;c[a+'k']=t;n.setAttribute(a,t)}}}else if(c[a]!=null&&c[a+'k']===v){n.setAttribute(a,c[a]);c[a]=null}}for(const q of n.childNodes)trNode(q)}
function setLang(l){LANG=l;try{localStorage.kvzLang=l}catch{}stage.lang=l=='ku'?'ckb':'en';stage.dir=l=='ku'?'rtl':'ltr';trC.clear();cx.direction=stage.dir;document.querySelectorAll('.lng button').forEach(b=>b.classList.toggle('on',b.dataset.a=='lang:'+l));trNode(stage);for(const q of stage.children)trNode(q)}
function initLang(){for(const k of Object.keys(KU).filter(k=>k.includes('{}')).sort((a,b)=>b.length-a.length))KP.push([new RegExp('^'+k.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{\}/g,'([^.!?]+?)').replace(/#/g,'(\\d+(?:,\\d{3})*(?:\\.\\d+)?)')+'$'),KU[k]]);
  KU[S.name]=S.name;KU.English='English';for(const c in ROADS)for(const s of ROADS[c].s)KU[s[0]]=s[1];let l;try{l=localStorage.kvzLang}catch{}l??=/^(ckb|ku)/i.test(navigator.language||'')?'ku':'en';
  new MutationObserver(L=>{if(LANG!='ku')return;for(const m of L)if(m.type=='characterData')trNode(m.target);else for(const n of m.addedNodes)trNode(n)}).observe(stage,{subtree:true,childList:true,characterData:true});setLang(l);document.fonts?.load('900 40px Vazirmatn','کورد');document.fonts?.load('40px Lalezar')}
A.lang=l=>{setLang(l);dial();top();quest();if(panel)draw();if(roadC)roadUI();voiceBar();if($('#modal .set'))A.settings()};
