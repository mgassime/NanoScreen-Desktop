'use strict';
globalThis.NSStore = (() => {
  let db;
  const connect = () => new Promise((resolve,reject)=>{
    if(db) return resolve();
    const request=indexedDB.open('nanoscreen-local',1);
    request.onupgradeneeded=()=>{
      for (const name of ['catalog','projects','attachments']) request.result.createObjectStore(name);
    };
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
      db=request.result;
      db.onversionchange=()=>{db.close();db=null};
      resolve();
    };
  });
  const result = req => new Promise((resolve,reject)=>{
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
  async function list(){
    await connect();
    const rows=await result(db.transaction('catalog').objectStore('catalog').getAll());
    return rows.sort((a,b)=>b.modified.localeCompare(a.modified));
  }
  async function open(slot) {
    await connect();
    const tx=db.transaction(['projects','attachments','catalog']);
    const [state,files,meta]=await Promise.all(['projects','attachments','catalog'].map(n=>result(tx.objectStore(n).get(slot))));
    if(!state||!meta)throw Error('Project is no longer available. Reload this page.');
    return {state,files:files||new Map(),meta};
  }
  // An optimistic revision guard prevents stale tabs from replacing newer work.
  async function write(meta,state,files,remove=false){
    await connect();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(['catalog','projects','attachments'],'readwrite');
      const cat=tx.objectStore('catalog'), slot=meta.slot;
      let error;
      const updated={...meta,version:meta.version+1, modified:new Date().toISOString()};
      tx.onabort=()=>reject(error||tx.error||Error('Save cancelled.'));
      tx.oncomplete=()=>resolve(updated);
      const prior=cat.get(slot);
      prior.onsuccess=()=>{
        try{
          if((prior.result?.version||0)!==meta.version)throw Error('This project changed in another tab. Reopen it before continuing.');
          if(remove){
            for(const name of ['catalog','projects','attachments'])tx.objectStore(name).delete(slot);
          }else{
            if(state)tx.objectStore('projects').put(state,slot);
            if(files)tx.objectStore('attachments').put(files,slot);
            cat.put(updated,slot);
          }
        }catch(e){error=e;tx.abort()}
      };
    });
  }
  return {list,open,write};
})();
