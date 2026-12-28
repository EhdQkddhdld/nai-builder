/* NAI Builder V5 Natural-Language Studio — Engine v2
 * (13-Slot Corpus + {X} 42k-Codex Dynamic Grammar Frames + Korean Modifiers + Per-Character Slot Prose + Offline .jsonl Loader)
 * 100% offline, zero external requests, zero innerHTML, zero Math.random, zero core generate() mutation.
 */
(function initMbProseV5(root){
 'use strict';
 const STORE_KEY='rd_v5_prose_studio_v1';
 const USER_JSONL_KEY='rd_v5_prose_user_jsonl_v1';

 const SLOT_META=[
  {id:'cast',label:'인원·배치',multi:false,defaultOpen:false},
  {id:'pov',label:'시점·카메라',multi:false,defaultOpen:false},
  {id:'pose',label:'자세·체위',multi:false,defaultOpen:true},
  {id:'inter',label:'2인+ 상호작용',multi:true,defaultOpen:true},
  {id:'hands',label:'손·팔 동작',multi:true,defaultOpen:false},
  {id:'legs',label:'다리·발 동작',multi:true,defaultOpen:false},
  {id:'expr',label:'표정·시선·호흡',multi:true,defaultOpen:true},
  {id:'cloth_state',label:'의상·착의 상태',multi:true,defaultOpen:false},
  {id:'body_fx',label:'피부·땀·체액',multi:true,defaultOpen:false},
  {id:'prop_act',label:'소품·오브젝트',multi:true,defaultOpen:false},
  {id:'setting',label:'장소·배경',multi:false,defaultOpen:false},
  {id:'light',label:'조명·날씨·연출',multi:false,defaultOpen:false},
  {id:'dialogue',label:'말풍선·대사',multi:false,defaultOpen:false}
 ];
 const VALID_SLOT_SET=new Set(SLOT_META.map(s=>s.id));
 const SINGLE_SLOT_SET=new Set(SLOT_META.filter(s=>!s.multi).map(s=>s.id));

 // Built-in mini fallback lexicon for high-frequency Korean nouns even before 8MB Codex finishes loading
 const BUILTIN_NOUN_LEX={
  clothing:{
   '교복':'school uniform','세라복':'serafuku','블라우스':'blouse','와이셔츠':'white dress shirt','셔츠':'shirt',
   '치마':'skirt','주름치마':'pleated skirt','미니스커트':'miniskirt','원피스':'dress','드레스':'dress',
   '메이드복':'maid outfit','수영복':'swimsuit','비키니':'bikini','학교수영복':'school swimsuit','스쿨미즈':'school swimsuit',
   '바니걸':'bunny suit','란제리':'lace lingerie','속옷':'underwear','브래지어':'bra','브라':'bra','팬티':'panties',
   '스타킹':'pantyhose','검은 스타킹':'black pantyhose','사이하이':'thighhighs','니삭스':'kneehighs','가터벨트':'garter straps',
   '가디건':'cardigan','스웨터':'sweater','니트':'knit sweater','후드티':'hoodie','자켓':'jacket','재킷':'jacket',
   '코트':'coat','가죽 재킷':'leather jacket','바지':'pants','청바지':'jeans','반바지':'shorts','핫팬츠':'short shorts',
   '체육복':'gym uniform','부르마':'buruma','기모노':'kimono','유카타':'yukata','차이나드레스':'china dress',
   '앞치마':'apron','에이프런':'apron','간호사복':'nurse outfit','수녀복':'nun habit','오피스룩':'office lady suit','정장':'suit'
  },
  prop:{
   '스마트폰':'a smartphone','핸드폰':'a smartphone','휴대폰':'a smartphone','카메라':'a camera',
   '우산':'an umbrella','투명 우산':'a clear umbrella','양산':'a parasol','부채':'a folding fan',
   '와인잔':'a wine glass','머그컵':'a mug','찻잔':'a teacup','물병':'a water bottle','캔음료':'a drink can',
   '책':'a book','노트':'a notebook','편지':'a letter','펜':'a pen',
   '베개':'a pillow','쿠션':'a plush cushion','인형':'a stuffed plushie','꽃다발':'a flower bouquet',
   '검':'a sword','일본도':'a katana','총':'a handgun','지팡이':'a magic staff','랜턴':'a glowing lantern',
   '목줄':'a leather leash','수갑':'handcuffs','밧줄':'red rope','로프':'rope','안대':'a blindfold','마이크':'a microphone'
  },
  anatomy:{
   '가슴':'breasts','허벅지':'thighs','안쪽 허벅지':'inner thighs','허리':'waist','골반':'hips','엉덩이':'hips',
   '목':'neck','목덜미':'nape of her neck','쇄골':'collarbone','어깨':'shoulders','등':'back','배':'stomach','아랫배':'lower stomach',
   '뺨':'cheeks','볼':'cheek','입술':'lips','귀':'ear','손목':'wrists','발목':'ankles','발':'feet','발바닥':'soles','무릎':'knees','얼굴':'face'
  },
  setting:{
   '침대':'a bed','침실':'a bedroom','소파':'a sofa','욕실':'a bathroom','욕조':'a bathtub','샤워실':'a shower booth',
   '교실':'a classroom','책상':'a desk','보건실':'an infirmary','도서관':'a library','옥상':'a school rooftop',
   '복도':'a hallway','계단':'a staircase','탈의실':'a dressing room','피팅룸':'a fitting room','화장실':'a restroom stall',
   '호텔':'a hotel room','거실':'a living room','주방':'a kitchen','사무실':'an office','전철':'a train cabin',
   '차':'a parked car','뒷골목':'a back alley','골목':'a narrow alley','해변':'a sandy beach','수영장':'a swimming pool',
   '온천':'an outdoor hot spring','공원':'a quiet park','숲':'a forest','카페':'a cozy cafe','발코니':'a balcony'
  },
  hair:{
   '머리카락':'hair','긴 머리':'long hair','생머리':'long straight hair','포니테일':'ponytail','트윈테일':'twintails',
   '단발머리':'bob cut hair','앞머리':'bangs','땋은 머리':'braided hair','웨이브 머리':'wavy hair','흑발':'black hair','금발':'blonde hair','은발':'silver hair'
  },
  eyewear:{
   '안경':'glasses','선글라스':'sunglasses','고글':'goggles','외알 안경':'monocle'
  },
  footwear:{
   '구두':'high heels','하이힐':'high heels','운동화':'sneakers','로퍼':'loafers','부츠':'boots','슬리퍼':'slippers','실내화':'indoor shoes','샌들':'sandals'
  }
 };

 const KO_STOPWORDS=new Set([
  '그녀','그','여자','남자','소녀','소년','캐릭터','인물','사람','상대','서로','함께','같이',
  '조금','약간','아주','매우','너무','정말','진짜','완전','느낌','분위기','장면','구도','상태','모습','연출','자세',
  '하는','있는','되는','하고','하며','한','된','채로','채','위로','위에서','아래로','속에서','처럼','있게',
  '해줘','그려줘','보이게','그리고','또는','및','등','중','때','듯','듯이','없이','받으며','받는','받아서','지으며','짓는','찍으며','찍는','보며','보는','쉬며','몰아쉬며','입고','들고','쥐고','잡고'
 ]);
 const KO_END_STRIP_RE=/(?:하면서|한\s*채로|한\s*채|하고\s*있는|하며|하고|하는|있는|되는|되게|하게|으로|에서|에게|한테|처럼|같이|에는|에도|까지|부터|이라|라고|이고|이며|이나|을|를|은|는|이|가|의|에|와|과|도|로)$/;

 const SLOT_DEFS=SLOT_META.map(m=>({...m,items:[]}));
 const SLOT_MAP=new Map(SLOT_DEFS.map(g=>[g.id,g]));
 const ALL_ITEMS=new Map();
 const POSE_ID_MAP=new Map();
 let PHRASE_MATCHERS=[];
 let COMPILED_FRAMES=[];
 let COMPILED_MODS=[];
 let corpusCounts={builtinBlocks:0,builtinFrames:0,builtinMods:0,userRecords:0};

 function normalizeKoLookup(s){
  return String(s||'').toLowerCase().replace(/[.~!?,·/()[\]'"`]+/g,' ').replace(/\s+/g,' ').trim();
 }

 function stripTrailingKoEnding(s){
  let cur=normalizeKoLookup(s);
  const prev=cur
   .replace(/\s*(?:지으며|짓는|짓고|받으며|받는|받고|몰아쉬며|몰아쉬는|내쉬며|흘리며|흘리는)$/,'')
   .replace(/(?:하면서|한\s*채로|한\s*채|된\s*채로?|하며|하고|하는|있는|되는|되게|하게|으며|면서|고서|으로|에서|에게|처럼|빛을|빛|며|고|는|은|던)$/,'')
   .trim();
  return prev.length>=2?prev:cur;
 }

 function escapeRegex(s){
  return String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 }

 function compileFrameRegex(pat){
  // Tolerate 받침 variations automatically: {X}을 / {X}를 -> {X}(?:을|를)?, {X}이 / {X}가 -> {X}(?:이|가)?
  const idx=pat.indexOf('{X}');
  if(idx<0)return null;
  const before=pat.slice(0,idx).trim();
  let after=pat.slice(idx+3);
  let particleRe='\\s*';
  const pm=/^(을|를|이|가|은|는|과|와|으로|로)(?=\s|$)/.exec(after);
  if(pm){
   const p=pm[1];
   after=after.slice(p.length).trim();
   if(p==='을'||p==='를')particleRe='(?:[을를]\\s*|\\s+)';
   else if(p==='이'||p==='가')particleRe='(?:[이가]\\s*|\\s+)';
   else if(p==='은'||p==='는')particleRe='(?:[은는]\\s*|\\s+)';
   else if(p==='과'||p==='와')particleRe='(?:[과와]\\s*|\\s+)';
   else if(p==='으로'||p==='로')particleRe='(?:으로\\s*|로\\s*|\\s+)';
  }else{
   after=after.trim();
   if(after)particleRe='\\s+';
  }
  const bRe=before?(escapeRegex(before).replace(/\\\s+/g,'\\s+')+'\\s*'):'(?:^|[\\s,·/])';
  const aRe=after?escapeRegex(after).replace(/\\\s+/g,'\\s+'):'';
  if(!before&&!aRe)return null;
  try{
   return new RegExp(bRe+'([가-힣a-zA-Z0-9_-]+(?:\\s+[가-힣a-zA-Z0-9_-]+)?)'+particleRe+aRe,'i');
  }catch(_){
   return null;
  }
 }

 function loadUserRecords(){
  try{
   const raw=JSON.parse(localStorage.getItem(USER_JSONL_KEY)||'[]');
   return Array.isArray(raw)?raw:[];
  }catch(_){return [];}
 }

 function saveUserRecords(arr){
  try{localStorage.setItem(USER_JSONL_KEY,JSON.stringify(arr));}catch(_){}
 }

 function rebuildIndex(){
  for(const g of SLOT_DEFS)g.items=[];
  ALL_ITEMS.clear();
  POSE_ID_MAP.clear();
  PHRASE_MATCHERS=[];
  COMPILED_FRAMES=[];
  COMPILED_MODS=[];

  const base=root?.MB_PROSE_CORPUS_V5||{B:[],F:[],M:[]};
  const bRows=Array.isArray(base.B)?base.B:[];
  const fRows=Array.isArray(base.F)?base.F:[];
  const mRows=Array.isArray(base.M)?base.M:[];

  const framesById=new Map();
  const modsById=new Map();

  function addBlockObj(it){
   if(!it||!it.id||!VALID_SLOT_SET.has(it.slot)||!it.ko||!it.en)return;
   const prev=ALL_ITEMS.get(it.id);
   if(prev){
    const synSet=new Set(prev.syns);
    for(const s of (it.syns||[]))if(s&&s!==prev.ko)synSet.add(s);
    prev.syns=[...synSet];
    if(it.enChar&&!prev.enChar)prev.enChar=it.enChar;
    if(it.poseId&&!prev.poseId)prev.poseId=it.poseId;
    return;
   }
   ALL_ITEMS.set(it.id,it);
   const grp=SLOT_MAP.get(it.slot);
   if(grp)grp.items.push(it);
   if(it.poseId)POSE_ID_MAP.set(it.poseId,it.id);
  }

  const sList=Array.isArray(base.S)?base.S:SLOT_META.map(s=>s.id);
  const aList=Array.isArray(base.A)?base.A:['clothing','prop','anatomy','setting','hair','footwear','eyewear'];
  const tList=Array.isArray(base.T)?base.T:['intensity','speed','attitude','negation','spatial'];

  for(const r of bRows){
   const flags=Number(r[6]||0);
   const slot=typeof r[1]==='number'?sList[r[1]]:r[1];
   let ec=null;
   if(Array.isArray(r[8])){
    ec={};
    if(r[8][0])ec.t=r[8][0];
    if(r[8][1])ec.s=r[8][1];
    if(r[8][2])ec.m=r[8][2];
   }else if(r[8]&&typeof r[8]==='object'){
    ec=r[8];
   }
   addBlockObj({
    id:r[0],
    slot,
    ko:r[2],
    syns:r[3]?String(r[3]).split('|').filter(Boolean):[],
    en:r[4],
    tags:r[5]?String(r[5]).split(',').filter(Boolean):[],
    nsfw:Boolean(flags&1),
    featured:Boolean(flags&2),
    actors:Number(r[7]||1),
    enChar:ec,
    poseId:r[9]||''
   });
  }
  for(const f of fRows){
   const slot=typeof f[1]==='number'?sList[f[1]]:f[1];
   const arg=typeof f[2]==='number'?aList[f[2]]:f[2];
   framesById.set(f[0],{
    id:f[0],slot,arg,
    koPat:String(f[3]||'').split('|').filter(Boolean),
    enTpl:f[4],
    tags:f[5]?String(f[5]).split(',').filter(Boolean):[],
    nsfw:Boolean(Number(f[6]||0)&1)
   });
  }
  for(const m of mRows){
   const type=typeof m[1]==='number'?tList[m[1]]:m[1];
   const position=m[4]===1?'tail':(m[4]===0?'pre_verb':(m[4]||'pre_verb'));
   modsById.set(m[0],{
    id:m[0],type,
    koPat:String(m[2]||'').split('|').filter(Boolean),
    enAdv:m[3],position
   });
  }

  const userRecs=loadUserRecords();
  let validUserCount=0;
  for(const u of userRecs){
   if(!u||typeof u!=='object')continue;
   const kind=u.kind||'block';
   if(kind==='block'&&VALID_SLOT_SET.has(u.slot)&&u.id&&u.ko&&u.en){
    let ec=null;
    if(u.en_char&&typeof u.en_char==='object'){
     ec={};
     if(u.en_char.target)ec.t=String(u.en_char.target).trim();
     if(u.en_char.source)ec.s=String(u.en_char.source).trim();
     if(u.en_char.mutual)ec.m=String(u.en_char.mutual).trim();
    }
    addBlockObj({
     id:String(u.id).trim(),
     slot:u.slot,
     ko:String(u.ko).trim(),
     syns:Array.isArray(u.syns)?u.syns.map(x=>String(x).trim()).filter(Boolean):[],
     en:String(u.en).trim(),
     tags:Array.isArray(u.tags)?u.tags.map(x=>String(x).replace(/_/g,' ').trim().toLowerCase()).filter(Boolean):[],
     nsfw:Boolean(u.nsfw),
     featured:Boolean(u.featured),
     actors:Number(u.actors||1),
     enChar:ec,
     poseId:u.pose_id?String(u.pose_id).trim():'',
     isUser:true
    });
    validUserCount++;
   }else if(kind==='frame'&&VALID_SLOT_SET.has(u.slot)&&u.id&&u.arg&&u.en_tpl&&Array.isArray(u.ko_pat)){
    framesById.set(String(u.id).trim(),{
     id:String(u.id).trim(),slot:u.slot,arg:String(u.arg).trim(),
     koPat:u.ko_pat.map(x=>String(x).trim()).filter(x=>x.includes('{X}')),
     enTpl:String(u.en_tpl).trim(),
     tags:Array.isArray(u.tags)?u.tags.map(x=>String(x).replace(/_/g,' ').trim().toLowerCase()).filter(Boolean):[],
     nsfw:Boolean(u.nsfw)
    });
    validUserCount++;
   }else if(kind==='mod'&&u.id&&u.type&&u.en_adv&&Array.isArray(u.ko_pat)){
    modsById.set(String(u.id).trim(),{
     id:String(u.id).trim(),type:String(u.type).trim(),
     koPat:u.ko_pat.map(x=>String(x).trim()).filter(Boolean),
     enAdv:String(u.en_adv).trim(),
     position:u.position?String(u.position).trim():'pre_verb'
    });
    validUserCount++;
   }
  }

  corpusCounts={
   builtinBlocks:bRows.length,
   builtinFrames:fRows.length,
   builtinMods:mRows.length,
   totalBlocks:ALL_ITEMS.size,
   totalFrames:framesById.size,
   totalMods:modsById.size,
   userRecords:validUserCount
  };

  // Build longest-first phrase index for blocks
  const seenPhrase=new Set();
  const rawPhrases=[];
  for(const it of ALL_ITEMS.values()){
   const terms=[it.ko,...(it.syns||[])];
   for(const rawT of terms){
    const norm=normalizeKoLookup(rawT);
    if(!norm||norm.length<2)continue;
    const key=it.id+'::'+norm;
    if(!seenPhrase.has(key)){
     seenPhrase.add(key);
     rawPhrases.push({phrase:norm,len:norm.length,id:it.id,slot:it.slot,featured:it.featured?1:0});
    }
    const stem=stripTrailingKoEnding(norm);
    if(stem&&stem.length>=2&&stem!==norm){
     const skey=it.id+'::'+stem;
     if(!seenPhrase.has(skey)){
      seenPhrase.add(skey);
      rawPhrases.push({phrase:stem,len:stem.length,id:it.id,slot:it.slot,featured:it.featured?1:0});
     }
    }
   }
  }
  rawPhrases.sort((a,b)=>(b.len-a.len)||(b.featured-a.featured));
  PHRASE_MATCHERS=rawPhrases;

  // Compile frames longest-pattern-first
  const frameMatchers=[];
  for(const f of framesById.values()){
   for(const pat of f.koPat){
    const rx=compileFrameRegex(pat);
    if(rx)frameMatchers.push({frame:f,pat,len:pat.length,rx});
   }
  }
  frameMatchers.sort((a,b)=>b.len-a.len);
  COMPILED_FRAMES=frameMatchers;

  // Compile modifiers longest-first
  const modMatchers=[];
  for(const m of modsById.values()){
   for(const pat of m.koPat){
    const norm=normalizeKoLookup(pat);
    if(norm&&norm.length>=1)modMatchers.push({mod:m,phrase:norm,len:norm.length});
   }
  }
  modMatchers.sort((a,b)=>b.len-a.len);
  COMPILED_MODS=modMatchers;
 }

 rebuildIndex();

 function loadStore(){
  try{
   const raw=JSON.parse(localStorage.getItem(STORE_KEY)||'{}');
   return {
    enabled:raw?.enabled===true,
    charEnabled:raw?.charEnabled===true,
    density:raw?.density==='rich'?'rich':'concise',
    koInput:typeof raw?.koInput==='string'?raw.koInput:'',
    customText:typeof raw?.customText==='string'?raw.customText:'',
    selected:raw?.selected&&typeof raw.selected==='object'?raw.selected:{}
   };
  }catch(_){
   return {enabled:false,charEnabled:false,density:'concise',koInput:'',customText:'',selected:{}};
  }
 }
 let store=loadStore();
 let lastInjectedMain='';
 function saveStore(){
  try{localStorage.setItem(STORE_KEY,JSON.stringify(store));}catch(_){}
 }

 function getSelectedSet(){
  const set=new Set();
  for(const [k,v] of Object.entries(store.selected||{})){
   if(v&&ALL_ITEMS.has(k))set.add(k);
  }
  return set;
 }

 function extractLiveTags(){
  const tags=new Set();
  try{
   const p=root?.rdNai?.readPrompt?.(false,true);
   const blobs=[];
   if(p?.pos){
    let posStr=String(p.pos);
    if(lastInjectedMain)posStr=posStr.split(lastInjectedMain).join('');
    blobs.push(posStr);
   }
   if(Array.isArray(p?.chars))p.chars.forEach(c=>{if(c?.text)blobs.push(String(c.text));});
   for(const b of blobs){
    for(const raw of b.split(',')){
     const clean=raw.replace(/^-?\d+(?:\.\d+)?::|::$/g,'').replace(/^(?:source|target|mutual)#/i,'').replace(/_/g,' ').trim().toLowerCase();
     if(clean&&!clean.endsWith('.'))tags.add(clean);
    }
   }
  }catch(_){}
  return tags;
 }

 function detectCastProfile(){
  try{
   const p=root?.rdNai?.readPrompt?.(false,true);
   const chars=Array.isArray(p?.chars)?p.chars:[];
   const posLow=String(p?.pos||'').toLowerCase();
   let f=0,m=0;
   for(const c of chars){
    const t=String(c?.text||'').toLowerCase();
    if(/\b(?:boy|male|1boy|man)\b/.test(t)&&!/\b(?:1girl|girl|female)\b/.test(t))m++;
    else f++;
   }
   if(!chars.length){
    if(/\b2girls\b|\byuri\b/.test(posLow))return {kind:'yuri',subj:'two women',total:2,f:2,m:0};
    if(/\b2boys\b/.test(posLow)&&/\b1girl\b/.test(posLow))return {kind:'mmf',subj:'a woman',total:3,f:1,m:2};
    if(/\b1boy\b/.test(posLow)&&/\b1girl\b/.test(posLow))return {kind:'hetero',subj:'a woman',total:2,f:1,m:1};
    if(/\b1boy\b/.test(posLow)&&!/\b1girl\b/.test(posLow))return {kind:'solo_m',subj:'a man',total:1,f:0,m:1};
    return {kind:'solo_f',subj:'a woman',total:1,f:1,m:0};
   }
   if(f>=2&&m===0)return {kind:'yuri',subj:'two women',total:f,f,m:0};
   if(f===0&&m===1)return {kind:'solo_m',subj:'a man',total:1,f:0,m:1};
   if(f===1&&m>=2)return {kind:'mmf',subj:'a woman',total:f+m,f,m};
   if(f>=2&&m>=1)return {kind:'ffm',subj:'two women',total:f+m,f,m};
   if(f===1&&m===1)return {kind:'hetero',subj:'a woman',total:2,f:1,m:1};
   return {kind:'solo_f',subj:'a woman',total:chars.length||1,f:f||1,m};
  }catch(_){
   return {kind:'solo_f',subj:'a woman',total:1,f:1,m:0};
  }
 }

 function detectFromLiveState(){
  const picked=new Set();
  const singleDone=new Set();
  // 1. Direct pose_id match from Builder's active pose object
  try{
   const curPose=typeof root?.getCurrentPoseObj==='function'?root.getCurrentPoseObj():null;
   if(curPose?.id&&POSE_ID_MAP.has(curPose.id)){
    picked.add(POSE_ID_MAP.get(curPose.id));
    singleDone.add('pose');
   }
  }catch(_){}

  const liveTags=extractLiveTags();
  for(const g of SLOT_DEFS){
   for(const it of g.items){
    if(!g.multi&&singleDone.has(g.id))continue;
    if(!it.tags||!it.tags.length)continue;
    // Prefer featured blocks or multi-tag precision matches
    const hit=it.featured?it.tags.some(t=>liveTags.has(t)):it.tags.every(t=>liveTags.has(t));
    if(hit){
     picked.add(it.id);
     if(!g.multi)singleDone.add(g.id);
    }
   }
  }
  return picked;
 }

 const ARG_AFFINITY={
  clothing:new Set(['clothing']),
  prop:new Set(['equipment','scenery','other']),
  anatomy:new Set(['appearance','pose']),
  setting:new Set(['scenery']),
  hair:new Set(['appearance']),
  eyewear:new Set(['clothing','appearance']),
  footwear:new Set(['clothing'])
 };

 function isExactCodexLexHit(h,queryStr){
  const foldLoan=s=>String(s||'').replace(/\([^)]*\)/g,'').replace(/[\s_-]+/g,'').replace(/롤리/g,'로리').toLowerCase();
  const qComp=foldLoan(queryStr);
  if(!qComp)return false;
  const r=Array.isArray(h)?h:(Array.isArray(h?.r)?h.r:null);
  if(!r){
   const t=foldLoan(h?.nai||h?.tag||'');
   return t===qComp;
  }
  if(foldLoan(r[10]||r[0]||'')===qComp||foldLoan(r[0]||'')===qComp)return true;
  if(r[5]&&String(r[5]).length<=16&&!/임$|됨$|함$/.test(String(r[5]))&&foldLoan(r[5])===qComp)return true;
  for(const col of [r[6],r[7]]){
   if(!col)continue;
   for(const rawItem of String(col).split(',')){
    const c=foldLoan(rawItem);
    if(c&&c===qComp)return true;
   }
  }
  return false;
 }

 function resolveKoreanNounForFrame(rawNoun,argKind,allowAnyDomain){
  const trySingle=(token)=>{
   const clean=String(token||'').replace(KO_END_STRIP_RE,'').trim();
   if(!clean||clean.length<1||KO_STOPWORDS.has(clean))return null;
   if(/^[a-z0-9][a-z0-9\s'-]*$/i.test(clean)){
    return {en:clean.toLowerCase(),tag:clean.toLowerCase(),matchedKo:token};
   }
   const lex=BUILTIN_NOUN_LEX[argKind];
   if(lex&&lex[clean]){
    const en=lex[clean];
    return {en,tag:en.replace(/^(?:a|an)\s+/i,''),matchedKo:token};
   }
   for(const [k,tbl] of Object.entries(BUILTIN_NOUN_LEX)){
    if((allowAnyDomain||k===argKind||!ARG_AFFINITY[argKind])&&tbl[clean]){
     const en=tbl[clean];
     return {en,tag:en.replace(/^(?:a|an)\s+/i,''),matchedKo:token};
    }
   }
   const codexSearch=root?.rdMb401Codex?.searchCodexSmart;
   if(typeof codexSearch==='function'){
    try{
     const qLookup=clean.replace(/롤리/g,'로리');
     const rawRes=codexSearch(qLookup,{limit:12});
     const rawHits=Array.isArray(rawRes)?rawRes:(Array.isArray(rawRes?.rows)?rawRes.rows.slice(0,16):[]);
     const hits=rawHits.filter(h=>isExactCodexLexHit(h,qLookup));
     if(hits.length){
      const allowed=allowAnyDomain?null:ARG_AFFINITY[argKind];
      const rowCat=h=>Array.isArray(h)?String(h[2]||''):(h?.cat||(Array.isArray(h?.r)?String(h.r[2]||''):''));
      const rowTag=h=>Array.isArray(h)?String(h[10]||h[0]||''):String(h?.nai||h?.tag||(Array.isArray(h?.r)?(h.r[10]||h.r[0]||''):''));
      let chosen=null;
      if(allowed){
       chosen=hits.find(h=>allowed.has(rowCat(h)));
      }
      if(!chosen&&allowAnyDomain)chosen=hits[0];
      if(!chosen&&!allowed)chosen=hits[0];
      const rawTag=chosen?rowTag(chosen):'';
      const cleanTag=String(rawTag||'').replace(/_/g,' ').trim().toLowerCase();
      if(cleanTag&&/^[a-z0-9][a-z0-9\s'-]*$/.test(cleanTag)){
       let enNoun=cleanTag;
       if(!allowAnyDomain&&argKind==='prop'&&!/s$/.test(enNoun)&&!/^(?:a|an)\s/.test(enNoun)){
        enNoun=(/^[aeiou]/.test(enNoun)?'an ':'a ')+enNoun;
       }else if(!allowAnyDomain&&argKind==='setting'&&!/s$/.test(enNoun)&&!/^(?:a|an)\s/.test(enNoun)){
        enNoun=(/^[aeiou]/.test(enNoun)?'an ':'a ')+enNoun;
       }
       return {en:enNoun,tag:cleanTag,matchedKo:token};
      }
     }
    }catch(_){}
   }
   return null;
  };
  const direct=trySingle(rawNoun);
  if(direct)return direct;
  // If 2-word capture included an adjacent word (e.g. "앞에서 스마트폰"), retry rightmost noun ("스마트폰")
  const parts=String(rawNoun||'').trim().split(/\s+/);
  if(parts.length===2){
   const right=trySingle(parts[1]);
   if(right)return {...right,prefixKeep:parts[0]};
  }
  return null;
 }

 function isBoundaryChar(str,idx){
  if(idx<0||idx>=str.length)return true;
  const ch=str[idx];
  return /[\s,./·+~!?()[\]'"`-]/.test(ch);
 }

 function isKoreanEndBoundary(str,endIdx){
  if(endIdx>=str.length)return true;
  const tail=str.slice(endIdx);
  if(/^[\s,./·+~!?()[\]'"`-]/.test(tail))return true;
  // Allow common Korean verbal/particle suffixes right after a matched root
  if(/^(?:하며|하고|하면서|한\s*채로?|된\s*채로?|하는|있는|되는|으며|면서|고서|으로|에서|에게|처럼|에는|에도|이라|이고|이며|며|고|는|은|던|을|를|이|가|의|에|와|과|도|로)(?=[\s,./·+~!?()[\]'"`-]|$)/.test(tail))return true;
  return false;
 }

 function parseKoreanText(text){
  const src=String(text||'').trim();
  const picked=new Set();
  const singleDone=new Set();
  const frameClauses=[];
  const modAdvs=[];
  const tailMods=[];
  const extraByCat={clothing:[],equipment:[],scenery:[],appearance:[],other:[]};
  const extraTags=[];
  const extraEn=[];
  const unmatched=[];
  let dialogueClause='';

  if(!src){
   return {picked,frameClauses,modAdvs,tailMods,dialogueClause,extraByCat,extraTags,extraEn,unmatched};
  }

  let work=src;

  // Stage 1: Quoted speech bubble / dialogue extraction ("..."라고 말하며 / 말풍선 "...")
  const dlgRe=/(?:말풍선\s*)?["“]([^"”]{1,80})["”]\s*(?:이?라고\s*(?:말하[며고는]?|외치[며고는]?|속삭이[며고는]?|중얼거리[며고는]?))?/g;
  let dm;
  while((dm=dlgRe.exec(work))){
   const quote=dm[1].trim();
   if(quote){
    dialogueClause=`with a speech bubble reading "${quote}"`;
    if(!extraTags.includes('speech bubble'))extraTags.push('speech bubble');
    singleDone.add('dialogue');
   }
  }
  work=work.replace(dlgRe,' ');

  // Stage 2: "{X}" Dynamic Grammar Frames x 42,275 Codex Nouns
  const clauses=work.split(/[,\n/·+]+/).map(s=>s.trim()).filter(Boolean);
  const remainingClauses=[];
  for(const cl of clauses){
   let cur=cl;
   for(const fm of COMPILED_FRAMES){
    if(SINGLE_SLOT_SET.has(fm.frame.slot)&&singleDone.has(fm.frame.slot))continue;
    const m=fm.rx.exec(cur);
    if(!m)continue;
    const rawX=m[1].trim();
    if(rawX.split(/\s+/).length>3)continue;
    const allowAny=/without\s+\{X\}/i.test(fm.frame.enTpl)||/without/i.test(fm.frame.id);
    const resolved=resolveKoreanNounForFrame(rawX,fm.frame.arg,allowAny);
    if(!resolved)continue;
    // Strip duplicate article when enTpl already has "a {X}" / "an {X}" / "her {X}"
    let subEn=resolved.en;
    if(/(?:\ba|\ban|\bher|\bhis|\btheir|\btattered|\bsoaked|\boversized|\btight|\bsheer)\s+\{X\}/i.test(fm.frame.enTpl)){
     subEn=subEn.replace(/^(?:a|an)\s+/i,'');
    }
    const enExpanded=fm.frame.enTpl.split('{X}').join(subEn);
    const keepLeft=resolved.prefixKeep?(resolved.prefixKeep+' '):'';
    const matchedLabel=resolved.prefixKeep?m[0].replace(resolved.prefixKeep,'').trim():m[0].trim();
    frameClauses.push({
     slot:fm.frame.slot,
     ko:matchedLabel,
     en:enExpanded,
     tags:[resolved.tag,...fm.frame.tags]
    });
    if(!extraTags.includes(resolved.tag))extraTags.push(resolved.tag);
    for(const t of fm.frame.tags)if(!extraTags.includes(t))extraTags.push(t);
    if(SINGLE_SLOT_SET.has(fm.frame.slot))singleDone.add(fm.frame.slot);
    cur=(cur.slice(0,m.index)+' '+keepLeft+cur.slice(m.index+m[0].length)).trim();
   }
   if(cur)remainingClauses.push(cur);
  }

  // Stage 3: Longest-Match-First Phrase Block Matcher & Modifiers
  let normWork=normalizeKoLookup(remainingClauses.join(' , '));

  // Match blocks longest-first BEFORE short adverbs so multi-word phrases containing adverbs match intact
  for(const pm of PHRASE_MATCHERS){
   if(SINGLE_SLOT_SET.has(pm.slot)&&singleDone.has(pm.slot))continue;
   const idx=normWork.indexOf(pm.phrase);
   if(idx<0)continue;
   const endIdx=idx+pm.len;
   if(!isBoundaryChar(normWork,idx-1)||!isKoreanEndBoundary(normWork,endIdx))continue;
   picked.add(pm.id);
   if(SINGLE_SLOT_SET.has(pm.slot))singleDone.add(pm.slot);
   // Mask matched span including trailing particle/connector
   let maskEnd=endIdx;
   const tailMatch=/^(?:하며|하고|하면서|한\s*채로?|하는|있는|으로|에서|에게|처럼|에는|에도|이라|이고|이며|을|를|은|는|이|가|의|에|와|과|도|로)/.exec(normWork.slice(endIdx));
   if(tailMatch)maskEnd+=tailMatch[0].length;
   normWork=normWork.slice(0,idx)+' '.repeat(maskEnd-idx)+normWork.slice(maskEnd);
  }

  // Extract Korean modifiers (intensity, speed, attitude, spatial)
  const seenModType=new Set();
  for(const mm of COMPILED_MODS){
   const idx=normWork.indexOf(mm.phrase);
   if(idx<0)continue;
   const endIdx=idx+mm.len;
   if(!isBoundaryChar(normWork,idx-1)||!isBoundaryChar(normWork,endIdx))continue;
   if(mm.mod.position==='tail'){
    if(!tailMods.some(x=>x.en===mm.mod.enAdv))tailMods.push({ko:mm.phrase,en:mm.mod.enAdv});
   }else if(!seenModType.has(mm.mod.type)){
    seenModType.add(mm.mod.type);
    modAdvs.push({ko:mm.phrase,en:mm.mod.enAdv});
   }
   normWork=normWork.slice(0,idx)+' '.repeat(mm.len)+normWork.slice(endIdx);
  }

  // Stage 4: Category-Aware 42,275 Codex Smart Noun Fallback
  const codexSearch=root?.rdMb401Codex?.searchCodexSmart;
  const seenExtra=new Set(extraTags.map(t=>t.toLowerCase()));
  const leftoverWords=normWork.split(/[\s,]+/).map(w=>w.trim()).filter(Boolean);

  for(const rawW of leftoverWords){
   const stem=rawW.replace(KO_END_STRIP_RE,'').trim();
   if(!stem||stem.length<2||KO_STOPWORDS.has(rawW)||KO_STOPWORDS.has(stem))continue;
   if(/^[a-z0-9_-]+$/i.test(stem)){
    const cleanEn=stem.replace(/_/g,' ').toLowerCase();
    if(!seenExtra.has(cleanEn)){
     seenExtra.add(cleanEn);
     extraByCat.other.push(cleanEn);
     extraEn.push(cleanEn);
     extraTags.push(cleanEn);
    }
    continue;
   }
   // Check builtin noun lexicon first
   let lexResolved=false;
   for(const [argK,tbl] of Object.entries(BUILTIN_NOUN_LEX)){
    if(tbl[stem]){
     const cleanEn=tbl[stem].replace(/^(?:a|an)\s+/i,'');
     if(!seenExtra.has(cleanEn)){
      seenExtra.add(cleanEn);
      const bucket=argK==='clothing'||argK==='footwear'||argK==='eyewear'?'clothing':argK==='prop'?'equipment':argK==='setting'?'scenery':'appearance';
      extraByCat[bucket].push(tbl[stem]);
      extraEn.push(cleanEn);
      extraTags.push(cleanEn);
     }
     lexResolved=true;
     break;
    }
   }
   if(lexResolved)continue;

   let resolved=false;
   if(typeof codexSearch==='function'){
    try{
     const rawRes=codexSearch(stem,{limit:6});
     if(!rawRes?.fuzzy){
      const list=Array.isArray(rawRes)?rawRes:(Array.isArray(rawRes?.rows)?rawRes.rows.slice(0,12):[]);
      const top=list.find(h=>isExactCodexLexHit(h,stem));
      const topTag=top&&(Array.isArray(top)?String(top[10]||top[0]||''):String(top.nai||top.tag||(Array.isArray(top.r)?(top.r[10]||top.r[0]||''):'')));
      const topCat=top&&(Array.isArray(top)?String(top[2]||''):String(top.cat||(Array.isArray(top.r)?(top.r[2]||''):'')));
      const cleanTag=String(topTag||'').replace(/_/g,' ').trim().toLowerCase();
      if(cleanTag&&!seenExtra.has(cleanTag)){
       seenExtra.add(cleanTag);
       const bucket=extraByCat[topCat]?topCat:'other';
       extraByCat[bucket].push(cleanTag);
       extraEn.push(cleanTag);
       extraTags.push(cleanTag);
       resolved=true;
      }
     }
    }catch(_){}
   }
   if(!resolved)unmatched.push(rawW);
  }

  return {picked,frameClauses,modAdvs,tailMods,dialogueClause,extraByCat,extraTags,extraEn,unmatched};
 }

 function applyPreVerbAdverbs(clause,advList){
  if(!clause||!advList||!advList.length)return clause;
  const advStr=advList.slice(0,2).map(a=>a.en).join(' and ');
  // Insert adverb right after leading participle ("kneeling..." -> "gently kneeling...")
  if(/^[a-z]+(?:ing|ed)\b/i.test(clause)){
   return advStr+' '+clause;
  }
  return clause+' '+advStr;
 }

 function buildSentenceFromIds(idSet,opts={}){
  const density=opts.density||store.density||'concise';
  const frameClauses=Array.isArray(opts.frameClauses)?opts.frameClauses:[];
  const modAdvs=Array.isArray(opts.modAdvs)?opts.modAdvs:[];
  const tailMods=Array.isArray(opts.tailMods)?opts.tailMods:[];
  const dialogueClause=String(opts.dialogueClause||'');
  const extraByCat=opts.extraByCat||{};
  const extraEn=Array.isArray(opts.extraEn)?opts.extraEn:[];

  const bySlot={};
  for(const m of SLOT_META)bySlot[m.id]=[];
  const koParts=[];
  const recTags=[];
  const seenTag=new Set();
  const charTarget=[],charSource=[],charMutual=[];

  for(const g of SLOT_DEFS){
   for(const it of g.items){
    if(idSet.has(it.id)){
     bySlot[g.id].push(it.en);
     koParts.push(it.ko);
     for(const t of (it.tags||[])){
      if(t&&!seenTag.has(t)){seenTag.add(t);recTags.push(t);}
     }
     if(it.enChar){
      if(it.enChar.t&&!charTarget.includes(it.enChar.t))charTarget.push(it.enChar.t);
      if(it.enChar.s&&!charSource.includes(it.enChar.s))charSource.push(it.enChar.s);
      if(it.enChar.m&&!charMutual.includes(it.enChar.m))charMutual.push(it.enChar.m);
     }
    }
   }
  }

  for(const fc of frameClauses){
   if(bySlot[fc.slot])bySlot[fc.slot].push(fc.en);
   koParts.push(fc.ko);
   for(const t of (fc.tags||[])){
    if(t&&!seenTag.has(t)){seenTag.add(t);recTags.push(t);}
   }
  }
  if(dialogueClause){
   bySlot.dialogue.push(dialogueClause);
   koParts.push('대사 말풍선');
  }
  for(const ma of modAdvs)koParts.push(ma.ko);
  for(const tm of tailMods)koParts.push(tm.ko);
  for(const t of extraEn){if(t&&!seenTag.has(t)){seenTag.add(t);recTags.push(t);}}

  // Route category-aware fallback nouns into natural phrases
  if(Array.isArray(extraByCat.clothing)&&extraByCat.clothing.length){
   bySlot.cloth_state.push('wearing '+extraByCat.clothing.slice(0,3).join(' and '));
  }
  if(Array.isArray(extraByCat.equipment)&&extraByCat.equipment.length){
   bySlot.prop_act.push('with '+extraByCat.equipment.slice(0,2).join(' and '));
  }
  if(Array.isArray(extraByCat.scenery)&&extraByCat.scenery.length&&!bySlot.setting.length){
   bySlot.setting.push('amid '+extraByCat.scenery.slice(0,2).join(' and '));
  }
  if(Array.isArray(extraByCat.appearance)&&extraByCat.appearance.length){
   bySlot.body_fx.push('featuring '+extraByCat.appearance.slice(0,2).join(' and '));
  }
  const plainOther=Array.isArray(extraByCat.other)?extraByCat.other:(
   (!opts.extraByCat&&extraEn.length)?extraEn:[]
  );

  const hasAny=Object.values(bySlot).some(arr=>arr.length>0)||plainOther.length>0;
  if(!hasAny){
   return {en:'',ko:'',tags:[],charMap:{target:'',source:'',mutual:''}};
  }

  const castProf=detectCastProfile();
  const castClause=bySlot.cast[0]||'';
  const pov=bySlot.pov[0]||'';
  let pose=bySlot.pose[0]||'';
  const setting=bySlot.setting[0]||'';
  const light=bySlot.light[0]||'';
  const dlg=bySlot.dialogue[0]||'';
  const inters=bySlot.inter;
  const hands=[...bySlot.hands,...bySlot.legs];
  const exprs=bySlot.expr;
  const cloths=bySlot.cloth_state;
  const bodyFxs=bySlot.body_fx;
  const props=bySlot.prop_act;

  if(modAdvs.length){
   if(pose)pose=applyPreVerbAdverbs(pose,modAdvs);
   else if(inters.length)inters[0]=applyPreVerbAdverbs(inters[0],modAdvs);
   else if(hands.length)hands[0]=applyPreVerbAdverbs(hands[0],modAdvs);
  }

  // Subject assembly without duplicating subjects already embedded in castClause or multi-char pose
  const startsWithNounSubj=/^(?:a |an |two |three |multiple |one )/i.test(pose);
  const tagYuri=seenTag.has('2girls')||seenTag.has('yuri')||/두\s*여자|여자\s*둘|소녀\s*둘|백합/.test(String(opts.koRaw||store.koInput||''));
  const subj=castClause||(tagYuri?'two women':(castProf.subj||'a woman'));
  const coreClauses=[];
  if(pose){
   coreClauses.push(startsWithNounSubj?pose:(subj+' '+pose));
  }else{
   coreClauses.push(subj);
  }

  if(setting)coreClauses.push(setting);
  if(inters.length)coreClauses.push(inters.slice(0,2).join(' and '));
  if(hands.length){
   const hJoin=hands.slice(0,2).join(' and ');
   coreClauses.push(/^(?:with|resting|gripping|pressing|holding|raising|wrapping|curling)/i.test(hJoin)?('while '+hJoin).replace(/^while with /i,'with '):hJoin);
  }
  if(props.length)coreClauses.push(props[0]);

  let s1=coreClauses.join(' ').replace(/\s+/g,' ').trim();
  if(pov){
   if(/^first-person/i.test(pov))s1=s1?(pov+' of '+s1):pov;
   else s1=s1?(s1+', '+pov):pov;
  }

  const charMap={
   target:charTarget.slice(0,2).join(' '),
   source:charSource.slice(0,2).join(' '),
   mutual:charMutual.slice(0,2).join(' ')
  };

  if(density==='concise'){
   const tail=[];
   if(cloths.length)tail.push(cloths.slice(0,2).join(', '));
   if(exprs.length)tail.push(exprs.slice(0,2).join(', '));
   if(bodyFxs.length)tail.push(bodyFxs[0]);
   if(light)tail.push(light);
   if(dlg)tail.push(dlg);
   for(const tm of tailMods)tail.push(tm.en);
   if(plainOther.length)tail.push('featuring '+plainOther.slice(0,3).join(', '));
   if(tail.length)s1=s1?(s1+', '+tail.join(', ')):tail.join(', ');
   const en=s1?s1.charAt(0).toUpperCase()+s1.slice(1)+'.':'';
   return {
    en,
    ko:koParts.join(' · ')+(extraEn.length?(' · +'+extraEn.slice(0,4).join(', ')):''),
    tags:recTags,
    charMap
   };
  }

  // Rich 2-sentence mode
  const s1Parts=[s1];
  if(exprs.length)s1Parts.push(exprs.slice(0,2).join(', '));
  let first=s1Parts.filter(Boolean).join(', ').trim();
  if(first)first=first.charAt(0).toUpperCase()+first.slice(1)+'.';

  const s2Parts=[];
  if(cloths.length)s2Parts.push(cloths.slice(0,2).join(', '));
  if(bodyFxs.length)s2Parts.push(bodyFxs.slice(0,2).join(', '));
  if(hands.length>2)s2Parts.push(hands.slice(2,4).join(' and '));
  if(props.length>1)s2Parts.push(props[1]);
  if(light)s2Parts.push(light);
  if(dlg)s2Parts.push(dlg);
  for(const tm of tailMods)s2Parts.push(tm.en);
  if(plainOther.length)s2Parts.push('with subtle details of '+plainOther.slice(0,4).join(', '));
  let second=s2Parts.filter(Boolean).join(', ').trim();
  if(second)second=second.charAt(0).toUpperCase()+second.slice(1)+'.';

  const en=[first,second].filter(Boolean).join(' ');
  return {
   en,
   ko:koParts.join(' · ')+(extraEn.length?(' · +'+extraEn.slice(0,4).join(', ')):''),
   tags:recTags,
   charMap
  };
 }

 function synthesizeCurrent(){
  const manualSet=getSelectedSet();
  const parsed=parseKoreanText(store.koInput);
  const merged=new Set(manualSet);
  for(const id of parsed.picked)merged.add(id);
  const hasParsedFrames=parsed.frameClauses.length>0||Boolean(parsed.dialogueClause);
  if(!merged.size&&!parsed.extraEn.length&&!hasParsedFrames){
   const liveSet=detectFromLiveState();
   for(const id of liveSet)merged.add(id);
  }
  const built=buildSentenceFromIds(merged,{
   density:store.density,
   frameClauses:parsed.frameClauses,
   modAdvs:parsed.modAdvs,
   tailMods:parsed.tailMods,
   dialogueClause:parsed.dialogueClause,
   extraByCat:parsed.extraByCat,
   extraEn:parsed.extraEn
  });
  return {...built,unmatched:parsed.unmatched,activeIds:merged,extraTags:parsed.extraTags};
 }

 function getActiveClause(){
  if(!store.enabled)return '';
  const custom=String(store.customText||'').trim();
  const out=custom||(synthesizeCurrent().en||'');
  lastInjectedMain=out;
  return out;
 }

 function getCharClauseForSlot(info={}){
  if(!store.enabled||!store.charEnabled)return '';
  const res=synthesizeCurrent();
  const cm=res.charMap;
  if(!cm||(!cm.target&&!cm.source&&!cm.mutual))return '';
  const txt=String(info.text||'');
  if(/\bmutual#/i.test(txt)&&cm.mutual)return cm.mutual;
  if(/\btarget#/i.test(txt)&&cm.target)return cm.target;
  if(/\bsource#/i.test(txt)&&cm.source)return cm.source;
  if(Number(info.total||0)>=2){
   if(cm.mutual)return cm.mutual;
   if(info.isMale&&cm.source)return cm.source;
   if(info.isFemale&&cm.target)return cm.target;
  }
  return '';
 }

 function getCharClause(slotKey){
  if(!store.enabled||!store.charEnabled)return '';
  if(slotKey==='여')return getCharClauseForSlot({total:2,isFemale:true});
  if(/^남\d+$/.test(String(slotKey||'')))return getCharClauseForSlot({total:2,isMale:true});
  return '';
 }

 function importUserJsonlText(rawText){
  const lines=String(rawText||'').split(/\r?\n/);
  const existing=loadUserRecords();
  const byId=new Map();
  for(const item of existing){if(item?.id)byId.set(item.id,item);}
  let added=0,invalid=0;
  for(const line of lines){
   const t=line.trim();
   if(!t||t.startsWith('#')||t.startsWith('//'))continue;
   try{
    const obj=JSON.parse(t);
    if(obj&&typeof obj==='object'&&obj.id){
     byId.set(String(obj.id).trim(),obj);
     added++;
    }else invalid++;
   }catch(_){invalid++;}
  }
  saveUserRecords([...byId.values()]);
  rebuildIndex();
  return {added,invalid,totalUser:byId.size,counts:corpusCounts};
 }

 function clearUserJsonl(){
  saveUserRecords([]);
  rebuildIndex();
  return corpusCounts;
 }

 function syncBadge(){
  const btn=document.getElementById('mb52129-main-prose-chip');
  if(!btn)return;
  const active=Boolean(store.enabled&&getActiveClause());
  btn.classList.toggle('is-active',active);
  btn.setAttribute('aria-pressed',String(active));
  const lbl=btn.querySelector('.mb52129-prose-lbl');
  if(lbl)lbl.textContent=active?'자연어*':'자연어';
  btn.setAttribute('aria-label',active?'V5 자연어 생성기 열기 (적용 중)':'V5 자연어 생성기 열기');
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

 function openModal(anchorEl){
  const dlgFn=typeof mb313Dialog==='function'?mb313Dialog:root?.mb313Dialog;
  if(typeof dlgFn!=='function'){
   root?.rdToast?.('자연어 생성기를 불러오지 못했어요','warn');
   return;
  }
  const ui=dlgFn('V5 오프라인 자연어 스튜디오',anchorEl||document.body);
  if(!ui)return;
  ui.d.classList.add('mb52129-prose-dlg');

  // Top mode bar
  const topBar=mkEl('div','mb52129-prose-top');
  const enBtn=mkBtn('','mb52129-prose-toggle',()=>{
   store.enabled=!store.enabled;
   saveStore();
   syncAll();
   root?.generate?.();
   root?.rdToast?.(store.enabled?'메인 프롬프트에 V5 자연어를 자동 보강해요':'V5 자연어 자동 보강을 껐어요','ok');
  });
  const charBtn=mkBtn('','mb52129-prose-chip',()=>{
   store.charEnabled=!store.charEnabled;
   if(store.charEnabled&&!store.enabled)store.enabled=true;
   saveStore();
   syncAll();
   root?.generate?.();
   root?.rdToast?.(store.charEnabled?'다인 캐릭터 슬롯(She/He is...) 자연어도 함께 보강해요':'캐릭터 슬롯 자연어 보강을 껐어요','ok');
  });
  const denBtn=mkBtn('','mb52129-prose-chip',()=>{
   store.density=store.density==='rich'?'concise':'rich';
   store.customText='';
   saveStore();
   syncAll();
   if(store.enabled)root?.generate?.();
  });
  const syncLiveBtn=mkBtn('현재 태그 불러오기','mb52129-prose-chip',()=>{
   const live=detectFromLiveState();
   store.selected={};
   for(const id of live)store.selected[id]=true;
   store.customText='';
   saveStore();
   renderSlots();
   syncAll();
   if(store.enabled)root?.generate?.();
   root?.rdToast?.(live.size?('현재 선택에서 '+live.size+'개 요소를 불러왔어요'):'감지된 요소가 없어 빈 상태예요','ok');
  });

  const fileInp=mkEl('input','hidden');
  fileInp.type='file';
  fileInp.accept='.jsonl,.ndjson,.json,.txt';
  fileInp.multiple=true;
  fileInp.addEventListener('change',async()=>{
   const files=[...(fileInp.files||[])];
   if(!files.length)return;
   let totalAdded=0,totalBad=0;
   for(const f of files){
    try{
     const txt=await f.text();
     const r=importUserJsonlText(txt);
     totalAdded+=r.added;totalBad+=r.invalid;
    }catch(_){totalBad++;}
   }
   fileInp.value='';
   renderSlots();
   syncAll();
   if(store.enabled)root?.generate?.();
   root?.rdToast?.(`JSONL 사전 ${totalAdded}개 항목 반영 완료`+(totalBad?` (형식 오류 ${totalBad}줄 제외)`:''),'ok');
  });
  const importBtn=mkBtn('.jsonl 사전 추가','mb52129-prose-chip',()=>fileInp.click());
  const clearUserBtn=mkBtn('추가 사전 비우기','mb52129-prose-chip is-ghost',()=>{
   clearUserJsonl();
   renderSlots();
   syncAll();
   if(store.enabled)root?.generate?.();
   root?.rdToast?.('사용자 추가 JSONL 사전을 비웠어요','ok');
  });
  const resetBtn=mkBtn('초기화','mb52129-prose-chip is-ghost',()=>{
   store.selected={};store.koInput='';store.customText='';
   koArea.value='';
   saveStore();
   renderSlots();
   syncAll();
   if(store.enabled)root?.generate?.();
  });
  topBar.append(enBtn,charBtn,denBtn,syncLiveBtn,importBtn,clearUserBtn,resetBtn,fileInp);

  const statsBar=mkEl('p','mb52129-prose-sum');

  // Section 1: Offline Korean Free-Text Input
  const koSec=mkEl('div','mb52129-prose-sec');
  koSec.append(mkEl('label','mb52129-prose-lbl-h','한국어 자유 입력 (100% 오프라인 · 무검열 · 4.2만 도감 문법 결합)'));
  const koArea=mkEl('textarea','mb52129-prose-ta');
  koArea.rows=2;
  koArea.placeholder='예: 방과 후 빈 교실 창가에서 노을 역광 받으며, 비에 흠뻑 젖어 비치는 세라복 차림으로 수줍게 뒤돌아보는 소녀';
  koArea.value=store.koInput||'';
  const unmBox=mkEl('div','mb52129-prose-unmatched');
  koArea.addEventListener('input',()=>{
   store.koInput=koArea.value;
   store.customText='';
   saveStore();
   syncAll();
   if(store.enabled)root?.generate?.();
  });
  koSec.append(koArea,unmBox);

  // Section 2: Output English Preview + Per-Char Preview + Direct Edit
  const outSec=mkEl('div','mb52129-prose-out');
  const outHead=mkEl('div','mb52129-prose-out-head');
  outHead.append(mkEl('span','mb52129-prose-lbl-h','생성된 V5 영문 자연어'));
  const outActs=mkEl('div','mb52129-prose-out-acts');
  const copyBtn=mkBtn('자연어 복사','mb52129-prose-act',async()=>{
   const txt=enArea.value.trim();
   if(!txt){root?.rdToast?.('복사할 자연어 문장이 아직 없어요','warn');return;}
   try{
    if(root?.AndroidBridge?.copyText)root.AndroidBridge.copyText(txt);
    else if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(txt);
    root?.rdToast?.('V5 자연어 문장을 복사했어요','ok');
   }catch(_){root?.rdToast?.('복사에 실패했어요','warn');}
  });
  const addTagsBtn=mkBtn('추천 태그도 담기','mb52129-prose-act',()=>{
   const res=synthesizeCurrent();
   const api=root?.rdMb401Codex;
   if(!res.tags.length||!api?.toggleTabTag){root?.rdToast?.('담을 추천 태그가 없어요','warn');return;}
   let added=0;
   for(const t of res.tags){
    const dst=api.resolveCanonicalTabId?api.resolveCanonicalTabId('all',t):'action';
    if(dst&&dst!=='all'&&dst!=='uc'){
     const cur=api.getTabTags?api.getTabTags(dst):[];
     if(!cur.some(x=>String(x.tag||'').toLowerCase().replace(/_/g,' ')===t.toLowerCase())){
      if(api.toggleTabTag(dst,t,1,false,true))added++;
     }
    }
   }
   if(added){api.saveTabTags?.();root?.generate?.();root?.rdToast?.('추천 태그 '+added+'개를 탭에 함께 담았어요','ok');}
   else root?.rdToast?.('이미 모든 추천 태그가 담겨 있어요','ok');
  });
  outActs.append(addTagsBtn,copyBtn);
  outHead.append(outActs);

  const enArea=mkEl('textarea','mb52129-prose-en');
  enArea.rows=3;
  enArea.placeholder='위 한국어 칸에 적거나 아래 13개 슬롯 칩을 고르면 영문 자연어가 즉시 조립돼요.';
  enArea.addEventListener('input',()=>{
   store.customText=enArea.value;
   saveStore();
   syncBadge();
   if(store.enabled)root?.generate?.();
  });
  const charPreview=mkEl('p','mb52129-prose-sum');
  const koSummary=mkEl('p','mb52129-prose-sum');
  outSec.append(outHead,enArea,charPreview,koSummary);

  // Section 3: Fast Filterable 13-Slot Refiner (DOM-capped so 15,000+ blocks stay <5ms)
  const filterSec=mkEl('div','mb52129-prose-sec');
  const filterInp=mkEl('input','mb52129-prose-filter');
  filterInp.type='search';
  filterInp.placeholder='슬롯 구문 빠른 검색 (예: 후배위, 머리채, 반탈의, 역광, 거울...)';
  filterSec.append(filterInp);

  const slotWrap=mkEl('div','mb52129-prose-slots');
  const chipRefs=new Map();
  const expandedSlots=new Set();
  const DEFAULT_SLOT_CAP=24;

  function renderSlots(){
   slotWrap.replaceChildren();
   chipRefs.clear();
   const q=normalizeKoLookup(filterInp.value);
   const res=synthesizeCurrent();

   for(const g of SLOT_DEFS){
    let list=g.items;
    if(q){
     list=list.filter(it=>{
      if(normalizeKoLookup(it.ko).includes(q)||it.en.toLowerCase().includes(q))return true;
      if(it.syns&&it.syns.some(s=>normalizeKoLookup(s).includes(q)))return true;
      if(it.tags&&it.tags.some(t=>t.includes(q)))return true;
      return false;
     });
     if(!list.length)continue;
    }
    const det=mkEl('details','mb52129-prose-grp');
    if(q||g.defaultOpen||list.some(it=>res.activeIds.has(it.id)))det.open=true;
    const sum=mkEl('summary','mb52129-prose-grp-h',`${g.label} (${list.length})`+(g.multi?' · 복수':' · 택1'));
    const grid=mkEl('div','mb52129-prose-grid');

    const showAll=Boolean(q)||expandedSlots.has(g.id)||list.length<=DEFAULT_SLOT_CAP;
    const visible=showAll?list:[
     ...list.filter(it=>res.activeIds.has(it.id)||it.featured),
     ...list.filter(it=>!res.activeIds.has(it.id)&&!it.featured)
    ].slice(0,DEFAULT_SLOT_CAP);

    for(const it of visible){
     const cb=mkBtn(it.ko,'mb52129-prose-item',()=>{
      const wasOn=Boolean(store.selected[it.id]);
      if(!g.multi){
       for(const sib of g.items)delete store.selected[sib.id];
      }
      if(!wasOn)store.selected[it.id]=true;
      else delete store.selected[it.id];
      store.customText='';
      saveStore();
      syncAll();
      if(store.enabled)root?.generate?.();
     });
     if(res.activeIds.has(it.id)){
      cb.classList.add('active');
      cb.setAttribute('aria-pressed','true');
     }else{
      cb.setAttribute('aria-pressed','false');
     }
     chipRefs.set(it.id,cb);
     grid.append(cb);
    }

    if(!showAll&&list.length>visible.length){
     const moreBtn=mkBtn(`+${list.length-visible.length}개 더보기`,'mb52129-prose-item is-more',()=>{
      expandedSlots.add(g.id);
      renderSlots();
     });
     grid.append(moreBtn);
    }
    det.append(sum,grid);
    slotWrap.append(det);
   }
  }

  filterInp.addEventListener('input',()=>renderSlots());

  function syncAll(){
   const res=synthesizeCurrent();
   enBtn.textContent=store.enabled?'메인 자동 보강: ON':'메인 자동 보강: OFF';
   enBtn.classList.toggle('is-on',store.enabled);
   enBtn.setAttribute('aria-pressed',String(store.enabled));
   charBtn.textContent=store.charEnabled?'캐릭터 슬롯 보강: ON':'캐릭터 슬롯 보강: OFF';
   charBtn.classList.toggle('is-on',store.charEnabled);
   charBtn.setAttribute('aria-pressed',String(store.charEnabled));
   denBtn.textContent=store.density==='rich'?'분량: 풍부 2문장':'분량: 간결 1문장';
   clearUserBtn.hidden=corpusCounts.userRecords===0;
   statsBar.textContent=`오프라인 코퍼스: ${corpusCounts.totalBlocks.toLocaleString()}구문 · ${corpusCounts.totalFrames}문법틀 · ${corpusCounts.totalMods}수식어`+(corpusCounts.userRecords?` (사용자 추가 +${corpusCounts.userRecords})`:'')+' · 4.2만 도감 실시간 결합';

   if(document.activeElement!==enArea){
    enArea.value=store.customText?store.customText:res.en;
   }
   const cm=res.charMap;
   if(cm&&(cm.target||cm.source||cm.mutual)){
    charPreview.hidden=false;
    const parts=[];
    if(cm.target)parts.push('[대상] '+cm.target);
    if(cm.source)parts.push('[주체] '+cm.source);
    if(cm.mutual)parts.push('[상호] '+cm.mutual);
    charPreview.textContent='다인 슬롯 자연어: '+parts.join(' / ');
   }else{
    charPreview.hidden=true;
   }
   koSummary.textContent=res.ko?('인식된 블록: '+res.ko):'한국어로 자유롭게 적거나 아래 13개 슬롯 칩을 눌러보세요.';
   unmBox.replaceChildren();
   if(res.unmatched.length){
    unmBox.hidden=false;
    unmBox.append(mkEl('span','mb52129-unm-lbl','미인식 단어: '));
    for(const u of res.unmatched.slice(0,8)){
     unmBox.append(mkEl('span','mb52129-unm-pill',u));
    }
   }else{
    unmBox.hidden=true;
   }
   for(const [id,el] of chipRefs){
    const on=res.activeIds.has(id);
    el.classList.toggle('active',on);
    el.setAttribute('aria-pressed',String(on));
   }
   syncBadge();
  }

  ui.content.append(topBar,statsBar,koSec,outSec,filterSec,slotWrap);
  renderSlots();
  syncAll();
  ui.show();
  try{
   const p=root?.rdMb401Codex?.loadCodex?.();
   if(p&&typeof p.then==='function')p.then(()=>{if(ui.d?.open){syncAll();if(store.enabled)root?.generate?.();}}).catch(()=>{});
  }catch(_){}
 }

 const api={
  SLOT_DEFS,
  getCorpusCounts:()=>({...corpusCounts}),
  rebuildIndex,
  importUserJsonlText,
  clearUserJsonl,
  parseKoreanText,
  buildSentenceFromIds,
  synthesizeCurrent,
  getActiveClause,
  getCharClause,
  getCharClauseForSlot,
  isEnabled:()=>Boolean(store.enabled),
  isCharEnabled:()=>Boolean(store.enabled&&store.charEnabled),
  openModal,
  syncBadge
 };
 if(root){
  root.MB_PROSE_V5=api;
  root.rdOpenV5ProseModal=openModal;
  root.rdSyncV5ProseBadge=syncBadge;
 }
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:(typeof window!=='undefined'?window:this));
