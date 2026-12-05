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
const DEF_CFG={nombre:'Golf de los sábados',pct:100,rep:'partida',med:'stb',tabla:{'3':[4,2,0]}};

/* ---------- datos ---------- */
const D={cfg:null,jug:{},part:{},cards:{}};
const S={view:'partidas',pid:null,ptab:'hoyo',hole:1,form:null,season:null,sort:'pts',player:null,editJ:null,newJ:null,confirm:null,pedit:false};
let db=null,store=null,canWrite=false,readOnly=false,sync='local',loading=true;
const cfg=()=>Object.assign({},DEF_CFG,D.cfg||{});
function loadCache(){try{const c=JSON.parse(localStorage.getItem('sabados:cache')||'null');if(c){Object.assign(D,c)}}catch(e){}}
let cacheT=null;function saveCache(){clearTimeout(cacheT);cacheT=setTimeout(()=>{try{localStorage.setItem('sabados:cache',JSON.stringify(D))}catch(e){}},300)}
const Q={};
function put(path,data){saveCache();if(!db)return;const q=Q[path]||(Q[path]={busy:false,next:null,t:null});q.next=data;clearTimeout(q.t);q.t=setTimeout(()=>flush(path),path.includes('/tarjetas/')?500:0)}
const pending=path=>{const q=Q[path];return !!(q&&(q.busy||q.next))};
async function flush(path){const q=Q[path];if(!q||q.busy||!q.next)return;const data=q.next;q.next=null;q.busy=true;
  try{if(data.__del)await db.doc(path).delete();else await db.doc(path).set(data);setSync('ok')}
  catch(e){q.busy=false;if(e&&e.code==='invalid_argument'){readOnly=true;canWrite=false;if(store)store.pin.clear();S.pinMsg='El PIN guardado ya no vale. Escribe el PIN nuevo del grupo.';setSync('ro');render();return}
    if(!q.next)q.next=data;setSync('err');setTimeout(()=>flush(path),5000);return}
  q.busy=false;if(q.next)flush(path)}
function del(path){if(!db){saveCache();return}const q=Q[path]||(Q[path]={busy:false,next:null,t:null});q.next={__del:1};flush(path)}
function setSync(s){if(sync===s)return;sync=s;const e=$('#sync');if(e)e.textContent=syncTxt()}
const syncTxt=()=>({ok:'Guardado para todo el grupo',err:'Sin conexión: se guardará al volver la cobertura',ro:'Solo para mirar',local:'Guardado solo en este móvil',wait:'Conectando…'}[sync]||'');
const writable=()=>!readOnly&&canWrite===true;
