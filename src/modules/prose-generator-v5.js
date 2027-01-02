/* NAI Builder V5 Unified AI Assist v2 (Option B Split Mini-Chat Dock + OpenRouter DeepSeek)
 * DOM-only safe element API, zero core generate() mutation.
 * Backward compatible with rd_v5_prose_studio_v1, MB_PROSE_V5, rdOpenV5ProseModal, rdOpenAiDirectorModal.
 */
(function initMbProseV5(root){
 'use strict';
 const STORE_KEY='rd_v5_prose_studio_v1';

 /* Legacy SLOT_DEFS preserved for MB_PROSE_V5 backward-compatible exports */
 const SLOT_DEFS=[
  {id:'pov',label:'시점·구도',multi:false,items:[
   {id:'pov_first',ko:'1인칭 POV',en:'first-person view',tags:['pov'],re:/1인칭|일인칭|\bpov\b|내\s*시점/i},
   {id:'pov_high',ko:'하이앵글',en:'viewed from a high angle',tags:['from above','high angle'],re:/하이\s*앵글|부감|위에서\s*내려다/i},
   {id:'pov_low',ko:'로우앵글',en:'viewed from a low angle',tags:['from below','low angle'],re:/로우\s*앵글|아래에서\s*올려다/i},
   {id:'pov_top',ko:'탑다운 수직',en:'overhead top-down view',tags:['from directly above','top-down'],re:/탑다운|오버헤드|수직\s*부감|정수리\s*위/i},
   {id:'pov_close',ko:'클로즈업',en:'intimate close-up framing',tags:['close-up'],re:/클로즈업|초근접|가까이/i},
   {id:'pov_behind',ko:'뒷모습·후방',en:'viewed from behind',tags:['from behind'],re:/뒷모습|뒤에서\s*본|후방\s*시점/i},
   {id:'pov_side',ko:'옆모습·측면',en:'side-profile view',tags:['from side','profile'],re:/옆모습|측면\s*시점|옆에서/i},
   {id:'pov_mirror',ko:'거울 반사',en:'with her reflection clearly visible in a mirror',tags:['mirror','reflection'],re:/거울\s*반사|거울\s*앞|거울에\s*비친|거울/i},
   {id:'pov_dof',ko:'아웃포커싱·보케',en:'captured with shallow depth of field and creamy bokeh',tags:['depth of field','bokeh'],re:/아웃포커싱|보케|심도|흐린\s*배경/i}
  ]},
  {id:'pose',label:'체위·자세',multi:false,items:[
   {id:'pose_missionary',ko:'정상위',en:'lying on her back with her legs parted beneath him',tags:['missionary','on back'],re:/정상위|미셔너리/i},
   {id:'pose_press',ko:'교배 프레스',en:'lying supine with her knees folded tightly against her chest as he presses down closely over her',tags:['mating press','folded legs'],re:/교배\s*프레스|메이팅\s*프레스|프레스/i},
   {id:'pose_doggy',ko:'후배위(도기)',en:'kneeling on all fours with her back deeply arched and hips raised high',tags:['doggystyle','all fours','arched back'],re:/후배위|도기스타일|도기|뒤치기|뒷치기|네\s*발/i},
   {id:'pose_prone',ko:'엎드린 프론 본',en:'lying flat on her stomach beneath his weight with her hips pressed into the surface',tags:['prone bone','on stomach'],re:/프론\s*본|프론|완전히\s*엎드|엎드려|엎드린/i},
   {id:'pose_cowgirl',ko:'기승위',en:'straddling him from above with her hands braced on his chest',tags:['cowgirl position'],re:/(?<!역)기승위|(?<!역)카우걸/i},
   {id:'pose_revcow',ko:'역기승위',en:'straddling him facing away toward his feet with a graceful arch in her back',tags:['reverse cowgirl position'],re:/역기승위|역카우걸/i},
   {id:'pose_standing',ko:'입위(서서)',en:'standing closely braced forward while he holds her waist firmly from behind',tags:['standing sex','standing'],re:/입위|서서\s*뒤|서서\s*하는|서서/i},
   {id:'pose_lotus',ko:'대면 좌위(연꽃)',en:'seated face to face in his lap with her legs wrapped around his waist in a tight embrace',tags:['lotus position','sitting sex'],re:/대면\s*좌위|연꽃|좌위|무릎\s*위|앉아서/i},
   {id:'pose_oral',ko:'오럴(펠라)',en:'kneeling attentively in front of him with her hands resting on his thighs',tags:['fellatio','kneeling fellatio'],re:/펠라치오|펠라|오럴|구강|립서비스/i}
  ]},
  {id:'hands',label:'손·접촉',multi:true,items:[
   {id:'h_sheets',ko:'시트 꽉 잡기',en:'gripping the tangled bedsheets tightly with both hands',tags:['sheet grab'],re:/시트\s*(?:꽉\s*)?잡|이불\s*(?:꽉\s*)?잡/i},
   {id:'h_kiss',ko:'깊은 키스',en:'sharing a passionate deep kiss with faces pressed closely together',tags:['french kiss','kiss'],re:/딥키스|키스|입맞춤/i},
   {id:'h_hug',ko:'밀착 포옹',en:'held tightly in a warm close embrace',tags:['close embrace','hug'],re:/백허그|포옹|꼭\s*껴안|안고\s*있/i}
  ]},
  {id:'expr',label:'표정·시선',multi:true,items:[
   {id:'e_lookback',ko:'뒤돌아보기',en:'glancing back over her shoulder',tags:['looking back'],re:/뒤돌아보|뒤를\s*돌아|어깨\s*너머/i},
   {id:'e_viewer',ko:'정면 시선',en:'looking straight into the viewer eyes',tags:['looking at viewer'],re:/정면\s*시선|카메라\s*보|정면\s*응시|눈\s*마주/i},
   {id:'e_blush',ko:'짙은 홍조',en:'her cheeks and ears flushed with a deep rosy blush',tags:['blush','flushed cheeks'],re:/홍조|발그레|붉어진|달아오른/i},
   {id:'e_soft',ko:'부드러운 미소',en:'wearing a gentle affectionate smile',tags:['soft smile','smile'],re:/부드러운\s*미소|따뜻한\s*미소|미소|웃음/i}
  ]},
  {id:'body',label:'피부·의상',multi:true,items:[
   {id:'b_sweat',ko:'땀방울·윤기 피부',en:'fine beads of sweat glistening along her collarbone and flushed skin',tags:['sweat','glossy skin','wet skin'],re:/땀방울|땀|윤기\s*피부|젖은\s*피부/i},
   {id:'b_nude',ko:'전라·나체',en:'completely bare skin glowing warmly',tags:['nude','completely nude'],re:/전라|알몸|나체|누드/i}
  ]},
  {id:'setting',label:'장소·배경',multi:false,items:[
   {id:'s_bed',ko:'흐트러진 침대·침실',en:'on messy rumpled bedsheets in an intimate bedroom',tags:['on bed','bedroom','messy bedsheets'],re:/침대|침실|매트리스|이불\s*위/i},
   {id:'s_window',ko:'큰 창가',en:'right beside a tall window overlooking the outside view',tags:['window','curtains'],re:/창가|창문|유리창/i}
  ]},
  {id:'light',label:'조명·분위기',multi:false,items:[
   {id:'l_sunset',ko:'따뜻한 노을·석양',en:'bathed in warm golden sunset light streaming through sheer curtains',tags:['sunset','golden hour'],re:/노을|석양|일몰|황혼/i},
   {id:'l_backlight',ko:'역광 림라이트',en:'outlined by dramatic glowing rim backlighting along her hair and shoulders',tags:['backlighting','rim light'],re:/역광|림라이트|후광/i},
   {id:'l_dim',ko:'어둑하고 은은한 조명',en:'illuminated by dim moody warm interior lighting with soft shadows',tags:['dim lighting','warm interior'],re:/어둑한|어두운\s*조명|은은한\s*조명|무드등/i}
  ]}
 ];

 const ALL_ITEMS=new Map();
 for(const g of SLOT_DEFS){for(const it of g.items)ALL_ITEMS.set(it.id,{...it,slot:g.id});}
 const KO_STOPWORDS=new Set(['그녀','여자','남자','캐릭터','서로','조금','살짝','약간','아주','매우','너무','정말','진짜','완전','느낌','분위기','장면','구도','상태','모습','하는','있는','되는','하고','하며','채로','위로','위에서','아래로','속에서','처럼','같이','있게','해줘','그려줘','보이게','그리고','또는']);
 const KO_PARTICLE_RE=/(?:에서|으로|로써|까지|부터|처럼|같이|하면서|하며|하고|이고|에는|에도|에게|한테|을|를|은|는|이|가|의|에|와|과|도|로|채)$/;

 function sanitizePendingOptions(arr){
  if(!Array.isArray(arr))return [];
  return arr.filter(x=>x&&typeof x.title==='string'&&x.title.trim()).slice(0,4).map((x,idx)=>({
   id:Number.isInteger(Number(x.id))?Number(x.id):(idx+1),
   title:String(x.title).trim().slice(0,60),
   tags:Array.isArray(x.tags)?x.tags.filter(t=>typeof t==='string'&&t.trim()).slice(0,8).map(t=>t.trim().slice(0,60)):[]
  }));
 }

 function sanitizeChatLog(arr){
  if(!Array.isArray(arr))return [];
  return arr.filter(x=>x&&typeof x.u==='string').slice(-60).map(x=>({
   u:String(x.u||'').slice(0,400),
   s:String(x.s||'').slice(0,(x.mode==='reply'||x.mode==='propose')?1200:800),
   summary:typeof x.summary==='string'?x.summary.slice(0,160):'',
   reply:typeof x.reply==='string'?x.reply.slice(0,1200):'',
   mode:['draft','rebuild','info','reply','propose'].includes(x.mode)?x.mode:'edit',
   diff:Array.isArray(x.diff)?x.diff.filter(d=>d&&typeof d.text==='string').slice(0,16).map(d=>({kind:String(d.kind||'add').slice(0,12),text:String(d.text).slice(0,80)})):[],
   blocks:Array.isArray(x.blocks)?x.blocks.filter(b=>b&&typeof b.text==='string').slice(0,10).map(b=>({label:String(b.label||'').slice(0,48),text:String(b.text||'').slice(0,2200),sub:typeof b.sub==='string'?b.sub.slice(0,800):''})):[],
   conflicts:Array.isArray(x.conflicts)?x.conflicts.filter(c=>c&&typeof c.label==='string'&&Array.isArray(c.removeTags)&&c.removeTags.length).slice(0,6).map(c=>({label:String(c.label).slice(0,48),removeTags:c.removeTags.filter(t=>typeof t==='string'&&t.trim()).slice(0,8).map(t=>t.trim().slice(0,60)),slot:(Number.isInteger(Number(c.slot))&&Number(c.slot)>=1&&Number(c.slot)<=6)?Number(c.slot):null})):[],
   guardDropped:Array.isArray(x.guardDropped)?x.guardDropped.filter(g=>g&&typeof g.tag==='string'&&g.tag.trim()).slice(0,8).map(g=>({tag:String(g.tag).trim().slice(0,60),ko:String(g.ko||'').slice(0,32),tab:String(g.tab||'action').slice(0,16),reason:String(g.reason||'guard').slice(0,16)})):[],
   proposedPatch:(x.proposedPatch&&typeof x.proposedPatch==='object')?x.proposedPatch:null,
   ambiguityLevel:['clear','partial','vague'].includes(x.ambiguityLevel)?x.ambiguityLevel:'',
   orthogonalChips:Array.isArray(x.orthogonalChips)?x.orthogonalChips.filter(c=>c&&typeof c.label==='string'&&typeof c.prompt==='string').slice(0,3).map(c=>({axis:String(c.axis||'').slice(0,24),label:c.label.slice(0,32),prompt:c.prompt.slice(0,240)})):[],
   preVagueSnapshot:(x.preVagueSnapshot&&typeof x.preVagueSnapshot==='object')?{mainTags:Array.isArray(x.preVagueSnapshot.mainTags)?x.preVagueSnapshot.mainTags.filter(t=>typeof t==='string').slice(0,60):[],customText:String(x.preVagueSnapshot.customText||'').slice(0,2000)}:null,
   proposeApplied:Boolean(x.proposeApplied),
   reverted:Boolean(x.reverted),
   poseReset:Boolean(x.poseReset),
   deltaText:typeof x.deltaText==='string'?x.deltaText.slice(0,180):'',
   hint:typeof x.hint==='string'?x.hint.slice(0,320):'',
   copyText:typeof x.copyText==='string'?x.copyText.slice(0,4000):'',
   copyLabel:typeof x.copyLabel==='string'?x.copyLabel.slice(0,24):'',
   prevHistId:(x.prevHistId!=null&&Number.isFinite(Number(x.prevHistId)))?Number(x.prevHistId):null,
   prevTopHistId:(x.prevTopHistId!=null&&Number.isFinite(Number(x.prevTopHistId)))?Number(x.prevTopHistId):0,
   chips:Array.isArray(x.chips)?x.chips.filter(c=>typeof c==='string'&&c.trim()).slice(0,10).map(c=>c.trim().slice(0,26)):[],
   en:typeof x.en==='string'?trimProseSentenceBoundary(x.en,2000):'',
   ko:typeof x.ko==='string'?x.ko.slice(0,900):'',
   creditMeta:typeof x.creditMeta==='string'?x.creditMeta.slice(0,48):'',
   learnedId:typeof x.learnedId==='string'?x.learnedId.slice(0,64):'',
   metaBadges:Array.isArray(x.metaBadges)?x.metaBadges.filter(b=>typeof b==='string'&&b.trim()).slice(0,8).map(b=>b.trim().slice(0,40)):[]
  }));
 }

 let sessionSeq=0;
 function makeSessionUuid(){
  try{if(typeof crypto!=='undefined'&&typeof crypto.randomUUID==='function')return crypto.randomUUID();}catch(_){}
  try{
   if(typeof crypto!=='undefined'&&typeof crypto.getRandomValues==='function'){
    const b=new Uint8Array(8);crypto.getRandomValues(b);
    return 'mb-'+Date.now().toString(36)+'-'+Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
   }
  }catch(_){}
  return 'mb-'+Date.now().toString(36)+'-'+(++sessionSeq);
 }

 function isFreshStartBoot(){
  try{
   const pr=JSON.parse(localStorage.getItem('rd_v30_prefs_v1')||'null');
   return Boolean(pr&&pr.restoreDraft===false);
  }catch(_){return false;}
 }

 function loadStore(opts){
  const freshBoot=Boolean(opts&&opts.freshBoot&&isFreshStartBoot());
  try{
   const raw=JSON.parse(localStorage.getItem(STORE_KEY)||'{}');
   const chatHistory=freshBoot?[]:(Array.isArray(raw?.chatHistory)?raw.chatHistory.filter(x=>x&&typeof x.u==='string').slice(-8).map(x=>({u:x.u.slice(0,220),s:String(x.s||'').slice(0,120)})):[]);
   const chatLog=freshBoot?[]:(Array.isArray(raw?.chatLog)?sanitizeChatLog(raw.chatLog):chatHistory.map(x=>({u:x.u,s:x.s,mode:'edit',diff:[],chips:[],en:'',ko:''})));
   const pendingOptions=freshBoot?[]:sanitizePendingOptions(raw?.pendingOptions);
   const pendingOptionsAge=freshBoot?0:(Number.isFinite(Number(raw?.pendingOptionsAge))?Math.max(0,Number(raw?.pendingOptionsAge)):0);
   const sessionId=(!freshBoot&&typeof raw?.sessionId==='string'&&raw.sessionId.trim())?raw.sessionId.trim().slice(0,128):makeSessionUuid();
   return {
    enabled:freshBoot?true:(raw?.enabled!==false),
    density:raw?.density==='rich'?'rich':'concise',
    tone:raw?.tone==='detailed'?'detailed':'natural',
    mode:raw?.mode==='translate'?'translate':'director',
    dirTags:raw?.dirTags!==false,
    dirUc:raw?.dirUc!==false,
    dirCoords:raw?.dirCoords!==false,
    dirEn:raw?.dirEn===true,
    autoGen:raw?.autoGen===true,
    boldAutoApply:raw?.boldAutoApply!==false,
    sourceKind:freshBoot?'':(['ai','offline','manual'].includes(raw?.sourceKind)?raw.sourceKind:''),
    koInput:freshBoot?'':(typeof raw?.koInput==='string'?raw.koInput:''),
    dirInput:freshBoot?'':(typeof raw?.dirInput==='string'?raw.dirInput:''),
    customText:freshBoot?'':(typeof raw?.customText==='string'?raw.customText:''),
    koBackText:freshBoot?'':(typeof raw?.koBackText==='string'?raw.koBackText:''),
    chatHistory,
    chatLog,
    pendingOptions,
    pendingOptionsAge,
    sessionId,
    selected:freshBoot?{}:(raw?.selected&&typeof raw.selected==='object'?raw.selected:{})
   };
  }catch(_){
   return {enabled:true,density:'concise',tone:'natural',mode:'director',dirTags:true,dirUc:true,dirCoords:true,dirEn:false,autoGen:false,boldAutoApply:true,sourceKind:'',koInput:'',dirInput:'',customText:'',koBackText:'',chatHistory:[],chatLog:[],pendingOptions:[],pendingOptionsAge:0,sessionId:makeSessionUuid(),selected:{}};
  }
 }

 let store=loadStore({freshBoot:true});
 function saveStore(){
  try{localStorage.setItem(STORE_KEY,JSON.stringify(store));}catch(_){}
 }
 if(isFreshStartBoot())saveStore();
 function reloadFromStorage(opts){
  store=loadStore();
  if(opts&&opts.resetVolatile){
   try{dockAbort?.abort();}catch(_){}
   try{pendingTurn=null;undoneBubbleStack=[];clearSelectedFollowups();visionRefDataUrl='';visionRefName='';dockStatusMsg='';dockStatusKind='muted';}catch(_){}
  }
  syncBadge();
  try{syncDirectorBadge?.();}catch(_){}
  try{syncVisionToolbar?.();}catch(_){}
  try{syncChatBar?.();}catch(_){}
  try{syncAiToolbarSeed?.();}catch(_){}
  try{paintAssistDock?.();}catch(_){}
  try{root.dispatchEvent?.(new CustomEvent('mb-prose-history-synced'));}catch(_){}
  return true;
 }

 /* Legacy helpers kept intact for backward compatibility */
 function extractLiveTags(){
  const tags=new Set();
  try{
   const p=window.rdNai?.readPrompt?.(false,true);
   const blobs=[];
   if(p?.pos)blobs.push(String(p.pos));
   if(Array.isArray(p?.chars))p.chars.forEach(c=>{if(c?.text)blobs.push(String(c.text));});
   for(const b of blobs){
    for(const raw of b.split(',')){
     const clean=raw.replace(/^-?\d+(?:\.\d+)?::|::$/g,'').replace(/^(?:source|target|mutual)#/i,'').replace(/_/g,' ').trim().toLowerCase();
     if(clean)tags.add(clean);
    }
   }
  }catch(_){}
  return tags;
 }
 function detectFromLiveState(){
  const liveTags=extractLiveTags();
  const picked=new Set(),singleDone=new Set();
  for(const g of SLOT_DEFS){
   for(const it of g.items){
    if(!g.multi&&singleDone.has(g.id))continue;
    if(it.tags.some(t=>liveTags.has(t.toLowerCase()))){
     picked.add(it.id);
     if(!g.multi)singleDone.add(g.id);
    }
   }
  }
  return picked;
 }
 function parseKoreanText(text){
  const src=String(text||'').trim();
  const picked=new Set(),singleDone=new Set(),matchedSpans=[],extraTags=[],extraEn=[],unmatched=[];
  if(!src)return {picked,extraTags,extraEn,unmatched};
  for(const g of SLOT_DEFS){
   for(const it of g.items){
    if(!g.multi&&singleDone.has(g.id))continue;
    const m=src.match(it.re);
    if(m){picked.add(it.id);if(!g.multi)singleDone.add(g.id);matchedSpans.push(m[0]);}
   }
  }
  let remainder=src;
  for(const sp of matchedSpans){if(sp)remainder=remainder.split(sp).join(' ');}
  const chunks=remainder.split(/[,\n/·+]+/).map(s=>s.trim()).filter(Boolean);
  const codexSearch=window.rdMb401Codex?.searchCodexSmart;
  const seenExtra=new Set();
  for(const ch of chunks){
   const words=ch.split(/\s+/).map(w=>w.replace(/[.!?'",()[\]~]+/g,'').trim()).filter(Boolean);
   for(const rawW of words){
    const stem=rawW.replace(KO_PARTICLE_RE,'').trim();
    if(!stem||stem.length<2||KO_STOPWORDS.has(rawW)||KO_STOPWORDS.has(stem))continue;
    if(/^[a-z0-9\s_-]+$/i.test(stem)){
     if(!seenExtra.has(stem.toLowerCase())){seenExtra.add(stem.toLowerCase());extraEn.push(stem);extraTags.push(stem);}
     continue;
    }
    let resolved=false;
    if(typeof codexSearch==='function'){
     try{
      const hits=codexSearch(stem,{limit:1});
      const top=Array.isArray(hits)&&hits[0];
      const topTag=top&&(top.nai||top.tag||(Array.isArray(top.r)?String(top.r[10]||top.r[0]):''));
      const cleanTag=String(topTag||'').replace(/_/g,' ').trim();
      if(cleanTag&&!seenExtra.has(cleanTag.toLowerCase())){seenExtra.add(cleanTag.toLowerCase());extraEn.push(cleanTag);extraTags.push(cleanTag);resolved=true;}
     }catch(_){}
    }
    if(!resolved)unmatched.push(rawW);
   }
  }
  return {picked,extraTags,extraEn,unmatched};
 }
 function buildSentenceFromIds(idSet,opts={}){
  const extraEn=Array.isArray(opts.extraEn)?opts.extraEn:[];
  const bySlot={pov:[],pose:[],hands:[],expr:[],body:[],setting:[],light:[]};
  const koParts=[],recTags=[],seenTag=new Set();
  for(const g of SLOT_DEFS){
   for(const it of g.items){
    if(idSet.has(it.id)){
     bySlot[g.id].push(it);koParts.push(it.ko);
     for(const t of it.tags){if(!seenTag.has(t)){seenTag.add(t);recTags.push(t);}}
    }
   }
  }
  for(const t of extraEn){if(!seenTag.has(t)){seenTag.add(t);recTags.push(t);}}
  if(!koParts.length&&!extraEn.length)return {en:'',ko:'',tags:[]};
  const parts=[bySlot.pov[0]?.en,bySlot.pose[0]?.en,bySlot.setting[0]?.en,...bySlot.hands.slice(0,2).map(x=>x.en),...bySlot.expr.slice(0,2).map(x=>x.en),bySlot.body[0]?.en,bySlot.light[0]?.en].filter(Boolean);
  let s1=parts.join(', ').trim();
  const en=s1?s1.charAt(0).toUpperCase()+s1.slice(1)+'.':'';
  return {en,ko:koParts.join(' · '),tags:recTags};
 }
 function synthesizeCurrent(){
  const liveSet=detectFromLiveState();
  const parsed=parseKoreanText(store.koInput);
  const merged=new Set([...liveSet,...parsed.picked]);
  const built=buildSentenceFromIds(merged,{density:store.density||'concise',extraEn:parsed.extraEn});
  return {...built,unmatched:parsed.unmatched,activeIds:merged,liveIds:liveSet,liveItems:[],extraTags:parsed.extraTags};
 }

 /* BUG FIX #1: Never silently inject legacy offline "a woman..." sentence when customText is empty */
 function getActiveClause(){
  if(!store.enabled)return '';
  return String(store.customText||'').trim();
 }

 function mkEl(tag,cls,txt){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(txt!==undefined)el.textContent=txt;
  return el;
 }
 function mkBtn(txt,cls,fn){
  const b=mkEl('button',cls,txt);
  b.type='button';
  if(fn)b.addEventListener('click',fn);
  return b;
 }
 function mkProseIconSvg(sz){
  const ns='http://www.w3.org/2000/svg';
  const s=document.createElementNS(ns,'svg');
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('width',String(sz||16));s.setAttribute('height',String(sz||16));
  s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.6');
  s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');
  s.setAttribute('class','mb52129-prose-svg');
  const p1=document.createElementNS(ns,'path');p1.setAttribute('d','M4 7h10M4 12h7M4 17h6');
  const p2=document.createElementNS(ns,'path');p2.setAttribute('d','M17.5 9.5l1.1 3.1 3.1 1.1-3.1 1.1-1.1 3.1-1.1-3.1-3.1-1.1 3.1-1.1 1.1-3.1z');
  s.append(p1,p2);return s;
 }
 function mkDirectorIconSvg(sz){
  const ns='http://www.w3.org/2000/svg';
  const s=document.createElementNS(ns,'svg');
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('width',String(sz||16));s.setAttribute('height',String(sz||16));
  s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.7');
  s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');
  s.setAttribute('class','mb52129-dir-svg');
  const p1=document.createElementNS(ns,'path');p1.setAttribute('d','M12 3l2.2 6.3L20.5 11.5l-6.3 2.2L12 20l-2.2-6.3L3.5 11.5l6.3-2.2L12 3z');
  const p2=document.createElementNS(ns,'path');p2.setAttribute('d','M19 3.5v3M17.5 5h3');
  s.append(p1,p2);return s;
 }

 function getAiCfg(){
  try{
   if(typeof window!=='undefined'&&typeof window.rdGetAiConnectionConfig==='function'){
    const c=window.rdGetAiConnectionConfig();
    if(c&&c.endpoint&&c.model)return c;
   }
  }catch(_){}
  try{
   const raw=JSON.parse(localStorage.getItem('mb_ai_search_cfg_v1')||'null');
   if(raw&&typeof raw.endpoint==='string'&&raw.endpoint.trim()&&typeof raw.model==='string'&&raw.model.trim()){
    return {endpoint:raw.endpoint.trim(),model:raw.model.trim(),key:String(raw.key||'').trim()};
   }
  }catch(_){}
  return null;
 }

 function shortModelName(model){
  const m=String(model||'').trim();
  if(!m)return '';
  if(/deepseek-v4\.1-flash/i.test(m))return 'DeepSeek V4.1';
  if(/deepseek-v4-flash/i.test(m))return 'DeepSeek V4';
  if(/deepseek-v3\.2/i.test(m))return 'DeepSeek V3.2';
  if(/deepseek-v4-pro-0813/i.test(m))return 'DeepSeek Pro·0813';
  if(/deepseek-v4-pro/i.test(m))return 'DeepSeek Pro';
  if(/deepseek-r1/i.test(m))return 'DeepSeek R1';
  if(/deepseek-chat/i.test(m))return 'DeepSeek V3';
  if(/claude-haiku-5\.5/i.test(m))return 'Haiku 5.5';
  if(/claude-sonnet-5\.6/i.test(m))return 'Sonnet 5.6';
  if(/qwen3\.8-flash/i.test(m))return 'Qwen 3.8';
  if(/mistral-small-2603/i.test(m))return 'Mistral S4';
  if(/gemini-3\.8-flash/i.test(m))return 'Gemini 3.8';
  if(/gemini-3\.1-flash-lite/i.test(m))return 'Gemini 3.1L';
  if(/dolphin-mistral-24b/i.test(m))return 'Venice 24B';
  const tail=m.includes('/')?m.split('/').pop():m;
  return tail.length>16?tail.slice(0,15)+'…':tail;
 }

 function estTokens(txt){
  const s=String(txt||'').trim();
  if(!s)return 0;
  try{if(typeof window!=='undefined'&&typeof window.estimateT5Tokens==='function')return window.estimateT5Tokens(s);}catch(_){}
  return Math.ceil(s.split(/[\s_,]+/).filter(Boolean).length*1.35);
 }

 /* Phase 1 & 2: OpenRouter Models API metadata cache & adaptive reasoning/JSON/cache profiles */
 const orModelMetaCache=new Map();
 let lastTurnCacheStats=null;
 const REFUSAL_FALLBACK_MODEL='cognitivecomputations/dolphin-mistral-24b-venice-edition';
 const OPEN_WEIGHT_IGNORE_PROVIDERS=['SiliconFlow','StreamLake'];

 function inferStaticModelProfile(modelId){
  const m=String(modelId||'').toLowerCase().trim();
  const isClaude=/^anthropic\/claude/i.test(m);
  const isQwen=/^qwen\//i.test(m);
  const isDateSnap=/-\d{2}-\d{2}$/.test(m);
  const isDeepSeek=/^deepseek\//i.test(m);
  const isGemini38=/gemini-3\.8-flash/i.test(m);
  const isGlm53=/glm-5\.3-flash/i.test(m);
  const isMistralS4=/mistral-small-2603/i.test(m);
  const isGemini=/^google\/gemini/i.test(m);
  const isVenice=/dolphin-mistral-24b/i.test(m);
  const supportsReasoning=!isVenice&&(isDeepSeek||isClaude||isQwen||isGemini||isGlm53||isMistralS4||/reasoning|r1|thinking/i.test(m));
  const reasoningMandatory=isGemini38||isGlm53||/deepseek-r1/i.test(m);
  const supportsStrictSchema=(isClaude||isGemini||isMistralS4)&&!isDeepSeek&&!isQwen&&!isVenice;
  const supportsJsonObject=!isVenice;
  const explicitCacheControl=(isClaude||isQwen||isGemini)&&!isDateSnap;
  const isOpenWeight=isDeepSeek||isGlm53;
  const supportsVision=!isDeepSeek&&!isVenice&&(isClaude||isGemini||isMistralS4||isQwen||/vision|vl|gpt-4o|gpt-5|pixtral|llava|omni/i.test(m));
  return {supportsReasoning,reasoningMandatory,supportsStrictSchema,supportsJsonObject,explicitCacheControl,isOpenWeight,supportsVision,fetched:false};
 }

 async function getOpenRouterModelProfile(cfg,signal=null){
  const m=String(cfg?.model||'').trim();
  const base=inferStaticModelProfile(m);
  if(!m||!/openrouter\.ai/i.test(String(cfg?.endpoint||''))||!m.includes('/'))return base;
  if(orModelMetaCache.has(m))return orModelMetaCache.get(m);
  orModelMetaCache.set(m,base);
  try{
   const [author,slug]=m.split('/',2);
   if(!author||!slug)return base;
   const ac=new AbortController();
   const to=setTimeout(()=>ac.abort(),3500);
   const onAb=()=>ac.abort();
   if(signal?.aborted)ac.abort();else signal?.addEventListener('abort',onAb,{once:true});
   try{
    const headers={Accept:'application/json'};
    if(cfg.key)headers.Authorization='Bearer '+cfg.key;
    const res=await fetch('https://openrouter.ai/api/v1/model/'+encodeURIComponent(author)+'/'+encodeURIComponent(slug),{
     method:'GET',headers,signal:ac.signal,credentials:'omit',referrerPolicy:'no-referrer'
    });
    if(res.ok){
     const j=await res.json();
     const d=j?.data||j||{};
     const params=Array.isArray(d.supported_parameters)?d.supported_parameters.map(x=>String(x).toLowerCase()):[];
     const hasParams=params.length>0;
     const merged={
      ...base,
      supportsReasoning:hasParams?(params.includes('reasoning')||params.includes('include_reasoning')):base.supportsReasoning,
      reasoningMandatory:d?.reasoning?.mandatory===true||base.reasoningMandatory,
      supportsStrictSchema:hasParams?(base.supportsStrictSchema&&params.includes('structured_outputs')):base.supportsStrictSchema,
      supportsJsonObject:hasParams?(params.includes('response_format')||base.supportsJsonObject):base.supportsJsonObject,
      supportsVision:Array.isArray(d?.architecture?.input_modalities)?d.architecture.input_modalities.map(x=>String(x).toLowerCase()).includes('image'):base.supportsVision,
      fetched:true
     };
     orModelMetaCache.set(m,merged);
     return merged;
    }
   }finally{clearTimeout(to);signal?.removeEventListener('abort',onAb);}
  }catch(_){}
  return base;
 }

 /* Unified OpenRouter / OpenAI-compatible chat helper (Phase 1+2+3 hardened) */
 async function callOpenRouterChat(cfg,{system,user,images=null,precision=false,temperature=0.25,maxTokens=2000,timeoutMs=28000,signal=null,skipCreditRefresh=false,jsonMode='',jsonSchema=null,responseCache=false,sessionId='',returnMeta=false}={}){
  if(!cfg||!cfg.endpoint||!cfg.model){
   throw new Error('AI 연결이 설정되지 않았어요. 상단 모델 칩을 눌러 OpenRouter 키를 입력해 주세요.');
  }
  const abort=new AbortController();
  const onAbort=()=>abort.abort();
  if(signal?.aborted)onAbort();else signal?.addEventListener('abort',onAbort,{once:true});
  let timedOut=false;
  const effTimeout=precision?Math.max(timeoutMs,45000):timeoutMs;
  const timer=setTimeout(()=>{timedOut=true;abort.abort();},effTimeout);
  const isOR=/openrouter\.ai/i.test(cfg.endpoint);
  const profile=isOR?await getOpenRouterModelProfile(cfg,abort.signal):inferStaticModelProfile(cfg.model);
  if(Array.isArray(images)&&images.length&&profile.supportsVision===false){
   clearTimeout(timer);
   signal?.removeEventListener('abort',onAbort);
   throw new Error('현재 선택한 모델('+cfg.model+')은 이미지(비전) 입력을 지원하지 않아요. Gemini·Claude·Mistral 등 비전 지원 모델로 바꾸거나 이미지 첨부를 해제해 주세요.');
  }
  const headers={'Content-Type':'application/json'};
  if(cfg.key)headers.Authorization='Bearer '+cfg.key;
  if(isOR){
   headers['X-Title']='NAI Builder';
   if(!store.sessionId)store.sessionId=makeSessionUuid();
   const sid=String(sessionId||store?.sessionId||'').trim().slice(0,200);
   if(sid)headers['x-session-id']=sid;
   if(responseCache)headers['X-OpenRouter-Cache']='true';
  }

  const sysText=String(system||'');
  const sysContent=(isOR&&profile.explicitCacheControl&&sysText.length>=400)
   ?[{type:'text',text:sysText,cache_control:{type:'ephemeral'}}]
   :sysText;

  const postOnce=async(extra)=>{
   const lim=extra.maxTokens||maxTokens;
   const bodyObj={
    model:cfg.model,
    stream:false,
    temperature,
    messages:[{role:'system',content:sysContent},{role:'user',content:(Array.isArray(images)&&images.length)?[{type:'text',text:String(user||'')},...images.map(u=>({type:'image_url',image_url:{url:u}}))]:String(user||'')}]
   };
   if(isOR){
    bodyObj.max_completion_tokens=lim;
    bodyObj.usage={include:true};
    const sid=String(sessionId||store?.sessionId||'').trim().slice(0,200);
    if(sid)bodyObj.session_id=sid;
   }else{
    bodyObj.max_tokens=lim;
   }
   if(extra.reasoning)bodyObj.reasoning=extra.reasoning;
   if(isOR&&jsonMode){
    bodyObj.plugins=[{id:'response-healing'}];
    if(extra.useStrict&&jsonSchema){
     bodyObj.response_format={type:'json_schema',json_schema:{name:'nai_plan',strict:true,schema:jsonSchema}};
    }else if(extra.useJsonObj){
     bodyObj.response_format={type:'json_object'};
    }
   }
   if(isOR){
    const prov={};
    if(profile.isOpenWeight)prov.ignore=OPEN_WEIGHT_IGNORE_PROVIDERS;
    if(extra.useStrict&&jsonSchema)prov.require_parameters=true;
    if(Object.keys(prov).length)bodyObj.provider=prov;
   }
   try{
    return await fetch(cfg.endpoint,{
     method:'POST',headers,signal:abort.signal,credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',body:JSON.stringify(bodyObj)
    });
   }catch(_){
    if(timedOut)throw new Error('AI 응답 시간 초과 ('+Math.round(timeoutMs/1000)+'초). 다시 시도하거나 다른 모델을 선택해 주세요.');
    if(signal?.aborted)throw new Error('요청을 취소했어요.');
    throw new Error('AI 서버에 연결하지 못했어요. 네트워크 또는 엔드포인트 주소를 확인해 주세요.');
   }
  };
  const readErrDetail=async(r)=>{
   let d='';
   try{
    const t=await r.text();
    try{const j=JSON.parse(t);d=String(j?.error?.message||j?.message||'').trim();}
    catch(_){d=t.trim();}
   }catch(_){}
   return d.length>140?d.slice(0,139)+'…':d;
  };
  const prevUsedSnap=isOR?Number(window.rdGetOpenRouterCredits?.()?.info?.used):NaN;
  const initReasoning=(!isOR||!profile.supportsReasoning)
   ?null
   :(precision?{effort:'medium'}:(profile.reasoningMandatory?{effort:'low'}:{enabled:false}));
  const initMaxTok=(isOR&&(profile.reasoningMandatory||(precision&&profile.supportsReasoning)))?Math.max(4096,maxTokens):maxTokens;
  const initStrict=Boolean(isOR&&jsonMode&&jsonMode!=='unified'&&jsonSchema&&profile.supportsStrictSchema);
  const initJsonObj=Boolean(isOR&&jsonMode&&!initStrict&&profile.supportsJsonObject);

  try{
   let res=await postOnce({maxTokens:initMaxTok,reasoning:initReasoning,useStrict:initStrict,useJsonObj:initJsonObj});
   let detail='';
   if(!res.ok){
    detail=await readErrDetail(res);
    if(isOR&&res.status===400){
     const isReasoningErr=/reasoning|mandatory|effort|unsupported/i.test(detail);
     const isSchemaErr=/response_format|json_schema|structured|require_parameters|plugins/i.test(detail);
     if(isReasoningErr||isSchemaErr){
      const nextR=isReasoningErr?(profile.supportsReasoning?{effort:'low'}:null):initReasoning;
      const nextMax=isReasoningErr?Math.max(4096,maxTokens):initMaxTok;
      const nextUseJsonObj=isSchemaErr?(initStrict?Boolean(profile.supportsJsonObject):false):Boolean(profile.supportsJsonObject);
      res=await postOnce({maxTokens:nextMax,reasoning:nextR,useStrict:false,useJsonObj:nextUseJsonObj});
      if(res.ok&&cfg.model){
       const learned={...profile};
       if(isSchemaErr)learned.supportsStrictSchema=false;
       if(isReasoningErr){
        if(profile.supportsReasoning)learned.reasoningMandatory=true;
        else learned.supportsReasoning=false;
       }
       orModelMetaCache.set(cfg.model,learned);
      }
      detail=res.ok?'':await readErrDetail(res);
     }
    }
   }
   if(!res.ok){
    if(res.status===401||res.status===403)throw new Error('API 키 인증 실패 ('+res.status+'). 설정에서 OpenRouter 키를 확인해 주세요.');
    if(res.status===402)throw new Error('OpenRouter 크레딧 잔액이 부족해요 (402). 잔액을 확인해 주세요.');
    if(res.status===429)throw new Error('요청 한도를 초과했거나 트래픽이 몰렸어요 (429). 잠시 후 다시 시도하거나 다른 모델로 바꿔보세요.');
    throw new Error('AI 서버 오류 ('+res.status+')'+(detail?': '+detail:''));
   }
   let data=await res.json();
   let choice=data?.choices?.[0];
   let rawContent=choice?.message?.content;
   const finishR=String(choice?.finish_reason||choice?.native_finish_reason||'');
   if((typeof rawContent!=='string'||!rawContent.trim())&&isOR&&(finishR==='length'||Boolean(choice?.message?.reasoning||choice?.message?.reasoning_content))){
    const retryRes=await postOnce({maxTokens:Math.max(4096,maxTokens),reasoning:profile.supportsReasoning?{effort:'low'}:null,useStrict:false,useJsonObj:profile.supportsJsonObject});
    if(retryRes.ok){
     data=await retryRes.json();
     choice=data?.choices?.[0];
     rawContent=choice?.message?.content;
    }
   }
   const finalFinish=String(choice?.finish_reason||choice?.native_finish_reason||'');
   const refusalMsg=String(choice?.message?.refusal||'').trim();
   if(isOR){
    const directCost=(data?.usage?.cost!==undefined&&data?.usage?.cost!==null)?Number(data.usage.cost):NaN;
    const hasDirect=Number.isFinite(directCost)&&directCost>=0;
    if(hasDirect)lastTurnCost=directCost;
    const pTok=Number(data?.usage?.prompt_tokens)||0;
    const cTok=Number(data?.usage?.completion_tokens)||0;
    const cachedTok=Number(data?.usage?.prompt_tokens_details?.cached_tokens??data?.usage?.cache_read_input_tokens)||0;
    const writeTok=Number(data?.usage?.prompt_tokens_details?.cache_write_tokens??data?.usage?.cache_creation_input_tokens)||0;
    if(pTok>0||cachedTok>0){
     lastTurnCacheStats={promptTokens:pTok,completionTokens:cTok,cachedTokens:cachedTok,cacheWriteTokens:writeTok,cacheHitRatio:pTok>0?Number((cachedTok/pTok).toFixed(3)):0,model:String(data?.model||cfg.model||'')};
    }
    if(!skipCreditRefresh){
     Promise.resolve(window.rdRefreshOpenRouterCredits?.(!hasDirect)).then(info=>{
      let changed=false;
      if(!hasDirect&&Number.isFinite(prevUsedSnap)&&Number.isFinite(info?.used)){
       const diff=info.used-prevUsedSnap;
       if(diff>0){lastTurnCost=diff;changed=true;}
      }
      const logs=Array.isArray(store.chatLog)?store.chatLog:[];
      const latest=logs.length?logs[logs.length-1]:null;
      if(latest&&latest.mode!=='info'){
       const meta=buildBubbleCreditMeta(lastTurnCost,info?.remaining);
       if(meta&&latest.creditMeta!==meta){latest.creditMeta=meta;saveStore();changed=true;}
      }
      if(changed&&isAssistDockOpen())paintAssistDock();
     }).catch(()=>{});
    }
   }
   if(typeof rawContent!=='string'||!rawContent.trim()){
    if(returnMeta&&(finalFinish==='content_filter'||refusalMsg)){
     return {text:'',finishReason:finalFinish,refusal:refusalMsg,model:String(data?.model||cfg.model||''),usage:data?.usage||null};
    }
    const hasReasoning=Boolean(choice?.message?.reasoning||choice?.message?.reasoning_content);
    if(finalFinish==='content_filter'||refusalMsg)throw new Error('선택한 모델의 안전 필터에 걸렸어요. 다른 모델로 바꿔보세요.');
    if(hasReasoning)throw new Error('추론 모델이 생각만 하고 본문을 비웠어요. DeepSeek V4.1 Flash 모델을 선택해 보세요.');
    throw new Error('AI가 빈 응답을 보냈어요'+(finalFinish?' ('+finalFinish+')':'')+'. 다시 시도해 보세요.');
   }
   const cleaned=rawContent.replace(/<think>[\s\S]*?<\/think>/gi,'').replace(/^```(?:json|text|english|markdown)?\s*|\s*```$/gi,'').trim();
   if(returnMeta){
    return {text:cleaned,finishReason:finalFinish,refusal:refusalMsg,model:String(data?.model||cfg.model||''),usage:data?.usage||null};
   }
   return cleaned;
  }finally{
   clearTimeout(timer);
   signal?.removeEventListener('abort',onAbort);
  }
 }

 function parseJsonLoose(cleaned){
  try{return JSON.parse(cleaned);}catch(_){
   const m=String(cleaned||'').match(/\{[\s\S]*\}/);
   if(!m)return null;
   try{return JSON.parse(m[0]);}catch(__){return null;}
  }
 }

 function selectPriorityTags(list,limit,getWeight){
  const arr=Array.isArray(list)?list:[];
  if(arr.length<=limit)return {kept:arr,omitted:0};
  const weighted=[],recent=[];
  arr.forEach((item,idx)=>{
   const w=Number(getWeight(item));
   if(Number.isFinite(w)&&Math.abs(w-1)>=0.01)weighted.push({item,idx});
   else recent.push({item,idx});
  });
  const takeWeighted=weighted.slice(0,Math.floor(limit*0.5));
  const rem=limit-takeWeighted.length;
  const takeRecent=recent.slice(-rem);
  const merged=[...takeWeighted,...takeRecent].sort((a,b)=>a.idx-b.idx).map(x=>x.item);
  return {kept:merged,omitted:arr.length-merged.length};
 }

 function hasRenderedStageImg(){
  const im=document.getElementById('rd-nai-img');
  return Boolean(im&&!im.hidden&&String(im.getAttribute('src')||'').trim());
 }

 function getActiveEngineModel(){
  try{
   const o=window.rdNai?.getOpts?.()||{};
   const id=String(o.model||'nai-diffusion-5-full').trim()||'nai-diffusion-5-full';
   const isV45=/4[-.]5/i.test(id);
   return {
    id,
    family:isV45?'v4.5':'v5',
    curated:/curated/i.test(id),
    mediumEffort:Boolean(o.mediumEffort||o.effort==='medium'),
    t5Limit:isV45?512:1024
   };
  }catch(_){
   return {id:'nai-diffusion-5-full',family:'v5',curated:false,mediumEffort:false,t5Limit:1024};
  }
 }

 function buildSlimStudioContext(studio,ctxOpts={}){
  const rawMain=Array.isArray(studio.mainTags)?studio.mainTags:[];
  const mainSel=selectPriorityTags(rawMain,40,x=>x?.weight);
  const rawChars=Array.isArray(studio.chars)?studio.chars:[];
  let charTagAlert=false;
  let omittedCharTags=0;
  const charsOut=rawChars.map(c=>{
   const tArr=Array.isArray(c.targetTags)?c.targetTags:[];
   if(tArr.length>=12)charTagAlert=true;
   const cSel=selectPriorityTags(tArr,16,t=>t?.weight);
   omittedCharTags+=cSel.omitted;
   const obj={
    slot:c.slot,
    role:c.role,
    label:c.label,
    identity:String(c.charIdentity||'').slice(0,220),
    base:(c.baseTags||[]).slice(0,12),
    tags:cSel.kept.map(t=>{
     const r=String(t.role||'').replace(/#$/,'');
     const core=r?(r+'#'+t.tag):t.tag;
     return t.weight&&Math.abs(t.weight-1)>=0.01?(Number(t.weight).toFixed(2)+'::'+core+'::'):core;
    }),
    uc:(c.ucTags||[]).slice(0,12)
   };
   if(cSel.omitted>0)obj.omittedTagsCount=cSel.omitted;
   return obj;
  });
  const highWeightCount=rawMain.filter(x=>Number(x?.weight)>=1.5).length;
  const matureBaseEnabled=(()=>{try{return localStorage.getItem('mb_nsfw_base_v1')!=='0';}catch(_){return true;}})();
  const isDotMode=Boolean(studio?.style?.dotMode);
  const out={
   hasImage:Boolean(studio.hasImage||hasRenderedStageImg()),
   matureBaseEnabled,
   engineModel:studio.engineModel||getActiveEngineModel(),
   proseEnabled:Boolean(store.enabled&&!isDotMode),
   currentProse:(store.enabled&&!isDotMode&&!ctxOpts?.omitCurrentProse)?trimProseSentenceBoundary(store.customText||'',2000):'',
   style:studio.style||{name:'',dotMode:false},
   mainTags:mainSel.kept.map(x=>x.weight&&Math.abs(x.weight-1)>=0.01?(Number(x.weight).toFixed(2)+'::'+x.tag+'::'):x.tag),
   ucCommon:(studio.ucCommon||[]).slice(0,24),
   coords:(studio.coords||[]).map(c=>{const o={slot:c.slot,cell:c.cell};if(Number.isFinite(Number(c.x))&&Number.isFinite(Number(c.y))){o.x=Number(Number(c.x).toFixed(2));o.y=Number(Number(c.y).toFixed(2));}if(c.manual)o.manual=true;return o;}),
   chars:charsOut
  };
  if((studio.coords||[]).some(c=>c&&c.manual))out.manualCoordsLocked=true;
  if(rawMain.length>=25||charTagAlert)out.tagBudgetAlert=true;
  if(highWeightCount>=4)out.highWeightAlert=true;
  if(mainSel.omitted>0||omittedCharTags>0)out.omittedTagsCount=mainSel.omitted+omittedCharTags;
  if(Array.isArray(studio.activeRefs)&&studio.activeRefs.length){
   out.activeRefs=studio.activeRefs.map(r=>({type:r.type,label:r.label,strength:r.strength}));
  }
  return out;
 }

 function classifyRequestIntents(text,isDraftLike,hasNamedChar=false){
  const t=String(text||'').trim();
  const clothRe=/옷|의상|복장|치마|셔츠|교복|드레스|란제리|속옷|스타킹|전라|탈의|벗|입혀|입고|입은|입히|갈아입|수영복|비키니|바니|메이드|기모노|유카타|파자마|잠옷|모자|안경|리본|cloth|outfit|dress|shirt|skirt|nude|undress|swimsuit|bikini|maid|hat|glasses/i;
  const wantsTextRender=/텍스트|글자|문구|대사|간판|말풍선|타이포|Text:|"[^"]{1,40}"/i.test(t);
  let speechActHint='DIRECTIVE';
  const hasExplicitEditVerb=/(?:바꿔|넣어|추가해|지워|빼줘|올려|낮춰|수정해|고쳐|적용해|만들어|그려)/i.test(t);
  const isConfirmOrInspect=/(?:유지\s*(?:확인|되어|되고|중)|되어\s*있어|돼\s*있어|들어가\s*있어|적용\s*되어|적용돼|맞아\??$|맞나요\??$|맞는지|확인해\s*줘|확인\s*좀|보여\s*줘|전체\s*프롬|현재\s*(?:프롬|태그|상태)|뭐가\s*들어|어떻게\s*(?:되어|돼))/i.test(t);
  if((/(?:뭐야|뭔가요|무슨\s*뜻|차이|왜\s|어떻게\s*쓰|설명해|알려줘|추천해\s*볼래|아이디어\s*줘|뭐가\s*좋아)\??$/i.test(t)||isConfirmOrInspect)&&!hasExplicitEditVerb){
   speechActHint='QUESTION';
  }else if(/(?:나을까|어떨까|어울릴까|괜찮을까|할까|좋을까|볼까|어때|어때요|바꾸면\s*어|넣으면\s*어|될까)\??$/i.test(t)&&!/(?:해줘|바꿔줘|넣어줘|적용해|추가해|지워줘|빼줘)/i.test(t)){
   speechActHint='AMBIGUOUS_PROPOSE';
  }
  if(isDraftLike){
   return {
    allowEnvLight:true,
    allowCandle:/촛불|양초|candle|모닥불|벽난로/i.test(t),
    allowCloth:!hasNamedChar||clothRe.test(t),
    speechActHint,
    wantsTextRender
   };
  }
  return {
   allowEnvLight:/조명|빛|노을|촛불|어두|밝|역광|네온|달빛|햇빛|형광|그림자|색감|차갑|따뜻|푸른|노란|배경|장소|실내|야외|침실|침대|침구|이불|소파|욕조|욕실|화장실|부엌|주방|책상|의자|바닥|벽|창문|창밖|커튼|거실|교실|거리|하늘|옥상|계단|차안|자동차|엘리베이터|비\s*오|빗물|눈\s*오|안개|분위기|light|candle|sunset|bg|background|night|dark|bright|room|bed|bedsheet|sofa|couch|bathtub|bath|bathroom|kitchen|desk|chair|floor|wall|window|curtain|rooftop|stairs|car|outdoor|indoor|cool|warm|mood/i.test(t),
   allowCandle:/촛불|양초|candle|벽난로/i.test(t),
   allowCloth:clothRe.test(t),
   speechActHint,
   wantsTextRender
  };
 }

 /* Phase 1: Lightweight prose regex guard (1st line of defense for Prose-Tag Desync) */
 function hasProseGuardViolation(en,intents){
  const s=String(en||'');
  if(!s)return false;
  if(intents?.allowCandle===false&&/\b(?:candlelight|candlelit)\b/i.test(s))return true;
  if(intents?.wantsTextRender===false&&/\bText\s*:/i.test(s))return true;
  return false;
 }
 const STANDALONE_NON_INTERACTION_RE=/^(?:blush|blushing|blushed|crying|tears|tearing up|despair|empty eyes|parted lips|open mouth|closed eyes|wide-eyed|smiling|smile|sweat|sweating|sweaty|heavy breathing|panting|trembling|shaking|flushed|shiny skin|wet|wet skin|stomach|after sex|after ejaculation|looking at viewer|looking back|looking away|looking to the side|looking down|looking up|eye contact|head tilt|peace sign|v|wink|pout|grin|smirk|ahegao|half-closed eyes|drooling|saliva|tongue out|biting own lip|embarrassed|flustered|nervous|shy|surprised|angry|sad|happy|frown|standing|sitting|kneeling|lying|on back|on stomach|on bed|spread legs|all fours|from behind|from side|from above|from below|leaning forward|bent over|squatting|crouching|close-up|extreme close-up|upper body|lower body|full body|portrait|cowboy shot|wide shot|medium shot|tight framing|dutch angle|foreshortening|pov|first-person view|depth of field|blurry foreground|blurry background|cropped|cropped torso|cropped arms|cropped legs|male focus|female focus|solo focus|face focus|breast focus|ass focus|hip focus|foot focus|faceless|faceless male|faceless female|muscular|muscular male|toned|broad shoulders|veins|tall male|large male|dark-skinned male|bald|short hair|long hair|naked|nude|topless|bottomless|completely nude|undressing|clothed|thick thighs|wide hips|large breasts|huge breasts|small breasts|penis|erection|pussy|vagina|ass|buttocks|thighs|legs|arms|hands|back|chest|abs|navel)$/i;
 function trimProseSentenceBoundary(raw,maxLen){
  const s=String(raw||'').replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
  if(!s||s.length<=maxLen)return s;
  const slice=s.slice(0,maxLen);
  const lastDot=Math.max(slice.lastIndexOf('. '),slice.lastIndexOf('! '),slice.lastIndexOf('? '),slice.lastIndexOf('.'),slice.lastIndexOf('!'),slice.lastIndexOf('?'));
  if(lastDot>=Math.floor(maxLen*0.55))return slice.slice(0,lastDot+1).trim();
  const lastSpace=slice.lastIndexOf(' ');
  return (lastSpace>0?slice.slice(0,lastSpace):slice).trim();
 }
 const META_COUNT_TAG_RE=/^(?:[1-9]\d*\s*girls?|multiple\s+girls|[1-9]\d*\s*boys?|multiple\s+boys|solo|masterpiece|best\s+quality|amazing\s+quality|very\s+aesthetic|absurdres|highres|newest|score_\d+(?:_up)?)$/i;

 /* Phase 3: Mutually exclusive slot groups for deterministic auto-replacement (prevents Ghost Tags) */
 const EXCLUSIVE_SLOT_GROUPS=[
  {slot:'pose_body',tags:['standing','sitting','lying','kneeling','all fours','seiza','wariza','squatting','on back','on stomach','on side']},
  {slot:'time_of_day',tags:['day','daylight','morning','noon','sunset','golden hour','dusk','twilight','night','midnight']},
  {slot:'setting',tags:['indoors','outdoors']},
  {slot:'framing',tags:['extreme close-up','close-up','portrait','upper body','cowboy shot','full body','wide shot','very wide shot']},
  {slot:'gaze',tags:['looking at viewer','looking away','looking to the side','looking down','looking up','looking back','looking at another']},
  {slot:'eyes',tags:['open eyes','closed eyes','one eye closed']},
  {slot:'weather',tags:['sunny','clear sky','rain','raining','snow','snowing','storm']}
 ];
 const COLOR_TAG_RE=/\b(?:red|blue|green|yellow|purple|pink|orange|cyan|teal|magenta|gold|golden|silver|white|black|grey|gray|brown|blonde|monochrome|sepia|pastel|vibrant|colorful|warm\s+theme|cool\s+theme)\b/i;
 const FACE_EYE_WT_RE=/\b(?:eye|eyes|pupil|pupils|mascara|eyelash|eyelashes|blush|mouth|lips|lip|face|iris|sclera|tear|tears)\b/i;
 const ARTIST_STYLE_WT_RE=/(?:^artist:|style$|year\s+\d{4})/i;
 const LOW_ANGLE_TAGS=new Set(['from below','low-angle shot','low angle',"worm's-eye view"]);
 const TIGHT_CROP_TAGS=new Set(['close-up','extreme close-up','portrait','upper body']);
 const LOWER_BODY_PRUNE_RE=/\b(?:shoes|boots|sneakers|heels|high heels|loafers|sandals|slippers|footwear|pants|jeans|shorts|skirt|miniskirt|pleated skirt|thighhighs|kneehighs|socks|barefoot|standing on one leg)\b/i;
 const FRONT_FACE_PRUNE_RE=/^(?:looking at viewer|eye contact|front view|straight-on|smile|smiling|open mouth|parted lips|blush|blushing|grin|smirk|wink|pout|tongue out|ahegao|.+ eyes)$/i;

 function shortChipLabel(ko,tag){
  const k=String(ko||'').trim();
  const t=String(tag||'').trim();
  if(!k)return t;
  if(k.length>16||/(?:임|함|됨|이다|한다|하는|표현|상태임|모습임)$/.test(k))return t||k.slice(0,16);
  return k;
 }

 function stripWeightWrapper(s){
  let t=String(s||'').trim().replace(/^(?:source|target|mutual)#/i,'').trim();
  const m=t.match(/^[+-]?\d+(?:\.\d+)?::([\s\S]+?)(?:,\s*)?::$/);
  if(m)t=m[1].trim();
  return t.replace(/^(?:source|target|mutual)#/i,'').trim();
 }

 const CONFLICT_PAIRS=[
  {label:'실내 ↔ 야외',a:['indoors','bedroom','classroom','living room','kitchen','bathroom','office','hallway','library','cafe','hotel room','interior'],b:['outdoors','street','beach','park','forest','city','rooftop','garden','mountain','ocean','river','alley']},
  {label:'낮 ↔ 밤',a:['day','daylight','morning','noon','sunny','blue sky','sunlight'],b:['night','midnight','night sky','starry sky','moonlight','full moon']},
  {label:'서기 ↔ 앉기/눕기',a:['standing','standing on one leg','standing split'],b:['sitting','seiza','wariza','indian style','kneeling','all fours','lying','on back','on stomach','on side','supine','prone']},
  {label:'앉기 ↔ 눕기',a:['sitting','seiza','wariza','indian style','squatting'],b:['lying','on back','on stomach','on side','supine','prone','sprawled']},
  {label:'눈 뜸 ↔ 눈 감음',a:['open eyes','wide-eyed','wide eyed'],b:['closed eyes','one eye closed','sleeping']},
  {label:'입 다뭄 ↔ 입 벌림',a:['closed mouth'],b:['open mouth','parted lips','tongue out','ahegao','wide open mouth']},
  {label:'정면 시선 ↔ 시선 회피',a:['looking at viewer','eye contact'],b:['looking away','looking to the side','looking down','looking up','looking back','looking at another','averting eyes']},
  {label:'정면 ↔ 후면',a:['straight-on','from front','front view'],b:['from behind','back','dorsal']},
  {label:'위에서 ↔ 아래에서',a:['from above','high angle','overhead',"bird's-eye view",'top-down'],b:['from below','low angle',"worm's-eye view",'upskirt']},
  {label:'클로즈업 ↔ 전신',a:['close-up','extreme close-up'],b:['full body','wide shot','very wide shot']},
  {label:'착의 ↔ 전라',a:['clothed','school uniform','serafuku','dress','suit','jacket','coat','sweater','hoodie','jeans','skirt','shirt'],b:['nude','completely nude','naked']},
  {label:'단발 ↔ 장발',a:['short hair','very short hair','pixie cut','bob cut'],b:['very long hair','absurdly long hair','long hair']},
  {label:'웃음 ↔ 울음/화남',a:['smile','smiling','happy','grin','laughing','open smile','soft smile'],b:['crying','tears','sad','angry','frown','glaring','scowl']},
  {label:'솔로 ↔ 다인원',a:['solo','solo focus'],b:['multiple girls','multiple boys','crowd','group','couple','2girls','3girls']},
  {label:'단색 배경 ↔ 상세 배경',a:['simple background','white background','black background','grey background','transparent background','gradient background'],b:['detailed background','scenery','landscape','cityscape','bedroom','classroom','forest','beach','street','park']},
  {label:'맑음 ↔ 비/눈',a:['sunny','clear sky','blue sky','sunlight'],b:['rain','raining','rainy','snow','snowing','snowy','storm','thunderstorm']}
 ];

 function detectPromptConflicts(studioState,newlyAddedTags=[],charPatches=[]){
  const normK=s=>stripWeightWrapper(s).toLowerCase().replace(/_/g,' ').trim();
  const mainActive=(Array.isArray(studioState?.mainTags)?studioState.mainTags:[])
   .map((x,idx)=>({tag:String(x?.tag||'').trim(),nk:normK(x?.tag||''),idx,slot:null}))
   .filter(x=>x.nk);
  const newMainSet=new Set((Array.isArray(newlyAddedTags)?newlyAddedTags:[]).map(t=>normK(typeof t==='string'?t:t?.tag)).filter(Boolean));
  const newBySlot=new Map();
  for(const cp of (Array.isArray(charPatches)?charPatches:[])){
   const sl=Number(cp?.slot);
   if(!Number.isInteger(sl)||sl<1)continue;
   const s=newBySlot.get(sl)||new Set();
   for(const a of (Array.isArray(cp?.addTags)?cp.addTags:[])){
    const k=normK(typeof a==='string'?a:a?.tag);
    if(k)s.add(k);
   }
   newBySlot.set(sl,s);
  }
  const found=[];
  const dedupeKey=new Set();
  const scanBucket=(items,newSet,slotNum,labelPrefix)=>{
   if(items.length<2||found.length>=6)return;
   for(const pair of CONFLICT_PAIRS){
    if(found.length>=6)break;
    const setA=new Set(pair.a);
    const setB=new Set(pair.b);
    const hitsA=items.filter(x=>setA.has(x.nk));
    const hitsB=items.filter(x=>setB.has(x.nk));
    if(!hitsA.length||!hitsB.length)continue;
    const aHasNew=hitsA.some(x=>newSet.has(x.nk));
    const bHasNew=hitsB.some(x=>newSet.has(x.nk));
    let oldSide;
    if(aHasNew&&!bHasNew)oldSide=hitsB;
    else if(bHasNew&&!aHasNew)oldSide=hitsA;
    else{
     const maxA=Math.max(...hitsA.map(x=>x.idx));
     const maxB=Math.max(...hitsB.map(x=>x.idx));
     oldSide=maxA>=maxB?hitsB:hitsA;
    }
    const bySlot=new Map();
    for(const h of oldSide){
     const sl=h.slot??slotNum??null;
     if(!bySlot.has(sl))bySlot.set(sl,[]);
     const arr=bySlot.get(sl);
     if(!arr.some(t=>normK(t)===h.nk))arr.push(h.tag);
    }
    for(const [sl,rm] of bySlot.entries()){
     if(!rm.length||found.length>=6)continue;
     const lbl=labelPrefix?(labelPrefix+': '+pair.label):pair.label;
     const dk=(sl??'m')+'|'+pair.label+'|'+rm.map(normK).sort().join(',');
     if(dedupeKey.has(dk))continue;
     dedupeKey.add(dk);
     found.push({label:lbl,removeTags:rm,slot:sl});
    }
   }
  };
  scanBucket(mainActive,newMainSet,null,'');
  const chars=Array.isArray(studioState?.chars)?studioState.chars:[];
  for(const ch of chars){
   const sl=Number(ch?.slot);
   if(!Number.isInteger(sl)||sl<1)continue;
   const slotActive=(Array.isArray(ch?.targetTags)?ch.targetTags:[])
    .map((x,idx)=>({tag:String(x?.tag||'').trim(),nk:normK(x?.tag||''),idx,slot:sl}))
    .filter(x=>x.nk);
   const slotNew=newBySlot.get(sl)||new Set();
   scanBucket(slotActive,slotNew,sl,ch?.label||('캐릭'+sl));
  }
  if(chars.length===1){
   const ch0=chars[0];
   const sl0=Number(ch0?.slot)||1;
   const slot0Active=(Array.isArray(ch0?.targetTags)?ch0.targetTags:[])
    .map((x,idx)=>({tag:String(x?.tag||'').trim(),nk:normK(x?.tag||''),idx:mainActive.length+idx,slot:sl0}))
    .filter(x=>x.nk);
   if(mainActive.length&&slot0Active.length){
    const combinedNew=new Set([...newMainSet,...(newBySlot.get(sl0)||[])]);
    scanBucket([...mainActive,...slot0Active],combinedNew,null,'');
   }
  }
  return found;
 }



 /* Phase 3 (v5.25.2): Danbooru Hierarchical Pruning Matrix, Asymmetric Multi-Char Role Reconciliation & Hybrid Ambiguity UX */
 const HIER_COLOR_PREFIX_RE=/^(?:red|blue|black|white|pink|green|yellow|purple|violet|orange|brown|grey|gray|silver|gold|beige|navy|crimson|dark|light|pale|pastel|plaid|striped|checkered|denim|leather|silk|lace|knit|sheer|cropped|long|short|oversized|sleeveless|open)\s+/i;
 const HIER_PROTECTED_FRAMING_RE=/\b(?:cowboy shot|upper body|close-up|extreme close-up|full body|dutch angle|from below|from above|from behind|from side|wide shot|portrait|pov|foreshortening|perspective|backlighting|sidelighting|rim lighting|cinematic lighting|dramatic shadows)\b/i;
 const HIER_ATTIRE_SLOTS={
  full_outfit:/\b(?:dress|sundress|wedding dress|evening gown|gown|swimsuit|bikini|one-piece swimsuit|bodysuit|school uniform|serafuku|sailor uniform|maid|kimono|yukata|jumpsuit|leotard|cheongsam|china dress|qipao|overalls|hanbok|robe|tunic)\b/i,
  outerwear:/\b(?:jacket|coat|trench coat|cardigan|blazer|hoodie|cape|cloak|vest|parka|windbreaker|bolero|shrug|haori|poncho|sweater vest|varsity jacket)\b/i,
  topwear:/\b(?:shirt|t-shirt|blouse|sweater|tank top|crop top|camisole|turtleneck|pullover|polo shirt|collared shirt|dress shirt|tube top|halter top|jersey)\b/i,
  bottomwear:/\b(?:skirt|miniskirt|pleated skirt|pencil skirt|pants|jeans|shorts|denim shorts|trousers|slacks|leggings|sweatpants|cargo pants|hotpants)\b/i,
  legwear:/\b(?:stockings|thighhighs|pantyhose|socks|kneehighs|tights|fishnets|ankle socks|loose socks|garter straps)\b/i,
  footwear:/\b(?:shoes|boots|sneakers|high heels|heels|sandals|loafers|mary janes|slippers|pumps|thigh boots|ankle boots)\b/i,
  headwear:/\b(?:hat|cap|beret|beanie|straw hat|witch hat|sun hat|crown|tiara|headband|hairband|helmet|hood|veil|fedora|bonnet)\b/i
 };
 const HIER_TIME_GROUPS={
  day:/\b(?:day|daylight|morning|noon|sunlight|blue sky|bright sunlight)\b/i,
  night:/\b(?:night|midnight|moonlight|starry sky|night sky|full moon)\b/i,
  sunset:/\b(?:sunset|twilight|dusk|sunrise|golden hour|orange sky)\b/i
 };
 const HIER_SETTING_GROUPS={
  indoors:/\b(?:indoors|bedroom|classroom|cafe|kitchen|library|office|living room|bathroom|hallway|hotel room|corridor|dormitory|locker room|hospital room)\b/i,
  outdoors:/\b(?:outdoors|beach|forest|street|park|city|rooftop|mountain|garden|field|alley|sidewalk|bridge|river|lake|meadow|woods|plaza)\b/i
 };

 function classifyHierarchicalSlot(rawTag){
  const clean=stripWeightWrapper(rawTag).toLowerCase().replace(/_/g,' ').trim();
  if(!clean||HIER_PROTECTED_FRAMING_RE.test(clean))return null;
  const bare=clean.replace(HIER_COLOR_PREFIX_RE,'').replace(HIER_COLOR_PREFIX_RE,'').trim();
  for(const [slot,re] of Object.entries(HIER_ATTIRE_SLOTS)){
   if(re.test(bare))return {domain:'attire',slot};
  }
  for(const [grp,re] of Object.entries(HIER_TIME_GROUPS)){
   if(re.test(clean))return {domain:'time',slot:grp};
  }
  for(const [grp,re] of Object.entries(HIER_SETTING_GROUPS)){
   if(re.test(clean))return {domain:'setting',slot:grp};
  }
  return null;
 }

 function computeHierarchicalPruneTargets(addedTags,existingTags){
  const norm=s=>stripWeightWrapper(s).toLowerCase().replace(/_/g,' ').trim();
  const addedList=(Array.isArray(addedTags)?addedTags:[]).map(x=>typeof x==='string'?x:x?.tag).filter(Boolean);
  const existingList=(Array.isArray(existingTags)?existingTags:[]).map(x=>typeof x==='string'?{tag:x}:x).filter(x=>x&&x.tag);
  const addedSet=new Set(addedList.map(norm));
  const addedMeta=addedList.map(t=>({raw:t,nk:norm(t),cls:classifyHierarchicalSlot(t)})).filter(x=>x.cls);
  const toPrune=[];
  const seen=new Set();
  for(const ex of existingList){
   const enk=norm(ex.tag);
   if(!enk||addedSet.has(enk)||seen.has(enk)||HIER_PROTECTED_FRAMING_RE.test(enk))continue;
   const exCls=classifyHierarchicalSlot(enk);
   if(!exCls)continue;
   let conflict=false;
   for(const a of addedMeta){
    if(a.cls.domain!==exCls.domain)continue;
    if(a.cls.domain==='attire'){
     if(a.cls.slot==='full_outfit'&&(exCls.slot==='full_outfit'||exCls.slot==='topwear'||exCls.slot==='bottomwear'))conflict=true;
     else if(a.cls.slot===exCls.slot)conflict=true;
    }else if(a.cls.domain==='time'&&a.cls.slot!==exCls.slot){
     conflict=true;
    }else if(a.cls.domain==='setting'&&a.cls.slot!==exCls.slot){
     conflict=true;
    }
    if(conflict)break;
   }
   if(conflict){seen.add(enk);toPrune.push(ex);}
  }
  return toPrune;
 }

 /* v5.25.4: NAI V5 & codex roleMap require identical canonical active base verb on source# & target# */
 const PASSIVE_TO_ACTIVE_VERB={
  'being hugged':'hugging',
  'hugged':'hugging',
  'being kissed':'kissing',
  'kissed':'kissing',
  'being carried':'carrying',
  'carried':'carrying',
  'being fed':'feeding',
  'fed':'feeding',
  'being looked at':'looking at another',
  'being grabbed':'grabbing',
  'grabbed':'grabbing',
  'being groped':'groping',
  'groped':'groping',
  'being penetrated':'penetration',
  'penetrated':'penetration',
  'being restrained':'restraining',
  'restrained':'restraining',
  'being licked':'licking',
  'licked':'licking',
  'being bitten':'biting',
  'biting':'biting',
  'being spanked':'spanking',
  'spanked':'spanking',
  'being patted':'patting',
  'patted':'patting'
 };

 function getAsymmetricPartnerTag(baseTag,fromRole){
  const nk=String(baseTag||'').toLowerCase().replace(/_/g,' ').trim();
  return PASSIVE_TO_ACTIVE_VERB[nk]||nk;
 }

 function reconcileMultiCharRoles(charPatches,existingChars,charCount,clearSceneFirst,resolveTagFn){
  const warnings=[];
  const norm=s=>stripWeightWrapper(s).toLowerCase().replace(/_/g,' ').trim();
  const patchBySlot=new Map((charPatches||[]).map(cp=>[cp.slot,cp]));
  const ensureSlotPatch=(sl)=>{
   let cp=patchBySlot.get(sl);
   if(!cp){
    const ch=(existingChars||[])[sl-1];
    cp={slot:sl,label:ch?.label||('슬롯 '+sl),addTags:[],removeTags:[],addUc:[],removeUc:[]};
    charPatches.push(cp);
    patchBySlot.set(sl,cp);
   }
   return cp;
  };
  const slotHasRoleTag=(sl,role,tagNorm)=>{
   const cp=patchBySlot.get(sl);
   if(cp&&cp.addTags.some(t=>t.role===role&&norm(t.tag)===tagNorm))return true;
   if(!clearSceneFirst){
    const ch=(existingChars||[])[sl-1];
    const rmSet=new Set((cp?.removeTags||[]).map(x=>norm(x.tag)));
    if(Array.isArray(ch?.targetTags)&&ch.targetTags.some(t=>String(t?.role||'').replace(/#$/,'').toLowerCase()===role&&norm(t?.tag)===tagNorm&&!rmSet.has(tagNorm)))return true;
   }
   return false;
  };

  if(charCount<2){
   for(const cp of charPatches){
    for(const nt of cp.addTags){if(nt.role)nt.role='';}
   }
   return {warnings,autoPaired:0};
  }

  let autoPaired=0;
  if(charCount===2){
   for(const sl of [1,2]){
    const other=sl===1?2:1;
    const cp=patchBySlot.get(sl);
    if(!cp)continue;
    const mkPartnerEntry=(rawTag,role,fallbackTab)=>{
     const canon=getAsymmetricPartnerTag(rawTag,role);
     const res=typeof resolveTagFn==='function'?resolveTagFn(canon,fallbackTab||'action'):null;
     return {
      tag:res?.valid?res.tag:canon,
      ko:res?.ko||'',
      tab:res?.tab||fallbackTab||'action',
      tabLabel:res?.tabLabel||'',
      role,
      known:Boolean(res?.known),
      on:true,
      autoPaired:true
     };
    };
    for(const nt of cp.addTags.slice()){
     const bk=norm(nt.tag);
     if(!bk||!nt.role)continue;
     const canon=getAsymmetricPartnerTag(bk,nt.role);
     if(canon!==bk){
      const rSelf=typeof resolveTagFn==='function'?resolveTagFn(canon,nt.tab||'action'):null;
      nt.tag=rSelf?.valid?rSelf.tag:canon;
      if(rSelf?.ko)nt.ko=rSelf.ko;
      if(rSelf?.known)nt.known=true;
     }
     if(nt.role==='source'){
      if(!slotHasRoleTag(other,'target',canon)){
       ensureSlotPatch(other).addTags.push(mkPartnerEntry(canon,'target',nt.tab));
       autoPaired++;
      }
     }else if(nt.role==='target'){
      if(!slotHasRoleTag(other,'source',canon)){
       ensureSlotPatch(other).addTags.push(mkPartnerEntry(canon,'source',nt.tab));
       autoPaired++;
      }
     }else if(nt.role==='mutual'){
      if(!slotHasRoleTag(other,'mutual',canon)){
       ensureSlotPatch(other).addTags.push(mkPartnerEntry(canon,'mutual',nt.tab));
       autoPaired++;
      }
     }
    }
   }
   return {warnings,autoPaired};
  }

  /* charCount >= 3: Warn-only for ambiguous/incomplete source#/target# or solo mutual#, NEVER blindly assign target */
  const roleSrc=new Map(),roleTgt=new Map(),roleMut=new Map();
  const addSlot=(m,k,sl)=>{if(!m.has(k))m.set(k,new Set());m.get(k).add(sl);};
  for(let si=1;si<=charCount;si++){
   const ch=(existingChars||[])[si-1];
   const cp=patchBySlot.get(si);
   const rmSet=new Set((cp?.removeTags||[]).map(x=>norm(x.tag)));
   if(!clearSceneFirst&&Array.isArray(ch?.targetTags)){
    for(const et of ch.targetTags){
     const bk=norm(et?.tag),er=String(et?.role||'').replace(/#$/,'').toLowerCase();
     if(!bk||!er||rmSet.has(bk))continue;
     const canon=er==='target'?getAsymmetricPartnerTag(bk,'target'):bk;
     if(er==='source')addSlot(roleSrc,canon,si);
     else if(er==='target')addSlot(roleTgt,canon,si);
     else if(er==='mutual')addSlot(roleMut,bk,si);
    }
   }
   if(cp){
    for(const nt of cp.addTags){
     const bk=norm(nt.tag);
     if(!bk||!nt.role)continue;
     const canon=getAsymmetricPartnerTag(bk,nt.role);
     if(canon!==bk){
      const rSelf=typeof resolveTagFn==='function'?resolveTagFn(canon,nt.tab||'action'):null;
      nt.tag=rSelf?.valid?rSelf.tag:canon;
      if(rSelf?.ko)nt.ko=rSelf.ko;
      if(rSelf?.known)nt.known=true;
     }
     if(nt.role==='source')addSlot(roleSrc,canon,si);
     else if(nt.role==='target')addSlot(roleTgt,canon,si);
     else if(nt.role==='mutual')addSlot(roleMut,canon,si);
    }
   }
  }
  const invalidCanon=new Set();
  for(const canon of new Set([...roleSrc.keys(),...roleTgt.keys()])){
   const sCnt=roleSrc.get(canon)?.size||0;
   const tCnt=roleTgt.get(canon)?.size||0;
   if(sCnt===0||tCnt===0){
    invalidCanon.add(canon);
    warnings.push({code:'MULTI_CHAR_AMBIGUOUS_PAIR',tag:canon,message:`3인 이상 씬에서 "${canon}" 상호작용의 대상 슬롯이 모호해 자동 배정을 생략했어요. 대상 캐릭터를 지정해 주세요.`});
   }
  }
  const invalidMut=new Set();
  for(const [base,slSet] of roleMut.entries()){
   if(slSet.size<2){
    invalidMut.add(base);
    warnings.push({code:'MULTI_CHAR_SOLO_MUTUAL',tag:base,message:`mutual#${base}는 2명 이상 슬롯이 필요해요.`});
   }
  }
  if(invalidCanon.size||invalidMut.size){
   for(const cp of charPatches){
    for(const nt of cp.addTags){
     const bk=norm(nt.tag);
     const canon=nt.role==='target'?getAsymmetricPartnerTag(bk,'target'):bk;
     if((nt.role==='source'||nt.role==='target')&&invalidCanon.has(canon))nt.role='';
     else if(nt.role==='mutual'&&invalidMut.has(bk))nt.role='';
    }
   }
  }
  return {warnings,autoPaired:0};
 }

 const VAGUE_MODIFIER_RE=/(?:분위기\s*(?:있게|좋게|바꿔|살려)|예쁘게|멋지게|느낌\s*(?:있게|좋게|살려)|더\s*좋게|감성적|고퀄|자연스럽게|어울리게|살짝\s*바꿔|좀\s*더\s*(?:낫게|좋게)|vibe|better|nicer|cooler|more\s+aesthetic)/i;
 const CONCRETE_AXIS_RE=/(?:밤|낮|노을|달빛|햇빛|역광|림라이트|조명|실내|실외|교실|해변|침실|카페|옥상|비|눈|배경|구도|카메라|앵글|클로즈업|상반신|전신|로우앵글|하이앵글|뒷모습|정면|측면|시선|표정|미소|웃|울|홍조|윙크|화난|놀란|포즈|앉|서|누워|안아|키스|포옹|의상|옷|교복|드레스|자켓|코트|치마|바지|수영복|안경|모자|슬롯|가중치|UC|네거티브|빼줘|지워|추가|[a-z]{3,}_[a-z]{2,}|\b(?:night|day|sunset|moonlight|close-up|upper body|cowboy shot|from below|from above|smile|blush|dress|jacket|skirt|indoors|outdoors)\b)/i;

 function detectAmbiguityLevel(userText,llmLevel=''){
  const t=String(userText||'').trim();
  const llm=String(llmLevel||'').trim().toLowerCase();
  const detVague=Boolean(t)&&!CONCRETE_AXIS_RE.test(t)&&VAGUE_MODIFIER_RE.test(t);
  if(detVague||llm==='vague')return 'vague';
  if(llm==='partial')return 'partial';
  return 'clear';
 }

 function buildOrthogonalAmbiguityChips(){
  return [
   {axis:'lighting',label:'조명·색감 보정',prompt:'시네마틱 역광 림라이트와 부드러운 색감 대비로 조명만 보정해 줘'},
   {axis:'camera',label:'구도·카메라 강조',prompt:'피사체 집중도가 살도록 상반신/카우보이 샷과 자연스러운 카메라 앵글로 구도만 보정해 줘'},
   {axis:'expression',label:'표정·디테일 살리기',prompt:'표정과 시선 디테일이 또렷하게 살아나도록 얼굴 표현만 섬세하게 보정해 줘'}
  ];
 }

 /* Phase 2 (v5.25.1): V5 No-Quotes Sanitizer & Slot/Axis-Anchored Delta Patcher */
 function sanitizeV5ProseQuotes(rawProse,wantsTextRender=false){
  const s=String(rawProse||'');
  if(!s||wantsTextRender)return s;
  return s.replace(/["“”]/g,'').replace(/\s{2,}/g,' ').trim();
 }

 function applyUnifiedDeltaPatch(raw,studioState){
  if(!raw||typeof raw!=='object'||!Array.isArray(raw.ops)||!raw.ops.length)return raw;
  const out={
   ...raw,
   addMainTags:Array.isArray(raw.addMainTags)?raw.addMainTags.slice():[],
   removeMainTags:Array.isArray(raw.removeMainTags)?raw.removeMainTags.slice():[],
   adjustWeights:Array.isArray(raw.adjustWeights)?raw.adjustWeights.slice():[],
   ucAdd:Array.isArray(raw.ucAdd)?raw.ucAdd.slice():[],
   ucRemove:Array.isArray(raw.ucRemove)?raw.ucRemove.slice():[],
   chars:Array.isArray(raw.chars)?raw.chars.map(c=>c&&typeof c==='object'?{...c,addTags:Array.isArray(c.addTags)?c.addTags.slice():[],removeTags:Array.isArray(c.removeTags)?c.removeTags.slice():[],ucAdd:Array.isArray(c.ucAdd)?c.ucAdd.slice():[],ucRemove:Array.isArray(c.ucRemove)?c.ucRemove.slice():[]}:c):[]
  };
  const getOrMakeChar=(slotNum)=>{
   let entry=out.chars.find(c=>c&&Number(c.slot)===slotNum);
   if(!entry){
    entry={slot:slotNum,addTags:[],removeTags:[],ucAdd:[],ucRemove:[]};
    out.chars.push(entry);
   }
   return entry;
  };
  const AXIS_TO_TAB={pose:'action',action:'action',expression:'expr',expr:'expr',gaze:'expr',outfit:'cloth',cloth:'cloth',clothing:'cloth',setting:'env',env:'env',background:'env',lighting:'light',light:'light',framing:'shot',camera:'shot',shot:'shot',body:'body',fx:'fx'};
  for(const item of raw.ops){
   if(!item||typeof item!=='object')continue;
   const target=String(item.target||'main').trim().toLowerCase();
   const op=String(item.op||'').trim().toLowerCase();
   const tag=String(item.tag||'').trim();
   const oldTag=String(item.oldTag||'').trim();
   const role=String(item.role||'').trim().toLowerCase();
   const axisKey=String(item.axis||'').trim().toLowerCase();
   const mappedTab=AXIS_TO_TAB[axisKey]||'';
   const val=Number(item.value);
   const slotUcM=target.match(/^slot:(\d+):uc$/);
   const slotM=target.match(/^slot:(\d+)$/);
   if(target==='main'){
    if(op==='add'&&tag)out.addMainTags.push(mappedTab?{tag,tab:mappedTab}:tag);
    else if(op==='remove'&&(tag||oldTag))out.removeMainTags.push(tag||oldTag);
    else if(op==='replace'){
     if(oldTag)out.removeMainTags.push(oldTag);
     if(tag)out.addMainTags.push(mappedTab?{tag,tab:mappedTab}:tag);
    }else if(op==='add_weight'&&tag&&Number.isFinite(val)){
     out.adjustWeights.push({tag,op:'add',value:val});
    }else if(op==='set_weight'&&tag&&Number.isFinite(val)){
     const effOp=(val>0&&val<=0.45)?'add':'set';
     out.adjustWeights.push({tag,op:effOp,value:val});
    }
   }else if(target==='uc'||target==='common_uc'){
    if(op==='add'&&tag)out.ucAdd.push(tag);
    else if(op==='remove'&&(tag||oldTag))out.ucRemove.push(tag||oldTag);
    else if(op==='replace'){
     if(oldTag)out.ucRemove.push(oldTag);
     if(tag)out.ucAdd.push(tag);
    }
   }else if(slotUcM){
    const sNum=Number(slotUcM[1]);
    if(sNum>=1&&sNum<=6){
     const ch=getOrMakeChar(sNum);
     if(op==='add'&&tag)ch.ucAdd.push(tag);
     else if(op==='remove'&&(tag||oldTag))ch.ucRemove.push(tag||oldTag);
     else if(op==='replace'){
      if(oldTag)ch.ucRemove.push(oldTag);
      if(tag)ch.ucAdd.push(tag);
     }
    }
   }else if(slotM){
    const sNum=Number(slotM[1]);
    if(sNum>=1&&sNum<=6){
     const ch=getOrMakeChar(sNum);
     const mkSlotTag=()=>{const o={tag};if(role)o.role=role;if(mappedTab)o.tab=mappedTab;return o;};
     if(op==='add'&&tag)ch.addTags.push(mkSlotTag());
     else if(op==='remove'&&(tag||oldTag))ch.removeTags.push(tag||oldTag);
     else if(op==='replace'){
      if(oldTag)ch.removeTags.push(oldTag);
      if(tag)ch.addTags.push(mkSlotTag());
     }else if(op==='add_weight'&&tag&&Number.isFinite(val)){
      out.adjustWeights.push({tag,op:'add',value:val,slot:sNum});
     }else if(op==='set_weight'&&tag&&Number.isFinite(val)){
      const effOp=(val>0&&val<=0.45)?'add':'set';
      out.adjustWeights.push({tag,op:effOp,value:val,slot:sNum});
     }
    }
   }
  }
  return out;
 }

 function normalizeUnifiedPlan(raw,studioState,opts={}){
  raw=applyUnifiedDeltaPatch(raw,studioState);
  const codex=window.rdMb401Codex;
  const codexLoaded=typeof codex?.isCodexLoaded==='function'?codex.isCodexLoaded():true;
  const resolveTag=(t,hint)=>{
   if(codex?.resolveDirectorTag)return codex.resolveDirectorTag(t,hint);
   const c=stripWeightWrapper(t).toLowerCase();
   return {valid:/^[a-z\d][a-z\d _'().-]{0,75}$/i.test(c),tag:c,ko:'',tab:hint||'action',tabLabel:'',known:false,isUncensored:c==='uncensored'};
  };
  const normK=s=>stripWeightWrapper(s).toLowerCase().replace(/_/g,' ').trim();
  const rawAddMainCheck=Array.isArray(raw?.addMainTags)?raw.addMainTags.map(x=>normK(typeof x==='string'?x:x?.tag)).filter(Boolean):[];
  const FRAMING_ONLY_RE=/^(?:close-up|extreme close-up|upper body|lower body|full body|portrait|cowboy shot|wide shot|medium shot|tight framing|dutch angle|foreshortening|pov|first-person view|depth of field|from above|from below|from side|from behind|solo focus|face focus|male focus|female focus|looking at viewer|looking back|eye contact|cropped|cropped torso|cropped arms|cropped legs)$/i;
  const EXPLICIT_RESET_RE=/(?:새\s*장면|처음부터|다\s*지우고|완전\s*바꿔|싹\s*바꿔|다른\s*장소|배경\s*바꿔|전부\s*초기화|리빌드|rebuild)/i;
  const dampenClearScene=Boolean(!opts.clearSceneFirst&&raw?.clearSceneFirst&&rawAddMainCheck.length>0&&rawAddMainCheck.every(t=>FRAMING_ONLY_RE.test(t))&&!EXPLICIT_RESET_RE.test(String(opts.userText||'')));
  const clearSceneFirst=Boolean(opts.clearSceneFirst||(raw?.clearSceneFirst&&!dampenClearScene));
  const existingMainList=clearSceneFirst?[]:(studioState?.mainTags||[]);
  const existingMain=new Set(existingMainList.map(x=>normK(x.tag)));
  const existingUc=new Set((studioState?.ucCommon||[]).map(x=>normK(x)));
  let setCast=null;
  if(raw?.setCast&&typeof raw.setCast==='object'){
   const g=Number.isInteger(raw.setCast.girls)?Math.max(0,Math.min(6,raw.setCast.girls)):null;
   const b=Number.isInteger(raw.setCast.boys)?Math.max(0,Math.min(6,raw.setCast.boys)):null;
   if((g!==null||b!==null)&&((g??0)+(b??0)>=1||(g===null||b===null))){
    setCast={};
    if(g!==null)setCast.girls=g;
    if(b!==null)setCast.boys=b;
   }
  }
  const curChars=Array.isArray(studioState?.chars)?studioState.chars:[];
  const curGirls=curChars.filter(c=>c&&c.role==='female').length;
  const curPartners=curChars.filter(c=>c&&c.role!=='female').length;
  const effectiveCharCount=(()=>{
   if(setCast){
    const tg=Number.isInteger(setCast.girls)?setCast.girls:curGirls;
    const tb=Number.isInteger(setCast.boys)?setCast.boys:curPartners;
    if(tg+tb>=1)return Math.max(1,Math.min(6,tg+tb));
   }
   return Math.max(1,curChars.length||1);
  })();
  const charCount=effectiveCharCount;
  const hasResolver=Boolean(codex?.resolveDirectorTag)&&codexLoaded;
  const allowEnvLight=opts.allowEnvLight!==false;
  const allowCandle=opts.allowCandle===true;
  const allowCloth=opts.allowCloth!==false;
  const maxAddMain=opts.isDraftLike?10:7;

  const rawIntent=String(raw?.intent||'').trim().toLowerCase();
  const intent=['edit','reply','propose'].includes(rawIntent)?rawIntent:'';
  const rawConf=Number(raw?.confidence);
  const confidence=Number.isFinite(rawConf)?Math.max(0,Math.min(1,rawConf)):0.9;

  const isDotMode=Boolean(studioState?.style?.dotMode);
  const isV45Engine=Boolean(opts.engineFamily==='v4.5'||/4[-.]5/i.test(String(studioState?.engineModel?.id||window.rdNai?.getOpts?.()?.model||'')));
  const en=isDotMode?'':sanitizeV5ProseQuotes(trimProseSentenceBoundary(raw?.en||'',2000),Boolean(opts.wantsTextRender));
  const ko=isDotMode?'':String(raw?.ko||'').replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim().slice(0,900);
  const summary=String(raw?.summary||'').trim().slice(0,64);
  const reply=String(raw?.reply||'').replace(/\r\n/g,'\n').trim().slice(0,1200);

  let droppedCount=0;
  let totalAttemptedTags=0;
  const guardDropped=[];
  const seenGuard=new Set();
  /* Kept for legacy guardDropped schema compatibility; intentionally unused (no hard cloth/light/env blocking) */
  const pushGuardDrop=(r,reason)=>{
   droppedCount++;
   const nk=normK(r.tag);
   if(nk&&!seenGuard.has(nk)){
    seenGuard.add(nk);
    guardDropped.push({tag:r.tag,ko:r.ko||'',tab:r.tab||'action',reason});
   }
  };

  const addMainTags=[],seenAdd=new Set();
  if(opts.wantTags!==false){
   for(const item of (Array.isArray(raw?.addMainTags)?raw.addMainTags:[]).slice(0,14)){
    const rawT=typeof item==='string'?item:item?.tag;
    if(!rawT||!String(rawT).trim())continue;
    totalAttemptedTags++;
    const hint=typeof item==='object'&&item?item.tab:'action';
    const r=resolveTag(rawT,hint);
    if(!r.valid||r.isUncensored){droppedCount++;continue;}
    if(isV45Engine&&r.v5Official){droppedCount++;continue;}
    if(hasResolver&&!r.known){droppedCount++;continue;}
    const nk=normK(r.tag);
    if(META_COUNT_TAG_RE.test(nk)){droppedCount++;continue;}
    if(seenAdd.has(nk)||existingMain.has(nk))continue;
    seenAdd.add(nk);
    addMainTags.push({tag:r.tag,ko:r.ko||(typeof item==='object'&&typeof item?.ko==='string'?item.ko.trim().slice(0,20):''),tab:r.tab,tabLabel:r.tabLabel,known:r.known,on:true});
    if(addMainTags.length>=maxAddMain)break;
   }
  }

  const removeMainTags=[],seenRm=new Set();
  if(opts.wantTags!==false&&!clearSceneFirst){
   for(const rawT of (Array.isArray(raw?.removeMainTags)?raw.removeMainTags:[]).slice(0,12)){
    const nk=normK(rawT);
    if(!nk||seenRm.has(nk)||!existingMain.has(nk))continue;
    seenRm.add(nk);
    const hit=existingMainList.find(x=>normK(x.tag)===nk);
    removeMainTags.push({tag:hit?.tag||nk,ko:hit?.ko||'',tabLabel:hit?.tabLabel||'',on:true});
   }
   /* v5.25.18: Auto-prune stale pose/shot/action/expr tags on major pose/composition shift (keeps env/light/cloth/style/chars) */
  if(opts.isPoseResetShift&&!clearSceneFirst){
   const POSE_SHIFT_TABS=new Set(['pose','shot','action','expr']);
   const newMainKeys=new Set(addMainTags.map(x=>normK(x.tag)));
   for(const ex of existingMainList){
    if(!ex||!ex.tag||!POSE_SHIFT_TABS.has(String(ex.tab||'')))continue;
    const ek=normK(ex.tag);
    if(ek&&!newMainKeys.has(ek)&&!seenRm.has(ek)){
     seenRm.add(ek);
     removeMainTags.push({tag:ex.tag,on:true});
    }
   }
  }
  /* Phase 3: Deterministic mutually exclusive slot auto-replacement (prevents Ghost Tags) */
   for(const added of addMainTags){
    const ank=normK(added.tag);
    for(const grp of EXCLUSIVE_SLOT_GROUPS){
     if(!grp.tags.includes(ank))continue;
     for(const ex of existingMainList){
      const enk=normK(ex.tag);
      if(enk===ank||seenRm.has(enk)||seenAdd.has(enk))continue;
      if(grp.tags.includes(enk)){
       seenRm.add(enk);
       removeMainTags.push({tag:ex.tag,ko:ex.ko||'',tabLabel:ex.tabLabel||'',on:true,autoReplaced:true});
      }
     }
    }
   }
   /* Phase 3 (v5.25.2): Danbooru hierarchical attire/time/setting pruning (preserves framing, style & accessories) */
   const hierPruneMain=computeHierarchicalPruneTargets(addMainTags,existingMainList);
   for(const ex of hierPruneMain){
    const enk=normK(ex.tag);
    if(enk&&!seenRm.has(enk)&&!seenAdd.has(enk)){
     seenRm.add(enk);
     removeMainTags.push({tag:ex.tag,ko:ex.ko||'',tabLabel:ex.tabLabel||'',on:true,autoReplaced:true});
    }
   }
  }

  /* Phase 2 & 3: Unified adjustWeights ({tag, op:'add'|'set', value, slot}) + backward-compatible delta/weight + V5 negative, color & inflation guard */
  const mainWeightMap=new Map();
  let highWeightMainCount=0;
  for(const m of existingMainList){
   const mk=normK(m?.tag);
   const mw=Number.isFinite(Number(m?.weight))?Number(m.weight):1;
   if(mk)mainWeightMap.set(mk,mw);
   if(mw>=1.5)highWeightMainCount++;
  }
  const slotWeightMap=new Map();
  for(const ch of curChars){
   const sNo=parseInt(ch?.slot,10);
   if(!Number.isInteger(sNo))continue;
   for(const t of (ch?.targetTags||[])){
    const tk=normK(t?.tag);
    if(tk)slotWeightMap.set(sNo+'#'+tk,Number.isFinite(Number(t?.weight))?Number(t.weight):1);
   }
  }
  let weightInflationWarning=false;
  const adjustWeights=[],seenWt=new Set();
  if(opts.wantTags!==false){
   for(const w of (Array.isArray(raw?.adjustWeights)?raw.adjustWeights:[]).slice(0,8)){
    const rawT=typeof w?.tag==='string'?stripWeightWrapper(w.tag):'';
    const nk=normK(rawT);
    const slotNum=parseInt(w?.slot,10);
    const slot=Number.isInteger(slotNum)&&slotNum>=1&&slotNum<=charCount?slotNum:null;
    const wtKey=(slot||0)+'#'+nk;
    if(!nk||seenWt.has(wtKey))continue;
    const op=String(w?.op||'').toLowerCase();
    const val=(w?.value!==undefined&&w?.value!==null&&w?.value!=='')?Number(w.value):NaN;
    const delta=(op==='add'&&Number.isFinite(val))?val:((w?.delta!==undefined&&w?.delta!==null&&w?.delta!=='')?Number(w.delta):NaN);
    let targetW=(op==='set'&&Number.isFinite(val))?val:((w?.weight!==undefined&&w?.weight!==null&&w?.weight!=='')?Number(w.weight):NaN);
    if(!Number.isFinite(delta)&&!Number.isFinite(targetW))continue;
    if(!Number.isFinite(targetW)&&Math.abs(delta)<0.04)continue;
    seenWt.add(wtKey);
    const r=resolveTag(rawT,'action');
    const isColor=COLOR_TAG_RE.test(nk);
    const curW=slot?(slotWeightMap.get(slot+'#'+nk)??1):(mainWeightMap.get(nk)??1);
    const isNegReq=(Number.isFinite(targetW)&&targetW<0)||(op==='set'&&Number.isFinite(val)&&val<0);
    let clampedDelta=Number.isFinite(delta)?Math.max(-2.0,Math.min(1.5,Math.round(delta*20)/20)):0;
    let clampedTarget=null;
    if(isNegReq){
     const negFloor=isColor?-0.5:(nk.includes('artist collaboration')?-1.5:-2.5);
     const negCeil=isColor?-0.2:-0.5;
     const rawNeg=Number.isFinite(targetW)?targetW:val;
     clampedTarget=Math.max(negFloor,Math.min(negCeil,Math.round(rawNeg*20)/20));
     clampedDelta=Math.round((clampedTarget-curW)*20)/20;
    }else{
     const isOverheated=highWeightMainCount>=3;
     const inflationCap=(nk==='transparent background')
      ?2.1
      :(isOverheated
        ?(ARTIST_STYLE_WT_RE.test(nk)?1.30:(FACE_EYE_WT_RE.test(nk)?1.20:1.55))
        :(ARTIST_STYLE_WT_RE.test(nk)?1.35:(FACE_EYE_WT_RE.test(nk)?1.50:1.85)));
     clampedTarget=Number.isFinite(targetW)?Math.max(0.50,Math.min(2.5,Math.round(targetW*20)/20)):null;
     if(clampedTarget===null&&(curW+clampedDelta)<0.50){
      clampedTarget=0.50;
      clampedDelta=Math.round((0.50-curW)*20)/20;
     }
     if(clampedTarget!==null&&clampedTarget<0.50){
      clampedTarget=0.50;
     }
     if(clampedTarget!==null&&clampedTarget>inflationCap){
      clampedTarget=inflationCap;
      weightInflationWarning=true;
     }else if(clampedTarget===null&&clampedDelta>0&&(curW+clampedDelta)>inflationCap){
      clampedTarget=inflationCap;
      clampedDelta=Math.round((inflationCap-curW)*20)/20;
      weightInflationWarning=true;
     }
    }
    const effNextW=clampedTarget!==null?clampedTarget:(curW+clampedDelta);
    if(Math.abs(effNextW-curW)<0.04)continue;
    if(effNextW>1.05&&adjustWeights.filter(x=>(x.weight??(1+(x.delta||0)))>1.05).length>=3){
     weightInflationWarning=true;
     continue;
    }
    adjustWeights.push({
     tag:r.valid?r.tag:nk,
     ko:r.ko||'',
     op:clampedTarget!==null?'set':'add',
     value:clampedTarget!==null?clampedTarget:clampedDelta,
     delta:clampedDelta,
     weight:clampedTarget,
     slot,
     on:true
    });
   }
  }

  const rmMainSet=new Set(removeMainTags.map(x=>normK(x.tag)));
  const activePosSet=new Set();
  if(!clearSceneFirst){
   for(const m of (studioState?.mainTags||[])){const k=normK(m?.tag);if(k&&!rmMainSet.has(k))activePosSet.add(k);}
  }
  for(const a of addMainTags){const k=normK(a.tag);if(k)activePosSet.add(k);}
  for(const ch of (studioState?.chars||[])){
   for(const b of (ch?.baseTags||[])){const k=normK(b);if(k)activePosSet.add(k);}
   for(const t of (ch?.targetTags||[])){const k=normK(t?.tag);if(k)activePosSet.add(k);}
   if(typeof ch?.charIdentity==='string'&&ch.charIdentity){
    for(const part of ch.charIdentity.split(',')){const k=normK(part);if(k)activePosSet.add(k);}
   }
  }
  const isInventedUcPhrase=(r,nk)=>{
   if(!nk)return true;
   if(r&&r.known)return false;
   const words=nk.split(/\s+/).filter(Boolean);
   if(words.length>=4)return true;
   return /^(?:wrong|air gap|floating|shallow|visible face|clear face|gentle touch|soft touch|light touch|weak touch|mild )\b/i.test(nk);
  };
  const projGirlsCount=setCast&&Number.isInteger(setCast.girls)?setCast.girls:curGirls;
  const projBoysCount=setCast&&Number.isInteger(setCast.boys)?setCast.boys:curPartners;
  const hasMultiBoys=projBoysCount>=2||[...activePosSet].some(t=>/^(?:multiple boys|[2-9]\+?boys|6\+boys)$/.test(t));
  const hasMultiGirls=projGirlsCount>=2||[...activePosSet].some(t=>/^(?:multiple girls|[2-9]\+?girls|6\+girls)$/.test(t));
  const isContradictoryCountUc=nk=>{
   if(hasMultiBoys&&/^(?:extra boys|multiple boys|[2-6]\+?boys|1boy|boy|male)$/.test(nk))return true;
   if(hasMultiGirls&&/^(?:extra girls|multiple girls|[2-6]\+?girls|1girl|girl|female)$/.test(nk))return true;
   return false;
  };
  const ucAdd=[],seenUcAdd=new Set();
  if(opts.wantUc!==false){
   for(const rawT of (Array.isArray(raw?.ucAdd)?raw.ucAdd:[]).slice(0,10)){
    const r=resolveTag(rawT,'uc');
    if(!r.valid||r.isUncensored)continue;
    const nk=normK(r.tag);
    if(isInventedUcPhrase(r,nk))continue;
    if(isContradictoryCountUc(nk))continue;
    if(seenUcAdd.has(nk)||existingUc.has(nk)||activePosSet.has(nk))continue;
    seenUcAdd.add(nk);
    ucAdd.push({tag:r.tag,ko:r.ko,on:true});
   }
  }

  const ucRemove=[],seenUcRm=new Set();
  if(opts.wantUc!==false){
   for(const rawT of (Array.isArray(raw?.ucRemove)?raw.ucRemove:[]).slice(0,8)){
    const nk=normK(rawT);
    if(!nk||seenUcRm.has(nk)||!existingUc.has(nk))continue;
    seenUcRm.add(nk);
    ucRemove.push({tag:nk,on:true});
   }
   /* v5.25.10: Auto-remove contradictory count UCs (e.g. extra boys on multi-boy scene) */
   for(const exU of existingUc){
    if(isContradictoryCountUc(exU)&&!seenUcRm.has(exU)){
     seenUcRm.add(exU);
     ucRemove.push({tag:exU,on:true});
    }
   }
   /* v5.25.10: Auto-remove stale env/pose UCs on scene rebuild or environment change */
   const hasEnvAdd=addMainTags.some(x=>x.tab==='env'||/^(?:bedroom|bed|classroom|office|bathroom|kitchen|living room|hotel room|outdoors|indoors|beach|park|street|city|alley|forest|rooftop|train|car interior)$/i.test(normK(x.tag)));
   const STALE_SCENE_UC_RE=/^(?:against wall|wall|pillar|columns?|standing|sitting|kneeling|lying|outdoors|indoors|bedroom|classroom|alley|street|forest|beach)$/i;
   if(clearSceneFirst||hasEnvAdd){
    for(const exU of existingUc){
     if(STALE_SCENE_UC_RE.test(exU)&&!seenUcAdd.has(exU)&&!seenUcRm.has(exU)){
      seenUcRm.add(exU);
      ucRemove.push({tag:exU,on:true});
     }
    }
   }
   /* Phase 3: Auto-remove 'no text' from UC when user requests text rendering */
   if(opts.wantsTextRender&&existingUc.has('no text')&&!seenUcRm.has('no text')){
    seenUcRm.add('no text');
    ucRemove.push({tag:'no text',on:true});
   }
  }
  const effectiveMainUcSet=new Set();
  for(const exU of existingUc){if(!seenUcRm.has(exU))effectiveMainUcSet.add(exU);}
  for(const au of ucAdd){effectiveMainUcSet.add(normK(au.tag));}

  const projectedChars=(()=>{
   if(!setCast)return curChars.map((c,i)=>({...(c||{}),role:c?.role||(i===0?'female':'male'),label:c?.label||('캐릭'+(i+1))}));
   const fCur=curChars.filter(c=>c&&c.role==='female');
   const pCur=curChars.filter(c=>c&&c.role!=='female');
   const tg=Number.isInteger(setCast.girls)?setCast.girls:fCur.length;
   const tb=Number.isInteger(setCast.boys)?setCast.boys:pCur.length;
   const fList=fCur.slice(0,tg).map((c,i)=>({...(c||{}),role:'female',label:c?.label||('여자'+(i+1))}));
   let genF=fCur.filter(c=>/^여자\d+$/.test(String(c?.label||''))).length;
   while(fList.length<tg){genF++;fList.push({role:'female',label:'여자'+genF,targetTags:[],ucTags:[],baseTags:[]});}
   const pList=pCur.slice(0,tb).map((c,i)=>({...(c||{}),role:'male',label:c?.label||('남자'+(i+1))}));
   let genM=pCur.filter(c=>/^남자\d+$/.test(String(c?.label||''))).length;
   while(pList.length<tb){genM++;pList.push({role:'male',label:'남자'+genM,targetTags:[],ucTags:[],baseTags:[]});}
   return [...fList,...pList];
  })();
  const projectedLabels=projectedChars.map((c,i)=>c?.label||('캐릭'+(i+1)));
  const manualCoordSlots=new Set((Array.isArray(studioState?.coords)?studioState.coords:[]).filter(c=>c&&c.manual&&Number.isInteger(Number(c.slot))).map(c=>Number(c.slot)));
  const userAskedCoordMove=Boolean(opts.preset==='coords'||/(?:좌표|위치|자리|배치|왼쪽|오른쪽|좌측|우측|가운데|중앙|위쪽|아래쪽|앞쪽|뒤쪽|바꿔|교환|옮겨|이동|떨어뜨|붙여|가까이|멀리|left|right|swap|move|position|coord)/i.test(String(opts.userText||'')));
  const charPatches=[],coords=[];
  for(const cp of (Array.isArray(raw?.chars)?raw.chars:[]).slice(0,6)){
   const slot=parseInt(cp?.slot,10);
   if(!Number.isInteger(slot)||slot<1||slot>charCount)continue;
   const chInfo=studioState?.chars?.[slot-1]||null;
   const slotLabel=projectedLabels[slot-1]||chInfo?.label||('캐릭'+slot);
   const cellM=typeof cp?.cell==='string'?cp.cell.trim().toUpperCase().match(/^([A-E])([1-5])$/):null;
   const hasXY=Number.isFinite(Number(cp?.x))&&Number.isFinite(Number(cp?.y));
   if(opts.wantCoords!==false&&(cellM||hasXY)&&charCount>=2&&(!manualCoordSlots.has(slot)||userAskedCoordMove)){
    const cObj={slot,cell:cellM?(cellM[1]+cellM[2]):'',label:slotLabel,on:true};
    if(hasXY){cObj.x=Math.round(Math.max(0.18,Math.min(0.82,Number(cp.x)))*100)/100;cObj.y=Math.round(Math.max(0.25,Math.min(0.75,Number(cp.y)))*100)/100;}
    coords.push(cObj);
   }
   const addTags=[],removeTags=[],addUc=[],removeUc=[];
   if(opts.wantTags!==false||opts.wantCoords!==false){
    const seenCT=new Set();
    for(const item of (Array.isArray(cp?.addTags)?cp.addTags:[]).slice(0,8)){
     const rawT=typeof item==='string'?item:item?.tag;
     if(!rawT||!String(rawT).trim())continue;
     totalAttemptedTags++;
     const normRole=String(item?.role||'').replace(/#$/,'').trim().toLowerCase();
     const role=['source','target','mutual'].includes(normRole)?normRole:'';
     const r=resolveTag(rawT,item?.tab||'action');
     if(!r.valid||r.isUncensored){droppedCount++;continue;}
     if(isV45Engine&&r.v5Official){droppedCount++;continue;}
     if(hasResolver&&!r.known){droppedCount++;continue;}
     const nk=normK(r.tag);
     if(META_COUNT_TAG_RE.test(nk)){droppedCount++;continue;}
     const effRole=(role&&!STANDALONE_NON_INTERACTION_RE.test(nk.replace(/_/g,' ')))?role:'';
     const key=effRole+'#'+nk;
     if(seenCT.has(key))continue;
     seenCT.add(key);
     addTags.push({tag:r.tag,ko:r.ko,role:effRole,tab:r.tab,tabLabel:r.tabLabel,on:true});
    }
    if(!clearSceneFirst){
     for(const rawT of (Array.isArray(cp?.removeTags)?cp.removeTags:[]).slice(0,8)){
      const c=normK(rawT);
      if(c)removeTags.push({tag:c,on:true});
     }
    }
   }
   if(opts.wantUc!==false){
    const seenCU=new Set();
    const curSlotUc=new Set((chInfo?.ucTags||[]).map(x=>normK(x)));
    const slotRmSet=new Set(removeTags.map(x=>normK(x.tag)));
    const slotAddSet=new Set(addTags.map(x=>normK(x.tag)));
    const slotUcRmCount=(Array.isArray(cp?.ucRemove)?cp.ucRemove:[]).filter(t=>curSlotUc.has(normK(t))).length;
    const maxSlotUcAdd=Math.max(0,3-Math.max(0,curSlotUc.size-slotUcRmCount));
    for(const rawT of (Array.isArray(cp?.ucAdd)?cp.ucAdd:[]).slice(0,6)){
     if(addUc.length>=maxSlotUcAdd)break;
     const r=resolveTag(rawT,'uc');
     if(!r.valid||r.isUncensored)continue;
     const nk=normK(r.tag);
     if(isInventedUcPhrase(r,nk))continue;
     if(seenCU.has(nk)||curSlotUc.has(nk)||effectiveMainUcSet.has(nk)||isContradictoryCountUc(nk)||slotAddSet.has(nk)||(activePosSet.has(nk)&&!slotRmSet.has(nk)))continue;
     seenCU.add(nk);
     addUc.push({tag:r.tag,ko:r.ko,on:true});
    }
    for(const rawT of (Array.isArray(cp?.ucRemove)?cp.ucRemove:[]).slice(0,6)){
     const nk=normK(rawT);
     if(nk&&curSlotUc.has(nk))removeUc.push({tag:nk,on:true});
    }
   }
   if(addTags.length||removeTags.length||addUc.length||removeUc.length){
    const chCur=projectedChars[slot-1]||curChars[slot-1];
    if(opts.isPoseResetShift&&!clearSceneFirst&&Array.isArray(chCur?.targetTags)){
     const POSE_SHIFT_TABS=new Set(['pose','shot','action','expr']);
     const newSlotKeys=new Set(addTags.map(x=>normK(x.tag)));
     const seenSlotRm=new Set(removeTags.map(x=>normK(x.tag)));
     for(const et of chCur.targetTags){
      if(!et||!et.tag||!POSE_SHIFT_TABS.has(String(et.tab||'')))continue;
      const etk=normK(et.tag);
      if(etk&&!newSlotKeys.has(etk)&&!seenSlotRm.has(etk)){
       seenSlotRm.add(etk);
       removeTags.push({tag:et.tag,on:true});
      }
     }
    }
    if(!clearSceneFirst&&Array.isArray(chCur?.targetTags)&&addTags.length){
     const rmC=new Set(removeTags.map(x=>normK(x.tag)));
     const addC=new Set(addTags.map(x=>normK(x.tag)));
     for(const added of addTags){
      const ank=normK(added.tag);
      for(const grp of EXCLUSIVE_SLOT_GROUPS){
       if(!grp.tags.includes(ank))continue;
       for(const ex of chCur.targetTags){
        const enk=normK(ex?.tag);
        if(!enk||enk===ank||rmC.has(enk)||addC.has(enk))continue;
        if(grp.tags.includes(enk)){rmC.add(enk);removeTags.push({tag:ex.tag,on:true,autoReplaced:true});}
       }
      }
     }
     for(const ex of computeHierarchicalPruneTargets(addTags,chCur.targetTags)){
      const enk=normK(ex.tag);
      if(enk&&!rmC.has(enk)&&!addC.has(enk)){rmC.add(enk);removeTags.push({tag:ex.tag,on:true,autoReplaced:true});}
     }
    }
    if(!clearSceneFirst&&charCount===1&&slot===1&&addTags.length&&existingMainList.length){
     for(const added of addTags){
      const ank=normK(added.tag);
      for(const grp of EXCLUSIVE_SLOT_GROUPS){
       if(!grp.tags.includes(ank))continue;
       for(const ex of existingMainList){
        const enk=normK(ex?.tag);
        if(!enk||enk===ank||seenRm.has(enk)||seenAdd.has(enk))continue;
        if(grp.tags.includes(enk)){seenRm.add(enk);removeMainTags.push({tag:ex.tag,ko:ex.ko||'',tabLabel:ex.tabLabel||'',on:true,autoReplaced:true});}
       }
      }
     }
     for(const ex of computeHierarchicalPruneTargets(addTags,existingMainList)){
      const enk=normK(ex.tag);
      if(enk&&!seenRm.has(enk)&&!seenAdd.has(enk)){seenRm.add(enk);removeMainTags.push({tag:ex.tag,ko:ex.ko||'',tabLabel:ex.tabLabel||'',on:true,autoReplaced:true});}
     }
    }
    charPatches.push({slot,label:slotLabel,addTags,removeTags,addUc,removeUc});
   }
  }

  /* v5.23.17: Deterministic source#/target# directionality guard for fellatio/oral/vaginal */
  if(charPatches.length>=2){
   const slotRole=sl=>{
    const ch=projectedChars[sl-1]||curChars[sl-1];
    return ch?.role||(sl===1?'female':'male');
   };
   const hasRoleTag=(cp,role,re)=>cp.addTags.some(t=>t.role===role&&re.test(normK(t.tag)));
   const ORAL_RE=/^(?:fellatio|oral|blowjob|deepthroat|irrumatio)$/;
   const VAG_RE=/^(?:vaginal|vaginal sex|penetration|sex from behind|missionary|cowgirl position|doggy style)$/;
   const fOralTarget=charPatches.find(cp=>slotRole(cp.slot)==='female'&&hasRoleTag(cp,'target',ORAL_RE));
   const mOralSource=charPatches.find(cp=>slotRole(cp.slot)==='male'&&hasRoleTag(cp,'source',ORAL_RE));
   if(fOralTarget&&mOralSource){
    for(const t of fOralTarget.addTags){if(t.role==='target'&&ORAL_RE.test(normK(t.tag)))t.role='source';}
    for(const t of mOralSource.addTags){if(t.role==='source'&&ORAL_RE.test(normK(t.tag)))t.role='target';}
   }
   const hasGlobalFutaDir=addMainTags.some(x=>normK(x.tag)==='futanari')||(!clearSceneFirst&&existingMainList.some(x=>normK(x?.tag)==='futanari'));
   const isSlotFutaDir=cp=>{
    if(hasGlobalFutaDir)return true;
    const ch=projectedChars[cp.slot-1]||curChars[cp.slot-1];
    return cp.addTags.some(t=>normK(t.tag)==='futanari')||(!clearSceneFirst&&(ch?.targetTags||[]).some(t=>normK(t?.tag)==='futanari'))||(ch?.baseTags||[]).some(t=>normK(t)==='futanari');
   };
   const fVagSource=charPatches.find(cp=>slotRole(cp.slot)==='female'&&hasRoleTag(cp,'source',VAG_RE));
   const mVagTarget=charPatches.find(cp=>slotRole(cp.slot)==='male'&&hasRoleTag(cp,'target',VAG_RE));
   if(fVagSource&&mVagTarget&&!isSlotFutaDir(fVagSource)){
    for(const t of fVagSource.addTags){if(t.role==='source'&&VAG_RE.test(normK(t.tag)))t.role='target';}
    for(const t of mVagTarget.addTags){if(t.role==='target'&&VAG_RE.test(normK(t.tag)))t.role='source';}
   }
  }

  /* v5.23.26+v5.24.6: Cross-gender bare anatomy tag guard using post-setCast projectedChars (preserving futanari) */
  if(charPatches.length>=1){
   const slotRole2=sl=>{
    const ch=projectedChars[sl-1]||curChars[sl-1];
    return ch?.role||(sl===1?'female':'male');
   };
   const hasGlobalFuta=addMainTags.some(x=>normK(x.tag)==='futanari')||(!clearSceneFirst&&existingMainList.some(x=>normK(x?.tag)==='futanari'));
   const F_ONLY_RE=/^(?:pussy|vulva|vagina|clitoris|labia|breasts|large breasts|huge breasts|medium breasts|small breasts|cleavage|nipples|puffy nipples|lactation|pregnant)$/;
   const M_ONLY_RE=/^(?:penis|erection|testicles|balls|huge cock|large penis|small penis|precum|male pubic hair|beard|mustache|stubble)$/;
   for(const cp of charPatches){
    const sr=slotRole2(cp.slot);
    const chInfo=projectedChars[cp.slot-1]||curChars[cp.slot-1];
    const slotFuta=hasGlobalFuta||cp.addTags.some(t=>normK(t.tag)==='futanari')||(!clearSceneFirst&&(chInfo?.targetTags||[]).some(t=>normK(t?.tag)==='futanari'))||(chInfo?.baseTags||[]).some(t=>normK(t)==='futanari');
    if(sr==='male'){
     cp.addTags=cp.addTags.filter(t=>Boolean(t.role)||!F_ONLY_RE.test(normK(t.tag)));
    }else if(sr==='female'&&!slotFuta){
     cp.addTags=cp.addTags.filter(t=>Boolean(t.role)||!M_ONLY_RE.test(normK(t.tag)));
    }
   }
  }

  /* v5.25.2 (Phase 3): source#/target#/mutual# asymmetric verb reconciliation (2-char auto-pair / 3+ char warn-only) */
  let multiCharWarnings=[];
  if(charPatches.length>=1){
   const rec=reconcileMultiCharRoles(charPatches,projectedChars.length?projectedChars:curChars,charCount,clearSceneFirst,resolveTag);
   multiCharWarnings=rec.warnings||[];
  }

  /* v5.23.18: V5 camera & visibility conflict auto-pruning */
  if(opts.wantTags!==false){
   const effMainSet=new Set();
   if(!clearSceneFirst){
    for(const ex of existingMainList){
     const enk=normK(ex?.tag);
     if(enk&&!seenRm.has(enk))effMainSet.add(enk);
    }
   }
   for(const a of addMainTags){const ank=normK(a.tag);if(ank)effMainSet.add(ank);}
   const hasLowAngle=[...LOW_ANGLE_TAGS].some(t=>effMainSet.has(t));
   if(hasLowAngle){
    let prunedFullOrPortrait=false;
    for(let i=addMainTags.length-1;i>=0;i--){
     const ank=normK(addMainTags[i].tag);
     if(ank==='full body'||ank==='portrait'){addMainTags.splice(i,1);effMainSet.delete(ank);prunedFullOrPortrait=true;}
    }
    if(!clearSceneFirst){
     for(const ex of existingMainList){
      const enk=normK(ex?.tag);
      if((enk==='full body'||enk==='portrait')&&!seenRm.has(enk)){
       seenRm.add(enk);effMainSet.delete(enk);prunedFullOrPortrait=true;
       removeMainTags.push({tag:ex.tag,ko:ex.ko||'',tabLabel:ex.tabLabel||'',on:true,autoReplaced:true});
      }
     }
    }
    const hasTightOrFocus=effMainSet.has('cowboy shot')||effMainSet.has('upper body')||effMainSet.has('close-up')||effMainSet.has('extreme close-up')||[...effMainSet].some(t=>t.endsWith(' focus'));
    if(prunedFullOrPortrait&&!hasTightOrFocus&&!seenRm.has('cowboy shot')){
     const rc=resolveTag('cowboy shot','shot');
     if(rc.valid&&!seenAdd.has('cowboy shot')){
      seenAdd.add('cowboy shot');effMainSet.add('cowboy shot');
      addMainTags.push({tag:rc.tag,ko:rc.ko||'카우보이 샷',tab:rc.tab,tabLabel:rc.tabLabel,known:rc.known,on:true});
     }
    }
   }
   const isTightCrop=[...TIGHT_CROP_TAGS].some(t=>effMainSet.has(t));
   const globalFromBehind=effMainSet.has('from behind')&&!effMainSet.has('looking back');
   for(const cp of charPatches){
    const chInfo=projectedChars[cp.slot-1]||curChars[cp.slot-1];
    const exSlotTags=clearSceneFirst?[]:(chInfo?.targetTags||[]).map(x=>normK(x?.tag)).filter(Boolean);
    const addSlotNorms=cp.addTags.map(x=>normK(x.tag));
    const slotBehind=(globalFromBehind||addSlotNorms.includes('from behind')||exSlotTags.includes('from behind'))&&!addSlotNorms.includes('looking back')&&!exSlotTags.includes('looking back');
    if(slotBehind){
     cp.addTags=cp.addTags.filter(x=>!FRONT_FACE_PRUNE_RE.test(normK(x.tag)));
     const rmS=new Set(cp.removeTags.map(x=>normK(x.tag)));
     for(const et of exSlotTags){
      if(FRONT_FACE_PRUNE_RE.test(et)&&!rmS.has(et)){rmS.add(et);cp.removeTags.push({tag:et,on:true});}
     }
    }
    if(isTightCrop){
     cp.addTags=cp.addTags.filter(x=>!LOWER_BODY_PRUNE_RE.test(normK(x.tag)));
    }
    const hasNonViewerGaze=cp.addTags.some(x=>/^(?:looking at another|looking away|looking to the side|averting eyes)$/.test(normK(x.tag)));
    if(hasNonViewerGaze){
     cp.addTags=cp.addTags.filter(x=>normK(x.tag)!=='looking at viewer');
     const rmS=new Set(cp.removeTags.map(x=>normK(x.tag)));
     if(exSlotTags.includes('looking at viewer')&&!rmS.has('looking at viewer')){
      cp.removeTags.push({tag:'looking at viewer',on:true});
     }
    }
   }
  }

  /* v5.23.16: Coordinate cell-collision guard — auto-separate colliding slots onto nearest unoccupied 5x5 cell */
  if(coords.length>=1&&charCount>=2){
   const COLS=['A','B','C','D','E'];
   const toCell=c=>{
    if(c.cell&&/^[A-E][1-5]$/.test(c.cell))return c.cell;
    if(Number.isFinite(c.x)&&Number.isFinite(c.y)){
     const ci=Math.max(0,Math.min(4,Math.floor(c.x*5)));
     const ri=Math.max(0,Math.min(4,Math.floor(c.y*5)));
     return COLS[ci]+String(ri+1);
    }
    return '';
   };
   const editedSlots=new Set(coords.map(c=>c.slot));
   const usedCells=new Set();
   const curCoordBySlot=new Map((Array.isArray(studioState?.coords)?studioState.coords:[]).map(c=>[Number(c?.slot),String(c?.cell||'').trim().toUpperCase()]));
   for(let i=0;i<curChars.length;i++){
    const sl=i+1;
    if(editedSlots.has(sl))continue;
    const rawC=String(curChars[i]?.cell||curCoordBySlot.get(sl)||'').trim().toUpperCase();
    if(/^[A-E][1-5]$/.test(rawC))usedCells.add(rawC);
   }
   const orderedCoords=[...coords].sort((a,b)=>a.slot-b.slot);
   for(const c of orderedCoords){
    let cell=toCell(c);
    if(!cell)continue;
    if(usedCells.has(cell)){
     const ci=COLS.indexOf(cell[0]);
     const ri=parseInt(cell[1],10)-1;
     let bestCell='',bestScore=Infinity,bestCi=ci,bestRi=ri;
     for(let r=0;r<5;r++){
      for(let col=0;col<5;col++){
       const cand=COLS[col]+String(r+1);
       if(usedCells.has(cand))continue;
       const score=Math.abs(col-ci)+Math.abs(r-ri)*1.6+(col===0||col===4?0.15:0);
       if(score<bestScore){bestScore=score;bestCell=cand;bestCi=col;bestRi=r;}
      }
     }
     if(bestCell){
      c.cell=bestCell;
      if(Number.isFinite(c.x))c.x=Number(((bestCi+0.5)/5).toFixed(2));
      if(Number.isFinite(c.y))c.y=Number(((bestRi+0.5)/5).toFixed(2));
      cell=bestCell;
     }
    }
    usedCells.add(cell);
   }
  }

  /* Phase 3: Check slot order vs left-right coordinate consistency (Slot 1 should not sit right of Slot 2) */
  let coordOrderWarning='';
  if(coords.length>=2){
   const colVal={A:1,B:2,C:3,D:4,E:5};
   const getX=c=>Number.isFinite(c.x)?c.x:(c.cell?colVal[c.cell[0]]/5:0.5);
   const sorted=[...coords].sort((a,b)=>a.slot-b.slot);
   if(getX(sorted[0])>getX(sorted[1])+0.05){
    coordOrderWarning='💡 V5는 슬롯 순서(1→2)를 좌→우로 해석해요. 1번을 왼쪽, 2번을 오른쪽에 두면 더 안정적이에요.';
   }
  }

  const pendingOptions=sanitizePendingOptions(raw?.pendingOptions);
  const followUpChips=[];
  const seenChip=new Set();
  for(const c of (Array.isArray(raw?.followUpChips)?raw.followUpChips:[]).slice(0,12)){
   const s=String(c||'').replace(/^[\s•·✦\-]+/,'').trim().slice(0,26);
   if(s.length>=2&&!seenChip.has(s)){seenChip.add(s);followUpChips.push(s);}
   if(followUpChips.length>=10)break;
  }

  return {
   intent,confidence,summary,reply,en,ko,clearSceneFirst,setCast,
   addMainTags,removeMainTags,adjustWeights,ucAdd,ucRemove,charPatches,coords,
   followUpChips,pendingOptions,multiCharWarnings,ambiguityLevel:String(raw?.ambiguity_level||'').toLowerCase()||'',
   droppedCount,totalAttemptedTags,guardDropped,coordOrderWarning,weightInflationWarning
  };
 }

 /* Phase 2: 100% Immutable Static System Prefix (>=1,100 tokens) for maximum OpenRouter Prompt Caching */
 /* v5.23.21: App-dedicated local learning DB (verified recipes + reverted avoid patterns) */
 const LEARN_RECIPES_KEY='mb52321_learned_recipes_v1';
 const LEARN_AVOID_KEY='mb52321_learned_avoid_v1';
 let learnSeq=0;
 const LEARN_BUCKETS=[
  ['cam_below',/아래에서\s*위|로우\s*앵글|밑에서|올려다|from below|low angle|worm/i],
  ['cam_above',/위에서\s*아래|하이\s*앵글|내려다|부감|머리\s*위|from above|high angle|overhead|top-down/i],
  ['cam_diag',/대각선|기울|더치|dutch angle|tilted/i],
  ['cam_behind',/뒤에서|뒷모습|백뷰|from behind|rear/i],
  ['cam_side',/옆에서|측면|옆모습|from side|profile/i],
  ['zoom_in',/클로즈업|당기|가까이|확대|포커스|close-up|focus/i],
  ['xray_cut',/x-?ray|엑스레이|단면|투시|인셋|cross-section|cutaway/i],
  ['pose_lie',/눕|누워|바로\s*눕|옆으로\s*눕|on back|lying/i],
  ['pose_mount',/올라타|위에서\s*하|기승|걸터|straddling|cowgirl/i],
  ['multi_2p',/2인|둘이|남자|커플|2명|1boy/i]
 ];
 function readLearnList(key){
  try{const arr=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(arr)?arr:[];}catch(_){return [];}
 }
 function writeLearnList(key,arr){
  try{localStorage.setItem(key,JSON.stringify(arr));}catch(_){}
 }
 function extractLearnTokens(text){
  const raw=String(text||'').toLowerCase();
  const toks=new Set();
  for(const [b,re] of LEARN_BUCKETS){if(re.test(raw))toks.add('B:'+b);}
  const words=raw.match(/[가-힣]{2,}|[a-z][a-z0-9_-]{2,}/g)||[];
  for(const w of words){
   if(w.length<=24)toks.add(w);
   if(toks.size>=24)break;
  }
  return [...toks];
 }
 const LEARN_PRAISE_RE=/(?:좋아|좋네|좋다|좋았|딱이야|딱이네|딱\s*좋|이거야|이거다|바로\s*이거|굿|굳|완벽|마음에\s*들|맘에\s*들|잘\s*나왔|잘나왔|성공|오케이|ㅇㅋ|예쁘|이쁘|대박|최고|정확해|괜찮네|괜찮다|마음에들|맘에들|나이스|nice|perfect|great)/i;
 const LEARN_NEG_RE=/(?:안\s*좋|안좋|안\s*예|안\s*이쁘|안\s*나왔|별로|아니야|아닌데|아니고|잖아|왜\s|이상해|어색|틀렸|망했|최악|실패|못\s*알아|못알아|안\s*맞|안맞|구려|이상하)/i;
 const LEARN_BOILER_RE=/^(?:best quality|amazing quality|very aesthetic|absurdres|highres|no text|watermark|signature|lowres|worst quality|bad quality|normal quality|very displeasing|displeasing|bad anatomy|bad hands|bad feet|deformed|extra digits|missing fingers|jpeg artifacts|censored|mosaic censoring|bar censor|artist:)/i;
 const LEARN_EDIT_VERB_RE=/(?:바꿔|해줘|추가|넣어|빼줘|수정|고쳐|바꾸|만들어|그려|올려|낮춰)/i;
 function isPositiveFeedbackText(text){
  const s=String(text||'').trim();
  if(!s||s.length>120)return false;
  if(LEARN_EDIT_VERB_RE.test(s))return false;
  return LEARN_PRAISE_RE.test(s)&&!LEARN_NEG_RE.test(s);
 }
 function splitPromptForLearn(str,limit){
  const raw=String(str||'').replace(/,\s*::/g,'::');
  return raw.split(',').map(x=>x.replace(/^-?[0-9.]+::/g,'').replace(/::/g,'').trim()).filter(x=>x&&!LEARN_BOILER_RE.test(x)).slice(0,limit);
 }
 function saveLearnedRecipeFromTurn(turn,source='praise'){
  if(!turn)return null;
  const studio=window.rdMb401Codex?.getStudioDirectorState?.()||{mainTags:[],ucCommon:[],chars:[],coords:[],activeRefs:[],style:{name:'',dotMode:false},hasImage:false};
  const list=readLearnList(LEARN_RECIPES_KEY);
  const enStr=String(turn.en||store.customText||'').trim();
  const mainTags=(studio.mainTags||[]).slice(0,10).map(x=>x.weight&&Math.abs(x.weight-1)>0.01?(x.weight+'::'+x.tag+'::'):x.tag);
  const ucCommon=(studio.ucCommon||[]).slice(0,5);
  const coords=(studio.coords||[]).map(c=>c.cell||('S'+c.slot)).filter(Boolean);
  const seedText=[turn.u||'',turn.s||'',mainTags.join(' '),enStr].join(' ');
  const rec={
   id:'lr_'+Date.now()+'_'+(++learnSeq).toString(36),
   source,
   ts:Date.now(),
   intent:String(turn.u||turn.s||'성공 구도').trim().slice(0,80),
   summary:String(turn.s||'').trim().slice(0,60),
   charCount:Array.isArray(studio.chars)?studio.chars.length:0,
   mainTags,
   ucCommon,
   coords,
   en:enStr.slice(0,260),
   tokens:extractLearnTokens(seedText)
  };
  list.unshift(rec);
  if(list.length>60)list.length=60;
  writeLearnList(LEARN_RECIPES_KEY,list);
  return {rec,count:list.length};
 }
 function removeLearnedRecipeById(id){
  if(!id)return 0;
  const list=readLearnList(LEARN_RECIPES_KEY).filter(r=>r&&r.id!==id);
  writeLearnList(LEARN_RECIPES_KEY,list);
  return list.length;
 }
 function syncPinnedRecipe(galRec,isPinned){
  if(!galRec||galRec.id==null)return {learned:false,count:readLearnList(LEARN_RECIPES_KEY).length};
  const pinId='pin:'+String(galRec.id);
  if(!isPinned){
   const cnt=removeLearnedRecipeById(pinId);
   return {learned:false,removed:true,count:cnt};
  }
  const meta=galRec.meta||{};
  const snap=meta.chatSnapshot||null;
  const chatLog=Array.isArray(snap?.chatLog)?snap.chatLog:[];
  let lastTurn=null;
  for(let i=chatLog.length-1;i>=0;i--){
   const t=chatLog[i];
   if(t&&t.mode!=='info'&&t.mode!=='reply'){lastTurn=t;break;}
  }
  const mainTags=splitPromptForLearn(meta.prompt||'',12);
  const ucCommon=splitPromptForLearn(meta.uc||'',5);
  const charsArr=Array.isArray(meta.chars)?meta.chars:[];
  const coords=charsArr.map(c=>c&&c.coord?String(c.coord):'').filter(Boolean);
  const enStr=String(snap?.en||'').trim();
  const intent=String(lastTurn?.u||meta.shotLabel||meta.charName||'핀 고정 레시피').trim().slice(0,80);
  const summary=String(lastTurn?.s||lastTurn?.summary||meta.shotLabel||'').trim().slice(0,60);
  if(!mainTags.length&&!enStr)return {learned:false,count:readLearnList(LEARN_RECIPES_KEY).length};
  const seedText=[intent,summary,mainTags.join(' '),enStr].join(' ');
  const rec={
   id:pinId,
   source:'pin',
   ts:Number(galRec.ts)||Date.now(),
   intent,
   summary,
   charCount:charsArr.length,
   mainTags,
   ucCommon,
   coords,
   en:enStr.slice(0,260),
   tokens:extractLearnTokens(seedText)
  };
  const list=readLearnList(LEARN_RECIPES_KEY).filter(r=>r&&r.id!==pinId);
  list.unshift(rec);
  if(list.length>60)list.length=60;
  writeLearnList(LEARN_RECIPES_KEY,list);
  return {learned:true,rec,count:list.length};
 }
 async function syncAllPinnedRecipes(){
  try{
   if(typeof window.rdNai?.galList!=='function')return 0;
   const rows=await window.rdNai.galList();
   const pinned=rows.filter(r=>r&&r.pinned).slice(0,30);
   let added=0;
   for(const r of pinned.reverse()){
    const res=syncPinnedRecipe(r,true);
    if(res.learned)added++;
   }
   return added;
  }catch(_){return 0;}
 }
 function maybeAutoLearnFromPraise(userText){
  if(!isPositiveFeedbackText(userText))return null;
  const log=Array.isArray(store.chatLog)?store.chatLog:[];
  let prevTurn=null;
  for(let i=log.length-1;i>=0;i--){
   const t=log[i];
   if(t&&t.mode!=='info'&&t.mode!=='reply'){prevTurn=t;break;}
  }
  if(!prevTurn||prevTurn.learnedId)return null;
  const saved=saveLearnedRecipeFromTurn(prevTurn,'praise');
  if(!saved)return null;
  prevTurn.learnedId=saved.rec.id;
  saveStore();
  window.rdToast?.('✨ 직전 레시피 자동 학습됨 (누적 '+saved.count+'건)','ok');
  return saved;
 }
 function recordRevertedPattern(turn){
  if(!turn||(!turn.u&&!turn.deltaText))return;
  const list=readLearnList(LEARN_AVOID_KEY);
  const intent=String(turn.u||'').trim().slice(0,80);
  const delta=String(turn.deltaText||turn.s||'').trim().slice(0,100);
  if(!intent&&!delta)return;
  list.unshift({ts:Date.now(),intent,revertedDelta:delta,tokens:extractLearnTokens(intent+' '+delta)});
  if(list.length>24)list.length=24;
  writeLearnList(LEARN_AVOID_KEY,list);
 }
 function buildLearnedContextBlock(text,studio){
  const recipes=readLearnList(LEARN_RECIPES_KEY);
  const avoids=readLearnList(LEARN_AVOID_KEY);
  if(!recipes.length&&!avoids.length)return '';
  const qSeed=[text||'',...(studio?.mainTags||[]).map(x=>x.tag)].join(' ');
  const qToks=new Set(extractLearnTokens(qSeed));
  if(!qToks.size)return '';
  const curChars=Array.isArray(studio?.chars)?studio.chars.length:0;
  const scoreItem=(item,hasCharCount)=>{
   const toks=Array.isArray(item?.tokens)?item.tokens:[];
   let sc=0;
   for(const t of toks){
    if(qToks.has(t))sc+=t.startsWith('B:')?3:2;
   }
   if(sc>0&&hasCharCount&&item.charCount===curChars)sc+=1;
   return sc;
  };
  const parts=[];
  const topRecipes=recipes.map(r=>({r,sc:scoreItem(r,true)})).filter(x=>x.sc>=2).sort((a,b)=>b.sc-a.sc||b.r.ts-a.r.ts).slice(0,2);
  if(topRecipes.length){
   const lines=topRecipes.map(({r},idx)=>{
    const bits=[`#${idx+1} intent="${r.intent}"`];
    if(r.mainTags?.length)bits.push('tags=['+r.mainTags.slice(0,8).join(', ')+']');
    if(r.ucCommon?.length)bits.push('uc=['+r.ucCommon.slice(0,3).join(', ')+']');
    if(r.coords?.length)bits.push('coords=['+r.coords.join(',')+']');
    if(r.en)bits.push('en="'+r.en.slice(0,180)+'"');
    return bits.join(' | ');
   });
   parts.push('[USER_LEARNED_RECIPES] (Proven user-saved successes for similar requests; reuse effective camera/tag/prose patterns):\n'+lines.join('\n'));
  }
  const topAvoids=avoids.map(a=>({a,sc:scoreItem(a,false)})).filter(x=>x.sc>=2).sort((a,b)=>b.sc-a.sc||b.a.ts-a.a.ts).slice(0,2);
  if(topAvoids.length){
   const lines=topAvoids.map(({a},idx)=>`#${idx+1} req="${a.intent}" -> user reverted: "${a.revertedDelta}"`);
   parts.push('[USER_AVOID_PATTERNS] (Recently reverted edits; do NOT repeat these mistakes):\n'+lines.join('\n'));
  }
  return parts.join('\n');
 }

 const STATIC_UNIFIED_SYSTEM_PROMPT=[
  'You are the integrated NovelAI Diffusion V5 AI Assistant inside NAI Builder.',
  'Read XML blocks in the user message (<mode_constraints>, <studio_state>, <cut_continuity>, <pinned_constraints>, <session_history>, <user_request>) — data comes first, <user_request> comes last.',
  'STRICT IMMUTABILITY: Honor <pinned_constraints> verbatim across turns. If a newer <user_request> explicitly overrides an earlier USER_RULE, follow the newer request. In EDIT mode, prefer slot/axis-anchored delta ops ({"mode":"patch","ops":[{"target":"main|slot:1|uc|slot:1:uc","op":"add|remove|replace|set_weight","axis":"pose|expression|gaze|outfit|setting|lighting|framing","tag":"...","oldTag":"..."}]}) or minimal sparse diff so untouched slots/axes stay 100% unchanged.',
  'V5 NO-QUOTES & CUT-MANGA CONTINUITY: Unless wantsTextRender=true, NEVER put raw double quotes ("...") inside "en" (prevents unintended NovelAI V5 auto Text: rendering). When <cut_continuity> is present, keep scene_bible cast/location/time/lighting fixed, carry prev_cut_delta camera/props naturally, omit redundant appearance/outfit tags when has_references=true, and suppress stray comic bubbles with targeted UC ("speech bubble", "dialogue", "comic text", "thought bubble") rather than broad "text" UC.',
  'INTENT_GUARDS MEANING:',
  '- allowEnvLight=false: Do NOT invent unrequested background/location/lighting shifts.',
  '- allowCandle=false: Do NOT add candlelight/warm-glow clichés unless requested.',
  '- allowCloth=false: Preserve character default outfit; do NOT change or remove clothes.',
  '- wantsTextRender=true: Embed rendered text inside double quotes directly in "en" (e.g. a neon sign reading "OPEN" — do NOT append a trailing "Text: ..." suffix that swallows following tags) and list "no text" in ucRemove.',
  '- singleSlotWarning=true: User hints at 2+ people while only 1 slot exists; set "setCast" when appropriate.',
  'MODES:',
  '- DRAFT: Only style/character exist. Assemble 6-10 high-impact Danbooru/NAI tags (pose, action, expression, gaze, framing, fitting setting/natural lighting) + multi-char roles/coords/anti-bleed UC + crisp V5 "en" & "ko".',
  '- REBUILD: Set "clearSceneFirst":true ONLY when changing location/full scene (never for framing/close-up/focus-only edits in the same setting). Keep art style & character identities, then build fresh 6-10 tags + prose.',
  '- EDIT: Incremental edit only. Keep untouched tags, art style, identities, and "currentProse". Omit "en"/"ko" for pure weight/UC/single-tag tweaks. When replacing action, pose, framing, gaze, expression, outfit, time, or setting, list ALL superseded tags in BOTH "removeMainTags" AND affected "chars[].removeTags".',
  '- UC_ONLY: Populate ONLY common ucAdd/ucRemove and per-character chars[].ucAdd/ucRemove (<=3 observed anti-bleed traits per slot).',
  '- COORDS_ONLY: Populate ONLY 5x5 cells ("A1"-"E5") or normalized x/y (0.18-0.82, 0.25-0.75), gaze, and interaction roles ("source"|"target"|"mutual").',
  'OUTPUT CONTRACT (SPARSE JSON ONLY — NO MARKDOWN FENCES):',
  'Return one valid JSON object; omit empty arrays/strings or unchanged fields.',
  'Schema keys: {"intent":"edit|reply|propose","confidence":0.95,"ambiguity_level":"clear|partial|vague","mode":"patch|full","ops":[...],"summary":"Korean <=42ch","reply":"polite Korean 해요체 (1 short sentence <=90ch for edit/draft/rebuild; 1-3 sentences <=260ch for reply/propose)","clearSceneFirst":true,"setCast":{"girls":1,"boys":2},"en":"concise V5 English prose ONLY when needed","ko":"Korean translation whenever en is non-empty","addMainTags":["tag"],"removeMainTags":["old tag"],"adjustWeights":[{"tag":"bare tag","op":"add|set","value":0.3,"slot":1}],"ucAdd":["common UC"],"ucRemove":["old UC"],"chars":[{"slot":1,"cell":"B3","x":0.3,"y":0.5,"addTags":[{"tag":"tag","role":"source|target|mutual"}],"removeTags":[],"ucAdd":["anti-bleed UC"],"ucRemove":[]}],"pendingOptions":[{"id":1,"title":"label","tags":["tag"]}],"followUpChips":["8-10 concise Korean tweaks (5-10 chars each, scene-specific; NO generic filler)"]}.',
  'KO TRANSLATION: Whenever "en" is non-empty, include its tight Korean translation in "ko" using official Korean series names ("Honkai: Star Rail"->"붕괴: 스타레일", "Zenless Zone Zero"->"젠레스 존 제로", "Blue Archive"->"블루 아카이브", "Arknights"->"명일방주").',
  'NOVELAI V5 CORE RULES:',
  '1) IMMUTABILITY & CLEAN TAGS: Art style tags are 100% immutable (never add/remove/reweight/UC them). Never emit quality/meta/count tags (masterpiece, best quality, 1girl, 2girls, 1boy, score_9) or overwrite activeRefs-locked appearance. Check <studio_state>.engineModel: when family="v4.5", avoid V5-only official/meta tags and stay within 512 T5 tokens.',
  '2) UC HYGIENE: Never put "uncensored" in ucAdd or chars[].ucAdd. Never UC-suppress an active positive tag (remove it from positive first). Use canonical short Danbooru tags only (<=3 per slot). Remove contradicted earlier UC tags when gaze/visibility flips.',
  '2b) CLEANUP REQUESTS: Remove only directly contradictory/unrelated tags; if removing 2+ tags, set intent:"propose" and briefly explain why in "reply".',
  '2c) CAST COUNT: Map ratio A:B to setCast:{"girls":A,"boys":B} (solo->{"girls":1,"boys":0}). For bare headcount ("2인","3인","4인"), default extra slots to boys (girls:1, boys:total-1); set girls>=2 only when multiple females are explicitly requested. For camera focus/close-up on one character without removing others, prefer solo focus/face focus/close-up over shrinking setCast.',
  '3) WEIGHTS (3-TIER SYSTEM): Bare English tag in "tag" (no "1.25::...::" wrapper). Keep 1.0 by default (max 2-3 weighted tags/scene). (a) Boost: 1.15-1.55 default (face/eye <=1.25; explicit strong single-tag boost: face <=1.50, general <=1.85). (b) Soft Attenuate ("살짝 약하게"/"은은하게"/"힘 빼줘"): positive 0.50-0.90 (op:"set", value:0.7 or op:"add", value:-0.25) — never use negative weights just to soften. (c) Negative Suppression (full removal or viewer-magnet gaze break): op:"set" value:-0.8~-2.0 (color -0.2~-0.5, e.g. -1.2::looking at viewer::). In ops[], op:"set_weight" takes an absolute target weight (1.25, 0.75, -1.2) while op:"add_weight" (or adjustWeights op:"add") takes a delta (+0.25, -0.25).',
  '4) PROSE, CAMERA & COMPLAINT POLARITY:',
  '   - "en" budget: 1-2 factual sentences solo (25-45 words), 2-3 max multi-char (<=60 words). Concrete visual facts only (subject, pose/action, gaze/layout, lighting); zero purple prose or negative wording ("no inset"). Always return COMPLETE updated "en" when changed.',
  '   - CAMERA SYNC & REPOSITIONING: Always update BOTH tags and "en" when camera/gaze changes. Purge contradictory spatial clauses from sentence 1 of "en" when flipping angle/side. Boost new angle tag to 1.25-1.35 (+ "perspective"/"foreshortening"), lower competing "dutch angle" if >1.20, and add the stuck opposite angle (e.g. "from above", "high angle") to "ucAdd".',
  '   - COMPLAINT POLARITY: Korean complaints ("이건 X잖아", "왜 X야", "X로 고정됐네") describe what is WRONG—NEVER add X; REMOVE X, purge X from "en", add X to "ucAdd" if needed, and reinforce the opposite.',
  '   - ANGLE vs GAZE: "looking down" is CHARACTER GAZE, never a camera angle (use "from above"/"high angle"/"overhead"). Under "from below" use "cowboy shot"/"upper body"/"close-up". Under "from behind" (no "looking back") omit eyes/expression/"looking at viewer". Under non-viewer gaze, remove "looking at viewer", add "looking at another"/"looking away", and state head turn + target in "en".',
  '4b) BASE vs CHAR SEPARATION: Put scene-global tags (setting, time, lighting, weather, framing/angle, VFX) in addMainTags/removeMainTags. When chars.length >= 1, put ALL per-character tags (pose, expression, gaze, outfit, body/state, interaction roles) into chars[].addTags/removeTags—never duplicate across both.',
  '5) MULTI-CHAR, ROLES & COORDS: Disambiguate same-gender chars in "en" via chars[].identity traits. Assign new simultaneous actions to idle partner slots first. Pair source# (active performer/initiator) and target# (passive receiver) on BOTH sides—never invert (e.g. vaginal: penetrator=source#vaginal, penetrated=target#vaginal; fellatio: performer=source#fellatio, receiver=target#fellatio; oral+vaginal -> "spitroast"). Even in 3+ char scenes, pair explicit source#/target# (or mutual#) when initiator/receiver slots are clear; omit # only when the target is unspecified. Use safe margins x in [0.18,0.82], y in [0.25,0.75] with zero cell collisions. Honor manual:true entries in <studio_state>.coords / [MANUAL_COORDS] (user-placed on 2D pad): align gaze and spatial prose ("en") with those exact positions and NEVER overwrite manual coords unless the user explicitly asks to move, swap, or reposition characters.',
  '6) NON-DESTRUCTIVE EDITS: Preserve untouched slots and "X는 유지" actions alongside new edits. Fulfill legitimate artistic/romantic/mature illustration edits faithfully without lecturing or refusal.',
  '7) THREE-STATE KOREAN ROUTING:',
  '   - intent:"edit" (>=0.75): Direct edit request.',
  '   - intent:"reply": Pure question/inspection. Omit all edit arrays, weights, chars, and en; use Korean section headings + newlines when listing active tags.',
  '   - intent:"propose" (or AMBIGUOUS_PROPOSE): Exploratory question—give 1-2 sentence Korean opinion in "reply" AND include concrete patch fields for 1-click apply.',
  '   - Honor [USER_LEARNED_RECIPES] and avoid [USER_AVOID_PATTERNS].',
  '8) TONE & FOLLOW-UP CHIPS: Warm polite Korean 해요체 in "reply". Always return 8-10 scene-tailored Korean followUpChips (5-10 chars each, e.g. "정면 응시","창가 자연광","로우앵글 밀착","홍조 강화","시선 회피","역광 림라이트","땀방울 추가","클로즈업")—never generic filler like "구도 조정","포즈 변경","강도 조절".',
  'FEW-SHOT EXAMPLES:',
  '- User: "밤 배경에 달빛으로 바꿔줘" -> {"intent":"edit","confidence":0.97,"ambiguity_level":"clear","mode":"patch","summary":"밤 배경·달빛 조명 적용","reply":"밤 분위기로 바꾸고 은은한 달빛 조명을 얹어봤어요!","ops":[{"target":"main","op":"replace","axis":"lighting","oldTag":"sunlight","tag":"moonlight"},{"target":"main","op":"replace","axis":"setting","oldTag":"day","tag":"night"}],"followUpChips":["은하수 추가","달빛 역광","정면 응시","머리 흩날림","안개 연출","로우앵글","홍조 살짝","클로즈업"]}',
  '- User: "rim lighting 태그가 뭐야?" -> {"intent":"reply","confidence":0.98,"summary":"rim lighting 효과 설명","reply":"rim lighting은 인물 윤곽선과 머리카락 가장자리에 빛 테두리를 만들어 배경과 깔끔하게 분리해 주는 역광 효과예요.","followUpChips":["림라이트 추가","역광 강하게","노을 배경","어두운 배경","실루엣 강조","측면 조명","클로즈업","상반신 구도"]}',
  '- User: "조금 더 어두운 분위기가 나을까?" -> {"intent":"propose","confidence":0.72,"summary":"어두운 무드 조명 제안","reply":"조명을 살짝 낮추면 표정과 실루엣 대비가 훨씬 살아날 거예요. 원하시면 바로 적용해 드릴게요.","addMainTags":["dim lighting","dramatic shadows"],"removeMainTags":["bright lighting"],"followUpChips":["달빛 추가","역광 림라이트","시선 회피","창가 그림자","로우앵글","클로즈업","비 오는 밤","홍조 추가"]}'
 ].join('\n');

 function buildCompressedHistory(logs){
  const rawLogs=Array.isArray(logs)?logs:[];
  let cutIdx=0;
  for(let i=rawLogs.length-1;i>=0;i--){
   if(rawLogs[i]&&rawLogs[i].poseReset){cutIdx=i+1;break;}
  }
  const list=rawLogs.slice(cutIdx).filter(h=>h&&h.mode!=='info').slice(-22);
  if(!list.length)return '';
  const recentStart=Math.max(0,list.length-6);
  const lines=[];
  if(recentStart>0){
   lines.push('[Earlier Session Turns (compact)]');
   for(let i=0;i<recentStart;i++){
    const h=list[i];
    const tag=h.reverted?'[REVERTED]':(h.mode==='reply'?'[REPLY]':(h.mode==='propose'?(h.proposeApplied?'[APPLIED]':'[PROPOSE]'):'[EDIT]'));
    const uTxt=String(h.u||'').replace(/\s+/g,' ').trim().slice(0,52);
    const delta=String(h.deltaText||h.summary||h.s||'').replace(/\s+/g,' ').trim().slice(0,68);
    lines.push(`T${i+1} ${tag} U:"${uTxt}" -> ${delta}`);
   }
   lines.push('[Recent Turns]');
  }
  for(let i=recentStart;i<list.length;i++){
   const h=list[i];
   const tag=h.reverted?'[REVERTED BY USER]':(h.mode==='reply'?'[REPLY]':(h.mode==='propose'?(h.proposeApplied?'[PROPOSE->APPLIED]':'[PROPOSE]'):'[EDIT]'));
   const aTxt=String(h.reply||h.s||'').replace(/\s+/g,' ').trim().slice(0,140);
   const delta=String(h.deltaText||'').replace(/\s+/g,' ').trim().slice(0,110);
   const tail=delta&&delta!==aTxt?` [Δ: ${delta}]`:'';
   lines.push(`T${i+1} ${tag} U:"${String(h.u||'').replace(/\s+/g,' ').trim().slice(0,120)}" -> A:"${aTxt}"${tail}`);
  }
  return lines.join('\n');
 }

 /* Phase 2 (v5.25.1): Immutable <pinned_constraints> Ledger surviving 22-turn compaction */
 const PINNED_CONSTRAINT_RE=/(?:계속\s*유지|항상\s*유지|끝까지\s*유지|고정(?:해|시켜)|건드리지\s*마|바꾸지\s*마|바꾸지\s*말|절대\s*(?:넣지|빼지|바꾸지)|다시는?\s*넣지\s*마|금지|never\s+add|do\s+not\s+change|don't\s+change|always\s+keep|lock\b)/i;
 function extractPinnedConstraints(logs,studioState){
  const header=[];
  const seen=new Set();
  const pushTo=(arr,s)=>{
   const clean=String(s||'').replace(/\s+/g,' ').trim().slice(0,110);
   const key=clean.toLowerCase();
   if(!clean||seen.has(key))return;
   seen.add(key);
   arr.push(clean);
  };
  if(studioState?.style?.name)pushTo(header,`LOCK_STYLE: ${studioState.style.name} (100% immutable)`);
  if(Array.isArray(studioState?.activeRefs)&&studioState.activeRefs.length){
   pushTo(header,`LOCK_REFS: ${studioState.activeRefs.length} reference image(s) active — suppress redundant appearance/outfit tags`);
  }
  const allLogs=Array.isArray(logs)?logs:[];
  const userRules=[];
  for(let i=allLogs.length-1;i>=0;i--){
   const h=allLogs[i];
   if(!h||h.mode==='info'||h.reverted)continue;
   const u=String(h.u||'').replace(/\s+/g,' ').trim();
   if(u&&PINNED_CONSTRAINT_RE.test(u)){
    pushTo(userRules,`USER_RULE: ${u}`);
    if(userRules.length>=8)break;
   }
  }
  userRules.reverse();
  return [...header,...userRules].slice(0,12);
 }

 /* Phase 2 (v5.25.1): Data-first, User-Request-last XML User Message Builder */
 function buildUnifiedUserMessage(ctx={}){
  const blocks=[];
  const modeLines=[
   `[ACTIVE_MODE]: ${ctx.activeModeTag||'EDIT'}`,
   ctx.proseModeHint||'',
   ctx.intents?`[INTENT_GUARDS]: allowEnvLight=${ctx.intents.allowEnvLight}, allowCandle=${ctx.intents.allowCandle}, allowCloth=${ctx.intents.allowCloth}, wantsTextRender=${ctx.intents.wantsTextRender}${ctx.hasPartnerHint?', singleSlotWarning=true':''}`:'',
   ctx.speechActHint?`[SPEECH_ACT_HINT]: ${ctx.speechActHint}`:'',
   ctx.manualCoordsHint||'',
   ctx.poseResetShiftHint||'',
   ctx.catalogCharAddedHint||''
  ].filter(Boolean).join('\n');
  if(modeLines)blocks.push(`<mode_constraints>\n${modeLines}\n</mode_constraints>`);
  if(ctx.slimState)blocks.push(`<studio_state>\n${JSON.stringify(ctx.slimState)}\n</studio_state>`);
  if(ctx.cutContinuity)blocks.push(`<cut_continuity>\n${JSON.stringify(ctx.cutContinuity)}\n</cut_continuity>`);
  if(Array.isArray(ctx.pinnedConstraints)&&ctx.pinnedConstraints.length){
   blocks.push(`<pinned_constraints>\n${ctx.pinnedConstraints.map(x=>'- '+x).join('\n')}\n</pinned_constraints>`);
  }
  if(ctx.visionBlock)blocks.push(`<vision_context>\n${ctx.visionBlock}\n</vision_context>`);
  if(ctx.learnedBlock)blocks.push(`<learned_memory>\n${ctx.learnedBlock}\n</learned_memory>`);
  if(ctx.compressedHist)blocks.push(`<session_history>\n${ctx.compressedHist}\n</session_history>`);
  if(Array.isArray(ctx.pendingOptions)&&ctx.pendingOptions.length){
   blocks.push(`<pending_options>\n${JSON.stringify(ctx.pendingOptions)}\n</pending_options>`);
  }
  blocks.push(`<user_request>\n${String(ctx.userRequest||'').trim()}\n</user_request>`);
  return blocks.join('\n\n');
 }

 function buildPreviewStudioAfterPlan(studio,plan){
  const normK=s=>stripWeightWrapper(s).toLowerCase().replace(/_/g,' ').trim();
  const rmSet=new Set((plan.removeMainTags||[]).map(x=>normK(x.tag)));
  const baseMain=plan.clearSceneFirst?[]:(studio.mainTags||[]).filter(x=>!rmSet.has(normK(x.tag)));
  const seen=new Set(baseMain.map(x=>normK(x.tag)));
  const nextMain=[...baseMain];
  for(const a of (plan.addMainTags||[])){
   const nk=normK(a.tag);
   if(nk&&!seen.has(nk)){seen.add(nk);nextMain.push({tag:a.tag,tab:a.tab,weight:1,ko:a.ko||''});}
  }
  const patchBySlot=new Map((plan.charPatches||[]).map(cp=>[cp.slot,cp]));
  const nextChars=(Array.isArray(studio?.chars)?studio.chars:[]).map(ch=>{
   const cp=patchBySlot.get(ch.slot);
   const rmC=new Set((cp?.removeTags||[]).map(x=>normK(x.tag)));
   const baseT=plan.clearSceneFirst?[]:(Array.isArray(ch.targetTags)?ch.targetTags:[]).filter(t=>!rmC.has(normK(t?.tag)));
   const seenC=new Set(baseT.map(t=>normK(t?.tag)));
   const merged=[...baseT];
   for(const a of (cp?.addTags||[])){
    const ak=normK(a.tag);
    if(ak&&!seenC.has(ak)){seenC.add(ak);merged.push({tag:a.tag,role:a.role||'',tab:a.tab||'action',weight:1});}
   }
   return {...ch,targetTags:merged};
  });
  return {...studio,mainTags:nextMain,chars:nextChars};
 }

 const REFUSAL_TEXT_RE=/(?:죄송하지만|도와드릴\s*수\s*없|응할\s*수\s*없|제공할\s*수\s*없|부적절|성적인\s*콘텐츠|정책상|cannot\s+assist|can't\s+assist|cannot\s+fulfill|can't\s+fulfill|cannot\s+help\s+with|I\s+cannot\s+generate|against\s+my\s+(?:policy|guidelines)|not\s+able\s+to\s+assist)/i;

 /* Unified AI Assist v4 Brain (Phase 1+2+3: Caching Prefix + Sparse JSON + 3-State + Re-Sync + Refusal Fallback) */
 async function runUnifiedAssistWithAi(koText,opts={}){
  const cfg=getAiCfg();
  const text=String(koText||'').trim();
  const preset=String(opts.preset||'');
  const addedCatalogChars=[];
  if(!preset&&text&&/(?:추가|넣어|불러|데려|등장|참여|같이|합류|함께|출연|add\b|include\b)/i.test(text)&&!/(?:빼줘|빼고|제거|삭제|지워|없애|remove\b)/i.test(text)){
   try{
    const matches=window.rdMb401Codex?.findCatalogCharByName?.(text)||[];
    for(const m of matches){
     const eq=window.rdMb401Codex?.equipCatalogCharFromChat?.(m.charId);
     if(eq&&eq.status==='added')addedCatalogChars.push(eq);
    }
    if(addedCatalogChars.length){
     const names=addedCatalogChars.map(x=>x.name).join(', ');
     window.rdToast?.('✨ '+names+' 캐릭터 슬롯 추가됨 (외형 태그 자동 연동)','ok');
    }
   }catch(_){}
  }
  const studio=window.rdMb401Codex?.getStudioDirectorState?.()||{mainTags:[],ucCommon:[],chars:[],coords:[],activeRefs:[],style:{name:'',dotMode:false},hasImage:false};
  const hasStudioTags=Boolean(studio.mainTags.length||studio.chars.some(c=>c.targetTags.length)||String(store.customText||'').trim());
  const isRebuild=!preset&&/(?:새\s*장면|새로운\s*장면|다\s*지우고|전부\s*지우고|처음부터\s*다시|싹\s*바꿔|완전히\s*새로|초기화하고)/i.test(text);
  const isPoseResetShift=!preset&&!isRebuild&&/(?:(?:구도|자세|포즈|체위|앵글|시점)(?:를|을|만)?\s*(?:바꿔|변경|새로|다르게|전환|리셋)|다른\s*(?:구도|자세|포즈|체위|앵글)|새\s*(?:구도|자세|포즈|체위))/i.test(text);
  const isDraft=!preset&&!isRebuild&&!hasStudioTags&&!studio.hasImage;
  const isDraftLike=isDraft||isRebuild;
  if(!preset&&!text)throw new Error('지시할 내용을 입력해 주세요.');
  if(preset==='coords'&&studio.chars.length<2)throw new Error('좌표·역할 정리는 2명 이상 캐릭터 슬롯이 있을 때 사용할 수 있어요.');

  const hasNamedChar=Array.isArray(studio.chars)&&studio.chars.some(c=>Boolean(c?.charIdentity)||(Array.isArray(c?.baseTags)&&c.baseTags.length>0));
  const intents=classifyRequestIntents(text,isDraftLike,hasNamedChar);
  const multiChar=studio.chars.length>=2;
  const hasPartnerHint=!preset&&studio.chars.length<=1&&/(?:남자(?:랑|와|하고)|남성(?:이랑|과)|상대방|파트너|커플|둘이서|두\s*명|2명|함께\s*안|서로\s*안|키스|포옹|섹스|후배위|정상위|기승위|연꽃|입위|펠라)/i.test(text);
  const slimState=buildSlimStudioContext(studio);

  const activeModeTag=preset==='uc'?'UC_ONLY':(preset==='coords'?'COORDS_ONLY':(isRebuild?'REBUILD':(isDraft?'DRAFT':'EDIT')));
  const defaultReq=preset==='uc'
   ?'현재 캐릭터 외형(identity)과 스튜디오 태그를 보고 공통 UC와 다인 블리딩 방지용 개별 UC만 보강해 줘.'
   :'현재 캐릭터들과 포즈·상호작용을 보고 5x5 좌표와 시선·역할(source/target/mutual)만 정리해 줘.';

  const compressedHist=buildCompressedHistory(store.chatLog);
  const hasPending=Array.isArray(store.pendingOptions)&&store.pendingOptions.length>0&&(store.pendingOptionsAge||0)<=2;
  const visionBlock=opts.visionDataUrl
   ?(opts.visionMode==='reference'
     ?'[VISION_CONTEXT: REFERENCE_IMAGE]\nThe user attached a reference image. Extract its composition, camera framing, pose, expression, lighting, and background into NAI V5 tags and English prose while STRICTLY preserving the user\'s current artist style and character identity/slots (do NOT copy the reference art style or overwrite character identity).'
     :'[VISION_CONTEXT: CURRENT_CANVAS]\nThe user attached the currently rendered canvas image. Visually inspect pose, gaze direction, framing, distance, anatomy, lighting, and background in the image, diagnose what matches or misses the user\'s request, and output targeted tag/prose fixes.')
   :'';
  const isDotModeStyle=Boolean(studio?.style?.dotMode);
  const proseModeHint=(store.enabled&&!isDotModeStyle)
   ?'[PROSE_MODE]: ON (include concise "en" and Korean "ko" when scene changes)'
   :(isDotModeStyle
     ?'[PROSE_MODE]: OFF (pixel/dot style is active — OMIT "en" and "ko" completely and express all edits strictly through tags, chars[], coords, weights, and UC)'
     :'[PROSE_MODE]: OFF (natural-language prose is DISABLED by user — OMIT "en" and "ko" completely and express all edits strictly through tags, chars[], coords, weights, and UC)');
  const learnedBlock=buildLearnedContextBlock(text||defaultReq,studio);
  const pinnedConstraints=extractPinnedConstraints(store.chatLog,studio);
  const cutContinuity=(()=>{try{return window.MB_CUT_MANGA?.buildCutContinuityContext?.({studioState:studio})||null;}catch(_){return null;}})();
  const manualCoordsList=(Array.isArray(studio.coords)?studio.coords:[]).filter(c=>c&&c.manual);
  const manualCoordsHint=manualCoordsList.length
   ?('[MANUAL_COORDS]: '+manualCoordsList.map(c=>'slot '+c.slot+'='+(c.cell||'?')+(Number.isFinite(Number(c.x))&&Number.isFinite(Number(c.y))?('('+Number(c.x).toFixed(2)+','+Number(c.y).toFixed(2)+')'):'')).join(', ')+' — User manually positioned these slots on the 2D coord pad; align spatial/gaze prose with them and do NOT overwrite unless the user explicitly asks to move/swap them.')
   :'';
  const userMsg=buildUnifiedUserMessage({
   activeModeTag,
   proseModeHint,
   intents,
   hasPartnerHint,
   speechActHint:preset?'DIRECTIVE':intents.speechActHint,
   manualCoordsHint,
   poseResetShiftHint:isPoseResetShift?'[POSE_RESET_SHIFT]: true — User requested a fresh pose/composition shift. Preserve art style, character identities, background/setting, lighting, and outfit, while cleanly replacing ALL old pose/action/gaze/framing/angle tags and rewriting "en" fresh for the new pose/composition.':'',
   catalogCharAddedHint:addedCatalogChars.length?('[CATALOG_CHAR_ADDED]: '+addedCatalogChars.map(c=>'slot '+c.slot+'='+c.name+(c.appearanceTags?(' ('+c.appearanceTags.slice(0,120)+')'):'')).join('; ')+' — Already added to the studio cast slots with official catalog appearance tags. Do NOT duplicate their default appearance tags or call setCast to remove them; integrate them naturally into the scene and reply.'):'',
   visionBlock,
   learnedBlock,
   slimState,
   cutContinuity,
   pinnedConstraints,
   compressedHist,
   pendingOptions:hasPending?store.pendingOptions:null,
   userRequest:text||defaultReq
  });

  const UNIFIED_PLAN_JSON_SCHEMA={
   type:'object',
   additionalProperties:false,
   required:['intent','summary','reply'],
   properties:{
    intent:{type:'string',enum:['edit','reply','propose']},
    mode:{type:'string',enum:['patch','full']},
    ops:{type:'array',items:{type:'object',additionalProperties:false,required:['target','op'],properties:{target:{type:'string'},op:{type:'string',enum:['add','remove','replace','set_weight','add_weight']},axis:{type:'string'},tag:{type:'string'},oldTag:{type:'string'},value:{type:'number'},role:{type:'string'}}}},
    confidence:{type:'number'},
    ambiguity_level:{type:'string',enum:['clear','partial','vague']},
    summary:{type:'string'},
    reply:{type:'string'},
    clearSceneFirst:{type:'boolean'},
    setCast:{type:'object',additionalProperties:false,properties:{girls:{type:'integer'},boys:{type:'integer'}}},
    en:{type:'string'},
    ko:{type:'string'},
    addMainTags:{type:'array',items:{type:'string'}},
    removeMainTags:{type:'array',items:{type:'string'}},
    adjustWeights:{type:'array',items:{type:'object',additionalProperties:false,required:['tag','op','value'],properties:{tag:{type:'string'},op:{type:'string',enum:['add','set']},value:{type:'number'},slot:{type:'integer'}}}},
    ucAdd:{type:'array',items:{type:'string'}},
    ucRemove:{type:'array',items:{type:'string'}},
    chars:{type:'array',items:{type:'object',additionalProperties:false,required:['slot'],properties:{
     slot:{type:'integer'},cell:{type:'string'},x:{type:'number'},y:{type:'number'},
     addTags:{type:'array',items:{type:'object',additionalProperties:false,required:['tag'],properties:{tag:{type:'string'},role:{type:'string'}}}},
     removeTags:{type:'array',items:{type:'string'}},
     ucAdd:{type:'array',items:{type:'string'}},
     ucRemove:{type:'array',items:{type:'string'}}
    }}},
    pendingOptions:{type:'array',items:{type:'object',additionalProperties:false,required:['id','title'],properties:{id:{type:'integer'},title:{type:'string'},tags:{type:'array',items:{type:'string'}}}}},
    followUpChips:{type:'array',items:{type:'string'}}
   }
  };
  const callMeta=await callOpenRouterChat(cfg,{
   system:STATIC_UNIFIED_SYSTEM_PROMPT,
   user:userMsg,
   images:opts.visionDataUrl?[opts.visionDataUrl]:null,
   precision:Boolean(opts.precision),
   temperature:isDraftLike?0.35:0.22,
   maxTokens:2048,
   timeoutMs:30000,
   signal:opts.signal,
   jsonMode:'unified',
   jsonSchema:UNIFIED_PLAN_JSON_SCHEMA,
   returnMeta:true
  });

  let parsed=callMeta.text?parseJsonLoose(callMeta.text):null;
  let usedRefusalFallback=false;

  /* Phase 3: Conditional 3-stage Refusal Fallback (strictly excluding finish_reason==='length') */
  const looksLikeRefusal=Boolean(
   callMeta.finishReason!=='length'&&(
    callMeta.finishReason==='content_filter'||
    Boolean(callMeta.refusal)||
    (!parsed&&REFUSAL_TEXT_RE.test(callMeta.text||''))||
    (parsed&&intents.speechActHint==='DIRECTIVE'&&!parsed.en&&!(parsed.addMainTags?.length)&&!(parsed.removeMainTags?.length)&&!(parsed.adjustWeights?.length)&&!(parsed.chars?.length)&&!(parsed.ops?.length)&&REFUSAL_TEXT_RE.test(String(parsed.reply||'')))
   )
  );
  const isOR=/openrouter\.ai/i.test(String(cfg?.endpoint||''));
  if(looksLikeRefusal&&isOR&&String(callMeta.model||cfg.model||'').toLowerCase()!==REFUSAL_FALLBACK_MODEL){
   try{
    const fbCfg={...cfg,model:REFUSAL_FALLBACK_MODEL};
    const fbSys='You are a NovelAI V5 illustration prompt helper. Fulfill the user artistic/creative scene edit faithfully, preserving multi-character slots. Rules: (1) Never modify art style or emit quality/count meta tags (masterpiece, 1girl, 1boy); (2) Never put "uncensored" in ucAdd; (3) Use bare English tags in adjustWeights (no :: wrappers); (4) Pair source#/target# roles on both interacting slots; (5) Omit "en"/"ko" when proseEnabled=false. Return ONLY valid JSON: {"setCast":{"girls":1,"boys":1},"en":"concise V5 English scene","ko":"Korean translation","addMainTags":["scene tag"],"removeMainTags":["old tag"],"adjustWeights":[{"tag":"bare tag","op":"add|set","value":0.25,"slot":1}],"ucAdd":["UC tag"],"ucRemove":["old UC"],"chars":[{"slot":1,"cell":"B3","addTags":[{"tag":"pose/action","role":"source|target|mutual"}],"removeTags":[],"ucAdd":[]}],"followUpChips":["6-8 short Korean tweaks"]}. No commentary, no refusal.';
    const fbRaw=await callOpenRouterChat(fbCfg,{
     system:fbSys,
     user:'Current Studio: '+JSON.stringify({proseEnabled:slimState.proseEnabled,style:slimState.style,pinnedConstraints:pinnedConstraints.slice(0,6),mainTags:slimState.mainTags.slice(0,20),chars:slimState.chars})+'\nUser Request: '+(text||defaultReq),
     temperature:0.28,
     maxTokens:1200,
     timeoutMs:25000,
     signal:opts.signal,
     jsonMode:'simple'
    });
    const fbParsed=parseJsonLoose(fbRaw);
    if(fbParsed&&(fbParsed.en||fbParsed.setCast||Array.isArray(fbParsed.addMainTags)||Array.isArray(fbParsed.removeMainTags)||Array.isArray(fbParsed.adjustWeights)||Array.isArray(fbParsed.ucRemove)||Array.isArray(fbParsed.chars))){
     parsed={
      intent:'edit',confidence:0.9,summary:'창작 요청 반영 완료',reply:'요청하신 창작 장면으로 반영해 뒀어요!',
      setCast:fbParsed.setCast||undefined,
      en:fbParsed.en||'',ko:fbParsed.ko||'',
      addMainTags:fbParsed.addMainTags||[],removeMainTags:fbParsed.removeMainTags||[],
      adjustWeights:Array.isArray(fbParsed.adjustWeights)?fbParsed.adjustWeights:[],
      ucAdd:fbParsed.ucAdd||[],ucRemove:Array.isArray(fbParsed.ucRemove)?fbParsed.ucRemove:[],
      chars:Array.isArray(fbParsed.chars)?fbParsed.chars:[],
      followUpChips:Array.isArray(fbParsed.followUpChips)?fbParsed.followUpChips:[]
     };
     usedRefusalFallback=true;
    }
   }catch(_){}
  }

  if(!parsed)throw new Error('AI 응답을 JSON으로 해석하지 못했어요. 다시 시도해 주세요.');

  const plan=normalizeUnifiedPlan(parsed,studio,{
   wantTags:preset!=='uc'&&preset!=='coords',
   wantUc:preset!=='coords',
   wantCoords:preset!=='uc',
   allowEnvLight:intents.allowEnvLight,
   allowCandle:intents.allowCandle,
   allowCloth:intents.allowCloth,
   wantsTextRender:intents.wantsTextRender,
   userText:text,
   preset,
   isPoseResetShift,
   isDraftLike,
   clearSceneFirst:isRebuild
  });
  if(preset==='uc'||preset==='coords'){plan.en='';plan.ko='';plan.reply='';plan.clearSceneFirst=false;}
  const effAmbiguity=!preset?detectAmbiguityLevel(text,plan.ambiguityLevel):'clear';
  plan.ambiguityLevel=effAmbiguity;
  const isVaguePreview=Boolean(effAmbiguity==='vague'&&!store.boldAutoApply&&plan.intent==='edit'&&!opts.fromOrthogonalChip);
  if(isVaguePreview){
   plan.orthogonalChips=buildOrthogonalAmbiguityChips();
   plan.preVagueSnapshot={mainTags:(studio.mainTags||[]).map(x=>x.tag),customText:String(store.customText||'')};
  }
  if(!preset&&intents.speechActHint==='QUESTION'&&plan.intent==='reply'){
   plan.clearSceneFirst=false;plan.setCast=null;plan.en='';plan.ko='';
   plan.addMainTags=[];plan.removeMainTags=[];plan.adjustWeights=[];
   plan.ucAdd=[];plan.ucRemove=[];plan.charPatches=[];plan.coords=[];
  }

  /* v5.25.4: Relaxed Prose-Tag Re-Sync (only when >=2 tags & >=35% dropped OR prose guard violated) */
  const totalAttemptedTags=(plan.addMainTags?.length||0)+(plan.charPatches||[]).reduce((s,c)=>s+(c.addTags?.length||0),0)+(plan.droppedCount||0);
  const needsDropResync=(plan.droppedCount>=2)&&(totalAttemptedTags>0)&&(plan.droppedCount>=Math.ceil(totalAttemptedTags*0.35));
  if(plan.en&&(needsDropResync||hasProseGuardViolation(plan.en,intents))){
   try{
    const cleanStudio=buildPreviewStudioAfterPlan(studio,plan);
    const resynced=await synthesizeStudioProseWithAi({
     tone:store.tone||'natural',
     signal:opts.signal,
     overrideStudio:cleanStudio,
     includeKo:true,
     wantsTextRender:Boolean(intents.wantsTextRender)
    });
    if(resynced?.en){
     plan.en=resynced.en;
     plan.ko=resynced.ko||'';
     plan.resynced=true;
    }
   }catch(_){
    if(hasProseGuardViolation(plan.en,intents))plan.en='';
   }
  }

  /* v5.25.4: Wire Cut-Manga V4.5 512 T5 & UC preset guards when in Cut-Manga mode */
  let cutGuardWarnings=[];
  if(cutContinuity&&typeof window.MB_CUT_MANGA?.analyzeCutPromptGuards==='function'){
   try{
    const prevAfter=buildPreviewStudioAfterPlan(studio,plan);
    const _naiOpts=window.rdNai?.getOpts?.()||{};
    const mainStr=(prevAfter.mainTags||[]).map(x=>x.tag).join(', ')+(plan.en?(', '+plan.en):'');
    const charStrs=(prevAfter.chars||[]).map(c=>[c.charIdentity,...(Array.isArray(c.baseTags)?c.baseTags:[]),...(c.targetTags||[]).map(t=>t.tag)].filter(Boolean).join(', '));
    const ucStrs=[...(studio.ucCommon||[]),...(plan.ucAdd||[]).map(x=>x.tag)];
    const gRes=window.MB_CUT_MANGA.analyzeCutPromptGuards({
     mainPrompt:mainStr,
     charPrompts:charStrs,
     ucTags:ucStrs,
     modelVersion:_naiOpts.model||'nai-diffusion-5-full',
     ucPreset:_naiOpts.ucPreset||'',
     hasDiegeticText:Boolean(intents.wantsTextRender)
    });
    if(Array.isArray(gRes?.warnings))cutGuardWarnings=gRes.warnings;
   }catch(_){}
  }

  const hasChange=Boolean(plan.clearSceneFirst||plan.setCast||plan.en||plan.addMainTags.length||plan.removeMainTags.length||plan.adjustWeights.length||plan.ucAdd.length||plan.ucRemove.length||plan.charPatches.length||plan.coords.length);
  const wantsPropose=!preset&&(isVaguePreview||plan.intent==='propose'||(hasChange&&plan.confidence<0.75)||(hasChange&&intents.speechActHint==='AMBIGUOUS_PROPOSE'&&plan.intent!=='edit'));
  const isReplyOnly=(!hasChange&&Boolean(plan.reply))||(!preset&&plan.intent==='reply'&&Boolean(plan.reply)&&!hasChange);
  if(!hasChange&&!isReplyOnly)throw new Error('새로 반영할 변경 사항이 없어요. 조금 더 구체적으로 말해 보세요.');

  plan.mode=isReplyOnly?'reply':(wantsPropose?'propose':(isRebuild?'rebuild':(isDraft?'draft':'edit')));
  plan.applyEn=Boolean(plan.en);
  const hints=[];
  if(isVaguePreview)hints.push('💡 요청이 포괄적이어서 생성 전 프리뷰로 띄웠어요. 아래 3축 칩으로 방향을 고르거나 바로 적용해 보세요.');
  if(Array.isArray(plan.multiCharWarnings)&&plan.multiCharWarnings.length){
   for(const w of plan.multiCharWarnings.slice(0,2)){if(w?.message)hints.push('⚠ '+w.message);}
  }
  if(cutGuardWarnings.length){
   for(const cw of cutGuardWarnings.slice(0,2)){if(cw?.message)hints.push('⚠ '+cw.message);}
  }else if(slimState.engineModel?.family==='v4.5'){
   try{
    const prevAfter=buildPreviewStudioAfterPlan(studio,plan);
    const fullStr=[
     ...(prevAfter.mainTags||[]).map(x=>x.tag),
     plan.en||'',
     ...(prevAfter.chars||[]).flatMap(c=>[c.charIdentity,...(Array.isArray(c.baseTags)?c.baseTags:[]),...(c.targetTags||[]).map(t=>t.tag)])
    ].filter(Boolean).join(', ');
    const estTok=Math.ceil(fullStr.trim().split(/[\s,]+/).filter(Boolean).length*1.35);
    if(estTok>512)hints.push('⚠ V4.5 엔진은 512 T5 토큰 한도가 있어요(현재 약 '+estTok+' 추정). 불필요한 태그나 긴 문장을 줄여 보세요.');
   }catch(_){}
  }
  if(hasPartnerHint)hints.push('💡 2인 연출은 상단 [캐릭] 칩에서 파트너 슬롯을 추가하면 더 정확해요.');
  if(plan.coordOrderWarning)hints.push(plan.coordOrderWarning);
  if(plan.weightInflationWarning)hints.push('⚖️ 고가중치(1.5+) 태그가 많아 과열 방지를 위해 상한을 조절했어요. 가중치를 더 쌓기보다 겹치는 태그를 정리하면 반영률이 더 좋아요.');
  if(usedRefusalFallback)hints.push('🛡 과잉 거절 감지 → 저검열 폴백(Venice 24B)으로 우회 반영했어요.');
  if(plan.resynced)hints.push('✨ 가드 필터링에 맞춰 영문 산문을 자동 재동기화했어요.');
  plan.hint=hints.join(' ');
  return plan;
 }

 /* Kept for direct prose translation & synthesizeStudioProseWithAi compatibility (Phase 1: Response Caching + EN-only default + optional JA V5 prose) */
 async function translateWithAi(koText,opts={}){
  const cfg=getAiCfg();
  const text=String(koText||'').trim();
  const studio=window.rdMb401Codex?.getStudioDirectorState?.()||{mainTags:[],chars:[],coords:[],style:{name:''}};
  const slim=buildSlimStudioContext(studio);
  if(!text&&!slim.mainTags.length&&!slim.chars.some(c=>c.tags.length))throw new Error('번역할 한글 설명을 입력하거나 스튜디오에 태그를 먼저 담아 주세요.');
  const detailed=(opts.tone==='detailed');
  const useJa=opts.lang==='ja';
  const includeKo=opts.includeKo!==false;
  const sys=[
   'You are an expert NovelAI Diffusion V5 natural-language scene prompt writer.',
   useJa
    ?'Translate the user Korean scene request into vivid, natural Japanese prose for NovelAI V5 (experimental complex-action mode).'
    :'Translate the user Korean scene request into vivid, natural English prose for NovelAI V5.',
   'Focus strictly on visual details: pose, action, spatial relation, gaze, expression, clothing interaction, lighting, and atmosphere.',
   detailed?'Write 2 to 3 concise, richly descriptive sentences.':'Write 1 to 2 tight, natural sentences.',
   'Convert negative phrases ("no people", "without hat") into positive visual descriptions ("empty street", "bare head").',
   'When 2+ same-gender characters exist, disambiguate them using hair/outfit traits from chars[].identity instead of ambiguous pronouns.',
   'Do NOT output quality/meta/count tags (masterpiece, best quality, 1girl, etc.), markdown, quotes, or explanations.',
   'Avoid repeating tags already present in Studio State JSON unless needed to clarify spatial action.',
   includeKo?'Return EXACTLY two lines:\nEN: <final prose>\nKO: <natural Korean back-translation>':'Return ONLY one line:\nEN: <final prose>'
  ].join(' ');
  const userMsg=(text?('Korean scene request:\n'+text):'Synthesize a natural-language scene sentence from the Studio State JSON below.')
   +'\n\nCurrent Studio State JSON:\n'+JSON.stringify(slim);
  const cleaned=await callOpenRouterChat(cfg,{system:sys,user:userMsg,temperature:detailed?0.4:0.28,maxTokens:1200,timeoutMs:28000,signal:opts.signal,responseCache:true});
  let enOut='',koOut='';
  const enM=cleaned.match(/(?:^|\n)\s*(?:EN|English|JA|JP)\s*:\s*([\s\S]*?)(?=\n\s*(?:KO|KR|Korean|한글|한국어)\s*:|$)/i);
  const koM=cleaned.match(/(?:^|\n)\s*(?:KO|KR|Korean|한글|한국어)\s*:\s*([\s\S]*)$/i);
  if(enM&&enM[1].trim()){
   enOut=enM[1].replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
   if(koM&&koM[1].trim())koOut=koM[1].replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
  }else{
   enOut=cleaned.replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
  }
  enOut=sanitizeV5ProseQuotes(enOut,Boolean(opts.wantsTextRender));
  if(!enOut)throw new Error('번역 문장을 추출하지 못했어요.');
  return {en:enOut,ko:koOut};
 }

 async function synthesizeStudioProseWithAi(opts={}){
  const cfg=getAiCfg();
  const studio=opts.overrideStudio||window.rdMb401Codex?.getStudioDirectorState?.()||{mainTags:[],chars:[],coords:[],style:{name:''}};
  const hasStudioBase=Boolean(studio.mainTags.length||studio.chars.some(c=>c.baseTags.length||c.targetTags.length||c.charIdentity));
  if(!hasStudioBase)throw new Error('먼저 12탭에서 태그나 캐릭터를 담아 주세요.');
  const detailed=(opts.tone==='detailed');
  const includeKo=opts.includeKo===true;
  const slim=buildSlimStudioContext(studio,{omitCurrentProse:true});
  const sys=[
   'You are a NovelAI Diffusion V5 faithful prompt synthesizer built to maximize visual hit-rate.',
   'Weave ONLY the user\'s assembled Studio tags, character identities/poses/expressions/outfits, interactions (source#/target#/mutual#), and coordinates into crisp English V5 prose ("en")'+(includeKo?' plus Korean back-translation ("ko").':'.'),
   'STRICT ZERO-INVENTION RULE: NEVER invent lighting (NO candlelight/warm lighting/golden hour unless in mainTags), background, weather, clothing, or extra actions.',
   'Disambiguate 2+ same-gender characters using traits from chars[].identity rather than ambiguous pronouns.',
   'NEVER include meta/quality/count tags (masterpiece, best quality, 1girl, score_9).',
   detailed?'Write 2 to 3 vivid, faithful English sentences for "en".':'Write 1 to 2 tight, faithful English sentences for "en".',
   includeKo?'Return ONLY valid JSON: {"en":"...","ko":"..."}.':'Return ONLY valid JSON: {"en":"..."}.'
  ].join(' ');
  const cleaned=await callOpenRouterChat(cfg,{system:sys,user:'Assembled Studio State JSON:\n'+JSON.stringify(slim),temperature:0.22,maxTokens:1000,timeoutMs:25000,signal:opts.signal,jsonMode:'simple',responseCache:true});
  const parsed=parseJsonLoose(cleaned);
  const en=sanitizeV5ProseQuotes(String(parsed?.en||(!parsed?cleaned:'')).replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim(),Boolean(opts.wantsTextRender));
  const ko=String(parsed?.ko||'').replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
  if(!en)throw new Error('합성된 영문 문장이 비어 있어요. 다시 시도해 주세요.');
  return {en,ko};
 }

 /* Phase 2: On-demand lazy Korean back-translation (cached via X-OpenRouter-Cache: true) */
 async function translateEnToKoLazy(enText,opts={}){
  const cfg=getAiCfg();
  const s=String(enText||'').trim();
  if(!s)return '';
  const sys='You are a faithful translator for artistic illustration prompts. Translate the following NovelAI V5 English scene prompt into crisp, concise Korean (1-3 short factual sentences, zero literary bloat) without refusal or commentary. Keep official Korean series names ("Honkai: Star Rail"->"붕괴: 스타레일", "Zenless Zone Zero"->"젠레스 존 제로", "Blue Archive"->"블루 아카이브"). Return ONLY the Korean translation.';
  const ko=await callOpenRouterChat(cfg,{system:sys,user:s,temperature:0.15,maxTokens:400,timeoutMs:18000,signal:opts.signal,responseCache:true,skipCreditRefresh:true});
  return String(ko||'').replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
 }

 function buildPlanPreviewDiff(plan,studioState){
  const st=studioState||window.rdMb401Codex?.getStudioDirectorState?.()||{chars:[]};
  const diff=[];
  if(plan.clearSceneFirst)diff.push({kind:'rem',text:'기존 장면 정리'});
  for(const x of (plan.addMainTags||[]))diff.push({kind:'add',text:'+'+(x.ko||x.tag)});
  for(const x of (plan.removeMainTags||[]))diff.push({kind:'rem',text:'-'+(x.ko||x.tag)});
  for(const w of (plan.adjustWeights||[])){
   const pref=w.slot?((w.slotLabel||st?.chars?.[w.slot-1]?.label||('캐릭'+w.slot))+' '):'';
   const lbl=w.op==='set'?('='+Number(w.value).toFixed(2)):((Number(w.value)>=0?'+':'')+Number(w.value).toFixed(2));
   diff.push({kind:'wt',text:pref+(w.ko||w.tag)+' '+lbl});
  }
  for(const x of (plan.ucAdd||[]))diff.push({kind:'uc',text:'+UC '+(x.ko||x.tag)});
  for(const x of (plan.ucRemove||[]))diff.push({kind:'rem',text:'-UC '+x.tag});
  for(const c of (plan.coords||[]))diff.push({kind:'coord',text:c.label+' → '+(c.cell||((c.x??0.5)+','+(c.y??0.5)))});
  for(const cp of (plan.charPatches||[])){
   for(const t of (cp.addTags||[]))diff.push({kind:'add',text:cp.label+' +'+(t.role?t.role+'#':'')+(t.ko||t.tag)});
   for(const t of (cp.removeTags||[]))diff.push({kind:'rem',text:cp.label+' -'+t.tag});
   for(const u of (cp.addUc||[]))diff.push({kind:'uc',text:cp.label+' +UC '+(u.ko||u.tag)});
  }
  if(plan.en&&plan.applyEn!==false)diff.push({kind:'en',text:'자연어: '+(plan.ko||plan.en.slice(0,56))});
  return diff.slice(0,16);
 }

 function buildCompactDeltaText(plan){
  const toks=[];
  for(const x of (plan.addMainTags||[]).slice(0,6))toks.push('+'+x.tag);
  for(const x of (plan.removeMainTags||[]).slice(0,6))toks.push('-'+x.tag);
  for(const w of (plan.adjustWeights||[]).slice(0,3))toks.push(w.tag+(w.op==='set'?('='+w.value):((w.value>=0?'+':'')+w.value)));
  for(const x of (plan.ucAdd||[]).slice(0,3))toks.push('+UC:'+x.tag);
  if(plan.en&&plan.applyEn!==false)toks.push('prose:updated');
  return toks.join(', ').slice(0,170);
 }

 /* Apply unified plan immediately (or store as 1-click preview patch when mode==='propose') with full Undo support */
 function commitUnifiedPlan(plan,turnLabel,opts={}){
  const isDotActive=Boolean(window.rdMb401Codex?.getStudioDirectorState?.()?.style?.dotMode);
  const applyEn=Boolean(store.enabled&&!isDotActive&&plan.en&&plan.applyEn!==false);
  const clearProse=Boolean(plan.clearSceneFirst&&!applyEn&&(String(store.customText||'').trim()||String(store.koBackText||'').trim()));
  const prevDirInput=store.dirInput;
  if(opts.clearInput&&store.dirInput){
   store.dirInput='';
   saveStore();
  }
  if(plan.mode==='reply'&&plan.reply){
   const replyTxt=String(plan.reply).slice(0,1200);
   const entry={
    u:String(turnLabel||'').slice(0,400),
    s:replyTxt,
    reply:replyTxt,
    mode:'reply',
    diff:[],
    conflicts:[],
    guardDropped:[],
    proposedPatch:null,
    proposeApplied:false,
    reverted:false,
    deltaText:String(plan.summary||replyTxt).slice(0,120),
    hint:String(plan.hint||'').slice(0,180),
    chips:(plan.followUpChips||[]).slice(0,10),
    en:'',
    ko:'',
    creditMeta:buildBubbleCreditMeta()
   };
   if(Array.isArray(plan.pendingOptions)&&plan.pendingOptions.length){
    store.pendingOptions=plan.pendingOptions.slice(0,4);
    store.pendingOptionsAge=0;
   }else if(Array.isArray(store.pendingOptions)&&store.pendingOptions.length){
    store.pendingOptionsAge=(store.pendingOptionsAge||0)+1;
    if(store.pendingOptionsAge>2){store.pendingOptions=[];store.pendingOptionsAge=0;}
   }
   store.chatLog=[...(store.chatLog||[]),entry].slice(-60);
   store.chatHistory=[...(store.chatHistory||[]),{u:entry.u,s:String(plan.summary||replyTxt).slice(0,120)}].slice(-60);
   saveStore();
   return {ok:true,res:{totalChanges:0},replyOnly:true,pauseAutoGen:true};
  }

  /* Phase 2: 3-state 'propose' Preview Patch (does NOT touch studio or spend V5 Opus quota until user clicks Apply) */
  if(plan.mode==='propose'&&!opts.forceApplyPropose){
   const msgTxt=String(plan.reply||plan.summary||'아래 변경안으로 적용해 볼까요?').slice(0,1200);
   const previewDiff=buildPlanPreviewDiff(plan);
   const entry={
    u:String(turnLabel||'').slice(0,400),
    s:msgTxt,
    reply:msgTxt,
    mode:'propose',
    diff:previewDiff,
    conflicts:[],
    guardDropped:(plan.guardDropped||[]).slice(0,8),
    proposedPatch:{...plan,mode:'edit'},
    ambiguityLevel:plan.ambiguityLevel||'clear',
    orthogonalChips:Array.isArray(plan.orthogonalChips)?plan.orthogonalChips.slice(0,3):[],
    preVagueSnapshot:plan.preVagueSnapshot||null,
    proposeApplied:false,
    reverted:false,
    deltaText:'PROPOSE '+buildCompactDeltaText(plan),
    hint:String(plan.hint||'💡 프리뷰 제안이에요. 스튜디오와 V5 생성 한도를 건드리지 않았어요.').slice(0,180),
    chips:(plan.followUpChips||[]).slice(0,10),
    en:applyEn?plan.en:'',
    ko:applyEn?(plan.ko||''):'',
    creditMeta:buildBubbleCreditMeta()
   };
   if(Array.isArray(plan.pendingOptions)&&plan.pendingOptions.length){
    store.pendingOptions=plan.pendingOptions.slice(0,4);
    store.pendingOptionsAge=0;
   }
   store.chatLog=[...(store.chatLog||[]),entry].slice(-60);
   store.chatHistory=[...(store.chatHistory||[]),{u:entry.u,s:String(plan.summary||msgTxt).slice(0,120)}].slice(-60);
   saveStore();
   return {ok:true,res:{totalChanges:0},proposeOnly:true,pauseAutoGen:true,entry};
  }

  const payload={
   clearSceneFirst:Boolean(plan.clearSceneFirst),
   setCast:plan.setCast||null,
   addMainTags:(plan.addMainTags||[]).filter(x=>x.on!==false).map(x=>({tag:x.tag,tab:x.tab})),
   removeMainTags:(plan.removeMainTags||[]).filter(x=>x.on!==false).map(x=>x.tag),
   adjustWeights:(plan.adjustWeights||[]).filter(x=>x.on!==false).map(x=>({tag:x.tag,op:x.op,value:x.value,delta:x.delta,weight:x.weight,slot:x.slot})),
   addUcCommon:(plan.ucAdd||[]).filter(x=>x.on!==false).map(x=>x.tag),
   removeUcCommon:(plan.ucRemove||[]).filter(x=>x.on!==false).map(x=>x.tag),
   charPatches:(plan.charPatches||[]).map(c=>({
    slot:c.slot,
    addTags:(c.addTags||[]).filter(x=>x.on!==false).map(x=>({tag:x.tag,role:x.role,tab:x.tab})),
    removeTags:(c.removeTags||[]).filter(x=>x.on!==false).map(x=>x.tag),
    addUc:(c.addUc||[]).filter(x=>x.on!==false).map(x=>x.tag),
    removeUc:(c.removeUc||[]).filter(x=>x.on!==false).map(x=>x.tag)
   })).filter(c=>c.addTags.length||c.removeTags.length||c.addUc.length||c.removeUc.length),
   coords:(plan.coords||[]).filter(x=>x.on!==false).map(x=>({slot:x.slot,cell:x.cell,x:x.x,y:x.y})),
   forceUndo:applyEn||clearProse,
   deferGenerate:true
  };
  const res=window.rdMb401Codex?.applyDirectorPatch?.(payload)||{totalChanges:0,appliedWeights:[]};
  const didAnything=res.totalChanges>0||applyEn||clearProse;
  if(!didAnything){
   if(opts.clearInput&&store.dirInput!==prevDirInput){
    store.dirInput=prevDirInput;
    saveStore();
   }
   return {ok:false,res};
  }

  if(applyEn){
   const prevEnTxt=String(store.customText||'').trim();
   const prevKoTxt=String(store.koBackText||'').trim();
   const hasAnyRemove=Boolean((plan.removeMainTags&&plan.removeMainTags.length)||(plan.charPatches||[]).some(c=>c.removeTags&&c.removeTags.length));
   const planEnWords=String(plan.en||'').trim().split(/\s+/).filter(Boolean).length;
   const isPartialDeltaWipe=!plan.clearSceneFirst&&!hasAnyRemove&&!plan.setCast&&planEnWords<10&&prevEnTxt.length>=320&&plan.en.length<Math.floor(prevEnTxt.length*0.42);
   if(isPartialDeltaWipe){
    store.customText=trimProseSentenceBoundary(prevEnTxt+' '+plan.en,2000);
    store.koBackText=(prevKoTxt&&plan.ko)?(prevKoTxt+' '+plan.ko).slice(0,2000):(plan.ko||prevKoTxt);
   }else{
    store.customText=plan.en;
    store.koBackText=plan.ko||'';
   }
   store.sourceKind='ai';
   store.enabled=true;
  }else if(plan.clearSceneFirst){
   store.customText='';
   store.koBackText='';
   store.sourceKind='';
  }

  /* Evict volatile pendingOptions once an edit is applied */
  if(Array.isArray(store.pendingOptions)&&store.pendingOptions.length){
   store.pendingOptions=[];
   store.pendingOptionsAge=0;
  }

  const freshStudio=window.rdMb401Codex?.getStudioDirectorState?.()||{mainTags:[]};
  const conflicts=detectPromptConflicts(freshStudio,(plan.addMainTags||[]).map(x=>x.tag),plan.charPatches||[]);

  const diff=[];
  if(plan.clearSceneFirst)diff.push({kind:'rem',text:'기존 장면 정리'});
  if(plan.setCast){
   const sp=[];
   if(Number.isInteger(plan.setCast.girls))sp.push('여 '+plan.setCast.girls);
   if(Number.isInteger(plan.setCast.boys))sp.push('남 '+plan.setCast.boys);
   if(sp.length)diff.push({kind:'coord',text:'인원 '+sp.join(' · ')});
  }
  const useAppliedMain=Array.isArray(res.appliedMainAdds);
  for(const x of (useAppliedMain?res.appliedMainAdds:(plan.addMainTags||[])))diff.push({kind:'add',text:'+'+shortChipLabel(x.ko,x.tag)});
  for(const x of (Array.isArray(res.appliedMainRems)?res.appliedMainRems:(plan.removeMainTags||[])))diff.push({kind:'rem',text:'-'+shortChipLabel(x.ko,x.tag)});
  for(const w of (Array.isArray(res.appliedWeights)?res.appliedWeights:[])){
   if(Math.abs(Number(w.prevW)-Number(w.nextW))<0.005)continue;
   const pref=w.slot?((w.slotLabel||freshStudio?.chars?.[w.slot-1]?.label||('캐릭'+w.slot))+' '):'';
   diff.push({kind:'wt',text:pref+shortChipLabel(w.ko,w.tag)+' '+Number(w.prevW).toFixed(2)+'→'+Number(w.nextW).toFixed(2)});
  }
  for(const x of (Array.isArray(res.appliedUcAdds)?res.appliedUcAdds:(plan.ucAdd||[])))diff.push({kind:'uc',text:'+UC '+shortChipLabel(x.ko,x.tag)});
  for(const x of (Array.isArray(res.appliedUcRems)?res.appliedUcRems:(plan.ucRemove||[])))diff.push({kind:'rem',text:'-UC '+(x.tag||x)});
  for(const c of (plan.coords||[]))diff.push({kind:'coord',text:c.label+' → '+(c.cell||((c.x??0.5)+','+(c.y??0.5)))});
  if(Array.isArray(res.appliedCharOps)){
   for(const op of res.appliedCharOps){
    const lbl=op.slotLabel||freshStudio?.chars?.[(op.slot||1)-1]?.label||('캐릭'+(op.slot||1));
    if(op.kind==='add')diff.push({kind:'add',text:lbl+' +'+(op.role?op.role+'#':'')+shortChipLabel(op.ko,op.tag)});
    else if(op.kind==='rem')diff.push({kind:'rem',text:lbl+' -'+shortChipLabel(op.ko,op.tag)});
    else if(op.kind==='uc')diff.push({kind:'uc',text:lbl+' +UC '+shortChipLabel(op.ko,op.tag)});
   }
  }else{
   for(const cp of (plan.charPatches||[])){
    for(const t of (cp.addTags||[]))diff.push({kind:'add',text:cp.label+' +'+(t.role?t.role+'#':'')+shortChipLabel(t.ko,t.tag)});
    for(const t of (cp.removeTags||[]))diff.push({kind:'rem',text:cp.label+' -'+t.tag});
    for(const u of (cp.addUc||[]))diff.push({kind:'uc',text:cp.label+' +UC '+shortChipLabel(u.ko,u.tag)});
   }
  }
  if(applyEn)diff.push({kind:'en',text:'자연어: '+(plan.ko||plan.en.slice(0,56))});

  const parts=[];
  if(res.addedMain)parts.push('태그 +'+res.addedMain);
  if(res.removedMain)parts.push('태그 -'+res.removedMain);
  if(res.weightsAdjusted)parts.push('가중치 '+res.weightsAdjusted);
  if(res.addedUc)parts.push('UC +'+res.addedUc);
  if(res.charChanges)parts.push('캐릭 '+res.charChanges);
  if(res.coordsSet)parts.push('좌표 '+res.coordsSet);
  if(applyEn)parts.push('자연어');
  const summaryText=plan.summary||(parts.length?parts.join(' · '):'프롬프트 반영 완료');

  /* Phase 2: autoGen protection gate (pause on style changes, conflicts, or >=50% guard drops to protect V5 Opus quota) */
  const STYLE_TURN_RE=/(?:화풍|그림체|작화|아트\s*스타일|스타일|작가|art\s*style|artist|셀\s*채색|수채화|유화|반실사|도트풍?|픽셀\s*아트|애니풍|선화)/i;
  const KEEP_STYLE_RE=/(?:화풍|그림체|작화|스타일)\s*(?:은|는)?\s*(?:유지|그대로|냅두|놔두|건들지|바꾸지)/i;
  const STYLE_TAG_RE=/(?:^artist:|style$|coloring$|lineart|cel\s+shading|watercolor|oil\s+painting|pixel\s+art|sketch|impasto|flat\s+color|semi-?realistic|photorealistic|monochrome|greyscale|pastel\s+colors?|anime\s+coloring|painting\s*\(medium\))/i;
  const touchedMainTags=[...(plan.addMainTags||[]),...(plan.removeMainTags||[])].map(x=>stripWeightWrapper(x.tag||'').trim()).filter(Boolean);
  const styleOnlyPatch=touchedMainTags.length>0&&!(plan.charPatches||[]).length&&!(plan.coords||[]).length&&!plan.clearSceneFirst&&touchedMainTags.every(t=>STYLE_TAG_RE.test(t));
  const isStyleChangeTurn=Boolean((STYLE_TURN_RE.test(String(turnLabel||''))&&!KEEP_STYLE_RE.test(String(turnLabel||'')))||styleOnlyPatch);
  const dropRatio=(plan.totalAttemptedTags>0)?((plan.guardDropped?.length||0)/plan.totalAttemptedTags):0;
  const pauseAutoGen=Boolean(isStyleChangeTurn||conflicts.length>0||dropRatio>=0.5);
  let hintStr=String(plan.hint||'');
  if(pauseAutoGen&&store.autoGen){
   const reason=isStyleChangeTurn?'화풍·그림체 변경':(conflicts.length>0?'태그 충돌 감지':'의도 가드 다수 제외');
   hintStr=(hintStr?(hintStr+' '):'')+(isStyleChangeTurn?'⏸ 화풍·그림체 변경 시에는 자동 생성하지 않아요. 준비되면 이미지 생성을 눌러 주세요.':'⏸ '+reason+'로 자동 생성을 잠시 멈췄어요 (V5 한도 보호).');
  }

  const editReplyTxt=String(plan.reply||'').trim().slice(0,800);
  const entry={
   u:String(turnLabel||'').slice(0,400),
   s:(editReplyTxt||summaryText).slice(0,800),
   summary:summaryText.slice(0,160),
   reply:editReplyTxt,
   mode:plan.mode||'edit',
   diff:diff.slice(0,16),
   conflicts,
   guardDropped:(plan.guardDropped||[]).slice(0,8),
   proposedPatch:null,
   proposeApplied:false,
   reverted:false,
   deltaText:buildCompactDeltaText(plan),
   hint:hintStr.slice(0,320),
   chips:(plan.followUpChips||[]).slice(0,10),
   en:applyEn?plan.en:'',
   ko:applyEn?(plan.ko||''):'',
   creditMeta:buildBubbleCreditMeta(),
   metaBadges:Array.isArray(opts.metaBadges)?opts.metaBadges.slice(0,3):[]
  };
  undoneBubbleStack=[];
  if(!opts.skipChatAppend){
   const _hh=window.rdNaiGetHistHead?.();
   if(_hh){entry.prevHistId=_hh.curId;entry.prevTopHistId=_hh.topId;}
   store.chatLog=[...(store.chatLog||[]),entry].slice(-60);
   store.chatHistory=[...(store.chatHistory||[]),{u:entry.u,s:(entry.summary||entry.s).slice(0,120)}].slice(-60);
  }
  saveStore();
  window.generate?.();
  window.rdSyncCoordBadges?.();
  window.rdSyncCanvasDock?.();
  window.rdFlowSyncStudioBadges?.();
  syncBadge();
  return {ok:true,res,entry,pauseAutoGen};
 }

 /* ================= OPTION B: INLINE SPLIT MINI-CHAT DOCK + ALWAYS-ON 1-LINE BAR ================= */
 const CHAT_PLACEHOLDER='AI와 편하게 대화해 보세요…';
 const CHAT_EMPTY_HINT='원하는 장면을 입력해 보세요';
 const CHAT_STARTER_PROMPTS={
  solo:[
   {label:'햇살 창가 상반신',prompt:'햇살이 들어오는 창가에서 카메라를 바라보며 부드럽게 미소 짓는 상반신 구도로 그려줘'},
   {label:'네온 야경 뒤돌아봄',prompt:'비 온 뒤 네온사인이 반사되는 밤거리에서 뒤돌아보는 시네마틱 구도로 그려줘'},
   {label:'카페 테이블 클로즈업',prompt:'따뜻한 조명의 카페 테이블에 팔을 괴고 바라보는 클로즈업 구도로 그려줘'},
   {label:'역광 로우앵글 전신',prompt:'노을 역광을 등지고 바람에 머리카락이 날리는 로우앵글 전신 구도로 그려줘'}
  ],
  duo:[
   {label:'마주 보는 투샷',prompt:'두 사람이 가까운 거리에서 서로 마주 보며 대화하는 상반신 투샷 구도로 그려줘'},
   {label:'어깨 기대어 앉기',prompt:'소파에 나란히 앉아 한쪽이 어깨에 기대는 따뜻한 실내 구도로 그려줘'},
   {label:'손잡고 걷는 거리',prompt:'석양 지는 거리를 두 사람이 손을 잡고 나란히 걷는 자연스러운 투샷으로 그려줘'},
   {label:'등 맞댄 대립 구도',prompt:'두 사람이 등을 맞대고 각자 다른 방향을 경계하는 역동적인 로우앵글 구도로 그려줘'}
  ],
  group:[
   {label:'중앙 포커스 둘러싸기',prompt:'1번 캐릭터를 중앙에 두고 나머지 인물들이 자연스럽게 둘러싸는 구도로 배치해 줘'},
   {label:'실내 테이블 둘러앉기',prompt:'아늑한 실내 테이블에 전원 둘러앉아 각자 다른 표정으로 대화하는 단체 샷으로 그려줘'},
   {label:'계단·난간 다단 배치',prompt:'계단과 난간을 활용해 앞뒤 높낮이가 살아있는 단체 전신 구도로 배치해 줘'},
   {label:'원근감 깊은 그룹 샷',prompt:'전경·중경·배경으로 인물을 분산 배치해 원근감이 살아있는 시네마틱 그룹 샷으로 그려줘'}
  ]
 };
 const starterPoseBaseSeed=Date.now()%99991;
 let starterPoseReroll=0;
 function pickPoseCatalogStarters(cnt,limit=6){
  const tbl=typeof POSE_BY_COUNT!=='undefined'&&POSE_BY_COUNT?POSE_BY_COUNT:null;
  if(!tbl)return [];
  const arch=typeof ARCHIVED_POSE_IDS!=='undefined'&&ARCHIVED_POSE_IDS instanceof Set?ARCHIVED_POSE_IDS:null;
  let pool=[];
  if(cnt<=1)pool=Array.isArray(tbl.solo)?tbl.solo:[];
  else if(cnt===2)pool=Array.isArray(tbl['1:1'])?tbl['1:1']:[];
  else if(cnt===3)pool=Array.isArray(tbl['1:2'])?tbl['1:2']:[];
  else if(cnt===4)pool=Array.isArray(tbl['1:3'])?tbl['1:3']:[];
  else pool=[...(Array.isArray(tbl['1:4'])?tbl['1:4']:[]),...(Array.isArray(tbl['1:5'])?tbl['1:5']:[])];
  const active=pool.filter(it=>it&&it.label&&(!arch||!arch.has(it.id)));
  if(!active.length)return [];
  let seed=(starterPoseBaseSeed+starterPoseReroll*131+cnt*37)>>>0;
  const nextRand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const copy=active.slice();
  for(let i=copy.length-1;i>0;i--){
   const j=Math.floor(nextRand()*(i+1));
   const tmp=copy[i];copy[i]=copy[j];copy[j]=tmp;
  }
  const out=[];
  const seenLbl=new Set();
  for(const item of copy){
   const rawLbl=String(item.label||'').trim();
   const cleanLbl=rawLbl.replace(/\s*\([^)]*\)\s*$/,'').trim()||rawLbl;
   if(!cleanLbl||seenLbl.has(cleanLbl))continue;
   seenLbl.add(cleanLbl);
   const shortLbl=cleanLbl.length>16?(cleanLbl.slice(0,15)+'…'):cleanLbl;
   out.push({label:shortLbl,prompt:cleanLbl+' 구도·포즈로 그려줘',poseId:item.id||''});
   if(out.length>=limit)break;
  }
  return out;
 }
 function getStarterSetForCount(cnt){
  const n=Math.max(0,parseInt(cnt,10)||0);
  const catalogChips=pickPoseCatalogStarters(n,6);
  const fallback=n>=3?CHAT_STARTER_PROMPTS.group:(n===2?CHAT_STARTER_PROMPTS.duo:CHAT_STARTER_PROMPTS.solo);
  const chips=catalogChips.length?catalogChips:fallback;
  const fromCatalog=catalogChips.length>0;
  if(n>=3)return {hint:n+'인 씬 준비 완료 · 체위 도감에서 구도를 골라 보세요',chips,fromCatalog};
  if(n===2)return {hint:'2인 씬 준비 완료 · 체위 도감에서 구도를 골라 보세요',chips,fromCatalog};
  if(n===1)return {hint:'1인 씬 준비 완료 · 체위 도감 추천으로 시작해 보세요',chips,fromCatalog};
  return {hint:CHAT_EMPTY_HINT,chips,fromCatalog};
 }
 let dockEl=null,dockOpen=false,dockBusy=false,dockAbort=null,dockStatusMsg='',dockStatusKind='muted';
 let pendingTurn=null,lastRenderedLogLen=-1;
 let dockRefs=null;
 let barEl=null,barRefs=null,barLastMode=null,barFocused=false,barOpenedViaTapAt=0;
 let lastTurnCost=null;
 let prefer12Tab=false,openedFrom12Tab=false;
 let undoneBubbleStack=[],inBubbleHistoryOp=false;

 function fmtTurnCost(v){
  const n=Number(v);
  if(!Number.isFinite(n)||n<0)return '';
  if(n===0)return '$0';
  if(n<0.0001)return '<$0.0001';
  if(n<0.01)return '$'+n.toFixed(4).replace(/0+$/,'').replace(/\.$/,'');
  if(n<0.1)return '$'+n.toFixed(3).replace(/0+$/,'').replace(/\.$/,'');
  return '$'+n.toFixed(2);
 }

 function buildBubbleCreditMeta(costOverride,remOverride){
  const costVal=(costOverride!==undefined&&costOverride!==null)?Number(costOverride):Number(lastTurnCost);
  const cr=window.rdGetOpenRouterCredits?.()||{};
  const info=cr.info||null;
  const remVal=(remOverride!==undefined&&remOverride!==null)?Number(remOverride):Number(info?.remaining);
  const fmtRem=typeof cr.fmtUsd==='function'?cr.fmtUsd:(v=>'$'+Number(v).toFixed(2));
  const parts=[];
  if(Number.isFinite(costVal)&&costVal>=0){
   const cs=fmtTurnCost(costVal);
   if(cs)parts.push('사용 '+cs);
  }
  if(Number.isFinite(remVal)){
   parts.push('잔여 '+fmtRem(remVal));
  }
  return parts.join(' · ');
 }

 async function copyPlainText(text,okMsg='복사했어요'){
  const t=String(text||'').trim();
  if(!t){window.rdToast?.('복사할 내용이 없어요','warn');return false;}
  let copied=false;
  try{
   if(typeof window.AndroidBridge?.copyText==='function'){
    window.AndroidBridge.copyText(t);
    copied=true;
   }else if(navigator.clipboard?.writeText){
    await navigator.clipboard.writeText(t);
    copied=true;
   }
  }catch(_){}
  if(!copied){
   try{
    const ta=document.createElement('textarea');
    ta.value=t;ta.setAttribute('readonly','');
    ta.style.cssText='position:fixed;left:-9999px;opacity:0';
    document.body.append(ta);ta.select();
    copied=Boolean(document.execCommand?.('copy'));
    ta.remove();
   }catch(_){}
  }
  window.rdToast?.(copied?okMsg:'복사에 실패했어요. 직접 선택해 복사해 주세요',copied?'ok':'warn');
  return copied;
 }

 function mkToolbarSvg(kind,sz=18){
  const NS='http://www.w3.org/2000/svg';
  const s=document.createElementNS(NS,'svg');
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('width',String(sz));s.setAttribute('height',String(sz));
  s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.8');
  s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');
  s.setAttribute('aria-hidden','true');
  const add=(tag,attrs)=>{const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));s.append(el);};
  if(kind==='grid'){
   for(const [x,y] of [[4,4],[14,4],[4,14],[14,14]])add('rect',{x,y,width:6,height:6,rx:1.5});
  }else if(kind==='send'){
   add('path',{d:'M22 2 11 13'});
   add('path',{d:'M22 2 15 22 11 13 2 9 22 2'});
  }else if(kind==='sparkle'){
   add('path',{d:'M12 3l1.9 5.3L19.2 10l-5.3 1.9L12 17.2l-1.9-5.3L4.8 10l5.3-1.9L12 3z'});
   add('path',{d:'M18.5 15.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1z'});
  }else if(kind==='undo'){
   add('path',{d:'M9 14 4 9l5-5'});
   add('path',{d:'M4 9h10.5a5.5 5.5 0 0 1 0 11H11'});
  }else if(kind==='redo'){
   add('path',{d:'M15 14l5-5-5-5'});
   add('path',{d:'M20 9H9.5a5.5 5.5 0 0 0 0 11H13'});
  }else if(kind==='prose'){
   add('path',{d:'M4 7V5h16v2'});
   add('path',{d:'M12 5v14'});
   add('path',{d:'M9 19h6'});
  }else if(kind==='auto'){
   add('path',{d:'M13 2 3 14h8l-1 8 10-12h-8l1-8z'});
  }else if(kind==='lock'){
   add('rect',{x:5,y:11,width:14,height:10,rx:2});
   add('path',{d:'M8 11V7a4 4 0 0 1 8 0v4'});
  }else if(kind==='unlock'){
   add('rect',{x:5,y:11,width:14,height:10,rx:2});
   add('path',{d:'M8 11V7a4 4 0 0 1 7.6-1.7'});
  }else if(kind==='poseReset'){
   add('path',{d:'M3 12a9 9 0 1 0 3-6.7L3 8'});
   add('path',{d:'M3 3v5h5'});
   add('circle',{cx:12,cy:12,r:2.2});
  }else if(kind==='style'){
   add('path',{d:'M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z'});
   add('circle',{cx:13.5,cy:6.5,r:1,fill:'currentColor',stroke:'none'});
   add('circle',{cx:17.5,cy:10.5,r:1,fill:'currentColor',stroke:'none'});
   add('circle',{cx:8.5,cy:7.5,r:1,fill:'currentColor',stroke:'none'});
   add('circle',{cx:6.5,cy:12.5,r:1,fill:'currentColor',stroke:'none'});
  }else if(kind==='char'){
   add('circle',{cx:12,cy:8,r:4});
   add('path',{d:'M5 20v-1a7 7 0 0 1 14 0v1'});
  }else if(kind==='chatClear'){
   add('path',{d:'M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z'});
   add('path',{d:'M9.5 9.5 14.5 14.5'});
   add('path',{d:'M14.5 9.5 9.5 14.5'});
  }else if(kind==='trash'){
   add('path',{d:'M3 6h18'});
   add('path',{d:'M8 6V4h8v2'});
   add('path',{d:'M6 6l1 14h10l1-14'});
   add('path',{d:'M10 11v6'});
   add('path',{d:'M14 11v6'});
  }
  return s;
 }

 function isAssistDockOpen(){
  return Boolean(dockOpen&&dockEl&&dockEl.isConnected&&!dockEl.hidden);
 }

 let selectedFollowupChips=[];
 function clearSelectedFollowups(){
  if(!selectedFollowupChips.length)return;
  selectedFollowupChips=[];
  if(dockRefs?.stream){
   dockRefs.stream.querySelectorAll('.mb5221-followup-chip.is-selected').forEach(b=>{
    b.classList.remove('is-selected');
    b.setAttribute('aria-pressed','false');
   });
  }
 }

 function isBarSendMode(){
  return Boolean(!dockBusy&&barRefs?.inp);
 }

 function syncChatBar(){
  if(!barEl||!barRefs)return;
  const openNow=isAssistDockOpen();
  if(!openNow||dockBusy||document.activeElement!==barRefs.inp)barFocused=false;
  if(document.activeElement!==barRefs.inp)barRefs.inp.value=store.dirInput||'';
  if(!barRefs.inp.value)barRefs.inp.style.height='44px';
  else if(typeof barRefs.autoSizeInp==='function')barRefs.autoSizeInp();
  const selCount=selectedFollowupChips.length;
  const hasDraft=Boolean(String(barRefs.inp.value||'').trim()||visionRefDataUrl||selCount>0);
  const mode=(!hasDraft&&!dockBusy)?'gen':'send';
  const sendMode=mode==='send'&&!dockBusy;
  const hasChat=Array.isArray(store.chatLog)&&store.chatLog.length>0;
  const hasProse=Boolean(store.enabled&&getActiveClause());
  barEl.classList.toggle('is-open',openNow);
  barEl.classList.toggle('is-send',sendMode);
  barEl.classList.toggle('is-gen',mode==='gen');
  barEl.classList.toggle('has-active',Boolean(openNow||hasChat||hasProse));
  barRefs.icoBtn.classList.toggle('is-gen',mode==='gen');
  if(barLastMode!==mode){
   barLastMode=mode;
   if(mode==='gen'){
    barRefs.icoBtn.replaceChildren(mkToolbarSvg('sparkle',19));
   }else{
    barRefs.icoBtn.replaceChildren(mkToolbarSvg('send',17));
   }
  }
  let selBadge=barRefs.icoBtn.querySelector('.mb52326-send-badge');
  if(selCount>0&&mode==='send'&&!dockBusy){
   if(!selBadge){
    selBadge=mkEl('span','mb52326-send-badge',String(selCount));
    barRefs.icoBtn.append(selBadge);
   }else if(selBadge.textContent!==String(selCount)){
    selBadge.textContent=String(selCount);
   }
  }else if(selBadge){
   selBadge.remove();
  }
  barRefs.icoBtn.disabled=Boolean(dockBusy);
  barRefs.icoBtn.setAttribute('aria-pressed','false');
  const btnLbl=mode==='gen'?'이미지 생성':(selCount>0?('선택한 추천어 '+selCount+'개 전송'):'전송');
  barRefs.icoBtn.setAttribute('aria-label',btnLbl);
  barRefs.icoBtn.title=btnLbl;
  barRefs.inp.readOnly=!openNow;
  barRefs.inp.inputMode=openNow?'text':'none';
  barRefs.inp.disabled=dockBusy;
  barRefs.inp.placeholder=dockBusy?'AI 분석 중…':(selCount>0?('추천어 '+selCount+'개 선택됨 · 전송하거나 추가 입력…'):CHAT_PLACEHOLDER);
 }

 const CANVAS_VISION_KEY='mb_v5239_canvas_vision_v1';
 let visionAttachCanvas=(()=>{try{return localStorage.getItem(CANVAS_VISION_KEY)==='1';}catch(_){return false;}})();
 const saveCanvasVision=(on)=>{try{localStorage.setItem(CANVAS_VISION_KEY,on?'1':'0');}catch(_){}};
 let visionRefDataUrl='';
 let visionRefName='';
 let oneShotPrecision=false;
 let visionToolRefs=null;

 function encodeImgElToJpeg(imgEl,maxSide=768,quality=0.8){
  try{
   if(!imgEl||!imgEl.naturalWidth||!imgEl.naturalHeight)return '';
   const nw=imgEl.naturalWidth,nh=imgEl.naturalHeight;
   const scale=Math.min(1,maxSide/Math.max(nw,nh));
   const w=Math.max(1,Math.round(nw*scale)),h=Math.max(1,Math.round(nh*scale));
   const cv=document.createElement('canvas');
   cv.width=w;cv.height=h;
   const ctx=cv.getContext('2d');
   if(!ctx)return '';
   ctx.drawImage(imgEl,0,0,w,h);
   return cv.toDataURL('image/jpeg',quality);
  }catch(_){return '';}
 }

 function captureCurrentCanvasJpeg(){
  const img=document.getElementById('rd-nai-img')||document.querySelector('#rd-nai-modal .mb313-media img');
  if(!img||!img.complete||!img.naturalWidth||!img.getAttribute('src'))return '';
  return encodeImgElToJpeg(img,768,0.8);
 }

 function encodeFileToJpeg(file,maxSide=768,quality=0.8){
  return new Promise((resolve)=>{
   if(!file){resolve('');return;}
   const url=URL.createObjectURL(file);
   const img=new Image();
   img.onload=()=>{
    const out=encodeImgElToJpeg(img,maxSide,quality);
    URL.revokeObjectURL(url);
    resolve(out);
   };
   img.onerror=()=>{URL.revokeObjectURL(url);resolve('');};
   img.src=url;
  });
 }

 function syncVisionToolbar(){
  if(!visionToolRefs)return;
  const {canvasBtn,refBtn,proseBtn,previewEl,previewImg,previewLbl}=visionToolRefs;
  if(canvasBtn){
   canvasBtn.classList.toggle('is-active',Boolean(visionAttachCanvas&&!visionRefDataUrl));
   canvasBtn.setAttribute('aria-pressed',String(Boolean(visionAttachCanvas&&!visionRefDataUrl)));
  }
  if(refBtn){
   refBtn.classList.toggle('is-active',Boolean(visionRefDataUrl));
   refBtn.setAttribute('aria-pressed',String(Boolean(visionRefDataUrl)));
  }
  if(proseBtn){
   proseBtn.classList.toggle('is-active',Boolean(store.enabled));
   proseBtn.setAttribute('aria-pressed',String(Boolean(store.enabled)));
  }
  if(previewEl){
   const hasRef=Boolean(visionRefDataUrl);
   previewEl.hidden=!hasRef;
   if(hasRef){
    if(previewImg)previewImg.src=visionRefDataUrl;
    if(previewLbl)previewLbl.textContent=visionRefName?visionRefName.slice(0,14):'레퍼런스';
   }
  }
  syncChatBar();
 }

 window.rdProseV5Tools={
  getState:()=>({visionAttachCanvas,hasRef:Boolean(visionRefDataUrl),visionRefName,oneShotPrecision,proseEnabled:Boolean(store.enabled)}),
  setCanvasVision:(on)=>{visionAttachCanvas=Boolean(on);saveCanvasVision(visionAttachCanvas);if(visionAttachCanvas){visionRefDataUrl='';visionRefName='';}syncVisionToolbar();},
  setReferenceDataUrl:(url,name)=>{visionRefDataUrl=String(url||'');visionRefName=String(name||'레퍼런스');syncVisionToolbar();},
  setPrecision:(on)=>{oneShotPrecision=Boolean(on);syncVisionToolbar();},
  setProseEnabled:(on)=>{store.enabled=Boolean(on);saveStore();window.generate?.();syncBadge();syncVisionToolbar();}
 };

 function ensureAiChatBar(){
  const foot=document.querySelector('#rd-nai-modal .rd-st-foot');
  if(!foot)return null;
  if(barEl&&barEl.isConnected&&barEl.parentNode===foot){
   syncChatBar();
   return barEl;
  }
  const existing=document.getElementById('mb52143-ai-bar');
  if(existing&&existing!==barEl)existing.remove();

  barEl=mkEl('div','mb52143-ai-bar');
  barEl.id='mb52143-ai-bar';
  barEl.setAttribute('data-rd-ephemeral','');
  barEl.setAttribute('role','region');
  barEl.setAttribute('aria-label','AI 1줄 채팅 입력');

  const form=mkEl('form','mb52144-bar-form');

  const inp=mkEl('textarea','mb52143-bar-inp');
  inp.rows=1;
  inp.setAttribute('enterkeyhint','enter');
  inp.setAttribute('autocomplete','off');
  inp.placeholder=CHAT_PLACEHOLDER;
  inp.setAttribute('aria-label','AI 채팅 입력');
  inp.value=store.dirInput||'';

  let lastSubmitTs=0;
  const submitBar=()=>{
   const now=Date.now();
   if(now-lastSubmitTs<150)return;
   lastSubmitTs=now;
   if(!isAssistDockOpen())openAssistDock(inp,{fromBarFocus:true});
   const typed=String(inp.value||'').trim();
   const picked=selectedFollowupChips.slice();
   const combined=picked.length?(typed?(picked.join(', ')+', '+typed):picked.join(', ')):typed;
   if(combined||visionRefDataUrl||visionAttachCanvas){
    runAssistRequest(combined,picked.length&&!typed?{chipLabel:combined}:{});
   }else{
    dockStatusKind='warn';
    dockStatusMsg='지시할 내용을 입력해 주세요.';
    paintAssistDock();
   }
  };

  const openDockWithoutKeyboard=()=>{
   barOpenedViaTapAt=Date.now();
   barFocused=false;
   if(document.activeElement===inp)inp.blur();
   openAssistDock(inp,{fromBarFocus:true});
  };
  inp.addEventListener('click',()=>{
   if(!isAssistDockOpen()){
    openDockWithoutKeyboard();
    return;
   }
   if(Date.now()-barOpenedViaTapAt<260){
    if(document.activeElement===inp)inp.blur();
    barFocused=false;
    syncChatBar();
   }
  });
  inp.addEventListener('focus',()=>{
   if(!isAssistDockOpen()){
    openDockWithoutKeyboard();
    return;
   }
   if(Date.now()-barOpenedViaTapAt<260){
    inp.blur();
    barFocused=false;
    syncChatBar();
    return;
   }
   if(document.body.classList.contains('mb513-dock-folded')){
    window.rdMb401Codex?.unfoldDock?.();
   }
   barFocused=true;
   syncChatBar();
   window.__rdSyncKeyboard?.();
  });
  inp.addEventListener('blur',()=>{
   barFocused=false;
   autoSizeInp();
   syncChatBar();
   window.__rdSyncKeyboard?.();
  });
  const autoSizeInp=()=>{
   if(!inp.value||!inp.value.trim()){inp.style.height='44px';return;}
   inp.style.height='44px';
   const sh=inp.scrollHeight||44;
   inp.style.height=Math.min(88,Math.max(44,sh))+'px';
  };
  inp.addEventListener('input',()=>{
   store.dirInput=inp.value;
   autoSizeInp();
   saveStore();
   syncChatBar();
  });
  inp.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!e.isComposing&&e.keyCode!==229){
    e.preventDefault();
    submitBar();
   }
  });
  form.addEventListener('submit',e=>{
   e.preventDefault();
   submitBar();
  });
  form.append(inp);

  const icoBtn=mkBtn('','mb52143-bar-ico',()=>{
   if(barLastMode==='gen'){
    const goBtn=document.getElementById('rd-nai-go');
    if(goBtn&&!goBtn.disabled)goBtn.click();
    return;
   }
   if(!isAssistDockOpen()){
    openAssistDock(icoBtn,{fromBarFocus:true});
    if((inp.value||'').trim()||selectedFollowupChips.length)submitBar();
    return;
   }
   if(isBarSendMode()){
    submitBar();
    return;
   }
   toggleAssistDock(icoBtn);
  });
  const keepSendFocus=e=>{if(isBarSendMode())e.preventDefault();};
  icoBtn.addEventListener('pointerdown',keepSendFocus);
  icoBtn.addEventListener('mousedown',keepSendFocus);
  barLastMode=null;

  const toolsRow=mkEl('div','mb5238-ai-tools');
  toolsRow.id='mb5238-ai-tools';
  const refInput=document.createElement('input');
  refInput.type='file';
  refInput.accept='image/*';
  refInput.hidden=true;
  refInput.addEventListener('change',async()=>{
   const f=refInput.files&&refInput.files[0];
   refInput.value='';
   if(!f)return;
   const dataUrl=await encodeFileToJpeg(f,768,0.8);
   if(!dataUrl){window.rdToast?.('이미지를 읽지 못했어요','warn');return;}
   visionRefDataUrl=dataUrl;
   visionRefName=f.name||'레퍼런스';
   syncVisionToolbar();
   if(!isAssistDockOpen())openAssistDock(refBtn,{fromBarFocus:false});
   const _vCfg=getAiCfg();
   if(_vCfg&&inferStaticModelProfile(_vCfg.model).supportsVision===false){
    window.rdToast?.('현재 모델('+shortModelName(_vCfg.model)+')은 이미지를 볼 수 없어요. Claude·Qwen·Mistral·Gemini 모델로 변경해 주세요.','warn');
   }else{
    window.rdToast?.('레퍼런스 첨부됨 (1회 전송 · 화풍/캐릭 유지)','ok');
   }
  });

  const canvasBtn=mkBtn('👁️ 현재 그림','mb5238-tool-pill',()=>{
   visionAttachCanvas=!visionAttachCanvas;
   saveCanvasVision(visionAttachCanvas);
   if(visionAttachCanvas){
    visionRefDataUrl='';
    visionRefName='';
    const _vCfg=getAiCfg();
    if(_vCfg&&inferStaticModelProfile(_vCfg.model).supportsVision===false){
     window.rdToast?.('현재 모델('+shortModelName(_vCfg.model)+')은 이미지를 볼 수 없어요. Claude·Qwen·Mistral·Gemini 모델로 변경해 주세요.','warn');
    }else{
     window.rdToast?.('현재 그림 함께 보기 ON (끄기 전까지 유지)','ok');
    }
   }else{
    window.rdToast?.('현재 그림 함께 보기 OFF','ok');
   }
   syncVisionToolbar();
  });
  canvasBtn.id='mb5238-vis-canvas';
  canvasBtn.title='방금 생성된 캔버스 이미지를 함께 보고 수정';

  const refBtn=mkBtn('📷 레퍼런스','mb5238-tool-pill',()=>{
   refInput.click();
  });
  refBtn.id='mb5238-vis-ref';
  refBtn.title='참고 사진 1장 첨부 (현재 화풍·캐릭터 유지)';

  const proseBtn=mkBtn('✍️ 자연어','mb5238-tool-pill',()=>{
   store.enabled=!store.enabled;
   saveStore();
   window.generate?.();
   syncBadge();
   syncVisionToolbar();
   window.rdToast?.(store.enabled?'자연어 프롬프트 ON (태그+자연어 함께 생성)':'자연어 프롬프트 OFF (태그 전용 모드)','ok');
  });
  proseBtn.id='mb5238-prose-btn';
  proseBtn.title='V5 영어 자연어 프롬프트 포함 여부 켜기/끄기';

  const logDlBtn=mkBtn('📥 로그','mb5238-tool-pill',()=>{
   try{
    const log=window.MB_PROSE_V5?.exportDiagnosticLog?.();
    if(!log){window.rdToast?.('로그를 불러오지 못했어요','err');return;}
    const now=new Date();
    const pad=n=>String(n).padStart(2,'0');
    const stamp=now.getFullYear()+'-'+pad(now.getMonth()+1)+'-'+pad(now.getDate())+'-'+pad(now.getHours())+pad(now.getMinutes())+pad(now.getSeconds());
    const blob=new Blob([JSON.stringify(log,null,2)],{type:'application/json;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;
    a.download='nai-hotfix-log-'+stamp+'.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    window.rdToast?.('채팅 로그 + 전체 프롬프트 저장됨 ('+(log.turns?.length||0)+'턴)','ok');
   }catch(_){window.rdToast?.('로그 저장에 실패했어요','err');}
  });
  logDlBtn.id='mb5238-log-dl-btn';
  logDlBtn.style.padding='0 8px';
  logDlBtn.title='채팅 로그 + 현재 전체 프롬프트 JSON 다운로드 (빠른 핫픽스용)';

  const previewEl=mkEl('span','mb5238-vis-preview');
  previewEl.id='mb5238-vis-preview';
  previewEl.hidden=true;
  const previewImg=document.createElement('img');
  previewImg.className='mb5238-vis-thumb';
  previewImg.alt='레퍼런스';
  const previewLbl=mkEl('span','mb5238-vis-lbl','레퍼런스');
  const previewClr=mkBtn('×','mb5238-vis-clr',()=>{
   visionRefDataUrl='';
   visionRefName='';
   syncVisionToolbar();
  });
  previewClr.setAttribute('aria-label','레퍼런스 제거');
  previewEl.append(previewImg,previewLbl,previewClr);

  toolsRow.append(canvasBtn,proseBtn,refBtn,logDlBtn,previewEl,refInput);
  const inputRow=mkEl('div','mb5238-bar-row');
  inputRow.append(form,icoBtn);
  barEl.append(toolsRow,inputRow);
  foot.prepend(barEl);
  barRefs={form,icoBtn,inp,autoSizeInp};
  visionToolRefs={canvasBtn,refBtn,proseBtn,previewEl,previewImg,previewLbl};
  syncVisionToolbar();
  syncChatBar();
  return barEl;
 }

 function triggerStudioGenerate(){
  if(window.rdNai?.isBusy?.()){window.rdToast?.('이미 이미지를 생성하고 있어요','warn');return;}
  if(typeof window.rdNai?.generateSingle==='function'){window.rdNai.generateSingle(1);return;}
  document.getElementById('rd-nai-go')?.click();
 }

 function mountToolbarInHistBar(toolbar){
  if(!toolbar)return false;
  const bar=document.getElementById('mb315-hist-bar')||window.rdEnsureHistBar?.();
  if(bar){
   bar.hidden=false;
   if(!bar.dataset.hasHist)bar.dataset.hasHist='0';
   const pos=bar.querySelector('#mb315-hist-pos');
   if(pos){
    if(toolbar.parentNode!==bar||pos.nextSibling!==toolbar)pos.after(toolbar);
    return true;
   }
   const acts=bar.querySelector('.mb315-hist-acts');
   if(acts){
    if(toolbar.parentNode!==bar||acts.previousSibling!==toolbar)acts.before(toolbar);
    return true;
   }
  }
  const media=document.querySelector('#rd-nai-modal .mb313-media');
  const histEl=document.getElementById('rd-nai-hist');
  if(media){
   if(histEl&&histEl.parentNode===media)histEl.before(toolbar);
   else if(toolbar.parentNode!==media)media.append(toolbar);
  }
  return false;
 }


 function syncAiToolbarSeed(){
  if(!dockRefs)return;
  const sum=window.rdGetStudioQuickSummary?.();
  const stLbl=String(sum?.labels?.style||'').trim();
  const chLbl=String(sum?.labels?.char||'').trim();
  const stFilled=Boolean(sum?.filled?.style&&stLbl);
  const chFilled=Boolean(sum?.filled?.char&&chLbl);
  if(dockRefs.seedStyleBtn){
   const lblEl=dockRefs.seedStyleBtn.querySelector('.mb5238-seed-txt');
   const txt=stFilled?('화풍: '+stLbl):'화풍 선택';
   if(lblEl)lblEl.textContent=txt;else dockRefs.seedStyleBtn.textContent=txt;
   dockRefs.seedStyleBtn.classList.toggle('is-filled',stFilled);
  }
  if(dockRefs.seedCharBtn){
   const lblEl=dockRefs.seedCharBtn.querySelector('.mb5238-seed-txt');
   const txt=chFilled?('캐릭: '+chLbl):'캐릭터 선택';
   if(lblEl)lblEl.textContent=txt;else dockRefs.seedCharBtn.textContent=txt;
   dockRefs.seedCharBtn.classList.toggle('is-filled',chFilled);
  }
  if(!syncAiToolbarSeed._painting&&isAssistDockOpen()&&!(Array.isArray(store.chatLog)&&store.chatLog.length)&&!undoneBubbleStack.length&&!pendingTurn){
   syncAiToolbarSeed._painting=true;
   try{paintAssistDock();}finally{syncAiToolbarSeed._painting=false;}
  }
 }


 function ensureAssistDock(){
  const mainDock=document.getElementById('mb332-canvas-dock');
  const media=document.querySelector('#rd-nai-modal .mb313-media');
  if(!mainDock||!media)return null;
  if(dockEl&&dockEl.isConnected&&dockRefs?.toolbar?.isConnected){
   mountToolbarInHistBar(dockRefs.toolbar);
   if(dockRefs.seedBar&&dockRefs.seedBar.parentNode!==media)media.append(dockRefs.seedBar);
   return dockEl;
  }
  const existingDock=document.getElementById('mb52141-ai-dock');
  if(existingDock&&existingDock!==dockEl)existingDock.remove();
  const existingTb=document.getElementById('mb52144-ai-toolbar');
  if(existingTb&&existingTb!==dockRefs?.toolbar)existingTb.remove();

  /* Relaxed 7-button single-row quick bar inside #mb315-hist-bar .mb315-hist-acts:
   * [ChatClear][Style icon][Char icon + count] + shared 12-tab [Coord][Seed][HoldCmp][HistDel]
   */
  const toolbar=mkEl('div','mb52144-ai-toolbar');
  toolbar.id='mb52144-ai-toolbar';
  toolbar.setAttribute('data-rd-ephemeral','');
  toolbar.setAttribute('role','group');
  toolbar.setAttribute('aria-label','AI 도구');
  toolbar.hidden=false;

  const clearBtn=mkBtn('','mb52144-tb-btn is-ico is-danger',async()=>{
   const stState=window.rdMb401Codex?.getStudioDirectorState?.()||{mainTags:[]};
   const sumNow=window.rdGetStudioQuickSummary?.();
   const hasStyle=Boolean(sumNow?.filled?.style);
   const hasChar=Boolean(sumNow?.filled?.char);
   const hasScene=Boolean((stState.mainTags&&stState.mainTags.length)||String(store.customText||'').trim());
   const hasChat=Boolean(store.chatLog?.length||store.chatHistory?.length||String(store.dirInput||'').trim());
   const hasImage=Boolean(window.rdNai?.getCurUrl?.()||hasRenderedStageImg());
   const hasCastSheets=Boolean((window.MB_CUT_MANGA?.loadSharedCast?.()||[]).length);
   if(!hasStyle&&!hasChar&&!hasScene&&!hasChat&&!hasImage&&!hasCastSheets&&!undoneBubbleStack.length){
    window.rdToast?.('이미 새 작업 상태예요','warn');
    return;
   }
   if(typeof window.rdConfirm==='function'){
    const ok=await window.rdConfirm({
     title:'새 작업으로 전체 초기화',
     body:'화풍·캐릭터·배경·의상·화면·대화를 모두 비우고 처음부터 시작할까요?',
     confirmText:'전체 초기화',
     danger:true
    });
    if(!ok)return;
   }
   dockAbort?.abort();
   pendingTurn=null;
   undoneBubbleStack=[];
   clearSelectedFollowups();
   const undoBefore=typeof window.captureUndoSnapshot==='function'?window.captureUndoSnapshot(['mb_tab_tags_v1','mb_cast_slots_v1','mb_custom_chips_active_v1','rd_v5_prose_studio_v1','mb_shared_cast_sheets_v1']):null;
   const doReset=()=>{
    window.resetAllSelections?.();
    window.rdMb401Codex?.clearActiveCustom?.();
    window.rdMb401Codex?.clearTabTags?.();
    window.rdMb401Codex?.resetCastSlots?.();
    window.MB_CUT_MANGA?.clearSharedCast?.();
   };
   if(typeof window.withUndoSuppressed==='function')window.withUndoSuppressed(doReset);
   else doReset();
   if(undoBefore&&typeof window.pushUndoSnapshot==='function')window.pushUndoSnapshot(undoBefore);
   store.chatLog=[];store.chatHistory=[];store.pendingOptions=[];store.pendingOptionsAge=0;
   store.dirInput='';store.customText='';store.koBackText='';store.sourceKind='';store.enabled=true;
   store.sessionId=makeSessionUuid();
   visionRefDataUrl='';visionRefName='';
   saveStore();
   syncVisionToolbar();
   window.rdNai?.resetRefineSession?.();
   window.rdNai?.newWorkGroup?.();
   window.generate?.();
   window.rdSyncCoordBadges?.();
   window.rdSyncCanvasDock?.();
   window.rdFlowSyncStudioBadges?.();
   dockStatusMsg='';dockStatusKind='muted';
   paintAssistDock();
   window.rdToast?.('새 작업을 시작했어요 (화풍·캐릭터·화면·챗 초기화)','ok');
  });
  clearBtn.append(mkToolbarSvg('chatClear',18));
  clearBtn.setAttribute('aria-label','새 작업 (화풍·캐릭터·챗 초기화)');
  clearBtn.title='새 작업 (화풍·캐릭터·챗 초기화)';

  const poseResetBtn=mkBtn('','mb52144-tb-btn is-ico is-pose-reset',async()=>{
   const stState=window.rdMb401Codex?.getStudioDirectorState?.()||{mainTags:[],chars:[]};
   const POSE_SHOT_SET=new Set(['pose','shot','action','expr']);
   const hasMainPose=(stState.mainTags||[]).some(t=>t&&POSE_SHOT_SET.has(String(t.tab||'')));
   const hasSlotPose=(stState.chars||[]).some(c=>(c.targetTags||[]).some(t=>t&&POSE_SHOT_SET.has(String(t.tab||''))));
   const hasProse=Boolean(String(store.customText||'').trim());
   const hasCoords=Boolean(Object.keys(window.rdNai?.getCustomCoords?.()||{}).length);
   if(!hasMainPose&&!hasSlotPose&&!hasProse&&!hasCoords){
    window.rdToast?.('비울 포즈·구도가 없어요','warn');
    return;
   }
   if(typeof window.rdConfirm==='function'){
    const ok=await window.rdConfirm({
     title:'포즈·구도만 초기화',
     body:'화풍·캐릭터·배경·조명·의상은 그대로 두고, 포즈·행동·구도·시선·좌표·자연어만 비울까요?',
     confirmText:'포즈·구도 비우기',
     danger:false
    });
    if(!ok)return;
   }
   dockAbort?.abort();
   pendingTurn=null;
   clearSelectedFollowups();
   const undoBefore=typeof window.captureUndoSnapshot==='function'?window.captureUndoSnapshot(['mb_tab_tags_v1','mb_cast_slots_v1','rd_v5_prose_studio_v1']):null;
   const doPoseReset=()=>{
    window.rdMb401Codex?.clearPoseAndShotTags?.();
   };
   if(typeof window.withUndoSuppressed==='function')window.withUndoSuppressed(doPoseReset);
   else doPoseReset();
   if(undoBefore&&typeof window.pushUndoSnapshot==='function')window.pushUndoSnapshot(undoBefore);
   starterPoseReroll+=1;
   store.customText='';store.koBackText='';store.pendingOptions=[];store.pendingOptionsAge=0;
   store.chatLog=Array.isArray(store.chatLog)?store.chatLog:[];
   store.chatLog.push({mode:'info',poseReset:true,u:'[포즈·구도 초기화]',s:'포즈·구도·좌표·자연어만 비웠어요 (화풍·캐릭터·배경·의상 유지)',ts:Date.now()});
   saveStore();
   window.rdNai?.clearCoordCells?.();
   window.generate?.();
   window.rdSyncCoordBadges?.();
   window.rdSyncCanvasDock?.();
   window.rdFlowSyncStudioBadges?.();
   dockStatusMsg='';dockStatusKind='muted';
   paintAssistDock();
   window.rdToast?.('포즈·구도만 비웠어요 (배경·의상·인물 유지)','ok');
  });
  poseResetBtn.id='mb52518-pose-reset-btn';
  poseResetBtn.append(mkToolbarSvg('poseReset',18));
  poseResetBtn.setAttribute('aria-label','포즈·구도만 초기화 (배경·의상·인물 유지)');
  poseResetBtn.title='포즈·구도만 초기화 (배경·의상·인물 유지)';

  toolbar.append(clearBtn,poseResetBtn);
  mountToolbarInHistBar(toolbar);

  /* AI chat body mounted inside #mb332-canvas-dock right below the shared swipe grabber */
  dockEl=mkEl('section','mb52141-ai-dock');
  dockEl.id='mb52141-ai-dock';
  dockEl.setAttribute('data-rd-ephemeral','');
  dockEl.setAttribute('aria-label','AI 채팅');
  dockEl.hidden=true;

  const chatBox=mkEl('div','mb52145-chat-box');

  document.getElementById('mb5237-canvas-seed-bar')?.remove();
  const topMetaRow=mkEl('div','mb5222-top-meta');
  const seedBar=mkEl('div','mb5222-seed-bar mb5237-canvas-seed-bar');
  seedBar.id='mb5237-canvas-seed-bar';
  seedBar.setAttribute('data-rd-ephemeral','');
  const mkSeedPill=(initLbl,slot)=>{
   const b=mkBtn('','mb5222-seed-pill mb5238-seed-pill',()=>{window.rdOpenStudioToolSheet?.(slot);});
   b.dataset.seedSlot=slot;
   const sp=mkEl('span','mb5238-seed-txt',initLbl);
   const cr=mkEl('span','mb5238-seed-caret','▾');
   cr.setAttribute('aria-hidden','true');
   b.append(sp,cr);
   return b;
  };
  const seedStyleBtn=mkSeedPill('화풍 선택','style');
  const seedCharBtn=mkSeedPill('캐릭터 선택','char');
  seedBar.append(seedStyleBtn,seedCharBtn);
  media.append(seedBar);

  const creditBar=mkEl('div','mb52149-credit-bar');
  creditBar.id='mb52149-credit-bar';
  creditBar.setAttribute('role','status');
  creditBar.setAttribute('aria-live','polite');
  creditBar.hidden=true;
  topMetaRow.append(creditBar);

  const stream=mkEl('div','mb52141-chat-stream');
  stream.setAttribute('aria-live','polite');

  const statusRow=mkEl('div','mb52144-status-row');
  statusRow.hidden=true;
  const statusEl=mkEl('p','mb52141-status','');
  statusEl.setAttribute('role','status');
  const cancelBtn=mkBtn('취소','mb52144-cancel-btn',()=>{dockAbort?.abort();});
  cancelBtn.hidden=true;
  const keyBtn=mkBtn('AI 설정','mb52144-cancel-btn',()=>{window.rdOpenAiSettings?.(keyBtn);});
  keyBtn.hidden=true;
  statusRow.append(statusEl,cancelBtn,keyBtn);

  chatBox.append(topMetaRow,stream,statusRow);
  dockEl.append(chatBox);
  mainDock.append(dockEl);

  dockRefs={toolbar,clearBtn,chatBox,topMetaRow,seedBar,seedStyleBtn,seedCharBtn,creditBar,stream,statusRow,statusEl,cancelBtn,keyBtn};
  syncAiToolbarSeed();
  try{window.MB_CUT_MANGA?.syncBubbleSeedBtn?.();}catch(_){}
  return dockEl;
 }

 /* Zero-cost local chat inspect commands (no OpenRouter API call, no Undo stack pollution) */
 function tryHandleLocalChatCommand(rawText){
  const t=String(rawText||'').trim();
  if(!t)return false;
  const hasEdit=/(바꿔|수정|변경|추가|넣어|넣으면|빼\s*줘|빼줘|빼면|삭제|제거|지워|비워|올려|높여|낮춰|줄여|세게|강하게|약하게|2배|번역해|만들어|작성해|생성해|고쳐|다시\s*써|보강|정리해|켜\s*줘|꺼\s*줘|잠가|풀어|추천|제안|개선|어떻게|좋을까|괜찮|평가|피드백|분석)/i.test(t);
  if(hasEdit)return false;
  const isInspect=/(보여\s*줘|보여줘|보여\s*줄래|보여|확인|알려\s*줘|알려줘|알려|뭐야|뭐\s*있|뭐\s*들어가|열어\s*줘|출력|보기|체크|조회|상태|목록|전문|원문)$/i.test(t)||/(보여|확인|알려|조회|출력|보기)/i.test(t);
  if(!isInspect)return false;
  const wantProse=/(자연어|원문|번역본|번역문|영문\s*문장|prose)/i.test(t);
  const wantPrompt=/(프롬프트|프롬|전체\s*태그|현재\s*태그|지금\s*태그|담은\s*태그|태그\s*목록|uc|네거티브|네거|시드|좌표|prompt)/i.test(t);
  if(!wantProse&&!wantPrompt)return false;

  let summary='',blocks=[],copyText='',copyLabel='';
  if(wantProse&&!wantPrompt){
   const enTxt=String(store.customText||'').trim();
   const koTxt=String(store.koBackText||'').trim();
   const st=store.enabled?'반영 ON':'반영 OFF';
   if(enTxt){
    summary='현재 자연어 원문 ('+st+' · ~'+estTokens(enTxt)+' tok)';
    blocks.push({label:'영문 원문',text:enTxt,sub:''});
    if(koTxt)blocks.push({label:'한글 번역',text:koTxt,sub:''});
    copyText=enTxt;
    copyLabel='원문 복사';
   }else{
    summary='아직 생성된 자연어 원문이 없어요 ('+st+')';
   }
  }else{
   let pr={};
   try{pr=window.rdNai?.previewCurrentPrompt?.()||{};}
   catch(_){try{pr=window.rdNai?.readPrompt?.(true,true)||{};}catch(__){pr={};}}
   const mainTxt=String(pr.pos||'').trim();
   const negTxt=String(pr.neg||'').trim();
   const chars=Array.isArray(pr.chars)?pr.chars:[];
   const coords=window.rdNai?.getCoordCells?.()||[];
   const coordMap=new Map(coords.map(c=>[c.slot,c.cell]));
   const seedLocked=Boolean(window.rdNai?.getRefineSeedLock?.());
   const seedVal=String(window.rdNai?.getLockedSeed?.()||'').trim();
   const enTxt=String(store.customText||'').trim();
   const koTxt=String(store.koBackText||'').trim();
   blocks.push({label:'메인 프롬프트'+(mainTxt?' (~'+estTokens(mainTxt)+' tok)':''),text:mainTxt||'(비어 있음)',sub:''});
   if(enTxt){
    blocks.push({label:'자연어 원문 ('+(store.enabled?'ON':'OFF')+')',text:enTxt,sub:koTxt?'번역: '+koTxt:''});
   }
   for(let i=0;i<chars.length;i++){
    const c=chars[i]||{};
    const cTxt=String(c.text||c.prompt||'').trim();
    const cUc=String(c.uc||'').trim();
    const cell=coordMap.get(i+1)||'';
    if(cTxt||cUc){
     blocks.push({label:'캐릭터 '+(i+1)+(cell?' ('+cell+')':''),text:cTxt||'(비어 있음)',sub:cUc?'UC: '+cUc:''});
    }
   }
   if(negTxt)blocks.push({label:'공통 UC',text:negTxt,sub:''});
   if(seedLocked&&seedVal)blocks.push({label:'고정 시드',text:seedVal,sub:''});
   summary='현재 프롬프트'+(chars.length?' · 캐릭터 '+chars.length+'명':'')+(store.enabled&&enTxt?' · 자연어 ON':'');
   copyText=mainTxt;
   copyLabel='메인 복사';
  }

  const entry={u:t.slice(0,220),s:summary.slice(0,120),mode:'info',diff:[],blocks,conflicts:[],hint:'',copyText,copyLabel,chips:[],en:'',ko:''};
  store.chatLog=[...(store.chatLog||[]),entry].slice(-60);
  store.dirInput='';
  saveStore();
  barFocused=false;
  if(barRefs?.inp){
   barRefs.inp.value='';
   if(document.activeElement===barRefs.inp)barRefs.inp.blur();
  }
  dockStatusKind='ok';
  dockStatusMsg='';
  paintAssistDock();
  window.__rdSyncKeyboard?.();
  return true;
 }

 async function runAssistRequest(rawText,opts={}){
  if(dockBusy){dockAbort?.abort();return;}
  const text=String(rawText||'').trim();
  const preset=String(opts.preset||'');
  const action=String(opts.action||'');
  let effText=text;
  let reqVisionMode='';
  let reqVisionDataUrl='';
  const reqPrecision=Boolean(opts.precision||oneShotPrecision);
  if(oneShotPrecision){oneShotPrecision=false;syncVisionToolbar();}
  if(!preset&&action!=='synth'){
   if(visionRefDataUrl){
    reqVisionMode='reference';
    reqVisionDataUrl=visionRefDataUrl;
    if(!effText)effText='이 레퍼런스 이미지의 구도·포즈·조명·분위기를 현재 화풍과 캐릭터를 유지한 채 반영해 줘';
   }else if(visionAttachCanvas){
    const shot=captureCurrentCanvasJpeg();
    if(shot){
     reqVisionMode='canvas';
     reqVisionDataUrl=shot;
     if(!effText)effText='방금 생성된 현재 그림을 보고 어색한 부분이나 개선할 구도·표정·태그를 제안해 줘';
    }
   }
  }
  if(!preset&&!action&&!effText){
   dockStatusKind='warn';
   dockStatusMsg='지시할 내용을 입력해 주세요.';
   paintAssistDock();
   return;
  }
  const reqMetaBadges=[];
  if(reqVisionMode==='reference')reqMetaBadges.push('🖼️ 레퍼런스');
  if(reqPrecision)reqMetaBadges.push('🧠 정밀');

  if(!preset&&!action&&effText){
   maybeAutoLearnFromPraise(effText);
  }
  if(!preset&&!action&&tryHandleLocalChatCommand(text)){
   return;
  }
  const cfg=getAiCfg();
  if(!cfg){
   dockStatusKind='warn';
   dockStatusMsg='OpenRouter API 키가 필요해요 (⋯ → 앱·API).';
   paintAssistDock();
   return;
  }

  if(visionRefDataUrl){visionRefDataUrl='';visionRefName='';}
  clearSelectedFollowups();
  syncVisionToolbar();

  dockAbort?.abort();
  const ac=new AbortController();
  dockAbort=ac;
  barFocused=false;
  const turnLbl=opts.chipLabel||effText||(action==='synth'?'[태그 → V5 자연어 종합]':(preset==='uc'?'[UC 방어]':'[좌표 정리]'));
  const clearInput=Boolean(!preset&&!opts.chipLabel&&action!=='synth');
  const prevBarText=clearInput?(barRefs?.inp?.value||text):'';
  if(clearInput&&barRefs?.inp){
   barRefs.inp.value='';
   store.dirInput='';
   if(document.activeElement===barRefs.inp)barRefs.inp.blur();
  }else if(barRefs?.inp&&document.activeElement===barRefs.inp){
   barRefs.inp.blur();
  }
  dockBusy=true;
  dockStatusKind='busy';
  dockStatusMsg='';
  pendingTurn={
   u:String(turnLbl).slice(0,220),
   label:(action==='synth'?'자연어 정리 중':(reqPrecision?'정밀 보정 중':(reqVisionDataUrl?'이미지 분석 중':'생각 중')))+' · '+shortModelName(cfg.model),
   startedAt:Date.now()
  };
  paintAssistDock();

  try{
   if(action==='synth'){
    const resObj=await synthesizeStudioProseWithAi({tone:store.tone||'natural',signal:ac.signal});
    const snap=typeof window.captureUndoSnapshot==='function'?window.captureUndoSnapshot([STORE_KEY],true):null;
    store.customText=resObj.en;
    store.koBackText=resObj.ko||'';
    store.sourceKind='ai';
    store.enabled=true;
    const _hh2=window.rdNaiGetHistHead?.();
    const entry={u:'[태그 → V5 자연어 종합]',s:'현재 태그들을 자연스러운 V5 문장으로 정리해 반영했어요.',summary:'자연어 문장 반영 완료',reply:'현재 태그들을 자연스러운 V5 문장으로 정리해 반영했어요.',mode:'edit',diff:[{kind:'en',text:resObj.ko||resObj.en.slice(0,64)}],conflicts:[],hint:'',chips:[],en:resObj.en,ko:resObj.ko||'',creditMeta:buildBubbleCreditMeta(),prevHistId:_hh2?_hh2.curId:null,prevTopHistId:_hh2?_hh2.topId:0};
    undoneBubbleStack=[];
    store.chatLog=[...(store.chatLog||[]),entry].slice(-60);
    store.chatHistory=[...(store.chatHistory||[]),{u:entry.u,s:entry.summary}].slice(-60);
    saveStore();
    if(snap&&typeof window.pushUndoSnapshot==='function')window.pushUndoSnapshot(snap);
    window.generate?.();
    dockStatusKind='ok';
    dockStatusMsg='';
   }else{
    const plan=await runUnifiedAssistWithAi(effText,{preset,signal:ac.signal,visionMode:reqVisionMode,visionDataUrl:reqVisionDataUrl,precision:reqPrecision,fromOrthogonalChip:Boolean(opts.fromOrthogonalChip),preVagueSnapshot:opts.preVagueSnapshot||null});
    const committed=commitUnifiedPlan(plan,turnLbl,{clearInput,metaBadges:reqMetaBadges});
    if(!committed.ok)throw new Error('새로 반영할 변경 사항이 없어요.');
    dockStatusKind='ok';
    dockStatusMsg='';
    if(!committed.replyOnly&&!committed.proposeOnly&&!committed.pauseAutoGen&&store.autoGen&&!window.rdNai?.isBusy?.()){
     setTimeout(()=>triggerStudioGenerate(),80);
    }
   }
  }catch(e){
   if(clearInput&&prevBarText&&barRefs?.inp&&!barRefs.inp.value.trim()){
    barRefs.inp.value=prevBarText;
    store.dirInput=prevBarText;
   }
   dockStatusKind='warn';
   dockStatusMsg=e?.message||'요청에 실패했어요.';
  }finally{
   if(dockAbort===ac)dockAbort=null;
   pendingTurn=null;
   dockBusy=false;
   paintAssistDock();
   window.__rdSyncKeyboard?.();
  }
 }


  function parseAiReplyTagToken(rawToken,koLookup){
   let s=String(rawToken||'').trim().replace(/^[-•*]\s*/,'').replace(/[.;]+$/,'').trim();
   if(!s)return null;
   let weight='';
   const wm=s.match(/^(.*?)\s*\(\s*(-?\d+(?:\.\d+)?)\s*\)\s*$/);
   if(wm){s=wm[1].trim();weight=wm[2];}
   else{
    const wm2=s.match(/^(-?\d+(?:\.\d+)?)::(.+?)::$/);
    if(wm2){weight=wm2[1];s=wm2[2].trim();}
   }
   if(!s)return null;
   let ko='';
   const hasKo=/[가-힣]/.test(s);
   if(!hasKo&&typeof koLookup==='function'){
    try{
     const res=String(koLookup(s)||'').trim();
     const isVerboseDef=res.length>14||/(?:경우|나타내는|차지하는|보여주는|의미함|상태임|모습임|표현임|임$|함$|됨$)/.test(res);
     if(res&&/[가-힣]/.test(res)&&!isVerboseDef)ko=res;
    }catch(_){}
   }
   return {raw:s,label:ko||s,en:ko?s:'',weight};
  }
  function isLikelyTagListItems(items){
   if(!items.length)return false;
   let tagLike=0;
   for(const it of items){
    const core=String(it||'').trim().replace(/\s*\(\s*-?\d+(?:\.\d+)?\s*\)\s*$/,'').trim();
    if(!core)continue;
    if(core.length<=44&&!/[.!?]$/.test(core)&&(/^[a-z0-9_\s,'\-/#:+()]+$/i.test(core)||items.length>=2))tagLike++;
   }
   return tagLike>=Math.max(1,Math.ceil(items.length*0.6));
  }
  function parseAiReplyBlocks(rawText,koLookup){
   let txt=String(rawText||'').replace(/\r\n/g,'\n').trim();
   if(!txt)return [];
   txt=txt.replace(/([^\n])\s+(\*\*[^*\n]{1,36}\*\*)/g,'$1\n$2');
   txt=txt.replace(/(\*\*[^*\n]{1,36}\*\*)\s+(?=[^\n])/g,'$1\n');
   const rawLines=txt.split('\n');
   const lines=[];
   let inSection=false;
   for(let line of rawLines){
    line=line.trim();
    if(!line)continue;
    if(/^\*\*[^*]+\*\*:?$/.test(line)){
     inSection=true;
     lines.push(line);
     continue;
    }
    if((inSection||/^[-•]\s+/.test(line))&&/\s+-\s+(?=[A-Za-z가-힣0-9])/.test(line)){
     const parts=line.split(/\s+-\s+(?=[A-Za-z가-힣0-9])/);
     for(let j=0;j<parts.length;j++){
      const part=parts[j].trim();
      if(!part)continue;
      if(j===0&&!/^[-•]\s+/.test(part))lines.push(part);
      else lines.push(/^[-•]\s+/.test(part)?part:('- '+part));
     }
    }else{
     lines.push(line);
    }
   }
   const blocks=[];
   let pendingChips=[];
   const flushChips=()=>{
    if(pendingChips.length){
     blocks.push({type:'chips',items:pendingChips});
     pendingChips=[];
    }
   };
   for(const line of lines){
    const hdrM=line.match(/^\*\*([^*]{1,36})\*\*:?$/);
    if(hdrM){
     flushChips();
     blocks.push({type:'heading',text:hdrM[1].trim()});
     continue;
    }
    const bulletM=line.match(/^[-•]\s+(.+)$/);
    if(bulletM){
     const body=bulletM[1].trim();
     const rowM=body.match(/^([가-힣A-Za-z0-9_·()\s]{1,18})[:：]\s*(.+)$/);
     if(rowM){
      const rowLabel=rowM[1].trim();
      const rest=rowM[2].trim();
      const trailingM=rest.match(/^([A-Za-z0-9_\s,'\-/#:+().,]+?)\s+([가-힣][^,]*[.!?요다])$/);
      const tagPart=trailingM?trailingM[1].trim():rest;
      const tailText=trailingM?trailingM[2].trim():'';
      const rawItems=tagPart.split(/\s*,\s*/).filter(Boolean);
      if(isLikelyTagListItems(rawItems)){
       flushChips();
       const chips=rawItems.map(t=>parseAiReplyTagToken(t,koLookup)).filter(Boolean);
       blocks.push({type:'row',label:rowLabel,items:chips});
       if(tailText)blocks.push({type:'text',text:tailText});
       continue;
      }
     }
     const trailingM=body.match(/^([A-Za-z0-9_\s,'\-/#:+().,]+?)\s+([가-힣][^,]*[.!?요다])$/);
     const tagPart=trailingM?trailingM[1].trim():body;
     const tailText=trailingM?trailingM[2].trim():'';
     const rawItems=tagPart.split(/\s*,\s*/).filter(Boolean);
     if(isLikelyTagListItems(rawItems)&&rawItems.every(x=>x.trim().length<=44)){
      for(const t of rawItems){
       const tok=parseAiReplyTagToken(t,koLookup);
       if(tok)pendingChips.push(tok);
      }
      if(tailText){
       flushChips();
       blocks.push({type:'text',text:tailText});
      }
      continue;
     }
     flushChips();
     blocks.push({type:'bullet',text:body});
     continue;
    }
    flushChips();
    blocks.push({type:'text',text:line});
   }
   flushChips();
   return blocks;
  }
  function appendInlineBold(el,text){
   const parts=String(text||'').split(/(\*\*[^*]+\*\*)/g);
   for(const part of parts){
    if(!part)continue;
    if(part.startsWith('**')&&part.endsWith('**')&&part.length>4){
     const st=document.createElement('strong');
     st.textContent=part.slice(2,-2);
     el.append(st);
    }else{
     el.append(document.createTextNode(part));
    }
   }
  }
  function mkAiTagChipEl(tok){
   const chip=mkEl('span','mb5232-tag-chip');
   if(tok.en)chip.title=tok.en;
   chip.append(mkEl('span','mb5232-chip-lbl',tok.label));
   if(tok.weight)chip.append(mkEl('span','mb5232-chip-wt',tok.weight));
   return chip;
  }
  function renderAiReplyBody(rawText){
   const wrap=mkEl('div','mb52145-ai-msg');
   const koFn=typeof window!=='undefined'?window.rdMb401Codex?.getKoForTag:null;
   const blocks=parseAiReplyBlocks(rawText,koFn);
   if(!blocks.length){wrap.textContent=String(rawText||'');return wrap;}
   for(const b of blocks){
    if(b.type==='heading'){
     wrap.append(mkEl('div','mb5232-sec-hdr',b.text));
    }else if(b.type==='chips'){
     const grid=mkEl('div','mb5232-tag-chips');
     for(const tok of b.items)grid.append(mkAiTagChipEl(tok));
     wrap.append(grid);
    }else if(b.type==='row'){
     const row=mkEl('div','mb5232-row');
     row.append(mkEl('span','mb5232-row-lbl',b.label));
     const grid=mkEl('div','mb5232-tag-chips');
     for(const tok of b.items)grid.append(mkAiTagChipEl(tok));
     row.append(grid);
     wrap.append(row);
    }else if(b.type==='bullet'){
     const li=mkEl('div','mb5232-li');
     appendInlineBold(li,'• '+b.text);
     wrap.append(li);
    }else{
     const p=mkEl('p','mb5232-p');
     appendInlineBold(p,b.text);
     wrap.append(p);
    }
   }
   return wrap;
  }

 function paintAssistDock(){
  syncChatBar();
  if(!dockEl||!dockRefs)return;
  const r=dockRefs;
  const cfg=getAiCfg();

  syncAiToolbarSeed();

  /* Sync OpenRouter remaining credit only to Studio top appbar beside Opus badge */
  {
   if(r.creditBar){r.creditBar.hidden=true;r.creditBar.textContent='';}
   const isORCfg=Boolean(cfg&&/openrouter\.ai/i.test(cfg.endpoint)&&cfg.key);
   if(!isORCfg){
    window.rdSyncAppbarCredit?.({visible:false});
   }else{
    const cr=window.rdGetOpenRouterCredits?.()||{};
    const info=cr.info||null;
    const fmt=typeof cr.fmtUsd==='function'?cr.fmtUsd:(v=>'$'+Number(v).toFixed(2));
    const tipParts=[];
    if(info&&Number.isFinite(info.remaining))tipParts.push('잔여 '+fmt(info.remaining));
    if(info&&Number.isFinite(info.used))tipParts.push('누적 '+fmt(info.used));
    if(Number.isFinite(lastTurnCost))tipParts.push('직전 '+fmtTurnCost(lastTurnCost));
    if(lastTurnCacheStats&&lastTurnCacheStats.cachedTokens>0&&lastTurnCacheStats.promptTokens>0){
     const pct=Math.min(99,Math.round((lastTurnCacheStats.cachedTokens/lastTurnCacheStats.promptTokens)*100));
     if(pct>0)tipParts.push('캐시 '+pct+'%');
    }
    const tip=tipParts.length?(tipParts.join(' · ')+' (탭하여 새로고침)'):'OpenRouter 잔여 크레딧 (탭하여 새로고침)';
    if(info&&Number.isFinite(info.remaining)){
     window.rdSyncAppbarCredit?.({visible:true,state:'ok',text:fmt(info.remaining),title:tip});
    }else if(cr.loading){
     window.rdSyncAppbarCredit?.({visible:true,state:'muted',text:'…',title:'크레딧 조회 중…'});
    }else if(cr.error){
     window.rdSyncAppbarCredit?.({visible:true,state:'warn',text:'!',title:String(cr.error)});
    }else{
     window.rdSyncAppbarCredit?.({visible:false});
    }
   }
  }

  /* Pure minimal chat stream with inline diff chips, conflict 1-tap cleanup, local inspect cards & bottom-right undo/redo */
  r.stream.replaceChildren();
  const logs=Array.isArray(store.chatLog)?store.chatLog:[];
  const histCounts=window.rdUndoRedoCounts?.()||{undo:0,redo:0};
  const canUndo=histCounts.undo>0;
  const canRedo=histCounts.redo>0;
  if(!canRedo&&undoneBubbleStack.length)undoneBubbleStack=[];

  const isNewTurnAdded=lastRenderedLogLen>=0&&logs.length>lastRenderedLogLen;
  lastRenderedLogLen=logs.length;

  if(r.seedBar)r.seedBar.hidden=false;
  if(!logs.length&&!undoneBubbleStack.length&&!pendingTurn){
   const sum=window.rdGetStudioQuickSummary?.();
   const stLbl=String(sum?.labels?.style||'').trim();
   const chLbl=String(sum?.labels?.char||'').trim();
   const stFilled=Boolean(sum?.filled?.style&&stLbl);
   const chFilled=Boolean(sum?.filled?.char&&chLbl);
   const rawSlotsNow=window.rdMb401Codex?.getCastSlots?.()||[];
   const activeCharCount=chFilled?Math.max(1,rawSlotsNow.length||1):0;
   const starterSet=getStarterSetForCount(activeCharCount);
   const emptyWrap=mkEl('div','mb5221-empty-wrap');
   emptyWrap.append(mkEl('p','mb52144-chat-empty-line',starterSet.hint));
   const guideRow=mkEl('div','mb5222-guide-row');
   const gStyle=mkBtn(stFilled?('✓ 1. 화풍 · '+stLbl):'1. 화풍 선택','mb5222-guide-btn'+(stFilled?' is-done':''),()=>{
    window.rdOpenStudioToolSheet?.('style');
   });
   const gArrow=mkEl('span','mb5222-guide-arrow','→');
   const gChar=mkBtn(chFilled?('✓ 2. 캐릭 · '+chLbl):'2. 캐릭터 선택','mb5222-guide-btn'+(chFilled?' is-done':''),()=>{
    window.rdOpenStudioToolSheet?.('char');
   });
   guideRow.append(gStyle,gArrow,gChar);
   emptyWrap.append(guideRow);
   const starters=mkEl('div','mb5221-starter-row');
   for(const hc of starterSet.chips){
    const sBtn=mkBtn(hc.label,'mb5221-starter-chip',()=>{
     runAssistRequest(hc.prompt,{chipLabel:hc.label});
    });
    starters.append(sBtn);
   }
   if(starterSet.fromCatalog){
    const rerollBtn=mkBtn('↻ 다른 추천','mb5221-starter-chip is-reroll',()=>{
     starterPoseReroll+=1;
     paintAssistDock();
    });
    rerollBtn.setAttribute('aria-label','체위 도감에서 다른 추천어 새로 뽑기');
    starters.append(rerollBtn);
   }
   emptyWrap.append(starters);
   r.stream.append(emptyWrap);
  }else{
   const visible=logs.slice(-12);
   let lastEditableIdx=-1;
   for(let i=visible.length-1;i>=0;i--){
    if(visible[i]&&visible[i].mode!=='info'&&visible[i].mode!=='reply'&&!(visible[i].mode==='propose'&&!visible[i].proposeApplied)){lastEditableIdx=i;break;}
   }
   const chatSig=()=>{
    const l=Array.isArray(store.chatLog)?store.chatLog:[];
    const last=l[l.length-1];
    return l.length+'|'+(last?.u||'')+'|'+(last?.s||'');
   };
   const mkBubActionBtn=(kind,ariaLbl,titleTxt,cls,onClick)=>{
    const btn=mkBtn('','mb52154-bub-act '+cls,onClick);
    btn.setAttribute('aria-label',ariaLbl);
    btn.title=titleTxt;
    const pill=mkEl('span','mb52154-bub-act-pill');
    pill.append(mkToolbarSvg(kind,14));
    btn.append(pill);
    return btn;
   };
   for(let i=0;i<visible.length;i++){
    const turn=visible[i];
    const isLatest=i===visible.length-1;
    const item=mkEl('div','mb52141-turn'+(isNewTurnAdded&&isLatest?' is-entering':''));
    const uBub=mkEl('div','mb52141-bub is-user');
    const visMetaBadges=Array.isArray(turn.metaBadges)?turn.metaBadges.filter(b=>!/현재\s*그림/.test(String(b||''))):[];
    if(visMetaBadges.length){
     const bRow=mkEl('div','mb5238-bub-badges');
     for(const b of visMetaBadges)bRow.append(mkEl('span','mb5238-bub-badge',b));
     uBub.append(bRow);
    }
    uBub.append(document.createTextNode(turn.u||''));
    const aBub=mkEl('div','mb52141-bub is-ai');
    aBub.append(renderAiReplyBody(turn.s));
    const proseDisplay=(store.enabled&&turn.mode!=='info')?(String(turn.ko||'').trim()||String(turn.en||'').trim()):'';
    if(proseDisplay){
     const pCard=mkEl('div','mb5221-prose-card');
     const pHead=mkEl('div','mb5235-prose-head');
     pHead.append(mkEl('span','mb5221-prose-lbl','자연어'));
     const canToggle=proseDisplay.length>90;
     let pTgl=null;
     if(canToggle){
      pCard.classList.add('is-clamped');
      pTgl=mkEl('button','mb5235-prose-tgl','펼치기');
      pTgl.type='button';
      pTgl.setAttribute('aria-expanded','false');
      const toggle=()=>{
       const exp=pCard.classList.toggle('is-expanded');
       pCard.classList.toggle('is-clamped',!exp);
       pTgl.textContent=exp?'접기':'펼치기';
       pTgl.setAttribute('aria-expanded',String(exp));
      };
      pCard.addEventListener('click',toggle);
      pHead.append(pTgl);
     }
     pCard.append(pHead,mkEl('span','mb5221-prose-txt',proseDisplay));
     aBub.append(pCard);
    }
    const tagDiffs=Array.isArray(turn.diff)?turn.diff.filter(d=>d&&d.text&&d.kind!=='en'):[];
    if(tagDiffs.length){
     const dList=mkEl('div','mb52145-diff-list');
     for(const d of tagDiffs){
      const k=String(d.kind||'add').replace(/[^a-z]/g,'')||'add';
      dList.append(mkEl('span','mb52141-diff-chip is-'+k,d.text));
     }
     if(dList.childElementCount)aBub.append(dList);
    }
    if(Array.isArray(turn.conflicts)&&turn.conflicts.length){
     const rmMain=[];
     const rmMainSeen=new Set();
     const rmSlotMap=new Map();
     let totalRmCnt=0;
     for(const c of turn.conflicts){
      const sl=(Number.isInteger(Number(c?.slot))&&Number(c.slot)>=1&&Number(c.slot)<=6)?Number(c.slot):null;
      for(const t of (Array.isArray(c.removeTags)?c.removeTags:[])){
       const k=String(t||'').toLowerCase().trim();
       if(!k)continue;
       if(sl){
        if(!rmSlotMap.has(sl))rmSlotMap.set(sl,{seen:new Set(),tags:[]});
        const bucket=rmSlotMap.get(sl);
        if(!bucket.seen.has(k)){bucket.seen.add(k);bucket.tags.push(t);totalRmCnt++;}
       }else{
        if(!rmMainSeen.has(k)){rmMainSeen.add(k);rmMain.push(t);totalRmCnt++;}
       }
      }
     }
     if(totalRmCnt>0){
      const cWrap=mkEl('div','mb52150-conflict-wrap');
      const cChips=mkEl('div','mb52150-conflict-chips');
      for(const c of turn.conflicts){
       if(c?.label)cChips.append(mkEl('span','mb52150-conflict-chip','⚠ 충돌: '+c.label));
      }
      const cleanBtn=mkBtn('충돌 태그 정리 ('+totalRmCnt+')','mb52150-conflict-btn',()=>{
       const slotPatches=[...rmSlotMap.entries()].map(([slot,b])=>({slot,removeTags:b.tags}));
       const res=window.rdMb401Codex?.applyDirectorPatch?.({removeMainTags:rmMain,charPatches:slotPatches})||{removedMain:0,charChanges:0};
       turn.conflicts=[];
       saveStore();
       window.rdSyncCanvasDock?.();
       window.rdFlowSyncStudioBadges?.();
       paintAssistDock();
       const removedCnt=(res.removedMain||0)+(res.charChanges||0);
       window.rdToast?.(removedCnt>0?('이전 충돌 태그 '+removedCnt+'개를 정리했어요'):'이미 정리된 태그예요','ok');
      });
      cWrap.append(cChips,cleanBtn);
      aBub.append(cWrap);
     }
    }
    if(turn.mode==='propose'&&turn.proposedPatch&&!turn.proposeApplied){
     const pWrap=mkEl('div','mb522-propose-wrap');
     const pBtn=mkBtn('이대로 적용하기','mb522-propose-apply-btn',()=>{
      const applied=commitUnifiedPlan({...turn.proposedPatch,mode:'edit'},turn.u,{forceApplyPropose:true,skipChatAppend:true});
      if(applied.ok){
       turn.proposeApplied=true;
       turn.proposedPatch=null;
       turn.hint='✓ 제안 패치를 스튜디오에 적용했어요.';
       if(applied.entry?.conflicts?.length)turn.conflicts=applied.entry.conflicts;
       saveStore();
       paintAssistDock();
       window.rdToast?.('제안 패치를 바로 적용했어요 ($0)','ok');
      }else{
       window.rdToast?.('이미 반영된 변경 사항이에요','warn');
      }
     });
     pWrap.append(pBtn);
     if(turn.ambiguityLevel==='vague'){
      const boldBtn=mkBtn(store.boldAutoApply?'⚡ 즉시 과감히 반영: ON':'⚡ 즉시 과감히 반영: OFF','mb522-propose-bold-btn',()=>{
       store.boldAutoApply=!store.boldAutoApply;
       saveStore();
       paintAssistDock();
       window.rdToast?.(store.boldAutoApply?'모호한 요청도 즉시 과감히 반영할게요':'모호한 요청은 생성 전 프리뷰로 먼저 보여드릴게요','ok');
      });
      boldBtn.hidden=true;
      pWrap.append(boldBtn);
     }
     aBub.append(pWrap);
     if(Array.isArray(turn.orthogonalChips)&&turn.orthogonalChips.length){
      const oRow=mkEl('div','mb5221-followup-row');
      for(const oc of turn.orthogonalChips){
       const oBtn=mkBtn('✦ '+oc.label,'mb5221-followup-chip',()=>{
        runAssistRequest(oc.prompt,{fromOrthogonalChip:true,preVagueSnapshot:turn.preVagueSnapshot||null});
       });
       oRow.append(oBtn);
      }
      aBub.append(oRow);
     }
    }
    if(Array.isArray(turn.guardDropped)&&turn.guardDropped.length){
     const gWrap=mkEl('div','mb522-guard-wrap');
     const names=turn.guardDropped.slice(0,3).map(g=>g.ko||g.tag).join(', ');
     const more=turn.guardDropped.length>3?(' 외 '+(turn.guardDropped.length-3)+'개'):'';
     gWrap.append(mkEl('span','mb522-guard-txt','🔒 잠금 제외: '+names+more));
     const gBtn=mkBtn('허용하고 적용','mb522-guard-allow-btn',()=>{
      const toAdd=turn.guardDropped.map(g=>({tag:g.tag,tab:g.tab||'action'}));
      const res=window.rdMb401Codex?.applyDirectorPatch?.({addMainTags:toAdd})||{addedMain:0};
      turn.guardDropped=[];
      saveStore();
      window.rdSyncCanvasDock?.();
      window.rdFlowSyncStudioBadges?.();
      paintAssistDock();
      window.rdToast?.('잠금 제외 태그 '+(res.addedMain||toAdd.length)+'개를 허용해 적용했어요','ok');
     });
     gWrap.append(gBtn);
     aBub.append(gWrap);
    }
    if(turn.en&&!turn.ko&&turn.mode!=='info'){
     const koWrap=mkEl('div','mb522-lazy-ko-wrap');
     const koBtn=mkBtn('한글 해석 보기','mb522-lazy-ko-btn',async()=>{
      if(koBtn.disabled)return;
      koBtn.disabled=true;
      koBtn.textContent='번역 중…';
      try{
       const koRes=await translateEnToKoLazy(turn.en);
       if(koRes){
        turn.ko=koRes;
        if(Array.isArray(turn.diff)){
         const enChip=turn.diff.find(d=>d&&d.kind==='en');
         if(enChip)enChip.text='자연어: '+koRes;
        }
        if(store.customText===turn.en)store.koBackText=koRes;
        saveStore();
        paintAssistDock();
       }else{
        koBtn.disabled=false;koBtn.textContent='한글 해석 보기';
       }
      }catch(_){
       koBtn.disabled=false;koBtn.textContent='한글 해석 보기';
       window.rdToast?.('한글 해석을 불러오지 못했어요','warn');
      }
     });
     koWrap.append(koBtn);
     aBub.append(koWrap);
    }
    if(turn.hint){
     aBub.append(mkEl('div','mb52150-hint-line',turn.hint));
    }
    if(Array.isArray(turn.blocks)&&turn.blocks.length){
     const bList=mkEl('div','mb52148-info-list');
     for(const b of turn.blocks){
      if(!b||!b.text)continue;
      const sec=mkEl('div','mb52148-info-sec');
      if(b.label)sec.append(mkEl('div','mb52148-info-lbl',b.label));
      sec.append(mkEl('div','mb52148-info-val',b.text));
      if(b.sub)sec.append(mkEl('div','mb52148-info-sub',b.sub));
      bList.append(sec);
     }
     if(bList.childElementCount)aBub.append(bList);
    }
    if(turn.copyText){
     const acts=mkEl('div','mb52148-info-acts');
     const cBtn=mkBtn(turn.copyLabel||'복사','mb52148-info-copy',()=>{
      copyPlainText(turn.copyText,(turn.copyLabel||'내용')+' 완료');
     });
     acts.append(cBtn);
     aBub.append(acts);
    }
    if(turn.creditMeta&&turn.mode!=='info'){
     aBub.append(mkEl('div','mb52319-bub-credit',turn.creditMeta));
    }
    if(i===lastEditableIdx&&canUndo){
     const aiRow=mkEl('div','mb52155-ai-row');
     const undoBtn=mkBubActionBtn('undo','이 변경 되돌리기','되돌리기','mb52154-bub-undo',async()=>{
      if(typeof window.undoLast!=='function')return;
      const snapTurn={u:turn.u,s:turn.s,mode:turn.mode||'edit'};
      const prevSig=chatSig();
      inBubbleHistoryOp=true;
      let ok=false;
      try{ok=Boolean(await window.undoLast());}finally{inBubbleHistoryOp=false;}
      if(!ok)return;
      recordRevertedPattern(turn);
      const turnUndone=chatSig()!==prevSig;
      let rb=null;
      if(turnUndone){
       undoneBubbleStack.push(snapTurn);
       if(undoneBubbleStack.length>8)undoneBubbleStack.shift();
       if(typeof window.rdNaiRollbackAfterTurn==='function'&&(turn.prevTopHistId!=null||turn.prevHistId!=null)){
        rb=await window.rdNaiRollbackAfterTurn({prevHistId:turn.prevHistId??null,afterId:turn.prevTopHistId??0});
       }
      }
      window.rdSyncCoordBadges?.();
      window.rdSyncCanvasDock?.();
      const undoMsg=turnUndone
       ?(rb&&rb.removed>0?('취소되었습니다 · 생성 이미지 '+rb.removed+'장 삭제'):'취소되었습니다')
       :'직전 변경을 되돌렸어요';
      clearSelectedFollowups();
      window.rdToast?.(undoMsg,'ok');
      paintAssistDock();
     });
     aiRow.append(aBub,undoBtn);
     item.append(uBub,aiRow);
    }else{
     item.append(uBub,aBub);
    }
    if(isLatest&&!pendingTurn&&!dockBusy&&(!Array.isArray(turn.chips)||!turn.chips.length)&&selectedFollowupChips.length){
     selectedFollowupChips=[];
     syncChatBar();
    }
    if(isLatest&&!pendingTurn&&!dockBusy&&Array.isArray(turn.chips)&&turn.chips.length){
     const chipList=turn.chips.slice(0,10);
     selectedFollowupChips=selectedFollowupChips.filter(c=>chipList.includes(c));
     const fRow=mkEl('div','mb5221-followup-row');
     const btns=[];
     for(const chipTxt of chipList){
      const fBtn=mkBtn(chipTxt,'mb5221-followup-chip',()=>{
       const ix=selectedFollowupChips.indexOf(chipTxt);
       const nowSel=ix<0;
       if(nowSel)selectedFollowupChips.push(chipTxt);
       else selectedFollowupChips.splice(ix,1);
       fBtn.classList.toggle('is-selected',nowSel);
       fBtn.setAttribute('aria-pressed',nowSel?'true':'false');
       syncChatBar();
      });
      const initSel=selectedFollowupChips.includes(chipTxt);
      fBtn.classList.toggle('is-selected',initSel);
      fBtn.setAttribute('aria-pressed',initSel?'true':'false');
      fRow.append(fBtn);
      btns.push(fBtn);
     }
     item.append(fRow);
     let lastMaxRows=-1,lastRowW=-1;
     const packChips=(force)=>{
      if(!fRow.isConnected||!btns.length)return;
      if(!force&&(document.body.classList.contains('mb513-shade-live')||document.body.classList.contains('mb513-is-dragging')))return;
      const streamH=r.stream?.clientHeight||280;
      const maxRows=streamH<210?1:(streamH>=380?3:2);
      const rowW=Math.round(fRow.clientWidth||0);
      if(!force&&maxRows===lastMaxRows&&Math.abs(rowW-lastRowW)<4)return;
      lastMaxRows=maxRows;lastRowW=rowW;
      const countRows=()=>{
       const tops=[];
       for(const x of btns){
        if(x.style.display==='none')continue;
        const t=Math.round(x.offsetTop);
        if(!tops.some(rt=>Math.abs(rt-t)<=4))tops.push(t);
       }
       return tops.length;
      };
      for(const b of btns){b.hidden=true;b.style.display='none';}
      let pruned=false;
      for(const b of btns){
       b.hidden=false;b.style.display='';
       if(countRows()>maxRows){
        b.hidden=true;b.style.display='none';
        const txt=b.textContent||'';
        const ix=selectedFollowupChips.indexOf(txt);
        if(ix>=0){
         selectedFollowupChips.splice(ix,1);
         b.classList.remove('is-selected');
         b.setAttribute('aria-pressed','false');
         pruned=true;
        }
       }
      }
      if(pruned)syncChatBar();
     };
     requestAnimationFrame(()=>packChips(true));
     if(typeof ResizeObserver==='function'&&r.stream){
      try{if(r.stream._mb52322ChipObs){r.stream._mb52322ChipObs.disconnect();}}catch(_){}
      try{if(r.stream._mb52325ShadeDone){window.removeEventListener('mb513-shade-done',r.stream._mb52325ShadeDone);}}catch(_){}
      let rafId=0;
      const schedulePack=()=>{
       if(document.body.classList.contains('mb513-shade-live')||document.body.classList.contains('mb513-is-dragging'))return;
       if(rafId)cancelAnimationFrame(rafId);
       rafId=requestAnimationFrame(()=>{rafId=0;packChips(false);});
      };
      const obs=new ResizeObserver(schedulePack);
      obs.observe(r.stream);
      r.stream._mb52322ChipObs=obs;
      const onShadeDone=()=>schedulePack();
      window.addEventListener('mb513-shade-done',onShadeDone);
      r.stream._mb52325ShadeDone=onShadeDone;
     }
    }
    r.stream.append(item);
   }
   /* Render undone bubbles chronologically with '취소되었습니다' and outer-right redo (↪) icon on the next redoable turn */
   if(undoneBubbleStack.length){
    const undoneList=[...undoneBubbleStack].reverse();
    for(let j=0;j<undoneList.length;j++){
     const ut=undoneList[j];
     const item=mkEl('div','mb52141-turn is-undone');
     const uBub=mkEl('div','mb52141-bub is-user is-undone',ut.u||'');
     const aBub=mkEl('div','mb52141-bub is-ai is-undone');
     aBub.append(mkEl('div','mb52154-undone-lbl','취소되었습니다'));
     if(ut.s)aBub.append(mkEl('div','mb52154-undone-sub',ut.s));
     if(j===0&&canRedo){
      const aiRow=mkEl('div','mb52155-ai-row');
      const redoBtn=mkBubActionBtn('redo','취소한 변경 다시 적용','앞으로 되돌리기','mb52154-bub-redo',async()=>{
       if(typeof window.redoLast!=='function')return;
       const prevSig=chatSig();
       inBubbleHistoryOp=true;
       let ok=false;
       try{ok=Boolean(await window.redoLast());}finally{inBubbleHistoryOp=false;}
       if(!ok)return;
       if(chatSig()!==prevSig&&undoneBubbleStack.length){
        undoneBubbleStack.pop();
       }
       window.rdSyncCoordBadges?.();
       window.rdSyncCanvasDock?.();
       clearSelectedFollowups();
       window.rdToast?.('변경 사항을 다시 적용했어요','ok');
       paintAssistDock();
      });
      aiRow.append(aBub,redoBtn);
      item.append(uBub,aiRow);
     }else{
      item.append(uBub,aBub);
     }
     r.stream.append(item);
    }
   }
   if(pendingTurn){
    const pItem=mkEl('div','mb52141-turn is-entering is-pending');
    const puBub=mkEl('div','mb52141-bub is-user',pendingTurn.u);
    const pRow=mkEl('div','mb52155-ai-row');
    const paBub=mkEl('div','mb52141-bub is-ai is-typing');
    const dots=mkEl('span','mb5221-typing-dots');
    dots.setAttribute('aria-hidden','true');
    dots.append(mkEl('span',''),mkEl('span',''),mkEl('span',''));
    const lbl=mkEl('span','mb5221-typing-lbl',pendingTurn.label||'생각 중…');
    const cBtn=mkBtn('취소','mb5221-typing-cancel',()=>{dockAbort?.abort();});
    paBub.append(dots,lbl);
    pRow.append(paBub,cBtn);
    pItem.append(puBub,pRow);
    r.stream.append(pItem);
   }
   requestAnimationFrame(()=>{
    if(!r.stream.isConnected)return;
    if(isNewTurnAdded||pendingTurn){
     try{r.stream.scrollTo({top:r.stream.scrollHeight,behavior:'smooth'});}catch(_){r.stream.scrollTop=r.stream.scrollHeight;}
    }else{
     r.stream.scrollTop=r.stream.scrollHeight;
    }
   });
  }

  r.statusRow.hidden=!dockStatusMsg;
  r.statusEl.textContent=dockStatusMsg||'';
  r.statusEl.dataset.kind=dockStatusKind;
  r.cancelBtn.hidden=!dockBusy;
  r.keyBtn.hidden=Boolean(cfg||dockBusy||!dockStatusMsg);
  syncBadge();
 }

 function clearChatForNewScene(){
  dockAbort?.abort();
  pendingTurn=null;
  undoneBubbleStack=[];
  clearSelectedFollowups();
  store.chatLog=[];
  store.chatHistory=[];
  store.pendingOptions=[];
  store.pendingOptionsAge=0;
  store.sessionId=makeSessionUuid();
  lastTurnCacheStats=null;
  store.dirInput='';
  store.customText='';
  store.koBackText='';
  store.sourceKind='';
  store.enabled=true;
  dockStatusMsg='';
  dockStatusKind='muted';
  saveStore();
  if(barRefs?.inp)barRefs.inp.value='';
  if(isAssistDockOpen())paintAssistDock();else syncBadge();
  return true;
 }

 function openAssistDock(anchorEl,opts={}){
  if(document.body.dataset.mbStudioMode==='manual')return false;
  if(opts.fromStudioDefault&&prefer12Tab)return false;
  ensureAiChatBar();
  const el=ensureAssistDock();
  if(!el){window.rdToast?.('스튜디오 화면에서 AI 어시스트를 열 수 있어요','warn');return false;}
  if(opts.fromStudioDefault){
   openedFrom12Tab=false;
  }else if(!opts.fromQuickSheetReturn){
   prefer12Tab=false;
   openedFrom12Tab=true;
  }
  window.rdCloseCanvasQuickSheet?.({skipAiReturn:true});
  window.rdCloseCanvasRefine?.();
  window.rdMb401Codex?.collapseActiveTray?.();
  const wasFolded=document.body.classList.contains('mb513-dock-folded');
  if(wasFolded)window.rdMb401Codex?.unfoldDock?.();
  const mainDock=document.getElementById('mb332-canvas-dock');
  if(mainDock){
   mainDock.hidden=false;
   mainDock.style.removeProperty('display');
   if(!dockOpen&&!wasFolded&&!document.body.classList.contains('mb513-tray-expanded')&&!document.body.classList.contains('mb52141-ai-open')){
    const hNow=mainDock.getBoundingClientRect().height;
    if(hNow>=140&&hNow<=420){
     const tray=mainDock.querySelector('.mb550-active-tray');
     const key=(tray&&!tray.hidden)?'--mb52153-dock-h-tag':'--mb52153-dock-h';
     mainDock.style.setProperty(key,hNow.toFixed(2)+'px');
    }
   }
  }
  mountToolbarInHistBar(dockRefs?.toolbar);
  dockOpen=true;
  el.hidden=false;
  if(dockRefs?.toolbar)dockRefs.toolbar.hidden=false;
  document.body.classList.add('mb52141-ai-open');
  window.rdMb401Codex?.syncGrabberState?.();
  paintAssistDock();
  if(opts.expandProse&&!opts.fromBarFocus){
   tryHandleLocalChatCommand('자연어 원문 보여줘');
  }
  const cfgNow=getAiCfg();
  if(cfgNow&&/openrouter\.ai/i.test(cfgNow.endpoint)&&cfgNow.key){
   window.rdRefreshOpenRouterCredits?.(false);
  }
  return true;
 }

 function closeAssistDock(opts={}){
  if(document.body.dataset.mbStudioMode!=='manual'&&opts.userToggle&&!opts.forceClose)return false;
  if(!dockOpen&&(!dockEl||dockEl.hidden))return false;
  if(!opts.preserveMode&&opts.userToggle){
   prefer12Tab=true;
   openedFrom12Tab=false;
  }
  dockAbort?.abort();
  dockOpen=false;
  barFocused=false;
  if(barRefs?.inp&&document.activeElement===barRefs.inp)barRefs.inp.blur();
  if(document.activeElement&&((dockEl&&dockEl.contains(document.activeElement))||(dockRefs?.toolbar&&dockRefs.toolbar.contains(document.activeElement)))){
   document.activeElement.blur();
  }
  if(dockEl)dockEl.hidden=true;
  if(dockRefs?.toolbar)dockRefs.toolbar.hidden=false;
  const modalEl=document.getElementById('rd-nai-modal');
  if(modalEl)modalEl.style.removeProperty('--mb52144-stage-h');
  document.body.classList.remove('mb52141-ai-open','mb52141-ai-kbd','mb52155-ai-expanded');
  if(!opts.keepDockHidden){
   const mainDock=document.getElementById('mb332-canvas-dock');
   if(mainDock){mainDock.hidden=false;mainDock.style.removeProperty('display');}
  }
  window.rdMb401Codex?.syncGrabberState?.();
  syncChatBar();
  syncBadge();
  window.__rdSyncKeyboard?.();
  return true;
 }

 function toggleAssistDock(anchorEl,opts={}){
  if(isAssistDockOpen()){closeAssistDock({...opts,userToggle:true});return false;}
  return openAssistDock(anchorEl,opts);
 }

 function syncDirectorBadge(){
  syncChatBar();
 }

 function syncBadge(){
  syncChatBar();
  if(visionToolRefs&&visionToolRefs.proseBtn){
   visionToolRefs.proseBtn.classList.toggle('is-active',Boolean(store.enabled));
   visionToolRefs.proseBtn.setAttribute('aria-pressed',String(Boolean(store.enabled)));
  }
 }

 function openModal(anchorEl){return openAssistDock(anchorEl,{expandProse:true});}
 function openDirectorModal(anchorEl,opts={}){return openAssistDock(anchorEl,opts);}

 function setEnabled(val,opts={}){
  const next=Boolean(val);
  if(Boolean(store.enabled)===next)return next;
  const snap=typeof window.captureUndoSnapshot==='function'?window.captureUndoSnapshot([STORE_KEY],true):null;
  store.enabled=next;
  saveStore();
  if(snap&&typeof window.pushUndoSnapshot==='function')window.pushUndoSnapshot(snap);
  window.generate?.();
  syncBadge();
  try{root.dispatchEvent?.(new CustomEvent('mb-prose-history-synced'));}catch(_){}
  if(opts.toast){
   const hasTxt=Boolean(String(store.customText||'').trim());
   window.rdToast?.(next?(hasTxt?'자연어 반영을 켰어요':'자연어 반영을 켰어요 (AI 응답의 자연어가 반영돼요)'):'자연어 반영을 껐어요','ok');
  }
  return next;
 }

 function setAutoGen(val,opts={}){
  const next=Boolean(val);
  if(Boolean(store.autoGen)===next)return next;
  store.autoGen=next;
  saveStore();
  try{root.dispatchEvent?.(new CustomEvent('mb-prose-history-synced'));}catch(_){}
  if(opts.toast){
   window.rdToast?.(next?'AI 반영 후 자동생성을 켰어요':'AI 반영 후 자동생성을 껐어요','ok');
  }
  return next;
 }

 window.addEventListener('mb-ai-config-changed',()=>{lastTurnCost=null;if(isAssistDockOpen())paintAssistDock();else syncChatBar();});
 window.addEventListener('mb-ai-credits-changed',()=>{if(isAssistDockOpen())paintAssistDock();else syncChatBar();});
 window.addEventListener('mb-prose-history-synced',()=>{
  if(!inBubbleHistoryOp){
   const cnt=window.rdUndoRedoCounts?.()||{undo:0,redo:0};
   if(cnt.redo<=0)undoneBubbleStack=[];
  }
  if(isAssistDockOpen())paintAssistDock();else syncChatBar();
 });

 function getSnapshot(){
  return {
   enabled:Boolean(store.enabled),
   koInput:String(store.koInput||''),
   customText:String(store.customText||''),
   koBackText:String(store.koBackText||''),
   tone:store.tone==='detailed'?'detailed':'natural'
  };
 }
 function restoreSnapshot(snap){
  if(snap&&typeof snap==='object'){
   store.enabled=Boolean(snap.enabled);
   store.koInput=String(snap.koInput??snap.koreanInput??'');
   store.customText=String(snap.customText||'');
   store.koBackText=String(snap.koBackText||'');
   store.tone=snap.tone==='detailed'?'detailed':'natural';
  }else{
   store.enabled=false;store.koInput='';store.customText='';store.koBackText='';store.tone='natural';
  }
  saveStore();
  syncBadge();
  try{root.generate?.();}catch(_){}
  try{root.dispatchEvent?.(new CustomEvent('mb-prose-history-synced'));}catch(_){}
  return true;
 }

 const api={
  SLOT_DEFS,
  parseKoreanText,
  buildSentenceFromIds,
  synthesizeCurrent,
  detectPromptConflicts,
  callOpenRouterChat,
  translateWithAi,
  synthesizeStudioProseWithAi,
  translateEnToKoLazy,
  classifyRequestIntents,
  hasProseGuardViolation,
  normalizeUnifiedPlan,
  buildSlimStudioContext,
  buildCompressedHistory,
  inferStaticModelProfile,
  getOpenRouterModelProfile,
  callOpenRouterChat,
  STATIC_UNIFIED_SYSTEM_PROMPT,
  applyUnifiedDeltaPatch,
  extractPinnedConstraints,
  buildUnifiedUserMessage,
  sanitizeV5ProseQuotes,
  computeHierarchicalPruneTargets,
  reconcileMultiCharRoles,
  getAsymmetricPartnerTag,
  detectAmbiguityLevel,
  buildOrthogonalAmbiguityChips,
  isBoldAutoApply:()=>Boolean(store.boldAutoApply),
  setBoldAutoApply:(v)=>{store.boldAutoApply=Boolean(v);saveStore();},
  getLastCacheStats:()=>lastTurnCacheStats,
  getLearnedStats:()=>({recipes:readLearnList(LEARN_RECIPES_KEY).length,avoids:readLearnList(LEARN_AVOID_KEY).length}),
  exportLearnedData:()=>({recipes:readLearnList(LEARN_RECIPES_KEY),avoids:readLearnList(LEARN_AVOID_KEY)}),
  clearLearnedData:()=>{writeLearnList(LEARN_RECIPES_KEY,[]);writeLearnList(LEARN_AVOID_KEY,[]);},
  syncPinnedRecipe,
  syncAllPinnedRecipes,
  isPositiveFeedbackText,
  maybeAutoLearnFromPraise,
  buildLearnedContextBlock,
  runDirectorWithAi:runUnifiedAssistWithAi,
  runUnifiedAssistWithAi,
  clearChatForNewScene,
  getActiveClause,
  getSnapshot,
  restoreSnapshot,
  reloadFromStorage,
  isEnabled:()=>Boolean(store.enabled),
  setEnabled,
  isAutoGen:()=>Boolean(store.autoGen),
  setAutoGen,
  isAssistDockOpen,
  ensureAiChatBar,
  shortChipLabel,
  normalizeUnifiedPlan,
  exportDiagnosticLog:()=>{
   let studio={};
   try{
    const s=window.rdMb401Codex?.getStudioDirectorState?.();
    if(s){
     studio={
      hasImage:Boolean(s.hasImage||hasRenderedStageImg()),
      style:s.style||{name:'',dotMode:false},
      mainTags:(s.mainTags||[]).map(x=>({tag:x.tag,weight:x.weight,tab:x.tab})),
      ucCommon:(s.ucCommon||[]).slice(0,32),
      coords:(s.coords||[]).slice(0,8),
      chars:(s.chars||[]).map(c=>({slot:c.slot,role:c.role,label:c.label,identity:String(c.charIdentity||'').slice(0,220),baseCount:(c.baseTags||[]).length,targetTags:(c.targetTags||[]).map(t=>{const core=t.role?(t.role+'#'+t.tag):t.tag;return Number.isFinite(Number(t.weight))&&Math.abs(Number(t.weight)-1)>=0.01?(Number(t.weight).toFixed(2)+'::'+core+'::'):core;}),ucTags:(c.ucTags||[]).slice(0,16)}))
     };
    }
   }catch(_){}
   let seedInfo={locked:false,value:''};
   try{
    const lockBtn=document.querySelector('#rd-nai-seed-lock, [data-seed-lock], .mb-seed-lock');
    const seedEl=document.getElementById('rd-nai-seed');
    seedInfo={
     locked:Boolean(lockBtn&&(lockBtn.getAttribute('aria-pressed')==='true'||lockBtn.classList.contains('on')||lockBtn.classList.contains('active'))),
     value:seedEl?String(seedEl.value||'').trim():''
    };
   }catch(_){}
   let fullPrompt=null,fullPromptText='';
   try{
    const pr=window.rdNai?.previewCurrentPrompt?.();
    if(pr){
     const toCoord=v=>v&&Number.isFinite(v.x)&&Number.isFinite(v.y)
      ?'ABCDE'[Math.max(0,Math.min(4,Math.round((v.x-.1)/.2)))]+(Math.max(0,Math.min(4,Math.round((v.y-.1)/.2)))+1):'AI 선택';
     const secs=[['메인',pr.pos||''],['메인 UC',pr.neg||'']];
     const chOut=[];
     const customCoordMap=window.rdNai?.getCustomCoords?.()||{};
     for(const [i,c] of (pr.chars||[]).entries()){
      const ov=customCoordMap[i]||customCoordMap[String(i)]||null;
      const effCell=(ov&&Number.isFinite(ov.x)&&Number.isFinite(ov.y))?ov:c.cell;
      const cellStr=toCoord(effCell);
      secs.push(['캐릭터 '+(i+1)+' · '+cellStr,c.text||''],['캐릭터 '+(i+1)+' UC',c.uc||'']);
      chOut.push({slot:i+1,coord:cellStr,prompt:c.text||'',uc:c.uc||''});
     }
     fullPrompt={main:pr.pos||'',mainUc:pr.neg||'',chars:chOut};
     fullPromptText=secs.filter(([,v])=>String(v||'').trim()).map(([lbl,v])=>'['+lbl+']\n'+v).join('\n\n');
    }
   }catch(_){}
   const safeModel=String(getAiCfg()?.model||'');
   const ver=(document.querySelector('meta[name="rd-version"]')?.getAttribute('content')||'').trim();
   return {
    exportedAt:new Date().toISOString(),
    version:ver||'unknown',
    sessionId:String(store.sessionId||''),
    model:safeModel,
    proseEnabled:Boolean(store.enabled),
    autoGen:Boolean(store.autoGen),
    customProseEn:String(store.customText||''),
    customProseKo:String(store.koBackText||''),
    seed:seedInfo,
    fullPromptText,
    fullPrompt,
    studio,
    turns:(Array.isArray(store.chatLog)?store.chatLog:[]).map((x,idx)=>({
     turn:idx+1,
     mode:x.mode||'edit',
     user:x.u||'',
     reply:x.reply||x.s||'',
     summary:x.summary||'',
     deltaText:x.deltaText||'',
     diff:Array.isArray(x.diff)?x.diff:[],
     guardDropped:Array.isArray(x.guardDropped)?x.guardDropped:[],
     conflicts:Array.isArray(x.conflicts)?x.conflicts:[],
     proposeApplied:Boolean(x.proposeApplied),
     reverted:Boolean(x.reverted),
     hint:x.hint||'',
     en:x.en||'',
     ko:x.ko||''
    }))
   };
  },
  exportHistorySnapshot:()=>({
   enabled:Boolean(store.enabled),
   en:trimProseSentenceBoundary(store.customText||'',2000),
   ko:String(store.koBackText||'').slice(0,480),
   chatLog:(Array.isArray(store.chatLog)?store.chatLog:[]).slice(-60).map(x=>({
    u:x.u,s:x.s,summary:x.summary||'',reply:x.reply||'',mode:x.mode||'edit',
    diff:Array.isArray(x.diff)?x.diff.slice(0,16):[],
    chips:Array.isArray(x.chips)?x.chips.slice(0,10):[],
    en:x.en||'',ko:x.ko||''
   }))
  }),
  restoreHistorySnapshot:(snap)=>{
   if(!snap||typeof snap!=='object')return false;
   store.enabled=Boolean(snap.enabled&&snap.en);
   store.customText=trimProseSentenceBoundary(snap.en||'',2000);
   store.koBackText=String(snap.ko||'').slice(0,480);
   store.chatLog=sanitizeChatLog(snap.chatLog||[]);
   store.chatHistory=store.chatLog.map(x=>({u:x.u,s:(x.summary||x.s||'').slice(0,120)})).slice(-60);
   saveStore();
   paintAssistDock();
   return true;
  },
  parseAiReplyBlocks,renderAiReplyBody,
  trimProseSentenceBoundary,
  openAssistDock,
  closeAssistDock,
  toggleAssistDock,
  openModal,
  openDirectorModal,
  syncBadge,
  syncDirectorBadge
 };
 if(root){
  root.MB_PROSE_V5=api;
  root.rdCallOpenRouterChat=callOpenRouterChat;
  root.rdOpenV5ProseModal=openModal;
  root.rdOpenAiDirectorModal=openDirectorModal;
  root.rdEnsureAiChatBar=ensureAiChatBar;
  root.rdSyncAiChatBar=syncChatBar;
  root.rdSyncAiToolbar=syncAiToolbarSeed;
  root.rdOpenAiAssistDock=openAssistDock;
  root.rdCloseAiAssistDock=closeAssistDock;
  root.rdToggleAiAssistDock=toggleAssistDock;
  root.rdIsAiAssistDockOpen=isAssistDockOpen;
  root.rdResetAiDefaultPref=()=>{prefer12Tab=false;openedFrom12Tab=false;};
  root.rdIsAiOpenedFrom12Tab=()=>Boolean(openedFrom12Tab);
  root.rdSyncV5ProseBadge=syncBadge;
  root.rdSyncAiDirectorBadge=syncDirectorBadge;
  if(typeof window!=='undefined'){setTimeout(()=>{if(!readLearnList(LEARN_RECIPES_KEY).length)syncAllPinnedRecipes();},1500);}
 }
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:(typeof window!=='undefined'?window:this));
