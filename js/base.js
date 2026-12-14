// Golf de los sábados · Utilidades y datos guardados
'use strict';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dec=(v,d=1)=>v==null||!isFinite(v)?'–':(Math.round(v*10**d)/10**d).toLocaleString('es-ES');
const ptsTxt=v=>v==null?'–':Number.isInteger(v)?String(v):dec(v,1);
const fmtHj=h=>h==null?'–':h<0?'+'+(-h):String(h);
const fmtHi=h=>h==null?'–':h<0?'+'+dec(-h):dec(h);
const parseNum=v=>{if(v==null)return null;v=String(v).trim().replace(',','.');if(v==='')return null;let s=1;if(v.startsWith('+')){s=-1;v=v.slice(1)}const n=Number(v);return isFinite(n)?n*s:null};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fdate=s=>{if(!s)return'';const[y,m,d]=s.split('-');const dt=new Date(+y,+m-1,+d);return dt.toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short',year:'numeric'})};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const course=id=>COURSES.find(c=>c.id===id)||null;
const parOf=c=>c.holes.reduce((a,h)=>a+h.par,0);
const DEF_CFG={nombre:'Golf de los sábados',pct:100,rep:'hoyo',med:'neto',tabla:{'3':[4,2,0]}};

/* ---------- datos ---------- */
const D={cfg:null,jug:{},part:{},cards:{},conv:{}};
const S={view:'partidas',pid:null,ptab:'hoyo',hole:1,form:null,season:null,sort:'pts',player:null,editJ:null,newJ:null,confirm:null,pedit:false};
let db=null,store=null,canWrite=false,readOnly=false,sync='local',loading=true;
const cfg=()=>Object.assign({},DEF_CFG,D.cfg||{});
function loadCache(){try{const c=JSON.parse(localStorage.getItem('sabados:cache')||'null');if(c){Object.assign(D,c)}}catch(e){}}
let cacheT=null;function saveCache(){clearTimeout(cacheT);cacheT=setTimeout(()=>{try{localStorage.setItem('sabados:cache',JSON.stringify(D))}catch(e){}},300)}
const Q={};
/* Bandeja de salida guardada en el móvil: lo apuntado que aún no ha llegado a la base de datos.
   Sobrevive aunque se cierre la página o se caiga la conexión, y se sube sola al volver. */
const OUTK='sabados:out';let OUT={};try{OUT=JSON.parse(localStorage.getItem(OUTK)||'{}')||{}}catch(e){OUT={}}
function saveOut(){try{localStorage.setItem(OUTK,JSON.stringify(OUT))}catch(e){}}
const outN=()=>Object.keys(OUT).length;
function flushOut(){if(!db)return;Object.keys(OUT).forEach(path=>{const q=Q[path]||(Q[path]={busy:false,next:null,t:null});if(!q.busy&&!q.next){q.next=OUT[path];flush(path)}})}
function put(path,data){saveCache();OUT[path]=data;saveOut();if(!db)return;const q=Q[path]||(Q[path]={busy:false,next:null,t:null});q.next=data;clearTimeout(q.t);q.t=setTimeout(()=>flush(path),path.includes('/tarjetas/')?500:0)}
const pending=path=>{const q=Q[path];return !!(q&&(q.busy||q.next))||OUT[path]!==undefined};
async function flush(path){const q=Q[path];if(!q||q.busy||!q.next)return;const data=q.next;q.next=null;q.busy=true;
  try{if(data.__del)await db.doc(path).delete();else await db.doc(path).set(data);if(!q.next&&OUT[path]===data){delete OUT[path];saveOut()}setSync(outN()?sync:'ok')}
  catch(e){q.busy=false;if(e&&e.code==='invalid_argument'){readOnly=true;canWrite=false;if(store)store.pin.clear();S.pinMsg='El PIN guardado ya no vale. Escribe el PIN nuevo del grupo.';setSync('ro');render();return}
    if(!q.next)q.next=data;setSync('err');setTimeout(()=>flush(path),5000);return}
  q.busy=false;if(q.next)flush(path)}
function del(path){OUT[path]={__del:1};saveOut();if(!db){saveCache();return}const q=Q[path]||(Q[path]={busy:false,next:null,t:null});q.next=OUT[path];flush(path)}
function setSync(s){if(sync===s)return;sync=s;const e=$('#sync');if(e)e.textContent=syncTxt()}
const syncTxt=()=>({ok:'Guardado para todo el grupo',err:'Sin conexión: guardado en el móvil, se sube al volver la cobertura',ro:'Solo para mirar',local:'Guardado solo en este móvil',wait:'Conectando…'}[sync]||'');
const writable=()=>!readOnly&&canWrite===true;

/* ---------- aspecto: modo sol (claro) o club (oscuro) ---------- */
const themeNow=()=>document.documentElement.dataset.theme==='club'?'club':'sol';
function setTheme(t){t=t==='club'?'club':'sol';document.documentElement.dataset.theme=t;try{localStorage.setItem('sabados:theme',t)}catch(e){}
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='club'?'#0F3B2D':'#F6F1E4'}
setTheme(themeNow());
const ICO={sun:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  partidas:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 21V3l10 4-10 4"/><path d="M3 21h14"/></svg>',
  liga:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/></svg>',
  jugadores:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2a5 5 0 0 1 5.5 5.8"/></svg>',
  ajustes:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>'};
const themeBtn=()=>`<button class="btn thsw" data-a="theme" aria-label="${themeNow()==='club'?'Modo sol: colores claros, se lee mejor al sol':'Modo club: colores oscuros'}" title="${themeNow()==='club'?'Modo sol':'Modo club'}">${themeNow()==='club'?ICO.sun:ICO.moon}</button>`;
const how=(t,body)=>`<details class="how"><summary>${esc(t)}</summary>${body}</details>`;
