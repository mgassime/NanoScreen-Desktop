'use strict';
(()=>{


  const P=NSProject, S=NSStore, F=NSFormats, $=id=>document.getElementById(id);
  const esc=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
  const words=s=>String(s??'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);
  const unique=a=>[...new Set(a)], val=id=>$(id)?.value?.trim()||'';
  const need=(ok,msg)=>{if(!ok)throw Error(msg)};
  const btn=(action,label,id='',cls='')=>`<button type="button" data-do="${esc(action)}" data-id="${esc(id)}" class="${esc(cls)}">${esc(label)}</button>`;
  const go=(key,label,cls)=>btn('go',label,key,cls);
  const pill=(s,cls='')=>`<span class="pill ${cls}">${esc(s||'Pending')}</span>`;
  const field=(id,label,value='',type='text',extra='')=>`<label>${esc(label)}${type==='area'?`<textarea id="${id}" ${extra}>${esc(value)}</textarea>`:`<input id="${id}" type="${type}" value="${esc(value)}" ${extra}>`}</label>`;
  const select=(id,label,choices,value)=>`<label>${esc(label)}<select id="${id}">${choices.map(x=>{const [k,t]=Array.isArray(x)?x:[x,x];return `<option value="${esc(k)}"${k===value?' selected':''}>${esc(t)}</option>`}).join('')}</select></label>`;
  const panel=(body,cls='')=>`<section class="card ${cls}">${body}</section>`;
  const bar=(...body)=>`<div class="bar">${body.join('')}</div>`;
  const title=(name,actions='',kicker='Systematic review')=>`<div class="heading"><div><small>${esc(kicker)}</small><h1>${esc(name)}</h1></div>${bar(actions)}</div>`;
  const note=t=>`<p class="muted">${esc(t)}</p>`;
  const line=(a,b='')=>`<div class="line"><div>${a}</div>${bar(b)}</div>`;
  const stamp=s=>new Date(s).toLocaleString();
  const fileInput=(id,label,accept)=>`<label>${esc(label)}<input type="file" id="${id}" accept="${accept}"></label>`;
  const empty=msg=>panel(`<h3>${esc(msg)}</h3>`,'empty');
  const modal=$('modal'), main=$('main'), side=$('side');
  let d,files,meta,state,user,config,db=[],view='home',timer,busy=false,installEvent,flowURL;
  let records,active,byVote,finals,flags,protectedIds,imports,scan,draft,undo,second,stage='title',queue=[],cursor=0,qmode='pending',qsearch='',lib={};
  const pages={overview:'Overview',library:'References',duplicates:'Duplicates',explore:'Citation Explorer',title:'Title & abstract',fulltext:'Full text',agreement:'Agreement',study:'Reports & extraction',flow:'PRISMA flow',log:'Search log',exchange:'Import & export',settings:'Review settings',history:'Activity'};
  const icons=['◫','▤','◈','⌕','✓','▧','⇄','▦','◇','≡','⇅','⚙','◷'];
  const single=()=>P.assigned(d), locked=()=>d.mode==='readonly', manage=()=>!locked()&&!single();
  const access=()=>need(manage(),'This project is restricted. Open a complete copy to make this change.');
  const pathPDF=r=>'PDFs/'+r.id+'.pdf';
  const research=()=>config.research||{};
  const report=r=>research().reports?.[r.id]||{};
  const fields=()=>research().fields||['Study design','Country','Population','Sample size','Outcomes','Results'];
  const reasons=()=>Array.isArray(config.reasons)?config.reasons.map(String):words(config.reasons);
  const verdict=(r,s,u=user)=>byVote.get(r.id+s+u)||{};
  const actual=(r,s)=>finals.get(r.id+s)||verdict(r,s);
  const flagged=(r,s)=>flags.get(r.id+s)||{};
  const pairKey=(a,b)=>[a,b].sort().join(':');
  const summary=()=>NSFlow.summarize(d,user);
  function index(){
    config=d.project.settings;user=state.reviewer;
    records=new Map(d.records.map(r=>[r.id,r]));active=d.records.filter(r=>!r.duplicate_of);
    byVote=new Map(d.reviews.map(r=>[r.record_id+r.stage+r.reviewer,r]));
    finals=new Map(d.resolutions.map(r=>[r.record_id+r.stage,r]));
    flags=new Map();
    protectedIds=new Set([...d.reviews,...d.resolutions].map(r=>r.record_id));
    for(const a of d.audit)if(!a.undone&&['flags_title','flags_fulltext'].includes(a.action)){
      try{
        const x=JSON.parse(a.after_json)||{};
        if(a.reviewer===user)flags.set(a.record_id+a.action.slice(6),x);
        if(x.flag||x.bookmark)protectedIds.add(a.record_id);
      }catch{}
    }
    for(const r of active)if(files.has(pathPDF(r))||research().reports?.[r.id])protectedIds.add(r.id);
    for(const r of d.records)if(r.duplicate_of)protectedIds.add(r.duplicate_of);
  }
  function toast(msg,bad=false){
    const n=$('notice');n.textContent=msg;n.className=bad?'bad':'';n.hidden=false;
    clearTimeout(timer);timer=setTimeout(()=>n.hidden=true,bad?7500:3400);
  }
  function popup(label,body,confirmButton=''){
    modal.innerHTML=`<div class="heading"><h2 id="dialog-title">${esc(label)}</h2>${btn('close','Close')}</div>${body}<div class="bar end">${confirmButton}</div>`;
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
  }
  const close=()=>{if(modal.open)modal.close();modal.innerHTML='';imports=null};
  function download(body,name,mime='application/octet-stream'){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(body instanceof Blob?body:new Blob([body],{type:mime}));
    a.download=name.replace(/[^\p{L}\p{N}._ -]/gu,'_');document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }
  const readFile=async(f,max=32)=>{
    need(f&&f.size>0,'Select a nonempty file first.');
    need(f.size<=max*1024*1024,`File exceeds ${max} MB.`);
    return new Uint8Array(await f.arrayBuffer());
  };
  async function save(message='',attachments=false){
    try{
      if(manage())d.project.revision++;
      meta=await S.write({...meta,name:d.project.name,count:d.records.length},state,attachments?files:null);
      index();if(message)toast(message);
    }catch(err){
      close();await openSlot(meta.slot);throw Error('Change was not saved. '+err.message);
    }
  }
  function reset(){
    undo=scan=draft=second=undefined;cursor=0;qsearch='';qmode='pending';lib={page:0,search:'',filter:'active',batch:''};stage='title';
  }
  async function openSlot(slot){
    const loaded=await S.open(slot);({state,files,meta}=loaded);d=state.data;reset();index();navigate('overview');
  }
  async function addProject(data,assets=new Map(),name=''){
    const people=unique(data.reviews.map(r=>r.reviewer));
    if(!name)name=data.reviewer||people[0]||'Reviewer 1';
    const reviewers=P.assigned(data)?[data.reviewer]:unique([name,...people]);
    const item={slot:P.id(),version:0,name:data.project.name,count:data.records.length,archived:false};
    await S.write(item,{data,reviewers,reviewer:reviewers[0]},assets);close();await openSlot(item.slot);
  }
  async function home(){
    db=await S.list();reset();d=state=files=meta=null;view='home';draw();
  }
  function navigate(key){
    need(!single()||['overview','title','fulltext','exchange'].includes(key),'This page is unavailable in an assignment.');
    view=key;
    if(['title','fulltext'].includes(key)){stage=key;qmode='pending';cursor=0;qsearch=''}
    if(['study','library'].includes(key))lib={page:0,search:'',filter:key==='study'?'eligible':'active',batch:''};
    draw();main.focus({preventScroll:true});window.scrollTo(0,0);
  }
  function draw(){
    side.classList.remove('show');$('navtoggle').setAttribute('aria-expanded','false');
    $('current').textContent=d?d.project.name:'';
    document.title=(d?pages[view]+' · '+d.project.name:'My projects')+' · NanoScreen';
    side.innerHTML=`<nav>${btn('home','‹   All projects','','home')}`+
      (d?`<small>${esc(locked()?'Read only':single()?'Assignment':'Screening as')}</small>`+
      (single()?`<p>${esc(user)}</p>`:btn('reviewers',user+'   ▾','','person'))+
      Object.entries(pages).map(([k,label],i)=>single()&&!['overview','title','fulltext','exchange'].includes(k)?'':
      (['overview','title','study','exchange'].includes(k)?`<small>${({overview:'Prepare',title:'Screen',study:'Synthesize',exchange:'Project'})[k]}</small>`:'')+
      `<button data-do="go" data-id="${k}" ${k===view?'aria-current="page"':''}><span>${icons[i]}</span>${esc(label)}</button>`).join(''):
      `<small>On this device</small>${btn('new','＋   New project')}${btn('importProject','⇅   Import project')}${btn('practice','◇   Try a practice review')}`)+
      `<small>Support</small>${btn('help','Help & shortcuts')}${btn('install','Installation guide')}</nav>`;
    if(flowURL){URL.revokeObjectURL(flowURL);flowURL=null}
    main.innerHTML=({home:dashboard,overview,library,duplicates,explore,title:screen,fulltext:screen,agreement,study:library,log:searchLog,flow,exchange,settings,history:activity})[view]();
    if(view==='explore'&&draft)main.querySelector('[data-do="pick"][aria-current="true"]')?.scrollIntoView({block:'nearest'});
  }
  function dashboard(){
    const projects=archived=>db.filter(m=>!!m.archived===archived).map(m=>panel(line(
      `<h3>${esc(m.name)}</h3>${note(`${m.count} references · ${stamp(m.modified)} · ${m.slot.slice(0,6)}`)}`,
      (archived?btn('delete','Delete',m.slot,'danger'):'')+btn('archive',archived?'Restore':'Archive',m.slot)+(archived?'':btn('open','Open',m.slot,'primary'))))).join('');
    return title('My projects',btn('importProject','Import project')+btn('new','＋ New project','','primary'),'Private workspace')+
      (!db.some(m=>!m.archived)?panel(`<small>Getting started</small><h2>From a list of studies to a review</h2><p>Start with references, open a Windows project or practice on eight fictional vitamin D records. Try removing a duplicate and screening with the keyboard.</p>${bar(btn('practice','Start practice review','','primary'),btn('help','See shortcuts'))}`,'welcome'):'')+
      projects(false)+(db.some(x=>x.archived)?`<details><summary>Archived projects</summary>${projects(true)}</details>`:'')+
      panel(`<h3>Local storage · ${esc(location.host)}</h3>${note('Projects stay in this browser profile on this device. Clearing site data, private browsing or storage cleanup can remove your work. Keep regular ZIP backups. Other addresses and devices have separate storage.')}${bar(btn('persist','Request persistent storage'),btn('install','How to install'))}`);
  }
  function stats(items){return `<div class="stats">${items.map(([a,b])=>`<div><strong>${esc(a)}</strong><span>${esc(b)}</span></div>`).join('')}</div>`}
  function overview(){
    const c=summary().counts;
    return title(d.project.name,go('exchange','Export project')+(manage()?btn('importRefs','Import references','','primary'):''),locked()?'Read only':single()?'Assigned reviewer':'Review dashboard')+
      stats([[c.imported,'Imported'],[c.duplicates,'Duplicates'],[c.active,'Unique records'],[c.included,'Included reports']])+
      `<div class="grid">${[['title',c.screened,c.active,c.maybe_title],['fulltext',c.assessed,c.sought,c.awaiting]].map(([k,n,total,held])=>panel(`<small>${esc(user)}</small><h2>${pages[k]}</h2><progress value="${n}" max="${total||1}"></progress>${note(`${n} of ${total} ${k==='title'?'screened':'assessed'} · ${held} ${k==='title'?'maybe':'awaiting decision'}`)}${go(k,locked()?'Review decisions':'Open queue','primary')}`)).join('')}</div>`+
      panel(`<h2>Eligibility criteria</h2>${criteria()}${manage()?go('settings','Edit criteria'):''}`)+
      (!single()?panel(`<h2>Sources</h2>${d.batches.map(b=>line(`<b>${esc(b.source)}</b>${note(b.filename+' · '+b.count+' records')}`,manage()?btn('rename','Rename',b.id):'')).join('')||note('Add a citation file or a manual reference to begin.')}${bar(go('library','View references'),go('duplicates','Find duplicates'),go('explore','Explore citations'))}`):'');
  }
  function criteria(){
    return [['Question / PICO',config.pico],['Include',config.inclusion],['Exclude',config.exclusion]].filter(x=>x[1]).map(([k,v])=>`<p class="pre"><b>${k}</b><br>${esc(v)}</p>`).join('')||note('No criteria have been recorded.');
  }



  function cite(r){
    return `<small>#${esc(r.ordinal)} · ${esc(r.source)}</small><h3>${esc(r.title||'Untitled reference')}</h3>${note([r.authors,r.journal,r.year,r.doi,r.pmid&&'PMID '+r.pmid].filter(Boolean).join(' · '))}`;
  }
  function paging(n,page){
    return bar(page>0?btn('page','‹ Previous',page-1):'',note(`${n?1+page*30:0}–${Math.min(n,page*30+30)} of ${n}`),n>(page+1)*30?btn('page','Next ›',page+1):'');
  }
  const inFull=r=>actual(r,'title').decision==='include';
  const included=r=>inFull(r)&&actual(r,'fulltext').decision==='include'&&report(r).status!=='missing';
  function library(){
    const study=view==='study';
    const items=d.records.filter(r=>{
      if(lib.batch&&r.batch_id!==lib.batch)return false;
      if(lib.filter==='duplicates'? !r.duplicate_of:lib.filter!=='all'&&r.duplicate_of)return false;
      if(lib.filter==='eligible'&&!inFull(r)||lib.filter==='included'&&!included(r)||lib.filter==='missing'&&report(r).status!=='missing'||lib.filter==='pdf'&&!files.has(pathPDF(r)))return false;
      return searchMatch(r,lib.search);
    });
    if(items.length<=lib.page*30)lib.page=0;
    return title(pages[view],manage()?(study?go('settings','Extraction fields'):btn('edit','Manual entry')+btn('importRefs','Import references','','primary')):'')+
      panel(bar(field('search','Search',lib.search,'search','placeholder="Title, author, DOI…"'),select('filter','Show',[['active','All active'],['eligible','Passed title screening'],['included','Included full texts'],['missing','Unavailable'],['pdf','PDF attached'],['duplicates','Duplicates'],['all','All records']],lib.filter),select('batch','Source',[['','All sources'],...d.batches.map(b=>[b.id,b.source])],lib.batch),btn('filter','Apply','','primary')))+
      paging(items.length,lib.page)+items.slice(lib.page*30,lib.page*30+30).map(r=>{
        const info=report(r);
        return panel(cite(r)+bar(r.duplicate_of?pill('Duplicate of #'+records.get(r.duplicate_of)?.ordinal,'warn'):'',
          pill('Title · '+(actual(r,'title').decision||'pending')),pill('Full text · '+(actual(r,'fulltext').decision||'pending')),
          study?pill(info.study||'No study ID')+pill(info.status||'pending')+pill(info.extractionStatus||'not_started'):'')+
          bar(btn('edit',manage()?'View / edit':'View',r.id),btn('report','Report & data',r.id,study?'primary':''),
            files.has(pathPDF(r))?btn('pdf','Open PDF',r.id):'',
            manage()?(r.duplicate_of?btn('restore','Restore',r.id):btn('from','Explore citations',r.id)):''));
      }).join('')+(items.length?'':empty('No references match this view.'))+(items.length>30?paging(items.length,lib.page):'');
  }
  function searchMatch(r,s){
    return !s||[r.title,r.abstract,r.doi,r.pmid,r.journal,r.authors,r.year,r.ordinal,report(r).study].some(x=>String(x??'').toLowerCase().includes(s.toLowerCase()));
  }
  function edit(id){
    const r=records.get(id)||{};
    popup(id?'Reference #'+r.ordinal:'Add a reference',
      (id?'':field('source','Source','Manual entry'))+
      P.refFields.map(k=>field('ref-'+k,k.toUpperCase(),r[k],['title','abstract'].includes(k)?'area':'text')).join('')+
      (id?`<details><summary>Original fields</summary><p class="pre">${esc(JSON.stringify(JSON.parse(r.raw_json),null,2))}</p></details>`:''),
      manage()?btn('saveRef','Save reference',id,'primary'):'');
  }
  async function saveRef(id){
    access();const data=Object.fromEntries(P.refFields.map(k=>[k,val('ref-'+k)]));
    need(data.title||data.doi||data.pmid,'Enter a title, DOI or PMID.');
    if(id){
      const r=records.get(id);await P.remember(d,r);
      d.dismissed_pairs=d.dismissed_pairs.filter(p=>p.a!==id&&p.b!==id);
      P.audit(d,'citation_edited',user,id,{...r},data);Object.assign(r,data);r.revision++;
    }else{
      const batch=P.add(d,[data],val('source')||'Manual entry','manual.json');
      P.audit(d,'manual_reference',user,d.records.at(-1).id,null,batch);
    }
    scan=null;close();await save('Reference saved.');draw();
  }
  async function previewRefs(){
    access();const file=$('refs').files[0],raw=await readFile(file);
    const rows=await F.parse(file.name,raw),hash=await P.digest(raw);
    need(rows.length,'No references found. Check the file and its headings.');
    imports={rows,hash,file};
    popup('Review import',`<h3>${rows.length} references</h3>`+
      (d.batches.some(b=>b.digest===hash)?`<p class="warning">This exact file was previously imported. Continuing will add a second copy.</p>`:'')+
      field('source','Source label',file.name.replace(/\.[^.]+$/,''))+
      `<label class="check"><input type="checkbox" id="keepFile" checked> Keep the original file in complete backups</label>`+
      note('Preview of up to five records. Run Duplicates after import to check for overlaps.')+
      rows.slice(0,5).map(r=>line(esc(r.title||r.doi||r.pmid),esc(r.year))).join(''),
      btn('confirmRefs','Import all','','primary'));
  }
  async function confirmRefs(){
    access();const {rows,hash,file}=imports,ext=file.name.split('.').pop().toLowerCase();
    const source=val('source');need(source,'Enter a source label.');
    const batch=P.add(d,rows,source,file.name,hash);
    if($('keepFile').checked&&P.allowedSource.test(ext))files.set('Sources/'+batch.id+'.'+ext,file);
    P.audit(d,'references_imported',user,null,null,batch);scan=null;close();await save(`Imported ${rows.length} references.`,true);navigate('library');
  }
  function highlight(text){
    const pos=words(config.include_keywords),neg=words(config.exclude_keywords);
    const terms=unique([...pos,...neg]).filter(k=>k.length<=100).slice(0,120).sort((a,b)=>b.length-a.length);
    if(!terms.length)return esc(text);
    const re=new RegExp('('+terms.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','gi');
    const red=new Set(neg.map(k=>k.toLowerCase()));
    return String(text||'').split(re).map((part,i)=>i%2?`<mark class="${red.has(part.toLowerCase())?'negative':''}">${esc(part)}</mark>`:esc(part)).join('');
  }
  function screen(){
    queue=active.filter(r=>{
      if(stage==='fulltext'&&!inFull(r))return false;
      const v=verdict(r,stage).decision||'pending';
      return (qmode==='all'||qmode===v||flagged(r,stage)[qmode])&&searchMatch(r,qsearch);
    });
    cursor=Math.min(Math.max(0,cursor),Math.max(0,queue.length-1));
    const r=queue[cursor];
    const top=title(pages[view],(undo?btn('undo','Undo last vote · U'):'')+btn('help','Shortcuts'),user)+
      panel(bar(select('queue','Queue',[['pending','Undecided'],['maybe','Maybe'],['include','Included'],['exclude','Excluded'],['bookmark','Bookmarked'],['flag','Flagged'],['all','All']],qmode),field('search','Search',qsearch,'search'),btn('applyQ','Apply'),btn('prev','←'),pill(`${r?cursor+1:0} / ${queue.length}`),btn('next','→')))+
      `<details><summary>Review criteria</summary>${criteria()}</details>`;
    if(!r)return top+empty(stage==='fulltext'?'No matches. Full text requires an included title.':'Queue empty. Change the filter to revisit votes.');
    const v=verdict(r,stage),a=finals.get(r.id+stage),f=flagged(r,stage);
    return top+panel(bar(pill('#'+r.ordinal),pill('My vote · '+(v.decision||'pending')),a?pill('Resolved · '+a.decision,'warn'):'',pill(r.source))+
      `<h2>${highlight(r.title||'Untitled')}</h2>`+note([r.authors,r.year,r.journal,r.doi,r.pmid].filter(Boolean).join(' · '))+
      bar(files.has(pathPDF(r))?btn('pdf','Open PDF',r.id,'primary'):'',!single()?btn('report','PDF & report',r.id):'',
        !locked()?btn('mark',(f.bookmark?'★':'☆')+' Bookmark · B','bookmark')+btn('mark',(f.flag?'⚑':'⚐')+' Flag · F','flag'):'')+
      `<p class="abstract pre">${highlight(r.abstract||'No abstract available.')}</p>`+
      (report(r).status==='missing'?`<p class="warning">Marked unavailable. PRISMA will count this report as missing.</p>`:'')+
      (locked()?note([v.reason,v.notes].filter(Boolean).join(' · ')):
      `${field('reason','Exclusion reason (optional)',v.reason,'text','list="reasons"')}<datalist id="reasons">${reasons().map(x=>`<option value="${esc(x)}"></option>`).join('')}</datalist>`+
      field('notes','Reviewer notes',v.notes,'area','rows="2"')+
      bar(btn('note','Save notes'),btn('vote','Clear vote','clear'))+
      `<div class="votes">${btn('vote','Include · I','include','yes')}${btn('vote','Maybe · M','maybe','hold')}${btn('vote','Exclude · E','exclude','no')}</div>`),'reading');
  }
  async function vote(value){
    need(!locked(),'This project is read only.');const r=queue[cursor];if(!r)return;
    const old={...verdict(r,stage)},decision=value==='note'?old.decision||'':value==='clear'?'':value;
    const prior=d.resolutions.filter(x=>x.record_id===r.id&&(stage==='title'||x.stage===stage));
    const changed=decision!==(old.decision||'')||(decision==='exclude'?val('reason'):'')!==(old.reason||'');
    if(prior.length&&changed&&!confirm('Changing this vote clears affected resolutions for this record. Continue?'))return;
    const saved=await P.vote(d,r.id,user,stage,decision,val('reason'),val('notes'));
    if(saved)undo={id:r.id,stage,old,prior};
    if(value!=='note'&&(qmode==='all'||['bookmark','flag'].includes(qmode)||qmode===(decision||'pending')))cursor=(cursor+1)%queue.length;
    await save(saved?'Decision and notes saved.':'');draw();
  }
  async function mark(k){
    if(!queue[cursor]||locked())return;
    const r=queue[cursor],old=flagged(r,stage),next={...old,[k]:!old[k]};
    P.audit(d,'flags_'+stage,user,r.id,old,next);await save();
    if(qmode===k&&!next[k]&&!dirtyScreen())return draw();
    const button=main.querySelector(`[data-do="mark"][data-id="${k}"]`);
    if(button)button.textContent=k==='flag'?(next.flag?'⚑ Flag · F':'⚐ Flag · F'):(next.bookmark?'★ Bookmark · B':'☆ Bookmark · B');
  }



  const threshold=()=>{const n=Number(val('threshold'));need(n>=50&&n<=100,'Choose a threshold between 50 and 100.');return n};
  const thresholdField=(v=90)=>field('threshold','Minimum title similarity (%)',v,'number','min="50" max="100"');
  const limited=`<p class="warning">The scan reached a comparison limit. There may be additional matches. Verify the remaining references manually.</p>`;
  async function findDuplicates(){
    const n=threshold(),result=await NSMatch.find(active,n);
    const dismissed=new Set(d.dismissed_pairs.map(x=>pairKey(x.a,x.b)));
    scan={n,truncated:result.truncated,page:0,pairs:result.pairs.map(x=>({...x,a:active[x.a],b:active[x.b]})).filter(({a,b})=>!dismissed.has(pairKey(a.id,b.id)))};
    draw();
  }
  function duplicates(){
    const top=title('Duplicates')+panel(bar(thresholdField(scan?.n),btn('scan','Find matches','','primary'),go('library','View library'))+
      note('Search active records by DOI, PMID and title. Fuzzy matching is approximate. Review suggestions carefully. Restoring a duplicate is possible under References → Duplicates.'));
    if(!scan)return top;
    const {n,pairs,page}=scan;
    return top+(scan.truncated?limited:'')+panel(`<h2>${pairs.length} suggested pairs · ${n}% scan</h2>`+
      (manage()&&pairs.length?bar(select('prefer','Keep first by source',[['','Most complete'],...unique(active.map(r=>r.source)).filter(Boolean).map(v=>[v,v])]),`<label class="check"><input type="checkbox" id="fill" checked> Fill empty fields</label>`,btn('bulk','Preview bulk action'))+
      note('Bulk actions use only the results above. Records with screening work, attached files, report data or linked duplicates are protected. Overlapping pairs are skipped when either record was already used.'):'')+
      (d.dismissed_pairs.length&&manage()?btn('clearPairs','Reset dismissed matches'):'') )+paging(pairs.length,page)+
      pairs.slice(page*30,page*30+30).map(({a,b,kind,score},i)=>panel(pill(`${kind} · ${score}%`)+
        `<div class="grid">${[a,b].map(r=>`<div>${cite(r)}${note(r.abstract.slice(0,320))}${protectedIds.has(r.id)?pill('Protected','warn'):''}</div>`).join('')}</div>`+
        (manage()?bar(...[a,b].map(r=>btn('keep','Keep #'+r.ordinal,r.id+':'+(page*30+i))),btn('dismiss','Different studies',page*30+i)):'')
      )).join('');
  }
  function checkScan(){need(threshold()===scan.n,'Run Find matches again after changing the threshold.')}
  function bulkPlan(){
    checkScan();
    access();
    const prefer=val('prefer'),score=r=>(prefer&&r.source===prefer?100:0)+P.refFields.filter(k=>r[k]).length+r.abstract.length/(1+r.abstract.length);
    const used=new Set(),list=[];
    for(const {a,b} of scan.pairs){
      if(used.has(a.id)||used.has(b.id)||protectedIds.has(a.id)&&protectedIds.has(b.id))continue;
      const first=protectedIds.has(a.id)||(!protectedIds.has(b.id)&&score(a)>=score(b));
      list.push(first?[a,b]:[b,a]);used.add(a.id);used.add(b.id);
    }
    need(list.length,'No safe pairs. Review protected records manually.');
    scan.plan=list;scan.fill=$('fill').checked;
    popup(`Mark ${list.length} duplicates?`,note(`Scan threshold ${scan.n}%. ${scan.fill?'Empty fields will be filled.':'No fields will be copied.'} Original records are retained. Restoring a duplicate does not reverse copied fields.`)+list.map(([k,l])=>line(`#${k.ordinal} ${esc(k.title)}`,`Set aside #${l.ordinal}`)).join(''),btn('applyBulk','Confirm bulk action','','primary'));
  }
  async function link(list,fill){
    access();
    for(const [keep,lose] of list)need(!protectedIds.has(lose.id)&&!lose.duplicate_of&&!keep.duplicate_of,'The second record is protected. Choose it as the retained record or leave this pair unchanged.');
    for(const [keep,lose] of list){
      const before={...keep};await P.remember(d,lose);
      if(fill){
        await P.remember(d,keep);
        for(const k of P.refFields)if(!keep[k]&&lose[k])keep[k]=lose[k];
        keep.revision++;
      }
      lose.duplicate_of=keep.id;lose.revision++;
      P.audit(d,'duplicate_linked',user,lose.id,before,{kept:keep.id,fill});
    }
    close();await save(`${list.length} duplicate links saved.`);await findDuplicates();
  }
  function explore(){
    if(locked())return title('Citation Explorer')+empty('Open an editable project to explore references.');
    if(!draft)return title('Citation Explorer')+panel(`<h2>Check a bibliography</h2>`+
      note('Paste numbered references or one per line. Only the references you select will enter this project. This tool works without online lookups.')+
      field('origin','Source or parent study','Citation search')+field('citations','References','','area','rows="10" placeholder="1. Author. Article title. Journal. Year. DOI…"')+
      bar(thresholdField(),btn('parse','Check references','','primary')));
    const {items,hits,choices,i,origin}=draft,r=items[i],h=hits[i];
    const selected=choices.filter(v=>v==='include').length;
    const match=x=>!x?'No match found':(x.withinBatch?'Also in list #'+items[x.index].number:'In project #'+d.records[x.index].ordinal)+` · ${x.kind} ${x.score}%`;
    return title('Citation Explorer',btn('discard','Discard')+btn('addCites',`Add selected (${selected})`,'','primary'),origin)+
      (hits.truncated?limited:'')+panel(bar(pill(items.length+' citations'),pill(hits.filter(x=>x&&!x.withinBatch).length+' project matches'),pill(hits.filter(x=>x?.withinBatch).length+' list matches'))+
        note('I includes, E skips and M defers. Check parsed titles. Select matched references deliberately if you want a second copy.')+
        `<div class="split"><div class="picklist">${items.map((t,j)=>`<button data-do="pick" data-id="${j}" ${i===j?'aria-current="true"':''}>#${esc(t.number)} · ${esc(choices[j]||'Undecided')}<br>${esc(t.title.slice(0,80))}<br>${pill(match(hits[j]),hits[j]?'warn':'')}</button>`).join('')}</div>`+
        `<div><small>Reference #${esc(r.number)}</small><h2>${esc(r.title)}</h2>${note(r.raw)}${pill(match(h),h?'warn':'')}`+
        (h?note(h.withinBatch?items[h.index].title:d.records[h.index].title):'')+
        bar(btn('fixCitation','Correct citation'),btn('pick','←',Math.max(0,i-1)),btn('pick','→',Math.min(items.length-1,i+1)))+
        bar(btn('citeVote','Include · I','include','yes'),btn('citeVote','Maybe · M','maybe','hold'),btn('citeVote','Skip · E','exclude','no'))+'</div></div>');
  }
  async function addCites(){
    access();const rows=draft.items.filter((_,i)=>draft.choices[i]==='include');
    need(rows.length,'Include at least one citation.');
    const matched=draft.hits.filter((x,i)=>x&&draft.choices[i]==='include').length;
    if(!confirm(`Add ${rows.length} references, including ${matched} potential duplicates? Unselected entries will be discarded.`))return;
    const batch=P.add(d,rows,draft.origin,'citation-explorer.txt');
    P.audit(d,'citation_explorer',user,null,null,{batch,matched,checked:draft.items.length});
    draft=null;scan=null;await save('Selected references added as one source.');navigate('library');
  }
  function agreement(){
    const others=state.reviewers.filter(r=>r!==user);
    if(!others.includes(second))second=others[0];
    const top=title('Reviewer agreement',btn('reviewers','Manage reviewers'));
    if(!second)return top+empty('Add a second reviewer to compare decisions.');
    const conflicts=[];
    return top+panel(bar(select('second','Compare '+user+' with',others,second),btn('compare','Compare'))+note('Cohen’s κ uses paired votes, including Maybe. Full-text agreement uses records that both reviewers advanced or that were resolved for inclusion.'))+
      ['title','fulltext'].map(s=>{
        let n=0,agree=0;const left={},right={};
        for(const r of active){
          if(s==='fulltext'&&(finals.has(r.id+'title')?!inFull(r):![user,second].every(u=>verdict(r,'title',u).decision==='include')))continue;
          const x=verdict(r,s,user),y=verdict(r,s,second);
          if(!x.decision||!y.decision)continue;
          n++;left[x.decision]=(left[x.decision]||0)+1;right[y.decision]=(right[y.decision]||0)+1;
          if(x.decision===y.decision)agree++;
          else conflicts.push({r,s,x,y});
        }
        const chance=n?Object.keys(left).reduce((a,k)=>a+left[k]*(right[k]||0),0)/(n*n):1;
        return panel(`<h2>${pages[s]}</h2>`+stats([[n,'Paired votes'],[n-agree,'Disagreements'],[n?(100*agree/n).toFixed(1)+'%':'—','Agreement'],[chance>=1?'—':((agree/n-chance)/(1-chance)).toFixed(3),'Cohen’s κ']]));
      }).join('')+conflicts.map(({r,s,x,y})=>{
        const resolution=finals.get(r.id+s);
        return panel(pill(pages[s])+cite(r)+[x,y].map(v=>note([v.reviewer,v.decision,v.reason,v.notes].filter(Boolean).join(' · '))).join('')+
          bar(resolution?pill('Resolved · '+resolution.decision):pill('Conflict','warn'),manage()?btn('resolve','Resolve',r.id+':'+s):''));
      }).join('');
  }



  function reportDialog(id){
    const r=records.get(id),x=report(r),file=files.has(pathPDF(r)),rules=research().fieldRules||{};
    popup('Report #'+r.ordinal,cite(r)+
      bar(file?btn('pdf','Open PDF',id):'',manage()?fileInput('attachment',file?'Replace PDF':'Attach PDF','.pdf,application/pdf'):'')+
      (file&&manage()?'<label class="check"><input type="checkbox" id="removePDF"> Remove the current PDF on save</label>':'')+
      select('status','Full-text retrieval',['pending','retrieved','missing'],x.status)+field('retrievalNote','Retrieval notes',x.retrievalNote)+
      field('study','Study ID (use the same ID for related reports)',x.study)+
      `<h3>Data extraction</h3>`+fields().map((k,i)=>{
        const spec=rules[k]||{},label=k+(spec.unit?' · '+spec.unit:''),v=x.values?.[k]||'';
        return (spec.type==='choice'&&Array.isArray(spec.options)?select('value'+i,label,unique(['',...spec.options,v]),v):field('value'+i,label,v,'area','rows="2" maxlength="20000"'))+(spec.hint?note(spec.hint):'');
      }).join('')+select('extractionStatus','Progress',['not_started','in_progress','complete','verified'],x.extractionStatus)+
      field('locator','Page, figure or table',x.locator)+field('extractionNote','Extraction notes',x.extractionNote,'area')+
      '<h3>Risk of bias</h3>'+field('instrument','Assessment tool',x.instrument)+select('bias','Judgment',['','Low','Some concerns','High','Unclear','Other'],x.bias)+field('rationale','Rationale',x.rationale,'area'),
      manage()?btn('saveReport','Save report',id,'primary'):'');
  }
  async function saveReport(id){
    access();const r=records.get(id),old=report(r),path=pathPDF(r),f=$('attachment').files[0],remove=$('removePDF')?.checked;
    const data={...old,values:{...old.values},editor:user,updated:P.now()};
    for(const k of ['status','retrievalNote','study','extractionStatus','locator','extractionNote','instrument','bias','rationale'])data[k]=val(k);
    fields().forEach((k,i)=>{
      const v=val('value'+i),rule=research().fieldRules?.[k];
      if(v&&['number','integer'].includes(rule?.type))need(/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v)&&Number.isFinite(+v)&&(rule.type!=='integer'||Number.isInteger(+v)),`Check the ${rule.type} field ${k}.`);
      data.values[k]=v;
    });
    if(data.extractionStatus==='not_started'&&Object.values(data.values).some(Boolean))data.extractionStatus='in_progress';
    if(f){
      need(!remove&&f.size<=256*1024*1024&&await f.slice(0,5).text()==='%PDF-','Choose a valid PDF up to 256 MB and uncheck Remove.');
      files.set(path,f.slice(0,f.size,'application/pdf'));data.status='retrieved';
    }else if(remove){
      if(!confirm('Remove this PDF from the local project?'))return;
      files.delete(path);
    }
    const h=config.research??={};(h.reports??={})[id]=data;
    P.audit(d,'report_saved',user,id,old,data);close();await save('Report saved.',!!(f||remove));draw();
  }
  function settings(){
    return title('Review settings')+panel(field('name','Project name',d.project.name)+
      field('pico','Review question / PICO',config.pico,'area')+field('inclusion','Inclusion criteria',config.inclusion,'area')+field('exclusion','Exclusion criteria',config.exclusion,'area')+
      field('include_keywords','Highlight in green (comma-separated)',config.include_keywords)+field('exclude_keywords','Highlight in red (comma-separated)',config.exclude_keywords)+
      field('reasons','Exclusion reasons, one per line',reasons().join('\n'),'area')+field('fields','Extraction fields, one per line',fields().join('\n'),'area','rows="6"')+
      note('Fields that contain data must be retained. New fields accept text. Imported field rules are preserved.')+
      field('prismaTitle','Flow diagram title',research().prismaTitle)+field('prismaCaption','Diagram caption',research().prismaCaption,'area')+
      (manage()?btn('saveSettings','Save settings','','primary'):note('Read only')));
  }
  const lines=id=>val(id).split('\n').map(x=>x.trim()).filter(Boolean);
  async function saveSettings(){
    access();const next=lines('fields');
    need(val('name')&&val('name').length<=200,'Choose a project name up to 200 characters.');
    need(next.length&&next.length<=60&&next.every(P.isField)&&unique(next.map(k=>k.toLowerCase())).length===next.length,'Choose 1–60 unique, nonempty fields up to 100 characters each.');
    for(const key of fields())if(!next.includes(key))need(!Object.values(research().reports||{}).some(x=>x.values?.[key]),'Restore the field with existing data: '+key);
    d.project.name=val('name');
    for(const k of ['pico','inclusion','exclusion','include_keywords','exclude_keywords'])config[k]=val(k);
    config.reasons=lines('reasons');const h=config.research??={};h.fields=next;h.prismaTitle=val('prismaTitle').slice(0,250);h.prismaCaption=val('prismaCaption').slice(0,500);
    P.audit(d,'settings_saved',user);await save('Review settings saved.');draw();
  }
  const searchKeys=['source','date','query','hits','notes'];
  function searchLog(){
    return title('Search log',btn('csv','Export CSV','searches'))+
      (manage()?panel(field('source','Database or source')+field('date','Search date',P.now().slice(0,10),'date')+field('query','Search strategy','','area')+field('hits','Results','','number','min="0"')+field('logNotes','Notes')+btn('saveSearch','Add search','','primary')):'')+
      (research().searches||[]).map((x,i)=>panel(line(`<b>${esc(x.source)}</b> · ${esc(x.date)}`,pill(x.hits+' results'))+`<p class="pre">${esc(x.query)}</p>`+note(x.notes)+(manage()?btn('removeSearch','Remove',i,'danger'):''))).join('');
  }
  function flow(){
    const info=summary(),c=info.counts;
    flowURL=URL.createObjectURL(new Blob([NSFlow.svg(info)],{type:'image/svg+xml'}));
    return title('PRISMA flow',btn('svg','SVG')+btn('png','PNG')+btn('csv','Counts CSV','flow')+btn('print','Print / PDF','','primary'),user)+
      note('Draft based on the selected reviewer and resolved decisions. Add shared study IDs under Reports & extraction. Check all pending decisions and counts before publication.')+
      (c.contradictions||c.unlinked?`<p class="warning">${c.unlinked} included reports lack a study ID. ${c.contradictions} missing reports have a full-text vote.</p>`:'')+
      panel(`<img class="diagram" id="diagram" alt="Study selection flow for ${esc(user)}" src="${flowURL}">`,'figure');
  }
  async function png(){
    const img=$('diagram');await img.decode();
    const canvas=document.createElement('canvas'),scale=Math.min(3,8000/img.naturalHeight);
    canvas.width=img.naturalWidth*scale;canvas.height=img.naturalHeight*scale;
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));need(blob,'Image too large. Use SVG.');download(blob,'NanoScreen-flow.png');
  }
  function activity(){
    return title('Activity',btn('csv','Export all','audit'))+panel(note('Latest 200 project events.')+d.audit.slice(-200).reverse().map(a=>line(`<b>${esc(a.action.replaceAll('_',' '))}</b> · ${esc(a.reviewer)} ${a.record_id?'#'+esc(records.get(a.record_id)?.ordinal):''}`,esc(stamp(a.created)))).join(''));
  }
  function exchange(){
    return title('Import & export')+
      panel(`<h2>Share files with Windows or Chrome</h2>`+
        (single()?note('This is an assigned project. Return your decision file to the person who sent it.'):
        note('Use a complete ZIP for all records, decisions, settings, PDFs and original files. Lightweight JSON omits attachments. Open a complete transfer as a new project or independent copy on Windows to carry over all details.'))+
        bar(manage()?btn('pack','Complete ZIP','complete','primary')+btn('pack','Lightweight JSON','lightweight'):'',!locked()?btn('pack','Decisions · '+user,'decisions',single()?'primary':''):'')+
        (manage()?bar(btn('importProject','Open project / merge decisions'),btn('importRefs','Import references'),btn('assign','Send reviewer assignment')):'')+
        note('Share files only with the intended reviewer. The apps keep separate local copies. Signed team files open in NanoScreen 5 for Windows.'))+
      (single()?'':panel('<h2>Citations</h2>'+bar(select('subset','Records',[['active','All active'],['eligible','Passed title screening'],['included','Included reports'],['all','All with duplicates']]),...['csv','ris','bib','nbib'].map(k=>btn('citations',k.toUpperCase(),k))))+
      panel('<h2>Analysis tables</h2>'+bar(...Object.entries({reviews:'Votes & notes',resolutions:'Resolutions',reports:'Extraction & bias',batches:'Sources',searches:'Search log',flow:'PRISMA counts',audit:'Activity'}).map(([k,label])=>btn('csv',label+' CSV',k)))));
  }
  function exportTable(k){
    const rows=k==='flow'?NSFlow.rows(summary()):k==='searches'?research().searches:k==='reports'?active.map(r=>{
      const x=report(r);
      return {record_id:r.id,title:r.title,source:r.source,fulltext:actual(r,'fulltext').decision||'',study:x.study,status:x.status,retrievalNote:x.retrievalNote,extractionStatus:x.extractionStatus,locator:x.locator,extractionNote:x.extractionNote,...Object.fromEntries(fields().map(f=>['Data · '+f,x.values?.[f]??''])),instrument:x.instrument,bias:x.bias,rationale:x.rationale,editor:x.editor};
    }):d[k];
    need(rows?.length,'No rows to export.');download(F.csv(rows),'NanoScreen-'+k+'.csv','text/csv;charset=utf-8');
  }
  async function importProject(){
    const file=$('projectFile').files[0];
    if(file && /\.ns(assign|votes|resolve|receipt|update|user|profile|refs|team)$/i.test(file.name))throw Error('Open this team file in NanoScreen 5 for Windows under Team collaboration → Open files.');
    const {data,files:assets}=await P.read(await readFile(file,512));
    if(data.mode!=='decisions'){
      if(!confirm(`Open “${data.project.name}” with ${data.records.length} records and ${assets.size} attachments as a separate local project?`))return;
      return addProject(data,assets);
    }
    need(d&&manage()&&d.project.id===data.project.id,'Open the original project and import this file from Import & export.');
    const changes=[],conflicts=[];
    for(const x of data.reviews){
      const r=records.get(x.record_id);need(r,'This decision file includes unknown records. No changes made.');
      const old=verdict(r,x.stage,x.reviewer);
      if(['decision','reason','notes'].every(k=>x[k]===old[k]))continue;
      if(old.revision!==undefined)conflicts.push({x,old,r});else changes.push(x);
    }
    imports={changes,conflicts,data};
    popup('Review decisions from '+data.reviewer,note(`${changes.length} new votes. ${conflicts.length} changes to existing votes. Choose which changes to accept. Changed outcomes clear affected resolutions.`)+
      conflicts.map(({x,old,r},i)=>panel(cite(r)+pill(pages[x.stage])+note('Current · '+[old.decision,old.reason,old.notes].join(' · '))+note('Incoming · '+[x.decision,x.reason,x.notes].join(' · '))+`<label class="check"><input id="accept${i}" type="checkbox"> Use incoming vote</label>`)).join(''),
      btn('merge','Save selected decisions','','primary'));
  }
  async function merge(){
    access();const {changes,conflicts,data}=imports;
    const list=changes.concat(conflicts.filter((_,i)=>$('accept'+i).checked).map(c=>c.x));
    need(list.length,'There are no selected changes.');
    for(const x of list){
      await P.vote(d,x.record_id,x.reviewer,x.stage,x.decision,x.reason,x.notes);
      const k='v:'+x.record_id+':'+x.stage+':'+x.reviewer;
      d.base[k]=unique([...(d.base[k]||[]),...(data.base[k]||[])]);
    }
    undo=null;state.reviewers=unique([...state.reviewers,data.reviewer]);close();await save(`Saved ${list.length} decisions.`);draw();
  }


  const sample="﻿Title,Abstract Note,Authors,Year,Source\r\nVitamin D and fasting glucose in adults with prediabetes,Fictional training record D01. Adults with prediabetes were randomly assigned to daily vitamin D or placebo. Investigators measured fasting glucose at baseline and after 12 weeks.,Glucose Trial Group,2024,Training export A\r\nVitamin D and fasting glucose in adults with prediabetes,Fictional training record D01. Adults with prediabetes received vitamin D or placebo in a randomized trial.,Glucose Trial Group,2024,Training export B\r\nVitamin D status and blood pressure in working adults,Fictional training record D02. A workplace survey measured vitamin D levels and blood pressure at a single visit. Researchers compared employees with different vitamin D levels.,Workplace Health Study Group,2023,Training export A\r\nVitamin D supplementation and bone health in older adults,Fictional training record D03. Older adults were randomly assigned to vitamin D or placebo. The only outcomes were fractures and changes in bone density.,Bone Health Trial Group,2021,Training export B\r\nVitamin D in a nutrition program for adults at risk of diabetes,Fictional training record D04. Adults joined a nutrition program or received usual care. The report mentions vitamin D and changes in blood glucose but does not describe allocation or the other components of the program.,Nutrition Program Study Group,2022,Training export A\r\nInsulin sensitivity after vitamin D supplementation,Fictional training record D05. Adults with insulin resistance were randomized to vitamin D or a matching placebo. The primary outcome was change in insulin sensitivity after six months.,Insulin Sensitivity Trial Group,2025,Training export B\r\nVitamin D and glucose tolerance in an experimental model,Fictional training record D06. Mice received vitamin D or a control diet. Researchers measured glucose tolerance and body weight over eight weeks.,Metabolism Research Group,2022,Training export A\r\nVitamin D and blood pressure during an exercise program,Fictional training record D07. Adults with elevated blood pressure were randomized to vitamin D or placebo. Both groups followed the same exercise program. The trial assessed changes in systolic blood pressure.,Exercise Trial Group,2024,Training export B\r\n";


  function showHelp(){
    popup('NanoScreen help',`<h3>Screening shortcuts</h3><p><kbd>I</kbd> Include &nbsp; <kbd>E</kbd> Exclude &nbsp; <kbd>M</kbd> Maybe</p><p><kbd>B</kbd> Bookmark &nbsp; <kbd>F</kbd> Flag &nbsp; <kbd>U</kbd> Undo last vote</p><p><kbd>←</kbd> Previous &nbsp; <kbd>→</kbd> Next &nbsp; <kbd>?</kbd> Help</p>
      <p>Use I, E and M in Citation Explorer to include, skip or defer a citation. Shortcuts pause while you type. Save notes or cast a vote before moving on.</p>
      <h3>Moving work between devices</h3><p>On Windows, use Open &amp; share to export a complete project ZIP. In the Chrome extension, choose Export &amp; backup → Complete project ZIP. Use Import project here. For the return trip, choose Import &amp; export → Complete ZIP. Keep the original project ID when you plan to merge decisions.</p>
      <p>To return one reviewer’s votes, import their decision file into the original project with matching IDs. Project transfers are manual. Separate origins and browser profiles have separate storage.</p>
      <h3>Local use</h3><p>Wait for Offline ready before disconnecting. Protect your device and export regular backups. Reviewer names organize votes and do not provide password protection.</p>`);
  }
  function dirtyScreen(){
    if(!['title','fulltext'].includes(view)||!queue[cursor]||locked())return false;
    const old=verdict(queue[cursor],stage);
    return val('notes')!==(old.notes||'').trim()||val('reason')!==(old.reason||'').trim();
  }
  async function action(key,id=''){
    if(['go','home','prev','next','applyQ','undo','reviewers','report'].includes(key)&&dirtyScreen()&&!confirm('Leave this reference without saving the current notes or reason?'))return;
    if(key==='go'&&id==='explore'&&view==='explore'&&draft){draw();return}
    if(draft&&['go','home','from','reviewers'].includes(key)&&!(key==='go'&&id==='explore')){
      if(!confirm('Discard the uncommitted citation list?'))return;
      draft=null;
    }
    switch(key){
      case 'close':close();break;
      case 'help':showHelp();break;
      case 'menu':$('navtoggle').setAttribute('aria-expanded',String(side.classList.toggle('show')));break;
      case 'install':
        if(installEvent){const e=installEvent;installEvent=null;await e.prompt();await e.userChoice;break}
        popup('Install NanoScreen',`<p>Open this page in Chrome or Edge and choose the install icon in the address bar or <b>Install app</b> in the browser menu. On Android, look for <b>Add to Home screen</b>. On iPhone or iPad, open Safari and choose <b>Share → Add to Home Screen</b>.</p>
          <p>Launch the installed app online once and wait for <b>Offline ready</b>. If installation is unavailable, bookmark this page and use it in the same browser. Export a backup before switching browsers or devices.</p>`);break;
      case 'persist':toast(await navigator.storage?.persist?.()?'Persistent storage granted. Keep backups too.':'Storage is best effort. Export regular backups.');break;
      case 'home':return home();
      case 'open':return openSlot(id);
      case 'archive':case 'delete':{
        const item=db.find(m=>m.slot===id);
        if(key==='delete'&&!confirm(`Permanently delete the local copy of “${item.name}” and its attachments?`))return;
        await S.write({...item,archived:!item.archived},null,null,key==='delete');return home();
      }
      case 'new':popup('New project',field('name','Review name')+field('person','Your reviewer name','Reviewer 1','text','maxlength="100"'),btn('create','Create project','','primary'));break;
      case 'create':need(val('person'),'Enter a reviewer name.');return addProject(P.create(val('name')),new Map(),val('person'));
      case 'practice':{
        const data=P.create('Vitamin D · practice review'),rows=await F.parse('practice.csv',new TextEncoder().encode(sample));
        Object.assign(data.project.settings,{inclusion:'Randomized trials in adults worldwide that isolate the effect of vitamin D on cardiometabolic outcomes.',exclusion:'Exclude observational studies, nonhuman studies, unrelated outcomes and interventions that cannot isolate the effect of vitamin D.',include_keywords:'vitamin D, placebo, prediabetes, fasting glucose',exclude_keywords:'observational, children'});
        for(const source of unique(rows.map(x=>x.source)))P.add(data,rows.filter(x=>x.source===source),source||'Practice','practice.csv');
        return addProject(data);
      }
      case 'go':return navigate(id);
      case 'reviewers':popup('Local reviewers',select('reviewer','Screen as',state.reviewers,user)+
        (manage()?field('person','Or add a new reviewer','','text','maxlength="100"'):'')+note('Reviewer names separate votes on a shared device. Anyone in this browser profile can change the active reviewer.'),btn('switch','Continue','','primary'));break;
      case 'switch':{
        const name=val('person')||val('reviewer');need(name&&name.length<=100,'Choose a reviewer.');
        state.reviewer=name;state.reviewers=unique([...state.reviewers,name]);close();reset();await save();navigate('overview');break;
      }
      case 'rename':{
        access();const b=d.batches.find(x=>x.id===id),s=prompt('Source label',b.source)?.trim();
        if(s&&s!==b.source){
          P.audit(d,'source_renamed',user,null,b.source,s);b.source=s;
          for(const r of d.records)if(r.batch_id===id)r.source=s;
          await save('Source updated.');draw();
        }break;
      }
      case 'importProject':popup('Import project',fileInput('projectFile','Project ZIP, .nanoscreen or JSON','.zip,.json,.nanoscreen')+
        note('Choose a project export from Windows, Chrome or the web app. A complete project ZIP includes attachments. Open the matching project first to merge decisions. Use Team collaboration on Windows for signed assignments and returns.'),btn('openFile','Review file','','primary'));break;
      case 'openFile':return importProject();
      case 'merge':return merge();
      case 'importRefs':popup('Import references',fileInput('refs','Citation file up to 32 MB','.csv,.tsv,.ris,.nbib,.medline,.enw,.ciw,.bib,.bibtex,.json,.xml,.xlsx,.txt')+
        note('CSV, TSV, RIS, PubMed, EndNote, Web of Science, BibTeX, JSON, XML, text or XLSX. Spreadsheets use the first visible sheet. Save old XLS files as CSV.'),btn('previewRefs','Preview','','primary'));break;
      case 'previewRefs':return previewRefs();
      case 'confirmRefs':return confirmRefs();
      case 'edit':return edit(id);
      case 'saveRef':return saveRef(id);
      case 'filter':lib={page:0,search:val('search'),filter:val('filter'),batch:val('batch')};draw();break;
      case 'page':(view==='duplicates'?scan:lib).page=+id;draw();window.scrollTo(0,0);break;
      case 'restore':{
        access();const r=records.get(id);P.audit(d,'duplicate_restored',user,id,r.duplicate_of,null);r.duplicate_of=null;r.revision++;scan=null;await save('Record restored.');draw();break;
      }
      case 'scan':return findDuplicates();
      case 'bulk':return bulkPlan();
      case 'applyBulk':return link(scan.plan,scan.fill);
      case 'keep':{
        checkScan();
        const [rid,i]=id.split(':'),{a,b}=scan.pairs[i],k=records.get(rid),l=k===a?b:a;
        if(confirm(`Keep #${k.ordinal} and mark #${l.ordinal} as a duplicate?`))return link([[k,l]],$('fill').checked);break;
      }
      case 'dismiss':{
        access();const x=scan.pairs[id],[a,b]=[x.a.id,x.b.id].sort();d.dismissed_pairs.push({project_id:d.project.id,a,b});
        scan.pairs.splice(+id,1);scan.page=0;await save('Pair dismissed.');draw();break;
      }
      case 'clearPairs':access();d.dismissed_pairs=[];await save();return findDuplicates();
      case 'from':navigate('explore');$('origin').value='References of #'+records.get(id).ordinal+' · '+records.get(id).title;break;
      case 'parse':{
        access();const origin=val('origin'),items=NSMatch.parse(val('citations')),n=threshold();
        need(origin&&items.length,'Enter a source label and at least one citation.');
        const hits=await NSMatch.explore(d.records,items,n);draft={origin,items,hits,n,choices:[],i:0};draw();break;
      }
      case 'pick':draft.i=+id;draw();break;
      case 'fixCitation':{
        const x=draft.items[draft.i];popup('Correct citation',['title','authors','year','doi','pmid'].map(k=>field('fix'+k,k.toUpperCase(),x[k])).join(''),btn('correct','Save & recheck','','primary'));break;
      }
      case 'correct':{
        need(val('fixtitle'),'Enter the title.');
        for(const k of ['title','authors','year','doi','pmid'])draft.items[draft.i][k]=val('fix'+k);
        draft.hits=await NSMatch.explore(d.records,draft.items,draft.n);close();draw();break;
      }
      case 'citeVote':draft.choices[draft.i]=id;draft.i=Math.min(draft.i+1,draft.items.length-1);draw();break;
      case 'discard':if(confirm('Discard this list without adding any references?')){draft=null;draw()}break;
      case 'addCites':return addCites();
      case 'applyQ':qmode=val('queue');qsearch=val('search');cursor=0;draw();break;
      case 'prev':case 'next':cursor+=key==='prev'?-1:1;draw();break;
      case 'vote':return vote(id);
      case 'note':return vote('note');
      case 'mark':return mark(id);
      case 'undo':if(undo&&!locked()){
        const x=undo.old;await P.vote(d,undo.id,user,undo.stage,x.decision||'',x.reason||'',x.notes||'');
        P.invalidate(d,undo.id,undo.stage);d.resolutions.push(...undo.prior);
        view=stage=undo.stage;qmode='all';qsearch='';cursor=active.filter(r=>stage==='title'||inFull(r)).findIndex(r=>r.id===undo.id);
        undo=null;await save('Previous vote restored.');draw();
      }break;
      case 'compare':second=val('second');draw();break;
      case 'resolve':{
        const [rid,s]=id.split(':'),x=finals.get(rid+s)||{};
        popup('Resolve disagreement',cite(records.get(rid))+select('outcome','Final decision',['include','maybe','exclude'],x.decision)+field('reason','Exclusion reason',x.reason)+field('notes','Notes',x.notes,'area'),btn('saveResolution','Resolve',id,'primary'));break;
      }
      case 'saveResolution':{
        access();const [rid,s]=id.split(':'),decision=val('outcome'),old=finals.get(rid+s);
        const x={record_id:rid,stage:s,decision,reason:decision==='exclude'?val('reason'):'',notes:val('notes'),reviewer_a:user,reviewer_b:second,updated:P.now()};
        P.invalidate(d,rid,s);d.resolutions.push(x);P.audit(d,'resolved',user,rid,old,x);undo=null;close();await save('Resolution saved.');draw();break;
      }
      case 'report':return reportDialog(id);
      case 'saveReport':return saveReport(id);
      case 'pdf':{
        const url=URL.createObjectURL(files.get(pathPDF(records.get(id))));
        const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.click();setTimeout(()=>URL.revokeObjectURL(url),120000);break;
      }
      case 'saveSearch':{
        access();need(val('source')&&val('query'),'Enter the source and search strategy.');
        const h=config.research??={};(h.searches??=[]).push(Object.fromEntries(searchKeys.map(k=>[k,val(k==='notes'?'logNotes':k)])));
        P.audit(d,'search_saved',user);await save('Search saved.');draw();break;
      }
      case 'removeSearch':if(confirm('Remove this search entry?')){access();research().searches.splice(+id,1);await save();draw()}break;
      case 'saveSettings':return saveSettings();
      case 'csv':return exportTable(id);
      case 'citations':{
        const subset=val('subset'),list=subset==='all'?d.records:active.filter(r=>subset==='active'||(subset==='included'?included(r):inFull(r)));
        need(list.length,'No records match this selection.');
        const rows=list.map(r=>{const raw=JSON.parse(r.raw_json);return Object.fromEntries([...P.refFields,'source','volume','issue','pages','issn','language','type','keywords'].map(k=>[k,r[k]??raw[k]??'']))});
        download(F[id](rows),'NanoScreen-'+subset+'.'+id,'text/plain;charset=utf-8');break;
      }
      case 'svg':download(NSFlow.svg(summary()),'NanoScreen-flow.svg','image/svg+xml');break;
      case 'png':return png();
      case 'print':window.print();break;
      case 'assign':{
        access();const name=prompt('Reviewer name for the assignment (up to 100 characters)')?.trim();
        if(!name)return;
        need(name.length<=100,'Use a name up to 100 characters.');
        if(!confirm('Export all active references, project name, screening criteria and any votes by '+name+'? Other reviewers, source files, PDFs and extraction data are omitted.'))return;
        const bytes=await P.pack(d,files,'reviewer',name);
        download(bytes,'NanoScreen-assignment-'+name+'.json','application/json');break;
      }
      case 'pack':{
        const bytes=await P.pack(d,files,id,user);
        download(bytes,d.project.name.slice(0,72)+'-'+id+(id==='decisions'?'-'+user.slice(0,30):'')+'-'+P.now().slice(0,10)+(id==='complete'?'.zip':'.json'),id==='complete'?'application/zip':'application/json');break;
      }
    }
  }
  async function run(k,id){
    if(busy)return;busy=true;
    document.body.setAttribute('aria-busy','true');
    try{await action(k,id)}
    catch(err){
      const message=String(err.message||err);
      if(modal.open){
        const p=document.createElement('p');p.className='warning';p.setAttribute('role','alert');p.textContent=message;
        modal.querySelector('[role="alert"]')?.remove();modal.append(p);p.scrollIntoView({block:'nearest'});
      }else toast(message,true);
    }finally{busy=false;document.body.removeAttribute('aria-busy')}
  }
  document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b){e.preventDefault();run(b.dataset.do,b.dataset.id)}});
  document.addEventListener('keydown',e=>{
    if(modal.open||e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.isComposing)return;
    if(e.key==='Enter'&&e.target.id==='search'){e.preventDefault();return run(view==='library'||view==='study'?'filter':'applyQ')}
    if(e.target.matches('input,textarea,select,[contenteditable]'))return;
    const key=e.key.toLowerCase(),voteKey={i:'include',e:'exclude',m:'maybe'}[key];
    if(key==='?'){e.preventDefault();return run('help')}
    if(view==='explore'&&draft&&['arrowleft','arrowright'].includes(key)){e.preventDefault();return run('pick',Math.max(0,Math.min(draft.items.length-1,draft.i+(key==='arrowleft'?-1:1))))}
    if(view==='explore'&&draft&&voteKey){e.preventDefault();return run('citeVote',voteKey)}
    if(!['title','fulltext'].includes(view))return;
    if(voteKey){e.preventDefault();return run('vote',voteKey)}
    const command={arrowleft:['prev'],arrowright:['next'],b:['mark','bookmark'],f:['mark','flag'],u:['undo']}[key];
    if(command){e.preventDefault();run(...command)}
  });
  modal.addEventListener('cancel',e=>{if(busy)e.preventDefault();else imports=null});
  window.addEventListener('beforeunload',e=>{if(draft||busy||dirtyScreen()){e.preventDefault();e.returnValue=''}});
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});
  window.addEventListener('appinstalled',()=>{$('install').hidden=true;installEvent=null;toast('NanoScreen installed.')});
  if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone)$('install').hidden=true;
  const offline=$('offline');
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
      .then(reg=>{const sw=reg.installing;sw?.addEventListener('statechange',()=>{if(sw.state==='redundant'&&!reg.active)offline.textContent='Offline setup failed · reload online'});return navigator.serviceWorker.ready})
      .then(()=>{offline.textContent='● Offline ready';offline.className='ready'})
      .catch(()=>offline.textContent='Offline setup failed · reload online');
  }else offline.textContent='Offline access unavailable';
  run('home');


})();
