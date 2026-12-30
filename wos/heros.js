// Catalogue commun des héros (aucune donnée de joueur ici). Pour ajouter un héros : ajouter une ligne à la fin, avec sa génération.
// Une ligne : nom | rareté (r rare, e épique, m mythique) | type (i infanterie, l lanciers, t tireurs) | génération (0 = début de jeu) | compétences d'exploration | compétences d'expédition | à vérifier
// Compétence d'expédition : Nom=effet+effet. Effet : STAT.QUI.VALEURS[.CONDITIONS]
//  STAT : D dégâts infligés, X dégâts supplémentaires, N dégâts des attaques normales, S dégâts des compétences, A attaque, F défense, P santé, L létalité, C taux critique, E esquive, B bouclier,
//         R dégâts reçus en moins, Rn et Rs pareil pour attaques normales et compétences, eA eF eL eD attaque, défense, létalité et dégâts de l'ennemi en moins, eR dégâts reçus par l'ennemi en plus, G… bonus hors combat
//  QUI : a toutes, sinon i, l, t (plusieurs lettres possibles). Pour un effet e…, QUI désigne les troupes ennemies.
//  VALEURS (en %) du niveau 1 au niveau 5 : « 5 » = 5/10/15/20/25, « 10+5 » = 10/15/20/25/30, sinon les cinq valeurs séparées par /
//  CONDITIONS : c40 = 40 % de chance, a2 = toutes les 2 attaques, t3 = tous les 3 tours, d2 = pendant 2 tours, vl = contre les lanciers (vi, vt), et p = voir la note de la source
// Source : fiches de heaven-guardian.com (whiteout-survival-<nom>-guide), lues le 30/12/2026. Une seule source : rien n'est encore vérifié dans le jeu.
window.WOS_HEROS=(()=>{
const SRC={nom:'heaven-guardian.com',lu:'2026-12-30',sources:1};
const T=`Smith|r|i|0|Hammer Burn,Armor Enhancement|Burnished Iron=Gfer.a.5,Craftsmanship=Gcfer.a.5
Eugene|r|i|0|Axe Whirl,Razor Sharp|Woodland Inheritor=Gbois.a.5,Master Woodcutter=Gcbois.a.5
Charlie|r|l|0|Shrapnel Load,Grenadier|Demolitions Expert=Gcharbon.a.5,Coal Extraction=Gccharbon.a.5
Cloris|r|t|0|Rain of Arrows,Hunter's Mark|Top Hunter=Gviande.a.5,Predator=Gcviande.a.5
Sergey|e|i|0|Shielded Strike,Joint Defense,Shield Block|Defender's Edge=R.a.4,Weaken=eA.a.4
Jessie|e|l|0|Burst Fire,Defense Upgrade,Weapon Upgrade|Stand of Arms=D.a.5,Bulwarks=R.a.4
Patrick|e|l|0|BBQ Feast,Thick Belly,Emergency Snack|Super Nutrients=P.a.5,Caloric Booster=A.a.5
Lumak Bokan|e|l|0|Earthshake,Echoing Boost,Jungle-Born Agility|Tactical Deception=eD.a.4,Emerald Warrior=Gchasse.a.20
Ling Xue|e|l|0|Hurricane Whirl,Galeforce,Desperate Measures|Fearsome Aura=eA.a.4,Total Control=Gentr.a.4
Gina|e|t|0|Incendiary Arrow,Windtalker,Eagle Eyes|Endurance Training=Gendu.a.10/12/15/18/20,Quick Paced=Gchasse.a.20
Bahiti|e|t|0|Precise Shot,Quick Shot,Pathfinder Vision|Sixth Sense=R.a.4,Fluorescence=X.a.10.c50
Jasser|e|t|0|Triple Volley,Suppressive Fire,Natural Precision|Tactical Genius=D.a.5,Enlightened Warfare=Grech.a.3
Seo-yoon|e|t|0|Heartbeat of Valor,Bullseye Bash,Gale's Pulse|Rallying Beat=A.a.5,Soothing Dance=Gsoin.a.10
Natalia|m|i|1|Beast Charge,Whip,Rage Response|Feral Protection=R.a.10.p,Queen of the Wild=A.a.5,Call of the Wild=D.a.5
Jeronimo|m|i|1|Combo Slash,Sword Art,Lone Wolf|Battle Manifesto=D.a.5,Swordmentor=A.a.5,Expert Swordsmanship=D.a.6.t4d2
Molly|m|l|1|Super Snowball,Frost Ambush,Youthful Persistence|Snow's Grace=R.a.10.c40,Ice Dominion=D.a.10.c50,Youthful Rage=D.a.5
Zinman|m|t|1|Nail Scatter,Quick Defense,Robust|Implacable=F.a.2+P.a.2,Positional Battler=L.a.5,Troisième compétence=?|troisième compétence d'expédition absente de la source
Flint|m|i|2|Fires of Vengeance,Incinerator,Heat Diffusion|Pyromaniac=D.i.20,Burning Resolve=A.a.5,Immolation=L.a.5
Philly|m|l|2|First Aid,Restorative Hands,Paralytic Lotion|Vigor Tactics=A.a.3+F.a.2,Dosage Boost=D.a.120+20.c25,Energizing Shot=R.a.10.c40
Alonso|m|t|2|Trapnet,Tidal Force,Harpoon Blast|Onslaught=L.a.10.c40,Iron Strength=eD.a.10.c20d2,Poison Harpoon=X.a.10.c50
Logan|m|i|3|Fists of Destruction,Power Suit,Blustery Strike|Lion's Might=eA.a.4,Lion Intimidation=R.a.4,Leader Inspiration=P.a.5
Mia|m|l|3|Fate's Finale,Bad Omen,Guardian of Destiny|Bad Luck Streak=eR.a.10.c50,Lucky Charm=X.a.10.c50,Ritual Deciphering=R.a.10.c40
Greg|m|t|3|Righteous Wind,Poetic Justice,Fair Judgment|Sword of Justice=D.a.8.c20d3,Deterrence of Law=eD.a.10.c20d2,Law and Order=P.a.5
Ahmose|m|i|4|Cthugha's Protection,Daybreak Knife,Ancestral Blessing|Viper Formation=R.i.10+15.d2p+R.lt.10+5.d2p,Prayer of Flame=D.i.20,Blade of Light=D.i.12+eR.a.5.d1
Reina|m|l|4|Phantom Assault,Vanishing Technique,Poison of Demon|Assassin's Instinct=N.a.10+5,Swift Jive=E.a.4,Shadow Blade=X.l.120+20.c25
Lynn|m|t|4|Hymn of Sidrak,Lethal Finale,Discordant Tune|Song of Lion=D.a.10.c40,Melancholic Ballad=eD.a.4,Oonai Cadenza=A.t.1.a3p
Hector|m|i|5|Sword Whirlwind,Desperado,Adrenaline Surge|Survival Instincts=R.a.10.c40,Rampant=D.i.100+25.p+D.t.20.p,Blitz=D.a.120+20.c25
Norah|m|l|5|Barrage,Flashbang,Valkyrie Cry|Combined Arms=R.it.3+D.it.3,Sneak Strike=X.l.20.c20,Momentum=D.a.5.a5d2+R.a.5.a5d2
Gwen|m|t|5|Salvo,Sky Sniper,Hellfire|Eagle Vision=eR.a.5,Air Dominance=X.a.20.a5+eR.a.5/7.5/10/12.5/15.a5,Blastmaster=X.a.10.a4
Wu Ming|m|i|6|Cyclone Barrier,Inner Clarity,Remote Impact|Shadow's Evasion=Rn.i.5+Rs.i.6,Crescent Uplift=D.a.4,Elemental Resonance=S.a.5
Renee|m|l|6|Illusion Cloud,Starpaint,Dream Vision|Nightmare Trace=X.l.40.t2,Dreamcatcher=D.l.30.p,Dreamslice=D.a.15.p
Wayne|m|t|6|Hurricane Blowback,Phantom Blitz,Noon Time|Thunder Strike=X.a.20.t4,Roundabout Hit=X.t.8.a2vl+X.t.4.a2vt,Fleet=C.a.5
Edith|m|i|7|Ironclad Punch,Escape Capsule,Preemptive Alerts|Strategic Balance=R.t.4+D.l.4,Ironclad=R.i.4,Steel Sentinel=P.a.5
Gordon|m|l|7|Poison Blast,Toxic Molotov,Tolerization|Venom Infusion=X.l.20.a2+eD.a.4.a2,Chemical Terror=D.l.30.t3+eD.a.6.t3,Toxic Release=eR.i.?/?/?/?/30.t4d2+eD.t.?/?/?/?/30.t4d2|niveaux 1 à 4 de Toxic Release absents de la source
Bradley|m|t|7|Destructor,Incendiary Shell,Audacious|Veteran's Might=A.a.5,Power Shot=D.a.6.vl+D.a.5.vi,Tactical Assistance=D.a.6.t4d2
Gatot|m|i|8|King's Resolve,Royal Authority,Regal Dance|Golden Guard=F.i.6,King's Bestowal=B.i.6.d1,Royal Legion=eA.a.5
Sonya|m|l|8|Extreme Cold,Frozen Bomb,Money-Hungry|Treasure Hunter=D.a.4,Bounty Temptation=X.l.15.a2+A.a.5,Torrential Impact=X.l.50.t5
Hendrik|m|t|8|Song of R'lyeh,Sinking Anchor,Lamprey's Kiss|Worm's Ravage=eF.a.5,Armor of Barnacles=F.a.6.t4d2,Dragon's Heir=X.a.8.t3
Magnus|m|i|9|Frozen Fury,Wind Tomahawk,Sunderer|Rapacious=A.a.5,Iron Phalanx=F.i.10.c40,Iceman=R.i.2+D.t.2
Fred|m|l|9|Acid Rain,Water Cannon,Perfect Responder|Hydraulic Suppression=eL.a.4,Acidification=eR.i.4,Floodbringer=X.l.40.a4+eD.a.4.a4d1
Xura|m|t|9|Life Dance,Sporebind,Numbing Dart|Fungal Fog=R.a.4,Piercing Arrow=X.t.20.a2+eR.a.5.a2d1,Unorthodoxy=D.t.3+R.t.2
Gregory|m|i|10|Sword of the Mountain,Parryshield,Sacrificial Will|Legion of the Sun=A.a.3+F.a.2,Charged Assault=C.a.5,Unbroken=R.i.4
Freya|m|l|10|Chain Sunder,Prickled Bind,Crystal Fury|Fog of War=eA.a.4,Blood Moon Scythe=X.a.20.c50,Night's Vengeance=R.it.3+D.it.3
Blanchette|m|t|10|Triple Blunderbuss,Scattershot,Red Pursuit|Armed to the Teeth=L.a.5,Blood Hunter=X.t.15.t3,Crimson Sniper=X.t.8.a2vl+X.t.4.a2vt
Eleonora|m|i|11|Shield of Blaze,Regal Sanction,Majestic Corona|Scorching Sun=P.a.5,Solaris Nexus=R.i.2+D.t.2,Soaring Flame=D.a.5.a5d2+R.a.5.a5d2
Lloyd|m|l|11|Rapid Bombardment,Weakness Focus,Practiced Perfection|Bird Invasion=eL.a.4,Iceflare Bomb=A.l.30.t3d1+eL.a.6.t3d1,Ingenious Mastery=L.a.10.c40
Rufus|m|t|11|Starfall Impact,Splinter Blast,Raging Fury|Inferno Regiment=A.a.5,Armor Crush=D.t.12+eR.a.5.d1,Wrathful Quake=eL.a.10.c20d2
Hervor|m|i|12|Earthmover,Mountain Strength,Stone Arms|Call For Blood=L.a.5,Undying=Rn.i.5+Rs.i.6,Battlethirsty=R.i.3+D.i.2
Karol|m|l|12|Dawn Charge,Bristling Strike,Soaring Victory|In the Wings=R.a.4,Shieldbreaker=D.a.6.vl+D.a.5.vi,Standard of Ages=A.a.3+F.a.2
Ligeia|m|t|12|Acid Reflex,Spider Madam,Mechanical Teeth|Nerf Poison=eF.a.5,Corrosion=X.t.20.a2+eR.a.5.a2,Toxic Tip=X.t.20.a2+eD.a.4.a2|la source range Nerf Poison en exploration
Gisela|m|i|13|Superload,Steel Hammer,Porta-Shield|Alloyed Defense=F.i.6,Scavengeworks=F.a.10.c40d1,Trial Shield=R.a.10.c40
Flora|m|l|13|Envelopment,Rosebloom,Nature's Strength|Enmiring Vines=eR.a.10.c50,Plantage=R.i.5+X.l.5.p,Confusion Pollen=eR.i.6.t4d2+eD.t.6.t4d2
Vulcanus|m|t|13|Siege Bolts,Chainlinked,Fire of Hope|Raging Storm=eA.a.4,Breaker Steel=X.a.20.a5+eR.a.5/7.5/10/12.5/15.a5,True Strike=eF.il.12.d3|bonus d'attaque des tireurs de True Strike à préciser
Elif|m|i|14|Spectral Glide,Blade Dance,Ethereal Steps|Shackling Veil=eA.a.5,Slash Formation=A.a.3+F.a.2,Enchanting Tapestry=B.i.6.d1
Dominic|m|l|14|Box Trick,Scorching Roses,Double Trouble|Mystic Mechanism=D.a.4,Spiky Assault=D.l.12+eR.a.5.d1,Mirror Maze=R.it.3+D.it.3
Cara|m|t|14|Arcane Blast,Gloomy Mist,Heartfelt Friendship|Smoky Encounter=eL.a.4,Mech Pet=N.a.10+5,Witch's Wrath=X.t.8.a2vl+X.t.4.a2vt
Hank|m|i|15|Frenzied Slashes,Urgent Energy,Recycle & Reuse|Roaring Rage=L.a.5,Flying Sparks=D.a.5.a5d2+R.a.5.a5d2,Raging Force=eR.i.6.t4d2+eD.t.6.t4d2
Estrella|m|l|15|Scorching Scarlet,Molten Gold,Midnight Blue|Corrosive Color=eF.a.5,Dawn Canvas=A.a.3+F.a.2,Splendid Scene=R.i.5+D.l.5
Viveca|m|t|15|Evernight Finale,Dark Scion,Frigid Dirge|Nightfall Legion=A.a.5,Shadow World=X.t.20.c20,Children of the Mist=R.i.2+D.t.2
Seigel|m|i|16|Spike Guard,Spear of the Moon,Cursed Protection|Armor of Night=P.a.5,Night's Defense=eA.lt.7+Am.i.4,Vanguard of Eternity=Rn.i.5+Rs.i.6
Ursar|m|l|16|Ancestral Totem,Wind Tip,Dance of the Windbreakers|Forest Spores=eA.a.5,Horn of the Ancients=L.lt.6.d2+eF.a.6.d1,Poison Tips=X.l.20.a2+eR.a.5.a2d1
Aisling|m|t|16|Wild Growth,Fruits of Plenty,Bladestones|Songs of the Ancestors=D.a.4,Rock Storm=X.t.30.t3+eD.a.6.t3d1,Forest Fury=X.t.8.t3
Aiden|m|i|17|Torch Shield,Fire Fist,Bloodlust|Starfire Wall=F.a.10.c40d1,Scarlet Brigade=A.a.3+F.a.2,Rush=A.a.10.t2d1
Bertha|m|l|17|Healing Rain,Tranquilizer,Enhancement Reagent|Dissection=L.a.5,Vengeance=X.l.25.a2+A.t.6.a2d1,Lethal Precision=D.l.12+eR.a.5.d1
Eleanor|m|t|17|Call to the Chieftain,Risk Reduction,Deduct & Conquer|Theoretical Advantage=eF.a.5,Pierce Caliber=X.t.20.c50+D.t.8.c50d1,Trajectoids=X.t.12.a2vt`;
const val=s=>{if(s.includes('/'))return s.split('/').map(x=>x==='?'?null:+x);const [a,b]=s.split('+').map(Number);return [0,1,2,3,4].map(i=>b===undefined?a*(i+1):a+b*i)};
// « + » sépare les effets, mais aussi la base et le pas d'une valeur (10+5) : un effet commence toujours par une lettre
const eff=s=>s==='?'?[]:s.split(/\+(?=[A-Za-z])/).map(x=>{const m=/^([A-Za-z]+)\.([ailt]+)\.([\d?/+]+(?:\.5(?=\/)[\d?/.+]*)?)(?:\.(.+))?$/.exec(x);if(!m)throw Error('héros : '+x);const c=m[4]||'',n=k=>{const r=new RegExp(k+'(\\d+)').exec(c);return r?+r[1]:0};
 return{st:m[1],qui:m[2],v:val(m[3]),chance:n('c'),attaques:n('a'),tours:n('t'),duree:n('d'),contre:(/v([ilt])/.exec(c)||[])[1]||'',note:/p/.test(c)}});
const L=T.split('\n').map(l=>{const [n,r,c,g,e,x,av]=l.split('|');return{id:n.toLowerCase().replace(/[^a-z]/g,''),n,r,c,g:+g,e:e.split(','),x:x.split(',').map(y=>{const i=y.indexOf('=');return{n:y.slice(0,i),eff:eff(y.slice(i+1))}}),av:av||'',src:SRC}});
return{src:SRC,liste:L,par:Object.fromEntries(L.map(h=>[h.id,h])),nMax:80,eqMax:10,pas:31}})();
