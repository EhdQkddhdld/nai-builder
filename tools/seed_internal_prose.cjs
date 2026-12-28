#!/usr/bin/env node
'use strict';
/**
 * Builds the 1st-wave built-in V5 Prose Corpus (src/prose/core_seed_v1.jsonl)
 * combining:
 *  1. Curated featured blocks across all 13 canonical slots (cast, pov, pose, hands, legs,
 *     inter, expr, cloth_state, body_fx, prop_act, setting, light, dialogue) with rich Korean
 *     slang/colloquial synonyms and multi-character en_char (source/target/mutual) sentences.
 *  2. All 170 catalog-v5 poses + POSE_PROSE_V5 complex multi-character poses linked via pose_id.
 *  3. High-precision "{X}" dynamic grammar frames (clothing, prop, anatomy, setting, hair,
 *     footwear, eyewear) that combine offline with all 42,275 Korean Codex nouns.
 *  4. Korean intensity, speed, attitude, negation, and spatial modifiers.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'src', 'prose');
const OUT_JSONL = path.join(OUT_DIR, '01_core_seed_v1.jsonl');

const B = (slot, id, ko, syns, en, tags, opts = {}) => ({
  kind: 'block',
  slot,
  sub: opts.sub || '',
  id,
  ko,
  syns,
  en,
  ...(opts.en_char ? { en_char: opts.en_char } : {}),
  tags,
  actors: opts.actors || 1,
  nsfw: Boolean(opts.nsfw),
  featured: opts.featured !== false,
  ...(opts.pose_id ? { pose_id: opts.pose_id } : {}),
});

const F = (slot, id, arg, ko_pat, en_tpl, tags = [], nsfw = false) => ({
  kind: 'frame',
  slot,
  id,
  arg,
  ko_pat,
  en_tpl,
  tags,
  nsfw,
});

const M = (type, id, ko_pat, en_adv, position = 'pre_verb') => ({
  kind: 'mod',
  type,
  id,
  ko_pat,
  en_adv,
  position,
});

const CURATED_BLOCKS = [
  // ================= 1. CAST (인원·공간 배치) =================
  B('cast', 'cast_solo_girl', '소녀 단독 중앙', ['여자 혼자', '1인 단독', '솔로 구도', '혼자 있는 소녀'], 'a single woman positioned cleanly as the central focus', ['1girl', 'solo']),
  B('cast', 'cast_couple_close', '남녀 밀착 구도', ['남녀 커플 밀착', '남자와 여자가 붙어', '둘이 바짝 밀착한', '커플 투샷'], 'a woman and a man positioned closely together with intimate body alignment', ['1girl', '1boy', 'hetero'], { actors: 2 }),
  B('cast', 'cast_face_to_face', '마주보고 코끝 밀착', ['서로 마주보고', '얼굴을 가까이 마주한', '숨결이 닿을 듯 마주본', '정면으로 마주 선'], 'two figures facing each other closely with their faces inches apart', ['facing another', 'close-up'], { actors: 2 }),
  B('cast', 'cast_front_behind', '앞뒤 밀착 배치', ['뒤에서 바짝 붙어', '앞뒤로 포개진', '등 뒤에 밀착한'], 'two figures aligned closely front-to-back with minimal gap between them', ['from behind'], { actors: 2 }),
  B('cast', 'cast_yuri_duo', '두 소녀 밀착(백합)', ['여자 둘이 밀착', '소녀 둘이 붙어', '투걸즈 밀착', '백합 투샷'], 'two women positioned closely side by side with intertwined posture', ['2girls', 'yuri'], { actors: 2 }),
  B('cast', 'cast_mmf_flanked', '1녀 2남 양옆 포위', ['양옆에 남자 둘', '두 남자 사이에 낀', '1녀 2남 구도', '남자 둘에게 둘러싸인'], 'a woman centered cleanly between two men flanking her on the left and right', ['1girl', '2boys', 'mmf threesome'], { actors: 3 }),
  B('cast', 'cast_ffm_duo', '2녀 1남 트윈 배치', ['여자 둘 남자 하나', '양옆에 소녀 둘', '2녀 1남 구도', '두 여자가 함께'], 'two women positioned symmetrically on either side of a man in a balanced trio', ['2girls', '1boy', 'ffm threesome'], { actors: 3 }),
  B('cast', 'cast_back_to_back', '등 맞대고 서기', ['서로 등을 맞대고', '등 맞댄 투샷', '등을 기대고 선'], 'two figures standing back-to-back with balanced symmetry', ['back-to-back'], { actors: 2 }),
  B('cast', 'cast_size_diff', '체격 차이 강조', ['덩치 차이가 큰', '키 차이가 나는', '커다란 남자와 아담한 여자'], 'a petite woman contrasted against a much taller broad-shouldered partner', ['size difference', 'height difference'], { actors: 2 }),

  // ================= 2. POV (카메라·앵글·렌즈·반사) =================
  B('pov', 'pov_first', '1인칭 POV 시점', ['1인칭', '일인칭', '내 시점', '주인공 시점', 'pov 시점'], 'first-person POV view', ['pov']),
  B('pov', 'pov_high', '하이앵글(부감)', ['하이앵글', '하이 앵글', '부감', '위에서 내려다본', '내려다보는 구도'], 'viewed from a high angle looking downward', ['from above', 'high angle']),
  B('pov', 'pov_low', '로우앵글(앙각)', ['로우앵글', '로우 앵글', '앙각', '아래에서 올려다본', '올려다보는 구도'], 'viewed from a dramatic low angle looking upward', ['from below', 'low angle']),
  B('pov', 'pov_top', '탑다운 수직 부감', ['탑다운', '오버헤드', '수직 부감', '정수리 바로 위에서', '버즈아이'], 'overhead top-down bird-eye view', ['from directly above', 'overhead shot']),
  B('pov', 'pov_worms', '바닥 초로우앵글', ['웜즈아이', '바닥 시점', '발밑에서 올려다본', '극단적 로우앵글'], 'extreme worm-eye view shot from near floor level', ["worm's-eye view", 'from below']),
  B('pov', 'pov_close', '밀착 클로즈업', ['클로즈업', '얼굴 확대', '초근접 샷', '가까이 잡은'], 'intimate close-up framing', ['close-up']),
  B('pov', 'pov_extreme_close', '익스트림 클로즈업(접사)', ['익스트림 클로즈업', '극초근접', '매크로 접사'], 'extreme macro close-up shot focusing tightly on fine details', ['extreme close-up']),
  B('pov', 'pov_cowboy', '카우보이샷(허벅지 위)', ['카우보이샷', '카우보이 샷', '허벅지 위 반신', '무릎 위 구도'], 'medium cowboy-shot framing from mid-thigh upward', ['cowboy shot']),
  B('pov', 'pov_upper', '상반신 바스트샷', ['상반신 샷', '바스트샷', '가슴 위 구도', '반신샷'], 'upper-body portrait framing from the waist up', ['upper body']),
  B('pov', 'pov_full', '머리부터 발끝 전신샷', ['전신샷', '전신 구도', '풀바디', '머리부터 발끝까지'], 'full-body framing showing her from head to toe', ['full body']),
  B('pov', 'pov_behind', '뒷모습 후면 시점', ['뒷모습', '뒤에서 본', '후방 시점', '등 뒤 구도', '후면 뷰'], 'rear-view framing seen from behind', ['from behind']),
  B('pov', 'pov_side', '옆모습 측면 구도', ['옆모습', '측면 시점', '옆에서 본', '프로필 구도'], 'clean side-profile view', ['from side', 'profile']),
  B('pov', 'pov_three_quarter', '3/4 쿼터뷰 사선', ['쿼터뷰', '반측면', '45도 얼짱 각도', '사선 구도'], 'dynamic three-quarter angle view', ['three-quarter view']),
  B('pov', 'pov_ots', '어깨 너머 숄더샷', ['오버더숄더', '어깨 너머 구도', '상대 어깨 너머로 본'], 'over-the-shoulder framing adding foreground depth', ['over-the-shoulder']),
  B('pov', 'pov_dutch', '기울어진 더치 앵글', ['더치앵글', '기울어진 카메라', '사선 기울임 구도', '다이내믹 앵글'], 'tilted dynamic Dutch-angle composition', ['dutch angle', 'dynamic angle']),
  B('pov', 'pov_fisheye', '어안·광각 왜곡 렌즈', ['어안렌즈', '어안 구도', '피쉬아이', '광각 왜곡'], 'wide-angle fisheye perspective emphasizing central proximity', ['fisheye', 'wide-angle lens']),
  B('pov', 'pov_dof', '아웃포커싱·보케 심도', ['아웃포커싱', '보케', '얕은 심도', '배경 흐림'], 'captured with shallow depth of field and soft creamy bokeh', ['depth of field', 'bokeh']),
  B('pov', 'pov_mirror', '전신거울 반사 구도', ['거울 반사', '거울 앞', '거울에 비친', '전신거울 속'], 'framed in front of a large mirror clearly reflecting both angles', ['mirror', 'reflection']),
  B('pov', 'pov_door_gap', '열린 문틈·커튼 틈 시점', ['문틈 사이로', '살짝 열린 문틈', '커튼 틈새로 본', '몰래 엿보는 구도'], 'framed voyeuristically through the narrow gap of a slightly ajar door', ['peeking', 'doorway']),
  B('pov', 'pov_glass_press', '투명 유리창 너머 구도', ['유리창 너머로', '유리벽 반대편에서 본', '창밖에서 안을 본'], 'seen through a clear glass pane showing subtle breath condensation and reflections', ['through glass', 'window']),

  // ================= 3. POSE (일상·액션 + 성인 체위 코어) =================
  // Everyday & Action Poses
  B('pose', 'pose_stand_lean', '벽에 등 기대고 서기', ['벽에 기대 서서', '벽에 등을 기대고', '기대어 선'], 'standing casually with her back leaning against a wall', ['standing', 'leaning back']),
  B('pose', 'pose_stand_lookback', '뒤돌아 선 포즈', ['뒤돌아 서서', '등을 보이고 서서 고개만 돌린'], 'standing turned away while pivoting her upper torso slightly back', ['standing', 'from behind']),
  B('pose', 'pose_bend_forward', '상체 앞으로 숙이기', ['허리를 앞으로 숙여', '상체를 숙이고', '앞으로 굽혀'], 'bending forward at the waist toward the viewer', ['leaning forward', 'bent over']),
  B('pose', 'pose_seiza', '단정한 정좌 무릎꿇기', ['정좌하고', '무릎 꿇고 단정히 앉아', '무릎을 모으고 앉은'], 'sitting neatly on her heels in a traditional kneeling seiza posture', ['seiza', 'kneeling']),
  B('pose', 'pose_wariza', 'W자 다리 바닥 앉기', ['와리자', 'w자로 다리 접어 앉고', '종아리를 양옆으로 빼고 앉아'], 'sitting flat on the floor with both lower legs folded neatly outward in a W-sit', ['wariza', 'sitting on floor']),
  B('pose', 'pose_squat', '쪼그려 앉기', ['쪼그려 앉아', '쭈그리고 앉은', '스쿼트 자세로 앉아'], 'crouching low in a deep balanced squat with knees bent high', ['squatting']),
  B('pose', 'pose_hug_knees', '무릎 끌어안고 앉기', ['무릎을 안고 앉아', '다리를 가슴에 모으고 앉은', '웅크려 앉아'], 'sitting quietly with both knees drawn to her chest and arms wrapped around her shins', ['hugging own legs', 'sitting']),
  B('pose', 'pose_sit_crossleg', '의자에 다리 꼬고 앉기', ['다리를 꼬고 앉아', '다리 꼬기 자세로', '우아하게 다리 꼬고'], 'seated poised with one leg crossed smoothly over the other thigh', ['sitting', 'crossed legs']),
  B('pose', 'pose_perch_edge', '책상·침대 끝에 걸터앉기', ['모서리에 걸터앉아', '침대 끝에 걸터앉고', '책상 위에 살짝 앉아'], 'perched lightly on the edge with her legs dangling down', ['sitting', 'sitting on edge']),
  B('pose', 'pose_lie_back', '등을 대고 편안히 눕기', ['등을 대고 누워', '똑바로 누운 채', '천장을 보고 누워'], 'lying relaxed on her back with her hair spread softly around her head', ['lying', 'on back']),
  B('pose', 'pose_lie_stomach', '엎드려 발 흔들며 눕기', ['엎드려 누워서', '배를 대고 엎드려 발장구치며', '턱 괴고 엎드려'], 'lying comfortably on her stomach with her lower legs kicked playfully upward behind her', ['lying', 'on stomach', 'feet up']),
  B('pose', 'pose_lie_side', '옆으로 누워 기대기', ['옆으로 누워', '모로 누운 자세로', '옆으로 비스듬히 누워'], 'reclining gracefully on her side propped lightly on one elbow', ['lying', 'on side']),
  B('pose', 'pose_stretch', '기지개 켜기', ['기지개를 켜며', '양팔 뻗어 기지개', '허리 펴며 스트레칭'], 'stretching both arms high overhead with an arched torso', ['stretching', 'arms up']),
  // NSFW Core Positions
  B('pose', 'pose_missionary', '정상위', ['정상위로', '미셔너리', '마주보고 누운 정상위'], 'lying on her back with her legs parted wide beneath him', ['missionary', 'on back', 'vaginal'], {
    actors: 2, nsfw: true, pose_id: '1v1-missionary',
    en_char: { target: 'She is lying on her back with her legs parted beneath him.', source: 'He is leaning closely over her between her parted thighs.' },
  }),
  B('pose', 'pose_press', '교배 프레스', ['교배 프레스', '메이팅 프레스', '무릎 접어 누르는 프레스', '다리 접힌 프레스'], 'lying supine with her knees folded tightly toward her shoulders as he presses his weight closely down over her', ['mating press', 'folded legs', 'vaginal'], {
    actors: 2, nsfw: true, pose_id: '1v1-mating-press',
    en_char: { target: 'She is lying on her back with her knees folded high against her chest.', source: 'He is pressing closely down over her while holding her thighs.' },
  }),
  B('pose', 'pose_doggy', '후배위(도기스타일)', ['후배위', '도기스타일', '도기', '뒤치기', '뒷치기', '네 발로 엎드린 체위'], 'kneeling on all fours with her back deeply arched and hips raised high', ['doggystyle', 'all fours', 'arched back'], {
    actors: 2, nsfw: true, pose_id: '1v1-doggy',
    en_char: { target: 'She is kneeling on all fours with her back arched and hips raised.', source: 'He is kneeling closely behind her while gripping her hips.' },
  }),
  B('pose', 'pose_prone', '엎드린 프론 본', ['프론 본', '프론본', '완전히 엎드린 후배위', '배 깔고 엎드린 체위'], 'lying flat on her stomach beneath his weight with her hips pressed closely into the sheets', ['prone bone', 'on stomach', 'from behind'], {
    actors: 2, nsfw: true, pose_id: '1v1-prone',
    en_char: { target: 'She is lying flat on her stomach against the sheets.', source: 'He is leaning closely over her back from above.' },
  }),
  B('pose', 'pose_cowgirl', '정면 기승위', ['기승위', '카우걸', '위에 올라타서', '정면으로 올라탄'], 'straddling him from above with her hands braced steadily on his chest', ['cowgirl position', 'girl on top', 'straddling'], {
    actors: 2, nsfw: true, pose_id: '1v1-cowgirl',
    en_char: { target: 'She is straddling his hips from above with her hands braced on his chest.', source: 'He is lying on his back beneath her while holding her waist.' },
  }),
  B('pose', 'pose_cowgirl_squat', '쪼그려 앉은 스쿼트 기승위', ['스쿼트 기승위', '발바닥 짚고 기승위', '쪼그려 올라탄 기승위'], 'crouching upright in a squatting cowgirl posture with her feet planted on either side of his hips', ['squatting cowgirl position', 'girl on top'], {
    actors: 2, nsfw: true,
    en_char: { target: 'She is squatting upright over his lap with knees bent.', source: 'He is lying beneath her looking up at her.' },
  }),
  B('pose', 'pose_revcow', '역기승위', ['역기승위', '역카우걸', '등 돌리고 기승위', '뒤돌아 올라탄'], 'straddling him while facing away toward his feet with a graceful arch in her back', ['reverse cowgirl position', 'girl on top', 'from behind'], {
    actors: 2, nsfw: true, pose_id: '1v1-rev-cowgirl',
    en_char: { target: 'She is straddling him facing away toward his feet with her back arched.', source: 'He is reclining beneath her holding her hips from behind.' },
  }),
  B('pose', 'pose_femdom', '펨돔 우위 제압', ['펨돔', '여왕님 자세', '올라타서 손목 제압', '여자가 위에서 주도하는'], 'straddling him dominantly while pinning his wrists down and looking down in control', ['femdom', 'girl on top', 'pinning'], {
    actors: 2, nsfw: true, pose_id: '1v1-female-pin',
    en_char: { target: 'He is pinned flat on his back beneath her.', source: 'She is straddling him dominantly and pinning both of his wrists down.' },
  }),
  B('pose', 'pose_amazon', '아마존 체위', ['아마존 체위', '남자 다리 들고 올라타는', '아마존 자세'], 'leaning closely forward over him while holding his raised legs folded back in an amazon position', ['amazon position', 'femdom'], {
    actors: 2, nsfw: true, pose_id: '1v1-amazon',
    en_char: { target: 'He is lying on his back with his legs raised upward.', source: 'She is leaning over him from above while holding his thighs.' },
  }),
  B('pose', 'pose_standing', '배면 입위(서서 뒤에서)', ['입위', '서서 뒤에서', '서서 하는 체위', '스탠딩 섹스'], 'standing braced forward while he holds her waist firmly from behind', ['standing sex', 'standing', 'from behind'], {
    actors: 2, nsfw: true, pose_id: '1v1-standing-sex',
    en_char: { target: 'She is standing braced forward with one foot slightly raised.', source: 'He is standing closely behind her gripping her waist.' },
  }),
  B('pose', 'pose_wall', '벽치기 밀착 입위', ['벽치기', '벽에 밀착해 입위', '벽에 한쪽 다리 들고', '유리창 밀착 입위'], 'pressed closely against the wall with one leg lifted high as he supports her hips', ['against wall', 'standing sex', 'leg lift'], {
    actors: 2, nsfw: true, pose_id: '1v1-wall',
    en_char: { target: 'She is pressed against the wall with one leg lifted high.', source: 'He is standing closely against her supporting her lifted thigh.' },
  }),
  B('pose', 'pose_carry', '들박(에키벤·공중 안기)', ['들박', '에키벤', '안아 올려서', '공중에 들린 체위', '다리 허리에 감고 들린'], 'lifted completely off the floor with her legs wrapped tightly around his waist and arms clinging to his shoulders', ['suspended congress', 'standing carry', 'legs wrapped around waist'], {
    actors: 2, nsfw: true,
    en_char: { target: 'She is lifted off the floor wrapping her arms and legs tightly around him.', source: 'He is standing upright while carrying and supporting her hips in mid-air.' },
  }),
  B('pose', 'pose_lotus', '대면 좌위(연꽃)', ['대면 좌위', '연꽃 체위', '무릎 위에 마주 앉아', '안겨서 앉은 좌위'], 'seated face to face in his lap with her legs wrapped intimately around his waist', ['lotus position', 'sitting sex', 'straddling'], {
    actors: 2, nsfw: true, pose_id: '1v1-lotus',
    en_char: { target: 'She is seated face to face in his lap wrapping her legs around his waist.', source: 'He is sitting upright while embracing her back closely.' },
  }),
  B('pose', 'pose_spoon', '측위(스푸닝)', ['측위', '스푸닝', '나란히 옆으로 누운 체위', '뒤에서 안고 옆으로 누워'], 'lying closely together on their sides as he holds her waist intimately from behind', ['spooning', 'on side', 'from behind'], {
    actors: 2, nsfw: true, pose_id: '1v1-spooning',
    en_char: { target: 'She is lying on her side with one leg slightly lifted.', source: 'He is lying closely behind her on his side holding her waist.' },
  }),
  B('pose', 'pose_oral', '무릎 꿇고 오럴(펠라)', ['펠라치오', '펠라', '오럴', '입으로 봉사', '립서비스', '무릎 꿇고 입으로'], 'kneeling attentively in front of him with her hands resting on his thighs during oral', ['fellatio', 'oral', 'kneeling'], {
    actors: 2, nsfw: true, pose_id: '1v1-fellatio',
    en_char: { source: 'She is kneeling attentively in front of him performing oral while looking up.', target: 'He is standing in front of her looking down.' },
  }),
  B('pose', 'pose_deep', '딥스로트', ['딥스로트', '딥쓰롯', '목구멍 깊숙이 삼킨', '깊게 무는 오럴'], 'kneeling closely forward taking him deeply with glistening teary eyes and flushed cheeks', ['deepthroat', 'irrumatio', 'tears'], {
    actors: 2, nsfw: true,
    en_char: { source: 'She is kneeling forward taking him deeply with teary eyes.', target: 'He is standing closely before her resting a hand on her head.' },
  }),
  B('pose', 'pose_cunni', '커닐링구스', ['커닐링구스', '커닐', '쿤닐', '다리 사이로 입 애무'], 'reclining back with her thighs parted wide as he kneels closely between her legs', ['cunnilingus', 'spread legs'], {
    actors: 2, nsfw: true, pose_id: '1v1-cunnilingus',
    en_char: { target: 'She is reclining back with her thighs parted wide.', source: 'He is kneeling closely between her parted thighs.' },
  }),
  B('pose', 'pose_facesit', '안면기승', ['안면기승', '얼굴에 앉기', '페이스시팅', '얼굴 위에 올라탄'], 'straddling directly over his face while bracing her hands above and gazing down with flushed cheeks', ['sitting on face', 'facesitting', 'femdom'], {
    actors: 2, nsfw: true,
    en_char: { source: 'She is straddling over his face looking down confidently.', target: 'He is lying on his back beneath her hips.' },
  }),
  B('pose', 'pose_69', '69 상호 오럴', ['69 자세', '식스티나인', '서로 반대로 누워 오럴'], 'lying head-to-toe in an intertwined mutual 69 oral posture', ['69', 'oral'], {
    actors: 2, nsfw: true, pose_id: '1v1-69',
    en_char: { mutual: 'They are positioned head-to-toe in a mutual oral embrace.' },
  }),
  B('pose', 'pose_paizuri', '파이즈리(가슴 봉사)', ['파이즈리', '가슴치기', '가슴 사이에 끼우고', '가슴으로 봉사'], 'kneeling and pressing her breasts closely together with both hands while gazing upward', ['paizuri', 'breasts'], {
    actors: 2, nsfw: true, pose_id: '1v1-paizuri',
    en_char: { source: 'She is pressing her breasts together with both hands while looking up.', target: 'He is positioned closely in front of her chest.' },
  }),
  B('pose', 'pose_handjob', '수음(핸드잡)', ['수음', '핸드잡', '손으로 문지르며', '손으로 봉사'], 'sitting closely beside him guiding him gently with attentive finger placement', ['handjob'], {
    actors: 2, nsfw: true, pose_id: '1v1-handjob',
    en_char: { source: 'She is leaning in closely while wrapping her fingers gently around him.', target: 'He is seated beside her receiving her touch.' },
  }),
  B('pose', 'pose_footjob', '맨발·스타킹 풋잡', ['풋잡', '발로 비비며', '양 발바닥으로 봉사'], 'reclining back with her legs extended forward, pressing both soles smoothly together', ['footjob', 'soles'], {
    actors: 2, nsfw: true,
    en_char: { source: 'She is extending both legs forward and pressing her soles together.', target: 'He is positioned opposite her outstretched feet.' },
  }),
  B('pose', 'pose_sumata', '허벅지 스마타', ['스마타', '허벅지 사이에 끼우고 비비는', '비삽입 비비기'], 'straddling closely and rubbing her pressed inner thighs smoothly against him without penetration', ['sumata', 'thigh sex'], {
    actors: 2, nsfw: true,
  }),
  B('pose', 'pose_anal', '애널 체위', ['애널', '항문 삽입', '뒤쪽 삽입'], 'kneeling forward with her hips raised high and back tensely arched during anal', ['anal', 'arched back'], {
    actors: 2, nsfw: true, pose_id: '1v1-anal',
  }),
  B('pose', 'pose_spitroast', '양면 스핏로스트(1녀 2남)', ['스핏로스트', '양면 삽입', '앞뒤 동시 봉사', '앞뒤로 두 남자 사이'], 'on hands and knees centered cleanly between two men positioned at her front and behind her', ['spitroast', 'mmf threesome', '3p'], {
    actors: 3, nsfw: true, pose_id: '1v2-spitroast',
  }),
  B('pose', 'pose_yuri_trib', '백합 밀착(가위치기)', ['백합 가위치기', '트리바디즘', '두 여자가 다리 얽고'], 'lying entwined closely together with their legs interlocked and faces inches apart', ['yuri', 'tribadism', '2girls'], {
    actors: 2, nsfw: true,
    en_char: { mutual: 'She is entwined closely with the other woman with interlocked legs.' },
  }),
  B('pose', 'pose_solo_mast', '단독 자위', ['자위', '혼자 위로하며', '다리 사이로 손 넣은 단독'], 'reclining alone with one knee raised, one hand resting on her chest and the other between her thighs', ['female masturbation', 'solo'], {
    actors: 1, nsfw: true,
  }),
  B('pose', 'pose_shibari', '시바리 로프 결박', ['시바리', '로프 결박', '붉은 밧줄로 묶인', '본디지 구속'], 'neatly bound across her torso and wrists with intricate rope knots creating soft skindentation', ['shibari', 'bondage', 'bound'], {
    actors: 1, nsfw: true,
  }),
  B('pose', 'pose_tentacle', '촉수 휘감김', ['촉수 속박', '촉수에 감긴', '촉수 플레이'], 'entwined closely by glossy flexible tentacles coiling smoothly around her wrists, waist, and thighs', ['tentacles', 'tentacle sex'], {
    actors: 1, nsfw: true, pose_id: 'tentacle-wrap',
  }),
  B('pose', 'pose_pullout', '절정 직전 체외(풀아웃)', ['풀아웃', '체외사정', '질외사정', '빼고 싸는 순간', '풀링아웃'], 'pulling back right at climax with trembling thighs and warm flushed skin', ['pull out', 'cum on body'], {
    actors: 2, nsfw: true,
  }),
  B('pose', 'pose_afterglow', '사후 여운', ['사후 여운', '끝난 뒤 지쳐 누운', '사후 숨 고르기', '관계 후 여운'], 'lying tangled in rumpled sheets catching breath in warm quiet post-intimacy afterglow', ['after sex', 'afterglow'], {
    actors: 2, nsfw: true, pose_id: '1v1-after-embrace',
  }),

  // ================= 4. HANDS (팔·손·손가락 동작) =================
  B('hands', 'h_sheets', '시트 꽉 움켜쥐기', ['시트 꽉 잡고', '이불을 움켜쥐며', '침대 시트 잡은 손'], 'gripping the tangled bedsheets tightly with both hands', ['sheet grab']),
  B('hands', 'h_wall_brace', '벽·유리창에 양손 짚기', ['벽에 양손을 짚고', '유리창에 손바닥을 대고', '창문에 손 짚은'], 'pressing both palms flat against the surface for balance', ['hands on wall', 'against glass']),
  B('hands', 'h_cover_mouth', '한 손으로 입 가려 참기', ['입을 손으로 가리며', '소리 참으려 입 막고', '손등으로 입 가린'], 'pressing one hand lightly over her lips to stifle her voice', ['covering own mouth']),
  B('hands', 'h_cover_breasts', '두 팔로 가슴 가리기', ['가슴을 손으로 가리며', '부끄러워 양팔로 앞을 가리고'], 'crossing her forearms shyly over her chest to cover herself', ['covering breasts', 'covering self']),
  B('hands', 'h_skirt_hold', '치마자락 손으로 누르기', ['치마를 손으로 누르며', '들리는 치마자락을 급히 잡고'], 'pressing down the fluttering hem of her skirt with both hands', ['holding skirt']),
  B('hands', 'h_hair_tuck', '머리카락 귀 뒤로 넘기기', ['머리를 귀 뒤로 넘기며', '흘러내린 머리카락을 쓸어 넘기고'], 'gently tucking a loose strand of hair behind her ear', ['hair tuck', 'adjusting hair']),
  B('hands', 'h_tie_hair', '고무줄 입에 물고 머리 묶기', ['고무줄을 입에 물고 머리 묶는', '양손 올려 포니테일 묶으며'], 'raising both arms behind her head to tie her hair while holding a hairband between her lips', ['tying hair', 'arms up']),
  B('hands', 'h_arms_up', '양팔 머리 위로 올리기', ['양팔을 머리 위로 들고', '만세 자세로 팔 올리고', '겨드랑이 드러내며 팔 올린'], 'raising both arms gracefully above her head', ['arms up']),
  B('hands', 'h_behind_back', '양팔 등 뒤로 뒷짐', ['뒷짐을 지고', '양손을 등 뒤로 모으고', '등 뒤로 팔이 꺾인'], 'holding both hands neatly behind her back', ['arms behind back']),
  B('hands', 'h_behind_head', '머리 뒤로 깍지 끼기', ['머리 뒤에 깍지 끼고', '양손으로 뒤통수 받치고'], 'resting both hands clasped behind her head', ['arms behind head']),
  B('hands', 'h_crossed_arms', '팔짱 끼기', ['팔짱을 끼고', '도도하게 팔짱 낀'], 'folding her arms neatly across her chest', ['crossed arms']),
  B('hands', 'h_peace_sign', '손가락 브이(피스)', ['브이 포즈하며', '손가락으로 브이 그리고', '피스 사인'], 'making a playful V peace sign near her cheek', ['v', 'peace sign']),
  B('hands', 'h_reach_viewer', '카메라 쪽으로 손 내밀기', ['손을 이쪽으로 내밀며', '내 손을 잡으려 팔 뻗고'], 'reaching one open hand warmly toward the viewer', ['reaching towards viewer', 'outstretched hand']),
  B('hands', 'h_chin_rest', '손바닥에 턱 괴기', ['턱을 괴고', '한 손으로 턱을 받치고'], 'resting her chin thoughtfully in the palm of her hand', ['chin rest']),

  // ================= 5. LEGS (다리·허벅지·무릎·발) =================
  B('legs', 'leg_spread', '다리 넓게 벌리기', ['다리를 활짝 벌리고', '양다리를 넓게 벌린 채', '엠자 다리'], 'parting her legs wide open', ['spread legs']),
  B('legs', 'leg_lock', '상대 허리에 양다리 감기', ['레그락', '허리에 다리를 꼭 감고', '발목 교차해 허리 감싼'], 'wrapping both legs tightly around his waist with ankles hooked behind', ['legs wrapped around waist', 'leg lock']),
  B('legs', 'leg_one_up', '한쪽 다리 높게 들기', ['한쪽 다리만 높게 들고', '다리 한쪽을 들어 올린'], 'lifting one leg high to the side', ['leg lift', 'one leg up']),
  B('legs', 'leg_knees_together', '무릎 안쪽으로 모으기', ['무릎을 안쪽으로 모으고', '수줍게 내반슬로 다리 모아', '허벅지를 꼭 붙이고'], 'pressing her knees and inner thighs shyly together', ['knees together feet apart', 'pigeon-toed']),
  B('legs', 'leg_curled_toes', '쾌감·긴장으로 오므린 발끝', ['발가락을 꽉 오므리며', '발끝을 잔뜩 움츠리고', '긴장해 발끝이 말린'], 'curling her bare toes tightly in tension', ['curled toes']),
  B('legs', 'leg_bare_soles', '맨발 발바닥 노출', ['맨발 발바닥을 보이며', '고운 발바닥이 드러난'], 'displaying the soft bare soles of her feet clearly toward the camera', ['barefoot', 'soles', 'foot focus']),
  B('legs', 'leg_dangling_shoe', '발끝에 신발 대롱대롱', ['구두를 발끝에 대롱대롱 걸치고', '슬리퍼가 발끝에서 벗겨질 듯'], 'dangling one half-slipped shoe loosely from the tip of her toes', ['dangling shoe', 'shoe dangle']),

  // ================= 6. INTER (2인+ 물리·감정 상호작용 — en_char 완비) =================
  B('inter', 'int_hair_pull', '머리채 잡기·당기기', ['머리채 잡기', '머리카락을 움켜쥐고', '머리채를 잡아 고개 젖힌', '뒤에서 머리 당기며'], 'with her head tilted back by a firm grip in her hair', ["grabbing another's hair", 'hair pull'], {
    actors: 2,
    en_char: { source: 'He is gripping a handful of her hair and pulling gently back.', target: 'Her hair is being gripped firmly, tilting her head backward.' },
  }),
  B('inter', 'int_wrists_pin', '양손목 제압하기', ['양손목 제압', '손목을 잡아 머리 위로 누르고', '두 손목을 한 손으로 붙잡힌'], 'with both of her wrists pinned firmly above her head', ['wrist grab', 'wrists pinned'], {
    actors: 2,
    en_char: { source: 'He is pinning both of her wrists firmly with his hands.', target: 'Both of her wrists are pinned helplessly in place.' },
  }),
  B('inter', 'int_chin_grab', '턱 잡고 고개 들리기', ['턱을 잡고 고개를 들려', '손가락으로 턱 끝을 들어 올리며', '턱 잡힌 채 눈 마주치며'], 'with her chin gently tilted upward by fingers beneath her jaw', ['chin grab'], {
    actors: 2,
    en_char: { source: 'He is lifting her chin gently with his fingers.', target: 'Her chin is being tilted upward to meet his gaze.' },
  }),
  B('inter', 'int_kabedon', '벽치기 가두기(카베동)', ['카베동', '벽에 가두고 한 손 짚어', '벽과 팔 사이에 갇힌'], 'cornered closely against the wall with an arm braced beside her head', ['kabedon', 'against wall'], {
    actors: 2,
    en_char: { source: 'He is leaning forward bracing one palm on the wall beside her head.', target: 'She is standing backed closely against the wall looking up.' },
  }),
  B('inter', 'int_deep_kiss', '깊은 키스·입맞춤', ['딥키스', '깊은 키스를 나누며', '혀가 얽히는 키스', '열정적으로 입 맞추며'], 'sharing a passionate deep kiss with faces pressed closely together', ['kiss', 'french kiss'], {
    actors: 2,
    en_char: { mutual: 'They are locked in a passionate deep kiss with eyes half-closed.' },
  }),
  B('inter', 'int_neck_kiss', '목덜미·귀 깨물기 키스', ['목덜미에 입 맞추며', '귓불을 살짝 깨물며', '뒤에서 목선에 키스'], 'having the sensitive side of her neck and ear softly kissed from behind', ['neck kiss', 'biting ear'], {
    actors: 2,
    en_char: { source: 'He is leaning in closely to kiss the side of her neck.', target: 'She is tilting her head aside as her neck is kissed.' },
  }),
  B('inter', 'int_back_hug', '뒤에서 꼭 껴안기(백허그)', ['백허그', '뒤에서 꼭 껴안고', '등 뒤에서 허리를 감싸 안은'], 'embraced warmly from behind with arms wrapped tightly around her waist', ['hug from behind', 'close embrace'], {
    actors: 2,
    en_char: { source: 'He is embracing her closely from behind around her waist.', target: 'She is being held tightly in a warm embrace from behind.' },
  }),
  B('inter', 'int_front_hug', '정면 밀착 포옹', ['정면으로 꼭 안고', '가슴에 얼굴 묻고 포옹', '서로 꽉 껴안은'], 'wrapped in a tight front-to-front embrace', ['hug', 'close embrace'], {
    actors: 2,
    en_char: { mutual: 'They are holding each other tightly in a close embrace.' },
  }),
  B('inter', 'int_fingers_lock', '열 손가락 깍지 끼기', ['손깍지를 꼭 끼고', '손가락을 얽어 맞잡은', '깍지 낀 두 손'], 'with their fingers tightly interlaced together', ['interlocked fingers', 'holding hands'], {
    actors: 2,
    en_char: { mutual: 'Their fingers are tightly interlaced together.' },
  }),
  B('inter', 'int_grope_breast', '뒤에서 가슴 감싸 애무', ['가슴을 손으로 주무르며', '뒤에서 양손으로 가슴을 감싸 쥐고', '옷 위로 가슴 애무'], 'with hands cupping and squeezing her breasts closely', ["grabbing another's breast", 'groping'], {
    actors: 2, nsfw: true,
    en_char: { source: 'He is reaching around to cup and squeeze her breasts.', target: 'Her breasts are being cupped and squeezed firmly.' },
  }),
  B('inter', 'int_grab_hips', '골반·허리 양손으로 꽉 잡기', ['골반을 양손으로 꽉 잡고', '허리를 단단히 움켜쥔'], 'with firm hands gripping both sides of her waist and hips', ['grabbing waist', 'hip grab'], {
    actors: 2,
    en_char: { source: 'He is gripping her waist and hips firmly with both hands.', target: 'Her waist is held securely by both of his hands.' },
  }),
  B('inter', 'int_princess_carry', '공주님 안기', ['공주님 안기로 안아 올린', '두 팔로 번쩍 안아 들고'], 'cradled off the ground in a romantic princess carry with her arms around his neck', ['princess carry'], {
    actors: 2,
    en_char: { source: 'He is carrying her effortlessly in both arms.', target: 'She is being carried in his arms with her hands around his shoulders.' },
  }),
  B('inter', 'int_lap_pillow', '다정한 무릎베개', ['무릎베개를 해주며', '무릎 위에 머리를 눕히고 쓰다듬는'], 'resting peacefully on a soft lap pillow while having hair gently stroked', ['lap pillow', 'headpat'], {
    actors: 2,
    en_char: { source: 'She is sitting calmly offering her lap as a pillow while stroking hair.', target: 'He is lying comfortably with his head resting on her lap.' },
  }),
  B('inter', 'int_headpat', '머리 쓰다듬기', ['머리를 다정하게 쓰다듬으며', '쓰담쓰담 받는'], 'having the top of her head gently patted with an affectionate hand', ['headpat'], {
    actors: 2,
    en_char: { source: 'He is resting a gentle hand on her head to pat her hair.', target: 'She is leaning softly into the hand patting her head.' },
  }),
  B('inter', 'int_undress_other', '상대 옷 벗기기·단추 풀기', ['상대가 옷을 벗겨주며', '단추와 리본을 풀어 헤치는 손길', '치마를 들춰 올리는 손'], 'having her clothing slowly loosened and slipped open by another pair of hands', ['undressing another'], {
    actors: 2, nsfw: true,
    en_char: { source: 'He is loosening and slipping her clothes off with his hands.', target: 'Her outfit is being pulled open and undressed.' },
  }),

  // ================= 7. EXPR (시선·눈·입·호흡·감정) =================
  B('expr', 'e_lookback', '어깨 너머 뒤돌아보는 시선', ['뒤돌아보며', '고개만 돌려 뒤를 보며', '어깨 너머로 쳐다보는'], 'glancing back over her shoulder', ['looking back']),
  B('expr', 'e_lookup', '치켜뜬 올려다보기', ['올려다보며', '눈을 치켜뜨고 올려보며', '아래에서 위로 응시'], 'gazing upward through long eyelashes with upturned eyes', ['looking up', 'upturned eyes']),
  B('expr', 'e_viewer', '정면 아이컨택', ['정면 응시', '카메라와 눈을 맞추며', '똑바로 쳐다보며'], 'making direct eye contact straight toward the viewer', ['looking at viewer']),
  B('expr', 'e_shy_avert', '수줍은 시선 회피', ['부끄러워 시선을 피하며', '눈을 옆으로 돌리고 수줍어하는', '당황해 눈 못 마주치는'], 'averting her gaze shyly to the side with a flustered expression', ['averting eyes', 'embarrassed']),
  B('expr', 'e_half_languid', '반쯤 감은 나른한 눈', ['반쯤 감은 눈으로', '나른하고 몽롱한 눈빛', '베드룸 아이즈'], 'gazing through half-closed languid bedroom eyes', ['half-closed eyes', 'bedroom eyes']),
  B('expr', 'e_tears', '촉촉히 맺힌 눈물', ['눈물', '눈물 맺힌', '눈물이 그렁그렁 맺혀', '울먹이며 눈시울이 젖은', '눈가에 눈물 고인'], 'with glossy tears welling softly at the corners of her eyes', ['tears', 'tearing up']),
  B('expr', 'e_heart_eyes', '분홍빛 하트 동공', ['하트눈', '하트눈이 되어', '눈동자에 하트가 뜬'], 'with glowing heart-shaped pupils in her eyes', ['heart-shaped pupils']),
  B('expr', 'e_ecstasy', '초점 풀린 절정(토로가오)', ['초점이 풀린 황홀한 얼굴', '토로가오', '아헤가오', '쾌감에 넋이 나간 표정', '절정 표정'], 'with glazed unfocused eyes and an expression of overwhelming bliss', ['torogao', 'ahegao', 'glazed eyes'], { nsfw: true }),
  B('expr', 'e_blush_deep', '귀까지 달아오른 홍조', ['홍조', '얼굴이 새빨갛게 달아올라', '짙은 홍조를 띠며', '볼이 발그레해진'], 'with a deep rosy blush spreading across her cheeks and ears', ['blush', 'deep blush']),
  B('expr', 'e_bite_lip', '아랫입술 깨물며 참기', ['입술 깨물기', '아랫입술을 깨물며', '신음을 참으려 입술 깨문'], 'biting her lower lip softly while holding back', ['biting own lip']),
  B('expr', 'e_pant_breath', '거친 숨과 살짝 벌린 입', ['거친 숨', '거친 숨을 몰아쉬며', '숨을 몰아쉬며', '입을 살짝 벌리고 헐떡이며', '가쁜 숨을 몰아쉬며', '거친 호흡으로'], 'with lips parted in soft breathless gasps', ['open mouth', 'heavy breathing']),
  B('expr', 'e_saliva', '입가·혀끝 투명한 타액', ['입가에 침이 살짝 흐르고', '혀를 살짝 내밀며'], 'with her tongue slightly visible and a thin glossy trail at the corner of her lips', ['saliva', 'tongue out'], { nsfw: true }),
  B('expr', 'e_smug', '여유롭고 도발적인 스머그 미소', ['도발적인 미소를 지으며', '스머그 표정으로', '비웃듯 여유롭게 웃으며'], 'wearing a confident teasing smirk', ['smug', 'smirk', 'teasing smile']),
  B('expr', 'e_disdain', '차갑게 내려다보는 경멸·매도 눈빛', ['경멸하듯 차갑게 내려다보며', '한심하다는 눈빛으로 깔보며', '매도하는 표정'], 'looking down with a cold disdainful gaze', ['disgust', 'looking down', 'gesugao']),
  B('expr', 'e_gentle_smile', '다정하고 따뜻한 미소', ['따뜻하게 미소 지으며', '부드럽게 웃으며', '상냥한 미소'], 'smiling warmly with a gentle affectionate expression', ['smile', 'gentle smile']),
  B('expr', 'e_pout', '볼 부풀린 뾰로통 표정', ['볼을 뾰로통하게 부풀리며', '삐진 표정으로 입 내밀고'], 'puffing her cheeks slightly in a cute sulky pout', ['pout']),

  // ================= 8. CLOTH_STATE (착의 방식·반탈의·착의 붕괴) =================
  B('cloth_state', 'c_nude', '실오라기 없는 완전 전라', ['완전 전라로', '알몸 상태로', '실오라기 하나 없이 나체로'], 'completely bare and unclothed with smooth glowing skin', ['nude', 'completely nude'], { nsfw: true }),
  B('cloth_state', 'c_half_undressed', '반탈의·흐트러진 착의', ['반탈의 상태로', '옷이 반쯤 벗겨져 흐트러진', '어설프게 벗다 만 옷차림'], 'in a disheveled half-undressed outfit with straps slipping loose', ['partially undressed', 'disheveled'], { nsfw: true }),
  B('cloth_state', 'c_unbuttoned', '단추 풀려 벌어진 앞섶', ['셔츠 단추가 풀려 가슴골이 드러난', '앞섶이 헤쳐진 채'], 'with the front buttons undone revealing her collarbone and cleavage', ['unbuttoned', 'open shirt', 'cleavage']),
  B('cloth_state', 'c_shirt_lift', '상의를 가슴 위로 걷어 올림', ['셔츠를 가슴 위로 걷어 올리고', '상의를 말아 올려 배와 가슴을 드러낸'], 'with her top pulled high up above her chest', ['shirt lift', 'clothes lift'], { nsfw: true }),
  B('cloth_state', 'c_strap_slip', '한쪽 어깨끈 흘러내림', ['어깨끈이 한쪽 팔로 흘러내리고', '슬립 끈이 어깨 아래로 떨어진'], 'with one thin shoulder strap slipping loosely down her upper arm', ['strap slip', 'off shoulder']),
  B('cloth_state', 'c_skirt_lift', '치마 들추기', ['치마를 허리까지 들추고', '주름치마가 위로 말려 올라간'], 'with her skirt lifted high around her waist', ['skirt lift']),
  B('cloth_state', 'c_panties_aside', '속옷 벗지 않고 옆으로 젖힘', ['팬티를 옆으로 살짝 젖힌 채', '속옷을 입은 채 옆으로만 밀어놓고'], 'with her underwear still worn but pushed neatly aside', ['panties aside'], { nsfw: true }),
  B('cloth_state', 'c_panty_one_leg', '한쪽 다리에 걸린 속옷', ['팬티가 한쪽 허벅지에 걸려 있고', '발목에 속옷이 대롱대롱 걸린'], 'with her removed underwear dangling around one thigh and ankle', ['panties around one leg'], { nsfw: true }),
  B('cloth_state', 'c_wet_sheer', '물에 젖어 속살 비치는 시스루', ['비나 물에 흠뻑 젖어 속살이 비치는', '젖은 옷이 살결에 투명하게 달라붙은'], 'in soaked fabric clinging transparently to every contour of her skin', ['wet clothes', 'see-through', 'clinging fabric']),
  B('cloth_state', 'c_torn_stockings', '올이 나가 찢어진 스타킹', ['스타킹이 찢어져 살결이 드러난', '올 나간 팬티스타킹 차림'], 'wearing ripped sheer pantyhose with runs exposing her skin beneath', ['torn pantyhose', 'torn thighhighs']),
  B('cloth_state', 'c_boyfriend_shirt', '맨몸에 헐렁한 와이셔츠 한 장', ['맨몸에 남자 와이셔츠만 걸치고', '속옷 없이 큰 셔츠 하나만 입은'], 'wearing only an oversized unbuttoned white dress shirt over bare skin', ['oversized shirt', 'naked shirt'], { nsfw: true }),
  B('cloth_state', 'c_naked_apron', '알몸 에이프런(앞치마)', ['알몸에 앞치마만 두르고', '맨살에 에이프런만 입은'], 'wearing nothing but a tied apron leaving her sides and back bare', ['naked apron'], { nsfw: true }),

  // ================= 9. BODY_FX (피부·땀·열기·살눌림·체액) =================
  B('body_fx', 'fx_sweat_gloss', '땀방울 맺힌 윤기 피부', ['땀방울이 송골송골 맺혀 반짝이는 피부', '쇄골을 타고 땀이 흐르는', '윤기 나는 피부'], 'with fine beads of sweat glistening across her collarbone and warm skin', ['sweat', 'shiny skin', 'wet skin']),
  B('body_fx', 'fx_wet_hair_cling', '젖은 머리카락 뺨·목 밀착', ['젖은 머리카락이 목과 뺨에 달라붙어', '땀에 젖은 앞머리가 붙은'], 'with damp strands of hair clinging softly to her neck and flushed cheeks', ['wet hair']),
  B('body_fx', 'fx_steam_heat', '모락모락 피어오르는 체온 열기', ['달아오른 몸에서 하얀 김이 피어오르고', '수증기와 열기가 감도는'], 'with soft wisps of warm steam rising gently from her heated skin', ['steam', 'steaming body']),
  B('body_fx', 'fx_skindentation', '스타킹·로프에 부드럽게 눌린 살자국', ['허벅지 살이 스타킹 밴드에 볼록 눌리고', '끈에 눌린 부드러운 살자국'], 'with realistic soft skindentation where tight bands press into her plush thighs', ['skindentation']),
  B('body_fx', 'fx_hickey_marks', '목선·허벅지 은밀한 키스마크', ['목덜미에 붉은 키스마크가 남고', '살결에 남은 입맞춤 흔적'], 'with subtle rosy kiss marks visible along her neck and inner collarbone', ['kiss mark', 'bite mark'], { nsfw: true }),
  B('body_fx', 'fx_water_drops', '샤워 직후 투명한 물방울', ['방금 물에서 나와 물방울이 구르는', '온몸에 투명한 물기가 맺힌'], 'covered in crystal-clear water droplets trickling down her skin', ['water drop', 'wet']),
  B('body_fx', 'fx_cum_body', '피부 위 반짝이는 체액 흔적', ['배와 가슴 위에 체액이 흐르고', '허벅지를 타고 정액이 흘러내리는', '체액으로 젖은 살결'], 'with glistening white fluid trailing across her flushed stomach and thighs', ['cum', 'cum on body', 'pussy juice'], { nsfw: true }),
  B('body_fx', 'fx_cum_face', '얼굴·입가에 묻은 흔적', ['얼굴과 뺨에 묻은', '얼싸 흔적', '입가로 흘러내리는'], 'with thick glossy fluid splattered across her flushed cheeks and lips', ['facial', 'cum on face'], { nsfw: true }),
  B('body_fx', 'fx_after_drip', '체내에서 흘러나오는 사후 흔적', ['질내사정 직후 흘러내리는', '허벅지 사이로 흐르는 사후 흔적', '질싸 여운'], 'with warm fluid overflowing softly down her trembling inner thighs', ['cumdrip', 'cum in pussy'], { nsfw: true }),

  // ================= 10. PROP_ACT (소품·오브젝트 조작) =================
  B('prop_act', 'p_mirror_selfie', '스마트폰 거울 셀카 촬영', ['스마트폰을 들고 거울 셀카를 찍으며', '거울 보며 폰으로 촬영하는'], 'holding up a smartphone in one hand to snap a mirror selfie', ['smartphone', 'mirror selfie', 'holding phone']),
  B('prop_act', 'p_high_selfie', '한 팔 뻗어 하이앵글 셀카', ['한 팔을 뻗어 위에서 셀카 찍는', '셀카 구도로 카메라를 든'], 'extending one arm toward the camera in a close selfie perspective', ['selfie']),
  B('prop_act', 'p_adjust_glasses', '손가락으로 안경테 고쳐 쓰기', ['안경을 손가락으로 살짝 올리며', '안경 너머로 바라보며 테를 잡은'], 'lightly pushing the bridge of her glasses up with one fingertip', ['adjusting eyewear', 'glasses']),
  B('prop_act', 'p_hug_pillow', '베개 가슴에 꼭 끌어안기', ['베개를 두 팔로 꼭 끌어안고', '베개에 얼굴을 반쯤 묻은 채'], 'hugging a soft pillow tightly against her chest', ['hugging pillow', 'pillow']),
  B('prop_act', 'p_hold_umbrella', '우산 쓰고 서 있기', ['투명 우산을 쓰고', '우산 손잡이를 두 손으로 쥐고'], 'holding a clear umbrella overhead while sheltered beneath it', ['umbrella', 'holding umbrella']),
  B('prop_act', 'p_collar_leash', '목줄·초커 착용', ['목에 가죽 초커와 목줄을 차고', '목줄이 앞으로 당겨진 채'], 'wearing a snug collar around her neck with a taut leash attached', ['collar', 'leash'], { nsfw: true }),
  B('prop_act', 'p_blindfold', '천으로 두 눈 가린 안대', ['안대로 눈이 가려진 채', '리본으로 두 눈을 묶인'], 'wearing a soft fabric blindfold tied neatly over both eyes', ['blindfold']),

  // ================= 11. SETTING (장소·실내외 배경) =================
  B('setting', 's_bed_messy', '구겨진 시트의 침대 위', ['침대 위에서', '흐트러진 침실 시트 위', '푹신한 매트리스 위에서'], 'on messy rumpled bedsheets in an intimate bedroom', ['on bed', 'bedroom', 'bed sheet']),
  B('setting', 's_sofa', '푹신한 거실 소파', ['거실 소파 위에서', '소파 쿠션에 기대어', '카우치 소파에서'], 'against plush cushions on a cozy living-room sofa', ['on couch', 'couch', 'living room']),
  B('setting', 's_bathroom', '김 서린 타일 욕실·샤워부스', ['김 서린 욕실에서', '유리 샤워부스 안에서', '욕조 안에서'], 'inside a steamy tiled bathroom glistened with moisture', ['bathroom', 'shower', 'steam']),
  B('setting', 's_onsen', '밤의 야외 노천 온천', ['노천 온천탕 안에서', '김 피어오르는 야외 온천 바위에 기대'], 'immersed in a steaming outdoor stone hot spring surrounded by mist', ['onsen', 'hot spring']),
  B('setting', 's_hotel_window', '고층 호텔 통유리창 앞', ['고급 호텔 객실 통유리창 앞에서', '야경이 보이는 호텔 방'], 'inside a dim luxury hotel suite beside floor-to-ceiling glass windows', ['hotel room', 'window']),
  B('setting', 's_classroom', '방과 후 텅 빈 교실 책상', ['방과 후 빈 교실에서', '교실 창가 책상 위에서'], 'inside a quiet after-school classroom among wooden desks', ['classroom', 'school desk']),
  B('setting', 's_infirmary', '흰 커튼 친 보건실 침대', ['보건실 커튼 안 침대에서', '양호실 침대 위'], 'on a crisp white infirmary bed surrounded by drawn privacy curtains', ['infirmary', 'curtains']),
  B('setting', 's_fitting_room', '좁은 탈의실·피팅룸 커튼 안', ['좁은 피팅룸 거울 앞에서', '탈의실 커튼 뒤 은밀한 공간에서'], 'inside a cramped mirrored fitting room behind a drawn curtain', ['dressing room', 'curtains', 'mirror']),
  B('setting', 's_car_backseat', '주차된 차 안 뒷좌석', ['차 뒷좌석 좁은 공간에서', '어두운 자동차 실내에서'], 'in the cramped dim backseat of a parked car', ['car interior', 'backseat']),
  B('setting', 's_train', '흔들리는 전철·지하철 객실', ['전철 안에서', '지하철 손잡이를 잡고', '기차 창가 좌석에서'], 'inside a passenger train cabin with hand straps and window reflections', ['train interior']),
  B('setting', 's_office', '야근 중인 조용한 사무실', ['밤늦은 사무실 책상에서', '오피스 의자 위에서'], 'in a quiet late-night office beside a desk and swivel chair', ['office', 'office chair']),
  B('setting', 's_rooftop', '바람 부는 학교 옥상 펜스', ['학교 옥상 철망 앞에서', '탁 트인 옥상 난간에서'], 'on a breezy rooftop beside chain-link fencing overlooking the sky', ['rooftop', 'chain-link fence']),
  B('setting', 's_beach', '햇살 부서지는 여름 해변', ['에메랄드빛 여름 바닷가에서', '해변 모래사장 위에서'], 'along a sunlit sandy beach with gentle ocean waves sparkling behind', ['beach', 'ocean']),
  B('setting', 's_pool_night', '물결 반짝이는 야간 수영장', ['밤 수영장 물속에서', '수영장 풀사이드에 걸터앉아'], 'at the edge of a glowing swimming pool with rippling water reflections', ['pool', 'poolside']),
  B('setting', 's_alley_night', '비 내리는 네온 뒷골목', ['어두운 밤 뒷골목에서', '네온 불빛 비치는 골목길 구석'], 'tucked inside a secluded wet urban back alley at night', ['alley', 'night']),

  // ================= 12. LIGHT (조명·날씨·시간대·V5 특수효과) =================
  B('light', 'l_sunset', '따뜻한 황금빛 노을·매직아워', ['노을', '노을빛', '석양', '창밖 노을빛을 받으며', '황금빛 석양이 스며드는', '일몰 매직아워 조명'], 'bathed in warm golden-hour sunset light streaming through sheer curtains', ['sunset', 'golden hour', 'warm lighting']),
  B('light', 'l_morning', '투명한 아침 햇살과 먼지 입자', ['아침 햇살', '상쾌한 아침 햇살 속에서', '커튼 사이로 햇빛이 쏟아지는'], 'drenched in soft bright morning sunlight with floating dust motes', ['sunlight', 'morning', 'light particles']),
  B('light', 'l_rim_back', '실루엣 살리는 역광 림라이트', ['역광', '림라이트', '강렬한 역광을 받아', '머리카락 윤곽이 빛나는 림라이트'], 'outlined by glowing dramatic rim backlighting along her hair and shoulders', ['backlighting', 'rim lighting']),
  B('light', 'l_dim_mood', '어둑하고 은은한 침실 무드등', ['무드등', '어둑한 무드등 불빛 아래', '은은하고 따뜻한 실내 간접조명'], 'illuminated by dim warm bedside ambient lighting and soft deep shadows', ['dim lighting', 'moody lighting']),
  B('light', 'l_moonlight', '창가로 스며드는 차가운 달빛', ['달빛', '달빛 아래', '월광', '푸른 달빛이 비치는 한밤중', '은빛 월광 아래'], 'washed in cool silvery moonlight filtering quietly through the night window', ['moonlight', 'night']),
  B('light', 'l_neon_city', '창밖 화려한 도시 야경·네온광', ['도시 야경', '네온광', '네온 불빛', '창밖 네온사인과 도시 야경 불빛', '마천루 야경 반사광 속에서'], 'lit by colorful glowing city night lights and soft neon reflections', ['neon lights', 'city lights', 'night']),
  B('light', 'l_blinds', '블라인드 줄무늬 그림자', ['창문 블라인드 줄무늬 그림자가 드리운', '창살 그림자 조명'], 'patterned with crisp Venetian-blind shadow stripes across her figure', ['caustics', ' dappled sunlight']),
  B('light', 'l_rain_window', '창유리 타고 흐르는 빗방울', ['비 오는 창가에서', '빗방울 맺힌 유리창 너머 습한 분위기'], 'framed by raindrops trickling down a misty windowpane in cool ambient light', ['rain', 'window']),
  B('light', 'l_cherry_petals', '흩날리는 벚꽃잎 바람', ['분홍빛 벚꽃잎이 바람에 흩날리며', '꽃잎 날리는 봄바람 속에서'], 'surrounded by delicate pink cherry-blossom petals drifting in the breeze', ['cherry blossoms', 'petals', 'wind']),
  B('light', 'l_v5_vn_cg', '미연시 이벤트 CG 고밀도 연출', ['미연시 이벤트 CG 느낌으로', '비주얼 노벨 일러스트 풍 고밀도 채색'], 'rendered in polished visual-novel event CG lighting with rich depth and shading', ['visual novel cg', 'high complexity', 'depthness']),

  // ================= 13. DIALOGUE (V5 말풍선·대사 렌더링) =================
  B('dialogue', 'dlg_heart_moan', '하트 말풍선 숨소리', ['하트 말풍선 띄우며', '짧은 숨소리 말풍선'], 'with a small floating speech bubble showing a heart mark', ['speech bubble', 'heart']),
  B('dialogue', 'dlg_wait_stop', '"잠깐만..." 수줍은 말풍선', ['잠깐만이라고 말하며', '기다려 달라는 말풍선 대사'], 'with a speech bubble reading "Wait..."', ['speech bubble', 'english text']),
];

// ================= DYNAMIC "{X}" GRAMMAR FRAMES (42,275 Codex Noun Multiplier) =================
const GRAMMAR_FRAMES = [
  // 1. Clothing frames (arg: "clothing")
  F('cloth_state', 'frm_cloth_wear', 'clothing', ['{X}을 입고', '{X}를 입고', '{X} 차림으로', '{X}을 착용하고', '{X}를 착용한'], 'dressed neatly in {X}', []),
  F('cloth_state', 'frm_cloth_half_off', 'clothing', ['{X}을 반쯤 벗고', '{X}를 반쯤 벗고', '{X}이 반쯤 벗겨진', '{X}가 반쯤 흘러내린', '반쯤 벗은 {X}'], 'partially undressed in a disheveled {X}', ['partially undressed', 'disheveled'], true),
  F('cloth_state', 'frm_cloth_wet_see', 'clothing', ['{X}이 물에 흠뻑 젖어 비치는', '{X}가 흠뻑 젖어 비치는', '비에 젖어 살결이 비치는 {X}', '물에 젖은 {X}을 입고', '땀에 젖은 {X}'], 'with her soaked {X} clinging transparently to her skin', ['wet clothes', 'see-through']),
  F('cloth_state', 'frm_cloth_unbutton', 'clothing', ['{X} 단추를 풀고', '{X} 앞섶을 풀어 헤치고', '단추가 풀린 {X}', '지퍼를 내린 {X}'], 'wearing {X} undone at the front to expose her skin', ['unbuttoned', 'open clothes']),
  F('cloth_state', 'frm_cloth_lifted', 'clothing', ['{X}을 위로 걷어 올리고', '{X}를 허리까지 들추고', '위로 말려 올라간 {X}', '{X} 자락을 들어 올린'], 'with her {X} lifted up high', ['clothes lift']),
  F('cloth_state', 'frm_cloth_pulled_down', 'clothing', ['{X}을 아래로 내리고', '{X}를 골반까지 내린 채', '반쯤 내려간 {X}'], 'with her {X} pulled halfway down', ['clothes pull'], true),
  F('cloth_state', 'frm_cloth_torn', 'clothing', ['찢어진 {X}을 입고', '올이 나가 찢어진 {X}', '{X}이 찢어져 살결이 드러난'], 'wearing torn tattered {X} exposing glimpses of skin beneath', ['torn clothes']),
  F('cloth_state', 'frm_cloth_tight', 'clothing', ['몸매가 드러나는 타이트한 {X}', '몸에 딱 달라붙는 {X}을 입고', '꽉 끼는 {X}'], 'wearing a form-fitting tight {X} accentuating her body contours', ['tight clothes']),
  F('cloth_state', 'frm_cloth_oversized', 'clothing', ['헐렁한 오버핏 {X}을 걸치고', '맨몸에 큰 {X}만 걸친'], 'draped in a loose oversized {X}', ['oversized clothes']),
  F('cloth_state', 'frm_cloth_only', 'clothing', ['맨몸에 {X}만 걸치고', '알몸에 {X} 하나만 착용한', '{X}만 입은 채 다 벗고'], 'wearing nothing else except {X} over her bare body', ['partially undressed'], true),
  F('cloth_state', 'frm_cloth_without', 'clothing', ['{X} 없이', '{X}을 벗은 채', '{X}를 안 입고'], 'without {X}', []),
  F('cloth_state', 'frm_cloth_grab_hem', 'clothing', ['{X} 자락을 손으로 꼭 쥐고', '{X} 끝을 살짝 붙잡고'], 'lightly clutching the hem of her {X} with her fingers', ['clothes grab']),

  // 2. Prop & Equipment frames (arg: "prop")
  F('prop_act', 'frm_prop_hold_one', 'prop', ['{X}을 한 손에 들고', '{X}를 손에 쥐고', '{X}을 들고 있는'], 'holding {X} cleanly in her hand', ['holding']),
  F('prop_act', 'frm_prop_hold_both', 'prop', ['{X}을 두 손으로 꼭 쥐고', '{X}를 양손으로 받쳐 들고', '양손으로 {X}을 잡고'], 'holding {X} carefully with both hands', ['holding']),
  F('prop_act', 'frm_prop_hug', 'prop', ['{X}을 가슴에 꼭 끌어안고', '{X}를 품에 안은 채'], 'hugging {X} closely against her chest', ['hugging object']),
  F('prop_act', 'frm_prop_mouth', 'prop', ['{X}을 입에 물고', '{X}를 입술 사이에 문 채'], 'holding {X} delicately between her lips', ['object in mouth']),
  F('prop_act', 'frm_prop_hide_face', 'prop', ['{X}으로 얼굴을 반쯤 가리고', '{X} 뒤에 수줍게 얼굴을 숨긴'], 'hiding the lower half of her face shyly behind {X}', ['covering face']),
  F('prop_act', 'frm_prop_aim', 'prop', ['{X}을 정면으로 겨누며', '{X}를 휘두르는 자세로'], 'brandishing {X} dynamically toward the foreground', ['holding weapon']),
  F('prop_act', 'frm_prop_beside', 'prop', ['옆에 {X}을 놓아두고', '바닥에 떨어진 {X}과 함께'], 'with {X} resting nearby in the scene', []),

  // 3. Anatomy & Body-part frames (arg: "anatomy")
  F('hands', 'frm_anat_touch', 'anatomy', ['{X}을 손으로 감싸고', '{X}에 손을 얹고', '{X}을 살짝 만지며'], 'resting a hand gently against her {X}', []),
  F('body_fx', 'frm_anat_sweat', 'anatomy', ['{X}을 타고 땀방울이 흐르는', '{X}이 땀으로 반짝이는'], 'with glistening beads of sweat trailing along her {X}', ['sweat']),
  F('body_fx', 'frm_anat_flushed', 'anatomy', ['{X}까지 붉게 달아오른', '{X}에 발그레 홍조가 번진'], 'with a warm rosy flush spreading across her {X}', ['blush']),
  F('pov', 'frm_anat_focus', 'anatomy', ['{X}에 포커스를 맞춘 클로즈업', '{X}이 강조된 구도'], 'framed to emphasize her {X} in sharp focus', ['close-up']),
  F('inter', 'frm_anat_kiss', 'anatomy', ['{X}에 다정하게 입 맞추며', '{X}에 키스 받는'], 'receiving a tender kiss directly upon her {X}', ['kiss']),

  // 4. Setting & Furniture frames (arg: "setting")
  F('setting', 'frm_set_on', 'setting', ['{X} 위에서', '{X} 위에 올라가'], 'positioned atop {X}', []),
  F('setting', 'frm_set_inside', 'setting', ['{X} 안에서', '조용한 {X} 내부에서', '어둑한 {X} 속에서'], 'inside an atmospheric {X}', []),
  F('setting', 'frm_set_lean', 'setting', ['{X}에 기대어', '{X} 구석에 몸을 기대고'], 'leaning closely against {X}', []),
  F('setting', 'frm_set_window', 'setting', ['{X} 창가에서', '햇살 드는 {X} 창문 옆에서'], 'right beside a bright window inside {X}', ['window']),
  F('setting', 'frm_set_floor', 'setting', ['{X} 바닥에 앉아', '{X} 바닥 위에서'], 'down on the floor of {X}', ['on floor']),

  // 5. Hair, Eyewear, Footwear frames
  F('body_fx', 'frm_hair_wind', 'hair', ['바람에 {X}이 흩날리며', '살랑이는 {X}'], 'with her {X} flowing gracefully in a soft breeze', ['floating hair', 'wind']),
  F('body_fx', 'frm_hair_wet', 'hair', ['물에 젖은 {X}이 달라붙어', '촉촉하게 젖은 {X}'], 'with damp {X} clinging softly along her neck and shoulders', ['wet hair']),
  F('prop_act', 'frm_eye_over', 'eyewear', ['{X} 너머로 바라보며', '살짝 내려쓴 {X} 위로 눈을 맞추며'], 'peering directly over the rim of her {X}', ['eyewear']),
  F('cloth_state', 'frm_foot_half', 'footwear', ['{X}이 반쯤 벗겨진 채', '한쪽 {X}만 벗고'], 'with one of her {X} half-slipped off her foot', []),
];

// ================= KOREAN MODIFIERS (Intensity / Speed / Attitude / Negation / Spatial) =================
const MODIFIERS = [
  M('intensity', 'mod_gently', ['살짝', '조심스럽게', '부드럽게', '살며시', '가볍게'], 'gently'),
  M('intensity', 'mod_intensely', ['격하게', '강렬하게', '맹렬하게', '깊숙이', '정신없이'], 'intensely'),
  M('intensity', 'mod_roughly', ['거칠게', '세게', '강제로', '우악스럽게'], 'roughly'),
  M('intensity', 'mod_tightly', ['꽉', '단단히', '빈틈없이', '바짝'], 'tightly'),
  M('intensity', 'mod_completely', ['완전히', '흠뻑', '온통', '잔뜩'], 'completely'),
  M('intensity', 'mod_barely', ['아슬아슬하게', '간신히', '듯 말 듯'], 'barely'),
  M('speed', 'mod_slowly', ['천천히', '느긋하게', '서서히'], 'slowly'),
  M('speed', 'mod_hastily', ['급하게', '다급하게', '황급히', '서둘러'], 'hastily'),
  M('attitude', 'mod_shyly', ['수줍게', '부끄러운 듯', '머뭇거리며'], 'shyly'),
  M('attitude', 'mod_provocatively', ['도발적으로', '유혹하듯', '요염하게', '관능적으로'], 'provocatively'),
  M('attitude', 'mod_secretly', ['몰래', '은밀하게', '남몰래', '숨죽이며'], 'furtively'),
  M('attitude', 'mod_coldly', ['차갑게', '냉담하게', '무심하게'], 'coldly'),
  M('attitude', 'mod_affectionately', ['다정하게', '애틋하게', '사랑스럽게'], 'affectionately'),
  M('spatial', 'mod_on_left', ['화면 왼쪽에서', '좌측에', '왼쪽에서'], 'on the left side of the frame', 'tail'),
  M('spatial', 'mod_on_right', ['화면 오른쪽에서', '우측에', '오른쪽에서'], 'on the right side of the frame', 'tail'),
  M('spatial', 'mod_in_center', ['화면 정중앙에', '한가운데에서'], 'centered prominently in the frame', 'tail'),
  M('spatial', 'mod_foreground', ['전경 가까이에', '맨 앞에서'], 'close in the immediate foreground', 'tail'),
];

function extractWorkspacePoseProse() {
  const wsPath = path.join(ROOT, 'src', 'modules', 'workspace-v30.js');
  const wsSrc = fs.readFileSync(wsPath, 'utf8');
  const m = wsSrc.match(/const POSE_PROSE_V5=\{([\s\S]*?)\n  \};/);
  const map = new Map();
  if (!m) return map;
  const re = /'([^']+)'\s*:\s*(['"])([\s\S]*?)\2/g;
  let hit;
  while ((hit = re.exec(m[1]))) {
    map.set(hit[1].trim(), hit[3].trim());
  }
  return map;
}

function normalizeSubjectlessClause(sentence) {
  // Turn "a woman kneeling on..." -> "kneeling on...", while keeping multi-person clauses natural
  let s = String(sentence || '').trim().replace(/\.$/, '');
  s = s.replace(/^a\s+(?:flushed\s+|clothed\s+|disheveled\s+flushed\s+|blindfolded\s+|kneeling\s+)?woman\s+/i, (m0) => {
    if (/blindfolded/i.test(m0)) return 'blindfolded and ';
    if (/kneeling/i.test(m0)) return 'kneeling and ';
    if (/flushed/i.test(m0)) return 'flushed, ';
    return '';
  });
  return s;
}

function buildCatalogPoseBlocks(existingPoseIds) {
  const catPath = path.join(ROOT, 'src', 'core', 'catalog-v5.json');
  const cat = JSON.parse(fs.readFileSync(catPath, 'utf8'));
  const wsProse = extractWorkspacePoseProse();
  const out = [];

  for (const p of cat.poses || []) {
    if (!p || !p.id || p.archived || existingPoseIds.has(p.id)) continue;
    const rawLabel = String(p.label || '').trim();
    const koMain = rawLabel.replace(/\s*\([^)]*\)\s*$/, '').trim();
    const parenMatch = rawLabel.match(/\(([^)]+)\)/);
    const parenTerms = parenMatch
      ? parenMatch[1].split(/[,/·]+/).map((s) => s.trim()).filter(Boolean)
      : [];
    if (!koMain) continue;

    let en = wsProse.get(p.id) || '';
    if (!en && p.mainDesc) {
      // catalog-v5 mainDesc often ends with a natural English clause like "1girl straddling a man on bed"
      const parts = String(p.mainDesc).split(',').map((x) => x.trim()).filter(Boolean);
      const last = parts[parts.length - 1] || '';
      if (/^(?:1girl|2girls|a woman|a couple)\b/i.test(last) && last.split(/\s+/).length >= 4) {
        en = last
          .replace(/^1girl\s+/i, '')
          .replace(/^2girls\s+/i, 'two women ');
      }
    }
    if (!en && p.girlPose) {
      const gp = String(p.girlPose).split(',').map((x) => x.trim()).filter(Boolean).slice(0, 4);
      if (gp.length) {
        en = `positioned in a ${p.type || 'poised'} posture (${gp.join(', ')})`.replace(/\([^)]*\)/, '').trim();
        // Build clean visual English from pose metadata instead of parenthetical tags
        const baseVerb =
          p.type === 'lying' ? 'reclining closely' :
          p.type === 'sitting' ? 'seated intimately' :
          p.type === 'kneeling' ? 'kneeling forward' :
          'standing poised';
        const where =
          p.scene === 'wall' ? ' against the wall' :
          p.scene === 'chair' ? ' on a chair' :
          p.isBed ? ' on the bed' : '';
        const detail = gp.filter((t) => !['standing', 'sitting', 'lying', 'kneeling'].includes(t)).slice(0, 3);
        en = baseVerb + where + (detail.length ? ' with ' + detail.join(' and ') : '');
      }
    }
    if (!en) continue;
    en = normalizeSubjectlessClause(en);

    const syns = [];
    for (const chunk of koMain.split(/[·/]+/)) {
      const c = chunk.trim();
      if (c && c.length >= 2 && c !== koMain) syns.push(c);
    }
    for (const pt of parenTerms) {
      if (pt.length >= 3) syns.push(pt);
    }

    const rawTags = [];
    if (p.mainDesc) {
      for (const t of String(p.mainDesc).split(',').slice(0, 5)) {
        const ct = t.trim().toLowerCase();
        if (ct && !/^1girl\s/.test(ct) && ct !== 'hetero' && ct !== '1girl') rawTags.push(ct);
      }
    } else if (p.girlPose) {
      for (const t of String(p.girlPose).split(',').slice(0, 4)) {
        const ct = t.trim().toLowerCase();
        if (ct) rawTags.push(ct);
      }
    }

    const actors = Math.max(1, Number(p.rule?.minTotal) || 1);
    const nsfw = Boolean(p.hasInsert || p.hasOral || p.family === 'tentacle' || p.phase === 'aftersex' || /sex|cum|masturb|bondage|butt|anal|fellatio|paizuri/i.test(p.mainDesc || rawLabel));
    const safeId = 'cat_pose_' + p.id.replace(/[^a-z0-9_]+/gi, '_').toLowerCase();

    out.push({
      kind: 'block',
      slot: 'pose',
      sub: p.family || p.type || 'catalog',
      id: safeId,
      ko: koMain,
      syns,
      en,
      tags: rawTags.slice(0, 4),
      actors,
      nsfw,
      featured: false,
      pose_id: p.id,
    });
  }
  return out;
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const existingPoseIds = new Set(CURATED_BLOCKS.map((b) => b.pose_id).filter(Boolean));
  const catBlocks = buildCatalogPoseBlocks(existingPoseIds);

  const allRecords = [
    ...CURATED_BLOCKS,
    ...catBlocks,
    ...GRAMMAR_FRAMES,
    ...MODIFIERS,
  ];

  const jsonl = allRecords.map((r) => JSON.stringify(r)).join('\n') + '\n';
  fs.writeFileSync(OUT_JSONL, jsonl, 'utf8');
  console.log(
    `[seed_internal_prose] WROTE ${path.relative(ROOT, OUT_JSONL)}: curatedBlocks=${CURATED_BLOCKS.length}, catalogPoseBlocks=${catBlocks.length}, frames=${GRAMMAR_FRAMES.length}, mods=${MODIFIERS.length}, total=${allRecords.length}`
  );
}

main();
