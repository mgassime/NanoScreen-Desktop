/* Portable Windows project schema 1. All I/O stays in this browser. */
'use strict';
globalThis.NSProject = (() => {
  const id = () => crypto.randomUUID();
  const now = () => new Date().toISOString();
  const encode = s => new TextEncoder().encode(s);
  const decode = b => new TextDecoder('utf-8',{fatal:true}).decode(b);
  const columns = {
    batches:'id project_id filename sheet digest source count created',
    records:'id project_id batch_id ordinal title abstract authors year journal doi pmid url source raw_json duplicate_of revision created',
    reviews:'record_id reviewer stage decision reason notes revision updated',
    resolutions:'record_id stage decision reason notes reviewer_a reviewer_b updated',
    audit:'id project_id action record_id reviewer before_json after_json created undone',
    dismissed_pairs:'project_id a b'
  };
  const names = Object.keys(columns);
  const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
  const refFields = 'title abstract authors year journal doi pmid url'.split(' ');
  const allowedSource = /^(csv|tsv|xls|xlsx|txt|ris|nbib|enw|bib|bibtex|medline|ciw|xml|json)$/;
  const modes = ['complete','lightweight','template','blinded','reviewer','readonly','decisions'];
  const assigned = d => ['reviewer','blinded'].includes(d.mode);
  const plain = obj => !!obj && typeof obj==='object' && !Array.isArray(obj);
  function check(ok,msg) { if(!ok) throw Error(msg); }
  function settings(s) {
    const o=JSON.parse(s);
    check(plain(o),'Invalid project settings.');
    const r=o.research;
    if(r!=null) {
      check(plain(r)&&(!r.reports||plain(r.reports))&&(!r.fieldRules||plain(r.fieldRules)),'Invalid research settings.');
      if(r.fields) check(Array.isArray(r.fields)&&r.fields.every(isField),'Invalid extraction fields.');
      if(r.searches) check(Array.isArray(r.searches)&&r.searches.every(plain),'Invalid search entries.');
      for(const report of Object.values(r.reports||{})) check(plain(report)&&(!report.values||plain(report.values)),'Invalid research report.');
    }
    return o;
  }
  const isField = s => typeof s==='string' && !!s.trim() && s.length<=100 && !['__proto__','constructor','prototype'].includes(s);
  function create(name) {
    const d={format:'NanoScreen Project',schema_version:1,mode:'complete',reviewer:'',base:{},
      project:{id:id(),name:name.trim().slice(0,200),created:now(),revision:1,settings:{
        mode:'ie',pico:'',inclusion:'',exclusion:'',include_keywords:'',exclude_keywords:'',
        reasons:['Wrong population','Wrong study design','Wrong intervention/exposure','Wrong outcome','Wrong topic / unrelated study','Not primary research','Full text unavailable','Other']
      }}};
    check(d.project.name,'Enter a project name.');
    for(const t of names)d[t]=[];
    return d;
  }
  function validate(d) {
    check(d?.format==='NanoScreen Project'&&d.schema_version===1,'Select a NanoScreen Desktop project or complete ZIP, not an application installer.');
    const p=d.project,mode=d.mode||'complete';
    check(modes.includes(mode),'Unknown project sharing mode.');
    check(plain(p)&&uuid.test(p.id)&&typeof p.name==='string'&&p.name.trim()&&typeof p.created==='string'&&Number.isSafeInteger(p.revision)&&typeof p.settings==='string','Invalid project header.');
    if(assigned(d)||mode==='decisions')check(typeof d.reviewer==='string'&&d.reviewer.trim()&&d.reviewer.length<=100,'Missing reviewer name.');
    for(const t of names) {
      const keys=columns[t].split(' ');
      check(Array.isArray(d[t]),'Missing project section: '+t);
      for(const row of d[t]) {
        check(plain(row)&&Object.keys(row).length===keys.length,'Unexpected fields in '+t+'.');
        for(const k of keys) {
          const v=row[k],num=['count','ordinal','revision','undone'].includes(k)||(k==='id'&&t==='audit');
          check(Object.hasOwn(row,k)&&(num?Number.isSafeInteger(v)&&v>=0:typeof v==='string'||v===null&&(k==='duplicate_of'||(t==='audit'&&k==='record_id'))),'Invalid '+t+' field: '+k);
        }
        if(keys.includes('project_id'))check(row.project_id===p.id,'Mixed project identities.');
      }
    }
    check(d.records.length<=200000,'Project exceeds the Desktop limit of 200,000 records.');
    if(mode==='template')check(names.every(t=>!d[t].length),'Nonempty template.');
    if(assigned(d)||mode==='decisions')check(!d.resolutions.length&&!d.audit.length&&!d.dismissed_pairs.length,'Unexpected reviewer package fields.');
    if(mode==='decisions')check(!d.records.length&&!d.batches.length,'Invalid decision file.');
    const batches=new Map(),records=new Map(),votes=new Set(),pairs=new Set();
    for(const b of d.batches) {
      check(uuid.test(b.id)&&!batches.has(b.id),'Invalid or repeated source ID.');
      batches.set(b.id,0);
    }
    for(const r of d.records) {
      check(uuid.test(r.id)&&!records.has(r.id)&&batches.has(r.batch_id),'Missing batch or repeated record.');
      check(plain(JSON.parse(r.raw_json)),'Invalid raw citation.');
      records.set(r.id,r);batches.set(r.batch_id,batches.get(r.batch_id)+1);
    }
    for(const b of d.batches)check(b.count===batches.get(b.id),'Source counts do not match the records.');
    for(const r of d.records)if(r.duplicate_of!==null)check(records.get(r.duplicate_of)?.duplicate_of===null,'Invalid duplicate link.');
    for(const t of ['reviews','resolutions'])for(const r of d[t]){
      const k=JSON.stringify([r.record_id,r.stage,r.reviewer]);
      check(uuid.test(r.record_id)&&(mode==='decisions'||records.has(r.record_id))&&!votes.has(k),'Missing record or repeated decision.');
      check(['title','fulltext'].includes(r.stage)&&['','include','exclude','maybe'].includes(r.decision),'Invalid decision or stage.');
      if(t==='reviews')check(r.reviewer.trim()&&r.reviewer.length<=100&&(!(assigned(d)||mode==='decisions')||r.reviewer===d.reviewer),'Invalid reviewer.');
      votes.add(k);
    }
    for(const pair of d.dismissed_pairs){
      const key=[pair.a,pair.b].sort().join(':');
      check(records.has(pair.a)&&records.has(pair.b)&&pair.a!==pair.b&&!pairs.has(key),'Invalid dismissed pair.');
      pairs.add(key);
    }
    check(plain(d.base??{}),'Invalid exchange history.');
    for(const [k,v] of Object.entries(d.base??{}))check(k.length<200&&Array.isArray(v)&&v.every(h=>/^[0-9a-f]{64}$/.test(h)),'Invalid revision history.');
    return d;
  }
  function assetPaths(d){
    return {records:new Set(d.records.map(r=>r.id)),batches:new Set(d.batches.map(b=>b.id))};
  }
  function validPath(path,ids){
    const pdf=/^PDFs\/([a-f0-9-]{36})\.pdf$/.exec(path);
    if(pdf)return ids.records.has(pdf[1]);
    const src=/^Sources\/([a-f0-9-]{36})\.([a-z0-9]+)$/.exec(path);
    return src&&allowedSource.test(src[2])&&ids.batches.has(src[1]);
  }
  async function read(bytes) {
    let raw=bytes, entries=new Map(),root='';
    if(bytes[0]===80&&bytes[1]===75) {
      entries=await NSZip.read(bytes);
      const names=[...entries.keys()].filter(k=>/(^|\/)project\.nanoscreen$/.test(k));
      check(names.length===1,'Choose a complete project ZIP with one project.nanoscreen manifest.');
      raw=entries.get(names[0]);root=names[0].slice(0,-'project.nanoscreen'.length);
    }
    check(raw.length<=256*1024*1024,'Project manifest exceeds 256 MB.');
    let obj;
    try{obj=JSON.parse(decode(raw).replace(/^\uFEFF/,''))}catch{throw Error('Choose a valid UTF-8 NanoScreen project JSON or ZIP.')}
    validate(obj);
    obj.project.settings=settings(obj.project.settings);
    obj.mode ||= 'complete'; obj.base ||= {};
    const files=new Map(),ids=assetPaths(obj);
    for(const [path,data] of entries) {
      if(!path.startsWith(root))continue;
      const k=path.slice(root.length);
      if(!validPath(k,ids))continue;
      if(k.startsWith('PDFs/'))check(String.fromCharCode(...data.subarray(0,5))==='%PDF-','An attached PDF is invalid.');
      files.set(k,new Blob([data],{type:k.startsWith('PDFs/')?'application/pdf':'application/octet-stream'}));
    }
    if(obj.assets!=null) {
      check(plain(obj.assets),'Missing file inventory.');
      for(const [path,size] of Object.entries(obj.assets))check(files.has(path)&&files.get(path).size===size,'A file is missing or incomplete. Import the complete ZIP with all attachments.');
    }
    delete obj.assets;
    if(obj.mode==='template'){obj.project.id=id();obj.mode='complete';}
    return {data:obj,files};
  }
  async function digest(value){
    const bytes=typeof value==='string'?encode(value):value;
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
  }
  // Match Desktop's sorted compact UTF-8 JSON for three-way review merges.
  function slot(r) {return r.stage?'v:'+r.record_id+':'+r.stage+':'+r.reviewer:'r:'+r.id}
  async function remember(d,row) {
    if(!row)return;
    const k=slot(row),o={};
    for(const field of (row.stage?['decision','notes','reason']:[...refFields].sort()))o[field]=row[field];
    const hash=await digest(JSON.stringify(o));
    const a=d.base[k]??=[];
    if(!a.includes(hash))a.push(hash);
  }
  async function pack(d,files,mode='complete',reviewer=''){
    const single=mode==='decisions',assignment=mode==='reviewer';
    check(!assigned(d)||single&&reviewer===d.reviewer,'Export only your assigned reviewer decisions.');
    const obj={format:'NanoScreen Project',schema_version:1,app_version:'4.2-pwa',exported:now(),
      mode,reviewer:single||assignment?reviewer:'',project:{...d.project,settings:single?'{}':JSON.stringify(d.project.settings)}};
    for(const k of names)obj[k]=single?[]:d[k];
    if(single)obj.reviews=d.reviews.filter(r=>r.reviewer===reviewer);
    if(assignment){
      const publicKeys=['mode','pico','inclusion','exclusion','include_keywords','exclude_keywords','reasons'];
      obj.project.settings=JSON.stringify(Object.fromEntries(publicKeys.map(k=>[k,d.project.settings[k]])));
      const counts=new Map(),source='Assigned references';
      obj.records=d.records.filter(r=>!r.duplicate_of).map((r,i)=>{
        counts.set(r.batch_id,(counts.get(r.batch_id)||0)+1);
        return {...r,source,raw_json:'{}',ordinal:i+1};
      });
      check(obj.records.length,'No active records to assign.');
      const ids=new Set(obj.records.map(r=>r.id));
      obj.batches=d.batches.filter(b=>counts.has(b.id)).map(b=>({...b,source,filename:source,sheet:'',digest:'',count:counts.get(b.id)}));
      obj.reviews=d.reviews.filter(v=>v.reviewer===reviewer&&ids.has(v.record_id));
      obj.audit=[];obj.resolutions=[];obj.dismissed_pairs=[];
    }
    obj.base={};
    for(const collection of [obj.records,obj.reviews]){
      for(let i=0;i<collection.length;i+=128){
        await Promise.all(collection.slice(i,i+128).map(async r=>{
          const k=slot(r);obj.base[k]=assignment?[]:[...(d.base?.[k]||[])];await remember(obj,r);
        }));
      }
    }
    validate(obj);
    settings(obj.project.settings);
    const entries=new Map();
    if(mode==='complete') {
      obj.assets={};let bytes=0;const ids=assetPaths(d);
      for(const [path,blob] of files){
        check(validPath(path,ids),'Invalid project file path.');
        bytes+=blob.size;check(bytes<=512*1024*1024,'Attachments exceed 512 MB. Use lightweight JSON.');
        obj.assets[path]=blob.size;
        entries.set(path,new Uint8Array(await blob.arrayBuffer()));
      }
    }
    const raw=encode(JSON.stringify(obj));
    check(raw.length<=256*1024*1024,'Project manifest exceeds 256 MB.');
    if(mode!=='complete')return raw;
    entries.set('project.nanoscreen',raw);
    return NSZip.write(entries);
  }
  function add(d,items,source,filename,hash=''){
    check(items.length&&d.records.length+items.length<=200000,'Select records within the 200,000 project limit.');
    const created=now(),batch={id:id(),project_id:d.project.id,filename,sheet:'',digest:hash,source,count:items.length,created};
    let ordinal=d.records.reduce((n,r)=>Math.max(n,r.ordinal),0);
    d.batches.push(batch);
    for(const raw of items) {
      const row={id:id(),project_id:d.project.id,batch_id:batch.id,ordinal:++ordinal,source,
        raw_json:JSON.stringify(raw),duplicate_of:null,revision:1,created};
      for(const k of refFields)row[k]=String(raw[k]??'').trim();
      d.records.push(row);
    }
    return batch;
  }
  function audit(d,action,reviewer='',record_id=null,before=null,after=null){
    const entry={id:(d.audit.at(-1)?.id||0)+1,project_id:d.project.id,action,record_id,reviewer,before_json:JSON.stringify(before),after_json:JSON.stringify(after),created:now(),undone:0};
    d.audit.push(entry);return entry;
  }
  function invalidate(d,record,stage) {
    d.resolutions=d.resolutions.filter(x=>x.record_id!==record||(stage!=='title'&&x.stage!==stage));
  }
  async function vote(d,record_id,reviewer,stage,decision,reason='',notes=''){
    const previous=d.reviews.find(r=>r.record_id===record_id&&r.reviewer===reviewer&&r.stage===stage);
    reason=decision==='exclude'?reason.trim():'';
    if(previous&&decision===previous.decision&&reason===previous.reason&&notes===previous.notes)return;
    await remember(d,previous);
    const next={record_id,reviewer,stage,decision,reason,notes,revision:(previous?.revision||0)+1,updated:now()};
    if((previous?.decision||'')!==decision||(previous?.reason||'')!==reason)invalidate(d,record_id,stage);
    audit(d,'review_saved',reviewer,record_id,previous??null,next);
    if(previous)Object.assign(previous,next);else d.reviews.push(next);
    return next;
  }
  return {id,now,create,read,validate,add,audit,pack,assigned,digest,vote,remember,invalidate,refFields,allowedSource,isField};
})();
