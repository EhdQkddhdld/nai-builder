/* NAI Builder V5 Natural-Language Studio (OpenRouter DeepSeek Translation + Live Tag Synthesis)
 * Zero innerHTML, zero Math.random, zero core generate() mutation.
 */
(function initMbProseV5(root){
 'use strict';
 const STORE_KEY='rd_v5_prose_studio_v1';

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
   {id:'pose_femdom',ko:'펨돔 우위',en:'straddling him dominantly while pinning his wrists down and gazing down with a confident smirk',tags:['femdom','girl on top'],re:/펨돔|여왕님|우위|올라타서\s*제압/i},
   {id:'pose_standing',ko:'입위(서서)',en:'standing closely braced forward while he holds her waist firmly from behind',tags:['standing sex','standing'],re:/입위|서서\s*뒤|서서\s*하는|서서/i},
   {id:'pose_wall',ko:'벽치기 입위',en:'pressed against the wall with one leg lifted high as he supports her hips closely',tags:['wall sex','against wall'],re:/벽치기|벽에\s*기대|벽에\s*밀착/i},
   {id:'pose_carry',ko:'들박(에키벤)',en:'lifted completely off the floor with her legs wrapped tightly around his waist and arms around his shoulders',tags:['suspended congress','standing carry'],re:/들박|에키벤|안아\s*올린|공중/i},
   {id:'pose_lotus',ko:'대면 좌위(연꽃)',en:'seated face to face in his lap with her legs wrapped around his waist in a tight embrace',tags:['lotus position','sitting sex'],re:/대면\s*좌위|연꽃|좌위|무릎\s*위|앉아서/i},
   {id:'pose_spoon',ko:'측위(스푸닝)',en:'lying closely on their sides with him holding her waist intimately from behind',tags:['spooning','on side'],re:/측위|스푸닝|옆으로\s*누워|나란히\s*누워/i},
   {id:'pose_oral',ko:'오럴(펠라)',en:'kneeling attentively in front of him with her hands resting on his thighs',tags:['fellatio','kneeling fellatio'],re:/펠라치오|펠라|오럴|구강|립서비스/i},
   {id:'pose_deep',ko:'딥스로트',en:'kneeling forward taking him deeply with her cheeks hollowed and eyes glistening',tags:['deepthroat'],re:/딥스로트|딥쓰롯|목구멍/i},
   {id:'pose_cunni',ko:'커닐링구스',en:'reclining back with her thighs parted wide as he kneels closely between her legs',tags:['cunnilingus','spread legs'],re:/커닐링구스|커닐|쿤닐/i},
   {id:'pose_face',ko:'안면기승',en:'straddling over his face while bracing her hands above and looking down with flushed cheeks',tags:['sitting on face','facesitting'],re:/안면\s*기승|얼굴에?\s*앉기/i},
   {id:'pose_69',ko:'69 구도',en:'lying head-to-toe in a mutual oral position with clear limb alignment',tags:['69'],re:/69|식스티나인/i},
   {id:'pose_paizuri',ko:'파이즈리',en:'kneeling and pressing her breasts closely together with both hands while gazing upward',tags:['paizuri'],re:/파이즈리|가슴치기|가슴\s*사이/i},
   {id:'pose_handjob',ko:'수음(핸드잡)',en:'sitting closely beside him guiding him gently with attentive hand placement',tags:['handjob'],re:/수음|핸드잡|손장난/i},
   {id:'pose_footjob',ko:'풋잡',en:'reclining back with her legs extended forward, pressing her bare soles gently together',tags:['footjob'],re:/풋잡|발로/i},
   {id:'pose_anal',ko:'애널',en:'kneeling forward with her hips raised high and back tensely arched',tags:['anal'],re:/애널|항문/i},
   {id:'pose_spitroast',ko:'양면 삽입(스핏로스트)',en:'on hands and knees centered cleanly between two men positioned at her front and back',tags:['spitroast','mmf threesome'],re:/스핏로스트|양면\s*삽입|양쪽\s*동시/i},
   {id:'pose_group',ko:'다인·쓰리섬',en:'positioned cleanly among multiple partners with balanced spacing and clear facial visibility',tags:['group sex','threesome'],re:/쓰리섬|포섬|다인|난교|갱뱅|1:2|1:3/i},
   {id:'pose_yuri',ko:'백합 밀착',en:'two women lying entwined closely together with their legs interlocked and faces inches apart',tags:['yuri','tribadism'],re:/백합|트리바디즘|여자끼리/i},
   {id:'pose_solo',ko:'단독·자위',en:'reclining alone with one knee raised, resting one hand gently over her chest in intimate solitude',tags:['female masturbation','solo'],re:/자위|단독|혼자\s*위로/i},
   {id:'pose_bondage',ko:'결박·시바리',en:'neatly bound across her torso and wrists with intricate rope knots creating soft skindentation',tags:['shibari','bondage','bound'],re:/시바리|결박|본디지|로프|묶인|속박|구속/i},
   {id:'pose_tentacle',ko:'촉수 속박',en:'entwined closely by glossy flexible tentacles coiling smoothly around her wrists, waist, and thighs',tags:['tentacles','tentacle sex'],re:/촉수/i},
   {id:'pose_after',ko:'사후 여운',en:'lying tangled in rumpled sheets catching their breath in warm quiet afterglow',tags:['after sex','afterglow'],re:/사후|여운|끝난\s*뒤/i},
   {id:'pose_pullout',ko:'체외(풀아웃)',en:'pulling back right at climax with trembling thighs and warm flushed skin',tags:['pull out'],re:/체외\s*사정|질외\s*사정|풀아웃|풀링아웃|빼고\s*싸/i}
  ]},
  {id:'hands',label:'손·접촉',multi:true,items:[
   {id:'h_sheets',ko:'시트 꽉 잡기',en:'gripping the tangled bedsheets tightly with both hands',tags:['sheet grab'],re:/시트\s*(?:꽉\s*)?잡|이불\s*(?:꽉\s*)?잡|침대\s*시트\s*움켜/i},
   {id:'h_hairpull',ko:'머리채 잡기',en:'her head tilted slightly back by a firm grip on her hair',tags:['hair pull'],re:/머리채|머리카락\s*잡|머리\s*당기/i},
   {id:'h_wrists',ko:'손목 제압',en:'both wrists pinned firmly above her head',tags:['wrists pinned','arms up'],re:/손목\s*제압|손목\s*잡|양팔\s*제압/i},
   {id:'h_interlock',ko:'손가락 깍지',en:'fingers tightly interlaced together',tags:['interlocked fingers','holding hands'],re:/깍지|손\s*잡고|손잡기/i},
   {id:'h_neck',ko:'목 감싸 안기',en:'arms clinging tightly around his neck and shoulders',tags:['arms around neck'],re:/목\s*감싸|목에\s*팔|어깨\s*감싸/i},
   {id:'h_leglock',ko:'허리 다리 감싸기',en:'legs wrapped tightly around his waist with heels hooked behind',tags:['leg lock','legs wrapped around waist'],re:/레그락|다리\s*감싸|허리\s*감싸/i},
   {id:'h_backarm',ko:'양팔 등 뒤로',en:'both arms pulled back behind her waist',tags:['arms behind back'],re:/등\s*뒤로|뒷짐/i},
   {id:'h_kiss',ko:'깊은 키스',en:'sharing a passionate deep kiss with faces pressed closely together',tags:['french kiss','kiss'],re:/딥키스|키스|입맞춤/i},
   {id:'h_hug',ko:'밀착 포옹',en:'held tightly in a warm close embrace',tags:['close embrace','hug'],re:/백허그|포옹|꼭\s*껴안|안고\s*있/i},
   {id:'h_grope',ko:'가슴 애무',en:'hands gently cupping and squeezing her breasts',tags:["grabbing another's breast",'groping'],re:/가슴\s*만지|가슴\s*애무|가슴\s*주무|애무/i},
   {id:'h_mouth',ko:'입 가리며 참기',en:'pressing one hand lightly against her lips to stifle her voice',tags:['covering own mouth'],re:/입\s*가리|입\s*막|소리\s*참/i},
   {id:'h_arch',ko:'활처럼 휜 등·발끝',en:'back gracefully arched with her toes curling tightly',tags:['arched back','curled toes'],re:/활처럼|허리\s*아치|등\s*휘|발끝\s*오므/i}
  ]},
  {id:'expr',label:'표정·시선',multi:true,items:[
   {id:'e_lookback',ko:'뒤돌아보기',en:'glancing back over her shoulder',tags:['looking back'],re:/뒤돌아보|뒤를\s*돌아|어깨\s*너머/i},
   {id:'e_lookup',ko:'치켜뜬 올려다보기',en:'gazing upward through long eyelashes with direct eye contact',tags:['looking up','upturned eyes'],re:/올려다보|치켜뜬|눈을\s*치켜/i},
   {id:'e_viewer',ko:'정면 시선',en:'looking straight into the viewer eyes',tags:['looking at viewer'],re:/정면\s*시선|카메라\s*보|정면\s*응시|눈\s*마주/i},
   {id:'e_shy',ko:'부끄러운 시선 회피',en:'averting her gaze shyly with a deep blush',tags:['averting eyes','embarrassed','blush'],re:/시선\s*회피|눈\s*피하|부끄러|수줍|당황/i},
   {id:'e_half',ko:'반쯤 감은 나른한 눈',en:'gazing through half-closed languid eyes',tags:['half-closed eyes','bedroom eyes'],re:/반쯤\s*감은|반감은\s*눈|나른한\s*눈|몽롱/i},
   {id:'e_tears',ko:'촉촉한 눈물',en:'with glossy tears welling at the corners of her eyes',tags:['tears','tearing up'],re:/눈물|울먹|촉촉한\s*눈|글썽/i},
   {id:'e_blush',ko:'짙은 홍조',en:'her cheeks and ears flushed with a deep rosy blush',tags:['blush','flushed cheeks'],re:/홍조|발그레|붉어진|달아오른/i},
   {id:'e_bitelip',ko:'입술 깨물기',en:'biting her lower lip tightly while holding back',tags:['biting own lip'],re:/입술\s*깨물|아랫입술/i},
   {id:'e_pant',ko:'거친 숨·벌린 입',en:'lips slightly parted in soft breathy gasps',tags:['open mouth','heavy breathing'],re:/벌린\s*입|입\s*벌리|거친\s*숨|헐떡|숨\s*몰아/i},
   {id:'e_ecstasy',ko:'초점 풀린 절정',en:'eyes slightly unfocused and glazed in overwhelming bliss',tags:['ahegao','torogao','glazed eyes'],re:/아헤가오|토로가오|초점\s*풀린|넋이\s*나간|떡실신|절정/i},
   {id:'e_smug',ko:'도발적 미소',en:'wearing a confident teasing smirk',tags:['smug','teasing smile'],re:/도발|여유로운\s*미소|스머그|씨익|장난스런\s*미소/i},
   {id:'e_soft',ko:'부드러운 미소',en:'wearing a gentle affectionate smile',tags:['soft smile','smile'],re:/부드러운\s*미소|따뜻한\s*미소|미소|웃음/i}
  ]},
  {id:'body',label:'피부·의상',multi:true,items:[
   {id:'b_sweat',ko:'땀방울·윤기 피부',en:'fine beads of sweat glistening along her collarbone and flushed skin',tags:['sweat','glossy skin','wet skin'],re:/땀방울|땀|윤기\s*피부|젖은\s*피부|반짝이는\s*피부/i},
   {id:'b_hairwet',ko:'젖은 머리카락 밀착',en:'strands of damp hair clinging softly to her neck and cheeks',tags:['wet hair'],re:/젖은\s*머리|머리카락\s*달라붙/i},
   {id:'b_steam',ko:'피어오르는 열기·김',en:'soft warm steam rising gently around her skin',tags:['steam','steaming body'],re:/열기|김\s*모락|수증기|증기/i},
   {id:'b_nude',ko:'전라·나체',en:'completely bare skin glowing warmly',tags:['nude','completely nude'],re:/전라|알몸|나체|누드/i},
   {id:'b_half',ko:'반탈의·흐트러진 옷',en:'wearing a disheveled half-undressed outfit with straps slipping off her shoulders',tags:['partially undressed','disheveled','strap slip'],re:/반탈의|반쯤\s*벗|흐트러진\s*옷|어깨\s*흘러내/i},
   {id:'b_skirt',ko:'치마 들추기·팬티 젖힘',en:'with her pleated skirt lifted and underwear pushed neatly aside',tags:['skirt lift','panties aside'],re:/치마\s*들추|치마\s*올|팬티\s*젖힘|팬티\s*내림/i},
   {id:'b_sheer',ko:'젖은 시스루 밀착',en:'damp sheer fabric clinging transparently to her body contours',tags:['see-through','wet clothes','clinging fabric'],re:/시스루|비치는\s*옷|젖은\s*옷|밀착/i},
   {id:'b_uniform',ko:'흐트러진 교복',en:'in a disheveled school uniform with an unbuttoned collar and loose ribbon',tags:['school uniform','unbuttoned'],re:/교복|세라복/i},
   {id:'b_lingerie',ko:'란제리·스타킹',en:'dressed in delicate lace lingerie and thigh-high stockings',tags:['lingerie','thighhighs'],re:/란제리|속옷|스타킹|사이하이|가터/i},
   {id:'b_fluid',ko:'체액·광택 흔적',en:'glistening fluids trailing softly across her warm flushed skin',tags:['cum','pussy juice'],re:/정액|애액|체액|질싸|얼싸/i}
  ]},
  {id:'setting',label:'장소·배경',multi:false,items:[
   {id:'s_bed',ko:'흐트러진 침대·침실',en:'on messy rumpled bedsheets in an intimate bedroom',tags:['on bed','bedroom','messy bedsheets'],re:/침대|침실|매트리스|이불\s*위/i},
   {id:'s_sofa',ko:'소파·쿠션',en:'against plush cushions on a soft living room sofa',tags:['on couch','couch'],re:/소파|쿠션/i},
   {id:'s_bath',ko:'김 서린 욕실·욕조',en:'inside a steamy tiled bathroom with glistening water droplets',tags:['bathroom','bathtub','steam'],re:/욕실|욕조|샤워|화장실/i},
   {id:'s_onsen',ko:'야외 온천',en:'in a steaming outdoor stone hot spring surrounded by mist',tags:['onsen','outdoor onsen'],re:/온천|노천탕/i},
   {id:'s_hotel',ko:'고급 호텔 객실',en:'inside a dim luxury hotel suite with tall glass windows',tags:['hotel room','luxury hotel room'],re:/호텔|모텔|러브호텔/i},
   {id:'s_class',ko:'빈 교실·책상',en:'in a quiet after-school classroom beside wooden desks',tags:['classroom','desk'],re:/교실|책상|학교/i},
   {id:'s_window',ko:'큰 창가',en:'right beside a tall window overlooking the outside view',tags:['window','curtains'],re:/창가|창문|유리창/i},
   {id:'s_curtain',ko:'커튼 뒤 은밀 공간',en:'tucked closely in the shadowed space behind drawn curtains',tags:['curtains'],re:/커튼\s*뒤|탈의실/i},
   {id:'s_floor',ko:'방 바닥·카펫',en:'on a soft carpeted floor',tags:['on floor'],re:/바닥|카펫/i},
   {id:'s_car',ko:'차 안 뒷좌석',en:'in the cramped dim backseat of a parked car',tags:['car interior','backseat'],re:/차\s*안|차량|뒷좌석/i}
  ]},
  {id:'light',label:'조명·분위기',multi:false,items:[
   {id:'l_sunset',ko:'따뜻한 노을·석양',en:'bathed in warm golden sunset light streaming through sheer curtains',tags:['sunset','golden hour'],re:/노을|석양|일몰|황혼/i},
   {id:'l_backlight',ko:'역광 림라이트',en:'outlined by dramatic glowing rim backlighting along her hair and shoulders',tags:['backlighting','rim light'],re:/역광|림라이트|후광/i},
   {id:'l_dim',ko:'어둑하고 은은한 조명',en:'illuminated by dim moody warm interior lighting with soft shadows',tags:['dim lighting','warm interior'],re:/어둑한|어두운\s*조명|은은한\s*조명|무드등/i},
   {id:'l_moon',ko:'밤·창가 달빛',en:'washed in cool silvery moonlight filtering through the window at night',tags:['moonlight','night'],re:/달빛|월광|밤\s*하늘|한밤/i},
   {id:'l_neon',ko:'도시 야경·네온',en:'lit softly by colorful glowing city lights and neon reflections outside',tags:['city lights through window','neon lights'],re:/도시\s*야경|야경|네온/i},
   {id:'l_morning',ko:'아침 햇살',en:'drenched in soft bright morning sunlight with gentle dust motes',tags:['morning','sunlight'],re:/아침\s*햇살|아침|햇살|햇빛/i},
   {id:'l_rain',ko:'비 오는 창가',en:'with soft raindrops trickling down the misty windowpane in cool ambient light',tags:['rain','rainy window'],re:/비\s*오는|빗방울|장마|비내리/i}
  ]}
 ];

 const ALL_ITEMS=new Map();
 for(const g of SLOT_DEFS){for(const it of g.items)ALL_ITEMS.set(it.id,{...it,slot:g.id});}

 const KO_STOPWORDS=new Set(['그녀','여자','남자','캐릭터','서로','조금','살짝','약간','아주','매우','너무','정말','진짜','완전','느낌','분위기','장면','구도','상태','모습','하는','있는','되는','하고','하며','채로','위로','위에서','아래로','속에서','처럼','같이','있게','해줘','그려줘','보이게','그리고','또는']);
 const KO_PARTICLE_RE=/(?:에서|으로|로써|까지|부터|처럼|같이|하면서|하며|하고|이고|에는|에도|에게|한테|을|를|은|는|이|가|의|에|와|과|도|로|채)$/;

  function loadStore(){
   try{
    const raw=JSON.parse(localStorage.getItem(STORE_KEY)||'{}');
    return {
     enabled:raw?.enabled===true,
     density:raw?.density==='rich'?'rich':'concise',
     tone:raw?.tone==='detailed'?'detailed':'natural',
     mode:raw?.mode==='translate'?'translate':'director',
     dirTags:raw?.dirTags!==false,
     dirUc:raw?.dirUc!==false,
     dirCoords:raw?.dirCoords!==false,
     dirEn:raw?.dirEn===true,
     sourceKind:['ai','offline','manual'].includes(raw?.sourceKind)?raw.sourceKind:'',
     koInput:typeof raw?.koInput==='string'?raw.koInput:'',
     dirInput:typeof raw?.dirInput==='string'?raw.dirInput:'',
     customText:typeof raw?.customText==='string'?raw.customText:'',
     koBackText:typeof raw?.koBackText==='string'?raw.koBackText:'',
     chatHistory:Array.isArray(raw?.chatHistory)?raw.chatHistory.filter(x=>x&&typeof x.u==='string').slice(-5).map(x=>({u:x.u.slice(0,220),s:String(x.s||'').slice(0,120)})):[],
     selected:raw?.selected&&typeof raw.selected==='object'?raw.selected:{}
    };
   }catch(_){
    return {enabled:false,density:'concise',tone:'natural',mode:'director',dirTags:true,dirUc:true,dirCoords:true,dirEn:false,sourceKind:'',koInput:'',dirInput:'',customText:'',koBackText:'',chatHistory:[],selected:{}};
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
  const picked=new Set();
  const singleDone=new Set();
  for(const g of SLOT_DEFS){
   for(const it of g.items){
    if(!g.multi&&singleDone.has(g.id))continue;
    const hit=it.tags.some(t=>liveTags.has(t.toLowerCase()));
    if(hit){
     picked.add(it.id);
     if(!g.multi)singleDone.add(g.id);
    }
   }
  }
  return picked;
 }

 function parseKoreanText(text){
  const src=String(text||'').trim();
  const picked=new Set();
  const singleDone=new Set();
  const matchedSpans=[];
  const extraTags=[];
  const extraEn=[];
  const unmatched=[];
  if(!src)return {picked,extraTags,extraEn,unmatched};

  for(const g of SLOT_DEFS){
   for(const it of g.items){
    if(!g.multi&&singleDone.has(g.id))continue;
    const m=src.match(it.re);
    if(m){
     picked.add(it.id);
     if(!g.multi)singleDone.add(g.id);
     matchedSpans.push(m[0]);
    }
   }
  }

  let remainder=src;
  for(const sp of matchedSpans){
   if(sp)remainder=remainder.split(sp).join(' ');
  }
  const chunks=remainder.split(/[,\n/·+]+/).map(s=>s.trim()).filter(Boolean);
  const codexSearch=window.rdMb401Codex?.searchCodexSmart;
  const seenExtra=new Set();
  for(const ch of chunks){
   const words=ch.split(/\s+/).map(w=>w.replace(/[.~!?'"()[\]]+/g,'').trim()).filter(Boolean);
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
      if(cleanTag&&!seenExtra.has(cleanTag.toLowerCase())){
       seenExtra.add(cleanTag.toLowerCase());
       extraEn.push(cleanTag);
       extraTags.push(cleanTag);
       resolved=true;
      }
     }catch(_){}
    }
    if(!resolved)unmatched.push(rawW);
   }
  }
  return {picked,extraTags,extraEn,unmatched};
 }

 function buildSentenceFromIds(idSet,opts={}){
  const density=opts.density||store.density||'concise';
  const extraEn=Array.isArray(opts.extraEn)?opts.extraEn:[];
  const bySlot={pov:[],pose:[],hands:[],expr:[],body:[],setting:[],light:[]};
  const koParts=[];
  const recTags=[];
  const seenTag=new Set();
  for(const g of SLOT_DEFS){
   for(const it of g.items){
    if(idSet.has(it.id)){
     bySlot[g.id].push(it);
     koParts.push(it.ko);
     for(const t of it.tags){
      if(!seenTag.has(t)){seenTag.add(t);recTags.push(t);}
     }
    }
   }
  }
  for(const t of extraEn){if(!seenTag.has(t)){seenTag.add(t);recTags.push(t);}}

  if(!koParts.length&&!extraEn.length){
   return {en:'',ko:'',tags:[]};
  }

  const pov=bySlot.pov[0]?.en||'';
  const pose=bySlot.pose[0]?.en||'';
  const setting=bySlot.setting[0]?.en||'';
  const light=bySlot.light[0]?.en||'';
  const hands=bySlot.hands.map(x=>x.en);
  const exprs=bySlot.expr.map(x=>x.en);
  const bodies=bySlot.body.map(x=>x.en);

  // Determine subject cleanly without repeating "a woman"
  const isYuri=bySlot.pose[0]?.id==='pose_yuri';
  const subj=isYuri?'':'a woman ';
  const coreClauses=[];
  if(pose)coreClauses.push(isYuri?pose:(subj+pose));
  else if(hands.length||exprs.length||bodies.length||setting)coreClauses.push('a woman');

  if(setting)coreClauses.push(setting);
  if(hands.length)coreClauses.push('while '+hands.slice(0,2).join(' and '));

  let s1=coreClauses.join(' ').replace(/\s+/g,' ').trim();
  if(pov){
   s1=s1?(pov+' of '+s1):pov;
  }
  if(density==='concise'){
   const tail=[];
   if(exprs.length)tail.push(exprs.slice(0,2).join(', '));
   if(bodies.length)tail.push(bodies[0]);
   if(light)tail.push(light);
   if(extraEn.length)tail.push('featuring '+extraEn.slice(0,4).join(', '));
   if(tail.length)s1=s1?(s1+', '+tail.join(', ')):tail.join(', ');
   const en=s1?s1.charAt(0).toUpperCase()+s1.slice(1)+'.':'';
   return {en,ko:koParts.join(' · ')+(extraEn.length?(' · +'+extraEn.slice(0,4).join(', ')):''),tags:recTags};
  }

  // Rich 2-sentence mode
  const s1Parts=[s1];
  if(exprs.length)s1Parts.push(exprs.slice(0,2).join(', '));
  let first=s1Parts.filter(Boolean).join(', ').trim();
  if(first)first=first.charAt(0).toUpperCase()+first.slice(1)+'.';

  const s2Parts=[];
  if(bodies.length)s2Parts.push(bodies.slice(0,2).join(', '));
  if(hands.length>2)s2Parts.push(hands.slice(2,4).join(' and '));
  if(light)s2Parts.push(light);
  if(extraEn.length)s2Parts.push('with subtle details of '+extraEn.slice(0,4).join(', '));
  let second=s2Parts.filter(Boolean).join(', ').trim();
  if(second)second=second.charAt(0).toUpperCase()+second.slice(1)+'.';

  const en=[first,second].filter(Boolean).join(' ');
  return {en,ko:koParts.join(' · ')+(extraEn.length?(' · +'+extraEn.slice(0,4).join(', ')):''),tags:recTags};
 }

 function synthesizeCurrent(){
  const liveSet=detectFromLiveState();
  const parsed=parseKoreanText(store.koInput);
  // Mode A: Always start with current Studio live tags, then layer Korean free-text on top
  // (single-select slots explicitly typed in Korean override live tags for that slot)
  const singleSlotMap=new Map();
  for(const g of SLOT_DEFS){
   if(!g.multi){
    for(const it of g.items)singleSlotMap.set(it.id,g.id);
   }
  }
  const koOverrideSlots=new Set();
  for(const id of parsed.picked){
   const s=singleSlotMap.get(id);
   if(s)koOverrideSlots.add(s);
  }
  const merged=new Set();
  for(const id of liveSet){
   const s=singleSlotMap.get(id);
   if(!s||!koOverrideSlots.has(s))merged.add(id);
  }
  for(const id of parsed.picked)merged.add(id);
  const built=buildSentenceFromIds(merged,{density:store.density||'rich',extraEn:parsed.extraEn});
  const liveItems=[];
  for(const g of SLOT_DEFS){
   for(const it of g.items){
    if(liveSet.has(it.id))liveItems.push(it.ko);
   }
  }
  return {...built,unmatched:parsed.unmatched,activeIds:merged,liveIds:liveSet,liveItems,extraTags:parsed.extraTags};
 }

 function getActiveClause(){
  if(!store.enabled)return '';
  const custom=String(store.customText||'').trim();
  if(custom)return custom;
  return synthesizeCurrent().en||'';
 }

 function mkProseIconSvg(sz){
  const ns='http://www.w3.org/2000/svg';
  const s=document.createElementNS(ns,'svg');
  s.setAttribute('viewBox','0 0 24 24');
  s.setAttribute('width',String(sz||18));
  s.setAttribute('height',String(sz||18));
  s.setAttribute('fill','none');
  s.setAttribute('stroke','currentColor');
  s.setAttribute('stroke-width','1.6');
  s.setAttribute('stroke-linecap','round');
  s.setAttribute('stroke-linejoin','round');
  s.setAttribute('aria-hidden','true');
  s.setAttribute('class','mb52129-prose-svg');
  const p1=document.createElementNS(ns,'path');
  p1.setAttribute('d','M4 7h10M4 12h7M4 17h6');
  const p2=document.createElementNS(ns,'path');
  p2.setAttribute('d','M17.5 9.5l1.1 3.1 3.1 1.1-3.1 1.1-1.1 3.1-1.1-3.1-3.1-1.1 3.1-1.1 1.1-3.1z');
  s.append(p1,p2);
  return s;
 }

 function mkDirectorIconSvg(sz){
  const ns='http://www.w3.org/2000/svg';
  const s=document.createElementNS(ns,'svg');
  s.setAttribute('viewBox','0 0 24 24');
  s.setAttribute('width',String(sz||16));
  s.setAttribute('height',String(sz||16));
  s.setAttribute('fill','none');
  s.setAttribute('stroke','currentColor');
  s.setAttribute('stroke-width','1.7');
  s.setAttribute('stroke-linecap','round');
  s.setAttribute('stroke-linejoin','round');
  s.setAttribute('aria-hidden','true');
  s.setAttribute('class','mb52129-dir-svg');
  const p1=document.createElementNS(ns,'path');
  p1.setAttribute('d','M12 3l2.2 6.3L20.5 11.5l-6.3 2.2L12 20l-2.2-6.3L3.5 11.5l6.3-2.2L12 3z');
  const p2=document.createElementNS(ns,'path');
  p2.setAttribute('d','M19 3.5v3M17.5 5h3');
  s.append(p1,p2);
  return s;
 }

 function syncDirectorBadge(){
  const btn=document.getElementById('mb52129-main-director-chip');
  if(!btn)return;
  const hasChat=Array.isArray(store.chatHistory)&&store.chatHistory.length>0;
  const active=Boolean(hasChat);
  btn.classList.toggle('is-active',active);
  btn.setAttribute('aria-pressed',String(active));
  if(!btn.querySelector('.mb52129-dir-svg')){
   const dot=document.createElement('span');
   dot.className='mb52129-prose-dot';
   dot.setAttribute('aria-hidden','true');
   btn.replaceChildren(mkDirectorIconSvg(16),dot);
  }
  const tip=hasChat?'AI 디렉터 (대화 '+store.chatHistory.length+'턴 진행 중)':'AI 디렉터 열기 (태그·UC·좌표 자동 구성)';
  btn.title=tip;
  btn.setAttribute('aria-label',tip);
 }

 function syncBadge(){
  const btn=document.getElementById('mb52129-main-prose-chip');
  if(btn){
   const active=Boolean(store.enabled&&getActiveClause());
   btn.classList.toggle('is-active',active);
   btn.setAttribute('aria-pressed',String(active));
   if(!btn.querySelector('.mb52129-prose-svg')){
    const dot=document.createElement('span');
    dot.className='mb52129-prose-dot';
    dot.setAttribute('aria-hidden','true');
    btn.replaceChildren(mkProseIconSvg(16),dot);
   }
   const tip=active?'V5 자연어 번역 (메인 반영 중)':'V5 자연어 번역 열기';
   btn.title=tip;
   btn.setAttribute('aria-label',tip);
  }
  syncDirectorBadge();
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
  if(/deepseek-v4\.1-flash-1214/i.test(m))return 'DeepSeek V4.1';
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

 function getStudioContextTags(){
  try{
   const outBoxes=[...document.querySelectorAll('#output-blocks .output-box')];
   const mainBox=outBoxes.find(b=>!/^\[Character\s+\d/i.test(b.querySelector('.output-title')?.textContent||'')&&!/UC|부정|Undesired/i.test(b.querySelector('.output-title')?.textContent||''))||outBoxes[0];
   const raw=String(mainBox?.querySelector('.output-text,textarea,pre')?.value??mainBox?.querySelector('.output-text,textarea,pre')?.textContent??'').trim();
   if(!raw)return '';
   const cur=getActiveClause();
   const cleaned=cur?raw.split(cur).join('').replace(/,\s*,+/g,', ').replace(/^,\s*|,\s*$/g,'').trim():raw;
   return cleaned.slice(0,420);
  }catch(_){return '';}
 }

 function estTokens(txt){
  const s=String(txt||'').trim();
  if(!s)return 0;
  try{if(typeof window!=='undefined'&&typeof window.estimateT5Tokens==='function')return window.estimateT5Tokens(s);}catch(_){}
  return Math.ceil(s.split(/[\s_,]+/).filter(Boolean).length*1.35);
 }

 async function translateWithAi(koText,opts){
  const cfg=getAiCfg();
  if(!cfg)throw new Error('AI 연결이 설정되지 않았어요. 설정에서 OpenRouter 키를 입력해 주세요.');
  const text=String(koText||'').trim();
  const ctx=getStudioContextTags();
  if(!text&&!ctx)throw new Error('번역할 한글 설명을 입력하거나 스튜디오에 태그를 먼저 담아 주세요.');
  const detailed=(opts?.tone==='detailed');
  const sys=[
   'You are an expert NovelAI Diffusion V4.5 / V5 natural-language scene prompt writer.',
   'Translate and adapt the user Korean scene request into vivid, natural English prose that NovelAI understands best.',
   'Focus strictly on visual details: pose, action, spatial relation, gaze, expression, clothing interaction, lighting, and atmosphere.',
   detailed
    ?'Write 2 to 4 concise, richly descriptive English sentences.'
    :'Write 1 to 2 tight, natural English sentences.',
   'Do NOT output quality/meta tags (masterpiece, best quality, 1girl, etc.), hashtags, markdown, numbering, quotes, or explanations.',
   'Avoid repeating tags already present in the studio context unless needed to describe the action clearly.',
   'Faithfully convey mature or artistic creative nuance without lecturing or adding commentary.',
   'Return EXACTLY two lines in this format (no extra text, quotes, or markdown):\nEN: <final English prose>\nKO: <natural Korean back-translation of the exact English prose above>'
  ].join(' ');
  const userMsg=(text?('Korean scene request:\n'+text):'Synthesize a natural-language scene sentence from the studio tags below.')
   +(ctx?('\n\nCurrent studio tags (context, avoid redundant listing):\n'+ctx):'');

  const abort=new AbortController();
  const sig=opts?.signal;
  const onAbort=()=>abort.abort();
  if(sig?.aborted)onAbort();else sig?.addEventListener('abort',onAbort,{once:true});
  let timedOut=false;
  const timer=setTimeout(()=>{timedOut=true;abort.abort();},28000);
  try{
   const headers={'Content-Type':'application/json'};
   if(cfg.key)headers.Authorization='Bearer '+cfg.key;
   const isOR=/openrouter\.ai/i.test(cfg.endpoint);
   const postOnce=async(extra)=>{
    const bodyObj={
     model:cfg.model,
     stream:false,
     temperature:detailed?0.45:0.3,
     max_tokens:extra.max_tokens||(detailed?2048:1600),
     messages:[
      {role:'system',content:sys},
      {role:'user',content:userMsg}
     ]
    };
    if(extra.reasoning)bodyObj.reasoning=extra.reasoning;
    try{
     return await fetch(cfg.endpoint,{
      method:'POST',
      headers,
      signal:abort.signal,
      credentials:'omit',
      redirect:'error',
      cache:'no-store',
      referrerPolicy:'no-referrer',
      body:JSON.stringify(bodyObj)
     });
    }catch(_){
     if(timedOut)throw new Error('AI 응답 시간 초과 (28초). 다시 시도하거나 다른 모델을 선택해 주세요.');
     if(sig?.aborted)throw new Error('번역을 취소했어요.');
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
   let res=await postOnce(isOR?{max_tokens:2048,reasoning:{enabled:false}}:{max_tokens:detailed?1600:1200});
   let detail='';
   if(!res.ok){
    detail=await readErrDetail(res);
    if(isOR&&res.status===400&&/reasoning|mandatory|effort|unsupported/i.test(detail)){
     res=await postOnce({max_tokens:4096,reasoning:{effort:'low'}});
     detail=res.ok?'':await readErrDetail(res);
    }
   }
    if(!res.ok){
     if(res.status===401||res.status===403)throw new Error('API 키 인증 실패 ('+res.status+'). 설정에서 OpenRouter 키를 확인해 주세요.');
     if(res.status===402)throw new Error('OpenRouter 크레딧 잔액이 부족해요 (402). OpenRouter에서 크레딧을 충전하거나 잔액을 확인해 주세요.');
     if(res.status===429)throw new Error('요청 한도를 초과했거나 트래픽이 몰렸어요 (429). 잠시 후 다시 시도하거나 다른 DeepSeek 모델로 바꿔보세요.');
     throw new Error('AI 서버 오류 ('+res.status+')'+(detail?': '+detail:''));
    }
    let data=await res.json();
    let choice=data?.choices?.[0];
    let rawContent=choice?.message?.content;
    if((typeof rawContent!=='string'||!rawContent.trim())&&isOR&&Boolean(choice?.message?.reasoning||choice?.message?.reasoning_content)){
     const retryRes=await postOnce({max_tokens:4096,reasoning:{effort:'low'}});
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
     throw new Error('AI가 빈 응답을 보냈어요'+(reason?' ('+reason+')':'')+'. 다른 모델로 시도해 보세요.');
    }
   const cleaned=rawContent
    .replace(/<think>[\s\S]*?<\/think>/gi,'')
    .replace(/^```(?:text|english|markdown|json)?\s*|\s*```$/gi,'')
    .trim();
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
  }finally{
   clearTimeout(timer);
   sig?.removeEventListener('abort',onAbort);
  }
 }

 function normalizeDirectorPlan(raw,studioState,opts){
  const codex=window.rdMb401Codex;
  const resolveTag=(t,hint)=>{
   if(codex?.resolveDirectorTag)return codex.resolveDirectorTag(t,hint);
   const c=String(t||'').replace(/^(?:source|target|mutual)#/i,'').trim().toLowerCase();
   return {valid:/^[a-z\d][a-z\d _'().-]{0,75}$/i.test(c),tag:c,ko:'',tab:hint||'action',tabLabel:'',known:false,isUncensored:c==='uncensored'};
  };
  const existingMain=new Set((studioState?.mainTags||[]).map(x=>String(x.tag||'').toLowerCase().replace(/_/g,' ').trim()));
  const existingUc=new Set((studioState?.ucCommon||[]).map(x=>String(x||'').toLowerCase().replace(/_/g,' ').trim()));
  const charCount=Array.isArray(studioState?.chars)?studioState.chars.length:1;

  const en=String(raw?.en||'').replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
  const ko=String(raw?.ko||'').replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
  const summary=String(raw?.summary||'').trim().slice(0,60);

  const addMainTags=[];
  const seenAdd=new Set();
  const hasResolver=Boolean(codex?.resolveDirectorTag);
  const allowEnvLight=opts?.allowEnvLight!==false;
  const allowCandle=opts?.allowCandle===true;
  if(opts?.wantTags!==false){
   for(const item of (Array.isArray(raw?.addMainTags)?raw.addMainTags:[]).slice(0,12)){
    const rawT=typeof item==='string'?item:item?.tag;
    const hint=typeof item==='object'&&item?item.tab:'action';
    const r=resolveTag(rawT,hint);
    if(!r.valid||r.isUncensored)continue;
    if(hasResolver&&!r.known)continue;
    const nk=r.tag.toLowerCase().replace(/_/g,' ').trim();
    if(!allowCandle&&(nk==='candlelight'||nk==='warm lighting'))continue;
    if(!allowEnvLight&&(r.tab==='light'||r.tab==='env'))continue;
    if(seenAdd.has(nk)||existingMain.has(nk))continue;
    seenAdd.add(nk);
    addMainTags.push({tag:r.tag,ko:r.ko||(typeof item==='object'&&typeof item?.ko==='string'?item.ko.trim().slice(0,20):''),tab:r.tab,tabLabel:r.tabLabel,known:r.known,on:true});
    if(addMainTags.length>=6)break;
   }
  }
  const removeMainTags=[];
  const seenRm=new Set();
  if(opts?.wantTags!==false){
   for(const rawT of (Array.isArray(raw?.removeMainTags)?raw.removeMainTags:[]).slice(0,10)){
    const nk=String(rawT||'').replace(/^(?:source|target|mutual)#/i,'').toLowerCase().replace(/_/g,' ').trim();
    if(!nk||seenRm.has(nk)||!existingMain.has(nk))continue;
    seenRm.add(nk);
    const hit=(studioState?.mainTags||[]).find(x=>String(x.tag||'').toLowerCase().replace(/_/g,' ').trim()===nk);
    removeMainTags.push({tag:hit?.tag||nk,ko:hit?.ko||'',tabLabel:hit?.tabLabel||'',on:true});
   }
  }

  const ucAdd=[];
  const seenUcAdd=new Set();
  if(opts?.wantUc!==false){
   for(const rawT of (Array.isArray(raw?.ucAdd)?raw.ucAdd:[]).slice(0,10)){
    const r=resolveTag(rawT,'uc');
    if(!r.valid||r.isUncensored)continue;
    const nk=r.tag.toLowerCase().replace(/_/g,' ').trim();
    if(seenUcAdd.has(nk)||existingUc.has(nk))continue;
    seenUcAdd.add(nk);
    ucAdd.push({tag:r.tag,ko:r.ko,on:true});
   }
  }
  const ucRemove=[];
  const seenUcRm=new Set();
  if(opts?.wantUc!==false){
   for(const rawT of (Array.isArray(raw?.ucRemove)?raw.ucRemove:[]).slice(0,8)){
    const nk=String(rawT||'').toLowerCase().replace(/_/g,' ').trim();
    if(!nk||seenUcRm.has(nk)||!existingUc.has(nk))continue;
    seenUcRm.add(nk);
    ucRemove.push({tag:nk,on:true});
   }
  }

  const charPatches=[];
  const coords=[];
  for(const cp of (Array.isArray(raw?.chars)?raw.chars:[]).slice(0,6)){
   const slot=parseInt(cp?.slot,10);
   if(!Number.isInteger(slot)||slot<1||slot>Math.max(1,charCount))continue;
   const chInfo=studioState?.chars?.[slot-1]||null;
   const cellM=typeof cp?.cell==='string'?cp.cell.trim().toUpperCase().match(/^([A-E])([1-5])$/):null;
   if(opts?.wantCoords!==false&&cellM&&charCount>=2){
    coords.push({slot,cell:cellM[1]+cellM[2],label:chInfo?.label||('캐릭'+slot),on:true});
   }
   const addTags=[];
   const removeTags=[];
   const addUc=[];
   const removeUc=[];
   if(opts?.wantCoords!==false||opts?.wantTags!==false){
    const seenCT=new Set();
    for(const item of (Array.isArray(cp?.addTags)?cp.addTags:[]).slice(0,8)){
     const rawT=typeof item==='string'?item:item?.tag;
     const role=['source','target','mutual'].includes(item?.role)?item.role:'';
     const r=resolveTag(rawT,item?.tab||'action');
     if(!r.valid||r.isUncensored)continue;
     if(hasResolver&&!r.known)continue;
     const nk=r.tag.toLowerCase().replace(/_/g,' ').trim();
     if(!allowCandle&&(nk==='candlelight'||nk==='warm lighting'))continue;
     if(!allowEnvLight&&(r.tab==='light'||r.tab==='env'))continue;
     const key=role+'#'+nk;
     if(seenCT.has(key))continue;
     seenCT.add(key);
     addTags.push({tag:r.tag,ko:r.ko,role,tab:r.tab,tabLabel:r.tabLabel,on:true});
    }
    for(const rawT of (Array.isArray(cp?.removeTags)?cp.removeTags:[]).slice(0,8)){
     const c=String(rawT||'').replace(/^(?:source|target|mutual)#/i,'').trim().toLowerCase();
     if(c)removeTags.push({tag:c,on:true});
    }
   }
   if(opts?.wantUc!==false){
    const seenCU=new Set();
    const curSlotUc=new Set((chInfo?.ucTags||[]).map(x=>String(x||'').toLowerCase().replace(/_/g,' ').trim()));
    for(const rawT of (Array.isArray(cp?.ucAdd)?cp.ucAdd:[]).slice(0,8)){
     const r=resolveTag(rawT,'uc');
     if(!r.valid||r.isUncensored)continue;
     const nk=r.tag.toLowerCase().replace(/_/g,' ').trim();
     if(seenCU.has(nk)||curSlotUc.has(nk))continue;
     seenCU.add(nk);
     addUc.push({tag:r.tag,ko:r.ko,on:true});
    }
    for(const rawT of (Array.isArray(cp?.ucRemove)?cp.ucRemove:[]).slice(0,6)){
     const nk=String(rawT||'').toLowerCase().replace(/_/g,' ').trim();
     if(nk&&curSlotUc.has(nk))removeUc.push({tag:nk,on:true});
    }
   }
   if(addTags.length||removeTags.length||addUc.length||removeUc.length){
    charPatches.push({slot,label:chInfo?.label||('캐릭'+slot),addTags,removeTags,addUc,removeUc});
   }
  }
  return {summary,en,ko,addMainTags,removeMainTags,ucAdd,ucRemove,charPatches,coords};
 }

 async function runDirectorWithAi(koText,opts){
  const cfg=getAiCfg();
  if(!cfg)throw new Error('AI 연결이 설정되지 않았어요. 설정에서 OpenRouter 키를 입력해 주세요.');
  const text=String(koText||'').trim();
  const preset=String(opts?.preset||'');
  const studio=window.rdMb401Codex?.getStudioDirectorState?.()||{mainTags:[],ucCommon:[],chars:[],coords:[],style:{name:'',dotMode:false}};
  const hasStudioBase=Boolean(studio.mainTags.length||studio.chars.some(c=>c.baseTags.length||c.targetTags.length)||String(store.customText||'').trim());
  if(!preset&&!text)throw new Error('수정할 내용을 한 줄 입력해 주세요. (또는 위 원클릭 점검 버튼을 사용해 주세요)');
  if(preset&&!text&&!hasStudioBase)throw new Error('먼저 12탭에서 태그나 캐릭터를 담아 주세요.');
  const detailed=(opts?.tone==='detailed');
  const wantEn=preset?false:(opts?.wantEn===true);
  const skipEn=!wantEn;
  const wantTags=preset==='uc'||preset==='coords'?false:(opts?.wantTags!==false);
  const wantUc=preset==='coords'?false:(preset==='uc'?true:(opts?.wantUc!==false));
  const wantCoords=preset==='uc'?false:(preset==='coords'?true:(opts?.wantCoords!==false));
  const multiChar=studio.chars.length>=2;
  if(preset==='coords'&&!multiChar){
   throw new Error('좌표·역할 정리는 2명 이상 캐릭터 슬롯이 있을 때 사용할 수 있어요.');
  }
  const allowEnvLight=/조명|빛|노을|촛불|어두|밝|역광|네온|달빛|햇빛|형광|그림자|배경|장소|실내|야외|침실|거실|교실|거리|하늘|비\s*오|빗물|눈\s*오|눈밭|안개|light|candle|sunset|bg|background|night|dark|bright|room|outdoor|indoor/i.test(text);
  const allowCandle=/촛불|양초|candle/i.test(text);

  const presetGoal=preset==='uc'
   ?'PRESET MODE [UC ONLY]: Do NOT output "en"/"ko", addMainTags, removeMainTags, or coords. Focus EXCLUSIVELY on counter-syncing common ucAdd/ucRemove and per-character anti-bleed chars[].ucAdd/ucRemove based on the current studio tags and character traits.'
   :(preset==='coords'
    ?'PRESET MODE [COORDS & ROLES ONLY]: Do NOT output "en"/"ko", addMainTags, removeMainTags, or UC. Focus EXCLUSIVELY on assigning optimal 5x5 grid cell codes ("A1"-"E5"), gaze tags, and interaction roles ("source"|"target"|"mutual") for all '+studio.chars.length+' active character slots.'
    :'SURGICAL EDIT MODE (90% LOCK): The user already assembled their prompt and checked the generated image. LOCK 90% of the existing prompt. Modify ONLY the specific element(s) explicitly requested by the user. NEVER invent or touch unrequested lighting (NO candlelight/warm lighting), background, clothing, or style.');

  const sys=[
   'You are a precision NovelAI Diffusion V5 surgical prompt editor.',
   presetGoal,
   'Return ONLY a single valid JSON object (no markdown fences, no commentary) with keys:',
   '{"summary":"concise Korean summary of surgical change (<=36 chars)","en":"updated V5 English prose ONLY if requested, else empty string","ko":"natural Korean back-translation of en (or empty string)","addMainTags":["english danbooru/NAI tag"],"removeMainTags":["existing tag to remove ONLY if user asked to replace/remove"],"ucAdd":["common undesired-content tag"],"ucRemove":["existing common UC tag to remove if conflicting"],"chars":[{"slot":1,"cell":"B3","addTags":[{"tag":"english tag","role":"source|target|mutual|null"}],"removeTags":[],"ucAdd":["per-character anti-bleed UC tag"],"ucRemove":[]}]}.',
   skipEn?'Keep "en" and "ko" as empty strings "".':(detailed?'Update "en" minimally (2-3 sentences) preserving untouched parts of currentProse.':'Update "en" minimally (1-2 tight sentences) preserving untouched parts of currentProse.'),
   'Strict rules:',
   '1) NEVER include meta/quality/count tags (masterpiece, best quality, 1girl, 2girls, score_9, etc.).',
   '2) NEVER put "uncensored" in ucAdd or chars[].ucAdd. NEVER modify art style or base character identity tags.',
   '3) Preserve all untouched existing tags. Put replaced/unwanted tags in removeMainTags/removeTags ONLY when the user explicitly asks to change or remove them.',
   wantTags?(allowEnvLight?'4) Suggest 1-5 precise real Danbooru/NAI tags for addMainTags matching ONLY what the user asked to change (avoid repetitive candlelight/warm lighting clichés unless requested).':'4) Suggest 1-5 precise real Danbooru/NAI tags for addMainTags matching ONLY what the user asked to change. STRICTLY DO NOT add any lighting (candlelight, warm lighting, etc.) or background tags.'):'4) Keep addMainTags and removeMainTags as empty arrays [].',
   wantUc?'5) Counter-sync UC surgically: add common ucAdd to fix requested artifacts/conflicts (e.g. hand issues -> extra fingers, malformed hands; unwanted leaks -> specific blocker). Respect dotMode if true. For 2+ characters, add opposite hair/eye/outfit traits to chars[].ucAdd to stop color/outfit bleeding.':'5) Keep ucAdd, ucRemove, and chars[].ucAdd/ucRemove empty.',
   (wantCoords&&multiChar)?'6) For 2+ characters, assign/adjust 5x5 grid cell codes ("A1"-"E5"), gaze tags, and interaction roles ("source"|"target"|"mutual") when relevant.':'6) If only 1 character or coords disabled, keep cell null and only include chars[] entries when per-char tags/UC are needed.',
   '7) Faithfully handle mature/artistic creative requests without lecturing or refusal.'
  ].join(' ');

  const slimState={
   currentProse:String(store.customText||'').slice(0,320),
   style:studio.style,
   mainTags:studio.mainTags.slice(0,36).map(x=>x.tag),
   ucCommon:studio.ucCommon.slice(0,22),
   coords:studio.coords.map(c=>({slot:c.slot,cell:c.cell})),
   chars:studio.chars.map(c=>({
    slot:c.slot,
    role:c.role,
    label:c.label,
    base:c.baseTags.slice(0,12),
    tags:c.targetTags.slice(0,12).map(t=>t.role?(t.role+'#'+t.tag):t.tag),
    uc:c.ucTags.slice(0,10)
   }))
  };
  const hist=Array.isArray(opts?.chatHistory)?opts.chatHistory.slice(-4):[];
  const defaultReq=preset==='uc'
   ?'현재 스튜디오의 베이스 프롬프트와 캐릭터 설정에 맞춰 공통 UC와 다인 블리딩 방지용 개별 UC만 보강해 줘.'
   :'현재 스튜디오에 담긴 캐릭터와 포즈·상호작용을 보고 5x5 좌표 배치와 시선·상호작용 역할(source/target/mutual)만 정리해 줘.';
  const userMsg=[
   'Current Studio State JSON (90% LOCKED unless user requests change):',
   JSON.stringify(slimState),
   hist.length?('\nRecent edit turns:\n'+hist.map((h,i)=>`${i+1}. User: ${h.u} -> Applied: ${h.s}`).join('\n')):'',
   '\nUser Surgical Edit Request:\n'+(text||defaultReq)
  ].filter(Boolean).join('\n');

  const abort=new AbortController();
  const sig=opts?.signal;
  const onAbort=()=>abort.abort();
  if(sig?.aborted)onAbort();else sig?.addEventListener('abort',onAbort,{once:true});
  let timedOut=false;
  const timer=setTimeout(()=>{timedOut=true;abort.abort();},30000);
  try{
   const headers={'Content-Type':'application/json'};
   if(cfg.key)headers.Authorization='Bearer '+cfg.key;
   const isOR=/openrouter\.ai/i.test(cfg.endpoint);
   const postOnce=async(extra)=>{
    const bodyObj={
     model:cfg.model,
     stream:false,
     temperature:0.25,
     max_tokens:extra.max_tokens||2000,
     messages:[{role:'system',content:sys},{role:'user',content:userMsg}]
    };
    if(extra.reasoning)bodyObj.reasoning=extra.reasoning;
    try{
     return await fetch(cfg.endpoint,{
      method:'POST',headers,signal:abort.signal,credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',body:JSON.stringify(bodyObj)
     });
    }catch(_){
     if(timedOut)throw new Error('AI 응답 시간 초과 (30초). 다시 시도하거나 다른 DeepSeek 모델을 선택해 주세요.');
     if(sig?.aborted)throw new Error('요청을 취소했어요.');
     throw new Error('AI 서버에 연결하지 못했어요. 네트워크 또는 엔드포인트 주소를 확인해 주세요.');
    }
   };
   const readErrDetail=async(r)=>{
    let d='';
    try{const t=await r.text();try{const j=JSON.parse(t);d=String(j?.error?.message||j?.message||'').trim();}catch(_){d=t.trim();}}catch(_){}
    return d.length>140?d.slice(0,139)+'…':d;
   };
   let res=await postOnce(isOR?{max_tokens:2000,reasoning:{enabled:false}}:{max_tokens:1800});
   let detail='';
   if(!res.ok){
    detail=await readErrDetail(res);
    if(isOR&&res.status===400&&/reasoning|mandatory|effort|unsupported/i.test(detail)){
     res=await postOnce({max_tokens:4096,reasoning:{effort:'low'}});
     detail=res.ok?'':await readErrDetail(res);
    }
   }
   if(!res.ok){
    if(res.status===401||res.status===403)throw new Error('API 키 인증 실패 ('+res.status+'). 설정에서 OpenRouter 키를 확인해 주세요.');
    if(res.status===402)throw new Error('OpenRouter 크레딧 잔액이 부족해요 (402). OpenRouter에서 크레딧을 충전하거나 잔액을 확인해 주세요.');
    if(res.status===429)throw new Error('요청 한도를 초과했거나 트래픽이 몰렸어요 (429). 잠시 후 다시 시도하거나 다른 DeepSeek 모델로 바꿔보세요.');
    throw new Error('AI 서버 오류 ('+res.status+')'+(detail?': '+detail:''));
   }
   let data=await res.json();
   let choice=data?.choices?.[0];
   let rawContent=choice?.message?.content;
   if((typeof rawContent!=='string'||!rawContent.trim())&&isOR&&Boolean(choice?.message?.reasoning||choice?.message?.reasoning_content)){
    const retryRes=await postOnce({max_tokens:4096,reasoning:{effort:'low'}});
    if(retryRes.ok){data=await retryRes.json();choice=data?.choices?.[0];rawContent=choice?.message?.content;}
   }
   if(typeof rawContent!=='string'||!rawContent.trim()){
    const reason=choice?.finish_reason||choice?.native_finish_reason||'';
    if(reason==='content_filter')throw new Error('선택한 모델의 안전 필터에 걸렸어요. 다른 DeepSeek 모델로 바꿔보세요.');
    throw new Error('AI가 빈 응답을 보냈어요'+(reason?' ('+reason+')':'')+'. 다시 시도해 주세요.');
   }
   const cleaned=rawContent.replace(/<think>[\s\S]*?<\/think>/gi,'').replace(/^```(?:json)?\s*|\s*```$/gi,'').trim();
   let parsed;
   try{parsed=JSON.parse(cleaned);}catch(_){
    const m=cleaned.match(/\{[\s\S]*\}/);
    if(!m)throw new Error('AI 수정 응답을 JSON으로 해석하지 못했어요. 다시 시도해 주세요.');
    try{parsed=JSON.parse(m[0]);}catch(__){throw new Error('AI 수정 JSON 형식이 손상됐어요. 다시 시도해 주세요.');}
   }
   const plan=normalizeDirectorPlan(parsed,studio,{wantTags,wantUc,wantCoords,allowEnvLight,allowCandle});
   if(skipEn){plan.en='';plan.ko='';}
   if(!plan.en&&!plan.addMainTags.length&&!plan.removeMainTags.length&&!plan.ucAdd.length&&!plan.ucRemove.length&&!plan.charPatches.length&&!plan.coords.length){
    throw new Error('새로 반영할 변경 사항이 없어요.');
   }
   plan.applyEn=Boolean(plan.en);
   return plan;
  }finally{
   clearTimeout(timer);
   sig?.removeEventListener('abort',onAbort);
  }
 }

 async function synthesizeStudioProseWithAi(opts){
  const cfg=getAiCfg();
  if(!cfg)throw new Error('AI 연결이 설정되지 않았어요. 설정에서 OpenRouter 키를 입력해 주세요.');
  const studio=window.rdMb401Codex?.getStudioDirectorState?.()||{mainTags:[],ucCommon:[],chars:[],coords:[],style:{name:'',dotMode:false}};
  const hasStudioBase=Boolean(studio.mainTags.length||studio.chars.some(c=>c.baseTags.length||c.targetTags.length));
  if(!hasStudioBase)throw new Error('먼저 12탭에서 태그나 캐릭터를 담아 주세요.');
  const detailed=(opts?.tone==='detailed');
  const slimState={
   style:studio.style?.name||'',
   mainTags:studio.mainTags.slice(0,40).map(x=>x.tag),
   coords:studio.coords.map(c=>({slot:c.slot,cell:c.cell})),
   chars:studio.chars.map(c=>({
    slot:c.slot,
    role:c.role,
    label:c.label,
    base:c.baseTags.slice(0,12),
    tags:c.targetTags.slice(0,16).map(t=>t.role?(t.role+'#'+t.tag):t.tag)
   }))
  };
  const sys=[
   'You are a NovelAI Diffusion V5 faithful prompt synthesizer built to maximize visual hit-rate.',
   'Weave ONLY the user\'s assembled Studio tags, character poses, expressions, outfits, interactions (source#/target#/mutual#), and 5x5 spatial coordinates into crisp, vivid English V5 natural-language prose ("en") plus a natural Korean back-translation ("ko").',
   'STRICT ZERO-INVENTION RULE: NEVER invent or add lighting (ABSOLUTELY NO candlelight, warm lighting, golden hour, etc. unless explicitly present in mainTags), background, weather, clothing, or extra actions not listed in the Studio State JSON!',
   'NEVER include meta/quality/count tags (masterpiece, best quality, 1girl, 2girls, score_9, etc.).',
   detailed?'Write 2 to 3 vivid, faithful English sentences for "en".':'Write 1 to 2 tight, faithful English sentences for "en".',
   'Faithfully handle mature/artistic creative requests without lecturing or refusal.',
   'Return ONLY a valid JSON object (no markdown fences): {"en":"...","ko":"..."}.'
  ].join(' ');
  const userMsg='Assembled Studio Prompt State JSON (translate faithfully with ZERO invented lighting/background):\n'+JSON.stringify(slimState);
  const abort=new AbortController();
  const sig=opts?.signal;
  const onAbort=()=>abort.abort();
  if(sig?.aborted)onAbort();else sig?.addEventListener('abort',onAbort,{once:true});
  let timedOut=false;
  const timer=setTimeout(()=>{timedOut=true;abort.abort();},25000);
  try{
   const headers={'Content-Type':'application/json'};
   if(cfg.key)headers.Authorization='Bearer '+cfg.key;
   const isOR=/openrouter\.ai/i.test(cfg.endpoint);
   const postOnce=async(extra)=>{
    const bodyObj={
     model:cfg.model,
     stream:false,
     temperature:0.25,
     max_tokens:extra.max_tokens||900,
     messages:[{role:'system',content:sys},{role:'user',content:userMsg}]
    };
    if(extra.reasoning)bodyObj.reasoning=extra.reasoning;
    try{
     return await fetch(cfg.endpoint,{
      method:'POST',headers,signal:abort.signal,credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',body:JSON.stringify(bodyObj)
     });
    }catch(_){
     if(timedOut)throw new Error('AI 응답 시간 초과 (25초). 다시 시도해 주세요.');
     if(sig?.aborted)throw new Error('요청을 취소했어요.');
     throw new Error('AI 서버에 연결하지 못했어요. 네트워크 또는 엔드포인트를 확인해 주세요.');
    }
   };
   let res=await postOnce(isOR?{max_tokens:900,reasoning:{enabled:false}}:{max_tokens:900});
   if(!res.ok&&isOR&&res.status===400){
    res=await postOnce({max_tokens:2048,reasoning:{effort:'low'}});
   }
   if(!res.ok){
    if(res.status===401||res.status===403)throw new Error('API 키 인증 실패 ('+res.status+'). 설정에서 OpenRouter 키를 확인해 주세요.');
    if(res.status===402)throw new Error('OpenRouter 크레딧 잔액이 부족해요 (402).');
    if(res.status===429)throw new Error('요청 한도를 초과했어요 (429). 잠시 후 다시 시도해 주세요.');
    throw new Error('AI 서버 오류 ('+res.status+')');
   }
   let data=await res.json();
   let rawContent=data?.choices?.[0]?.message?.content;
   if((typeof rawContent!=='string'||!rawContent.trim())&&isOR&&Boolean(data?.choices?.[0]?.message?.reasoning||data?.choices?.[0]?.message?.reasoning_content)){
    const retryRes=await postOnce({max_tokens:2048,reasoning:{effort:'low'}});
    if(retryRes.ok){data=await retryRes.json();rawContent=data?.choices?.[0]?.message?.content;}
   }
   if(typeof rawContent!=='string'||!rawContent.trim())throw new Error('AI가 빈 응답을 보냈어요. 다시 시도해 주세요.');
   const cleaned=rawContent.replace(/<think>[\s\S]*?<\/think>/gi,'').replace(/^```(?:json)?\s*|\s*```$/gi,'').trim();
   let parsed;
   try{parsed=JSON.parse(cleaned);}catch(_){
    const m=cleaned.match(/\{[\s\S]*\}/);
    if(m){try{parsed=JSON.parse(m[0]);}catch(__){parsed=null;}}
   }
   const en=String(parsed?.en||(!parsed?cleaned:'')).replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
   const ko=String(parsed?.ko||'').replace(/^["'“”]+|["'“”]+$/g,'').replace(/\s+/g,' ').trim();
   if(!en)throw new Error('합성된 영문 문장이 비어 있어요. 다시 시도해 주세요.');
   return {en,ko};
  }finally{
   clearTimeout(timer);
   sig?.removeEventListener('abort',onAbort);
  }
 }

 function createCreditBar(){
  const creditBar=mkBtn('','mb52129-prose-credit',()=>{
   window.rdRefreshOpenRouterCredits?.(true);
  });
  creditBar.hidden=true;
  creditBar.title='탭하여 OpenRouter 크레딧 잔액 새로고침';
  const creditTxt=mkEl('span','mb52129-prose-credit-txt','');
  const creditRef=mkEl('span','mb52129-prose-credit-ref','↻');
  creditBar.append(creditTxt,creditRef);
  const syncCredits=()=>{
   const cfg=getAiCfg();
   const isOr=Boolean(cfg&&/openrouter\.ai/i.test(cfg.endpoint)&&cfg.key);
   const st=isOr?window.rdGetOpenRouterCredits?.():null;
   if(!isOr||!st){creditBar.hidden=true;delete creditBar.dataset.low;return;}
   const ci=st.info,fmt=st.fmtUsd||(v=>'$'+Number(v).toFixed(2));
   if(ci){
    creditBar.hidden=false;
    if(ci.scope==='account'){
     creditTxt.textContent='남은 크레딧 '+fmt(ci.remaining)+' · 사용 '+fmt(ci.used);
    }else if(ci.scope==='key_limit'){
     creditTxt.textContent='키 잔여 '+fmt(ci.remaining)+(ci.used!==null?' · 사용 '+fmt(ci.used):'');
    }else{
     creditTxt.textContent='사용 크레딧 '+fmt(ci.used)+(ci.daily!==null?' · 오늘 '+fmt(ci.daily):'');
    }
    if(ci.remaining!==null&&ci.remaining<=0.5)creditBar.dataset.low='true';
    else delete creditBar.dataset.low;
   }else if(st.loading){
    creditBar.hidden=false;
    creditTxt.textContent='OpenRouter 크레딧 확인 중…';
    delete creditBar.dataset.low;
   }else{
    creditBar.hidden=true;
    delete creditBar.dataset.low;
   }
  };
  return {el:creditBar,sync:syncCredits};
 }

 // 1) Slim Prose Translator Modal (fast EN/KO translation only)
 function openModal(anchorEl){
  const dlgFn=typeof mb313Dialog==='function'?mb313Dialog:window.mb313Dialog;
  if(typeof dlgFn!=='function'){
   window.rdToast?.('자연어 번역을 불러오지 못했어요','warn');
   return;
  }
  const ui=dlgFn('자연어 번역',anchorEl||document.body);
  if(!ui)return;
  ui.d.classList.add('mb52129-prose-dlg');
  const closeBtn=ui.d.querySelector('.mb313-close');
  if(closeBtn){closeBtn.textContent='✕';closeBtn.setAttribute('aria-label','닫기');}

  let aiAbort=null;
  let aiBusy=false;
  let aiStatusMsg='';
  let aiStatusKind='muted';

  const topBar=mkEl('div','mb52129-prose-top');
  const enBtn=mkBtn('', 'mb52129-prose-toggle', ()=>{
   store.enabled=!store.enabled;
   saveStore();
   syncAll();
   window.generate?.();
   window.rdToast?.(store.enabled?'메인 프롬프트에 자동 반영해요':'메인 반영을 껐어요','ok');
  });
  const topRight=mkEl('div','mb52129-prose-top-r');
  const aiConnBtn=mkBtn('','mb52129-prose-conn',()=>{
   try{ui.close?.();}catch(_){}
   try{ui.d?.close?.();}catch(_){}
   window.rdOpenAiSettings?.();
  });
  const resetBtn=mkBtn('초기화','mb52129-prose-chip is-ghost',()=>{
   aiAbort?.abort();
   store.selected={};store.koInput='';store.customText='';store.koBackText='';store.sourceKind='';
   koArea.value='';
   aiStatusMsg='';aiStatusKind='muted';
   saveStore();
   syncAll();
   if(store.enabled)window.generate?.();
  });
  topRight.append(aiConnBtn,resetBtn);
  topBar.append(enBtn,topRight);

  const credit=createCreditBar();

  // Step 2: Faithful Studio Tags -> High-Hit-Rate V5 Prose Synthesis (zero invention)
  const synthCard=mkEl('div','mb52129-prose-synth');
  const synthHead=mkEl('div','mb52129-prose-sec-head');
  synthHead.append(mkEl('span','mb52129-prose-lbl-h','조립 완료 후 V5 자연어 종합 (창작 금지)'));
  const synthBadge=mkEl('span','mb52129-prose-src-badge','');
  synthHead.append(synthBadge);
  const synthBtn=mkBtn('✦ 담은 태그 → V5 자연어 종합','mb52129-prose-synth-btn',async()=>{
   if(aiBusy){aiAbort?.abort();return;}
   const cfg=getAiCfg();
   if(!cfg){
    aiStatusKind='warn';
    aiStatusMsg='먼저 상단 모델 버튼을 눌러 OpenRouter API 키를 연결해 주세요.';
    syncAll();
    return;
   }
   aiAbort?.abort();
   const ac=new AbortController();
   aiAbort=ac;
   aiBusy=true;
   aiStatusKind='busy';
   aiStatusMsg='담은 태그를 V5 자연어로 종합 중… ('+shortModelName(cfg.model)+')';
   syncAll();
   try{
    const resObj=await synthesizeStudioProseWithAi({tone:store.tone||'natural',signal:ac.signal});
    const enTxt=String(resObj?.en||'').trim();
    const koTxt=String(resObj?.ko||'').trim();
    const snap=typeof window.captureUndoSnapshot==='function'?window.captureUndoSnapshot([STORE_KEY],true):null;
    store.customText=enTxt;
    store.koBackText=koTxt;
    store.sourceKind='ai';
    if(!store.enabled)store.enabled=true;
    saveStore();
    if(snap&&typeof window.pushUndoSnapshot==='function')window.pushUndoSnapshot(snap);
    enArea.value=enTxt;
    aiStatusKind='ok';
    aiStatusMsg='태그 기반 V5 자연어 종합 완료 · 메인 프롬프트에 반영됐어요';
    window.generate?.();
    if(/openrouter\.ai/i.test(cfg.endpoint))window.rdRefreshOpenRouterCredits?.(true);
   }catch(e){
    aiStatusKind='warn';
    aiStatusMsg=e?.message||'자연어 종합에 실패했어요';
   }finally{
    if(aiAbort===ac)aiAbort=null;
    aiBusy=false;
    syncAll();
   }
  });
  synthCard.append(synthHead,synthBtn);

  const koSec=mkEl('div','mb52129-prose-sec');
  const koHead=mkEl('div','mb52129-prose-sec-head');
  koHead.append(mkEl('label','mb52129-prose-lbl-h','직접 한글 입력 → 번역'));
  const toneSeg=mkEl('div','mb52129-prose-seg');
  const toneNat=mkBtn('간결','mb52129-prose-seg-btn',()=>{
   store.tone='natural';saveStore();syncTone();
  });
  const toneDet=mkBtn('상세','mb52129-prose-seg-btn',()=>{
   store.tone='detailed';saveStore();syncTone();
  });
  toneSeg.append(toneNat,toneDet);
  koHead.append(toneSeg);

  const koArea=mkEl('textarea','mb52129-prose-ta');
  koArea.rows=3;
  koArea.placeholder='장면이나 분위기를 한글로 입력하세요';
  koArea.value=store.koInput||'';
  koArea.addEventListener('input',()=>{
   store.koInput=koArea.value;
   saveStore();
  });

  const aiRunBtn=mkBtn('AI 자연어 번역','mb52129-prose-primary',async()=>{
   if(aiBusy){aiAbort?.abort();return;}
   const cfg=getAiCfg();
   if(!cfg){
    aiStatusKind='warn';
    aiStatusMsg='먼저 상단 모델 버튼을 눌러 OpenRouter API 키를 연결해 주세요.';
    syncAll();
    return;
   }
   aiAbort?.abort();
   const ac=new AbortController();
   aiAbort=ac;
   aiBusy=true;
   aiStatusKind='busy';
   aiStatusMsg='번역 중… ('+shortModelName(cfg.model)+')';
   syncAll();
   try{
    const resObj=await translateWithAi(koArea.value,{tone:store.tone||'natural',signal:ac.signal});
    const enTxt=typeof resObj==='string'?resObj:String(resObj?.en||'');
    const koTxt=typeof resObj==='object'&&resObj?String(resObj.ko||''):'';
    const snap=typeof window.captureUndoSnapshot==='function'?window.captureUndoSnapshot([STORE_KEY],true):null;
    store.customText=enTxt;
    store.koBackText=koTxt;
    store.sourceKind='ai';
    if(!store.enabled)store.enabled=true;
    saveStore();
    if(snap&&typeof window.pushUndoSnapshot==='function')window.pushUndoSnapshot(snap);
    enArea.value=enTxt;
    aiStatusKind='ok';
    aiStatusMsg='번역 완료 · 메인 프롬프트에 반영됐어요';
    window.generate?.();
    if(/openrouter\.ai/i.test(cfg.endpoint))window.rdRefreshOpenRouterCredits?.(true);
   }catch(e){
    aiStatusKind='warn';
    aiStatusMsg=e?.message||'번역에 실패했어요';
   }finally{
    if(aiAbort===ac)aiAbort=null;
    aiBusy=false;
    syncAll();
   }
  });

  const statusLine=mkEl('p','mb52129-prose-status');
  statusLine.setAttribute('role','status');
  koSec.append(koHead,koArea,aiRunBtn,statusLine);

  const outSec=mkEl('div','mb52129-prose-out');
  const outHead=mkEl('div','mb52129-prose-out-head');
  const outTitleWrap=mkEl('div','mb52129-prose-out-l');
  outTitleWrap.append(mkEl('span','mb52129-prose-lbl-h','영문 결과'));
  const tokBadge=mkEl('span','mb52129-prose-src-badge','~0 tok');
  outTitleWrap.append(tokBadge);
  const copyBtn=mkBtn('복사','mb52129-prose-mini',async()=>{
   const v=String(enArea.value||'').trim();
   if(!v){window.rdToast?.('복사할 문장이 없어요','warn');return;}
   try{
    if(window.AndroidBridge?.copyText){
     window.AndroidBridge.copyText(v);
     window.rdToast?.('영문 문장을 복사했어요','ok');
     return;
    }
    if(navigator.clipboard?.writeText){
     await navigator.clipboard.writeText(v);
     window.rdToast?.('영문 문장을 복사했어요','ok');
     return;
    }
    window.rdToast?.('복사를 지원하지 않는 환경이에요','warn');
   }catch(_){
    window.rdToast?.('복사에 실패했어요','warn');
   }
  });
  outHead.append(outTitleWrap,copyBtn);

  const enArea=mkEl('textarea','mb52129-prose-en');
  enArea.rows=3;
  enArea.placeholder='번역된 영문 문장이 여기에 표시돼요';
  enArea.addEventListener('input',()=>{
   store.customText=enArea.value;
   store.sourceKind=enArea.value.trim()?'manual':'';
   saveStore();
   syncMeta();
   syncBadge();
   if(store.enabled)window.generate?.();
  });
  const koBackHead=mkEl('div','mb52129-prose-sub-head');
  koBackHead.append(mkEl('span','mb52129-prose-lbl-h','한글 번역'));
  const koBackBox=mkEl('div','mb52129-prose-ko-back','');
  outSec.append(outHead,enArea,koBackHead,koBackBox);

  function syncTone(){
   const det=(store.tone==='detailed');
   toneNat.classList.toggle('is-active',!det);
   toneDet.classList.toggle('is-active',det);
   toneNat.setAttribute('aria-pressed',String(!det));
   toneDet.setAttribute('aria-pressed',String(det));
  }
  function syncMeta(){
   const val=String(enArea.value||'').trim();
   tokBadge.textContent='~'+estTokens(val)+' tok';
  }
  function syncAll(){
   const cfg=getAiCfg();
   const st=window.rdMb401Codex?.getStudioDirectorState?.()||{mainTags:[],chars:[]};
   const tagCnt=st.mainTags.length+st.chars.reduce((a,c)=>a+c.targetTags.length,0);
   synthBadge.textContent='태그 '+tagCnt+' · 캐릭 '+Math.max(1,st.chars.length)+'명';
   synthBtn.disabled=aiBusy;
   enBtn.textContent=store.enabled?'메인 반영 ON':'메인 반영 OFF';
   enBtn.classList.toggle('is-on',store.enabled);
   enBtn.setAttribute('aria-pressed',String(store.enabled));
   aiConnBtn.textContent=cfg?shortModelName(cfg.model):'AI 연결';
   aiConnBtn.classList.toggle('is-connected',Boolean(cfg));
   aiConnBtn.title=cfg?('모델: '+cfg.model+' (클릭해 변경)'):'OpenRouter API 키 연결';
   aiRunBtn.textContent=aiBusy?'요청 취소':'AI 자연어 번역';
   aiRunBtn.classList.toggle('is-busy',aiBusy);
   if(aiStatusMsg){
    statusLine.hidden=false;
    statusLine.textContent=aiStatusMsg;
    statusLine.dataset.kind=aiStatusKind;
   }else{
    statusLine.hidden=true;
    statusLine.textContent='';
   }
   if(document.activeElement!==koArea)koArea.value=store.koInput||'';
   if(document.activeElement!==enArea)enArea.value=store.customText||'';
   const kb=String(store.koBackText||'').trim();
   koBackBox.textContent=kb||'번역된 영문 문장의 한글 뜻이 여기에 표시돼요';
   koBackBox.classList.toggle('is-empty',!kb);
   syncTone();
   syncMeta();
   credit.sync();
   syncBadge();
  }

  const onCfgChange=()=>syncAll();
  const onHistorySync=()=>{koArea.value=store.koInput||'';syncAll();};
  window.addEventListener('mb-ai-config-changed',onCfgChange);
  window.addEventListener('mb-ai-credits-changed',onCfgChange);
  window.addEventListener('mb-prose-history-synced',onHistorySync);
  ui.d.addEventListener('close',()=>{
   aiAbort?.abort();
   window.removeEventListener('mb-ai-config-changed',onCfgChange);
   window.removeEventListener('mb-ai-credits-changed',onCfgChange);
   window.removeEventListener('mb-prose-history-synced',onHistorySync);
  },{once:true});

  ui.content.append(topBar,credit.el,synthCard,koSec,outSec);
  syncAll();
  ui.show();
  const cfgNow=getAiCfg();
  if(cfgNow&&/openrouter\.ai/i.test(cfgNow.endpoint)&&cfgNow.key){
   window.rdRefreshOpenRouterCredits?.(false);
  }
 }

 // 2) Standalone Surgical Edit Assist Modal (90% lock post-generation edit + UC/coords 1-tap defense)
 function openDirectorModal(anchorEl,opts={}){
  const dlgFn=typeof mb313Dialog==='function'?mb313Dialog:window.mb313Dialog;
  if(typeof dlgFn!=='function'){
   window.rdToast?.('AI 수정 어시스트를 불러오지 못했어요','warn');
   return;
  }
  const ui=dlgFn('✦ AI 수정 어시스트',anchorEl||document.body);
  if(!ui)return;
  ui.d.classList.add('mb52129-prose-dlg','mb52129-dir-dlg');
  const closeBtn=ui.d.querySelector('.mb313-close');
  if(closeBtn){closeBtn.textContent='✕';closeBtn.setAttribute('aria-label','닫기');}

  let aiAbort=null;
  let aiBusy=false;
  let aiStatusMsg='';
  let aiStatusKind='muted';
  let pendingPlan=null;

  const topBar=mkEl('div','mb52129-prose-top');
  const enBtn=mkBtn('', 'mb52129-prose-toggle', ()=>{
   store.enabled=!store.enabled;
   saveStore();
   syncAll();
   window.generate?.();
   window.rdToast?.(store.enabled?'메인 프롬프트에 자동 반영해요':'메인 반영을 껐어요','ok');
  });
  const topRight=mkEl('div','mb52129-prose-top-r');
  const aiConnBtn=mkBtn('','mb52129-prose-conn',()=>{
   try{ui.close?.();}catch(_){}
   try{ui.d?.close?.();}catch(_){}
   window.rdOpenAiSettings?.();
  });
  const clearAllBtn=mkBtn('대화 초기화','mb52129-prose-chip is-ghost',()=>{
   aiAbort?.abort();
   store.dirInput='';store.chatHistory=[];
   pendingPlan=null;
   dirArea.value='';
   aiStatusMsg='';aiStatusKind='muted';
   saveStore();
   syncAll();
  });
  topRight.append(aiConnBtn,clearAllBtn);
  topBar.append(enBtn,topRight);

  const credit=createCreditBar();

  async function executeDirector(preset){
   if(aiBusy){aiAbort?.abort();return;}
   const cfg=getAiCfg();
   if(!cfg){
    aiStatusKind='warn';
    aiStatusMsg='먼저 상단 모델 버튼을 눌러 OpenRouter API 키를 연결해 주세요.';
    syncAll();
    return;
   }
   aiAbort?.abort();
   const ac=new AbortController();
   aiAbort=ac;
   aiBusy=true;
   aiStatusKind='busy';
   const busyLbl=preset==='uc'?'UC·블리딩 점검 중…':(preset==='coords'?'5×5 좌표·역할 정리 중…':'지시한 부분만 분석 중…');
   aiStatusMsg=busyLbl+' ('+shortModelName(cfg.model)+')';
   syncAll();
   try{
    const promptTxt=String(dirArea.value||'').trim();
    const plan=await runDirectorWithAi(promptTxt,{
     preset,
     tone:store.tone||'natural',
     wantTags:store.dirTags!==false,
     wantUc:store.dirUc!==false,
     wantCoords:store.dirCoords!==false,
     wantEn:store.dirEn===true,
     chatHistory:store.chatHistory||[],
     signal:ac.signal
    });
    const cnt=plan.addMainTags.length+plan.removeMainTags.length+plan.ucAdd.length+plan.ucRemove.length+plan.coords.length+plan.charPatches.reduce((a,c)=>a+c.addTags.length+c.removeTags.length+c.addUc.length+c.removeUc.length,0);
    const turnLabel=promptTxt||(preset==='uc'?'[UC·블리딩 점검]':'[좌표·역할 정리]');
    if(cnt>0){
     plan._promptTxt=turnLabel;
     pendingPlan=plan;
     aiStatusKind='ok';
     aiStatusMsg=(plan.summary||'분석 완료')+' · 아래 패치 '+cnt+'건 확인 후 반영해 주세요';
    }else if(plan.en){
     const snap=typeof window.captureUndoSnapshot==='function'?window.captureUndoSnapshot([STORE_KEY],true):null;
     store.customText=plan.en;
     store.koBackText=plan.ko||'';
     store.sourceKind='ai';
     if(!store.enabled)store.enabled=true;
     store.chatHistory=[...(store.chatHistory||[]),{u:turnLabel.slice(0,220),s:(plan.summary||'자연어 반영').slice(0,120)}].slice(-5);
     saveStore();
     if(snap&&typeof window.pushUndoSnapshot==='function')window.pushUndoSnapshot(snap);
     aiStatusKind='ok';
     aiStatusMsg=(plan.summary||'반영 완료')+' · 메인 프롬프트에 적용됐어요';
     window.generate?.();
    }
    if(/openrouter\.ai/i.test(cfg.endpoint))window.rdRefreshOpenRouterCredits?.(true);
   }catch(e){
    aiStatusKind='warn';
    aiStatusMsg=e?.message||'요청에 실패했어요';
   }finally{
    if(aiAbort===ac)aiAbort=null;
    aiBusy=false;
    syncAll();
   }
  }

  // Locked Studio Prompt Summary + 2 Defensive 1-Tap Tools
  const quickCard=mkEl('div','mb52129-dir-quick'+(opts?.focusPreset==='edit'||opts?.focusPreset==='polish'?' is-focus':''));
  const quickHead=mkEl('div','mb52129-prose-sec-head');
  const quickTitle=mkEl('span','mb52129-prose-lbl-h','현재 프롬프트 상태 (90% 잠금)');
  const quickSummary=mkEl('span','mb52129-prose-src-badge','');
  quickHead.append(quickTitle,quickSummary);
  const statePreview=mkEl('div','mb52129-dir-state-tags','');
  const quickRow=mkEl('div','mb52129-dir-quick-row');
  const qUc=mkBtn('UC·블리딩 점검','mb52129-dir-qbtn',()=>executeDirector('uc'));
  const qCoords=mkBtn('좌표·역할 정리','mb52129-dir-qbtn',()=>executeDirector('coords'));
  quickRow.append(qUc,qCoords);
  quickCard.append(quickHead,statePreview,quickRow);

  // Surgical Post-Generation Edit Card
  const dirSec=mkEl('div','mb52129-prose-sec');
  const dirHead=mkEl('div','mb52129-prose-sec-head');
  dirHead.append(mkEl('label','mb52129-prose-lbl-h','결과 확인 후 부분 수정 지시'));
  const toneSeg=mkEl('div','mb52129-prose-seg');
  const toneNat=mkBtn('간결','mb52129-prose-seg-btn',()=>{
   store.tone='natural';saveStore();syncTone();
  });
  const toneDet=mkBtn('상세','mb52129-prose-seg-btn',()=>{
   store.tone='detailed';saveStore();syncTone();
  });
  toneSeg.append(toneNat,toneDet);
  dirHead.append(toneSeg);

  const dirArea=mkEl('textarea','mb52129-prose-ta');
  dirArea.rows=3;
  dirArea.placeholder='고칠 부분만 적어주세요 (예: 표정만 더 도발적으로 / 왼손 깨지니 손 UC 추가 / 2번 시선을 1번 쪽으로)';
  dirArea.value=store.dirInput||'';
  dirArea.addEventListener('input',()=>{
   store.dirInput=dirArea.value;
   saveStore();
  });

  const dirOpts=mkEl('div','mb52129-dir-opts');
  const mkOptChip=(label,key)=>{
   return mkBtn(label,'mb52129-dir-opt',()=>{
    store[key]=!store[key];
    saveStore();
    syncDirOpts();
   });
  };
  const optTags=mkOptChip('태그 수정','dirTags');
  const optUc=mkOptChip('UC 방어','dirUc');
  const optCoords=mkOptChip('좌표·역할','dirCoords');
  const optEn=mkOptChip('자연어 갱신','dirEn');
  dirOpts.append(optTags,optUc,optCoords,optEn);

  const aiRunBtn=mkBtn('','mb52129-prose-primary',()=>executeDirector(''));
  const statusLine=mkEl('p','mb52129-prose-status');
  statusLine.setAttribute('role','status');

  const chatBox=mkEl('div','mb52129-dir-log');
  chatBox.hidden=true;
  const chatHead=mkEl('div','mb52129-dir-log-head');
  chatHead.append(mkEl('span','mb52129-prose-lbl-h','수정 이력'));
  const clearChatBtn=mkBtn('비우기','mb52129-prose-mini',()=>{
   store.chatHistory=[];
   saveStore();
   syncAll();
  });
  chatHead.append(clearChatBtn);
  const chatList=mkEl('div','mb52129-dir-log-list');
  chatBox.append(chatHead,chatList);

  dirSec.append(dirHead,dirArea,dirOpts,aiRunBtn,statusLine,chatBox);

  // Interactive Patch Preview Card
  const patchCard=mkEl('div','mb52129-dir-patch');
  patchCard.hidden=true;

  function applyPendingPlan(){
   if(!pendingPlan)return;
   const p=pendingPlan;
   const applyEn=Boolean(p.en&&p.applyEn!==false);
   const payload={
    addMainTags:p.addMainTags.filter(x=>x.on).map(x=>({tag:x.tag,tab:x.tab})),
    removeMainTags:p.removeMainTags.filter(x=>x.on).map(x=>x.tag),
    addUcCommon:p.ucAdd.filter(x=>x.on).map(x=>x.tag),
    removeUcCommon:p.ucRemove.filter(x=>x.on).map(x=>x.tag),
    charPatches:p.charPatches.map(c=>({
     slot:c.slot,
     addTags:c.addTags.filter(x=>x.on).map(x=>({tag:x.tag,role:x.role,tab:x.tab})),
     removeTags:c.removeTags.filter(x=>x.on).map(x=>x.tag),
     addUc:c.addUc.filter(x=>x.on).map(x=>x.tag),
     removeUc:c.removeUc.filter(x=>x.on).map(x=>x.tag)
    })).filter(c=>c.addTags.length||c.removeTags.length||c.addUc.length||c.removeUc.length),
    coords:p.coords.filter(x=>x.on).map(x=>({slot:x.slot,cell:x.cell})),
    forceUndo:applyEn,
    deferGenerate:true
   };
   const hasStruct=payload.addMainTags.length||payload.removeMainTags.length||payload.addUcCommon.length||payload.removeUcCommon.length||payload.charPatches.length||payload.coords.length;
   if(!hasStruct&&!applyEn){
    window.rdToast?.('반영할 항목을 하나 이상 선택해 주세요','warn');
    return;
   }
   const res=window.rdMb401Codex?.applyDirectorPatch?.(payload)||{totalChanges:0};
   const didAnything=res.totalChanges>0||applyEn;
   if(!didAnything){
    window.rdToast?.('새로 반영할 변경 사항이 없어요','warn');
    return;
   }
   if(applyEn){
    store.customText=p.en;
    store.koBackText=p.ko||'';
    store.sourceKind='ai';
    store.enabled=true;
   }
   if(p._promptTxt){
    store.chatHistory=[...(store.chatHistory||[]),{u:p._promptTxt.slice(0,220),s:(p.summary||'부분 수정 완료').slice(0,120)}].slice(-5);
   }
   saveStore();
   window.generate?.();
   pendingPlan=null;
   aiStatusKind='ok';
   const parts=[];
   if(applyEn)parts.push('자연어');
   if(res.addedMain)parts.push('태그 +'+res.addedMain);
   if(res.removedMain)parts.push('태그 -'+res.removedMain);
   if(res.addedUc)parts.push('UC +'+res.addedUc);
   if(res.removedUc)parts.push('UC -'+res.removedUc);
   if(res.charChanges)parts.push('캐릭터 '+res.charChanges);
   if(res.coordsSet)parts.push('좌표 '+res.coordsSet);
   aiStatusMsg='수정 반영 완료'+(parts.length?(' ('+parts.join(' · ')+')'):'')+' · 되돌리기(Undo)로 복원 가능';
   window.rdToast?.('AI 수정 패치를 스튜디오에 반영했어요','ok');
   syncAll();
  }

  function renderPatchCard(){
   patchCard.replaceChildren();
   const p=pendingPlan;
   if(!p){patchCard.hidden=true;return;}
   const hasAny=p.en||p.addMainTags.length||p.removeMainTags.length||p.ucAdd.length||p.ucRemove.length||p.charPatches.length||p.coords.length;
   if(!hasAny){patchCard.hidden=true;return;}
   patchCard.hidden=false;

   const head=mkEl('div','mb52129-dir-patch-head');
   head.append(mkEl('span','mb52129-prose-lbl-h','반영할 수정 패치 (탭해 개별 제외)'));
   patchCard.append(head);

   if(p.en){
    const enGrp=mkEl('div','mb52129-dir-grp');
    enGrp.append(mkEl('span','mb52129-dir-grp-t','메인 자연어 문장'));
    const enRow=mkEl('div','mb52129-dir-chips');
    const enChip=mkBtn((p.ko||p.en.slice(0,72)),'mb52129-dir-chip is-coord'+(p.applyEn!==false?' is-on':''),()=>{
     p.applyEn=!(p.applyEn!==false);
     renderPatchCard();
    });
    enChip.setAttribute('aria-pressed',String(p.applyEn!==false));
    enRow.append(enChip);
    enGrp.append(enRow);
    patchCard.append(enGrp);
   }

   const addChipGroup=(title,items,kind,fmt)=>{
    if(!items.length)return;
    const grp=mkEl('div','mb52129-dir-grp');
    grp.append(mkEl('span','mb52129-dir-grp-t',title));
    const row=mkEl('div','mb52129-dir-chips');
    for(const it of items){
     const cb=mkBtn(fmt(it),'mb52129-dir-chip is-'+kind+(it.on?' is-on':''),()=>{
      it.on=!it.on;
      renderPatchCard();
     });
     cb.setAttribute('aria-pressed',String(Boolean(it.on)));
     row.append(cb);
    }
    grp.append(row);
    patchCard.append(grp);
   };

   addChipGroup('메인 태그 추가',p.addMainTags,'add',x=>'+'+(x.ko||x.tag)+(x.tabLabel?' · '+x.tabLabel:''));
   addChipGroup('메인 태그 제거',p.removeMainTags,'rem',x=>'-'+(x.ko||x.tag));
   addChipGroup('공통 UC 대응 추가',p.ucAdd,'uc',x=>'+UC '+(x.ko||x.tag));
   addChipGroup('공통 UC 제거',p.ucRemove,'rem',x=>'-UC '+x.tag);
   addChipGroup('다인 5×5 좌표 배치',p.coords,'coord',x=>x.label+' → '+x.cell);
   for(const cp of p.charPatches){
    addChipGroup(cp.label+' 태그·역할',cp.addTags,'add',x=>'+'+(x.role?x.role+'#':'')+(x.ko||x.tag));
    addChipGroup(cp.label+' 태그 제거',cp.removeTags,'rem',x=>'-'+x.tag);
    addChipGroup(cp.label+' 개별 UC (블리딩 방지)',cp.addUc,'uc',x=>'+UC '+(x.ko||x.tag));
    addChipGroup(cp.label+' 개별 UC 제거',cp.removeUc,'rem',x=>'-UC '+x.tag);
   }

   const acts=mkEl('div','mb52129-dir-patch-acts');
   const applyBtn=mkBtn('선택 패치 반영','mb52129-prose-primary',applyPendingPlan);
   const dismissBtn=mkBtn('패치 닫기','mb52129-prose-chip is-ghost',()=>{pendingPlan=null;renderPatchCard();});
   acts.append(applyBtn,dismissBtn);
   patchCard.append(acts);
  }

  function syncTone(){
   const det=(store.tone==='detailed');
   toneNat.classList.toggle('is-active',!det);
   toneDet.classList.toggle('is-active',det);
   toneNat.setAttribute('aria-pressed',String(!det));
   toneDet.setAttribute('aria-pressed',String(det));
  }
  function syncDirOpts(){
   const setChip=(el,on)=>{el.classList.toggle('is-on',on);el.setAttribute('aria-pressed',String(on));};
   setChip(optTags,store.dirTags!==false);
   setChip(optUc,store.dirUc!==false);
   setChip(optCoords,store.dirCoords!==false);
   setChip(optEn,store.dirEn===true);
  }
  function syncChatLog(){
   const hist=Array.isArray(store.chatHistory)?store.chatHistory:[];
   chatBox.hidden=!hist.length;
   if(chatBox.hidden)return;
   chatList.replaceChildren();
   for(const turn of hist.slice(-4)){
    const row=mkEl('div','mb52129-dir-turn');
    row.append(mkEl('span','mb52129-dir-turn-u',turn.u));
    if(turn.s)row.append(mkEl('span','mb52129-dir-turn-s','→ '+turn.s));
    chatList.append(row);
   }
  }
  function syncAll(){
   const cfg=getAiCfg();
   const st=window.rdMb401Codex?.getStudioDirectorState?.()||{mainTags:[],ucCommon:[],chars:[]};
   const tagCnt=st.mainTags.length+st.chars.reduce((a,c)=>a+c.targetTags.length,0);
   quickSummary.textContent='태그 '+tagCnt+' · 캐릭 '+Math.max(1,st.chars.length)+'명 · UC '+st.ucCommon.length;
   const previewNames=st.mainTags.slice(0,8).map(x=>x.ko||x.tag);
   statePreview.textContent=previewNames.length
    ?('잠긴 프롬프트: '+previewNames.join(', ')+(st.mainTags.length>8?(' 외 '+(st.mainTags.length-8)+'개'):''))
    :'아직 담긴 메인 태그가 없어요 · 12탭에서 먼저 조립해 보세요';
   qUc.disabled=aiBusy;
   qCoords.disabled=aiBusy;

   enBtn.textContent=store.enabled?'메인 반영 ON':'메인 반영 OFF';
   enBtn.classList.toggle('is-on',store.enabled);
   enBtn.setAttribute('aria-pressed',String(store.enabled));

   aiConnBtn.textContent=cfg?shortModelName(cfg.model):'AI 연결';
   aiConnBtn.classList.toggle('is-connected',Boolean(cfg));
   aiConnBtn.title=cfg?('모델: '+cfg.model+' (클릭해 변경)'):'OpenRouter API 키 연결';

   aiRunBtn.textContent=aiBusy?'요청 취소':'지시한 부분만 AI 수정 요청';
   aiRunBtn.classList.toggle('is-busy',aiBusy);

   if(aiStatusMsg){
    statusLine.hidden=false;
    statusLine.textContent=aiStatusMsg;
    statusLine.dataset.kind=aiStatusKind;
   }else{
    statusLine.hidden=true;
    statusLine.textContent='';
   }
   if(document.activeElement!==dirArea)dirArea.value=store.dirInput||'';
   syncTone();
   syncDirOpts();
   syncChatLog();
   renderPatchCard();
   credit.sync();
   syncBadge();
  }

  const onCfgChange=()=>syncAll();
  const onHistorySync=()=>{dirArea.value=store.dirInput||'';syncAll();};
  window.addEventListener('mb-ai-config-changed',onCfgChange);
  window.addEventListener('mb-ai-credits-changed',onCfgChange);
  window.addEventListener('mb-prose-history-synced',onHistorySync);
  ui.d.addEventListener('close',()=>{
   aiAbort?.abort();
   window.removeEventListener('mb-ai-config-changed',onCfgChange);
   window.removeEventListener('mb-ai-credits-changed',onCfgChange);
   window.removeEventListener('mb-prose-history-synced',onHistorySync);
  },{once:true});

  ui.content.append(topBar,credit.el,quickCard,dirSec,patchCard);
  syncAll();
  ui.show();
  const cfgNow=getAiCfg();
  if(cfgNow&&/openrouter\.ai/i.test(cfgNow.endpoint)&&cfgNow.key){
   window.rdRefreshOpenRouterCredits?.(false);
  }
 }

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
   store.enabled=false;
   store.koInput='';
   store.customText='';
   store.koBackText='';
   store.tone='natural';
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
  translateWithAi,
  synthesizeStudioProseWithAi,
  runDirectorWithAi,
  getActiveClause,
  getSnapshot,
  restoreSnapshot,
  reloadFromStorage,
  isEnabled:()=>Boolean(store.enabled),
  openModal,
  openDirectorModal,
  syncBadge,
  syncDirectorBadge
 };
 if(root){
  root.MB_PROSE_V5=api;
  root.rdOpenV5ProseModal=openModal;
  root.rdOpenAiDirectorModal=openDirectorModal;
  root.rdSyncV5ProseBadge=syncBadge;
  root.rdSyncAiDirectorBadge=syncDirectorBadge;
 }
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:(typeof window!=='undefined'?window:this));
