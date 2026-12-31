// Mon Espace Sparta : stats du joueur relevées chaque jour par .github/stats.mjs (collection espinfo), pour lui éviter de tout taper.
// Le joueur ne lit que les siennes, une fois son ID confirmé par un officier (espids/<uid>). Rien n'est enregistré sans qu'il touche le bouton.
// Une valeur déjà donnée par le joueur n'est jamais baissée : le relevé ne montre que ses 5 héros d'arène, et parfois avec retard.
window.ESPREL=(()=>{
const DB=window.ESPDB,HE=window.ESPHER,EQ=window.ESPEQU,Q=window.QG_EQ,W=window.WOS_HEROS;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const R=()=>DB.st&&DB.st.info||null;
const four=h=>{h=+h;return !h?null:h>30?'FC'+Math.min(10,Math.ceil((h-30)/5)):String(h)};
const HGEN=n=>W.liste.find(h=>h.n===n);
const big=v=>v>=1e6?(v/1e6).toLocaleString('fr-FR',{maximumFractionDigits:1})+' M':v.toLocaleString('fr-FR');
// Valeurs du profil données par le relevé
function profil(){const r=R();if(!r)return{};const p={},f=four(r.hq),t=Math.max(0,...(r.t||[]).map(x=>+x[1]||0));
 if(/^\d{6,12}$/.test(r.gid||''))p.pid=r.gid;if(f)p.fc=f;if(r.p)p.pw=Math.round(r.p/1e5)/10;if(t>=1&&t<=12)p.trp='T'+t;if(r.gen)p.gen=r.gen;return p}
const FCN=v=>/^FC/.test(v)?30+ +v.slice(2):+v;
const pas=s=>{const m=/^(\d)\D*(?:Tier (\d))?/.exec(String(s??''));return m?Math.min(30,+m[1]*6+(+m[2]||0)):null};
const plus=(a,b)=>b!==null&&b!==undefined&&(a===null||a===undefined||b>a);
const QU={legendary:3,mythic:2},SL=['Helmet','Gloves','Armor','Boots'],CG=['Helmet','Charm','Chest','Legs','Accessory','Weapon'];
// Le relevé ne voit que ce que portent les 5 héros d'arène ce jour-là. Une pièce épique ou moins y est souvent posée en attendant : elle n'est pas reprise.
// Une pièce légendaire est notée 100 de plus dans le relevé (+99 dans le jeu = 199)
const piece=g=>{const q=QU[g[3]]||null;return q?{q,a:Math.min(100,q===3?Math.max(0,g[1]-100):g[1]),f:g[2]}:null};
const note=x=>x?x.q*1000+(x.a||0)+(x.f||0)/100:-1;
const gem=j=>{j=+j;const n=j>=1000?Math.floor(j%1000/10):j%100;return n>=1&&n<=Q.CHARM.length?n:null};
// Ce que le relevé apporte de nouveau : [libellé, combien, action]
function nouveau(){const r=R();if(!r||!DB.st.data)return[];const N=[],p=DB.st.data.prof||{},s=k=>r.s&&r.s[k]&&+r.s[k][0]||0;
 const P=Object.entries(profil()).filter(([k,v])=>p[k]===undefined||p[k]===''||(k==='fc'?FCN(v)>FCN(p[k]):k==='trp'?+v.slice(1)>+p[k].slice(1):k==='gen'?v>p[k]:k==='pid'?v!==p[k]:k==='pw'&&v!==p[k]&&(v>p[k]||Date.parse(r.at||0)>DB.st.data.at)));
 if(P.length)N.push(['Profil',P.length,()=>P.forEach(([k,v])=>DB.put('prof',k,v))]);
 const H=[];for(const [n,niv,st,ar,x] of r.h||[]){const h=HGEN(n);if(!h)continue;const d=HE.get(h),z=pas(st),sk=(x&&x.s||[]).map(Number);let c=!d.o;d.o=true;
  if(niv>=1&&niv<=W.nMax&&plus(d.niv,+niv)){d.niv=+niv;c=true}if(plus(d.pas,z)){d.pas=z;c=true}if(h.r==='m'&&ar<=W.eqMax&&plus(d.arme,+ar)){d.arme=+ar;c=true}
  // Le relevé donne les compétences d'exploration : ce sont ses héros de défense d'arène
  if(sk.length===d.e.length)sk.forEach((v,i)=>{if(v>=0&&v<=5&&plus(d.e[i],v)){d.e[i]=v;c=true}});if(c)H.push([h,d])}
 if(H.length)N.push(["Héros de ta défense d'arène",H.length,()=>H.forEach(([h,d])=>HE.set(h,d))]);
 const G=[];for(const [t,c] of [['i',1],['l',2],['t',3]]){const S=(r.h||[]).map(h=>(h[4]&&h[4].g||[]).filter(g=>+g[5]===c)).filter(g=>g.length).map(g=>SL.map(k=>{const y=g.find(z=>z[0]===k);return y?piece(y):null})).sort((a,b)=>b.reduce((n,x)=>n+note(x),0)-a.reduce((n,x)=>n+note(x),0))[0];
  if(S)S.forEach((x,j)=>{if(x&&note(x)>note(EQ.hero(t,j).q===null?null:EQ.hero(t,j)))G.push([t,j,x])})}
 if(G.length)N.push(['Équipement des héros',G.length,()=>G.forEach(([t,j,x])=>EQ.putH(t,j,x))]);
 // Équipement du chef : visible seulement si le joueur ne le cache pas. Une puissance totale au maximum suffit à tout connaître
 const nG=Q.GEAR.length,nT=Q.CHARM.length,maxG=s('chief_gear_power')===6*Q.GEAR[nG-1][5],maxT=s('chief_charm_power')===18*Q.CHARM[nT-1][4],C=[];let nb=0;
 CG.forEach((sl,i)=>{const y=(r.gh?[]:r.g||[]).find(g=>g[2]&&g[2].sl===sl),d=EQ.chef(i),l=maxG?nG:y&&+y[2].l>=15&&+y[2].l<=nG?+y[2].l:null;let c=false;
  if(plus(d.g,l)){d.g=l;c=true;nb++}const j=maxT?[nT,nT,nT]:y?(y[2].j||[]).map(gem):[];
  if(j.length===3&&!j.includes(null)&&j.reduce((a,b)=>a+b,0)>d.t.reduce((a,b)=>a+(b||0),0)){d.t=j;c=true;nb+=3}if(c)C.push([i,d])});
 if(C.length)N.push(['Équipement du chef et talismans',nb,()=>C.forEach(([i,d])=>EQ.putC(i,d))]);
 return N}
const SP=[['troop_power','Puissance des troupes'],['hero_power','Puissance des héros'],['hero_gear_power','Équipement des héros'],['chief_gear_power','Équipement du chef'],['chief_charm_power','Talismans du chef'],['pet_power','Puissance des animaux'],['expert_power','Puissance des experts'],['research_power','Puissance de la recherche']];
function html(day){const r=R();
 if(!r)return DB.st.gid?`<div class="card esr"><h3>Tes stats relevées</h3><p class="note" style="margin:6px 0 0">Le QG n'a pas encore de relevé pour ton compte. Il est refait chaque jour.</p></div>`:`<div class="card esr"><h3>Moins de saisie pour toi</h3><p class="note" style="margin:6px 0 0">Le QG relève chaque jour des stats sur ton compte : Fourneau, puissance, troupes et héros de ta défense d'arène. Demande à un officier de confirmer ton ID dans son espace, et tu pourras les reprendre ici.</p></div>`;
 const N=nouveau(),S=SP.filter(([k])=>r.s&&r.s[k]);
 return `<div class="card esr"><h3>Tes stats relevées</h3><p class="note" style="margin:6px 0 12px"><span>Relevé du</span> <span translate="no">${e(day(Date.parse(r.at||r.sat)||r.le))}</span></p>
 ${N.length?`<div class="ehi"><p>Le relevé peut remplir ton espace. Vérifie ensuite, et complète le reste.</p><button type="button" class="primary" id="erOk">Reprendre ces informations</button></div><div class="pcsum">${N.map(([l,n])=>`<div class="r"><span>${l}</span><b translate="no">+${n}</b></div>`).join('')}</div>`:'<p class="note">Ton espace contient déjà tout ce que le relevé donne.</p>'}
 <details class="esd"><summary>Détail de ta puissance</summary><div class="pcsum">${S.map(([k,l])=>`<div class="r"><span>${l}</span><b translate="no">${e(big(+r.s[k][0]))}</b></div>`).join('')}</div></details>
 <p class="note">${r.gh?'Ton équipement du chef est caché dans le jeu, le relevé ne le voit pas. ':''}Aucune source ne donne tes autres héros, ni le niveau de chaque animal et de chaque expert : le jeu ne les montre qu'à toi.</p></div>`}
// Renvoie ce qui a été repris, pour le montrer au joueur : [[libellé, combien]]
const reprendre=()=>{const N=nouveau();N.forEach(x=>x[2]());return N.map(([l,n])=>[l,n])};
// Haut de l'onglet « Mettre à jour mon compte via le jeu » : les infos publiques en un seul bouton, sans IA. fait = ce que le bouton vient de reprendre
function maj(day,fait){const r=R(),liste=(N,s)=>N.length?`<div class="pcsum">${N.map(([l,n])=>`<div class="r"><span>${l}</span><b translate="no">${s}${n}</b></div>`).join('')}</div>`:'',N=r?nouveau():[];
 const titre='<h3>Tes infos publiques</h3><p class="note" style="margin:6px 0 12px">Fourneau, puissance, troupes et héros de ta défense d\'arène. Le QG les reprend pour toi, sans IA. Une valeur que tu as déjà donnée n\'est jamais baissée, sauf ta puissance.</p>';
 const etat=fait&&fait.length?`<p><b>Voici ce que le QG a repris :</b></p>${liste(fait,'+')}<p class="note" role="status" data-ehm>${e(DB.etat)}</p>`
  :!r?`<p role="status">${DB.st.gid?"Le QG n'a pas encore de relevé pour ton compte. Il est refait chaque jour.":'Un officier doit d\'abord confirmer ton ID de joueur. Demande-le-lui, puis reviens ici.'}</p>`
  :N.length?liste(N,'+'):'<p role="status">Ton espace contient déjà tout ce que le relevé donne.</p>';
 return `<div class="card esr">${titre}${etat}<p class="esq"><button type="button" class="${N.length?'primary':'ghost'}" id="erMaj">${N.length?'Mettre à jour mes infos':'Vérifier à nouveau'}</button></p><p class="note" id="esMsg" role="status"></p>${r?`<p class="note"><span>Relevé du</span> <span translate="no">${e(day(Date.parse(r.at||r.sat)||r.le))}</span></p>`:''}</div>`}
return{html,maj,profil,reprendre,nouveau,get info(){return R()}}})();
