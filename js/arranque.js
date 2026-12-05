// Golf de los sábados · Conexión y arranque
'use strict';
/* ---------- sincronización ---------- */
const subs={};
function subCards(pid){if(!db||subs[pid])return;const keys=Object.keys(subs);if(keys.length>20){subs[keys[0]]();delete subs[keys[0]]}
  subs[pid]=db.collection(`partidas/${pid}/tarjetas`).onSnapshot(q=>{const cs=D.cards[pid]||(D.cards[pid]={});q.docs.forEach(d=>{if(!pending(`partidas/${pid}/tarjetas/${d.id}`))cs[d.id]=d.data()});
    q.docChanges().forEach(ch=>{if(ch.type==='removed'&&!pending(`partidas/${pid}/tarjetas/${ch.doc.id}`))delete cs[ch.doc.id]});saveCache();softRender()},()=>{delete subs[pid]})}
async function boot(){loadCache();render();
  setSync('wait');
  store=await window.storeReady;if(!store){setSync('local');loading=false;render();return}
  db=store.sabados();canWrite=!!store.pin.get();
  const tmo=setTimeout(()=>{if(sync==='wait')setSync('err')},10000);const ok=()=>{clearTimeout(tmo);if(sync==='wait'||sync==='err')setSync(writable()?'ok':'ro')};
  db.doc('config/grupo').onSnapshot(s=>{if(!pending('config/grupo'))D.cfg=s.exists?s.data():null;if(!s.metadata.fromCache)ok();saveCache();softRender()},()=>{});
  db.collection('jugadores').onSnapshot(q=>{const J={};q.docs.forEach(d=>{J[d.id]=pending('jugadores/'+d.id)&&D.jug[d.id]?D.jug[d.id]:d.data()});Object.keys(D.jug).forEach(id=>{if(pending('jugadores/'+id))J[id]=D.jug[id]});D.jug=J;if(!q.metadata.fromCache)ok();saveCache();softRender()},()=>{});
  db.collection('partidas').onSnapshot(q=>{const P={};q.docs.forEach(d=>{P[d.id]=pending('partidas/'+d.id)&&D.part[d.id]?D.part[d.id]:d.data()});Object.keys(D.part).forEach(id=>{if(pending('partidas/'+id)&&!(Q['partidas/'+id].next||{}).__del)P[id]=D.part[id]});D.part=P;if(!q.metadata.fromCache)ok();saveCache();softRender()},()=>{});
  if(S.pid)subCards(S.pid);render()}
boot();
