// Mon Espace Sparta, onglet « Mise à jour via le jeu » : le joueur donne un texte à sa propre IA, puis colle ici la réponse (JSON).
// Le QG n'appelle aucune IA et n'envoie rien ailleurs. La réponse est contrôlée valeur par valeur, montrée au joueur, puis enregistrée dans son seul espace.
// Le texte collé n'est pas sûr : il n'est jamais mis dans la page sans e(), et seules les valeurs connues du QG sont gardées.
window.ESPIMP=(()=>{
const DB=window.ESPDB,HE=window.ESPHER,EQ=window.ESPEQU,AN=window.ESPANI,EX=window.ESPEXP,CA=window.ESPCAL,Q=window.QG_EQ,W=window.WOS_HEROS,P=window.WOS_ANIMAUX,X=EXPERTS,$=id=>document.getElementById(id),box=$('espBox');
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SEC=[['heros','Mes héros'],['equ','Mon équipement'],['ani','Mes animaux'],['exp','Mes experts'],['res','Mes réserves']],MAX=300000;
let sec='',mode=matchMedia('(pointer:coarse)').matches?'cap':'pc',brut='',lu=null,dit='';

// ----- le texte à donner à l'IA -----
const noms=l=>l.join(', ');
// Réserves : clé du QG (espace-calcul.js) et nom donné à l'IA
const RN={cri:'cristaux_de_feu',raf:'cristaux_de_feu_raffines',via:'viande_millions',boi:'bois_millions',cha:'charbon_millions',fer:'fer_millions',vco:'vitesse_construction_pourcent',aco:'accelerateurs_construction_jours',ven:'vitesse_entrainement_pourcent',aen:'accelerateurs_entrainement_jours',all:'alliage_trempe',sol:'solution_de_polissage',pla:'plans_de_conception',amb:'ambre_lunaire',gui:'guides_de_talisman',pta:'plans_de_talisman',sec:'secrets_de_talisman',ess:'pierres_d_essence',nou:'nourriture_animaux',mdr:'manuels_de_dressage',pot:'potions_energisantes',ser:'serums_de_renforcement',liv:'livres_de_savoir',vip:'niveau_vip'};
const FORME={
heros:()=>`"heros": [{"nom": "Jessie", "niveau": 80, "etoiles": 4, "sixiemes": 3, "arme": 5}]
  Écran : Héros, puis chaque héros. « etoiles » = étoiles pleines (0 à 5). « sixiemes » = parts remplies de l'étoile suivante (0 à 5). « arme » = niveau de l'arme exclusive (0 à ${W.eqMax}, 0 si elle n'est pas obtenue, null si le héros n'en a pas). Mets seulement les héros possédés.
  Noms possibles : ${noms(W.liste.map(h=>h.n))}.`,
equ:()=>`"chef": [{"piece": "Chapeau", "niveau": "Légendaire P2 ★1", "talismans": [11, 11, 10]}]
  Écran : mon profil de chef, puis chaque pièce d'équipement. Pièces : ${noms(Q.PIECES)}. « niveau » = couleur (Vert, Bleu, Violet, Or ou Légendaire), puis P et son numéro s'il y en a un, puis ★ et le nombre d'étoiles (0 à 3). « talismans » = niveaux des 3 talismans de la pièce.
"equipement_heros": [{"troupes": "Infanterie", "piece": "Casque", "qualite": "Mythique", "amelioration": 60, "forge": 5}]
  Écran : Héros, un héros, onglet Équipement. Donne le meilleur ensemble pour chaque type : ${noms(Object.values(EQ.TN))}. Pièces : ${noms(EQ.HP)}. Qualités : Épique, Mythique, Légendaire. « amelioration » = le nombre après le + (0 à 100). « forge » = Maîtrise de la Forge (0 à 20).`,
ani:()=>`"animaux": [{"nom": "Loup Arctique", "niveau": 60, "affinage": "Rare"}]
  Écran : les animaux, puis chaque animal, onglets Stats et Affiner. « niveau » = 0 si l'animal n'est pas débloqué. « affinage » = la qualité la plus basse de ses 6 stats. Couleurs du jeu : gris = Commun, vert = Peu commun, bleu = Rare, violet = Épique, orange = Mythique.
  Noms possibles : ${noms(P.map(a=>a.n))}.`,
exp:()=>`"experts": [{"nom": "Cyrille", "debloque": true, "relation": 70, "competences": [10, 5, 5, 8]}]
  Écran : le bâtiment des experts, puis chaque expert, onglets Stats et Compétences. « relation » = le niveau de relation (0 à 100). « competences » = les 4 niveaux de gauche à droite, 0 pour une compétence avec un cadenas.
  Noms possibles : ${noms(X.map(x=>x.n))}.`,
res:()=>`"reserves": {${Object.values(RN).map(n=>`"${n}": null`).join(', ')}}
  Écrans : Sac, puis le bouton avec un graphique en haut à droite, onglets Ressource et Accélérateur (prends « Ressources Totales », et le total des accélérateurs en jours, arrondi). Sac, onglets Ressource et Autre pour les objets. Profil du chef, puis la loupe à côté de la puissance, rubriques Militaire et Expansion pour les bonus de vitesse.
  Écris les nombres sans unité ni espace. Viande, bois, charbon et fer sont en millions : 4,16B dans le jeu s'écrit 4160, et 688,55M s'écrit 688.55. Les cristaux de feu s'appellent aussi Cristaux Ardents.`};
const PC=`Tu peux contrôler cet ordinateur. Le jeu Whiteout Survival est ouvert dessus, sur mon propre compte. Parcours ses écrans et lis les informations demandées plus bas.

Règles, sans exception :
- Tu regardes seulement. Tu peux ouvrir un écran, changer d'onglet, passer au suivant, faire défiler et revenir en arrière. Rien d'autre.
- Ne touche jamais un bouton qui dépense, améliore, équipe, affine, recrute, récupère une récompense, achète, attaque ou envoie un message. Exemples : Améliorer, Affiner, Auto, Utiliser, Équipement rapide, Tout déséquiper, Recruter, Récupérer.
- Fais une capture avant chaque clic. Si un bouton n'est pas clair, ou si une fenêtre demande une confirmation, ne valide pas : ferme-la ou demande-moi.
- N'ouvre pas la liste des membres de l'alliance, le chat ni la boutique.`;
const CAP=`Je t'envoie des captures d'écran ou une vidéo de mon compte sur le jeu Whiteout Survival. Lis les informations demandées plus bas. Si je t'envoie plusieurs messages, attends que j'écrive « fini » avant de répondre.`;
const texte=()=>`${mode==='pc'?PC:CAP}

Ce que je veux, dans cette forme exacte :
${SEC.filter(([k])=>!sec||k===sec).map(([k])=>FORME[k]()).join('\n')}

Pour la réponse :
- Lis seulement ce que tu vois. N'invente rien et ne déduis rien. Si une valeur n'est pas visible ou pas sûre, écris null.
- Les valeurs des exemples ne sont pas les miennes : ne les recopie pas.
- Écris les noms comme dans mes listes, même si mon jeu est dans une autre langue.
- Réponds avec un seul bloc de code JSON, qui commence par { et finit par }, sans commentaire dedans. N'y mets ni mon pseudo, ni mon ID.`;

// ----- lecture de la réponse -----
const no=s=>String(s??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/œ/gi,'oe').toLowerCase().replace(/[^a-z0-9]/g,'');
// Même nom dans une autre langue du site (le jeu du joueur peut être en anglais ou en allemand)
const memes=n=>{const t=typeof I18N!=='undefined'&&I18N[n];return[n,...(t||[])].map(no)};
const trouve=(l,f,v)=>{const s=no(v);return s?l.find(x=>f(x).includes(s)):undefined};
const int=(v,a,b)=>{if(typeof v==='string'&&/^\s*\+?\d+\s*$/.test(v))v=+v;return Number.isInteger(v)&&v>=a&&v<=b?v:undefined};
const vide=v=>v===null||v===undefined||v==='';
function json(t){t=t.replace(/[\u201c\u201d]/g,'"').replace(/\u00a0/g,' ');const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a<0||b<a)return null;let s=t.slice(a,b+1);
 for(const f of [x=>x,x=>x.replace(/,\s*([}\]])/g,'$1')])try{const o=JSON.parse(f(s));if(o&&typeof o==='object')return o}catch{}return null}
const ALIAS={agnes:['agnes'],valerie:['valeria','valerie'],cyrille:['cyrille','cyril']};
const QUAL={epique:1,epic:1,episch:1,mythique:2,mythic:2,mythisch:2,legendaire:3,legendary:3,legendar:3};
const GEARN=Q.GEAR.map(g=>no(g[0].replace('★','s')));
// Renvoie {ch:[changements], ko:[lignes ignorées]}. Un changement : {s, n, d:[[libellé, avant, après, plus bas ?]], f()}
function analyse(o){const ch=[],ko=[],L=k=>Array.isArray(o[k])?o[k].filter(x=>x&&typeof x==='object').slice(0,200):[],vus=new Set();
 const bad=(n,c,v)=>{ko.push([String(n??'?').slice(0,40),c,v===undefined?'':String(typeof v==='object'?JSON.stringify(v):v).slice(0,40)])};
 const une=k=>vus.has(k)?false:!!vus.add(k);
 // Lit une valeur : ignore le vide, signale ce qui est hors limites, note la différence
 const val=(d,n,lab,av,brutV,a,b,set,aff=x=>x)=>{if(vide(brutV))return;const v=int(brutV,a,b);if(v===undefined)return bad(n,lab,brutV);if(v===av)return;d.push([lab,vide(av)?null:aff(av),aff(v),!vide(av)&&v<av]);set(v)};
 const add=(s,n,d,f)=>{if(d.length)ch.push({s,n,d,f})};
 for(const r of L('heros')){const h=trouve(W.liste,h=>[no(h.id),no(h.n)],r.nom);if(!h){bad(r.nom,'Nom inconnu');continue}if(!une('h'+h.id))continue;
  const g=HE.get(h),d=[];if(!g.o){g.o=true;d.push(['Possédé',null,'✓',false])}
  val(d,h.n,'Niveau',g.niv,r.niveau,1,W.nMax,v=>g.niv=v);
  if(!vide(r.etoiles)){const E=int(r.etoiles,0,5),S=vide(r.sixiemes)?0:int(r.sixiemes,0,5);if(E===undefined||S===undefined)bad(h.n,'Étoiles',r.etoiles);else val(d,h.n,'Étoiles',g.pas,Math.min(30,E*6+S),0,30,v=>g.pas=v,p=>p%6?`${Math.floor(p/6)}★ ${p%6}/6`:`${p/6}★`)}
  if(h.r==='m')val(d,h.n,'Arme exclusive',g.arme,r.arme,0,W.eqMax,v=>g.arme=v);
  for(const [k,c,lab] of [['e','exploration','Exploration'],['x','expedition','Expédition']])if(Array.isArray(r[c])&&r[c].length===g[k].length)r[c].forEach((v,i)=>val(d,h.n,lab+' '+(i+1),g[k][i],v,0,5,z=>g[k][i]=z));
  add('heros',h.n,d,()=>HE.set(h,g))}
 for(const r of L('chef')){const p=trouve(Q.PIECES,memes,r.piece);if(!p){bad(r.piece,'Nom inconnu');continue}const i=Q.PIECES.indexOf(p);if(!une('c'+i))continue;
  const g=EQ.chef(i),d=[];if(!vide(r.niveau)){const n=GEARN.indexOf(no(String(r.niveau).replace(/★\s*|\*\s*/,'s')));if(n<0)bad(p,'Niveau',r.niveau);else val(d,p,'Niveau',g.g,n+1,1,Q.GEAR.length,v=>g.g=v,v=>v?Q.GEAR[v-1][0]:'0')}
  if(Array.isArray(r.talismans))r.talismans.slice(0,3).forEach((v,k)=>val(d,p,'Talisman '+(k+1),g.t[k],v,0,Q.CHARM.length,z=>g.t[k]=z));
  add('equ',p,d,()=>EQ.putC(i,g))}
 for(const r of L('equipement_heros')){const t=trouve(Object.keys(EQ.TN),k=>memes(EQ.TN[k]),r.troupes),j=EQ.HP.findIndex(x=>memes(x).includes(no(r.piece)));if(!t||j<0){bad([r.troupes,r.piece].filter(Boolean).join(' '),'Nom inconnu');continue}if(!une('g'+t+j))continue;
  const g=EQ.hero(t,j),n=EQ.TN[t]+' : '+EQ.HP[j],d=[],q=vide(r.qualite)?null:QUAL[no(r.qualite)];if(q===undefined)bad(n,'Qualité',r.qualite);
  // Une meilleure qualité repart de zéro : une amélioration plus petite n'est alors pas une baisse
  const neuf=q&&g.q!==null&&q>g.q;if(q)val(d,n,'Qualité',g.q,q,1,3,v=>g.q=v,v=>EQ.HQ[v]);if(neuf)g.a=g.f=null;
  if(g.q){val(d,n,'Amélioration',g.a,r.amelioration,0,100,v=>g.a=v);val(d,n,'Forge',g.f,r.forge,0,20,v=>g.f=v)}
  add('equ',n,d,()=>EQ.putH(t,j,g))}
 for(const r of L('animaux')){const a=trouve(P,a=>[no(a.id),...memes(a.n)],r.nom);if(!a){bad(r.nom,'Nom inconnu');continue}if(!une('a'+a.id))continue;
  const g=AN.get(a),d=[];val(d,a.n,'Niveau',g.n,r.niveau,0,a.max,v=>g.n=v);
  if(!vide(r.affinage)&&g.n){const f=AN.AFF.findIndex(x=>memes(x).includes(no(r.affinage)));if(f<0)bad(a.n,'Affinage',r.affinage);else val(d,a.n,'Affinage',g.f,f,0,4,v=>g.f=v,v=>AN.AFF[v])}
  if(!g.n)g.f=null;add('ani',a.n,d,()=>AN.put(a,g))}
 for(const r of L('experts')){const x=trouve(X,x=>[no(x.k),no(x.n),...(ALIAS[x.k]||[])],r.nom);if(!x){bad(r.nom,'Nom inconnu');continue}if(!une('x'+x.k))continue;
  const g=EX.get(x),d=[],m=EX.max(x);
  if(r.debloque===false){if(g.o!==0)d.push(['Situation',g.o?'Débloqué':null,'Pas débloqué',g.o===1]);g.o=0;g.r=null;g.s=[null,null,null,null]}
  else{val(d,x.n,'Relation',g.r,r.relation,0,100,v=>g.r=v);if(Array.isArray(r.competences))r.competences.slice(0,4).forEach((v,i)=>val(d,x.n,x.s[i][0],g.s[i],v,0,m[i],z=>g.s[i]=z));
   if(r.debloque===true&&g.o!==1||d.length){if(g.o!==1)d.unshift(['Situation',null,'Débloqué',false]);g.o=1}}
  add('exp',x.n,d,()=>EX.put(x,g))}
 const R=o.reserves;if(R&&typeof R==='object'&&!Array.isArray(R)){const d=[],F=[];for(const [k,n] of Object.entries(RN)){let v=R[n];if(vide(v))continue;const r=CA.RES[k];if(typeof v==='string'&&/^\s*\d+([.,]\d+)?\s*%?\s*$/.test(v))v=parseFloat(v.replace(',','.'));
  if(typeof v!=='number'||!(v>=0&&v<=r.m)){bad(r.l,'Réserve',v);continue}v=Math.round(v*100)/100;const av=CA.res(k);if(av===v)continue;d.push([r.l,av===null?null:av.toLocaleString('fr-FR'),v.toLocaleString('fr-FR'),false]);F.push([k,v])}
  add('res','Mes réserves',d,()=>F.forEach(([k,v])=>CA.setRes(k,v)))}
 return{ch,ko}}

// ----- écran -----
const seg=(k,o,v)=>`<div class="subtabs">${o.map(([a,l])=>`<button type="button" data-ei="${k}" data-v="${a}" aria-pressed="${a===v}">${l}</button>`).join('')}</div>`;
const ETAPES={pc:['Ouvre le jeu sur ton ordinateur, avec Google Play Jeux par exemple, et laisse sa fenêtre visible.','Ouvre une IA qui sait contrôler l\'ordinateur et active cette option dans ses réglages : Claude (application de bureau, abonnement payant) ou ChatGPT (application de bureau, selon ton pays et ton abonnement).','Copie le texte ci-dessous et donne-le à ton IA. Reste devant l\'écran : tu peux l\'arrêter à tout moment.','Quand elle a fini, copie sa réponse et colle-la à l\'étape 2.'],
cap:['Dans le jeu, enregistre ton écran en vidéo pendant que tu passes sur chaque écran, ou fais des captures. Laisse chaque écran visible 2 secondes.','Ouvre une IA qui lit les images : Gemini, ChatGPT ou Claude. Gemini lit aussi une vidéo, jusqu\'à 5 minutes sans abonnement, et 10 fichiers par message.','Copie le texte ci-dessous, colle-le dans ton IA et ajoute ta vidéo ou tes captures.','Copie sa réponse et colle-la à l\'étape 2.']};
const aide=()=>`${mode==='cap'?'<p class="note">Sur téléphone et tablette, les IA vérifiées fin 2026 ne savent pas encore parcourir ce jeu toutes seules. La vidéo est le plus rapide.</p>':''}<ol class="eii">${ETAPES[mode].map(x=>`<li>${x}</li>`).join('')}</ol>`;
const gauche=()=>`<h3>1. Le texte pour ton IA</h3><p class="note" style="margin:6px 0 12px">Ton IA lit ton compte dans le jeu, et tu n'as presque rien à taper.</p>
 ${seg('mode',[['pc','Sur ordinateur, l\'IA lit seule'],['cap','Sur téléphone ou tablette']],mode)}${aide()}
 <label style="margin-top:14px">Ce que tu veux importer<select id="eiS"><option value="">Tout</option>${SEC.map(([k,l])=>`<option value="${k}"${k===sec?' selected':''}>${l}</option>`).join('')}</select></label>
 <label style="margin-top:12px">Texte à copier<textarea id="eiP" readonly translate="no">${e(texte())}</textarea></label>
 <p class="esq"><button type="button" class="primary" id="eiC">Copier le texte</button></p><p class="note" id="eiCm" role="status"></p>
 <p class="note">Ne donne jamais ton mot de passe ni un code de connexion à une IA. L'IA ne doit que regarder : si elle veut dépenser ou améliorer quelque chose, arrête-la. Un jeu peut interdire les outils automatiques, le choix de t'en servir t'appartient.</p>`;
const ligne=(c,i)=>{const bas=c.d.some(x=>x[3]);return `<label class="eir"><input type="checkbox" data-eic="${i}"${bas?'':' checked'}><span><b>${e(c.n)}</b>${c.d.map(([l,a,b,m])=>`<small${m?' class="eix"':''}><span>${e(l)}</span> <span>${a===null?'':`<span>${e(a)}</span> → `}<span>${e(b)}</span></span></small>`).join('')}${bas?'<small class="eix">Plus bas que ce que tu as déjà. Coche seulement si c\'est juste.</small>':''}</span></label>`};
const droite=()=>`<h3>2. La réponse de ton IA</h3><p class="note" style="margin:6px 0 12px">Colle la réponse entière. Rien n'est enregistré avant ton accord.</p><label>Réponse<textarea id="eiT" maxlength="${MAX}" placeholder='{"heros": [...]}' translate="no" spellcheck="false">${e(brut)}</textarea></label>
 <p class="esq"><button type="button" class="${lu?'ghost':'primary'}" id="eiV">Vérifier la réponse</button></p><p class="note" id="eiM" role="status">${dit}</p>
 ${lu&&lu.ch.length?`<h3 style="margin-top:20px">3. Vérifie, puis enregistre</h3>${SEC.map(([k,l])=>{const R=lu.ch.map((c,i)=>[c,i]).filter(([c])=>c.s===k);return R.length?`<h4 style="margin:16px 0 4px">${l}</h4>${R.map(([c,i])=>ligne(c,i)).join('')}`:''}).join('')}<p class="esq"><button type="button" class="primary" id="eiO">Enregistrer ce qui est coché</button></p>`:''}
 ${lu&&lu.ko.length?`<h4 style="margin:18px 0 4px">Pas repris</h4><p class="note">Le QG ne reconnaît pas ces valeurs. Tu peux les donner à la main dans l'onglet voulu.</p><ul class="exe">${lu.ko.slice(0,40).map(([n,c,v])=>`<li><span translate="no">${e(n)}</span> <span><span>${e(c)}</span>${v?` <b translate="no">${e(v)}</b>`:''}</span></li>`).join('')}</ul>`:''}`;
const html=()=>`<div class="calc"><div class="card" id="eiG">${gauche()}</div><div class="card" id="eiD">${droite()}</div></div>`;
box.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.ei){mode=b.dataset.v;$('eiG').innerHTML=gauche();box.querySelector(`[data-ei=mode][data-v=${mode}]`).focus()}
 else if(b.id==='eiC'){const t=$('eiP');let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch{}if(!ok)t.select();$('eiCm').textContent=ok?'Copié.':'Texte sélectionné : copie-le avec le menu de ton appareil.'}
 else if(b.id==='eiV'){brut=$('eiT').value.slice(0,MAX);const o=json(brut);lu=o?analyse(o):null;
  dit=!brut.trim()?'Colle d\'abord la réponse de ton IA.':!o?'Le QG ne trouve pas de bloc JSON complet. Demande à ton IA de renvoyer seulement le bloc JSON.':lu.ch.length?'':lu.ko.length?'Aucune valeur utilisable dans cette réponse.':'Rien de nouveau : ton espace contient déjà ces valeurs.';$('eiD').innerHTML=droite()}
 else if(b.id==='eiO'){const S=[...box.querySelectorAll('[data-eic]:checked')].map(x=>lu.ch[+x.dataset.eic]);if(!S.length){$('eiM').textContent='Coche au moins une ligne.';return}
  b.disabled=true;for(const c of S)c.f();await DB.envoi();brut='';lu=null;dit=`<span>Lignes enregistrées :</span> <b translate="no">${S.length}</b>. <span data-ehm>${e(DB.etat)}</span>`;if($('eiD'))$('eiD').innerHTML=droite()}});
box.addEventListener('change',ev=>{if(ev.target.id==='eiS'){sec=ev.target.value;$('eiP').value=texte();$('eiCm').textContent=''}});
const reset=()=>{brut='';lu=null;dit='';sec=''};
return{html,reset,analyse,json,texte}})();
