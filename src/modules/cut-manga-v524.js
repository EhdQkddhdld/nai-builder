;(function(){
 'use strict';
 if(window.__mb524CutMangaLoaded)return;
 window.__mb524CutMangaLoaded=true;

 const SHARED_CAST_KEY='mb_shared_cast_sheets_v1';
 const STORE_KEY='mb_cut_manga_v2';
 const LEGACY_PROJECT_KEY='mb_cut_manga_v1';
 const SINGLE_BAK_KEY='mb_cut_single_bak_v1';
 const STUDIO_KEYS=['mb_tab_tags_v1','mb_custom_chips_active_v1','rd_v5_prose_studio_v1','mb_cast_slots_v1'];

 const DEFAULT_UC_F='muscular male, beard, stubble, facial hair, bara, penis';
 const DEFAULT_UC_M='breasts, cleavage, long hair, feminine face, lipstick, eyelashes, skirt, dress';

 let seqCounter=1;
 function nextId(prefix){
  seqCounter+=1;
  return prefix+'_'+Date.now().toString(36)+'_'+seqCounter.toString(36);
 }
 const CUT_IMG_DB_NAME='mb_cut_manga_imgs_v1';
 const CUT_IMG_STORE='imgs';
 const SNAP_DOM_GROUPS=['group-style','group-char','group-skin','group-pose-preset','group-shot'];
 let cutImgDbPromise=null;
 let lastQuotaToastTs=0;
 const cutImgMem=new Map();
 const cutImgPersisted=new Set();

 function openCutImgDb(){
  if(cutImgDbPromise)return cutImgDbPromise;
  if(typeof indexedDB==='undefined')return Promise.resolve(null);
  cutImgDbPromise=new Promise(resolve=>{
   try{
    const req=indexedDB.open(CUT_IMG_DB_NAME,1);
    req.onupgradeneeded=()=>{
     const db=req.result;
     if(!db.objectStoreNames.contains(CUT_IMG_STORE))db.createObjectStore(CUT_IMG_STORE);
    };
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>{cutImgDbPromise=null;resolve(null);};
   }catch(_){cutImgDbPromise=null;resolve(null);}
  });
  return cutImgDbPromise;
 }
 function saveCutImgIdb(cutId,dataUrl){
  if(!cutId||!dataUrl)return Promise.resolve(false);
  cutImgMem.set(cutId,dataUrl);
  return openCutImgDb().then(db=>{
   if(!db)return false;
   return new Promise(res=>{
    try{
     const tx=db.transaction(CUT_IMG_STORE,'readwrite');
     tx.objectStore(CUT_IMG_STORE).put(dataUrl,cutId);
     tx.oncomplete=()=>{cutImgPersisted.add(cutId);res(true);};
     tx.onerror=()=>res(false);
    }catch(_){res(false);}
   });
  });
 }
 function loadCutImgIdb(cutId){
  if(!cutId)return Promise.resolve('');
  if(cutImgMem.has(cutId))return Promise.resolve(cutImgMem.get(cutId)||'');
  return openCutImgDb().then(db=>{
   if(!db)return '';
   return new Promise(res=>{
    try{
     const tx=db.transaction(CUT_IMG_STORE,'readonly');
     const req=tx.objectStore(CUT_IMG_STORE).get(cutId);
     req.onsuccess=()=>{
      const v=typeof req.result==='string'?req.result:'';
      if(v){cutImgMem.set(cutId,v);cutImgPersisted.add(cutId);}
      res(v);
     };
     req.onerror=()=>res('');
    }catch(_){res('');}
   });
  });
 }
 function deleteCutImgIdb(cutId){
  if(!cutId)return;
  cutImgMem.delete(cutId);
  cutImgPersisted.delete(cutId);
  openCutImgDb().then(db=>{
   if(!db)return;
   try{
    const tx=db.transaction(CUT_IMG_STORE,'readwrite');
    tx.objectStore(CUT_IMG_STORE).delete(cutId);
   }catch(_){}
  });
 }
 function getCutImgSync(cut){
  if(!cut)return '';
  if(cut.id&&cutImgMem.has(cut.id))return cutImgMem.get(cut.id)||'';
  if(typeof cut.confirmedImg==='string'&&cut.confirmedImg.startsWith('data:')){
   if(cut.id)cutImgMem.set(cut.id,cut.confirmedImg);
   return cut.confirmedImg;
  }
  return '';
 }
 function hydrateCutImgEl(cut,imgEl,fallbackOnMissing){
  if(!cut||!imgEl)return;
  const cached=getCutImgSync(cut);
  if(cached){imgEl.src=cached;return;}
  if(!cut.hasImg&&!cut.confirmedImg)return;
  loadCutImgIdb(cut.id).then(url=>{
   if(!imgEl.isConnected)return;
   if(url)imgEl.src=url;
   else if(typeof fallbackOnMissing==='function')fallbackOnMissing();
  });
 }

 function readJson(key,fallback){
  try{
   const raw=localStorage.getItem(key);
   if(!raw)return fallback;
   const parsed=JSON.parse(raw);
   return parsed&&typeof parsed==='object'?parsed:fallback;
  }catch(_){return fallback;}
 }
 function writeJson(key,val){
  try{
   localStorage.setItem(key,JSON.stringify(val));
   return true;
  }catch(err){
   const now=Date.now();
   if(now-lastQuotaToastTs>4000){
    lastQuotaToastTs=now;
    window.rdToast?.('저장 공간이 부족해요. 오래된 작업실이나 컷을 정리해 주세요','warn');
   }
   return false;
  }
 }
 function el(tag,cls,txt){
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(txt!==undefined&&txt!==null)n.textContent=String(txt);
  return n;
 }
 function btn(txt,cls,onClick){
  const b=el('button',cls,txt);
  b.type='button';
  if(typeof onClick==='function')b.addEventListener('click',onClick);
  return b;
 }

 /* ---- 1. Shared Female/Male Cast Sheets (Single & Cut-Manga) ---- */
 function loadSharedCast(){
  const list=readJson(SHARED_CAST_KEY,[]);
  return Array.isArray(list)?list.filter(x=>x&&x.id&&x.name):[];
 }
 function saveSharedCast(list){
  writeJson(SHARED_CAST_KEY,Array.isArray(list)?list:[]);
 }
 function inferCastSheetMale(item,tagsStr){
  if(item?.role==='male')return true;
  if(item?.charId)return false;
  const toks=parseTagList(tagsStr);
  return toks.some(t=>{
   const norm=t.replace(/^-?\d+(?:\.\d+)?::([\s\S]*?)::$/,'$1').trim().toLowerCase();
   if(/\b(?:boy\s*shorts|tomboy|boyfriend(?:\s+shirt|\s+jeans)?|boyish|female|girl|1girl|woman|futanari)\b/.test(norm))return false;
   return /^(?:1boy|boy|male|man|handsome man|masculine|young man|adult man|bishi|bishounen|male focus)$/.test(norm)||/(?:^|\s)(?:1boy|male focus|handsome man|masculine)(?:$|\s)/.test(norm);
  });
 }
 function upsertCastSheet(item){
  const list=loadSharedCast();
  const tagsStr=String(item.tags||'').trim();
  const inferredMale=inferCastSheetMale(item,tagsStr);
  const clean={
   id:item.id||nextId('cast'),
   name:String(item.name||'').trim()||'커마 인물',
   role:inferredMale?'male':'female',
   charId:String(item.charId||'').trim(),
   tags:tagsStr,
   uc:String(item.uc||'').trim(),
   updatedAt:Date.now()
  };
  const ix=list.findIndex(x=>x.id===clean.id);
  if(ix>=0)list[ix]=clean;
  else list.push(clean);
  saveSharedCast(list);
  return clean;
 }
 function deleteCastSheet(id){
  const prevList=loadSharedCast();
  const deleted=prevList.find(x=>x.id===id)||null;
  const list=prevList.filter(x=>x.id!==id);
  saveSharedCast(list);
  const store=loadStore();
  for(const rm of store.rooms){
   rm.castIds=(rm.castIds||[]).filter(x=>x!==id);
   for(const c of rm.cuts||[]){
    if(Array.isArray(c.castIds))c.castIds=c.castIds.filter(x=>x!==id);
   }
  }
  saveStore(store);
  try{
   const api=window.rdMb401Codex;
   if(deleted&&api&&typeof api.getCastSlots==='function'){
    const delName=String(deleted.name||'').trim();
    const delCharId=String(deleted.charId||'').trim();
    const slots=api.getCastSlots()||[];
    let touched=false;
    for(let i=slots.length-1;i>=0;i--){
     const sl=slots[i];
     if(!sl)continue;
     const matchName=Boolean(delName&&String(sl.customName||'').trim()===delName);
     const matchChar=Boolean(delCharId&&String(sl.charId||'').trim()===delCharId);
     if(!matchName&&!matchChar)continue;
     touched=true;
     if(slots.length>1&&typeof api.removeCastSlot==='function'){
      api.removeCastSlot(i);
     }else{
      if(i===0&&sl.charId&&typeof api.setCastSlotChar==='function')api.setCastSlotChar(0,'');
      if(i===0)syncGroupCharDom('');
      sl.charId='';
      sl.customName='';
      sl.tags=[];
      sl.ucTags=[];
      sl.presetIds=[];
      if(sl.targets)sl.targets={};
      if(sl.role==='partner'){sl.role='female';delete sl.partnerKind;delete sl.kindAuto;}
      api.setCastSlotName?.(i,'');
      api.setCastSlotTagStrings?.(i,[],{defer:true});
     }
    }
    if(touched){
     window.generate?.();
     window.rdFlowSyncStudioBadges?.();
     window.rdSyncCanvasDock?.();
     window.rdSyncAiToolbar?.();
    }
   }
  }catch(_){}
 }

 function syncGroupCharDom(charId){
  const g=document.getElementById('group-char');
  if(!g)return;
  const want=String(charId||'').trim();
  g.querySelectorAll('.chip[data-val]').forEach(ch=>{
   const on=Boolean(want&&ch.dataset.val===want);
   ch.classList.toggle('active',on);
   if(ch.hasAttribute('aria-pressed'))ch.setAttribute('aria-pressed',String(on));
  });
  window.renderSkinOptions?.();
 }
 function applySingleSheetObjToSlot(api,sh,idx){
  const isMale=sh.role==='male';
  const slotsNow=api.getCastSlots?.()||[];
  while(idx>=(api.getCastSlots?.()||[]).length){
   const before=(api.getCastSlots?.()||[]).length;
   api.addCastSlot?.(isMale?'partner':'female');
   if((api.getCastSlots?.()||[]).length<=before)break;
  }
  const sl=(api.getCastSlots?.()||[])[idx];
  if(!sl)return false;
  if(idx===0&&sl.charId&&typeof api.setCastSlotChar==='function'){
   api.setCastSlotChar(0,'');
  }
  sl.role=isMale?'partner':'female';
  if(isMale){
   sl.partnerKind='male';
   sl.kindAuto=false;
  }
  sl.tags=[];
  sl.ucTags=[];
  sl.presetIds=[];
  sl.charId='';
  if(sl.targets)sl.targets={};
  if(!isMale&&sh.charId&&typeof api.setCastSlotChar==='function'){
   api.setCastSlotChar(idx,sh.charId);
  }
  if(idx===0)syncGroupCharDom(!isMale&&sh.charId?sh.charId:'');
  api.setCastSlotName?.(idx,sh.name);
  const rawTags=parseTagList(sh.tags||'');
  if(isMale&&!rawTags.some(t=>/^(?:1boy|boy|male)$/i.test(t)))rawTags.unshift('boy');
  if(!isMale&&!sh.charId&&!rawTags.some(t=>/^(?:1girl|girl|female)$/i.test(t)))rawTags.unshift('girl');
  if(typeof api.setCastSlotTagStrings==='function'){
   api.setCastSlotTagStrings(idx,rawTags,{defer:true});
  }else{
   for(const t of rawTags)api.toggleCastSlotTag?.(idx,t);
  }
  const rawUc=parseTagList(sh.uc||'');
  if(typeof api.setCastSlotUcStrings==='function'){
   api.setCastSlotUcStrings(idx,rawUc,{defer:true});
  }
  return true;
 }
 function applyCastSheetToSlot(sheet,slotIdx,opts){
  const api=window.rdMb401Codex;
  if(!api||!sheet)return false;
  const idx=Math.max(0,Number(slotIdx)||0);
  if(typeof window.pushUndo==='function')try{window.pushUndo('인물 시트 적용');}catch(_){}
  const run=()=>{applySingleSheetObjToSlot(api,sheet,idx);};
  if(typeof window.withUndoSuppressed==='function')window.withUndoSuppressed(run);
  else run();
  window.generate?.();
  window.rdSyncCoordBadges?.();
  window.rdSyncCanvasDock?.();
  window.rdFlowSyncStudioBadges?.();
  if(!opts?.silent){
   window.rdToast?.('인물 시트 적용됨: '+sheet.name,'ok');
  }
  return true;
 }
 /* Sync a single saved cast sheet into live Studio castSlots WITHOUT overwriting existing slot 0 character */
 function syncSheetIntoStudioSlots(sheet,opts){
  const api=window.rdMb401Codex;
  if(!api||!sheet)return false;
  const slots=api.getCastSlots?.()||[];
  const shName=String(sheet.name||'').trim();
  const shCharId=String(sheet.charId||'').trim();
  let targetIdx=-1;
  for(let i=0;i<slots.length;i++){
   const sl=slots[i];
   if(!sl)continue;
   if((shName&&String(sl.customName||'').trim()===shName)||(shCharId&&String(sl.charId||'').trim()===shCharId)){
    targetIdx=i;
    break;
   }
  }
  if(targetIdx<0){
   const s0=slots[0];
   const s0Empty=Boolean(s0&&!String(s0.charId||'').trim()&&!String(s0.customName||'').trim()&&!(Array.isArray(s0.tags)&&s0.tags.length));
   if(s0Empty)targetIdx=0;
   else if(slots.length<6)targetIdx=slots.length;
   else targetIdx=slots.length-1;
  }
  const run=()=>{applySingleSheetObjToSlot(api,sheet,targetIdx);};
  if(typeof window.withUndoSuppressed==='function')window.withUndoSuppressed(run);
  else run();
  window.generate?.();
  window.rdSyncCanvasDock?.();
  window.rdFlowSyncStudioBadges?.();
  window.rdSyncAiToolbar?.();
  if(!opts?.silent)window.rdToast?.(sheet.name+' 시트를 슬롯 '+(targetIdx+1)+'에 연동했어요','ok');
  return true;
 }
 /* Apply selected cast sheets into live Studio cast slots (works in BOTH Single & Cut-Manga) */
 function applyCastSheetsToStudio(sheets,opts){
  const api=window.rdMb401Codex;
  if(!api)return false;
  const list=Array.isArray(sheets)?sheets.filter(Boolean):[];
  if(!list.length)return false;
  if(typeof window.pushUndo==='function')try{window.pushUndo('인물 시트 적용');}catch(_){}
  const run=()=>{
   if(typeof api.resetCastSlots==='function')api.resetCastSlots();
   const cur=api.getCastSlots?.()||[];
   while(cur.length>0&&typeof api.removeCastSlot==='function'){
    const before=cur.length;
    api.removeCastSlot(cur.length-1);
    if((api.getCastSlots?.()||[]).length>=before)break;
   }
   list.forEach((sh,idx)=>{applySingleSheetObjToSlot(api,sh,idx);});
  };
  if(typeof window.withUndoSuppressed==='function')window.withUndoSuppressed(run);
  else run();
  window.generate?.();
  window.rdSyncCoordBadges?.();
  window.rdSyncCanvasDock?.();
  window.rdFlowSyncStudioBadges?.();
  if(!opts?.silent){
   const names=list.map(x=>x.name).join(' · ');
   window.rdToast?.('인물 시트 적용됨: '+names,'ok');
  }
  return true;
 }

 /* ---- 2. Multi-Workroom Cut-Manga Store & Snapshots ---- */
 function makeEmptyCut(num){
  return {
   id:nextId('cut'),
   note:'',
   castIds:null,
   confirmed:false,
   confirmedImg:'',
   hasImg:false,
   confirmedHistId:null,
   snapshot:null,
   label:num+'컷'
  };
 }
 function makeRoom(title,cutCount,castIds){
  const cnt=Math.max(1,Math.min(12,Number(cutCount)||3));
  const cuts=[];
  for(let i=1;i<=cnt;i++)cuts.push(makeEmptyCut(i));
  const now=Date.now();
  return {
   id:nextId('room'),
   title:String(title||'').trim()||'작업실 1',
   createdAt:now,
   updatedAt:now,
   castIds:Array.isArray(castIds)?castIds.slice():[],
   activeCutId:cuts[0].id,
   cuts
  };
 }

 function migrateInlineCutImgs(st){
  if(!st||!Array.isArray(st.rooms))return;
  const toMigrate=[];
  for(const rm of st.rooms){
   if(!rm||!Array.isArray(rm.cuts))continue;
   for(const c of rm.cuts){
    if(c&&c.id&&typeof c.confirmedImg==='string'&&c.confirmedImg.startsWith('data:')){
     cutImgMem.set(c.id,c.confirmedImg);
     c.hasImg=true;
     toMigrate.push({id:c.id,url:c.confirmedImg});
    }
   }
  }
  if(!toMigrate.length)return;
  Promise.all(toMigrate.map(x=>saveCutImgIdb(x.id,x.url))).then(oks=>{
   if(!oks.some(Boolean))return;
   const latest=readJson(STORE_KEY,null);
   if(!latest||!Array.isArray(latest.rooms))return;
   const savedIds=new Set(toMigrate.filter((_,i)=>oks[i]).map(x=>x.id));
   let dirty=false;
   for(const rm of latest.rooms){
    for(const c of (rm?.cuts||[])){
     if(c&&savedIds.has(c.id)&&c.confirmedImg){
      c.confirmedImg='';
      c.hasImg=true;
      dirty=true;
     }
    }
   }
   if(dirty)writeJson(STORE_KEY,latest);
  });
 }

 function sanitizeCutObj(c,idx){
  const base=makeEmptyCut(idx+1);
  if(!c||typeof c!=='object')return base;
  return {
   id:typeof c.id==='string'&&c.id.trim()?c.id.trim():base.id,
   note:typeof c.note==='string'?c.note:'',
   castIds:Array.isArray(c.castIds)?c.castIds.filter(x=>typeof x==='string'&&x):null,
   confirmed:Boolean(c.confirmed),
   confirmedImg:typeof c.confirmedImg==='string'?c.confirmedImg:'',
   hasImg:Boolean(c.hasImg||c.confirmedImg),
   confirmedHistId:c.confirmedHistId!=null?c.confirmedHistId:null,
   snapshot:(c.snapshot&&typeof c.snapshot==='object')?c.snapshot:null,
   label:typeof c.label==='string'&&c.label.trim()?c.label.trim():base.label,
   bubbles:Array.isArray(c.bubbles)?c.bubbles.slice(0,8).filter(b=>b&&typeof b==='object').map(b=>({
    id:typeof b.id==='string'&&b.id.trim()?b.id.trim():nextId('bub'),
    type:(b.type==='thought'||b.type==='shout'||b.type==='narration')?b.type:'speech',
    text:typeof b.text==='string'?b.text:'',
    x:Number.isFinite(Number(b.x))?Math.min(0.92,Math.max(0.08,Number(b.x))):0.5,
    y:Number.isFinite(Number(b.y))?Math.min(0.92,Math.max(0.08,Number(b.y))):0.22,
    tail:(b.tail==='br'||b.tail==='tl'||b.tail==='tr'||b.tail==='none')?b.tail:'bl',
    size:(b.size==='sm'||b.size==='lg')?b.size:'md'
   })):[]
  };
 }
 function sanitizeRoomObj(rm,idx){
  if(!rm||typeof rm!=='object')return null;
  const now=Date.now();
  const rawCuts=Array.isArray(rm.cuts)&&rm.cuts.length?rm.cuts:[makeEmptyCut(1)];
  const cuts=rawCuts.map((c,ci)=>sanitizeCutObj(c,ci));
  const activeCutId=cuts.some(c=>c.id===rm.activeCutId)?rm.activeCutId:cuts[0].id;
  return {
   id:typeof rm.id==='string'&&rm.id.trim()?rm.id.trim():nextId('room'),
   title:typeof rm.title==='string'&&rm.title.trim()?rm.title.trim():('작업실 '+(idx+1)),
   createdAt:Number.isFinite(Number(rm.createdAt))?Number(rm.createdAt):now,
   updatedAt:Number.isFinite(Number(rm.updatedAt))?Number(rm.updatedAt):now,
   castIds:Array.isArray(rm.castIds)?rm.castIds.filter(x=>typeof x==='string'&&x):[],
   activeCutId,
   cuts
  };
 }
 function loadStore(){
  const st=readJson(STORE_KEY,null);
  if(st&&typeof st==='object'&&Array.isArray(st.rooms)){
   const cleanRooms=st.rooms.map((rm,i)=>sanitizeRoomObj(rm,i)).filter(Boolean);
   const clean={
    schemaVersion:2,
    active:Boolean(st.active),
    view:(st.view==='board'||st.view==='cut')?st.view:'rooms',
    activeRoomId:cleanRooms.some(r=>r.id===st.activeRoomId)?st.activeRoomId:(cleanRooms[0]?cleanRooms[0].id:''),
    rooms:cleanRooms
   };
   if(st.schemaVersion!==2)writeJson(STORE_KEY,clean);
   migrateInlineCutImgs(clean);
   return clean;
  }
  const rooms=[];
  const legacy=readJson(LEGACY_PROJECT_KEY,null);
  if(legacy&&Array.isArray(legacy.cuts)&&legacy.cuts.length){
   const now=Date.now();
   const srm=sanitizeRoomObj({
    id:nextId('room'),
    title:(legacy.projectTitle&&legacy.projectTitle!=='새 컷만화')?legacy.projectTitle:'작업실 1',
    createdAt:now,
    updatedAt:now,
    castIds:Array.isArray(legacy.castIds)?legacy.castIds.slice():[],
    activeCutId:legacy.activeCutId||legacy.cuts[0]?.id,
    cuts:legacy.cuts
   },0);
   if(srm)rooms.push(srm);
  }
  const init={
   schemaVersion:2,
   active:false,
   view:'rooms',
   activeRoomId:rooms[0]?rooms[0].id:'',
   rooms
  };
  writeJson(STORE_KEY,init);
  migrateInlineCutImgs(init);
  return init;
 }
 function saveStore(st){
  if(st&&Array.isArray(st.rooms)&&typeof indexedDB!=='undefined'){
   for(const rm of st.rooms){
    for(const c of (rm?.cuts||[])){
     if(c&&c.hasImg&&c.confirmedImg&&cutImgPersisted.has(c.id)){
      c.confirmedImg='';
     }
    }
   }
  }
  const ok=writeJson(STORE_KEY,st);
  syncHomeCardBadge();
  return ok;
 }
 function getActiveRoom(st){
  if(!st||!Array.isArray(st.rooms)||!st.rooms.length)return null;
  return st.rooms.find(r=>r.id===st.activeRoomId)||st.rooms[0];
 }
 function getActiveCut(room){
  if(!room||!Array.isArray(room.cuts)||!room.cuts.length)return null;
  return room.cuts.find(c=>c.id===room.activeCutId)||room.cuts[0];
 }

 function compactProseSnapshotRaw(rawStr){
  if(!rawStr)return rawStr;
  try{
   const obj=JSON.parse(rawStr);
   if(obj&&Array.isArray(obj.chatLog)){
    obj.chatLog=obj.chatLog.slice(-12).map((t,idx,arr)=>{
     const keepFull=idx>=arr.length-4;
     return {
      u:String(t?.u||'').slice(0,220),
      s:String(t?.s||'').slice(0,260),
      summary:String(t?.summary||'').slice(0,120),
      reply:String(t?.reply||'').slice(0,keepFull?400:180),
      mode:t?.mode||'edit',
      deltaText:String(t?.deltaText||'').slice(0,160),
      diff:Array.isArray(t?.diff)?t.diff.slice(0,keepFull?16:6):[],
      chips:keepFull&&Array.isArray(t?.chips)?t.chips.slice(0,10):[],
      en:keepFull?String(t?.en||'').slice(0,1200):'',
      ko:keepFull?String(t?.ko||'').slice(0,480):''
     };
    });
    if(Array.isArray(obj.chatHistory))obj.chatHistory=obj.chatHistory.slice(-12);
    return JSON.stringify(obj);
   }
  }catch(_){}
  return rawStr;
 }

 function captureStudioSnapshot(){
  const snap={domChips:{}};
  for(const k of STUDIO_KEYS){
   try{
    const raw=localStorage.getItem(k);
    snap[k]=k==='rd_v5_prose_studio_v1'?compactProseSnapshotRaw(raw):raw;
   }catch(_){snap[k]=null;}
  }
  for(const gid of SNAP_DOM_GROUPS){
   const g=document.getElementById(gid);
   if(!g)continue;
   const vals=[];
   g.querySelectorAll('.chip.active[data-val]').forEach(ch=>{
    if(ch.dataset.val)vals.push(ch.dataset.val);
   });
   snap.domChips[gid]=vals;
  }
  return snap;
 }
 function restoreStudioSnapshot(snap){
  if(!snap||typeof snap!=='object')return;
  for(const k of STUDIO_KEYS){
   try{
    if(snap[k]===null||snap[k]===undefined)localStorage.removeItem(k);
    else localStorage.setItem(k,snap[k]);
   }catch(_){}
  }
  const applyDomAndMemory=()=>{
   if(snap.domChips&&typeof snap.domChips==='object'){
    for(const gid of SNAP_DOM_GROUPS){
     if(!Object.hasOwn(snap.domChips,gid))continue;
     const g=document.getElementById(gid);
     if(!g)continue;
     const want=new Set(Array.isArray(snap.domChips[gid])?snap.domChips[gid]:[]);
     g.querySelectorAll('.chip[data-val]').forEach(ch=>{
      const on=want.has(ch.dataset.val);
      ch.classList.toggle('active',on);
      if(ch.hasAttribute('aria-pressed'))ch.setAttribute('aria-pressed',String(on));
     });
     if(gid==='group-char')window.renderSkinOptions?.();
    }
    window.updateAllDynamicFilters?.();
   }
   if(typeof window.rdMb401Codex?.reloadFromStorage==='function'){
    window.rdMb401Codex.reloadFromStorage();
   }
   if(typeof window.MB_PROSE_V5?.reloadFromStorage==='function'){
    window.MB_PROSE_V5.reloadFromStorage({resetVolatile:true});
   }
  };
  if(typeof window.withUndoSuppressed==='function')window.withUndoSuppressed(applyDomAndMemory);
  else applyDomAndMemory();
  window.generate?.();
  window.rdSyncCoordBadges?.();
  window.rdSyncCanvasDock?.();
  window.rdFlowSyncStudioBadges?.();
  window.rdSyncAiChatBar?.();
  window.rdSyncAiToolbar?.();
 }

 function captureCanvasThumbDataUrl(maxSide){
  try{
   const img=document.getElementById('rd-nai-img')||document.querySelector('#rd-nai-modal .mb313-media img');
   if(!img||!img.complete||!img.naturalWidth)return '';
   const nw=img.naturalWidth,nh=img.naturalHeight;
   const lim=maxSide||720;
   const sc=Math.min(1,lim/Math.max(nw,nh));
   const w=Math.max(1,Math.round(nw*sc)),h=Math.max(1,Math.round(nh*sc));
   const cv=document.createElement('canvas');
   cv.width=w;cv.height=h;
   const ctx=cv.getContext('2d');
   if(!ctx)return '';
   ctx.drawImage(img,0,0,w,h);
   return cv.toDataURL('image/jpeg',0.86);
  }catch(_){return '';}
 }

 /* ---- 3. Mode Transitions (Home -> Workrooms -> Room Board <-> Cut Editor) ---- */
 let roomsEl=null;
 let boardEl=null;
 let edgeTabEl=null;
 let drawerBdEl=null;
 let drawerEl=null;
 let castModalEl=null;
 let composeModalEl=null;
 let roomModalEl=null;
 let pendingDeleteRoomId='';
 let noteSaveTimer=0;
 let pendingNoteSave=null;

 function flushPendingNoteSave(){
  if(noteSaveTimer){clearTimeout(noteSaveTimer);noteSaveTimer=0;}
  if(pendingNoteSave){
   const fn=pendingNoteSave;
   pendingNoteSave=null;
   fn();
  }
 }

 function saveActiveCutSnapshot(st){
  flushPendingNoteSave();
  const room=getActiveRoom(st);
  const cut=getActiveCut(room);
  if(!room||!cut)return;
  cut.snapshot=captureStudioSnapshot();
  room.updatedAt=Date.now();
  saveStore(st);
 }

 function syncStudioHeaderTitle(cutMode){
  const bar=document.getElementById('rd-v27-summary');
  if(bar){
   if(cutMode){
    if(!bar.dataset.mb524OrigTitle)bar.dataset.mb524OrigTitle=bar.textContent||'스튜디오';
    bar.textContent='컷만화';
   }else if(bar.dataset.mb524OrigTitle){
    bar.textContent=bar.dataset.mb524OrigTitle;
    delete bar.dataset.mb524OrigTitle;
   }
  }
  const h=document.querySelector('#rd-nai-modal .rd-st-head h2, #rd-nai-modal .rd-st-head .rd-st-title, #rd-nai-modal .rd-st-head strong');
  if(!h)return;
  if(cutMode){
   if(!h.dataset.mb524OrigTitle)h.dataset.mb524OrigTitle=h.textContent||'스튜디오';
   h.textContent='컷만화';
  }else if(h.dataset.mb524OrigTitle){
   h.textContent=h.dataset.mb524OrigTitle;
   delete h.dataset.mb524OrigTitle;
  }
 }

 function syncOverlayTop(){
  const appbar=document.getElementById('rd-v27-appbar');
  const modal=document.getElementById('rd-nai-modal');
  const head=modal?.querySelector('.rd-st-head');
  let topPx=56;
  if(appbar&&!appbar.hidden){
   const ar=appbar.getBoundingClientRect();
   if(ar.bottom>24&&ar.bottom<160)topPx=Math.round(ar.bottom);
  }else if(head){
   const r=head.getBoundingClientRect();
   if(r.bottom>24&&r.bottom<160)topPx=Math.round(r.bottom);
  }
  if(roomsEl)roomsEl.style.top=topPx+'px';
  if(boardEl)boardEl.style.top=topPx+'px';
  if(drawerEl)drawerEl.style.top=topPx+'px';
  if(drawerBdEl)drawerBdEl.style.top=topPx+'px';
 }
 function closeQuickSheetIfOpen(){
  const qs=document.getElementById('mb332-quick-sheet');
  if(qs&&!qs.hidden){
   const back=qs.querySelector('.mb332-qs-back, .mb5211-qs-back, button[aria-label*="닫기"], button[aria-label*="뒤로"]');
   if(back)back.click();
   else qs.hidden=true;
  }
 }

 function closeCutDrawer(){
  flushPendingNoteSave();
  if(drawerEl)drawerEl.hidden=true;
  if(drawerBdEl)drawerBdEl.hidden=true;
  if(edgeTabEl)edgeTabEl.classList.remove('is-open');
 }

 function openCutDrawer(){
  ensureCutChrome();
  syncOverlayTop();
  renderCutDrawer();
  if(drawerBdEl)drawerBdEl.hidden=false;
  if(drawerEl)drawerEl.hidden=false;
  if(edgeTabEl)edgeTabEl.classList.add('is-open');
 }

 function enterCutMangaFromHome(){
  const st=loadStore();
  if(!st.active){
   writeJson(SINGLE_BAK_KEY,captureStudioSnapshot());
   st.active=true;
  }
  st.view='rooms';
  saveStore(st);
  closeQuickSheetIfOpen();
  window.rdOpenDesignTab?.('image');
  document.body.classList.add('mb524-cut-mode','mb524-cut-board-open');
  syncStudioHeaderTitle(true);
  ensureCutChrome();
  closeCutDrawer();
  if(boardEl)boardEl.hidden=true;
  if(edgeTabEl)edgeTabEl.hidden=true;
  syncOverlayTop();
  renderRooms();
  requestAnimationFrame(syncOverlayTop);
 }

 function openWorkroomsList(){
  const st=loadStore();
  if(st.view==='cut')saveActiveCutSnapshot(st);
  st.active=true;
  st.view='rooms';
  saveStore(st);
  document.body.classList.add('mb524-cut-mode','mb524-cut-board-open');
  ensureCutChrome();
  closeCutDrawer();
  if(boardEl)boardEl.hidden=true;
  if(edgeTabEl)edgeTabEl.hidden=true;
  syncOverlayTop();
  renderRooms();
  requestAnimationFrame(syncOverlayTop);
 }

 function openRoomBoard(roomId){
  const st=loadStore();
  if(st.view==='cut')saveActiveCutSnapshot(st);
  if(roomId)st.activeRoomId=roomId;
  const room=getActiveRoom(st);
  if(!room){openWorkroomsList();return;}
  st.active=true;
  st.activeRoomId=room.id;
  st.view='board';
  saveStore(st);
  document.body.classList.add('mb524-cut-mode','mb524-cut-board-open');
  ensureCutChrome();
  closeCutDrawer();
  if(roomsEl)roomsEl.hidden=true;
  if(edgeTabEl)edgeTabEl.hidden=true;
  syncOverlayTop();
  renderBoard();
  window.rdNaiRefreshHist?.();
  requestAnimationFrame(syncOverlayTop);
 }

 function exitCutMangaToSingle(opts){
  flushPendingNoteSave();
  const st=loadStore();
  if(st.active){
   if(st.view==='cut')saveActiveCutSnapshot(st);
   st.active=false;
   st.view='rooms';
   saveStore(st);
   const bak=readJson(SINGLE_BAK_KEY,null);
   if(bak)restoreStudioSnapshot(bak);
  }
  syncStudioHeaderTitle(false);
  document.body.classList.remove('mb524-cut-mode','mb524-cut-board-open');
  closeCutDrawer();
  if(roomsEl)roomsEl.hidden=true;
  if(boardEl)boardEl.hidden=true;
  if(edgeTabEl)edgeTabEl.hidden=true;
  syncCutBubbleSeedBtn();
  window.rdNaiRefreshHist?.();
  if(opts?.goHome&&typeof window.rdV30Route==='function')window.rdV30Route('home');
 }

 function clearStagePreviewForEmptyCut(){
  try{
   const img=document.getElementById('rd-nai-img');
   if(img){
    img.removeAttribute('src');
    img.hidden=true;
   }
   const stEl=document.getElementById('rd-nai-state');
   if(stEl){
    stEl.hidden=false;
    stEl.className='rd-nai-state';
    const ph=el('div','rd-nai-ph');
    ph.setAttribute('aria-hidden','true');
    stEl.replaceChildren(ph,el('p','','이 컷의 이미지를 생성해 보세요.'));
   }
  }catch(_){}
 }
 function openCutScene(cutId){
  if(window.rdNai?.isBusy?.()){
   window.rdToast?.('이미지 생성 중에는 컷을 전환할 수 없어요','warn');
   return;
  }
  const st=loadStore();
  const room=getActiveRoom(st);
  if(!room){openWorkroomsList();return;}
  if(st.view==='cut'&&room.activeCutId&&room.activeCutId!==cutId){
   saveActiveCutSnapshot(st);
  }
  st.active=true;
  room.activeCutId=cutId;
  st.view='cut';
  room.updatedAt=Date.now();
  const cut=getActiveCut(room);
  saveStore(st);

  if(cut.snapshot){
   restoreStudioSnapshot(cut.snapshot);
  }else{
   const allCast=loadSharedCast();
   const activeIds=Array.isArray(cut.castIds)?cut.castIds:(room.castIds||[]);
   const chosen=activeIds.map(id=>allCast.find(x=>x.id===id)).filter(Boolean);
   if(chosen.length)applyCastSheetsToStudio(chosen,{silent:true});
  }
  if(cut.confirmedHistId!=null&&typeof window.rdNai?.showRecById==='function'){
   Promise.resolve(window.rdNai.showRecById(cut.confirmedHistId)).catch(()=>{});
  }else if(!cut.hasImg&&!cut.confirmedImg&&!cutImgMem.has(cut.id)){
   clearStagePreviewForEmptyCut();
  }

  document.body.classList.add('mb524-cut-mode');
  document.body.classList.remove('mb524-cut-board-open');
  closeQuickSheetIfOpen();
  ensureCutChrome();
  closeCutDrawer();
  if(roomsEl)roomsEl.hidden=true;
  if(boardEl)boardEl.hidden=true;
  renderCutEdgeTab();
  window.rdNaiRefreshHist?.();
 }

 function returnToBoard(){
  const st=loadStore();
  if(st.view==='cut')saveActiveCutSnapshot(st);
  const room=getActiveRoom(st);
  if(!room){openWorkroomsList();return;}
  openRoomBoard(room.id);
 }

 function toggleConfirmActiveCut(){
  if(window.rdNai?.isBusy?.()){
   window.rdToast?.('이미지 생성이 끝난 뒤 확정해 주세요','warn');
   return false;
  }
  flushPendingNoteSave();
  const st=loadStore();
  const room=getActiveRoom(st);
  const cut=getActiveCut(room);
  if(!room||!cut)return false;
  const idx=room.cuts.indexOf(cut);
  if(cut.confirmed){
   cut.confirmed=false;
   room.updatedAt=Date.now();
   saveStore(st);
   renderCutEdgeTab();
   if(drawerEl&&!drawerEl.hidden)renderCutDrawer();
   window.rdToast?.((idx+1)+'컷 확정을 해제했어요','ok');
   return true;
  }
  const thumb=captureCanvasThumbDataUrl(960);
  if(!thumb){
   window.rdToast?.('먼저 이 컷의 이미지를 생성한 뒤 확정해 주세요','warn');
   return false;
  }
  const curRec=window.rdNai?.getCurRec?.();
  cut.confirmed=true;
  const cutId=cut.id;
  if(thumb){
   cutImgMem.set(cutId,thumb);
   cut.hasImg=true;
   if(typeof indexedDB!=='undefined'){
    cut.confirmedImg='';
    saveCutImgIdb(cutId,thumb).then(ok=>{
     if(ok)return;
     const latest=readJson(STORE_KEY,null);
     if(!latest||!Array.isArray(latest.rooms))return;
     for(const rm of latest.rooms){
      const hit=(rm?.cuts||[]).find(c=>c&&c.id===cutId);
      if(hit){hit.confirmedImg=thumb;writeJson(STORE_KEY,latest);break;}
     }
    });
   }else{
    cut.confirmedImg=thumb;
   }
  }
  if(curRec&&curRec.id!=null)cut.confirmedHistId=curRec.id;
  cut.snapshot=captureStudioSnapshot();
  room.updatedAt=Date.now();
  saveStore(st);
  renderCutEdgeTab();
  if(drawerEl&&!drawerEl.hidden)renderCutDrawer();
  const nextUnconfirmed=room.cuts.find((c,i)=>i>idx&&!c.confirmed)||room.cuts.find(c=>!c.confirmed);
  if(nextUnconfirmed){
   window.rdToast?.((idx+1)+'컷 확정 완료! 좌측 컷 메뉴에서 '+(room.cuts.indexOf(nextUnconfirmed)+1)+'컷을 이어서 작업하세요','ok');
  }else{
   window.rdToast?.('모든 컷이 확정되었어요! 보드에서 합본 저장할 수 있어요','ok');
  }
 }

 /* ---- 4. Create / Rename Workroom Modal ---- */
 function openRoomModal(editRoomId){
  if(roomModalEl&&roomModalEl.isConnected)roomModalEl.remove();
  const st=loadStore();
  const editing=editRoomId?st.rooms.find(r=>r.id===editRoomId):null;

  const prevFocus=document.activeElement;
  const ov=el('div','mb524-modal-ov');
  ov.id='mb524-room-modal';
  ov.setAttribute('data-rd-ephemeral','');
  ov.setAttribute('role','dialog');
  ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-labelledby','mb524-room-modal-ttl');
  const closeRoomModal=()=>{ov.remove();try{prevFocus?.focus?.({preventScroll:true});}catch(_){}};
  const box=el('div','mb524-modal-box');

  const head=el('div','mb524-modal-head');
  const ttlEl=el('strong','mb524-modal-title',editing?'작업실 이름 변경':'새 컷만화 작업실 만들기');
  ttlEl.id='mb524-room-modal-ttl';
  const xBtn=btn('×','mb524-modal-x',closeRoomModal);
  xBtn.setAttribute('aria-label','닫기');
  head.append(ttlEl,xBtn);
  box.append(head);

  const defaultName='작업실 '+(st.rooms.length+1);
  const nameInp=el('input','mb524-inp');
  nameInp.type='text';
  nameInp.placeholder='작업실 제목 (예: 비 오는 날 카페 4컷)';
  nameInp.value=editing?editing.title:'';
  box.append(nameInp);

  let initCuts=3;
  if(!editing){
   const cutSec=el('div','mb524-form-sec-ttl','초기 컷 수 (나중에 자유롭게 추가·삭제 가능)');
   const cutSeg=el('div','mb524-cutcnt-seg');
   [2,3,4,6].forEach(n=>{
    const b=btn(n+'컷','mb524-role-btn'+(n===initCuts?' is-on':''),()=>{
     initCuts=n;
     cutSeg.querySelectorAll('.mb524-role-btn').forEach(x=>x.classList.remove('is-on'));
     b.classList.add('is-on');
    });
    cutSeg.append(b);
   });
   box.append(cutSec,cutSeg);
  }

  const acts=el('div','mb524-form-acts');
  acts.append(btn('취소','mb524-btn-sec',closeRoomModal));
  acts.append(btn(editing?'이름 저장':'작업실 생성 · 입장','mb524-btn-pri',()=>{
   const ttl=nameInp.value.trim()||(editing?editing.title:defaultName);
   if(editing){
    editing.title=ttl;
    editing.updatedAt=Date.now();
    saveStore(st);
    ov.remove();
    if(roomsEl&&!roomsEl.hidden)renderRooms();
    if(boardEl&&!boardEl.hidden)renderBoard();
    window.rdToast?.('작업실 이름을 변경했어요','ok');
    return;
   }
   const allCast=loadSharedCast().map(x=>x.id);
   const rm=makeRoom(ttl,initCuts,allCast);
   st.rooms.unshift(rm);
   st.activeRoomId=rm.id;
   saveStore(st);
   ov.remove();
   openRoomBoard(rm.id);
  }));
  box.append(acts);

  ov.append(box);
  ov.addEventListener('click',e=>{if(e.target===ov)ov.remove();});
  document.body.append(ov);
  roomModalEl=ov;
  setTimeout(()=>nameInp.focus(),20);
 }

 /* ---- 5. Shared Cast Sheet Modal (Female Catalog + Unified AI Chat Customizer) ---- */
 function getAiConnection(){
  try{
   if(typeof window.rdGetAiConnectionConfig==='function'){
    const c=window.rdGetAiConnectionConfig();
    if(c&&c.endpoint&&c.model)return c;
   }
  }catch(_){}
  const raw=readJson('mb_ai_search_cfg_v1',null);
  if(raw&&raw.endpoint&&raw.model){
   return {endpoint:String(raw.endpoint).trim(),model:String(raw.model).trim(),key:String(raw.key||'').trim()};
  }
  return null;
 }

 function parseTagList(str){
  const s=String(str||'');
  const parts=[];
  let buf='',inWeight=false;
  for(let i=0;i<s.length;i++){
   const ch=s[i];
   if(!inWeight&&/^-?\d+(?:\.\d+)?::/.test(s.slice(i))){
    const prev=buf.slice(-1);
    if(!prev||/[\s,，\n]/.test(prev)){
     const m=s.slice(i).match(/^-?\d+(?:\.\d+)?::/);
     buf+=m[0];
     i+=m[0].length-1;
     inWeight=true;
     continue;
    }
   }
   if(inWeight&&ch===':'&&s[i+1]===':'){
    buf+='::';
    i+=1;
    inWeight=false;
    continue;
   }
   if(!inWeight&&(ch===','||ch==='，'||ch==='\n')){
    parts.push(buf);
    buf='';
    continue;
   }
   buf+=ch;
  }
  if(buf)parts.push(buf);
  const seen=new Set();
  const out=[];
  for(const raw of parts){
   const t=raw.trim();
   if(!t)continue;
   const k=t.toLowerCase();
   if(seen.has(k))continue;
   seen.add(k);
   out.push(t);
  }
  return out;
 }

 function fallbackAutoCastName(userText,tags){
  const raw=String(userText||'').replace(/(?:으로|로)?\s*(?:만들어\s*줘|그려\s*줘|해\s*줘|변경|바꿔\s*줘|추가|구성해\s*줘|생성해\s*줘)\.?$/g,'').trim();
  const compact=raw.replace(/[\r\n"'`]/g,'').replace(/\s+/g,' ').trim();
  if(compact&&compact.length>=2){
   const words=compact.split(' ').filter(Boolean);
   let pick=words.length<=2?compact:(words[0]+' '+words[words.length-1]);
   if(pick.length>12)pick=pick.slice(0,12).trim();
   if(pick)return pick;
  }
  const tStr=(Array.isArray(tags)?tags:[]).join(',').toLowerCase();
  if(/mature male|old man|ojisan/.test(tStr))return '중년 남성';
  if(/1boy|\bboy\b|\bmale\b/.test(tStr))return '남자 캐릭';
  if(/1girl|\bgirl\b|\bfemale\b/.test(tStr))return '여자 캐릭';
  return '커마 인물';
 }

 const CAST_CUSTOM_JSON_SCHEMA={
  name:'cast_custom_result',
  strict:true,
  schema:{
   type:'object',
   additionalProperties:false,
   required:['name','reply','tags','uc'],
   properties:{
    name:{type:'string'},
    reply:{type:'string'},
    tags:{type:'array',items:{type:'string'}},
    uc:{type:'array',items:{type:'string'}}
   }
  }
 };

 const STATIC_CAST_CUSTOM_SYSTEM_PROMPT=[
  'You are an expert NovelAI Diffusion V5 character appearance & outfit customizer.',
  'The user describes a character appearance, gender, hair, eyes, build, or outfit in Korean (or English).',
  'STRICT CHARACTER-ONLY SCOPE: Describe ONLY permanent/default character appearance, gender, hair, eyes, build, outfit, and worn accessories. NEVER include background, scenery, weather, time of day, lighting, camera framing/angle, or transient scene actions.',
  'Follow [Mode / Current State] in the user message:',
  '- mode=slot_custom: DELTA ONLY! The catalog character default appearance/hair/eyes/build/outfit (catalog_base) is ALREADY active in the slot. Return ONLY the newly requested override/addition tags (merged with current_tags) — NEVER copy or repeat catalog_base appearance or outfit tags (e.g. for "후타", return ["futanari"] only). DO NOT include count/gender header tags like "1boy", "1girl", "2girls", or "solo".',
  '- mode=catalog_sheet: DELTA ONLY! Do NOT copy catalog_base appearance/outfit tags; emit only requested changes/additions (never emit "1girl"/"1boy"/"solo").',
  '- mode=original_sheet: Infer gender and traits naturally from the description using "girl" or "boy" only (NEVER emit count/quality/meta tags like "1girl", "1boy", "2girls", "solo", "masterpiece", "best quality", "score_9").',
  'Return ONLY valid JSON: {"name":"short 2-8 char Korean character name/nickname matching the description (e.g. 거물 아저씨, 안경 남캐, 단발 코트녀; empty string for slot_custom)","reply":"1 concise Korean sentence explaining what changed","tags":["tag1",...],"uc":["negative_tag1",...]}.',
  'Rules: tags = for slot_custom/catalog_sheet, 1 to 8 concise delta tags (never repeating catalog_base); for original_sheet, 6 to 16 lowercase English Danbooru/NAI visual tags (no quality/meta/count tags). uc = 0 to 4 concise lowercase negative tags only when needed (never include "uncensored" or active positive tags). Merge/update current_tags and current_uc cleanly.'
 ].join('\n');

 async function requestAiCastCustomize({charName,baseTags,currentTags,currentUc,userText,history,isSlotCustom,signal}){
  const cfg=getAiConnection();
  if(!cfg||!cfg.endpoint||!cfg.model){
   throw new Error('AI 연결이 설정되지 않았어요. 설정에서 AI 모델·키를 먼저 연결해 주세요.');
  }
  const sys=STATIC_CAST_CUSTOM_SYSTEM_PROMPT;
  const modeLbl=isSlotCustom?'slot_custom':(charName?'catalog_sheet':'original_sheet');
  const ctxLine='[Mode / Current State] mode='+modeLbl
   +(charName?(', catalog_char='+charName):'')
   +(baseTags?(', catalog_base='+baseTags.slice(0,180)):'')
   +', current_tags='+JSON.stringify(currentTags||[])
   +', current_uc='+JSON.stringify(currentUc||[]);

  const messages=[{role:'system',content:sys},{role:'user',content:ctxLine}];
  for(const h of (history||[]).filter(m=>m&&!m.isError&&String(m.content||'').trim()).slice(-6)){
   messages.push({role:h.role,content:h.content});
  }
  messages.push({role:'user',content:userText});

  let rawContent='';
  const sharedCall=window.rdCallOpenRouterChat||window.MB_PROSE_V5?.callOpenRouterChat;
  if(typeof sharedCall==='function'){
   const histLines=(history||[])
    .filter(m=>m&&!m.isError&&String(m.content||'').trim())
    .slice(-6)
    .map(m=>(m.role==='assistant'?'Assistant: ':'User: ')+String(m.content).trim());
   const userPayload=[ctxLine,...histLines,'User: '+String(userText||'').trim()].join('\n');
   const resp=await sharedCall(cfg,{
    system:sys,
    user:userPayload,
    temperature:0.35,
    maxTokens:900,
    timeoutMs:30000,
    jsonMode:'json',
    jsonSchema:CAST_CUSTOM_JSON_SCHEMA.schema,
    signal
   });
   rawContent=String(typeof resp==='string'?resp:(resp?.text||resp?.content||'')).trim();
  }else{
   const ac=new AbortController();
   const onAbort=()=>ac.abort();
   if(signal){
    if(signal.aborted)ac.abort();
    else signal.addEventListener('abort',onAbort,{once:true});
   }
   const timer=setTimeout(()=>ac.abort(),30000);
   try{
    const headers={'Content-Type':'application/json'};
    if(cfg.key)headers.Authorization='Bearer '+cfg.key;
    const res=await fetch(cfg.endpoint,{
     method:'POST',
     headers,
     credentials:'omit',
     referrerPolicy:'no-referrer',
     signal:ac.signal,
     body:JSON.stringify({
      model:cfg.model,
      messages,
      temperature:0.35,
      max_tokens:900
     })
    });
    if(!res.ok){
     let detail='';
     try{detail=(await res.text()).slice(0,140);}catch(_){}
     throw new Error('AI 요청 실패 ('+res.status+')'+(detail?': '+detail:''));
    }
    const data=await res.json();
    rawContent=String(data?.choices?.[0]?.message?.content||'').trim();
   }finally{
    clearTimeout(timer);
    if(signal)signal.removeEventListener('abort',onAbort);
   }
  }
  if(!rawContent)throw new Error('AI 응답이 비어 있어요. 다시 시도해 주세요.');

  let parsed=null;
  const cleaned=rawContent.replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'').trim();
  try{parsed=JSON.parse(cleaned);}catch(_){
   const m=cleaned.match(/\{[\s\S]*\}/);
   if(m){try{parsed=JSON.parse(m[0]);}catch(__){}}
  }
  if(parsed&&Array.isArray(parsed.tags)){
   const resolver=window.rdMb401Codex?.resolveDirectorTag;
   const codexLoaded=typeof window.rdMb401Codex?.isCodexLoaded==='function'?window.rdMb401Codex.isCodexLoaded():false;
   const CAST_META_RE=/^(?:masterpiece|best quality|amazing quality|very aesthetic|absurdres|highres|newest|recent|score_\d+|2girls|2boys|[3-9]\+?(?:girls|boys)|multiple (?:girls|boys)|solo)$/i;
   const normKey=s=>String(s||'').toLowerCase().replace(/_/g,' ').trim();
   const currentKeySet=new Set((Array.isArray(currentTags)?currentTags:[]).map(normKey).filter(Boolean));
   const baseKeySet=(isSlotCustom||Boolean(charName))
    ?new Set(parseTagList(String(baseTags||'')).map(normKey).filter(Boolean))
    :new Set();
   const rawTags=parseTagList(parsed.tags.join(', '));
   const cleanTags=[];
   const seenTag=new Set();
   for(const rawT of rawTags){
    let t=rawT.trim();
    if(/^futari$/i.test(t))t='futanari';
    if(isSlotCustom&&/^(?:1girl|1boy|2girls|2boys|solo)$/i.test(t))continue;
    if(!isSlotCustom){
     if(/^1girl$/i.test(t))t='girl';
     else if(/^1boy$/i.test(t))t='boy';
    }
    if(CAST_META_RE.test(t))continue;
    const r=typeof resolver==='function'?resolver(t,'char'):null;
    if(r&&!r.valid)continue;
    const val=r?.valid?r.tag:t.toLowerCase();
    const nk=normKey(val);
    if(!nk||CAST_META_RE.test(nk)||seenTag.has(nk))continue;
    if(baseKeySet.size&&baseKeySet.has(nk)&&!currentKeySet.has(nk))continue;
    if(codexLoaded&&r&&!r.known&&nk.split(/\s+/).filter(Boolean).length>=3)continue;
    seenTag.add(nk);
    cleanTags.push(val);
   }
   const rawUc=Array.isArray(parsed.uc)?parseTagList(parsed.uc.join(', ')):(currentUc||[]);
   const cleanUc=[];
   const seenUc=new Set();
   for(const u of rawUc){
    if(cleanUc.length>=5)break;
    const r=typeof resolver==='function'?resolver(u,'uc'):null;
    if(r&&!r.valid)continue;
    const val=r?.valid?r.tag:u.trim().toLowerCase();
    const nk=normKey(val);
    if(!nk||nk==='uncensored'||r?.isUncensored||seenTag.has(nk)||seenUc.has(nk))continue;
    if(codexLoaded&&r&&!r.known&&nk.split(/\s+/).filter(Boolean).length>=3)continue;
    seenUc.add(nk);
    cleanUc.push(val);
   }
   const aiName=String(parsed.name||'').replace(/[\r\n"'`]/g,'').trim().slice(0,14);
   return {
    name:aiName||fallbackAutoCastName(userText,cleanTags),
    reply:String(parsed.reply||'요청하신 베이스·네거티브 태그를 반영했어요.').trim(),
    tags:cleanTags,
    uc:cleanUc
   };
  }
  const fbTags=parseTagList(cleaned.replace(/["[\]{}]/g,' '));
  return {
   name:fallbackAutoCastName(userText,fbTags),
   reply:'요청하신 묘사를 베이스 태그로 정리했어요.',
   tags:fbTags,
   uc:currentUc||[]
  };
 }

 function getCatalogEntries(){
  try{
   const folderMap=new Map();
   const folderOrder=[];
   if(typeof window.CHAR_FOLDERS!=='undefined'&&Array.isArray(window.CHAR_FOLDERS)){
    for(const f of window.CHAR_FOLDERS){
     folderMap.set(f.key,f.label);
     folderOrder.push(f.key);
    }
   }
   const domFolderById=new Map();
   document.querySelectorAll('#group-char .char-folder').forEach(sec=>{
    const fk=sec.dataset.folder||'';
    const lbl=sec.querySelector('.char-folder-title')?.dataset.baseLabel||folderMap.get(fk)||fk||'기타';
    if(fk&&!folderMap.has(fk)){folderMap.set(fk,lbl);folderOrder.push(fk);}
    sec.querySelectorAll('.chip[data-val]').forEach(ch=>{
     domFolderById.set(ch.dataset.val,{key:fk||lbl,label:lbl});
    });
   });
   if(typeof window.getEffectiveCharacters==='function'){
    const obj=window.getEffectiveCharacters()||{};
    const entries=Object.entries(obj).map(([id,ch])=>{
     const domInfo=domFolderById.get(id);
     const fk=domInfo?.key||String(ch?.folder||ch?.series||ch?.work||'etc');
     const label=domInfo?.label||folderMap.get(fk)||String(ch?.series||ch?.work||'기타');
     return {
      id,
      name:String(ch?.name||id),
      folderKey:fk,
      series:label,
      baseTags:String(ch?.baseTags||ch?.tag||'')
     };
    });
    entries.sort((a,b)=>{
     const ia=folderOrder.indexOf(a.folderKey),ib=folderOrder.indexOf(b.folderKey);
     const oa=ia>=0?ia:999,ob=ib>=0?ib:999;
     return oa-ob;
    });
    return entries;
   }
  }catch(_){}
  return [];
 }

 function makeSendIcon(){
  const NS='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(NS,'svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('width','17');
  svg.setAttribute('height','17');
  svg.setAttribute('fill','none');
  svg.setAttribute('stroke','currentColor');
  svg.setAttribute('stroke-width','2.2');
  svg.setAttribute('stroke-linecap','round');
  svg.setAttribute('stroke-linejoin','round');
  svg.setAttribute('aria-hidden','true');
  const p1=document.createElementNS(NS,'path');
  p1.setAttribute('d','M22 2L11 13');
  const p2=document.createElementNS(NS,'path');
  p2.setAttribute('d','M22 2L15 22L11 13L2 9L22 2Z');
  svg.append(p1,p2);
  return svg;
 }

 function openCastModal(editId,opts){
  if(castModalEl&&castModalEl.isConnected)castModalEl.remove();
  const list=loadSharedCast();
  const editing=editId?list.find(x=>x.id===editId):null;
  const catalog=getCatalogEntries();
  const aiCfg=getAiConnection();

  const prevFocus=document.activeElement;
  const ov=el('div','mb524-modal-ov');
  ov.id='mb524-cast-modal';
  ov.setAttribute('data-rd-ephemeral','');
  ov.setAttribute('role','dialog');
  ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-labelledby','mb524-cast-modal-ttl');
  const box=el('div','mb524-modal-box mb524-cast-box');

  const head=el('div','mb524-modal-head');
  const ttlEl=el('strong','mb524-modal-title',editing?('✨ AI 커마 · '+editing.name):'✨ AI 커마 · 인물 시트');
  ttlEl.id='mb524-cast-modal-ttl';
  const xBtn=btn('×','mb524-modal-x',()=>{ov.remove();try{prevFocus?.focus?.({preventScroll:true});}catch(_){}});
  xBtn.setAttribute('aria-label','닫기');
  head.append(ttlEl,xBtn);
  box.append(head);

  // Compact 1-row saved cast strip (only when saved sheets exist)
  const savedStrip=el('div','mb524-saved-strip');
  const renderSavedStrip=()=>{
   savedStrip.replaceChildren();
   const curList=loadSharedCast();
   savedStrip.hidden=!curList.length;
   if(!curList.length)return;
   for(const sh of curList){
    const pill=el('div','mb524-saved-pill'+(editing&&editing.id===sh.id?' is-ed':''));
    const mainB=btn(sh.name,'mb524-saved-pill-main',()=>openCastModal(sh.id,opts));
    const delB=btn('×','mb524-saved-pill-x',e=>{
     e.stopPropagation();
     deleteCastSheet(sh.id);
     renderSavedStrip();
     if(boardEl&&!boardEl.hidden)renderBoard();
     if(drawerEl&&!drawerEl.hidden)renderCutDrawer();
     opts?.onChanged?.();
    });
    pill.append(mainB,delB);
    savedStrip.append(pill);
   }
  };
  renderSavedStrip();
  box.append(savedStrip);

  // Unified Editor State (no gender tabs)
  let selectedCharId=editing?(editing.charId||''):(opts?.presetCharId||'');
  let currentTags=parseTagList(editing?editing.tags:'');
  let currentUc=parseTagList(editing?editing.uc:'');
  let baseManualOpen=false;
  let ucManualOpen=false;
  const chatHistory=[];
  let aiReqSeq=0;
  let aiAbortCtrl=null;
  const closeModalClean=()=>{
   aiReqSeq++;
   try{aiAbortCtrl?.abort();}catch(_){}
   aiAbortCtrl=null;
   ov.remove();
   try{prevFocus?.focus?.({preventScroll:true});}catch(_){}
  };

  const form=el('div','mb524-cast-form mb524-cast-compact');

  // 1. 인물 이름 / 호칭 (full-width clean input, no catalog picker)
  const nameLbl=el('span','mb524-field-lbl','인물 이름 / 호칭');
  const nameInp=el('input','mb524-inp mb524-inp-sm');
  nameInp.type='text';
  nameInp.placeholder='비워두면 묘사에 맞게 자동 작명돼요';
  let nameEditedManually=Boolean(editing&&String(editing.name||'').trim());
  nameInp.addEventListener('input',()=>{nameEditedManually=Boolean(nameInp.value.trim());});
  nameInp.value=editing?editing.name:(opts?.presetName?String(opts.presetName).replace(/\s*\([^)]*\)/,'').trim():'');
  form.append(nameLbl,nameInp);

  // 2. AI 커스터마이징 탭 (챗)
  const aiSec=el('div','mb524-ai-sec');
  const aiHead=el('div','mb524-field-row');
  aiHead.append(el('span','mb524-field-lbl','✨ AI 커스터마이징 챗'));
  aiHead.append(el('span','mb524-ai-st'+(aiCfg?' is-ok':''),aiCfg?'AI 연동됨':'AI 미설정'));
  aiSec.append(aiHead);

  const aiLog=el('div','mb524-ai-log');
  const renderAiLog=()=>{
   aiLog.replaceChildren();
   if(!chatHistory.length){
    aiLog.append(el('div','mb524-ai-msg is-hint','원하는 외형·의상·분위기를 한국어로 요청하면 베이스·네거티브 태그를 자동 생성해요.'));
    return;
   }
   for(const m of chatHistory){
    aiLog.append(el('div','mb524-ai-msg '+(m.role==='user'?'is-u':'is-a'),m.display||m.content));
   }
   aiLog.scrollTop=aiLog.scrollHeight;
  };
  renderAiLog();

  const aiInpRow=el('div','mb524-ai-inp-row');
  const aiInp=el('input','mb524-inp mb524-inp-sm mb524-ai-inp');
  aiInp.type='text';
  aiInp.placeholder='예: 흑발 뿔테안경 흰 셔츠 남캐 / 검은 코트 단발로 변경';
  const aiSendBtn=btn('','mb524-ai-send',async()=>{
   const txt=aiInp.value.trim();
   if(!txt){aiInp.focus();return;}
   const selObj=selectedCharId?catalog.find(c=>c.id===selectedCharId):null;
   const mySeq=++aiReqSeq;
   try{aiAbortCtrl?.abort();}catch(_){}
   aiAbortCtrl=new AbortController();
   aiSendBtn.disabled=true;
   aiSendBtn.textContent='…';
   const histSnapshot=chatHistory.filter(m=>!m.isError&&String(m.content||'').trim());
   chatHistory.push({role:'user',content:txt,display:txt});
   aiInp.value='';
   renderAiLog();
   try{
    const res=await requestAiCastCustomize({
     charName:selObj?selObj.name:'',
     baseTags:selObj?selObj.baseTags:'',
     currentTags,
     currentUc,
     userText:txt,
     history:histSnapshot,
     isSlotCustom:false,
     signal:aiAbortCtrl.signal
    });
    if(mySeq!==aiReqSeq||!ov.isConnected)return;
    currentTags=res.tags;
    currentUc=res.uc;
    if(!nameEditedManually&&res.name){
     nameInp.value=res.name;
    }
    chatHistory.push({role:'assistant',content:JSON.stringify(res),display:'✨ '+res.reply});
    renderAiLog();
    renderBaseChips();
    renderUcChips();
   }catch(err){
    if(mySeq!==aiReqSeq||!ov.isConnected||err?.name==='AbortError')return;
    chatHistory.push({role:'assistant',content:'',isError:true,display:'⚠ '+(err?.message||'AI 변환에 실패했어요')});
    renderAiLog();
   }finally{
    if(mySeq===aiReqSeq&&ov.isConnected){
     aiSendBtn.disabled=false;
     aiSendBtn.replaceChildren(makeSendIcon());
    }
   }
  });
  aiInp.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();aiSendBtn.click();}
  });
  aiSendBtn.replaceChildren(makeSendIcon());
  aiSendBtn.setAttribute('aria-label','커마 요청 전송');
  aiSendBtn.title='커마 요청 전송';
  aiInpRow.append(aiInp,aiSendBtn);
  aiSec.append(aiLog,aiInpRow);
  form.append(aiSec);

  // 3. 베이스 태그 확인
  const baseSec=el('div','mb524-tag-sec');
  const baseHead=el('div','mb524-field-row');
  const baseCntLbl=el('span','mb524-field-lbl','베이스 태그 (0)');
  const baseActs=el('div','mb524-tag-head-acts');
  const baseAddRow=el('div','mb524-tag-add-row');
  baseAddRow.hidden=true;
  const baseManualInp=el('input','mb524-inp mb524-tag-manual');
  baseManualInp.type='text';
  baseManualInp.placeholder='베이스 태그 추가 (Enter)';
  const baseManualBtn=btn('+ 추가','mb524-mini-act',()=>{
   const added=parseTagList(baseManualInp.value);
   if(!added.length)return;
   currentTags=parseTagList(currentTags.concat(added).join(', '));
   baseManualInp.value='';
   renderBaseChips();
  });
  baseManualInp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();baseManualBtn.click();}});
  baseAddRow.append(baseManualInp,baseManualBtn);

  const baseToggleBtn=btn('+ 직접','mb524-cat-clear',()=>{
   baseManualOpen=!baseManualOpen;
   baseAddRow.hidden=!baseManualOpen;
   if(baseManualOpen)baseManualInp.focus();
  });
  const baseClrBtn=btn('초기화','mb524-cat-clear',()=>{currentTags=[];renderBaseChips();});
  baseActs.append(baseToggleBtn,baseClrBtn);
  baseHead.append(baseCntLbl,baseActs);
  const baseWrap=el('div','mb524-tag-chips');
  const renderBaseChips=()=>{
   baseCntLbl.textContent='베이스 태그 ('+currentTags.length+')';
   baseClrBtn.hidden=!currentTags.length;
   baseWrap.replaceChildren();
   if(!currentTags.length){
    baseWrap.append(el('span','mb524-drawer-empty',selectedCharId?'도감 기본 외형 연결됨 (추가 커마 없음)':'AI 커마 요청 시 베이스 태그가 표시돼요'));
    return;
   }
   currentTags.forEach((t,ix)=>{
    baseWrap.append(btn(t+' ×','mb524-tag-pill',()=>{currentTags.splice(ix,1);renderBaseChips();}));
   });
  };
  renderBaseChips();
  baseSec.append(baseHead,baseWrap,baseAddRow);
  form.append(baseSec);

  // 4. 네거티브 태그 확인
  const ucSec=el('div','mb524-tag-sec');
  const ucHead=el('div','mb524-field-row');
  const ucCntLbl=el('span','mb524-field-lbl','네거티브 태그 (0)');
  const ucActs=el('div','mb524-tag-head-acts');
  const ucAddRow=el('div','mb524-tag-add-row');
  ucAddRow.hidden=true;
  const ucManualInp=el('input','mb524-inp mb524-tag-manual');
  ucManualInp.type='text';
  ucManualInp.placeholder='네거티브 태그 추가 (Enter)';
  const ucManualBtn=btn('+ 추가','mb524-mini-act',()=>{
   const added=parseTagList(ucManualInp.value);
   if(!added.length)return;
   currentUc=parseTagList(currentUc.concat(added).join(', '));
   ucManualInp.value='';
   renderUcChips();
  });
  ucManualInp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ucManualBtn.click();}});
  ucAddRow.append(ucManualInp,ucManualBtn);

  const ucToggleBtn=btn('+ 직접','mb524-cat-clear',()=>{
   ucManualOpen=!ucManualOpen;
   ucAddRow.hidden=!ucManualOpen;
   if(ucManualOpen)ucManualInp.focus();
  });
  const ucClrBtn=btn('초기화','mb524-cat-clear',()=>{currentUc=[];renderUcChips();});
  ucActs.append(ucToggleBtn,ucClrBtn);
  ucHead.append(ucCntLbl,ucActs);
  const ucWrap=el('div','mb524-tag-chips');
  const renderUcChips=()=>{
   ucCntLbl.textContent='네거티브 태그 ('+currentUc.length+')';
   ucClrBtn.hidden=!currentUc.length;
   ucWrap.replaceChildren();
   if(!currentUc.length){
    ucWrap.append(el('span','mb524-drawer-empty','AI 커마 요청 시 네거티브 태그가 자동 반영돼요'));
    return;
   }
   currentUc.forEach((t,ix)=>{
    ucWrap.append(btn(t+' ×','mb524-tag-pill is-uc',()=>{currentUc.splice(ix,1);renderUcChips();}));
   });
  };
  renderUcChips();
  ucSec.append(ucHead,ucWrap,ucAddRow);
  form.append(ucSec);

  const commitSheet=(applyNow)=>{
   const nm=nameInp.value.trim();
   if(!nm){window.rdToast?.('인물 이름을 입력하거나 도감에서 선택해 주세요','warn');nameInp.focus();return;}
   if(!selectedCharId&&!currentTags.length){
    window.rdToast?.('도감을 선택하거나 AI 커마 요청으로 태그를 생성해 주세요','warn');
    aiInp.focus();
    return;
   }
   const saved=upsertCastSheet({
    id:editing?editing.id:undefined,
    name:nm,
    charId:selectedCharId,
    tags:currentTags.join(', '),
    uc:currentUc.join(', ')
   });
   const st=loadStore();
   const room=getActiveRoom(st);
   if(room){
    if(!Array.isArray(room.castIds))room.castIds=[];
    if(!room.castIds.includes(saved.id))room.castIds.push(saved.id);
    saveStore(st);
   }
   if(applyNow)applyCastSheetsToStudio([saved]);
   else syncSheetIntoStudioSlots(saved);
   if(boardEl&&!boardEl.hidden)renderBoard();
   if(drawerEl&&!drawerEl.hidden)renderCutDrawer();
   opts?.onChanged?.();
   ov.remove();
  };

  const formActs=el('div','mb524-form-acts');
  formActs.append(btn(editing?'수정 확정':'인물 시트 확정','mb524-btn-pri mb524-btn-sm',()=>commitSheet(false)));
  formActs.append(btn('취소','mb524-btn-sec mb524-btn-sm',closeModalClean));
  form.append(formActs);
  box.append(form);

  ov.append(box);
  ov.addEventListener('click',e=>{if(e.target===ov)closeModalClean();});
  document.body.append(ov);
  castModalEl=ov;
 }

 /* Dedicated AI Customizer for the currently selected character slot ('✨ AI 커마' chip) */
 function openSlotAiCustomModal(slotIdx,opts){
  const existing=document.getElementById('mb524-slot-ai-modal');
  if(existing)existing.remove();
  const api=window.rdMb401Codex;
  const slots=api?.getCastSlots?.()||[];
  const idx=Math.max(0,Math.min(Math.max(0,slots.length-1),Number(slotIdx)||0));
  const sl=slots[idx]||null;
  const catalog=getCatalogEntries();
  const charId=String(opts?.charId||sl?.charId||'').trim();
  const catObj=charId?catalog.find(c=>c.id===charId):null;
  const displayName=String(opts?.charName||catObj?.name||'현재 캐릭터').replace(/\s*\([^)]*\)/,'').trim()||'현재 캐릭터';
  const aiCfg=getAiConnection();

  const readTagObjs=arr=>Array.isArray(arr)?arr.filter(x=>x&&!x.disabled).map(x=>typeof x==='string'?x:String(x?.tag||'')).filter(Boolean):[];
  let currentTags=parseTagList(
   (typeof api?.getCastSlotTagStrings==='function'?api.getCastSlotTagStrings(idx):readTagObjs(sl?.tags)).join(', ')
  );
  let currentUc=parseTagList(
   (typeof api?.getCastSlotUcStrings==='function'?api.getCastSlotUcStrings(idx):readTagObjs(sl?.ucTags)).join(', ')
  );
  let baseManualOpen=false;
  let ucManualOpen=false;
  const chatHistory=[];
  let aiReqSeq=0;
  let aiAbortCtrl=null;

  const prevFocus=document.activeElement;
  const ov=el('div','mb524-modal-ov');
  ov.id='mb524-slot-ai-modal';
  ov.setAttribute('data-rd-ephemeral','');
  ov.setAttribute('role','dialog');
  ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-labelledby','mb524-slot-ai-modal-ttl');
  const closeSlotModal=()=>{
   aiReqSeq++;
   try{aiAbortCtrl?.abort();}catch(_){}
   aiAbortCtrl=null;
   ov.remove();
   try{prevFocus?.focus?.({preventScroll:true});}catch(_){}
  };
  const box=el('div','mb524-modal-box mb524-cast-box');

  const head=el('div','mb524-modal-head');
  const ttlEl=el('strong','mb524-modal-title','✨ AI 커마 · '+displayName);
  ttlEl.id='mb524-slot-ai-modal-ttl';
  const xBtn=btn('×','mb524-modal-x',closeSlotModal);
  xBtn.setAttribute('aria-label','닫기');
  head.append(ttlEl,xBtn);
  box.append(head);

  const form=el('div','mb524-cast-form mb524-cast-compact');

  // 1. AI Customization Chat (scoped directly to this character's outfit/hair/details)
  const aiSec=el('div','mb524-ai-sec');
  const aiHead=el('div','mb524-field-row');
  aiHead.append(el('span','mb524-field-lbl','✨ AI 커스터마이징 챗'));
  aiHead.append(el('span','mb524-ai-st'+(aiCfg?' is-ok':''),aiCfg?'AI 연동됨':'AI 미설정'));
  aiSec.append(aiHead);

  const rawCatMap=typeof window.getEffectiveCharacters==='function'?window.getEffectiveCharacters():{};
  const fullCharObj=charId?(rawCatMap[charId]||null):null;
  const skinEntries=fullCharObj?.skins?Object.entries(fullCharObj.skins):[];
  const hasCostumes=skinEntries.length>1;
  const readActiveSkin=()=>{
   try{
    if(typeof window.getActiveSingle==='function')return window.getActiveSingle('group-skin')||'default';
    const act=document.querySelector('#group-skin .chip.active');
    return act?.dataset?.val||'default';
   }catch(_){return 'default';}
  };

  const aiLog=el('div','mb524-ai-log');
  const renderAiLog=()=>{
   aiLog.replaceChildren();
   if(hasCostumes){
    const curSkin=readActiveSkin();
    const cosBubble=el('div','mb524-ai-msg is-a mb524-ai-costume-msg');
    cosBubble.append(el('div','mb524-ai-costume-ttl',displayName+' 공식 코스튬을 바로 바꿀 수 있어요'));
    const cosRow=el('div','mb524-ai-costume-row');
    for(const [skKey,skObj] of skinEntries){
     const rawName=String(skObj?.name||skKey).replace(/^공식\s*/,'');
     let shortName=rawName.replace(/\s*\([^)]*\)\s*$/,'').trim();
     if(/^기본\s+[A-Za-z]/.test(shortName))shortName='기본';
     const isAct=curSkin===skKey||(skKey==='default'&&!curSkin);
     const cb=btn(shortName||rawName,'mb524-ai-costume-chip'+(isAct?' is-active':''),()=>{
      const hiddenChip=document.querySelector('#group-skin .chip[data-val="'+skKey+'"]');
      if(hiddenChip)hiddenChip.click();
      else if(typeof window.setSingle==='function')window.setSingle('group-skin',skKey);
      queueMicrotask(()=>{
       window.generate?.();
       window.rdFlowSyncStudioBadges?.();
       window.rdSyncCanvasDock?.();
       renderAiLog();
      });
     });
     cb.title=rawName;
     cb.setAttribute('aria-pressed',isAct?'true':'false');
     cosRow.append(cb);
    }
    cosBubble.append(cosRow);
    aiLog.append(cosBubble);
   }
   if(!chatHistory.length){
    if(!hasCostumes){
     aiLog.append(el('div','mb524-ai-msg is-hint',displayName+'의 의상·헤어·소품·분위기 변경을 한국어로 요청하면 현재 슬롯에 바로 반영돼요.'));
    }
    return;
   }
   for(const m of chatHistory){
    aiLog.append(el('div','mb524-ai-msg '+(m.role==='user'?'is-u':'is-a'),m.display||m.content));
   }
   aiLog.scrollTop=aiLog.scrollHeight;
  };
  renderAiLog();

  const aiInpRow=el('div','mb524-ai-inp-row');
  const aiInp=el('input','mb524-inp mb524-inp-sm mb524-ai-inp');
  aiInp.type='text';
  aiInp.placeholder='예: 검은 트렌치코트에 단발로 바꿔줘, 안경 추가';
  const aiSendBtn=btn('','mb524-ai-send',async()=>{
   const txt=aiInp.value.trim();
   if(!txt){aiInp.focus();return;}
   const mySeq=++aiReqSeq;
   try{aiAbortCtrl?.abort();}catch(_){}
   aiAbortCtrl=new AbortController();
   aiSendBtn.disabled=true;
   aiSendBtn.textContent='…';
   const histSnapshot=chatHistory.filter(m=>!m.isError&&String(m.content||'').trim());
   chatHistory.push({role:'user',content:txt,display:txt});
   aiInp.value='';
   renderAiLog();
   try{
    const res=await requestAiCastCustomize({
     charName:catObj?catObj.name:displayName,
     baseTags:catObj?catObj.baseTags:'',
     currentTags,
     currentUc,
     userText:txt,
     history:histSnapshot,
     isSlotCustom:true,
     signal:aiAbortCtrl.signal
    });
    if(mySeq!==aiReqSeq||!ov.isConnected)return;
    currentTags=res.tags;
    currentUc=res.uc;
    chatHistory.push({role:'assistant',content:JSON.stringify(res),display:'✨ '+res.reply});
    renderAiLog();
    renderBaseChips();
    renderUcChips();
   }catch(err){
    if(mySeq!==aiReqSeq||!ov.isConnected||err?.name==='AbortError')return;
    chatHistory.push({role:'assistant',content:'',isError:true,display:'⚠ '+(err?.message||'AI 변환에 실패했어요')});
    renderAiLog();
   }finally{
    if(mySeq===aiReqSeq&&ov.isConnected){
     aiSendBtn.disabled=false;
     aiSendBtn.replaceChildren(makeSendIcon());
    }
   }
  });
  aiInp.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();aiSendBtn.click();}
  });
  aiSendBtn.replaceChildren(makeSendIcon());
  aiSendBtn.setAttribute('aria-label','커마 요청 전송');
  aiSendBtn.title='커마 요청 전송';
  aiInpRow.append(aiInp,aiSendBtn);
  aiSec.append(aiLog,aiInpRow);
  form.append(aiSec);

  // 2. Slot Base Tags
  const baseSec=el('div','mb524-tag-sec');
  const baseHead=el('div','mb524-field-row');
  const baseCntLbl=el('span','mb524-field-lbl','베이스 태그 (0)');
  const baseActs=el('div','mb524-tag-head-acts');
  const baseAddRow=el('div','mb524-tag-add-row');
  baseAddRow.hidden=true;
  const baseManualInp=el('input','mb524-inp mb524-tag-manual');
  baseManualInp.type='text';
  baseManualInp.placeholder='베이스 태그 추가 (Enter)';
  const baseManualBtn=btn('+ 추가','mb524-mini-act',()=>{
   const added=parseTagList(baseManualInp.value);
   if(!added.length)return;
   currentTags=parseTagList(currentTags.concat(added).join(', '));
   baseManualInp.value='';
   renderBaseChips();
  });
  baseManualInp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();baseManualBtn.click();}});
  baseAddRow.append(baseManualInp,baseManualBtn);
  const baseToggleBtn=btn('+ 직접','mb524-cat-clear',()=>{
   baseManualOpen=!baseManualOpen;
   baseAddRow.hidden=!baseManualOpen;
   if(baseManualOpen)baseManualInp.focus();
  });
  const baseClrBtn=btn('초기화','mb524-cat-clear',()=>{currentTags=[];renderBaseChips();});
  baseActs.append(baseToggleBtn,baseClrBtn);
  baseHead.append(baseCntLbl,baseActs);
  const baseWrap=el('div','mb524-tag-chips');
  const renderBaseChips=()=>{
   baseCntLbl.textContent='베이스 태그 ('+currentTags.length+')';
   baseClrBtn.hidden=!currentTags.length;
   baseWrap.replaceChildren();
   if(!currentTags.length){
    baseWrap.append(el('span','mb524-drawer-empty','기본 외형 유지 중 — 위 챗에서 커마를 요청해 보세요'));
    return;
   }
   currentTags.forEach((t,ix)=>{
    baseWrap.append(btn(t+' ×','mb524-tag-pill',()=>{currentTags.splice(ix,1);renderBaseChips();}));
   });
  };
  renderBaseChips();
  baseSec.append(baseHead,baseWrap,baseAddRow);
  form.append(baseSec);

  // 3. Slot Negative Tags
  const ucSec=el('div','mb524-tag-sec');
  const ucHead=el('div','mb524-field-row');
  const ucCntLbl=el('span','mb524-field-lbl','네거티브 태그 (0)');
  const ucActs=el('div','mb524-tag-head-acts');
  const ucAddRow=el('div','mb524-tag-add-row');
  ucAddRow.hidden=true;
  const ucManualInp=el('input','mb524-inp mb524-tag-manual');
  ucManualInp.type='text';
  ucManualInp.placeholder='네거티브 태그 추가 (Enter)';
  const ucManualBtn=btn('+ 추가','mb524-mini-act',()=>{
   const added=parseTagList(ucManualInp.value);
   if(!added.length)return;
   currentUc=parseTagList(currentUc.concat(added).join(', '));
   ucManualInp.value='';
   renderUcChips();
  });
  ucManualInp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ucManualBtn.click();}});
  ucAddRow.append(ucManualInp,ucManualBtn);
  const ucToggleBtn=btn('+ 직접','mb524-cat-clear',()=>{
   ucManualOpen=!ucManualOpen;
   ucAddRow.hidden=!ucManualOpen;
   if(ucManualOpen)ucManualInp.focus();
  });
  const ucClrBtn=btn('초기화','mb524-cat-clear',()=>{currentUc=[];renderUcChips();});
  ucActs.append(ucToggleBtn,ucClrBtn);
  ucHead.append(ucCntLbl,ucActs);
  const ucWrap=el('div','mb524-tag-chips');
  const renderUcChips=()=>{
   ucCntLbl.textContent='네거티브 태그 ('+currentUc.length+')';
   ucClrBtn.hidden=!currentUc.length;
   ucWrap.replaceChildren();
   if(!currentUc.length){
    ucWrap.append(el('span','mb524-drawer-empty','네거티브 태그 없음'));
    return;
   }
   currentUc.forEach((t,ix)=>{
    ucWrap.append(btn(t+' ×','mb524-tag-pill is-uc',()=>{currentUc.splice(ix,1);renderUcChips();}));
   });
  };
  renderUcChips();
  ucSec.append(ucHead,ucWrap,ucAddRow);
  form.append(ucSec);

  const acts=el('div','mb524-form-acts');
  const applySlotBtn=btn('현재 슬롯에 적용','mb524-btn-pri mb524-btn-sm',()=>{
   if(api&&sl){
    if(typeof window.pushUndo==='function')try{window.pushUndo('AI 커마 적용');}catch(_){}
    const run=()=>{
     if(typeof api.setCastSlotTagStrings==='function'){
      api.setCastSlotTagStrings(idx,currentTags,{defer:true});
     }else{
      sl.tags=[];
      for(const t of currentTags)api.toggleCastSlotTag?.(idx,t);
     }
     if(typeof api.setCastSlotUcStrings==='function'){
      api.setCastSlotUcStrings(idx,currentUc,{defer:true});
     }
    };
    if(typeof window.withUndoSuppressed==='function')window.withUndoSuppressed(run);
    else run();
    window.generate?.();
    window.rdSyncCoordBadges?.();
    window.rdSyncCanvasDock?.();
    window.rdFlowSyncStudioBadges?.();
   }
   window.rdToast?.(displayName+' 슬롯에 AI 커마를 적용했어요','ok');
   opts?.onApplied?.();
   closeSlotModal();
  });
  acts.append(applySlotBtn,btn('취소','mb524-btn-sec mb524-btn-sm',closeSlotModal));
  form.append(acts);
  box.append(form);

  ov.append(box);
  ov.addEventListener('click',e=>{if(e.target===ov)closeSlotModal();});
  document.body.append(ov);
 }

 /* Inline Cast Sheets strip inside Studio '캐릭터 선택' quick-sheet */
 function renderInlineCastSheets(container,onApplied,opts){
  if(!container)return;
  const list=loadSharedCast();
  const singleBar=Boolean(opts&&opts.singleBar);
  const activeChars=Array.isArray(opts?.activeChars)
   ?opts.activeChars.filter(Boolean)
   :(opts?.activeChar?[opts.activeChar]:[]);
  const wrap=el('div','mb524-inline-cast-bar'+(singleBar?' is-single':''));

  if(singleBar){
   let managing=false;
   const paintSingle=()=>{
    wrap.replaceChildren();
    const curList=loadSharedCast();
    const sheetCharIds=new Set(curList.map(sh=>String(sh?.charId||'').trim()).filter(Boolean));
    const sheetNames=new Set(curList.map(sh=>String(sh?.name||'').trim()).filter(Boolean));
    const visibleActiveChars=activeChars.filter(ac=>{
     const cid=String(ac?.charId||'').trim();
     const nm=String(ac?.name||'').trim();
     if(cid&&sheetCharIds.has(cid))return false;
     if(!cid&&nm&&sheetNames.has(nm))return false;
     return Boolean(nm);
    });
    const hasAny=Boolean(visibleActiveChars.length||curList.length);
    if(!hasAny)managing=false;
    wrap.classList.toggle('is-managing',managing);

    const head=el('div','mb524-inline-cast-head is-single');
    const headL=el('div','mb524-inline-cast-head-l');
    headL.append(el('span','mb524-inline-cast-ttl','인물 시트'));
    if(managing){
     headL.append(el('span','mb524-inline-cast-sub is-mgr','칩 탭으로 수정 · ×로 삭제/해제'));
    }else if(!hasAny){
     headL.append(el('span','mb524-inline-cast-sub','도감에서 고르거나 + 추가로 생성'));
    }
    head.append(headL);
    if(hasAny){
     const mgrBtn=btn(managing?'완료':'관리','mb524-inline-cast-mgr is-compact'+(managing?' is-on':''),()=>{
      managing=!managing;
      paintSingle();
     });
     head.append(mgrBtn);
    }
    wrap.append(head);

    const row=el('div','mb524-inline-cast-chips is-single');
    for(const ac of visibleActiveChars){
     const pill=el('div','mb524-cast-pill-grp is-active-char'+(managing?' is-mgr':''));
     if(managing){
      const edB=btn(ac.name,'mb524-cast-pill-main',()=>ac.onAiCustom?.());
      edB.title='AI 커마 수정';
      const clrBtn=btn('×','mb524-cast-pill-x',()=>{
       ac.onClear?.();
      });
      clrBtn.title='선택 해제';
      clrBtn.setAttribute('aria-label',ac.name+' 해제');
      pill.append(edB,clrBtn);
     }else{
      const openBtn=btn(ac.name,'mb524-cast-pill-main',()=>ac.onAiCustom?.());
      openBtn.title='AI 커마 열기';
      openBtn.setAttribute('aria-label',ac.name+' AI 커마 열기');
      pill.append(openBtn);
      if(ac.hasCustom){
       pill.classList.add('has-custom');
       const badge=el('span','mb524-cast-pill-badge','✨');
       badge.setAttribute('aria-hidden','true');
       pill.append(badge);
      }
     }
     row.append(pill);
    }
    for(const sh of curList){
     const pill=el('div','mb524-cast-pill-grp'+(managing?' is-mgr':''));
     if(managing){
      const edB=btn(sh.name,'mb524-cast-pill-main',()=>openCastModal(sh.id,{onChanged:()=>{onApplied?.();paintSingle();}}));
      edB.title='시트 수정';
      const delB=btn('×','mb524-cast-pill-x',e=>{
       e.stopPropagation();
       deleteCastSheet(sh.id);
       if(boardEl&&!boardEl.hidden)renderBoard();
       if(drawerEl&&!drawerEl.hidden)renderCutDrawer();
       onApplied?.();
       paintSingle();
      });
      delB.title='시트 삭제';
      delB.setAttribute('aria-label',sh.name+' 삭제');
      pill.append(edB,delB);
     }else{
      const selB=btn(sh.name,'mb524-cast-pill-main',()=>{
       const slotsNow=window.rdMb401Codex?.getCastSlots?.()||[];
       const alreadyIn=slotsNow.some(sl=>sl&&((sh.name&&String(sl.customName||'').trim()===sh.name)||(sh.charId&&String(sl.charId||'').trim()===sh.charId)));
       if(alreadyIn){
        openCastModal(sh.id,{onChanged:()=>{onApplied?.();paintSingle();}});
       }else{
        syncSheetIntoStudioSlots(sh);
        onApplied?.();
        paintSingle();
       }
      });
      selB.title=sh.name+' 적용';
      pill.append(selB);
      if(String(sh.tags||'').trim()||String(sh.uc||'').trim()){
       pill.classList.add('has-custom');
       const badge=el('span','mb524-cast-pill-badge','✨');
       badge.setAttribute('aria-hidden','true');
       pill.append(badge);
      }
     }
     row.append(pill);
    }
    if(!managing){
     row.append(btn('+ 추가','mb524-inline-cast-add is-single',()=>openCastModal(null,{onChanged:onApplied})));
    }
    wrap.append(row);
   };
   paintSingle();
  }else{
   const head=el('div','mb524-inline-cast-head');
   head.append(el('span','mb524-inline-cast-ttl','인물 시트'));
   head.append(btn('관리','mb524-inline-cast-mgr',()=>openCastModal(null,{onChanged:onApplied})));
   wrap.append(head);

   const row=el('div','mb524-inline-cast-row');
   for(const sh of list){
    const b=btn(sh.name,'mb524-inline-cast-chip',()=>{
     applyCastSheetsToStudio([sh]);
     onApplied?.();
    });
    row.append(b);
   }
   row.append(btn('+ AI 커마 추가','mb524-inline-cast-add',()=>openCastModal(null,{onChanged:onApplied})));
   wrap.append(row);
  }
  container.append(wrap);
 }

 /* ---- 6. Cut-Manga Composite Export Modal (Vertical / 2x2 Grid PNG) ---- */

 /* ---- 6b. Speech-Bubble & Narration Renderer + Drag Editor (v5.25.0) ---- */
 function wrapBubbleLines(ctx,text,maxW){
  const paras=String(text||'').replace(/\r\n/g,'\n').split('\n');
  const lines=[];
  for(const p of paras){
   if(!p){lines.push('');continue;}
   let cur='';
   for(const ch of p){
    const test=cur+ch;
    if(cur&&ctx.measureText(test).width>maxW){
     lines.push(cur.trimEnd());
     cur=ch===' '?'':ch;
    }else cur=test;
   }
   if(cur)lines.push(cur.trimEnd());
  }
  return lines.length?lines:['대사 입력'];
 }

 function drawRoundedRectPath(ctx,x,y,w,h,r){
  const rr=Math.min(r,w/2,h/2);
  ctx.beginPath();
  ctx.moveTo(x+rr,y);
  ctx.arcTo(x+w,y,x+w,y+h,rr);
  ctx.arcTo(x+w,y+h,x,y+h,rr);
  ctx.arcTo(x,y+h,x,y,rr);
  ctx.arcTo(x,y,x+w,y,rr);
  ctx.closePath();
 }

 function drawShoutPath(ctx,cx,cy,rx,ry){
  const spikes=16;
  ctx.beginPath();
  for(let i=0;i<spikes*2;i++){
   const ang=(i*Math.PI)/spikes;
   const mult=i%2===0?1.16:0.88;
   const px=cx+Math.cos(ang)*rx*mult;
   const py=cy+Math.sin(ang)*ry*mult;
   if(i===0)ctx.moveTo(px,py);
   else ctx.lineTo(px,py);
  }
  ctx.closePath();
 }

 function drawThoughtPath(ctx,cx,cy,rx,ry){
  const bumps=10;
  ctx.beginPath();
  for(let i=0;i<bumps;i++){
   const a0=(i/bumps)*Math.PI*2;
   const a1=((i+1)/bumps)*Math.PI*2;
   const am=(a0+a1)/2;
   const x0=cx+Math.cos(a0)*rx*0.92,y0=cy+Math.sin(a0)*ry*0.92;
   const x1=cx+Math.cos(a1)*rx*0.92,y1=cy+Math.sin(a1)*ry*0.92;
   const cpx=cx+Math.cos(am)*rx*1.20,cpy=cy+Math.sin(am)*ry*1.20;
   if(i===0)ctx.moveTo(x0,y0);
   ctx.quadraticCurveTo(cpx,cpy,x1,y1);
  }
  ctx.closePath();
 }

 function drawCutBubbles(ctx,cellX,cellY,cellW,cellH,bubbles,opts){
  const list=Array.isArray(bubbles)?bubbles:[];
  const hitboxes=[];
  const selId=opts?.selectedId||'';
  const strokeW=Math.max(2,Math.round(cellW*0.0042));
  for(const b of list){
   if(!b)continue;
   const type=b.type||'speech';
   const szMult=b.size==='sm'?0.84:(b.size==='lg'?1.22:1.0);
   const fontPx=Math.max(13,Math.round(cellW*0.038*szMult));
   const lineH=Math.round(fontPx*1.32);
   const maxTextW=Math.max(72,Math.round(cellW*0.64));
   ctx.save();
   ctx.font=(type==='shout'?'800 ':'700 ')+fontPx+'px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
   ctx.textAlign='center';
   ctx.textBaseline='middle';
   const lines=wrapBubbleLines(ctx,b.text||'대사 입력',maxTextW);
   let textW=0;
   for(const ln of lines)textW=Math.max(textW,ctx.measureText(ln).width);
   const padX=Math.round(fontPx*(type==='narration'?0.72:0.95));
   const padY=Math.round(fontPx*(type==='narration'?0.52:0.72));
   const bw=Math.min(cellW-16,Math.max(Math.round(fontPx*3.2),Math.round(textW+padX*2)));
   const bh=Math.min(cellH-16,Math.max(Math.round(fontPx*2.1),Math.round(lines.length*lineH+padY*2)));
   const nx=Math.min(0.92,Math.max(0.08,Number.isFinite(b.x)?b.x:0.5));
   const ny=Math.min(0.92,Math.max(0.08,Number.isFinite(b.y)?b.y:0.22));
   let cx=cellX+nx*cellW;
   let cy=cellY+ny*cellH;
   const tail=type==='narration'?'none':(b.tail||'bl');
   const edgePad=Math.max(12,Math.round(fontPx*0.55));
   const tailPad=tail==='none'?0:Math.max(12,Math.round(fontPx*0.92));
   const topPad=edgePad+(tail==='tl'||tail==='tr'?tailPad:0);
   const botPad=edgePad+(tail==='bl'||tail==='br'?tailPad:0);
   cx=Math.min(cellX+cellW-bw/2-edgePad,Math.max(cellX+bw/2+edgePad,cx));
   cy=Math.min(cellY+cellH-bh/2-botPad,Math.max(cellY+bh/2+topPad,cy));
   const bx=cx-bw/2,by=cy-bh/2;

   ctx.lineWidth=strokeW;
   ctx.strokeStyle='#111827';
   ctx.fillStyle=type==='narration'?'rgba(255,255,255,0.96)':'#FFFFFF';
   ctx.lineJoin='round';

   // Tail behind body
   if(tail!=='none'){
    const isLeft=tail==='bl'||tail==='tl';
    const isTop=tail==='tl'||tail==='tr';
    const dirX=isLeft?-1:1;
    const dirY=isTop?-1:1;
    const tailLen=Math.max(12,Math.round(fontPx*0.92));
    if(type==='thought'){
     const r1=Math.max(4,Math.round(fontPx*0.24));
     const r2=Math.max(2.5,Math.round(fontPx*0.14));
     const sx=cx+dirX*bw*0.24,sy=cy+dirY*(bh/2+r1*1.1);
     for(const [dx,dy,rr] of [[sx,sy,r1],[sx+dirX*r1*1.7,sy+dirY*r1*1.7,r2]]){
      ctx.beginPath();
      ctx.arc(dx,dy,rr,0,Math.PI*2);
      ctx.fill();
      ctx.stroke();
     }
    }else{
     const base1X=cx+dirX*bw*0.12;
     const base2X=cx+dirX*bw*0.30;
     const baseY=cy+dirY*(bh*0.38);
     const tipX=cx+dirX*(bw*0.34+tailLen*0.35);
     const tipY=cy+dirY*(bh/2+tailLen);
     ctx.beginPath();
     ctx.moveTo(base1X,baseY);
     ctx.lineTo(tipX,tipY);
     ctx.lineTo(base2X,baseY);
     ctx.closePath();
     ctx.fill();
     ctx.stroke();
    }
   }

   // Main bubble body (stroke then fill-over-seam so tail connects cleanly)
   const drawBody=()=>{
    if(type==='narration'){
     ctx.beginPath();
     ctx.rect(bx,by,bw,bh);
    }else if(type==='shout'){
     drawShoutPath(ctx,cx,cy,bw/2,bh/2);
    }else if(type==='thought'){
     drawThoughtPath(ctx,cx,cy,bw/2,bh/2);
    }else{
     drawRoundedRectPath(ctx,bx,by,bw,bh,Math.min(bw,bh)*0.42);
    }
   };
   drawBody();
   ctx.fill();
   ctx.stroke();

   // Re-fill inner tail seam for speech/shout so no black seam line crosses tail base
   if(tail!=='none'&&(type==='speech'||type==='shout')){
    const isLeft=tail==='bl'||tail==='tl';
    const isTop=tail==='tl'||tail==='tr';
    const dirX=isLeft?-1:1,dirY=isTop?-1:1;
    const tailLen=Math.max(12,Math.round(fontPx*0.92));
    const base1X=cx+dirX*bw*0.13,base2X=cx+dirX*bw*0.29,baseY=cy+dirY*(bh*0.36);
    const tipX=cx+dirX*(bw*0.34+tailLen*0.35),tipY=cy+dirY*(bh/2+tailLen);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(base1X,baseY);
    ctx.lineTo(tipX,tipY);
    ctx.lineTo(base2X,baseY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
   }

   // Text
   ctx.fillStyle='#111827';
   const totalH=lines.length*lineH;
   const startY=cy-totalH/2+lineH/2;
   lines.forEach((ln,i)=>ctx.fillText(ln,cx,startY+i*lineH));

   // Selection ring in editor
   if(selId&&b.id===selId){
    ctx.save();
    ctx.strokeStyle='#6366F1';
    ctx.lineWidth=Math.max(2,Math.round(strokeW*1.1));
    ctx.setLineDash([6,4]);
    ctx.strokeRect(bx-5,by-5,bw+10,bh+10);
    ctx.restore();
   }
   ctx.restore();
   hitboxes.push({id:b.id,x:bx-6,y:by-6,w:bw+12,h:bh+12});
  }
  return hitboxes;
 }

 function openBubbleEditorModal(cutId,onSaved){
  const st=loadStore();
  const room=getActiveRoom(st);
  const cutIdx=room?room.cuts.findIndex(c=>c.id===cutId):-1;
  if(!room||cutIdx<0)return;
  const cut=room.cuts[cutIdx];
  const prevFocus=document.activeElement;
  if(document.getElementById('mb524-bubble-modal'))document.getElementById('mb524-bubble-modal').remove();

  let draft=(Array.isArray(cut.bubbles)?cut.bubbles:[]).map(b=>({...b}));
  let selId=draft[0]?.id||'';
  let cutImg=null;
  let hitboxes=[];

  const ov=el('div','mb524-modal-ov');
  ov.id='mb524-bubble-modal';
  ov.setAttribute('data-rd-ephemeral','');
  ov.setAttribute('role','dialog');
  ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-labelledby','mb524-bubble-modal-ttl');
  const closeModal=()=>{ov.remove();try{prevFocus?.focus?.({preventScroll:true});}catch(_){}};
  const box=el('div','mb524-modal-box mb524-bub-box');

  const head=el('div','mb524-modal-head');
  const ttl=el('strong','mb524-modal-title',(cutIdx+1)+'컷 말풍선·대사 편집');
  ttl.id='mb524-bubble-modal-ttl';
  const xBtn=btn('×','mb524-modal-x',closeModal);
  xBtn.setAttribute('aria-label','닫기');
  head.append(ttl,xBtn);
  box.append(head);

  const stageWrap=el('div','mb524-bub-stage');
  const cv=document.createElement('canvas');
  cv.className='mb524-bub-canvas';
  stageWrap.append(cv);
  const hintLine=el('div','mb524-bub-hint','말풍선을 드래그해 원하는 위치로 옮길 수 있어요');
  box.append(stageWrap,hintLine);

  const chipBar=el('div','mb524-bub-chips');
  const editorWrap=el('div','mb524-bub-editor');
  box.append(chipBar,editorWrap);

  const drawStage=()=>{
   const w=720;
   const h=cutImg?Math.round(w*(cutImg.naturalHeight/Math.max(1,cutImg.naturalWidth))):900;
   const clampedH=Math.min(1080,Math.max(480,h));
   if(cv.width!==w||cv.height!==clampedH){cv.width=w;cv.height=clampedH;}
   const ctx=cv.getContext('2d');
   if(!ctx)return;
   if(cutImg){
    const sc=Math.max(w/cutImg.naturalWidth,clampedH/cutImg.naturalHeight);
    const dw=cutImg.naturalWidth*sc,dh=cutImg.naturalHeight*sc;
    ctx.drawImage(cutImg,(w-dw)/2,(clampedH-dh)/2,dw,dh);
   }else{
    ctx.fillStyle='#1E2436';
    ctx.fillRect(0,0,w,clampedH);
    ctx.fillStyle='#94A3B8';
    ctx.font='700 26px sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText((cutIdx+1)+'컷 이미지 미생성 (대사 미리 배치 가능)',w/2,clampedH/2);
   }
   hitboxes=drawCutBubbles(ctx,0,0,w,clampedH,draft,{selectedId:selId});
  };

  // Drag & select on canvas
  let dragId='',dragDx=0,dragDy=0;
  const toCanvasPt=e=>{
   const r=cv.getBoundingClientRect();
   return {
    x:(e.clientX-r.left)*(cv.width/Math.max(1,r.width)),
    y:(e.clientY-r.top)*(cv.height/Math.max(1,r.height))
   };
  };
  cv.addEventListener('pointerdown',e=>{
   const pt=toCanvasPt(e);
   for(let i=hitboxes.length-1;i>=0;i--){
    const hb=hitboxes[i];
    if(pt.x>=hb.x&&pt.x<=hb.x+hb.w&&pt.y>=hb.y&&pt.y<=hb.y+hb.h){
     const b=draft.find(x=>x.id===hb.id);
     if(!b)break;
     selId=b.id;
     dragId=b.id;
     dragDx=pt.x-b.x*cv.width;
     dragDy=pt.y-b.y*cv.height;
     try{cv.setPointerCapture(e.pointerId);}catch(_){}
     renderControls();
     drawStage();
     return;
    }
   }
  });
  cv.addEventListener('pointermove',e=>{
   if(!dragId)return;
   const b=draft.find(x=>x.id===dragId);
   if(!b)return;
   const pt=toCanvasPt(e);
   b.x=Math.min(0.92,Math.max(0.08,(pt.x-dragDx)/Math.max(1,cv.width)));
   b.y=Math.min(0.92,Math.max(0.08,(pt.y-dragDy)/Math.max(1,cv.height)));
   drawStage();
  });
  const endDrag=()=>{dragId='';};
  cv.addEventListener('pointerup',endDrag);
  cv.addEventListener('pointercancel',endDrag);

  const TYPE_LABELS={speech:'말풍선',thought:'생각',shout:'외침',narration:'내레이션'};
  const TAIL_LABELS=[['bl','↙ 좌하'],['br','↘ 우하'],['tl','↖ 좌상'],['tr','↗ 우상'],['none','없음']];
  const SIZE_LABELS=[['sm','소'],['md','중'],['lg','대']];

  const renderControls=()=>{
   chipBar.replaceChildren();
   draft.forEach((b,i)=>{
    const cBtn=btn('#'+(i+1)+' '+(TYPE_LABELS[b.type]||'말풍선'),'mb524-bub-chip'+(b.id===selId?' is-on':''),()=>{
     selId=b.id;
     renderControls();
     drawStage();
    });
    chipBar.append(cBtn);
   });
   const addBtn=btn('+ 말풍선 추가','mb524-bub-chip is-add',()=>{
    if(draft.length>=8){window.rdToast?.('컷당 말풍선은 최대 8개까지 추가할 수 있어요','warn');return;}
    const nb={
     id:nextId('bub'),
     type:'speech',
     text:'대사를 입력하세요',
     x:Math.min(0.75,0.28+(draft.length%3)*0.22),
     y:Math.min(0.78,0.20+Math.floor(draft.length/3)*0.24),
     tail:'bl',
     size:'md'
    };
    draft.push(nb);
    selId=nb.id;
    renderControls();
    drawStage();
    setTimeout(()=>editorWrap.querySelector('textarea')?.focus?.(),30);
   });
   chipBar.append(addBtn);

   editorWrap.replaceChildren();
   const cur=draft.find(x=>x.id===selId);
   if(!cur){
    editorWrap.append(el('div','mb524-bub-empty','위 "+ 말풍선 추가" 버튼을 눌러 대사나 내레이션을 올려 보세요.'));
    return;
   }

   const ta=document.createElement('textarea');
   ta.className='mb524-bub-ta';
   ta.rows=2;
   ta.placeholder='대사를 입력하세요 (엔터로 줄바꿈)';
   ta.value=cur.text||'';
   ta.addEventListener('input',()=>{
    cur.text=ta.value;
    drawStage();
   });
   editorWrap.append(ta);

   const typeRow=el('div','mb524-bub-row');
   typeRow.append(el('span','mb524-bub-lbl','스타일'));
   for(const [k,lbl] of Object.entries(TYPE_LABELS)){
    typeRow.append(btn(lbl,'mb524-bub-opt'+(cur.type===k?' is-on':''),()=>{
     cur.type=k;
     renderControls();
     drawStage();
    }));
   }
   editorWrap.append(typeRow);

   if(cur.type!=='narration'){
    const tailRow=el('div','mb524-bub-row');
    tailRow.append(el('span','mb524-bub-lbl','꼬리'));
    for(const [k,lbl] of TAIL_LABELS){
     tailRow.append(btn(lbl,'mb524-bub-opt'+((cur.tail||'bl')===k?' is-on':''),()=>{
      cur.tail=k;
      renderControls();
      drawStage();
     }));
    }
    editorWrap.append(tailRow);
   }

   const sizeRow=el('div','mb524-bub-row');
   sizeRow.append(el('span','mb524-bub-lbl','크기'));
   for(const [k,lbl] of SIZE_LABELS){
    sizeRow.append(btn(lbl,'mb524-bub-opt'+((cur.size||'md')===k?' is-on':''),()=>{
     cur.size=k;
     renderControls();
     drawStage();
    }));
   }
   const delBtn=btn('삭제','mb524-bub-opt is-del',()=>{
    draft=draft.filter(x=>x.id!==cur.id);
    selId=draft[0]?.id||'';
    renderControls();
    drawStage();
   });
   sizeRow.append(delBtn);
   editorWrap.append(sizeRow);
  };

  const foot=el('div','mb524-modal-foot');
  const saveBtn=btn('저장','mb524-btn-pri',()=>{
   const fresh=loadStore();
   const r2=getActiveRoom(fresh);
   const c2=r2?.cuts.find(x=>x.id===cutId);
   if(c2){
    c2.bubbles=draft.map(b=>({
     id:b.id,
     type:b.type||'speech',
     text:String(b.text||'').trim()||'대사',
     x:Number(b.x.toFixed(4)),
     y:Number(b.y.toFixed(4)),
     tail:b.tail||'bl',
     size:b.size||'md'
    }));
    r2.updatedAt=Date.now();
    saveStore(fresh);
   }
   closeModal();
   if(boardEl&&!boardEl.hidden)renderBoard();
   if(typeof onSaved==='function')onSaved();
   window.rdToast?.((cutIdx+1)+'컷 말풍선을 저장했어요','ok');
  });
  const cancelBtn=btn('취소','mb524-btn-sec',closeModal);
  foot.append(saveBtn,cancelBtn);
  box.append(foot);

  ov.append(box);
  ov.addEventListener('click',e=>{if(e.target===ov)closeModal();});
  document.body.append(ov);

  renderControls();
  drawStage();

  // Hydrate actual cut image async
  (async()=>{
   const src=getCutImgSync(cut)||await loadCutImgIdb(cut.id);
   if(!src||!ov.isConnected)return;
   const im=new Image();
   im.onload=()=>{
    if(!ov.isConnected)return;
    cutImg=im;
    drawStage();
   };
   im.src=src;
  })();
 }

 function openComposeModal(){
  const st=loadStore();
  const room=getActiveRoom(st);
  if(!room)return;
  const ready=room.cuts.filter(c=>c.confirmed&&(c.hasImg||c.confirmedImg||cutImgMem.has(c.id)));
  if(!ready.length){
   window.rdToast?.('먼저 1개 이상의 컷을 확정해 주세요','warn');
   return;
  }
  if(composeModalEl&&composeModalEl.isConnected)composeModalEl.remove();
  const prevFocus=document.activeElement;
  const ov=el('div','mb524-modal-ov');
  ov.id='mb524-compose-modal';
  ov.setAttribute('data-rd-ephemeral','');
  ov.setAttribute('role','dialog');
  ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-labelledby','mb524-compose-modal-ttl');
  const closeCompModal=()=>{ov.remove();try{prevFocus?.focus?.({preventScroll:true});}catch(_){}};
  const box=el('div','mb524-modal-box');

  const head=el('div','mb524-modal-head');
  const ttlEl=el('strong','mb524-modal-title',room.title+' 합본 미리보기 ('+ready.length+'컷)');
  ttlEl.id='mb524-compose-modal-ttl';
  const xBtn=btn('×','mb524-modal-x',closeCompModal);
  xBtn.setAttribute('aria-label','닫기');
  head.append(ttlEl,xBtn);
  box.append(head);

  let layout='vertical';
  const seg=el('div','mb524-role-seg');
  const cv=document.createElement('canvas');
  cv.className='mb524-comp-canvas';

  let renderSeq=0;
  let compositeReady=false;
  const dlBtn=btn('합본 렌더링 중…','mb524-btn-pri',async()=>{
   if(!compositeReady||dlBtn.disabled)return;
   const fname='nai-cutmanga-'+Date.now()+'.png';
   if(window.AndroidBridge&&typeof window.AndroidBridge.saveBase64==='function'&&typeof window.rdSaveBlobFile==='function'){
    dlBtn.disabled=true;
    try{
     const blob=await new Promise(res=>cv.toBlob(res,'image/png'));
     if(!blob){window.rdToast?.('합본 이미지를 생성하지 못했어요','warn');return;}
     const ok=await window.rdSaveBlobFile(blob,fname,'image/png');
     if(!ok)window.rdToast?.('합본 PNG 저장에 실패했어요','warn');
    }finally{
     if(ov.isConnected)dlBtn.disabled=!compositeReady;
    }
    return;
   }
   const a=document.createElement('a');
   a.href=cv.toDataURL('image/png');
   a.download=fname;
   document.body.append(a);
   a.click();
   a.remove();
   window.rdToast?.('컷만화 합본 PNG를 저장했어요','ok');
  });
  dlBtn.disabled=true;

  const drawComposite=async()=>{
   const mySeq=++renderSeq;
   compositeReady=false;
   dlBtn.disabled=true;
   dlBtn.textContent='합본 렌더링 중…';
   const loaded=[];
   for(const c of ready){
    if(mySeq!==renderSeq||!ov.isConnected)return;
    const src=getCutImgSync(c)||await loadCutImgIdb(c.id);
    if(!src)continue;
    const im=await new Promise(res=>{
     const i=new Image();
     i.onload=()=>res(i);
     i.onerror=()=>res(null);
     i.src=src;
    });
    if(im)loaded.push({im,note:c.note||'',bubbles:Array.isArray(c.bubbles)?c.bubbles:[]});
   }
   if(mySeq!==renderSeq||!ov.isConnected)return;
   if(!loaded.length){
    dlBtn.textContent='저장할 이미지 없음';
    return;
   }
   const baseGap=24,basePad=28;
   const baseCellW=layout==='grid'?640:900;
   const baseCellH=layout==='grid'?640:Math.round(baseCellW*(loaded[0].im.naturalHeight/Math.max(1,loaded[0].im.naturalWidth)));
   const cols=layout==='grid'?2:1;
   const rows=Math.ceil(loaded.length/cols);
   const rawW=basePad*2+cols*baseCellW+(cols-1)*baseGap;
   const rawH=basePad*2+rows*baseCellH+(rows-1)*baseGap;
   const MAX_H=8192,MAX_PIXELS=16777216;
   const scale=Math.min(1,MAX_H/Math.max(1,rawH),Math.sqrt(MAX_PIXELS/Math.max(1,rawW*rawH)));
   const gap=Math.max(8,Math.round(baseGap*scale));
   const pad=Math.max(10,Math.round(basePad*scale));
   const cellW=Math.max(120,Math.round(baseCellW*scale));
   const cellH=Math.max(120,Math.round(baseCellH*scale));
   cv.width=pad*2+cols*cellW+(cols-1)*gap;
   cv.height=pad*2+rows*cellH+(rows-1)*gap;
   const ctx=cv.getContext('2d');
   if(!ctx)return;
   ctx.fillStyle='#FFFFFF';
   ctx.fillRect(0,0,cv.width,cv.height);
   loaded.forEach((item,idx)=>{
    const r=Math.floor(idx/cols),c=idx%cols;
    const x=pad+c*(cellW+gap),y=pad+r*(cellH+gap);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x,y,cellW,cellH);
    ctx.clip();
    const sc=Math.max(cellW/item.im.naturalWidth,cellH/item.im.naturalHeight);
    const dw=item.im.naturalWidth*sc,dh=item.im.naturalHeight*sc;
    ctx.drawImage(item.im,x+(cellW-dw)/2,y+(cellH-dh)/2,dw,dh);
    ctx.restore();
    ctx.strokeStyle='#111827';
    ctx.lineWidth=Math.max(2,Math.round(4*scale));
    ctx.strokeRect(x,y,cellW,cellH);
    if(item.bubbles&&item.bubbles.length){
     drawCutBubbles(ctx,x,y,cellW,cellH,item.bubbles);
    }else if(item.note){
     const fontPx=Math.max(14,Math.round(26*scale));
     ctx.font='700 '+fontPx+'px sans-serif';
     const tw=Math.min(cellW-Math.round(48*scale),ctx.measureText(item.note).width+Math.round(36*scale));
     const bx=x+cellW-tw-Math.round(16*scale),by=y+Math.round(16*scale),bh=Math.max(26,Math.round(46*scale));
     ctx.fillStyle='rgba(255,255,255,0.94)';
     ctx.fillRect(bx,by,tw,bh);
     ctx.strokeStyle='#111827';
     ctx.lineWidth=Math.max(1.5,2.5*scale);
     ctx.strokeRect(bx,by,tw,bh);
     ctx.fillStyle='#111827';
     ctx.fillText(item.note,bx+Math.round(18*scale),by+Math.round(32*scale),tw-Math.round(32*scale));
    }
   });
   compositeReady=true;
   dlBtn.disabled=false;
   dlBtn.textContent='합본 PNG 저장';
  };

  const bVert=btn('세로 컷 (웹툰형)','mb524-role-btn is-on',()=>{layout='vertical';bVert.classList.add('is-on');bGrid.classList.remove('is-on');drawComposite();});
  const bGrid=btn('2×2 격자형','mb524-role-btn',()=>{layout='grid';bGrid.classList.add('is-on');bVert.classList.remove('is-on');drawComposite();});
  seg.append(bVert,bGrid);
  const compBubRow=el('div','mb524-comp-bub-row');
  ready.forEach((c,i)=>{
   const cnt=Array.isArray(c.bubbles)?c.bubbles.length:0;
   const bChip=btn((i+1)+'컷 💬'+(cnt?' '+cnt:''),'mb524-bub-chip'+(cnt?' is-on':''),()=>{
    openBubbleEditorModal(c.id,()=>{
     const st2=loadStore();
     const rm2=getActiveRoom(st2);
     const c2=rm2?.cuts.find(x=>x.id===c.id);
     if(c2){
      c.bubbles=Array.isArray(c2.bubbles)?c2.bubbles:[];
      bChip.textContent=(i+1)+'컷 💬'+(c.bubbles.length?' '+c.bubbles.length:'');
      bChip.classList.toggle('is-on',c.bubbles.length>0);
     }
     drawComposite();
    });
   });
   compBubRow.append(bChip);
  });
  box.append(seg,compBubRow,cv);
  box.append(dlBtn);
  ov.append(box);
  ov.addEventListener('click',e=>{if(e.target===ov)ov.remove();});
  document.body.append(ov);
  composeModalEl=ov;
  drawComposite();
 }

 /* ---- 7. Cut Chrome: Workrooms List, Workflow Board, Left-Edge Tab & Drawer ---- */
 function ensureCutChrome(){
  const modal=document.getElementById('rd-nai-modal');
  if(!modal)return;
  const media=modal.querySelector('.mb313-media');

  if(!roomsEl||!roomsEl.isConnected){
   roomsEl=el('section','mb524-board-ov mb524-rooms-view');
   roomsEl.id='mb524-rooms-view';
   roomsEl.setAttribute('data-rd-ephemeral','');
   roomsEl.hidden=true;
   document.body.append(roomsEl);
  }
  if(!boardEl||!boardEl.isConnected){
   boardEl=el('section','mb524-board-ov');
   boardEl.id='mb524-board-ov';
   boardEl.setAttribute('data-rd-ephemeral','');
   boardEl.hidden=true;
   document.body.append(boardEl);
  }
  if(!edgeTabEl||!edgeTabEl.isConnected){
   edgeTabEl=btn('','mb524-cut-edge-tab',()=>{
    if(drawerEl&&!drawerEl.hidden)closeCutDrawer();
    else openCutDrawer();
   });
   edgeTabEl.id='mb524-cut-edge-tab';
   edgeTabEl.setAttribute('data-rd-ephemeral','');
   edgeTabEl.hidden=true;
   edgeTabEl.setAttribute('aria-label','컷 메뉴 열기');
   if(media)media.append(edgeTabEl);
   else modal.append(edgeTabEl);
  }
  if(!drawerBdEl||!drawerBdEl.isConnected){
   drawerBdEl=el('div','mb524-cut-drawer-bd');
   drawerBdEl.id='mb524-cut-drawer-bd';
   drawerBdEl.setAttribute('data-rd-ephemeral','');
   drawerBdEl.hidden=true;
   drawerBdEl.addEventListener('click',closeCutDrawer);
   document.body.append(drawerBdEl);
  }
  if(!drawerEl||!drawerEl.isConnected){
   drawerEl=el('aside','mb524-cut-drawer');
   drawerEl.id='mb524-cut-drawer';
   drawerEl.setAttribute('role','dialog');
   drawerEl.setAttribute('aria-modal','true');
   drawerEl.setAttribute('aria-label','컷만화 컷 목록');
   drawerEl.setAttribute('data-rd-ephemeral','');
   drawerEl.hidden=true;
   document.body.append(drawerEl);
  }
  const appbar=document.getElementById('rd-v27-appbar');
  if(appbar&&!appbar.dataset.mb524TopObs&&typeof ResizeObserver==='function'){
   appbar.dataset.mb524TopObs='1';
   const ro=new ResizeObserver(()=>{
    if(document.body.classList.contains('mb524-cut-mode'))syncOverlayTop();
   });
   ro.observe(appbar);
  }
 }

 /* Workrooms List View (Entry screen for 컷만화 스튜디오) */
 function renderRooms(){
  ensureCutChrome();
  if(!roomsEl)return;
  const st=loadStore();
  const castList=loadSharedCast();

  roomsEl.hidden=false;
  roomsEl.replaceChildren();

  const top=el('div','mb524-board-top');
  top.append(btn('‹ 홈','mb524-top-back',()=>exitCutMangaToSingle({goHome:true})));
  top.append(el('strong','mb524-board-ttl','컷만화 작업실'));
  top.append(el('span','mb524-board-prog',st.rooms.length+'개'));
  roomsEl.append(top);

  const scroll=el('div','mb524-board-scroll');

  if(!st.rooms.length){
   const empty=el('div','mb524-rooms-empty');
   empty.append(
    el('strong','mb524-rooms-empty-ttl','개별 작업실을 만들어 시작해 보세요'),
    el('p','mb524-rooms-empty-sub','작품마다 작업실을 나누어 컷 목록, 출연 인물, 진행 상태를 따로 관리할 수 있어요.'),
    btn('+ 첫 작업실 만들기','mb524-btn-pri mb524-rooms-empty-btn',()=>openRoomModal(null))
   );
   scroll.append(empty);
  }else{
   const list=el('div','mb524-rooms-list');
   for(const rm of st.rooms){
    const doneCnt=rm.cuts.filter(c=>c.confirmed).length;
    const card=el('div','mb524-room-card'+(rm.id===st.activeRoomId?' is-last':''));

    const thumbStrip=el('div','mb524-room-thumbs');
    const previewCuts=rm.cuts.slice(0,4);
    for(let i=0;i<previewCuts.length;i++){
     const c=previewCuts[i];
     const cell=el('div','mb524-room-thumb-cell'+(c.confirmed?' is-ok':''));
     if(c.hasImg||c.confirmedImg||cutImgMem.has(c.id)){
      const im=document.createElement('img');
      im.alt=(i+1)+'컷';
      cell.append(im);
      hydrateCutImgEl(c,im,()=>{im.remove();cell.append(el('span','',String(i+1)));});
     }else{
      cell.append(el('span','',String(i+1)));
     }
     thumbStrip.append(cell);
    }

    const meta=el('div','mb524-room-meta');
    const headRow=el('div','mb524-room-head-row');
    headRow.append(el('strong','mb524-room-title',rm.title));
    headRow.append(el('span','mb524-room-prog','확정 '+doneCnt+'/'+rm.cuts.length+'컷'));
    meta.append(headRow);

    const castNames=(rm.castIds||[]).map(id=>castList.find(x=>x.id===id)?.name).filter(Boolean);
    meta.append(el('div','mb524-room-sub',castNames.length?('출연: '+castNames.join(' · ')):'탭하여 컷 워크플로우 열기'));

    const acts=el('div','mb524-room-acts');
    const renBtn=btn('이름 변경','mb524-room-act',e=>{
     e.stopPropagation();
     openRoomModal(rm.id);
    });
    const isConfirmDel=pendingDeleteRoomId===rm.id;
    const delBtn=btn(isConfirmDel?'정말 삭제':'삭제','mb524-room-act is-del'+(isConfirmDel?' is-arm':''),e=>{
     e.stopPropagation();
     if(pendingDeleteRoomId!==rm.id){
      pendingDeleteRoomId=rm.id;
      renderRooms();
      return;
     }
     pendingDeleteRoomId='';
     for(const c of (rm.cuts||[]))deleteCutImgIdb(c.id);
     st.rooms=st.rooms.filter(x=>x.id!==rm.id);
     if(st.activeRoomId===rm.id)st.activeRoomId=st.rooms[0]?st.rooms[0].id:'';
     saveStore(st);
     renderRooms();
     window.rdToast?.('작업실을 삭제했어요','ok');
    });
    acts.append(renBtn,delBtn);

    const mainRow=el('div','mb524-room-main');
    mainRow.append(thumbStrip,meta);
    card.append(mainRow,acts);
    card.addEventListener('click',()=>{
     pendingDeleteRoomId='';
     openRoomBoard(rm.id);
    });
    list.append(card);
   }
   scroll.append(list);
  }

  roomsEl.append(scroll);

  const foot=el('div','mb524-board-foot');
  foot.append(btn('+ 새 작업실 만들기','mb524-btn-pri',()=>openRoomModal(null)));
  roomsEl.append(foot);
 }

 /* Room Workflow Board (Tightened spacing, no '단일 모드 공용', no '새 컷만화' chip) */


 let boardCastManaging=false;
 function getStudioCodexActiveChars(){
  const api401=window.rdMb401Codex;
  const slots=api401?.getCastSlots?.()||[];
  const out=[];
  const seen=new Set();
  slots.forEach((sl,idx)=>{
   if(!sl||!sl.charId)return;
   const disp=api401?.getCastSlotDisplay?.(sl,idx);
   const raw=disp?.short||disp?.full||sl.customName||sl.charId;
   const name=String(raw||'').replace(/\s*\([^)]*\)/,'').trim();
   if(!name||seen.has(name))return;
   seen.add(name);
   const hasCustom=Boolean(
    (typeof api401?.getCastSlotTagStrings==='function'&&api401.getCastSlotTagStrings(idx)?.length)||
    (typeof api401?.getCastSlotUcStrings==='function'&&api401.getCastSlotUcStrings(idx)?.length)
   );
   out.push({idx,charId:sl.charId,name,hasCustom});
  });
  return out;
 }

 function renderBoard(){
  ensureCutChrome();
  if(!boardEl)return;
  const st=loadStore();
  const room=getActiveRoom(st);
  if(!room){openWorkroomsList();return;}
  const castList=loadSharedCast();
  const codexChars=getStudioCodexActiveChars();
  const hasAnyCast=Boolean(codexChars.length||castList.length);
  if(!hasAnyCast)boardCastManaging=false;
  const sum=window.rdGetStudioQuickSummary?.();
  const styleLbl=(sum?.filled?.style&&sum?.labels?.style)?('화풍: '+sum.labels.style):'화풍 선택';
  const doneCnt=room.cuts.filter(c=>c.confirmed).length;

  boardEl.hidden=false;
  boardEl.replaceChildren();

  const top=el('div','mb524-board-top');
  top.append(btn('‹ 작업실','mb524-top-back',openWorkroomsList));
  const ttlBtn=btn(room.title+' ✎','mb524-board-ttl-btn',()=>openRoomModal(room.id));
  ttlBtn.title='작업실 이름 변경';
  top.append(ttlBtn);
  top.append(el('span','mb524-board-prog','확정 '+doneCnt+'/'+room.cuts.length+'컷'));
  boardEl.append(top);

  const scroll=el('div','mb524-board-scroll');

  // Bible Card (synchronized with inline 인물 시트 pill design, edit & delete flow)
  const bible=el('div','mb524-bible-card'+(boardCastManaging?' is-managing':''));
  const bHead=el('div','mb524-bible-head');
  const bHeadL=el('div','mb524-inline-cast-head-l');
  bHeadL.append(el('span','mb524-bible-ttl','화풍 / 등장인물'));
  if(boardCastManaging){
   bHeadL.append(el('span','mb524-inline-cast-sub is-mgr','칩 탭으로 수정 · ×로 삭제/해제'));
  }
  bHead.append(bHeadL);
  if(hasAnyCast){
   const mgrBtn=btn(boardCastManaging?'완료':'관리','mb524-inline-cast-mgr is-compact'+(boardCastManaging?' is-on':''),()=>{
    boardCastManaging=!boardCastManaging;
    renderBoard();
   });
   bHead.append(mgrBtn);
  }
  bible.append(bHead);

  const castRow=el('div','mb524-bible-cast-row mb524-inline-cast-chips is-single');
  const stylePill=btn(styleLbl,'mb524-style-pill'+(sum?.filled?.style?' is-filled':''),()=>{
   const stBtn=document.querySelector('#mb5237-canvas-seed-bar .mb5222-seed-pill');
   if(stBtn){
    boardEl.hidden=true;
    document.body.classList.remove('mb524-cut-board-open');
    renderCutEdgeTab();
    stBtn.click();
    window.rdToast?.('화풍을 선택한 뒤 좌측 컷 메뉴에서 보드로 돌아오세요','ok');
   }
  });
  castRow.append(stylePill);

  for(const ac of codexChars){
   const pill=el('div','mb524-cast-pill-grp is-active-char'+(boardCastManaging?' is-mgr':''));
   if(boardCastManaging){
    const edB=btn(ac.name,'mb524-cast-pill-main',()=>openSlotAiCustomModal(ac.idx,{charId:ac.charId,charName:ac.name,onApplied:()=>renderBoard()}));
    edB.title='AI 커마 수정';
    const clrB=btn('×','mb524-cast-pill-x',e=>{
     e.stopPropagation();
     window.rdMb401Codex?.setCastSlotChar?.(ac.idx,'');
     renderBoard();
    });
    clrB.title='선택 해제';
    clrB.setAttribute('aria-label',ac.name+' 해제');
    pill.append(edB,clrB);
   }else{
    const openB=btn(ac.name,'mb524-cast-pill-main',()=>openSlotAiCustomModal(ac.idx,{charId:ac.charId,charName:ac.name,onApplied:()=>renderBoard()}));
    openB.title=ac.name+' AI 커마 열기';
    pill.append(openB);
    if(ac.hasCustom){
     pill.classList.add('has-custom');
     const badge=el('span','mb524-cast-pill-badge','✨');
     badge.setAttribute('aria-hidden','true');
     pill.append(badge);
    }
   }
   castRow.append(pill);
  }

  for(const sh of castList){
   const on=(room.castIds||[]).includes(sh.id);
   const pill=el('div','mb524-cast-pill-grp'+(boardCastManaging?' is-mgr':(!on?' is-room-off':'')));
   if(boardCastManaging){
    const edB=btn(sh.name,'mb524-cast-pill-main',()=>openCastModal(sh.id,{onChanged:()=>renderBoard()}));
    edB.title='시트 수정';
    const delB=btn('×','mb524-cast-pill-x',e=>{
     e.stopPropagation();
     deleteCastSheet(sh.id);
     renderBoard();
    });
    delB.title='시트 삭제';
    delB.setAttribute('aria-label',sh.name+' 삭제');
    pill.append(edB,delB);
   }else{
    const selB=btn(sh.name,'mb524-cast-pill-main',()=>{
     if(!Array.isArray(room.castIds))room.castIds=[];
     const ix=room.castIds.indexOf(sh.id);
     if(ix>=0)room.castIds.splice(ix,1);
     else room.castIds.push(sh.id);
     room.updatedAt=Date.now();
     saveStore(st);
     renderBoard();
    });
    selB.title=sh.name+(on?' (출연 중 · 탭하여 제외)':' (제외됨 · 탭하여 출연)');
    pill.append(selB);
    if(String(sh.tags||'').trim()||String(sh.uc||'').trim()){
     pill.classList.add('has-custom');
     const badge=el('span','mb524-cast-pill-badge','✨');
     badge.setAttribute('aria-hidden','true');
     pill.append(badge);
    }
   }
   castRow.append(pill);
  }

  if(!boardCastManaging){
   castRow.append(btn('+ 추가','mb524-inline-cast-add is-single',()=>openCastModal(null,{onChanged:()=>renderBoard()})));
   const charSheetPill=btn('캐릭터 선택','mb524-style-pill mb524-char-sheet-pill',()=>{
    const pills=document.querySelectorAll('#mb5237-canvas-seed-bar .mb5222-seed-pill');
    const chBtn=pills[1]||Array.from(pills).find(p=>p.textContent&&p.textContent.includes('캐릭터'));
    if(chBtn){
     boardEl.hidden=true;
     document.body.classList.remove('mb524-cut-board-open');
     renderCutEdgeTab();
     chBtn.click();
     window.rdToast?.('캐릭터·인물 시트를 고른 뒤 좌측 컷 메뉴에서 보드로 돌아오세요','ok');
    }else{
     openCastModal(null);
    }
   });
   castRow.append(charSheetPill);
  }
  bible.append(castRow);
  scroll.append(bible);

  // Cut Grid (free add/remove)
  const gridHead=el('div','mb524-grid-head');
  gridHead.append(el('span','mb524-grid-ttl','컷 목록 (탭하여 씬 작업)'));
  gridHead.append(el('span','mb524-grid-hint','자유 증감 · 확정칩으로 고정'));
  scroll.append(gridHead);

  const grid=el('div','mb524-cut-grid');
  room.cuts.forEach((cut,idx)=>{
   const isWip=!cut.confirmed&&cut.id===room.activeCutId&&Boolean(cut.snapshot);
   const card=el('div','mb524-cut-card'+(cut.confirmed?' is-done':(isWip?' is-wip':'')));
   const thumb=el('div','mb524-cut-thumb');
   if(cut.hasImg||cut.confirmedImg||cutImgMem.has(cut.id)){
    const im=document.createElement('img');
    im.className='mb524-cut-thumb-img';
    im.alt=(idx+1)+'컷 썸네일';
    thumb.append(im);
    hydrateCutImgEl(cut,im,()=>{im.remove();thumb.prepend(el('span','mb524-cut-thumb-ph',cut.confirmed?'✓':'＋'));});
   }else{
    thumb.append(el('span','mb524-cut-thumb-ph',cut.confirmed?'✓':'＋'));
   }
   thumb.append(el('span','mb524-cut-num',(idx+1)+'컷'));
   thumb.append(el('span','mb524-cut-st '+(cut.confirmed?'is-ok':(isWip?'is-wip':'is-empty')),cut.confirmed?'✓ 확정':(isWip?'작업 중':'미생성')));
   if(room.cuts.length>1){
    let armTimer=0;
    const del=btn('×','mb524-cut-del',e=>{
     e.stopPropagation();
     if(!del.classList.contains('is-arm')){
      del.classList.add('is-arm');
      del.textContent='삭제?';
      window.rdToast?.('한 번 더 누르면 '+(idx+1)+'컷이 삭제돼요','warn');
      armTimer=setTimeout(()=>{
       del.classList.remove('is-arm');
       del.textContent='×';
      },3000);
      return;
     }
     if(armTimer)clearTimeout(armTimer);
     deleteCutImgIdb(cut.id);
     room.cuts.splice(idx,1);
     if(room.activeCutId===cut.id)room.activeCutId=room.cuts[0].id;
     room.updatedAt=Date.now();
     saveStore(st);
     renderBoard();
    });
    del.setAttribute('aria-label',(idx+1)+'컷 삭제');
    thumb.append(del);
   }
   const body=el('div','mb524-cut-body');
   body.append(el('div','mb524-cut-note',cut.note||'탭해서 씬 묘사·생성 시작'));
   const activeCastIds=Array.isArray(cut.castIds)?cut.castIds:(room.castIds||[]);
   const sheetNames=activeCastIds.map(id=>castList.find(x=>x.id===id)?.name).filter(Boolean);
   const names=[...new Set([...codexChars.map(x=>x.name),...sheetNames])];
   body.append(el('div','mb524-cut-cast-mini',names.length?names.map(n=>'• '+n).join('  '):'출연진 미지정'));
   card.append(thumb,body);
   card.addEventListener('click',()=>openCutScene(cut.id));
   grid.append(card);
  });

  const addCard=btn('','mb524-cut-add-card',()=>{
   const nc=makeEmptyCut(room.cuts.length+1);
   room.cuts.push(nc);
   room.updatedAt=Date.now();
   saveStore(st);
   renderBoard();
  });
  addCard.append(el('span','mb524-cut-add-plus','＋'),el('span','mb524-cut-add-lbl','컷 추가'));
  grid.append(addCard);
  scroll.append(grid);
  boardEl.append(scroll);

  // Bottom bar: full-width Composite CTA only (no '새 컷만화' chip)
  const foot=el('div','mb524-board-foot');
  foot.append(btn('합본 미리보기·저장 ('+doneCnt+'/'+room.cuts.length+')','mb524-btn-pri',openComposeModal));
  boardEl.append(foot);
 }

 /* Left-Edge Vertical Label Tab (mirrors right-edge #mb5234-hist-tab) */
 function syncCutBubbleSeedBtn(){
  const bar=document.getElementById('mb5237-canvas-seed-bar');
  const existing=document.getElementById('mb524-seed-bub-btn');
  const st=loadStore();
  const room=getActiveRoom(st);
  const inCut=Boolean(document.body.classList.contains('mb524-cut-mode')&&st.active&&room&&st.view==='cut');
  if(!bar||!inCut){
   if(existing)existing.remove();
   return;
  }
  const cut=getActiveCut(room);
  if(!cut){if(existing)existing.remove();return;}
  const bubCnt=Array.isArray(cut.bubbles)?cut.bubbles.length:0;
  let b=existing;
  if(!b){
   b=btn('','mb5222-seed-pill mb5238-seed-pill mb524-seed-bub-pill',()=>{
    const curSt=loadStore();
    const curRm=getActiveRoom(curSt);
    const curCt=curRm?getActiveCut(curRm):null;
    if(!curCt)return;
    openBubbleEditorModal(curCt.id,()=>{
     syncCutBubbleSeedBtn();
     if(drawerEl&&!drawerEl.hidden)renderCutDrawer();
    });
   });
   b.id='mb524-seed-bub-btn';
   b.setAttribute('data-rd-ephemeral','');
   b.setAttribute('aria-label','현재 컷 말풍선·대사 편집');
   bar.append(b);
  }
  b.classList.toggle('is-filled',bubCnt>0);
  b.textContent='💬 대사'+(bubCnt?(' '+bubCnt):'');
 }

 function renderCutEdgeTab(){
  ensureCutChrome();
  if(!edgeTabEl)return;
  const st=loadStore();
  const room=getActiveRoom(st);
  if(!st.active||!room||st.view==='rooms'){
   edgeTabEl.hidden=true;
   syncCutBubbleSeedBtn();
   return;
  }
  const cut=getActiveCut(room);
  const idx=Math.max(0,room.cuts.indexOf(cut));
  edgeTabEl.hidden=false;
  edgeTabEl.classList.toggle('is-done',Boolean(cut?.confirmed));
  edgeTabEl.replaceChildren(
   el('span','mb524-edge-chev','›'),
   el('span','mb524-edge-cnt',cut?.confirmed?((idx+1)+'✓'):((idx+1)+'/'+room.cuts.length))
  );
  syncCutBubbleSeedBtn();
 }

 /* Left Slide-Out Cut Drawer (replaces top horizontal cut bar) */
 function renderCutDrawer(){
  flushPendingNoteSave();
  ensureCutChrome();
  if(!drawerEl)return;
  const st=loadStore();
  const room=getActiveRoom(st);
  if(!room)return;
  const cut=getActiveCut(room);
  const cutIdx=Math.max(0,room.cuts.indexOf(cut));
  const castList=loadSharedCast();

  drawerEl.replaceChildren();

  const head=el('div','mb524-drawer-head');
  head.append(el('strong','mb524-drawer-ttl',room.title));
  head.append(btn('×','mb524-drawer-x',closeCutDrawer));
  drawerEl.append(head);

  const navRow=el('div','mb524-drawer-nav');
  navRow.append(btn('‹ 보드','mb524-drawer-nav-btn',returnToBoard));
  navRow.append(btn('작업실 목록','mb524-drawer-nav-btn',openWorkroomsList));
  drawerEl.append(navRow);

  const confirmBtn=btn(
   cut.confirmed?('✓ '+(cutIdx+1)+'컷 확정됨 (해제)'):('✓ '+(cutIdx+1)+'컷 확정'),
   'mb524-drawer-confirm'+(cut.confirmed?' is-done':''),
   toggleConfirmActiveCut
  );
  drawerEl.append(confirmBtn);

  // Section: Cut selector
  const cutSec=el('div','mb524-drawer-sec');
  cutSec.append(el('div','mb524-drawer-sec-ttl','컷 이동 ('+room.cuts.filter(c=>c.confirmed).length+'/'+room.cuts.length+' 확정)'));
  const cutGrid=el('div','mb524-drawer-cuts');
  room.cuts.forEach((c,i)=>{
   const b=btn((i+1)+'컷'+(c.confirmed?' ✓':''),'mb524-drawer-cut'+(c.id===cut.id?' is-now':'')+(c.confirmed?' is-done':''),()=>{
    if(c.id!==cut.id)openCutScene(c.id);
    else closeCutDrawer();
   });
   cutGrid.append(b);
  });
  cutGrid.append(btn('+ 추가','mb524-drawer-cut is-add',()=>{
   const nc=makeEmptyCut(room.cuts.length+1);
   room.cuts.push(nc);
   room.updatedAt=Date.now();
   saveStore(st);
   openCutScene(nc.id);
  }));
  cutSec.append(cutGrid);
  drawerEl.append(cutSec);

  // Section: Per-cut cast toggles
  const castSec=el('div','mb524-drawer-sec');
  const castSecHead=el('div','mb524-drawer-sec-head');
  castSecHead.append(el('span','mb524-drawer-sec-ttl',(cutIdx+1)+'컷 출연진'));
  castSecHead.append(btn('+ 시트','mb524-drawer-mini-btn',()=>openCastModal(null)));
  castSec.append(castSecHead);

  const roomCastIds=room.castIds||[];
  const effCastIds=Array.isArray(cut.castIds)?cut.castIds:roomCastIds.slice();
  const pool=roomCastIds.length?castList.filter(x=>roomCastIds.includes(x.id)):castList;
  const castWrap=el('div','mb524-drawer-cast-wrap');
  if(!pool.length){
   castWrap.append(el('span','mb524-drawer-empty','등록된 인물 시트가 없어요'));
  }else{
   for(const sh of pool){
    const on=effCastIds.includes(sh.id);
    const tg=btn((on?'✓ ':'')+sh.name,'mb524-cut-cast-tg '+(sh.role==='male'?'is-m':'is-f')+(on?' is-on':''),()=>{
     const next=effCastIds.slice();
     const ix=next.indexOf(sh.id);
     if(ix>=0)next.splice(ix,1);
     else next.push(sh.id);
     cut.castIds=next;
     room.updatedAt=Date.now();
     saveStore(st);
     const chosen=next.map(id=>castList.find(x=>x.id===id)).filter(Boolean);
     if(chosen.length)applyCastSheetsToStudio(chosen,{silent:true});
     renderCutDrawer();
    });
    castWrap.append(tg);
   }
  }
  castSec.append(castWrap);
  drawerEl.append(castSec);

  // Section: Cut memo / dialogue
  const memoSec=el('div','mb524-drawer-sec');
  memoSec.append(el('div','mb524-drawer-sec-ttl',(cutIdx+1)+'컷 메모 · 대사'));
  const dBubCnt=Array.isArray(cut.bubbles)?cut.bubbles.length:0;
  const dBubBtn=btn('💬 '+(cutIdx+1)+'컷 대사·말풍선 편집'+(dBubCnt?(' ('+dBubCnt+')'):''),'mb524-drawer-bub-btn',()=>{
   openBubbleEditorModal(cut.id,()=>{
    syncCutBubbleSeedBtn();
    renderCutDrawer();
   });
  });
  memoSec.append(dBubBtn);
  const noteInp=el('input','mb524-inp');
  noteInp.type='text';
  noteInp.placeholder='예: 창밖 비를 보며 커피를 기다리는 장면';
  noteInp.value=cut.note||'';
  const roomId=room.id,cutId=cut.id;
  const commitNote=()=>{
   const latest=loadStore();
   const rm=latest.rooms.find(r=>r&&r.id===roomId);
   const ct=rm?.cuts?.find(c=>c&&c.id===cutId);
   if(!rm||!ct)return;
   ct.note=noteInp.value;
   rm.updatedAt=Date.now();
   saveStore(latest);
  };
  noteInp.addEventListener('input',()=>{
   cut.note=noteInp.value;
   room.updatedAt=Date.now();
   pendingNoteSave=commitNote;
   if(noteSaveTimer)clearTimeout(noteSaveTimer);
   noteSaveTimer=setTimeout(()=>{noteSaveTimer=0;flushPendingNoteSave();},300);
  });
  noteInp.addEventListener('blur',flushPendingNoteSave);
  noteInp.addEventListener('change',flushPendingNoteSave);
  memoSec.append(noteInp);
  drawerEl.append(memoSec);
 }

 /* ---- 8. Home Menu Card ---- */
 function syncHomeCardBadge(){
  const badge=document.getElementById('mb524-home-cut-sum');
  if(!badge)return;
  const st=loadStore();
  const nextTxt='작업실 '+st.rooms.length+'개';
  if(badge.textContent!==nextTxt)badge.textContent=nextTxt;
 }

 function mountHomeCutCard(){
  const home=document.getElementById('rd-v30-home');
  const singleHero=document.getElementById('mb332-home-hero');
  if(!home||!singleHero)return;

  if(!singleHero.dataset.mb524Hooked){
   singleHero.dataset.mb524Hooked='1';
   singleHero.addEventListener('click',()=>{
    const st=loadStore();
    if(st.active)exitCutMangaToSingle({goHome:false});
   },true);
  }

  if(document.getElementById('mb524-home-cut-hero')){
   syncHomeCardBadge();
   return;
  }
  const card=btn('', 'mb524-home-cut-hero', enterCutMangaFromHome);
  card.id='mb524-home-cut-hero';
  card.setAttribute('data-rd-ephemeral','');
  const sumSpan=el('span','mb524-home-cut-sum','작업실 0개');
  sumSpan.id='mb524-home-cut-sum';
  card.append(
   el('span','mb524-cut-eyebrow','AI 컷 워크플로우'),
   el('strong','mb524-cut-title','컷만화 스튜디오'),
   el('small','mb524-cut-sub','AI 대화로 컷별 장면 설계부터 합본 생성까지'),
   sumSpan
  );
  singleHero.after(card);
  syncHomeCardBadge();
 }

 function handleModalBack(){
  const overlays=Array.from(document.querySelectorAll('.mb524-picker-ov, .mb524-modal-ov'));
  if(overlays.length){
   overlays[overlays.length-1].remove();
   return true;
  }
  return false;
 }

 function handleViewBack(){
  if(drawerEl&&!drawerEl.hidden){
   closeCutDrawer();
   return true;
  }
  if(!document.body.classList.contains('mb524-cut-mode'))return false;
  if(boardEl&&!boardEl.hidden){
   openWorkroomsList();
   return true;
  }
  if(roomsEl&&!roomsEl.hidden){
   exitCutMangaToSingle({goHome:true});
   return true;
  }
  returnToBoard();
  return true;
 }

 function prepareForSave(){
  flushPendingNoteSave();
  const stateSnap={
   cutMode:document.body.classList.contains('mb524-cut-mode'),
   boardOpen:document.body.classList.contains('mb524-cut-board-open'),
   view:roomsEl&&!roomsEl.hidden?'rooms':(boardEl&&!boardEl.hidden?'board':'cut'),
   roomId:loadStore().activeRoomId||''
  };
  document.querySelectorAll('.mb524-picker-ov, .mb524-modal-ov').forEach(n=>n.remove());
  document.getElementById('mb524-seed-bub-btn')?.remove();
  closeCutDrawer();
  syncStudioHeaderTitle(false);
  document.body.classList.remove('mb524-cut-mode','mb524-cut-board-open');
  return stateSnap;
 }

 function restoreAfterSave(stateSnap){
  if(!stateSnap||!stateSnap.cutMode)return;
  document.body.classList.add('mb524-cut-mode');
  if(stateSnap.boardOpen)document.body.classList.add('mb524-cut-board-open');
  syncStudioHeaderTitle(true);
  ensureCutChrome();
  if(stateSnap.view==='rooms')renderRooms();
  else if(stateSnap.view==='board')renderBoard();
  else renderCutEdgeTab();
  requestAnimationFrame(syncOverlayTop);
 }

 function boot(){
  mountHomeCutCard();
  window.addEventListener('resize',syncOverlayTop,{passive:true});
  try{window.visualViewport?.addEventListener('resize',syncOverlayTop,{passive:true});}catch(_){}
  let scheduled=false;
  if(document.getElementById('mb524-home-cut-hero'))return;
  const obs=new MutationObserver(()=>{
   if(scheduled)return;
   if(document.getElementById('mb524-home-cut-hero')){obs.disconnect();return;}
   scheduled=true;
   requestAnimationFrame(()=>{
    scheduled=false;
    mountHomeCutCard();
    if(document.getElementById('mb524-home-cut-hero'))obs.disconnect();
   });
  });
  obs.observe(document.body,{childList:true,subtree:true});
 }

 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
 else boot();


 /* ---- 7b. Cut-Manga 2-Tier Continuity & V4.5 512 T5 / Bubble UC Guards (v5.25.1) ---- */
 const TARGETED_BUBBLE_UC=['speech bubble','dialogue','comic text','thought bubble'];
 const TARGETED_BUBBLE_NEG_EMPHASIS='-1::speech bubble::';
 const CUT_LOCATION_TIME_RE=/\b(?:indoors|outdoors|bedroom|classroom|rooftop|street|cafe|park|beach|forest|city|kitchen|library|office|school|night|day|sunset|sunrise|twilight|evening|morning|moonlight|sunlight|dim lighting|backlighting|neon|rain|snow)\b/i;
 const CUT_CAMERA_PROP_RE=/\b(?:close-up|upper body|cowboy shot|full body|from above|from below|from behind|from side|dutch angle|pov|wide shot|portrait|holding|cup|book|phone|umbrella|sword|bag|flower|chair|table|window|door)\b/i;

 function estT5Tokens(text){
  const s=String(text||'').trim();
  if(!s)return 0;
  const parts=s.split(/[\s,]+/).filter(Boolean);
  return Math.ceil(parts.length*1.35);
 }

 function extractTagsFromCutSnapshot(cut){
  const out=[];
  const seen=new Set();
  const addTag=(t)=>{
   const clean=String(t||'').trim();
   const k=clean.toLowerCase().replace(/_/g,' ');
   if(!k||seen.has(k))return;
   seen.add(k);
   out.push(clean);
  };
  const snap=cut?.snapshot;
  if(!snap||typeof snap!=='object')return out;
  try{
   const raw=snap.mainPrompt||snap.prompt||snap.tags||'';
   if(typeof raw==='string'&&raw.trim())parseTagList(raw).forEach(addTag);
   else if(Array.isArray(raw))raw.forEach(addTag);
  }catch(_){}
  try{
   const tabRaw=snap['mb_tab_tags_v1'];
   const tabObj=typeof tabRaw==='string'?JSON.parse(tabRaw):(tabRaw&&typeof tabRaw==='object'?tabRaw:null);
   if(tabObj&&typeof tabObj==='object'){
    for(const arr of Object.values(tabObj)){
     if(!Array.isArray(arr))continue;
     for(const item of arr){
      if(typeof item==='string')addTag(item);
      else if(item&&typeof item==='object'&&!item.disabled&&item.tag)addTag(item.tag);
     }
    }
   }
  }catch(_){}
  try{
   const custRaw=snap['mb_custom_chips_active_v1'];
   const custObj=typeof custRaw==='string'?JSON.parse(custRaw):custRaw;
   if(Array.isArray(custObj)){
    for(const item of custObj)addTag(typeof item==='string'?item:item?.tag);
   }else if(custObj&&typeof custObj==='object'){
    for(const v of Object.values(custObj)){
     if(Array.isArray(v))v.forEach(x=>addTag(typeof x==='string'?x:x?.tag));
     else if(typeof v==='string')parseTagList(v).forEach(addTag);
    }
   }
  }catch(_){}
  try{
   const proseRaw=snap['rd_v5_prose_studio_v1'];
   const proseObj=typeof proseRaw==='string'?JSON.parse(proseRaw):proseRaw;
   if(proseObj&&typeof proseObj.customText==='string'&&proseObj.customText.trim()){
    parseTagList(proseObj.customText).forEach(addTag);
   }
  }catch(_){}
  try{
   const castRaw=snap['mb_cast_slots_v1'];
   const castObj=typeof castRaw==='string'?JSON.parse(castRaw):castRaw;
   const slots=Array.isArray(castObj)?castObj:(Array.isArray(castObj?.slots)?castObj.slots:[]);
   for(const sl of slots){
    if(Array.isArray(sl?.targets)){
     for(const t of sl.targets){
      if(typeof t==='string')addTag(t);
      else if(t&&!t.disabled)addTag(t.tag);
     }
    }else if(sl?.targets&&typeof sl.targets==='object'){
     for(const arr of Object.values(sl.targets)){
      if(!Array.isArray(arr))continue;
      for(const t of arr){
       if(typeof t==='string')addTag(t);
       else if(t&&!t.disabled)addTag(t.tag);
      }
     }
    }
   }
  }catch(_){}
  try{
   if(snap.domChips&&typeof snap.domChips==='object'){
    for(const arr of Object.values(snap.domChips)){
     if(Array.isArray(arr))arr.forEach(addTag);
    }
   }
  }catch(_){}
  return out;
 }

 function buildCutContinuityContext(opts={}){
  const st=opts.store||loadStore();
  if(!opts.room&&(!st||!st.active||st.view!=='cut'))return null;
  const room=opts.room||getActiveRoom(st);
  if(!room||!Array.isArray(room.cuts)||!room.cuts.length)return null;
  const activeCutId=opts.cutId||room.activeCutId||room.cuts[0].id;
  const cutIdx=Math.max(0,room.cuts.findIndex(c=>c&&c.id===activeCutId));
  const curCut=room.cuts[cutIdx]||room.cuts[0];
  const prevCut=cutIdx>0?room.cuts[cutIdx-1]:null;
  const anchorCut=room.cuts.find(c=>c&&c.confirmed)||room.cuts[0];

  const sheets=Array.isArray(opts.castSheets)?opts.castSheets:loadSharedCast();
  const castIds=Array.isArray(curCut?.castIds)&&curCut.castIds.length?curCut.castIds:(Array.isArray(room.castIds)?room.castIds:[]);
  const activeRefs=Array.isArray(opts.studioState?.activeRefs)?opts.studioState.activeRefs:[];
  const hasRefs=Boolean(opts.hasReferences||activeRefs.length>0);

  const bibleCast=castIds.map(cid=>{
   const sh=sheets.find(s=>s&&s.id===cid);
   if(!sh)return null;
   return {
    name:String(sh.name||'').slice(0,40),
    role:inferCastSheetMale(sh,sh.tags||'')?'male':'female',
    traits:hasRefs?'[suppressed: reference image active]':parseTagList(sh.tags||'').slice(0,10)
   };
  }).filter(Boolean);

  const anchorTags=extractTagsFromCutSnapshot(anchorCut);
  const bibleSetting=anchorTags.filter(t=>CUT_LOCATION_TIME_RE.test(t)).slice(0,8);

  const prevTags=prevCut?extractTagsFromCutSnapshot(prevCut):[];
  const prevCameraProps=prevTags.filter(t=>CUT_CAMERA_PROP_RE.test(t)).slice(0,8);

  return {
   roomTitle:String(room.title||'').slice(0,60),
   cutIndex:cutIdx+1,
   totalCuts:room.cuts.length,
   has_references:hasRefs,
   suppress_appearance_tags:hasRefs,
   scene_bible:{
    cast:bibleCast,
    setting_and_lighting:bibleSetting,
    anchor_note:String(anchorCut?.note||'').slice(0,120)
   },
   prev_cut_delta:prevCut?{
    cutIndex:cutIdx,
    note:String(prevCut.note||'').slice(0,120),
    camera_and_props:prevCameraProps,
    had_bubbles:Array.isArray(prevCut.bubbles)&&prevCut.bubbles.length>0,
    prev_dialogues:(Array.isArray(prevCut.bubbles)?prevCut.bubbles:[])
     .filter(b=>b&&String(b.text||'').trim())
     .slice(0,3)
     .map(b=>({kind:String(b.kind||b.type||'speech'),text:String(b.text||'').trim().slice(0,60)}))
   }:null,
   bubble_uc_policy:{
    targeted_uc:TARGETED_BUBBLE_UC.slice(),
    negative_emphasis:TARGETED_BUBBLE_NEG_EMPHASIS,
    avoid_broad_text_uc:true
   }
  };
 }

 function analyzeCutPromptGuards(ctx={}){
  const mainP=String(ctx.mainPrompt||'');
  const charPs=Array.isArray(ctx.charPrompts)?ctx.charPrompts.map(x=>String(x||'')):[];
  const totalTok=estT5Tokens(mainP)+charPs.reduce((acc,s)=>acc+estT5Tokens(s),0);
  const warnings=[];
  const modelVer=String(ctx.modelVersion||'v4.5').toLowerCase();
  const isV45=modelVer.includes('4.5')||modelVer.includes('4-5')||modelVer.includes('v4');
  const t5Limit=512;
  const t5Exceeded=isV45&&totalTok>t5Limit;
  const t5Near=isV45&&!t5Exceeded&&totalTok>=440;
  if(t5Exceeded){
   warnings.push({code:'V45_T5_OVERFLOW',level:'warn',message:`V4.5 T5 토큰 상한(${t5Limit}) 초과 추정 (${totalTok}토큰, ${charPs.length}인 컷). 캐릭터·배경 중복 태그를 줄여 주세요.`});
  }else if(t5Near&&charPs.length>=4){
   warnings.push({code:'V45_T5_NEAR_LIMIT',level:'info',message:`4인 이상 컷으로 V4.5 T5 상한(${t5Limit})에 근접했어요 (${totalTok}토큰).`});
  }

  const ucPreset=String(ctx.ucPreset||'').toLowerCase();
  const combined=(mainP+' '+charPs.join(' ')).toLowerCase();
  const hasFurry=/\b(?:furry|anthro|kemono|animal ears|wolf boy|cat boy)\b/i.test(combined);
  if((ucPreset==='heavy'||ucPreset==='human focus')&&hasFurry){
   warnings.push({code:'UC_PRESET_CONFLICT',level:'warn',message:`현재 UC 프리셋(${ctx.ucPreset})이 수인/케모노 태그와 충돌할 수 있어요.`});
  }else if(ucPreset==='furry focus'&&!hasFurry&&charPs.length>=1){
   warnings.push({code:'UC_PRESET_CONFLICT',level:'warn',message:`Furry Focus UC 프리셋이 일반 인물 컷과 충돌할 수 있어요.`});
  }

  const ucList=Array.isArray(ctx.ucTags)?ctx.ucTags.map(x=>String(x||'').toLowerCase().trim()):[];
  const hasBroadTextUc=ucList.includes('text');
  if(hasBroadTextUc&&ctx.hasDiegeticText){
   warnings.push({code:'BROAD_TEXT_UC',level:'info',message:'장면 내 간판/텍스트 표현 시 광범위한 "text" UC 대신 타깃 말풍선 UC(speech bubble, dialogue, comic text, thought bubble)를 권장해요.'});
  }

  return {
   estimatedT5Tokens:totalTok,
   t5Limit,
   t5Exceeded,
   t5Near,
   targetedBubbleUc:TARGETED_BUBBLE_UC.slice(),
   targetedBubbleNegEmphasis:TARGETED_BUBBLE_NEG_EMPHASIS,
   warnings
  };
 }

 window.MB_CUT_MANGA={
  TARGETED_BUBBLE_UC,
  buildCutContinuityContext,
  analyzeCutPromptGuards,
  enter:enterCutMangaFromHome,
  exit:exitCutMangaToSingle,
  openRooms:openWorkroomsList,
  openRoom:openRoomBoard,
  openBoard:returnToBoard,
  openCut:openCutScene,
  openDrawer:openCutDrawer,
  closeDrawer:closeCutDrawer,
  toggleConfirm:toggleConfirmActiveCut,
  openCastModal,
  openSlotAiCustomModal,
  openComposeModal,
  openBubbleEditorModal,
  syncBubbleSeedBtn:syncCutBubbleSeedBtn,
  drawCutBubbles,
  openRoomModal,
  renderInlineCastSheets,
  loadSharedCast,
  clearSharedCast:()=>{saveSharedCast([]);if(boardEl&&!boardEl.hidden)renderBoard();if(drawerEl&&!drawerEl.hidden)renderCutDrawer();},
  upsertCastSheet,
  applyCastSheetToSlot,
  applyCastSheetsToStudio,
  parseTagList,
  inferCastSheetMale,
  loadStore,
  loadProject:()=>getActiveRoom(loadStore()),
  getActiveHistoryScope:()=>{
   const st=loadStore();
   if(!st.active||st.view!=='cut')return null;
   const rm=getActiveRoom(st);
   return rm?{roomId:rm.id,roomTitle:rm.title||'',cutId:rm.activeCutId||''}:null;
  },
  handleModalBack,
  handleViewBack,
  prepareForSave,
  restoreAfterSave,
  syncOverlayTop
 };
})();
