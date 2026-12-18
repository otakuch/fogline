"use strict";
const assert=require("node:assert/strict");const e=require("./engine.cjs");
let n=0;function check(v,label){assert.ok(v,label);n++;console.log("PASS",label)}
for(const country of ["FR","US"]){
 e.start("hc",country,101);
 let s=e.snapshot();
 check(s.country===country&&s.mission==="hc",country+" mission and country");
 check(s.units.length>0&&s.tracks.some(t=>t.kind==="h"),country+" real units and convoy");
 check(s.paused&&e.advance(30).done===0,country+" initial pause");
 check(s.tracks.every(t=>!Object.hasOwn(t,"truth")&&!Object.hasOwn(t,"sb")),country+" public fields");
 check(e.terrain().land.length>0,country+" real theatre coastline");
 if(s.pendingCrisis)e.intent({action:"crisis_ack",crisis:s.pendingCrisis});
 check(e.intent({action:"pause",enabled:false}).ok,country+" resume");
 check(e.advance(600).done===600&&e.snapshot().time>9.9,country+" actual engine steps");
 check(e.intent({action:"pause",enabled:true}).ok&&e.advance(30).done===0,country+" pause freezes simulation");
 let id=s.units[0].id;check(e.intent({action:"select",unit:id}).ok&&e.snapshot().selectedUnit===id,country+" real selection");
 check(!e.intent({action:"move",unit:id,x:-10,y:2}).ok,country+" rejects bounds");
 check(!e.intent({action:"engage",unit:id}).ok,country+" refuses unsupported engagement");
 let u=e.snapshot().units.find(u=>u.id===id);
 let res=e.intent({action:"move",unit:id,x:u.x+8,y:u.y+8});
 check(res.ok&&res.reason==="transmitted_to_engine",country+" movement forwarded to engine");
 check(e.intent({action:"pause",enabled:false}).ok,country+" resume after order");
 e.advance(600);
 let v=e.snapshot().units.find(u=>u.id===id);
 check(v&&Math.hypot(v.x-u.x,v.y-u.y)>0,country+" actual unit position changed");
}
console.log("RESULT",n+"/"+n);
