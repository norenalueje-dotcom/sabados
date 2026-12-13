// Golf de los sábados · Pantallas
'use strict';
/* ---------- vistas ---------- */
function header(t,sub){return `<header class="hd"><h1>${esc(t)}</h1>${themeBtn()}${sub?`<p class="lbl">${sub}</p>`:''}<p class="sync" id="sync">${esc(syncTxt())}</p></header>${!writable()?`<div class="warn">Puedes ver todo. Para apuntar resultados, pon el PIN del grupo.<br><button class="btn sm" data-a="tab" data-v="ajustes">Poner el PIN</button></div>`:''}`}
function vPartidas(){const ps=Object.entries(D.part).sort((a,b)=>(b[1].fecha||'').localeCompare(a[1].fecha||'')||(b[1].creada||0)-(a[1].creada||0));
  return header(cfg().nombre,`${ps.length} partida${ps.length===1?'':'s'}`)+liveCard(ps)+convCard()+
  (writable()?`<button class="btn pri big" data-a="newP">Nueva partida</button>`:'')+
  (Object.keys(D.jug).length===0&&writable()?`<p class="note">Empieza por añadir a los jugadores del grupo en <b>Jugadores</b>, con su hándicap.</p>`:'')+
  (ps.length?`<ul class="list">${ps.map(([id,P])=>{const c=course(P.courseId),s=sumOf(id);let win='';
    if(s&&s.match&&(P.pairs||s.match.one)){const nm=k=>(P.pairs||s.match.ids)[k].map(id=>((P.players||[]).find(p=>p.id===id)||{}).n||'').join(' y ');if(s.match.n)win=s.match.pa===s.match.pb?`Empate ${ptsTxt(s.match.pa)}–${ptsTxt(s.match.pb)}`:`${esc(nm(s.match.pa>s.match.pb?0:1))} · ${ptsTxt(Math.max(s.match.pa,s.match.pb))}–${ptsTxt(Math.min(s.match.pa,s.match.pb))}`}
    else if(s&&s.res){const arr=(P.players||[]).map(p=>({p,r:s.res[p.id]})).filter(x=>x.r);if(arr.length){arr.sort((a,b)=>s.ptsOk&&b.r.pts!==a.r.pts?b.r.pts-a.r.pts:b.r.sb-a.r.sb);win=`${esc(arr[0].p.n)} · ${s.ptsOk?ptsTxt(arr[0].r.pts)+' pts':arr[0].r.sb+' stb'}`}}
    return `<li><button class="item" data-a="openP" data-id="${esc(id)}"><b>${esc(fdate(P.fecha))}</b><small>${esc(c?c.name:'Campo')} · ${(P.players||[]).map(p=>esc(p.n)).join(', ')}</small><span class="r">${win?`<small>${s&&s.full?'Ganador':'Va ganando'}</small>${win}`:'<small>Sin empezar</small>'}</span></button></li>`}).join('')}</ul>`
  :`<p class="note">Todavía no hay partidas. ${writable()?'Pulsa «Nueva partida» el sábado al llegar al campo.':''}</p>`)}

function vNew(){const F=S.form,c=course(F.courseId);const js=Object.entries(D.jug).filter(([,j])=>!j.arch).sort((a,b)=>a[1].n.localeCompare(b[1].n,'es'));const t=cfg();
  const n=F.players.length,table=(t.tabla||{})[String(n)];
  return `<header class="hd"><button class="btn ghost sm" data-a="cancelNew" style="justify-self:start">‹ Partidas</button><h1>Nueva partida</h1></header>
  <section class="card"><div class="grid2"><label class="f">Fecha<input class="in" type="date" data-nf="fecha" value="${esc(F.fecha)}"></label>
   <label class="f">Campo<select class="in" data-nf="courseId">${COURSES.map(x=>`<option value="${esc(x.id)}"${x.id===F.courseId?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label></div>
   <div class="f"><span class="lbl">Hoyos</span><div class="seg">${[['ida','Ida · 1-9'],['vuelta','Vuelta · 10-18'],['18','18 hoyos']].map(([v,l])=>`<button data-a="nine" data-v="${v}" aria-pressed="${F.nine===v}">${l}</button>`).join('')}</div></div>
   <label class="f">Barras para todos<select class="in" data-nf="tee">${c.tees.map(x=>`<option${x.name===F.tee?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label></section>
  <section class="card"><h2>¿Quién juega?</h2>
   ${js.length?`<div class="chips">${js.map(([id,j])=>`<button class="chip" data-a="togP" data-id="${esc(id)}" aria-pressed="${F.players.some(p=>p.id===id)}">${esc(j.n)}</button>`).join('')}</div>`:'<p class="hint">Aún no hay jugadores guardados. Añádelos aquí abajo.</p>'}
   ${S.newJ?vNewJ('np'):`<button class="btn sm" data-a="newJ" style="justify-self:start">+ Jugador nuevo</button>`}
   ${n?`<div>${F.players.map((p,i)=>{const auto=hjCalc(p.hi,c,p.tee,p.sx,t.pct,F.nine!=='18');const jj=D.jug[p.id]||{};return `<div class="prow2"><div class="nm"><b>${esc(p.n)}</b><small>${F.nine!=='18'?`<span class="rcv">${(()=>{const hj=p.hjMan!=null?p.hjMan:auto;return hj==null?'':'Recibe '+rcvIn(c,hj,holesOf({nine:F.nine},c))+' en esta vuelta · '})()}</span>`:''}Hcp ${esc(hcpNote(jj))}${jj.lic?` · <button class="lnk" data-a="rfegOpen" data-lic="${esc(jj.lic)}">Ver en la RFEG</button>`:''}</small></div>
     <label class="f tee">Barras<select class="in" data-pf="${i}.tee">${c.tees.map(x=>`<option${x.name===p.tee?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label>
     <label class="f">Hándicap<input class="in num" inputmode="decimal" data-pf="${i}.hi" value="${esc(p.hi==null?'':fmtHi(p.hi))}"></label>
     <label class="f">${F.nine==='18'?'De juego':'De juego 18 h'}<input class="in num" inputmode="numeric" data-pf="${i}.hj" value="${esc(p.hjMan!=null?fmtHj(p.hjMan):'')}" placeholder="${esc(auto==null?'–':fmtHj(auto))}"></label></div>`}).join('')}</div>
     ${F.players.some(p=>(D.jug[p.id]||{}).lic)?'<p class="hint">«Ver en la RFEG» abre su buscador con la licencia copiada: pégala y pon aquí el hándicap si ha cambiado.</p>':''}
     ${how('Sobre los hándicaps',`<p>Si cambias el hándicap de alguien aquí, queda guardado para las siguientes partidas.</p><p>El de juego sale solo con las barras y el ${t.pct}% del hándicap; escribe otro número si queréis jugar con otro.</p>${F.nine!=='18'?'<p>En 9 hoyos se usa el de juego de 18 y cada uno recibe los golpes que le tocan en esos hoyos, según el hándicap de cada hoyo.</p>':''}`)}`:''}
  </section>
  <section class="card"><h2>Tipo de partida</h2><div class="chips">${MODES.map(m=>`<button class="chip" data-a="pmode" data-v="${m}" aria-pressed="${(F.mode||'puntos')===m}">${esc(MODE_INFO[m].l)}</button>`).join('')}</div>
   ${(()=>{const m=F.mode||'puntos',I=MODE_INFO[m];return `<p class="hint">${esc(I.d)}</p>${I.ok(n)?'':`<p class="note">Para «${esc(I.l)}» hacen falta ${I.need} jugadores: elígelos arriba.</p>`}
   ${needPairs(m,n)&&n===4?`<p class="lbl">Toca a cada jugador para cambiarlo de pareja.</p><div class="pairs">${[1,2].map(k=>`<div class="pair"><b>Pareja ${k}</b>${F.players.filter(p=>pairOf(F,p.id)===k).map(p=>`<button class="chip" data-a="pswap" data-id="${esc(p.id)}">${esc(p.n)} ⇄</button>`).join('')||'<span class="mut">—</span>'}</div>`).join('')}</div>${pairsOk(F)?'':'<p class="note">Cada pareja tiene que tener 2 jugadores.</p>'}`:''}
   ${(m==='lobo'||m==='seises')&&n===4?`<p class="lbl">${m==='lobo'?'Orden del lobo':'Parejas'}: ${m==='lobo'?F.players.map(p=>esc(p.n)).join(' → '):SEIS.map(pr=>pr.map(a=>a.map(i=>esc(F.players[i].n)).join(' y ')).join(' contra ')).join(' · ')}. Sale en el orden en que los has elegido.</p>`:''}`})()}</section>
  <section class="card"><h2>Premios y rondas</h2><div class="chips">${Object.entries(EXK).map(([k,x])=>`<button class="chip" data-a="exTog" data-v="${k}" aria-pressed="${!!(F.ex&&F.ex[k])}">${x.l} (par ${x.par})</button>`).join('')}</div>
   <p class="hint">Cada premio vale 1 punto y sale aparte en el resultado y en la liga. Las rondas (🍺 no pasa de rojas, tres putts…) se pueden apuntar siempre desde cada hoyo.</p></section>
  ${(F.mode||'puntos')!=='puntos'?'':`<section class="card"><h2>Puntos</h2><p>${n?(table&&table.length===n?`Con ${n} jugadores se reparten <b>${table.reduce((a,b)=>a+b,0)} puntos</b> (${table.join('-')}) ${t.rep==='hoyo'?'en cada hoyo':'en la partida'}, según ${t.rep==='hoyo'?(t.med==='bruto'?'los golpes brutos':'los golpes netos'):({stb:'los puntos Stableford',neto:'los golpes netos',bruto:'los golpes brutos'}[t.med])}.`:`Con ${n} jugadores no hay reparto de puntos configurado: se ordena por Stableford. Puedes cambiarlo en Ajustes.`):'Elige a los jugadores.'}</p></section>`}
  <button class="btn pri big" data-a="createP"${n<1||!modeOk(F)?' disabled':''}>Empezar partida</button>`}
const pairOf=(F,id)=>{const i=F.players.findIndex(p=>p.id===id);return (F.pair&&F.pair[id])||(i<2?1:2)};
const pairsOk=F=>F.players.length===4&&F.players.filter(p=>pairOf(F,p.id)===1).length===2;
const pairName=(C,k)=>C.match.ix[k].map(i=>C.R[i].p.n).join(' y ');
/* Marcador del match y lo que pasó en un hoyo */
function matchCard(C,h){const M=C.match;if(!M)return '';if(M.kind==='nassau')return nassauCard(C,h);if(M.kind==='mbs')return mbsCard(C,h);if(M.one)return match1Card(C,h);const hm=h!=null?M.holes[h]:null,lead=M.pa===M.pb?(C.full?'Empate':'Van empatados'):`${C.full?'Gana':'Va ganando'} ${esc(pairName(C,M.pa>M.pb?0:1))}`;
  const who=x=>x==='a'?esc(pairName(C,0)):x==='b'?esc(pairName(C,1)):'nadie (empate)';
  return `<div class="match"><div class="mrow"><span class="pn">${esc(pairName(C,0))}</span><b class="msc">${ptsTxt(M.pa)} – ${ptsTxt(M.pb)}</b><span class="pn r">${esc(pairName(C,1))}</span></div>
   <p class="lbl">${M.n?`${lead} · ${M.n} hoyo${M.n>1?'s':''} jugado${M.n>1?'s':''}`:'Aún sin hoyos completos'}</p>${hm?`<p class="mh">Hoyo ${h}: mejor bola → ${who(hm.best)} · peor bola → ${hm.worst==='='?'nadie (empate)':'la lleva '+(hm.worst==='a'?esc(pairName(C,1)):esc(pairName(C,0)))+', punto para '+who(hm.worst)}</p>`:''}</div>`}
function vNewJ(ctx){const J=S.newJ;return `<div class="card" style="background:var(--soft)"><h3>${S.editJ?'Editar jugador':'Jugador nuevo'}</h3>
  <label class="f">Nombre<input class="in" data-jf="n" value="${esc(J.n)}" maxlength="40" autocomplete="off"></label>
  <div class="grid2"><label class="f">Licencia RFEG (opcional)<input class="in" data-jf="lic" value="${esc(J.lic||'')}" inputmode="text" maxlength="20" autocomplete="off"></label><div class="f" style="align-self:end"><button class="btn" data-a="rfegOpen" data-lic="${esc(J.lic||'')}">Ver hándicap en la RFEG ↗</button></div></div>
  <div class="grid2"><label class="f">Hándicap<input class="in num" inputmode="decimal" data-jf="hi" value="${esc(J.hi)}" placeholder="18,4"></label>
  <label class="f">Juega como<select class="in" data-jf="sx"><option value="M"${J.sx!=='F'?' selected':''}>Hombre</option><option value="F"${J.sx==='F'?' selected':''}>Mujer</option></select></label></div>
  <div class="row"><button class="btn pri" data-a="saveJ" data-ctx="${ctx}">Guardar</button><button class="btn" data-a="cancelJ">Cancelar</button>${S.editJ?`<button class="btn danger" data-a="archJ">Quitar del grupo</button>`:''}</div></div>`}

function vPartida(){const C=calc(S.pid);if(!C)return header('Partida')+'<p class="note">No encuentro esta partida.</p><button class="btn" data-a="back">‹ Partidas</button>';
  const{P,c}=C;return `<header class="hd"><div class="row" style="justify-content:space-between"><button class="btn ghost sm" data-a="back">‹ Partidas</button>${writable()?'<button class="btn sm danger" data-a="delP">Borrar partida</button>':''}</div><h1>${esc(c.name)}</h1><p class="lbl">${esc(fdate(P.fecha))} · ${esc(nineTxt(P))} · ${P.players.length} jugadores</p><p class="sync" id="sync">${esc(syncTxt())}</p></header>
  ${!writable()?`<div class="warn">Puedes ver todo. Para apuntar resultados, pon el PIN del grupo.<br><button class="btn sm" data-a="tab" data-v="ajustes">Poner el PIN</button></div>`:''}
  <div class="seg">${[['hoyo','Hoyo a hoyo'],['tarjeta','Tarjeta'],['res','Resultado']].map(([v,l])=>`<button data-a="ptab" data-v="${v}" aria-pressed="${S.ptab===v}">${l}</button>`).join('')}</div>
  ${S.ptab==='hoyo'?vHole(C):S.ptab==='tarjeta'?vCard(C):vRes(C)}`}
function board(C){const sb=C.order.map(i=>C.R[i]);return `<div class="board">${sb.map((r,k)=>`<div class="brow"><span class="pos">${k+1}</span><span class="nm">${esc(r.p.n)}</span><span class="pt">${C.ptsOk?ptsTxt(r.pts)+' <small class="th">pts</small>':''}</span><span class="pt">${r.sb} <small class="th">stb${r.n<C.nh?' · '+r.n+' h':''}</small></span></div>`).join('')}</div>`}
/* Puntos de cada hoyo y total (el último queda a 0) */
function ptsTable(C){if(!C.ptsOk||C.rep!=='hoyo')return '';const HL=C.H.filter(h=>C.R.every(r=>r.hs[h-1]&&r.hs[h-1].pts!=null));if(!HL.length)return '';
  const rs=C.order.map(i=>C.R[i]);const mn=Math.min(...rs.map(r=>r.ptsRaw));
  return `<div class="scroll"><table class="tbl ptb"><thead><tr><th class="l">Hoyo</th><th>Total</th>${HL.map(h=>`<th><button class="sortb" data-a="hole2" data-n="${h}" aria-label="Ir al hoyo ${h}">${h}</button></th>`).join('')}${C.mode==='puntos'?'<th>Suma</th>':''}</tr></thead>
   <tbody>${rs.map(r=>`<tr><td class="l nm">${esc(r.p.n)}</td><td class="tot"><b>${ptsTxt(r.pts)}</b></td>${HL.map(h=>{const v=r.hs[h-1].pts;return `<td class="${v===Math.max(...C.R.map(x=>x.hs[h-1].pts))&&v>0?'hw':''}">${ptsTxt(v)}</td>`}).join('')}${C.mode==='puntos'?`<td class="mut">${ptsTxt(r.ptsRaw)}</td>`:''}</tr>`).join('')}</tbody></table></div>
   ${mn&&C.mode==='puntos'?`<p class="hint">Total = suma − ${ptsTxt(mn)} (lo del último), para que el último quede a 0.</p>`:''}`}
function vHole(C){const{P,c,nh}=C,HL=C.H,h=HL.includes(S.hole)?S.hole:HL[0],k=HL.indexOf(h),H=c.holes[h-1],ed=writable();
  const tees=[...new Set(P.players.map(p=>p.tee))];const m=tees.map(t=>{const x=c.tees.find(y=>y.name===t);return x&&x.m?`${x.m[h-1]} m${tees.length>1?' ('+t+')':''}`:''}).filter(Boolean).join(' · ');
  return `<div class="holes" role="group" aria-label="Hoyos">${HL.map(n=>`<button class="hc${n===h?' on':''}${C.R.every(r=>r.hs[n-1])?' done':''}" data-a="hole" data-n="${n}" aria-label="Hoyo ${n}${C.R.every(r=>r.hs[n-1])?', apuntado':''}">${n}</button>`).join('')}</div>
  <section class="card"><div class="hinfo"><h2>Hoyo ${h}</h2><span>Par <b>${H.par}</b></span><span>Hcp <b>${H.hcp}</b></span>${m?`<span>${esc(m)}</span>`:''}</div>${gameHole(C,h,ed)}
  ${C.R.map(r=>pRow(C,r,h,H.par,ed)).join('')}
  </section>
  ${extrasHole(C,h,ed)}
  <div class="grid2">${k>0?`<button class="btn big" data-a="hole" data-n="${HL[k-1]}">‹ Hoyo ${HL[k-1]}</button>`:'<span></span>'}${k<HL.length-1?`<button class="btn pri big" data-a="hole" data-n="${HL[k+1]}">Hoyo ${HL[k+1]} ›</button>`:`<button class="btn pri big" data-a="ptab" data-v="res">Ver resultado</button>`}</div>
  ${C.match?`<section class="card"><h2>${esc(MODE_INFO[C.mode].l)}</h2>${matchCard(C,h)}</section>`:''}
  ${C.match?'':`<section class="card"><h2>Clasificación</h2>${board(C)}${ptsTable(C)}${abNote(C)}</section>`}`}
/* Match individual: marcador y cómo va en lenguaje de match («2 arriba», «gana 3 y 2») */
function match1Card(C,h){const M=C.match,A=esc(C.R[0].p.n),B=esc(C.R[1].p.n),d=M.pa-M.pb,lead=d>0?A:B,hm=h!=null?M.holes[h]:null;
  const st=!M.n?'Aún sin hoyos completos':d===0?(C.full?'Empate':'Van iguales'):Math.abs(d)>M.left?`Gana ${lead} ${Math.abs(d)}${M.left?' y '+M.left:' arriba'}`:`${lead} va ${Math.abs(d)} arriba · quedan ${M.left}`;
  return `<div class="match"><div class="mrow"><span class="pn">${A}</span><b class="msc">${M.pa} – ${M.pb}</b><span class="pn r">${B}</span></div><p class="lbl">${st}</p>${hm?`<p class="mh">Hoyo ${h}: ${hm.a?'lo gana '+A:hm.b?'lo gana '+B:'empate'}</p>`:''}</div>`}
const abNote=C=>C.abH&&!C.match?`<p class="hint">${esc(C.abBy.n)} abandonó en el hoyo ${C.abH}: los puntos cuentan hasta el hoyo anterior; el resto solo cuenta Stableford.</p>`:'';
function vCard(C){const{c,nh,R}=C,HL=C.H;const sub=(a,b,lab)=>`<tr class="sub"><td class="l">${lab}</td><td>${c.holes.slice(a,b).reduce((s,h)=>s+h.par,0)}</td>${R.map(r=>{const hs=r.hs.slice(a,b);return `<td>${hs.some(Boolean)?hs.reduce((s,x)=>s+(x?x.gross:0),0):''}</td>`}).join('')}</tr>`;
  const rows=i=>`<tr><td class="l"><button class="sortb" data-a="hole2" data-n="${i+1}" aria-label="Ir al hoyo ${i+1}">${i+1}</button></td><td>${c.holes[i].par}</td>${R.map(r=>`<td>${badge(r.hs[i])}</td>`).join('')}</tr>`;
  const idx=HL.map(n=>n-1),ida=idx.filter(i=>i<9),vta=idx.filter(i=>i>=9);
  return `<section class="card"><div class="scroll"><table class="tbl"><thead><tr><th class="l">Hoyo</th><th>Par</th>${R.map(r=>`<th class="nm">${esc(r.p.n)}</th>`).join('')}</tr></thead><tbody>
  ${ida.length?ida.map(rows).join('')+sub(0,9,'Ida'):''}${vta.length?vta.map(rows).join('')+sub(9,c.holes.length,'Vuelta'):''}</tbody>
  <tfoot><tr><td class="l">Bruto</td><td>${HL.reduce((a,n)=>a+c.holes[n-1].par,0)}</td>${R.map(r=>`<td>${r.n?r.br:''}</td>`).join('')}</tr><tr><td class="l">Neto</td><td></td>${R.map(r=>`<td>${r.n?r.ne:''}</td>`).join('')}</tr><tr><td class="l">Stableford</td><td></td>${R.map(r=>`<td>${r.n?r.sb:''}</td>`).join('')}</tr>${C.ptsOk?`<tr><td class="l">Puntos</td><td></td>${R.map(r=>`<td>${ptsTxt(r.pts)}</td>`).join('')}</tr>`:''}</tfoot></table></div>
  <p class="hint">Círculo: birdie (doble, eagle). Cuadrado: bogey (doble, doble bogey; relleno, triple o más). X: rayado.</p></section>`}
function vRes(C){const{R,order,full}=C,ed=writable();const top=R[order[0]];
  const tb=C.table;const howTxt=tb&&tb.length===R.length?`Reparto ${tb.join('-')} ${C.rep==='hoyo'?'por hoyo, con '+(C.med==='bruto'?'golpes brutos':'golpes netos'):'en la partida, por '+({stb:'Stableford',neto:'golpes netos',bruto:'golpes brutos'}[C.med])}. Empates: se suman los puntos de los puestos empatados y se reparten a partes iguales.`:'Sin reparto de puntos para este número de jugadores: orden por Stableford.';
  if(C.match){const M=C.match,HL=C.H.filter(h=>M.holes[h]);return `<section class="card"><h2>${esc(MODE_INFO[C.mode].l)}</h2>${matchCard(C,null)}
    ${HL.length?`<div class="scroll"><table class="tbl ptb"><thead><tr><th class="l">Hoyo</th><th>Total</th>${HL.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${[0,1].map(k=>`<tr><td class="l nm">${esc(M.one?C.R[k].p.n:pairName(C,k))}</td><td class="tot"><b>${ptsTxt(k?M.pb:M.pa)}</b></td>${HL.map(h=>{const v=k?M.holes[h].b:M.holes[h].a,o=k?M.holes[h].a:M.holes[h].b;return `<td class="${v>o?'hw':''}">${v}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>`:''}
    ${shareBtn(C)}${how('Cómo se juega',`<p>${esc(MODE_INFO[C.mode].d)}</p><p>${C.med==='bruto'?'Con golpes brutos.':'Con hándicap (golpes netos).'} La raya cuenta como el peor resultado.</p>`)}</section>${resExtras(C)}${dayBoard(C)}
`}
  return `<section class="card">${top&&top.n?`<div class="podium"><span class="k">${full?'Ganador':'Va ganando'}</span><b>${esc(top.p.n)}</b><span>${C.ptsOk?ptsTxt(top.pts)+' puntos · ':''}${top.sb} Stableford</span></div>`:''}${abNote(C)}${!full?`<p class="hint">Provisional: ${C.rep==='partida'&&C.ptsOk?'los puntos se calculan con los hoyos que han apuntado todos':'faltan hoyos por apuntar'}.</p>`:''}
  <div class="scroll"><table class="tbl"><thead><tr><th>#</th><th class="l">Jugador</th><th>HJ${C.P.nine?' 18 h':''}</th><th>Recibe</th><th>Bruto</th><th>Neto</th><th>Stb</th>${C.ptsOk?'<th>Puntos</th>':''}</tr></thead>
  <tbody>${order.map((i,k)=>{const r=R[i];return `<tr><td>${k+1}</td><td class="l nm">${esc(r.p.n)}</td><td>${esc(fmtHj(r.p.hj))}</td><td>${C.H.reduce((a,h)=>a+r.st[h-1],0)}</td><td>${r.n?r.br:'–'}</td><td>${r.n?r.ne:'–'}</td><td><b>${r.n?r.sb:'–'}</b></td>${C.ptsOk?`<td><b>${ptsTxt(r.pts)}</b></td>`:''}</tr>`}).join('')}</tbody></table></div>
  ${ptsTable(C)}${shareBtn(C)}${how(C.mode==='puntos'?'Cómo se reparten los puntos':'Cómo se juega',C.mode==='puntos'?`<p>${esc(howTxt)}${C.rep==='hoyo'&&C.ptsOk?' Al total se le resta lo del último, que queda a 0.':''}</p>`:`<p>${esc(MODE_INFO[C.mode].d)}</p>${C.game&&C.game.kind==='skins'&&C.game.pot&&C.full?`<p>Quedan ${C.game.pot} punto${C.game.pot>1?'s':''} en el bote sin repartir (empate en los últimos hoyos).</p>`:''}`)}</section>${resExtras(C)}${dayBoard(C)}
  ${ed?`<section class="card"><button class="btn" data-a="pedit" aria-expanded="${S.pedit}" style="justify-self:start">${S.pedit?'Cerrar ajustes de la partida':'Ajustes de esta partida'}</button>${S.pedit?vPEdit(C):''}</section>`:''}`}
function vPEdit(C){const{P,c}=C;return `<p class="hint">Cambia el hándicap de juego (de 18 hoyos) de alguien o cómo se reparten los puntos solo en esta partida.</p>
  ${P.players.map((p,i)=>`<div class="prow2" style="grid-template-columns:minmax(0,1fr) 90px"><div class="nm"><b>${esc(p.n)}</b><small>${esc(p.tee)} · hándicap ${esc(fmtHi(p.hi))}</small></div><label class="f">De juego<input class="in num" inputmode="numeric" data-ph="${i}" value="${esc(fmtHj(p.hj))}"></label></div>`).join('')}
  ${C.mode==='puntos'?`<label class="f">Reparto en esta partida<select class="in" data-pp="rep"><option value="partida"${(P.rep||cfg().rep)==='partida'?' selected':''}>Por partida</option><option value="hoyo"${(P.rep||cfg().rep)==='hoyo'?' selected':''}>Por hoyo</option></select></label>`:''}
  <label class="f">Se compara por<select class="in" data-pp="med">${[['stb','Stableford (neto)'],['neto','Golpes netos'],['bruto','Golpes brutos']].map(([v,l])=>`<option value="${v}"${(P.med||cfg().med)===v?' selected':''}>${l}</option>`).join('')}</select></label>
`}

/* Liga: media de Stableford por vuelta. Solo partidas de puntos (los match se juegan distinto), vueltas completas y sin abandono */
function seasonData(year){const out={},lens={};const parts=Object.entries(D.part).filter(([,P])=>(P.fecha||'').startsWith(String(year))&&INDIV.includes(P.mode||'puntos'));
  parts.forEach(([pid,P])=>{let s=P.sum;if(D.cards[pid]){const C=calc(pid);if(C)s=summary(C)}if(!s||!s.res||s.match)return;
    const ok=id=>{const r=s.res[id];return r&&r.n===s.nh&&!r.ab};const ids=(P.players||[]).map(p=>p.id).filter(ok);if(!ids.length)return;lens[s.nh]=(lens[s.nh]||0)+1;
    const full=s.full,best=s.ptsOk?Math.max(...ids.map(id=>s.res[id].pts??-1)):Math.max(...ids.map(id=>s.res[id].sb));
    (P.players||[]).forEach(p=>{const r=s.res[p.id];if(!r||!r.n)return;const o=out[p.id]||(out[p.id]={id:p.id,n:p.n,pj:0,wins:0,sb18:[],c:[0,0,0,0,0],holes:0,pp:[[0,0],[0,0],[0,0]],games:[]});o.n=(D.jug[p.id]&&D.jug[p.id].n)||p.n;
      const counts=ok(p.id),win=counts&&full&&(s.ptsOk?r.pts:r.sb)===best;
      if(counts){o.pj++;o.sb18.push({v:r.sb,n:s.nh});if(win)o.wins++;r.c.forEach((v,i)=>o.c[i]+=v);o.holes+=r.n;r.pp.forEach((v,i)=>{o.pp[i][0]+=v[0];o.pp[i][1]+=v[1]})}
      o.games.push({pid,fecha:P.fecha,campo:(course(P.courseId)||{}).name,sb:r.sb,nh:s.nh,pts:s.ptsOk?r.pts:null,full:r.n===s.nh,ab:r.ab||null,counts,win})})});
  const L=+(Object.entries(lens).sort((a,b)=>b[1]-a[1])[0]||[18])[0];Object.values(out).forEach(o=>{o.L=L;o.sbN=o.sb18.map(x=>x.v*L/x.n)});return Object.values(out).filter(o=>o.games.length)}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
function vLiga(){const years=[...new Set(Object.values(D.part).map(P=>(P.fecha||'').slice(0,4)).filter(Boolean))].sort().reverse();const y=S.season||years[0]||String(new Date().getFullYear());
  const L=seasonData(y);const k=S.sort==='pts'?'sb':S.sort;const val=o=>k==='wins'?o.wins:k==='pj'?o.pj:(avg(o.sbN)??-1);
  L.sort((a,b)=>val(b)-val(a)||(avg(b.sbN)??-1)-(avg(a.sbN)??-1)||b.wins-a.wins);
  if(S.player){const o=L.find(x=>x.id===S.player);if(o)return vPlayer(o,y)}
  return header('Liga',`Temporada ${esc(y)}`)+(years.length>1?`<div class="chips">${years.map(v=>`<button class="chip" data-a="season" data-v="${v}" aria-pressed="${v===y}">${v}</button>`).join('')}</div>`:'')+
  (L.length?`<section class="card"><div class="scroll"><table class="tbl"><thead><tr><th>#</th><th class="l">Jugador</th>${[['sb',`Media stb${L.length&&L[0].L!==18?' (9 h)':''}`],['pj','Vueltas'],['wins','Ganó']].map(([v,l])=>`<th><button class="sortb" data-a="sort" data-v="${v}" aria-pressed="${k===v}">${l}</button></th>`).join('')}</tr></thead>
   <tbody>${L.map((o,i)=>`<tr><td><span class="medal${i===0?' m1':''}">${i+1}</span></td><td class="l nm"><button class="sortb" data-a="player" data-id="${esc(o.id)}" style="text-decoration:underline">${esc(o.n)}</button></td><td><b>${dec(avg(o.sbN))}</b></td><td>${o.pj}</td><td>${o.wins}</td></tr>`).join('')}</tbody></table></div>
   <p class="hint">Toca un nombre para ver sus estadísticas.</p>${how('Cómo funciona la liga','<p>Se ordena por la media de puntos Stableford por vuelta, para comparar aunque unos jueguen más que otros.</p><p>Cuentan las vueltas completas de las partidas individuales (puntos, skins, seises y lobo). No cuentan las de parejas ni las vueltas en las que alguien abandona. Si mezcláis 9 y 18 hoyos, se pasa todo a la medida más habitual.</p>')}</section>${recordsCard(L,y)}${kingCard(y)}`:'<p class="note">Cuando juguéis partidas, aquí sale la clasificación de la temporada.</p>')}
function vPlayer(o,y){const per18=v=>o.holes?dec(v/o.holes*18):'–';const pa=i=>o.pp[i][1]?dec(o.pp[i][0]/o.pp[i][1],2):'–';
  return `<header class="hd"><button class="btn ghost sm" data-a="player" data-id="" style="justify-self:start">‹ Liga</button><h1>${esc(o.n)}</h1><p class="lbl">Temporada ${esc(y)} · ${o.pj} vuelta${o.pj===1?'':'s'} en la liga</p></header>
  <div class="kpis"><div class="kpi"><span>Stableford por vuelta${o.L!==18?' (9 h)':''}</span><b>${dec(avg(o.sbN))}</b></div><div class="kpi"><span>Victorias</span><b>${o.wins}</b></div><div class="kpi"><span>Mejor Stableford${o.L!==18?' (9 h)':''}</span><b>${o.sbN.length?dec(Math.max(...o.sbN)):'–'}</b></div></div>
  <section class="card"><h2>Por cada 18 hoyos</h2><div class="kpis">${[['Birdies o mejor',o.c[0]+o.c[1],'var(--r-bi)'],['Pares',o.c[2],'var(--ink)'],['Bogeys',o.c[3],'var(--r-bo)'],['Dobles o peor',o.c[4],'var(--r-db)']].map(([l,v,col])=>`<div class="kpi"><span>${l}</span><b style="color:${col}">${per18(v)}</b></div>`).join('')}</div>
   <p class="lbl">Media de golpes: par 3 <b>${pa(0)}</b> · par 4 <b>${pa(1)}</b> · par 5 <b>${pa(2)}</b></p></section>
  ${h2hCard(o,y)}<section class="card"><h2>Partidas</h2><ul class="list">${o.games.sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')).map(g=>`<li><button class="item" data-a="openP" data-id="${esc(g.pid)}"><b>${esc(fdate(g.fecha))}</b><small>${esc(g.campo||'')}${g.nh?' · '+g.nh+' h':''}${g.ab?' · abandonó (no cuenta)':g.full?'':' · incompleta (no cuenta)'}${g.win?' · ganó':''}</small><span class="r">${g.pts!=null?ptsTxt(g.pts)+' pts':''}<small>${g.sb} stb</small></span></button></li>`).join('')}</ul></section>`}
function vJug(){const js=Object.entries(D.jug).filter(([,j])=>!j.arch).sort((a,b)=>a[1].n.localeCompare(b[1].n,'es'));const ed=writable();
  return header('Jugadores',`${js.length} en el grupo`)+(S.newJ?vNewJ('jug'):'')+
  (js.length?`<ul class="list">${js.map(([id,j])=>`<li><button class="item" data-a="${ed?'editJ':'noop'}" data-id="${esc(id)}"><b>${esc(j.n)}</b><small>Hándicap ${esc(fmtHi(j.hi))} (${esc(hcpNote(j))}) · ${j.lic?'licencia '+esc(j.lic):'sin licencia'}</small>${ed?'<span class="r"><small>Editar</small></span>':''}</button></li>`).join('')}</ul>`:'<p class="note">Aún no hay jugadores.</p>')+

  (ed&&!S.newJ?`<button class="btn pri big" data-a="newJ">+ Añadir jugador</button>`:'')+how('Cómo actualizar un hándicap','<p>Entra en el jugador y toca «Ver hándicap en la RFEG»: se abre su buscador con la licencia copiada. La RFEG no deja que otras webs lo lean solas, así que el número se pone a mano.</p><p>Las partidas ya jugadas guardan el hándicap que tenían.</p>')}
function vAjustes(){const t=cfg(),ed=writable(),dis=ed?'':' disabled';
  const pinCard=`<section class="card"><h2>PIN del grupo</h2>${writable()?`<p class="pinok">✓ Este móvil puede apuntar resultados.</p><button class="btn sm" data-a="pinForget" style="justify-self:start">Olvidar el PIN en este móvil</button>`:`<p class="lbl">Con el PIN, este móvil puede apuntar resultados y cambiar jugadores y ajustes.</p><div class="row"><input class="in" id="pinIn" type="password" autocomplete="off" placeholder="PIN" style="max-width:220px"><button class="btn pri" data-a="pinOk"${S.pinBusy?' disabled':''}>${S.pinBusy?'Comprobando…':'Entrar'}</button></div>${S.pinMsg?`<p class="warn" role="alert">${esc(S.pinMsg)}</p>`:''}`}</section>`;
  return header('Ajustes')+pinCard+`<section class="card"><label class="f">Nombre del grupo<input class="in" data-cf="nombre" value="${esc(t.nombre)}" maxlength="50"${dis}></label>
  <label class="f">Porcentaje del hándicap<select class="in" data-cf="pct"${dis}>${[100,95,90,85,80,75].map(v=>`<option value="${v}"${t.pct===v?' selected':''}>${v}%</option>`).join('')}</select></label></section>
  <section class="card"><h2>Reparto de puntos</h2>
   <label class="f">Cuándo se reparten<select class="in" data-cf="rep"${dis}><option value="partida"${t.rep==='partida'?' selected':''}>Por partida (al final)</option><option value="hoyo"${t.rep==='hoyo'?' selected':''}>En cada hoyo</option></select></label>
   <label class="f">Se compara por<select class="in" data-cf="med"${dis}>${[['stb','Stableford (neto)'],['neto','Golpes netos'],['bruto','Golpes brutos']].map(([v,l])=>`<option value="${v}"${t.med===v?' selected':''}>${l}</option>`).join('')}</select></label>
   <p class="lbl">Puntos por puesto, del primero al último (separados por comas). Vacío: sin reparto.</p>
   ${[2,3,4,5,6].map(n=>`<label class="f">${n} jugadores<input class="in" data-tab="${n}" value="${esc(((t.tabla||{})[n]||[]).join(', '))}" placeholder="sin reparto"${dis}></label>`).join('')}
   <p class="hint">Empates: se suman los puntos de los puestos empatados y se reparten. Con 4-2-0: empate arriba 3-3-0, empate abajo 4-1-1, los tres iguales 2-2-2.</p></section>
  <section class="card"><h2>Compartir con el grupo</h2><p>Manda el enlace de esta página a quien quieras: cualquiera puede ver partidas y liga sin cuenta. Para apuntar hace falta el PIN del grupo, que solo se pone una vez en cada móvil.</p></section>
  <section class="card"><h2>Copia de seguridad</h2><p class="lbl">Descarga todas las partidas, jugadores y ajustes en un archivo. Guárdalo de vez en cuando.</p><button class="btn" data-a="backup" style="justify-self:start">Descargar copia</button></section>`}

/* Si algo falla al pintar, mejor un aviso con salida que una pantalla en blanco */
function showFail(e){const app=$('#app');if(!app)return;app.innerHTML=`<section class="card fail" role="alert"><h2>Algo ha fallado al abrir la app</h2><p class="lbl">Prueba a recargar. Si sigue igual, borra lo guardado en este móvil: las partidas no se pierden, están guardadas para todo el grupo.</p><div class="row"><button class="btn pri" onclick="location.reload()">Recargar</button><button class="btn" onclick="try{localStorage.removeItem('sabados:cache')}catch(x){}location.reload()">Borrar lo guardado y recargar</button></div><p class="hint">Detalle: ${esc((e&&(e.message||e))||'desconocido').slice(0,200)}</p></section>`}
window.addEventListener('error',ev=>{const app=$('#app');if(app&&!app.children.length)showFail(ev.error||ev.message)});
function render(){try{render0()}catch(e){console.error(e);showFail(e)}}
function render0(){const y=window.scrollY;const v=S.view;const app=$('#app');
  app.innerHTML=v==='partidas'?(S.form?vNew():S.pid?vPartida():vPartidas()):v==='liga'?vLiga():v==='jugadores'?vJug():vAjustes();
  $('#tabs').innerHTML=[['partidas','Partidas'],['liga','Liga'],['jugadores','Jugadores'],['ajustes','Ajustes']].map(([k,l])=>`<button data-a="tab" data-v="${k}"${k===v?' aria-current="page"':''}>${ICO[k]}<span>${l}</span></button>`).join('');
  $('#modal').innerHTML=S.confirm?`<div class="mbox"><div role="dialog" aria-modal="true" aria-label="Confirmar"><p>${esc(S.confirm.t)}</p><div class="row"><button class="btn" data-a="no">${esc(S.confirm.no||'Cancelar')}</button>${S.confirm.ok2?`<button class="btn" data-a="yes2">${esc(S.confirm.ok2)}</button>`:''}<button class="btn danger" data-a="yes">${esc(S.confirm.ok)}</button></div></div></div>`:'';
  if(Math.abs(window.scrollY-y)>1)window.scrollTo(0,y);
  const strip=app.querySelector('.holes'),on=strip&&strip.querySelector('.hc.on');if(on){const a=strip.getBoundingClientRect(),b=on.getBoundingClientRect();strip.scrollLeft+=(b.left+b.width/2)-(a.left+a.width/2)}
  if(S.pid&&D.part[S.pid])syncSummary(S.pid)}
/* No repintar mientras hay un dedo en la pantalla: así no se pierde un toque cuando llegan datos de otro móvil */
let PTR=false,PEND=false;
document.addEventListener('pointerdown',()=>{PTR=true},true);
document.addEventListener('pointerup',()=>{PTR=false;if(PEND){PEND=false;setTimeout(softRender,0)}},true);
document.addEventListener('pointercancel',()=>{PTR=false},true);
function softRender(){if(PTR){PEND=true;return}const a=document.activeElement;if(a&&(a.tagName==='INPUT'||a.tagName==='SELECT')&&a.closest('#app'))return;render()}

/* ---------- piezas nuevas ---------- */
/* Resumen de una partida: con las tarjetas cargadas se calcula al momento; si no, el guardado */
function sumOf(pid){const P=D.part[pid];if(D.cards[pid]){const C=calc(pid);if(C)return summary(C)}return P&&P.sum||null}
/* Siguiente hoyo por apuntar */
function nextHole(C){let h=C.H[0];for(let i=0;i<C.H.length;i++){if(C.R.every(r=>r.hs[C.H[i]-1]))h=C.H[Math.min(C.H.length-1,i+1)];else break}return h}
/* Partida de hoy sin terminar: acceso directo arriba del todo */
function liveCard(ps){const t=today(),e=ps.find(([id,P])=>P.fecha===t&&!(sumOf(id)||{}).full);if(!e)return '';const[id,P]=e,c=course(P.courseId),C=D.cards[id]?calc(id):null,s=sumOf(id);
  let lead='';if(s&&s.res&&!s.match){const a=(P.players||[]).map(p=>({p,r:s.res[p.id]})).filter(x=>x.r&&x.r.n);if(a.length){a.sort((x,y)=>s.ptsOk&&y.r.pts!==x.r.pts?y.r.pts-x.r.pts:y.r.sb-x.r.sb);lead=`Va ganando ${esc(a[0].p.n)}`}}
  const nh=C?nextHole(C):null,started=s&&s.res&&Object.values(s.res).some(r=>r.n);
  return `<button class="live" data-a="openP" data-id="${esc(id)}"><span class="k">Partida de hoy</span><b>${esc(c?c.name:'Campo')}</b><small>${(P.players||[]).map(p=>esc(p.n)).join(', ')}${lead?' · '+lead:''}</small><span class="go">${started?(nh?`Seguir en el hoyo ${nh}`:'Seguir'):'Empezar a apuntar'} ›</span></button>`}
/* Fila de un jugador en el hoyo: un toque para apuntar */
const NAMES={'-3':'albatros','-2':'eagle','-1':'birdie','0':'par','1':'bogey','2':'doble','3':'triple'};
function pRow(C,r,h,par,ed){const g=gOf(S.pid,r.p.id,h),res=r.hs[h-1],s=r.st[h-1],ab=abOf(S.pid,r.p.id),nm=esc(r.p.n);
  const vals=[par-1,par,par+1,par+2,par+3].filter(v=>v>=1),out=g!=null&&g!=='X'&&!vals.includes(g),open=out||(S.more&&S.more[r.p.id+'@'+h]);
  const pick=ed?`<div class="pick" role="group" aria-label="${nm}: golpes en el hoyo ${h}">${vals.map(v=>`<button class="pk${v===par?' par':''}" data-a="gs" data-j="${esc(r.p.id)}" data-v="${v}" aria-pressed="${g===v}" aria-label="${nm}: ${v} golpes (${NAMES[v-par]||''})">${v}<small>${NAMES[v-par]||''}</small></button>`).join('')}<button class="pk rx" data-a="gxr" data-j="${esc(r.p.id)}" aria-pressed="${g==='X'}" aria-label="${nm}: raya">Raya</button></div>`:'';
  const step=ed&&open?`<div class="stepper mini"><button class="step" data-a="g" data-j="${esc(r.p.id)}" data-v="-1" aria-label="${nm}: un golpe menos">−</button><span class="val${g==null?' mut':''}">${g==null?'–':g==='X'?'X':g}</span><button class="step" data-a="g" data-j="${esc(r.p.id)}" data-v="1" aria-label="${nm}: un golpe más">+</button></div>`:'';
  const canDel=ed&&g!=null&&!(ab&&h>=ab&&g==='X'&&!(cardsOf(S.pid)[r.p.id].g||{})[h]);
  return `<div class="prow${ab?' ab':''}"><div class="pname"><b>${nm}</b>${ab?`<span class="abt">Abandonó en el ${ab}</span>`:''}<small>HJ ${esc(fmtHj(r.p.hj))}${s>0?` · recibe <span class="dots" aria-label="${s} golpe${s>1?'s':''}">${'●'.repeat(s)}</span>`:s<0?` · da ${-s}`:''}</small></div>
   <div class="now" aria-label="${nm}: ${g==null?'sin apuntar':g==='X'?'raya':g+' golpes'}">${g==null?'<b class="mut" style="color:var(--line)">–</b>':g==='X'?'<b class="x">X</b>':`<b>${g}</b>`}${res&&!res.x?`neto ${res.net}`:''}${res?`<small>${[C.match?'':res.stb+' stb',res.pts!=null&&C.rep==='hoyo'?ptsTxt(res.pts)+(res.pts===1?' pt':' pts'):''].filter(Boolean).join(' · ')}</small>`:''}</div>
   ${pick}
   <div class="more">${step}
    ${ed&&!out?`<button class="lnk" data-a="gmore" data-j="${esc(r.p.id)}">${open?'Cerrar':'Otro número'}</button>`:''}${canDel?`<button class="lnk" data-a="gdel" data-j="${esc(r.p.id)}">Borrar</button>`:''}
    ${rdLink(r,ed)}${ed?(ab?`<button class="lnk" data-a="gab" data-j="${esc(r.p.id)}" data-v="0">Deshacer abandono</button>`:`<button class="lnk" data-a="gab" data-j="${esc(r.p.id)}" data-v="1">Abandona</button>`):''}</div>${rdBits(C,r,h,ed)}</div>`}
/* Compartir el resultado (WhatsApp, etc.) */
const shareBtn=C=>`<button class="btn pri share" data-a="share">Compartir resultado</button>`;
function shareText(C){const{P,c}=C,L=[];L.push(`⛳ ${cfg().nombre}`);L.push(`${c.name} · ${fdate(P.fecha).replace(/ \d{4}$/,'')} · ${C.nh} hoyos`);
  if(C.match){const M=C.match,nm=k=>M.one?C.R[k].p.n:pairName(C,k);L.push(`${nm(0)} ${ptsTxt(M.pa)} – ${ptsTxt(M.pb)} ${nm(1)}`);if(M.pa!==M.pb)L.push(`${C.full?'🏆 Gana':'Va ganando'} ${nm(M.pa>M.pb?0:1)}`);else L.push(C.full?'Empate':'Van empatados')}
  else{C.order.forEach((i,k)=>{const r=C.R[i];L.push(`${k===0&&C.full?'🏆':(k+1)+'.'} ${r.p.n} · ${C.ptsOk?ptsTxt(r.pts)+(r.pts===1?' pt · ':' pts · '):''}${r.sb} stb${r.n?` (${r.br} golpes)`:''}`)});if(!C.full)L.push('(Provisional: faltan hoyos)')}
  L.push(location.origin+location.pathname+'#p='+encodeURIComponent(C.pid));return L.join('\n')}
