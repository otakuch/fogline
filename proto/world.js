/* FOGLINE · version 63 · monde V3 France–États-Unis, raccordé au jeu.
   Inséré par build.py après console.js, dans la portée du script principal.
   Données : world-data.json (extrait de data/world-v3/fogline-world.json par tools/world/build_world.py).
   Le pays change la classe affichée, l'indicatif et les capacités documentées de chaque instance.
   Il ne change ni la graine, ni les crises, ni les valeurs de jeu du moteur. */
const FW=__FWORLD__;
let NAT=(()=>{try{return localStorage.getItem('seuil.nat')==='FR'?'FR':'US'}catch(_){return'US'}})();
function natSet(c){NAT=c==='FR'?'FR':'US';try{localStorage.setItem('seuil.nat',NAT)}catch(_){}}
/* pays proposés pour une mission : la France seulement si un profil V3 est relié */
function natOpts(id){return FW.prof[id]&&!(SC[id]&&SC[id].tuto)?['FR','US']:['US']}
function natFor(id){return natOpts(id).includes(NAT)?NAT:'US'}
/* capacités exigées par la mission, d'après ses types de crise (script et tirage) */
function natNeeds(sc){const ty=new Set();(sc.script||[]).forEach(e=>ty.add(e[1]));Object.keys(sc.pool||{}).forEach(k=>ty.add(k));const n=new Set();ty.forEach(k=>{if(FW.needs[k])n.add(FW.needs[k])});return n}
const natCls=id=>FW.cls[id]||null,natCapL=k=>FW.caps[k]?(LANG==='en'?FW.caps[k].en:FW.caps[k].fr):k;
/* Résout une instance. kind : clé UT, classe navale, aéronef ou équipe embarqués.
   need : capacités exigées ; host : classe V3 du porteur (pour un aéronef ou une équipe). */
function natPick(kind,c,need,host){const E=FW.engine[kind]||{};const gen=E.gen?FW.generic[E.gen]:null;
 if(c==='US'){const id=E.US||null;return{kind,cls:id,gen:false,missing:[],caps:id&&natCls(id)?natCls(id).caps.slice():[],role:E.role||null}}
 let L=E.FR?E.FR.slice():E.role&&FW.cand[E.role]&&FW.cand[E.role].FR?FW.cand[E.role].FR.slice():[];
 if(E.child&&host){const ok=FW.host[host]||[];L=L.filter(x=>ok.includes(x))}
 if(!L.length)return{kind,cls:null,gen:true,g:gen||{fr:t('u.'+kind),en:t('u.'+kind),code:'GEN'},missing:[],caps:[],role:E.role||null};
 const N=[...need],score=x=>N.filter(k=>natCls(x).caps.includes(k)).length;let best=L[0];L.forEach(x=>{if(score(x)>score(best))best=x});
 return{kind,cls:best,gen:false,missing:N.filter(k=>!natCls(best).caps.includes(k)),caps:natCls(best).caps.slice(),role:E.role||null}}
function natCode(p,dflt){return p.gen?(p.g&&p.g.code)||dflt:p.cls&&FW.codes[p.cls]||dflt}
function natName(p){if(p.gen&&p.g)return LANG==='en'?p.g.en:p.g.fr;const c=natCls(p.cls);return c?(LANG==='en'?c.en:c.fr):''}
/* Plan national d'une mission avant départ : indicatifs des clés UT, identifiants des bâtiments.
   Même calcul au briefing et au lancement, pour que les identifiants affichés soient ceux du jeu. */
function natPlan(id,c,deck,sel){const sc=SC[id],need=natNeeds(sc),uc={},ships=[],info={};
 if(c!=='FR')return{c,uc,ships:sel.map(q=>({...q})),info,need};
 deck.forEach(k=>{if(uc[k]!==undefined)return;const E=FW.engine[k]||{},p=natPick(k,c,E.combat?need:new Set(),null);uc[k]={code:natCode(p,UT[k].code),p}});
 const n={};sel.forEach(q=>{const cl=NV.classOf(q.cls),E=FW.engine[q.cls]||{},nd=new Set(E.combat?need:[]);
  const cfg=cl&&cl.configs?cl.configs.find(x=>x.id===q.cfg)||cl.configs[0]:null;if(cfg&&cfg.air&&cfg.air.length)nd.add('helicopter_host');if(cfg&&cfg.teams&&cfg.teams.some(x=>x[0]==='vbss'))nd.add('boarding');
  const p=natPick(q.cls,c,nd,null),code=natCode(p,cl?String(cl.hull).replace(/^T-/,''):'NAV');n[code]=(n[code]||0)+1;const sid=code+'-'+n[code];ships.push({...q,id:sid});info[sid]=p});
 return{c,uc,ships,info,need}}
/* Rattache la classe nationale aux instances créées par newGame (bâtiments, aéronefs et équipes embarqués). */
function natAttach(){if(!S||!CFG||CFG.nat!=='FR'){if(S)S.nat='US';return}S.nat='FR';const P=CFG.natPlan||{},M={};
 S.units.forEach(u=>{let p=P.info&&P.info[u.id];if(!p&&P.uc&&P.uc[u.type])p=P.uc[u.type].p;if(!p)return;M[u.id]=p;const host=p.cls;
  (u.air||[]).forEach(a=>{M[a.id]=natPick(a.kind,'FR',new Set(),host)});(u.teams||[]).forEach(q=>{M[q.id]=natPick(q.kind,'FR',new Set(),host)})});
 Object.keys(S.cap||{}).forEach(k=>{if(P.uc&&P.uc[k])M['@'+k]=P.uc[k].p});S.natInfo=M}
/* classe nationale d'une unité en partie (null en États-Unis ou si rien n'est relié) */
function natOf(u){if(!S||S.nat!=='FR'||!S.natInfo||!u)return null;return S.natInfo[u.id]||(u.type==='helo'&&u.par&&S.natInfo[u.id])||null}
