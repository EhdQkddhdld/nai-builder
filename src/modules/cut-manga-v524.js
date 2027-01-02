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
 function readJson(key,fallback){
  try{
   const raw=localStorage.getItem(key);
   if(!raw)return fallback;
   const parsed=JSON.parse(raw);
   return parsed&&typeof parsed==='object'?parsed:fallback;
  }catch(_){return fallback;}
 }
 function writeJson(key,val){
  try{localStorage.setItem(key,JSON.stringify(val));}catch(_){}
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
 function upsertCastSheet(item){
  const list=loadSharedCast();
  const clean={
   id:item.id||nextId('cast'),
   name:String(item.name||'').trim()||(item.role==='male'?'남캐':'여캐'),
   role:item.role==='male'?'male':'female',
   charId:item.role==='male'?'':String(item.charId||'').trim(),
   tags:String(item.tags||'').trim(),
   uc:String(item.uc||'').trim()||(item.role==='male'?DEFAULT_UC_M:DEFAULT_UC_F),
   updatedAt:Date.now()
  };
  const ix=list.findIndex(x=>x.id===clean.id);
  if(ix>=0)list[ix]=clean;
  else list.push(clean);
  saveSharedCast(list);
  return clean;
 }
 function deleteCastSheet(id){
  const list=loadSharedCast().filter(x=>x.id!==id);
  saveSharedCast(list);
  const store=loadStore();
  for(const rm of store.rooms){
   rm.castIds=(rm.castIds||[]).filter(x=>x!==id);
   for(const c of rm.cuts||[]){
    if(Array.isArray(c.castIds))c.castIds=c.castIds.filter(x=>x!==id);
   }
  }
  saveStore(store);
 }

 /* Apply selected cast sheets into live Studio cast slots (works in BOTH Single & Cut-Manga) */
 function applyCastSheetsToStudio(sheets,opts){
  const api=window.rdMb401Codex;
  if(!api)return false;
  const list=Array.isArray(sheets)?sheets.filter(Boolean):[];
  if(!list.length)return false;
  const run=()=>{
   if(typeof api.resetCastSlots==='function')api.resetCastSlots();
   const cur=api.getCastSlots?.()||[];
   while(cur.length>0&&typeof api.removeCastSlot==='function'){
    const before=cur.length;
    api.removeCastSlot(cur.length-1);
    if((api.getCastSlots?.()||[]).length>=before)break;
   }
   list.forEach((sh,idx)=>{
    const isMale=sh.role==='male';
    const slotsNow=api.getCastSlots?.()||[];
    if(idx>=slotsNow.length){
     api.addCastSlot?.(isMale?'partner':'female');
    }
    const sl=(api.getCastSlots?.()||[])[idx];
    if(sl){
     sl.role=isMale?'partner':'female';
     if(isMale){
      sl.partnerKind='male';
      sl.kindAuto=false;
     }
     sl.tags=[];
     sl.charId='';
     if(sl.targets)sl.targets={};
     if(!isMale&&sh.charId&&typeof api.setCastSlotChar==='function'){
      api.setCastSlotChar(idx,sh.charId);
     }
     api.setCastSlotName?.(idx,sh.name);
     const rawTags=String(sh.tags||'').split(/[,，\n]+/).map(s=>s.trim()).filter(Boolean);
     if(isMale&&!rawTags.some(t=>/^(?:1boy|boy|male)$/i.test(t)))rawTags.unshift('boy');
     if(!isMale&&!sh.charId&&!rawTags.some(t=>/^(?:1girl|girl|female)$/i.test(t)))rawTags.unshift('girl');
     for(const t of rawTags){
      api.toggleCastSlotTag?.(idx,t);
     }
     const rawUc=String(sh.uc||'').split(/[,，\n]+/).map(s=>s.trim()).filter(Boolean);
     if(typeof api.clearTargetUcTags==='function')api.clearTargetUcTags(idx);
     for(const u of rawUc){
      api.toggleTargetUcTag?.(idx,u);
     }
    }
   });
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

 function loadStore(){
  const st=readJson(STORE_KEY,null);
  if(st&&Array.isArray(st.rooms)){
   return st;
  }
  const rooms=[];
  const legacy=readJson(LEGACY_PROJECT_KEY,null);
  if(legacy&&Array.isArray(legacy.cuts)&&legacy.cuts.length){
   const now=Date.now();
   rooms.push({
    id:nextId('room'),
    title:(legacy.projectTitle&&legacy.projectTitle!=='새 컷만화')?legacy.projectTitle:'작업실 1',
    createdAt:now,
    updatedAt:now,
    castIds:Array.isArray(legacy.castIds)?legacy.castIds.slice():[],
    activeCutId:legacy.activeCutId||legacy.cuts[0].id,
    cuts:legacy.cuts
   });
  }
  const init={
   active:false,
   view:'rooms',
   activeRoomId:rooms[0]?rooms[0].id:'',
   rooms
  };
  writeJson(STORE_KEY,init);
  return init;
 }
 function saveStore(st){
  writeJson(STORE_KEY,st);
  syncHomeCardBadge();
 }
 function getActiveRoom(st){
  if(!st||!Array.isArray(st.rooms)||!st.rooms.length)return null;
  return st.rooms.find(r=>r.id===st.activeRoomId)||st.rooms[0];
 }
 function getActiveCut(room){
  if(!room||!Array.isArray(room.cuts)||!room.cuts.length)return null;
  return room.cuts.find(c=>c.id===room.activeCutId)||room.cuts[0];
 }

 function captureStudioSnapshot(){
  const snap={};
  for(const k of STUDIO_KEYS){
   try{snap[k]=localStorage.getItem(k);}catch(_){snap[k]=null;}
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
  window.generate?.();
  window.rdSyncCoordBadges?.();
  window.rdSyncCanvasDock?.();
  window.rdFlowSyncStudioBadges?.();
  window.rdSyncAiChatBar?.();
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

 function saveActiveCutSnapshot(st){
  const room=getActiveRoom(st);
  const cut=getActiveCut(room);
  if(!room||!cut)return;
  cut.snapshot=captureStudioSnapshot();
  room.updatedAt=Date.now();
  saveStore(st);
 }

 function syncStudioHeaderTitle(cutMode){
  const h=document.querySelector('#rd-nai-modal .rd-st-head h2, #rd-nai-modal .rd-st-head .rd-st-title, #rd-nai-modal .rd-st-head strong');
  if(!h)return;
  if(cutMode){
   if(!h.dataset.mb524OrigTitle)h.dataset.mb524OrigTitle=h.textContent||'스튜디오';
   h.textContent='컷만화';
  }else if(h.dataset.mb524OrigTitle){
   h.textContent=h.dataset.mb524OrigTitle;
  }
 }

 function syncOverlayTop(){
  const modal=document.getElementById('rd-nai-modal');
  const head=modal?.querySelector('.rd-st-head');
  let topPx=50;
  if(head){
   const r=head.getBoundingClientRect();
   if(r.bottom>24&&r.bottom<120)topPx=Math.round(r.bottom);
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
  renderBoard();
  requestAnimationFrame(syncOverlayTop);
 }

 function exitCutMangaToSingle(opts){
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
  if(opts?.goHome&&typeof window.rdV30Route==='function')window.rdV30Route('home');
 }

 function openCutScene(cutId){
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

  document.body.classList.add('mb524-cut-mode');
  document.body.classList.remove('mb524-cut-board-open');
  closeQuickSheetIfOpen();
  ensureCutChrome();
  closeCutDrawer();
  if(roomsEl)roomsEl.hidden=true;
  if(boardEl)boardEl.hidden=true;
  renderCutEdgeTab();
 }

 function returnToBoard(){
  const st=loadStore();
  if(st.view==='cut')saveActiveCutSnapshot(st);
  const room=getActiveRoom(st);
  if(!room){openWorkroomsList();return;}
  openRoomBoard(room.id);
 }

 function toggleConfirmActiveCut(){
  const st=loadStore();
  const room=getActiveRoom(st);
  const cut=getActiveCut(room);
  if(!room||!cut)return;
  const idx=room.cuts.indexOf(cut);
  if(cut.confirmed){
   cut.confirmed=false;
   room.updatedAt=Date.now();
   saveStore(st);
   renderCutEdgeTab();
   if(drawerEl&&!drawerEl.hidden)renderCutDrawer();
   window.rdToast?.((idx+1)+'컷 확정을 해제했어요','ok');
   return;
  }
  const thumb=captureCanvasThumbDataUrl(960);
  const curRec=window.rdNai?.getCurRec?.();
  cut.confirmed=true;
  if(thumb)cut.confirmedImg=thumb;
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

  const ov=el('div','mb524-modal-ov');
  ov.id='mb524-room-modal';
  const box=el('div','mb524-modal-box');

  const head=el('div','mb524-modal-head');
  head.append(el('strong','mb524-modal-title',editing?'작업실 이름 변경':'새 컷만화 작업실 만들기'));
  head.append(btn('×','mb524-modal-x',()=>ov.remove()));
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
  acts.append(btn('취소','mb524-btn-sec',()=>ov.remove()));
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
  const seen=new Set();
  const out=[];
  for(const raw of String(str||'').split(/[,，\n]+/)){
   const t=raw.trim();
   if(!t)continue;
   const k=t.toLowerCase();
   if(seen.has(k))continue;
   seen.add(k);
   out.push(t);
  }
  return out;
 }

 async function requestAiCastCustomize({role,charName,baseTags,currentTags,userText,history}){
  const cfg=getAiConnection();
  if(!cfg||!cfg.endpoint||!cfg.model){
   throw new Error('AI 연결이 설정되지 않았어요. 설정에서 AI 모델·키를 먼저 연결해 주세요.');
  }
  const isMale=role==='male';
  const sys=[
   'You are an expert NovelAI Diffusion V5 character appearance & outfit tag customizer.',
   'The user describes a character customization or appearance in Korean (or English).',
   isMale
    ?'Target gender: MALE (남캐). Focus on male hair, eyes, facial traits, build, and clothing. Do NOT include female anatomy or feminine clothing unless explicitly requested.'
    :(charName
      ?('Target character: FEMALE ('+charName+'). Preserve the character identity while applying the requested hair, outfit, accessory, or expression customizations.')
      :'Target gender: FEMALE (여캐). Focus on hair, eyes, build, outfit, and accessories.'),
   'Return ONLY valid JSON: {"reply":"1 concise Korean sentence explaining what changed","tags":["tag1","tag2",...]}.',
   'Rules for tags: lowercase English Danbooru/NAI tags only (6 to 16 concise visual tags), no quality/meta tags (masterpiece, best quality, 1girl, 1boy), no prose sentences inside tags. Merge with or update current_tags according to the user request.'
  ].join('\n');

  const ctxLine='[Current State] role='+(isMale?'male':'female')
   +(charName?(', catalog_char='+charName):'')
   +(baseTags?(', catalog_base='+baseTags.slice(0,180)):'')
   +', current_tags='+JSON.stringify(currentTags||[]);

  const messages=[{role:'system',content:sys},{role:'user',content:ctxLine}];
  for(const h of (history||[]).slice(-6)){
   messages.push({role:h.role,content:h.content});
  }
  messages.push({role:'user',content:userText});

  const headers={'Content-Type':'application/json'};
  if(cfg.key)headers.Authorization='Bearer '+cfg.key;
  const res=await fetch(cfg.endpoint,{
   method:'POST',
   headers,
   credentials:'omit',
   referrerPolicy:'no-referrer',
   body:JSON.stringify({
    model:cfg.model,
    messages,
    temperature:0.35,
    max_tokens:450
   })
  });
  if(!res.ok){
   let detail='';
   try{detail=(await res.text()).slice(0,140);}catch(_){}
   throw new Error('AI 요청 실패 ('+res.status+')'+(detail?': '+detail:''));
  }
  const data=await res.json();
  const rawContent=String(data?.choices?.[0]?.message?.content||'').trim();
  if(!rawContent)throw new Error('AI 응답이 비어 있어요. 다시 시도해 주세요.');

  let parsed=null;
  const cleaned=rawContent.replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'').trim();
  try{parsed=JSON.parse(cleaned);}catch(_){
   const m=cleaned.match(/\{[\s\S]*\}/);
   if(m){try{parsed=JSON.parse(m[0]);}catch(__){}}
  }
  if(parsed&&Array.isArray(parsed.tags)){
   return {
    reply:String(parsed.reply||'요청하신 외형·의상 태그를 반영했어요.').trim(),
    tags:parseTagList(parsed.tags.join(', '))
   };
  }
  const fallbackTags=parseTagList(cleaned.replace(/["[\]{}]/g,' '));
  return {
   reply:'요청하신 묘사를 태그로 정리했어요.',
   tags:fallbackTags
  };
 }

 function getCatalogEntries(){
  try{
   if(typeof window.getEffectiveCharacters==='function'){
    const obj=window.getEffectiveCharacters()||{};
    return Object.entries(obj).map(([id,ch])=>({
     id,
     name:String(ch?.name||id),
     series:String(ch?.series||ch?.work||''),
     baseTags:String(ch?.baseTags||ch?.tag||'')
    }));
   }
  }catch(_){}
  return [];
 }

 function openCastModal(editId,opts){
  if(castModalEl&&castModalEl.isConnected)castModalEl.remove();
  const list=loadSharedCast();
  const editing=editId?list.find(x=>x.id===editId):null;
  const catalog=getCatalogEntries();
  const aiCfg=getAiConnection();

  const ov=el('div','mb524-modal-ov');
  ov.id='mb524-cast-modal';
  const box=el('div','mb524-modal-box mb524-cast-box');

  const head=el('div','mb524-modal-head');
  head.append(el('strong','mb524-modal-title',editing?'인물 시트 편집':'인물 시트 · AI 커스터마이징'));
  head.append(btn('×','mb524-modal-x',()=>ov.remove()));
  box.append(head);

  // Saved cast list (compact)
  const listWrap=el('div','mb524-cast-saved-list');
  const renderSavedList=()=>{
   listWrap.replaceChildren();
   const curList=loadSharedCast();
   if(!curList.length)return;
   for(const sh of curList){
    const row=el('div','mb524-cast-saved-row '+(sh.role==='male'?'is-m':'is-f'));
    const info=el('div','mb524-cast-saved-info');
    info.append(el('span','mb524-cast-role-tag '+(sh.role==='male'?'is-m':'is-f'),sh.role==='male'?'남캐':'여캐'));
    info.append(el('strong','mb524-cast-saved-name',sh.name));
    const tagSummary=sh.tags||(sh.charId?'도감 기본 외형':'태그 미입력');
    info.append(el('div','mb524-cast-saved-tags',tagSummary));
    const acts=el('div','mb524-cast-saved-acts');
    acts.append(btn('적용','mb524-mini-act is-apply',()=>{
     applyCastSheetsToStudio([sh]);
     opts?.onChanged?.();
     ov.remove();
    }));
    acts.append(btn('편집','mb524-mini-act',()=>openCastModal(sh.id,opts)));
    acts.append(btn('삭제','mb524-mini-act is-del',()=>{
     deleteCastSheet(sh.id);
     renderSavedList();
     if(boardEl&&!boardEl.hidden)renderBoard();
     if(drawerEl&&!drawerEl.hidden)renderCutDrawer();
     opts?.onChanged?.();
    }));
    row.append(info,acts);
    listWrap.append(row);
   }
  };
  renderSavedList();
  box.append(listWrap);

  // Editor State
  let roleVal=editing?editing.role:'female';
  let selectedCharId=editing?(editing.charId||''):'';
  let currentTags=parseTagList(editing?editing.tags:'');
  const chatHistory=[];

  const form=el('div','mb524-cast-form');
  form.append(el('div','mb524-form-sec-ttl',editing?('선택 인물 수정: '+editing.name):'새 인물 시트 만들기 (여캐 · 남캐)'));

  const roleRow=el('div','mb524-role-seg');
  const fBtn=btn('여캐 (도감 · 커마)','mb524-role-btn'+(roleVal==='female'?' is-on':''),()=>{
   roleVal='female';
   fBtn.classList.add('is-on');mBtn.classList.remove('is-on');
   if(!ucInp.value.trim()||ucInp.value.trim()===DEFAULT_UC_M)ucInp.value=DEFAULT_UC_F;
   syncRoleUi();
  });
  const mBtn=btn('남캐 (AI 커마)','mb524-role-btn'+(roleVal==='male'?' is-on':''),()=>{
   roleVal='male';selectedCharId='';
   mBtn.classList.add('is-on');fBtn.classList.remove('is-on');
   if(!ucInp.value.trim()||ucInp.value.trim()===DEFAULT_UC_F)ucInp.value=DEFAULT_UC_M;
   syncRoleUi();
  });
  roleRow.append(fBtn,mBtn);
  form.append(roleRow);

  // Female Catalog Picker (hidden when Male is selected)
  const catSec=el('div','mb524-cat-sec');
  const catHead=el('div','mb524-field-row');
  catHead.append(el('span','mb524-field-lbl','1. 캐릭터 도감 선택 (변경 없으면 바로 확정 가능)'));
  catSec.append(catHead);

  const selBadge=el('div','mb524-cat-picked');
  selBadge.hidden=true;
  const catSearch=el('input','mb524-inp');
  catSearch.type='text';
  catSearch.placeholder='도감 검색 (예: 엽빛나, 카프카, 미야비, 반디…)';
  const catChips=el('div','mb524-cat-chips');

  const renderCatPicker=()=>{
   const selObj=selectedCharId?catalog.find(c=>c.id===selectedCharId):null;
   if(selObj){
    selBadge.hidden=false;
    selBadge.replaceChildren(
     el('span','mb524-cat-picked-txt','✓ 도감 연결: '+selObj.name+' (기본 외형 자동 적용)'),
     btn('해제','mb524-cat-clear',()=>{
      selectedCharId='';
      renderCatPicker();
     })
    );
   }else{
    selBadge.hidden=true;
   }
   catChips.replaceChildren();
   const q=catSearch.value.trim().toLowerCase();
   const matched=q
    ?catalog.filter(c=>c.name.toLowerCase().includes(q)||c.series.toLowerCase().includes(q)||c.id.toLowerCase().includes(q)).slice(0,12)
    :catalog.slice(0,12);
   if(!matched.length){
    catChips.append(el('span','mb524-drawer-empty','일치하는 도감 캐릭터가 없어요 (아래에 직접 입력 가능)'));
    return;
   }
   for(const ch of matched){
    const b=btn(ch.name,'mb524-cat-chip'+(selectedCharId===ch.id?' is-on':''),()=>{
     selectedCharId=ch.id;
     nameInp.value=ch.name;
     renderCatPicker();
    });
    catChips.append(b);
   }
  };
  catSearch.addEventListener('input',renderCatPicker);
  catSec.append(selBadge,catSearch,catChips);
  form.append(catSec);

  // Name Field
  const nameLbl=el('span','mb524-field-lbl','인물 이름 / 호칭');
  const nameInp=el('input','mb524-inp');
  nameInp.type='text';
  nameInp.value=editing?editing.name:'';
  form.append(nameLbl,nameInp);

  // Unified AI Customization Chat Box (Female & Male)
  const aiSec=el('div','mb524-ai-sec');
  const aiHead=el('div','mb524-field-row');
  aiHead.append(el('span','mb524-field-lbl','✨ AI 커스터마이징 챗'));
  aiHead.append(el('span','mb524-ai-st'+(aiCfg?' is-ok':''),aiCfg?'AI 연동됨':'AI 미설정'));
  aiSec.append(aiHead);

  const aiLog=el('div','mb524-ai-log');
  const renderAiLog=()=>{
   aiLog.replaceChildren();
   if(!chatHistory.length){
    const hint=roleVal==='male'
     ?'남캐의 헤어·눈매·체격·의상을 한국어로 적고 커마 요청을 눌러보세요.'
     :'도감 캐릭터를 그대로 쓰려면 바로 확정, 의상·헤어 변경이 필요하면 한국어로 요청해 보세요.';
    aiLog.append(el('div','mb524-ai-msg is-hint',hint));
    return;
   }
   for(const m of chatHistory){
    aiLog.append(el('div','mb524-ai-msg '+(m.role==='user'?'is-u':'is-a'),m.display||m.content));
   }
   aiLog.scrollTop=aiLog.scrollHeight;
  };

  const aiInpRow=el('div','mb524-ai-inp-row');
  const aiInp=el('input','mb524-inp mb524-ai-inp');
  aiInp.type='text';
  const aiSendBtn=btn('커마 요청','mb524-ai-send',async()=>{
   const txt=aiInp.value.trim();
   if(!txt){aiInp.focus();return;}
   const selObj=selectedCharId?catalog.find(c=>c.id===selectedCharId):null;
   aiSendBtn.disabled=true;
   aiSendBtn.textContent='생성 중…';
   chatHistory.push({role:'user',content:txt,display:txt});
   aiInp.value='';
   renderAiLog();
   try{
    const res=await requestAiCastCustomize({
     role:roleVal,
     charName:selObj?selObj.name:'',
     baseTags:selObj?selObj.baseTags:'',
     currentTags,
     userText:txt,
     history:chatHistory.slice(0,-1)
    });
    currentTags=res.tags;
    chatHistory.push({role:'assistant',content:JSON.stringify(res),display:'✨ '+res.reply+' ('+res.tags.length+'개 태그 반영)'});
    renderAiLog();
    renderTagChips();
   }catch(err){
    chatHistory.push({role:'assistant',content:'',display:'⚠ '+(err?.message||'AI 변환에 실패했어요')});
    renderAiLog();
   }finally{
    aiSendBtn.disabled=false;
    aiSendBtn.textContent='커마 요청';
   }
  });
  aiInp.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();aiSendBtn.click();}
  });
  aiInpRow.append(aiInp,aiSendBtn);
  aiSec.append(aiLog,aiInpRow);
  form.append(aiSec);

  // Tag Review & Chip Confirmation Area
  const tagSec=el('div','mb524-tag-sec');
  const tagHead=el('div','mb524-field-row');
  const tagCntLbl=el('span','mb524-field-lbl','확정 전 태그 확인 (0개)');
  const tagClearBtn=btn('비우기','mb524-cat-clear',()=>{
   currentTags=[];
   renderTagChips();
  });
  tagHead.append(tagCntLbl,tagClearBtn);
  const tagWrap=el('div','mb524-tag-chips');
  const addTagRow=el('div','mb524-tag-add-row');
  const manualInp=el('input','mb524-inp mb524-tag-manual');
  manualInp.type='text';
  manualInp.placeholder='필요 시 영문 태그 직접 추가 (Enter)';
  const manualAddBtn=btn('+ 추가','mb524-mini-act',()=>{
   const added=parseTagList(manualInp.value);
   if(!added.length)return;
   currentTags=parseTagList(currentTags.concat(added).join(', '));
   manualInp.value='';
   renderTagChips();
  });
  manualInp.addEventListener('keydown',e=>{
   if(e.key==='Enter'){e.preventDefault();manualAddBtn.click();}
  });
  addTagRow.append(manualInp,manualAddBtn);

  const renderTagChips=()=>{
   tagCntLbl.textContent='확정 전 태그 확인 ('+currentTags.length+'개)';
   tagClearBtn.hidden=!currentTags.length;
   tagWrap.replaceChildren();
   if(!currentTags.length){
    const msg=(roleVal==='female'&&selectedCharId)
     ?'추가 커마 태그 없음 — 도감 기본 외형으로 바로 확정할 수 있어요'
     :'위 AI 커마 챗에서 묘사를 요청하면 태그가 여기에 표시돼요';
    tagWrap.append(el('span','mb524-drawer-empty',msg));
    return;
   }
   currentTags.forEach((t,ix)=>{
    const chip=btn(t+' ×','mb524-tag-pill',()=>{
     currentTags.splice(ix,1);
     renderTagChips();
    });
    tagWrap.append(chip);
   });
  };
  tagSec.append(tagHead,tagWrap,addTagRow);
  form.append(tagSec);

  // Collapsed Advanced UC section
  const ucDet=el('details','mb524-uc-details');
  ucDet.append(el('summary','mb524-uc-sum','고급: 성별 고정 UC (자동 적용됨)'));
  const ucInp=el('input','mb524-inp');
  ucInp.type='text';
  ucInp.value=editing?editing.uc:(roleVal==='male'?DEFAULT_UC_M:DEFAULT_UC_F);
  ucDet.append(ucInp);
  form.append(ucDet);

  const syncRoleUi=()=>{
   catSec.hidden=(roleVal==='male');
   nameInp.placeholder=roleVal==='male'?'남캐 호칭 (예: 민준, 선배)':'인물 이름 (도감 선택 시 자동 입력)';
   aiInp.placeholder=roleVal==='male'
    ?'예: 키 크고 흑발 뿔테안경, 흰 셔츠 소매 걷은 훈남'
    :'예: 검은 코트 입고 단발로 바꿔줘, 안경 추가';
   renderCatPicker();
   renderAiLog();
   renderTagChips();
  };
  syncRoleUi();

  const commitSheet=(applyNow)=>{
   const nm=nameInp.value.trim();
   if(!nm){window.rdToast?.('인물 이름을 입력하거나 도감에서 선택해 주세요','warn');nameInp.focus();return;}
   if(roleVal==='male'&&!currentTags.length){
    window.rdToast?.('남캐는 AI 커마 요청이나 태그를 1개 이상 입력해 주세요','warn');
    aiInp.focus();
    return;
   }
   const saved=upsertCastSheet({
    id:editing?editing.id:undefined,
    name:nm,
    role:roleVal,
    charId:roleVal==='female'?selectedCharId:'',
    tags:currentTags.join(', '),
    uc:ucInp.value.trim()
   });
   const st=loadStore();
   const room=getActiveRoom(st);
   if(room){
    if(!Array.isArray(room.castIds))room.castIds=[];
    if(!room.castIds.includes(saved.id))room.castIds.push(saved.id);
    saveStore(st);
   }
   if(applyNow)applyCastSheetsToStudio([saved]);
   else window.rdToast?.(saved.name+' 인물 시트를 확정했어요','ok');
   if(boardEl&&!boardEl.hidden)renderBoard();
   if(drawerEl&&!drawerEl.hidden)renderCutDrawer();
   opts?.onChanged?.();
   ov.remove();
  };

  const formActs=el('div','mb524-form-acts');
  formActs.append(btn(editing?'수정 확정':'인물 시트 확정','mb524-btn-pri',()=>commitSheet(false)));
  formActs.append(btn('확정 · 즉시 적용','mb524-btn-sec',()=>commitSheet(true)));
  form.append(formActs);
  box.append(form);

  ov.append(box);
  ov.addEventListener('click',e=>{if(e.target===ov)ov.remove();});
  document.body.append(ov);
  castModalEl=ov;
 }

 /* Inline Cast Sheets strip inside Studio '캐릭터 선택' quick-sheet */
 function renderInlineCastSheets(container,onApplied){
  if(!container)return;
  const list=loadSharedCast();
  const wrap=el('div','mb524-inline-cast-bar');

  const head=el('div','mb524-inline-cast-head');
  head.append(el('span','mb524-inline-cast-ttl','인물 시트 (여캐·남캐)'));
  head.append(btn('관리','mb524-inline-cast-mgr',()=>openCastModal(null,{onChanged:onApplied})));
  wrap.append(head);

  const row=el('div','mb524-inline-cast-row');
  for(const sh of list){
   const b=btn((sh.role==='male'?'남 · ':'여 · ')+sh.name,'mb524-inline-cast-chip '+(sh.role==='male'?'is-m':'is-f'),()=>{
    applyCastSheetsToStudio([sh]);
    onApplied?.();
   });
   row.append(b);
  }
  row.append(btn('+ 인물 추가','mb524-inline-cast-add',()=>openCastModal(null,{onChanged:onApplied})));
  wrap.append(row);
  container.append(wrap);
 }

 /* ---- 6. Cut-Manga Composite Export Modal (Vertical / 2x2 Grid PNG) ---- */
 function openComposeModal(){
  const st=loadStore();
  const room=getActiveRoom(st);
  if(!room)return;
  const ready=room.cuts.filter(c=>c.confirmed&&c.confirmedImg);
  if(!ready.length){
   window.rdToast?.('먼저 1개 이상의 컷을 확정해 주세요','warn');
   return;
  }
  if(composeModalEl&&composeModalEl.isConnected)composeModalEl.remove();
  const ov=el('div','mb524-modal-ov');
  ov.id='mb524-compose-modal';
  const box=el('div','mb524-modal-box');

  const head=el('div','mb524-modal-head');
  head.append(el('strong','mb524-modal-title',room.title+' 합본 미리보기 ('+ready.length+'컷)'));
  head.append(btn('×','mb524-modal-x',()=>ov.remove()));
  box.append(head);

  let layout='vertical';
  const seg=el('div','mb524-role-seg');
  const cv=document.createElement('canvas');
  cv.className='mb524-comp-canvas';

  const drawComposite=async()=>{
   const loaded=[];
   for(const c of ready){
    const im=await new Promise(res=>{
     const i=new Image();
     i.onload=()=>res(i);
     i.onerror=()=>res(null);
     i.src=c.confirmedImg;
    });
    if(im)loaded.push({im,note:c.note||''});
   }
   if(!loaded.length)return;
   const gap=24,pad=28;
   const cellW=layout==='grid'?640:900;
   const cellH=layout==='grid'?640:Math.round(cellW*(loaded[0].im.naturalHeight/Math.max(1,loaded[0].im.naturalWidth)));
   const cols=layout==='grid'?2:1;
   const rows=Math.ceil(loaded.length/cols);
   cv.width=pad*2+cols*cellW+(cols-1)*gap;
   cv.height=pad*2+rows*cellH+(rows-1)*gap;
   const ctx=cv.getContext('2d');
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
    ctx.lineWidth=4;
    ctx.strokeRect(x,y,cellW,cellH);
    if(item.note){
     ctx.font='700 26px sans-serif';
     const tw=Math.min(cellW-48,ctx.measureText(item.note).width+36);
     const bx=x+cellW-tw-16,by=y+16,bh=46;
     ctx.fillStyle='rgba(255,255,255,0.94)';
     ctx.fillRect(bx,by,tw,bh);
     ctx.strokeStyle='#111827';
     ctx.lineWidth=2.5;
     ctx.strokeRect(bx,by,tw,bh);
     ctx.fillStyle='#111827';
     ctx.fillText(item.note,bx+18,by+32,tw-32);
    }
   });
  };

  const bVert=btn('세로 컷 (웹툰형)','mb524-role-btn is-on',()=>{layout='vertical';bVert.classList.add('is-on');bGrid.classList.remove('is-on');drawComposite();});
  const bGrid=btn('2×2 격자형','mb524-role-btn',()=>{layout='grid';bGrid.classList.add('is-on');bVert.classList.remove('is-on');drawComposite();});
  seg.append(bVert,bGrid);
  box.append(seg,cv);

  const dlBtn=btn('합본 PNG 저장','mb524-btn-pri',()=>{
   const a=document.createElement('a');
   a.href=cv.toDataURL('image/png');
   a.download='nai-cutmanga-'+Date.now()+'.png';
   document.body.append(a);
   a.click();
   a.remove();
   window.rdToast?.('컷만화 합본 PNG를 저장했어요','ok');
  });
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
   roomsEl.hidden=true;
   modal.append(roomsEl);
  }
  if(!boardEl||!boardEl.isConnected){
   boardEl=el('section','mb524-board-ov');
   boardEl.id='mb524-board-ov';
   boardEl.hidden=true;
   modal.append(boardEl);
  }
  if(!edgeTabEl||!edgeTabEl.isConnected){
   edgeTabEl=btn('','mb524-cut-edge-tab',()=>{
    if(drawerEl&&!drawerEl.hidden)closeCutDrawer();
    else openCutDrawer();
   });
   edgeTabEl.id='mb524-cut-edge-tab';
   edgeTabEl.hidden=true;
   edgeTabEl.setAttribute('aria-label','컷 메뉴 열기');
   if(media)media.append(edgeTabEl);
   else modal.append(edgeTabEl);
  }
  if(!drawerBdEl||!drawerBdEl.isConnected){
   drawerBdEl=el('div','mb524-cut-drawer-bd');
   drawerBdEl.id='mb524-cut-drawer-bd';
   drawerBdEl.hidden=true;
   drawerBdEl.addEventListener('click',closeCutDrawer);
   modal.append(drawerBdEl);
  }
  if(!drawerEl||!drawerEl.isConnected){
   drawerEl=el('aside','mb524-cut-drawer');
   drawerEl.id='mb524-cut-drawer';
   drawerEl.hidden=true;
   modal.append(drawerEl);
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
     if(c.confirmedImg){
      const im=document.createElement('img');
      im.src=c.confirmedImg;
      im.alt=(i+1)+'컷';
      cell.append(im);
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
 function renderBoard(){
  ensureCutChrome();
  if(!boardEl)return;
  const st=loadStore();
  const room=getActiveRoom(st);
  if(!room){openWorkroomsList();return;}
  const castList=loadSharedCast();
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

  // Bible Card (compact spacing, no '단일 모드 공용' badge)
  const bible=el('div','mb524-bible-card');
  const bHead=el('div','mb524-bible-head');
  bHead.append(el('span','mb524-bible-ttl','공통 바이블 · 화풍 & 등장인물'));
  bible.append(bHead);

  const castRow=el('div','mb524-bible-cast-row');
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

  for(const sh of castList){
   const on=(room.castIds||[]).includes(sh.id);
   const chip=el('div','mb524-cast-chip '+(sh.role==='male'?'is-m':'is-f')+(on?' is-on':''));
   const selBtn=btn((on?'✓ ':'')+(sh.role==='male'?'남·':'여·')+sh.name,'mb524-cast-chip-main',()=>{
    if(!Array.isArray(room.castIds))room.castIds=[];
    const ix=room.castIds.indexOf(sh.id);
    if(ix>=0)room.castIds.splice(ix,1);
    else room.castIds.push(sh.id);
    room.updatedAt=Date.now();
    saveStore(st);
    renderBoard();
   });
   const edBtn=btn('⚙','mb524-cast-chip-ed',()=>openCastModal(sh.id));
   edBtn.setAttribute('aria-label',sh.name+' 편집');
   chip.append(selBtn,edBtn);
   castRow.append(chip);
  }
  castRow.append(btn('+ 여캐/남캐 추가','mb524-cast-add-btn',()=>openCastModal(null)));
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
   if(cut.confirmedImg){
    const im=document.createElement('img');
    im.className='mb524-cut-thumb-img';
    im.src=cut.confirmedImg;
    im.alt=(idx+1)+'컷 썸네일';
    thumb.append(im);
   }else{
    thumb.append(el('span','mb524-cut-thumb-ph',cut.confirmed?'✓':'＋'));
   }
   thumb.append(el('span','mb524-cut-num',(idx+1)+'컷'));
   thumb.append(el('span','mb524-cut-st '+(cut.confirmed?'is-ok':(isWip?'is-wip':'is-empty')),cut.confirmed?'✓ 확정':(isWip?'작업 중':'미생성')));
   if(room.cuts.length>1){
    const del=btn('×','mb524-cut-del',e=>{
     e.stopPropagation();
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
   const names=activeCastIds.map(id=>castList.find(x=>x.id===id)?.name).filter(Boolean);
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
 function renderCutEdgeTab(){
  ensureCutChrome();
  if(!edgeTabEl)return;
  const st=loadStore();
  const room=getActiveRoom(st);
  if(!st.active||!room||st.view==='rooms'){
   edgeTabEl.hidden=true;
   return;
  }
  const cut=getActiveCut(room);
  const idx=Math.max(0,room.cuts.indexOf(cut));
  edgeTabEl.hidden=false;
  edgeTabEl.classList.toggle('is-done',Boolean(cut?.confirmed));
  edgeTabEl.replaceChildren(
   el('span','mb524-edge-chev','›'),
   el('span','mb524-edge-cnt',(idx+1)+'컷'),
   cut?.confirmed?el('span','mb524-edge-ok','✓'):el('span','mb524-edge-tot','/'+room.cuts.length)
  );
 }

 /* Left Slide-Out Cut Drawer (replaces top horizontal cut bar) */
 function renderCutDrawer(){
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
  const noteInp=el('input','mb524-inp');
  noteInp.type='text';
  noteInp.placeholder='예: 창밖 비를 보며 커피를 기다리는 장면';
  noteInp.value=cut.note||'';
  noteInp.addEventListener('input',()=>{
   cut.note=noteInp.value;
   room.updatedAt=Date.now();
   saveStore(st);
  });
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

 function boot(){
  mountHomeCutCard();
  let scheduled=false;
  const obs=new MutationObserver(()=>{
   if(scheduled)return;
   if(document.getElementById('mb524-home-cut-hero'))return;
   scheduled=true;
   requestAnimationFrame(()=>{
    scheduled=false;
    mountHomeCutCard();
   });
  });
  obs.observe(document.body,{childList:true,subtree:true});
 }

 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
 else boot();

 window.MB_CUT_MANGA={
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
  openComposeModal,
  openRoomModal,
  renderInlineCastSheets,
  loadSharedCast,
  upsertCastSheet,
  applyCastSheetsToStudio,
  loadStore,
  loadProject:()=>getActiveRoom(loadStore())
 };
})();
