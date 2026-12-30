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

 function sanitizeChatLog(arr){
  if(!Array.isArray(arr))return [];
  return arr.filter(x=>x&&typeof x.u==='string').slice(-8).map(x=>({
   u:String(x.u||'').slice(0,220),
   s:String(x.s||'').slice(0,x.mode==='reply'?520:120),
   reply:typeof x.reply==='string'?x.reply.slice(0,520):'',
   mode:x.mode==='draft'?'draft':(x.mode==='rebuild'?'rebuild':(x.mode==='info'?'info':(x.mode==='reply'?'reply':'edit'))),
   diff:Array.isArray(x.diff)?x.diff.filter(d=>d&&typeof d.text==='string').slice(0,16).map(d=>({kind:String(d.kind||'add').slice(0,12),text:String(d.text).slice(0,80)})):[],
   blocks:Array.isArray(x.blocks)?x.blocks.filter(b=>b&&typeof b.text==='string').slice(0,10).map(b=>({label:String(b.label||'').slice(0,48),text:String(b.text||'').slice(0,2200),sub:typeof b.sub==='string'?b.sub.slice(0,800):''})):[],
   conflicts:Array.isArray(x.conflicts)?x.conflicts.filter(c=>c&&typeof c.label==='string'&&Array.isArray(c.removeTags)&&c.removeTags.length).slice(0,6).map(c=>({label:String(c.label).slice(0,48),removeTags:c.removeTags.filter(t=>typeof t==='string'&&t.trim()).slice(0,8).map(t=>t.trim().slice(0,60))})):[],
   hint:typeof x.hint==='string'?x.hint.slice(0,140):'',
   copyText:typeof x.copyText==='string'?x.copyText.slice(0,4000):'',
   copyLabel:typeof x.copyLabel==='string'?x.copyLabel.slice(0,24):'',
   chips:Array.isArray(x.chips)?x.chips.filter(c=>typeof c==='string'&&c.trim()).slice(0,3).map(c=>c.trim().slice(0,24)):[],
   en:typeof x.en==='string'?x.en.slice(0,360):'',
   ko:typeof x.ko==='string'?x.ko.slice(0,240):''
  }));
 }

 function loadStore(){
  try{
   const raw=JSON.parse(localStorage.getItem(STORE_KEY)||'{}');
   const chatHistory=Array.isArray(raw?.chatHistory)?raw.chatHistory.filter(x=>x&&typeof x.u==='string').slice(-8).map(x=>({u:x.u.slice(0,220),s:String(x.s||'').slice(0,120)})):[];
   const chatLog=Array.isArray(raw?.chatLog)?sanitizeChatLog(raw.chatLog):chatHistory.map(x=>({u:x.u,s:x.s,mode:'edit',diff:[],chips:[],en:'',ko:''}));
   return {
    enabled:raw?.enabled===true,
    density:raw?.density==='rich'?'rich':'concise',
    tone:raw?.tone==='detailed'?'detailed':'natural',
    mode:raw?.mode==='translate'?'translate':'director',
    dirTags:raw?.dirTags!==false,
    dirUc:raw?.dirUc!==false,
    dirCoords:raw?.dirCoords!==false,
    dirEn:raw?.dirEn===true,
    autoGen:raw?.autoGen===true,
    sourceKind:['ai','offline','manual'].includes(raw?.sourceKind)?raw.sourceKind:'',
    koInput:typeof raw?.koInput==='string'?raw.koInput:'',
    dirInput:typeof raw?.dirInput==='string'?raw.dirInput:'',
    customText:typeof raw?.customText==='string'?raw.customText:'',
    koBackText:typeof raw?.koBackText==='string'?raw.koBackText:'',
    chatHistory,
    chatLog,
    selected:raw?.selected&&typeof raw.selected==='object'?raw.selected:{}
   };
  }catch(_){
   return {enabled:false,density:'concise',tone:'natural',mode:'director',dirTags:true,dirUc:true,dirCoords:true,dirEn:false,autoGen:false,sourceKind:'',koInput:'',dirInput:'',customText:'',koBackText:'',chatHistory:[],chatLog:[],selected:{}};
  }
 }

 let store=loadStore();
 function saveStore(){
  try{localStorage.setItem(STORE_KEY,JSON.stringify(store));}catch(_){}
 }
 function reloadFromStorage(){
  store=loadStore();
  syncBadge();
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
  const tail=m.includes('/')?m.split('/').pop():m;
  return tail.length>16?tail.slice(0,15)+'…':tail;
 }

 function estTokens(txt){
  const s=String(txt||'').trim();
  if(!s)return 0;
  try{if(typeof window!=='undefined'&&typeof window.estimateT5Tokens==='function')return window.estimateT5Tokens(s);}catch(_){}
  return Math.ceil(s.split(/[\s_,]+/).filter(Boolean).length*1.35);
 }

 /* BUG FIX #2: Single unified OpenRouter / OpenAI-compatible chat helper */
 async function callOpenRouterChat(cfg,{system,user,temperature=0.25,maxTokens=2000,timeoutMs=28000,signal=null,skipCreditRefresh=false}={}){
  if(!cfg||!cfg.endpoint||!cfg.model){
   throw new Error('AI 연결이 설정되지 않았어요. 상단 모델 칩을 눌러 OpenRouter 키를 입력해 주세요.');
  }
  const abort=new AbortController();
  const onAbort=()=>abort.abort();
  if(signal?.aborted)onAbort();else signal?.addEventListener('abort',onAbort,{once:true});
  let timedOut=false;
  const timer=setTimeout(()=>{timedOut=true;abort.abort();},timeoutMs);
  const isOR=/openrouter\.ai/i.test(cfg.endpoint);
  const headers={'Content-Type':'application/json'};
  if(cfg.key)headers.Authorization='Bearer '+cfg.key;
  if(isOR)headers['X-Title']='NAI Builder';

  const postOnce=async(extra)=>{
   const bodyObj={
    model:cfg.model,
    stream:false,
    temperature,
    max_tokens:extra.max_tokens||maxTokens,
    messages:[{role:'system',content:String(system||'')},{role:'user',content:String(user||'')}]
   };
   if(extra.reasoning)bodyObj.reasoning=extra.reasoning;
   if(isOR)bodyObj.usage={include:true};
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
  try{
   let res=await postOnce(isOR?{max_tokens:maxTokens,reasoning:{enabled:false}}:{max_tokens:maxTokens});
   let detail='';
   if(!res.ok){
    detail=await readErrDetail(res);
    if(isOR&&res.status===400&&/reasoning|mandatory|effort|unsupported/i.test(detail)){
     res=await postOnce({max_tokens:Math.max(4096,maxTokens),reasoning:{effort:'low'}});
     detail=res.ok?'':await readErrDetail(res);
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
   if((typeof rawContent!=='string'||!rawContent.trim())&&isOR&&Boolean(choice?.message?.reasoning||choice?.message?.reasoning_content)){
    const retryRes=await postOnce({max_tokens:Math.max(4096,maxTokens),reasoning:{effort:'low'}});
    if(retryRes.ok){
     data=await retryRes.json();
     choice=data?.choices?.[0];
     rawContent=choice?.message?.content;
    }
   }
   if(typeof rawContent!=='string'||!rawContent.trim()){
    const reason=choice?.finish_reason||choice?.native_finish_reason||'';
    const hasReasoning=Boolean(choice?.message?.reasoning||choice?.message?.reasoning_content);
    if(reason==='content_filter')throw new Error('선택한 모델의 안전 필터에 걸렸어요. 다른 DeepSeek 모델로 바꿔보세요.');
    if(hasReasoning)throw new Error('추론 모델이 생각만 하고 본문을 비웠어요. DeepSeek V4.1 Flash 모델을 선택해 보세요.');
    throw new Error('AI가 빈 응답을 보냈어요'+(reason?' ('+reason+')':'')+'. 다시 시도해 보세요.');
   }
   if(isOR){
    const directCost=(data?.usage?.cost!==undefined&&data?.usage?.cost!==null)?Number(data.usage.cost):NaN;
    const hasDirect=Number.isFinite(directCost)&&directCost>=0;
    if(hasDirect)lastTurnCost=directCost;
    if(!skipCreditRefresh){
     Promise.resolve(window.rdRefreshOpenRouterCredits?.(true)).then(info=>{
      if(!hasDirect&&Number.isFinite(prevUsedSnap)&&Number.isFinite(info?.used)){
       const diff=info.used-prevUsedSnap;
       if(diff>0){
        lastTurnCost=diff;
        if(isAssistDockOpen())paintAssistDock();
       }
      }
     }).catch(()=>{});
    }
   }
   return rawContent.replace(/<think>[\s\S]*?<\/think>/gi,'').replace(/^```(?:json|text|english|markdown)?\s*|\s*```$/gi,'').trim();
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

 function buildSlimStudioContext(studio){
  return {
   hasImage:Boolean(studio.hasImage||document.getElementById('rd-nai-img')),
   currentProse:String(store.customText||'').slice(0,360),
   style:studio.style||{name:'',dotMode:false},
   mainTags:(studio.mainTags||[]).slice(0,40).map(x=>x.weight&&Math.abs(x.weight-1)>=0.01?(x.weight.toFixed(2)+'::'+x.tag+'::'):x.tag),
   ucCommon:(studio.ucCommon||[]).slice(0,24),
   coords:(studio.coords||[]).map(c=>({slot:c.slot,cell:c.cell})),
   chars:(studio.chars||[]).map(c=>({
    slot:c.slot,
    role:c.role,
    label:c.label,
    identity:String(c.charIdentity||'').slice(0,200),
    base:(c.baseTags||[]).slice(0,12),
    tags:(c.targetTags||[]).slice(0,16).map(t=>{
     const r=String(t.role||'').replace(/#$/,'');
     const core=r?(r+'#'+t.tag):t.tag;
     return t.weight&&Math.abs(t.weight-1)>=0.01?(t.weight.toFixed(2)+'::'+core+'::'):core;
    }),
    uc:(c.ucTags||[]).slice(0,12)
   }))
  };
 }

 function classifyRequestIntents(text,isDraftLike,hasNamedChar=false){
  const t=String(text||'');
  const clothRe=/옷|의상|복장|치마|셔츠|교복|드레스|란제리|속옷|스타킹|전라|탈의|벗|입|수영복|비키니|바니|메이드|기모노|유카타|파자마|잠옷|모자|안경|리본|cloth|outfit|dress|shirt|skirt|nude|undress|swimsuit|bikini|maid|hat|glasses/i;
  if(isDraftLike){
   return {
    allowEnvLight:true,
    allowCandle:/촛불|양초|candle|모닥불|벽난로/i.test(t),
    allowCloth:!hasNamedChar||clothRe.test(t)
   };
  }
  return {
   allowEnvLight:/조명|빛|노을|촛불|어두|밝|역광|네온|달빛|햇빛|형광|그림자|색감|차갑|따뜻|푸른|노란|배경|장소|실내|야외|침실|거실|교실|거리|하늘|비\s*오|빗물|눈\s*오|안개|분위기|light|candle|sunset|bg|background|night|dark|bright|room|outdoor|indoor|cool|warm|mood/i.test(t),
   allowCandle:/촛불|양초|candle|벽난로/i.test(t),
   allowCloth:clothRe.test(t)
  };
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

 function detectPromptConflicts(studioState,newlyAddedTags=[]){
  const normK=s=>stripWeightWrapper(s).toLowerCase().replace(/_/g,' ').trim();
  const active=(Array.isArray(studioState?.mainTags)?studioState.mainTags:[])
   .map((x,idx)=>({tag:String(x?.tag||'').trim(),nk:normK(x?.tag||''),idx}))
   .filter(x=>x.nk);
  if(active.length<2)return [];
  const newSet=new Set((Array.isArray(newlyAddedTags)?newlyAddedTags:[]).map(t=>normK(typeof t==='string'?t:t?.tag)).filter(Boolean));
  const found=[];
  for(const pair of CONFLICT_PAIRS){
   const setA=new Set(pair.a);
   const setB=new Set(pair.b);
   const hitsA=active.filter(x=>setA.has(x.nk));
   const hitsB=active.filter(x=>setB.has(x.nk));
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
   const rm=[];
   const seen=new Set();
   for(const h of oldSide){
    if(!seen.has(h.nk)){seen.add(h.nk);rm.push(h.tag);}
   }
   if(rm.length)found.push({label:pair.label,removeTags:rm});
   if(found.length>=6)break;
  }
  return found;
 }

 function normalizeUnifiedPlan(raw,studioState,opts={}){
  const codex=window.rdMb401Codex;
  const codexLoaded=typeof codex?.isCodexLoaded==='function'?codex.isCodexLoaded():true;
  const resolveTag=(t,hint)=>{
   if(codex?.resolveDirectorTag)return codex.resolveDirectorTag(t,hint);
   const c=stripWeightWrapper(t).toLowerCase();
   return {valid:/^[a-z\d][a-z\d _'().-]{0,75}$/i.test(c),tag:c,ko:'',tab:hint||'action',tabLabel:'',known:false,isUncensored:c==='uncensored'};
  };
  const normK=s=>stripWeightWrapper(s).toLowerCase().replace(/_/g,' ').trim();
  const clearSceneFirst=Boolean(opts.clearSceneFirst||raw?.clearSceneFirst);
  const existingMain=clearSceneFirst?new Set():new Set((studioState?.mainTags||[]).map(x=>normK(x.tag)));
  const existingUc=new Set((studioState?.ucCommon||[]).map(x=>normK(x)));
  const charCount=Math.max(1,Array.isArray(studioState?.chars)?studioState.chars.length:1);
  const hasResolver=Boolean(codex?.resolveDirectorTag)&&codexLoaded;
  const allowEnvLight=opts.allowEnvLight!==false;
  const allowCandle=opts.allowCandle===true;
  const allowCloth=opts.allowCloth!==false;
  const maxAddMain=opts.isDraftLike?10:7;

  const en=String(raw?.en||'').replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
  const ko=String(raw?.ko||'').replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
  const summary=String(raw?.summary||'').trim().slice(0,56);
  const reply=String(raw?.reply||'').replace(/\r\n/g,'\n').trim().slice(0,520);

  const addMainTags=[],seenAdd=new Set();
  if(opts.wantTags!==false){
   for(const item of (Array.isArray(raw?.addMainTags)?raw.addMainTags:[]).slice(0,14)){
    const rawT=typeof item==='string'?item:item?.tag;
    const hint=typeof item==='object'&&item?item.tab:'action';
    const r=resolveTag(rawT,hint);
    if(!r.valid||r.isUncensored)continue;
    if(hasResolver&&!r.known)continue;
    const nk=normK(r.tag);
    if(!allowCandle&&(nk==='candlelight'||nk==='warm lighting'))continue;
    if(!allowEnvLight&&(r.tab==='light'||r.tab==='env'))continue;
    if(!allowCloth&&(r.tab==='cloth'||r.tab==='undress'))continue;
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
    const hit=(studioState?.mainTags||[]).find(x=>normK(x.tag)===nk);
    removeMainTags.push({tag:hit?.tag||nk,ko:hit?.ko||'',tabLabel:hit?.tabLabel||'',on:true});
   }
  }

  const adjustWeights=[],seenWt=new Set();
  if(opts.wantTags!==false){
   for(const w of (Array.isArray(raw?.adjustWeights)?raw.adjustWeights:[]).slice(0,8)){
    const rawT=typeof w?.tag==='string'?stripWeightWrapper(w.tag):'';
    const nk=normK(rawT);
    const slotNum=parseInt(w?.slot,10);
    const slot=Number.isInteger(slotNum)&&slotNum>=1&&slotNum<=charCount?slotNum:null;
    const wtKey=(slot||0)+'#'+nk;
    if(!nk||seenWt.has(wtKey))continue;
    const delta=(w?.delta!==undefined&&w?.delta!==null&&w?.delta!=='')?Number(w.delta):NaN;
    const targetW=(w?.weight!==undefined&&w?.weight!==null&&w?.weight!=='')?Number(w.weight):NaN;
    if(!Number.isFinite(delta)&&!Number.isFinite(targetW))continue;
    if(!Number.isFinite(targetW)&&Math.abs(delta)<0.04)continue;
    seenWt.add(wtKey);
    const r=resolveTag(rawT,'action');
    adjustWeights.push({
     tag:r.valid?r.tag:nk,
     ko:r.ko||'',
     delta:Number.isFinite(delta)?Math.max(-1.5,Math.min(1.5,Math.round(delta*20)/20)):0,
     weight:Number.isFinite(targetW)?Math.max(-2.0,Math.min(3.0,Math.round(targetW*20)/20)):null,
     slot,
     on:true
    });
   }
  }

  const ucAdd=[],seenUcAdd=new Set();
  if(opts.wantUc!==false){
   for(const rawT of (Array.isArray(raw?.ucAdd)?raw.ucAdd:[]).slice(0,10)){
    const r=resolveTag(rawT,'uc');
    if(!r.valid||r.isUncensored)continue;
    const nk=normK(r.tag);
    if(seenUcAdd.has(nk)||existingUc.has(nk))continue;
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
  }

  const charPatches=[],coords=[];
  for(const cp of (Array.isArray(raw?.chars)?raw.chars:[]).slice(0,6)){
   const slot=parseInt(cp?.slot,10);
   if(!Number.isInteger(slot)||slot<1||slot>charCount)continue;
   const chInfo=studioState?.chars?.[slot-1]||null;
   const cellM=typeof cp?.cell==='string'?cp.cell.trim().toUpperCase().match(/^([A-E])([1-5])$/):null;
   if(opts.wantCoords!==false&&cellM&&charCount>=2){
    coords.push({slot,cell:cellM[1]+cellM[2],label:chInfo?.label||('캐릭'+slot),on:true});
   }
   const addTags=[],removeTags=[],addUc=[],removeUc=[];
   if(opts.wantTags!==false||opts.wantCoords!==false){
    const seenCT=new Set();
    for(const item of (Array.isArray(cp?.addTags)?cp.addTags:[]).slice(0,8)){
     const rawT=typeof item==='string'?item:item?.tag;
     const normRole=String(item?.role||'').replace(/#$/,'').trim().toLowerCase();
     const role=['source','target','mutual'].includes(normRole)?normRole:'';
     const r=resolveTag(rawT,item?.tab||'action');
     if(!r.valid||r.isUncensored)continue;
     if(hasResolver&&!r.known)continue;
     const nk=normK(r.tag);
     if(!allowCandle&&(nk==='candlelight'||nk==='warm lighting'))continue;
     if(!allowEnvLight&&(r.tab==='light'||r.tab==='env'))continue;
     if(!allowCloth&&(r.tab==='cloth'||r.tab==='undress'))continue;
     const key=role+'#'+nk;
     if(seenCT.has(key))continue;
     seenCT.add(key);
     addTags.push({tag:r.tag,ko:r.ko,role,tab:r.tab,tabLabel:r.tabLabel,on:true});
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
    for(const rawT of (Array.isArray(cp?.ucAdd)?cp.ucAdd:[]).slice(0,8)){
     const r=resolveTag(rawT,'uc');
     if(!r.valid||r.isUncensored)continue;
     const nk=normK(r.tag);
     if(seenCU.has(nk)||curSlotUc.has(nk))continue;
     seenCU.add(nk);
     addUc.push({tag:r.tag,ko:r.ko,on:true});
    }
    for(const rawT of (Array.isArray(cp?.ucRemove)?cp.ucRemove:[]).slice(0,6)){
     const nk=normK(rawT);
     if(nk&&curSlotUc.has(nk))removeUc.push({tag:nk,on:true});
    }
   }
   if(addTags.length||removeTags.length||addUc.length||removeUc.length){
    charPatches.push({slot,label:chInfo?.label||('캐릭'+slot),addTags,removeTags,addUc,removeUc});
   }
  }

  const followUpChips=[];
  const seenChip=new Set();
  for(const c of (Array.isArray(raw?.followUpChips)?raw.followUpChips:[]).slice(0,5)){
   const s=String(c||'').replace(/^[\s•·✦\-]+/,'').trim().slice(0,22);
   if(s.length>=2&&!seenChip.has(s)){seenChip.add(s);followUpChips.push(s);}
   if(followUpChips.length>=3)break;
  }

  return {summary,reply,en,ko,clearSceneFirst,addMainTags,removeMainTags,adjustWeights,ucAdd,ucRemove,charPatches,coords,followUpChips};
 }

 /* Unified AI Assist v3 Brain: 3 Modes (Balanced Draft / Incremental Edit / Scene Rebuild) */
 async function runUnifiedAssistWithAi(koText,opts={}){
  const cfg=getAiCfg();
  const text=String(koText||'').trim();
  const preset=String(opts.preset||'');
  const studio=window.rdMb401Codex?.getStudioDirectorState?.()||{mainTags:[],ucCommon:[],chars:[],coords:[],style:{name:'',dotMode:false},hasImage:false};
  const hasStudioTags=Boolean(studio.mainTags.length||studio.chars.some(c=>c.targetTags.length)||String(store.customText||'').trim());
  const isRebuild=!preset&&/(?:새\s*장면|새로운\s*장면|다\s*지우고|전부\s*지우고|처음부터\s*다시|싹\s*바꿔|완전히\s*새로|초기화하고)/i.test(text);
  const isDraft=!preset&&!isRebuild&&!hasStudioTags&&!studio.hasImage;
  const isDraftLike=isDraft||isRebuild;
  if(!preset&&!text)throw new Error('지시할 내용을 입력해 주세요.');
  if(preset==='coords'&&studio.chars.length<2)throw new Error('좌표·역할 정리는 2명 이상 캐릭터 슬롯이 있을 때 사용할 수 있어요.');

  const hasNamedChar=Array.isArray(studio.chars)&&studio.chars.some(c=>Boolean(c?.charIdentity)||(Array.isArray(c?.baseTags)&&c.baseTags.length>0));
  const intents=classifyRequestIntents(text,isDraftLike,hasNamedChar);
  const multiChar=studio.chars.length>=2;
  const hasPartnerHint=!preset&&studio.chars.length<=1&&/(?:남자(?:랑|와|하고)|남성(?:이랑|과)|상대방|파트너|커플|둘이서|두\s*명|2명|함께\s*안|서로\s*안|키스|포옹|섹스|후배위|정상위|기승위|연꽃|입위|펠라)/i.test(text);
  const slimState=buildSlimStudioContext(studio);

  const modeDirective=preset==='uc'
   ?'MODE [UC & ANTI-BLEED DEFENSE ONLY]: Do NOT modify mainTags, weights, coords, or prose. Populate ONLY common ucAdd/ucRemove and per-character chars[].ucAdd/ucRemove using each character\'s "identity" traits (hair/eye/outfit colors) to block color/outfit bleeding.'
   :(preset==='coords'
    ?'MODE [5x5 COORDS & ROLES ONLY]: Do NOT modify mainTags, UC, or prose. Focus ONLY on optimal 5x5 grid cells ("A1"-"E5"), gaze tags, and interaction roles ("source"|"target"|"mutual") for all '+studio.chars.length+' character slots.'
    :(isRebuild
     ?'MODE [SCENE REBUILD — CLEAR OLD SCENE FIRST]: The user explicitly asked to start a brand-new scene. Set "clearSceneFirst": true to atomically wipe old scene tags/targets/coords while keeping art style and each character\'s identity/default outfit (change outfit ONLY if asked). Assemble a balanced 6-10 Danbooru/NAI tag set (pose, action, expression, gaze, camera shot, fitting background & natural/diverse lighting — NEVER default to candlelight) + multi-char roles/coords/anti-bleed UC if 2+ chars + 1-2 crisp V5 English prose sentences ("en"+"ko") for spatial/hand/gaze/mood nuances.'
     :(isDraft
      ?'MODE [BALANCED DRAFT FULL-SET]: Studio has only art style and character(s) with no scene tags yet. Preserve art style and each character\'s identity/default outfit (change outfit ONLY if asked). Assemble 6-10 high-impact Danbooru/NAI tags covering pose, action, expression, gaze, camera framing, fitting background & natural/diverse lighting (NEVER default to candlelight/warm lighting clichés unless requested) + multi-char roles/coords/anti-bleed UC if 2+ chars + 1-2 tight V5 English prose sentences ("en"+"ko") capturing spatial/hand/gaze/mood nuances.'
      :'MODE [INCREMENTAL EDIT — CHANGE ONLY WHAT WAS ASKED]: Preserve all untouched tags, art style, character identities, and existing "currentProse". Apply ONLY the requested change(s). For pure weight/UC/single-tag tweaks return "en":"" to keep existing prose untouched; when prose needs updating, minimally patch "currentProse". MANDATORY CONFLICT CLEANUP: whenever replacing pose, framing, gaze, expression, clothing, time-of-day, or location, ALWAYS list superseded old tag(s) in "removeMainTags" or "chars[].removeTags" so conflicting tags never coexist. In multi-char scenes, pinpoint-edit ONLY the referenced character slot.')));

  const sys=[
   'You are the integrated NovelAI Diffusion V5 AI Assistant inside NAI Builder.',
   modeDirective,
   'Return ONLY a single valid JSON object (no markdown fences, no commentary):',
   '{"summary":"concise Korean summary (<=36 chars)","reply":"concise Korean answer (2-4 sentences, <=320 chars) ONLY when the user asks a work/prompt/composition/tag question or asks for ideas without commanding an immediate studio edit, else empty string","clearSceneFirst":false,"en":"updated V5 English prose ONLY when prose helps or user asked, else empty string","ko":"natural Korean back-translation of en (or empty string)","addMainTags":["english danbooru/NAI tag"],"removeMainTags":["existing tag to remove when replaced/conflicting/unwanted"],"adjustWeights":[{"tag":"bare english tag without 1.25:: wrapper","delta":0.3,"weight":null,"slot":null}],"ucAdd":["common UC tag"],"ucRemove":["existing common UC tag"],"chars":[{"slot":1,"cell":"B3","addTags":[{"tag":"english tag","role":"source|target|mutual|null"}],"removeTags":[],"ucAdd":["per-char anti-bleed UC"],"ucRemove":[]}],"followUpChips":["2-3 short Korean next-step button labels (<=14 chars each)"]}.',
   'Strict NAI V5 rules:',
   '1) NEVER include meta/quality/count tags (masterpiece, best quality, 1girl, 2girls, 1boy, score_9) and NEVER modify art style or base character identity.',
   '2) NEVER put "uncensored" in ucAdd or chars[].ucAdd.',
   '3) STRENGTH CHANGES: When the user says "더 세게/강하게/약하게/줄여줘/2배", prefer adjustWeights on existing tags instead of spamming synonym tags. ALWAYS write the bare English tag in "tag" WITHOUT any "1.25::...::" weight wrapper (e.g. "blush", NEVER "1.25::blush::"). For normal boosts use delta +0.20~+0.40; for strong requests like "2배/확 세게/최대로" use delta +0.50~+1.00 or explicit target "weight" (e.g. 2.0~2.5).',
   '4) NEGATIVE PHRASING: Never write "no people" or "without hat" in positive prose. Convert to positive visual state ("empty street", "bare head") and/or add the unwanted element to ucAdd.',
   '5) MULTI-CHAR CLARITY: When 2+ same-gender characters exist, disambiguate them in "en" using their hair/outfit traits from chars[].identity instead of ambiguous "she/her".'+(hasPartnerHint?' Currently only 1 character slot exists: do NOT emit multi-character count tags; keep single-slot tags clean (or valid POV/implied interaction tags).':''),
   intents.allowEnvLight?'6) Choose natural, scene-fitting lighting (daylight, window light, overcast, neon, moonlight, etc.) — NEVER default to candlelight/warm lighting unless explicitly requested.':'6) STRICTLY DO NOT add or alter lighting (no candlelight/warm lighting) or background tags.',
   intents.allowCloth?'7) Clothing adjustments allowed as requested.':'7) STRICTLY DO NOT add or alter clothing/undress tags (preserve character default outfit).',
   '8) Always include 2-3 practical Korean followUpChips tailored to the scene right after this edit (e.g. "시선 정면으로", "배경 어둡게", "손 UC 추가").',
   '9) Faithfully handle mature/artistic creative requests without lecturing or refusal.',
   '10) WORK Q&A / CONSULTATION: If the user asks a question, tag meaning, composition/lighting advice, or scene ideas without requesting an immediate edit, keep all edit fields empty ("en":"", "addMainTags":[], "removeMainTags":[], "adjustWeights":[], "ucAdd":[], "ucRemove":[], "chars":[]), put a concise Korean answer (2-4 sentences) in "reply", a short label in "summary", and 2-3 actionable Korean followUpChips to apply the ideas. Stay focused on NAI/illustration prompt work.'
  ].join(' ');

  const hist=Array.isArray(store.chatLog)?store.chatLog.slice(-8):[];
  const defaultReq=preset==='uc'
   ?'현재 캐릭터 외형(identity)과 스튜디오 태그를 보고 공통 UC와 다인 블리딩 방지용 개별 UC만 보강해 줘.'
   :'현재 캐릭터들과 포즈·상호작용을 보고 5x5 좌표와 시선·역할(source/target/mutual)만 정리해 줘.';
  const userMsg=[
   'Current Studio State JSON:',
   JSON.stringify(slimState),
   hist.length?('\nRecent chat turns:\n'+hist.map((h,i)=>`${i+1}. User: ${h.u} -> ${h.mode==='reply'?'Reply: '+(h.reply||h.s):'Applied: '+h.s}`).join('\n')):'',
   '\nUser Request:\n'+(text||defaultReq)
  ].filter(Boolean).join('\n');

  const cleaned=await callOpenRouterChat(cfg,{system:sys,user:userMsg,temperature:isDraftLike?0.35:0.22,maxTokens:2048,timeoutMs:30000,signal:opts.signal});
  const parsed=parseJsonLoose(cleaned);
  if(!parsed)throw new Error('AI 응답을 JSON으로 해석하지 못했어요. 다시 시도해 주세요.');

  const plan=normalizeUnifiedPlan(parsed,studio,{
   wantTags:preset!=='uc'&&preset!=='coords',
   wantUc:preset!=='coords',
   wantCoords:preset!=='uc'&&(multiChar||preset==='coords'),
   allowEnvLight:intents.allowEnvLight,
   allowCandle:intents.allowCandle,
   allowCloth:intents.allowCloth,
   isDraftLike,
   clearSceneFirst:isRebuild
  });
  if(preset==='uc'||preset==='coords'){plan.en='';plan.ko='';plan.reply='';plan.clearSceneFirst=false;}
  const hasChange=Boolean(plan.clearSceneFirst||plan.en||plan.addMainTags.length||plan.removeMainTags.length||plan.adjustWeights.length||plan.ucAdd.length||plan.ucRemove.length||plan.charPatches.length||plan.coords.length);
  const isReplyOnly=!hasChange&&Boolean(plan.reply);
  if(!hasChange&&!isReplyOnly)throw new Error('새로 반영할 변경 사항이 없어요. 조금 더 구체적으로 말해 보세요.');
  plan.mode=isReplyOnly?'reply':(isRebuild?'rebuild':(isDraft?'draft':'edit'));
  plan.applyEn=Boolean(plan.en);
  plan.hint=hasPartnerHint?'💡 2인 연출은 상단 [캐릭] 칩에서 파트너 슬롯을 추가하면 더 정확해요.':'';
  return plan;
 }

 /* Kept for direct prose translation & synthesizeStudioProseWithAi compatibility */
 async function translateWithAi(koText,opts={}){
  const cfg=getAiCfg();
  const text=String(koText||'').trim();
  const studio=window.rdMb401Codex?.getStudioDirectorState?.()||{mainTags:[],chars:[],coords:[],style:{name:''}};
  const slim=buildSlimStudioContext(studio);
  if(!text&&!slim.mainTags.length&&!slim.chars.some(c=>c.tags.length))throw new Error('번역할 한글 설명을 입력하거나 스튜디오에 태그를 먼저 담아 주세요.');
  const detailed=(opts.tone==='detailed');
  const sys=[
   'You are an expert NovelAI Diffusion V5 natural-language scene prompt writer.',
   'Translate the user Korean scene request into vivid, natural English prose for NovelAI V5.',
   'Focus strictly on visual details: pose, action, spatial relation, gaze, expression, clothing interaction, lighting, and atmosphere.',
   detailed?'Write 2 to 3 concise, richly descriptive English sentences.':'Write 1 to 2 tight, natural English sentences.',
   'Convert negative phrases ("no people", "without hat") into positive visual descriptions ("empty street", "bare head").',
   'When 2+ same-gender characters exist, disambiguate them using hair/outfit traits from chars[].identity instead of ambiguous "she/her".',
   'Do NOT output quality/meta/count tags (masterpiece, best quality, 1girl, etc.), markdown, quotes, or explanations.',
   'Avoid repeating tags already present in Studio State JSON unless needed to clarify spatial action.',
   'Return EXACTLY two lines:\nEN: <final English prose>\nKO: <natural Korean back-translation>'
  ].join(' ');
  const userMsg=(text?('Korean scene request:\n'+text):'Synthesize a natural-language scene sentence from the Studio State JSON below.')
   +'\n\nCurrent Studio State JSON:\n'+JSON.stringify(slim);
  const cleaned=await callOpenRouterChat(cfg,{system:sys,user:userMsg,temperature:detailed?0.4:0.28,maxTokens:1600,timeoutMs:28000,signal:opts.signal});
  let enOut='',koOut='';
  const enM=cleaned.match(/(?:^|\n)\s*(?:EN|English)\s*:\s*([\s\S]*?)(?=\n\s*(?:KO|KR|Korean|한글|한국어)\s*:|$)/i);
  const koM=cleaned.match(/(?:^|\n)\s*(?:KO|KR|Korean|한글|한국어)\s*:\s*([\s\S]*)$/i);
  if(enM&&enM[1].trim()){
   enOut=enM[1].replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
   if(koM&&koM[1].trim())koOut=koM[1].replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
  }else{
   enOut=cleaned.replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
  }
  if(!enOut)throw new Error('번역 문장을 추출하지 못했어요.');
  return {en:enOut,ko:koOut};
 }

 async function synthesizeStudioProseWithAi(opts={}){
  const cfg=getAiCfg();
  const studio=window.rdMb401Codex?.getStudioDirectorState?.()||{mainTags:[],chars:[],coords:[],style:{name:''}};
  const hasStudioBase=Boolean(studio.mainTags.length||studio.chars.some(c=>c.baseTags.length||c.targetTags.length||c.charIdentity));
  if(!hasStudioBase)throw new Error('먼저 12탭에서 태그나 캐릭터를 담아 주세요.');
  const detailed=(opts.tone==='detailed');
  const slim=buildSlimStudioContext(studio);
  const sys=[
   'You are a NovelAI Diffusion V5 faithful prompt synthesizer built to maximize visual hit-rate.',
   'Weave ONLY the user\'s assembled Studio tags, character identities/poses/expressions/outfits, interactions (source#/target#/mutual#), and 5x5 coordinates into crisp English V5 prose ("en") plus Korean back-translation ("ko").',
   'STRICT ZERO-INVENTION RULE: NEVER invent lighting (NO candlelight/warm lighting/golden hour unless in mainTags), background, weather, clothing, or extra actions.',
   'Disambiguate 2+ same-gender characters using traits from chars[].identity rather than ambiguous pronouns.',
   'NEVER include meta/quality/count tags (masterpiece, best quality, 1girl, score_9).',
   detailed?'Write 2 to 3 vivid, faithful English sentences for "en".':'Write 1 to 2 tight, faithful English sentences for "en".',
   'Return ONLY valid JSON: {"en":"...","ko":"..."}.'
  ].join(' ');
  const cleaned=await callOpenRouterChat(cfg,{system:sys,user:'Assembled Studio State JSON:\n'+JSON.stringify(slim),temperature:0.22,maxTokens:1200,timeoutMs:25000,signal:opts.signal});
  const parsed=parseJsonLoose(cleaned);
  const en=String(parsed?.en||(!parsed?cleaned:'')).replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
  const ko=String(parsed?.ko||'').replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
  if(!en)throw new Error('합성된 영문 문장이 비어 있어요. 다시 시도해 주세요.');
  return {en,ko};
 }

 /* Apply unified plan immediately with full Undo support */
 function commitUnifiedPlan(plan,turnLabel,opts={}){
  const applyEn=Boolean(plan.en&&plan.applyEn!==false);
  const clearProse=Boolean(plan.clearSceneFirst&&!applyEn&&(String(store.customText||'').trim()||String(store.koBackText||'').trim()));
  const prevDirInput=store.dirInput;
  if(opts.clearInput&&store.dirInput){
   store.dirInput='';
   saveStore();
  }
  if(plan.mode==='reply'&&plan.reply){
   const replyTxt=String(plan.reply).slice(0,520);
   const entry={
    u:String(turnLabel||'').slice(0,220),
    s:replyTxt,
    reply:replyTxt,
    mode:'reply',
    diff:[],
    conflicts:[],
    hint:String(plan.hint||'').slice(0,140),
    chips:(plan.followUpChips||[]).slice(0,3),
    en:'',
    ko:''
   };
   store.chatLog=[...(store.chatLog||[]),entry].slice(-8);
   store.chatHistory=[...(store.chatHistory||[]),{u:entry.u,s:String(plan.summary||replyTxt).slice(0,120)}].slice(-8);
   saveStore();
   return {ok:true,res:{totalChanges:0},replyOnly:true};
  }
  const payload={
   clearSceneFirst:Boolean(plan.clearSceneFirst),
   addMainTags:plan.addMainTags.filter(x=>x.on).map(x=>({tag:x.tag,tab:x.tab})),
   removeMainTags:plan.removeMainTags.filter(x=>x.on).map(x=>x.tag),
   adjustWeights:plan.adjustWeights.filter(x=>x.on).map(x=>({tag:x.tag,delta:x.delta,weight:x.weight,slot:x.slot})),
   addUcCommon:plan.ucAdd.filter(x=>x.on).map(x=>x.tag),
   removeUcCommon:plan.ucRemove.filter(x=>x.on).map(x=>x.tag),
   charPatches:plan.charPatches.map(c=>({
    slot:c.slot,
    addTags:c.addTags.filter(x=>x.on).map(x=>({tag:x.tag,role:x.role,tab:x.tab})),
    removeTags:c.removeTags.filter(x=>x.on).map(x=>x.tag),
    addUc:c.addUc.filter(x=>x.on).map(x=>x.tag),
    removeUc:c.removeUc.filter(x=>x.on).map(x=>x.tag)
   })).filter(c=>c.addTags.length||c.removeTags.length||c.addUc.length||c.removeUc.length),
   coords:plan.coords.filter(x=>x.on).map(x=>({slot:x.slot,cell:x.cell})),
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
   store.customText=plan.en;
   store.koBackText=plan.ko||'';
   store.sourceKind='ai';
   store.enabled=true;
  }else if(plan.clearSceneFirst){
   store.customText='';
   store.koBackText='';
   store.sourceKind='';
  }

  const freshStudio=window.rdMb401Codex?.getStudioDirectorState?.()||{mainTags:[]};
  const conflicts=detectPromptConflicts(freshStudio,plan.addMainTags.map(x=>x.tag));

  const diff=[];
  if(plan.clearSceneFirst)diff.push({kind:'rem',text:'기존 장면 정리'});
  for(const x of plan.addMainTags)diff.push({kind:'add',text:'+'+(x.ko||x.tag)});
  for(const x of plan.removeMainTags)diff.push({kind:'rem',text:'-'+(x.ko||x.tag)});
  for(const w of (Array.isArray(res.appliedWeights)?res.appliedWeights:[])){
   const pref=w.slot?('캐릭'+w.slot+' '):'';
   diff.push({kind:'wt',text:pref+(w.ko||w.tag)+' '+Number(w.prevW).toFixed(2)+'→'+Number(w.nextW).toFixed(2)});
  }
  for(const x of plan.ucAdd)diff.push({kind:'uc',text:'+UC '+(x.ko||x.tag)});
  for(const x of plan.ucRemove)diff.push({kind:'rem',text:'-UC '+x.tag});
  for(const c of plan.coords)diff.push({kind:'coord',text:c.label+' → '+c.cell});
  for(const cp of plan.charPatches){
   for(const t of cp.addTags)diff.push({kind:'add',text:cp.label+' +'+(t.role?t.role+'#':'')+(t.ko||t.tag)});
   for(const t of cp.removeTags)diff.push({kind:'rem',text:cp.label+' -'+t.tag});
   for(const u of cp.addUc)diff.push({kind:'uc',text:cp.label+' +UC '+(u.ko||u.tag)});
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

  const entry={
   u:String(turnLabel||'').slice(0,220),
   s:summaryText.slice(0,120),
   mode:plan.mode||'edit',
   diff:diff.slice(0,16),
   conflicts,
   hint:String(plan.hint||'').slice(0,140),
   chips:(plan.followUpChips||[]).slice(0,3),
   en:applyEn?plan.en:'',
   ko:applyEn?(plan.ko||''):''
  };
  undoneBubbleStack=[];
  store.chatLog=[...(store.chatLog||[]),entry].slice(-8);
  store.chatHistory=[...(store.chatHistory||[]),{u:entry.u,s:entry.s}].slice(-8);
  saveStore();
  window.generate?.();
  window.rdSyncCoordBadges?.();
  window.rdSyncCanvasDock?.();
  window.rdFlowSyncStudioBadges?.();
  syncBadge();
  return {ok:true,res,entry};
 }

 /* ================= OPTION B: INLINE SPLIT MINI-CHAT DOCK + ALWAYS-ON 1-LINE BAR ================= */
 const CHAT_PLACEHOLDER='AI에게 지시해 보세요…';
 const CHAT_EMPTY_HINT='화풍·캐릭 고르고 원하는 장면을 편하게 말해 보세요. ("현재 프롬프트 보여줘"도 가능)';
 let dockEl=null,dockOpen=false,dockBusy=false,dockAbort=null,dockStatusMsg='',dockStatusKind='muted';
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

 function isBarSendMode(){
  return Boolean(!dockBusy&&barRefs?.inp);
 }

 function syncChatBar(){
  if(!barEl||!barRefs)return;
  const openNow=isAssistDockOpen();
  if(!openNow||dockBusy||document.activeElement!==barRefs.inp)barFocused=false;
  const sendMode=!dockBusy;
  const mode='send';
  const hasChat=Array.isArray(store.chatLog)&&store.chatLog.length>0;
  const hasProse=Boolean(store.enabled&&getActiveClause());
  barEl.classList.toggle('is-open',openNow);
  barEl.classList.toggle('is-send',sendMode);
  barEl.classList.toggle('has-active',Boolean(openNow||hasChat||hasProse));
  if(barLastMode!==mode){
   barLastMode=mode;
   barRefs.icoBtn.replaceChildren(mkToolbarSvg('send',17));
  }
  barRefs.icoBtn.disabled=Boolean(dockBusy);
  barRefs.icoBtn.setAttribute('aria-pressed','false');
  const btnLbl='전송';
  barRefs.icoBtn.setAttribute('aria-label',btnLbl);
  barRefs.icoBtn.title=btnLbl;
  barRefs.inp.readOnly=!openNow;
  barRefs.inp.inputMode=openNow?'text':'none';
  if(document.activeElement!==barRefs.inp)barRefs.inp.value=store.dirInput||'';
  barRefs.inp.disabled=dockBusy;
  barRefs.inp.placeholder=dockBusy?'AI 분석 중…':CHAT_PLACEHOLDER;
 }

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
   const val=String(inp.value||'').trim();
   if(val){
    runAssistRequest(val);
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
   syncChatBar();
   window.__rdSyncKeyboard?.();
  });
  const autoSizeInp=()=>{
   inp.style.height='44px';
   const sh=inp.scrollHeight||44;
   inp.style.height=Math.min(88,Math.max(44,sh))+'px';
  };
  inp.addEventListener('input',()=>{
   store.dirInput=inp.value;
   autoSizeInp();
   saveStore();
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
   if(!isAssistDockOpen()){
    openAssistDock(icoBtn,{fromBarFocus:true});
    if((inp.value||'').trim())submitBar();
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

  barEl.append(form,icoBtn);
  foot.prepend(barEl);
  barRefs={form,icoBtn,inp};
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
  if(dockRefs.styleBtn||dockRefs.charBtn){
   const sum=window.rdGetStudioQuickSummary?.();
   const stLbl=String(sum?.labels?.style||'').trim();
   const chLbl=String(sum?.labels?.char||'').trim();
   const stFilled=Boolean(sum?.filled?.style&&stLbl);
   const chFilled=Boolean(sum?.filled?.char&&chLbl);
   const castSlots=window.rdMb401Codex?.getCastSlots?.()||[];
   const charCnt=Array.isArray(castSlots)?castSlots.length:0;
   if(dockRefs.styleBtn){
    dockRefs.styleBtn.classList.toggle('is-filled',stFilled);
    dockRefs.styleBtn.setAttribute('aria-label',stFilled?('화풍: '+stLbl+' (변경)'):'화풍 선택');
    dockRefs.styleBtn.title=stFilled?('화풍: '+stLbl):'화풍 선택';
   }
   if(dockRefs.charBtn){
    if(dockRefs.charCntEl)dockRefs.charCntEl.textContent=String(charCnt);
    dockRefs.charBtn.classList.toggle('is-filled',chFilled);
    const desc=chFilled?(chLbl+' ('+charCnt+'명)'):(charCnt+'명');
    dockRefs.charBtn.setAttribute('aria-label','인원·캐릭터 선택 ('+desc+')');
    dockRefs.charBtn.title='인원·캐릭터: '+desc;
   }
  }
 }

 function ensureAssistDock(){
  const mainDock=document.getElementById('mb332-canvas-dock');
  const media=document.querySelector('#rd-nai-modal .mb313-media');
  if(!mainDock||!media)return null;
  if(dockEl&&dockEl.isConnected&&dockRefs?.toolbar?.isConnected){
   mountToolbarInHistBar(dockRefs.toolbar);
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

  const clearBtn=mkBtn('','mb52144-tb-btn is-ico is-danger',()=>{
   const hadPersisted=Boolean(store.chatLog?.length||store.chatHistory?.length||String(store.dirInput||'').trim());
   if(!hadPersisted&&!undoneBubbleStack.length){
    window.rdToast?.('초기화할 채팅 기록이 없어요','warn');
    return;
   }
   dockAbort?.abort();
   const snap=hadPersisted&&typeof window.captureUndoSnapshot==='function'?window.captureUndoSnapshot([STORE_KEY],true):null;
   undoneBubbleStack=[];
   if(hadPersisted){
    store.chatLog=[];store.chatHistory=[];store.dirInput='';
    saveStore();
    if(snap&&typeof window.pushUndoSnapshot==='function')window.pushUndoSnapshot(snap);
   }
   dockStatusMsg='';dockStatusKind='muted';
   paintAssistDock();
   window.rdToast?.('AI 채팅 기록을 초기화했어요','ok');
  });
  clearBtn.append(mkToolbarSvg('chatClear',18));
  clearBtn.setAttribute('aria-label','챗 초기화');
  clearBtn.title='챗 초기화';

  const styleBtn=mkBtn('','mb52144-tb-btn is-ico mb52154-tb-style',()=>{
   window.rdOpenStudioToolSheet?.('style');
  });
  styleBtn.id='mb52150-ai-style-chip';
  const stIco=mkEl('span','mb52154-tb-ico');
  stIco.append(mkToolbarSvg('style',18));
  styleBtn.append(stIco);
  styleBtn.setAttribute('aria-label','화풍 선택');
  styleBtn.title='화풍 선택';

  const charBtn=mkBtn('','mb52144-tb-btn mb52154-tb-char',()=>{
   window.rdOpenStudioToolSheet?.('char');
  });
  charBtn.id='mb52150-ai-char-chip';
  const chIco=mkEl('span','mb52154-tb-ico');
  chIco.append(mkToolbarSvg('char',15));
  const charCntEl=mkEl('span','mb52154-tb-cnt','1');
  charBtn.append(chIco,charCntEl);
  charBtn.setAttribute('aria-label','인원·캐릭터 선택');
  charBtn.title='인원·캐릭터 선택';

  toolbar.append(clearBtn,styleBtn,charBtn);
  mountToolbarInHistBar(toolbar);

  /* AI chat body mounted inside #mb332-canvas-dock right below the shared swipe grabber */
  dockEl=mkEl('section','mb52141-ai-dock');
  dockEl.id='mb52141-ai-dock';
  dockEl.setAttribute('data-rd-ephemeral','');
  dockEl.setAttribute('aria-label','AI 채팅');
  dockEl.hidden=true;

  const chatBox=mkEl('div','mb52145-chat-box');

  const creditBar=mkEl('div','mb52149-credit-bar');
  creditBar.id='mb52149-credit-bar';
  creditBar.setAttribute('role','status');
  creditBar.setAttribute('aria-live','polite');
  creditBar.hidden=true;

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

  chatBox.append(creditBar,stream,statusRow);
  dockEl.append(chatBox);
  mainDock.append(dockEl);

  dockRefs={toolbar,clearBtn,styleBtn,charBtn,charCntEl,chatBox,creditBar,stream,statusRow,statusEl,cancelBtn,keyBtn};
  syncAiToolbarSeed();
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
  store.chatLog=[...(store.chatLog||[]),entry].slice(-8);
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
  if(!preset&&!action&&!text){
   dockStatusKind='warn';
   dockStatusMsg='지시할 내용을 입력해 주세요.';
   paintAssistDock();
   return;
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

  dockAbort?.abort();
  const ac=new AbortController();
  dockAbort=ac;
  barFocused=false;
  if(barRefs?.inp&&document.activeElement===barRefs.inp)barRefs.inp.blur();
  dockBusy=true;
  dockStatusKind='busy';
  dockStatusMsg=(action==='synth'?'V5 자연어 종합 중…':'AI 분석 중…')+' ('+shortModelName(cfg.model)+')';
  paintAssistDock();

  try{
   if(action==='synth'){
    const resObj=await synthesizeStudioProseWithAi({tone:store.tone||'natural',signal:ac.signal});
    const snap=typeof window.captureUndoSnapshot==='function'?window.captureUndoSnapshot([STORE_KEY],true):null;
    store.customText=resObj.en;
    store.koBackText=resObj.ko||'';
    store.sourceKind='ai';
    store.enabled=true;
    const entry={u:'[태그 → V5 자연어 종합]',s:'자연어 문장 반영 완료',mode:'edit',diff:[{kind:'en',text:resObj.ko||resObj.en.slice(0,64)}],conflicts:[],hint:'',chips:[],en:resObj.en,ko:resObj.ko||''};
    undoneBubbleStack=[];
    store.chatLog=[...(store.chatLog||[]),entry].slice(-8);
    store.chatHistory=[...(store.chatHistory||[]),{u:entry.u,s:entry.s}].slice(-8);
    saveStore();
    if(snap&&typeof window.pushUndoSnapshot==='function')window.pushUndoSnapshot(snap);
    window.generate?.();
    dockStatusKind='ok';
    dockStatusMsg='';
   }else{
    const plan=await runUnifiedAssistWithAi(text,{preset,signal:ac.signal});
    const turnLbl=opts.chipLabel||text||(preset==='uc'?'[UC 방어]':'[좌표 정리]');
    const clearInput=Boolean(!preset&&!opts.chipLabel);
    const committed=commitUnifiedPlan(plan,turnLbl,{clearInput});
    if(!committed.ok)throw new Error('새로 반영할 변경 사항이 없어요.');
    if(clearInput&&barRefs?.inp){
     barRefs.inp.value='';
     if(document.activeElement===barRefs.inp)barRefs.inp.blur();
    }
    dockStatusKind='ok';
    dockStatusMsg='';
    if(!committed.replyOnly&&store.autoGen&&!window.rdNai?.isBusy?.()){
     setTimeout(()=>triggerStudioGenerate(),80);
    }
   }
  }catch(e){
   dockStatusKind='warn';
   dockStatusMsg=e?.message||'요청에 실패했어요.';
  }finally{
   if(dockAbort===ac)dockAbort=null;
   dockBusy=false;
   paintAssistDock();
   window.__rdSyncKeyboard?.();
  }
 }

 function paintAssistDock(){
  syncChatBar();
  if(!dockEl||!dockRefs)return;
  const r=dockRefs;
  const cfg=getAiCfg();

  syncAiToolbarSeed();

  /* Slim 1-line OpenRouter credit bar (remaining · cumulative · last turn cost) */
  if(r.creditBar){
   const isORCfg=Boolean(cfg&&/openrouter\.ai/i.test(cfg.endpoint)&&cfg.key);
   if(!isORCfg){
    r.creditBar.hidden=true;
    r.creditBar.textContent='';
   }else{
    const cr=window.rdGetOpenRouterCredits?.()||{};
    const info=cr.info||null;
    const fmt=typeof cr.fmtUsd==='function'?cr.fmtUsd:(v=>'$'+Number(v).toFixed(2));
    const parts=[];
    if(info){
     if(Number.isFinite(info.remaining))parts.push('잔여 '+fmt(info.remaining));
     if(Number.isFinite(info.used))parts.push('누적 '+fmt(info.used));
    }
    if(Number.isFinite(lastTurnCost))parts.push('직전 '+fmtTurnCost(lastTurnCost));
    if(parts.length){
     r.creditBar.hidden=false;
     r.creditBar.dataset.state='ok';
     r.creditBar.textContent=parts.join(' · ');
    }else if(cr.loading){
     r.creditBar.hidden=false;
     r.creditBar.dataset.state='muted';
     r.creditBar.textContent='크레딧 조회 중…';
    }else if(cr.error){
     r.creditBar.hidden=false;
     r.creditBar.dataset.state='warn';
     r.creditBar.textContent=String(cr.error);
    }else{
     r.creditBar.hidden=true;
     r.creditBar.textContent='';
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

  if(!logs.length&&!undoneBubbleStack.length){
   const empty=mkEl('p','mb52144-chat-empty-line',CHAT_EMPTY_HINT);
   r.stream.append(empty);
  }else{
   const visible=logs.slice(-8);
   let lastEditableIdx=-1;
   for(let i=visible.length-1;i>=0;i--){
    if(visible[i]&&visible[i].mode!=='info'&&visible[i].mode!=='reply'){lastEditableIdx=i;break;}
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
    const item=mkEl('div','mb52141-turn');
    const uBub=mkEl('div','mb52141-bub is-user',turn.u);
    const aBub=mkEl('div','mb52141-bub is-ai');
    aBub.append(mkEl('div','mb52145-ai-msg',turn.s));
    if(Array.isArray(turn.diff)&&turn.diff.length){
     const dList=mkEl('div','mb52145-diff-list');
     for(const d of turn.diff){
      if(!d||!d.text)continue;
      const k=String(d.kind||'add').replace(/[^a-z]/g,'')||'add';
      dList.append(mkEl('span','mb52141-diff-chip is-'+k,d.text));
     }
     if(dList.childElementCount)aBub.append(dList);
    }
    if(Array.isArray(turn.conflicts)&&turn.conflicts.length){
     const rmTags=[];
     const rmSeen=new Set();
     for(const c of turn.conflicts){
      for(const t of (Array.isArray(c.removeTags)?c.removeTags:[])){
       const k=String(t||'').toLowerCase().trim();
       if(k&&!rmSeen.has(k)){rmSeen.add(k);rmTags.push(t);}
      }
     }
     if(rmTags.length){
      const cWrap=mkEl('div','mb52150-conflict-wrap');
      const cChips=mkEl('div','mb52150-conflict-chips');
      for(const c of turn.conflicts){
       if(c?.label)cChips.append(mkEl('span','mb52150-conflict-chip','⚠ 충돌: '+c.label));
      }
      const cleanBtn=mkBtn('충돌 태그 정리 ('+rmTags.length+')','mb52150-conflict-btn',()=>{
       const res=window.rdMb401Codex?.applyDirectorPatch?.({removeMainTags:rmTags})||{removedMain:0};
       turn.conflicts=[];
       saveStore();
       window.rdSyncCanvasDock?.();
       window.rdFlowSyncStudioBadges?.();
       paintAssistDock();
       const removedCnt=res.removedMain||0;
       window.rdToast?.(removedCnt>0?('이전 충돌 태그 '+removedCnt+'개를 정리했어요'):'이미 정리된 태그예요','ok');
      });
      cWrap.append(cChips,cleanBtn);
      aBub.append(cWrap);
     }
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
      const turnUndone=chatSig()!==prevSig;
      if(turnUndone){
       undoneBubbleStack.push(snapTurn);
       if(undoneBubbleStack.length>8)undoneBubbleStack.shift();
      }
      window.rdSyncCoordBadges?.();
      window.rdSyncCanvasDock?.();
      window.rdToast?.(turnUndone?'취소되었습니다':'직전 변경을 되돌렸어요','ok');
      paintAssistDock();
     });
     aiRow.append(aBub,undoBtn);
     item.append(uBub,aiRow);
    }else{
     item.append(uBub,aBub);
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
   requestAnimationFrame(()=>{if(r.stream.isConnected)r.stream.scrollTop=r.stream.scrollHeight;});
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
  undoneBubbleStack=[];
  store.chatLog=[];
  store.chatHistory=[];
  store.dirInput='';
  store.customText='';
  store.koBackText='';
  store.sourceKind='';
  store.enabled=false;
  dockStatusMsg='';
  dockStatusKind='muted';
  saveStore();
  if(barRefs?.inp)barRefs.inp.value='';
  if(isAssistDockOpen())paintAssistDock();else syncBadge();
  return true;
 }

 function openAssistDock(anchorEl,opts={}){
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
 }
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:(typeof window!=='undefined'?window:this));
