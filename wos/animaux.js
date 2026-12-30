// Catalogue commun des animaux (aucune donnée de joueur ici), dans l'ordre de déblocage. Pour ajouter un animal : ajouter une ligne à la fin.
// id, nom, rareté (clé de PETR dans index.html), niveau maximum, compétence, durée, recharge, effets [libellé, signe, valeurs, unité].
// Valeurs de la compétence : une par avancement, donc une tous les 10 niveaux de l'animal.
// Sources lues le 30/12/2026 : wostools.net/fr/wiki/pets (noms français, niveaux, recharges), wosguru.com/pets et gacha-data.com/whiteout-survival/pets (valeurs).
// Noms, raretés, niveaux, compétences, valeurs, durées et recharges vérifiés dans le jeu le 30/12/2026. Affinage : six stats par animal, qualité maximale commun au niveau 10, puis peu commun, rare, épique et mythique à 20, 30, 40 et 50. L'animal suivant (niveau 150) n'est pas sorti : il n'est pas dans la liste.
window.WOS_ANIMAUX=(()=>{const C=[2.5,3,3.5,4,5,6,7,8,9,10],s=(a,p,n)=>Array.from({length:n},(_,i)=>a+p*i);
return[
['hyene','Hyène des Cavernes','c',50,'Aide constructeur','5 min','23 h',[['Vitesse de construction','+',[5,7,9,12,15],' %']]],
['loup','Loup Arctique','n',60,'Étreinte arctique','','23 h',[['Endurance du chef','+',s(35,5,6),'']]],
['boeuf','Bœuf Musqué','n',60,'Porteur de fardeau','','',[['Recharge de la collecte instantanée','',s(35,-4,6),' h']]],
['tapir','Tapir Géant','r',70,'Intuition naturelle','','23 h',[['Nourriture pour animaux','+',s(300,200,7),'']]],
['roc','Rokh Titan','r',70,'Bec-Rasoir','2 h','20 h',[['Santé ennemie','−',[1.5,2,2.5,3,3.5,4,5],' %']]],
['elan','Élan Géant','sr',80,'Trouvaille mystique','','',[['Recharge de la trouvaille','',s(51,-4,8),' h']]],
['panthere','Panthère des Neiges','sr',80,'Raid Éclair','2 h','20 h',[['Vitesse de marche','+',[15,17,19,21,23,25,27,30],' %'],['Létalité ennemie','−',s(1.5,.5,8),' %']]],
['lion','Lion des Cavernes','ssr',100,'Hymne sauvage','2 h','20 h',[['Attaque des troupes','+',C,' %']]],
['singe','Singe des Neiges','ssr',100,'Chute puissante','2 h','20 h',[["Capacité d'escouade",'+',s(1500,1500,10),'']]],
['rhino','Rhino de Fer','ssr',100,'Ralliement des bêtes','2 h','20 h',[['Capacité de ralliement','+',s(60000,10000,10),'']]],
['tigre','Tigre à Dents de Sabre','ssr',100,'Assaut de pointe','2 h','20 h',[['Létalité des troupes','+',C,' %']]],
['mammouth','Mammouth','ssr',100,'Peau renforcée','2 h','20 h',[['Défense des troupes','+',C,' %']]],
['gorille','Gorille de Glace','ssr',100,'Vigueur terrestre','2 h','20 h',[['Santé des troupes','+',C,' %']]],
['cameleon','Caméléon à écailles de glace','ssr',100,'Souffle Embrumant','2 h','20 h',[['Défense ennemie','−',C,' %']]]
].map(([id,n,r,max,c,d,re,eff])=>({id,n,r,max,c,d,re,eff}))})();
