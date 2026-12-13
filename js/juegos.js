// Golf de los sábados · Formas de juego, premios, rondas, convocatoria y récords
'use strict';
/* ---------- formas de juego ---------- */
const MODES=['puntos','skins','match1','nassau','match','mbs','seises','lobo'];
const INDIV=['puntos','skins','seises','lobo'];
const MODE_INFO={
  puntos:{l:'Puntos',ok:n=>n>=1,need:'1 o más',d:'En cada hoyo se reparten puntos según el puesto (por ejemplo 4-2-0 con 3 jugadores). Lo podéis cambiar en Ajustes.'},
  skins:{l:'Skins con bote',ok:n=>n>=2,need:'2 o más',d:'Cada hoyo vale 1 punto para quien hace el mejor resultado neto él solo. Si empatan, el punto se acumula al bote del hoyo siguiente.'},
  match1:{l:'Match 1 contra 1',ok:n=>n===2,need:'2',d:'Con hándicap: cada hoyo lo gana quien hace menos golpes netos. Gana quien gane más hoyos.'},
  nassau:{l:'Nassau',ok:n=>n===2||n===4,need:'2 o 4',d:'Tres matches en uno: ida, vuelta y total (en 9 hoyos, dos mitades y total). Cada uno vale 1 punto, ½ si empatan. Uno contra uno, o por parejas a mejor bola.'},
  match:{l:'Parejas: mejor y peor bola',ok:n=>n===4,need:'4',d:'En cada hoyo, 1 punto para la pareja con la mejor bola y 1 para la que no tenga la peor. Si empatan, ese punto no es para nadie.'},
  mbs:{l:'Parejas: mejor bola Stableford',ok:n=>n===4,need:'4',d:'En cada hoyo cuenta el mejor Stableford de cada pareja. Gana la pareja que sume más.'},
  seises:{l:'Seises',ok:n=>n===4,need:'4',d:'Las parejas cambian cada 6 hoyos (cada 3 en 9 hoyos) y todos juegan con todos. Cada hoyo que gana una pareja (mejor bola neta) da 1 punto a cada uno.'},
  lobo:{l:'Lobo',ok:n=>n===4,need:'4',d:'Por turnos, cada hoyo uno es el lobo: después de las salidas elige compañero o juega solo. Si gana la pareja, 1 punto para cada uno. Lobo solo: 3 puntos si gana; si pierde, 1 para cada rival.'}};
const needPairs=(m,n)=>m==='match'||m==='mbs'||(m==='nassau'&&n===4);
const modeOk=F=>{const m=F.mode||'puntos',n=F.players.length;return MODE_INFO[m].ok(n)&&(!needPairs(m,n)||pairsOk(F))};
const valOf=med=>x=>x.x?1e3:med==='bruto'?x.gross:x.net;

/* Skins: se resuelven en orden; un hoyo sin apuntar del todo corta la cuenta */
function skinsCalc(P,R,H,med){const val=valOf(med);let pot=0,any=false,next=null;const tot=R.map(()=>0),holes={};
  for(const h of H){const v=R.map(r=>r.hs[h-1]);if(v.some(x=>!x)){next=h;break}pot++;const vv=v.map(val),b=Math.min(...vv),w=vv.map((x,i)=>x===b?i:-1).filter(i=>i>=0);
    if(w.length===1&&b<1e3){tot[w[0]]+=pot;holes[h]={w:w[0],v:pot};R.forEach((r,i)=>r.hs[h-1].pts=i===w[0]?pot:0);pot=0}else{holes[h]={carry:pot};R.forEach(r=>r.hs[h-1].pts=0)}any=true}
  R.forEach((r,i)=>{r.pts=tot[i];r.ptsRaw=tot[i]});return{kind:'skins',any,holes,pot,next}}
/* Seises: tres tramos con parejas distintas */
const SEIS=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]];
const seisSeg=n=>Math.max(1,Math.round(n/3));
function seisesCalc(P,R,H,med){const val=valOf(med),seg=seisSeg(holesOf(P,course(P.courseId)).length);let any=false;const tot=R.map(()=>0),holes={};
  if(R.length===4)H.forEach((h,idx)=>{const k=Math.min(2,Math.floor(idx/seg)),pr=SEIS[k],v=R.map(r=>r.hs[h-1]);if(v.some(x=>!x))return;
    const best=pr.map(a=>Math.min(...a.map(i=>val(v[i])))),w=best[0]<best[1]?0:best[1]<best[0]?1:-1;R.forEach(r=>r.hs[h-1].pts=0);
    if(w>=0)pr[w].forEach(i=>{tot[i]++;R[i].hs[h-1].pts=1});holes[h]={k,w};any=true});
  R.forEach((r,i)=>{r.pts=tot[i];r.ptsRaw=tot[i]});return{kind:'seises',any,holes,seg}}
/* Lobo: el turno va rotando; cada hoyo hace falta saber con quién va */
function loboCalc(P,R,H,med,X){const val=valOf(med),lo=X.lobo||{};let any=false;const tot=R.map(()=>0),holes={};
  if(R.length===4)H.forEach((h,idx)=>{const L=idx%4,ch=lo[h],v=R.map(r=>r.hs[h-1]);R.forEach(r=>{if(r.hs[h-1])r.hs[h-1].pts=null});
    const pi=ch&&ch!=='solo'?R.findIndex(r=>r.p.id===ch):-1;if(!ch||(ch!=='solo'&&(pi<0||pi===L))||v.some(x=>!x)){holes[h]={L,pend:!ch};return}
    const vv=v.map(val);R.forEach(r=>r.hs[h-1].pts=0);let w='=';
    if(ch==='solo'){const O=[0,1,2,3].filter(i=>i!==L),bo=Math.min(...O.map(i=>vv[i]));if(vv[L]<bo){tot[L]+=3;R[L].hs[h-1].pts=3;w='L'}else if(bo<vv[L]){O.forEach(i=>{tot[i]++;R[i].hs[h-1].pts=1});w='O'}}
    else{const A=[L,pi],B=[0,1,2,3].filter(i=>!A.includes(i)),ba=Math.min(...A.map(i=>vv[i])),bb=Math.min(...B.map(i=>vv[i]));
      if(ba<bb){A.forEach(i=>{tot[i]++;R[i].hs[h-1].pts=1});w='L'}else if(bb<ba){B.forEach(i=>{tot[i]++;R[i].hs[h-1].pts=1});w='O'}}
    holes[h]={L,ch,w};any=true});
  R.forEach((r,i)=>{r.pts=tot[i];r.ptsRaw=tot[i]});return{kind:'lobo',any,holes}}
const pairIx=(P,R)=>{const pr=P.pairs;if(!Array.isArray(pr)||pr.length!==2)return null;const ix=pr.map(ids=>ids.map(id=>R.findIndex(r=>r.p.id===id)).filter(i=>i>=0));return ix.some(a=>a.length!==2)?null:{ix,ids:pr}};
/* Mejor bola Stableford por parejas */
function mbsCalc(P,R,H){const pi=pairIx(P,R);if(!pi)return null;let pa=0,pb=0,n=0;const holes={};
  for(const h of H){const v=pi.ix.map(a=>a.map(i=>R[i].hs[h-1]));if(v.flat().some(x=>!x))continue;const a=Math.max(...v[0].map(x=>x.stb)),b=Math.max(...v[1].map(x=>x.stb));holes[h]={a,b};pa+=a;pb+=b;n++}
  return{kind:'mbs',ix:pi.ix,ids:pi.ids,pa,pb,n,holes}}
/* Nassau: ida, vuelta y total */
function nassauCalc(P,R,H,med){const val=valOf(med);let pi;if(R.length===2)pi={ix:[[0],[1]],ids:[[R[0].p.id],[R[1].p.id]],one:true};else{pi=pairIx(P,R);if(!pi)return null}
  const holes={};let n=0;for(const h of H){const v=pi.ix.map(a=>a.map(i=>R[i].hs[h-1]));if(v.flat().some(x=>!x))continue;const A=Math.min(...v[0].map(val)),B=Math.min(...v[1].map(val));holes[h]={a:A<B?1:0,b:B<A?1:0};n++}
  const nh=H.length,half=Math.ceil(nh/2),parts=nh>9?[['Ida',H.slice(0,half)],['Vuelta',H.slice(half)]]:[[`Hoyos ${H[0]}-${H[half-1]}`,H.slice(0,half)],[`Hoyos ${H[half]}-${H[nh-1]}`,H.slice(half)]];
  let pa=0,pb=0;const segs=[...parts,['Total',H]].map(([l,HS])=>{let a=0,b=0,p=0;HS.forEach(h=>{const x=holes[h];if(x){a+=x.a;b+=x.b;p++}});const left=HS.length-p,d=a-b,done=left===0||Math.abs(d)>left;
    let ga=0,gb=0;if(done){if(d>0)ga=1;else if(d<0)gb=1;else{ga=.5;gb=.5}}pa+=ga;pb+=gb;return{l,a,b,p,left,done,ga,gb}});
  return{kind:'nassau',ix:pi.ix,ids:pi.ids,one:!!pi.one,pa,pb,n,holes,segs,left:H.length-n}}
function nassauCard(C,h){const M=C.match,nm=k=>esc(pairName(C,k)),hm=h!=null?M.holes[h]:null;
  const st=x=>{const d=x.a-x.b;if(!x.p)return 'Sin empezar';if(x.done)return d===0?'Empate · ½ y ½':`${d>0?nm(0):nm(1)} · 1 punto`;return d===0?'Van iguales':`${d>0?nm(0):nm(1)} va ${Math.abs(d)} arriba`};
  return `<div class="match"><div class="mrow"><span class="pn">${nm(0)}</span><b class="msc">${ptsTxt(M.pa)} – ${ptsTxt(M.pb)}</b><span class="pn r">${nm(1)}</span></div>
   <ul class="segs">${M.segs.map(x=>`<li><span>${esc(x.l)}</span><b>${st(x)}</b></li>`).join('')}</ul>${hm?`<p class="mh">Hoyo ${h}: ${hm.a?'lo gana '+nm(0):hm.b?'lo gana '+nm(1):'empate'}</p>`:''}</div>`}
function mbsCard(C,h){const M=C.match,nm=k=>esc(pairName(C,k)),hm=h!=null?M.holes[h]:null,lead=M.pa===M.pb?(C.full?'Empate':'Van empatados'):`${C.full?'Gana':'Va ganando'} ${nm(M.pa>M.pb?0:1)}`;
  return `<div class="match"><div class="mrow"><span class="pn">${nm(0)}</span><b class="msc">${M.pa} – ${M.pb}</b><span class="pn r">${nm(1)}</span></div><p class="lbl">${M.n?`${lead} · puntos Stableford, ${M.n} hoyo${M.n>1?'s':''}`:'Aún sin hoyos completos'}</p>${hm?`<p class="mh">Hoyo ${h}: ${hm.a} – ${hm.b}</p>`:''}</div>`}

/* Lo que pasa en este hoyo según el juego */
function gameHole(C,h,ed){const G=C.game,idx=C.H.indexOf(h);if(!G)return '';const nm=i=>esc(C.R[i].p.n);
  if(G.kind==='skins'){const x=G.holes[h];const t=x?(x.w!=null?`Se lo lleva <b>${nm(x.w)}</b>: ${x.v} punto${x.v>1?'s':''}`:`Empate: el bote pasa al siguiente (${x.carry} punto${x.carry>1?'s':''})`):h===G.next?`En juego en este hoyo: <b>${G.pot+1} punto${G.pot?'s':''}</b>${G.pot?' (con bote)':''}`:'Se decide cuando estén apuntados los hoyos anteriores';
    return `<p class="gm">${t}</p>`}
  if(G.kind==='seises'&&C.R.length===4){const k=Math.min(2,Math.floor(idx/G.seg)),pr=SEIS[k],a=k*G.seg,b=k<2?Math.min(C.H.length,(k+1)*G.seg):C.H.length;
    const x=G.holes[h];return `<p class="gm">Hoyos ${C.H[a]}-${C.H[b-1]}: <b>${nm(pr[0][0])} y ${nm(pr[0][1])}</b> contra <b>${nm(pr[1][0])} y ${nm(pr[1][1])}</b>${x?` · ${x.w<0?'empate':'gana '+pr[x.w].map(nm).join(' y ')}`:''}</p>`}
  if(G.kind==='lobo'&&C.R.length===4){const L=idx%4,ch=((cardsOf(C.pid)._x||{}).lobo||{})[h],x=G.holes[h];
    const res=x&&x.w?(x.w==='='?'Empate: nadie suma':x.ch==='solo'?(x.w==='L'?`El lobo gana solo: <b>3 puntos</b> para ${nm(L)}`:'El lobo pierde: 1 punto para cada rival'):(x.w==='L'?`Gana el lobo con su pareja: 1 punto cada uno`:`Ganan los otros dos: 1 punto cada uno`)):'';
    return `<div class="gm lobo"><p>Lobo de este hoyo: <b>${nm(L)}</b>${ch?` · ${ch==='solo'?'juega <b>solo</b>':'va con <b>'+esc((C.R.find(r=>r.p.id===ch)||{p:{n:''}}).p.n)+'</b>'}`:''}</p>
     ${ed?`<div class="chips">${C.R.map((r,i)=>i===L?'':`<button class="chip" data-a="xset" data-k="lobo" data-v="${esc(r.p.id)}" aria-pressed="${ch===r.p.id}">Con ${esc(r.p.n)}</button>`).join('')}<button class="chip" data-a="xset" data-k="lobo" data-v="solo" aria-pressed="${ch==='solo'}">Solo</button></div>`:''}
     ${res?`<p>${res}</p>`:!ch?'<p class="hint">Elegid con quién va el lobo para que cuente el hoyo.</p>':''}</div>`}
  return ''}

/* ---------- premios: bola más cercana y drive más largo ---------- */
const EXK={cerca:{l:'Bola más cercana',par:3},drive:{l:'Drive más largo',par:5}};
function extrasOf(pid,P,c,H){const X=cardsOf(pid)._x||{},on=P.ex||{},n={},list=[];
  Object.keys(EXK).forEach(k=>{if(!on[k])return;H.forEach(h=>{const j=(X[k]||{})[h];if(j&&c.holes[h-1].par===EXK[k].par){n[j]=(n[j]||0)+1;list.push({k,h,j})}})});return{on,n,list}}
function extrasHole(C,h,ed){const par=C.c.holes[h-1].par,X=cardsOf(C.pid)._x||{};const ks=Object.keys(EXK).filter(k=>C.ex.on[k]&&EXK[k].par===par);if(!ks.length)return '';
  return `<section class="card"><h2>Premio de este hoyo</h2>${ks.map(k=>{const j=(X[k]||{})[h];return `<div class="f"><span class="lbl">${EXK[k].l} · 1 punto</span>${ed?`<div class="chips">${C.R.map(r=>`<button class="chip" data-a="xset" data-k="${k}" data-v="${esc(r.p.id)}" aria-pressed="${j===r.p.id}">${esc(r.p.n)}</button>`).join('')}</div>`:`<p>${j?esc((C.R.find(r=>r.p.id===j)||{p:{n:'–'}}).p.n):'Sin apuntar'}</p>`}</div>`}).join('')}</section>`}

/* ---------- rondas ---------- */
const RD_WHY=['No pasa de rojas','Tres putts','Al agua','Fuera de límites','Otra'];
function rondasOf(pid,ps){const cs=cardsOf(pid),n={},list=[];ps.forEach(p=>{const rd=(cs[p.id]||{}).rd||{};Object.entries(rd).forEach(([h,a])=>(a||[]).forEach(w=>{n[p.id]=(n[p.id]||0)+1;list.push({j:p.id,h:+h,w})}))});return{n,list}}
function rdBits(C,r,h,ed){const rd=(((cardsOf(C.pid)[r.p.id])||{}).rd||{})[h]||[],open=S.rdOpen===r.p.id+'@'+h;
  return `${rd.length||open?`<div class="rds">${rd.map((w,i)=>`<span class="rdt">🍺 ${esc(w)}${ed?` <button class="x" data-a="rdDel" data-j="${esc(r.p.id)}" data-i="${i}" aria-label="Quitar esta ronda">✕</button>`:''}</span>`).join('')}
   ${open?`<div class="chips">${RD_WHY.map(w=>`<button class="chip sm" data-a="rdAdd" data-j="${esc(r.p.id)}" data-v="${esc(w)}">${esc(w)}</button>`).join('')}</div>`:''}</div>`:''}`}
const rdLink=(r,ed)=>ed?`<button class="lnk" data-a="rdOpen" data-j="${esc(r.p.id)}">🍺 Ronda</button>`:'';

/* Resultado: premios y rondas del día */
function resExtras(C){const nm=id=>esc((C.R.find(r=>r.p.id===id)||{p:{n:'?'}}).p.n);let out='';
  if(C.ex.list.length){const by={};C.ex.list.forEach(x=>(by[x.j]=by[x.j]||[]).push(`${EXK[x.k].l.toLowerCase()} en el ${x.h}`));
    out+=`<section class="card"><h2>Premios</h2><ul class="plain">${Object.entries(by).sort((a,b)=>b[1].length-a[1].length).map(([j,a])=>`<li><b>${nm(j)}</b> · ${a.length} punto${a.length>1?'s':''} <span class="mut">(${esc(a.join(', '))})</span></li>`).join('')}</ul></section>`}
  if(C.rd.list.length){const by={};C.rd.list.forEach(x=>(by[x.j]=by[x.j]||[]).push(`${x.w.toLowerCase()} en el ${x.h}`));
    out+=`<section class="card"><h2>🍺 Rondas</h2><ul class="plain">${Object.entries(by).sort((a,b)=>b[1].length-a[1].length).map(([j,a])=>`<li><b>${nm(j)}</b> paga ${a.length} <span class="mut">(${esc(a.join(', '))})</span></li>`).join('')}</ul></section>`}
  return out}

/* Varias partidas el mismo día: clasificación conjunta por Stableford */
function dayBoard(C){const same=Object.entries(D.part).filter(([id,P])=>P.fecha===C.P.fecha);if(same.length<2)return '';const rows=[];
  same.forEach(([id,P])=>{if(id!==C.pid)subCards(id);const s=sumOf(id);if(!s||!s.res)return;(P.players||[]).forEach(p=>{const r=s.res[p.id];if(r&&r.n)rows.push({n:p.n,sb:r.sb,h:r.n,nh:s.nh,ab:r.ab,campo:(course(P.courseId)||{}).name})})});
  if(!rows.length)return '';rows.sort((a,b)=>b.sb-a.sb);
  return `<section class="card"><h2>Clasificación del día</h2><p class="lbl">Todas las partidas del ${esc(shortD(C.P.fecha))}, por puntos Stableford.</p><div class="board">${rows.map((r,k)=>`<div class="brow"><span class="pos">${k+1}</span><span class="nm">${esc(r.n)}</span><span class="pt"></span><span class="pt">${r.sb} <small class="th">stb${r.h<r.nh?' · '+r.h+' h':''}</small></span></div>`).join('')}</div></section>`}

/* ---------- convocatoria del sábado ---------- */
const nextSat=()=>{const d=new Date();d.setDate(d.getDate()+(6-d.getDay()+7)%7);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function groupSizes(n){if(n<=4)return[n];const g=Math.ceil(n/4),b=Math.floor(n/g),e=n%g;return[...Array(g)].map((x,i)=>b+(i<e?1:0))}
/* Partidas equilibradas: se ordenan por hándicap y se reparten en serpiente (1-2-3-3-2-1…) */
function makeGroups(ids,noise){const L=ids.map(id=>({id,k:(D.jug[id]&&D.jug[id].hi!=null?D.jug[id].hi:36)+(noise?(Math.random()-.5)*8:0)})).sort((a,b)=>a.k-b.k);
  const sz=groupSizes(L.length),G=sz.map(()=>[]);let i=0,dir=1;for(const x of L){let t=0;while(G[i].length>=sz[i]&&t<20){i+=dir;if(i>=G.length){i=G.length-1;dir=-1}else if(i<0){i=0;dir=1}t++}G[i].push(x.id);i+=dir;if(i>=G.length){i=G.length-1;dir=-1}else if(i<0){i=0;dir=1}}
  return G}
function convCard(){const js=Object.entries(D.jug).filter(([,j])=>!j.arch).sort((a,b)=>a[1].n.localeCompare(b[1].n,'es'));if(js.length<2)return '';
  const f=nextSat(),cv=(D.conv||{})[f]||{va:{}},va=cv.va||{},yes=js.filter(([id])=>va[id]===true),ed=writable(),G=S.cvG;
  const avg=g=>{const a=g.map(id=>(D.jug[id]||{}).hi).filter(v=>v!=null);return a.length?dec(a.reduce((x,y)=>x+y,0)/a.length):'–'};
  return `<section class="card conv"><div class="row" style="justify-content:space-between"><h2>${f===today()?'Hoy':esc(fdate(f).replace(/ \d{4}$/,''))}: ¿quién viene?</h2><span class="lbl"><b>${yes.length}</b> vienen</span></div>
   <div class="chips">${js.map(([id,j])=>`<button class="chip" data-a="${ed?'cvTog':'noop'}" data-id="${esc(id)}" aria-pressed="${va[id]===true}">${va[id]===true?'✓ ':''}${esc(j.n)}</button>`).join('')}</div>
   ${ed?'':'<p class="hint">Con el PIN del grupo se puede marcar quién viene.</p>'}
   ${G?`<div class="groups">${G.map((g,k)=>`<div class="pair"><b>Partida ${k+1}</b><span>${g.map(id=>esc((D.jug[id]||{}).n||'')).join(', ')}</span><small class="mut">Hándicap medio ${avg(g)}</small></div>`).join('')}</div>
     <div class="row"><button class="btn pri" data-a="cvCreate">Crear ${G.length===1?'la partida':'las '+G.length+' partidas'}</button><button class="btn" data-a="cvMake" data-v="1">Otra combinación</button><button class="btn ghost" data-a="cvClose">Cerrar</button></div>
     <p class="hint">Se reparten por hándicap para que cada partida quede igualada. Las partidas se crean con el campo, las barras y los hoyos de la última vez; si hay que cambiar algo, borra la partida y créala a mano.</p>`
    :ed&&yes.length>=2?`<button class="btn" data-a="cvMake" style="justify-self:start">Hacer partidas con los ${yes.length}</button>`:''}</section>`}

/* ---------- liga: cara a cara y récords ---------- */
function yearSums(y){return Object.entries(D.part).filter(([,P])=>(P.fecha||'').startsWith(String(y))).map(([id,P])=>({id,P,s:sumOf(id)})).filter(x=>x.s&&x.s.res)}
function h2h(jid,y){const out={};yearSums(y).forEach(({P,s})=>{if(s.match||!INDIV.includes(P.mode||'puntos'))return;const me=s.res[jid];if(!me||me.n!==s.nh||me.ab||!s.full)return;const v=r=>s.ptsOk?r.pts:r.sb;
    (P.players||[]).forEach(p=>{if(p.id===jid)return;const o=s.res[p.id];if(!o||o.n!==s.nh||o.ab)return;const x=out[p.id]||(out[p.id]={n:(D.jug[p.id]||p).n,w:0,l:0,t:0});const a=v(me),b=v(o);if(a>b)x.w++;else if(a<b)x.l++;else x.t++})});
  return Object.values(out).sort((a,b)=>(b.w+b.l+b.t)-(a.w+a.l+a.t))}
function h2hCard(o,y){const L=h2h(o.id,y);if(!L.length)return '';
  return `<section class="card"><h2>Cara a cara</h2><p class="lbl">Partidas jugadas juntos esta temporada: quién quedó por delante.</p><div class="scroll"><table class="tbl"><thead><tr><th class="l">Contra</th><th>Ganó</th><th>Perdió</th><th>Empate</th></tr></thead><tbody>${L.map(x=>`<tr><td class="l nm">${esc(x.n)}</td><td><b>${x.w}</b></td><td>${x.l}</td><td>${x.t}</td></tr>`).join('')}</tbody></table></div></section>`}
function recordsCard(L,y){if(!L.length)return '';const rec=[];const nm=id=>esc((D.jug[id]||{}).n||'');
  const best=L.map(o=>({o,v:o.sbN.length?Math.max(...o.sbN):-1})).sort((a,b)=>b.v-a.v)[0];if(best&&best.v>=0)rec.push(['Mejor vuelta',`${esc(best.o.n)} · ${dec(best.v)} stb${best.o.L!==18?' (9 h)':''}`]);
  const bir=L.map(o=>({o,v:o.c[0]+o.c[1]})).sort((a,b)=>b.v-a.v)[0];if(bir&&bir.v>0)rec.push(['Más birdies',`${esc(bir.o.n)} · ${bir.v}`]);
  const win=L.slice().sort((a,b)=>b.wins-a.wins)[0];if(win&&win.wins>0)rec.push(['Más victorias',`${esc(win.n)} · ${win.wins}`]);
  const streak=o=>{let m=0,c=0;o.games.filter(g=>g.counts).sort((a,b)=>(a.fecha||'').localeCompare(b.fecha||'')).forEach(g=>{c=g.win?c+1:0;m=Math.max(m,c)});return m};
  const st=L.map(o=>({o,v:streak(o)})).sort((a,b)=>b.v-a.v)[0];if(st&&st.v>1)rec.push(['Mejor racha',`${esc(st.o.n)} · ${st.v} victorias seguidas`]);
  const ex={},rd={};yearSums(y).forEach(({s})=>Object.entries(s.res).forEach(([id,r])=>{if(r.ex)ex[id]=(ex[id]||0)+r.ex;if(r.rd)rd[id]=(rd[id]||0)+r.rd}));
  const top=m=>Object.entries(m).sort((a,b)=>b[1]-a[1])[0];const te=top(ex),tr=top(rd);if(te)rec.push(['Más premios',`${nm(te[0])} · ${te[1]}`]);if(tr)rec.push(['🍺 Más rondas',`${nm(tr[0])} · ${tr[1]}`]);
  if(!rec.length)return '';
  return `<section class="card"><h2>Récords de la temporada</h2><ul class="recs">${rec.map(([k,v])=>`<li><span>${k}</span><b>${v}</b></li>`).join('')}</ul></section>`}

/* ---------- rey de cada hoyo (medal: media de golpes por hoyo) ---------- */
let ALLC=null;const KING_MIN=3;
/* Trae de una vez todas las tarjetas guardadas (las partidas abiertas ya se escuchan en directo) */
function loadAllCards(){if(!store||ALLC==='loading')return;ALLC='loading';
  store.sabadosAll('partidas/%/tarjetas').then(rows=>{rows.forEach(r=>{const pid=r.col.split('/')[1];if(!pid)return;const cs=D.cards[pid]||(D.cards[pid]={});if(subs[pid]&&cs[r.id])return;cs[r.id]=r.data});ALLC='ok';saveCache();softRender()}).catch(()=>{ALLC='err';softRender()})}
function kingCourses(y){const n={};Object.values(D.part).forEach(P=>{if((P.fecha||'').startsWith(String(y))&&course(P.courseId))n[P.courseId]=(n[P.courseId]||0)+1});return Object.entries(n).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
function kingData(y,cid,net){const c=course(cid),M={};
  Object.entries(D.part).forEach(([pid,P])=>{if(!(P.fecha||'').startsWith(String(y))||P.courseId!==cid)return;const cs=D.cards[pid];if(!cs)return;const H=holesOf(P,c);
    (P.players||[]).forEach(p=>{const cd=cs[p.id];if(!cd||!cd.g)return;const st=strokes(c,p.hj);
      H.forEach(h=>{const g=cd.g[h];if(g==null)return;const gross=g==='X'?c.holes[h-1].par+st[h-1]+2:g,v=net?gross-st[h-1]:gross;
        const m=M[h]||(M[h]={}),x=m[p.id]||(m[p.id]={id:p.id,n:(D.jug[p.id]||p).n,s:0,c:0});x.s+=v;x.c++})})});
  return c.holes.map((H,i)=>{const h=i+1,all=Object.values(M[h]||{}).map(x=>Object.assign(x,{a:x.s/x.c})).sort((a,b)=>a.a-b.a||b.c-a.c),ok=all.filter(x=>x.c>=KING_MIN);
    const best=ok.length?Math.round(ok[0].a*100):null,kings=ok.filter(x=>Math.round(x.a*100)===best);return{h,par:H.par,hcp:H.hcp,all,ok,kings}}).filter(x=>x.all.length)}
function kingCard(y){const cs=kingCourses(y);if(!cs.length)return '';const cid=cs.includes(S.kingC)?S.kingC:cs[0],net=S.kingNet!==false,c=course(cid),K=kingData(y,cid,net);
  const crowns={};K.forEach(k=>k.kings.forEach(x=>{crowns[x.n]=(crowns[x.n]||0)+1}));const cr=Object.entries(crowns).sort((a,b)=>b[1]-a[1]);
  return `<section class="card"><h2>👑 Rey de cada hoyo</h2>
   <div class="seg"><button data-a="kingNet" data-v="1" aria-pressed="${net}">Con hándicap</button><button data-a="kingNet" data-v="0" aria-pressed="${!net}">Scratch</button></div>
   ${cs.length>1?`<div class="chips">${cs.map(id=>`<button class="chip sm" data-a="kingC" data-v="${esc(id)}" aria-pressed="${id===cid}">${esc(course(id).name)}</button>`).join('')}</div>`:`<p class="lbl">${esc(c.name)}</p>`}
   ${ALLC==='loading'&&!K.length?'<p class="hint">Cargando las tarjetas…</p>':ALLC==='err'?'<p class="warn">No se han podido cargar todas las tarjetas. Prueba más tarde.</p>':''}
   ${cr.length?`<p class="crowns">${cr.map(([n,v])=>`<span><b>${esc(n)}</b> ${v} 👑</span>`).join('')}</p>`:K.length?`<p class="note">Aún nadie ha jugado ${KING_MIN} veces el mismo hoyo. Cuando haya más vueltas, aquí sale quién manda en cada hoyo.</p>`:''}
   <div class="kings">${K.map(k=>`<details class="kh"><summary><span class="hn">${k.h}</span><span class="kp">Par ${k.par}</span><span class="kn">${k.kings.length?k.kings.map(x=>esc(x.n)).join(' y '):'<span class="mut">—</span>'}</span><b>${k.kings.length?f2(k.kings[0].a):''}</b></summary>
     <table class="tbl"><tbody>${k.all.map(x=>`<tr class="${x.c<KING_MIN?'fewer':''}"><td class="l nm">${esc(x.n)}</td><td>${f2(x.a)}</td><td class="mut">${x.c} vuelta${x.c>1?'s':''}</td></tr>`).join('')}</tbody></table></details>`).join('')}</div>
   ${how('Cómo se calcula',`<p>Media de golpes en cada hoyo, como en medal: ${net?'con hándicap se cuentan los golpes netos (restando los que recibe cada uno en ese hoyo)':'en scratch se cuentan los golpes brutos, sin hándicap'}. Gana la media más baja.</p><p>Para ser rey hay que haber jugado el hoyo al menos ${KING_MIN} veces esta temporada. Si empatan, comparten la corona. Una raya cuenta como doble bogey neto. Toca un hoyo para ver a todos.</p>`)}</section>`}
const f2=v=>v.toFixed(2).replace('.',',');
