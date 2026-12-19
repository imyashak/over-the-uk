import {boot,renew,locate,positions,lookup} from './engine.js';
let state;
self.onmessage=async e=>{
  const {kind,city,id,at,token,site}=e.data;
  try{
    if(kind==='init'){
      state=await boot();
      const {names,mode,stamp}=state;
      postMessage({kind,names,mode,stamp});return;
    }
    if(!state)return;
    if(kind==='refresh'){
      const next=await renew(state,Date.now());
      if(state!==next){
        state=next;
        const {names,mode,stamp}=state;
        postMessage({kind:'init',names,mode,stamp});
      }
      return;
    }
    if(kind==='frame'){
      const r=positions(state,locate(city,site),at);
      postMessage({kind,city,at,token,...r},[r.buffer.buffer,r.light.buffer]);
    }else{
      const r=lookup(state,id,locate(city,site),at,kind);
      postMessage({kind,city,id,token,at,...r});
    }
  }catch{
    postMessage({kind:'failed',command:kind,token});
  }
};
