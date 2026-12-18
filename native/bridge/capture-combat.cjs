const e=require("./engine.cjs"),fs=require("fs");
e.start("hc","FR",101);
let frames=[],s=e.snapshot(),assigned=false,authSeen=false,combatStart=null,combatEnd=false;
const choices=["auth","repli","facts","stand","deleg","wait","nego","fact","prot","resc","iso","publish","close","sweep"];
e.intent({action:"pause",enabled:false});
function add(phase,s,camera){frames.push({phase,camera,snapshot:s});}
for(let i=0;i<1900&&!e.snapshot().over;i++){
 s=e.snapshot();
 if(s.pendingCrisis){
   const c=s.crises.find(c=>c.id===s.pendingCrisis);
   const a=choices.map(x=>c.actions.find(y=>y.id===x&&y.ok&&(!y.confirmation||x==="auth"))).find(Boolean);
   if(a?.id==="auth"&&!authSeen){
     authSeen=true;combatStart=s.time;
     add("Alerte / dossier",s,1);
     if(!e.intent({action:"crisis_action",crisis:c.id,option:a.id,confirm:true}).ok)throw Error("auth failed");
     add("Autorisation en attente",e.snapshot(),1);
   }else if(a)e.intent({action:"crisis_action",crisis:c.id,option:a.id,confirm:a.confirmation});
   e.intent({action:"crisis_ack",crisis:c.id});
 }else if(!assigned){
   for(let j=0;j<20&&e.snapshot().convoy.commands?.some(c=>c.id==="esc"&&c.ok);j++)if(!e.intent({action:"convoy_command",option:"esc"}).ok)break;
   assigned=true;
 }
 if(!authSeen&&s.time>220&&s.time<240&&frames.length<6)add("Convoi sous escorte",s,3);
 if(combatStart!==null&&!combatEnd&&s.active&&!s.paused&&!s.pendingCrisis){
   const age=s.time-combatStart;
   if(age>0 && age<65){
      const seen=s.tracks.filter(t=>t.kind==="a").length;
      const events=s.defenseEvents.length;
      const label=events?"Interception / résultat":seen?"Pistes détectées":"Veille / autorisation";
      add(label,s,events?1:1);
   }
   if(age>=65){combatEnd=true;add("Escorte / bilan local",s,2);}
 }
 if(authSeen&&combatEnd)break;
 e.advance(combatStart!==null?120:600);
}
const terrain=e.terrain();
fs.writeFileSync("godot/tests/combat-replay.json",JSON.stringify({terrain,frames}));
console.log("frames",frames.length,frames.map(f=>[f.phase,Math.round(f.snapshot.time),f.snapshot.defenseEvents.length,f.snapshot.tracks.filter(t=>t.kind==="a").length]));
if(!frames.some(f=>f.phase==="Interception / résultat"))throw Error("No public interception");
