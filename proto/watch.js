/* FOGLINE · Veille satellitaire. Adaptateur des services d'ordres, de journal et de pause. */
const Watch=(()=>{
 const T=(fr,en)=>LANG==='fr'?fr:en,el=id=>document.getElementById('wt-'+id);
 const storage=(k,f)=>{try{return localStorage.getItem('fogline.ui.'+k)??f}catch(_){return f}};
 const keep=(k,v)=>{try{localStorage.setItem('fogline.ui.'+k,v)}catch(_){}};
 const ids=['c4','asw','hc'],versions='0.1.0-alpha.2';
 const text=(id,v)=>{const a=el(id);if(a&&a.textContent!==String(v))a.textContent=v};
 const set=(e,html)=>{if(!e||e._value===html)return;e._value=html;
   const f=e.contains(document.activeElement)?document.activeElement:null,k=f?.dataset.wt,v=f?.dataset.val,top=e.scrollTop;
   e.innerHTML=html;e.scrollTop=top;
   if(k)[...e.querySelectorAll('[data-wt]')].find(x=>x.dataset.wt===k&&x.dataset.val===v)?.focus({preventScroll:true})
 };
 const icons={
   forces:'M3 9 12 4 21 9 12 14Z M3 13 12 18 21 13 M3 17 12 22 21 17',
   layers:'M3 4H21V20H3Z M9 4V20 M15 4V20 M3 12H21',
   log:'M8 5H21M8 12H21M8 19H21M3 5H4M3 12H4M3 19H4',
   cine:'M3 5H15V19H3Z M15 10 21 6V18L15 14Z',
   mission:'M5 22V3 M5 4H19L16 9 19 14H5',
   close:'M6 6 18 18 M6 18 18 6',minus:'M5 12H19',plus:'M5 12H19M12 5V19',
   settings:'M3 6H14M18 6H21M3 12H7M11 12H21M3 18H14M18 18H21 M14 4V8H18V4Z M7 10V14H11V10Z M14 16V20H18V16Z',
   focus:'M2 12H7M17 12H22M12 2V7M12 17V22 M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12Z',
   track:'M12 2A10 10 0 1 1 2 12 M12 7A5 5 0 1 1 7 12 M12 12 5 5',
   map:'M2 5 9 2 16 5 22 2V19L16 22 9 19 2 22Z M9 2V19 M16 5V22',
   comm:'M5 9A7 7 0 0 1 19 9M8 9A4 4 0 0 1 16 9M12 10 8 21H16Z',
   menu:'M3 6H21M3 12H21M3 18H21',help:'M12 22A10 10 0 1 0 12 2A10 10 0 1 0 12 22 M9 9A3 3 0 1 1 13 12L12 14M12 17V18',
   chevron:'M8 4 16 12 8 20',play:'M6 4 20 12 6 20Z',pause:'M8 5V19 M16 5V19',radio:'M3 9V15M7 6V18M12 2V22M17 6V18M21 9V15',
   move:'M2 10 21 3 14 22 11 13Z',med:'M9 3H15V9H21V15H15V21H9V15H3V9H9Z',unit:'M3 15H21L17 20H7Z M6 15V10H16V15 M10 10V4H14V10',cube:'M12 2 22 7V17L12 22 2 17V7Z M2 7 12 12 22 7 M12 12V22',
   shield:'M12 2 21 6V12Q21 18 12 22Q3 18 3 12V6Z',clock:'M12 21A9 9 0 1 1 12 3A9 9 0 1 1 12 21 M12 7V12L16 14',
   back:'M20 12H4M10 6 4 12 10 18',deploy:'M4 20H20 M12 16V3 M5 10 12 3 19 10'
 };
 const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" class="wt-icon"><path d="${icons[k]||icons.focus}"/></svg>`;
 const btn=(k,v,content,title='',cls='')=>`<button type="button" class="${cls}" data-wt="${k}" data-val="${esc(v)}" ${title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':''}>${content}</button>`;
 const tool=(k,v,id,tip,cls='')=>btn(k,v,ic(id),tip,cls);
 const tags=()=>({mission:T('Opérations','Operations'),forces:T('Forces','Forces'),layers:T('Couches','Layers'),log:T('Journal','Timeline'),track:T('Contacts','Contacts'),cine:T('Cinématique','Cinematic'),settings:T('Commandes','Controls')});
 const levels=()=>[T('Stratégique','Strategic'),T('Opérationnelle','Operational'),T('Tactique','Tactical'),T('Rapprochée','Close-up')];
 const legend=()=>({
   contacts:[T('Contacts','Contacts'),T('Cercle gris · inconnu   ◇ Ambre · suspect   ◈ Rouge · hostile confirmé','Grey circle · unknown   ◇ Amber · suspect   ◈ Red · confirmed hostile'),'#cccfd8'],
   routes:[T('Trajectoires','Planned routes'),T('Tirets et point d’arrivée','Dashes and destination'),'#85ecc7'],
   sensors:[T('Capteurs','Sensors'),T('Disques de portée théorique','Theoretical coverage discs'),'#83dff5'],
   wx:[T('Météorologie','Weather'),T('Couvert nuageux de la mission','Mission cloud cover'),'#a3bbcc'],
   prob:[T('Zones de probabilité','Probability areas'),T('Estimation et observations anciennes','Estimates and stale observations'),'#ffbf6a'],
   sites:[T('Infrastructures','Infrastructure'),T('Sites et câbles connus','Known sites and cables'),'#b0e1e8'],
   traffic:[T('Trafic civil','Civil traffic'),T('Carré cyan et routes maritimes','Cyan square and shipping lanes'),'#7ce4f7'],
   objectives:[T('Objectifs','Objectives'),T('Zones de mission et incidents','Mission areas and incidents'),'#83eac0'],
   depth:[T('Relief et profondeur','Relief and depth'),T('Hauts-fonds clairs · relief côtier','Light shallows · coastal relief'),'#6694aa'],
   dip:[T('Zones diplomatiques','Diplomatic zones'),T('Relations et zone d’exclusion déclarée','Relations and declared exclusion zone'),'#c8afff']
 });
 const A={on:false,tilt:null,orbit:false,cine:false,scale:clamp(+storage('scale',1)||1,1,2),multi:new Set(),layer:Object.fromEntries(Object.keys(legend()).map(k=>[k,storage(k,'1')==='1']))};
 let session,root,wheel,panel='',collapsed=false,angle=-.28,sys='',filter='all',domain='all',contactId='',cardId='',focusFrom=null,eventItem=null,notice=0,refresh=0,camGoal=null,activeGroup=0,lesson=0,detail=null,disabled=false,camKeys={};
 try{camKeys=JSON.parse(storage('keys','{}'))||{}}catch(_){}
 const direct=u=>!!u&&S.units.includes(u)&&u.type!=='ally'&&!UT[u.type].off&&!u.aboard&&!u.recov;
 const current=()=>S.units.filter(direct);
 const groupData=()=>S.watchGroups||(S.watchGroups={});
 const pos=v=>v?Math.round(v.x)+' / '+Math.round(v.y):'—';
 function home(){return `<button type="button" class="wt-home" data-wt="deck"><span>${ic('layers')} ${T('Veille satellitaire','Satellite watch')}</span><small>03  /  ${T('Missions solo','Solo missions')}  ↗</small></button><span class="fl-build">FOGLINE  ·  ${versions}</span>`}
 function deck(){
   globeStop();const o=$('over');o.hidden=false;
   const names=[T('Incident en Baltique','Baltic incident'),T('Contact sous-marin','Underwater contact'),T('Convoi humanitaire','Humanitarian convoy')];
   const notes=[T('Démêlez les indices autour d’un terminal gazier.','Cross-check reports around a gas terminal.'),T('Surveillez le passage entre l’Islande et l’Écosse.','Watch the passage between Iceland and Scotland.'),T('Accompagnez six navires d’aide jusqu’à destination.','Escort six relief vessels to their destination.')];
   o.innerHTML=`<section class="wt wt-deck" role="dialog" aria-labelledby="wt-title">
     <header><span class="wt-logo"><i></i> FOGLINE</span><span class="wt-cap">${T('Veille satellitaire','Satellite watch')}　/　01</span>${tool('home','','close',T('Accueil','Home'))}</header>
     <h1 id="wt-title">${T('Choisir une mission','Select a mission')}</h1>
     <div class="wt-missions">${ids.map((id,i)=>btn('mission',id,`<img src="${cwBase()}${['crise-cyber-port','crise-contact-sous-marin','crise-convoi-humanitaire'][i]}-960.webp" alt=""><span class="wt-cap">0${i+1}　/　${esc(L10(THEATRES[thOf(SC[id])].name))}</span><strong>${names[i]}</strong><span>${notes[i]}</span><b>FR　·　US ${ic('chevron')}</b>`)).join('')}</div>
     <footer>${btn('home','',ic('back')+T('Accueil','Home'))}${btn('tutorial','',ic('help')+T('Tutoriel','Tutorial'))}</footer></section>`;
   o.querySelector('[data-wt=mission]').focus()
 }
 function mount(){
   if(root)return;root=document.createElement('div');root.id='wt';root.className='wt';root.hidden=true;
   document.body.append(root);wheel=document.createElement('dialog');wheel.id='wt-wheel';wheel.className='wt';document.body.append(wheel);
   wheel.addEventListener('cancel',e=>{e.preventDefault();closeRing()});
   wheel.addEventListener('click',e=>{if(e.target===wheel)closeRing()});
   wheel.addEventListener('contextmenu',e=>{e.preventDefault();closeRing()});
 }
 function build(){
   const nav=tags(),lab=T('Commandement','Command');
   root.innerHTML=`<header id="wt-bar">
      <div class="wt-logo"><i></i>FOGLINE</div>
      ${btn('brief','',`<span class="wt-mission"><small>${esc(L10(THEATRES[thOf(S.sc)].name))}　/　${S.nat||'US'}</small><b>${esc(L10(S.sc.title))}</b></span>`,T('Briefing de mission','Mission briefing'))}
      <div class="wt-stat"><small>${T('Tour','Turn')}</small><b id="wt-turn"></b></div>
      <div class="wt-stat"><small>${T('Tension','Tension')}</small><b id="wt-tension"></b></div>
      <div class="wt-stat"><small>${T('Infrastructures','Infrastructure')}</small><b id="wt-infra"></b></div>
      <div class="wt-space"></div><span id="wt-clock"></span>
      ${btn('pause','','','', 'wt-play')}
      <div class="wt-sp">${[.5,1,2,4,8,16].map(x=>btn('speed',x,'×'+spdTxt(x))).join('')}</div>
      ${tool('menu','','menu',T('Menu et sauvegarde','Menu and save'))}</header>
     <nav id="wt-tools" aria-label="${lab}">${Object.entries(nav).map(([k,v])=>btn('panel',k,ic(k)+'<span>'+v+'</span>',v)).join('')}</nav>
     <section id="wt-brief" class="wt-glass"></section><section id="wt-alert"></section>
     <aside id="wt-panel" class="wt-glass" hidden></aside>
     <aside id="wt-card" class="wt-glass" hidden></aside>
     <div id="wt-notice" role="status" hidden></div>
     <footer id="wt-foot"><div class="wt-info"><b id="wt-count"></b><span id="wt-last"></span></div>
       <div class="wt-camera" aria-label="${T('Échelle','Scale')}">${levels().map((a,i)=>btn('zoom',i,'<b>0'+(i+1)+'</b><span>'+a+'</span>',a+' · F'+(i+1))).join('')}</div>
       <div class="wt-scale" id="wt-scale"></div>${tool('minus','','minus',T('Éloigner','Zoom out'))}${tool('plus','','plus',T('Rapprocher','Zoom in'))}
       ${tool('center','','focus',T('Centrer · F','Centre · F'))}
     </footer><div id="wt-record" hidden>REC</div>`;
   setScale();refresh=0
 }
 function setScale(){
   document.documentElement.style.setProperty('--wt-scale',A.scale);
   document.body.classList.toggle('wt-large',A.scale>1.3);
   window.fogReduce=storage('reduce','0')==='1';document.body.classList.toggle('wt-static',window.fogReduce)
 }
 function leave(){
   closeRing();if(!A.on)return;
   stopCine();WatchView.reset();if(V3D.on)v3dOff();V3D.k=0;v3dHide();
   A.on=window.fogWatch=false;root.hidden=true;window.fogNote=null;document.body.classList.remove('watch','wt-left','wt-large','wt-static');window.fogReduce=false;
   pzFree('watch-tutorial');panel='';lesson=0;camGoal=null;A.multi.clear();A.tilt=null;detail=null;angle=-.28;cardId='';session=null;resize();D()
 }
 function sync(ts){
   const wanted=!HOME&&S&&!S.over&&ids.includes(S.sc.id)&&deskOn()&&disabled!==S;
   if(A.on&&(!wanted||session!==S))leave();
   if(!wanted)return;
   if(!A.on){
     mount();A.on=window.fogWatch=true;session=S;root.hidden=false;window.fogNote=note;
     document.body.classList.add('watch');activeGroup=0;filter=domain='all';contactId='';eventItem=null;collapsed=false;sys='';
     build();resize();applyCam();
     if(!S.watchLog){S.watchLog=[];for(const m of [...S.log].reverse())note(m.m,m.cat,m.warn,'')}
     if(!S.watchGroups)S.watchGroups={};
     D()
   }
   const modal=!$('over').hidden||CW.cur;
   if(modal&&wheel.open)closeRing();
   if((modal||S.over)&&A.cine)stopCine();
   if(wheel.open&&(!direct(wheel.unit)||wheel.unit!==S.sel))closeRing();
   if(root.hidden!==!$('over').hidden)root.hidden=!$('over').hidden;
   if(!modal&&ts>=refresh){refresh=ts+195;render()}
 }
 function note(m,cat,warn,key){
   if(!A.on||session!==S||!m||S.over||!S.watchLog)return;
   const log=S.watchLog,items=[...S.units,...S.ships.filter(s=>s.visible||s.seen&&!s.gone)];
   const item=items.find(a=>String(m).split(/[\s,·:()]+/).includes(a.id))||S.crises.find(c=>!c.closed&&!c.silent&&c.title&&String(m).includes(c.title));
   const a=WatchView.known(item),k=String(key||''),kind=/obj|phase/.test(k)?'mission':/dip|coal|ally/.test(k)?'comm':/radio|comm|call|liaison/.test(k)?'radio':/seen|echo|detect|ident|found|track/.test(k)?'track':/cris|alert|jam|incident/.test(k)||warn?'shield':'move';
   const last=log.slice(0,10).find(x=>x.m===m&&S.t-x.at<=30);
   if(last){last.n++;last.at=S.t;if(a)last.point={x:a.x,y:a.y};return}
   log.unshift({m:String(m),kind,warn:!!warn,at:S.t,n:1,point:a?{x:a.x,y:a.y}:null});
   if(log.length>320)log.pop()
 }
 const level=()=>V3D.on?(fzFactor()>=13?3:2):fzFactor()<1.6?0:1;
 function notify(fr,en){if(!A.on)return;text('notice',T(fr,en));el('notice').hidden=false;notice=performance.now()+3300}
 function render(){
   const paused=!S.running||pzHeld(),a=current(),u=S.sel;
   text('clock',fmtClock(S.t));text('turn',String(S.turn).padStart(2,'0')+' / '+S.turns);text('infra',Math.round(infra())+' %');
   text('tension',Number(S.tension||0).toFixed(1).replace('.',LANG==='fr'?',':'.')+'  ·  '+T('Seuil ','Level ')+seuil());
   text('count',a.filter(usable).length+'/'+a.length+' '+T('disponibles','ready'));
   text('last',hintT||S.log[0]?.m||'');
   const b=root.querySelector('[data-wt=pause]');set(b,ic(paused?'play':'pause')+(S.tmode==='turn'?t('tm.go'):paused?T('Reprendre','Resume'):T('Pause','Pause')));
   b.classList.toggle('wp',paused);b.title=paused?T('Temps suspendu','Time paused'):T('En cours','Running');
   root.querySelectorAll('[data-wt=speed]').forEach(x=>{x.disabled=S.tmode==='turn';x.setAttribute('aria-pressed',!paused&&S.speed===+x.dataset.val)});
   root.querySelectorAll('[data-wt=panel]').forEach(x=>x.setAttribute('aria-pressed',panel===x.dataset.val));
   root.querySelectorAll('[data-wt=zoom]').forEach(x=>x.setAttribute('aria-pressed',level()===+x.dataset.val));
   const d=[1,2,5,10,20,50,100,200,500].filter(d=>d*cam.z/1.7<=110).at(-1)||1;
   set(el('scale'),`<span style="width:${d*cam.z/1.7}px"></span>${d} ${t('miles')}　·　×${fzFactor().toFixed(1)}`);
   const goals=S.objs.filter(o=>o.ph<=S.phaseI&&!o.extra&&o.st!==3),done=goals.filter(o=>o.st===1).length;
   const alerts=S.crises.filter(c=>!c.closed&&!c.silent&&!hid(c)).sort((a,b)=>(a.deadline||1e9)-(b.deadline||1e9));
   const brief=el('brief'),al=el('alert');brief.hidden=!!panel;al.hidden=!!panel||!alerts.length;
   if(!panel){
     set(brief,`<header><span class="wt-cap">${T('Objectifs','Objectives')}　${done}/${goals.length}</span>${tool('panel','mission','chevron',tags().mission)}</header>`+
       goals.filter(o=>o.st!==1).slice(0,2).map(o=>`<div class="wt-goal"><i></i>${esc(objText(o))}</div>`).join(''));
     set(al,alerts.slice(0,2).map(c=>btn('crisis',c.id,ic('shield')+'<span>'+esc(c.title)+'</span><b>'+(c.deadline&&!c.choice?hms(Math.max(0,Math.ceil(c.deadline-S.t))):'›')+'</b>')).join('')+(alerts.length>2?btn('panel','mission','+ '+(alerts.length-2)):''))
   }
   if(notice<performance.now())el('notice').hidden=true;
   el('record').hidden=!WatchView.recording;
   if(S.ships.includes(u)&&(!WatchView.known(u)||!u.visible&&detail===u)){detail=null;UM.dos=false;if(!WatchView.known(u))S.sel=null;D()}
   if(panel&&['forces','track','log'].includes(panel)&&!el('panel').matches(':focus-within')&&!el('panel').matches(':hover'))panelHTML();
   card(u)
 }
 function noDossier(u){return !UM.dos&&S.units.includes(u)||!detail&&(S.ships.includes(u)||u?.type==='sub'&&S.crises.includes(u)&&!hid(u))}
 function eta(u){
   const list=u.path||[];if(!list.length||!uSpd(u)||!usable(u)||u.escort||u.chase||u.grp||u.patrol)return '—';
   let a=u,d=0;for(const b of list){d+=Math.hypot(b.x-a.x,b.y-a.y);a=b}
   const speed=uSpd(u)*SLOW*MORS[morT()]*dmgF(u);if(!(speed>0))return '—';
   return '≈ '+Math.ceil(d/speed+Math.max(0,(u.ready||0)-S.t))+' s'
 }
 function card(u){
   const e=el('card');if(cardId!==u){cardId=u;collapsed=false;sys='';angle=-.28;if(detail!==u)detail=null}
   if(u&&S.ships.includes(u)&&!WatchView.known(u)){e.hidden=true;return}
   if(!u||UM.open||UM.dos||A.cine||!noDossier(u)){e.hidden=true;return}
   e.hidden=false;e.classList.toggle('wt-mini',collapsed);
   const head=`<header><span class="wt-cap">${esc(u.id||'—')}　/　${S.units.includes(u)?(direct(u)?S.nat||'US':T('Coordination','Coordination')):T('Contact','Contact')}</span><div>${tool('center','','focus',T('Centrer','Centre'))}${tool('fold','',collapsed?'plus':'minus',collapsed?T('Développer','Expand'):T('Réduire','Collapse'))}${tool('clear','','close',T('Fermer','Close'))}</div></header>`;
   if(collapsed){set(e,head);return}
   if(!S.units.includes(u)){set(e,head+contact(u));return}
   const ty=cnClass(u),subsystems=cnSys(u),selected=subsystems.find(a=>a.k===sys);
   const coords=WatchView.known(u);
   const zones=subsystems.map((s,i)=>btn('sys',s.k,`<b>${CNSY[s.st]}</b> ${esc(t('cn.sys.'+s.k))}`,t('cn.sysn.'+s.k)+' · '+t('cn.sy.'+s.st),'wt-zone '+s.st+(s.k===sys?' sel':''))).join('');
   const heading=`<div class="wt-title"><div><h2>${esc(u.id)}</h2><span>${esc(ty.cls)}</span></div>${fzIcon(fzUnit(u),36)}</div>
   <div class="wt-location"><b>${esc(umState(u))}</b><span>${pos(coords)}</span></div>`;
   const model=v3dModel({o:u,kd:'u',c:fzUnit(u)})!=='pin';
   const pins=subsystems.map((s,i)=>`<button data-wt="sys" data-val="${s.k}" title="${esc(t('cn.sysn.'+s.k)+' · '+t('cn.sy.'+s.st))}" aria-label="${esc(t('cn.sysn.'+s.k))}" aria-pressed="${s.k===sys}" class="wt-pin ${s.st}">${i+1}</button>`).join('');
   const shape=`<div class="wt-figure">${model?`<canvas id="wt-sil" width="760" height="214" aria-label="${T('Vue schématique de catégorie','Category schematic')}"></canvas><section class="wt-pins">${pins}</section><div>${btn('rotate','-1','↶',T('Pivoter à gauche','Rotate left'))}${btn('rotate','1','↷',T('Pivoter à droite','Rotate right'))}</div>`:fzIcon(fzUnit(u),70)}<small>${T('Schéma de catégorie','Category schematic')}</small></div>
     <div class="wt-zones">${zones}</div>${selected?`<p class="wt-outcome ${selected.st}"><strong>${esc(t('cn.sysn.'+selected.k))} · ${esc(t('cn.sy.'+selected.st))}</strong><br>${esc(selected.d)}</p>`:''}`;
   const gauges=cnGauges(u).map(a=>`<div class="${a.st}"><span>${esc(a.l)}</span><b>${esc(a.txt)}</b>${a.m?`<i><em style="width:${Math.round(100*clamp(a.v/a.m))}%"></em></i>`:''}</div>`).join('');
   const order=`<div class="wt-order">${ic('move')}<span>${esc(unitTask(u))}</span><b title="${T('Trajet à allure nominale, hors attente imprévue','Nominal transit, delays excluded')}">ETA ${eta(u)}</b></div>`;
   const actions=direct(u)?btn('ring','',ic('focus')+T('Ordres','Orders')+'　O','','wt-accent')+btn('all','',T('Capacités','Capabilities')):T('Unité en coordination · lecture seule','Coordinated unit · read only');
   set(e,head+`<div class="wt-body">${heading}${shape}<div class="wt-gauges">${gauges}</div>${order}</div><footer>${actions}</footer>`);
   if(model)WatchView.preview(u,angle)
 }
 function contact(u){
   const sub=u.type==='sub',f=sub?fzSub(u):fzShip(u),loc=WatchView.known(u);
   const ev=u.ev||[],classP=u.hyp&&u.pri?posterior(u):{},hyp=u.cls?.h||Object.keys(classP).sort((a,b)=>classP[b]-classP[a])[0];
   const confidence=ev.length&&classP[hyp]!=null?Math.floor(100*classP[hyp])+' %':'—';
   const at=sub?u.obsT??u.seenT:u.visible?S.t:u.last?.t,age=at==null?null:Math.max(0,Math.round(S.t-at));
   const r=sub?loc?.r:u.visible?0:age!=null?6+age*(u.v||6)*.7:null;
   const obs=ev.slice(-8).reverse().map(e=>`<li>T${esc(e.t??'—')}　${esc(t('src.'+e.kind))}</li>`).join('');
   const live=sub||u.visible;
   const actions=live?(sub?crisisActions(u):shipActions(u)).filter(a=>a.ok):[];
   const row=(a,b)=>`<div class="wt-kv"><span>${a}</span><b>${esc(b)}</b></div>`;
   return `<div class="wt-body"><div class="wt-title"><div><h2>${esc(fzAL(fzAffOf(f)))}</h2><span>${esc(fzTL(fzKnownType(f)))}</span></div>${fzIcon(f,40)}</div>
   ${row(T('Classification','Classification'),sub?T('Estimation','Estimate'):t('stg.'+stgOf(u)))}
   ${row(T('Confiance de classe','Class confidence'),confidence)}
   ${sub?row(T('Localisation','Location'),asmPct(u.cov)+' %'):''}
   ${row(T('Dernière observation','Last observed'),age==null?'—':age+' s')}
   ${row(T('Position connue','Known position'),pos(loc))}
   ${row(T('Rayon estimé','Estimated radius'),r?mi(r)+' '+t('miles'):r===0?T('Observé','Observed'):'—')}
   <h3>${T('Observations et sources','Observations and sources')}</h3><ul>${obs||T('Aucune preuve consignée','No recorded evidence')}</ul>
   <h3>${T('Actions autorisées','Permitted actions')}</h3>${actions.map(a=>`<p>${esc(a.label)}</p>`).join('')||'—'}</div><footer>${live?btn('dossier','',T('Consulter le dossier','Open dossier')+ic('chevron'),'','wt-accent'):T('Contact perdu','Contact lost')}</footer>`
 }
 function openPanel(k,focus=true){
   panel=panel===k?'':k;document.body.classList.toggle('wt-left',panel==='mission');
   if(panel==='mission'){leftTab='sit';WIN.lmin=false;applyWin();D()}
   el('panel').hidden=!panel||panel==='mission';panelHTML();render();
   if(focus&&!el('panel').hidden)el('panel').querySelector('button')?.focus({preventScroll:true})
 }
 function panelHTML(){
   if(!panel||panel==='mission')return;
   const body={forces:forcesHTML,log:logHTML,layers:layerHTML,settings:settingsHTML,track:tracksHTML,cine:cineHTML}[panel];
   const p=el('panel');set(p,`<header><span class="wt-cap">${ic(panel)}${tags()[panel]}</span>${tool('panel',panel,'close',T('Fermer','Close'))}</header><div class="wt-body">${body()}</div>`)
 }
 const hasRescue=u=>u.type==='repair'||u.teams?.some(a=>a.kind==='med')||u.caps?.some(k=>['lift','rescue','medical','sar'].includes(k));
 function forcesHTML(){
   const list=S.units.filter(u=>!UT[u.type].off&&!u.aboard&&!u.recov);
   const names={all:T('Tous','All'),sea:T('Surface','Surface'),air:T('Air','Air'),sub:T('Sous-marins','Submarines'),land:T('Terre','Land'),rescue:T('Secours','Rescue'),ally:T('Alliés','Allies')};
   const states={all:T('Tous états','All states'),ready:T('Disponible','Ready'),busy:T('En mission','On task'),damage:T('Endommagé','Damaged')};
   const choose=(k,L,v)=>`<select aria-label="${k==='domain'?T('Domaine','Domain'):T('État','State')}" data-wchange="${k}">${Object.entries(L).map(([id,z])=>`<option value="${id}" ${id===v?'selected':''}>${z}</option>`).join('')}</select>`;
   const show=list.filter(u=>(domain==='all'||(domain==='ally'?u.type==='ally':domain==='rescue'?hasRescue(u):cnDom(u)===domain&&u.type!=='ally'))&&
     (filter==='all'||(filter==='ready'?usable(u)&&cnIdle(u):filter==='busy'?!cnIdle(u):u.hp<100)));
   let s=`<div class="wt-flex">${choose('domain',names,domain)}${choose('filter',states,filter)}</div>`;
   for(const u of show){
     s+=`<div class="wt-row ${u===S.sel?'selected':''}">${direct(u)?btn('multi',u.id,A.multi.has(u.id)?'✓':'＋',T('Sélection multiple','Multi-select')+' '+u.id,A.multi.has(u.id)?'sel':''):ic('comm')}
     ${btn('unit',u.id,fzIcon(fzUnit(u),27)+`<span><b>${esc(u.id)} · ${esc(cnClass(u).cat)}</b><small>${esc(direct(u)?unitTask(u):T('Allié · lecture seule','Ally · read only'))}</small></span>`)}${tool('locate',u.id,'focus',T('Centrer','Centre')+' '+u.id)}</div>`
   }
   if(!show.length)s+='—';
   s+=`<h3>${T('Groupes de sélection','Selection groups')}　·　${A.multi.size}</h3>`;
   const groups=groupData();
   for(const [k,g] of Object.entries(groups)){
     s+=`<div class="wt-row">${btn('recall',k,`<span><b>${k}　${esc(g.name)}</b><small>${esc(g.ids.filter(id=>current().some(u=>u.id===id)).join(' · '))}</small></span>`)}${tool('rename',k,'settings',T('Renommer','Rename'))}${tool('delete',k,'close',T('Dissoudre','Disband'))}</div>`
   }
   return s+`<div class="wt-flex"><input type="text" maxlength="28" id="wt-name" aria-label="${T('Nom du groupe','Group name')}" placeholder="${T('Nom du groupe','Group name')}"><select id="wt-num" aria-label="${T('Raccourci','Shortcut')}">${Array.from({length:9},(_,i)=>`<option value="${i+1}" ${(activeGroup?+activeGroup===i+1:!groups[i+1]&&Object.keys(groups).length===i)?'selected':''}>${i+1}</option>`).join('')}</select>${btn('savegroup','',T('Enregistrer','Save'),'','wt-accent')}</div>`+
     `<p>${T('Maj + clic pour ajouter une unité. Une touche de 1 à 9 rappelle un groupe. Les formations navales restent dans les ordres.','Shift-click to add a unit. Press 1 to 9 to recall a group. Naval formations remain in Orders.')}</p>`
 }
 function tracksHTML(){
   const a=[...S.ships.filter(s=>!s.gone&&(s.visible||s.seen&&s.last)),...S.crises.filter(c=>c.type==='sub'&&!hid(c)&&!c.closed&&!c.silent&&c.zone)];
   return a.map(o=>{
     const f=o.type==='sub'?fzSub(o):fzShip(o),af=fzAffOf(f);
     return btn('contact',o.id,fzIcon(f,30)+`<span><b>${esc(o.id)}　${esc(fzAL(af))}</b><small>${esc(o.visible?T('Observation en cours','Observed'):T('Dernière estimation','Last estimate'))}</small></span>`+ic('chevron'),'','wt-item')
   }).join('')||T('Aucune observation disponible.','No observation available.')
 }
 function logHTML(){
   const kinds={radio:T('Communications','Communications'),comm:T('Diplomatie','Diplomacy'),move:T('Opérations','Operations'),track:T('Détections','Detections'),mission:T('Objectifs','Objectives'),shield:T('Alertes et incidents','Alerts and incidents')};
   return S.watchLog.map((m,i)=>btn('event',i,ic(m.kind)+`<span><small>${fmtClock(m.at)} · ${kinds[m.kind]} ${m.n>1?'×'+m.n:''}</small>${esc(m.m)}${m===eventItem?`<b>${T('Position archivée','Recorded position')}　${pos(m.point)}</b>`:''}</span>`+(m.point?ic('focus'):''),'','wt-item '+(m.warn?'warn':''))).join('')||'—'
 }
 const toggle=(k,label,sub,c,on)=>`<label class="wt-layer"><i style="background:${c}"></i><span>${label}<small>${sub}</small></span><input type="checkbox" data-wchange="${k}" ${on?'checked':''}></label>`;
 function layerHTML(){return Object.entries(legend()).map(([k,[label,sub,c]])=>toggle(k,label,sub,c,A.layer[k])).join('')}
 function settingsHTML(){
   return `<h3>${T('Taille du texte','Text size')}</h3><div class="wt-flex">${[1,1.25,1.5,2].map(z=>btn('scale',z,z*100+'%','',A.scale===z?'sel':'')).join('')}</div>
     ${toggle('reduce',T('Réduire les animations','Reduce motion'),T('Désactive la rotation automatique','Disables auto orbit'),'#83eac0',!!window.fogReduce)}
     <h3>${T('Caméra','Camera')}</h3><p>${T('Glisser pour déplacer. En 3D, maintenez Maj et glissez pour tourner ou incliner.','Drag to pan. In 3D, shift-drag to rotate and tilt.')}</p>
     ${['Left','Up','Down','Right'].map((k,i)=>btn('bind','Arrow'+k,['←','↑','↓','→'][i]+' '+esc(camKeys['Arrow'+k]||'Arrow'+k))).join('')}
     <p>${T('Cliquez sur une flèche puis pressez une lettre pour la réaffecter.','Click an arrow and press a letter to rebind it.')}</p>
     <p>F1–F4　${T('Échelles','Scales')}<br>F　${T('Centrer','Centre')}<br>O　${T('Ordres','Orders')}<br>J　${tags().log}<br>H　${tags().cine}<br>${T('Échap　Annuler','Esc　Cancel')}</p>
     <div class="wt-col">${btn('brief','',T('Briefing','Briefing'))}${btn('guide','',T('Visite guidée','Quick tour'))}${btn('menu','',T('Audio et réglages','Audio and settings'))}${btn('legacy','',T('Interface classique pour cette partie','Classic interface for this session'))}</div>`
 }
 function cineHTML(){
   return `<p>${T('Sélectionnez une unité. La caméra suit son déplacement. Maj + glisser règle l’angle.','Select a unit. The camera follows its movement. Shift-drag to change the angle.')}</p><div class="wt-col">
   ${btn('orbit','',ic('cube')+T('Orbite automatique','Auto orbit'),'',A.orbit?'sel':'')}
   ${btn('cine','',ic('cine')+T('Masquer le HUD','Hide HUD')+'　H','','wt-accent')}
   ${btn('shot',2560,'QHD　2560 × 1440　·　Q')}
   ${btn('shot',3840,'4K　3840 × 2160　·　K')}
   ${btn('record','',WatchView.recording?T('Arrêter · R','Stop · R'):T('Filmer en 1080p · R','Record 1080p · R'))}</div>
   <p>${T('En vue rapprochée, Q et K capturent la scène sans interface. R démarre ou arrête la vidéo WebM sans son. Échap quitte la vue.','In close-up, Q and K capture the scene without the interface. R starts or stops silent WebM recording. Escape exits.')}</p>`
 }
 function centre(pt){
   if(!pt)return;
   if(V3D.on&&v3dAlive(pt)){v3dSwitch(pt);V3D.uox=V3D.uoy=0;return}
   if(V3D.on){V3D.zTo=0;v3dOff();V3D.k=0;cam.z=minZ()*2.2}
   camGoal={x:pt.x,y:pt.y};D()
 }
 function select(u,recenter=false){
   if(UM.open)umClose('selection',true);
   if(u&&!S.units.includes(u)&&!WatchView.known(u)&&(!S.crises.includes(u)||u.silent||hid(u)||u.closed)&&!u.bid)return;
   S.sel=u;detail=null;UM.dos=false;UM.lastSel=u;CN.closed=null;collapsed=false;
   if(u&&direct(u)&&!A.multi.has(u.id))A.multi.clear();
   if(recenter)centre(WatchView.known(u));if(u)audSel();D();render()
 }
 function assign(k){
   const a=current().filter(u=>A.multi.has(u.id));if(!a.length){notify('Sélectionnez des unités avec ＋','Select units with ＋');return}
   const group=groupData();if(group[k]&&+activeGroup!==+k){notify('Raccourci déjà utilisé','Shortcut already assigned');return}
   const name=el('name')?.value.trim()||group[k]?.name||T('Groupe ','Group ')+k;
   if(+activeGroup&&+activeGroup!==+k)delete group[activeGroup];
   group[k]={ids:a.map(u=>u.id),name};activeGroup=0;A.multi.clear();panelHTML()
 }
 function recall(k,rename){
   const g=groupData()[k];if(!g)return;
   const units=current().filter(u=>g.ids.includes(u.id));if(!units.length){notify('Groupe indisponible','Group unavailable');return}
   A.multi=new Set(units.map(u=>u.id));select(units[0],true);panelHTML();
   if(rename){activeGroup=k;el('name').value=g.name;el('num').value=k;el('name').focus();el('name').select()}
 }
 function zoom(i){
   if(i>=2&&!v3dCan()){notify('Vue 3D indisponible','3D view unavailable');return}
   VIEW='std';VCAM=null;V3D.frame=null;A.tilt=null;camGoal=null;
   if(i>=2){
     const u=v3dElig(S.sel)?S.sel:current().find(u=>v3dElig(u)&&UT[u.type].naval)||current().find(v3dElig);
     if(!u){notify('Aucun moyen à suivre','No unit to follow');return}
     if(u!==S.sel)select(u);
     if(!V3D.pref)v3dPref(true);
     if(V3D.on){v3dSwitch(u);V3D.uox=V3D.uoy=0}else v3dEnter(u)
   }else{
     A.orbit=false;if(A.cine)stopCine();
     if(!i)camGoal={x:W/2,y:H/2};else camGoal=WatchView.known(S.sel)||current().find(v3dElig)||null
   }
   V3D.zTo=Math.min(ZMAX,i===3?Math.max(46,minZ()*16):minZ()*[1,2.4,9][i]);D()
 }
 function tick(dt){
   if(!A.on)return;
   if(A.orbit&&V3D.on&&!reduced()&&!drag)V3D.az+=dt*.158;
   if(A.cine&&(!V3D.on||!v3dAlive(A.follow)||V3D.anchor!==A.follow))stopCine();
   if(drag)camGoal=null;
   if(camGoal&&!V3D.on){
     const w=reduced()?1:1-Math.exp(-dt*8),goal=camGoal;
     cam.x+=(goal.x-cam.x)*w;cam.y+=(goal.y-cam.y)*w;
     if(Math.hypot(goal.x-cam.x,goal.y-cam.y)<.2){cam.x=goal.x;cam.y=goal.y;camGoal=null}
     if(!V3D.zTo)clampCam()
   }
 }
 function stopCine(){
   A.cine=false;A.follow=null;A.orbit=false;document.body.classList.remove('wt-cinema');WatchView.stop();
   if(root&&A.on)root.inert=false
 }
 function cine(){
   if(A.cine){stopCine();return}
   if(!V3D.on||V3D.k<.99){zoom(3);notify('Vue rapprochée en cours. Appuyez sur H une fois cadré.','Opening close-up. Press H once framed.');return}
   if(panel)openPanel(panel,false);A.cine=true;A.follow=V3D.anchor;root.inert=true;document.body.classList.add('wt-cinema')
 }
 function mapClick(e,forced){
   if(A.cine||wheel.open||S?.over||!$('over').hidden||CW.cur||lesson)return true;
   if(UM.open||exclEdit||buoyEdit||patrolEdit)return false;
   const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
   const u=forced||WatchView.pick(x,y);
   if(e.shiftKey&&direct(u)){multi(u.id);return true}
   if(u){select(u);return true}
   if(S.sel&&!direct(S.sel)){select(null);return true}
   if(A.multi.size>1&&direct(S.sel)){
     const q=V3D.on?s3dW(x,y):toWorld(x,y);
     if(!q||q[0]<0||q[1]<0||q[0]>W||q[1]>H)return true;
     const targets=current().filter(u=>A.multi.has(u.id)),leader=S.sel;
     const plan=targets.map(u=>({u,x:q[0]+u.x-leader.x,y:q[1]+u.y-leader.y}));
     if(plan.some(p=>!usable(p.u)||p.u.grp||p.u.grpL||UT[p.u.type].fixed||p.x<0||p.y<0||p.x>W||p.y>H||(!UT[p.u.type].air&&!seaAt(p.x,p.y)))){
       notify('Groupe indisponible ou destination incompatible','Group unavailable or incompatible destination');return true}
     const check=plan.map(pt=>unitCmds(pt.u,pt).find(c=>c.id==='move'));
     if(check.some(c=>!c?.ok)){const why=check.find(c=>c&&!c.ok)?.why;notify(why||'Ordre de groupe refusé',why||'Group order refused');return true}
     let done=0;for(const pt of plan)if(FE.order(pt.u,'move',pt).ok)done++;
     notify(done+' / '+plan.length+' ordres transmis',done+' / '+plan.length+' orders issued');
     A.multi.clear();select(null);return true
   }
   return false
 }
 function multi(id){activeGroup=0;if(!current().some(u=>u.id===id))return;
   if(A.multi.has(id))A.multi.delete(id);else A.multi.add(id);
   if(A.multi.size&&!A.multi.has(S.sel?.id))select(current().find(u=>A.multi.has(u.id)));
   panelHTML();render()
 }
 /* Le menu ne conserve qu'une clé de commande. Le moteur revalide au clic. */
 function commands(u){
   const cats=[
     ['move',T('Navigation','Navigation')],['track',T('Observation','Observe')],['shield',T('Interception simulée','Simulated intercept')],
     ['deploy',T('Déploiement','Deploy')],['med',T('Assistance','Assist')],['comm',T('Communication','Comms')],
     ['settings',T('Gestion','Manage')],['close',T('Annuler','Cancel')]
   ].map(([icon,name])=>({icon,name,list:[]}));
   for(const c of umCmds(u)){
     const k=c.k,idx=['move','pat','patstop','rtb','depth'].includes(k)?0:c.tab==='arm'?2:k==='emb'||k==='buoy'?3:k==='escort'?4:c.tab==='sen'?1:6;
     cats[idx].list.push(c)
   }
   if(!UT[u.type].fixed)cats[0].list.push({k:'@stop',ok:usable(u)&&!cnIdle(u),label:T('Interrompre le trajet','Stop route'),why:T('Aucun trajet modifiable','No changeable route')});
   const rescue=cnRescue();
   if(rescue)cats[4].list.push({k:'@help',label:rescue.title,ok:true});
   const link=cnSys(u).find(s=>s.k==='RADIO');
   if(link)cats[5].list.push({k:'@link',label:T('État des liaisons','Link status'),det:link.d,ok:true});
   if(S.cap.comm&&link)cats[5].list.push({k:'@comm',label:t('u.comm'),ok:!commWait()&&link.st!=='ko',why:link.st==='ko'?link.d:T('Communication déjà en cours','Communication in progress')});
   cats[6].list.push({k:'@all',label:T('Capacités et ordres','Capabilities and orders'),ok:true});
   return cats
 }
 function radial(e,kb=false){
   if(!A.on||!$('over').hidden||CW.cur||A.cine||lesson||UM.open||patrolEdit||buoyEdit||exclEdit)return;
   const box=cv.getBoundingClientRect(),x=kb?box.width/2:e.clientX-box.left,y=kb?box.height/2:e.clientY-box.top;
   const hit=kb?S.sel:WatchView.pick(x,y);
   if(hit){select(hit);if(!direct(hit)){notify('Consultation uniquement','Read only');return}}
   const u=S.sel;if(!direct(u)){notify('Sélectionnez une unité contrôlée','Select a controlled unit');return}
   const pt=kb||hit?null:V3D.on?s3dW(x,y):toWorld(x,y);
   wheel.unit=u;wheel.pt=pt?{x:pt[0],y:pt[1]}:null;wheel.pos=[x+box.left,y+box.top];focusFrom=document.activeElement;
   pzHold('watch-wheel');if(!wheel.open)wheel.showModal();ringPage();render()
 }
 function fitRing(){
   if(!wheel?.open)return;
   const [x,y]=wheel.pos,r=wheel.getBoundingClientRect();
   wheel.style.left=clamp(x-r.width/2,8,Math.max(8,innerWidth-r.width-8))+'px';
   wheel.style.top=clamp(y-r.height/2,8,Math.max(8,innerHeight-r.height-8))+'px'
 }
 function ringPage(idx=-1){
   const a=commands(wheel.unit),list=a[idx]?.list;wheel.idx=idx;
   wheel.setAttribute('aria-label',T('Ordres de ','Orders for ')+wheel.unit.id);
   wheel.innerHTML=list?`<section class="wt-submenu"><header>${tool('back','','back',T('Retour','Back'))}<b>${a[idx].name}</b>${tool('cancel','','close',T('Annuler','Cancel'))}</header>
     ${list.map((c,i)=>`<button type="button" data-wt="execute" data-val="${esc(c.k)}" aria-disabled="${!c.ok}" title="${esc(c.ok?c.det:c.why)}"><b>${i+1}　${esc(c.label)}</b><small>${esc(c.ok?c.det:c.why||t('um.gone'))}</small></button>`).join('')}</section>`:
     `<section class="wt-radial">${a.map((c,i)=>{const a=i*Math.PI/4,dis=i!==7&&!c.list.length;
       const tip=dis?T('Pas de commande compatible','No compatible command'):c.name;
       return `<button type="button" data-wt="category" data-val="${i}" style="left:${50+36*Math.sin(a)}%;top:${50-36*Math.cos(a)}%" title="${tip}" aria-disabled="${dis}">${ic(c.icon)}<span>${c.name}</span><small>${i+1}</small></button>`
     }).join('')}<div><b>${esc(wheel.unit.id)}</b><small>Ⅱ　PAUSE</small><span id="wt-wheel-help"></span></div></section>`;
   fitRing();wheel.querySelector('button[aria-disabled=false],button:first-child')?.focus({preventScroll:true})
 }
 function closeRing(){
   if(!wheel?.open)return;wheel.close();pzFree('watch-wheel');
   if(focusFrom?.isConnected)focusFrom.focus({preventScroll:true});wheel.unit=null;wheel.innerHTML='';D()
 }
 function execute(k){
   const u=wheel.unit,pt=wheel.pt;if(!direct(u)||u!==S.sel){closeRing();return}
   const c=commands(u)[wheel.idx]?.list.find(x=>x.k===k);if(!c?.ok)return;
   closeRing();
   if(k==='@help'){select(cnRescue(),true);return}
   if(k==='@link'){sys='RADIO';render();return}
   if(k==='@stop'){cnHold(u);return}
   if(k==='@comm'){if(!commWait())comm();return}
   CN.tab='ord';umOpenMenu(u,pt,null);
   if(k==='@all')umPush({k:'all'});else umExec(k)
 }
 function guide(i){
   if(!i){lesson=0;pzFree('watch-tutorial');el('guide')?.remove();return}
   lesson=i;pzHold('watch-tutorial');
   const lines=[T('Sélectionnez une unité sur la carte ou dans Forces. Maj + clic en ajoute une autre.','Select a unit on the chart or in Forces. Shift-click to add another.'),
     T('Clic droit ou O ouvre les ordres et suspend la partie. Échap revient en arrière.','Right-click or O opens orders and pauses the game. Escape goes back.'),
     T('Un cercle gris reste inconnu. Ouvrez Contacts pour comparer les observations avant de décider.','A grey circle is unknown. Use Contacts to compare observations before deciding.')];
   el('guide')?.remove();root.insertAdjacentHTML('beforeend',`<aside id="wt-guide" role="dialog" class="wt-glass"><span class="wt-cap">${T('Prise en main','Quick start')} 0${i} / 03</span><p>${lines[i-1]}</p>${btn('skip','',T('Passer','Skip'))}${btn('next','',i===3?T('Terminer','Finish'):T('Suite','Next'),'','wt-accent')}</aside>`);
   el('guide').querySelector('[data-wt=next]').focus()
 }
 let bind=null;
 function click(k,v,b){
   switch(k){
     case 'deck':deck();break;
     case 'home':screenHome();break;
     case 'mission':disabled=false;umDispatch({a:'sc',v});break;
     case 'tutorial':umDispatch({a:'tuto'});break;
     case 'menu':openMenu();break;
     case 'brief':bfLive();break;
     case 'panel':openPanel(v);break;
     case 'pause':$('hState').click();break;
     case 'speed':umDispatch({a:'speed',v});break;
     case 'all':if(direct(S.sel)){CN.tab='cap';umOpenMenu(S.sel,null,b);umPush({k:'all'})}break;
     case 'dossier':if(S.sel&&(S.sel.visible||S.crises.includes(S.sel)&&WatchView.known(S.sel))){detail=S.sel;D()}break;
     case 'sys':sys=sys===v?'':v;break;
     case 'fold':collapsed=!collapsed;break;
     case 'clear':A.multi.clear();select(null);break;
     case 'multi':multi(v);break;
     case 'unit':case 'locate':select(S.units.find(u=>u.id===v),k==='locate');panelHTML();break;
     case 'contact':select([...S.ships,...S.crises].find(u=>String(u.id)===v),true);break;
     case 'crisis':select(S.crises.find(c=>String(c.id)===v),true);detail=S.sel;D();break;
     case 'event':{const m=eventItem=S.watchLog[+v];if(m?.point)centre(m.point);panelHTML();break}
     case 'recall':case 'rename':recall(v,k==='rename');break;
     case 'delete':delete groupData()[v];activeGroup=0;panelHTML();break;
     case 'savegroup':assign(el('num').value);break;
     case 'rotate':angle+=+v*.45;break;
     case 'ring':radial(null,true);break;
     case 'back':ringPage();break;
     case 'cancel':closeRing();break;
     case 'category':if(v==='7')closeRing();else ringPage(+v);break;
     case 'execute':execute(v);break;
     case 'center':centre(WatchView.known(S.sel)||current().find(v3dElig));break;
     case 'zoom':zoom(+v);break;
     case 'plus':case 'minus':V3D.zTo=clamp((V3D.zTo||cam.z)*(k==='plus'?1.35:1/1.35),minZ(),ZMAX);break;
     case 'cine':cine();break;
     case 'orbit':if(reduced()){notify('Animations réduites','Reduced motion');break}if(!V3D.on)zoom(3);A.orbit=!A.orbit;panelHTML();break;
     case 'shot':WatchView.shot(+v);break;
     case 'record':if(!V3D.on||V3D.k<.99){zoom(3);notify('Relancez la capture en vue 3D','Start recording once in 3D');break}if(!A.cine&&!WatchView.recording)cine();if(A.cine)WatchView.record();break;
     case 'legacy':disabled=S;leave();break;
     case 'guide':if(panel)openPanel(panel);guide(1);break;
     case 'skip':guide(0);break;
     case 'next':guide(lesson===3?0:lesson+1);break;
     case 'scale':A.scale=+v;keep('scale',v);setScale();panelHTML();break;
     case 'bind':bind=v;b.textContent='…';break
   }
   if(A.on){render();D()}
 }
 document.addEventListener('click',e=>{
   const b=e.target.closest?.('[data-wt]');if(!b)return;e.stopPropagation();e.preventDefault();
   const k=b.dataset.wt,v=b.dataset.val;if(b.getAttribute('aria-disabled')==='true'){if(el('wheel-help'))text('wheel-help',b.title);return}
   if(A.on&&(CW.cur||lesson&&!['skip','next'].includes(k)))return;
   ensureAudio();click(k,v,b)
 },true);
 document.addEventListener('change',e=>{
   const k=e.target.dataset.wchange;if(!k||!A.on)return;
   if(k==='filter')filter=e.target.value;else if(k==='domain')domain=e.target.value;
   else if(k==='reduce'){keep(k,e.target.checked?'1':'0');setScale();if(reduced())A.orbit=false}
   else if(k in A.layer){A.layer[k]=e.target.checked;keep(k,A.layer[k]?'1':'0')}
   panelHTML();D()
 });
 window.addEventListener('resize',fitRing);
 cv.addEventListener('wheel',()=>{if(A.on){V3D.zTo=0;camGoal=null}},true);
 document.addEventListener('keydown',e=>{
   const eat=()=>{e.stopImmediatePropagation();e.preventDefault()};
   if(!A.on){if(e.code==='Escape'&&$('wt-title')){eat();screenHome()}return}
   if(CW.cur||!$('over').hidden)return;
   const code=e.code,idx=Number(e.key);
   if(wheel.open){
     if(code==='Tab'||code==='Enter'||code==='Space'){e.stopPropagation();return}
     eat();
     if(code==='Escape'){wheel.idx===-1?closeRing():ringPage();return}
     const buttons=[...wheel.querySelectorAll('[data-wt=category],[data-wt=execute]')],i=buttons.indexOf(document.activeElement);
     if(idx>=1&&idx<=buttons.length)buttons[idx-1].click();
     if(code.startsWith('Arrow'))buttons[(i+buttons.length+(['ArrowRight','ArrowDown'].includes(code)?1:-1))%buttons.length]?.focus();return
   }
   if(bind){eat();if(/^Key[A-Z]$/.test(code)&&!['KeyH','KeyQ','KeyK','KeyR','KeyO','KeyF','KeyJ','KeyM'].includes(code)&&!Object.values(camKeys).includes(code)){camKeys[bind]=code;keep('keys',JSON.stringify(camKeys))}else notify('Touche réservée ou invalide','Reserved or invalid key');bind=null;panelHTML();return}
   if(e.target.matches('input,select,textarea')){e.stopPropagation();if(code==='Escape')e.target.blur();return}
   if(e.metaKey||e.ctrlKey||e.altKey||e.code==='Tab')return;
   if(lesson){if(code==='Escape'){eat();guide(0)}else if(code==='Tab'){eat();const buttons=[...el('guide').querySelectorAll('button')];buttons[(buttons.indexOf(document.activeElement)+1)%buttons.length]?.focus()}else if(code==='Space'||code==='Enter')e.stopPropagation();else eat();return}
   if(A.cine){
     eat();if(code==='KeyH'||code==='Escape')stopCine();
     if(code==='KeyQ'||code==='KeyK')WatchView.shot(code==='KeyQ'?2560:3840);
     if(code==='KeyR')WatchView.record();if(code==='Space')$('hState').click();return
   }
   if(UM.open)return;
   if(!direct(S.sel)&&['KeyE','KeyG','KeyP'].includes(code)){eat();return}
   if(code==='Escape'&&panel){eat();openPanel(panel);return}
   if(code==='Escape'&&S.sel&&!patrolEdit&&!buoyEdit&&!exclEdit&&!CONF){eat();select(null);A.multi.clear();return}
   const arrow=Object.keys(camKeys).find(k=>camKeys[k]===code)||code;
   if(arrow.startsWith('Arrow')&&!e.target.closest('#right,#left')){
     eat();camGoal=null;
     if(V3D.on)v3dKey(arrow,e.shiftKey);else{
       const step=100/cam.z;cam.x+=step*((arrow==='ArrowRight')-(arrow==='ArrowLeft'));cam.y+=step*((arrow==='ArrowDown')-(arrow==='ArrowUp'));clampCam()
     }return
   }
   if(e.shiftKey&&code==='F10'){eat();radial(null,true);return}
   if(/^F[1-4]$/.test(code)){eat();zoom(+code[1]-1);return}
   if(/^Digit[1-9]$/.test(code)&&groupData()[code[5]]){eat();recall(code[5]);return}
   const action={KeyF:'center',KeyO:'ring',KeyJ:'panel',KeyH:'cine',KeyR:'record',KeyQ:'shot',KeyK:'shot'}[code];
   if(action){eat();click(action,code==='KeyJ'?'log':code==='KeyQ'?2560:3840)}
 },true);
 return Object.assign(A,{sync,tick,leave,home,radial,noDossier,mapClick,notify,zoom,select,render,level})
})();
