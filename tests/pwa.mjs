// Run with Node.js 22 or newer: node tests/pwa.mjs
import {readFile} from 'node:fs/promises';
import ok from 'node:assert/strict';
import '../website/app/zip.js';
import '../website/app/formats.js';
import '../website/app/match.js';
import '../website/app/flow.js';
import '../website/app/project.js';
const csv=await readFile(new URL('../examples/NanoScreen-Practice.csv',import.meta.url),'utf8');

const encode=s=>new TextEncoder().encode(s);
const P=NSProject;
const project=P.create('Training · Δ');
const refs=await NSFormats.parse('demo.csv',encode(csv));
ok(refs.length===8,'Expected eight synthetic studies.');
const batch=P.add(project,refs,'Training A','Training.csv',await P.digest(csv));
const hits=await NSMatch.find(project.records,90);
ok(hits.pairs.length===1,'Expected one duplicate pair.');
const citations=NSMatch.parse(refs.map((r,i)=>(i+1)+'. '+r.authors+'. '+r.title+'. '+r.year+'.').join('\n'));
ok((await NSMatch.explore(project.records,citations)).filter(Boolean).length===8,'Group authors and numbered citations.');
const [a,b]=project.records;
b.duplicate_of=a.id;
await P.vote(project,a.id,'Reviewer 1','title','include','','Initial review');
await P.vote(project,a.id,'Reviewer 2','title','exclude','Wrong topic','Review by second reader');
await P.vote(project,a.id,'Reviewer 1','fulltext','include');
project.resolutions.push({record_id:a.id,stage:'title',decision:'include',reason:'',notes:'Agree to include',reviewer_a:'Reviewer 1',reviewer_b:'Reviewer 2',updated:P.now()});
project.project.settings.research={fields:['Outcome'],reports:{[a.id]:{study:'A01',status:'retrieved',values:{Outcome:'Glucose'}}}};
const pdf='PDFs/'+a.id+'.pdf';
const files=new Map([[pdf,new Blob(['%PDF-1.4\nsynthetic attachment'])],['Sources/'+batch.id+'.csv',new Blob([csv])]]);
const archive=await P.pack(project,files);
const recovered=await P.read(archive);
ok(recovered.files.size===2&&recovered.files.get(pdf).size===files.get(pdf).size,'Attachment inventory.');
ok(recovered.data.project.id===project.project.id&&recovered.data.records[1].duplicate_of===a.id,'Retain Windows project and citation identifiers.');
const flow=NSFlow.summarize(recovered.data,'Reviewer 1');
ok(flow.counts.included===1&&flow.counts.studies===1&&flow.counts.active===7,'PRISMA counts.');
ok(NSFlow.svg(flow).includes('<svg')&&NSFlow.rows(flow).length>0,'Flow exports.');
const light=await P.read(await P.pack(project,files,'lightweight'));
ok(light.files.size===0&&light.data.reviews.length===3,'Lightweight export.');
const review=await P.read(await P.pack(project,files,'reviewer','Reviewer 1'));
ok(review.data.records.length===7&&review.data.reviews.length===2&&review.data.records.every(r=>r.raw_json==='{}'),'Assignment redaction.');
ok(!review.data.audit.length&&!review.data.project.settings.research&&!review.data.resolutions.length&&!review.files.size,'Assignment privacy.');
await P.vote(review.data,a.id,'Reviewer 1','fulltext','maybe','','Double check');
const decisions=await P.read(await P.pack(review.data,review.files,'decisions','Reviewer 1'));
ok(!decisions.data.records.length&&decisions.data.reviews.length===2&&decisions.data.reviews.every(v=>v.reviewer==='Reviewer 1'),'Decisions only.');
ok(decisions.data.base['v:'+a.id+':fulltext:Reviewer 1'].length===2,'Retain revision ancestry.');
async function rejects(fn){
  try{await fn()}catch{return}
  throw Error('Unexpectedly accepted invalid input.');
}
await rejects(()=>P.pack(review.data,review.files,'complete'));
const entries=await NSZip.read(archive);
entries.delete(pdf);
await rejects(()=>P.read(NSZip.write(entries)));
const damaged=archive.slice();damaged[88]^=8;
await rejects(()=>P.read(damaged));
light.data.records[1].duplicate_of=light.data.records[1].id;
await rejects(()=>P.pack(light.data,light.files,'lightweight'));
await P.vote(project,a.id,'Reviewer 1','title','maybe');
ok(!project.resolutions.length,'Invalidate a superseded adjudication.');

console.log('Offline project exchange and review checks passed.');
