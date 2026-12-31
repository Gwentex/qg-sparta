// Qui utilise le QG (page Admin, visible de l'Admin seul : pas de l'Aide admin, ni du Chef d'alliance, ni des R4).
// Rapproche la liste des membres de trois choses déjà enregistrées : demandes d'accès (acces), visites (connex, lisible par owner() seulement)
// et résumé des espaces (esprep : pseudo, date, rubriques complètes). Le contenu d'un espace n'est jamais lu : il reste visible par son joueur seul.
(async()=>{
const FB=window.__FB;if(!FB)return;await FB.ready;
const {F,fs}=FB,$=id=>document.getElementById(id),moi=()=>!!FB.who&&FB.who.role==='chef';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const J=864e5,MAX=1000,DEBUT=Date.UTC(2026,11,31,6,49);// début de l'historique des visites
const no=s=>String(s||'').normalize('NFKC').trim().toLowerCase();
const date=t=>new Date(t).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'UTC'})+' UTC';
const RUB=[['profil','Profil'],['heros','Héros'],['equip','Équipement'],['anim','Animaux'],['exper','Experts']];
const FL=[['','Tous les membres'],['vu','Venus au QG'],['non','Accès validé, pas encore vus'],['sans','Sans accès au QG'],['esp','Avec un espace'],['pasesp','Venus, sans espace']];
let pan=null,L=[],depuis=DEBUT,tour=0;
// Le panneau n'est créé dans la page que pour l'Admin
function cree(){pan=document.createElement('div');pan.className='panel';pan.id='suPanel';pan.style.marginTop='18px';
 pan.innerHTML=`<div class="logbar"><h3 style="margin:0">Qui utilise le QG</h3><div class="tools" style="display:flex;flex-wrap:wrap;gap:8px;min-width:0"><select id="suF" style="width:auto;flex:1 1 170px" aria-label="Filtrer">${FL.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select><input id="suQ" type="search" placeholder="Chercher un pseudo" aria-label="Chercher un pseudo" style="width:auto;flex:1 1 150px"><button type="button" class="ghost" id="suR">Actualiser</button></div></div>
 <p class="note">Visible par toi seul. Tu vois si un joueur vient et s'il remplit son espace, jamais ce qu'il y a mis.</p><div id="suBox"></div>`;
 $('cxPanel').before(pan);$('suR').addEventListener('click',lire);$('suQ').addEventListener('input',dessine);$('suF').addEventListener('change',dessine)}
async function lire(){const n=++tour;$('suBox').innerHTML='<p class="note">Lecture…</p>';
 const tout=async q=>(await F.getDocs(q)).docs.map(d=>({...d.data(),_i:d.id}));
 try{let M=[];for(let i=0;i<40&&!M.length;i++){try{M=window.__QG.members.filter(m=>!m._del&&!m.left)}catch{}if(!M.length)await new Promise(r=>setTimeout(r,250))}
  const [acc,rep,cx]=await Promise.all([tout(F.collection(fs,'acces')),tout(F.collection(fs,'esprep')),tout(F.query(F.collection(fs,'connex'),F.where('s','>',Date.now()-30*J),F.orderBy('s','desc'),F.limit(MAX)))]);
  if(n!==tour||!pan)return;
  depuis=cx.length>=MAX?cx[cx.length-1].s:Math.max(DEBUT,Date.now()-30*J);
  const P=M.map(m=>({nom:m.name,m,vis:0,at:0,acc:null,esp:null})),parNom=new Map(P.map(p=>[no(p.nom),p])),parId=new Map(P.filter(p=>p.m.pid).map(p=>[String(p.m.pid),p])),parUid=new Map();
  // Un joueur hors de la liste des membres (pseudo différent, parti) garde sa propre ligne
  const trouve=(nom,id)=>{let p=parNom.get(no(nom))||(id&&parId.get(String(id)));if(!p){p={nom,m:null,vis:0,at:0,acc:null,esp:null};parNom.set(no(nom),p);P.push(p)}return p};
  for(const a of acc){if(!a.name||a.st!=='ok'&&!parNom.has(no(a.name)))continue;const p=trouve(a.name,a.mid);if(p.acc!=='ok')p.acc=a.st;parUid.set(a._i,p)}
  for(const c of cx){const p=c.o?trouve(c.o):parUid.get(c.uid)||(c.n&&c.st==='ok'?trouve(c.n):null);if(!p)continue;if(c.o)p.acc='ok';p.vis++;p.at=Math.max(p.at,c.at||c.s)}
  for(const r of rep){const p=parUid.get(r._i)||(r.name?trouve(r.name):null);if(p&&(!p.esp||r.at>p.esp.at))p.esp=r}
  L=P.sort((a,b)=>b.at-a.at||(b.acc==='ok')-(a.acc==='ok')||String(a.nom).localeCompare(String(b.nom)));dessine()}
 catch(x){console.warn('suivi',x);if(n===tour&&pan)$('suBox').innerHTML='<p class="note">Lecture impossible pour le moment.</p>'}}
function dessine(){if(!pan)return;const t=no($('suQ').value),f=$('suF').value,now=Date.now(),B=L.filter(p=>p.m),nb=g=>B.filter(g).length;
 const ok={'':()=>1,vu:p=>p.vis,non:p=>p.acc==='ok'&&!p.vis,sans:p=>p.acc!=='ok',esp:p=>p.esp,pasesp:p=>p.vis&&!p.esp}[f];
 const R=L.filter(p=>ok(p)&&(!t||no(p.nom).includes(t))),st=(n,l)=>`<div class="stat"><div class="n">${n}</div><div class="l">${l}</div></div>`;
 const vis=p=>p.vis?`<b>${date(p.at)}</b><br><span class="note">${p.vis} visite${p.vis>1?'s':''}</span>`:p.acc==='ok'?'Pas encore vu':p.acc==='attente'?'Accès en attente':p.acc==='non'?'Accès refusé ou retiré':"N'a pas demandé l'accès";
 const esp=p=>{if(!p.esp)return 'Pas créé';const r=RUB.filter(([k])=>p.esp.ev&&p.esp.ev[k]).map(([,l])=>l);return `Mis à jour le ${date(p.esp.at)}<br><span class="note">${r.length?'Complet : '+r.join(', '):'Commencé, rien de complet'}</span>`};
 $('suBox').innerHTML=`<div class="stats" style="margin:0 0 12px">${st(B.length,'Membres')}${st(nb(p=>p.acc==='ok'),'Accès validé')}${st(nb(p=>p.at>now-7*J),'Venus en 7 jours')}${st(nb(p=>p.esp),'Espace créé')}</div>
 <p class="note" style="margin:0 0 10px">Visites comptées depuis le ${date(depuis)}.${depuis===DEBUT?' Avant, le QG ne les enregistrait pas.':''}</p>`
 +(R.length?'<div class="scroll"><table class="livet"><thead><tr><th>Joueur</th><th>Dernière visite</th><th>Mon Espace</th></tr></thead><tbody>'+R.map(p=>`<tr><td><b translate="no">${e(p.nom)}</b>${p.m?'':'<br><span class="note">Pseudo absent de la liste des membres</span>'}</td><td>${vis(p)}</td><td>${esp(p)}</td></tr>`).join('')+'</tbody></table></div>':'<p class="empty">Personne dans cette liste.</p>')}
let lu=false;
function voir(){if(!moi()){if(pan){pan.remove();pan=null;L=[];lu=false}return}if(!pan)cree();if(location.hash==='#admin'&&!lu){lu=true;lire()}}
voir();addEventListener('hashchange',voir);
})();
