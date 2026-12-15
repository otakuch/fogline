
/* ===== v62 : panneau de commandement V2 (bandeau menthe, postes de bord, raccourcis, modules, état des systèmes) =====
   Prompt « FOGLINE — Panneau de commandement : bandeau menthe, postes de bord et modules », version 2 du 2 décembre 2026.
   Ajouté par build.py à la suite de desk.js, dans la même portée. Il remplace la fiche compacte de la version 59 : même élément (#um),
   mêmes commandes (umCmds, unitCmds), mêmes étapes (umPush, umExec), même aiguillage d'exécution. Aucune règle, aucun tirage :
   les jauges, postes, modules et systèmes lisent l'état du moteur ; une donnée absente est retirée, jamais inventée.
   Pause : tant que le panneau d'une unité contrôlée est ouvert, la boucle ne joue aucun pas (raison dérivée, voir cnHeld). */

Object.assign(I18N.fr,{'cn.close':'Fermer le panneau','cn.close.d':'Fermer le panneau : l’unité reste sélectionnée et le temps reprend s’il était en marche','cn.tag':'{a} · {b}',
 'cn.dom.sea':'Surface','cn.dom.sub':'Sous-marin','cn.dom.air':'Aéronef','cn.dom.land':'Terre','cn.dom.cy':'Hors carte','cn.cls':'Classe {a}',
 'cn.g.hull':'Coque','cn.g.fuel':'Autonomie','cn.g.def':'Défense','cn.g.ssm':'Tirs','cn.g.torp':'Torpilles','cn.g.buoy':'Bouées','cn.g.link':'Liaison','cn.g.net':'Réseau','cn.g.depth':'Immersion','cn.g.uses':'Emplois',
 'cn.link.ok':'Liaison établie','cn.link.cut':'Réseau de commandement coupé','cn.link.net':'Réseau · {a} unités · +{b} %','cn.link.solo':'Hors réseau de capteurs','cn.link.sil':'Silence radar',
 'cn.p.h':'Postes de bord','cn.p.CAP':'Comman\u00ADdement','cn.p.NAV':'Navigation','cn.p.ING':'Machines','cn.p.OPS':'Opérations','cn.p.tip':'Afficher le poste {a} ({b})','cn.p.sub':'Fonctions de bord · détail au clic',
 'cn.cap.pos':'Posture du camp','cn.cap.doc':'Doctrine de tir','cn.cap.ord':'Ordre en cours','cn.cap.grp':'Groupe','cn.cap.react':'Réaction aux contacts','cn.cap.lead':'chef de groupe','cn.cap.mem':'membre · chef {a}',
 'cn.nav.slow':'Allure','cn.nav.slow.v':'lente (0,55 × vitesse de table)','cn.nav.dest':'Destination','cn.nav.none':'aucune · à poste','cn.nav.man':'Manœuvre','cn.nav.pat':'Patrouille','cn.nav.pat.v':'{a} points',
 'cn.ing.hull':'Coque','cn.ing.dmg':'Avarie','cn.ing.dmg.v':'vitesse × 0,6 · capteurs × 0,75','cn.ing.dmg.std':'aucun effet en règles standard','cn.ing.none':'aucune','cn.ing.fuel':'Autonomie','cn.ing.fuel.v':'{a} s sur {b} s',
 'cn.ops.rad':'Radar','cn.ops.rad.on':'émission · {a} milles','cn.ops.rad.off':'silence · {a} milles','cn.ops.son':'Sonar d’écoute','cn.ops.net':'Réseau de capteurs','cn.ops.na':'sans radar',
 'cn.ord':'Ordre','cn.slow':'Allure lente','cn.tab.sit':'Situation','cn.tab.cap':'Capacités','cn.tab.ord':'Ordres','cn.tabs':'Vues du panneau',
 'cn.s.h':'Raccourcis','cn.s.move':'Déplacer','cn.s.protect':'Protéger','cn.s.hold':'Tenir','cn.s.helo':'Hélico','cn.s.team':'Équipe','cn.s.rescue':'Secours','cn.s.watch':'Veille','cn.s.link':'Liaison','cn.s.sys':'Systèmes',
 'cn.s.buoy':'Bouées','cn.s.eng':'Engager','cn.s.rtb':'Retour','cn.s.depth':'Immersion','cn.s.ping':'Sonar','cn.s.torp':'Torpille','cn.s.follow':'Suivre','cn.s.redep':'Redéployer','cn.s.use':'Emplois',
 'cn.s.move.l':'Déplacer : choisir une destination','cn.s.protect.l':'Protéger le convoi','cn.s.hold.l':'Tenir la position','cn.s.helo.l':'Hélicoptère embarqué','cn.s.team.l':'Équipe embarquée','cn.s.rescue.l':'Secours : ouvrir la détresse signalée','cn.s.watch.l':'Veille : capteurs (inspection)','cn.s.link.l':'Liaison : communications (inspection)','cn.s.sys.l':'Systèmes : état (inspection)',
 'cn.s.buoy.l':'Larguer des bouées','cn.s.eng.l':'Engager une piste','cn.s.rtb.l':'Retour au porteur','cn.s.depth.l':'Changer d’immersion','cn.s.ping.l':'Sonar actif','cn.s.torp.l':'Lancer une torpille','cn.s.follow.l':'Suivre un contact','cn.s.redep.l':'Redéployer vers un site','cn.s.use.l':'Emplois de l’équipe',
 'cn.no.protect':'Aucun convoi à protéger','cn.no.hold':'Déjà à poste','cn.no.holdfix':'Unité fixe : déjà en position','cn.no.helo':'Aucun hélicoptère à bord','cn.no.team':'Aucune équipe à bord','cn.no.rescue':'Aucune détresse signalée','cn.no.buoy':'Aucune bouée à bord','cn.no.eng':'Aucune arme offensive','cn.no.rtb':'Retour automatique à court d’autonomie','cn.no.depth':'Unité de surface','cn.no.ping':'Aucun contact sous-marin entendu','cn.no.torp':'Aucune torpille ou aucun contact localisé','cn.no.follow':'Aucun contact à suivre','cn.no.use':'Aucun emploi possible','cn.no.move':'Unité hors carte',
 'cn.st.active':'en cours','cn.st.tg':'choix en cours','cn.st.na':'indisponible','cn.st.dmg':'unité avariée',
 'cn.m.h':'Modules','cn.m.link':'Liaison','cn.m.air':'Aéronefs','cn.m.team':'Équipes','cn.m.def':'Défense','cn.m.buoy':'Bouées','cn.m.torp':'Torpilles','cn.m.ssm':'Tirs','cn.m.sonar':'Sonar','cn.m.fuel':'Autonomie',
 'cn.m.air.v':'{a} prêts sur {b}','cn.m.team.v':'{a} à bord sur {b}','cn.m.of':'{a} sur {b}','cn.m.ba':'{a} actives · {b} passives','cn.m.tip':'Voir le détail dans Capacités',
 'cn.sys.h':'ÉTAT SYSTÈMES','cn.sys.HULL':'COQUE','cn.sys.PROP':'PROP.','cn.sys.RADAR':'RADAR','cn.sys.RADIO':'RADIO','cn.sys.AIR':'AIR','cn.sys.TEAM':'ÉQUIP.','cn.sys.SONAR':'SONAR','cn.sys.ARM':'ARMES','cn.sys.FUEL':'CARB.','cn.sys.MED':'MÉD.',
 'cn.sysn.HULL':'Coque','cn.sysn.PROP':'Propulsion','cn.sysn.RADAR':'Radar','cn.sysn.RADIO':'Radio et liaison de commandement','cn.sysn.AIR':'Aéronefs embarqués','cn.sysn.TEAM':'Équipes embarquées','cn.sysn.SONAR':'Sonar','cn.sysn.ARM':'Armement','cn.sysn.FUEL':'Carburant','cn.sysn.MED':'Équipe médicale',
 'cn.sy.ok':'Opérationnel','cn.sy.deg':'Dégradé','cn.sy.ko':'En panne','cn.sy.sel':'Sélectionné','cn.sy.note':'Sélectionner un système affiche son état ; ce n’est pas un dégât.',
 'cn.sd.HULL':'Intégrité {a} %','cn.sd.HULLd':'Intégrité {a} % : avarie (vitesse × 0,6 et capteurs × 0,75 en règles réalistes)','cn.sd.PROP':'Allure lente, manœuvre {a}','cn.sd.PROPd':'Vitesse réduite par l’avarie (× 0,6)','cn.sd.RADAR':'Émission · portée {a} milles','cn.sd.RADARs':'Silence radar · portée {a} milles ; l’unité ne peut pas intercepter',
 'cn.sd.RADIO':'Liaison de commandement établie','cn.sd.RADIOk':'Réseau de commandement coupé : délais d’autorisation allongés','cn.sd.AIR':'{a}','cn.sd.TEAM':'{a}','cn.sd.SONAR':'Écoute passive · {a} milles','cn.sd.ARM':'Tirs {a} · défense {b} · torpilles {c}','cn.sd.ARMe':'Tirs épuisés','cn.sd.FUEL':'Autonomie {a} s sur {b} s','cn.sd.FUELl':'Autonomie faible : {a} s',
 'cn.c.sen':'Capteurs','cn.c.arm':'Armement et stocks','cn.c.air':'Aéronefs embarqués','cn.c.team':'Équipes embarquées','cn.c.link':'Liaison et réseau','cn.c.none':'Aucun','cn.c.stock':'{a} sur {b}',
 'cn.o.hold':'Tenir la position','cn.o.hold.d':'Arrêter l’unité là où elle est',
 'cn.pz':'Temps suspendu pendant le choix des ordres','cn.pz.d':'Fermez le panneau (× ou Échap) pour que le temps reprenne.','cn.dos':'Dossier complet','cn.cr':'Crédits','cn.sil':'Silhouette : {a}','cn.ic':'Icônes de commande : Lucide 1.17.0 (ISC)',
 'cn.cr.h':'Crédits des icônes','cn.cr.t':'Icônes de commande : Lucide 1.17.0, licence ISC (notices MIT pour les icônes dérivées de Feather). Fichiers et notice : dossier assets/icons-ui du dépôt.','l.cn.hold':'{a} tient la position'});
Object.assign(I18N.en,{'cn.close':'Close the panel','cn.close.d':'Close the panel: the unit stays selected and time resumes if it was running','cn.tag':'{a} · {b}',
 'cn.dom.sea':'Surface','cn.dom.sub':'Submarine','cn.dom.air':'Aircraft','cn.dom.land':'Land','cn.dom.cy':'Off map','cn.cls':'{a} class',
 'cn.g.hull':'Hull','cn.g.fuel':'Endurance','cn.g.def':'Defence','cn.g.ssm':'Shots','cn.g.torp':'Torpedoes','cn.g.buoy':'Buoys','cn.g.link':'Link','cn.g.net':'Network','cn.g.depth':'Depth','cn.g.uses':'Uses',
 'cn.link.ok':'Link established','cn.link.cut':'Command network down','cn.link.net':'Network · {a} units · +{b} %','cn.link.solo':'Outside the sensor network','cn.link.sil':'Radar silence',
 'cn.p.h':'Stations','cn.p.CAP':'Command','cn.p.NAV':'Navigation','cn.p.ING':'Engineering','cn.p.OPS':'Operations','cn.p.tip':'Show the {a} station ({b})','cn.p.sub':'Command functions · click for detail',
 'cn.cap.pos':'Force posture','cn.cap.doc':'Fire doctrine','cn.cap.ord':'Current order','cn.cap.grp':'Group','cn.cap.react':'Contact reaction','cn.cap.lead':'group leader','cn.cap.mem':'member · leader {a}',
 'cn.nav.slow':'Speed','cn.nav.slow.v':'slow (0.55 × table speed)','cn.nav.dest':'Destination','cn.nav.none':'none · on station','cn.nav.man':'Handling','cn.nav.pat':'Patrol','cn.nav.pat.v':'{a} points',
 'cn.ing.hull':'Hull','cn.ing.dmg':'Damage','cn.ing.dmg.v':'speed × 0.6 · sensors × 0.75','cn.ing.dmg.std':'no effect under standard rules','cn.ing.none':'none','cn.ing.fuel':'Endurance','cn.ing.fuel.v':'{a} s of {b} s',
 'cn.ops.rad':'Radar','cn.ops.rad.on':'emitting · {a} miles','cn.ops.rad.off':'silent · {a} miles','cn.ops.son':'Listening sonar','cn.ops.net':'Sensor network','cn.ops.na':'no radar',
 'cn.ord':'Order','cn.slow':'Slow speed','cn.tab.sit':'Situation','cn.tab.cap':'Capabilities','cn.tab.ord':'Orders','cn.tabs':'Panel views',
 'cn.s.h':'Shortcuts','cn.s.move':'Move','cn.s.protect':'Protect','cn.s.hold':'Hold','cn.s.helo':'Helo','cn.s.team':'Team','cn.s.rescue':'Rescue','cn.s.watch':'Watch','cn.s.link':'Link','cn.s.sys':'Systems',
 'cn.s.buoy':'Buoys','cn.s.eng':'Engage','cn.s.rtb':'Return','cn.s.depth':'Depth','cn.s.ping':'Sonar','cn.s.torp':'Torpedo','cn.s.follow':'Follow','cn.s.redep':'Redeploy','cn.s.use':'Uses',
 'cn.s.move.l':'Move: choose a destination','cn.s.protect.l':'Protect the convoy','cn.s.hold.l':'Hold position','cn.s.helo.l':'Embarked helicopter','cn.s.team.l':'Embarked team','cn.s.rescue.l':'Rescue: open the reported distress','cn.s.watch.l':'Watch: sensors (inspection)','cn.s.link.l':'Link: communications (inspection)','cn.s.sys.l':'Systems: status (inspection)',
 'cn.s.buoy.l':'Drop buoys','cn.s.eng.l':'Engage a track','cn.s.rtb.l':'Return to ship','cn.s.depth.l':'Change depth','cn.s.ping.l':'Active sonar','cn.s.torp.l':'Launch a torpedo','cn.s.follow.l':'Follow a contact','cn.s.redep.l':'Redeploy to a site','cn.s.use.l':'Team uses',
 'cn.no.protect':'No convoy to protect','cn.no.hold':'Already on station','cn.no.holdfix':'Fixed unit: already in position','cn.no.helo':'No helicopter on board','cn.no.team':'No team on board','cn.no.rescue':'No distress reported','cn.no.buoy':'No buoy on board','cn.no.eng':'No offensive weapon','cn.no.rtb':'Automatic return when endurance runs low','cn.no.depth':'Surface unit','cn.no.ping':'No submarine contact heard','cn.no.torp':'No torpedo or no located contact','cn.no.follow':'No contact to follow','cn.no.use':'No use possible','cn.no.move':'Off-map unit',
 'cn.st.active':'in progress','cn.st.tg':'choosing','cn.st.na':'unavailable','cn.st.dmg':'unit damaged',
 'cn.m.h':'Modules','cn.m.link':'Link','cn.m.air':'Aircraft','cn.m.team':'Teams','cn.m.def':'Defence','cn.m.buoy':'Buoys','cn.m.torp':'Torpedoes','cn.m.ssm':'Shots','cn.m.sonar':'Sonar','cn.m.fuel':'Endurance',
 'cn.m.air.v':'{a} ready of {b}','cn.m.team.v':'{a} aboard of {b}','cn.m.of':'{a} of {b}','cn.m.ba':'{a} active · {b} passive','cn.m.tip':'See the detail in Capabilities',
 'cn.sys.h':'SYSTEMS STATUS','cn.sys.HULL':'HULL','cn.sys.PROP':'PROP.','cn.sys.RADAR':'RADAR','cn.sys.RADIO':'RADIO','cn.sys.AIR':'AIR','cn.sys.TEAM':'TEAM','cn.sys.SONAR':'SONAR','cn.sys.ARM':'WEAP.','cn.sys.FUEL':'FUEL','cn.sys.MED':'MED.',
 'cn.sysn.HULL':'Hull','cn.sysn.PROP':'Propulsion','cn.sysn.RADAR':'Radar','cn.sysn.RADIO':'Radio and command link','cn.sysn.AIR':'Embarked aircraft','cn.sysn.TEAM':'Embarked teams','cn.sysn.SONAR':'Sonar','cn.sysn.ARM':'Weapons','cn.sysn.FUEL':'Fuel','cn.sysn.MED':'Medical team',
 'cn.sy.ok':'Operational','cn.sy.deg':'Degraded','cn.sy.ko':'Out of service','cn.sy.sel':'Selected','cn.sy.note':'Selecting a system shows its status; it is not damage.',
 'cn.sd.HULL':'Integrity {a} %','cn.sd.HULLd':'Integrity {a} %: damaged (speed × 0.6 and sensors × 0.75 under realistic rules)','cn.sd.PROP':'Slow speed, {a} handling','cn.sd.PROPd':'Speed reduced by damage (× 0.6)','cn.sd.RADAR':'Emitting · range {a} miles','cn.sd.RADARs':'Radar silence · range {a} miles; the unit cannot intercept',
 'cn.sd.RADIO':'Command link established','cn.sd.RADIOk':'Command network down: authorisation delays are longer','cn.sd.AIR':'{a}','cn.sd.TEAM':'{a}','cn.sd.SONAR':'Passive listening · {a} miles','cn.sd.ARM':'Shots {a} · defence {b} · torpedoes {c}','cn.sd.ARMe':'Shots spent','cn.sd.FUEL':'Endurance {a} s of {b} s','cn.sd.FUELl':'Low endurance: {a} s',
 'cn.c.sen':'Sensors','cn.c.arm':'Weapons and stocks','cn.c.air':'Embarked aircraft','cn.c.team':'Embarked teams','cn.c.link':'Link and network','cn.c.none':'None','cn.c.stock':'{a} of {b}',
 'cn.o.hold':'Hold position','cn.o.hold.d':'Stop the unit where it is',
 'cn.pz':'Time is suspended while you choose orders','cn.pz.d':'Close the panel (× or Escape) to let time run again.','cn.dos':'Full file','cn.cr':'Credits','cn.sil':'Silhouette: {a}','cn.ic':'Command icons: Lucide 1.17.0 (ISC)',
 'cn.cr.h':'Icon credits','cn.cr.t':'Command icons: Lucide 1.17.0, ISC licence (MIT notices for icons derived from Feather). Files and notice: assets/icons-ui folder of the repository.','l.cn.hold':'{a} holds position'});

/* ---------- icônes Lucide 1.17.0 (19 tracés, non modifiés, intégrés par build.py) ---------- */
const LUC=__LUCIDE__;
const lic=(n,s)=>`<svg class="lci" viewBox="0 0 24 24" width="${s||18}" height="${s||18}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${LUC[n]||LUC.minus}</svg>`;

/* ---------- état du panneau ---------- */
const CN={closed:null,tab:'sit',post:null,sys:null,focus:null,last:null};
/* le panneau est affiché pour l'unité contrôlée sélectionnée, sauf si le joueur l'a fermé ou ouvert le dossier complet */
function cnShown(u){return umOwns(u)&&CN.closed!==u&&(u.hp===undefined||u.hp>0)}
/* raison de pause dérivée : aucune variable à libérer, donc ni oubli ni reprise d'un pas entre deux panneaux.
   Hors tutoriel et hors tour par tour (le temps y est déjà commandé par le joueur). */
function cnHeld(){if(window.fogWatch)return false;return !!S&&!HOME&&!S.over&&!S.tuto&&S.tmode!=='turn'&&!(typeof CW!=='undefined'&&CW.cur)&&cnShown(S.sel)}
function cnReset(){CN.closed=null;CN.tab='sit';CN.post=null;CN.sys=null;CN.focus=null;CN.last=null}

/* ---------- silhouette : profil exact seulement (SILW), en SVG intégré recolorable (currentColor), contenus actifs retirés ---------- */
const SILC={};
function silClean(x){if(!/^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/.test(x))return null;return x.replace(/<\?xml[^>]*>/,'').replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi,'').replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi,'').replace(/(href|xlink:href)\s*=\s*("(?!#)[^"]*"|'(?!#)[^']*')/gi,'').replace(/<(title|desc)>[\s\S]*?<\/\1>/gi,'').replace(/<svg\b/,'<svg aria-hidden="true" focusable="false" class="cnsvg"')}
function cnSilLoad(f){if(SILC[f]!==undefined)return;SILC[f]=0;try{fetch(silBase()+f+'.svg').then(r=>r.ok?r.text():Promise.reject()).then(x=>{SILC[f]=silClean(x)||'err';if(UM)UM.last=''},()=>{SILC[f]='err'})}catch(_){SILC[f]='err'}}
function cnSil(u){const q=(typeof natOf==="function"&&natOf(u))?null:SILW[u.type];if(q){cnSilLoad(q[0]);const v=SILC[q[0]];if(v&&v!=='err')return `<span class="cnsil${/-top$/.test(q[0])?' top':''}" title="${esc(t('cn.sil',{a:q[1]+' · '+q[2]}))}">${v}</span>`}
 /* repli explicite : pictogramme tactique de l'unité, sombre sur le menthe (aucune silhouette inventée) */
 return `<span class="cnsil pic">${fzIcon(fzUnit(u),32)}</span>`}

/* ---------- libellés ---------- */
function cnDom(u){const T=UT[u.type];return T.off?'cy':T.sub?'sub':T.air?'air':T.land||T.fixed||u.type==='sof'?'land':'sea'}
function cnClass(u){const np=typeof natOf==='function'?natOf(u):null;if(np&&(np.cls||np.gen))return {cat:natCode(np,UT[u.type].code||''),cls:natName(np)};const c=u.cls&&NAVAL_CAT&&NAVAL_CAT.classes?NAVAL_CAT.classes.find(x=>x.id===u.cls):null;if(c)return {cat:c.hull||UT[u.type].code||'',cls:t('cn.cls',{a:c.name.replace(/^(LCS|DDG|CG|SSN|SSGN|LHD|LPD|T-AKE|T-ARC|MCM|CVN)\s+/,'')})};return {cat:UT[u.type].code||'',cls:t('u.'+u.type)}}
function cnHead(u){const k=cnClass(u),tag=[k.cat,k.cls].filter(Boolean).join(' · '),dom=t('cn.dom.'+cnDom(u));
 return `<div class="cnh"><span class="cntag" translate="no">${esc(tag)}</span><span class="cndom">${esc(dom)} · ${t('um.ami')}</span><button class="umx cnx" data-um="x" aria-label="${esc(t('cn.close'))}" title="${esc(t('cn.close.d'))}">${lic('x',18)}</button></div>
 <div class="cnplate"><h2 id="umName" translate="no">${esc(u.id)}</h2>${cnSil(u)}</div><div class="cnsep" aria-hidden="true"></div>`}

/* ---------- jauges (valeurs du moteur ; une donnée absente est retirée) ---------- */
function cnLink(u){if(svcDown('c2'))return{v:t('cn.link.cut'),bad:1};if(radK(u.type)&&u.active===false)return{v:t('cn.link.sil'),warn:1};const g=netGrp(u);if(g&&g.length>1)return{v:t('cn.link.net',{a:g.length,b:Math.round((netF(u)-1)*100)})};return{v:t('cn.link.ok')}}
function cnGauges(u){const T=UT[u.type],G=[],g=(ic,l,v,m,txt,st)=>G.push({ic,l,v,m,txt,st});
 if(u.hp!==undefined&&!T.off)g('shield',t('cn.g.hull'),u.hp,100,Math.round(u.hp)+' %',u.hp<=50?'bad':u.hp<100?'warn':'');
 if(T.air&&T.fuel&&u.fuel!==undefined){const f=Math.max(0,u.fuel),m=T.fuel*(S.supFuel||1);g('fuel',t('cn.g.fuel'),f,Math.max(m,f),Math.round(f)+' s',f<m*.25?'warn':'')}
 if(T.sub){g('anchor',t('cn.g.depth'),null,null,Math.round(uz(u))+' m','')}
 if(T.def)g('shield',t('cn.g.def'),u.def||0,T.def,(u.def||0)+'/'+T.def,(u.def||0)===0?'warn':'');
 if(T.ssm)g('send',t('cn.g.ssm'),u.ssm||0,T.ssm,(u.ssm||0)+'/'+T.ssm,(u.ssm||0)===0?'warn':'');
 if(T.torp&&(u.torp!==undefined))g('send',t('cn.g.torp'),u.torp||0,T.torp,(u.torp||0)+'/'+T.torp,'');
 if(T.buoys&&u.buoys!==undefined)g('life-buoy',t('cn.g.buoy'),u.buoys||0,T.buoys,String(u.buoys||0),'');
 if(!T.off){const L=cnLink(u);g('radio',t('cn.g.link'),null,null,L.v,L.bad?'bad':L.warn?'warn':'')}
 return window.fogWatch?G:G.slice(0,6)}
function cnGHtml(u){const G=cnGauges(u);if(!G.length)return '';return `<div class="cng">${G.map(x=>`<div class="cngi ${x.st}${x.m===null?' txt':''}"><div class="cngl">${lic(x.ic,16)}<span>${esc(x.l)}</span><b translate="no">${esc(x.txt)}</b></div>${x.m!==null?`<div class="cnbar" role="progressbar" aria-label="${esc(x.l)}" aria-valuemin="0" aria-valuemax="${Math.round(x.m)}" aria-valuenow="${Math.round(x.v)}"><i style="width:${clamp(x.v/(x.m||1))*100}%"></i></div>`:''}</div>`).join('')}</div>`}

/* ---------- postes de bord : fonctions de commandement, sans personnage ni effectif ---------- */
const CNP=[['CAP','user-round'],['NAV','compass'],['ING','settings-2'],['OPS','radar']];
function cnPost(u,k){const T=UT[u.type],R=[],r=(a,b)=>R.push([a,b]);
 if(k==='CAP'){r(t('cn.cap.ord'),unitTask(u));if(!S.guided){r(t('cn.cap.pos'),t('pos.'+S.posture));if(S.doc)r(t('cn.cap.doc'),t('doc.'+S.doc))}if(u.grpL)r(t('cn.cap.grp'),t('cn.cap.lead'));else if(u.grp)r(t('cn.cap.grp'),t('cn.cap.mem',{a:u.grp.lead}));if(u.react&&u.react.lvl)r(t('cn.cap.react'),t('react.'+u.react.lvl))}
 if(k==='NAV'){if(!T.fixed&&!T.off)r(t('cn.nav.slow'),t('cn.nav.slow.v'));const p=u.path&&u.path.length?u.path[u.path.length-1]:null;r(t('cn.nav.dest'),p?umBrg(u,{x:p[0]!==undefined?p[0]:p.x,y:p[1]!==undefined?p[1]:p.y}):t('cn.nav.none'));const I=typeof inrOf==='function'?inrOf(u.type):null;if(I)r(t('cn.nav.man'),t('inr.'+I.k));if(u.patrol&&u.patrol.length)r(t('cn.nav.pat'),t('cn.nav.pat.v',{a:u.patrol.length}))}
 if(k==='ING'){if(u.hp!==undefined)r(t('cn.ing.hull'),Math.round(u.hp)+' %');r(t('cn.ing.dmg'),u.hp!==undefined&&u.hp<=50?(S.real?t('cn.ing.dmg.v'):t('cn.ing.dmg.std')):t('cn.ing.none'));if(T.air&&T.fuel&&u.fuel!==undefined)r(t('cn.ing.fuel'),t('cn.ing.fuel.v',{a:Math.round(Math.max(0,u.fuel)),b:Math.round(T.fuel*(S.supFuel||1))}))}
 if(k==='OPS'){if(radK(u.type))r(t('cn.ops.rad'),t(u.active===false?'cn.ops.rad.off':'cn.ops.rad.on',{a:mi(covR(u))}));else r(t('cn.ops.rad'),t('cn.ops.na'));const so=typeof sonR==='function'?sonR(u):0;if(so)r(t('cn.ops.son'),t('v.mi',{a:mi(so)}));const g=netGrp(u);r(t('cn.ops.net'),g&&g.length>1?t('cn.link.net',{a:g.length,b:Math.round((netF(u)-1)*100)}):t('cn.link.solo'))}
 return R}
function cnPHtml(u){const sel=CN.post;return `<div class="cnsh"><span>${t('cn.p.h')}</span><span>${t('cn.p.sub')}</span></div><div class="cnp" role="group" aria-label="${esc(t('cn.p.h'))}">${CNP.map(([k,ic])=>`<button class="cnpi" data-um="post" data-v="${k}" aria-pressed="${sel===k}" aria-label="${esc(t('cn.p.tip',{a:t('cn.p.'+k),b:k}))}"><span class="cnpc" aria-hidden="true">${k}</span>${lic(ic,24)}<span class="cnpl">${esc(t('cn.p.'+k))}</span></button>`).join('')}</div>${sel?`<dl class="cnpd" aria-live="polite">${cnPost(u,sel).map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`:''}`}

/* ---------- raccourcis : six ordres, trois inspections ; une case n'existe que si la commande réelle existe ---------- */
const CNS={sea:['move','protect','hold','helo','team','rescue','watch','link','sys'],air:['move','buoy','hold','eng','torp','rtb','watch','link','sys'],sub:['move','depth','hold','ping','torp','follow','watch','link','sys'],land:['redep','hold','protect','use','team','rescue','watch','link','sys']};
const CNI={move:'navigation',redep:'navigation',protect:'shield',hold:'anchor',helo:'plus',team:'users',rescue:'life-buoy',buoy:'life-buoy',eng:'send',torp:'send',rtb:'ship',depth:'anchor',ping:'radio-tower',follow:'compass',use:'users',watch:'radar',link:'radio',sys:'wrench'};
function cnRescue(){return S.crises.find(c=>!c.closed&&!c.silent&&['sar','evac','hcloss'].includes(c.type))}
function cnIdle(u){return !(u.path&&u.path.length)&&!u.task&&!u.escort&&!(u.patrol&&u.patrol.length)&&!u.chase&&!u.seek&&!u.follow}
function cnSlot(u,k,C){const f=p=>C.find(p),c=(o)=>Object.assign({k,ic:CNI[k]},o);
 if(k==='watch'||k==='link'||k==='sys')return c({insp:1,ok:true});
 if(k==='move'){const x=f(q=>q.k==='move');return x?c({cmd:'move',ok:x.ok,why:x.why}):c({ok:false,na:1,why:t('cn.no.move')})}
 if(k==='redep'){const x=f(q=>q.k==='move');return x?c({cmd:'move',ok:x.ok,why:x.why}):c({ok:false,na:1,why:t('cn.no.holdfix')})}
 if(k==='protect'){const x=f(q=>q.k==='escort');return x?c({cmd:'escort',ok:x.ok,why:x.why,on:!!u.escort}):c({ok:false,na:1,why:t('cn.no.protect')})}
 if(k==='hold'){const T=UT[u.type];if(T.fixed||T.off||u.type==='sof')return c({ok:false,na:1,why:t('cn.no.holdfix')});const x=f(q=>q.k==='move');if(!x)return c({ok:false,na:1,why:t('cn.no.move')});if(!x.ok)return c({run:'hold',ok:false,why:x.why});return c({run:'hold',ok:!cnIdle(u),why:t('cn.no.hold')})}
 if(k==='helo'){const x=f(q=>q.k==='emb');const has=(u.air&&u.air.length)||UT[u.type].helo;if(!has)return c({ok:false,na:1,why:t('cn.no.helo')});return x?c({cmd:'emb',ok:x.ok!==false,why:x.why}):c({ok:false,why:t('cn.no.helo')})}
 if(k==='team'){const x=f(q=>q.k==='emb');if(u.teams&&u.teams.length)return x?c({cmd:'emb',ok:x.ok!==false,why:x.why}):c({ok:false,why:t('cn.no.team')});const sf=S.units.find(v=>v.type==='sof'&&v.aboard&&v.host===u.id);if(sf)return c({sel:sf.id,ok:true});return c({ok:false,na:1,why:t('cn.no.team')})}
 if(k==='rescue'){const cr=cnRescue();return cr?c({crisis:cr.id,ok:true}):c({ok:false,na:!UT[u.type].naval&&!UT[u.type].land,why:t('cn.no.rescue')})}
 if(k==='buoy'){const x=f(q=>q.k==='buoy');return x?c({cmd:'buoy',ok:x.ok,why:x.why}):c({ok:false,na:!UT[u.type].buoys,why:t('cn.no.buoy')})}
 if(k==='eng'){const x=f(q=>q.k==='eng');return x?c({cmd:'eng',ok:x.ok,why:x.why}):c({ok:false,na:1,why:t('cn.no.eng')})}
 if(k==='torp'){const x=f(q=>/^uact:torpu/.test(q.k));return x?c({cmd:x.k,ok:x.ok,why:x.why}):c({ok:false,na:!UT[u.type].torp,why:t('cn.no.torp')})}
 if(k==='rtb'){const x=f(q=>q.k==='rtb');return x?c({cmd:'rtb',ok:x.ok,why:x.why}):c({ok:false,na:1,why:t('cn.no.rtb')})}
 if(k==='depth'){const x=f(q=>q.k==='depth');return x?c({cmd:'depth',ok:x.ok!==false,why:x.why}):c({ok:false,na:1,why:t('cn.no.depth')})}
 if(k==='ping'){const x=f(q=>/^uact:ping:/.test(q.k));return x?c({cmd:x.k,ok:x.ok,why:x.why}):c({ok:false,why:t('cn.no.ping')})}
 if(k==='follow'){const x=f(q=>/^uact:follow/.test(q.k));return x?c({cmd:x.k,ok:x.ok,why:x.why,on:!!u.follow}):c({ok:false,why:t('cn.no.follow')})}
 if(k==='use'){const x=f(q=>/^uact:/.test(q.k));return x?c({cmd:x.k,ok:x.ok,why:x.why}):c({ok:false,why:t('cn.no.use')})}
 return c({ok:false,na:1,why:''})}
function cnSlots(u){const C=umCmds(u);return (CNS[cnDom(u)]||CNS.sea).map(k=>cnSlot(u,k,C))}
function cnSHtml(u){const L=cnSlots(u),st=UM.open&&UM.st&&UM.st.c?UM.st.c.k:null;return `<div class="cns" role="group" aria-label="${esc(t('cn.s.h'))}">${L.map((s,i)=>{const id='cnw'+i,act=s.on||(st&&s.cmd===st),cls=['cnsi',s.insp?'insp':'',s.na?'na':'',!s.ok&&!s.na?'off':'',act?(st&&s.cmd===st?'tg':'on'):''].filter(Boolean).join(' '),lab=t('cn.s.'+s.k+'.l')+(act?' · '+t(st&&s.cmd===st?'cn.st.tg':'cn.st.active'):'');
  return `<button class="${cls}" data-um="slot" data-v="${s.k}" data-tk="${UM.tok}" aria-label="${esc(lab)}" title="${esc(s.ok?lab:lab+' · '+(s.why||t('cn.st.na')))}" ${s.ok?'':`aria-disabled="true" aria-describedby="${id}"`} ${act?'aria-pressed="true"':''}>${lic(s.ic,18)}<span class="cnsl">${esc(t('cn.s.'+s.k))}</span>${s.ok?'':`<span class="sr" id="${id}">${esc(s.why||t('cn.st.na'))}</span>`}</button>`}).join('')}</div>`}

/* ---------- modules : moyens réels de l'unité (aucun emplacement inventé ; pas de cases « non affecté » : le jeu n'a pas d'emplacements configurables) ---------- */
function cnMods(u){const T=UT[u.type],M=[],m=(k,ic,v,sec)=>M.push({k,ic,v,sec});
 if(u.air&&u.air.length){const r=u.air.filter(a=>a.st==='aboard'&&!(a.readyAt>S.t)).length;m('air','plus',t('cn.m.air.v',{a:r,b:u.air.length}),'cnAir')}else if(T.helo){const h=S.units.find(v=>v.type==='helo'&&v.par===u.id&&v.x!==undefined);m('air','plus',t('cn.m.air.v',{a:h||u.heloUp?0:1,b:1}),'cnAir')}
 if(!T.off)m('link','radio',cnLink(u).v,'cnLink');
 if(u.teams&&u.teams.length){const r=u.teams.filter(x=>x.st==='aboard').length;m('team','users',t('cn.m.team.v',{a:r,b:u.teams.length}),'cnTeam')}
 if(T.buoys&&u.buoys!==undefined)m('buoy','life-buoy',typeof bStock==='function'?t('cn.m.ba',{a:bStock(u,'a'),b:bStock(u,'p')}):String(u.buoys),'cnArm');
 if(T.def)m('def','shield',t('cn.m.of',{a:u.def||0,b:T.def}),'cnArm');
 if(T.torp&&u.torp!==undefined)m('torp','send',t('cn.m.of',{a:u.torp||0,b:T.torp}),'cnArm');
 const so=typeof sonR==='function'?sonR(u):0;if(so&&T.sub)m('sonar','radio-tower',t('v.mi',{a:mi(so)}),'cnSen');
 if(T.air&&T.fuel&&u.fuel!==undefined&&!M.some(x=>x.k==='buoy'))m('fuel','fuel',Math.round(Math.max(0,u.fuel))+' s','cnArm');
 return M.slice(0,4)}
function cnMHtml(u){const M=cnMods(u);if(!M.length)return '<div class="cnm"></div>';return `<div class="cnm" role="group" aria-label="${esc(t('cn.m.h'))}">${M.map((x,i)=>`<button class="cnmi${i>1?' sm':''}" data-um="mod" data-v="${x.sec}" title="${esc(t('cn.m.tip'))}">${lic(x.ic,i>1?18:24)}<span class="cnml">${esc(t('cn.m.'+x.k))}</span><span class="cnmv" translate="no">${esc(x.v)}</span></button>`).join('')}</div>`}

/* ---------- état des systèmes : seulement les sous-systèmes que le modèle connaît ---------- */
function cnSys(u){const T=UT[u.type],L=[],s=(k,st,d)=>L.push({k,st,d});
 if(u.hp!==undefined&&!T.off)s('HULL',u.hp<=0?'ko':u.hp<=50?'deg':'ok',t(u.hp<=50?'cn.sd.HULLd':'cn.sd.HULL',{a:Math.round(u.hp)}));
 if(!T.off&&!T.fixed&&!T.air&&u.type!=='sof'){const I=typeof inrOf==='function'?inrOf(u.type):null,dg=S.real&&u.hp!==undefined&&u.hp<=50;s('PROP',dg?'deg':'ok',dg?t('cn.sd.PROPd'):t('cn.sd.PROP',{a:I?t('inr.'+I.k).split(/[ :]/)[0]:'—'}))}
 if(T.air&&T.fuel&&u.fuel!==undefined){const m=T.fuel*(S.supFuel||1),f=Math.max(0,u.fuel);s('FUEL',f<m*.25?'deg':'ok',f<m*.25?t('cn.sd.FUELl',{a:Math.round(f)}):t('cn.sd.FUEL',{a:Math.round(f),b:Math.round(m)}))}
 if(radK(u.type))s('RADAR',u.active===false?'deg':'ok',t(u.active===false?'cn.sd.RADARs':'cn.sd.RADAR',{a:mi(covR(u))}));
 const so=typeof sonR==='function'?sonR(u):0;if(so)s('SONAR','ok',t('cn.sd.SONAR',{a:mi(so)}));
 if(!T.off)s('RADIO',svcDown('c2')?'ko':'ok',t(svcDown('c2')?'cn.sd.RADIOk':'cn.sd.RADIO'));
 if(u.air&&u.air.length)s('AIR',u.air.every(a=>a.st==='lost')?'ko':'ok',t('cn.sd.AIR',{a:u.air.map(a=>a.id.replace(u.id+'-','')+' '+(typeof nvStL==='function'?nvStL(a):a.st)).join(' · ')}));
 if(u.teams&&u.teams.length){s('TEAM','ok',t('cn.sd.TEAM',{a:u.teams.map(x=>x.id.replace(u.id+'-','')+' '+(typeof nvTeamL==='function'?nvTeamL(x.kind):x.kind)+' · '+x.st).join(' · ')}));if(u.teams.some(x=>x.kind==='med'))s('MED','ok',t('cn.sd.TEAM',{a:u.teams.filter(x=>x.kind==='med').map(x=>x.id+' · '+x.st).join(' · ')}))}
 if(T.ssm||T.def||T.torp)s('ARM',T.ssm&&!(u.ssm>0)&&!(u.def>0)?'deg':'ok',t('cn.sd.ARM',{a:T.ssm?(u.ssm||0)+'/'+T.ssm:'—',b:T.def?(u.def||0)+'/'+T.def:'—',c:T.torp?(u.torp||0)+'/'+T.torp:'—'}));
 return window.fogWatch?L:L.slice(0,8)}
const CNSY={ok:'●',deg:'◆',ko:'✕'};
function cnSyHtml(u){const L=cnSys(u);if(!L.length)return '';const sel=L.find(x=>x.k===CN.sys);return `<div class="cnsy"><div class="cnsyh">${t('cn.sys.h')}</div><div class="cnsyg" role="group" aria-label="${esc(t('cn.sys.h'))}">${L.map(x=>`<button class="cnsyb ${x.st}" data-um="sys" data-v="${x.k}" aria-pressed="${CN.sys===x.k}" aria-label="${esc(t('cn.sysn.'+x.k)+' · '+t('cn.sy.'+x.st))}"><span aria-hidden="true">${CNSY[x.st]}</span>${esc(t('cn.sys.'+x.k))}</button>`).join('')}</div></div>${sel?`<p class="cnsyd ${sel.st}" aria-live="polite"><b>${esc(t('cn.sysn.'+sel.k))}</b> · ${esc(t('cn.sy.'+sel.st))} · ${esc(sel.d)}</p>`:''}`}

/* ---------- onglet Capacités : inventaire réel ---------- */
function cnCap(u){const T=UT[u.type],row=(a,b)=>`<div class="cnr"><span>${esc(a)}</span><b translate="no">${esc(b)}</b></div>`;let h='';
 h+=`<section id="cnSen" tabindex="-1"><h4>${t('cn.c.sen')}</h4>${unitSensors(u.type).map(([k,v])=>row(t(k),v)).join('')||row(t('cn.c.none'),'')}${radK(u.type)?row(t('cn.ops.net'),cnLink(u).v):''}</section>`;
 const A=[];if(T.ssm)A.push([t('arm.ssm'),t('cn.c.stock',{a:u.ssm||0,b:T.ssm})]);if(T.def)A.push([t('arm.def'),t('cn.c.stock',{a:u.def||0,b:T.def})]);if(T.torp)A.push([t('arm.torp'),t('cn.c.stock',{a:u.torp||0,b:T.torp})]);if(T.buoys&&u.buoys!==undefined)A.push([t('cn.g.buoy'),typeof bStock==='function'?t('cn.m.ba',{a:bStock(u,'a'),b:bStock(u,'p')}):String(u.buoys)]);
 h+=`<section id="cnArm" tabindex="-1"><h4>${t('cn.c.arm')}</h4>${A.map(([a,b])=>row(a,b)).join('')||row(t('cn.c.none'),'')}</section>`;
 if((u.air&&u.air.length)||T.helo)h+=`<section id="cnAir" tabindex="-1"><h4>${t('cn.c.air')}</h4>${u.air&&u.air.length?u.air.map(a=>row(a.id+' · '+(typeof nvAirL==='function'?nvAirL(a.kind):a.kind),typeof nvStL==='function'?nvStL(a):a.st)).join(''):row('MH-60R',u.heloUp?t('um.st.air'):t('um.st.ok'))}</section>`;
 if(u.teams&&u.teams.length)h+=`<section id="cnTeam" tabindex="-1"><h4>${t('cn.c.team')}</h4>${u.teams.map(x=>row(x.id+' · '+(typeof nvTeamL==='function'?nvTeamL(x.kind):x.kind),x.st)).join('')}</section>`;
 h+=`<section id="cnLink" tabindex="-1"><h4>${t('cn.c.link')}</h4>${row(t('cn.sysn.RADIO'),svcDown('c2')?t('cn.link.cut'):t('cn.link.ok'))}${typeof netHtml==='function'?netHtml(u):''}</section>`;
 return `<div class="cncap">${h}</div>`}

/* ---------- onglet Ordres : toutes les commandes de umCmds, plus « Tenir la position » ---------- */
function cnOrd(u){const C=umCmds(u),tabs=['ord','sen','arm'].filter(k=>C.some(c=>c.tab===k));let h='';const hold=cnSlot(u,'hold',C);
 tabs.forEach(k=>{h+=`<h4 class="umgh">${t('um.tab.'+k)}</h4><div class="umlist">${C.filter(c=>c.tab===k).sort((a,b)=>a.pr-b.pr).map(c=>umCmdBtn(c,C.indexOf(c))).join('')}${k==='ord'&&!hold.na?`<button class="umc" data-um="slot" data-v="hold" data-tk="${UM.tok}" ${hold.ok?'':'aria-disabled="true" aria-describedby="cnhw"'}>${lic('anchor',24)}<span class="umt"><span class="uml">${t('cn.o.hold')}</span>${hold.ok?`<span class="umd">${t('cn.o.hold.d')}</span>`:`<span class="umd umwhy" id="cnhw">${esc(hold.why)}</span>`}</span></button>`:''}</div>`});
 return h||`<p class="umq">${t('um.none')}</p>`}

/* ---------- corps du panneau (racine) ---------- */
function cnBody(u){const tabs=['sit','cap','ord'];if(!tabs.includes(CN.tab))CN.tab='sit';
 let h=cnGHtml(u)+cnPHtml(u);
 h+=`<div class="cnord">${lic('navigation',14)}<span>${t('cn.ord')}</span><b>${esc(unitTask(u))}</b>${!UT[u.type].fixed&&!UT[u.type].off?`<em>${t('cn.slow')}</em>`:''}</div>`;
 h+=`<div class="umtabs cntabs" role="tablist" aria-label="${esc(t('cn.tabs'))}">${tabs.map(k=>`<button role="tab" id="cnt-${k}" data-um="ctab" data-v="${k}" aria-selected="${CN.tab===k}" aria-controls="cnpanel" tabindex="${CN.tab===k?0:-1}">${t('cn.tab.'+k)}</button>`).join('')}</div>`;
 h+=`<div id="cnpanel" role="tabpanel" aria-labelledby="cnt-${CN.tab}">`;
 if(CN.tab==='sit')h+=`<div class="cnrack">${cnSHtml(u)}${cnMHtml(u)}</div>`;
 if(CN.tab==='cap')h+=cnCap(u);
 if(CN.tab==='ord')h+=cnOrd(u);
 return h+'</div>'+cnSyHtml(u)}
function cnFoot(u){return `${cnHeld()||pzHeld()?`<div class="cnpz" aria-live="polite">${lic('pause',16)}<span><b>${t('cn.pz')}</b><small>${t('cn.pz.d')}</small></span></div>`:''}<div class="cnfl">${umDisp()}<span class="cnlk"><button class="cnlink" data-um="dos">${t('cn.dos')}</button><button class="cnlink" data-um="cred">${t('cn.cr')}</button></span></div>`}

/* ---------- actions du panneau ---------- */
function cnFocusSec(id){CN.tab='cap';CN.focus=id;umRender(true);requestAnimationFrame(()=>{const e=document.getElementById(id);if(e){e.scrollIntoView({block:'nearest'});e.focus({preventScroll:true})}})}
function cnHold(u){const m=unitCmds(u,{x:u.x,y:u.y}).find(c=>c.id==='move');if(!m||!m.ok){umRefuse(m&&m.why);return false}UM.tok++;m.run();logm(t('l.cn.hold',{a:u.id}));return true}
function cnSlotGo(u,k,tok,btn){if(tok!==undefined&&+tok!==UM.tok)return;const s=cnSlots(u).find(x=>x.k===k)||(k==='hold'?cnSlot(u,'hold',umCmds(u)):null);if(!s)return;
 if(s.insp){if(k==='watch')cnFocusSec('cnSen');else if(k==='link')cnFocusSec('cnLink');else{CN.tab='sit';CN.sys=CN.sys||(cnSys(u)[0]||{}).k||null;umRender(true);requestAnimationFrame(()=>{const b=UM.el&&UM.el.querySelector('[data-um="sys"][aria-pressed="true"]');if(b)b.focus({preventScroll:true})})}return}
 if(!s.ok){UM.msg=t('um.refused',{a:s.why||t('cn.st.na')});sfx('bad');umRender(true);return}
 if(s.run==='hold'){if(UM.open)umClose('ok',true);if(cnHold(u)){if(typeof resumeAfterOrder==='function')resumeAfterOrder()}umRender(true);D();return}
 if(s.crisis){const c=S.crises.find(x=>x.id===s.crisis);if(c){S.sel=c;D()}return}
 if(s.sel){const v=S.units.find(x=>x.id===s.sel);if(v){S.sel=v;D()}return}
 if(s.cmd){if(!UM.open)umOpenMenu(u,null,btn);umExec(s.cmd,undefined,UM.tok)}}
/* clic dans le panneau (racine) : traité avant l'aiguillage de la version 59 */
function cnClick(b,u){const k=b.dataset.um;
 if(k==='post'){CN.post=CN.post===b.dataset.v?null:b.dataset.v;umRender(true);return true}
 if(k==='ctab'){CN.tab=b.dataset.v;CN.focus=null;umRender(true);requestAnimationFrame(()=>{const f=UM.el&&UM.el.querySelector('[data-um="ctab"][aria-selected="true"]');if(f)f.focus({preventScroll:true})});return true}
 if(k==='sys'){CN.sys=CN.sys===b.dataset.v?null:b.dataset.v;umRender(true);return true}
 if(k==='mod'){cnFocusSec(b.dataset.v);return true}
 if(k==='slot'){if(b.getAttribute('aria-disabled')==='true'){const s=cnSlots(u).find(x=>x.k===b.dataset.v)||cnSlot(u,b.dataset.v,umCmds(u));UM.msg=t('um.refused',{a:(s&&s.why)||t('cn.st.na')});sfx('bad');umRender(true);return true}cnSlotGo(u,b.dataset.v,b.dataset.tk,b);return true}
 if(k==='cred'){openMenu();setTimeout(()=>{DOPEN.silcr=true;DOPEN.cncr=true;if(typeof renderMenu==='function')renderMenu();const d=document.querySelector('#over details.cncr');if(d){d.open=true;d.scrollIntoView({block:'center'})}},0);return true}
 return false}
/* clavier : flèches dans les onglets */
function cnKeyTabs(e){const b=e.target.closest&&e.target.closest('[data-um="ctab"]');if(!b||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return false;const L=['sit','cap','ord'],i=L.indexOf(b.dataset.v),n=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3;CN.tab=L[n];umRender(true);requestAnimationFrame(()=>{const f=UM.el.querySelector('[data-um="ctab"][aria-selected="true"]');if(f)f.focus()});e.preventDefault();return true}

/* crédits du menu : icônes Lucide à la suite des silhouettes */
function cnCredits(){return `<details class="more audm cncr" ${dOpen('cncr')}><summary>${t('cn.cr.h')}</summary><p class="q" style="font-size:12px">${t('cn.cr.t')}</p></details>`}
