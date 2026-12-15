/* ===== v59 : interface desktop haute résolution (pack « FOGLINE Desktop Hi-Res V3 », 30 novembre 2026) =====
   Module inséré par build.py au marqueur DESKJS, dans la portée du script principal (S, UT, t, unitCmds, unitDosHtml, mapClick…).
   Il ne crée aucune règle : les commandes viennent de unitCmds et du dossier d'unité (unitDosHtml), qui sont la source des fiches ;
   leur exécution passe par le même aiguillage (data-a) ou par doAct. Il ne lit jamais la vérité d'une crise et n'emploie jamais R().
   Contenu : raisons de pause, polices locales, qualité de scène, en-tête et bande basse, journal, fiche compacte et panneau d'ordres, disque de vision. */

/* ---------- textes ---------- */
Object.assign(I18N.fr,{'sil.cr.h':'Crédits des silhouettes','sil.cr.t':'Silhouettes adaptées de sources Web (recadrage, monochrome). Fichiers, auteurs, sources et licences : dossier assets/silhouettes du dépôt.','um.sil':'Silhouette {a} · {b}','um.ami':'AMI','um.close':'Fermer','um.close.d':'Fermer le panneau : l’unité reste sélectionnée','um.orders':'Ordres','um.dos':'Dossier','um.card':'◂ Fiche compacte','um.state':'État','um.order':'Ordre','um.hp':'Intégrité','um.depth.f':'Immersion','um.fuel':'Autonomie',
 'um.tab.ord':'Ordres','um.tab.sen':'Capteurs','um.tab.arm':'Armement','um.all':'Tous les ordres','um.all.n':'{a} ordres','um.back':'Retour','um.cancel':'Annuler','um.confirm':'Confirmer','um.disp':'Affichage','um.vision':'Vision','um.det':'Détection',
 'um.none':'Aucun ordre direct : cette unité agit depuis les dossiers de crise.','um.gone':'Cet ordre n’est plus possible.','um.lost':'{a} n’est plus sous votre contrôle : panneau fermé.','um.refused':'Ordre refusé : {a}',
 'um.move':'Déplacer vers…','um.move.d':'Choisir une destination','um.move.da':'Choisir une zone','um.move.pt':'Point désigné · {a}','um.redep':'Redéployer vers…','um.redep.d':'Choisir un site accessible',
 'um.escort':'Escorter le convoi','um.escort.d':'Rester au contact du convoi','um.escort.off':'Cesser l’escorte','um.escort.offd':'L’unité reprend ses ordres',
 'um.pat':'Tracer une patrouille…','um.pat.d':'Désigner les points sur la carte','um.depth':'Changer de profondeur…','um.depth.d':'Immersion actuelle · {a} m','um.react':'Réaction aux contacts…','um.react.d':'Réglage actuel · {a}',
 'um.emb':'Moyens embarqués…','um.emb.d':'Appareils et équipes du bord','um.form':'Formation du groupe…','um.form.d':'Disposition autour du chef','um.buoy':'Larguer des bouées…','um.buoy.d':'{a} bouées à bord · puis un point sur la carte',
 'um.eng':'Engager un contact…','um.eng.d':'Choisir une piste à portée','um.eng.none':'Aucun contact engageable à portée','um.rtb':'Retour au porteur','um.rtb.d':'Rejoindre le bâtiment',
 'um.pt.h':'Choisissez un point sur la carte','um.pt.d':'Cliquez sur la mer ou sur la carte. Le temps reste arrêté pendant le choix.','um.pt.use':'Utiliser le point désigné · {a}','um.tg.h':'Choisissez une cible','um.tg.d':'Dans la liste ou sur la carte.','um.tg.row':'{a} · {b} milles · {c}',
 'um.leg.h':'Sur la carte','um.leg.d':'Suivez les consignes ci-dessous. Le temps reste arrêté jusqu’à la fin du tracé.','um.conf.h':'Confirmer l’ordre','um.conf.d':'Option à risque élevé : un second clic l’exécute.','um.pt.bad':'Point refusé : {a}','um.pt.sea':'choisissez un point de mer',
 'um.st.ok':'Opérationnel','um.st.dmg':'Avarié · {a} %','um.st.lost':'Perdu','um.st.air':'En vol','um.st.sub':'En immersion · {a} m','um.st.ref':'Remise en condition','um.st.aboard':'À bord de {a}','um.st.off':'Hors carte','um.st.land':'En position',
 'ts.run':'EN COURS · ×{a}','ts.pause':'PAUSE','ts.orders':'PAUSE — ORDRES','ts.turn':'TOUR PAR TOUR','ts.turnrun':'TOUR EN COURS','ts.over':'TERMINÉE','ts.held':'Le temps reprendra à la fermeture du panneau d’ordres.','ts.tip':'Mettre en pause ou reprendre (Espace)',
 'hd.jour':'Journal','hd.obj':'Objectifs','hd.clock':'Temps de mission écoulé','jr.h':'Journal','jr.ev':'Événements','jr.dec':'Décisions','jr.dec.n':'Aucune décision prise pour l’instant.','jr.dec.row':'{a} · {b}','jr.dec.open':'en cours','jr.dec.ok':'maîtrisée','jr.dec.ko':'perdue','jr.dec.wait':'réponse donnée, effet en attente','jr.note':'Les scores de décision détaillés (« Décision ou chance ? ») sont révélés au bilan, avec la vérité des crises.','jr.close':'Fermer le journal',
 'band.u':'Unités contrôlées','band.e':'Dernier événement','band.none':'Aucun événement','vis.lab':'Vision · {a} milles','qual.h':'Qualité de scène','qual.auto':'Automatique','qual.high':'Haute','qual.eco':'Économie','mn.qual':'Qualité de scène','mn.qual.auto':'Automatique','mn.qual.high':'Haute','mn.qual.eco':'Économie'});
Object.assign(I18N.en,{'sil.cr.h':'Silhouette credits','sil.cr.t':'Silhouettes adapted from Web sources (cropped, monochrome). Files, authors, sources and licences: assets/silhouettes folder of the repository.','um.sil':'{a} silhouette · {b}','um.ami':'FRIEND','um.close':'Close','um.close.d':'Close the panel: the unit stays selected','um.orders':'Orders','um.dos':'File','um.card':'◂ Compact card','um.state':'Status','um.order':'Order','um.hp':'Integrity','um.depth.f':'Depth','um.fuel':'Endurance',
 'um.tab.ord':'Orders','um.tab.sen':'Sensors','um.tab.arm':'Weapons','um.all':'All orders','um.all.n':'{a} orders','um.back':'Back','um.cancel':'Cancel','um.confirm':'Confirm','um.disp':'Display','um.vision':'Vision','um.det':'Detection',
 'um.none':'No direct order: this unit acts from crisis files.','um.gone':'This order is no longer possible.','um.lost':'{a} is no longer under your control: panel closed.','um.refused':'Order refused: {a}',
 'um.move':'Move to…','um.move.d':'Choose a destination','um.move.da':'Choose an area','um.move.pt':'Designated point · {a}','um.redep':'Redeploy to…','um.redep.d':'Choose a reachable site',
 'um.escort':'Escort the convoy','um.escort.d':'Stay in contact with the convoy','um.escort.off':'Stop escorting','um.escort.offd':'The unit resumes its orders',
 'um.pat':'Draw a patrol…','um.pat.d':'Designate the points on the map','um.depth':'Change depth…','um.depth.d':'Current depth · {a} m','um.react':'Contact reaction…','um.react.d':'Current setting · {a}',
 'um.emb':'Embarked assets…','um.emb.d':'Aircraft and teams on board','um.form':'Group formation…','um.form.d':'Layout around the leader','um.buoy':'Drop buoys…','um.buoy.d':'{a} buoys on board · then a point on the map',
 'um.eng':'Engage a contact…','um.eng.d':'Choose a track in range','um.eng.none':'No contact can be engaged in range','um.rtb':'Return to ship','um.rtb.d':'Rejoin the ship',
 'um.pt.h':'Choose a point on the map','um.pt.d':'Click on the sea or on the map. Time stays stopped while you choose.','um.pt.use':'Use the designated point · {a}','um.tg.h':'Choose a target','um.tg.d':'From the list or on the map.','um.tg.row':'{a} · {b} miles · {c}',
 'um.leg.h':'On the map','um.leg.d':'Follow the steps below. Time stays stopped until the drawing ends.','um.conf.h':'Confirm the order','um.conf.d':'High-risk option: a second click carries it out.','um.pt.bad':'Point refused: {a}','um.pt.sea':'choose a point at sea',
 'um.st.ok':'Operational','um.st.dmg':'Damaged · {a} %','um.st.lost':'Lost','um.st.air':'Airborne','um.st.sub':'Submerged · {a} m','um.st.ref':'Turnaround','um.st.aboard':'Aboard {a}','um.st.off':'Off map','um.st.land':'In position',
 'ts.run':'RUNNING · ×{a}','ts.pause':'PAUSED','ts.orders':'PAUSED — ORDERS','ts.turn':'TURN BY TURN','ts.turnrun':'TURN RUNNING','ts.over':'ENDED','ts.held':'Time resumes when the order panel closes.','ts.tip':'Pause or resume (Space)',
 'hd.jour':'Log','hd.obj':'Objectives','hd.clock':'Mission time elapsed','jr.h':'Log','jr.ev':'Events','jr.dec':'Decisions','jr.dec.n':'No decision taken yet.','jr.dec.row':'{a} · {b}','jr.dec.open':'ongoing','jr.dec.ok':'contained','jr.dec.ko':'lost','jr.dec.wait':'response given, effect pending','jr.note':'Detailed decision scores (“Decision or luck?”) are revealed at the debrief, with the truth of each crisis.','jr.close':'Close the log',
 'band.u':'Controlled units','band.e':'Latest event','band.none':'No event','vis.lab':'Vision · {a} miles','qual.h':'Scene quality','qual.auto':'Automatic','qual.high':'High','qual.eco':'Economy','mn.qual':'Scene quality','mn.qual.auto':'Automatic','mn.qual.high':'High','mn.qual.eco':'Economy'});

/* ---------- raisons de pause ----------
   Une raison appartient à son propriétaire (ex. « menu:3 ») ; tant qu'il en reste une, la boucle ne joue aucun pas de simulation.
   Acquérir et libérer sont idempotents ; la caméra et l'interface continuent ; la reprise ne rattrape pas le temps réel écoulé.
   Ces raisons ne consomment pas la réserve de pause : un menu ne coûte aucune ressource abstraite. */
const PZ=new Map();
function pzHold(r){if(!PZ.has(r))PZ.set(r,performance.now())}
function pzFree(r){return PZ.delete(r)}
function pzHeld(){return PZ.size>0||(typeof cnHeld==='function'&&cnHeld())}
function pzClear(){PZ.clear()}

/* ---------- réglages d'affichage : disque de vision, contours de détection, qualité de scène ---------- */
const DISP=(()=>{let d={vision:true,det:true};try{const j=JSON.parse(localStorage.getItem('seuil.disp')||'null');if(j)d={vision:j.vision!==false,det:j.det!==false}}catch(_){}return d})();
function dispSet(k,v){DISP[k]=!!v;try{localStorage.setItem('seuil.disp',JSON.stringify(DISP))}catch(_){}D()}
const VIS={fill:'rgba(136,212,224,0.18)',line:'#88D4E0',a3:.18};
let QUAL=(()=>{try{const q=localStorage.getItem('seuil.qual');return['auto','high','eco'].includes(q)?q:'auto'}catch(_){return'auto'}})();
/* ratio de pixels choisi : la taille des textes reste en pixels CSS ; seul le buffer de la scène suit la densité */
function qualPR(max){const d=window.devicePixelRatio||1;return QUAL==='eco'?1:Math.min(max,d)}
function qualPR3(ph){const d=window.devicePixelRatio||1;if(QUAL==='eco')return 1;return Math.min(QUAL==='high'?2:ph?1.25:1.5,d)}
function qualSet(q){if(!['auto','high','eco'].includes(q))return;QUAL=q;try{localStorage.setItem('seuil.qual',q)}catch(_){}resize();D()}
/* suivi du ratio : changement d'écran ou zoom de la page (matchMedia se réarme sur la nouvelle valeur) */
(function dprWatch(){if(!window.matchMedia)return;let m=null;const arm=()=>{try{if(m)m.removeEventListener('change',on);m=matchMedia('(resolution: '+(window.devicePixelRatio||1)+'dppx)');m.addEventListener('change',on)}catch(_){}},on=()=>{resize();arm()};arm()})();

/* ---------- polices locales (Inter, IBM Plex Mono ; licences OFL dans assets/fonts) ----------
   Servies à côté de la page, comme les illustrations ; sans elles, les polices système prennent le relais (le jeu reste lisible pendant le chargement). */
const FONTS={base:()=>window.__fontBase!==undefined?window.__fontBase:(/\/proto\/[^\/]*$/.test(location.pathname)?'../':'')+'assets/fonts/',ok:0,err:0};
(function deskFonts(){if(!window.FontFace||!document.fonts)return;[['Inter','Inter.ttf',{weight:'100 900',display:'swap'}],['IBM Plex Mono','IBMPlexMono.ttf',{weight:'400',display:'swap'}]].forEach(([f,u,o])=>{try{const ff=new FontFace(f,'url('+FONTS.base()+u+')',o);document.fonts.add(ff);ff.load().then(()=>{FONTS.ok++},()=>{FONTS.err++})}catch(_){FONTS.err++}})})();

/* ---------- état du panneau d'unité ---------- */
const UM={inst:0,open:false,uid:null,tab:'ord',st:null,stk:[],pt:null,was:null,msg:'',dos:false,tok:0,last:'',el:null,box:null,lastSel:null};
/* window.__noUM (page de test seulement) garde l'ancien dossier et l'ancien mini-menu pour les tests antérieurs ; uiv59.js le remet à 0 */
const deskOn=()=>!window.__noUM&&!HOME&&!!S&&!S.over&&window.innerWidth>980;
/* une unité contrôlée : dans l'ordre de bataille du joueur (les droits de contrôle de la mission sont ceux de S.units) */
const umCtl=u=>!!u&&!!UT[u.type]&&!!S&&S.units.includes(u);
const umOwns=sel=>deskOn()&&umCtl(sel)&&!UM.dos;
const umOpen=()=>UM.open;
const umUnit=()=>UM.uid&&S?S.units.find(u=>u.id===UM.uid):null;
const umDosBack=()=>`<button class="btn umback" data-a="umcard">${t('um.card')}</button>`;
let UMX=null;
function deskReset(){pzClear();if(typeof cnReset==='function')cnReset();UM.open=false;UM.uid=null;UM.st=null;UM.stk=[];UM.pt=null;UM.msg='';UM.dos=false;UM.last='';JR.open=false;if(UM.el)UM.el.hidden=true;const j=document.getElementById('jpan');if(j)j.hidden=true}

/* ---------- icônes (traits simples, 24 px, couleur du texte) ---------- */
const UMI={move:'M5 19L19 5M10 5h9v9',depth:'M6 4v16M3 7l3-3 3 3M3 17l3 3 3-3M12 7h9M12 12h9M12 17h9',ping:'M8 12h2M5 8a6 6 0 0 0 0 8M2 5a10 10 0 0 0 0 14M14 12h8',shield:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',loop:'M4 12a8 8 0 0 1 14-5l2-2v6h-6l2-2a5 5 0 1 0 1 6',
 stop:'M7 7h10v10H7z',buoy:'M12 3v10M8 7h8M12 13l-4 8h8z',radar:'M12 12l7-7M5 19a10 10 0 0 1 14-14M8 16a5 5 0 0 1 8-8',target:'M12 3v5M12 16v5M3 12h5M16 12h5M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',back:'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
 group:'M8 8a3 3 0 1 0 0 .1M16 8a3 3 0 1 0 0 .1M3 20c0-3 2-5 5-5s5 2 5 5M11 20c0-3 2-5 5-5s5 2 5 5',heli:'M3 6h18M12 6v4M6 12h9a3 3 0 0 1 0 6H8zM15 15h6',follow:'M4 12h10M10 7l5 5-5 5M18 6v12',list:'M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1',dot:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',chev:'M9 5l7 7-7 7',close:'M6 6l12 12M18 6L6 18',
 torp:'M3 12h14l4-3v6l-4-3M7 9v6'};
const umIc=(k,c)=>`<svg class="umi${c?' '+c:''}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="${UMI[k]||UMI.dot}"/></svg>`;
const esc=x=>String(x===undefined||x===null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- commandes de l'unité ----------
   Les boutons du dossier d'unité (unitDosHtml) sont lus tels quels : même libellé, même état, même raison, même action (data-a, data-v).
   S'y ajoutent le déplacement et le retour de unitCmds, et l'engagement d'un contact (lignes d'allocation de shipActions). Une capacité
   absente ne produit aucune commande ; une indisponibilité temporaire garde sa raison. */
function umHarv(u){const tp=document.createElement('template');try{tp.innerHTML=unitDosHtml(u)}catch(_){return[]}return [...tp.content.querySelectorAll('[data-a]')].map(b=>{const c=b.cloneNode(true),sm=[...c.querySelectorAll('small')].map(x=>x.textContent.trim()).filter(Boolean).join(' · ');c.querySelectorAll('small').forEach(x=>x.remove());const ds=b.closest('details'),sum=ds&&ds.querySelector('summary');return{a:b.dataset.a,v:b.dataset.v===undefined?'':b.dataset.v,label:c.textContent.replace(/\s+/g,' ').trim(),det:sm,dis:b.disabled||b.getAttribute('aria-disabled')==='true',ttl:b.title||'',sec:sum?sum.textContent.trim():'',on:b.classList.contains('on')}})}
const UMSKIP=new Set(['selC','bmode','bpat','bdep','bcancel','patundo','patcancel','patgo','umcard','fzleg']);
const UMEMB=new Set(['nvl','nvlt','tdep','tdrop','trec','nvres','nvall','helo']);
function umEng(u){if(S.guided&&!S.tuto&&false)return[];const L=[];S.ships.forEach(s=>{if(!s.visible||s.gone)return;let A=[];try{A=shipActions(s)}catch(_){return}const x=A.find(a=>a.id==='fu:'+u.id);if(x)L.push({s,x,d:dist(u,s)})});return L.sort((a,b)=>a.d-b.d)}
function umCmds(u){const T=UT[u.type],C=[],H=umHarv(u),by=a=>H.filter(h=>h.a===a),one=a=>H.find(h=>h.a===a),used=new Set();
 const add=o=>{C.push(Object.assign({tab:'ord',ok:true,why:'',det:'',ic:'dot',pr:50},o))},X=h=>{used.add(h);return{a:h.a,v:h.v}},opt=h=>({label:h.label,det:h.dis?'':h.det,ok:!h.dis,why:h.dis?(h.det||h.ttl):'',on:h.on,d:X(h)});
 /* déplacement */
 if(T.fixed){const L=by('redep');if(L.length)add({k:'move',ic:'move',label:t('um.redep'),det:t('um.redep.d'),pr:1,opts:L.map(opt)})}
 else{let m=null;try{m=unitCmds(u,{x:u.x,y:u.y}).find(c=>c.id==='move')}catch(_){}if(m)add({k:'move',ic:'move',label:t('um.move'),det:UM.pt&&UM.uid===u.id?t('um.move.pt',{a:umBrg(u,UM.pt)}):t(T.air?'um.move.da':'um.move.d'),ok:m.ok,why:m.why||'',pr:1,param:'pt'})}
 /* ordres propres au dossier */
 const e=one('escort');if(e)add({k:'escort',ic:'shield',label:t(u.escort?'um.escort.off':'um.escort'),det:t(u.escort?'um.escort.offd':'um.escort.d'),pr:3,d:X(e)});
 const z=by('zcmd');if(z.length)add({k:'depth',ic:'depth',label:t('um.depth'),det:t('um.depth.d',{a:Math.round(typeof uz==='function'?uz(u):0)}),pr:2,opts:z.map(opt)});
 const pn=one('patnew');if(pn)add({k:'pat',ic:'loop',label:t('um.pat'),det:t('um.pat.d'),pr:6,leg:'pat',d:X(pn)});
 const ps=one('patstop');if(ps)add({k:'patstop',ic:'stop',label:ps.label,det:ps.det,pr:5,d:X(ps)});
 const E=H.filter(h=>UMEMB.has(h.a));if(E.length)add({k:'emb',ic:'heli',label:t('um.emb'),det:t('um.emb.d'),pr:7,opts:E.map(opt)});
 const rc=one('helorec');if(rc)add({k:'rtb',ic:'back',label:rc.label||t('um.rtb'),det:rc.det||t('um.rtb.d'),ok:!rc.dis,why:rc.dis?rc.det:'',pr:2,d:X(rc)});
 else if(u.type==='helo'){let r=null;try{r=unitCmds(u,{x:u.x,y:u.y}).find(c=>c.id==='rtb')}catch(_){}if(r)add({k:'rtb',ic:'back',label:t('um.rtb'),det:t('um.rtb.d'),ok:r.ok,why:r.why||'',pr:2,run:'rtb'})}
 const R=by('react');if(R.length){const cur=R.find(h=>h.on);add({k:'react',ic:'eye',label:t('um.react'),det:cur?t('um.react.d',{a:cur.label}):'',pr:9,opts:R.map(opt)})}
 ['grpform','grpbreak','grpleave'].forEach(a=>{const h=one(a);if(h)add({k:a,ic:'group',label:h.label.replace(/\s·\s[A-Z]$/,''),det:h.dis?'':h.det,ok:!h.dis,why:h.dis?h.det:'',pr:10,d:X(h)})});
 const F=by('grpf');if(F.length)add({k:'form',ic:'group',label:t('um.form'),det:t('um.form.d'),pr:11,opts:F.map(opt)});
 /* capteurs */
 const em=one('emcon');if(em)add({k:'emcon',tab:'sen',ic:'radar',label:em.label,det:em.det,pr:2,d:X(em)});
 const bg=one('bgo');if(bg){X(bg);add({k:'buoy',tab:'sen',ic:'buoy',label:t('um.buoy'),det:bg.dis?'':t('um.buoy.d',{a:u.buoys||0}),ok:!bg.dis,why:bg.dis?bg.det:'',pr:3,leg:'buoy'})}
 /* actions de crise propres à l'unité (lutte sous-marine, emplois de la force spéciale) : même service que la fiche (uact) */
 by('uact').forEach(h=>{const aid=String(h.v).split('|')[1]||'',p=aid.split(':')[0],tab=p==='torpu'?'arm':['ping','pingp','follow','seek'].includes(p)?'sen':'ord',ic={torpu:'torp',ping:'ping',pingp:'ping',follow:'follow',seek:'target'}[p]||'dot';add({k:'uact:'+aid,tab,ic,label:h.label,det:h.dis?'':h.det,ok:!h.dis,why:h.dis?h.det:'',pr:{ping:1,torpu:1,follow:4,seek:5,pingp:6}[p]||2,d:X(h)})});
 /* armement : engager un contact (lignes d'allocation de tir du dossier de contact, même service) */
 if((T.ssm||u.ssm)&&!T.off){const L=umEng(u),ok=L.some(c=>c.x.ok);add({k:'eng',tab:'arm',ic:'target',label:t('um.eng'),det:ok?t('um.eng.d'):'',ok,why:ok?'':(L.length?(L[0].x.why||t('um.eng.none')):t('um.eng.none')),pr:2,param:'tg'})}
 /* tout autre bouton du dossier reste accessible dans « Tous les ordres » */
 H.forEach(h=>{if(used.has(h)||UMSKIP.has(h.a)||h.a==='helorec'||h.a==='uact')return;if(C.some(c=>c.d&&c.d.a===h.a&&c.d.v===h.v))return;add({k:'x:'+h.a+':'+h.v,ic:'dot',label:h.label,det:h.dis?'':h.det,ok:!h.dis,why:h.dis?h.det:'',pr:60,d:X(h)})});
 return C}
function umBrg(u,p){const d=Math.hypot(p.x-u.x,p.y-u.y),b=Math.round((Math.atan2(p.x-u.x,-(p.y-u.y))*180/Math.PI+360)%360)%360;return String(b).padStart(3,'0')+'° · '+t('v.mi',{a:mi(d)})}

/* ---------- ouverture et fermeture ---------- */
/* entrée logique unique : clic droit, bouton Ordres, touche O ou Maj+F10, appui long */
function umFromCtx(e,kb){const u=S.sel;if(!umCtl(u))return false;CN.tab='ord';CN.closed=null;let pt=null;if(!kb&&e&&e.clientX!==undefined){const r=cv.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top,w=V3D.on?s3dW(sx,sy):toWorld(sx,sy);if(w)pt={x:w[0],y:w[1]}}umOpenMenu(u,pt,kb?document.activeElement:null);return true}
function umOpenMenu(u,pt,was){if(!umCtl(u)||!deskOn())return false;const same=UM.open&&UM.uid===u.id;if(!same){if(UM.open)umClose('swap',true);UM.inst++;UM.tab='ord';UM.was=was||document.activeElement}UM.open=true;UM.uid=u.id;UM.dos=false;UM.st=null;UM.stk=[];UM.pt=pt||null;UM.msg='';/* la raison de pause est prise avant le prochain pas de simulation */pzHold('menu:'+UM.inst);if(typeof ctxHide==='function')ctxHide();umRender(true);umFocus();D();return true}
function umClose(why,keep){const was=UM.was;if(UM.st&&UM.st.k==='leg'){if(patrolEdit&&UM.st.c.leg==='pat')patrolEdit=null;if(buoyEdit&&UM.st.c.leg==='buoy')buoyEdit=null}pzFree('menu:'+UM.inst);UM.open=false;UM.st=null;UM.stk=[];UM.pt=null;UM.msg=why==='lost'?UM.msg:'';UM.last='';if(keep)return;umRender(true);/* le focus revient au déclencheur */requestAnimationFrame(()=>{let f=null;if(was&&was.dataset&&was.dataset.um==='open')f=UM.el&&UM.el.querySelector('[data-um="open"]');else if(was&&document.contains(was)&&was!==document.body)f=was;if(!f&&UM.el&&!UM.el.hidden)f=UM.el.querySelector('[data-um="open"]');if(f&&f.focus)f.focus({preventScroll:true})});D()}
function umFocus(){requestAnimationFrame(()=>{if(!UM.el)return;const f=UM.el.querySelector('.umb [data-um]:not([aria-disabled="true"]),.umb [data-um]');if(f)f.focus({preventScroll:true})})}
function umPush(st){UM.stk.push(UM.st);UM.st=st;UM.msg='';UM.tok++;UM.top=1;umRender(true);umFocus()}
function umBack(){if(UM.st&&UM.st.k==='leg'){if(UM.st.c.leg==='pat'&&patrolEdit)umDispatch({a:'patcancel'});if(UM.st.c.leg==='buoy'&&buoyEdit)umDispatch({a:'bcancel'})}UM.st=UM.stk.length?UM.stk.pop():null;UM.msg='';UM.tok++;UM.top=1;umRender(true);umFocus()}

/* ---------- exécution ----------
   Avant chaque envoi, la commande est recalculée pour l'unité (droits, capacité, stock, portée, liaison) : un état périmé est refusé avec sa raison,
   le contexte et la pause restent. Un jeton par étape empêche une double validation d'envoyer deux ordres. */
function umDispatch(d){if(!UMX){UMX=document.createElement('div');UMX.hidden=true;UMX.id='umx';document.body.appendChild(UMX)}const b=document.createElement('button');b.type='button';b.dataset.a=d.a;if(d.v!==undefined&&d.v!=='')b.dataset.v=d.v;UMX.appendChild(b);b.click();b.remove()}
function umFind(u,k){return umCmds(u).find(c=>c.k===k)}
function umRefuse(why){UM.msg=t('um.refused',{a:why||t('um.gone')});sfx('bad');if(typeof audReject==='function')try{audReject({kind:'cmd'})}catch(_){}umRender(true)}
function umExec(k,oi,tok){if(tok!==undefined&&+tok!==UM.tok)return;UM.tok++;const u=umUnit();if(!umCtl(u)||!usable(u)&&k!=='emb'){umLost(u);return}if(S.sel!==u)S.sel=u;const c=umFind(u,k);if(!c){umRefuse(t('um.gone'));return}
 if(oi!==undefined){const o=c.opts&&c.opts[+oi];if(!o){umRefuse(t('um.gone'));return}if(!o.ok){umRefuse(o.why);return}umDispatch(o.d);umDone();return}
 if(!c.ok){umRefuse(c.why);return}
 if(c.opts){umPush({k:'opts',c});return}if(c.param==='pt'){umPush({k:'pt',c});return}if(c.param==='tg'){umPush({k:'tg',c});return}
 if(c.leg){umPush({k:'leg',c,go:false});if(c.d){umDispatch(c.d);UM.st.go=true}umRender(true);return}
 if(c.run==='rtb'){const r=unitCmds(u,{x:u.x,y:u.y}).find(x=>x.id==='rtb');if(!r||!r.ok){umRefuse(r&&r.why);return}r.run();umDone();return}
 if(c.d){umDispatch(c.d);umDone();return}umRefuse()}
function umDone(){if(typeof resumeAfterOrder==='function')resumeAfterOrder();umClose('ok')}
function umLost(u){UM.msg=t('um.lost',{a:UM.uid||''});logm(UM.msg,1);umClose('lost')}
/* point désigné : déplacement (unitCmds recalculé au point) */
function umPoint(x,y){const u=umUnit();if(!umCtl(u)){umLost(u);return}const st=UM.st;if(!st||st.k!=='pt')return;let m=null;try{m=unitCmds(u,{x,y}).find(c=>c.id==='move')}catch(_){}if(!m||!m.ok){umRefuse(m&&m.why);return}if(!UT[u.type].air&&!UT[u.type].fixed&&!seaAt(x,y)&&!nearSea(x,y)){UM.msg=t('um.pt.bad',{a:t('um.pt.sea')});sfx('bad');umRender(true);return}UM.tok++;m.run();umClose('ok')}
/* cible : engagement par la ligne d'allocation de tir ; une option à risque élevé garde la confirmation de la version 4 */
function umTarget(sid,conf,tok){if(tok!==undefined&&+tok!==UM.tok)return;const u=umUnit();if(!umCtl(u)){umLost(u);return}const L=umEng(u),c=L.find(q=>q.s.id===sid);if(!c){umRefuse(t('um.eng.none'));return}if(!c.x.ok){umRefuse(c.x.why);return}
 if(!conf&&confOn()&&!window.__NOCONF&&actHigh(c.s,c.x)){umPush({k:'conf',sid});return}UM.tok++;if(doAct(c.x))resumeAfterOrder();umClose('ok')}

/* ---------- clic sur la carte et clavier ---------- */
function umMapClick(e,x,y,sx,sy){if(!UM.open)return false;const u=umUnit();if(!umCtl(u)){umLost(u);return true}const st=UM.st;
 if(st&&st.k==='leg')return false;/* tracé de patrouille ou pose de bouées : la carte garde ses règles */
 if(st&&st.k==='pt'){umPoint(x,y);return true}
 if(st&&st.k==='tg'){let o=null;try{o=V3D.on?v3dHit(sx,sy):pickAt(sx,sy)}catch(_){}if(o&&o.hyp===SHIPHYP)umTarget(o.id);else{UM.msg=t('um.tg.d');umRender(true)}return true}
 /* le clic qui ferme le menu est consommé : ni ordre, ni sélection ; v62 : le panneau de commandement reste */
 umClose('out',true);umRender(true);return true}
function umKey(e){if(window.fogWatch&&!UM.open)return false;if(!deskOn()||e.code!=='Escape')return false;if(UM.open){if(UM.st){umBack();if(!UM.st){umClose('back',true);umRender(true)}}else{umClose('esc',true);CN.closed=S.sel;umRender(true);D()}return true}if(S&&cnShown(S.sel)){CN.closed=S.sel;umRender(true);D();return true}return false}

/* ---------- rendu ---------- */
function umState(u){const T=UT[u.type];if(!usable(u)&&(u.hp||0)<=0)return t('um.st.lost');if(u.aboard)return t('um.st.aboard',{a:u.host||''});if(T.off)return t('um.st.off');if(u.ready>S.t)return t('um.st.ref');if(u.hp!==undefined&&u.hp<100&&u.hp<=50)return t('um.st.dmg',{a:Math.round(u.hp)});if(T.sub)return t('um.st.sub',{a:Math.round(typeof uz==='function'?uz(u):0)});if(T.air)return t('um.st.air');if(T.land)return t('um.st.land');return t('um.st.ok')}
function umFacts(u){const T=UT[u.type],L=[[t('um.state'),umState(u)],[t('um.order'),unitTask(u)]];if(T.air&&T.fuel&&u.fuel!==undefined)L.push([t('um.fuel'),Math.max(0,Math.round(u.fuel))+' s']);else if(u.hp!==undefined&&!T.off)L.push([t('um.hp'),Math.round(u.hp)+' %']);return `<dl class="umf">${L.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`}
function umHead(u){return cnHead(u)}
function umCmdBtn(c,i,sub){const dis=!c.ok,id='umw'+i;return `<button class="umc" data-um="${sub?'opt':'cmd'}" data-k="${esc(c.k)}" ${sub?`data-o="${i}"`:''} data-tk="${UM.tok}" ${dis?`aria-disabled="true" aria-describedby="${id}"`:''} ${c.on?'aria-pressed="true"':''}>${umIc(c.ic||'dot')}<span class="umt"><span class="uml">${esc(c.label)}</span>${dis?`<span class="umd umwhy" id="${id}">${esc(c.why||t('um.gone'))}</span>`:c.det?`<span class="umd">${esc(c.det)}</span>`:''}</span>${!sub&&(c.opts||c.param||c.leg)?umIc('chev','umch'):''}</button>`}
function umDisp(){return `<div class="umdisp" role="group" aria-label="${esc(t('um.disp'))}"><span class="umdl">${t('um.disp')}</span><label><input type="checkbox" data-um="vis" ${DISP.vision?'checked':''}> ${t('um.vision')}</label><label><input type="checkbox" data-um="det" ${DISP.det?'checked':''}> ${t('um.det')}</label></div>`}
function umBody(u){const st=UM.st;let h='';const C=umCmds(u),tabs=['ord','sen','arm'].filter(k=>C.some(c=>c.tab===k));if(!tabs.includes(UM.tab))UM.tab=tabs[0]||'ord';
 if(!st){h+=umFacts(u);if(!C.length)return h+`<p class="umq">${t('um.none')}</p>`;if(tabs.length>1)h+=`<div class="umtabs" role="tablist">${tabs.map(k=>`<button role="tab" data-um="tab" data-v="${k}" aria-selected="${UM.tab===k}">${t('um.tab.'+k)}</button>`).join('')}</div>`;
  const L=C.filter(c=>c.tab===UM.tab).sort((a,b)=>a.pr-b.pr),top=L.slice(0,3);h+=`<div class="umlist">${top.map(c=>umCmdBtn(c,C.indexOf(c))).join('')}</div>`;if(C.length>top.length)h+=`<button class="ummore" data-um="all">${umIc('list')}<span>${t('um.all')}</span><small>${t('um.all.n',{a:C.length})}</small>${umIc('chev','umch')}</button>`;return h}
 const nav=`<div class="umnav"><button class="btn" data-um="back">${umIc('back')} ${t('um.back')}</button><button class="btn" data-um="cancel">${t('um.cancel')}</button></div>`;
 if(st.k==='all'){h+=`<h3 class="umst">${t('um.all')}</h3>`;tabs.forEach(k=>{h+=`<h4 class="umgh">${t('um.tab.'+k)}</h4><div class="umlist">${C.filter(c=>c.tab===k).sort((a,b)=>a.pr-b.pr).map(c=>umCmdBtn(c,C.indexOf(c))).join('')}</div>`});return h+nav}
 const c=umFind(u,st.c?st.c.k:'eng')||st.c;
 if(st.k==='opts'){h+=`<h3 class="umst">${esc(c.label.replace(/…$/,''))}</h3><div class="umlist">${(c.opts||[]).map((o,i)=>umCmdBtn(Object.assign({k:c.k,ic:c.ic},o),i,true)).join('')}</div>`;return h+nav}
 if(st.k==='pt'){h+=`<h3 class="umst">${t('um.pt.h')}</h3><p class="umq">${t('um.pt.d')}</p>`;if(UM.pt)h+=`<button class="umc" data-um="usept" data-tk="${UM.tok}">${umIc('move')}<span class="umt"><span class="uml">${t('um.pt.use',{a:esc(umBrg(u,UM.pt))})}</span></span></button>`;return h+nav}
 if(st.k==='tg'){const L=umEng(u);h+=`<h3 class="umst">${t('um.tg.h')}</h3><p class="umq">${t('um.tg.d')}</p><div class="umlist">${L.map(q=>`<button class="umc" data-um="tg" data-v="${esc(q.s.id)}" data-tk="${UM.tok}" ${q.x.ok?'':'aria-disabled="true"'}>${fzIcon(fzShip(q.s),24)}<span class="umt"><span class="uml">${esc(q.s.id)}</span><span class="umd ${q.x.ok?'':'umwhy'}">${esc(q.x.ok?t('um.tg.row',{a:q.s.ais?shipLabel(q.s):t('near.noais'),b:mi(q.d),c:Math.round((q.x.pk||0)*100)+' %'}).replace(/ · 0 %$/,''):q.x.why)}</span></span></button>`).join('')||`<p class="umq">${t('um.eng.none')}</p>`}</div>`;return h+nav}
 if(st.k==='conf'){const q=umEng(u).find(x=>x.s.id===st.sid);h+=`<h3 class="umst">${t('um.conf.h')}</h3><p class="umq umwarn">${t('um.conf.d')}</p>${q?`<p class="umq">${esc(q.x.label||'')} → ${esc(st.sid)}</p>`:''}<div class="umnav"><button class="btn hot" data-um="confok" data-v="${esc(st.sid)}" data-tk="${UM.tok}">${t('um.confirm')}</button><button class="btn" data-um="back">${t('um.back')}</button><button class="btn" data-um="cancel">${t('um.cancel')}</button></div>`;return h}
 if(st.k==='leg'){h+=`<h3 class="umst">${esc(c.label.replace(/…$/,''))}</h3><p class="umq">${t('um.leg.d')}</p><div class="umleg">${c.leg==='pat'?patrolHtml(u):buoyHtml(u).replace(/<details[^>]*>/,'<div>').replace(/<\/details>\s*$/,'</div>').replace(/<summary>[\s\S]*?<\/summary>/,'')}</div>`;return h+nav}
 return h+nav}
/* v61 : silhouettes issues de sources Web (assets/silhouettes/, crédits à côté). Seules les identités exactes du catalogue sont reliées : P-8A et Nimitz. Unités du joueur seulement : aucune classe adverse n'est révélée. */
const SILW={recon:['us-p8a-profile','P-8A Poseidon','trygstad (Openclipart) · CC0 1.0'],cvn68:['us-nimitz-top','Nimitz','Albion (Wikimedia Commons) · CC0 1.0']},silBase=()=>window.__silBase!==undefined?window.__silBase:(/\/proto\/[^\/]*$/.test(location.pathname)?'../':'')+'assets/silhouettes/';
function silCredits(){return `<details class="more audm" ${dOpen('silcr')}><summary>${t('sil.cr.h')}</summary><ul class="audcr">${Object.values(SILW).map(q=>`<li><b>${esc(q[1])}</b> · ${esc(q[2])}</li>`).join('')}</ul><p class="q" style="font-size:12px">${t('sil.cr.t')}</p></details>`}
function umSil(u){const q=(typeof natOf==="function"&&natOf(u))?null:SILW[u.type];return q?`<figure class="umsil"><img alt="" src="${silBase()+q[0]}.svg" decoding="async" onerror="this.closest('figure').remove()"><figcaption>${esc(t('um.sil',{a:q[1],b:q[2]}))}</figcaption></figure>`:''}
function umCard(u){return `${umSil(u)}${umFacts(u)}<div class="umcta"><button class="btn umopen" data-um="open" aria-haspopup="dialog">${t('um.orders')}</button><button class="btn" data-um="dos">${t('um.dos')}</button></div>`}
/* le panneau évite l'unité sélectionnée, le compte à rebours prioritaire et la colonne de zoom ; il reste dans la fenêtre */
function umPlace(u){const el=UM.el;if(!el||el.hidden)return;const m=mapw.getBoundingClientRect(),W=el.offsetWidth,M=24;let top=m.top+M;/* alertes prioritaires : compte à rebours, ordre d'opération, sous-titres */['dclock','task'].forEach(id=>{const dc=document.getElementById(id);if(dc&&!dc.hidden&&dc.offsetParent){const r=dc.getBoundingClientRect();if(r.height&&r.bottom+12>top&&r.top<top+80&&r.right>m.right-M-W)top=r.bottom+12}});
 let left=m.right-M-W;const sp=umScr(u);if(sp){const cov=sp[0]>left-30&&sp[0]<left+W+30&&sp[1]>top-30&&sp[1]<top+el.offsetHeight+30;if(cov){const L=document.getElementById('left');let l0=m.left+M;if(L&&!L.hidden&&L.offsetParent){const r=L.getBoundingClientRect();l0=Math.max(l0,r.right+M)}const z=document.getElementById('zoom');if(z){const r=z.getBoundingClientRect();if(r.width&&r.left<l0+W&&r.right>l0)l0=r.right+12}if(!(sp[0]>l0-30&&sp[0]<l0+W+30)&&l0+W<m.right-M)left=l0;else if(!V3D.on){/* aucune place libre : la caméra glisse pour dégager l'unité */cam.x+=(sp[0]-(left-90))/cam.z;clampCam()}}}
 el.style.left=Math.round(Math.max(4,Math.min(left,innerWidth-W-M)))+'px';el.style.top=Math.round(top)+'px';const band=document.getElementById('band'),bt=band&&band.offsetParent?band.getBoundingClientRect().top:innerHeight;el.style.maxHeight=Math.max(220,Math.round(Math.min(bt,m.bottom)-top-12))+'px'}
function umScr(u){if(!u||u.x===undefined)return null;const m=mapw.getBoundingClientRect();try{if(V3D.on){const q=v3dProj(u.x,u.y,0);return q?[q[0]+m.left,q[1]+m.top]:null}const q=toScr(u.x,u.y);return[q[0]+m.left,q[1]+m.top]}catch(_){return null}}
function umRender(force){if(!UM.el){const el=document.createElement('aside');el.id='um';el.className='umpan';el.setAttribute('role','dialog');el.setAttribute('aria-labelledby','umName');el.hidden=true;el.innerHTML='<div class="umhw"></div><div class="umb"></div><div class="umfoot"></div>';document.getElementById('main').appendChild(el);UM.el=el;el.addEventListener('click',umClick);el.addEventListener('change',umChange);el.addEventListener('pointerdown',e=>e.stopPropagation());el.addEventListener('keydown',e=>{if(cnKeyTabs(e))return;if(e.code==='Escape'&&(UM.open||cnShown(S.sel))){e.preventDefault();e.stopPropagation();umKey(e)}})}
 const el=UM.el;if(!deskOn()||!S||!$('over').hidden){if(!el.hidden)el.hidden=true;if(UM.open&&(!S||S.over||HOME))umClose('scene',true);return}
 let u=S.sel;if(UM.open){const mu=umUnit();if(!umCtl(mu)||(mu.hp!==undefined&&mu.hp<=0)){umLost(mu);return}if(u!==mu){/* une autre sélection ferme le panneau */umClose('sel',true);u=S.sel}}
 if(UM.lastSel!==S.sel){UM.lastSel=S.sel;UM.dos=false;CN.closed=null;CN.post=null;CN.sys=null;CN.tab='sit';if(!UM.open)UM.msg=''}
 if(UM.open&&UM.st&&UM.st.k==='leg'&&UM.st.go&&!(UM.st.c.leg==='pat'?patrolEdit:buoyEdit)){/* tracé ou pose terminés : ordre accepté */umDone();return}
 if(UM.open&&UM.st&&UM.st.k==='leg'&&!UM.st.go&&(UM.st.c.leg==='pat'?patrolEdit:buoyEdit))UM.st.go=true;
 const show=UM.open||(!window.fogWatch&&cnShown(u));if(!show){if(!el.hidden){el.hidden=true}return}
 const unit=UM.open?umUnit():u;el.dataset.mode='console';el.dataset.state=UM.open&&UM.st?'step':'root';el.setAttribute('aria-modal','false');
 const hh=umHead(unit),bb=(UM.open&&UM.st?umBody(unit):cnBody(unit))+(UM.msg?`<p class="ummsg" role="alert">${esc(UM.msg)}</p>`:''),ff=cnFoot(unit),sig=hh+'|'+bb+'|'+ff;
 if(force||sig!==UM.last){const ae=document.activeElement,key=ae&&el.contains(ae)?[ae.dataset.um,ae.dataset.k,ae.dataset.o,ae.dataset.v].join('|'):null,sc=el.querySelector('.umb')?el.querySelector('.umb').scrollTop:0;UM.last=sig;el.children[0].innerHTML=hh;el.children[1].innerHTML=bb;el.children[2].innerHTML=ff;el.children[1].scrollTop=UM.top?0:sc;UM.top=0;if(key){const f=[...el.querySelectorAll('[data-um]')].find(x=>[x.dataset.um,x.dataset.k,x.dataset.o,x.dataset.v].join('|')===key);if(f)f.focus({preventScroll:true})}}
 if(el.hidden)el.hidden=false;umPlace(unit)}
function umClick(e){const b=e.target.closest('[data-um]');if(!b||!UM.el.contains(b))return;if(b.tagName==='INPUT'){e.stopPropagation();return}e.preventDefault();e.stopPropagation();const k=b.dataset.um,u=UM.open?umUnit():S.sel;if(cnClick(b,u))return;if(b.getAttribute('aria-disabled')==='true'){if(k==='cmd'||k==='opt'||k==='tg'){const c=b.querySelector('.umwhy');UM.msg=t('um.refused',{a:c?c.textContent:t('um.gone')});sfx('bad');umRender(true)}return}ensureAudio&&ensureAudio();
 if(k==='x'){if(UM.open)umClose('x',true);CN.closed=S.sel;umRender(true);D();return}
 if(k==='open'){umOpenMenu(u,null,b);return}if(k==='dos'){if(UM.open)umClose('dos',true);UM.dos=true;D();return}
 if(k==='tab'){UM.tab=b.dataset.v;umRender(true);return}if(k==='all'){umPush({k:'all'});return}
 if(k==='back'){umBack();if(!UM.st){umClose('back',true);umRender(true)}return}if(k==='cancel'){umClose('cancel');return}
 if(k==='cmd'){if(!UM.open)umOpenMenu(u,null,b);umExec(b.dataset.k,undefined,b.dataset.tk);return}if(k==='opt'){umExec(b.dataset.k,b.dataset.o,b.dataset.tk);return}
 if(k==='usept'){if(+b.dataset.tk!==UM.tok)return;if(UM.pt)umPoint(UM.pt.x,UM.pt.y);return}
 if(k==='tg'){umTarget(b.dataset.v,false,b.dataset.tk);return}if(k==='confok'){umTarget(b.dataset.v,true,b.dataset.tk);return}}
function umChange(e){const b=e.target.closest('[data-um]');if(!b)return;if(b.dataset.um==='vis')dispSet('vision',b.checked);if(b.dataset.um==='det')dispSet('det',b.checked)}

/* ---------- en-tête, bande basse, journal ---------- */
const JR={open:false,was:null};
function fmtClock(s){s=Math.max(0,Math.floor(s||0));const h=Math.floor(s/3600),m=Math.floor(s/60)%60,x=s%60;return 'T+'+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0')}
const spdTxt=v=>v===.25?'¼':v===.5?'½':String(v);
function deskHud(){if(!S)return;if(HOME){const be=document.getElementById('bandE'),bu=document.getElementById('bandU');if(be&&be.dataset.tx){be.dataset.tx='';be.textContent=''}if(bu&&bu.dataset.sig){bu.dataset.sig='';bu.innerHTML=''}return}const set=(id,tx)=>{const e=document.getElementById(id);if(e&&e.textContent!==tx)e.textContent=tx;return e};
 set('hBrand','FOGLINE');{const T=THEATRES[thOf(S.sc||{})];const sn=S.sc&&T&&S.sc.sector&&S.sc.sector!=='all'&&T.sectn&&T.sectn[S.sc.sector]?' · '+L10(T.sectn[S.sc.sector]):'';set('hThr',T?L10(T.name)+sn:'')}
 const ck=set('hClock',fmtClock(S.t));if(ck){ck.title=t('hd.clock');ck.setAttribute('aria-label',t('hd.clock')+' '+fmtClock(S.t))}
 const held=pzHeld(),ts=document.getElementById('hState');if(ts){const tx=S.over?t('ts.over'):held?t('ts.orders'):S.tmode==='turn'?(S.tgo?t('ts.turnrun'):t('ts.turn')):!S.running?t('ts.pause'):t('ts.run',{a:spdTxt(S.ff?8:S.speed)});if(ts.textContent!==tx)ts.textContent=tx;ts.dataset.s=S.over?'over':held||!S.running?'pause':'run';ts.title=held?t('ts.held'):t('ts.tip');ts.disabled=!!S.over}
 {const mu=document.getElementById('mute');if(mu&&window.innerWidth>980){const tx=['♪','♪ fx','♪ ×'][sndMode]||'♪';if(mu.textContent!==tx)mu.textContent=tx}}const jb=set('hJour',t('hd.jour'));if(jb){jb.setAttribute('aria-expanded',String(JR.open));jb.classList.toggle('on',JR.open)}set('hObj',t('hd.obj'));
 /* bande basse : unités contrôlées et dernier événement utile */
 const bu=document.getElementById('bandU');if(bu){const L=S.units.filter(u=>!UT[u.type].off&&u.x!==undefined&&!u.aboard&&!(u.type==='helo'&&u.recov)),sig=L.map(u=>u.id+(S.sel===u?'*':'')+(usable(u)?'':'!')).join(',')+LANG;if(bu.dataset.sig!==sig){bu.dataset.sig=sig;bu.setAttribute('aria-label',t('band.u'));bu.innerHTML=L.map(u=>`<button class="btn bchip ${S.sel===u?'on':''}" data-a="bsel" data-v="${esc(u.id)}" aria-pressed="${S.sel===u}" ${usable(u)?'':'data-dim="1"'}>${fzIcon(fzUnit(u),20)}<span translate="no">${esc(u.id)}</span></button>`).join('')}}
 const be=document.getElementById('bandE');if(be){const l=S.log.find(x=>x.cat!=='ct')||S.log[0],tx=l?l.t+' · '+l.m:t('band.none');if(be.dataset.tx!==tx){be.dataset.tx=tx;be.textContent=tx;be.title=tx;be.classList.toggle('w',!!(l&&l.warn))}}
 jrRender();umRender(false)}
function jrRender(){let p=document.getElementById('jpan');if(!JR.open){if(p&&!p.hidden)p.hidden=true;return}if(!p){p=document.createElement('aside');p.id='jpan';p.className='jpan';p.setAttribute('role','dialog');p.setAttribute('aria-labelledby','jrH');document.getElementById('main').appendChild(p);p.addEventListener('click',e=>{const b=e.target.closest('[data-jr]');if(b&&b.dataset.jr==='x'){jrToggle(false)}});p.addEventListener('keydown',e=>{if(e.code==='Escape'){e.stopPropagation();jrToggle(false)}})}
 const dec=S.crises.filter(c=>!c.silent&&(c.closed||c.choice||c.tDec!==undefined)).slice(-12).reverse(),h=`<div class="jph"><h2 id="jrH">${t('jr.h')}</h2><button class="umx" data-jr="x" aria-label="${esc(t('jr.close'))}">${umIc('close')}</button></div><div class="jpb"><h3>${t('jr.dec')}</h3>${dec.length?`<ul class="jdec">${dec.map(c=>`<li><b>${esc(c.title)}</b> · ${esc(t('ep.'+epState(c)))}<small>T${c.closedT||S.turn}</small></li>`).join('')}</ul>`:`<p class="umq">${t('jr.dec.n')}</p>`}<p class="umq">${t('jr.note')}</p><h3>${t('jr.ev')}</h3><ol class="jlog">${S.log.map(l=>`<li class="${l.warn?'w':''}"><b>${esc(l.t)}</b> ${esc(l.m)}</li>`).join('')}</ol></div>`;if(p.dataset.h!==h){p.dataset.h=h;p.innerHTML=h}if(p.hidden)p.hidden=false;const hd=document.getElementById('hud'),bd=document.getElementById('band');if(hd){const top=Math.round(hd.getBoundingClientRect().bottom+8);p.style.top=top+'px';const bt=bd&&bd.offsetParent?bd.getBoundingClientRect().top:innerHeight;p.style.maxHeight=Math.max(200,Math.round(bt-top-8))+'px'}}
function jrToggle(on){JR.open=on===undefined?!JR.open:!!on;if(JR.open)JR.was=document.activeElement;jrRender();if(JR.open){const x=document.querySelector('#jpan [data-jr="x"]');if(x)x.focus()}else{const j=document.getElementById('hJour');if(j)j.focus()}D()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||!S||HOME)return;const a=b.dataset.a;
 if(a==='tstate'){if(S.over)return;if(pzHeld()){UM.msg=t('ts.held');umRender(true);return}if(S.tmode==='turn'){turnGo();return}S.twait=false;S.ff=false;S.autoP=false;S.running=!S.running;D();return}
 if(a==='journal'){jrToggle();return}
 if(a==='objs'){leftTab='sit';MV='crises';if(WIN.lmin){WIN.lmin=false;applyWin()}D();requestAnimationFrame(()=>{const o=document.querySelector('#leftC .opord,#leftC [data-s="op"],#leftC h2+h2');const L=[...document.querySelectorAll('#leftC h2')].find(h=>/Ordre d|Operation order/i.test(h.textContent));const tg=L||o;if(tg)tg.scrollIntoView({block:'start'})});return}
 if(a==='bsel'){const u=S.units.find(x=>x.id===b.dataset.v);if(u){S.sel=u;CN.closed=null;if(typeof audSel==='function')audSel();sfx('click');D()}return}
 if(a==='umcard'){UM.dos=false;D();return}
 if(a==='qual'){qualSet(b.dataset.v);return}});
