import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {playableCountries,resolveRoster,createWorld,environmentFit,addPause,removePause,
 advanceSimulation,applyDiplomacy,registerEvidence,requestSupport,confirmSupportSpawn,
 publicBriefing,serializeWorld,restoreWorld,targetability,canGiveDirectOrder,markConvoyLoss,updateZoneContestation} from './fogline-world.mjs';
const db=JSON.parse(readFileSync(new URL('./fogline-world.json',import.meta.url)));
const passed=[];
const test=(name,fn)=>{fn();passed.push(name);};
const world=(missionId='baltic_cables_cut_v1',countryId='FR',seed=7,environmentOverride={})=>createWorld(db,{missionId,countryId,seed,environmentOverride});
const cls=id=>db.tables.unit_classes.find(u=>u.id===id);
const pool=(w,key)=>`${w.missionId}:${w.countryId}:${key}`;

test('France et États-Unis seuls pays jouables',()=>assert.deepEqual(playableCountries(db).map(c=>c.id),['FR','US']));
test('24 affectations initiales réalisables, uniques et liées à leurs parents',()=>{
 for(const m of db.tables.mission_profiles)for(const countryId of ['FR','US']){
  const r=resolveRoster(db,{missionId:m.id,countryId});
  assert.ok(r.ready,JSON.stringify({mission:m.id,countryId,blocked:r.blocked,missing:r.missingCapabilities}));
  assert.equal(new Set(r.units.map(u=>u.id)).size,r.units.length);
  for(const u of r.units){if(u.parentId)assert.ok(r.units.some(p=>p.id===u.parentId));if(u.controlMode==='direct')assert.equal(u.ownerCountryId,countryId);assert.equal(u.pace,'slow');}
 }
});
test('Classes et hélicoptères ASM différents selon le pays',()=>{
 const fr=world('asw_deep_hunt','FR'),us=world('asw_deep_hunt','US');
 assert.ok(fr.units.some(u=>u.classId==='fr.aquitaine'));assert.ok(fr.units.some(u=>u.classId==='fr.nh90_nfh'));
 assert.ok(us.units.some(u=>u.classId==='us.arleigh_burke'));assert.ok(us.units.some(u=>u.classId==='us.mh60r'));
});
test('Présence littorale adaptée et absence de capacité ASM automatique sur LCS',()=>{
 const fr=world('tanker_seizure','FR'),us=world('tanker_seizure','US');
 assert.ok(fr.units.some(u=>u.classId==='fr.floreal'));assert.ok(us.units.some(u=>u.classId==='us.freedom'));
 assert.ok(!us.units.find(u=>u.classId==='us.freedom').capabilities.includes('asw_sensing'));
});
test('Absence de base : avion optionnel exclu, mission encore réalisable',()=>{
 const r=resolveRoster(db,{missionId:'asw_deep_hunt',countryId:'FR',environmentOverride:{shore_airbase_authorized:false}});
 assert.ok(r.ready);assert.ok(!r.units.some(u=>u.classId==='fr.atl2'));
});
test('Contrainte de profondeur et glace empêche une affectation inadaptée',()=>{
 const w=world();assert.equal(environmentFit(cls('us.virginia'),w.environment,{db}).ok,false);
 assert.equal(environmentFit(cls('fr.aquitaine'),{...w.environment,sea_ice:true},{db}).ok,false);
});
test('SEAL et commandos : navire de guerre obligatoire',()=>{
 const w=world();assert.equal(environmentFit(cls('us.seal_team'),w.environment,{parent:{isWarship:false,classId:'civil.cable_repair'},db}).ok,false);
 const tanker=world('tanker_seizure','US');const seal=tanker.units.find(u=>u.classId==='us.seal_team');assert.ok(tanker.units.find(u=>u.id===seal.parentId).isWarship);
});
test('Un hélicoptère ne peut pas être embarqué sur une plateforme incompatible',()=>{
 const w=world();assert.equal(environmentFit(cls('fr.nh90_nfh'),w.environment,{parent:{classId:'us.freedom',isWarship:true},db}).ok,false);
});
test('Groupes : références uniques et effectif inchangé',()=>{
 const w=world();const view=publicBriefing(db,w);assert.equal(view.uniqueUnitCount,w.units.length);
 for(const g of view.groups){assert.equal(new Set(g.memberIds).size,g.uniqueCount);assert.ok(g.memberIds.every(id=>w.units.some(u=>u.id===id)));}
});
test('Pause indépendante : ni délais, ni diplomatie, ni crise ne progressent',()=>{
 const w=world();requestSupport(db,w,{poolId:pool(w,'escort'),requestId:'escort-1'});
 addPause(w,'manual');addPause(w,'briefing');addPause(w,'context');
 advanceSimulation(db,w,600);assert.equal(w.simTime,0);
 removePause(w,'briefing');removePause(w,'context');advanceSimulation(db,w,600);assert.equal(w.simTime,0);
 removePause(w,'manual');advanceSimulation(db,w,60);assert.equal(w.requests[0].status,'in_transit');
});
test('Renforts : accord puis transit, pas d’apparition immédiate',()=>{
 const w=world();const n=w.units.length;
 requestSupport(db,w,{poolId:pool(w,'escort'),requestId:'escort-1'});assert.equal(w.units.length,n);
 advanceSimulation(db,w,60);assert.equal(w.requests[0].status,'in_transit');
 advanceSimulation(db,w,239);assert.equal(w.units.length,n);
 advanceSimulation(db,w,1);assert.equal(w.requests[0].status,'arrival_ready');assert.equal(w.units.length,n);
 assert.throws(()=>confirmSupportSpawn(db,w,{requestId:'escort-1',spawnAnchorId:'bad',validDomain:'air',validPlacement:true}));
 const u=confirmSupportSpawn(db,w,{requestId:'escort-1',spawnAnchorId:'boundary:sea',validDomain:'surface',validPlacement:true});
 assert.equal(w.units.length,n+1);assert.equal(u.controlMode,'coordinate');assert.equal(canGiveDirectOrder(w,u.id),false);
 confirmSupportSpawn(db,w,{requestId:'escort-1'});assert.equal(w.units.length,n+1);
});
test('Réservation finie et double demande idempotente',()=>{
 const w=world();requestSupport(db,w,{poolId:pool(w,'escort'),requestId:'same'});requestSupport(db,w,{poolId:pool(w,'escort'),requestId:'same'});
 assert.equal(w.requests.length,1);assert.equal(requestSupport(db,w,{poolId:pool(w,'escort'),requestId:'other'}).ok,false);
 assert.throws(()=>requestSupport(db,w,{poolId:pool(w,'rescue'),requestId:'same'}));
});
test('Avis défavorable si les conditions diplomatiques changent avant accord',()=>{
 const w=world();requestSupport(db,w,{poolId:pool(w,'escort'),requestId:'r'});w.relations['partner.US'].trust=10;advanceSimulation(db,w,60);assert.equal(w.requests[0].status,'rejected');
});
test('Les preuves ont des sources et une indépendance, pas des clics',()=>{
 const w=world();advanceSimulation(db,w,120);const incidentId=w.incidents[0].id;
 assert.throws(()=>registerEvidence(w,{id:'x',incidentId,sourceId:'ui',independenceGroup:'ui',fact:'clicked',provider:'button_click'}));
 assert.ok(registerEvidence(w,{id:'obs',incidentId,sourceId:'sensor-1',independenceGroup:'sensor-1',fact:'contact observed',provider:'simulation_sensor'}));
 assert.equal(registerEvidence(w,{id:'obs',incidentId,sourceId:'sensor-1',independenceGroup:'sensor-1',fact:'contact observed',provider:'simulation_sensor'}),false);
});
test('Confiance utile mais non dépensée et pas de spam de bonus',()=>{
 const w=world();advanceSimulation(db,w,120);registerEvidence(w,{id:'proof',incidentId:w.incidents[0].id,sourceId:'operator',independenceGroup:'operator',fact:'service state confirmed',provider:'operator_report'});
 const args={actionId:'share_evidence',actorId:'partner.US',decisionId:'share-1'};
 assert.ok(applyDiplomacy(db,w,args).ok);assert.equal(w.relations['partner.US'].trust,55);
 applyDiplomacy(db,w,args);applyDiplomacy(db,w,{...args,decisionId:'share-2'});assert.equal(w.relations['partner.US'].trust,55);
 const trust=w.relations['partner.US'].trust;requestSupport(db,w,{poolId:pool(w,'air_identification'),requestId:'air'});assert.equal(w.relations['partner.US'].trust,trust);
});
test('Accès à une base négocié avant un appui aérien',()=>{
 const w=world('naval_escalation','FR');advanceSimulation(db,w,120);
 registerEvidence(w,{id:'proof',incidentId:w.incidents[0].id,sourceId:'radar',independenceGroup:'radar',fact:'air track',provider:'simulation_sensor'});
 applyDiplomacy(db,w,{actionId:'share_evidence',actorId:'partner.US',decisionId:'s'});
 assert.equal(requestSupport(db,w,{poolId:pool(w,'air_identification'),requestId:'air'}).ok,false);
 requestSupport(db,w,{poolId:pool(w,'base_access'),requestId:'base'});advanceSimulation(db,w,90);
 assert.equal(w.environment.shore_airbase_authorized,true);
 assert.ok(requestSupport(db,w,{poolId:pool(w,'air_identification'),requestId:'air'}).ok);
});
test('Demande trop tardive refusée avec un motif',()=>{
 const w=world();advanceSimulation(db,w,1550);const r=requestSupport(db,w,{poolId:pool(w,'escort'),requestId:'late'});assert.equal(r.ok,false);assert.ok(r.reasons.includes('arrival_too_late'));
});
test('La présence militaire peut accroître la contestation, pas les secours civils',()=>{
 const w=world();const q=w.contestation;requestSupport(db,w,{poolId:pool(w,'rescue'),requestId:'sar'});advanceSimulation(db,w,150);
 const before=w.contestation;confirmSupportSpawn(db,w,{requestId:'sar',spawnAnchorId:'boundary:sea',validDomain:'surface',validPlacement:true});assert.equal(w.contestation,before);assert.ok(w.contestation>=q);
});
test('Causes fixées avant les observations et indépendantes du pays joueur',()=>{
 const fr=world('baltic_cables_cut_v1','FR',81),us=world('baltic_cables_cut_v1','US',81);
 assert.deepEqual(fr.truthByTemplate,us.truthByTemplate);const before=JSON.stringify(fr.truthByTemplate);advanceSimulation(db,fr,600);assert.equal(JSON.stringify(fr.truthByTemplate),before);
});
test('Avion inconnu : pas de classe ni d’hostilité révélées, même après délai',()=>{
 const only=structuredClone(db);only.tables.mission_crises=only.tables.mission_crises.filter(x=>x.crisis_id==='GEN_AIR_UNKNOWN');
 const w=createWorld(only,{missionId:'baltic_cables_cut_v1',countryId:'FR',seed:9});advanceSimulation(only,w,120);
 assert.equal(w.contacts[0].knownClassId,null);assert.equal(w.contacts[0].status,'unknown');assert.equal(w.contacts[0].hostilityConfirmed,false);
 assert.ok(!JSON.stringify(publicBriefing(only,w)).includes('hiddenTruth'));assert.ok(!JSON.stringify(publicBriefing(only,w)).includes('truthByTemplate'));
 advanceSimulation(only,w,500);assert.equal(w.contacts[0].hostilityConfirmed,false);assert.equal(w.contacts[0].status,'unknown');
});
test('Pas de crise admise si l’estimation de réponse dépasse le délai',()=>{
 const w=world();for(const key of Object.keys(w.responseEstimatesByFamily))w.responseEstimatesByFamily[key]=9999;advanceSimulation(db,w,1200);assert.equal(w.incidents.length,0);
});
test('Le pas temporel ne change pas les résultats du directeur',()=>{
 const a=world('asw_deep_hunt','FR',17),b=world('asw_deep_hunt','FR',17);advanceSimulation(db,a,1200);for(let n=0;n<40;n++)advanceSimulation(db,b,30);assert.equal(serializeWorld(a),serializeWorld(b));
});
test('Sauvegarde/reprise conserve graine, preuves, pauses, renforts et déduplication',()=>{
 const a=world();requestSupport(db,a,{poolId:pool(a,'escort'),requestId:'r'});advanceSimulation(db,a,120);addPause(a,'briefing');const b=restoreWorld(serializeWorld(a));
 assert.deepEqual(a,b);removePause(a,'briefing');removePause(b,'briefing');advanceSimulation(db,a,600);advanceSimulation(db,b,600);assert.equal(serializeWorld(a),serializeWorld(b));
});
test('Seuil ASM 90 % séparé de l’autorisation d’engagement',()=>{
 const c={localizationConfidence:.89,hostilityConfirmed:false,engagementAuthorized:false};assert.equal(targetability(c).targetable,false);
 c.localizationConfidence=.9;assert.deepEqual(targetability(c),{targetable:true,mayEngage:false});c.hostilityConfirmed=true;c.engagementAuthorized=true;assert.equal(targetability(c).mayEngage,true);c.localizationConfidence=.88;assert.equal(targetability(c).mayEngage,false);
});
test('Seuil humanitaire : 50 % du manifeste initial, événement unique',()=>{
 const w=world('convoy_humanitarian');const ids=w.convoy.initialManifest;assert.equal(ids.length,4);
 assert.equal(markConvoyLoss(w,ids[0]),false);assert.equal(markConvoyLoss(w,ids[0]),false);assert.equal(markConvoyLoss(w,ids[1]),true);assert.equal(markConvoyLoss(w,ids[2]),false);
 assert.equal(w.decisionOutcomes.filter(x=>x.kind==='humanitarian_loss_threshold').length,1);
});
test('Contestation locale : une variation aérienne ne modifie pas le secteur maritime',()=>{
 const w=world();const sea=w.zones.find(z=>z.domain==='surface').contestation;const air=w.zones.find(z=>z.domain==='air').contestation;
 updateZoneContestation(w,15,'air');assert.equal(w.zones.find(z=>z.domain==='surface').contestation,sea);assert.equal(w.zones.find(z=>z.domain==='air').contestation,air+15);
});
test('Un accès déjà accordé ne génère pas une nouvelle demande inutile',()=>{
 const w=world();assert.equal(requestSupport(db,w,{poolId:pool(w,'base_access'),requestId:'base'}).ok,false);
});
test('Intervalle de directeur invalide refusé avant simulation',()=>{
 const bad=structuredClone(db);bad.tables.mission_profiles[0].director_json=JSON.stringify({...JSON.parse(bad.tables.mission_profiles[0].director_json),event_interval_sim_s:0});
 assert.throws(()=>createWorld(bad,{missionId:bad.tables.mission_profiles[0].id,countryId:'FR'}));
});

const stress={sessions:0,missionCountryPairs:24,seedsPerPair:50,observedIncidentFamilies:{},unready:0,violations:0};
test('1200 simulations du directeur : plafonds et intervalles respectés',()=>{
 for(const m of db.tables.mission_profiles)for(const countryId of ['FR','US'])for(let seed=1;seed<=50;seed++){
  const w=createWorld(db,{missionId:m.id,countryId,seed});stress.sessions++;
  for(let n=0;n<15;n++){
   advanceSimulation(db,w,120);
   for(const [severity,cap] of [['major',2],['minor',1],['information',1]])assert.ok(w.incidents.filter(e=>e.status==='active'&&e.severity===severity).length<=cap);
   assert.ok(w.incidents.length<=6);
  }
  assert.equal(new Set(w.incidents.map(e=>e.family)).size,w.incidents.length);
  for(let n=1;n<w.incidents.length;n++)assert.ok(w.incidents[n].announcedAt-w.incidents[n-1].announcedAt>=120);
  for(const e of w.incidents)stress.observedIncidentFamilies[e.family]=(stress.observedIncidentFamilies[e.family]??0)+1;
 }
});
const report={passed:passed.length,checks:passed,stress,scope:'Tests du module de référence et des données, pas de playtests du jeu public ni de simulation de combat ou collisions.',not_verified:['game UI','actual repository adapter','physical pathfinding and collisions','empirical mission balance','real-world force readiness']};
writeFileSync(new URL('./VERIFICATION.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
const examples={};for(const countryId of ['FR','US'])examples[countryId]=publicBriefing(db,world('baltic_cables_cut_v1',countryId,9));
writeFileSync(new URL('./EXEMPLES_BRIEFING_FR_US.json',import.meta.url),JSON.stringify(examples,null,2)+'\n');
console.log(JSON.stringify({passed:passed.length,stressSessions:stress.sessions,families:Object.keys(stress.observedIncidentFamilies).length}));
