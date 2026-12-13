// Golf de los sábados · Hándicap, golpes recibidos, Stableford y reparto de puntos
'use strict';
/* ---------- cálculos ---------- */
function rating(c,tee,sx){const t=c.tees.find(t=>t.name===tee);return t&&t.rating&&t.rating[sx]||null}
function hjCalc(hi,c,tee,sx,pct,nine){const rt=rating(c,tee,sx);if(hi==null||!rt)return null;return Math.round((hi*rt.vs/113+rt.vc-parOf(c))*pct/100)}
const holesOf=(P,c)=>{const n=c.holes.length,all=[...Array(n).keys()].map(i=>i+1);return P&&P.nine==='ida'?all.slice(0,9):P&&P.nine==='vuelta'&&n>9?all.slice(9,18):all};
const rcvIn=(c,hj,H)=>{const st=strokes(c,hj);return H.reduce((a,h)=>a+st[h-1],0)};
const shortD=d=>fdate(d).replace(/^\S+ /,'').replace(/ \d{4}$/,'');
const hcpNote=j=>j.hiChk&&j.hiSrc==='rfeg'?'RFEG, comprobado '+shortD(j.hiChk):j.hiAt?'puesto el '+shortD(j.hiAt):'sin fecha';
const nineTxt=P=>P.nine==='ida'?'9 hoyos (1-9)':P.nine==='vuelta'?'9 hoyos (10-18)':'18 hoyos';
function strokes(c,hj,H){const m=Array(c.holes.length).fill(0);H=H||c.holes.map((x,i)=>i+1);const n=H.length,o=H.map(h=>({i:h-1,k:c.holes[h-1].hcp||99})).sort((a,b)=>a.k-b.k);if(hj==null)return m;
  const k=Math.abs(hj),base=Math.floor(k/n),ex=k%n;o.forEach((h,r)=>{m[h.i]=hj>=0?base+(r<ex?1:0):-(base+(r>=n-ex?1:0))});return m}
function cardsOf(pid){return D.cards[pid]||{}}
function gOf(pid,jid,h){const c=cardsOf(pid)[jid];const g=c&&c.g?c.g[h]:undefined;return g==null&&c&&c.ab&&h>=c.ab?'X':g}
const abOf=(pid,jid)=>{const c=cardsOf(pid)[jid];return c&&c.ab||null};
function holeRes(c,p,st,h,g){const par=c.holes[h-1].par,s=st[h-1];if(g==null)return null;
  if(g==='X')return{x:1,gross:par+s+2,net:par+2,stb:0,d:null};return{gross:g,net:g-s,stb:Math.max(0,2+par+s-g),d:g-par}}
function rankPts(vals,table,lowBetter){const n=vals.length;if(!table||table.length!==n||vals.some(v=>v==null))return null;
  const idx=vals.map((v,i)=>i).sort((a,b)=>lowBetter?vals[a]-vals[b]:vals[b]-vals[a]);const out=Array(n);let i=0;
  while(i<n){let j=i;while(j+1<n&&vals[idx[j+1]]===vals[idx[i]])j++;let s=0;for(let k=i;k<=j;k++)s+=table[k];for(let k=i;k<=j;k++)out[idx[k]]=s/(j-i+1);i=j+1}return out}
function calc(pid){const P=D.part[pid];if(!P)return null;const c=course(P.courseId);if(!c)return null;const H=holesOf(P,c),nh=H.length,ps=P.players||[];
  const rep=P.rep||cfg().rep,med=P.med||cfg().med,table=(P.tabla||cfg().tabla||{})[String(ps.length)]||null;
  const R=ps.map(p=>{const st=strokes(c,p.hj);const hs=Array(c.holes.length).fill(null);let n=0,br=0,ne=0,sb=0;const cnt=[0,0,0,0,0];const pp={3:[0,0],4:[0,0],5:[0,0]};
    for(const h of H){const r=holeRes(c,p,st,h,gOf(pid,p.id,h));hs[h-1]=r;if(!r)continue;n++;br+=r.gross;ne+=r.net;sb+=r.stb;
      if(!r.x){const d=r.d;cnt[d<=-2?0:d===-1?1:d===0?2:d===1?3:4]++;const par=c.holes[h-1].par;if(pp[par]){pp[par][0]+=r.gross;pp[par][1]++}}else cnt[4]++}
    return{p,st,hs,n,br,ne,sb,cnt,pp,pts:null}});
  const full=R.length>0&&R.every(r=>r.n===nh);
  /* Si alguien abandona, desde ese hoyo ya no hay puntos para nadie: lo que queda solo cuenta Stableford */
  const abs=ps.map(p=>({p,ab:abOf(pid,p.id)})).filter(x=>x.ab&&H.includes(x.ab)).sort((a,b)=>a.ab-b.ab),abH=abs.length?abs[0].ab:null,ptH=abH?H.filter(h=>h<abH):H;
  const mode=MODES.includes(P.mode)?P.mode:'puntos',match=mode==='match'?matchCalc(P,R,H,med):mode==='match1'?match1Calc(R,H,med):mode==='mbs'?mbsCalc(P,R,H):mode==='nassau'?nassauCalc(P,R,H,med):null;
  let ptsOk=false;
  let game=null;
  if(mode==='skins'||mode==='seises'||mode==='lobo'){game=(mode==='skins'?skinsCalc:mode==='seises'?seisesCalc:loboCalc)(P,R,ptH,med,cardsOf(pid)._x||{});ptsOk=game.any}
  else if(mode==='puntos'&&table){if(rep==='hoyo'){const tot=R.map(()=>0);let any=false;
      /* En cada hoyo gana quien hace menos golpes (netos o brutos). Quien raya queda último del hoyo; si rayan varios, empatan. */
      for(const h of ptH){const v=R.map(r=>{const x=r.hs[h-1];return x?(x.x?1e3:med==='bruto'?x.gross:med==='stb'?-x.stb:x.net):null});const pt=rankPts(v,table,true);if(pt){any=true;pt.forEach((x,i)=>tot[i]+=x);R.forEach((r,i)=>{r.hs[h-1].pts=pt[i]})}}
      /* El último queda siempre a 0: a todos se les resta lo que tiene el último */
      if(any){const mn=Math.min(...tot);R.forEach((r,i)=>{r.ptsRaw=tot[i];r.pts=tot[i]-mn});ptsOk=true}}
    else{const common=ptH.filter(h=>R.every(r=>r.hs[h-1]));
      if(common.length){const v=R.map(r=>common.reduce((a,h)=>a+(med==='stb'?r.hs[h-1].stb:med==='bruto'?r.hs[h-1].gross:r.hs[h-1].net),0));const pt=rankPts(v,table,med!=='stb');if(pt){R.forEach((r,i)=>r.pts=pt[i]);ptsOk=true}}}}
  const order=R.map((r,i)=>i).sort((a,b)=>ptsOk&&R[b].pts!==R[a].pts?R[b].pts-R[a].pts:R[b].sb-R[a].sb||R[a].ne-R[b].ne);
  return{pid,P,c,H,nh,R,full,ptsOk,rep:mode==='puntos'?rep:'hoyo',med,table,order,abH,abBy:abs.length?abs[0].p:null,mode,match,game,ex:extrasOf(pid,P,c,H),rd:rondasOf(pid,ps)}}
/* Match de parejas a mejor y peor bola: en cada hoyo 1 punto para la pareja con la mejor bola y 1 para la que NO tiene la peor.
   Si empatan la mejor (o la peor), ese punto no es para nadie. Raya = la peor posible. */
function matchCalc(P,R,H,med){const pr=P.pairs;if(!Array.isArray(pr)||pr.length!==2)return null;
  const ix=pr.map(ids=>ids.map(id=>R.findIndex(r=>r.p.id===id)).filter(i=>i>=0));if(ix.some(a=>a.length!==2))return null;
  const val=x=>x.x?1e3:med==='bruto'?x.gross:x.net;let pa=0,pb=0,n=0;const holes={};
  for(const h of H){const v=ix.map(a=>a.map(i=>R[i].hs[h-1]));if(v.flat().some(x=>!x))continue;const A=v[0].map(val),B=v[1].map(val);
    const bA=Math.min(...A),bB=Math.min(...B),wA=Math.max(...A),wB=Math.max(...B);const a=(bA<bB?1:0)+(wA<wB?1:0),b=(bB<bA?1:0)+(wB<wA?1:0);
    holes[h]={a,b,best:bA<bB?'a':bB<bA?'b':'=',worst:wA<wB?'a':wB<wA?'b':'='};pa+=a;pb+=b;n++}
  return{ix,ids:pr,pa,pb,n,holes}}
/* Match individual (1 contra 1): cada hoyo lo gana quien hace menos golpes (netos); empate, nadie */
function match1Calc(R,H,med){if(R.length!==2)return null;const val=x=>x.x?1e3:med==='bruto'?x.gross:x.net;let pa=0,pb=0,n=0;const holes={};
  for(const h of H){const a=R[0].hs[h-1],b=R[1].hs[h-1];if(!a||!b)continue;const A=val(a),B=val(b);holes[h]={a:A<B?1:0,b:B<A?1:0};pa+=holes[h].a;pb+=holes[h].b;n++}
  return{one:true,ix:[[0],[1]],ids:[[R[0].p.id],[R[1].p.id]],pa,pb,n,holes,left:H.length-n}}
function summary(C){const res={};C.R.forEach(r=>{res[r.p.id]={n:r.n,br:r.br,ne:r.ne,sb:r.sb,pts:r.pts,c:r.cnt,pp:[r.pp[3],r.pp[4],r.pp[5]]};const ab=abOf(C.pid,r.p.id);if(ab)res[r.p.id].ab=ab;const ex=C.ex.n[r.p.id],rd=C.rd.n[r.p.id];if(ex)res[r.p.id].ex=ex;if(rd)res[r.p.id].rd=rd});
  const o={res,full:C.full,nh:C.nh,ptsOk:C.ptsOk};if(C.match)o.match={ids:C.match.ids,pa:C.match.pa,pb:C.match.pb,n:C.match.n,one:!!C.match.one,kind:C.match.kind||null};o.mode=C.mode;return o}
let sumT={};function syncSummary(pid){if(!writable())return;const C=calc(pid);if(!C)return;const s=summary(C),P=D.part[pid];
  if(JSON.stringify(s)===JSON.stringify(P.sum||null))return;clearTimeout(sumT[pid]);sumT[pid]=setTimeout(()=>{const P2=D.part[pid];if(!P2)return;const s2=summary(calc(pid));if(JSON.stringify(s2)===JSON.stringify(P2.sum||null))return;P2.sum=s2;put('partidas/'+pid,P2)},1500)}
const scCls=(r)=>!r?'':r.x?'x':r.d<=-2?'eg':r.d===-1?'bi':r.d===0?'':r.d===1?'bo':r.d===2?'db':'tb';
const badge=r=>r?`<i class="sc ${scCls(r)}">${r.x?'X':r.gross}</i>`:'<span class="mut">·</span>';
