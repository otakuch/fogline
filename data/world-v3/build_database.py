"""Construit un catalogue de jeu, sans dépendance externe ni déploiement."""
from pathlib import Path
import json,sqlite3,zipfile,hashlib

HERE=Path(__file__).resolve().parent
OLD=HERE/'imports'
if not OLD.is_dir():OLD=HERE.parents[1]/'sources_pays'
with zipfile.ZipFile(OLD/'FOGLINE_Base_Navale_US_FR_V2.zip') as z:
    legacy=json.loads(z.read('fogline-unites.json'))
with zipfile.ZipFile(OLD/'FOGLINE_Base_Unites_US_FR_V1.zip') as z:
    legacy_v1=json.loads(z.read('fogline-unites.json'))
BP=HERE.parent/'FOGLINE_BALTIQUE_CRISES_V1'/'crises_baltique.json'
if (OLD/'FOGLINE_BALTIQUE_CRISES_V1.zip').is_file():
    with zipfile.ZipFile(OLD/'FOGLINE_BALTIQUE_CRISES_V1.zip') as z:
        baltic=json.loads(z.read('FOGLINE_BALTIQUE_CRISES_V1/crises_baltique.json'))['crises']
elif BP.is_file():baltic=json.loads(BP.read_text())['crises']
else:
    with zipfile.ZipFile(HERE.parent/'FOGLINE_BALTIQUE_CRISES_V1.zip') as z:
        baltic=json.loads(z.read('FOGLINE_BALTIQUE_CRISES_V1/crises_baltique.json'))['crises']

tables={k:[] for k in ['metadata','countries','sources','capabilities','unit_classes','unit_capabilities','roles','role_candidates','host_compatibility','regions','mission_profiles','mission_zones','mission_slots','task_groups','task_group_members','actors','support_pools','diplomatic_actions','crisis_templates','mission_crises','legacy_aliases']}
def add(t,**row):tables[t].append(row);return row
def j(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
for k,v in {'schema_version':'3','data_version':'3.0.0','created_on':'2026-12-04','purpose':'game_design_reference_and_integration_data','actual_deployment_data':'none','numeric_values':'gameplay_parameters_not_real_performance','route':'mission > country > briefing > launch','legacy_source_versions':j({'units':'1.0.0','naval':'2.0.0','baltic':'1.0'})}.items():add('metadata',key=k,value=v)
for cid,fr,en,p in [('FR','France','France',1),('US','États-Unis','United States',1),('GB','Royaume-Uni','United Kingdom',0),('CA','Canada','Canada',0)]:add('countries',id=cid,name_fr=fr,name_en=en,playable=p)
SOURCES=[
 ('legacy_v1','Base unités FOGLINE V1',None,'Données de conception antérieures ; identifiants conservés, noms génériques remplacés pour les nouvelles parties.'),
 ('legacy_naval_v2','Base navale FOGLINE V2',None,'Vingt classes et équivalences de rôles héritées. Pas une preuve de disponibilité opérationnelle actuelle.'),
 ('baltic_v1','Module Baltique FOGLINE V1',None,'Dix crises originales héritées ; leurs paramètres sont des choix de conception.'),
 ('game','Profils abstraits FOGLINE',None,'Archétypes, équipes, permissions et valeurs numériques de gameplay uniquement.'),
 ('fr_fremm','Ministère des Armées — FREMM et Caïman','https://www.defense.gouv.fr/sites/default/files/ministere-armees/14.11.2023%20Admission%20au%20service%20actif%20de%20la%20FREMM-DA%20Lorraine.pdf','Document officiel ouvert : rôles FREMM/FREMM-DA et emploi du Caïman.'),
 ('fr_nh90','Ministère des Armées — Caïman Marine','https://www.defense.gouv.fr/marine/force-laeronautique-navale/caiman-marine','Rôles documentés dans le résultat officiel ; ouverture directe indisponible.'),
 ('fr_nh90_tth','Assemblée nationale — variantes NH90','https://www.assemblee-nationale.fr/dyn/opendata/RAPPANR5L15B4524-tIII-a12.html','Référence publique aux rôles transport TTH et marine NFH ; pas un état de disponibilité.'),
 ('fr_atl2','Ministère des Armées — Atlantique 2','https://www.defense.gouv.fr/en/node/1968','Rôle de patrouille maritime documenté dans le résultat officiel.'),
 ('fr_rafale','Ministère des Armées — Rafale Marine','https://www.defense.gouv.fr/sites/default/files/ministere-armees/Fiche%20LPM%20-%20Rafale%20Marine.pdf','Rôles et distinction de variante ; aucune donnée de portée importée.'),
 ('fr_rafale_bc','DGA — Rafale B/C','https://www.defense.gouv.fr/dga/actualites/dga-receptionne-deux-rafale-destines-larmee-lair-lespace','Référence officielle à la composante terrestre de l’AAE, distincte du Rafale Marine.'),
 ('fr_vbci','Ministère des Armées — VBCI','https://www.defense.gouv.fr/terre/nos-materiels/nos-equipements-terre/nos-vehicules/vehicules-blindes-combat/vbci-vehicule-blinde-combat','Rôle de transport et appui infanterie ; résultat officiel consulté, page non ouverte.'),
 ('fr_griffon','Armée de Terre — Griffon','https://www.terre.defense.gouv.fr/126e-regiment-dinfanterie/capacites-du-126e-regiment-dinfanterie/griffon-vehicule-blinde-multiroles','Rôle de transport protégé ; résultat officiel consulté.'),
 ('fr_leclerc','Ministère des Armées — chiffres clés 2025','https://www.defense.gouv.fr/sites/default/files/terre/PRAT%20-%20Livret%20Chiffres%20cle%CC%81s%202025_.pdf','Rôle du Leclerc dans le combat lourd ; aucune quantité de parc réutilisée.'),
 ('us_ddg','U.S. Navy — DDG 51','https://www.navy.mil/Resources/Fact-Files/Display-FactFiles/Article/2169871/destroyers-ddg-51/','Rôles AAW/ASW/ASuW et aéronefs des Flights IIA/III, résultat officiel. Profil de référence IIA ou ultérieur.'),
 ('us_p8','NAVAIR — P-8A','https://www.navair.navy.mil/product/P-8A-Poseidon','Page officielle ouverte : patrouille, ASM, ISR et recherche ; pas de récupération héliportée.'),
 ('us_mh60','U.S. Navy — MH-60R','https://www.navy.mil/Resources/Fact-Files/Display-FactFiles/Article/2166679/mh-60r-sea-hawk/mh-60r-seahawk/','Rôles officiels consultés via recherche ; la capacité SAR exige son équipement et sa disponibilité.'),
 ('us_fa18','U.S. Navy — F/A-18E/F','https://www.navy.mil/Resources/Fact-Files/Display-FactFiles/Article/2383479/fa-18a-d-hornet-and-fa-18ef-super-hornet-strike-fighter/','Rôle de chasse embarquée documenté ; ne pas confondre avec A/B/C/D.'),
 ('us_f16','U.S. Air Force — F-16','https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104505/f-16-fighting-falcon/','Rôle de chasseur multirôle basé à terre ; résultat officiel consulté.'),
 ('us_c130','U.S. Air Force — C-130J','https://www.af.mil/About-Us/Fact-Sheets/Display/Article/1555054/c-130-hercules/','Rôle de transport tactique et variante J dans la fiche officielle consultée via recherche ; aucune performance chiffrée importée.'),
 ('us_amphib','U.S. Navy — LHD/LHA','https://www.navy.mil/Resources/Fact-Files/Display-FactFiles/Article/2169814/amphibious-assault-ships-lhdlhar/','Rôles amphibies, MV-22 et distinction America Flight 0 sans radier ; recherche officielle.'),
 ('us_stryker','U.S. Army — Stryker','https://www.army.mil/article/283533/upgraded_vehicles_arrive_for_56th_stryker_brigade_combat_team','Page officielle ouverte : transport d’infanterie et variantes ; pas de performances copiées.'),
 ('us_abrams','U.S. Army — Abrams et Stryker','https://www.army.mil/article/293975/iron_brigade_trades_tanks_for_strykers_supports_army_transformation','Rôles distincts d’Abrams et de Stryker dans le résultat officiel.'),
 ('air_policing','État-major espagnol — police du ciel','https://emad.defensa.gob.es/en/operaciones/operaciones-en-el-exterior/36_Persistent_Effort/36.4_Enhanced_Air_Policing/index.html_2063069299.html','Page officielle ouverte : suivi, signalement et décision d’identification ; inspiration de gameplay, pas règle juridique ni automatisme de tir.')]
for sid,title,url,scope in SOURCES:add('sources',id=sid,title=title,url=url,checked_on='2026-12-04',verification_scope=scope)
CAPS={'escort':'Escorte','surface_observe':'Observation de surface','air_observe':'Veille aérienne','air_identify':'Identification aérienne','air_defense':'Défense aérienne','radio_coordination':'Coordination radio','asw_sensing':'Détection ASM','active_sonar':'Sonar actif','sonobuoys':'Bouées acoustiques','supply':'Soutien logistique','helicopter_host':'Plateforme hélicoptère','carrier_air_ops':'Aviation embarquée','amphibious':'Soutien amphibie','landing_craft':'Moyens de débarquement','transport':'Transport','medical':'Soutien médical','sar':'Récupération et secours','sar_search':'Recherche de naufragés','boarding':'Inspection maritime','special_operations':'Équipe spécialisée embarquée','infantry':'Protection à terre','armor':'Appui blindé','protected_transport':'Transport protégé','relay_repair':'Soutien transmissions','cyber_defense':'Défense cyber','electronic_support':'Soutien électromagnétique','underwater_inspection':'Inspection sous-marine','inspection_host':'Plateforme d’inspection','mine_countermeasures':'Expertise de guerre des mines','repair_service':'Préparation des réparations','humanitarian_cargo':'Transport humanitaire','passengers':'Transport de passagers'}
for cid,label in CAPS.items():add('capabilities',id=cid,label_fr=label)

def unit(uid,country,name,domain,caps,kind='real_class',source='game',warship=0,basing=None,depth=0,requires=None,notes=''):
    basing=basing or {'surface':'sea','subsurface':'undersea','air':'runway','land':'land','cyber':'remote','electronic':'remote'}[domain]
    add('unit_classes',id=uid,country_id=country,name_fr=name,name_en=name,domain=domain,profile_kind=kind,source_id=source,source_status='legacy_role_reference' if source=='legacy_naval_v2' else ('abstract_game_profile' if source=='game' else 'public_role_reference'),is_warship=warship,basing=basing,game_min_water_depth_m=depth,requires_json=j(requires or {}),notes_fr=notes or 'Profil de jeu par capacité ; équipement et disponibilité à fixer par le scénario.',real_performance_json='{}',game_profile_json=j({'pace':'slow','speed_hex_per_sim_min':{'surface':1,'subsurface':.7,'air':4,'land':.5,'cyber':0,'electronic':0}[domain],'numeric_origin':'gameplay_only','sonobuoy_default':'active' if 'sonobuoys' in caps else None}))
    for cap in sorted(set(caps)):add('unit_capabilities',unit_id=uid,capability_id=cap)

base_ship=['surface_observe','air_observe','radio_coordination']
roles=legacy['navalClasses']['roles']
for uid,c in legacy['navalClasses']['classes'].items():
    rs={rid for rid,r in roles.items() if uid in r['classesByCountry'].get(c['countryId'],[])}
    caps=list(base_ship);domain='surface';basing='sea';depth=5;warship=1;req={};source='legacy_naval_v2';notes='Classe héritée V2 ; aucune présence régionale actuelle n’est supposée.'
    if 'carrier' in rs:caps+=['carrier_air_ops','helicopter_host','escort'];depth=12;req={'strategic_presence_allowed':True}
    if 'air_defense_escort' in rs:caps+=['air_defense','escort','helicopter_host','boarding']
    if 'escort_ship' in rs:caps+=['asw_sensing','active_sonar','escort','helicopter_host','boarding'];depth=7
    if 'littoral_patrol' in rs:caps+=['escort','boarding'];depth=4
    if uid.startswith('us.') and 'littoral_patrol' in rs:caps+=['helicopter_host'];notes+=' Aucun module ASM n’est attribué au LCS de base.'
    if 'amphibious_ship' in rs:caps+=['amphibious','transport','medical','helicopter_host'];depth=8;req={'amphibious_allowed':True}
    if uid in ['fr.mistral','us.wasp','us.san_antonio']:caps+=['landing_craft']
    if uid=='us.america':notes+=' Profil Flight 0 : pas de radier ; aucun débarquement par chalands déduit de cette classe.'
    if 'attack_submarine' in rs:domain='subsurface';basing='undersea';caps=['asw_sensing','active_sonar'];depth=100;notes+=' Profondeur minimale de planification de jeu, pas tirant d’eau réel.'
    if 'support_ship' in rs:caps=['supply','radio_coordination'];warship=0;depth=9
    if 'expeditionary_sea_base' in rs:caps+=['transport','helicopter_host','supply'];warship=0;depth=10;req={'strategic_presence_allowed':True}
    if uid in ['fr.aquitaine','fr.alsace']:source='fr_fremm'
    if uid=='us.arleigh_burke':source='us_ddg';notes+=' Configuration de référence Flight IIA/III, jamais Flight I avec hélicoptère inventé.'
    unit(uid,c['countryId'],c['label'],domain,caps,source=source,warship=warship,basing=basing,depth=depth,requires=req,notes=notes)

unit('fr.atl2','FR','Atlantique 2','air',['surface_observe','asw_sensing','sonobuoys','sar_search','radio_coordination'],source='fr_atl2')
unit('us.p8a','US','P-8A Poseidon','air',['surface_observe','asw_sensing','sonobuoys','sar_search','radio_coordination'],source='us_p8')
unit('fr.nh90_nfh','FR','Caïman Marine — NH90 NFH','air',['surface_observe','asw_sensing','active_sonar','sonobuoys','sar'],source='fr_nh90',basing='rotary')
unit('us.mh60r','US','MH-60R Seahawk','air',['surface_observe','asw_sensing','active_sonar','sonobuoys','sar'],source='us_mh60',basing='rotary')
unit('fr.nh90_tth','FR','Caïman Terre — NH90 TTH','air',['transport','sar'],source='fr_nh90_tth',basing='rotary',notes='Transport, sans sonar ASM. Profil SAR subordonné à l’équipement du scénario.')
unit('us.mv22b','US','MV-22B Osprey','air',['transport'],source='us_amphib',basing='rotary')
unit('fr.rafale_c','FR','Rafale B/C — base terrestre','air',['air_observe','air_identify','air_defense'],source='fr_rafale_bc')
unit('fr.rafale_m','FR','Rafale M — aviation embarquée','air',['air_observe','air_identify','air_defense'],source='fr_rafale',basing='carrier')
unit('us.f16cd','US','F-16C/D — base terrestre','air',['air_observe','air_identify','air_defense'],source='us_f16')
unit('us.fa18ef','US','F/A-18E/F Super Hornet','air',['air_observe','air_identify','air_defense'],source='us_fa18',basing='carrier')
unit('us.c130j','US','C-130J Super Hercules','air',['transport','supply'],source='us_c130')
for uid,c,n,s,caps in [('fr.vbci','FR','VBCI','fr_vbci',['protected_transport','infantry']),('fr.griffon','FR','VBMR Griffon','fr_griffon',['protected_transport']),('fr.leclerc','FR','Leclerc','fr_leclerc',['armor']),('us.stryker','US','Stryker ICV','us_stryker',['protected_transport','infantry']),('us.abrams','US','M1A2 Abrams','us_abrams',['armor'])]:
    unit(uid,c,n,'land',caps,source=s,requires={'land_combat_allowed':True})
for c in ['FR','US']:
    lo=c.lower()
    unit(lo+'.infantry',c,'Section d’infanterie' if c=='FR' else 'Groupe d’infanterie US','land',['infantry','radio_coordination'],kind='abstract_team')
    unit(lo+'.relay_team',c,'Équipe de soutien transmissions '+c,'land',['relay_repair','radio_coordination'],kind='abstract_team')
    unit(lo+'.continuity_team',c,'Cellule de défense cyber '+c,'cyber',['cyber_defense','radio_coordination'],kind='abstract_team')
    unit(lo+'.ew_team',c,'Cellule de soutien électromagnétique '+c,'electronic',['electronic_support','air_observe'],kind='abstract_team')
unit('fr.commandos_marine','FR','Détachement de commandos marine','land',['boarding','special_operations'],kind='abstract_team',basing='parent',requires={'warship_parent':True})
unit('us.seal_team','US','Détachement SEAL','land',['boarding','special_operations'],kind='abstract_team',basing='parent',requires={'warship_parent':True})
unit('us.marines','US','Détachement de Marines','land',['infantry','radio_coordination'],kind='abstract_team')
for uid,n,domain,caps,basing,depth in [
 ('civil.inspection_vessel','Navire d’inspection opérateur','surface',['inspection_host','radio_coordination'],'sea',3),
 ('civil.inspection_rov','Drone sous-marin d’inspection','subsurface',['underwater_inspection'],'parent',0),
 ('civil.cable_repair','Câblier opérateur','surface',['repair_service','radio_coordination'],'sea',6),
 ('civil.rescue_vessel','Vedette de secours civile','surface',['sar','radio_coordination'],'sea',2),
 ('civil.humanitarian_freighter','Transport humanitaire','surface',['humanitarian_cargo'],'sea',6),
 ('civil.ferry','Ferry civil','surface',['passengers'],'sea',4)]:unit(uid,None,n,domain,caps,kind='civilian_archetype',basing=basing,depth=depth)
for uid,u in legacy_v1['unitTypes'].items():
    if u['countryId'] not in ['GB','CA']:continue
    mapping={'escort_ship':('surface',['escort','surface_observe','radio_coordination']),'support_ship':('surface',['supply','radio_coordination']),'patrol_aircraft':('air',['surface_observe','air_observe']),'rescue_helicopter':('air',['sar']),'continuity_team':('cyber',['cyber_defense'])}
    domain,caps=mapping[u['role']]
    unit(uid,u['countryId'],'Appui régional '+u['role']+' '+u['countryId'],domain,caps,kind='legacy_archetype',source='legacy_v1',basing='rotary' if u['role']=='rescue_helicopter' else None,notes='Archétype allié hérité, non jouable ; aucune classe réelle ou dotation actuelle attribuée.')

R={
 'escort':('Escorte polyvalente',['escort'],{'FR':['fr.aquitaine','fr.alsace'],'US':['us.arleigh_burke']}),
 'air_escort':('Escorte antiaérienne',['air_defense'],{'FR':['fr.horizon','fr.alsace'],'US':['us.arleigh_burke']}),
 'littoral':('Présence littorale',['surface_observe'],{'FR':['fr.floreal','fr.aquitaine'],'US':['us.freedom','us.independence','us.arleigh_burke']}),
 'supply':('Soutien logistique',['supply'],{'FR':['fr.jacques_chevallier'],'US':['us.john_lewis','us.henry_j_kaiser']}),
 'asw_air':('Patrouille ASM',['asw_sensing','sonobuoys'],{'FR':['fr.atl2'],'US':['us.p8a']}),
 'asw_helo':('Hélicoptère ASM',['asw_sensing'],{'FR':['fr.nh90_nfh'],'US':['us.mh60r']}),
 'rescue_helo':('Hélicoptère de secours',['sar'],{'FR':['fr.nh90_nfh','fr.nh90_tth'],'US':['us.mh60r']}),
 'interceptor':('Identification aérienne',['air_identify'],{'FR':['fr.rafale_c','fr.rafale_m'],'US':['us.f16cd','us.fa18ef']}),
 'amphibious':('Soutien amphibie',['amphibious'],{'FR':['fr.mistral'],'US':['us.san_antonio','us.wasp','us.america']}),
 'infantry':('Protection à terre',['infantry'],{'FR':['fr.infantry'],'US':['us.marines','us.infantry']}),
 'protected_transport':('Transport protégé',['protected_transport'],{'FR':['fr.griffon','fr.vbci'],'US':['us.stryker']}),
 'heavy_armor':('Appui blindé',['armor'],{'FR':['fr.leclerc'],'US':['us.abrams']}),
 'special_team':('Équipe spécialisée embarquée',['special_operations'],{'FR':['fr.commandos_marine'],'US':['us.seal_team']}),
 'relay':('Soutien transmissions',['relay_repair'],{'FR':['fr.relay_team'],'US':['us.relay_team']}),
 'cyber':('Défense cyber',['cyber_defense'],{'FR':['fr.continuity_team'],'US':['us.continuity_team']}),
 'ew':('Soutien électromagnétique',['electronic_support'],{'FR':['fr.ew_team'],'US':['us.ew_team']}),
 'submarine':('Sous-marin d’attaque',['asw_sensing'],{'FR':['fr.suffren'],'US':['us.virginia']})}
for rid,(label,required,countries) in R.items():
    add('roles',id=rid,label_fr=label,required_capabilities_json=j(required))
    for c,ids in countries.items():
        for i,uid in enumerate(ids):add('role_candidates',role_id=rid,country_id=c,unit_id=uid,priority=100-i*10,match_scope='capability_role_not_performance_equivalence')

hostpairs=[('fr.aquitaine','fr.nh90_nfh'),('fr.alsace','fr.nh90_nfh'),('fr.horizon','fr.nh90_nfh'),('fr.charles_de_gaulle','fr.rafale_m'),('fr.charles_de_gaulle','fr.nh90_nfh'),('us.arleigh_burke','us.mh60r'),('us.freedom','us.mh60r'),('us.independence','us.mh60r'),('us.nimitz','us.fa18ef'),('us.gerald_r_ford','us.fa18ef'),('us.wasp','us.mv22b'),('us.america','us.mv22b'),('us.san_antonio','us.mv22b'),('fr.mistral','fr.nh90_tth'),('civil.inspection_vessel','civil.inspection_rov')]
for h,c in hostpairs:add('host_compatibility',host_id=h,child_id=c,game_slots=2 if c.endswith('nfh') or c.endswith('mh60r') else 1,origin='public_role_or_scenario_fit_not_a_real_loadout_quantity')
for u in tables['unit_classes']:
    if u['is_warship'] and u['domain']=='surface':
        for c in ['fr.commandos_marine','us.seal_team']:
            if u['country_id']==c[:2].upper():add('host_compatibility',host_id=u['id'],child_id=c,game_slots=1,origin='scenario_compatible_warship_special_team')

region_defs=[
 ('north_atlantic','Atlantique Nord',{'surface_kind':'open_ocean','water_depth_m':180,'cold':True,'sea_state_game':3,'dense_traffic':False}),
 ('western_channel','Manche occidentale',{'surface_kind':'littoral','water_depth_m':20,'cold':False,'sea_state_game':2,'dense_traffic':True}),
 ('continental_europe','Europe continentale — secteurs portuaires',{'surface_kind':'port','water_depth_m':9,'cold':False,'sea_state_game':1,'dense_traffic':True}),
 ('norwegian_arctic','Atlantique Nord — Arctique norvégien',{'surface_kind':'open_ocean','water_depth_m':180,'cold':True,'sea_state_game':4,'dense_traffic':False}),
 ('gulf_guinea','Golfe de Guinée',{'surface_kind':'littoral','water_depth_m':20,'cold':False,'sea_state_game':2,'dense_traffic':True}),
 ('aden_red_sea','Golfe d’Aden et mer Rouge',{'surface_kind':'strait','water_depth_m':20,'cold':False,'sea_state_game':2,'dense_traffic':True}),
 ('east_med','Méditerranée orientale',{'surface_kind':'littoral','water_depth_m':20,'cold':False,'sea_state_game':2,'dense_traffic':True}),
 ('malacca','Détroit de Malacca et Singapour',{'surface_kind':'strait','water_depth_m':9,'cold':False,'sea_state_game':1,'dense_traffic':True}),
 ('baltic','Baltique — golfe de Finlande',{'surface_kind':'littoral','water_depth_m':15,'cold':True,'sea_state_game':2,'dense_traffic':True,'stratification_profile':'local_variable_not_fixed_150m'})]
for rid,label,env in region_defs:add('regions',id=rid,name_fr=label,environment_json=j(dict(env,water_depth_origin='scenario_game_parameter_not_real_bathymetry',sea_ice=False)))

def slot(mid,key,role=None,fixed=None,count=1,control='direct',availability='on_station',parent=None,mandatory=True,placement=None):
    return add('mission_slots',id=mid+':'+key,mission_id=mid,slot_key=key,role_id=role,fixed_unit_id=fixed,count=count,control_mode=control,availability=availability,parent_slot=parent,mandatory=int(mandatory),placement_kind=placement or ('parent' if parent else 'scenario_valid_anchor'))
def mission(mid,name,region,caps,env=None,legacy_id=None):
    e={'shore_airbase_authorized':True,'land_access':False,'land_combat_allowed':False,'amphibious_allowed':False,'strategic_presence_allowed':False,'port_services':False,'subsea_infrastructure':False,'pipeline_present':False,'ice_route_allowed':False,'deck_ops_allowed':True}
    e.update(env or {})
    add('mission_profiles',id=mid,name_fr=name,region_id=region,legacy_id=legacy_id,duration_sim_s=1800,environment_json=j(e),required_capabilities_json=j(caps),director_json=j({'event_interval_sim_s':120,'max_major':2,'max_minor':1,'max_information':1,'total_event_cap':6,'cooldown_family_sim_s':600,'response_margin_sim_s':90,'min_new_popup_gap_sim_s':120,'initial_tension':25,'initial_contestation':20,'reinforcement_capacity':2}),integration_status='legacy_profile_id_preserved' if legacy_id else 'design_profile_requires_mapping_to_real_mission_id')
    slot(mid,'cyber','cyber',availability='onshore',mandatory='cyber_defense' in caps)
    slot(mid,'civil_rescue',fixed='civil.rescue_vessel',control='coordinate')

mission('port_cyberattack','Port en panne','continental_europe',['cyber_defense','surface_observe'],{'land_access':True,'port_services':True})
slot('port_cyberattack','patrol','littoral');slot('port_cyberattack','relay','relay',availability='onshore')
mission('seabed_watch','Le fond marin','north_atlantic',['underwater_inspection','surface_observe'],{'subsea_infrastructure':True})
mission('asw_deep_hunt','Chasse en eaux profondes','north_atlantic',['asw_sensing','escort'])
mission('naval_escalation','Coup de semonce','norwegian_arctic',['air_observe','escort'],{'shore_airbase_authorized':False})
mission('tanker_seizure','Pétrolier retenu','gulf_guinea',['boarding','surface_observe'])
slot('tanker_seizure','patrol','littoral');slot('tanker_seizure','special','special_team',availability='embarked',parent='patrol')
mission('commercial_corridor','Corridor commercial','aden_red_sea',['air_observe','escort'],{'subsea_infrastructure':True})
mission('national_evacuation','Évacuation sous surveillance','east_med',['amphibious','infantry','sar'],{'land_access':True,'amphibious_allowed':True,'port_services':True})
slot('national_evacuation','amphib','amphibious');slot('national_evacuation','security','infantry',availability='embarked',parent='amphib',placement='transport_hold');slot('national_evacuation','escort','escort')
mission('mine_strait','Sous le détroit','malacca',['underwater_inspection','surface_observe'],{'shore_airbase_authorized':False,'subsea_infrastructure':True})
slot('mine_strait','patrol','littoral')
mission('baltic_cables_cut_v1','Baltique — Câbles coupés','baltic',['underwater_inspection','escort','cyber_defense'],{'subsea_infrastructure':True,'pipeline_present':True,'port_services':True})
mission('convoy_humanitarian','Passage boréal','north_atlantic',['escort','sar','humanitarian_cargo'],legacy_id='convoy_humanitarian')
slot('convoy_humanitarian','humanitarian_manifest',fixed='civil.humanitarian_freighter',count=4,control='operator');slot('convoy_humanitarian','supply','supply')
mission('coastal_relay','Relais côtier','western_channel',['relay_repair','cyber_defense','sar'],{'land_access':True,'port_services':True},legacy_id='coastal_relay')
slot('coastal_relay','relay','relay',availability='onshore');slot('coastal_relay','rescue_flight','rescue_helo',availability='onshore')
mission('amphibious_landing','Débarquement et sécurisation','east_med',['amphibious','infantry','protected_transport'],{'land_access':True,'land_combat_allowed':True,'amphibious_allowed':True})
slot('amphibious_landing','amphib','amphibious');slot('amphibious_landing','escort','escort');slot('amphibious_landing','infantry','infantry',availability='embarked',parent='amphib',placement='transport_hold');slot('amphibious_landing','vehicles','protected_transport',availability='embarked',parent='amphib',placement='transport_hold')

for mid in ['seabed_watch','asw_deep_hunt','commercial_corridor','baltic_cables_cut_v1','convoy_humanitarian']:
    slot(mid,'escort','escort');slot(mid,'asw_helo','asw_helo',availability='embarked',parent='escort')
for mid in ['seabed_watch','asw_deep_hunt','convoy_humanitarian']:
    slot(mid,'patrol_air','asw_air',availability='onshore',mandatory=False)
slot('naval_escalation','escort','air_escort');slot('naval_escalation','asw_helo','asw_helo',availability='embarked',parent='escort')
for mid in ['seabed_watch','mine_strait','baltic_cables_cut_v1']:
    slot(mid,'inspection_ship',fixed='civil.inspection_vessel',control='operator')
    slot(mid,'inspection_rov',fixed='civil.inspection_rov',control='operator',availability='embarked',parent='inspection_ship')
    slot(mid,'cable_ship',fixed='civil.cable_repair',control='operator',availability='requestable',mandatory=False)

for m in tables['mission_profiles']:
    keys={s['slot_key'] for s in tables['mission_slots'] if s['mission_id']==m['id']}
    environment=json.loads(m['environment_json'])
    for domain,label in [('surface','Zone maritime d’opération'),('air','Secteur de surveillance aérienne')]+([('land','Zone d’intervention à terre')] if environment['land_access'] else []):
        add('mission_zones',id=m['id']+':zone:'+domain,mission_id=m['id'],label_fr=label,domain=domain,jurisdiction='to_be_defined_by_actual_scenario_geometry',initial_contestation=30 if domain=='air' and m['region_id'] in ['baltic','norwegian_arctic'] else 20,geometry_policy='bind_to_valid_existing_hex_mask_no_real_coordinates_asserted')
    for kind,label,members in [('protection','Groupe de protection',['escort','patrol','asw_helo']),('inspection','Groupe d’inspection',['inspection_ship','inspection_rov','cable_ship']),('intervention','Groupe d’intervention',['amphib','infantry','security','vehicles']),('support','Groupe d’appui',['cyber','relay'])]:
        present=[k for k in members if k in keys]
        if len(present)<2:continue
        gid=m['id']+':TG:'+kind
        add('task_groups',id=gid,mission_id=m['id'],label_fr=label,purpose_fr='Coordination de moyens existants ; aucune duplication ni modification des permissions.')
        for key in present:add('task_group_members',group_id=gid,slot_id=m['id']+':'+key)

add('actors',id='partner.FR',label_fr='Commandement partenaire français',country_id='FR',region_id=None,kind='partner_command')
add('actors',id='partner.US',label_fr='Commandement partenaire américain',country_id='US',region_id=None,kind='partner_command')
for rid,_,_ in region_defs:add('actors',id='host.'+rid,label_fr='Coordination régionale — '+rid,country_id=None,region_id=rid,kind='scenario_regional_authority')
for m in tables['mission_profiles']:
    mid=m['id'];env=json.loads(m['environment_json']);rid=m['region_id']
    for beneficiary,donor in [('FR','US'),('US','FR')]:
        cls={'FR':'fr.aquitaine','US':'us.arleigh_burke'}[donor]
        add('support_pools',id=f'{mid}:{beneficiary}:escort',mission_id=mid,beneficiary_country=beneficiary,actor_id='partner.'+donor,unit_id=cls,effect_kind='unit',finite_count=1,control_mode='coordinate',min_trust=45,min_legitimacy=45,min_evidence=0,review_sim_s=60,transit_sim_s=240,requires_json='{}',public_presence_delta=4)
        cls={'FR':'fr.rafale_c','US':'us.f16cd'}[donor]
        add('support_pools',id=f'{mid}:{beneficiary}:air_identification',mission_id=mid,beneficiary_country=beneficiary,actor_id='partner.'+donor,unit_id=cls,effect_kind='unit',finite_count=1,control_mode='coordinate',min_trust=55,min_legitimacy=50,min_evidence=1,review_sim_s=60,transit_sim_s=180,requires_json=j({'shore_airbase_authorized':True}),public_presence_delta=3)
        add('support_pools',id=f'{mid}:{beneficiary}:base_access',mission_id=mid,beneficiary_country=beneficiary,actor_id='host.'+rid,unit_id=None,effect_kind='base_access',finite_count=1,control_mode='coordinate',min_trust=45,min_legitimacy=50,min_evidence=0,review_sim_s=90,transit_sim_s=0,requires_json='{}',public_presence_delta=0)
        add('support_pools',id=f'{mid}:{beneficiary}:information',mission_id=mid,beneficiary_country=beneficiary,actor_id='partner.'+donor,unit_id=None,effect_kind='information',finite_count=1,control_mode='coordinate',min_trust=40,min_legitimacy=40,min_evidence=0,review_sim_s=60,transit_sim_s=0,requires_json='{}',public_presence_delta=0)
        add('support_pools',id=f'{mid}:{beneficiary}:rescue',mission_id=mid,beneficiary_country=beneficiary,actor_id='host.'+rid,unit_id='civil.rescue_vessel',effect_kind='unit',finite_count=1,control_mode='coordinate',min_trust=35,min_legitimacy=35,min_evidence=0,review_sim_s=30,transit_sim_s=120,requires_json='{}',public_presence_delta=0)
        if 'asw_sensing' in json.loads(m['required_capabilities_json']) or env['subsea_infrastructure']:
            add('support_pools',id=f'{mid}:{beneficiary}:asw_patrol',mission_id=mid,beneficiary_country=beneficiary,actor_id='partner.'+donor,unit_id={'FR':'fr.atl2','US':'us.p8a'}[donor],effect_kind='unit',finite_count=1,control_mode='coordinate',min_trust=55,min_legitimacy=50,min_evidence=1,review_sim_s=60,transit_sim_s=180,requires_json=j({'shore_airbase_authorized':True}),public_presence_delta=2)
        if rid=='north_atlantic' and mid in ['asw_deep_hunt','seabed_watch']:
            add('support_pools',id=f'{mid}:{beneficiary}:submarine_screen',mission_id=mid,beneficiary_country=beneficiary,actor_id='partner.'+donor,unit_id={'FR':'fr.suffren','US':'us.virginia'}[donor],effect_kind='unit',finite_count=1,control_mode='coordinate',min_trust=60,min_legitimacy=55,min_evidence=1,review_sim_s=90,transit_sim_s=360,requires_json='{}',public_presence_delta=0)
        if env['land_access']:
            add('support_pools',id=f'{mid}:{beneficiary}:ground_support',mission_id=mid,beneficiary_country=beneficiary,actor_id='partner.'+donor,unit_id=donor.lower()+'.relay_team',effect_kind='unit',finite_count=1,control_mode='coordinate',min_trust=50,min_legitimacy=50,min_evidence=0,review_sim_s=60,transit_sim_s=180,requires_json=j({'land_access':True}),public_presence_delta=1)

for aid,label,req,effects in [
 ('share_evidence','Partager un dossier vérifié',{'evidence_min':1},{'trust':5,'legitimacy':3,'tension':-2}),
 ('coordinate_sar','Coordonner des secours confirmés',{'active_family':'sar'},{'trust':4,'legitimacy':3,'tension':-2}),
 ('open_hotline','Ouvrir une liaison de coordination',{}, {'trust':2,'tension':-3,'contestation':-2}),
 ('deconflict_airspace','Coordonner la circulation aérienne',{'active_family':'unknown_air'},{'trust':3,'tension':-3,'contestation':-3}),
 ('publish_scoped_update','Communiquer les faits établis',{'evidence_min':1},{'legitimacy':4,'tension':-2}),
 ('unsupported_accusation','Accusation publique sans preuve',{}, {'trust':-8,'legitimacy':-10,'tension':10,'contestation':4})]:
    add('diplomatic_actions',id=aid,label_fr=label,requirements_json=j(req),effects_json=j(effects),repeat_policy='once_per_actor_and_mission_or_unique_resolved_incident_not_click_spam')

def crisis(cid,family,label,severity,alternatives,requires=None,brief='',entity='none',legacy_payload=None):
    variants={
      'unknown_air':[('civil_failure',45),('military_unattributed',35),('hostile',20)],
      'gnss':[('equipment',35),('unknown_interference',45),('deliberate',20)],
      'sar':[('mechanical',65),('collision',25),('false_alarm',10)],
      'weather':[('waves',45),('fog',35),('gusts',20)],
      'port':[('technical',40),('cyber',40),('data_inconsistency',20)],
      'drones':[('civil_survey',40),('observation',30),('attack',30)],
      'cable':[('accidental',45),('technical',25),('deliberate',30)],
      'pipeline':[('sensor_fault',30),('technical',45),('external_damage',25)],
      'seabed':[('debris',45),('historical_ordnance',40),('recent_hazard',15)],
      'asw':[('civil_noise',35),('friendly_or_neutral',30),('unattributed_submarine',35)],
      'information':[('false',45),('mixed',40),('mostly_true',15)],
      'ship_anomaly':[('navigation_fault',45),('negligence',30),('deliberate',25)]}[family]
    variants=[{'id':i,'weight':w} for i,w in variants]
    if legacy_payload:variants=[{'id':v['id'],'weight':v['weight']} for v in legacy_payload['truth_variants_seeded_once']]
    add('crisis_templates',id=cid,family=family,label_fr=label,severity=severity,duration_sim_s=300 if severity=='minor' else 480,response_alternatives_json=j(alternatives),requires_json=j(requires or {}),variants_json=j(variants),observable_entity_json=j({'domain':entity,'initial_status':'unknown','initial_class_id':None,'spawn_policy':'real_valid_anchor_or_boundary_never_on_player','hostility_from_timer':False}),brief_fr=brief or 'Un signalement doit être vérifié. Les faits observés déterminent la réponse.',legacy_payload_json=j(legacy_payload) if legacy_payload else None)
G=[
 ('GEN_AIR_UNKNOWN','unknown_air','Survol ou approche aérienne non identifiée','minor',[['air_observe'],['radio_coordination']],{},'Un contact aérien est signalé sans identification certaine. Contacter, suivre, coordonner ou demander une identification ; aucune hostilité automatique.','air'),
 ('GEN_GNSS','gnss','Navigation perturbée','minor',[['radio_coordination'],['electronic_support']],{},'Des écarts de position sont signalés. Les trajectoires physiques restent continues.','zone'),
 ('GEN_SAR','sar','Appel de détresse civil','major',[['sar'],['radio_coordination']],{},'Un incident civil appelle une évaluation puis une réponse de secours.','surface'),
 ('GEN_WEATHER','weather','Fenêtre météo dégradée','minor',[['radio_coordination']],{},'Les opérations exposées doivent être adaptées à la météo simulée.','zone'),
 ('GEN_PORT','port','Service portuaire dégradé','major',[['cyber_defense'],['relay_repair']],{'port_services':True},'Maintenir un service de secours puis vérifier les données restaurées.','land'),
 ('GEN_DRONES','drones','Drones près d’une unité protégée','major',[['air_observe'],['radio_coordination']],{},'L’origine des contacts reste inconnue ; protéger et identifier avant de décider.','air'),
 ('GEN_CABLE','cable','Liaison sous-marine interrompue','major',[['underwater_inspection'],['radio_coordination']],{'subsea_infrastructure':True},'L’opérateur signale une perte de service ; maintenir la continuité et enquêter.','infrastructure'),
 ('GEN_PIPELINE','pipeline','Chute de pression signalée','major',[['underwater_inspection'],['radio_coordination']],{'pipeline_present':True},'Une anomalie d’opérateur n’établit pas à elle seule une fuite ni un sabotage.','infrastructure'),
 ('GEN_SEABED','seabed','Objet suspect dans le passage','major',[['underwater_inspection'],['mine_countermeasures']],{'subsea_infrastructure':True},'Vérifier la nature du contact et garder une route de contournement.','subsurface'),
 ('GEN_ASW','asw','Anomalie acoustique','major',[['asw_sensing']],{},'Un datum apparaît à partir des capteurs. Localisation et hostilité restent distinctes.','subsurface'),
 ('GEN_INFORMATION','information','Affirmations contradictoires','information',[['radio_coordination'],['cyber_defense']],{},'Communiquer les faits établis et les incertitudes du dossier.','none'),
 ('GEN_SHIP','ship_anomaly','Manœuvre maritime inexpliquée','major',[['surface_observe'],['radio_coordination']],{},'Un comportement inhabituel justifie une observation, pas une attribution automatique.','surface')]
for row in G:crisis(*row[:5],requires=row[5],brief=row[6],entity=row[7])
bm={'BAL_01':'GEN_CABLE','BAL_02':'GEN_SHIP','BAL_03':'GEN_GNSS','BAL_04':'GEN_PIPELINE','BAL_05':'GEN_PORT','BAL_06':'GEN_SAR','BAL_07':'GEN_SEABED','BAL_08':'GEN_DRONES','BAL_09':'GEN_ASW','BAL_10':'GEN_INFORMATION'}
for b in baltic:
    template=next(x for x in tables['crisis_templates'] if x['id']==bm[b['id']])
    crisis(b['id'],template['family'],b['title_fr'],b['severity'],json.loads(template['response_alternatives_json']),requires=json.loads(template['requires_json']),brief=b['briefing_fr'],entity=json.loads(template['observable_entity_json'])['domain'],legacy_payload=b)
for m in tables['mission_profiles']:
    if m['region_id']=='baltic':selected=['GEN_AIR_UNKNOWN','GEN_WEATHER']+list(bm)
    else:selected=[x[0] for x in G]
    for cid in selected:
        t=next(x for x in tables['crisis_templates'] if x['id']==cid)
        if cid=='GEN_ASW' and m['id'] not in ['asw_deep_hunt','seabed_watch','naval_escalation','commercial_corridor','convoy_humanitarian']:continue
        weight=20 if t['family']=='unknown_air' else 10
        if m['id']=='asw_deep_hunt' and t['family']=='asw':weight=30
        if m['id']=='port_cyberattack' and t['family']=='port':weight=30
        add('mission_crises',mission_id=m['id'],crisis_id=cid,base_weight=weight,earliest_sim_s=120,latest_sim_s=1200)

for lo in ['fr','us']:
    for old,new in {'escort_ship':lo+'.aquitaine' if lo=='fr' else lo+'.arleigh_burke','support_ship':lo+'.jacques_chevallier' if lo=='fr' else lo+'.john_lewis','patrol_aircraft':lo+'.atl2' if lo=='fr' else lo+'.p8a','rescue_helicopter':lo+'.nh90_nfh' if lo=='fr' else lo+'.mh60r'}.items():
        add('legacy_aliases',legacy_id=lo+'.'+old,canonical_id=new,alias_kind='unit_role_alias',policy='new_mission_resolution_only_do_not_retype_existing_saved_instances')
for mid in ['convoy_humanitarian','coastal_relay']:add('legacy_aliases',legacy_id=mid,canonical_id=mid,alias_kind='mission_id',policy='preserve_existing_identifier')
for c in legacy['navalClasses']['classes']:add('legacy_aliases',legacy_id='naval_v2:'+c,canonical_id=c,alias_kind='naval_class',policy='same_class_id_preserved')

data={'schemaVersion':3,'dataVersion':'3.0.0','tables':tables,'policies':{
 'default_pace':'slow','action_tokens':False,'asw_targetable_confidence':.90,
 'diplomacy_values':'states_and_thresholds_not_spendable_currency',
 'numeric_parameters':'gameplay_only_not_real_ranges_drafts_fuel_or_transit_times',
 'authority':'allied coordination does not transfer command','mission_ids':'legacy two known IDs preserved; other profile IDs require repo mapping',
 'mission_dependencies':'core mission solvable without discretionary support; validate response at activation',
 'environment':'scenario route depth plus live per-hex checks; no forecast or real deployment asserted',
 'crisis_truth':'seeded once independently from player country; no hostile conversion on timeout',
 'support_limit':'finite scenario assets, not action points','knowledge':'renderer consumes briefing/public view only'}}
(HERE/'fogline-world.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
dbpath=HERE/'fogline-world.sqlite'
if dbpath.exists():dbpath.unlink()
db=sqlite3.connect(dbpath)
db.executescript((HERE/'schema.sql').read_text())
with db:
    for table,rows in tables.items():
        for row in rows:
            cols=list(row);db.execute('INSERT INTO '+table+' ('+','.join(cols)+') VALUES ('+','.join('?' for _ in cols)+')',[row[c] for c in cols])
assert db.execute('PRAGMA integrity_check').fetchone()[0]=='ok'
assert not db.execute('PRAGMA foreign_key_check').fetchall()
(HERE/'fogline-world.sql').write_text('\n'.join(db.iterdump())+'\n')
db.close()
provenance={p.name:{'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in OLD.glob('*.zip')}
(HERE/'PROVENANCE_IMPORTS.json').write_text(json.dumps({'imports':provenance,'legacy_naval_class_ids_preserved':20,'legacy_roles_migrated_with_aliases':8,'baltic_crises_preserved':10,'ui_classification_banner_removed':True},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'units':len(tables['unit_classes']),'missions':len(tables['mission_profiles']),'crises':len(tables['crisis_templates']),'regions':len(tables['regions']),'support_pools':len(tables['support_pools']),'playable_countries':2,'sqlite_bytes':dbpath.stat().st_size}))
