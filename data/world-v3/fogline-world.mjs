/* FOGLINE V3 — référence sans DOM ni dépendance ; adaptateur au vrai jeu requis. */
const parse=value=>typeof value==='string'?JSON.parse(value):value;
const clone=value=>JSON.parse(JSON.stringify(value));
const bounded=value=>Math.max(0,Math.min(100,value));
const list=(db,table)=>db.tables[table];
const find=(db,table,id)=>list(db,table).find(x=>x.id===id);
function insist(value,message){if(!value)throw new Error(message);return value;}
function hash(value){let h=2166136261;for(const c of String(value)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0||1;}
function random(world){let x=world.randomState;x^=x<<13;x^=x>>>17;x^=x<<5;world.randomState=x>>>0||1;return world.randomState/4294967296;}
export const playableCountries=db=>list(db,'countries').filter(x=>x.playable===1);
export const unitCapabilities=(db,id)=>list(db,'unit_capabilities').filter(x=>x.unit_id===id).map(x=>x.capability_id);
const has=(world,cap)=>world.units.some(u=>u.availability!=='requestable'&&u.availability!=='unavailable'&&u.capabilities.includes(cap));
export function updateZoneContestation(world,delta,domain=null){
  for(const z of world.zones)if(domain===null||z.domain===domain)z.contestation=bounded(z.contestation+delta);
  world.contestation=world.zones.reduce((sum,z)=>sum+z.contestation,0)/Math.max(1,world.zones.length);
}

export function environmentFit(unit,environment,{parent=null,placement=null,db=null}={}){
  const reasons=[];const requirements=parse(unit.requires_json);
  for(const [key,value] of Object.entries(requirements)){
    if(key==='warship_parent'){if(!parent?.isWarship)reasons.push('compatible_warship_parent_required');}
    else if(environment[key]!==value)reasons.push('environment:'+key);
  }
  if(['sea','undersea'].includes(unit.basing)){
    if(Number(environment.water_depth_m)<unit.game_min_water_depth_m)reasons.push('route_depth');
    if(environment.sea_ice&&!environment.ice_route_allowed)reasons.push('ice_route_not_authorized');
  }
  if(unit.basing==='runway'&&!environment.shore_airbase_authorized)reasons.push('authorized_airbase_required');
  if(unit.basing==='carrier'){
    if(!parent&&!environment.shore_airbase_authorized)reasons.push('carrier_or_authorized_airbase_required');
    if(parent&&db&&!list(db,'host_compatibility').some(x=>x.host_id===parent.classId&&x.child_id===unit.id))reasons.push('carrier_incompatible');
  }
  if(unit.basing==='rotary'){
    if(!parent&&!environment.shore_airbase_authorized)reasons.push('rotary_base_required');
    if(parent){
      if(!environment.deck_ops_allowed)reasons.push('deck_operations_unavailable');
      if(db&&!list(db,'host_compatibility').some(x=>x.host_id===parent.classId&&x.child_id===unit.id))reasons.push('helicopter_parent_incompatible');
    }
  }
  if(unit.basing==='parent'&&!parent)reasons.push('parent_required');
  if(unit.basing==='parent'&&parent&&db&&!requirements.warship_parent&&!list(db,'host_compatibility').some(x=>x.host_id===parent.classId&&x.child_id===unit.id))reasons.push('parent_incompatible');
  if(unit.basing==='land'&&placement!=='transport_hold'&&!environment.land_access)reasons.push('land_access_required');
  return {ok:reasons.length===0,reasons};
}

export function resolveRoster(db,{missionId,countryId,environmentOverride={}}){
  const mission=insist(find(db,'mission_profiles',missionId),'unknown_mission');
  insist(playableCountries(db).some(c=>c.id===countryId),'country_not_playable');
  const region=find(db,'regions',mission.region_id);
  const environment={...parse(region.environment_json),...parse(mission.environment_json),...environmentOverride};
  const units=[],blocked=[],pending=list(db,'mission_slots').filter(s=>s.mission_id===missionId).map(clone);
  for(let guard=0;pending.length&&guard<50;guard++){
    let progressed=false;
    for(let i=pending.length-1;i>=0;i--){
      const slot=pending[i];
      if(slot.parent_slot&&pending.some(s=>s.slot_key===slot.parent_slot))continue;
      const parent=slot.parent_slot?units.find(u=>u.slotKey===slot.parent_slot):null;
      const candidates=slot.fixed_unit_id?[find(db,'unit_classes',slot.fixed_unit_id)]:list(db,'role_candidates').filter(c=>c.role_id===slot.role_id&&c.country_id===countryId).sort((a,b)=>b.priority-a.priority||a.unit_id.localeCompare(b.unit_id)).map(c=>find(db,'unit_classes',c.unit_id));
      const checks=candidates.map(u=>({unit:u,fit:environmentFit(u,environment,{parent,placement:slot.placement_kind,db})}));
      let chosen=checks.find(x=>x.fit.ok)?.unit;
      if(slot.parent_slot&&!parent)chosen=null;
      if(chosen){
        for(let n=0;n<slot.count;n++){
          const uid=`${missionId}:${countryId}:${slot.slot_key}:${n+1}`;
          units.push({id:uid,classId:chosen.id,countryId:chosen.country_id??null,ownerCountryId:slot.control_mode==='direct'?countryId:chosen.country_id,
            name:chosen.name_fr,slotKey:slot.slot_key,domain:chosen.domain,controlMode:slot.control_mode,
            availability:slot.availability,parentId:parent?.id??null,isWarship:chosen.is_warship===1,
            capabilities:unitCapabilities(db,chosen.id),pace:'slow',placementKind:slot.placement_kind,
            position:null,requiresRuntimePlacement:true});
        }
      }else blocked.push({slotKey:slot.slot_key,mandatory:Boolean(slot.mandatory),reasons:checks.flatMap(x=>x.fit.reasons).concat(slot.parent_slot&&!parent?['parent_slot_unavailable']:[])});
      pending.splice(i,1);progressed=true;
    }
    if(!progressed)break;
  }
  for(const s of pending)blocked.push({slotKey:s.slot_key,mandatory:Boolean(s.mandatory),reasons:['cyclic_or_missing_parent']});
  const availableCaps=new Set(units.filter(u=>u.availability!=='requestable').flatMap(u=>u.capabilities));
  const missingCapabilities=parse(mission.required_capabilities_json).filter(c=>!availableCaps.has(c));
  return {missionId,countryId,environment,units,blocked,missingCapabilities,
    ready:!blocked.some(x=>x.mandatory)&&missingCapabilities.length===0};
}

export function createWorld(db,options){
  const roster=resolveRoster(db,options);insist(roster.ready,'mission_not_ready:'+roster.missingCapabilities.join(','));
  const mission=find(db,'mission_profiles',options.missionId);const director=parse(mission.director_json);
  insist(Number.isFinite(director.event_interval_sim_s)&&director.event_interval_sim_s>0,'invalid_director_interval');
  const actorIds=new Set(list(db,'support_pools').filter(p=>p.mission_id===options.missionId&&p.beneficiary_country===options.countryId).map(p=>p.actor_id));
  const truthByTemplate={};
  for(const t of list(db,'crisis_templates')){
    const variants=parse(t.variants_json);let n=(hash(options.missionId+':'+String(options.seed??1)+':truth:'+t.family)/4294967296)*variants.reduce((a,b)=>a+b.weight,0);
    truthByTemplate[t.id]=variants.at(-1).id;
    for(const variant of variants){n-=variant.weight;if(n<0){truthByTemplate[t.id]=variant.id;break;}}
  }
  const zones=list(db,'mission_zones').filter(z=>z.mission_id===options.missionId).map(z=>({id:z.id,label:z.label_fr,domain:z.domain,jurisdiction:z.jurisdiction,contestation:z.initial_contestation}));
  return {schemaVersion:3,missionId:options.missionId,countryId:options.countryId,seed:String(options.seed??1),truthByTemplate,zones,
    environment:roster.environment,units:roster.units,simTime:0,duration:mission.duration_sim_s,
    randomState:hash(options.missionId+':'+String(options.seed??1)),
    pauseReasons:[],tension:director.initial_tension,contestation:zones.reduce((s,z)=>s+z.contestation,0)/zones.length,legitimacy:60,
    relations:Object.fromEntries([...actorIds].map(id=>[id,{trust:50}])),
    requests:[],evidence:[],diplomaticLedger:[],incidents:[],contacts:[],decisionOutcomes:[],
    nextEventAt:director.event_interval_sim_s,lastPopupAt:-1000000000,config:director,closed:false,
    responseEstimatesByFamily:{unknown_air:60,gnss:90,sar:240,weather:60,port:240,drones:120,cable:240,pipeline:180,seabed:240,asw:240,information:90,ship_anomaly:120},
    convoy:options.missionId==='convoy_humanitarian'?{initialManifest:roster.units.filter(u=>u.classId==='civil.humanitarian_freighter').map(u=>u.id),destroyedIds:[],lossCrisisEmitted:false}:null};
}
export function addPause(world,reason){if(!world.pauseReasons.includes(reason))world.pauseReasons.push(reason);}
export function removePause(world,reason){world.pauseReasons=world.pauseReasons.filter(x=>x!==reason);}
export function canGiveDirectOrder(world,id){return world.units.find(u=>u.id===id)?.controlMode==='direct';}
export function registerEvidence(world,{id,incidentId,sourceId,independenceGroup,observedSimTime=world.simTime,fact,provider}){
  insist(['simulation_sensor','operator_report','verified_partner_report'].includes(provider),'evidence_provider_not_allowed');
  insist(world.incidents.some(e=>e.id===incidentId),'unknown_incident');
  insist(observedSimTime<=world.simTime&&observedSimTime>=0,'invalid_observation_time');
  if(world.evidence.some(e=>e.id===id))return false;
  insist(id&&sourceId&&independenceGroup&&fact,'incomplete_evidence');
  world.evidence.push({id,incidentId,sourceId,independenceGroup,observedSimTime,fact,provider});return true;
}
const evidenceCount=world=>new Set(world.evidence.map(e=>e.incidentId+':'+e.independenceGroup)).size;
export function applyDiplomacy(db,world,{actionId,actorId,decisionId}){
  const prior=world.diplomaticLedger.find(x=>x.decisionId===decisionId);if(prior)return clone(prior);
  const action=insist(find(db,'diplomatic_actions',actionId),'unknown_diplomatic_action');
  insist(world.relations[actorId],'actor_not_in_mission');
  const dedupKey=actionId+':'+actorId;
  if(world.diplomaticLedger.some(x=>x.dedupKey===dedupKey))return {ok:false,reason:'already_applied_to_actor'};
  const requirements=parse(action.requirements_json);
  if(evidenceCount(world)<(requirements.evidence_min??0))return {ok:false,reason:'verified_evidence_required'};
  if(requirements.active_family&&!world.incidents.some(e=>e.family===requirements.active_family&&e.status==='active'))return {ok:false,reason:'relevant_active_incident_required'};
  for(const [key,delta] of Object.entries(parse(action.effects_json))){
    if(key==='trust')world.relations[actorId].trust=bounded(world.relations[actorId].trust+delta);
    else if(key==='contestation')updateZoneContestation(world,delta,actionId==='deconflict_airspace'?'air':null);
    else world[key]=bounded(world[key]+delta);
  }
  const receipt={ok:true,decisionId,dedupKey,actionId,actorId,at:world.simTime};
  world.diplomaticLedger.push(receipt);world.decisionOutcomes.push({kind:'diplomatic_result',actionId,actorId,at:world.simTime});return clone(receipt);
}

export function supportEligibility(db,world,poolId){
  const p=find(db,'support_pools',poolId);const reasons=[];
  if(!p||p.mission_id!==world.missionId||p.beneficiary_country!==world.countryId)return {ok:false,reasons:['pool_not_available_in_this_mission']};
  if(p.effect_kind==='base_access'&&world.environment.shore_airbase_authorized)reasons.push('base_access_already_authorized');
  const relationship=world.relations[p.actor_id];
  if(!relationship||relationship.trust<p.min_trust)reasons.push('insufficient_partner_trust');
  if(world.legitimacy<p.min_legitimacy)reasons.push('mandate_not_sufficient');
  if(evidenceCount(world)<p.min_evidence)reasons.push('verified_evidence_required');
  for(const [key,value] of Object.entries(parse(p.requires_json)))if(world.environment[key]!==value)reasons.push(key+'_required');
  if(world.requests.filter(r=>r.poolId===poolId&&!['rejected','cancelled'].includes(r.status)).length>=p.finite_count)reasons.push('asset_already_reserved');
  if(p.effect_kind==='unit'&&world.requests.filter(r=>r.effectKind==='unit'&&!['rejected','cancelled'].includes(r.status)).length>=world.config.reinforcement_capacity)reasons.push('mission_reinforcement_capacity_reached');
  if(world.simTime+p.review_sim_s+p.transit_sim_s+world.config.response_margin_sim_s>world.duration)reasons.push('arrival_too_late');
  if(p.unit_id){const unit=find(db,'unit_classes',p.unit_id);reasons.push(...environmentFit(unit,world.environment,{db}).reasons);}
  return {ok:reasons.length===0,reasons};
}
export function requestSupport(db,world,{poolId,requestId}){
  insist(typeof requestId==='string'&&requestId.length>0,'request_id_required');
  const existing=world.requests.find(r=>r.id===requestId);if(existing){insist(existing.poolId===poolId,'request_id_reused_for_another_pool');return clone(existing);}
  const eligibility=supportEligibility(db,world,poolId);if(!eligibility.ok)return {ok:false,status:'ineligible',reasons:eligibility.reasons};
  const p=find(db,'support_pools',poolId);
  const r={ok:true,id:requestId,poolId,actorId:p.actor_id,effectKind:p.effect_kind,classId:p.unit_id,
    status:'under_review',requestedAt:world.simTime,reviewAt:world.simTime+p.review_sim_s,arrivalAt:null,
    controlMode:p.control_mode,decisionThresholds:{trust:p.min_trust,legitimacy:p.min_legitimacy,evidence:p.min_evidence},publicPresenceDelta:p.public_presence_delta};
  world.requests.push(r);return clone(r);
}
function completeNonPhysicalSupport(world,r){
  if(r.effectKind==='base_access')world.environment.shore_airbase_authorized=true;
  if(r.effectKind==='information')world.decisionOutcomes.push({kind:'partner_information_available',requestId:r.id,at:world.simTime,grantsExactEnemyLocation:false});
  r.status='arrived';r.completedAt=world.simTime;
}
export function confirmSupportSpawn(db,world,{requestId,spawnAnchorId,validDomain,validPlacement}){
  const r=insist(world.requests.find(x=>x.id===requestId),'unknown_request');
  if(r.status==='arrived')return world.units.find(u=>u.supportRequestId===r.id);
  insist(!world.closed,'mission_already_closed');
  insist(r.status==='arrival_ready','support_not_at_arrival_stage');
  const cls=find(db,'unit_classes',r.classId);
  insist(validPlacement===true&&spawnAnchorId&&validDomain===cls.domain,'valid_domain_spawn_required');
  insist(environmentFit(cls,world.environment,{db}).ok,'environment_changed_before_arrival');
  const instance={id:'support:'+r.id,classId:cls.id,countryId:cls.country_id,ownerCountryId:cls.country_id,name:cls.name_fr,domain:cls.domain,
    controlMode:r.controlMode,availability:'on_station',parentId:null,isWarship:cls.is_warship===1,
    capabilities:unitCapabilities(db,cls.id),pace:'slow',position:null,spawnAnchorId,requiresRuntimePlacement:false,supportRequestId:r.id};
  world.units.push(instance);r.status='arrived';r.completedAt=world.simTime;
  updateZoneContestation(world,r.publicPresenceDelta,cls.domain);
  return clone(instance);
}

function admitIncident(db,world){
  if(world.incidents.length>=world.config.total_event_cap)return;
  if(world.simTime-world.lastPopupAt<world.config.min_new_popup_gap_sim_s)return;
  const candidates=list(db,'mission_crises').filter(link=>link.mission_id===world.missionId&&world.simTime>=link.earliest_sim_s&&world.simTime<=link.latest_sim_s).map(link=>({link,template:find(db,'crisis_templates',link.crisis_id)})).filter(({template:t})=>{
    if(world.incidents.some(e=>e.family===t.family))return false;
    if(world.simTime+t.duration_sim_s+world.config.response_margin_sim_s>world.duration)return false;
    if((world.responseEstimatesByFamily[t.family]??Infinity)+world.config.response_margin_sim_s>t.duration_sim_s)return false;
    if(Object.entries(parse(t.requires_json)).some(([key,value])=>world.environment[key]!==value))return false;
    if(!parse(t.response_alternatives_json).some(set=>set.every(cap=>has(world,cap))))return false;
    const activeCount=world.incidents.filter(e=>e.status==='active'&&e.severity===t.severity).length;
    const cap=t.severity==='major'?world.config.max_major:t.severity==='minor'?world.config.max_minor:world.config.max_information;
    return activeCount<cap;
  });
  if(!candidates.length)return;
  const weights=candidates.map(({link,template})=>link.base_weight*(1+(['unknown_air','ship_anomaly','drones'].includes(template.family)?Math.min(.5,world.contestation/200):0)));
  let choice=random(world)*weights.reduce((a,b)=>a+b,0);let pick=candidates.at(-1);
  for(let i=0;i<candidates.length;i++){choice-=weights[i];if(choice<0){pick=candidates[i];break;}}
  const t=pick.template;const truth=world.truthByTemplate[t.id];
  const id='incident:'+t.id;const entity=parse(t.observable_entity_json);
  const zoneDomain=entity.domain==='air'?'air':entity.domain==='land'?'land':'surface';
  const zone=world.zones.find(z=>z.domain===zoneDomain)??world.zones[0];
  const e={id,templateId:t.id,family:t.family,label:t.label_fr,severity:t.severity,status:'active',announcedAt:world.simTime,deadline:world.simTime+t.duration_sim_s,hiddenTruth:truth,brief:t.brief_fr,playerFacts:[],contactId:null,zoneId:zone.id};
  if(['air','surface','subsurface'].includes(entity.domain)){
    const contact={id:'contact:'+t.id,domain:entity.domain,status:'unknown',knownClassId:null,localizationConfidence:.45,hostilityConfirmed:false,engagementAuthorized:false,requiresRuntimePlacement:true};
    world.contacts.push(contact);e.contactId=contact.id;
  }
  world.incidents.push(e);world.lastPopupAt=world.simTime;
  if(t.family==='unknown_air'){world.tension=bounded(world.tension+2);updateZoneContestation(world,1,'air');}
}
function processDue(db,world){
  for(const r of world.requests){
    if(r.status==='under_review'&&r.reviewAt<=world.simTime){
      const d=r.decisionThresholds;
      if(world.relations[r.actorId].trust<d.trust||world.legitimacy<d.legitimacy||evidenceCount(world)<d.evidence)r.status='rejected';
      else {r.status='in_transit';r.acceptedAt=world.simTime;r.arrivalAt=world.simTime+find(db,'support_pools',r.poolId).transit_sim_s;}
    }
    if(r.status==='in_transit'&&r.arrivalAt<=world.simTime){
      if(r.effectKind==='unit')r.status='arrival_ready';else completeNonPhysicalSupport(world,r);
    }
  }
  for(const e of world.incidents)if(e.status==='active'&&e.deadline<=world.simTime){e.status='expired';e.expiredAt=world.simTime;world.tension=bounded(world.tension+(e.severity==='major'?3:1));}
}
export function advanceSimulation(db,world,simSeconds){
  insist(Number.isFinite(simSeconds)&&simSeconds>=0,'invalid_simulation_delta');
  if(world.pauseReasons.length||world.closed)return world;
  const target=Math.min(world.duration,world.simTime+simSeconds);
  while(world.simTime<target){
    const times=[target,world.nextEventAt,
      ...world.requests.flatMap(r=>r.status==='under_review'?[r.reviewAt]:r.status==='in_transit'?[r.arrivalAt]:[]),
      ...world.incidents.filter(e=>e.status==='active').map(e=>e.deadline)].filter(t=>t>world.simTime);
    world.simTime=Math.min(...times);
    processDue(db,world);
    if(world.nextEventAt<=world.simTime){admitIncident(db,world);world.nextEventAt+=world.config.event_interval_sim_s;}
  }
  if(world.simTime>=world.duration)world.closed=true;
  return world;
}
export function resolveIncident(world,{incidentId,resolutionId,outcome='stabilized',provider}){
  insist(provider==='simulation_task','resolution_requires_simulation_task');
  const e=insist(world.incidents.find(x=>x.id===incidentId),'unknown_incident');
  if(e.resolutionId)return {ok:true,alreadyApplied:true};
  insist(['stabilized','resolved','handed_over'].includes(outcome),'invalid_resolution');
  e.status=outcome;e.resolutionId=resolutionId;e.resolvedAt=world.simTime;
  world.decisionOutcomes.push({kind:'incident_resolution',incidentId,resolutionId,outcome,at:world.simTime});return {ok:true};
}
export function targetability(contact){return {targetable:contact.localizationConfidence>=.9,mayEngage:contact.localizationConfidence>=.9&&contact.hostilityConfirmed===true&&contact.engagementAuthorized===true};}
export function markConvoyLoss(world,unitId){
  const convoy=world.convoy;if(!convoy||!convoy.initialManifest.includes(unitId))return false;
  if(!convoy.destroyedIds.includes(unitId))convoy.destroyedIds.push(unitId);
  if(!convoy.lossCrisisEmitted&&convoy.destroyedIds.length/convoy.initialManifest.length>=.5){
    convoy.lossCrisisEmitted=true;world.decisionOutcomes.push({kind:'humanitarian_loss_threshold',at:world.simTime,ratio:convoy.destroyedIds.length/convoy.initialManifest.length});return true;
  }return false;
}
export function publicBriefing(db,world){
  const m=find(db,'mission_profiles',world.missionId);
  const groups=list(db,'task_groups').filter(g=>g.mission_id===world.missionId).map(g=>{
    const slots=list(db,'task_group_members').filter(x=>x.group_id===g.id).map(x=>find(db,'mission_slots',x.slot_id)?.slot_key);
    const memberIds=[...new Set(world.units.filter(u=>slots.includes(u.slotKey)).map(u=>u.id))];
    return {id:g.id,label:g.label_fr,memberIds,uniqueCount:memberIds.length};
  });
  return {missionId:m.id,title:m.name_fr,countryId:world.countryId,simTime:world.simTime,duration:world.duration,
    uniqueUnitCount:world.units.length,directUnitCount:world.units.filter(u=>u.controlMode==='direct').length,
    units:world.units.map(u=>({id:u.id,classId:u.classId,name:u.name,domain:u.domain,countryId:u.countryId,controlMode:u.controlMode,availability:u.availability,parentId:u.parentId,capabilities:u.capabilities})),
    groups,zones:clone(world.zones),incidents:world.incidents.map(({hiddenTruth,...rest})=>clone(rest)),contacts:clone(world.contacts),
    support:world.requests.map(({decisionThresholds,...rest})=>clone(rest)),tension:world.tension,contestation:world.contestation,legitimacy:world.legitimacy};
}
export const serializeWorld=world=>JSON.stringify(world);
export function restoreWorld(serialized){const w=JSON.parse(serialized);insist(w.schemaVersion===3,'unsupported_save_version');return w;}
