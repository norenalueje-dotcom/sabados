// Golf de los sábados · Botones y formularios
'use strict';
/* ---------- acciones ---------- */
function newForm(){const last=Object.values(D.part).sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||''))[0];const cid=last&&course(last.courseId)?last.courseId:COURSES[0].id;const c=course(cid);
  const tee=last&&c.tees.some(t=>t.name===last.tee)?last.tee:(c.tees.find(t=>t.name==='Amarillas')||c.tees[0]).name;return{fecha:today(),courseId:cid,tee,nine:last?(last.nine||'18'):'ida',players:[]}}
function addFormPlayer(id,F0){const j=D.jug[id];if(!j)return;const F=F0||S.form;if(F.players.some(p=>p.id===id))return;F.players.push({id,n:j.n,hi:j.hi??null,sx:j.sx||'M',tee:j.tee&&course(F.courseId).tees.some(t=>t.name===j.tee)?j.tee:F.tee,hjMan:null})}
function setScore(jid,delta){const P=D.part[S.pid];if(!P)return;const c=course(P.courseId),h=S.hole,par=c.holes[h-1].par;
  const cs=D.cards[S.pid]||(D.cards[S.pid]={});const cd=cs[jid]||(cs[jid]={g:{}});cd.g=Object.assign({},cd.g);let g=cd.g[h];
  if(g==null||g==='X')g=delta>0?par:par-1;else g=Math.max(1,Math.min(15,g+delta));cd.g[h]=g;cd.updatedAt=Date.now();put(`partidas/${S.pid}/tarjetas/${jid}`,cardDoc(cd))}
function act(a,d){switch(a){
  case 'kingNet':S.kingNet=d.v==='1';break;
  case 'kingC':S.kingC=d.v;break;
  case 'tab':if(d.v==='liga')loadAllCards();S.rfegMsg='';S.view=d.v;S.pid=null;S.form=null;S.player=null;S.newJ=null;S.editJ=null;render();window.scrollTo(0,0);return;
  case 'newP':S.rfegMsg='';S.form=newForm();S.newJ=null;render();window.scrollTo(0,0);return;
  case 'cancelNew':S.form=null;S.newJ=null;break;
  case 'nine':S.form.nine=d.v;break;
  case 'pmode':S.form.mode=d.v;break;
  case 'pswap':{const F=S.form;F.pair=F.pair||{};F.players.forEach(p=>{if(F.pair[p.id]==null)F.pair[p.id]=pairOf(F,p.id)});F.pair[d.id]=F.pair[d.id]===1?2:1;break}
  case 'togP':{const F=S.form,i=F.players.findIndex(p=>p.id===d.id);if(i>=0)F.players.splice(i,1);else addFormPlayer(d.id);break}
  case 'newJ':S.newJ={n:'',hi:'',sx:'M',lic:''};S.editJ=null;break;
  case 'editJ':{const j=D.jug[d.id];if(!j)return;S.editJ=d.id;S.newJ={n:j.n,hi:j.hi==null?'':fmtHi(j.hi),sx:j.sx||'M',lic:j.lic||''};render();window.scrollTo(0,0);return}
  case 'cancelJ':S.newJ=null;S.editJ=null;break;
  case 'saveJ':{const J=S.newJ;const n=(J.n||'').trim();if(!n){alert('Escribe el nombre.');return}const id=S.editJ||uid();const prev=D.jug[id]||{};
    const hi=parseNum(J.hi);const j=Object.assign({},prev,{n,hi,sx:J.sx==='F'?'F':'M',lic:(J.lic||'').trim().toUpperCase()||null,updatedAt:Date.now()},prev.hi!==hi||!prev.hiAt?{hiAt:today(),hiSrc:'manual',hiChk:null}:{});D.jug[id]=j;put('jugadores/'+id,j);
    if(d.ctx==='np'&&S.form)addFormPlayer(id);S.newJ=null;S.editJ=null;break}
  case 'archJ':S.confirm={t:'¿Quitar a este jugador del grupo? Sus partidas jugadas se mantienen.',ok:'Quitar',a:'archJ2',id:S.editJ};break;
  case 'createP':{const F=S.form;if(!F.players.length||!modeOk(F))return;const id=createFromForm(F);S.form=null;openP(id);return}
  case 'openP':S.view='partidas';S.player=null;openP(d.id);return;
  case 'back':S.pid=null;S.pedit=false;render();window.scrollTo(0,0);return;
  case 'ptab':S.ptab=d.v;render();window.scrollTo(0,0);return;
  case 'hole':S.hole=+d.n;render();window.scrollTo(0,0);return;
  case 'hole2':S.hole=+d.n;S.ptab='hoyo';render();window.scrollTo(0,0);return;
  case 'g':if(!writable())return;setScore(d.j,Number(d.v));break;
  case 'gs':{if(!writable())return;const cs=D.cards[S.pid]||(D.cards[S.pid]={});const cd=cs[d.j]||(cs[d.j]={g:{}});cd.g=Object.assign({},cd.g);cd.g[S.hole]=Number(d.v);cd.updatedAt=Date.now();put(`partidas/${S.pid}/tarjetas/${d.j}`,cardDoc(cd));break}
  case 'xset':{if(!writable())return;const cs=D.cards[S.pid]||(D.cards[S.pid]={});const X=Object.assign({},cs._x||{});const m=Object.assign({},X[d.k]||{});
    if(m[S.hole]===d.v)delete m[S.hole];else m[S.hole]=d.v;X[d.k]=m;X.updatedAt=Date.now();cs._x=X;put(`partidas/${S.pid}/tarjetas/_x`,X);break}
  case 'rdOpen':{const k=d.j+'@'+S.hole;S.rdOpen=S.rdOpen===k?null:k;break}
  case 'rdAdd':{if(!writable())return;const cs=D.cards[S.pid]||(D.cards[S.pid]={});const cd=cs[d.j]||(cs[d.j]={g:{}});cd.rd=Object.assign({},cd.rd);cd.rd[S.hole]=[...(cd.rd[S.hole]||[]),d.v];cd.updatedAt=Date.now();S.rdOpen=null;put(`partidas/${S.pid}/tarjetas/${d.j}`,cardDoc(cd));toast('🍺 Ronda apuntada');break}
  case 'rdDel':{if(!writable())return;const cd=(D.cards[S.pid]||{})[d.j];if(!cd||!cd.rd)return;cd.rd=Object.assign({},cd.rd);const a=(cd.rd[S.hole]||[]).slice();a.splice(+d.i,1);if(a.length)cd.rd[S.hole]=a;else delete cd.rd[S.hole];cd.updatedAt=Date.now();put(`partidas/${S.pid}/tarjetas/${d.j}`,cardDoc(cd));break}
  case 'exTog':{const F=S.form;F.ex=Object.assign({},F.ex);F.ex[d.v]=!F.ex[d.v];break}
  case 'cvTog':{if(!writable())return;const f=nextSat();D.conv=D.conv||{};const cv=Object.assign({fecha:f},D.conv[f]||{});cv.va=Object.assign({},cv.va);cv.va[d.id]=!cv.va[d.id];cv.updatedAt=Date.now();D.conv[f]=cv;put('convocatorias/'+f,cv);S.cvG=null;break}
  case 'cvMake':{const f=nextSat(),va=((D.conv||{})[f]||{}).va||{};const ids=Object.keys(va).filter(id=>va[id]&&D.jug[id]&&!D.jug[id].arch);if(ids.length<2)return;S.cvG=makeGroups(ids,d.v==='1');break}
  case 'cvClose':S.cvG=null;break;
  case 'cvCreate':{if(!writable()||!S.cvG)return;const f=nextSat();S.cvG.forEach((g,k)=>{const F=newForm();F.fecha=f;g.forEach(id=>addFormPlayer(id,F));createFromForm(F,k)});S.cvG=null;toast('Partidas creadas para el '+shortD(f));break}
  case 'gmore':{S.more=S.more||{};const k=d.j+'@'+S.hole;S.more[k]=!S.more[k];break}
  case 'theme':setTheme(themeNow()==='club'?'sol':'club');break;
  case 'share':{const C=calc(S.pid);if(!C)return;const t=shareText(C);
    if(navigator.share){navigator.share({text:t}).catch(()=>{});return}
    window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener');return}
  /* Abandono: desde este hoyo, los hoyos que le queden sin apuntar cuentan como raya (queda último en ellos) */
  case 'gab':{if(!writable())return;const cs=D.cards[S.pid]||(D.cards[S.pid]={});const cd=cs[d.j]||(cs[d.j]={g:{}});cd.g=Object.assign({},cd.g);
    if(cd.ab&&+d.v===0)delete cd.ab;else cd.ab=S.hole;cd.updatedAt=Date.now();put(`partidas/${S.pid}/tarjetas/${d.j}`,cardDoc(cd));render();return}
  case 'gxr':{if(!writable())return;const cs=D.cards[S.pid]||(D.cards[S.pid]={});const cd=cs[d.j]||(cs[d.j]={g:{}});cd.g=Object.assign({},cd.g);if(cd.g[S.hole]==='X')delete cd.g[S.hole];else cd.g[S.hole]='X';cd.updatedAt=Date.now();put(`partidas/${S.pid}/tarjetas/${d.j}`,cardDoc(cd));render();return}
  case 'gdel':{if(!writable())return;const cs=D.cards[S.pid]||(D.cards[S.pid]={});const cd=cs[d.j]||(cs[d.j]={g:{}});cd.g=Object.assign({},cd.g);delete cd.g[S.hole];cd.updatedAt=Date.now();put(`partidas/${S.pid}/tarjetas/${d.j}`,cardDoc(cd));render();return}
  case 'gx':{if(!writable())return;const cs=D.cards[S.pid]||(D.cards[S.pid]={});const cd=cs[d.j]||(cs[d.j]={g:{}});cd.g=Object.assign({},cd.g);const g=cd.g[S.hole];
    if(g==null)cd.g[S.hole]='X';else if(g==='X')delete cd.g[S.hole];else{S.confirm={t:'¿Borrar el resultado de este hoyo o rayarlo (0 puntos)?',ok:'Rayar',ok2:'Borrar',a:'gx2',j:d.j};render();return}
    cd.updatedAt=Date.now();put(`partidas/${S.pid}/tarjetas/${d.j}`,cardDoc(cd));break}
  case 'pedit':S.pedit=!S.pedit;break;
  case 'delP':S.confirm={t:'¿Borrar esta partida y sus tarjetas? No se puede deshacer.',ok:'Borrar',a:'delP2',id:S.pid};break;
  case 'season':S.season=d.v;break;
  case 'sort':S.sort=d.v;break;
  case 'player':S.player=d.id||null;render();window.scrollTo(0,0);return;
  case 'no':S.confirm=null;break;
  case 'yes2':{const C=S.confirm;S.confirm=null;if(C&&C.a==='gx2'){const cd=D.cards[S.pid][C.j];cd.g=Object.assign({},cd.g);delete cd.g[S.hole];cd.updatedAt=Date.now();put(`partidas/${S.pid}/tarjetas/${C.j}`,cardDoc(cd))}break}
  case 'yes':{const C=S.confirm;S.confirm=null;if(!C)break;if(C.a==='leave'){leaveApp();return}
    if(C.a==='archJ2'){const j=D.jug[C.id];if(j){const nj=Object.assign({},j,{arch:true,updatedAt:Date.now()});D.jug[C.id]=nj;put('jugadores/'+C.id,nj)}S.newJ=null;S.editJ=null}
    else if(C.a==='delP2'){const P=D.part[C.id];if(P){(P.players||[]).forEach(p=>del(`partidas/${C.id}/tarjetas/${p.id}`));if((D.cards[C.id]||{})._x)del(`partidas/${C.id}/tarjetas/_x`)}delete D.part[C.id];delete D.cards[C.id];del('partidas/'+C.id);S.pid=null;S.pedit=false}
    else if(C.a==='gx2'){const cd=D.cards[S.pid][C.j];cd.g=Object.assign({},cd.g,{[S.hole]:'X'});cd.updatedAt=Date.now();put(`partidas/${S.pid}/tarjetas/${C.j}`,cardDoc(cd))}
    break}
  case 'noop':return;
  case 'rfegOpen':{const lic=String(d.lic||'').trim();let ok=false;if(lic&&navigator.clipboard){navigator.clipboard.writeText(lic).catch(()=>{});ok=true}
    toast(ok?'Licencia '+lic+' copiada: pégala en el buscador de la RFEG':'Busca la licencia '+lic+' en la RFEG');window.open('https://rfegolf.es/aprende-mejora/consulta-handicap','_blank','noopener');return}
  case 'rfeg':{if(!store||!writable())return;const ids=d.ctx==='form'&&S.form?S.form.players.map(p=>p.id):Object.keys(D.jug).filter(id=>!D.jug[id].arch);
    const withLic=ids.filter(id=>D.jug[id]&&D.jug[id].lic),noLic=ids.length-withLic.length;if(!withLic.length)return;
    S.rfegBusy=true;S.rfegMsg='';render();
    store.rfegHandicaps(withLic.map(id=>D.jug[id].lic)).then(res=>{let ok=0,ch=[],bad=[];
      withLic.forEach(id=>{const j=D.jug[id],r=res[String(j.lic).toUpperCase()];if(!r||r.hi==null){bad.push(j.n);return}ok++;
        if(j.hi!==r.hi)ch.push(`${j.n}: ${fmtHi(j.hi)} → ${fmtHi(r.hi)}`);
        const nj=Object.assign({},j,{hi:r.hi,hiAt:r.fecha||today(),hiChk:today(),hiSrc:'rfeg',updatedAt:Date.now()});D.jug[id]=nj;put('jugadores/'+id,nj);
        if(S.form){const fp=S.form.players.find(p=>p.id===id);if(fp)fp.hi=r.hi}});
      S.rfegMsg=`Consultados ${ok} en la RFEG.`+(ch.length?' Cambios: '+ch.join('; ')+'.':' Nadie ha cambiado.')+(bad.length?' Sin datos: '+bad.join(', ')+'.':'')+(noLic?` ${noLic} sin licencia: a mano.`:'');
    }).catch(e=>{S.rfegMsg=(e&&e.message==='PIN incorrecto')?'El PIN de este móvil no vale: ponlo de nuevo en Ajustes.':'No se ha podido consultar la RFEG ahora. Pon el hándicap a mano o prueba luego.'}).finally(()=>{S.rfegBusy=false;render()});return}
  case 'pinOk':{const v=($('#pinIn')||{}).value||'';if(!v.trim()){S.pinMsg='Escribe el PIN.';break}if(!store){S.pinMsg='Sin conexión: prueba cuando tengas cobertura.';break}
    S.pinBusy=true;S.pinMsg='';render();store.checkPin(v.trim()).then(ok=>{S.pinBusy=false;if(ok){store.pin.set(v.trim());canWrite=true;readOnly=false;S.pinMsg='';setSync('ok');flushOut()}else S.pinMsg='Ese PIN no es correcto.';render()}).catch(()=>{S.pinBusy=false;S.pinMsg='No se ha podido comprobar. Revisa la conexión.';render()});return}
  case 'pinForget':if(store)store.pin.clear();canWrite=false;break;
  case 'backup':{const blob=new Blob([JSON.stringify({app:'golf-sabados',exportada:new Date().toISOString(),config:D.cfg,jugadores:D.jug,partidas:D.part,tarjetas:D.cards},null,1)],{type:'application/json'});const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='golf-sabados-copia-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return}
  default:return}
  render()}
/* Crea una partida con lo que hay en el formulario (también desde la convocatoria) */
function createFromForm(F,k){const c=course(F.courseId),t=cfg(),m=F.mode||'puntos',n=F.players.length;const id=F.fecha.replace(/-/g,'')+'-'+uid().slice(-4)+(k!=null?k:'');
  const P={fecha:F.fecha,courseId:F.courseId,tee:F.tee,pct:t.pct,rep:t.rep,med:t.med,tabla:t.tabla,creada:Date.now()+(k||0),
    ...(m!=='puntos'&&MODE_INFO[m].ok(n)?{mode:m}:{}),...(needPairs(m,n)&&pairsOk(F)?{pairs:[1,2].map(k=>F.players.filter(p=>pairOf(F,p.id)===k).map(p=>p.id))}:{}),
    ...(F.ex&&Object.values(F.ex).some(Boolean)?{ex:Object.assign({},F.ex)}:{}),
    nine:F.nine==='18'?null:F.nine,players:F.players.map(p=>({id:p.id,n:p.n,hi:p.hi,sx:p.sx,tee:p.tee,hj:p.hjMan!=null?p.hjMan:hjCalc(p.hi,c,p.tee,p.sx,t.pct)}))};
  D.part[id]=P;D.cards[id]={};put('partidas/'+id,P);
  F.players.forEach(p=>{const j=D.jug[p.id];if(j&&(j.hi!==p.hi||j.tee!==p.tee)){const nj=Object.assign({},j,{hi:p.hi,tee:p.tee,updatedAt:Date.now()},j.hi!==p.hi?{hiAt:today(),hiSrc:'manual',hiChk:null}:{});D.jug[p.id]=nj;put('jugadores/'+p.id,nj)}});
  return id}
function openP(id){S.pid=id;S.ptab='hoyo';S.pedit=false;const C=calc(id);if(C)S.hole=nextHole(C);if(C&&C.full)S.ptab='res';subCards(id);render();window.scrollTo(0,0)}
const cardDoc=cd=>Object.assign({g:cd.g,updatedAt:cd.updatedAt},cd.ab?{ab:cd.ab}:{},cd.rd&&Object.keys(cd.rd).length?{rd:cd.rd}:{});
function toast(t){let el=document.getElementById('toast');if(!el){el=document.createElement('div');el.id='toast';el.setAttribute('role','status');document.body.appendChild(el)}el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),3500)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;
  act(b.dataset.a,b.dataset)});
document.addEventListener('input',e=>{const t=e.target;
  if(t.dataset.jf&&S.newJ){S.newJ[t.dataset.jf]=t.value;return}
  if(t.dataset.pf&&S.form){const[i,k]=t.dataset.pf.split('.');const p=S.form.players[+i];if(!p)return;if(k==='hi')p.hi=parseNum(t.value);else if(k==='hj')p.hjMan=t.value.trim()===''?null:Math.round(parseNum(t.value));else if(k==='tee')p.tee=t.value;
    const c=course(S.form.courseId),auto=hjCalc(p.hi,c,p.tee,p.sx,cfg().pct),row=t.closest('.prow2');if(k!=='hj'){const inp=row.querySelector('[data-pf$=".hj"]');if(inp)inp.placeholder=auto==null?'–':fmtHj(auto)}
    const rc=row.querySelector('.rcv'),hj=p.hjMan!=null?p.hjMan:auto;if(rc)rc.textContent=hj==null?'':'Recibe '+rcvIn(c,hj,holesOf({nine:S.form.nine},c))+' en esta vuelta · ';return}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='pinIn'){e.preventDefault();act('pinOk',{})}});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.nf&&S.form){const F=S.form;F[t.dataset.nf]=t.value;if(t.dataset.nf==='courseId'){const c=course(F.courseId);if(!c.tees.some(x=>x.name===F.tee))F.tee=(c.tees.find(x=>x.name==='Amarillas')||c.tees[0]).name;F.players.forEach(p=>{if(!c.tees.some(x=>x.name===p.tee))p.tee=F.tee})}
    if(t.dataset.nf==='tee')F.players.forEach(p=>p.tee=F.tee);render();return}
  if(t.dataset.pf&&t.dataset.pf.endsWith('.tee')){render();return}
  if(t.dataset.ph!=null){const P=D.part[S.pid];if(!P)return;const v=parseNum(t.value);P.players[+t.dataset.ph].hj=v==null?null:Math.round(v);put('partidas/'+S.pid,P);render();return}
  if(t.dataset.pp){const P=D.part[S.pid];if(!P)return;P[t.dataset.pp]=t.value;put('partidas/'+S.pid,P);render();return}
  if(t.dataset.cf||t.dataset.tab){const c=Object.assign({},cfg());c.tabla=Object.assign({},c.tabla);
    if(t.dataset.cf){const k=t.dataset.cf;c[k]=k==='pct'?Number(t.value):k==='nombre'?(t.value.trim()||DEF_CFG.nombre):t.value}
    else{const n=t.dataset.tab,arr=t.value.split(/[,;\s]+/).map(parseNum).filter(v=>v!=null);if(arr.length===+n)c.tabla[n]=arr;else{delete c.tabla[n];if(arr.length){alert(`Pon ${n} números, uno por puesto.`)}}}
    c.updatedAt=Date.now();D.cfg=c;put('config/grupo',c);render();return}});
