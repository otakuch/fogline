PRAGMA foreign_keys=ON;
CREATE TABLE metadata(key TEXT PRIMARY KEY,value TEXT NOT NULL);
CREATE TABLE countries(id TEXT PRIMARY KEY,name_fr TEXT NOT NULL,name_en TEXT NOT NULL,playable INTEGER NOT NULL CHECK(playable IN(0,1)));
CREATE TABLE sources(id TEXT PRIMARY KEY,title TEXT NOT NULL,url TEXT,checked_on TEXT NOT NULL,verification_scope TEXT NOT NULL);
CREATE TABLE capabilities(id TEXT PRIMARY KEY,label_fr TEXT NOT NULL);
CREATE TABLE unit_classes(
 id TEXT PRIMARY KEY,country_id TEXT REFERENCES countries(id),name_fr TEXT NOT NULL,name_en TEXT NOT NULL,
 domain TEXT NOT NULL CHECK(domain IN('surface','subsurface','air','land','cyber','electronic')),
 profile_kind TEXT NOT NULL CHECK(profile_kind IN('real_class','abstract_team','civilian_archetype','legacy_archetype')),
 source_id TEXT NOT NULL REFERENCES sources(id),source_status TEXT NOT NULL,
 is_warship INTEGER NOT NULL CHECK(is_warship IN(0,1)),
 basing TEXT NOT NULL CHECK(basing IN('sea','undersea','runway','rotary','carrier','land','remote','parent')),
 game_min_water_depth_m REAL NOT NULL DEFAULT 0 CHECK(game_min_water_depth_m>=0),
 requires_json TEXT NOT NULL CHECK(json_valid(requires_json)),notes_fr TEXT NOT NULL,
 real_performance_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(real_performance_json)),
 game_profile_json TEXT NOT NULL CHECK(json_valid(game_profile_json))
);
CREATE TABLE unit_capabilities(unit_id TEXT NOT NULL REFERENCES unit_classes(id),capability_id TEXT NOT NULL REFERENCES capabilities(id),PRIMARY KEY(unit_id,capability_id));
CREATE TABLE roles(id TEXT PRIMARY KEY,label_fr TEXT NOT NULL,required_capabilities_json TEXT NOT NULL CHECK(json_valid(required_capabilities_json)));
CREATE TABLE role_candidates(role_id TEXT NOT NULL REFERENCES roles(id),country_id TEXT NOT NULL REFERENCES countries(id),unit_id TEXT NOT NULL REFERENCES unit_classes(id),priority INTEGER NOT NULL,match_scope TEXT NOT NULL,PRIMARY KEY(role_id,country_id,unit_id));
CREATE TABLE host_compatibility(host_id TEXT NOT NULL REFERENCES unit_classes(id),child_id TEXT NOT NULL REFERENCES unit_classes(id),game_slots INTEGER NOT NULL CHECK(game_slots>0),origin TEXT NOT NULL,PRIMARY KEY(host_id,child_id));
CREATE TABLE regions(id TEXT PRIMARY KEY,name_fr TEXT NOT NULL,environment_json TEXT NOT NULL CHECK(json_valid(environment_json)));
CREATE TABLE mission_profiles(id TEXT PRIMARY KEY,name_fr TEXT NOT NULL,region_id TEXT NOT NULL REFERENCES regions(id),legacy_id TEXT,duration_sim_s INTEGER NOT NULL CHECK(duration_sim_s>0),environment_json TEXT NOT NULL CHECK(json_valid(environment_json)),required_capabilities_json TEXT NOT NULL CHECK(json_valid(required_capabilities_json)),director_json TEXT NOT NULL CHECK(json_valid(director_json)),integration_status TEXT NOT NULL);
CREATE TABLE mission_zones(id TEXT PRIMARY KEY,mission_id TEXT NOT NULL REFERENCES mission_profiles(id),label_fr TEXT NOT NULL,domain TEXT NOT NULL,jurisdiction TEXT NOT NULL,initial_contestation INTEGER NOT NULL CHECK(initial_contestation BETWEEN 0 AND 100),geometry_policy TEXT NOT NULL);
CREATE TABLE mission_slots(id TEXT PRIMARY KEY,mission_id TEXT NOT NULL REFERENCES mission_profiles(id),slot_key TEXT NOT NULL,role_id TEXT REFERENCES roles(id),fixed_unit_id TEXT REFERENCES unit_classes(id),count INTEGER NOT NULL CHECK(count>0),control_mode TEXT NOT NULL CHECK(control_mode IN('direct','coordinate','operator')),availability TEXT NOT NULL CHECK(availability IN('on_station','embarked','onshore','requestable')),parent_slot TEXT,mandatory INTEGER NOT NULL CHECK(mandatory IN(0,1)),placement_kind TEXT NOT NULL,UNIQUE(mission_id,slot_key),CHECK((role_id IS NULL)!=(fixed_unit_id IS NULL)));
CREATE TABLE task_groups(id TEXT PRIMARY KEY,mission_id TEXT NOT NULL REFERENCES mission_profiles(id),label_fr TEXT NOT NULL,purpose_fr TEXT NOT NULL);
CREATE TABLE task_group_members(group_id TEXT NOT NULL REFERENCES task_groups(id),slot_id TEXT NOT NULL REFERENCES mission_slots(id),PRIMARY KEY(group_id,slot_id));
CREATE TABLE actors(id TEXT PRIMARY KEY,label_fr TEXT NOT NULL,country_id TEXT REFERENCES countries(id),region_id TEXT REFERENCES regions(id),kind TEXT NOT NULL);
CREATE TABLE support_pools(id TEXT PRIMARY KEY,mission_id TEXT NOT NULL REFERENCES mission_profiles(id),beneficiary_country TEXT NOT NULL REFERENCES countries(id),actor_id TEXT NOT NULL REFERENCES actors(id),unit_id TEXT REFERENCES unit_classes(id),effect_kind TEXT NOT NULL CHECK(effect_kind IN('unit','base_access','information')),finite_count INTEGER NOT NULL CHECK(finite_count>0),control_mode TEXT NOT NULL CHECK(control_mode IN('coordinate','operator','direct')),min_trust INTEGER NOT NULL,min_legitimacy INTEGER NOT NULL,min_evidence INTEGER NOT NULL,review_sim_s INTEGER NOT NULL CHECK(review_sim_s>0),transit_sim_s INTEGER NOT NULL CHECK(transit_sim_s>=0),requires_json TEXT NOT NULL CHECK(json_valid(requires_json)),public_presence_delta INTEGER NOT NULL DEFAULT 0);
CREATE TABLE diplomatic_actions(id TEXT PRIMARY KEY,label_fr TEXT NOT NULL,requirements_json TEXT NOT NULL CHECK(json_valid(requirements_json)),effects_json TEXT NOT NULL CHECK(json_valid(effects_json)),repeat_policy TEXT NOT NULL);
CREATE TABLE crisis_templates(id TEXT PRIMARY KEY,family TEXT NOT NULL,label_fr TEXT NOT NULL,severity TEXT NOT NULL CHECK(severity IN('major','minor','information')),duration_sim_s INTEGER NOT NULL CHECK(duration_sim_s>0),response_alternatives_json TEXT NOT NULL CHECK(json_valid(response_alternatives_json)),requires_json TEXT NOT NULL CHECK(json_valid(requires_json)),variants_json TEXT NOT NULL CHECK(json_valid(variants_json)),observable_entity_json TEXT NOT NULL CHECK(json_valid(observable_entity_json)),brief_fr TEXT NOT NULL,legacy_payload_json TEXT CHECK(legacy_payload_json IS NULL OR json_valid(legacy_payload_json)));
CREATE TABLE mission_crises(mission_id TEXT NOT NULL REFERENCES mission_profiles(id),crisis_id TEXT NOT NULL REFERENCES crisis_templates(id),base_weight REAL NOT NULL CHECK(base_weight>0),earliest_sim_s INTEGER NOT NULL,latest_sim_s INTEGER NOT NULL,PRIMARY KEY(mission_id,crisis_id),CHECK(earliest_sim_s>=0 AND latest_sim_s>=earliest_sim_s));
CREATE TABLE legacy_aliases(legacy_id TEXT PRIMARY KEY,canonical_id TEXT NOT NULL,alias_kind TEXT NOT NULL,policy TEXT NOT NULL);
CREATE TABLE runtime_sessions(id TEXT PRIMARY KEY,mission_id TEXT NOT NULL REFERENCES mission_profiles(id),country_id TEXT NOT NULL REFERENCES countries(id),seed TEXT NOT NULL,sim_time_s REAL NOT NULL DEFAULT 0 CHECK(sim_time_s>=0),state_json TEXT NOT NULL CHECK(json_valid(state_json)));
CREATE TABLE runtime_decision_ledger(session_id TEXT NOT NULL REFERENCES runtime_sessions(id),decision_id TEXT NOT NULL,sim_time_s REAL NOT NULL,payload_json TEXT NOT NULL CHECK(json_valid(payload_json)),PRIMARY KEY(session_id,decision_id));
CREATE INDEX idx_units_country ON unit_classes(country_id,domain);
CREATE INDEX idx_slots_mission ON mission_slots(mission_id);
CREATE INDEX idx_support_mission ON support_pools(mission_id,beneficiary_country);
CREATE INDEX idx_events_mission ON mission_crises(mission_id);
CREATE VIEW playable_country_catalog AS SELECT c.id AS country_id,c.name_fr,u.* FROM countries c JOIN unit_classes u ON u.country_id=c.id WHERE c.playable=1;
