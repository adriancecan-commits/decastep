import * as C from "./core.js";import {parse} from "./quick.js";import assert from "node:assert";
C.setNow(()=>new Date(2026,11,26,10,12));const eq=assert.deepStrictEqual;
const S={t:{},d:{},g:{},m:{premium:true,planStart:"2026-12-20",planYear:2036}};const N=o=>{const t=C.newNote(o);S.t[t.id]=t;return t};
// repeat
eq(C.nextOcc("2027-01-31",{freq:"monthly",mday:31}),"2027-02-28");eq(C.nextOcc("2027-02-28",{freq:"monthly",mday:31}),"2027-03-31");
eq(C.nextOcc("2028-02-29",{freq:"yearly",mday:29}),"2029-02-28");eq(C.nextOcc("2026-12-26",{freq:"weekly",byday:["MO","WE"]}),"2026-12-28");
eq(C.nextOcc("2026-12-28",{freq:"weekly",interval:2,byday:["MO"]}),"2027-01-11");
let r=N({title:"rutina",date:"2026-12-24",repeat:{freq:"daily",interval:1}});
assert(C.onDay(S,"2026-12-27").some(x=>x.id===r.id));Object.assign(S.t,C.tick(S,r.id,"2026-12-26"));   // tick ends it
assert(S.t[r.id].done&&S.t[r.id].date==="2026-12-26"&&!C.onDay(S,"2026-12-27").length);
r=N({title:"salariu",date:"2026-12-25",repeat:{freq:"monthly",interval:1,goOn:true,mday:25}});Object.assign(S.t,C.tick(S,r.id,"2026-12-25"));eq([S.t[r.id].date,S.t[r.id].history,S.t[r.id].done],["2027-01-25",["2026-12-25"],false]);
Object.assign(S.t,C.tick(S,r.id,"2026-12-25"));eq([S.t[r.id].date,S.t[r.id].history],["2026-12-25",[]]);           // untick
// folder decides the goal
S.g={root:C.newGoal({id:"root",parent:"",kind:"root"}),b:C.newGoal({id:"b",kind:"branch",title:"Carieră",order:1}),x:C.newGoal({id:"x",parent:"b",due:"2027-06-30",start:"2026-12-20"}),y:C.newGoal({id:"y",parent:"x",due:"2027-03-31"})};
S.d={f:C.newFolder({id:"f",name:"Studio",goal:"x"}),s:C.newFolder({id:"s",name:"Clienți",parent:"f"}),z:C.newFolder({id:"z",name:"Anna",parent:"s"})};
const a=N({dosar:"z",title:"a"}),b=N({dosar:"s",goal:"y",title:"b"}),c=N({title:"inbox",goal:"b"}),e=N({dosar:"s",goal:"b",title:"e",done:true});
const al=C.align(S);eq(Object.keys(al).sort(),[a.id,e.id].sort());eq(al[a.id].goal,"x");Object.assign(S.t,al);
let P=C.plan(S);eq(P.count("x"),[1,3]);eq(P.years[0],2027);eq(P.years.at(-1),2036);eq(P.pace(S.g.x).k,"ok");eq(P.progress("x"),.25);  // stage y 0, own 1 of 2
eq(C.canMove(S,"f","z"),false);eq(C.canMove(S,"s",null),true);eq(C.level(S,"z"),3);
// quick entry
const q=(x,l)=>{const p=parse(x,l,S);return [p.title,p.date,p.time??null]};
eq(q("mâine la 10 sună @Anna despre ofertă","ro"),["Sună @Anna despre ofertă","2026-12-27","10:00"].slice());
eq(q("tomorrow at 10:00 call @Anna","en"),["Call @Anna","2026-12-27","10:00"]);eq(q("Freitag um 18:00 Essen mit @Leo","de"),["Essen mit @Leo","2027-01-01","18:00"]);
eq(q("demain à 10h appeler @Anna","fr"),["Appeler @Anna","2026-12-27","10:00"]);eq(q("viernes a las 18:00 cena","es"),["Cena","2027-01-01","18:00"]);eq(q("завтра в 10:00 позвонить","ru"),["Позвонить","2026-12-27","10:00"]);
eq(q("15 martie 2027 factura","ro"),["Factura","2027-03-15",null]);eq(q("livrare la 20 tone","ro"),["Livrare la 20 tone",undefined,null]);
let p=parse("in fiecare luni la 9 ședință 30 min #birou !!","ro",S);eq([p.title,p.repeat.byday,p.date,p.time,p.duration,p.tags,p.priority],["Ședință",["MO"],"2026-12-28","09:00",30,["birou"],2]);
eq(parse("Factura Clienți martie","ro",S).dosar,"s");
console.log("toate testele au trecut");
