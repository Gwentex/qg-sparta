// Catalogue commun des héros (aucune donnée de joueur ici). Pour ajouter un héros : ajouter une ligne à la fin, avec sa génération.
// Une ligne : nom | rareté (r rare, e épique, m mythique) | type (i infanterie, l lanciers, t tireurs) | génération (0 = début de jeu) | compétences d'exploration | compétences d'expédition | à vérifier
// Compétence d'expédition : Nom=effet+effet. Effet : STAT.QUI.VALEURS[.CONDITIONS]
//  STAT : D dégâts infligés, X dégâts supplémentaires, N dégâts des attaques normales, S dégâts des compétences, A attaque, F défense, P santé, L létalité, C taux critique, E esquive, B bouclier,
//         R dégâts reçus en moins, Rn et Rs pareil pour attaques normales et compétences, eA eF eL eD attaque, défense, létalité et dégâts de l'ennemi en moins, eR dégâts reçus par l'ennemi en plus, G… bonus hors combat
//  QUI : a toutes, sinon i, l, t (plusieurs lettres possibles). Pour un effet e…, QUI désigne les troupes ennemies.
//  VALEURS (en %) du niveau 1 au niveau 5 : « 5 » = 5/10/15/20/25, « 10+5 » = 10/15/20/25/30, sinon les cinq valeurs séparées par /
//  CONDITIONS : c40 = 40 % de chance, a2 = toutes les 2 attaques, t3 = tous les 3 tours, d2 = pendant 2 tours, vl = contre les lanciers (vi, vt), et p = condition particulière, à lire dans le jeu
// Générations 0 à 14 : noms, effets et valeurs relus un par un dans le jeu (version française) le 30/12/2026, d'après les fiches de heaven-guardian.com. Seule exception : la 3e compétence d'exploration de Rufus, encore en anglais.
// À partir de la génération 15 : heaven-guardian.com seulement, noms anglais, non vérifié dans le jeu (dernier champ rempli).
window.WOS_HEROS=(()=>{
const SRC={nom:'heaven-guardian.com',lu:'2026-12-30',sources:1};
const T=`Smith|r|i|0|Brûlure du Marteau,Amélioration d'Armure|Fer Poli=Gfer.a.5,Savoir-Faire=Gcfer.a.5
Eugene|r|i|0|Hache Tournoyante,Affûtage mortel|Héritier de la Forêt=Gbois.a.5,Maître Bûcheron=Gcbois.a.5
Charlie|r|l|0|Charge de shrapnel,Grenadier|Expert en Démolitions=Gcharbon.a.5,Excavateur de Charbon=Gccharbon.a.5
Cloris|r|t|0|Rafale de Flèches,Marque des Chasseurs|Chasseuse Inégalée=Gviande.a.5,Prédatrice=Gcviande.a.5
Sergey|e|i|0|Coup de Bouclier,Défense Commune,Bouclier Bloqueur|Avantage du Défenseur=R.a.4,Affaiblissement=eA.a.4
Jessie|e|l|0|Rafale de Tirs,Amélioration de la Défense,Amélioration de l'Arme|Arsenal=D.a.5,Fortifications=R.a.4
Patrick|e|l|0|Barbecue Royal,Lard,Encas d'urgence|Superaliments=P.a.5,Booster Calorique=A.a.5
Lumak Bokan|e|l|0|Secousse,Boost répété,Agilité dans la jungle|Tromperie tactique=eD.a.4,Guerrier Émeraude=Gchasse.a.20
Ling Xue|e|l|0|Tourbillon Tempétueux,Bourrasque Brutale,Mesures Désespérées|Aura Terrifiante=eA.a.4,Maîtrise Totale=Gentr.a.4
Gina|e|t|0|Tir Incendiaire,Messagère du Vent,Œil de Lynx|Entraînement à l'Endurance=Gendu.a.10/12/15/18/20,Rythme Soutenu=Gchasse.a.20
Bahiti|e|t|0|Tir de Précision,Tir Rapide,Vision de l'Éclaireur|Sixième Sens=R.a.4,Fluorescence=X.a.10.c50
Jasser|e|t|0|Triple volée,Tir suppressif,Précision innée|Génie tactique=D.a.5,Guerre éclairée=Grech.a.3
Seo-yoon|e|t|0|Battement valeureux,Mille coups,Pulsation de Gale|Frappe de Ralliement=A.a.5,Danse douce=Gsoin.a.10
Natalia|m|i|1|Charge Sauvage,Fouet,Riposte Enragée|Protection Sauvage=R.a.10.c40,Reine de la Nature=A.a.5,L'appel de la Nature=D.a.5
Jeronimo|m|i|1|Frappes en Combo,L'Art du Sabre,Loup Solitaire|Discours d'Avant-Combat=D.a.5,Mentor Épéiste=A.a.5,Épéiste Expert=D.a.6.t4d2
Molly|m|l|1|Méga Boule de Neige,Embuscade Givrée,Ténacité de la jeunesse|Grâce de la Neige=R.a.10.c40,Territoire de Glace=D.a.10.c50,Rage Juvénile=D.a.5
Zinman|m|t|1|Dispersion de Clous,Contrefort Rapide,Robuste|Implacable=F.a.2+P.a.2,Bâtisseur=Gconstr.a.3+Gcout.a.3,Combattant de Position=L.a.5
Flint|m|i|2|Feu de la Vengeance,Incinérateur,Diffuseur de Chaleur|Pyromane=D.i.20,Volonté Ardente=A.a.5,Immolation=L.a.5
Philly|m|l|2|Premiers Secours,Préparatifs,Lotion Paralysante|Tactiques de Vigueur=A.a.3+F.a.2,Dose Stimulante=D.a.120+20.c25,Coup Énergisant=R.a.10.c40
Alonso|m|t|2|Piège à Filet,Force de la Marée,Coup de Harpon|Charge=L.a.10.c40,Force de Fer=eD.a.10.c20d2,Harpon Empoisonné=X.a.10.c50
Logan|m|i|3|Les poings de la Destruction,Armure de puissance,Frappe tempête|Force du Lion=eA.a.4,Intimidation du Lion=R.a.4,Motivation du Chef=P.a.5
Mia|m|l|3|Destin Final,Mauvais Présage,Gardien du Destin|Revers de Fortune=eR.a.10.c50,Porte-Bonheur=X.a.10.c50,Décryptage du Rituel=R.a.10.c40
Greg|m|t|3|Vent Vertueux,Justice Poétique,Jugement Équitable|Glaive de la Justice=D.a.8.c20d3,Loi Dissuasive=eD.a.10.c20d2,L'Ordre=P.a.5
Ahmose|m|i|4|Protection de Cthugha,Couteau de l'Aube,Bénédiction Ancestrale|Formation Vipère=R.i.10+15.a4d2+R.lt.10+5.a4d2,Prière de la Flamme=D.i.20,Lame de Lumière=D.i.12+eR.a.5.d1
Reina|m|l|4|Attaque Fantôme,Technique de Disparition,Poison du Démon|Instinct de l'Assassin=N.a.10+5,Jive Rapide=E.a.4,Lame de l'Ombre=X.l.120+20.c25
Lynn|m|t|4|Hymne de Sidrak,Final Létal,Mélodie Dissonante|Chant du Lion=D.a.10.c40,Ballade Mélancolique=eD.a.4,Cadence Oonaï=A.t.1.a3
Hector|m|i|5|Tourbillon d'épée,Desperado,Montée d'adrénaline|Instincts de Survie=R.a.10.c40,Rampant=D.i.100+25.p+D.t.20.p,Éclair=D.a.120+20.c25
Norah|m|l|5|Barrage,Grenade Assourdissante,Cri de la Valkyrie|Armes combinées=R.it.3+D.it.3,Frappe furtive=X.l.20.c20,Élan=D.a.5.a5d2+R.a.5.a5d2
Gwen|m|t|5|Salve,Sniper des airs,Feu de l'Enfer|Vision de l'aigle=eR.a.5,Domination Aérienne=X.a.20.a5+eR.a.5/7.5/10/12.5/15.a5,Maître de l'Explosion=X.t.10.a4
Wu Ming|m|i|6|Barrière cyclonique,Clarté intérieure,Impact à distance|Évasion de l'ombre=Rn.i.5+Rs.i.6,Montée du croissant=D.a.4,Résonance élémentaire=S.a.5
Renee|m|l|6|Nuage Illusoire,Peinture Stellaire,Vision Onirique|Sentier Cauchemardesque=X.l.40.t2,Attrape-rêve=D.l.30.p,Tranche-rêve=D.a.15.p
Wayne|m|t|6|Retour d'Ouragan,Blitz Fantôme,Il est Midi !|Frappe de Tonnerre=X.a.20.t4,Coup Rotatif=X.t.8.a2vl+X.t.4.a2vt,Flotte=C.a.5
Edith|m|i|7|Coup de Poing Cuirassé,Capsule d'Évasion,Alertes Préventives|Équilibre Stratégique=R.t.4+D.l.4,Cuirasse=R.i.4,Sentinelle en Acier=P.a.5
Gordon|m|l|7|Explosion de Poison,Molotov Toxique,Tolérisation|Infusion Venimeuse=X.l.20.a2+eD.a.4.a2,Terreur Chimique=D.l.30.t3+eD.a.6.t3,Rejet Toxique=eR.i.6.t4d2+eD.t.6.t4d2
Bradley|m|t|7|Destructeur,Obus Incendiaire,Audace|Force du Vétéran=A.a.5,Tir de Puissance=D.a.6.vl+D.a.5.vi,Assistance Tactique=D.a.6.t4d2
Gatot|m|i|8|Volonté du Roi,Autorité Royale,Danse Royale|Garde en Or=F.i.6,Don du Roi=B.i.6.d1,Légion Royale=eA.a.5
Sonya|m|l|8|Grand Froid,Bombe Givrée,Avide d'Argent|Chasseur de Trésor=D.a.4,Prime Tentante=X.l.15.a2+A.a.5,Effet Torrentiel=X.l.50.t5
Hendrik|m|t|8|Chant de R'lyeh,Ancre Abaissée,Baiser de Lamproie|Ravage des Vers=eF.a.5,Armure de Bernaches=F.a.6.t4d2,Héritier de Dagon=X.t.8.t3
Magnus|m|i|9|Fureur Givrée,Tomahawk Venteux,Scission|Rapace=A.a.5,Phalange Ferreuse=F.i.10.c40,Homme de Glace=R.i.2+D.t.2
Fred|m|l|9|Pluie d'Acide,Canon à Eau,Répondant Idéal|Suppression Hydraulique=eL.a.4,Acidification=eR.i.4,Porte-flot=X.l.40.a4+eD.a.4.a4d1
Xura|m|t|9|Danse Vitale,Liaison de Spores,Fléchette Anesthésiante|Brouillard Fongique=R.a.4,Flèche Perçante=X.t.20.a2+eR.a.5.a2d1,Non-orthodoxe=R.t.3+D.t.2
Gregory|m|i|10|Épée de la Montagne,Bouclier de Parade,Volonté de Sacrifice|Légion du Soleil=A.a.3+F.a.2,Attaque Chargée=C.a.5,Incassable=R.i.4
Freya|m|l|10|Chaîne de Séparation,Liaison Épineuse,Furie Cristalline|Brouillard de Guerre=eA.a.4,Faux de la Lune Sanglante=X.l.20.c50,Vengeance Nocturne=R.it.3+D.it.3
Blanchette|m|t|10|Triple Tromblon,Tir Dispersé,Poursuite Écarlate|Arsenal=L.a.5,Chasse Sanglante=X.t.15.t3,Sniper Rouge=X.t.8.a2vl+X.t.4.a2vt
Eleonora|m|i|11|Bouclier Embrasé,Sanction Royale,Couronne Majestueuse|Soleil Brûlant=P.a.5,Nexus Solaris=R.i.2+D.t.2,Flamme Montante=D.a.5.a5d2+R.a.5.a5d2
Lloyd|m|l|11|Bombardement Rapide,Point Faible,Perfection en Pratique|Invasion d'Oiseaux=eL.a.4,Bombe à Éclat de Givre=A.l.30.t3d1+eL.a.6.t3d1,Maîtrise Ingénieuse=L.a.10.c40
Rufus|m|t|11|Impact Stellaire,Explosion d'Éclats,Raging Fury|Régiment des Enfers=A.a.5,Écrasement d'Armure=D.t.12+eR.a.5.d1,Tremblement Violent=eL.a.10.c20d2
Hervor|m|i|12|Terrasseuse,Force des Montagnes,Bras de Pierre|Appel Sanguin=L.a.5,Immortelle=Rn.i.5+Rs.i.6,Assoiffée de Combat=R.i.3+D.i.2
Karol|m|l|12|Charge de l'Aube,Frappe Foisonnante,Victoire Éclatante|En Retrait=R.a.4,Brise-bouclier=D.a.6.vl+D.a.5.vi,Norme d'Époque=A.a.3+F.a.2
Ligeia|m|t|12|Remontées Acides,Dame Araignée,Dents Mécaniques|Poison Lent=eF.a.5,Corrosion=X.t.20.a2+eR.a.5.a2,Pointe Toxique=X.t.20.a2+eD.a.4.a2
Gisela|m|i|13|Super-charge,Marteau d'Acier,Bouclier Portable|Défense Composite=F.i.6,Travail de Fouille=F.a.10.c40d1,Bouclier Expérimental=R.a.10.c40
Flora|m|l|13|Enveloppement,Floraison,Force de la Nature|Enchevêtrement de Vignes=eR.a.10.c50,Plantation=R.i.5+X.l.5,Pollen Hallucinatoire=eR.i.6.t4d2+eD.t.6.t4d2
Vulcanus|m|t|13|Flèches de Siège,Enchaînés,Feu de l'Espoir|Tempête Déchaînée=eA.a.4,Acier Perforant=X.a.20.a5+eR.a.5/7.5/10/12.5/15.a5,Frappe Véritable=eF.il.12.t3+A.t.12.t3d1
Elif|m|i|14|Glissade Spectrale,Danse des Lames,Pas Éthérés|Voile Entravant=eA.a.5,Formation Lacérante=A.a.3+F.a.2,Tapisserie Enchanteresse=B.i.6.d1
Dominic|m|l|14|Boîtes Magiques,Roses Brûlantes,Double Problème|Mécanisme Mystique=D.a.4,Attaque Piquante=D.l.12+eR.a.5.d1,Labyrinthe de Miroirs=R.it.3+D.it.3
Cara|m|t|14|Explosion Arcanique,Brume Obscure,Vraie Amitié|Enfumage=eL.a.4,Animal Méca=N.a.10+5,Colère de la Sorcière=X.t.8.a2vl+X.t.4.a2vt
Hank|m|i|15|Frenzied Slashes,Urgent Energy,Recycle & Reuse|Roaring Rage=L.a.5,Flying Sparks=D.a.5.a5d2+R.a.5.a5d2,Raging Force=eR.i.6.t4d2+eD.t.6.t4d2|une seule source
Estrella|m|l|15|Scorching Scarlet,Molten Gold,Midnight Blue|Corrosive Color=eF.a.5,Dawn Canvas=A.a.3+F.a.2,Splendid Scene=R.i.5+D.l.5|une seule source
Viveca|m|t|15|Evernight Finale,Dark Scion,Frigid Dirge|Nightfall Legion=A.a.5,Shadow World=X.t.20.c20,Children of the Mist=R.i.2+D.t.2|une seule source
Seigel|m|i|16|Spike Guard,Spear of the Moon,Cursed Protection|Armor of Night=P.a.5,Night's Defense=eA.lt.7+Am.i.4,Vanguard of Eternity=Rn.i.5+Rs.i.6|une seule source
Ursar|m|l|16|Ancestral Totem,Wind Tip,Dance of the Windbreakers|Forest Spores=eA.a.5,Horn of the Ancients=L.lt.6.d2+eF.a.6.d1,Poison Tips=X.l.20.a2+eR.a.5.a2d1|une seule source
Aisling|m|t|16|Wild Growth,Fruits of Plenty,Bladestones|Songs of the Ancestors=D.a.4,Rock Storm=X.t.30.t3+eD.a.6.t3d1,Forest Fury=X.t.8.t3|une seule source
Aiden|m|i|17|Torch Shield,Fire Fist,Bloodlust|Starfire Wall=F.a.10.c40d1,Scarlet Brigade=A.a.3+F.a.2,Rush=A.a.10.t2d1|une seule source
Bertha|m|l|17|Healing Rain,Tranquilizer,Enhancement Reagent|Dissection=L.a.5,Vengeance=X.l.25.a2+A.t.6.a2d1,Lethal Precision=D.l.12+eR.a.5.d1|une seule source
Eleanor|m|t|17|Call to the Chieftain,Risk Reduction,Deduct & Conquer|Theoretical Advantage=eF.a.5,Pierce Caliber=X.t.20.c50+D.t.8.c50d1,Trajectoids=X.t.12.a2vt|une seule source`;
const val=s=>{if(s.includes('/'))return s.split('/').map(x=>x==='?'?null:+x);const [a,b]=s.split('+').map(Number);return [0,1,2,3,4].map(i=>b===undefined?a*(i+1):a+b*i)};
// « + » sépare les effets, mais aussi la base et le pas d'une valeur (10+5) : un effet commence toujours par une lettre
const eff=s=>s==='?'?[]:s.split(/\+(?=[A-Za-z])/).map(x=>{const m=/^([A-Za-z]+)\.([ailt]+)\.([\d?/+]+(?:\.5(?=\/)[\d?/.+]*)?)(?:\.(.+))?$/.exec(x);if(!m)throw Error('héros : '+x);const c=m[4]||'',n=k=>{const r=new RegExp(k+'(\\d+)').exec(c);return r?+r[1]:0};
 return{st:m[1],qui:m[2],v:val(m[3]),chance:n('c'),attaques:n('a'),tours:n('t'),duree:n('d'),contre:(/v([ilt])/.exec(c)||[])[1]||'',note:/p/.test(c)}});
const L=T.split('\n').map(l=>{const [n,r,c,g,e,x,av]=l.split('|');return{id:n.toLowerCase().replace(/[^a-z]/g,''),n,r,c,g:+g,e:e.split(','),x:x.split(',').map(y=>{const i=y.indexOf('=');return{n:y.slice(0,i),eff:eff(y.slice(i+1))}}),av:av||'',src:SRC}});
return{src:SRC,liste:L,par:Object.fromEntries(L.map(h=>[h.id,h])),nMax:80,eqMax:10,pas:31}})();
