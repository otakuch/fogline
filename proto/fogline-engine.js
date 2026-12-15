/* ========== Fogline-engine 1.0 ==========
   Module de présentation de FOGLINE : vue rapprochée et semi-3D, son, lignes d'engagement de la carte.
   Inséré par build.py au marqueur FENGINE, dans la même portée que le jeu. Il regroupe trois parties, dans cet ordre :
   le noyau (ci-dessous), le son (ancien audio.js), la vue rapprochée (ancien vue3d.js), le mode semi-3D (ancien semi3d.js).

   Contrat avec le gameplay :
   - le moteur annonce ce qui se passe par fxEv(type, données), après ses propres tirages ; le noyau distribue ces événements
     aux abonnés (son, carte, vue) et à tout abonné extérieur (FE.on) ;
   - le module lit ce que le joueur connaît (fzItems, uRanges, projList), jamais truth ; il ne tire aucun nombre par R()
     et ne modifie pas l'état du jeu ;
   - les ordres repartent par les listes du jeu (unitCmds, crisisActions) et par doAct : le module n'a aucune règle propre.
   Aucune règle, aucun tirage, aucun score ne dépend de ce module. */
const FE=(()=>{
 const subs=new Map(),stats={},core=[];
 const on=(k,fn,name)=>{if(typeof fn!=='function')return()=>{};const L=subs.get(k)||[];const e={fn,name:name||'ext'};L.push(e);subs.set(k,L);return()=>{const M=subs.get(k)||[],i=M.indexOf(e);if(i>=0)M.splice(i,1)}};
 /* un abonné qui échoue n'arrête ni le jeu ni les autres abonnés */
 const call=(e,k,d)=>{try{e.fn(k,d)}catch(err){FE.errors.push({k,name:e.name,msg:String(err&&err.message||err)});if(FE.errors.length>50)FE.errors.shift()}};
 function emit(k,d){if(typeof window==='undefined'||!S||S.demoT!==undefined)return;stats[k]=(stats[k]||0)+1;if(FE.mute)return;
  for(const e of core)call(e,k,d);for(const e of(subs.get(k)||[]).slice())call(e,k,d);for(const e of(subs.get('*')||[]).slice())call(e,k,d)}
 const pub=c=>({id:c.id,label:c.label,ok:!!c.ok,why:c.ok?null:(c.why||null)});
 /* ordres d'une unité au point visé : la liste du menu d'ordres, sans sa fonction d'exécution */
 const commands=(u,pt)=>S&&u?unitCmds(u,pt||{x:u.x,y:u.y}).map(pub):[];
 function order(u,id,pt){if(!S||S.over||!u||!S.units.includes(u))return{ok:false,why:'unit'};const a=unitCmds(u,pt||{x:u.x,y:u.y}).find(x=>x.id===id);if(!a)return{ok:false,why:'unknown'};if(!a.ok){logm(a.why||'',1);return{ok:false,why:a.why||null}}if(a.run){a.run();D()}return{ok:true}}
 /* actions d'une crise : la même liste que le dossier, exécutée par doAct */
 const crisis=c=>S&&c&&!c.closed?crisisActions(c).map(pub):[];
 function act(c,id){if(!S||S.over||!c||c.closed)return{ok:false,why:'closed'};const a=crisisActions(c).find(x=>x.id===id);if(!a)return{ok:false,why:'unknown'};const ok=doAct(a);return{ok,why:ok?null:(a.why||null)}}
 return{name:'Fogline-engine',version:'1.0',errors:[],stats,mute:false,
  on,off:(k,fn)=>{const L=subs.get(k)||[];const i=L.findIndex(e=>e.fn===fn);if(i>=0)L.splice(i,1)},emit,
  core:(name,fn)=>{core.push({fn,name})},subscribers:()=>[...core.map(e=>e.name),...[...subs.entries()].flatMap(([k,L])=>L.map(e=>e.name+':'+k))],
  /* lecture : ce que la carte montre, avec la connaissance du joueur */
  view:lvl=>S?fzItems(lvl||'detail').map(it=>({id:it.o&&it.o.id,kind:it.kd,x:it.x,y:it.y,type:it.c&&(it.c.knownType||it.c.type),aff:it.c&&it.c.affiliation,label:it.lab})):[],
  ranges:u=>u?uRanges(u):[],tracks:()=>S?projList():[],
  commands,order,crisis,act,
  /* cycle : appelés par la boucle de la page */
  tick(real){v3dTick(real);audTick(real)},draw(){v3dFrame()},
  state:()=>({name:'Fogline-engine',version:'1.0',view3d:V3D.on,audio:audState(),s3d:typeof s3dState==='function'?s3dState():null,events:{...stats},errors:FE.errors.length})};
})();
/* point d'entrée unique des événements du moteur (anciennement dans vue3d.js) */
function fxEv(k,d){FE.emit(k,d)}
FE.core('son',(k,d)=>audFx(k,d));
FE.core('carte',(k,d)=>{if(k==='fire'){const m=d.m,tg=d.tg;engAdd(d.u,()=>S.mis.includes(m)&&tg&&tg.x!==undefined?tg:null,60,TRKC.own)}else if(k==='icp'||k==='gun'){const p={x:d.m.x,y:d.m.y};engAdd(d.u,()=>p,1.6,'#FFE9A8')}else if(k==='torp'){const T=d.T,p={x:T.tx,y:T.ty};engAdd(d.u,()=>(S.torps||[]).includes(T)?p:null,T.dur+1,TRKC.own)}});
FE.core('vue',(k,d)=>{if(V3D.on||V3D.k>0)v3dFx(k,d)});

/* ========== Fogline-engine · son (ancien audio.js) ========== */
/* ---------- v56 : système sonore complet ----------
   Un seul moteur (le contexte audio et les bus existants), un seul catalogue (assets/audio/, dérivés MP3 dans web/),
   une seule file de présentation pour les voix et les réponses des unités.
   Le son ne lit jamais truth, ne crée ni capacité, ni indice, ni résultat : il suit des événements que le joueur connaît
   (fxEv, sfx, ordres) et son propre hasard (Math.random). Sans fichier chargé, les sons synthétisés d'origine servent de repli. */
const AUDLIB=__AUDLIB__;
var AUD={on:false,buf:{},ld:{},bus:{},amb:{},q:[],cur:null,busy:0,log:[],ev:0,cmd:0,cool:{},n:{},mem:{seen:new Set(),last:new Map(),selAt:-1e9,vr:new Map()},selPend:null,supClick:-9,rcptAt:-9,ordPend:0,grp:null,act:null,game:null,crSeen:new Set(),simQ:[],tk:0,ttsL:[],subT:0,load:0,
 master:.65,db:{ambience:-13,music:-17,ui:-5,sonar:-4,comms:-3,alerts:-3,weapons:-18},duck:{ambience:-6,music:-10,weapons:-5,atk:.07,rel:.65},cd:{ui_select:.08,ui_order_ack:.3,ui_unavailable:.3,classification_update:2,crisis_attention:3,crisis_critical:10,sonar_emit:.35,sonar_contact:.6,impact_observed:.5,unit_damage:1,missile_launch:.25,torpedo_release:.5,comms_degraded:4,mission_resolved:20},max:{sonar:3,weapons:4},
 pri:{crit:100,alert:80,report:60,receipt:40,sonar:35,weapon:30,sel:10},
 set:{master:1,ambience:1,music:1,ui:1,sonar:1,comms:1,alerts:1,weapons:1,voice:'auto',tts:0,sub:'auto',mono:0,comfort:0,hidden:'fade',detail:0}};
try{const s=JSON.parse(localStorage.getItem('seuil.aud')||'null');if(s&&typeof s==='object')Object.keys(AUD.set).forEach(k=>{if(typeof s[k]===typeof AUD.set[k])AUD.set[k]=s[k]})}catch(_){}
const audNow=()=>performance.now()/1000,audLin=k=>Math.pow(10,AUD.db[k]/20)*AUD.set[k]*(AUD.set.comfort&&(k==='alerts'||k==='weapons')?.7:1)*((k==='ambience'||k==='music')&&sndMode!==0?0:1),audMaster=()=>AUD.master*AUD.set.master,audEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const audBase=()=>window.__audBase!==undefined?window.__audBase:(/\/proto\/[^\/]*$/.test(location.pathname)?'../':'')+'assets/audio/web/';
function audLogP(o){if(!window.__audLog)return;o.t=+audNow().toFixed(3);o.st=S?+S.t.toFixed(2):0;AUD.log.push(o);if(AUD.log.length>600)AUD.log.shift()}
function audLog(){return AUD.log}
const audBeds=()=>AUD.on&&!!AUD.amb.amb_ops_room;
/* bus : ambiances, musique, interface, sonar, voix, alertes, armes. Les gains de départ sont ceux du contrat de mixage, à régler à l'écoute. */
function audInit(){if(AUD.on||!ac||!master||AUD.fail)return;try{const cf=AUD.cf=ac.createBiquadFilter();cf.type='lowpass';cf.frequency.value=AUD.set.comfort?4200:20000;cf.connect(master);
  const mk=(k,to)=>{const d=ac.createGain(),g=ac.createGain();g.gain.value=audLin(k);d.connect(g);g.connect(to);AUD.bus[k]={in:d,g}};mk('ambience',bedLP);mk('music',duckG);mk('ui',cf);mk('sonar',cf);mk('comms',master);mk('alerts',cf);mk('weapons',cf);
  AUD.on=true;audApply();audLoad();if(window.speechSynthesis){const up=()=>{try{AUD.ttsL=[...new Set(speechSynthesis.getVoices().map(v=>(v.lang||'').slice(0,2).toLowerCase()))]}catch(_){AUD.ttsL=[]}};up();try{speechSynthesis.addEventListener('voiceschanged',up)}catch(_){}}}catch(_){AUD.fail=true}}
function audApply(){if(!AUD.on)return;const n=ac.currentTime;Object.keys(AUD.bus).forEach(k=>AUD.bus[k].g.gain.setTargetAtTime(audLin(k),n,.08));AUD.cf.frequency.setTargetAtTime(AUD.set.comfort?4200:20000,n,.1);if(!muted)master.gain.setTargetAtTime(audMaster(),n,.08);
 if(typeof sndOut!=='undefined'&&sndOut){try{sndOut.channelCountMode=AUD.set.mono?'explicit':'max';sndOut.channelCount=AUD.set.mono?1:2}catch(_){}}}
function audSave(){try{localStorage.setItem('seuil.aud',JSON.stringify(AUD.set))}catch(_){}}
function audSet(v){const i=String(v).indexOf(':'),k=String(v).slice(0,i),x=String(v).slice(i+1),s=AUD.set;if(!(k in s))return;if(typeof s[k]==='number'&&['mono','comfort','tts','detail'].includes(k))s[k]=x==='1'?1:0;else if(typeof s[k]==='number')s[k]=clamp(+x||0,0,1);else if({voice:['auto','en','off'],sub:['auto','fr','en','off'],hidden:['fade','keep']}[k].includes(x))s[k]=x;audSave();audApply();if(k==='sub'&&x==='off')audSubHide();if(typeof MENU!=='undefined'&&MENU&&(typeof s[k]!=='number'||['mono','comfort','tts','detail'].includes(k)))renderMenu()}
/* chargement : après une interaction, les signaux essentiels d'abord, puis les fonds, puis les signatures ; les voix à la demande */
function audFetch(rel){if(AUD.ld[rel])return AUD.ld[rel];if(location.protocol==='file:'&&window.__audBase===undefined)return AUD.ld[rel]=Promise.resolve(null);/* page ouverte depuis le disque : pas de chargement possible, les sons synthétisés servent de repli */return AUD.ld[rel]=fetch(audBase()+rel).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).catch(()=>{audLogP({k:'miss',id:rel});return null})}
async function audLoad(){const E=Object.keys(AUDLIB.env),first=E.filter(k=>!AUDLIB.env[k][2]),loops=E.filter(k=>AUDLIB.env[k][2]);
 for(const k of first.concat(['command_pending','command_rejected'])){const b=await audFetch((AUDLIB.env[k]?'env/':'sfx/')+k+'.mp3');if(b)AUD.buf[k]=b}AUD.load=1;
 for(const k of loops){const b=await audFetch('env/'+k+'.mp3');if(b&&!AUD.amb[k]){try{const s=ac.createBufferSource();s.buffer=sndLoopBuf(b);s.loop=true;const g=ac.createGain();g.gain.value=0;s.connect(g);g.connect(AUD.bus[AUDLIB.env[k][0]].in);s.start(0,Math.random()*4);AUD.amb[k]=g}catch(_){}}}AUD.load=2;
 for(const k of AUDLIB.sfx){if(AUD.buf[k])continue;const b=await audFetch('sfx/'+k+'.mp3');if(b)AUD.buf[k]=b}AUD.load=3}
/* lecture d'un son bref : bus, délai minimal en temps d'écoute, nombre de sources borné */
function audPlay(id,o){o=o||{};const bus=o.bus||(AUDLIB.env[id]?AUDLIB.env[id][0]:'ui'),now=audNow(),cd=(AUD.cd[id]||0)*(AUD.set.comfort&&bus!=='ui'?2:1);
 if(!AUD.on||muted){return false}if(now<(AUD.cool[id]||0)){audLogP({k:'sup',id,why:'cooldown'});return true}const b=AUD.buf[id];if(!b){audLogP({k:'nobuf',id});return false}
 if(AUD.max[bus]&&(AUD.n[bus]||0)>=AUD.max[bus]){audLogP({k:'sup',id,why:'max'});return true}AUD.cool[id]=now+cd;
 try{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=o.g==null?1:o.g;s.connect(g);let out=g;if(o.pan&&ac.createStereoPanner&&!AUD.set.mono){const p=ac.createStereoPanner();p.pan.value=clamp(o.pan,-.7,.7);g.connect(p);out=p}out.connect(AUD.bus[bus].in);AUD.n[bus]=(AUD.n[bus]||0)+1;s.onended=()=>{AUD.n[bus]=Math.max(0,(AUD.n[bus]||1)-1);try{out.disconnect();g.disconnect()}catch(_){}};s.start(ac.currentTime+(o.at||0));audLogP({k:'play',id,bus,ex:o.ex?1:0});return true}catch(_){return false}}
/* position connue → léger panoramique ; les alertes générales restent centrées */
const audPan=o=>o&&o.x!==undefined&&typeof cam!=='undefined'?clamp((o.x-cam.x)*cam.z/Math.max(300,window.innerWidth*.5),-.6,.6):0;
function audDuck(on){if(!AUD.on)return;const n=ac.currentTime,D=AUD.duck,f=k=>AUD.bus[k].in.gain.setTargetAtTime(on?Math.pow(10,D[k]/20):1,n,(on?D.atk:D.rel)/3);f('ambience');f('music');f('weapons')}
/* sous-titres : le texte réellement présenté, dans la langue choisie */
const audSubL=()=>AUD.set.sub==='auto'?LANG:AUD.set.sub;
function audSub(who,txt,cls,dur){if(AUD.set.sub==='off'||!txt)return;const e=$('subt');if(!e)return;e.className=cls||'';e.innerHTML=(who?`<b>${audEsc(who)}</b>`:'')+audEsc(txt);e.hidden=false;AUD.subT=audNow()+(dur||2.4);audLogP({k:'sub',id:txt,who:who||''})}
function audSubHide(){const e=$('subt');if(e&&!e.hidden)e.hidden=true;AUD.subT=0}
/* file commune : une voix à la fois, deux messages en attente au plus, priorités, péremption, revalidation avant lecture */
function audEnq(it){if(!AUD.on)return;it.exp=audNow()+(it.life||6);if(it.pri>=AUD.pri.alert){AUD.q=AUD.q.filter(x=>x.kind!=='sel');if(AUD.cur&&AUD.cur.kind==='sel'){audLogP({k:'cut',id:AUD.cur.id,why:'alerte prioritaire'});try{if(AUD.src)AUD.src.stop()}catch(_){}try{window.speechSynthesis&&speechSynthesis.cancel()}catch(_){}AUD.busy=audNow()}}if(it.kind==='sel')AUD.q=AUD.q.filter(x=>x.kind!=='sel');if(it.key){if(AUD.q.some(x=>x.key===it.key)||(AUD.cur&&AUD.cur.key===it.key))return;}
 AUD.q.push(it);AUD.q.sort((a,b)=>b.pri-a.pri);while(AUD.q.length>2){const d=AUD.q.pop();audLogP({k:'drop',id:d.id,why:'file pleine'})}audLogP({k:'q',id:it.id,pri:it.pri})}
function audText(it){const L=audSubL()==='off'?LANG:audSubL();return typeof it.text==='function'?it.text(L):it.text?it.text[L==='en'?1:0]:''}
function audNext(){const now=audNow();if(AUD.subT&&now>AUD.subT)audSubHide();if(AUD.cur&&now>=AUD.busy){AUD.cur=null;audDuck(false)}if(AUD.cur||!AUD.q.length)return;
 const it=AUD.q.shift();if(now>it.exp){audLogP({k:'drop',id:it.id,why:'périmé'});return}if(it.valid&&!it.valid()){audLogP({k:'drop',id:it.id,why:'plus valable'});return}
 let dur=0;const s=AUD.set,vl=s.voice==='en'?'en':LANG,ph=it.ph&&AUDLIB.ph[it.ph],hasFile=!!ph&&s.voice!=='off'&&sndMode===0&&(vl==='en'?ph[2]:ph[3])/* mode « effets » : signatures et sous-titres, sans voix */,txtV=ph?ph[vl==='en'?1:0]:(it.text?it.text[vl==='en'?1:0]:'');
 if(it.sfx&&!audPlay(it.sfx,{bus:it.sbus||'ui',pan:it.pan,ex:it.ex}))if(it.fb)it.fb();dur=it.sfx?.25:0;let spoke='';
 if(hasFile&&!it.offline){const rel='vo/'+vl+'/'+it.ph+'.mp3',b=AUD.buf[rel];if(b){try{const src=ac.createBufferSource(),g=ac.createGain();src.buffer=b;src.connect(g);g.connect(AUD.bus.comms.in);src.start(ac.currentTime+dur);AUD.src=src;audDuck(true);dur+=b.duration+.15;spoke='file:'+vl}catch(_){}}else audFetch(rel).then(x=>{if(x)AUD.buf[rel]=x})}
 else if(!it.offline&&s.voice!=='off'&&s.tts&&txtV&&window.speechSynthesis&&AUD.ttsL.includes(vl)&&sndMode===0){try{const u=new SpeechSynthesisUtterance(txtV);u.lang=vl==='en'?'en-US':'fr-FR';u.volume=clamp(AUD.master*s.master*s.comms*1.2);u.rate=1.05;speechSynthesis.cancel();speechSynthesis.speak(u);dur+=Math.max(1.2,txtV.length*.07);spoke='tts:'+vl;audDuck(true)}catch(_){}}
 const tx=it.offline?(audSubL()==='en'?'Unit selected. Last report available.':'Unité sélectionnée. Dernier rapport disponible.'):audText(it);audSub(it.who,tx,it.cls,Math.max(2.2,dur+.6));AUD.cur=it;AUD.busy=now+Math.max(dur,it.kind==='sel'?.5:.9);audLogP({k:'say',id:it.id,ph:it.ph||'',sfx:it.sfx||'',spoke,txt:tx,pri:it.pri})}
/* ----- réponses des unités : résolveur du pack, porté tel quel pour la page ----- */
function audProfile(u){if(!u)return null;if(S.hc&&(u===S.convoy||u.hcs))return'humanitarian';const T=UT[u.type];if(!T||!S.units.includes(u))return null;if(u.grpL)return'task_group';if(T.sub)return'submarine';if(u.type==='helo')return u.kind==='mq8'?'drone':'helicopter';
 return{awacs:'maritime_patrol',recon:'maritime_patrol',fighter:'fighter',drone:'drone',armed:'drone',sof:'special_forces',guard:'ground',battery:'ground',team:'cyber',analysis:'support',comm:'support',repair:'support'}[u.type]||(T.naval?((T.def||T.ssm)?'surface':'support'):'support')}
function audResolve(ev){const M=AUD.mem,now=audNow(),pid=ev.group?'task_group':audProfile(ev.u),P=pid&&AUDLIB.profiles[pid];if(!P)return null;const st=['queued','rejected','busy','cancelled'].includes(ev.kind);
 if(ev.kind==='accepted'&&(!ev.cid||ev.stage!=='unit_received'))return null;if(ev.kind!=='selection'&&!ev.cid)return null;const key=ev.kind==='selection'?'selection:'+ev.id:'order:'+ev.cid+':'+ev.kind;if(M.seen.has(key))return null;
 if(ev.kind==='selection'){if(now-(M.last.get(ev.u.id)||-1e9)<5||now-M.selAt<.7)return null}
 const det=ev.kind==='accepted'&&AUD.set.detail&&AUDLIB.ord[ev.type],list=st?['status.'+ev.kind]:ev.kind==='selection'?P.sel:det||P.acc,rk=pid+':'+ev.kind+':'+(det?ev.type:''),i=M.vr.get(rk)||0,ph=list[i%list.length],sl=ev.kind==='selection'?P.ss:P.as,sfx=st?AUDLIB.st[ev.kind]:sl[i%sl.length];
 M.seen.add(key);if(M.seen.size>2048)M.seen.delete(M.seen.values().next().value);M.vr.set(rk,i+1);if(ev.kind==='selection'){M.last.set(ev.u.id,now);M.selAt=now}
 return{id:key,ph,sfx,who:st||det?t('aud.cc'):(ev.u.id||ev.u.name||''),pri:ev.kind==='selection'?AUD.pri.sel:st?25:AUD.pri.receipt,life:ev.kind==='selection'?1.2:5,kind:ev.kind==='selection'?'sel':'ord',text:AUDLIB.ph[ph],key,offline:ev.kind==='selection'&&!!S.svc&&!!S.svc.c2&&svcDown('c2')}}
/* sélection explicite (clic, toucher, clavier) : jamais au survol ni au rendu. Une unité adverse ou inconnue ne répond pas. */
function audSel(){AUD.selPend=null;const u=S&&S.sel;if(!AUD.on||!u||!S||HOME||S.over||!audProfile(u))return;const now=audNow(),M=AUD.mem;if(AUD.q.some(x=>x.pri>=AUD.pri.alert)||(AUD.cur&&AUD.cur.pri>=AUD.pri.alert))return;if(now-(M.last.get(u.id)||-1e9)<5||now-M.selAt<.7)return;AUD.selPend={u,at:now+.12,id:++AUD.ev};AUD.supClick=now;audPre(audProfile(u))}
/* voix d'un profil : chargées à la première sélection, seulement si une voix enregistrée existe dans la langue demandée */
function audPre(pid){const P=AUDLIB.profiles[pid],vl=AUD.set.voice==='en'?'en':LANG;if(!P||AUD.set.voice==='off'||vl!=='en')return;P.sel.concat(P.acc).forEach(ph=>{const rel='vo/en/'+ph+'.mp3';if(!AUD.buf[rel]&&!AUD.ld[rel])audFetch(rel).then(b=>{if(b)AUD.buf[rel]=b})})}
/* ordres : la demande, la validation locale, l'attente, la réception par l'unité et le résultat sont des phases distinctes */
function audCmd(){return ++AUD.cmd}
function audOrder(u,type,stage,cid){if(!AUD.on){if(typeof window!=='undefined'&&S&&S.demoT===undefined)sfx('order');return}if(!S||HOME||S.demoT!==undefined||!u)return;cid=cid||audCmd();if(AUD.act)AUD.act.n++;
 if(AUD.grp){AUD.grp.n++;AUD.grp.u=AUD.grp.u||u;AUD.grp.type=type;if(stage==='queued')AUD.grp.q=1;return}/* un groupe répond une fois : les accusés des membres sont retenus */
 if(stage==='local'){AUD.ordPend=audNow()+.09;return}const ev={u,type,cid,stage,kind:stage==='unit_received'?'accepted':stage==='queued'?'queued':stage==='rejected'?'rejected':'accepted'},r=audResolve(ev);if(!r)return;
 if(stage==='unit_received'){AUD.rcptAt=audNow();AUD.ordPend=0}r.valid=()=>!S.over&&(!UT[u.type]||S.units.includes(u));r.fb=()=>{tone(660,.07,.08);tone(990,.12,.08,'sine',.07)};audEnq(r)}
function audGB(){AUD.grp={n:0,u:null,q:0,cid:audCmd()}}
function audGE(){const g=AUD.grp;AUD.grp=null;if(!g||!g.n||!AUD.on)return;const r=audResolve({u:g.u,group:g.n>1,type:g.type,cid:g.cid,stage:'unit_received',kind:g.q?'queued':'accepted'});if(r){AUD.rcptAt=audNow();AUD.ordPend=0;audEnq(r)}}
function domOrder(d,k){audGB();try{return domOrder0(d,k)}finally{audGE()}}
const AUD_ACT=[[/^(ping|pingp|dip|sonar)/,'sonar'],[/^(torpu|kill|fire|fu:|fs:|salvo)/,'engage'],[/^(follow|seek|visual|eye|track|drone|recon|flag)/,'observe'],[/^buoy/,'buoy'],[/^(acana|ana|traj|osint|sig)/,'analyze'],[/^(blind|cslow|counter|hunt|isol|jam)/,'cyber'],[/^(board|da|sof|evac|secure|tm)/,'deploy'],[/^(z|dep)/,'depth'],[/^(rtb|recall|helorec)/,'return'],[/^(escort)/,'escort']];
function audActPre(a){if(!AUD.on)return null;return AUD.act={n:0,q:S.queue?S.queue.length:0,cid:audCmd()}}
function audActPost(a,k){if(!k)return;AUD.act=null;if(k.n||!a.unit)return;const u=S.units.find(x=>x.id===a.unit);if(!u)return;const m=AUD_ACT.find(q=>q[0].test(a.id));audOrder(u,m?m[1]:'move',S.queue&&S.queue.length>k.q?'queued':'unit_received',k.cid)}
function audReject(a){if(!AUD.on||!S||HOME)return;if(!audPlay('ui_unavailable'))return;audSub(t('aud.cc'),a.why||t('aud.rej'),'al',2.6)}
/* ----- adaptateur des anciens appels sfx(k) : une source ne joue qu'une fois ----- */
function audSfx(k){if(!AUD.on||muted)return false;const now=audNow();if(typeof HOME!=='undefined'&&HOME&&k!=='click')return true;
 if(k==='click'){if(now-AUD.supClick<.2){audLogP({k:'sup',id:'ui_select',why:'signature de sélection'});return true}return audPlay('ui_select')}
 if(k==='order'){if(now-AUD.rcptAt<.3||AUD.grp){audLogP({k:'sup',id:'ui_order_ack',why:'accusé de l’unité'});return true}if(!AUD.buf.ui_order_ack)return false;AUD.ordPend=now+.09;return true}
 if(k==='bad')return audPlay('ui_unavailable');if(k==='alarm'||k==='alarmS')return audPlay('crisis_attention');if(k==='crit')return audPlay('crisis_critical');if(k==='dmg')return audPlay('unit_damage');if(k==='impact')return audPlay('impact_observed');return false}
/* comptes rendus de mission : scripts non enregistrés, donc sous-titre (et voix de l'appareil si choisie) */
function audReport(id,o){o=o||{};const tx=AUDLIB.radio[id];if(!tx)return;audEnq({id:'radio:'+id+':'+(o.key||''),key:o.key?'radio:'+id+':'+o.key:null,text:tx,who:o.who||t('aud.cc'),pri:o.pri||AUD.pri.report,life:o.life||6,kind:'rep',cls:o.cls||'',valid:o.valid,sfx:o.sfx,sbus:o.sbus,pan:o.pan})}
/* ---------- v58 : effets d'armes enregistrés (pack V2, prises de son DVIDS du domaine public) ----------
   Un plan sonore par départ ou par rafale réellement exécutés et connus du joueur. Les profils viennent du type de l'unité
   propre qui tire (AUDLIB.wmap), jamais d'une vérité cachée ; un tir adverse garde le compte rendu générique.
   Déduplication par identifiant stable : changer de vue, de zoom ou recharger ne rejoue rien. Une seule perspective par effet :
   « near » pour l'unité suivie en vue rapprochée 3D, « far » ailleurs. Quatre voix d'armes au plus, une par émetteur.
   Hasard audio séparé (Math.random). Le son ne change ni le nombre de tirs, ni leurs issues. */
AUD.w={seen:new Set(),v:[],em:new Map(),rot:{},plans:new Set(),oid:new WeakMap(),on:0,lowAt:0,ogg:null,S:null};
const audOid=o=>{const W=AUD.w;if(!o||typeof o!=='object')return String(o);let i=W.oid.get(o);if(!i){i=++W.on;W.oid.set(o,i)}return i};
function audWExt(){const W=AUD.w;if(W.ogg===null){try{const a=document.createElement('audio');W.ogg=!!(a.canPlayType&&a.canPlayType('audio/ogg; codecs="vorbis"'))}catch(_){W.ogg=false}}return window.__audExt||(W.ogg?['ogg','mp3','wav']:['mp3','wav'])}
/* représentation compressée lisible, puis MP3, puis le WAV source ; le décodage reste en cache */
function audWLoad(id){const k='w:'+id;if(AUD.buf[k])return Promise.resolve(AUD.buf[k]);if(AUD.ld[k])return AUD.ld[k];const a=AUDLIB.arm[id];if(!a)return Promise.resolve(null);
 return AUD.ld[k]=(async()=>{for(const e of audWExt()){const b=await audFetch(e==='wav'?'../audio/armes/'+a[0]+'.wav':'armes/'+a[0]+'.'+e);if(b){AUD.buf[k]=b;audLogP({k:'wload',id,ext:e});return b}}audLogP({k:'wfail',id});return null})()}
const audWProf=(u,slot)=>{const m=u&&AUDLIB.wmap[u.type];return m&&m[slot]?m[slot][0]:null};
const audWPersp=u=>typeof V3D!=='undefined'&&V3D.on&&V3D.anchor===u?'near':'far';
function audWPick(pr,ps){const L=AUDLIB.wp[pr][ps],k=pr+':'+ps,R=AUD.w.rot;R[k]=R[k]===undefined?Math.floor(Math.random()*L.length):(R[k]+1)%L.length;return L[R[k]]}
/* préchargement : les profils des unités présentes, proche et éloigné */
function audWPre(){if(!S||!S.units)return;const ids=new Set();S.units.forEach(u=>{const m=AUDLIB.wmap[u.type];if(m)Object.values(m).forEach(v=>{const P=AUDLIB.wp[v[0]];if(P)P.near.concat(P.far).forEach(i=>ids.add(i))})});ids.forEach(i=>audWLoad(i))}
function audWStop(v,why){if(v.dead)return;v.dead=1;try{const n=ac.currentTime;v.g.gain.cancelScheduledValues(n);v.g.gain.setValueAtTime(v.g.gain.value,n);v.g.gain.linearRampToValueAtTime(0,n+.04);v.src.stop(n+.05)}catch(_){}audLogP({k:'wstop',id:v.id,why})}
function audWStopAll(why){const W=AUD.w;W.v.forEach(v=>audWStop(v,why));W.plans.forEach(p=>p.cancel=1);W.plans.clear()}
/* entrée unique : un lancement (missile) ou une rafale (burst) exécutés par une unité propre */
function audWeapon(o){const W=AUD.w;if(W.seen.has(o.id)){audLogP({k:'wdup',id:o.id});return}W.seen.add(o.id);if(W.seen.size>4096)W.seen.delete(W.seen.values().next().value);
 if(!AUD.on||muted||sndMode===2||!S||S.over||sndState()!=='run'){audLogP({k:'wsup',id:o.id,why:'silence ou pause'});return}
 const u=o.u,pr=o.prof,now=audNow(),emk=audOid(u),v3=typeof V3D!=='undefined'&&V3D.on;
 if(!pr){if(o.kind==='missile'){audPlay('missile_launch',{pan:audPan(u),g:o.g||1});audLogP({k:'wgen',id:o.id})}return}
 if(now-(W.em.get(emk)||-9)<(AUD.set.comfort?.3:.1)){audLogP({k:'wsup',id:o.id,why:'émetteur'});return}
 const ps=audWPersp(u);if(ps==='far'&&(S.speed||1)>=4){if(now-W.lowAt<.35){audLogP({k:'wsup',id:o.id,why:'accéléré'});return}W.lowAt=now}
 W.em.set(emk,now);const aid=audWPick(pr,ps),plan={id:o.id,u,emk,aid,pr,ps,burst:!!o.burst,until:o.until,valid:now+.5,cancel:0,g:ps==='near'||!v3?1:.7,pan:audPan(u),kind:o.kind};
 const b=AUD.buf['w:'+aid];if(b){audWStart(plan,b);return}
 W.plans.add(plan);audWLoad(aid).then(b=>{W.plans.delete(plan);if(plan.cancel||audNow()>plan.valid||sndState()!=='run'||S!==W.S){audLogP({k:'wlate',id:plan.id});return}
  if(b)audWStart(plan,b);else if(plan.kind==='missile'){audPlay('missile_launch',{pan:plan.pan});audLogP({k:'wfb',id:plan.id})}})}
function audWStart(p,b){const W=AUD.w;W.v=W.v.filter(v=>!v.dead);const same=W.v.find(v=>v.emk===p.emk);if(same)audWStop(same,'émetteur');
 const live=W.v.filter(v=>!v.dead);if(live.length>=AUD.max.weapons){const vic=live.filter(v=>v.ps==='far').sort((a,c)=>a.t0-c.t0)[0];if(!vic||p.ps!=='near'){audLogP({k:'wsup',id:p.id,why:'quatre voix'});return}audWStop(vic,'priorité')}
 try{const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();s.buffer=b;s.playbackRate.value=1;f.type='lowpass';f.frequency.value=20000;g.gain.value=p.g*(AUD.set.comfort?.6:1);s.connect(f);f.connect(g);let out=g;
  if(p.pan&&ac.createStereoPanner&&!AUD.set.mono){const pn=ac.createStereoPanner();pn.pan.value=clamp(p.pan,-.6,.6);g.connect(pn);out=pn}out.connect(AUD.bus.weapons.in);
  const v={id:p.id,emk:p.emk,u:p.u,src:s,g,f,out,ps:p.ps,burst:p.burst,until:p.until,t0:audNow(),aid:p.aid};W.v.push(v);
  s.onended=()=>{v.dead=1;try{out.disconnect();g.disconnect();f.disconnect()}catch(_){}W.v=W.v.filter(x=>x!==v)};s.start();audLogP({k:'wplay',id:p.id,aid:p.aid,pr:p.pr,ps:p.ps,em:p.u&&p.u.id||''})}catch(_){}}
/* à chaque image : fin de rafale, pause, silence, unité perdue ; changement de vue sur une source déjà active, en fondu */
function audWTick(){const W=AUD.w;if(W.S!==S){audWStopAll('nouvelle partie');W.S=S;W.em.clear();if(S)audWPre();return}if(!W.v.length&&!W.plans.size)return;
 if(sndState()!=='run'||muted||sndMode===2||!S||S.over){audWStopAll(sndState()==='run'?'silence':'pause');return}
 const n=ac.currentTime;for(const v of W.v){if(v.dead)continue;
  if(v.burst&&S.t>=v.until){audWStop(v,'fin de rafale');continue}if(v.u&&UT[v.u.type]&&!S.units.includes(v.u)){audWStop(v,'unité perdue');continue}
  const ps=audWPersp(v.u);if(ps!==v.ps){if(ps==='far'){v.g.gain.setTargetAtTime(v.g.gain.value*.25,n,.08);v.f.frequency.setTargetAtTime(1800,n,.08)}else{v.g.gain.setTargetAtTime(Math.min(1,v.g.gain.value*4),n,.08);v.f.frequency.setTargetAtTime(20000,n,.08)}v.ps=ps}}}
/* « Écouter un exemple » : un départ vertical puis une rafale, en proximité ; aucun événement de jeu */
function audWExample(at){[['real.sm2_vls_01.near',at],['real.phalanx_ciws_02.near',at+3.2]].forEach(([id,dl])=>audWLoad(id).then(b=>{if(!b||!AUD.on||muted)return;try{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=AUD.set.comfort?.6:1;s.connect(g);g.connect(AUD.bus.weapons.in);s.start(ac.currentTime+Math.max(0,dl-.2));s.onended=()=>{try{g.disconnect()}catch(_){}};audLogP({k:'wplay',id:'ex',aid:id,ex:1})}catch(_){}}))}
function audCredits(){const L=LANG==='en';return `<details class="more audm" ${dOpen('audcr')}><summary>${t('aud.cr.h')}</summary><p class="q" style="font-size:12px">${t('aud.cr.t')}</p><ul class="audcr">${AUDLIB.cr.map(c=>`<li><b>${audEsc(c[0])}</b> · ${audEsc(c[1])}, ${audEsc(c[2])} · ${c[3]} · VIRIN ${c[4]} · DVIDS ${c[5]} · <a href="${c[6]}" target="_blank" rel="noopener">dvidshub.net</a></li>`).join('')}</ul><p class="q" style="font-size:12px">The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement. <a href="https://www.dvidshub.net/about/copyright" target="_blank" rel="noopener">dvidshub.net/about/copyright</a></p></details>`}
/* ----- événements connus du joueur, émis par le moteur (fxEv) ----- */
function audFx(k,d){if(!AUD.on||!S||HOME||S.over&&k!=='end')return;const P=AUD.pri;
 /* v58 : départs et rafales de nos unités → profils enregistrés ; sinon repli générique, exclusif */
 if(k==='fire'){const pr=audWProf(d.u,'fire');audWeapon({id:'L'+audOid(d.m),kind:'missile',u:d.u,prof:pr});return}
 if(k==='efire'){audPlay('missile_launch',{pan:audPan(d.s),g:.8});audReport('missile_launch',{pri:P.weapon,key:'ef'+Math.floor(S.t/5)});return}
 if(k==='icp'){if(dist(d.u,d.m)<V3D.gun){const pr=audWProf(d.u,'ciws');if(pr)audWeapon({id:'B'+audOid(d.m),kind:'burst',u:d.u,prof:pr,burst:1,until:S.t+1.4});return}const pr=audWProf(d.u,'icp');audWeapon({id:'I'+audOid(d.m),kind:'missile',u:d.u,prof:pr,g:pr?1:.45});return}
 if(k==='gun'){const pr=audWProf(d.u,'gun');if(pr){const bk=AUDLIB.wp[pr].k==='cannon_burst';audWeapon({id:'G'+audOid(d.m),kind:bk?'burst':'missile',u:d.u,prof:pr,burst:bk,until:S.t+1.4})}return}
 if(k==='torp'){const T=d.T;if(AUD.crSeen.has('T'+T.pid))return;AUD.crSeen.add('T'+T.pid);audPlay('torpedo_release',{pan:audPan(d.u)});audReport('torpedo_release',{pri:P.weapon,key:T.pid,who:d.u.id});return}
 if(k==='torpEnd'){if(d.out==='hit'||d.out==='wrong')audPlay('impact_observed',{pan:audPan({x:d.T.tx})});else audReport('result_unconfirmed',{pri:P.weapon,key:d.T.pid});return}
 if(k==='trk'){if(d.st==='arr'&&d.o&&d.o.side==='b')audPlay('impact_observed',{pan:audPan(d.o),g:.8});return}
/* une unité touchée arrête sa rafale */
 if(k==='hit'){AUD.w.v.forEach(v=>{if(v.u===d.u&&v.burst)audWStop(v,'avarie')});audReport('damage',{pri:P.alert,key:'h'+d.u.id+Math.floor(S.t/4),who:d.u.id,cls:'cr'});return}
 if(k==='ping'){audPlay('sonar_emit',{pan:audPan(d.u)});if(d.echo)audPlay('sonar_contact',{at:.9,pan:audPan(d.u)});return}
 if(k==='bping'){const n=audNow();if(n<(AUD.bp||0))return;AUD.bp=n+(AUD.set.comfort?4:1.2);audPlay('sonar_emit',{pan:audPan(d.b),g:.35});return}
 if(k==='echo'){audPlay('sonar_contact');audReport('contact_unknown',{pri:P.sonar,key:'e'+d.c.id,valid:()=>!d.c.closed&&!(d.c.cls&&d.c.cls.h)});return}
 if(k==='cls'){const f=d.f,h=d.h;audPlay('classification_update');const sub=f.type==='sub',host=sub?(h==='sousmarin'&&typeof dtAff==='function'&&dtAff(f)==='hostile'):['rouge','raider','leurre'].includes(h),neu=sub?(h==='bio'||h==='epave'):h==='civil';
  if(host||neu)audReport(host?'classified_hostile':'classified_neutral',{pri:P.report,key:'c'+f.id+h,valid:()=>!!f.cls&&f.cls.h===h&&!f.closed});return}
 if(k==='aswTgt'){audPlay('classification_update');return}
 if(k==='aswDeg'){audPlay('comms_degraded');return}
 if(k==='trkLost'){audReport('track_lost',{pri:P.sonar,key:'l'+d.c.id+Math.floor(S.t/10),valid:()=>!d.c.closed&&d.c.trkSt==='lost'});return}
 if(k==='helo'){audOrder(d.p,'deploy','unit_received');const h=d.h;AUD.simQ.push({at:S.t+(h.dep>S.t?h.dep-S.t:3),g:S,fn:()=>{if(S.units.includes(h)&&!h.recov)audReport('helicopter_airborne',{who:h.id,key:'ha'+h.id+Math.round(h.born||0),pri:P.report})}});return}
 if(k==='crisis'){const c=d.c;if(c.silent||AUD.crSeen.has(c.id))return;AUD.crSeen.add(c.id);const hum=c.type==='hcloss';audPlay(hum?'crisis_critical':'crisis_attention');audReport(hum?'humanitarian_crisis':'new_crisis',{pri:hum?P.crit:P.alert,key:'k'+c.id,cls:hum?'cr':'al',valid:()=>!c.closed});return}
 if(k==='svc'){audPlay('comms_degraded');audReport('comms_degraded',{pri:P.alert,key:'s'+d.k+Math.floor(S.t/20),cls:'al'});return}
 if(k==='end'){let w=false;try{w=score().ok}catch(_){}const ok=w&&!(S.hc&&S.hc.lostIds&&S.hc.lostIds.length)&&!(S.falseEng>0)&&!(S.torpBad>0);AUD.q.length=0;if(ok){audPlay('mission_resolved');audReport('resolved',{pri:P.report,key:'end'})}}}
/* une fois par image : fonds selon l'état connu, file, sélection stabilisée, accusé d'interface différé */
function audTick(real){if(!ac)return;if(!AUD.on){audInit();if(!AUD.on)return}const now=audNow();
 if(S&&AUD.game!==S){AUD.game=S;AUD.crSeen=new Set((S.crises||[]).map(c=>c.id).concat((S.torps||[]).map(T=>'T'+T.pid)));AUD.simQ.length=0;AUD.q.length=0;AUD.selPend=null;AUD.ordPend=0}/* nouvelle partie ou sauvegarde chargée : rien de l'historique n'est rejoué */
 if(AUD.selPend&&now>=AUD.selPend.at){const p=AUD.selPend;AUD.selPend=null;if(S&&S.sel===p.u&&!S.over){const r=audResolve({kind:'selection',u:p.u,id:p.id});if(r){r.valid=()=>S.sel===p.u;r.pan=audPan(p.u);audEnq(r)}}}
 if(AUD.ordPend&&now>=AUD.ordPend){AUD.ordPend=0;if(now-AUD.rcptAt>=.3)audPlay('ui_order_ack')}
 if(S&&S.running&&!HOME&&AUD.simQ.length)AUD.simQ=AUD.simQ.filter(q=>{if(q.g!==S)return false;if(S.t>=q.at){try{q.fn()}catch(_){}return false}return true});
 audWTick();audNext();if(now<AUD.tk)return;AUD.tk=now+.25;
 const st=sndState(),n=ac.currentTime,T=(k,v,tc)=>{const g=AUD.amb[k];if(g)g.gain.setTargetAtTime(v,n,tc||1.2)},i=(st==='run'||st==='pause')?sndLoad01():0,sel=S&&S.sel,asw=!!sel&&(st==='run'||st==='pause')&&((sel.type==='sub'&&!!sel.title)||(UT[sel.type]&&(UT[sel.type].sub||sel.type==='helo'||sel.type==='recon'||(typeof pingR==='function'&&S.units.includes(sel)&&pingR(sel)>0)))),v3=typeof V3D!=='undefined'&&V3D.on,p=st==='pause'?.45:1;
 const M={home:[.8,0,0,.12],brief:[.8,0,0,.18],run:[.6,v3?.6:.32,0,.04+.8*i*i],pause:[.6,.2,0,.04+.5*i*i],end:[.5,0,0,.08]}[st]||[0,0,0,0];
 T('amb_ops_room',M[0]*p*(asw?.75:1));T('amb_open_sea',M[1]*p*(asw?.4:1));T('amb_underwater',asw?.7*p:0,.9);T('amb_tension',M[3],2.5);
 if(AUD.mode!==sndMode){AUD.mode=sndMode;audApply();if(sndMode===2){AUD.q.length=0;try{window.speechSynthesis&&speechSynthesis.cancel()}catch(_){}}}}
/* onglet masqué : atténuer puis suspendre (défaut), ou laisser le son ; au retour, les messages périmés ne sont pas lus */
function audHidden(h){if(!ac)return;if(AUD.set.hidden==='keep'&&AUD.on)return;if(AUD.on)audWStopAll('onglet');if(h){try{master.gain.setTargetAtTime(0,ac.currentTime,.1)}catch(_){}setTimeout(()=>{if(document.hidden)ac.suspend().catch(()=>{})},350)}else{ac.resume().catch(()=>{});AUD.q=AUD.q.filter(x=>audNow()<=x.exp);try{master.gain.setTargetAtTime(muted?0:audMaster(),ac.currentTime,.3)}catch(_){}}}
/* « Écouter un exemple » : uniquement de la présentation ; aucun ordre, ping, projectile ni score */
function audExample(){ensureAudio();audInit();if(!AUD.on)return;const P=AUDLIB.profiles.surface,i=AUD.exI=(AUD.exI||0)+1;audPlay('ui_select',{ex:1});audPlay('sonar_emit',{at:1.6,g:.7,ex:1});audPlay('crisis_attention',{at:3.6,ex:1});audWExample(5.2);AUD.q=AUD.q.filter(x=>!x.ex);audEnq({id:'ex'+i,ex:1,ph:P.sel[i%P.sel.length],sfx:P.ss[i%P.ss.length],text:AUDLIB.ph[P.sel[i%P.sel.length]],who:t('aud.ex.who'),pri:AUD.pri.report,life:4,kind:'ex'})}
/* réglages du menu */
function audMenu(){const s=AUD.set,row=(k,opts)=>`<div class="qx-r"><span class="m">${t('aud.'+k)}</span><div class="fl">${opts.map(o=>`<button class="btn ${String(s[k])===String(o)?'on':''}" data-a="audset" data-v="${k}:${o}" aria-pressed="${String(s[k])===String(o)}">${t('aud.'+k+'.'+o)}</button>`).join('')}</div></div>`,
 lv=k=>`<label class="ar"><span>${t('aud.l.'+k)}</span><input type="range" min="0" max="100" step="5" value="${Math.round(s[k]*100)}" data-aud="${k}" aria-label="${t('aud.l.'+k)}"><output>${Math.round(s[k]*100)} %</output></label>`;
 return `<details class="more audm" ${dOpen('audm')}><summary>${t('aud.h')}</summary><div class="audset">${['master','ambience','music','ui','sonar','comms','alerts','weapons'].map(lv).join('')}</div>${row('voice',['auto','en','off'])}${row('tts',[0,1])}${row('sub',['auto','fr','en','off'])}${row('detail',[0,1])}${row('mono',[0,1])}${row('comfort',[0,1])}${row('hidden',['fade','keep'])}<p class="q" style="font-size:12px">${t('aud.note')}</p><button class="btn" data-a="audtest">${t('aud.test')}</button></details>${audCredits()}${typeof silCredits==='function'?silCredits():''}${typeof cnCredits==='function'?cnCredits():''}`}
document.addEventListener('input',e=>{const k=e.target&&e.target.dataset&&e.target.dataset.aud;if(!k)return;audSet(k+':'+(+e.target.value/100));const o=e.target.parentNode.querySelector('output');if(o)o.textContent=Math.round(+e.target.value)+' %'});
function audState(){return{on:AUD.on,load:AUD.load,buf:Object.keys(AUD.buf).length,amb:Object.keys(AUD.amb),q:AUD.q.map(x=>x.id),cur:AUD.cur?AUD.cur.id:null,set:Object.assign({},AUD.set),n:Object.assign({},AUD.n),mode:sndMode,ctx:ac?ac.state:'none',gains:AUD.on?Object.fromEntries(Object.keys(AUD.amb).map(k=>[k,+AUD.amb[k].gain.value.toFixed(3)])):{},w:{v:AUD.w.v.filter(v=>!v.dead).map(v=>({id:v.id,aid:v.aid,ps:v.ps,burst:v.burst})),plans:AUD.w.plans.size,seen:AUD.w.seen.size,bufs:Object.keys(AUD.buf).filter(k=>k.startsWith('w:')).length}}}
Object.assign(I18N.fr,{'aud.h':'Réglages du son','aud.l.master':'Volume général','aud.l.ambience':'Ambiances','aud.l.music':'Musique de tension','aud.l.ui':'Interface','aud.l.sonar':'Sonar','aud.l.comms':'Voix et radio','aud.l.alerts':'Alertes','aud.l.weapons':'Armes',
 'aud.voice':'Voix des unités','aud.voice.auto':'Langue du jeu','aud.voice.en':'Anglaises','aud.voice.off':'Aucune','aud.tts':'Voix de l’appareil','aud.tts.0':'Non','aud.tts.1':'Oui','aud.sub':'Sous-titres','aud.sub.auto':'Langue du jeu','aud.sub.fr':'Français','aud.sub.en':'Anglais','aud.sub.off':'Aucun',
 'aud.detail':'Accusés détaillés','aud.detail.0':'Non','aud.detail.1':'Oui','aud.mono':'Mono','aud.mono.0':'Non','aud.mono.1':'Oui','aud.comfort':'Confort d’écoute','aud.comfort.0':'Non','aud.comfort.1':'Oui','aud.hidden':'Onglet masqué','aud.hidden.fade':'Couper le son','aud.hidden.keep':'Garder le son',
 'aud.note':'Les voix enregistrées sont des prototypes de synthèse, en anglais seulement. En français : voix de l’appareil si vous l’activez, sinon signal court et sous-titre. Aucun réglage sonore ne change le jeu.','aud.test':'Écouter un exemple','aud.cc':'Commandement','aud.rej':'Ordre indisponible. Vérifiez les conditions.','aud.ex.who':'Exemple','aud.cr.h':'Crédits des sons d’armes','aud.cr.t':'Prises de son de terrain américaines (vidéos DVIDS du domaine public), recadrées, filtrées et ajustées pour le jeu. Elles servent de présentation : elles ne décrivent ni une distance, ni une signature, ni les armes réelles d’une autre nation. Quand une unité du jeu n’emploie pas ce système, le son est une approximation.'});
Object.assign(I18N.en,{'aud.h':'Sound settings','aud.l.master':'Master volume','aud.l.ambience':'Ambience','aud.l.music':'Tension music','aud.l.ui':'Interface','aud.l.sonar':'Sonar','aud.l.comms':'Voices and radio','aud.l.alerts':'Alerts','aud.l.weapons':'Weapons',
 'aud.voice':'Unit voices','aud.voice.auto':'Game language','aud.voice.en':'English','aud.voice.off':'None','aud.tts':'Device voice','aud.tts.0':'No','aud.tts.1':'Yes','aud.sub':'Subtitles','aud.sub.auto':'Game language','aud.sub.fr':'French','aud.sub.en':'English','aud.sub.off':'None',
 'aud.detail':'Detailed acknowledgements','aud.detail.0':'No','aud.detail.1':'Yes','aud.mono':'Mono','aud.mono.0':'No','aud.mono.1':'Yes','aud.comfort':'Listening comfort','aud.comfort.0':'No','aud.comfort.1':'Yes','aud.hidden':'Hidden tab','aud.hidden.fade':'Mute','aud.hidden.keep':'Keep sound',
 'aud.note':'Recorded voices are synthetic prototypes, in English only. In French: the device voice if you turn it on, otherwise a short signal and a subtitle. No sound setting changes the game.','aud.test':'Play an example','aud.cc':'Command','aud.rej':'Order unavailable. Check requirements.','aud.ex.who':'Example','aud.cr.h':'Weapon sound credits','aud.cr.t':'US field recordings (public-domain DVIDS videos), trimmed, filtered and level-adjusted for the game. They are presentation only: they describe no distance, no signature, and no other nation’s real weapons. When a game unit does not use that system, the sound is an approximation.'});

/* ========== Fogline-engine · vue rapprochée (ancien vue3d.js) ========== */
/* ---------- v56 : vue rapprochée 3D ----------
   Couche d'affichage et de rythme. Elle ne lit jamais truth, ne change aucun état du jeu et ne tire aucun nombre par R().
   Ce qu'elle montre vient de fzItems (mêmes objets et même connaissance que la carte), de uRanges (mêmes portées),
   de projList et des événements fxEv que le moteur émet après ses propres tirages. Les modèles ne sont pas à l'échelle ;
   les distances le sont. Valeurs propres à la vue : V3D.in, V3D.full (seuils de zoom), V3D.alt (altitudes d'affichage, en px),
   V3D.fx (vitesse d'affichage d'un intercepteur), V3D.gun (seuil du canon), V3D.spd (vitesse de jeu à l'entrée). */
var V3D={on:false,k:0,tilt:0,pref:true,in:6,full:12,tiltMax:1,az:0,ox:0,oy:0,uox:0,uoy:0,anchor:null,want:null,was:.5,spd:.25,gun:20,fx:110,vs:.35,fz:1,shx:0,shy:0,dtR:.016,zTo:0,
 alt:{awacs:165,recon:150,drone:185,armed:125,fighter:165,helo:70,trk:55,dr:40},
 col:{friendly:'#6AD9EF',neutral:'#8DDCA9',hostile:'#EA6C68',unfriendly:'#F5BF54',unknown:'#C8D3DC'},
 fxs:[],hits:[],frame:null,objs:new Map(),els:new Map(),geo:{},mats:{},slowT:0,slowAsk:false,slowOff:false,ms:16,fps:60,G:null,fail:false,n:0};
try{if(localStorage.getItem('seuil.v3d')==='0')V3D.pref=false}catch(_){}
const ENGL=[];
const v3dCan=()=>!window.__noV3D&&(window.innerWidth>980||S3D.mob&&window.innerWidth>=360)&&hasGL()&&!V3D.fail;/* v57 : aussi sur téléphone (semi3d.js) */
function v3dPref(v){V3D.pref=!!v;try{localStorage.setItem('seuil.v3d',v?'1':'0')}catch(_){}if(!v&&V3D.on)v3dOff()}
function v3dElig(o){if(!o||!S||!UT[o.type]||!S.units.includes(o))return false;const T=UT[o.type];return(!!T.naval||!!T.air||T.dom==='sea')&&!T.land&&!T.off&&o.x!==undefined&&!o.aboard&&!(o.type==='helo'&&o.recov)}
function v3dAlive(o){if(!o||!S)return false;if(UT[o.type]&&S.units.includes(o))return v3dElig(o);if(S.ships.includes(o))return !!o.visible&&!o.gone;if(o.hcs)return o.st==='underway';return o===S.convoy&&!S.hc&&!o.arrived&&!o.lost}
function v3dNear(px){let b=null,bd=px===undefined?1e9:px;for(const u of S.units){if(!v3dElig(u))continue;const d=Math.hypot(u.x-cam.x,u.y-cam.y)*cam.z;if(d<bd){bd=d;b=u}}return b}
function v3dBtn(){const b=$('v3dBtn');if(!b)return;const ok=v3dCan()&&V3D.pref&&!!S&&!HOME&&!S.over;b.hidden=!ok;if(!ok)return;b.classList.toggle('on',V3D.on);b.setAttribute('aria-pressed',V3D.on);b.title=b.ariaLabel=t(V3D.on?'v3d.btn.off':'v3d.btn')}
function v3dOn(a){V3D.on=true;V3D.anchor=a;V3D.ox=V3D.uox=cam.x-a.x;V3D.oy=V3D.uoy=cam.y-a.y;V3D.az=0;V3D.fz=1;V3D.shx=V3D.shy=0;V3D.frame=null;V3D.slowT=0;V3D.was=S.ff?SPD0:S.speed;
 /* lot 4 : le temps passe à ×¼ à l'entrée, sauf s'il est déjà plus lent ; ni au tutoriel ni au tour par tour */
 if(!window.fogWatch&&!S.tuto&&S.tmode!=='turn'){S.ff=false;if(S.speed>V3D.spd)S.speed=V3D.spd}if(VIEW==='tac'){VIEW='std';VCAM=null}v3dBtn();D()}
function v3dOff(){if(!V3D.on)return;V3D.on=false;if(!window.fogWatch&&S&&!S.tuto&&S.tmode!=='turn'&&!S.over)S.speed=V3D.was;V3D.frame=null;V3D.want=null;const e=$('v3dSlow');if(e)e.remove();v3dBtn();D()}
function v3dSwitch(n){const a=V3D.anchor;if(a&&a.x!==undefined){V3D.ox+=a.x-n.x;V3D.oy+=a.y-n.y}V3D.anchor=n;V3D.frame=null}
function v3dExit(){if(!V3D.on)return;V3D.zTo=minZ()*V3D.out*.9;D()}
function v3dEnter(u){const a=u||(v3dElig(S.sel)?S.sel:v3dNear());if(!a||!v3dCan()||!V3D.pref){hintT=t('v3d.none');D();return false}V3D.want=a;cam.x=a.x;cam.y=a.y;V3D.zTo=Math.min(ZMAX,minZ()*V3D.full*1.15);if(cam.z>V3D.zTo)V3D.zTo=0;D();return true}
function v3dToggle(){if(V3D.on)v3dExit();else v3dEnter()}
function v3dGesture(){if(V3D.frame)V3D.frame.cancel=true}
function v3dCenter(){V3D.uox=V3D.uoy=0;V3D.az=0;v3dGesture();D()}
function v3dPan(dx,dy){const c=Math.max(.45,Math.cos(V3D.tilt)),a=v3dAz(),ux=-dx/cam.z,uy=-dy/(cam.z*c);return[ux*Math.cos(a)+uy*Math.sin(a),-ux*Math.sin(a)+uy*Math.cos(a)]}
function v3dDrag(d,dx,dy){v3dGesture();if(d.rot){V3D.az=d.az-dx*.006;if(window.fogWatch){if(d.tilt==null)d.tilt=V3D.tilt;Watch.tilt=clamp(d.tilt+dy*.004,0,1.26);Watch.orbit=false}return}const p=v3dPan(dx,dy);V3D.uox=V3D.ox=d.ox+p[0];V3D.uoy=V3D.oy=d.oy+p[1]}
function v3dKey(code,sh){v3dGesture();const s=.1*vc().w,m={ArrowLeft:[s,0],ArrowRight:[-s,0],ArrowUp:[0,s],ArrowDown:[0,-s]}[code];if(sh&&(code==='ArrowLeft'||code==='ArrowRight')){V3D.az+=code==='ArrowLeft'?.15:-.15;return}const p=v3dPan(m[0],m[1]);V3D.uox+=p[0];V3D.uoy+=p[1]}
const v3dAz=()=>window.fogWatch?V3D.az:V3D.az*clamp(V3D.tilt/(V3D.tiltMax*.5));
function v3dNo(){hintT=t('v3d.noclick');sfx('bad');D()}
function v3dHit(sx,sy){let b=null,bd=1e9;for(const h of V3D.hits){const d=Math.hypot(h.sx-sx,h.sy-sy);if(d<=h.r&&d-(S.sel===h.o?4:0)<bd){bd=d;b=h.o}}return b}
function v3dCur(sx,sy){return s3dCur(sx,sy)}
/* clic dans la vue : sélection d'un objet visible, comme sur la carte. Un ordre au clic sur le décor est refusé avec son motif. */
function v3dClick(e){const r=cv.getBoundingClientRect(),o=v3dHit(e.clientX-r.left,e.clientY-r.top);if(exclEdit||buoyEdit||patrolEdit){v3dNo();return}
 if(o){S.sel=o;audSel();sfx('click');D();return}const s=S.sel;if(s&&UT[s.type]&&S.units.includes(s)&&!UT[s.type].off)v3dNo()}
/* état de la vue, une fois par image, hors de l'interpolation */
function v3dTick(real){V3D.dtR=real;if(!S||HOME){if(V3D.on)v3dOff();return}
 if(V3D.zTo){const k=reduced()?1:Math.min(1,real*5);cam.z+=(V3D.zTo-cam.z)*k;if(Math.abs(V3D.zTo-cam.z)<cam.z*.012){cam.z=V3D.zTo;V3D.zTo=0}cam.z=clamp(cam.z,minZ(),ZMAX)}
 const can=v3dCan()&&V3D.pref&&!S.over&&VIEW!=='macro'&&!R3D,f=fzFactor();
 if(!V3D.on){if(can&&f>V3D.in){const a=v3dElig(V3D.want)?V3D.want:v3dElig(S.sel)?S.sel:v3dNear(60);if(a)v3dOn(a)}if(!V3D.zTo)V3D.want=null;return}
 const a=V3D.anchor;if(S.sel&&S.sel!==a&&v3dAlive(S.sel))v3dSwitch(S.sel);else if(!v3dAlive(a)){const n=v3dElig(S.sel)?S.sel:v3dNear(.6*vc().w);if(n)v3dSwitch(n);else{v3dOff();V3D.zTo=minZ()*V3D.out*.9;return}}
 if(!can||f<V3D.out)v3dOff()}

/* ----- géométries : modèles génériques par classe, construits en code, longueur 1 le long de X (proue vers +X) ----- */
function v3Parts(){const bx=(l,h,w,x,y,z,ry,rz,rx)=>{const g=new THREE.BoxGeometry(l,h,w);if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);g.translate(x||0,y||0,z||0);return g},
 cx=(rb,rf,l,x,y,z)=>{const g=new THREE.CylinderGeometry(rf,rb,l,10,1);g.rotateZ(-Math.PI/2);g.translate(x||0,y||0,z||0);return g},
 cy=(rt,rb,h,x,y,z)=>{const g=new THREE.CylinderGeometry(rt,rb,h,8,1);g.translate(x||0,y||0,z||0);return g},
 cz=(r,l,x,y,z)=>{const g=new THREE.CylinderGeometry(r,r,l,10,1);g.rotateX(Math.PI/2);g.translate(x||0,y||0,z||0);return g},
 sp=(r,x,y,z,sx,sy,sz)=>{const g=new THREE.SphereGeometry(r,8,6);g.scale(sx||1,sy||1,sz||1);g.translate(x||0,y||0,z||0);return g},
 pr=(P,h,y)=>{const s=new THREE.Shape();for(let i=0;i<P.length;i+=2)i?s.lineTo(P[i],P[i+1]):s.moveTo(P[i],P[i+1]);const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,y||0,0);return g},
 hull=(B,bow,st)=>[-.5,-B*st/2,-.42,-B/2,.5-bow,-B/2,.5,0,.5-bow,B/2,-.42,B/2,-.5,B*st/2],
 tur=x=>({g:[cy(.02,.024,.022,0,.062,0),bx(.06,.008,.008,.036,.066,0)],p:[x,0,0],ax:'y',k:'tur'}),rad=(x,y)=>({g:[bx(.055,.012,.006,0,0,0)],p:[x,y,0],ax:'y',k:'rad'});
 return{
 ddg:{b:[pr(hull(.125,.3,.7),.05),bx(.2,.055,.095,.14,.078,0),bx(.1,.04,.08,.01,.07,0),bx(.17,.05,.09,-.17,.075,0),bx(.03,.11,.03,.16,.16,0),bx(.05,.06,.05,.0,.115,0,0,.2),bx(.05,.055,.05,-.1,.11,0,0,.2),bx(.2,.006,.1,-.38,.053,0)],m:[tur(.34),rad(.16,.222)],wk:1},
 lcs:{b:[pr(hull(.15,.38,.85),.05),bx(.3,.07,.12,.02,.085,0),bx(.12,.035,.1,.2,.068,0),bx(.02,.09,.02,.05,.165,0),bx(.3,.006,.14,-.33,.053,0)],m:[tur(.33),rad(.05,.215)],wk:1},
 arc:{b:[pr(hull(.16,.18,.9),.07),bx(.2,.1,.13,.22,.12,0),bx(.06,.03,.05,.47,.085,0),bx(.02,.14,.02,-.12,.135,0,0,.5),cz(.04,.1,-.3,.115,0),bx(.34,.008,.14,-.28,.074,0)],m:[rad(.24,.18)],wk:1},
 pb:{b:[pr(hull(.17,.35,.8),.06),bx(.26,.07,.12,-.02,.095,0),bx(.02,.1,.02,-.04,.18,0)],m:[tur(.3),rad(-.04,.235)],wk:1},
 cargo:{b:[pr(hull(.15,.14,.92),.06),bx(.12,.12,.13,-.38,.12,0),bx(.14,.035,.11,.22,.078,0),bx(.14,.035,.11,.05,.078,0),bx(.14,.035,.11,-.12,.078,0),bx(.015,.09,.015,-.3,.225,0)],m:[],wk:1},
 hull:{b:[pr(hull(.14,.25,.85),.05),bx(.14,.03,.08,-.1,.065,0)],m:[],wk:1},
 war:{b:[pr(hull(.125,.3,.7),.05),bx(.2,.05,.09,.1,.075,0),bx(.14,.04,.085,-.15,.07,0),bx(.025,.1,.025,.1,.15,0)],m:[tur(.33)],wk:1},
 aux:{b:[pr(hull(.15,.16,.9),.065),bx(.16,.1,.13,-.3,.115,0),bx(.02,.12,.02,.1,.125,0),bx(.02,.12,.02,-.05,.125,0),bx(.3,.01,.12,.2,.07,0)],m:[],wk:1},
 cvn:{b:[pr(hull(.14,.2,.85),.06),bx(1,.012,.2,0,.066,0),bx(.1,.07,.03,.05,.107,.075)],m:[rad(.05,.15)],wk:1},
 sub:{b:[cx(.04,.04,.7,0,-.045,0),sp(.04,.35,-.045,0,1.6),cx(.008,.04,.15,-.425,-.045,0),bx(.1,.05,.02,.08,0,0),bx(.03,.004,.11,.08,.005,0)],m:[],sub:1},
 p8:{b:[cx(.035,.045,.72,0,0,0),cx(.045,.008,.12,.42,0,0),cx(.008,.035,.16,-.44,.005,0),pr([.08,0,-.04,-.48,-.12,-.48,-.08,0,-.12,.48,-.04,.48],.008,-.012),pr([-.38,0,-.44,-.17,-.48,-.17,-.46,0,-.48,.17,-.44,.17],.006,.02),bx(.12,.12,.008,-.43,.07,0,0,-.4),cx(.02,.022,.1,0,-.035,.16),cx(.02,.022,.1,0,-.035,-.16)],m:[],air:1},
 e2d:{b:[cx(.03,.04,.62,0,0,0),cx(.04,.008,.1,.36,0,0),pr([.06,0,-.02,-.5,-.08,-.5,-.06,0,-.08,.5,-.02,.5],.008,0),bx(.08,.006,.3,-.4,.03,0),bx(.06,.07,.005,-.41,.065,.15),bx(.06,.07,.005,-.41,.065,-.15),bx(.06,.07,.005,-.41,.065,.05),bx(.06,.07,.005,-.41,.065,-.05),cx(.026,.026,.13,.06,-.012,.17),cx(.026,.026,.13,.06,-.012,-.17),bx(.02,.07,.02,-.06,.05,.035),bx(.02,.07,.02,-.06,.05,-.035)],m:[{g:[cy(.16,.16,.024,0,0,0)],p:[-.06,.095,0],ax:'y',k:'rad'}],air:1},
 mq4:{b:[cx(.02,.035,.75,0,0,0),sp(.05,.3,.015,0,1.5),pr([.03,0,0,-.65,-.05,-.65,-.06,0,-.05,.65,0,.65],.006,0),bx(.1,.11,.006,-.36,.05,.03,0,0,.6),bx(.1,.11,.006,-.36,.05,-.03,0,0,-.6),cx(.03,.03,.14,-.2,.045,0)],m:[],air:1},
 mq9:{b:[cx(.015,.03,.8,0,0,0),sp(.035,.36,.01,0,1.6),pr([.04,0,0,-.8,-.04,-.8,-.05,0,-.04,.8,0,.8],.006,0),bx(.08,.12,.006,-.38,.055,.035,0,0,.55),bx(.08,.12,.006,-.38,.055,-.035,0,0,-.55),bx(.07,.07,.006,-.38,-.04,0)],m:[{g:[bx(.006,.12,.012,0,0,0)],p:[-.41,0,0],ax:'x',k:'prop'}],air:1},
 fa18:{b:[cx(.03,.04,.62,-.02,0,0),cx(.04,.004,.22,.4,0,0),sp(.028,.2,.035,0,2.2),pr([.22,0,0,-.09,-.12,-.3,-.2,-.3,-.18,0,-.2,.3,-.12,.3,0,.09],.008,-.004),pr([-.3,0,-.4,-.17,-.46,-.17,-.42,0,-.46,.17,-.4,.17],.006,0),bx(.11,.11,.006,-.3,.06,.045,0,0,-.35),bx(.11,.11,.006,-.3,.06,-.045,0,0,.35),cx(.022,.022,.12,-.36,0,.03),cx(.022,.022,.12,-.36,0,-.03)],m:[],air:1,pair:1},
 helo:{b:[sp(.09,.08,0,0,1.9,1,.95),bx(.2,.09,.1,.05,-.005,0),cx(.012,.03,.42,-.28,.02,0),bx(.05,.1,.008,-.47,.06,0,0,-.3),bx(.04,.004,.12,-.44,.03,0),bx(.012,.05,.012,.1,-.07,.05),bx(.012,.05,.012,.1,-.07,-.05),sp(.03,.14,-.055,0),cy(.01,.01,.03,.02,.06,0)],m:[{g:[bx(.9,.004,.03,0,0,0),bx(.03,.004,.9,0,0,0)],p:[.02,.08,0],ax:'y',k:'rot'},{g:[bx(.012,.12,.004,0,0,0)],p:[-.47,.07,.012],ax:'z',k:'prop'}],air:1},
 trk:{b:[cx(.06,.06,.7,0,0,0),cx(.06,.005,.3,.5,0,0),bx(.15,.2,.01,-.3,0,0),bx(.15,.01,.2,-.3,0,0)],m:[]},
 dr:{b:[pr([.5,0,-.5,-.4,-.3,0,-.5,.4],.04,0)],m:[]},
 torp:{b:[cx(.08,.08,.8,0,0,0),sp(.08,.4,0,0)],m:[]},
 buoy:{b:[cy(.1,.1,1,0,.5,0),sp(.2,0,.1,0)],m:[]}}}
function v3Merge(gs){const P=[],E=[];let N=[];for(const g of gs){const n=g.index?g.toNonIndexed():g,pa=n.attributes.position.array,na=n.attributes.normal.array;for(let i=0;i<pa.length;i++){P.push(pa[i]);N.push(na[i])}const eg=new THREE.EdgesGeometry(g,28),ea=eg.attributes.position.array;for(let i=0;i<ea.length;i++)E.push(ea[i]);eg.dispose();if(n!==g)n.dispose();g.dispose()}
 const f=new THREE.BufferGeometry();f.setAttribute('position',new THREE.Float32BufferAttribute(P,3));f.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(E,3));return{f,e}}
function v3Geo(k){if(V3D.geo[k])return V3D.geo[k];V3D.parts=V3D.parts||v3Parts();const s=V3D.parts[k];if(!s)return null;const b=v3Merge(s.b),m=s.m.map(q=>Object.assign(v3Merge(q.g),{p:q.p,ax:q.ax,k:q.k}));return V3D.geo[k]={b,m,wk:s.wk,air:s.air,sub:s.sub,pair:s.pair}}
const V3VS='varying vec3 vP;varying vec3 vN;void main(){vP=position;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 V3FS='uniform vec3 c;uniform float t;uniform float a;varying vec3 vP;varying vec3 vN;void main(){float f=1.-abs(vN.z);float b=smoothstep(.42,.5,abs(fract(vP.y*7.-t*.4)-.5));gl_FragColor=vec4(c*(.4+.8*f+.7*b),a*(.2+.5*f+.3*b));\n#include <colorspace_fragment>\n}';
function v3Mat(col,a){const k=col+'|'+a;if(V3D.mats[k])return V3D.mats[k];return V3D.mats[k]=new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(col)},t:V3D.G.ut,a:{value:a}},vertexShader:V3VS,fragmentShader:V3FS,transparent:true,depthWrite:false,side:THREE.DoubleSide})}
function v3Line(col,op,dash){op=Math.round(op*20)/20;const k='L'+col+'|'+op+'|'+(dash||0);if(V3D.mats[k])return V3D.mats[k];return V3D.mats[k]=dash?new THREE.LineDashedMaterial({color:col,transparent:true,opacity:op,dashSize:dash,gapSize:dash,depthWrite:false}):new THREE.LineBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false})}
/* un objet 3D par élément affiché ; reconstruit quand ce que le joueur sait de lui change */
function v3Obj(k,col,dim,solid=false){const s=solid?WatchView.geometry(k):v3Geo(k),g=new THREE.Group(),r={g,mv:[],k};if(k==='pin'||!s){const p=new THREE.BufferGeometry();p.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,1,0, -.18,1.18,0,0,1.36,0, 0,1.36,0,.18,1.18,0, .18,1.18,0,0,1,0, 0,1,0,-.18,1.18,0],3));g.add(new THREE.LineSegments(p,v3Line(col,.95)));r.own=[p];return r}
 const a=(s.sub?.45:1)*(dim?.55:1),add=(G,b)=>{G.add(new THREE.Mesh(b.f,solid?WatchView.finish(col,a,s.sub):v3Mat(col,a)));G.add(new THREE.LineSegments(b.e,v3Line(col,solid?.25:s.sub?.5:.95)))},one=new THREE.Group();add(one,s.b);
 s.m.forEach(m=>{const h=new THREE.Group();h.position.set(m.p[0],m.p[1],m.p[2]);add(h,m);one.add(h);r.mv.push({h,ax:m.ax,k:m.k})});g.add(one);
 if(s.pair){const w=new THREE.Group();add(w,s.b);w.position.set(-.5,0,.55);g.add(w)}
 if(s.wk){const p=new THREE.BufferGeometry();p.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,.04,-1.7,0,.42,-.5,0,-.04,-1.7,0,-.42,-.55,0,0,-1.5,0,0],3));r.wk=new THREE.LineSegments(p,v3Line('#EAF4FC',.35));r.wk.visible=false;g.add(r.wk);r.own=[p]}
 if(s.air){const p=new THREE.BufferGeometry();p.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,-1,0],3));r.stem=new THREE.Line(p,v3Line(col,.5));r.own=(r.own||[]).concat(p)}
 r.air=s.air;r.sub=s.sub;return r}
function v3Free(r){if(r.g.parent)r.g.parent.remove(r.g);if(r.stem&&r.stem.parent)r.stem.parent.remove(r.stem);(r.own||[]).forEach(p=>p.dispose())}
function v3dModel(it){const c=it.c,o=it.o;if(it.kd==='c')return null;/* un contact sous-marin n'a jamais de modèle : seule l'estimation est montrée */
 if(it.kd==='u'){const T=UT[o.type];if(T.land||T.off)return'pin';if(o.type==='helo')return'helo';if(T.sub)return'sub';const b=T.base||o.type;return{awacs:'e2d',recon:'p8',drone:'mq4',armed:'mq9',fighter:'fa18',frigate:'ddg',patrol:'lcs',repair:'arc',ally:'pb'}[o.type]||(FZUS[o.type]==='porte_avions'?'cvn':b==='frigate'?'ddg':b==='patrol'?'lcs':'aux')}
 if(it.kd==='v'||it.kd==='h')return'cargo';if(c.classification==='detected')return'pin';if(c.classification==='classified')return'hull';return c.knownType==='fregate'?'war':'cargo'}
/* ----- scène ----- */
function v3dInit(){if(V3D.G)return true;if(V3D.fail||!hasGL())return false;try{const cvs=$('v3d'),rnd=new THREE.WebGLRenderer({canvas:cvs,antialias:true,alpha:false,powerPreference:'high-performance'}),sc=new THREE.Scene(),cm=s3dMkCam();rnd.setClearColor(0x030C15,1);
  const G=V3D.G={rnd,sc,cm,ut:{value:0},pool:{},pi:{},rel:null,dt:new Map(),v:new THREE.Vector3(),w:0,h:0};
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({uniforms:{g:{value:10},t:G.ut,mask:{value:null},hm:{value:0},ctr:{value:new THREE.Vector2()},rad:{value:300}},/* opaque : la mer se dessine avant tous les objets translucides, quel que soit leur éloignement */transparent:false,depthWrite:true,
   vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
   fragmentShader:'precision highp float;uniform float g;uniform float t;uniform sampler2D mask;uniform float hm;uniform vec2 ctr;uniform float rad;varying vec3 vW;float ln(vec2 p,float s){vec2 q=abs(fract(p/s-.5)-.5)/fwidth(p/s);return 1.-min(min(q.x,q.y),1.);}void main(){if(hm>.5&&vW.x>0.&&vW.x<1440.&&vW.z>0.&&vW.z<900.){float m=texture2D(mask,vec2(vW.x/1440.,1.-vW.z/900.)).r;if(m>.5)discard;}float d=distance(vW.xz,ctr)/rad;float l=ln(vW.xz,g)*.5+ln(vW.xz,g*5.)*.5;float w=.5+.5*sin(vW.x*.9+vW.z*.6+t*.8)*sin(vW.z*1.1-t*.5);vec3 c=mix(vec3(.02,.106,.169),vec3(.157,.325,.42),l*.55*(1.-smoothstep(.55,1.,d)));c+=vec3(.012,.03,.04)*w;c=mix(c,vec3(.012,.047,.082),smoothstep(.6,1.05,d));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));
  sea.material.extensions={derivatives:true};sea.rotation.x=-Math.PI/2;sc.add(sea);G.sea=sea;
  const cg=n=>{const p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;p.push(Math.cos(a),0,Math.sin(a))}p.push(1,0,0);const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(p,3));return b};G.circ=cg(144);
  G.ico=new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1,0));G.col=new THREE.EdgesGeometry(new THREE.CylinderGeometry(.55,.9,1,8,2,true));
  cvs.addEventListener('webglcontextlost',e=>{e.preventDefault();V3D.fail=true;if(V3D.on)v3dOff();V3D.k=0;s3dLost()});return true}catch(_){V3D.fail=true;V3D.G=null;return false}}
function v3Relief(){const G=V3D.G;if(G.rel&&G.rel.th===thId)return;if(G.rel){if(G.rel.M){G.sc.remove(G.rel.M.mesh);G.rel.M.free()}G.rel=null;G.sea.material.uniforms.hm.value=0}if(typeof RELIEF==='undefined'||!RELIEF||!RELIEF[thId])return;const th=thId,rec=G.rel={th,M:null};
 reliefData(th,D=>{if(!D||V3D.G!==G||G.rel!==rec)return;try{const M=reliefMesh(D,th);M.mesh.rotation.x=-Math.PI/2;M.mesh.position.set(720,0,450);M.mesh.scale.z=V3D.vs;M.mesh.renderOrder=-2;G.sc.add(M.mesh);rec.M=M;rec.D=D;G.sea.material.uniforms.mask.value=M.mesh.material.uniforms.mask.value;G.sea.material.uniforms.hm.value=1}catch(_){}})}
/* caméra : calée sur le zoom de la carte, cible = unité suivie + décalage du joueur ; appelée dans la fenêtre d'interpolation */
function v3dCam(){if(!S||HOME||(!V3D.on&&V3D.k<=0))return;const v=vc(),dt=V3D.dtR,f=fzFactor(),rm=reduced();
 if(V3D.on){const a=V3D.anchor,mx=.42*Math.min(v.w*.7,v.h)/cam.z;if(a&&a.x!==undefined){V3D.uox=clamp(V3D.uox,-mx,mx);V3D.uoy=clamp(V3D.uoy,-mx,mx);const e=drag&&moved||rm?1:Math.min(1,dt*5);V3D.ox+=(V3D.uox-V3D.ox)*e;V3D.oy+=(V3D.uoy-V3D.oy)*e;cam.x=a.x+V3D.ox;cam.y=a.y+V3D.oy}}
 const kt=V3D.on?clamp((f-V3D.out)/(V3D.in*.25)):0,q=V3D.on?clamp((f-V3D.in*1.1)/(V3D.full-V3D.in*1.1)):0,tt=window.fogWatch&&Watch.tilt!=null?Watch.tilt:V3D.tiltMax*q*q*(3-2*q),e=rm?1:Math.min(1,dt*7);V3D.k+=(kt-V3D.k)*e;if(Math.abs(kt-V3D.k)<.012)V3D.k=kt;V3D.tilt+=(tt-V3D.tilt)*(rm?1:Math.min(1,dt*5));if(Math.abs(tt-V3D.tilt)<.002)V3D.tilt=tt;
 /* cadrage d'un engagement : recul borné au seuil d'entrée, annulé par un geste du joueur */
 let fzT=1,sx=0,sy=0;const F=V3D.frame;if(F&&(F.cancel||S.t>F.until||rm||!V3D.on))V3D.frame=null;else if(F){const A=F.a,B=F.b();if(B){const hw=v3dHalf(v),need=dist(A,B)/2*1.3+8,vis=Math.min(hw*.85,v.h*.38)/cam.z;fzT=clamp(vis/need,Math.min(1,minZ()*V3D.in/cam.z),1);sx=(A.x+B.x)/2-cam.x;sy=(A.y+B.y)/2-cam.y;const lim=Math.min(hw,v.h*.45)/(cam.z*fzT);sx=clamp(sx,-lim,lim);sy=clamp(sy,-lim,lim)}}
 const ef=rm?1:Math.min(1,dt*3);V3D.fz+=(fzT-V3D.fz)*ef;V3D.shx+=(sx-V3D.shx)*ef;V3D.shy+=(sy-V3D.shy)*ef}
/* demi-largeur libre autour du centre utile : le panneau de droite, s'il est ouvert, masque la carte */
function v3dHalf(v){let r=v.w;const p=$('right');if(p&&!p.hidden&&window.innerWidth>980){const b=p.getBoundingClientRect(),m=mapw.getBoundingClientRect();if(b.width)r=Math.min(r,b.left-m.left)}return Math.max(120,Math.min(v.cx-(v.cx*2-v.w),r-v.cx))}
function v3dProj(x,y,h){const G=V3D.G;if(!G)return null;const p=G.v.set(x,h||0,y).project(G.cm);return[(p.x+1)/2*G.w,(1-p.y)/2*G.h,p.z<1&&p.z>-1]}
function v3Pool(k,mk){const G=V3D.G,P=G.pool[k]=G.pool[k]||[],i=G.pi[k]=(G.pi[k]||0);let o=P[i];if(!o){o=mk();P.push(o);G.sc.add(o)}o.visible=true;G.pi[k]=i+1;return o}
function v3Ring(x,y,r,col,op,dash,h){const o=v3Pool('r'+(dash?1:0),()=>{const l=new THREE.Line(V3D.G.circ,v3Line(col,op,dash?.045:0));if(dash)l.computeLineDistances();return l});o.material=v3Line(col,op,dash?.045:0);o.position.set(x,h||.06,y);o.scale.set(r,1,r);return o}
function v3Seg(x0,h0,y0,x1,h1,y1,col,op){const o=v3Pool('s',()=>{const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,1,0,0],3));const l=new THREE.Line(b,v3Line(col,op));l.frustumCulled=false;return l});o.material=v3Line(col,op);const a=o.geometry.attributes.position;a.setXYZ(0,x0,h0,y0);a.setXYZ(1,x1,h1,y1);a.needsUpdate=true;return o}
function v3El(k,cls){let e=V3D.els.get(k);if(!e){e=document.createElement('div');e.className=cls;if(cls==='vk')e.innerHTML='<i></i><i></i><i></i><i></i>';$('v3dl').appendChild(e);V3D.els.set(k,e={e,tx:'',u:0})}e.u=V3D.n;if(e.e.hidden)e.e.hidden=false;return e}
function v3Txt(k,cls,sx,sy,txt,col,html){const e=v3El(k,cls);if(e.tx!==txt){e.tx=txt;if(html)e.e.innerHTML=txt;else e.e.textContent=txt}if(col&&e.c!==col){e.c=col;e.e.style.color=col}e.e.style.transform=`translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-50%)`;return e}
/* ----- effets : chacun rejoue une issue déjà décidée par le moteur, en temps simulé ----- */
function v3dClearFx(){const G=V3D.G;V3D.fxs.forEach(f=>(f.o||[]).forEach(o=>{if(G)G.sc.remove(o);if(o.geometry&&o.userData.own)o.geometry.dispose()}));V3D.fxs.length=0}
function v3Trail(col,n){const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));b.setDrawRange(0,0);const l=new THREE.Line(b,v3Line(col,.85));l.frustumCulled=false;l.userData={own:1,n:0,max:n};return l}
function v3TrailAdd(l,x,h,y){const a=l.geometry.attributes.position,u=l.userData;if(u.n<u.max){a.setXYZ(u.n,x,h,y);u.n++}else{a.array.copyWithin(0,3);a.setXYZ(u.max-1,x,h,y)}a.needsUpdate=true;l.geometry.setDrawRange(0,u.n)}
function v3Fx(f){const G=V3D.G;f.t0=S.t;f.o=f.o||[];if(G)f.o.forEach(o=>G.sc.add(o));V3D.fxs.push(f);if(V3D.fxs.length>40){const d=V3D.fxs.shift();(d.o||[]).forEach(o=>{if(G)G.sc.remove(o)})}return f}
function v3Burst(x,h,y,col,T,lab){v3Fx({k:'burst',x,h,y,T:T||.8,col,lab,o:[new THREE.LineSegments(V3D.G.ico,v3Line(col,.9))]})}
function v3Wave(x,y,col,r,T){v3Fx({k:'wave',x,y,r:r||8,T:T||1.4,col,o:[]})}
function v3Lab(x,y,txt,col,T){v3Fx({k:'lab',x,y,T:T||TRKFX,lab:txt,col,o:[]})}
function v3dEngage(a,b,T){if(!V3D.on||reduced())return;V3D.frame={a,b,until:S.t+T,cancel:false}}/* le dernier engagement cadre la vue ; un geste du joueur l'annule pour cet engagement */
function v3dFx(k,d){if(!V3D.G||!S||S.over)return;const lite=reduced()||S.tmode==='turn',H=V3D.sc||1,near=(o,r)=>!!o&&o.x!==undefined&&Math.hypot(o.x-cam.x,o.y-cam.y)<(r||600);
 if(k==='icp'||k==='gun'){const u=d.u,m=d.m;if(!near(u,400))return;const dd=dist(u,m),gun=k==='gun'||dd<V3D.gun,T=gun?1.4:clamp(dd/V3D.fx,1,4),tg=m.tg,da=tg?Math.atan2(tg.y-m.y,tg.x-m.x):0,v=Math.min((m.v||20)*.3,tg&&tg.x!==undefined?.5*dist(m,tg)/T:9),n=m.n||'';
  if(lite){v3Lab(m.x,m.y,t(d.ok?'v3d.fx.int':'v3d.fx.miss',{a:n}),d.ok?V3D.col.friendly:V3D.col.unfriendly);return}
  const f=v3Fx({k:gun?'gun':'sam',T,u:{x:u.x,y:u.y},uo:u,ok:d.ok,n,gx:m.x,gy:m.y,dx:Math.cos(da)*v,dy:Math.sin(da)*v,real:d.ok?null:m,o:gun?[]:[v3Trail('#EAF4FC',70),v3Obj('trk',V3D.col.friendly).g]});
  if(d.ok){const gh=v3Obj('trk',TRKC.hostile);gh.g.userData.gh=1;f.gh=gh;V3D.G.sc.add(gh.g);f.o.push(gh.g)}
  v3dEngage(f.u,()=>({x:f.gx+f.dx*f.T,y:f.gy+f.dy*f.T}),T+1.2);return}
 if(k==='fire'){if(near(d.u,400)&&!lite)v3Wave(d.u.x,d.u.y,V3D.col.friendly,5,.7);const m=d.m,tg=d.tg;v3dEngage(d.u,()=>S.mis.includes(m)&&tg&&tg.x!==undefined?tg:null,dist(d.u,tg)/75+1.5);return}
 if(k==='trk'){const o=d.o;if(!near(o,500))return;if(d.st==='arr'){if(!lite){v3Burst(o.x,2,o.y,'#FF8080',.7);v3Wave(o.x,o.y,'#FF8080',7,1.2)}}else if(d.st==='lost'&&!lite)v3Wave(o.x,o.y,'#8FA3BC',4,.9);return}
 if(k==='hit'){const u=d.u;if(!near(u,400)||lite)return;v3Wave(u.x,u.y,V3D.col.hostile,7,1.3);v3Burst(u.x,1.5,u.y,V3D.col.hostile,d.lost?1.6:.7);return}
 if(k==='torp'){const T=d.T,u=d.u;if(!near(u,500))return;if(!lite)v3Fx({k:'tl',T:1.2,x0:u.x,y0:u.y,air:!!T.air,ax:T.tx,ay:T.ty,tr:T,o:[v3Trail('#EAF4FC',14)]});v3dEngage({x:u.x,y:u.y},()=>(S.torps||[]).includes(T)?{x:T.tx,y:T.ty}:null,T.dur+2);return}
 if(k==='torpEnd'){const T=d.T,col=d.out==='hit'?V3D.col.friendly:d.out==='wrong'?V3D.col.hostile:V3D.col.unfriendly;if(!near({x:T.tx,y:T.ty},600))return;v3Lab(T.tx,T.ty,t('v3d.fx.t.'+d.out,{a:T.pid}),col,6);{const pt={x:T.tx,y:T.ty},F=V3D.frame;if(F&&!F.cancel)v3dEngage(F.a,()=>pt,3)}if(lite)return;if(d.out==='hit'||d.out==='wrong'){v3Fx({k:'col',x:T.tx,y:T.ty,T:2.2,col:'#EAF4FC',o:[new THREE.LineSegments(V3D.G.col,v3Line('#EAF4FC',.8))]});v3Wave(T.tx,T.ty,'#EAF4FC',14,2.4)}else v3Wave(T.tx,T.ty,'#8FA3BC',5,1.2);return}
 if(k==='ping'){if(near(d.u,500)&&!lite)v3Fx({k:'ping',x:d.u.x,y:d.u.y,r:d.r,T:2.6,col:V3D.col.unfriendly,dip:d.u.type==='helo'?d.u:null,o:[]});return}
 if(k==='bping'){if(near(d.b,300)&&!lite)v3Fx({k:'ping',x:d.b.x,y:d.b.y,r:d.b.r||40,T:1.6,col:V3D.col.unfriendly,soft:1,o:[]})}s3dFx(k,d)}
function v3FxUpd(sc){const G=V3D.G,hT=V3D.alt.trk*sc,cur=V3D.fxs;V3D.fxs=[];/* un effet peut en créer d'autres (éclat, marque) pendant ce parcours */const keep=cur.filter(f=>{const p=(S.t-f.t0)/f.T,done=p>=(f.k==='sam'&&!f.ok?1.35:1)||p<0;let lx=f.x,ly=f.y,lh=2;
  if(f.k==='burst'){const o=f.o[0];o.position.set(f.x,f.h,f.y);o.scale.setScalar(sc*(4+26*p));o.rotation.y=p*2;o.material=v3Line(f.col,Math.max(0,.9*(1-p)))}
  else if(f.k==='wave'){for(let i=0;i<2;i++){const q=clamp(p*1.25-i*.25);if(q>0&&q<1)v3Ring(f.x,f.y,sc*4+f.r*q*(1+i*.3),f.col,.7*(1-q),0,.08)}}
  else if(f.k==='col'){const o=f.o[0],q=Math.sin(Math.min(1,p)*Math.PI);o.position.set(f.x,sc*26*q,f.y);o.scale.set(sc*14,sc*52*q+.01,sc*14);o.material=v3Line(f.col,.25+.6*q)}
  else if(f.k==='ping'){const q=clamp(p);v3Ring(f.x,f.y,Math.max(.5,f.r*q),f.col,(f.soft?.35:.8)*(1-q*q),0,.1);if(!f.soft&&q>.25)v3Ring(f.x,f.y,Math.max(.5,f.r*(q-.25)),f.col,.4*(1-q),0,.1);if(f.dip&&f.dip.x!==undefined)v3Seg(f.dip.x,V3D.alt.helo*sc,f.dip.y,f.dip.x,-2*sc,f.dip.y,'#EAF4FC',.8)}
  else if(f.k==='sam'){const T=f.T,tt=Math.min(p,1),gx=f.real&&S.mis.includes(f.real)?f.real.x:f.gx+f.dx*T*tt,gy=f.real&&S.mis.includes(f.real)?f.real.y:f.gy+f.dy*T*tt,up=clamp(p/.22),q=clamp((p-.12)/.88),e=q*q*(3-2*q),miss=f.ok?0:6*sc;
   let x=f.u.x+(gx-f.u.x)*e,y=f.u.y+(gy-f.u.y)*e,h=hT*(up*.9+.5*Math.sin(Math.PI*q)*(1-e))+hT*e*(f.ok?1:1.5)+(1-e)*up*hT*.4;if(p>1){const o=(p-1)*T*V3D.fx*.6;x+=(gx-f.u.x)/Math.max(1,Math.hypot(gx-f.u.x,gy-f.u.y))*o;y+=(gy-f.u.y)/Math.max(1,Math.hypot(gx-f.u.x,gy-f.u.y))*o;h+=miss+o*.3}
   v3TrailAdd(f.o[0],x,h,y);{const hd=f.o[1],px=f.lx===undefined?f.u.x:f.lx,py=f.ly===undefined?f.u.y:f.ly;hd.position.set(x,h,y);hd.scale.setScalar(sc*20);if(Math.hypot(x-px,y-py)>1e-4)hd.rotation.y=-Math.atan2(y-py,x-px);hd.visible=p<(f.ok?1:1.35);f.lx=x;f.ly=y}if(f.gh){f.gh.g.position.set(gx,hT,gy);f.gh.g.rotation.y=-Math.atan2(f.dy,f.dx);f.gh.g.scale.setScalar(sc*26)}lx=gx;ly=gy;lh=hT;
   if(p>=1&&!f.end){f.end=1;if(f.ok){v3Burst(gx,hT,gy,V3D.col.friendly,.9);s3dX(gx,gy,hT,f.n);if(f.gh)f.gh.g.visible=false}v3Lab(gx,gy,t(f.ok?'v3d.fx.int':'v3d.fx.miss',{a:f.n}),f.ok?V3D.col.friendly:V3D.col.unfriendly)}}
  else if(f.k==='gun'){const gx=f.real&&S.mis.includes(f.real)?f.real.x:f.gx+f.dx*f.T*Math.min(p,1),gy=f.real&&S.mis.includes(f.real)?f.real.y:f.gy+f.dy*f.T*Math.min(p,1),h0=3*sc,h1=(f.real||f.gh?hT:V3D.alt.dr*sc);
   if(p<.8)for(let i=0;i<12;i++){const q=(p*5+i/12)%1,a=Math.max(0,q-.12),w=(Math.random()-.5)*2*sc;v3Seg(f.u.x+(gx-f.u.x)*a,h0+(h1-h0)*a,f.u.y+(gy-f.u.y)*a+w,f.u.x+(gx-f.u.x)*q,h0+(h1-h0)*q,f.u.y+(gy-f.u.y)*q+w,'#FFE9A8',.9)}
   if(p<.8&&Math.random()<.6)v3Ring(f.u.x,f.u.y,sc*(3+Math.random()*3),'#FFE9A8',.5,0,h0);if(f.gh){f.gh.g.position.set(gx,h1,gy);f.gh.g.rotation.y=-Math.atan2(f.dy,f.dx);f.gh.g.scale.setScalar(sc*22);f.gh.g.visible=p<.8}
   if(p>=.8&&!f.end){f.end=1;if(f.ok){v3Burst(gx,h1,gy,V3D.col.friendly,.7);s3dX(gx,gy,h1,f.n);v3Wave(gx,gy,'#EAF4FC',5,1.1)}v3Lab(gx,gy,t(f.ok?'v3d.fx.int':'v3d.fx.miss',{a:f.n}),f.ok?V3D.col.friendly:V3D.col.unfriendly)}f.aim=[gx,gy]}
  else if(f.k==='tl'){const q=clamp(p),T=f.tr,ex=(S.torps||[]).includes(T)?T.x:f.ax,ey=(S.torps||[]).includes(T)?T.y:f.ay,h0=f.air?V3D.alt.helo*sc:5*sc,x=f.x0+(ex-f.x0)*q,y=f.y0+(ey-f.y0)*q,h=f.air?h0*(1-q*q):h0*(1-q)+Math.sin(q*Math.PI)*6*sc;v3TrailAdd(f.o[0],x,h,y);if(q>=1&&!f.end){f.end=1;v3Wave(x,y,'#EAF4FC',4,.9)}}
  if(f.lab&&!done){const s=v3dProj(lx,ly,lh);if(s&&s[2])v3Txt('fx'+f.t0+f.k+f.lab,'vx',s[0],s[1]-18,f.lab,f.col)}
  if(done){(f.o||[]).forEach(o=>{G.sc.remove(o);if(o.geometry&&o.userData.own)o.geometry.dispose()});if(f.gh)v3Free(f.gh);return false}return true});V3D.fxs=keep.concat(V3D.fxs)}
/* lignes d'engagement de la carte 2D (liste d'affichage, hors de l'état du jeu) */
function engLines(){if(!S||ENGL.S!==S)return[];const L=[];for(let i=ENGL.length-1;i>=0;i--){const q=ENGL[i],b=q.b();if(!b||S.t>q.until||q.a.x===undefined){ENGL.splice(i,1);continue}L.push({x0:q.a.x,y0:q.a.y,x1:b.x,y1:b.y,c:q.c,a:.55})}return L}
function engAdd(a,b,T,c){if(ENGL.S!==S){ENGL.length=0;ENGL.S=S}if(ENGL.length>24)ENGL.shift();ENGL.push({a,b,until:S.t+T,c})}
/* fxEv est défini dans le noyau de Fogline-engine : il distribue les événements au son, à la carte et à la vue. */
/* ----- rendu d'une image ----- */
function v3dHide(){const c=$('v3d');if(c&&!c.hidden){c.hidden=true;$('v3dl').hidden=true;$('v3dfx').hidden=true;cv.style.opacity='';const z=$('fzl');if(z)z.style.opacity='';$('basemap').style.visibility='';if(V3D.fxs.length)v3dClearFx();V3D.hits.length=0;s3dHide()}}
function v3dFrame(){const k=V3D.k;if(k<=0||HOME||!S||!v3dInit()){v3dHide();return}
 const G=V3D.G,v=vc(),t0=performance.now(),cvs=$('v3d'),L=$('v3dl'),rm=reduced(),n=++V3D.n;
 if(cvs.hidden){cvs.hidden=false;L.hidden=false}$('v3dfx').hidden=rm||k<1;cvs.style.opacity=k>=1?'':k.toFixed(3);cv.style.opacity=k>=1?'':(1-k).toFixed(3);{const z=$('fzl');if(z)z.style.opacity=k>=1?'':(1-k).toFixed(3)}L.style.opacity=k>=1?'':k.toFixed(3);$('basemap').style.visibility=k>=1?'hidden':'';
 {const lb=$('fzLvl');if(lb&&k>=1){lb.hidden=false;const fx=fzFactor().toFixed(1).replace('.',LANG==='fr'?',':'.');if(lb.dataset.lv!=='v3d'){lb.dataset.lv='v3d';lb.innerHTML=`<span>${t('v3d.lv')}</span><small>×${fx}</small><small class="zs" hidden></small>`;lb.setAttribute('aria-label',t('v3d.lv.aria'));lb.title=t('v3d.lv.aria')}else{const sm=lb.querySelector('small');if(sm&&sm.textContent!=='×'+fx)sm.textContent='×'+fx}}}
 const pr=qualPR3(s3dPhone());if(G.w!==v.w||G.h!==v.h||G.pr!==pr){G.w=v.w;G.h=v.h;G.pr=pr;G.rnd.setPixelRatio(pr);G.rnd.setSize(v.w,v.h,false)}
 /* caméra */
 const zE=Math.max(cam.z*V3D.fz,Math.min(cam.z,minZ()*V3D.in)),cm=G.cm,fov=32*Math.PI/180,d=v.h/(2*zE*Math.tan(fov/2)),tilt=V3D.tilt,az=v3dAz(),tx=cam.x+V3D.shx,ty=cam.y+V3D.shy,sc=1/zE;V3D.sc=sc;
 const fmax=Math.max(V3D.in*1.5,ZMAX/minZ()),lp=window.fogWatch?WatchView.lengthPx(zE,v):clamp(FZLEN*zE,24,120)/* même longueur en unités de carte que sur la carte 2D */,tn=clamp(tilt/V3D.tiltMax),aS=sc*(.25+.75*tn),A=V3D.anchor;
 let th=0;if(V3D.on&&A&&UT[A.type]&&UT[A.type].air&&!UT[A.type].land)th=(V3D.alt[A.type]||0)*aS*v3Air(A)*.8;G.th=(G.th||0)+(th-(G.th||0))*Math.min(1,V3D.dtR*4);
 cm.aspect=v.w/v.h;cm.near=Math.max(.5,d*.04);cm.far=d*9+400;s3dCamSet(cm,v,zE);cm.setViewOffset(v.w,v.h,v.w/2-v.cx,v.h/2-v.cy,v.w,v.h);cm.rotation.set(-(Math.PI/2-tilt),az,0,'YXZ');cm.position.set(0,0,d).applyQuaternion(cm.quaternion);cm.position.x+=tx;cm.position.y+=G.th;cm.position.z+=ty;
 if(G.rel&&G.rel.D){const g=Math.max(0,altAt(G.rel.D,cm.position.x,cm.position.z))*RZ*V3D.vs+1.5;if(cm.position.y<g)cm.position.y=g}cm.updateMatrixWorld();cm.updateProjectionMatrix();
 G.ut.value=rm?0:performance.now()/1000;G.pi={};
 /* décor */
 v3Relief();const sm=G.sea.material.uniforms,R=d*6+200;G.sea.position.set(tx,0,ty);G.sea.scale.set(R*2,R*2,1);sm.g.value=zE>28?1:zE>9?5:10;sm.ctr.value.set(tx,ty);sm.rad.value=R*.8;
 /* objets : mêmes éléments et même connaissance que la carte */
 const its=window.fogWatch?WatchView.items():fzItems('detail'),seen=new Set(),Rm=Math.max(70,d*1.5),sel=S.sel;V3D.hits.length=0;
 for(const it of its){const o=it.o,mk=v3dModel(it),col=V3D.col[it.c.affiliation]||V3D.col.unknown,dd=Math.hypot(it.x-tx,it.y-ty);
  if(!mk){/* écho sous-marin : repère de l'estimation, jamais de coque */const s=v3dProj(it.x,it.y,0);if(s&&s[2]){v3Txt('L'+it.kd+o.id,'vl',s[0],s[1]-16,it.lab,col);V3D.hits.push({o,sx:s[0],sy:s[1],r:24})}continue}
  if(dd>Rm){const s=v3dProj(it.x,it.y,0);if(s&&s[2]&&s[0]>-20&&s[0]<v.w+20&&s[1]>-20&&s[1]<v.h+20){const e=v3El('M'+it.kd+o.id,'vm'+(it.kd==='u'?' u':''));e.e.style.transform=`translate(${s[0].toFixed(1)}px,${s[1].toFixed(1)}px) rotate(45deg)`;if(e.c!==col){e.c=col;e.e.style.color=col}V3D.hits.push({o,sx:s[0],sy:s[1],r:16})}continue}
  const dmg=it.kd==='u'&&o.hp!==undefined&&o.hp<=50,key=(window.fogWatch?'view:':'')+mk+'|'+(dmg?V3D.col.unfriendly:col)+'|'+(it.dim?1:0);let r=V3D.objs.get(o);if(!r||r.key!==key){if(r)v3Free(r);r=v3Obj(mk,dmg?V3D.col.unfriendly:col,it.dim,window.fogWatch);r.key=key;r.hd=o.hd!==undefined?o.hd:(r&&r.hd)||0;G.sc.add(r.g);if(r.stem)G.sc.add(r.stem);V3D.objs.set(o,r)}seen.add(o);
  /* cap : celui du moteur s'il existe, sinon celui du déplacement affiché */
  let hd=r.hd;if(o.hd!==undefined&&(o.sp===undefined||o.sp>.05))hd=o.hd;else if(r.px!==undefined){const mx=it.x-r.px,my=it.y-r.py;if(mx*mx+my*my>1e-5)hd=Math.atan2(my,mx)}const mv=r.px!==undefined?Math.hypot(it.x-r.px,it.y-r.py):0;r.px=it.x;r.py=it.y;let da=hd-r.hd;da=Math.atan2(Math.sin(da),Math.cos(da));r.hd+=da*(rm?1:Math.min(1,V3D.dtR*6));
  const rel=mk==='pin'?1:(it.kd==='u'?(FZUL[o.type]||.9):it.kd==='s'?.88:.95),len=mk==='pin'?34*sc:Math.max(20,lp*rel)*sc,air=r.air&&it.kd==='u',h=air?(V3D.alt[o.type]||90)*aS*v3Air(o):0;
  r.g.position.set(it.x,h,it.y);r.g.rotation.y=mk==='pin'?az:-r.hd;r.g.scale.set(len,len*(air||mk==='pin'?1:1.45),len);if(r.stem){r.stem.visible=!(window.fogWatch&&Watch.cine)&&h>len*.05;r.stem.position.set(it.x,h,it.y);r.stem.scale.set(1,h,1)}
  if(mk==='helo'&&h>0&&h<len*3&&((o.hold||0)>S.t||(o.sp!==undefined&&o.sp<1.5))&&!rm)v3Ring(it.x,it.y,len*(.8+.12*Math.sin(performance.now()/90)),'#EAF4FC',.25);/* souffle du rotor sur l'eau, en stationnaire */
  if(r.wk){const sp=o.sp!==undefined?o.sp:mv/Math.max(1e-3,STEP);r.wk.visible=sp>.4&&!r.sub;if(r.wk.visible)r.wk.scale.set(clamp(sp/9,.35,1.2),1,1)}
  const run=S.running&&!rm&&!pzHeld(),tm=performance.now()/1000;r.mv.forEach(m=>{if(m.k==='rot'||m.k==='prop'){if(run&&(!air||h>0||o.type!=='helo'))m.h.rotation[m.ax]=tm*(m.k==='rot'?19:31)}else if(m.k==='rad'){if(run&&o.active!==false&&it.kd==='u')m.h.rotation.y=tm*1.6}else if(m.k==='tur'){const fx=V3D.fxs.find(q=>q.uo===o&&q.aim);m.h.rotation.y=fx?-(Math.atan2(fx.aim[1]-it.y,fx.aim[0]-it.x)-r.hd):0}});
  const s=v3dProj(it.x,it.y,h);if(s&&s[2]){const px=len*zE,on=sel===o;V3D.hits.push({o,sx:s[0],sy:s[1],r:Math.max(22,px*.55)});v3Txt('L'+it.kd+o.id,'vl',s[0],s[1]-px*.5-16,it.lab,col);
   if(on){const w=Math.max(44,px*1.25),e=v3El('K','vk');e.e.style.width=e.e.style.height=w.toFixed(0)+'px';e.e.style.transform=`translate(${(s[0]-w/2).toFixed(1)}px,${(s[1]-w/2).toFixed(1)}px)`;const cap=((Math.round(r.hd*180/Math.PI)+90)%360+360)%360;v3Txt('KT','vl',s[0],s[1]+w/2+14,it.kd==='u'?t('v3d.k',{a:o.id,b:String(cap).padStart(3,'0'),c:t(dmg?'v3d.st.dmg':'v3d.st.ok',{a:Math.max(0,Math.round(o.hp===undefined?100:o.hp))})}):t('v3d.k2',{a:it.lab,b:String(cap).padStart(3,'0')}),'#EAF4FC')}}}
 V3D.objs.forEach((r,o)=>{if(!seen.has(o)){v3Free(r);V3D.objs.delete(o)}});
 /* portées, à plat sur l'eau, lues par la même fonction que la carte */
 const raid=S.crises.some(c=>!c.closed&&(c.type==='raid'||c.type==='salvo'||c.type==='swarm'))||S.mis.some(m=>m.side==='r'),RL=[],OFF=[];
 if(!window.fogWatch&&A&&UT[A.type]&&S.units.includes(A)){const vz=A===S.sel&&umCtl(A);uRanges(A).forEach(q=>{if(q.tac||(q.raid&&!raid))return;if(vz&&q.k==='sen'&&!DISP.vision)return;if(vz&&(q.k==='son'||q.k==='act'||q.k==='id')&&!DISP.det)return;if(vz&&q.k==='sen')v3Ring(A.x,A.y,q.r,VIS.line,.95,0);else v3Ring(A.x,A.y,q.r,q.c,q.k==='sen'?.5:.8,q.dash);RL.push([A,q])})}
 if(!window.fogWatch&&LAY.sensor)S.units.forEach(u=>{if(u!==A&&u.x!==undefined&&Math.hypot(u.x-tx,u.y-ty)<Rm*2){const rr=rngOf(u,'sen');if(rr)v3Ring(u.x,u.y,rr,'#56D4FF',.22)}});
 if(!window.fogWatch)S.ships.forEach(s=>{if(s.visible&&s.hact&&!s.stopped&&!s.gone){v3Ring(s.x,s.y,thrR(s),V3D.col.hostile,.45,1);RL.push([s,{k:'thr',r:thrR(s),c:V3D.col.hostile}])}});
 RL.forEach(([o,q],i)=>{let b=null,bd=1e9;for(let j=0;j<40;j++){const a=j/40*Math.PI*2,s=v3dProj(o.x+Math.cos(a)*q.r,o.y+Math.sin(a)*q.r,0);if(!s||!s[2]||s[0]<v.cx-v.w*.3||s[0]>v.w-70||s[1]<46||s[1]>v.h-60)continue;const e=Math.hypot(s[0]-v.cx,s[1]-v.h*.3)+((j*7+i*13)%5);if(e<bd){bd=e;b=s}}const tx3=t('v3d.r.'+(q.k==='sen'&&q.sil?'sil':q.k))+' · '+t('v.mi',{a:mi(q.r)});if(b)v3Txt('R'+i,'vr',b[0],b[1],tx3,q.c);else if(o===A)OFF.push(tx3)});
 /* zones de crise et estimation d'un contact sous-marin : jamais sa position vraie */
 for(const c of S.crises){if(c.closed||c.silent||!c.zone||hid(c)||window.fogWatch&&(c.type!=='sub'||!Watch.layer.prob||Watch.cine))continue;const z=c.zone;if(Math.hypot(z.x-tx,z.y-ty)>z.r+Rm*2.5)continue;
  if(c.type==='sub'&&c.dt){v3Ring(z.x,z.y,z.r,V3D.col.unfriendly,.55,1);v3Ring(z.x,z.y,DT.fr,V3D.col.unfriendly,.9,1,.09);v3Seg(z.x-2,.09,z.y,z.x+2,.09,z.y,V3D.col.unfriendly,.9);v3Seg(z.x,.09,z.y-2,z.x,.09,z.y+2,V3D.col.unfriendly,.9);v3Cloud(c)}else v3Ring(z.x,z.y,z.r,'#FF8080',.5,1)}
 G.dt.forEach((q,c)=>{if(q.u!==n){G.sc.remove(q.m);q.m.geometry.dispose();q.tx.dispose();q.m.material.dispose();G.dt.delete(c)}});
 if(!window.fogWatch)S.signals.forEach(z=>{if(z.lock||Math.hypot(z.x-tx,z.y-ty)>z.r+Rm*2.5)return;v3Ring(z.x,z.y,z.r,'#FFC14D',.5,1);if(!S.tuto)brgLines(z).forEach(b=>v3Seg(b.u.x,.1,b.u.y,b.u.x+Math.cos(b.a)*400,.1,b.u.y+Math.sin(b.a)*400,'#FFD78A',S.sel===z?.8:.4))});
 if(!window.fogWatch&&S.excl)v3Ring(S.excl.x,S.excl.y,S.excl.r||75,'#B79CFF',.6,1);
 /* bouées, projectiles connus du joueur, torpilles */
 if(!window.fogWatch||Watch.layer.sensors&&!Watch.cine)S.buoys.forEach(b=>{if(Math.hypot(b.x-tx,b.y-ty)>Rm*2)return;v3Ring(b.x,b.y,b.r,b.act?V3D.col.unfriendly:'#7CF2C2',.35);v3Seg(b.x,0,b.y,b.x,10*sc,b.y,b.act?V3D.col.unfriendly:'#7CF2C2',.9)});
 const hT=V3D.alt.trk*aS,dart=(key,x,y,hd,h,col,size,lab)=>{const o=v3Pool('d'+col+key,()=>v3Obj(key,col).g);o.position.set(x,h,y);o.rotation.y=-hd;o.scale.setScalar(size*sc);if(h>size*sc*.2)v3Seg(x,h,y,x,0,y,col,.35);const s=v3dProj(x,y,h);if(lab&&s&&s[2])v3Txt('P'+lab,'vr',s[0],s[1]-14,lab,col)};
 S.mis.forEach(m=>{if(Math.hypot(m.x-tx,m.y-ty)>Rm*3)return;const tg=m.tg,hd=tg&&tg.x!==undefined?Math.atan2(tg.y-m.y,tg.x-m.x):0;dart('trk',m.x,m.y,hd,hT,m.side==='r'?TRKC.hostile:TRKC.own,26,m.n?String(m.n):'');if(m.side==='r'&&pkPen()>0)v3Ring(m.x,m.y,16*sc,TRKC.hostile,.7,1,hT);/* piste incertaine : même pénalité que sur la carte, arc tireté */if(tg&&tg.x!==undefined&&m.side!=='r')v3Seg(m.x,hT,m.y,tg.x,0,tg.y,TRKC.own,.25)});
 S.crises.forEach(c=>{if(c.closed||!c.tracks||(c.type!=='swarm'&&c.type!=='salvo'))return;c.tracks.forEach((q,i)=>{if(!q.det||Math.hypot(q.x-tx,q.y-ty)>Rm*3)return;const hd=c.prot&&c.prot.x!==undefined?Math.atan2(c.prot.y-q.y,c.prot.x-q.x):0;dart(c.salvo?'trk':'dr',q.x,q.y,hd,(c.salvo?V3D.alt.trk:V3D.alt.dr)*aS,!q.lab?TRKC.unknown:q.lab==='host'||c.salvo?TRKC.hostile:TRKC.neutral,c.salvo?26:20,q.n?String(q.n):'')})});
 (S.torps||[]).forEach(T=>{v3Ring(T.tx,T.ty,DT.fr,TRKC.own,.8,1,.1);dart('torp',T.x,T.y,Math.atan2(T.ty-T.y0,T.tx-T.x0),-3*sc,TRKC.own,22,'');v3Seg(T.x0,.05,T.y0,T.x,.05,T.y,'#EAF4FC',.4);const s=v3dProj(T.tx,T.ty,0);if(s&&s[2])v3Txt('T'+T.pid,'vr',s[0],s[1]+16,t('v3d.fx.t.run',{a:T.pid,b:Math.max(0,Math.ceil(T.end-S.t))}),TRKC.own)});
 (S.trkFx||[]).forEach((f,i)=>{if(f.st==='fly'||Math.hypot(f.x-tx,f.y-ty)>Rm*3)return;const s=v3dProj(f.x,f.y,0);v3Ring(f.x,f.y,3*sc+1,f.st==='int'?V3D.col.friendly:f.st==='arr'?TRKC.hostile:'#8FA3BC',.8,f.st==='lost'?1:0,.07);if(s&&s[2])v3Txt('F'+f.n+f.st+i,'vx',s[0],s[1]+14,t('v3d.fx.'+f.st,{a:f.n||''}),f.st==='int'?V3D.col.friendly:f.st==='arr'?TRKC.hostile:'#B7C8D6')});
 engLines().forEach(q=>v3Seg(q.x0,.12,q.y0,q.x1,.12,q.y1,q.c,.3));
 if(!window.fogWatch)s3dLayers({A,tx,ty,sc,aS,raid,Rm,its});v3FxUpd(sc);
 /* cible d'un engagement restée hors cadre : repère en bord d'écran */
 {const F=V3D.frame,B=F&&!F.cancel&&F.b();if(B){const s=v3dProj(B.x,B.y,0),m=40;if(s&&(!s[2]||s[0]<m||s[0]>v.w-m||s[1]<m||s[1]>v.h-m)){let dx=s[0]-v.cx,dy=s[1]-v.cy;if(!s[2]){dx=-dx;dy=-dy}const kx=dx?((dx>0?v.w-m-v.cx:m+16-v.cx)/dx):1e9,ky=dy?((dy>0?v.h-m-v.cy:m+30-v.cy)/dy):1e9,kk=Math.min(Math.abs(kx),Math.abs(ky)),e=v3Txt('E','ve',v.cx+dx*kk,v.cy+dy*kk,'➤ '+t('v3d.edge',{a:mi(dist(F.a,B))}),V3D.col.unfriendly);e.e.dataset.edge='1'}}}
 /* pools : ce qui n'a pas servi dans cette image est masqué */
 for(const k in G.pool){const P=G.pool[k];for(let i=G.pi[k]||0;i<P.length;i++)P[i].visible=false}
 {const e=v3El('TAG','');if(!e.e.id){e.e.id='v3dTag'}const tx2=`<b>${t('v3d.tag')}</b> · ${t('v3d.tag.d')}`+s3dTag()+(OFF.length?`<br>${t('v3d.off')} ${OFF.join(' · ')}`:'');/* portées dont l'arc sort de l'écran : rappelées ici */if(e.tx!==tx2){e.tx=tx2;e.e.innerHTML=tx2}}
 V3D.els.forEach((e,k2)=>{if(e.u===n)return;if(n-e.u>400){e.e.remove();V3D.els.delete(k2)}else if(!e.e.hidden)e.e.hidden=true});
 if(window.fogWatch)WatchView.sea(G,tx,ty);G.rnd.render(G.sc,cm);if(k>=1&&!window.fogWatch){s3dMini(its);s3dCtl()}else s3dHide();
 /* fluidité : sous 25 images par seconde pendant 3 s, proposer le retour à la carte, sans bloquer */
 const ms=performance.now()-t0;V3D.ms+=(ms-V3D.ms)*.1;const fps=1/Math.max(.001,V3D.dtR);V3D.fps+=(fps-V3D.fps)*.1;if(V3D.on&&k>=1&&fps<25&&!window.__noV3DSlow)V3D.slowT+=V3D.dtR;else V3D.slowT=Math.max(0,V3D.slowT-V3D.dtR*2);
 if(!window.fogWatch&&V3D.slowT>3&&!V3D.slowAsk&&!V3D.slowOff){V3D.slowAsk=true;const e=document.createElement('div');e.id='v3dSlow';e.setAttribute('role','status');e.innerHTML=`<span>${t('v3d.slow')}</span><button class="btn" data-a="v3d">${t('v3d.slow.b')}</button><button class="btn" data-a="v3dslowx">${t('v3d.slow.x')}</button>`;$('mapw').appendChild(e)}}
/* altitude d'affichage d'un aéronef : décollage, vol, retour ; sans effet sur les règles */
function v3Air(o){if(o.type==='helo'){let k=1;if(o.born!==undefined)k=clamp((S.t-o.born-(o.dep>o.born?o.dep-o.born-2:0))/3);if((o.rtb||o.recT)&&o.base){k=Math.min(k,clamp(dist(o,o.base)/8))}return Math.max(.04,k)}return usable(o)?1:.12}
/* nuage de probabilité d'un contact sous-marin : même grille et mêmes cases que la carte */
function v3Cloud(c){const G=V3D.G,D=c.dt,n=D.n;let q=G.dt.get(c);if(!q){const data=new Uint8Array(n*n*4),tx=new THREE.DataTexture(data,n,n,THREE.RGBAFormat);tx.magFilter=tx.minFilter=THREE.NearestFilter;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,1,0,0,0,0,1,1,0,1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,2,1,1,2,3]);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.frustumCulled=false;G.sc.add(m);G.dt.set(c,q={m,tx,data,at:-9})}
 q.u=V3D.n;q.m.position.set(D.x0,.05,D.y0);q.m.scale.set(n*D.g,1,n*D.g);if(S.t-q.at>.5||S.t<q.at){q.at=S.t;const N=n*n,mx=D.max||1e-6,d=q.data;d.fill(0);for(const k of D.reg){const v=(D.p[k]+D.p[k+N])/mx,i=k*4;d[i]=245;d[i+1]=191;d[i+2]=84;d[i+3]=Math.round(255*(.08+.3*Math.min(1,v)))}q.tx.needsUpdate=true}}
function v3dState(){const G=V3D.G;return{rings:G?['r0','r1'].flatMap(k=>(G.pool[k]||[]).filter(o=>o.visible).map(o=>[+o.position.x.toFixed(2),+o.position.z.toFixed(2),+o.scale.x.toFixed(2)])):[],darts:G?Object.keys(G.pool).filter(k=>k[0]==='d').reduce((n,k)=>n+G.pool[k].filter(o=>o.visible).length,0):0,clouds:G?G.dt.size:0,rel:!!(G&&G.rel&&G.rel.M),on:V3D.on,k:V3D.k,tilt:V3D.tilt,az:V3D.az,anchor:V3D.anchor?V3D.anchor.id:null,fz:V3D.fz,frame:!!V3D.frame&&!V3D.frame.cancel,fx:V3D.fxs.map(f=>f.k),objs:[...V3D.objs].map(([o,r])=>({id:o.id,k:r.k,key:r.key})),hits:V3D.hits.map(h=>({id:h.o.id,sx:h.sx,sy:h.sy,r:h.r})),ms:V3D.ms,fps:V3D.fps,was:V3D.was,els:[...V3D.els].filter(([k,e])=>!e.e.hidden).map(([k,e])=>[k,e.tx])}}
Object.assign(I18N.fr,{'lay.v3d':'Vue rapprochée 3D','v3d.btn':'Vue rapprochée 3D de l’unité sélectionnée','v3d.btn.off':'Revenir à la carte','v3d.tag':'Vue rapprochée','v3d.off':'Hors cadre :','v3d.lv':'3D','v3d.lv.aria':'Vue rapprochée 3D : ouvrir la légende','v3d.tag.d':'modèles hors échelle · distances exactes','v3d.noclick':'Revenez à la carte pour désigner un point.','v3d.none':'Sélectionnez une unité navale ou aérienne pour la vue rapprochée.','v3d.slow':'Affichage lent dans la vue rapprochée.','v3d.slow.b':'Revenir à la carte','v3d.slow.x':'Continuer',
 'v3d.leg':'Vue rapprochée 3D : au-delà du zoom détaillé, l’unité navale ou aérienne sélectionnée apparaît en modèle. Les modèles ne sont pas à l’échelle (un navire à l’échelle serait invisible) ; les distances et les portées restent exactes. Dans cette vue, le temps passe à ×¼ : les boutons de vitesse l’accélèrent. Les ordres se donnent depuis les panneaux.',
 'v3d.r.sen':'Capteur','v3d.r.sil':'Capteur, silence radar','v3d.r.son':'Écoute','v3d.r.act':'Sonar actif','v3d.r.fire':'Portée de tir','v3d.r.icp':'Interception','v3d.r.thr':'Menace','v3d.fx.int':'Piste {a} interceptée','v3d.fx.miss':'Piste {a} manquée','v3d.fx.arr':'Piste {a} arrivée','v3d.fx.lost':'Piste {a} perdue',
 'v3d.fx.t.hit':'{a} : contact neutralisé','v3d.fx.t.miss':'{a} : manquée, contact perdu','v3d.fx.t.none':'{a} : rien dans la zone','v3d.fx.t.wrong':'{a} : tir à tort','v3d.fx.t.run':'{a} · {b} s','v3d.edge':'cible à {a} milles','v3d.k':'{a} · cap {b}° · {c}','v3d.k2':'{a} · cap {b}°','v3d.st.ok':'état {a} %','v3d.st.dmg':'avarie, état {a} %',
 'spd.eff':'temps ×{a}','spd.eff.t':'Vitesse réellement appliquée, ralenti au zoom compris','l.x14':'Crise à échéance : vitesse ramenée à ×¼.'});
Object.assign(I18N.en,{'lay.v3d':'Close 3D view','v3d.btn':'Close 3D view of the selected unit','v3d.btn.off':'Back to the map','v3d.tag':'Close view','v3d.off':'Off screen:','v3d.lv':'3D','v3d.lv.aria':'Close 3D view: open the legend','v3d.tag.d':'models not to scale · distances exact','v3d.noclick':'Go back to the map to designate a point.','v3d.none':'Select a naval or air unit for the close view.','v3d.slow':'The close view is running slowly.','v3d.slow.b':'Back to the map','v3d.slow.x':'Keep going',
 'v3d.leg':'Close 3D view: beyond the detailed zoom, the selected naval or air unit appears as a model. Models are not to scale (a ship to scale would be invisible); distances and ranges stay exact. In this view, time runs at ×¼: the speed buttons accelerate it. Orders are given from the panels.',
 'v3d.r.sen':'Sensor','v3d.r.sil':'Sensor, radar silent','v3d.r.son':'Listening','v3d.r.act':'Active sonar','v3d.r.fire':'Weapon range','v3d.r.icp':'Interception','v3d.r.thr':'Threat','v3d.fx.int':'Track {a} intercepted','v3d.fx.miss':'Track {a} missed','v3d.fx.arr':'Track {a} hit','v3d.fx.lost':'Track {a} lost',
 'v3d.fx.t.hit':'{a}: contact neutralised','v3d.fx.t.miss':'{a}: missed, contact lost','v3d.fx.t.none':'{a}: nothing in the area','v3d.fx.t.wrong':'{a}: wrong target','v3d.fx.t.run':'{a} · {b} s','v3d.edge':'target at {a} miles','v3d.k':'{a} · heading {b}° · {c}','v3d.k2':'{a} · heading {b}°','v3d.st.ok':'state {a} %','v3d.st.dmg':'damaged, state {a} %',
 'spd.eff':'time ×{a}','spd.eff.t':'Speed actually applied, zoom slow-down included','l.x14':'Timed crisis: speed back to ×¼.'});

/* ========== Fogline-engine · mode semi-3D (ancien semi3d.js) ========== */
/* ---------- v57 : mode semi-3D (module semi3d.js) ----------
   Module d'affichage posé sur la vue rapprochée v56 (vue3d.js), inséré par build.py au marqueur S3DJS, dans la même portée que le jeu.
   Il reprend la démonstration « engagements en vue rapprochée » : caméra orthographique inclinée, entrée et sortie avec hystérésis,
   désignation à la souris ou au doigt sur la mer, surfaces radar et bandes d'interception, faisceaux qui suivent les pistes,
   croix jaunes aux interceptions, chute des bouées et câbles des capteurs, sonar trempé, mini-carte, commandes de caméra, 3D sur téléphone.
   Règles : il ne lit jamais truth, ne change aucun état du jeu, ne tire aucun nombre par R(). Les ordres donnés dans la vue passent
   par mapClick et ctxShow, exactement comme sur la carte. Les portées viennent de uRanges et RNG, les pistes de S.mis et c.tracks
   (pistes détectées seulement), les issues de S.trkFx et des effets v56 que le moteur a déjà décidés. */
var S3D={ortho:true,mob:true,gold:'#FFD400',xs:new Map(),splash:new Set(),land:null,landTh:null,miniT:0,ctl:null,mini:null,lostMsg:false,
 drop:2.4,/* chute d'une bouée, en secondes simulées */dipD:60,/* immersion d'affichage du sonar trempé, en m */beams:12};
try{if(localStorage.getItem('seuil.s3dm')==='0')S3D.mob=false}catch(_){}
V3D.out=4.8;/* hystérésis : entrée au facteur 6 (V3D.in), sortie sous 4,8 */V3D.tiltMax=.9;
const s3dPhone=()=>window.innerWidth<=980;
/* caméra : orthographique, l'échelle est la même partout à l'écran ; l'inclinaison reste bornée (V3D.tiltMax) */
function s3dMkCam(){return S3D.ortho?new THREE.OrthographicCamera(-1,1,1,-1,1,5000):new THREE.PerspectiveCamera(32,16/9,1,5000)}
function s3dCamSet(cm,v,zE){if(!cm.isOrthographicCamera)return;cm.left=-v.w/2;cm.right=v.w/2;cm.top=v.h/2;cm.bottom=-v.h/2;cm.zoom=zE}
/* point de la mer sous un point de l'écran : même repère que la carte (x, y du jeu) */
function s3dW(sx,sy){const G=V3D.G;if(!G||!G.w)return null;const a=new THREE.Vector3(sx/G.w*2-1,1-sy/G.h*2,-1).unproject(G.cm),b=new THREE.Vector3(sx/G.w*2-1,1-sy/G.h*2,1).unproject(G.cm),dy=b.y-a.y;if(Math.abs(dy)<1e-6)return null;const k=-a.y/dy;if(k<0)return null;return[clamp(a.x+(b.x-a.x)*k,0,W),clamp(a.z+(b.z-a.z)*k,0,H)]}
/* le pointeur dit ce que fera le clic, comme sur la carte */
function s3dCur(sx,sy){if(exclEdit||buoyEdit||patrolEdit)return'place';if(v3dHit(sx,sy))return'pick';const s=S.sel;if(s&&UT[s.type]&&S.units.includes(s)&&!UT[s.type].off){if(!UT[s.type].air&&!UT[s.type].fixed){const p=s3dW(sx,sy);return p&&seaAt(p[0],p[1])?'move':'nogo'}return'move'}return'map'}
/* ----- matériaux propres au module ----- */
const S3DM={};
function s3dLine(col,op,xray){op=Math.round(op*20)/20;const k=col+'|'+op+'|'+(xray?1:0);return S3DM[k]||(S3DM[k]=new THREE.LineBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false,depthTest:!xray}))}
function s3dSeg(x0,h0,y0,x1,h1,y1,col,op,xray){const o=v3Seg(x0,h0,y0,x1,h1,y1,col,op);o.material=s3dLine(col,op,xray);o.renderOrder=xray?3:0;return o}
/* surface : disque ou anneau translucide, liseré lumineux, balayage facultatif */
const S3DSH={vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'precision mediump float;uniform vec3 col;uniform float a;uniform float r0;uniform float sw;uniform float sa;uniform float rim;uniform float fl;varying vec2 vP;void main(){float r=length(vP);if(r>1.||r<r0)discard;float al=(fl>.5?a:a*(.45+.55*r))+rim*a*3.*smoothstep(.93,1.,r)+rim*a*1.5*(1.-smoothstep(r0,r0+.04,r))*step(.001,r0);if(sw>0.){float an=atan(vP.y,vP.x);float d=mod(sa-an,6.2831853);al+=sw*exp(-d*2.4)*(.35+.65*r);}gl_FragColor=vec4(col,min(al,.85));}'};
function s3dSurf(key,x,y,r,col,a,o){o=o||{};const m=v3Pool('S'+key,()=>{const g=new THREE.CircleGeometry(1,120),mt=new THREE.ShaderMaterial({uniforms:{col:{value:new THREE.Color(col)},a:{value:a},r0:{value:0},sw:{value:0},sa:{value:0},rim:{value:1},fl:{value:0}},vertexShader:S3DSH.vertexShader,fragmentShader:S3DSH.fragmentShader,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),q=new THREE.Mesh(g,mt);q.rotation.x=Math.PI/2;q.renderOrder=1;q.frustumCulled=false;return q});
 const u=m.material.uniforms;u.col.value.set(col);u.a.value=a;u.r0.value=o.r0||0;u.sw.value=o.sw||0;u.sa.value=o.sa||0;u.rim.value=o.rim===undefined?1:o.rim;u.fl.value=o.fl?1:0;m.position.set(x,o.h||.04,y);m.scale.set(r,r,1);return m}
/* faisceau : cône translucide de l'antenne vers la piste, avec son axe */
let S3DB=null;
function s3dBeam(x0,h0,y0,x1,h1,y1,col,w){if(!S3DB)S3DB=new THREE.CylinderGeometry(1,.06,1,12,1,true);const m=v3Pool('Sb',()=>{const q=new THREE.Mesh(S3DB,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));q.frustumCulled=false;q.renderOrder=2;return q});
 m.material.color.set(col);const A=new THREE.Vector3(x0,h0,y0),B=new THREE.Vector3(x1,h1,y1),dv=B.clone().sub(A),L=dv.length();if(L<1e-4){m.visible=false;return}m.position.copy(A).addScaledVector(dv,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dv.multiplyScalar(1/L));m.scale.set(w,L,w);s3dSeg(x0,h0,y0,x1,h1,y1,col,.55)}
/* croix jaune d'interception, posée quand l'animation de l'intercepteur arrive (ou, sans animation, à l'issue du moteur) */
function s3dX(x,y,h,n){if(n===undefined||n===null||n==='')n='x'+S3D.xs.size;S3D.xs.set(String(n),{x,y,h,t0:S.t})}
function s3dCross(x,y,h,s,op){const c=S3D.gold;s3dSeg(x-s,h,y-s,x+s,h,y+s,c,op);s3dSeg(x-s,h,y+s,x+s,h,y-s,c,op);if(h>s*.5){s3dSeg(x,h,y,x,.1,y,c,op*.45);const t2=s*.55;s3dSeg(x-t2,.1,y-t2,x+t2,.1,y+t2,c,op*.6);s3dSeg(x-t2,.1,y+t2,x+t2,.1,y-t2,c,op*.6)}}
/* défenseur qui engagera la piste : même critère que stepCombat (radar actif, réserve de défense, à portée d'interception) ; le plus proche */
function s3dDef(m){const u=trkDef(m);return u&&u.x!==undefined?u:null}
/* pistes adverses connues du joueur : missiles rouges en vol, pistes d'essaim ou de salve détectées */
function s3dHost(){const L=[];S.mis.forEach(m=>{if(m.side==='r')L.push({o:m,k:'trk',n:m.n})});S.crises.forEach(c=>{if(c.closed||!c.tracks||(c.type!=='swarm'&&c.type!=='salvo'))return;c.tracks.forEach(q=>{if(q.det&&q.x!==undefined&&!q.dead&&!q.gone)L.push({o:q,k:c.salvo?'trk':'dr',n:q.n})})});return L}
/* ----- couches de la vue, une fois par image, juste avant les effets v56 ----- */
function s3dLayers(X){const{A,tx,ty,sc,aS,raid,Rm,its}=X,rm=reduced(),hT=V3D.alt.trk*aS,near=(o,r)=>o&&o.x!==undefined&&Math.hypot(o.x-tx,o.y-ty)<r,sa=rm?0:S.t*Math.PI*2/4;
 /* 1. surfaces de l'unité suivie : capteur (balayage si le radar émet), écoute, bande d'interception pendant un raid */
 if(A&&UT[A.type]&&S.units.includes(A)){const Q=uRanges(A),vz=A===S.sel&&umCtl(A);for(const q of Q){if(q.tac)continue;
   if(q.k==='sen'){if(vz&&!DISP.vision)continue;s3dSurf('sen',A.x,A.y,q.r,vz?VIS.line:q.c,vz?VIS.a3:.035,{sw:A.active===false||rm||UT[A.type].off?0:.22,sa,rim:vz?1.6:1,fl:vz})}
   else if(q.k==='son'){if(vz&&!DISP.det)continue;s3dSurf('son',A.x,A.y,q.r,'#75C46B',.03,{h:.03})}
   else if(q.k==='icp'&&raid){s3dSurf('icp',A.x,A.y,q.r,'#F5BF54',.03,{r0:V3D.gun/q.r,h:.05});s3dSurf('gun',A.x,A.y,V3D.gun,S3D.gold,.06,{h:.055});v3Ring(A.x,A.y,V3D.gun,S3D.gold,.7,1,.06);const s=v3dProj(A.x-V3D.gun*1.15,A.y,0);if(s&&s[2])v3Txt('S3Dgun','vr',s[0],s[1],t('s3d.gun')+' · '+t('v.mi',{a:mi(V3D.gun)}),S3D.gold)}}}
 /* autres unités proches : leur bande d'interception pendant un raid, leur capteur si la couche est allumée */
 let ni=0;S.units.forEach(u=>{if(u===A||u.x===undefined||!near(u,Rm*2)||!usable(u))return;if(raid&&u.active!==false&&(u.def||0)>0&&ni<6){s3dSurf('icp'+ni,u.x,u.y,RNG.icp,'#F5BF54',.018,{r0:V3D.gun/RNG.icp,rim:.6,h:.05});ni++}});
 /* 2. faisceaux : chaque piste adverse à portée d'un défenseur est suivie par son radar, à chaque image */
 let nb=0;const H=s3dHost();for(const p of H){const m=p.o;if(!near(m,Rm*3))continue;const h=(p.k==='dr'?V3D.alt.dr:V3D.alt.trk)*aS,D=s3dDef(m);if(D&&nb<S3D.beams){const hm=8*sc;s3dBeam(D.x,hm,D.y,m.x,h,m.y,'#6AD9EF',Math.max(1.2*sc,dist(D,m)*.035));nb++;if(!rm)v3Ring(m.x,m.y,7*sc,S3D.gold,.85,1,h)}}
 /* 3. croix jaunes : issue « interceptée » du moteur ; pendant que l'animation de l'intercepteur vole, la croix attend son arrivée */
 const live=new Set(V3D.fxs.filter(f=>(f.k==='sam'||f.k==='gun')&&f.ok&&!f.end).map(f=>String(f.n)));
 (S.trkFx||[]).forEach(f=>{if(f.st!=='int')return;const k=String(f.n);if(live.has(k)||S3D.xs.has(k))return;S3D.xs.set(k,{x:f.x,y:f.y,h:hT,t0:f.until-TRKFX})});
 S3D.xs.forEach((c,k)=>{const age=S.t-c.t0;if(age>TRKFX||age<0){S3D.xs.delete(k);return}if(!near(c,Rm*3))return;s3dCross(c.x,c.y,c.h,4.5*sc+.6,.95*(1-Math.max(0,age-TRKFX*.6)/(TRKFX*.4)))});
 /* 4. lutte sous-marine : chute des bouées, câble de l'hydrophone, sonar trempé de l'hélicoptère */
 let nd=0;S.buoys.forEach(b=>{if(!near(b,Rm*2))return;const dep=b.dep||S3D.dipD,hd=-(14+Math.min(457,dep)*.25)*aS;
  if(b.bid&&b.t0!==undefined){const age=S.t-b.t0,u=S.units.find(x=>x.id===b.by),ha=(u&&V3D.alt[u.type]||110)*aS,col=b.act?'#F5BF54':'#7CF2C2';
   if(age<S3D.drop&&age>=0){const q=age/S3D.drop,h=ha*(1-q*q),c=26*sc;s3dSeg(b.x,h,b.y,b.x,h+c*1.1,b.y,col,.9);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])s3dSeg(b.x,h+c*1.1,b.y,b.x+dx*c*.8,h+c*1.6,b.y+dy*c*.8,'#EAF4FC',.7);s3dSeg(b.x-c*.8,h+c*1.6,b.y,b.x+c*.8,h+c*1.6,b.y,'#EAF4FC',.5);s3dSeg(b.x,h+c*1.6,b.y-c*.8,b.x,h+c*1.6,b.y+c*.8,'#EAF4FC',.5);return}
   if(!S3D.splash.has(b.bid)){S3D.splash.add(b.bid);if(!rm&&age<S3D.drop+2)v3Wave(b.x,b.y,'#EAF4FC',5,1.1)}
   const k=b.hw?clamp((age-S3D.drop)/Math.max(1,ASW.settle-S3D.drop)):1,z=hd*k;s3dSeg(b.x,0,b.y,b.x,z,b.y,col,.75,1);if(k>=1){const pu=rm?1:.6+.4*Math.sin(performance.now()/260+b.x);s3dSeg(b.x-8*sc,z,b.y,b.x+8*sc,z,b.y,col,pu,1);s3dSeg(b.x,z,b.y-8*sc,b.x,z,b.y+8*sc,col,pu,1);s3dSeg(b.x-5*sc,.1,b.y,b.x+5*sc,.1,b.y,col,.9);s3dSeg(b.x,.1,b.y-5*sc,b.x,.1,b.y+5*sc,col,.9);s3dSeg(b.x,.1,b.y,b.x,9*sc,b.y,col,.9)}}
  else if(b.dip){/* sonar trempé : câble de l'hélicoptère jusqu'au transducteur, surface d'écoute de la portée du moteur */const hv=S.units.find(u=>u.type==='helo'&&u.x!==undefined&&(b.ping===u.id||dist(u,b)<12));if(nd>5)return;s3dSurf('dip'+(nd++),b.x,b.y,b.r,'#75C46B',.08,{h:.035});
   if(hv){const hh=V3D.alt.helo*aS*v3Air(hv),zd=-(14+S3D.dipD*.25)*aS;s3dSeg(hv.x,hh,hv.y,hv.x,0,hv.y,'#EAF4FC',.8);s3dSeg(hv.x,0,hv.y,hv.x,zd,hv.y,'#EAF4FC',.75,1);s3dSeg(hv.x-4*sc,zd,hv.y,hv.x+4*sc,zd,hv.y,'#75C46B',.9,1);s3dSeg(hv.x,zd,hv.y-4*sc,hv.x,zd,hv.y+4*sc,'#75C46B',.9,1)}
   const s=v3dProj(b.x,b.y,-(14+S3D.dipD*.25)*aS);if(s&&s[2])v3Txt('S3Ddip'+Math.round(b.x),'vr',s[0]+14,s[1]+10,t('s3d.dip',{a:mi(b.r)}),'#75C46B')}});
 /* cible désignée d'un ordre en cours : couloir pointillé jusqu'au point visé (trajets, bouées, torpilles d'aéronef) */
 S.units.forEach(u=>{if(u.x===undefined||!near(u,Rm*1.5)||!u.task||!u.task.z)return;const z=u.task.z;s3dSeg(u.x,.12,u.y,z.x,.12,z.y,'#F5BF54',.35);v3Ring(z.x,z.y,4*sc+1,'#F5BF54',.7,1,.08)})}
/* effets supplémentaires à partir des événements du moteur (appel depuis v3dFx) */
function s3dFx(k,d){if(!V3D.G||!S||S.over||reduced())return;if(k==='helo'&&d.p&&d.h){v3Wave(d.p.x,d.p.y,'#6AD9EF',6,1.2);v3Lab(d.p.x,d.p.y,t('s3d.helo',{a:d.h.id}),'#6AD9EF',3)}else if(k==='heloBack'&&d.h){const p=d.p||d.h;v3Wave(p.x,p.y,'#6AD9EF',5,1);v3Lab(p.x,p.y,t('s3d.heloB',{a:d.h.id}),'#6AD9EF',3)}}
/* état de la vue dans la bannière : menu d'ordres ouvert, temps arrêté */
function s3dTag(){const m=$('ctxm'),mo=m&&!m.hidden&&m.style.display!=='none';return !S.running?' · <b>'+t(mo?'s3d.pmenu':'s3d.pause')+'</b>':mo?' · <b>'+t('s3d.menu')+'</b>':''}
/* ----- mini-carte : terre et mer de la grille du jeu, objets affichés, emprise de la vue ----- */
function s3dLand(){if(S3D.landTh===thId&&S3D.land)return S3D.land;const c=document.createElement('canvas'),nx=144,ny=90;c.width=nx;c.height=ny;const g=c.getContext('2d'),im=g.createImageData(nx,ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const s=seaAt((i+.5)*W/nx,(j+.5)*H/ny),q=(j*nx+i)*4;im.data[q]=s?5:40;im.data[q+1]=s?27:62;im.data[q+2]=s?43:74;im.data[q+3]=255}g.putImageData(im,0,0);S3D.land=c;S3D.landTh=thId;return c}
function s3dMini(its){let c=S3D.mini;if(!c){c=S3D.mini=document.createElement('canvas');c.id='s3dm';c.setAttribute('aria-hidden','true');$('mapw').appendChild(c)}
 const ph=s3dPhone(),w=ph?104:176,h=Math.round(w*H/W),v=vc(),pr=Math.min(2,window.devicePixelRatio||1),L=$('left'),lr=!ph&&L&&!L.hidden?L.getBoundingClientRect().right-$('mapw').getBoundingClientRect().left:0;if(ph&&v.h<380){c.hidden=true;return}if(c.width!==Math.round(w*pr)){c.width=Math.round(w*pr);c.height=Math.round(h*pr);c.style.width=w+'px';c.style.height=h+'px'}
 c.hidden=false;c.style.left=(ph?8:Math.max(8,lr+12,2*v.cx-v.w+12))+'px';c.style.bottom=(ph?8:14)+'px';const now=performance.now();if(now-S3D.miniT<160)return;S3D.miniT=now;
 const g=c.getContext('2d'),kx=w/W*pr,ky=h/H*pr;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(s3dLand(),0,0,c.width,c.height);
 g.lineWidth=1*pr;for(const k of S.crises){if(k.closed||k.silent||!k.zone||hid(k))continue;g.strokeStyle='#F5BF54';g.beginPath();g.arc(k.zone.x*kx,k.zone.y*ky,Math.max(2*pr,k.zone.r*kx),0,7);g.stroke()}
 for(const it of its){const col=V3D.col[it.c.affiliation]||V3D.col.unknown;g.fillStyle=col;const s=it.kd==='u'?2.4*pr:1.6*pr;g.fillRect(it.x*kx-s/2,it.y*ky-s/2,s,s)}
 const P=[[0,0],[v.w,0],[v.w,v.h],[0,v.h]].map(([a,b])=>s3dW(a,b));if(P.every(Boolean)){g.strokeStyle='#EAF4FC';g.globalAlpha=.85;g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]*kx,p[1]*ky));g.closePath();g.stroke();g.globalAlpha=1}
 const A=V3D.anchor;if(A&&A.x!==undefined){g.strokeStyle='#6AD9EF';g.beginPath();g.arc(A.x*kx,A.y*ky,3.5*pr,0,7);g.stroke()}}
/* ----- commandes de caméra sur ordinateur : tourner, recentrer ; au doigt, la rotation se fait en tournant deux doigts ----- */
function s3dCtl(){const z=$('zoom');if(!z)return;let e=S3D.ctl;if(e&&e.dataset.lang!==LANG){S3D.ctl.forEach(b=>b.remove());e=S3D.ctl=null}
 if(!e){e=S3D.ctl=[['l','⟲','s3d.rotL'],['c','⌖','s3d.ctr'],['r','⟳','s3d.rotR']].map(([k,g,lb])=>{const b=document.createElement('button');b.className='btn s3dc';b.dataset.s3d=k;b.textContent=g;b.title=b.ariaLabel=t(lb);b.addEventListener('click',ev=>{ev.stopPropagation();if(k==='c')v3dCenter();else{v3dGesture();V3D.az+=(k==='l'?1:-1)*Math.PI/8;D()}});return b});e.dataset={lang:LANG};const ref=$('v3dBtn');let at=ref?ref.nextSibling:null;e.forEach(b=>z.insertBefore(b,at))}
 const show=!s3dPhone()&&!matchMedia('(pointer:coarse)').matches;e.forEach(b=>{b.hidden=!show})}
function s3dHide(){if(S3D.mini)S3D.mini.hidden=true;if(S3D.ctl)S3D.ctl.forEach(b=>{b.hidden=true});S3D.xs.clear()}
/* contexte WebGL perdu : la vue s'arrête et la carte 2D reprend ; le joueur est prévenu une fois */
function s3dLost(){s3dHide();if(!S3D.lostMsg){S3D.lostMsg=true;hintT=t('s3d.lost');D()}}
function s3dState(){return{ortho:!!(V3D.G&&V3D.G.cm.isOrthographicCamera),out:V3D.out,xs:[...S3D.xs].map(([k,c])=>[k,+c.x.toFixed(1),+c.y.toFixed(1)]),beams:V3D.G&&V3D.G.pool.Sb?V3D.G.pool.Sb.filter(o=>o.visible).length:0,surf:V3D.G?Object.keys(V3D.G.pool).filter(k=>k[0]==='S'&&k!=='Sb').filter(k=>V3D.G.pool[k].some(o=>o.visible)):[],mini:!!(S3D.mini&&!S3D.mini.hidden),ctl:!!(S3D.ctl&&S3D.ctl.some(b=>!b.hidden)),splash:S3D.splash.size}}
{const st=document.createElement('style');st.textContent=`#s3dm{position:absolute;z-index:3;border:1px solid #2A4559;background:#030C15;border-radius:3px;pointer-events:none;image-rendering:pixelated}
`;document.head.appendChild(st)}
Object.assign(I18N.fr,{'s3d.gun':'Défense rapprochée (affichage)','s3d.dip':'Sonar trempé · {a} milles','s3d.helo':'{a} décolle','s3d.heloB':'{a} se pose','s3d.menu':'MENU','s3d.pause':'PAUSE','s3d.pmenu':'PAUSE — MENU','s3d.lost':'Vue 3D interrompue : retour à la carte.','s3d.ctl':'Caméra de la vue 3D','s3d.rotL':'Tourner la vue à gauche','s3d.rotR':'Tourner la vue à droite','s3d.ctr':'Recentrer la vue (C)',
 'v3d.leg':'Vue rapprochée 3D : au-delà du zoom détaillé, l’unité navale ou aérienne sélectionnée apparaît en modèle, sous une caméra orthographique inclinée. Les modèles ne sont pas à l’échelle ; les distances et les portées restent exactes, partout à l’écran. Surfaces translucides : capteur (balayage si le radar émet), écoute, bande d’interception pendant un raid. Un faisceau relie chaque piste adverse au radar qui l’engagera ; une croix jaune marque chaque interception. Le clic et le clic droit donnent les mêmes ordres que sur la carte. Dans cette vue, le temps passe à ×¼ ; on en sort en dézoomant sous le seuil de sortie.'});
Object.assign(I18N.en,{'s3d.gun':'Close-in defence (display)','s3d.dip':'Dipping sonar · {a} miles','s3d.helo':'{a} lifts off','s3d.heloB':'{a} lands','s3d.menu':'MENU','s3d.pause':'PAUSE','s3d.pmenu':'PAUSE — MENU','s3d.lost':'3D view stopped: back to the map.','s3d.ctl':'3D view camera','s3d.rotL':'Rotate the view left','s3d.rotR':'Rotate the view right','s3d.ctr':'Recentre the view (C)',
 'v3d.leg':'Close 3D view: beyond the detailed zoom, the selected naval or air unit appears as a model, under a tilted orthographic camera. Models are not to scale; distances and ranges stay exact everywhere on screen. Translucent surfaces: sensor (sweep when the radar emits), listening, interception band during a raid. A beam links each hostile track to the radar that will engage it; a yellow cross marks each interception. Click and right-click give the same orders as on the map. In this view, time runs at ×¼; zoom out below the exit threshold to leave.'});
