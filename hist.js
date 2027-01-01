// Historique des batailles (Batailles > Historique).
// Firestore : hist/<id> = résultat public ; histp/<id> = inscrits et absents (ver : présences vérifiées), lisible par les officiers seulement.
// Chargé seulement quand l'onglet Historique est ouvert (quota gratuit de Firestore).
(()=>{
const $=id=>document.getElementById(id);
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const EV={fonderie:'Bataille de la Fonderie',canyon:'Conflit du Canyon',chateau:'Château du Feu solaire (SvS)',svs:'SvS (classement)',tyran:'Tyran des dragons du givre',autre:'Autre bataille'};
const RES={win:['Victoire','w'],loss:['Défaite','l'],draw:['Égalité','d'],'':['Résultat à saisir','u']};
let H={},P={},unH=null,unP=null,edit=null,filt='',vue='bat',pErr=false,hPret=false,pPret=false;
const Q=()=>window.__QG||{};const lvl=()=>Q().lvl||0;
const nb=v=>v===''||v==null||isNaN(+v)?'':(+v).toLocaleString('fr-FR');
const rk=x=>{const r=+x.rank,o=+x.of||3;if(!r)return null;return [r+(r===1?'er':'e')+' sur '+o,r===1?'w':r===o?'l':'d']};
const kind=x=>{const k=rk(x);return k?k[1]:(RES[x.res||'']||RES[''])[1]};
const dfmt=d=>{if(!d)return '';const [y,m,j]=d.split('-');return `${j}/${m}/${y}`};
function start(){const FB=window.__FB;if(!FB||!FB.listen)return;
 if(!unH)unH=FB.listen(FB.F.collection(FB.fs,'hist'),q=>{H={};FB.wrapQ(q).docs.forEach(d=>{H[d.id]=d.data()});hPret=true;render();window.presRender&&presRender();window.qgBatRefresh&&qgBatRefresh()},()=>{});
 if(lvl()>=1&&!unP)unP=FB.listen(FB.F.collection(FB.fs,'histp'),q=>{P={};FB.wrapQ(q).docs.forEach(d=>{P[d.id]=d.data()});pPret=true;pErr=false;render();window.presRender&&presRender()},()=>{pErr=true;render()});}
// Présences passées, pour la vue des officiers (presences.js)
window.histCharge=start;window.histPres=()=>({H,P,ok:hPret&&pPret});
function signedFor(ev,L){const M=Q().members||[];
 if(ev==='fonderie')return M.filter(m=>Q().fOf(m).legion===L).map(m=>({id:m.id,n:m.name,sub:Q().fOf(m).role==='sub'}));
 const k=ev==='svs'?'chateau':ev,g=m=>(Q().bsOf&&Q().bsOf(k,m))||{};return M.filter(m=>{const s=g(m);return s.legion===L||(s.legion&&!L)}).map(m=>({id:m.id,n:m.name,sub:g(m).role==='sub'}))}
function render(){const box=$('hBody');if(!box||box.hidden)return;const off=lvl()>=1,bil=off&&vue==='bilan'&&!!window.qgBilan;
 const L=Object.values(H).filter(x=>!filt||x.ev===filt).sort((a,b)=>(b.date+(b.time||'')).localeCompare(a.date+(a.time||'')));
 const all=Object.values(H),w=all.filter(x=>kind(x)==='w').length,l=all.filter(x=>kind(x)==='l').length,d=all.filter(x=>kind(x)==='d').length,pl=w+l+d;
 const fil=`<label class="hfil">Bataille<select id="hFil"><option value="">Toutes</option>${Object.entries(EV).filter(([k])=>k!=='tyran'||k===filt).map(([k,v])=>`<option value="${k}"${k===filt?' selected':''}>${v}</option>`).join('')}</select></label>`;
 const ong=off?`<div class="subtabs" id="hVue"><button type="button" data-hv="bat" aria-pressed="${!bil}">Résultats</button><button type="button" data-hv="bilan" aria-pressed="${bil}">Bilan par joueur</button></div>`:'';
 const lier=()=>{$('hFil').addEventListener('change',ev=>{filt=ev.target.value;render()});if(off)$('hVue').addEventListener('click',ev=>{const b=ev.target.closest('[data-hv]');if(b&&b.dataset.hv!==vue){vue=b.dataset.hv;render()}})};
 if(bil){const pret=hPret&&pPret;box.innerHTML=ong+`<div class="bilt"><p class="note">Ce bilan n'est visible que des officiers.</p>${fil}</div>`+(pErr&&!pPret?'<p class="empty">Les présences ne sont pas lisibles pour le moment. Réessaie plus tard.</p>':pret?qgBilan.html(H,P,Q().members||[],filt,EV):'<p class="note">Chargement du bilan…</p>');lier();if(pret)qgBilan.bind(box,render);return}
 let h=ong+`<div class="hsum"><div><b class="hw">${w}</b><span>victoire${w>1?'s':''}</span></div><div><b class="hl">${l}</b><span>défaite${l>1?'s':''}</span></div>${d?`<div><b>${d}</b><span>égalité${d>1?'s':''} ou 2e place</span></div>`:''}<div><b>${pl?Math.round(w/pl*100)+' %':'—'}</b><span>de victoires</span></div>
  ${fil}</div>`;
 if(off)h+=`<div class="drow" style="justify-content:flex-start;margin:0 0 12px"><button type="button" class="primary" id="hNew">Ajouter un résultat</button><span class="note">Les absents ne sont visibles que des officiers.</span></div>`;
 h+=L.length?L.map(x=>card(x,off)).join(''):`<p class="empty">Aucune bataille enregistrée pour l'instant.${off?' Ajoute le résultat de la dernière bataille avec le bouton ci-dessus.':''}</p>`;
 box.innerHTML=h;lier();
 if(off)$('hNew').addEventListener('click',()=>openForm(null));}
function card(x,off){const [rl,rc]=rk(x)||RES[x.res||'']||RES[''],o2=x.op2||{},u=x.us||{},o=x.op||{},p=P[x.id]||{};
 const abs=(p.abs||[]),sig=(p.signed||[]);
 const sc=(u.score!==''&&u.score!=null)||(o.score!==''&&o.score!=null);
 const stat=(lab,a,b)=>a||b?`<div><small>${lab}</small><b><i class="u">${a||'—'}</i> contre <i class="t">${b||'—'}</i></b></div>`:'';
 return `<article class="hcard ${rc}"><header><span class="hres ${rc}">${rl}</span><div><b>${e(EV[x.ev]||x.ev)}${x.leg&&x.ev!=='svs'?' · Légion '+e(x.leg):''}</b><small>${dfmt(x.date)}${x.time?' à '+e(x.time)+' UTC':''}</small></div>
  ${off?`<button type="button" class="ghost" data-hed="${e(x.id)}">Modifier</button>`:''}</header>
  <div class="hvs"><div class="us"><small>Nous</small><b>SPARTA</b>${sc?`<em>${nb(u.score)||'—'}</em>`:''}</div>${qgVS()}<div class="them"><small>Adversaire</small><b>${e(o.name||'???')}</b><span>${[o.tag?'['+e(o.tag)+']':'',o.state?'Région '+e(o.state):''].filter(Boolean).join(' · ')}</span>${sc?`<em>${nb(o.score)||'—'}</em>`:''}${o2.name?`<div class="hop2"><small>Autre adversaire</small><b>${e(o2.name)}</b><span>${[o2.tag?'['+e(o2.tag)+']':'',o2.state?'Région '+e(o2.state):''].filter(Boolean).join(' · ')}</span>${o2.score!==''&&o2.score!=null?`<em>${nb(o2.score)}</em>`:''}</div>`:''}</div></div>
  <div class="hstats">${stat('Puissance affichée',nb(u.power),nb(o.power))}${stat('Joueurs',u.players||'',o.players||'')}${o.best?`<div><small>Leur plus fort</small><b>${e(o.best)}</b></div>`:''}</div>
  ${x.note?`<p class="hnote">${e(x.note)}</p>`:''}
  ${off&&(sig.length||abs.length)?`<div class="habs"><small>Inscrits sur le site : ${sig.length}${abs.length||p.ver?` · absents : ${abs.length}`:''}</small>${abs.length?`<div>${abs.map(a=>`<span>${e(a.n)}</span>`).join('')}</div>`:sig.length&&!p.ver?'<div class="note">Présences pas encore vérifiées.</div>':'<div class="note">Tous les inscrits ont participé.</div>'}</div>`:''}
 </article>`}
function openForm(id,pre){if(lvl()<1)return;edit=id;const x=id?H[id]:{ev:'fonderie',leg:'1',date:new Date().toISOString().slice(0,10),res:'',us:{},op:{},...(pre||{})};const p=id?(P[id]||{}):{};
 let d=$('hDlg');if(!d){d=document.createElement('dialog');d.id='hDlg';document.body.appendChild(d)}
 const v=(o,k)=>e(o&&o[k]!=null?o[k]:'');
 d.innerHTML=`<form method="dialog" id="hForm"><h3 style="margin:0">${id?'Modifier le résultat':'Ajouter un résultat'}</h3>
 <div class="g3"><label>Bataille<select id="hEv">${Object.entries(EV).filter(([k])=>k!=='tyran'||k===x.ev).map(([k,n])=>`<option value="${k}"${k===x.ev?' selected':''}>${n}</option>`).join('')}</select></label><label>Légion<select id="hLeg"><option${x.leg==='1'?' selected':''}>1</option><option${x.leg==='2'?' selected':''}>2</option></select></label><label>Résultat (2 alliances)<select id="hRes">${Object.entries(RES).map(([k,[n]])=>`<option value="${k}"${k===(x.res||'')?' selected':''}>${k?n:'Pas encore connu'}</option>`).join('')}</select></label></div>
 <div class="g3"><label>Date<input id="hDate" type="date" value="${v(x,'date')}" required></label><label>Heure (UTC)<input id="hTime" type="time" value="${v(x,'time')}"></label><label>Notre score<input id="hUs" inputmode="numeric" value="${v(x.us,'score')}"></label></div>
 <h4 style="margin:6px 0 0">Adversaire</h4>
 <div class="g3"><label>Nom<input id="hOn" maxlength="60" value="${v(x.op,'name')}"></label><label>Tag d'alliance<input id="hOt" maxlength="8" value="${v(x.op,'tag')}"></label><label>Région<input id="hOs" inputmode="numeric" maxlength="5" value="${v(x.op,'state')}"></label></div>
 <div class="g3"><label>Leur score<input id="hOsc" inputmode="numeric" value="${v(x.op,'score')}"></label><label>Leur puissance affichée<input id="hOp" inputmode="numeric" value="${v(x.op,'power')}"></label><label>Leurs joueurs<input id="hOpl" inputmode="numeric" value="${v(x.op,'players')}"></label></div>
 <div class="g3"><label>Notre puissance affichée<input id="hUp" inputmode="numeric" value="${v(x.us,'power')}"></label><label>Nos joueurs<input id="hUpl" inputmode="numeric" value="${v(x.us,'players')}"></label><label>Leur joueur le plus fort<input id="hOb" maxlength="60" value="${v(x.op,'best')}"></label></div>
 <div class="g3"><label>Classement (3 alliances)<select id="hRank"><option value="">—</option>${[1,2,3].map(r=>`<option value="${r}"${+x.rank===r?' selected':''}>${r}${r===1?'er':'e'} sur 3</option>`).join('')}</select></label><label>2e adversaire<input id="hO2n" maxlength="60" value="${v(x.op2,'name')}"></label><label>Son tag<input id="hO2t" maxlength="8" value="${v(x.op2,'tag')}"></label></div>
 <div class="g3"><label>Sa région<input id="hO2s" inputmode="numeric" maxlength="5" value="${v(x.op2,'state')}"></label><label>Son score<input id="hO2sc" inputmode="numeric" value="${v(x.op2,'score')}"></label><span></span></div>
 <label>Notes<textarea id="hNote" rows="2" maxlength="600">${e(x.note||'')}</textarea></label>
 <fieldset class="habsf"><legend>Inscrits qui n'ont pas participé <span class="note">(officiers seulement)</span></legend><div id="hAbs"></div><label class="chk" id="hVerW"><input type="checkbox" id="hVer"${p.ver||(p.abs||[]).length?' checked':''}> J'ai vérifié qui est venu</label></fieldset>
 <div class="drow"><button type="button" class="ghost del" id="hDel"${id?'':' hidden'}>Supprimer</button><span class="note" id="hMsg"></span><button type="button" class="ghost" id="hCancel">Annuler</button><button type="submit" class="primary">Enregistrer</button></div></form>`;
 const absSet=new Set((p.abs||[]).map(a=>a.id));
 const fill=()=>{const ev=$('hEv').value,L=$('hLeg').value;let S=id&&p.signed&&ev===x.ev&&L===x.leg?p.signed:signedFor(ev,L);if(S!==p.signed)$('hVer').checked=false;
  $('hAbs').innerHTML=S.length?`<p class="note" style="margin:0 0 6px">Coche ceux qui étaient inscrits mais ne sont pas venus.</p><div class="habsl">${S.map(s=>`<label class="chk"><input type="checkbox" value="${e(s.id)}" data-n="${e(s.n)}"${absSet.has(s.id)?' checked':''}> ${e(s.n)}${s.sub?' <small>(remplaçant)</small>':''}</label>`).join('')}</div>`:'<p class="note" style="margin:0">Personne n\'est inscrit au QG pour cette bataille.</p>';
  $('hAbs').dataset.signed=JSON.stringify(S.map(s=>({id:s.id,n:s.n,...(s.sub?{sub:1}:{})})));$('hVerW').hidden=!S.length};
 $('hAbs').addEventListener('change',ev=>{if(ev.target.checked)$('hVer').checked=true});
 fill();$('hEv').addEventListener('change',fill);$('hLeg').addEventListener('change',fill);
 $('hCancel').addEventListener('click',()=>d.close());
 $('hDel').addEventListener('click',async()=>{if(!confirm('Supprimer ce résultat de l\'historique ?'))return;const FB=window.__FB;try{await FB.F.setDoc(FB.F.doc(FB.fs,'hist/'+id),{_del:true,_t:Date.now()});await FB.F.setDoc(FB.F.doc(FB.fs,'histp/'+id),{_del:true,_t:Date.now()});d.close()}catch{$('hMsg').textContent='Échec de la suppression.'}});
 $('hForm').addEventListener('submit',async ev=>{ev.preventDefault();const FB=window.__FB;const n=k=>{const s=String($(k).value).replace(/[\s\u202f.]/g,'').replace(',','.');return s===''?'':+s};
  const E=$('hEv').value,L=$('hLeg').value,date=$('hDate').value;const nid=id||[E,date,'L'+L,Date.now().toString(36)].join('_');
  const doc={id:nid,ev:E,leg:L,date,time:$('hTime').value,res:$('hRes').value,us:{score:n('hUs'),power:n('hUp'),players:n('hUpl')},op:{name:$('hOn').value.trim(),tag:$('hOt').value.trim(),state:$('hOs').value.trim(),score:n('hOsc'),power:n('hOp'),players:n('hOpl'),best:$('hOb').value.trim()},note:$('hNote').value.trim(),rank:$('hRank').value?+$('hRank').value:'',of:$('hRank').value?3:'',op2:{name:$('hO2n').value.trim(),tag:$('hO2t').value.trim(),state:$('hO2s').value.trim(),score:n('hO2sc')},_t:Date.now()};
  // fiche automatique sans résultat : elle le reste, pour que la mise à jour du QG puisse encore ajouter le résultat du jeu
  if(x.auto&&!doc.res&&!doc.rank)doc.auto=x.auto;
  const abs=[...$('hAbs').querySelectorAll('input:checked')].map(i=>({id:i.value,n:i.dataset.n}));let signed=[];try{signed=JSON.parse($('hAbs').dataset.signed||'[]')}catch{}
  try{await FB.F.setDoc(FB.F.doc(FB.fs,'hist/'+nid),doc);await FB.F.setDoc(FB.F.doc(FB.fs,'histp/'+nid),{id:nid,signed,abs,ver:signed.length&&($('hVer').checked||abs.length)?1:0,_t:Date.now()});
   // la carte du match (Fonderie) reprend l'adversaire et le score du résultat
   if(E==='fonderie'&&doc.op.name)try{await FB.F.setDoc(FB.F.doc(FB.fs,'fplan/leg'+L),{opp:(doc.op.tag?'['+doc.op.tag+'] ':'')+doc.op.name,oppTag:doc.op.tag,oppSt:doc.op.state,res:doc.res,game:{us:doc.us.score||'',op:doc.op.score||'',usN:doc.us.players||'',opN:doc.op.players||''},_t:Date.now()},{merge:true})}catch{}
   const by=FB.who?'o_'+FB.who.oid:'';if(by)try{const t=Date.now(),lid=t+'_'+Math.random().toString(36).slice(2,7);await FB.F.setDoc(FB.F.doc(FB.fs,'log/'+lid),{id:lid,t,by,col:'hist',doc:nid,op:'set',txt:(EV[E]+' '+dfmt(date)+' : '+((rk(doc)||RES[doc.res])[0])+(abs.length?' · '+abs.length+' absent'+(abs.length>1?'s':''):'')).slice(0,140)})}catch{}
   d.close()}catch(err){$('hMsg').textContent="Échec de l'enregistrement."}});
 d.showModal()}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-hed]');if(b)openForm(b.dataset.hed);
 const a=ev.target.closest('[data-harc]');if(a){const L=a.dataset.harc,pl=(Q().fplan||{})['leg'+L]||{},G=pl.game||{};const t=(pl.time||'').match(/(\d{1,2})\/(\d{1,2})\s+(\d{1,2})h(\d{2})/);const y=new Date().getUTCFullYear();
  const pre={ev:'fonderie',leg:L,date:t?`${y}-${t[2].padStart(2,'0')}-${t[1].padStart(2,'0')}`:new Date().toISOString().slice(0,10),time:t?`${t[3].padStart(2,'0')}:${t[4]}`:'',us:{power:G.us||'',players:G.usN||''},op:{name:pl.opp&&pl.opp!=='???'?pl.opp:'',power:G.op||'',players:G.opN||''}};
  window.histShow&&histShow();setTimeout(()=>openForm(null,pre),50)}});
window.histShow=()=>{const b=document.querySelector('#bTabs [data-bv="hist"]');if(b)b.click()};
window.histRender=()=>{start();render()};
window.histData=()=>{start();return H};
})();
