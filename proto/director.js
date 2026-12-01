/* ===== v61 : directeur de scénario (pack « Scénarios dynamiques » révision 2, 1er décembre 2026) =====
   Module inséré par build.py au marqueur DIRJS, dans la portée du script principal. Il choisit les crises imprévues ; il ne crée aucun type de crise.
   Il ne lit jamais truth ni la position d'un adversaire : seulement la région, le sac de la mission, les objets liés, les moyens du joueur et l'historique public.
   Son tirage a son propre générateur (S.dir.rs), sauvegardé avec la partie. Données : director-data.json, écrit par tools/scenarios/build_director.py. */
const DIRD=__DIRDATA__;
const DIR={chance:.9,rep:.35,same:.4,keep:30};/* réglages de départ : chance par tour × sc.dyn ; pénalité de répétition ; pénalité si le même type de choix revient */
Object.assign(I18N.fr,{'ep.reserved':'réservée','ep.forewarned':'annoncée','ep.active':'active','ep.contained':'réponse engagée','ep.resolved':'résolue','ep.failed':'échouée','ep.expired':'expirée',
 'dir.end.h':'Rythme du scénario','dir.end.n':'Crises imprévues','dir.end.fam':'Familles rencontrées','dir.end.skip':'Évaluations sans crise compatible','dir.end.note':'Une crise qui n’a pas eu lieu n’est jamais comptée contre vous.',
 'fam.air':'air','fam.cyber':'cyber','fam.information':'information','fam.rescue':'secours','fam.infrastructure':'infrastructures','fam.ew':'guerre électronique','fam.surface':'surface','fam.asw':'lutte sous-marine','fam.mine':'mines','fam.humanitarian':'humanitaire','fam.cable':'câbles','fam.logistics':'logistique','fam.other':'autre',
 'cw.state':'État'});
Object.assign(I18N.en,{'ep.reserved':'reserved','ep.forewarned':'forewarned','ep.active':'active','ep.contained':'response under way','ep.resolved':'resolved','ep.failed':'failed','ep.expired':'expired',
 'dir.end.h':'Scenario pacing','dir.end.n':'Unplanned crises','dir.end.fam':'Families met','dir.end.skip':'Evaluations with no compatible crisis','dir.end.note':'A crisis that never happened is never held against you.',
 'fam.air':'air','fam.cyber':'cyber','fam.information':'information','fam.rescue':'rescue','fam.infrastructure':'infrastructure','fam.ew':'electronic warfare','fam.surface':'surface','fam.asw':'anti-submarine','fam.mine':'mines','fam.humanitarian':'humanitarian','fam.cable':'cables','fam.logistics':'logistics','fam.other':'other',
 'cw.state':'State'});
const dirOn=()=>!window.__noDir&&!!S&&!!S.sc&&!S.sc.tuto;
function dirInit(){S.dir={v:DIRD.v,rs:(((S.seed||1)^0xD12EC7)>>>0)||1,hist:[],famT:{},typeT:{},kind:null,lastOpt:-999,diag:[],n:0,skip:0};return S.dir}
function dirR(){const D=S.dir;D.rs=(Math.imul(D.rs,1664525)+1013904223)>>>0;return D.rs/4294967296}
const dirProf=()=>DIRD.prof[['accessible','standard','demanding'][clamp((S.sc.diff||2)-1,0,2)]];
const dirFam=k=>DIRD.fam[k]||['other','info','minor'];
/* toute crise ouverte (script, directeur, conséquence) entre dans l'historique public des familles */
function dirSeen(k){if(!S||!S.sc||S.sc.tuto)return;const D=S.dir||dirInit(),f=dirFam(k);D.famT[f[0]]=S.t;D.typeT[k]=S.t;D.kind=f[1];D.hist.push([k,Math.round(S.t)]);if(D.hist.length>60)D.hist.shift()}
/* motif d'exclusion d'une crise imprévue, ou null : objet lié présent, au moins une réponse réalisable avec les moyens du moment */
function dirWhy(k){if(k==='hcloss'||k==='hcport')return 'mandatory';
 if((k==='sabotage'||k==='seabed')&&!CABLES.length)return 'feature';
 if(k==='sabotage'&&!optionState().sea)return 'means';
 if(k==='seize'&&!S.units.some(u=>u.type==='sof'&&u.uses>0))return 'means';
 if(k==='sub'&&!seekUnits().length)return 'means';
 if((k==='swarm'||k==='salvo'||k==='raid')&&!S.units.some(u=>usable(u)&&((u.def||0)>0||(u.shots||0)>0)))return 'means';
 return null}
function dirTurn(){const sc=S.sc,D=S.dir||dirInit(),P=dirProf();
 if(S.turn<2||S.turn>=S.turns-1||S.pendingK.length||calm())return;
 if(S.t<P.start_grace_s||S.t-D.lastOpt<P.minimum_optional_gap_s)return;
 if(dirR()>=sc.dyn*DIR.chance*({cau:.6,agg:1.5}[qxv('beh')]||1))return;
 const open=S.crises.filter(c=>!c.closed&&!c.silent),res=S.warns.filter(w=>w.real&&!w.done),sev=k=>dirFam(k)[2],maj=open.filter(c=>sev(c.type)==='major').length+res.filter(w=>sev(w.k)==='major').length,min=open.length+res.length-maj,mand=open.some(c=>c.type==='hcloss');
 const w={...sc.pool,alarm:1};if(S.fired||seuil()<=2){w.raid=(w.raid||0)+2;w.salvo=(w.salvo||0)+1}if(!w.seize&&S.units.some(u=>u.type==='sof'&&u.uses>0))w.seize=1;
 const A=DIRD.aff[thId]||{},M=(DIRD.mis[sc.id]||{}).a||{},fresh=[],again=[],why={};
 for(const k of Object.keys(w)){if(!CR[k]||!(w[k]>0))continue;const f=dirFam(k);let y=dirWhy(k);
  if(!y&&open.length+res.length>=maxOpen())y='cap';
  if(!y&&(f[2]==='major'?(maj>=P.major_limit||mand):min>=P.minor_limit))y='cap';
  if(!y&&D.famT[f[0]]!==undefined&&S.t-D.famT[f[0]]<P.same_family_cooldown_s)y='family';
  if(y){why[k]=y;continue}
  const x=w[k]*(A[k]===undefined?1:A[k])*(M[k]||1)*(f[1]===D.kind?DIR.same:1);
  if(D.typeT[k]===undefined)fresh.push([k,x]);else if(S.t-D.typeT[k]>=2*P.same_family_cooldown_s)again.push([k,x*DIR.rep]);else why[k]='once'}
 const L=fresh.length?fresh:again;/* sac sans remise : une crise déjà vue ne revient qu'une fois les autres épuisées, avec pénalité */
 if(!L.length){D.skip++;D.diag.push([S.turn,why]);if(D.diag.length>DIR.keep)D.diag.shift();return}
 const tot=L.reduce((a,q)=>a+q[1],0);let x=dirR()*tot,k=L[0][0];for(const q of L){if(x<q[1]){k=q[0];break}x-=q[1]}
 D.lastOpt=S.t;D.n++;D.famT[dirFam(k)[0]]=S.t;launch(k)}
/* état d'un épisode, d'après ce que le joueur a vu : annoncé (avertissement), actif, réponse engagée (le résultat reste à constater), résolu, échoué, expiré (délai écoulé sans réponse) */
function epState(c){if(!c.closed)return c.choice!==undefined?'contained':'active';if(c.out>=.5)return 'resolved';return c.choice===undefined&&c.key==='N'?'expired':'failed'}
function dirEnd(){const D=S.dir;if(!D||S.tuto||!dirOn())return '';const row=(a,v)=>`<div class="row"><span>${a}</span><span class="m">${v}</span></div>`,F=[...new Set(D.hist.map(h=>dirFam(h[0])[0]))].map(f=>t('fam.'+f)).join(', ');
 return `<h3>${t('dir.end.h')}</h3>`+row(t('dir.end.n'),D.n)+row(t('dir.end.fam'),F||'–')+row(t('dir.end.skip'),D.skip)+`<div class="q">${t('dir.end.note')}</div>`}
