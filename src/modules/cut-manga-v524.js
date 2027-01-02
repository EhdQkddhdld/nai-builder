;(function(){
 'use strict';
 if(window.__mb524CutMangaLoaded)return;
 window.__mb524CutMangaLoaded=true;

 const SHARED_CAST_KEY='mb_shared_cast_sheets_v1';
 const PROJECT_KEY='mb_cut_manga_v1';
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
  const proj=loadProject();
  proj.castIds=(proj.castIds||[]).filter(x=>x!==id);
  for(const c of proj.cuts){
   if(Array.isArray(c.castIds))c.castIds=c.castIds.filter(x=>x!==id);
  }
  saveProject(proj);
 }

 /* Apply selected cast sheets into live Studio cast slots (works in BOTH Single & Cut-Manga!) */
 function applyCastSheetsToStudio(sheets,opts){
  const api=window.rdMb401Codex;
  if(!api)return false;
  const list=Array.isArray(sheets)?sheets.filter(Boolean):[];
  if(!list.length)return false;
  const run=()=>{
   if(typeof api.resetCastSlots==='function')api.resetCastSlots();
   // Remove default slots so we rebuild cleanly in exact order
   const cur=api.getCastSlots?.()||[];
   while(cur.length>0&&typeof api.removeCastSlot==='function'){
    const before=cur.length;
    api.removeCastSlot(cur.length-1);
    if((api.getCastSlots?.()||[]).length>=before)break;
   }
   // Ensure slot count and roles match sheets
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
     if(sl.targets)sl.targets={};
     api.setCastSlotName?.(idx,sh.name);
     const rawTags=String(sh.tags||'').split(/[,，\n]+/).map(s=>s.trim()).filter(Boolean);
     if(isMale&&!rawTags.some(t=>/^(?:1boy|boy|male)$/i.test(t)))rawTags.unshift('boy');
     if(!isMale&&!rawTags.some(t=>/^(?:1girl|girl|female)$/i.test(t)))rawTags.unshift('girl');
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

 /* ---- 2. Cut-Manga Project State & Snapshots ---- */
 function makeEmptyCut(num){
  return {
   id:nextId('cut'),
   note:'',
   castIds:null, // null = inherit all project castIds
   confirmed:false,
   confirmedImg:'',
   confirmedHistId:null,
   snapshot:null,
   label:num+'컷'
  };
 }
 function loadProject(){
  const p=readJson(PROJECT_KEY,null);
  if(p&&Array.isArray(p.cuts)&&p.cuts.length){
   return p;
  }
  const init={
   active:false,
   view:'board',
   activeCutId:'',
   projectTitle:'새 컷만화',
   castIds:[],
   cuts:[makeEmptyCut(1),makeEmptyCut(2),makeEmptyCut(3)]
  };
  init.activeCutId=init.cuts[0].id;
  writeJson(PROJECT_KEY,init);
  return init;
 }
 function saveProject(p){
  writeJson(PROJECT_KEY,p);
  syncHomeCardBadge();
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
  // Reload in-memory modules cleanly if reload hooks exist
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

 /* ---- 3. Mode Transitions (Home -> Cut-Manga Board <-> Cut Scene Editor) ---- */
 let boardEl=null;
 let cutBarEl=null;
 let cutCastRowEl=null;
 let castModalEl=null;
 let composeModalEl=null;

 function getActiveCut(proj){
  return proj.cuts.find(c=>c.id===proj.activeCutId)||proj.cuts[0];
 }

 function saveActiveCutSnapshot(proj){
  const cut=getActiveCut(proj);
  if(!cut)return;
  cut.snapshot=captureStudioSnapshot();
  saveProject(proj);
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

 function enterCutMangaFromHome(){
  const proj=loadProject();
  if(!proj.active){
   writeJson(SINGLE_BAK_KEY,captureStudioSnapshot());
   proj.active=true;
  }
  proj.view='board';
  saveProject(proj);
  window.rdOpenDesignTab?.('image');
  document.body.classList.add('mb524-cut-mode');
  document.body.classList.add('mb524-cut-board-open');
  syncStudioHeaderTitle(true);
  ensureCutChrome();
  renderBoard();
 }

 function exitCutMangaToSingle(opts){
  const proj=loadProject();
  if(proj.active){
   if(proj.view==='cut')saveActiveCutSnapshot(proj);
   proj.active=false;
   proj.view='board';
   saveProject(proj);
   const bak=readJson(SINGLE_BAK_KEY,null);
   if(bak)restoreStudioSnapshot(bak);
  }
  syncStudioHeaderTitle(false);
  document.body.classList.remove('mb524-cut-mode','mb524-cut-board-open');
  if(boardEl)boardEl.hidden=true;
  if(cutBarEl)cutBarEl.hidden=true;
  if(cutCastRowEl)cutCastRowEl.hidden=true;
  if(opts?.goHome&&typeof window.rdV30Route==='function')window.rdV30Route('home');
 }

 function openCutScene(cutId){
  const proj=loadProject();
  if(proj.view==='cut'&&proj.activeCutId&&proj.activeCutId!==cutId){
   saveActiveCutSnapshot(proj);
  }
  proj.active=true;
  proj.activeCutId=cutId;
  proj.view='cut';
  const cut=getActiveCut(proj);
  saveProject(proj);

  if(cut.snapshot){
   restoreStudioSnapshot(cut.snapshot);
  }else{
   // Fresh cut inherits project cast sheets cleanly
   const allCast=loadSharedCast();
   const activeIds=Array.isArray(cut.castIds)?cut.castIds:(proj.castIds||[]);
   const chosen=activeIds.map(id=>allCast.find(x=>x.id===id)).filter(Boolean);
   if(chosen.length)applyCastSheetsToStudio(chosen,{silent:true});
  }

  document.body.classList.add('mb524-cut-mode');
  document.body.classList.remove('mb524-cut-board-open');
  ensureCutChrome();
  if(boardEl)boardEl.hidden=true;
  renderCutBar();
 }

 function returnToBoard(){
  const proj=loadProject();
  if(proj.view==='cut')saveActiveCutSnapshot(proj);
  proj.view='board';
  saveProject(proj);
  document.body.classList.add('mb524-cut-board-open');
  ensureCutChrome();
  if(cutBarEl)cutBarEl.hidden=true;
  if(cutCastRowEl)cutCastRowEl.hidden=true;
  renderBoard();
 }

 function toggleConfirmActiveCut(){
  const proj=loadProject();
  const cut=getActiveCut(proj);
  if(!cut)return;
  if(cut.confirmed){
   cut.confirmed=false;
   saveProject(proj);
   renderCutBar();
   window.rdToast?.((proj.cuts.indexOf(cut)+1)+'컷 확정을 해제했어요','ok');
   return;
  }
  const thumb=captureCanvasThumbDataUrl(960);
  const curRec=window.rdNai?.getCurRec?.();
  cut.confirmed=true;
  if(thumb)cut.confirmedImg=thumb;
  if(curRec&&curRec.id!=null)cut.confirmedHistId=curRec.id;
  cut.snapshot=captureStudioSnapshot();
  saveProject(proj);
  renderCutBar();
  const idx=proj.cuts.indexOf(cut);
  const nextUnconfirmed=proj.cuts.find((c,i)=>i>idx&&!c.confirmed)||proj.cuts.find(c=>!c.confirmed);
  if(nextUnconfirmed){
   window.rdToast?.((idx+1)+'컷 확정 완료! 상단에서 '+(proj.cuts.indexOf(nextUnconfirmed)+1)+'컷을 눌러 이어서 작업하세요','ok');
  }else{
   window.rdToast?.('모든 컷이 확정되었어요! 보드에서 합본 저장할 수 있어요','ok');
  }
 }

 /* ---- 4. Shared Cast Sheet Modal (Female & Male — Single + Cut-Manga) ---- */
 function openCastModal(editId,opts){
  if(castModalEl&&castModalEl.isConnected)castModalEl.remove();
  const list=loadSharedCast();
  const editing=editId?list.find(x=>x.id===editId):null;

  const ov=el('div','mb524-modal-ov');
  ov.id='mb524-cast-modal';
  const box=el('div','mb524-modal-box');

  const head=el('div','mb524-modal-head');
  head.append(el('strong','mb524-modal-title',editing?'인물 시트 편집':'공용 인물 시트 (여캐 · 남캐)'));
  head.append(btn('×','mb524-modal-x',()=>ov.remove()));
  box.append(head);

  const sub=el('p','mb524-modal-sub','여캐·남캐 외형 묘사를 저장해 두면 컷만화 전 컷과 단일 스튜디오 모두에서 일관되게 불러다 쓸 수 있어요.');
  box.append(sub);

  // Saved cast list (for quick single-mode apply or edit)
  const listWrap=el('div','mb524-cast-saved-list');
  const renderSavedList=()=>{
   listWrap.replaceChildren();
   const curList=loadSharedCast();
   if(!curList.length){
    listWrap.append(el('div','mb524-cast-empty','저장된 인물 시트가 없어요. 아래에서 여캐 또는 남캐를 추가해 보세요.'));
    return;
   }
   for(const sh of curList){
    const row=el('div','mb524-cast-saved-row '+(sh.role==='male'?'is-m':'is-f'));
    const info=el('div','mb524-cast-saved-info');
    info.append(el('span','mb524-cast-role-tag '+(sh.role==='male'?'is-m':'is-f'),sh.role==='male'?'남캐':'여캐'));
    info.append(el('strong','mb524-cast-saved-name',sh.name));
    info.append(el('div','mb524-cast-saved-tags',sh.tags||'외형 태그 미입력'));
    const acts=el('div','mb524-cast-saved-acts');
    acts.append(btn('단일 적용','mb524-mini-act is-apply',()=>{
     applyCastSheetsToStudio([sh]);
     ov.remove();
    }));
    acts.append(btn('편집','mb524-mini-act',()=>openCastModal(sh.id,opts)));
    acts.append(btn('삭제','mb524-mini-act is-del',()=>{
     deleteCastSheet(sh.id);
     renderSavedList();
     if(boardEl&&!boardEl.hidden)renderBoard();
     if(cutCastRowEl&&!cutCastRowEl.hidden)renderCutBar();
    }));
    row.append(info,acts);
    listWrap.append(row);
   }
  };
  renderSavedList();
  box.append(listWrap);

  // Form to create or edit a character sheet
  const form=el('div','mb524-cast-form');
  form.append(el('div','mb524-form-sec-ttl',editing?('선택 인물 수정: '+editing.name):'새 여캐 / 남캐 시트 추가'));

  let roleVal=editing?editing.role:'male';
  const roleRow=el('div','mb524-role-seg');
  const fBtn=btn('여캐 (Female)','mb524-role-btn'+(roleVal==='female'?' is-on':''),()=>{
   roleVal='female';fBtn.classList.add('is-on');mBtn.classList.remove('is-on');
   if(!ucInp.value.trim()||ucInp.value.trim()===DEFAULT_UC_M)ucInp.value=DEFAULT_UC_F;
  });
  const mBtn=btn('남캐 (Male)','mb524-role-btn'+(roleVal==='male'?' is-on':''),()=>{
   roleVal='male';mBtn.classList.add('is-on');fBtn.classList.remove('is-on');
   if(!ucInp.value.trim()||ucInp.value.trim()===DEFAULT_UC_F)ucInp.value=DEFAULT_UC_M;
  });
  roleRow.append(fBtn,mBtn);
  form.append(roleRow);

  const nameInp=el('input','mb524-inp');
  nameInp.type='text';
  nameInp.placeholder='인물 이름 / 호칭 (예: 민준, 카프카)';
  nameInp.value=editing?editing.name:'';
  form.append(nameInp);

  const tagsInp=el('textarea','mb524-ta');
  tagsInp.rows=3;
  tagsInp.placeholder='고정 외형·의상 태그 (예: black short hair, glasses, tall, white dress shirt, slim build)';
  tagsInp.value=editing?editing.tags:'';
  form.append(tagsInp);

  const ucInp=el('input','mb524-inp');
  ucInp.type='text';
  ucInp.placeholder='성별 고정 UC (자동 기본값 제공)';
  ucInp.value=editing?editing.uc:(roleVal==='male'?DEFAULT_UC_M:DEFAULT_UC_F);
  form.append(ucInp);

  const formActs=el('div','mb524-form-acts');
  const saveBtn=btn(editing?'시트 저장':'인물 시트 추가','mb524-btn-pri',()=>{
   const nm=nameInp.value.trim();
   if(!nm){window.rdToast?.('인물 이름을 입력해 주세요','warn');nameInp.focus();return;}
   const saved=upsertCastSheet({
    id:editing?editing.id:undefined,
    name:nm,
    role:roleVal,
    tags:tagsInp.value.trim(),
    uc:ucInp.value.trim()
   });
   const proj=loadProject();
   if(!Array.isArray(proj.castIds))proj.castIds=[];
   if(!proj.castIds.includes(saved.id))proj.castIds.push(saved.id);
   saveProject(proj);
   window.rdToast?.(saved.name+' 시트를 저장했어요 (컷만화·단일 공용)','ok');
   if(boardEl&&!boardEl.hidden)renderBoard();
   if(cutCastRowEl&&!cutCastRowEl.hidden)renderCutBar();
   ov.remove();
  });
  const saveAndApplyBtn=btn('저장 + 단일 즉시 적용','mb524-btn-sec',()=>{
   const nm=nameInp.value.trim();
   if(!nm){window.rdToast?.('인물 이름을 입력해 주세요','warn');nameInp.focus();return;}
   const saved=upsertCastSheet({
    id:editing?editing.id:undefined,
    name:nm,
    role:roleVal,
    tags:tagsInp.value.trim(),
    uc:ucInp.value.trim()
   });
   applyCastSheetsToStudio([saved]);
   if(boardEl&&!boardEl.hidden)renderBoard();
   ov.remove();
  });
  formActs.append(saveBtn,saveAndApplyBtn);
  form.append(formActs);
  box.append(form);

  ov.append(box);
  ov.addEventListener('click',e=>{if(e.target===ov)ov.remove();});
  document.body.append(ov);
  castModalEl=ov;
 }

 /* ---- 5. Cut-Manga Composite Export Modal (Vertical / 2x2 Grid PNG) ---- */
 function openComposeModal(){
  const proj=loadProject();
  const ready=proj.cuts.filter(c=>c.confirmed&&c.confirmedImg);
  if(!ready.length){
   window.rdToast?.('먼저 1개 이상의 컷을 확정해 주세요','warn');
   return;
  }
  if(composeModalEl&&composeModalEl.isConnected)composeModalEl.remove();
  const ov=el('div','mb524-modal-ov');
  ov.id='mb524-compose-modal';
  const box=el('div','mb524-modal-box');

  const head=el('div','mb524-modal-head');
  head.append(el('strong','mb524-modal-title','컷만화 합본 미리보기 ('+ready.length+'컷)'));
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

 /* ---- 6. Cut Workflow Board & Cut Scene Editor Bar ---- */
 function ensureCutChrome(){
  const modal=document.getElementById('rd-nai-modal');
  if(!modal)return;
  const media=modal.querySelector('.mb313-media');

  if(!boardEl||!boardEl.isConnected){
   boardEl=el('section','mb524-board-ov');
   boardEl.id='mb524-board-ov';
   boardEl.hidden=true;
   modal.append(boardEl);
  }
  if(!cutBarEl||!cutBarEl.isConnected){
   cutBarEl=el('div','mb524-cut-bar');
   cutBarEl.id='mb524-cut-bar';
   cutBarEl.hidden=true;
   if(media&&media.parentNode)media.parentNode.insertBefore(cutBarEl,media);
   else modal.append(cutBarEl);
  }
  if(!cutCastRowEl||!cutCastRowEl.isConnected){
   cutCastRowEl=el('div','mb524-cut-cast-row');
   cutCastRowEl.id='mb524-cut-cast-row';
   cutCastRowEl.hidden=true;
   if(media&&media.parentNode)media.parentNode.insertBefore(cutCastRowEl,media.nextSibling);
   else modal.append(cutCastRowEl);
  }
 }

 function renderBoard(){
  ensureCutChrome();
  if(!boardEl)return;
  const proj=loadProject();
  const castList=loadSharedCast();
  const sum=window.rdGetStudioQuickSummary?.();
  const styleLbl=(sum?.filled?.style&&sum?.labels?.style)?('화풍: '+sum.labels.style):'화풍 선택';
  const doneCnt=proj.cuts.filter(c=>c.confirmed).length;

  boardEl.hidden=false;
  boardEl.replaceChildren();

  const top=el('div','mb524-board-top');
  top.append(btn('‹ 홈','mb524-top-back',()=>exitCutMangaToSingle({goHome:true})));
  top.append(el('strong','mb524-board-ttl','컷만화 워크플로우'));
  top.append(el('span','mb524-board-prog','확정 '+doneCnt+' / '+proj.cuts.length+'컷'));
  boardEl.append(top);

  const scroll=el('div','mb524-board-scroll');

  // Shared Bible Card (Style + Shared Female/Male Cast Sheets)
  const bible=el('div','mb524-bible-card');
  const bHead=el('div','mb524-bible-head');
  bHead.append(el('span','mb524-bible-ttl','공통 바이블 · 화풍 & 등장인물'));
  bHead.append(el('span','mb524-shared-badge','단일 모드 공용'));
  bible.append(bHead);

  const styleRow=el('div','mb524-bible-row');
  const stylePill=btn(styleLbl,'mb524-style-pill'+(sum?.filled?.style?' is-filled':''),()=>{
   // Temporarily reveal Studio style picker
   const stBtn=document.querySelector('#mb5237-canvas-seed-bar .mb5222-seed-pill');
   if(stBtn){
    boardEl.hidden=true;
    document.body.classList.remove('mb524-cut-board-open');
    stBtn.click();
    window.rdToast?.('화풍을 선택한 뒤 상단 ‹ 보드로 돌아오세요','ok');
   }
  });
  styleRow.append(stylePill);
  bible.append(styleRow);

  const castRow=el('div','mb524-bible-cast-row');
  for(const sh of castList){
   const on=(proj.castIds||[]).includes(sh.id);
   const chip=el('div','mb524-cast-chip '+(sh.role==='male'?'is-m':'is-f')+(on?' is-on':''));
   const selBtn=btn((on?'✓ ':'')+(sh.role==='male'?'남 · ':'여 · ')+sh.name,'mb524-cast-chip-main',()=>{
    if(!Array.isArray(proj.castIds))proj.castIds=[];
    const ix=proj.castIds.indexOf(sh.id);
    if(ix>=0)proj.castIds.splice(ix,1);
    else proj.castIds.push(sh.id);
    saveProject(proj);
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
  proj.cuts.forEach((cut,idx)=>{
   const isWip=!cut.confirmed&&cut.id===proj.activeCutId&&Boolean(cut.snapshot);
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
   if(proj.cuts.length>1){
    const del=btn('×','mb524-cut-del',e=>{
     e.stopPropagation();
     proj.cuts.splice(idx,1);
     if(proj.activeCutId===cut.id)proj.activeCutId=proj.cuts[0].id;
     saveProject(proj);
     renderBoard();
    });
    del.setAttribute('aria-label',(idx+1)+'컷 삭제');
    thumb.append(del);
   }
   const body=el('div','mb524-cut-body');
   body.append(el('div','mb524-cut-note',cut.note||'탭해서 씬 묘사·생성 시작'));
   const activeCastIds=Array.isArray(cut.castIds)?cut.castIds:(proj.castIds||[]);
   const names=activeCastIds.map(id=>castList.find(x=>x.id===id)?.name).filter(Boolean);
   body.append(el('div','mb524-cut-cast-mini',names.length?names.map(n=>'• '+n).join('  '):'출연진 미지정'));

   card.append(thumb,body);
   card.addEventListener('click',()=>openCutScene(cut.id));
   grid.append(card);
  });

  const addCard=btn('','mb524-cut-add-card',()=>{
   const nc=makeEmptyCut(proj.cuts.length+1);
   proj.cuts.push(nc);
   saveProject(proj);
   renderBoard();
  });
  addCard.append(el('span','mb524-cut-add-plus','＋'),el('span','mb524-cut-add-lbl','컷 추가'));
  grid.append(addCard);
  scroll.append(grid);
  boardEl.append(scroll);

  // Bottom bar
  const foot=el('div','mb524-board-foot');
  foot.append(btn('새 컷만화','mb524-btn-sec',()=>{
   const fresh={
    active:true,
    view:'board',
    activeCutId:'',
    projectTitle:'새 컷만화',
    castIds:proj.castIds||[],
    cuts:[makeEmptyCut(1),makeEmptyCut(2),makeEmptyCut(3)]
   };
   fresh.activeCutId=fresh.cuts[0].id;
   saveProject(fresh);
   renderBoard();
   window.rdToast?.('새 컷만화 보드를 준비했어요','ok');
  }));
  foot.append(btn('합본 미리보기·저장 ('+doneCnt+'/'+proj.cuts.length+')','mb524-btn-pri',openComposeModal));
  boardEl.append(foot);
 }

 function renderCutBar(){
  ensureCutChrome();
  if(!cutBarEl||!cutCastRowEl)return;
  const proj=loadProject();
  if(!proj.active||proj.view!=='cut'){
   cutBarEl.hidden=true;
   cutCastRowEl.hidden=true;
   return;
  }
  const cut=getActiveCut(proj);
  const cutIdx=proj.cuts.indexOf(cut);
  const castList=loadSharedCast();

  cutBarEl.hidden=false;
  cutBarEl.replaceChildren();

  cutBarEl.append(btn('‹ 보드','mb524-bar-back',returnToBoard));

  const tabs=el('div','mb524-bar-tabs');
  proj.cuts.forEach((c,i)=>{
   const b=btn((i+1)+'컷'+(c.confirmed?' ✓':''),'mb524-bar-tab'+(c.id===cut.id?' is-now':'')+(c.confirmed?' is-done':''),()=>{
    if(c.id!==cut.id)openCutScene(c.id);
   });
   tabs.append(b);
  });
  tabs.append(btn('+','mb524-bar-tab is-add',()=>{
   const nc=makeEmptyCut(proj.cuts.length+1);
   proj.cuts.push(nc);
   saveProject(proj);
   openCutScene(nc.id);
  }));
  cutBarEl.append(tabs);

  const confirmBtn=btn(cut.confirmed?('✓ '+(cutIdx+1)+'컷 확정됨'):('✓ '+(cutIdx+1)+'컷 확정'),'mb524-confirm-chip'+(cut.confirmed?' is-done':''),toggleConfirmActiveCut);
  cutBarEl.append(confirmBtn);

  // Keep canvas <-> AI dock layout 1:1 with Single Studio; toggle per-cut cast/memo via compact bar pill
  cutCastRowEl.hidden=true;
  cutCastRowEl.replaceChildren();
  const projCastIds=proj.castIds||[];
  const effCastIds=Array.isArray(cut.castIds)?cut.castIds:projCastIds.slice();
  const pool=projCastIds.length?castList.filter(x=>projCastIds.includes(x.id)):castList;

  const optBtn=btn('출연·메모','mb524-bar-tab',()=>{
   cutCastRowEl.hidden=!cutCastRowEl.hidden;
   optBtn.classList.toggle('is-now',!cutCastRowEl.hidden);
  });
  cutBarEl.insertBefore(optBtn,confirmBtn);

  cutCastRowEl.append(el('span','mb524-cut-cast-lbl',(cutIdx+1)+'컷:'));
  for(const sh of pool){
   const on=effCastIds.includes(sh.id);
   const tg=btn((on?'✓ ':'')+sh.name,'mb524-cut-cast-tg '+(sh.role==='male'?'is-m':'is-f')+(on?' is-on':''),()=>{
    const next=effCastIds.slice();
    const ix=next.indexOf(sh.id);
    if(ix>=0)next.splice(ix,1);
    else next.push(sh.id);
    cut.castIds=next;
    saveProject(proj);
    const chosen=next.map(id=>castList.find(x=>x.id===id)).filter(Boolean);
    if(chosen.length)applyCastSheetsToStudio(chosen,{silent:true});
    renderCutBar();
    cutCastRowEl.hidden=false;
   });
   cutCastRowEl.append(tg);
  }
  const noteInp=el('input','mb524-cut-note-inp');
  noteInp.type='text';
  noteInp.placeholder='컷 메모·대사…';
  noteInp.value=cut.note||'';
  noteInp.addEventListener('input',()=>{
   cut.note=noteInp.value;
   saveProject(proj);
  });
  cutCastRowEl.append(noteInp);
 }

 /* ---- 7. Home Menu Card & Single Studio Shared-Cast Entry ---- */
 function syncHomeCardBadge(){
  const badge=document.getElementById('mb524-home-cut-sum');
  if(!badge)return;
  const proj=loadProject();
  const doneCnt=proj.cuts.filter(c=>c.confirmed).length;
  const castCnt=loadSharedCast().length;
  const nextTxt=proj.cuts.length+'컷 · 확정 '+doneCnt+'/'+proj.cuts.length+(castCnt?(' · 공용 인물 '+castCnt+'명'):'');
  if(badge.textContent!==nextTxt)badge.textContent=nextTxt;
 }

 function mountHomeCutCard(){
  const home=document.getElementById('rd-v30-home');
  const singleHero=document.getElementById('mb332-home-hero');
  if(!home||!singleHero)return;

  if(!singleHero.dataset.mb524Hooked){
   singleHero.dataset.mb524Hooked='1';
   singleHero.addEventListener('click',()=>{
    const proj=loadProject();
    if(proj.active)exitCutMangaToSingle({goHome:false});
   },true);
  }

  if(document.getElementById('mb524-home-cut-hero')){
   syncHomeCardBadge();
   return;
  }
  const card=btn('', 'mb524-home-cut-hero', enterCutMangaFromHome);
  card.id='mb524-home-cut-hero';
  const sumSpan=el('span','mb524-home-cut-sum','3컷 · 확정 0/3');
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

 function mountSingleCastSheetBtn(){
  const seedBar=document.getElementById('mb5237-canvas-seed-bar');
  if(!seedBar||document.getElementById('mb524-single-cast-btn'))return;
  const b=btn('인물시트','mb524-single-cast-pill',()=>openCastModal(null));
  b.id='mb524-single-cast-btn';
  b.title='저장된 여캐·남캐 공용 시트 관리 및 단일 스튜디오 적용';
  seedBar.append(b);
 }

 function boot(){
  mountHomeCutCard();
  mountSingleCastSheetBtn();
  let scheduled=false;
  const obs=new MutationObserver(()=>{
   if(scheduled)return;
   if(document.getElementById('mb524-home-cut-hero')&&document.getElementById('mb524-single-cast-btn'))return;
   scheduled=true;
   requestAnimationFrame(()=>{
    scheduled=false;
    mountHomeCutCard();
    mountSingleCastSheetBtn();
   });
  });
  obs.observe(document.body,{childList:true,subtree:true});
 }

 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
 else boot();

 window.MB_CUT_MANGA={
  enter:enterCutMangaFromHome,
  exit:exitCutMangaToSingle,
  openBoard:returnToBoard,
  openCut:openCutScene,
  toggleConfirm:toggleConfirmActiveCut,
  openCastModal,
  openComposeModal,
  loadSharedCast,
  upsertCastSheet,
  applyCastSheetsToStudio,
  loadProject
 };
})();
