/* Judge only trusted local source in an isolated environment. A CommonJS
   module has ordinary code execution privileges. This is not a sandbox. */
'use strict';
const P=require('node:path'),fs=require('node:fs'),A=require('node:assert/strict'),crypto=require('node:crypto');
const bank=require('../pantry/courses.js');
const publicSuite=require('../start/probes.cjs');
const perturb=require('./perturb.cjs');
const rules=require('../brief/rules.json');
const W=require('./witness.json'),alt=require('./alternate.json'),recoveries=require('./recovery.json');
const base=process.argv[2]?P.resolve(process.argv[2]):P.join(__dirname,'../play/entry.js');
const api=require(base);
const judgements=process.argv[3]?JSON.parse(fs.readFileSync(P.resolve(process.argv[3]),'utf8')):{};
const rows=publicSuite(api);
const open=rows.reduce((a,v)=>a+v.pts,0);
A.equal(open,54);

function replay(row,goal,losses=0){
  const g=api.create(JSON.parse(JSON.stringify(bank[row.id-1])));
  const hash=crypto.createHash('sha256'),events=[];
  let t=0;
  for(const [n,m] of row.input) {
    A.ok(Number.isInteger(n)&&n>0&&n<500&&Number.isInteger(m)&&m>=0&&m<=15);
    for(let j=0;j<n;j++) {
      const tags=g.step(m),s=g.snapshot(),p=s.body;
      A.equal(++t,s.time);
      if(tags.length)events.push([t,...tags]);
      const frame=[m,p.x,p.y,p.vx,p.vy,p.floor,s.phase,s.time,s.bag,s.broken,s.deaths,s.freeze,Number(!!s.checkpoint),Number(s.finished)];
      hash.update(frame.join(',')+'\n');
    }
  }
  const s=g.snapshot(),course=bank[row.id-1];
  A.equal(t,row.frames);A.equal(s.deaths,losses);A.equal(s.sweets,goal);
  A.ok(s.finished&&s.ready);
  A.equal(s.seals,course.items.filter(a=>a[0]==='seal').length);
  A.equal(!!s.checkpoint,!!course.save);
  if(goal===3){
    A.equal(hash.digest('hex'),row.traceSHA256,'trajectory mismatch '+row.id);
    A.deepEqual(events,row.events);
  }
}

const rigorous={
  T16(){
    A.equal(bank.length,12);A.equal(W.length,12);
    for(const [k,v] of W.entries()){A.equal(v.id,k+1);replay(v,3);}
    A.equal(recoveries.length,9);
    for(const [k,v] of recoveries.entries()){A.equal(v.id,k+4);replay(v,3,1);}
  },
  T17(){replay(alt,0);},
  T18(){
    // Each character is the first terminal outcome or end of the input window.
    // A = finished with all three sweets, P = spike, S = syrup, U = still running.
    const table=perturb(api.create).map(r=>r.slice(1).map(tag=>
      ({'finish-3':'A',spike:'P',syrup:'S',unfinished:'U'})[tag]||'?').join(''));
    A.deepEqual(table,['ASAAS','APPAP','SSAUS','SSAAS','SSAAS','ASAAS',
      'SSPAS','SSAAS','SSAAS','SSAAS','SSSAS','SSPAS']);
  }
};
for(const {code,pts,title,needs} of rules.extra){
  const r={code,pts,title,needs,pass:false};
  try{rigorous[code]();r.pass=true;}catch(e){r.error=e.message.slice(0,430);}
  rows.push(r);
}

const points=arr=>arr.reduce((a,x)=>a+(x.pass===true?x.pts:0),0);
const auto=points(rows);
const automaticFailed=rows.some(r=>!r.pass);
A.equal(rows.reduce((a,v)=>a+v.pts,0),68);
A.equal(rules.manual.reduce((a,v)=>a+v.pts,0),32);
const manualEntries=rules.manual.map(v=>v.code);
for(const k of Object.keys(judgements))A.ok(manualEntries.includes(k),'unknown review item');
for(const {code,pts,title,needs} of rules.manual){
  const entry=judgements[code];
  let pass=null;
  if(entry&&entry.pass!==null){
    A.equal(typeof entry.pass,'boolean','pass must be true, false or null');
    A.ok(typeof entry.evidence==='string'&&entry.evidence.trim().length>=6,code+' requires a specific observation and evidence');
    pass=entry.pass;
  }
  rows.push({code,pts,title,needs,pass});
}
const pending=rows.filter(r=>r.pass===null);
for(const r of rows){
  console.log(r.pass===null?'PENDING':r.pass?'PASS':'FAIL',r.code,String(r.pts).padStart(2),r.needs.join('/'),r.title,r.error||'');
}
console.log('AUTOMATIC',auto,'/68');
const total=points(rows),blocked=rules.must.filter(k=>!rows.find(r=>r.code===k&&r.pass));
if(pending.length){
  console.log('REVIEW INCOMPLETE',pending.length,'items. No final score.');
  if(automaticFailed)process.exitCode=1;
} else {
  const ok=total>=rules.minimum&&!blocked.length;
  console.log('FINAL',total,'/100',ok?'ACCEPT':'REVISE','unmet gates',blocked.join(',')||'-');
  if(!ok)process.exitCode=1;
}
