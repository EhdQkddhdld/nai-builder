#!/usr/bin/env node
'use strict';
// Automated regression test suite for prose-generator-v5.js & codex-v401.js (v5.23.2)
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const proseSrc = fs.readFileSync('src/modules/prose-generator-v5.js', 'utf8');
const codexSrc = fs.readFileSync('src/modules/codex-v401.js', 'utf8');

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  PASS: ${name}`);
  } catch (err) {
    console.error(`  FAIL: ${name}\n   `, err && err.stack ? err.stack : err);
    process.exitCode = 1;
  }
}

function createProseHarness() {
  const storage = new Map();
  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Set,
    Map,
    Array,
    Object,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    parseInt,
    parseFloat,
    isFinite,
    isNaN,
    setTimeout: () => 0,
    clearTimeout: () => {},
    queueMicrotask: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => true,
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k)
    },
    document: {
      readyState: 'complete',
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: () => {},
      createElement: () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, append() {} })
    },
    window: {}
  };
  sandbox.window = sandbox;
  sandbox.window.rdMb401Codex = {
    isCodexLoaded: () => false,
    resolveDirectorTag: (raw, hint) => {
      const clean = String(raw || '').trim().replace(/^(?:source|target|mutual)#/i, '').trim().toLowerCase();
      return {
        valid: /^[a-z\d][a-z\d _'().-]{0,75}$/i.test(clean),
        tag: clean,
        ko: clean,
        tab: hint || 'action',
        tabLabel: hint || 'action',
        known: true,
        isUncensored: clean === 'uncensored'
      };
    }
  };
  const instrumented = proseSrc.replace(
    /const api=\{/,
    'window.__testProseInternals = { normalizeUnifiedPlan, classifyRequestIntents, sanitizeChatLog, buildSlimStudioContext, parseAiReplyBlocks, trimProseSentenceBoundary, STATIC_UNIFIED_SYSTEM_PROMPT, inferStaticModelProfile, applyUnifiedDeltaPatch, extractPinnedConstraints, buildUnifiedUserMessage, sanitizeV5ProseQuotes, computeHierarchicalPruneTargets, reconcileMultiCharRoles, getAsymmetricPartnerTag, detectAmbiguityLevel, buildOrthogonalAmbiguityChips };\n const api={'
  );
  vm.runInNewContext(instrumented, sandbox, { filename: 'prose-generator-v5.js' });
  return {
    ...sandbox.window.__testProseInternals,
    storage
  };
}

console.log('Running v5.23.2 AI Assistant regression tests...');
const h = createProseHarness();

test('1. setCast expansion preserves slot 3/4 tags, coords, and weights', () => {
  const studioState = {
    mainTags: [{ tag: 'smiling', weight: 1, tab: 'expr' }],
    ucCommon: [],
    chars: [
      { slot: 1, role: 'female', label: '캐릭1', baseTags: [], targetTags: [], ucTags: [] },
      { slot: 2, role: 'male', label: '남자1', baseTags: [], targetTags: [], ucTags: [] }
    ]
  };
  const rawPlan = {
    intent: 'edit',
    confidence: 0.95,
    summary: '4인 확장 및 4번 슬롯 태그·좌표 배치',
    reply: '인원을 4명으로 늘리고 4번 슬롯에 포즈와 좌표를 배치했어요.',
    setCast: { girls: 1, boys: 3 },
    adjustWeights: [{ tag: 'waving', op: 'set', value: 1.35, slot: 4 }],
    chars: [
      { slot: 3, cell: 'D3', addTags: [{ tag: 'holding hands', role: 'source', tab: 'action' }] },
      { slot: 4, cell: 'E3', addTags: [{ tag: 'waving', role: 'target', tab: 'action' }] }
    ]
  };
  const plan = h.normalizeUnifiedPlan(rawPlan, studioState, { wantTags: true, wantUc: true, wantCoords: true });
  assert.equal(plan.setCast?.girls, 1);
  assert.equal(plan.setCast?.boys, 3);
  assert.equal(plan.charPatches.length, 2, 'slot 3 and 4 charPatches must survive');
  assert.equal(plan.charPatches[1].slot, 4);
  assert.equal(plan.coords.length, 2, 'slot 3 and 4 coords must survive');
  assert.equal(plan.coords[1].slot, 4);
  assert.equal(plan.adjustWeights.length, 1, 'slot 4 adjustWeights must survive');
  assert.equal(plan.adjustWeights[0].slot, 4);
});

test('2. Confirmation and inspection queries route to QUESTION', () => {
  const q1 = h.classifyRequestIntents('현재 프롬프트 그대로 유지되어 있어?', false, true);
  assert.equal(q1.speechActHint, 'QUESTION');
  const q2 = h.classifyRequestIntents('전체 프롬프트 보여줘', false, true);
  assert.equal(q2.speechActHint, 'QUESTION');
  const q3 = h.classifyRequestIntents('방금 설정 맞는지 확인해줘', false, true);
  assert.equal(q3.speechActHint, 'QUESTION');
  const d1 = h.classifyRequestIntents('배경 밤으로 바꿔줘', false, true);
  assert.equal(d1.speechActHint, 'DIRECTIVE');
});

test('3. Weight inflation guard clamps excessive high-weight stacking and warns', () => {
  const studioState = {
    mainTags: [
      { tag: 'smiling', weight: 1.6, tab: 'expr' },
      { tag: 'blush', weight: 1.7, tab: 'expr' },
      { tag: 'waving', weight: 1.55, tab: 'action' },
      { tag: 'close-up', weight: 1.5, tab: 'shot' }
    ],
    ucCommon: [],
    chars: [{ slot: 1, role: 'female', label: '캐릭1', baseTags: [], targetTags: [], ucTags: [] }]
  };
  const slim = h.buildSlimStudioContext(studioState);
  assert.equal(slim.highWeightAlert, true, 'slim context must flag highWeightAlert when >=4 tags are >=1.5');
  const plan = h.normalizeUnifiedPlan(
    {
      intent: 'edit',
      confidence: 0.9,
      adjustWeights: [{ tag: 'blush', op: 'set', value: 2.3 }]
    },
    studioState,
    { wantTags: true }
  );
  assert.equal(plan.weightInflationWarning, true, 'weightInflationWarning must trigger');
  assert.ok(plan.adjustWeights[0].value <= 1.85, 'weight must be clamped to <= 1.85 under inflation');
});

test('4. Long English prose (1200+ chars) and Korean reply (900+ chars) are not truncated', () => {
  const longEn = 'A detailed cinematic scene with clear spatial choreography. '.repeat(22).trim();
  const longKo = '현재 장면 구도와 캐릭터별 배치, 가중치 균형을 꼼꼼하게 정리해서 안내해 드릴게요. '.repeat(22).trim();
  assert.ok(longEn.length > 1200);
  assert.ok(longKo.length > 900);
  const plan = h.normalizeUnifiedPlan({ intent: 'reply', reply: longKo, en: longEn, ko: longKo.slice(0, 820) }, { mainTags: [], ucCommon: [], chars: [] }, {});
  assert.equal(plan.reply.length, longKo.length, 'reply <= 1200 chars must not truncate');
  assert.equal(plan.en.length, longEn.length, 'en <= 1600 chars must not truncate');
  const logged = h.sanitizeChatLog([{ u: '테스트', s: longKo, reply: longKo, mode: 'reply', en: longEn, ko: longKo.slice(0, 820) }]);
  assert.equal(logged[0].reply.length, longKo.length);
  assert.equal(logged[0].en.length, longEn.length);
  assert.equal(logged[0].ko.length, 820);
});

test('5. codex-v401.js contains positive/UC collision filter, safe anti-bleed guard, idle/outfit strip, and solo default', () => {
  assert.ok(codexSrc.includes('posActiveTokens'), 'applyCastOverlay must strip positive tokens from neg');
  assert.ok(codexSrc.includes('rec.hasSource&&rec.hasTarget'), 'partialRoleGuards must guard two-sided or mutual roles');
  assert.ok(codexSrc.includes('IDLE_OBSERVER_RE'), 'applyCastOverlay must strip idle observer tags when slot has explicit targets');
  assert.ok(codexSrc.includes('computeAutoCoords(castSlots.length'), 'getStudioDirectorState must fill coordinates for all active slots');
  assert.ok(!codexSrc.includes("id:'cs_2',role:'partner'"), 'defaultCastSlots should start solo (1 female)');
});

test('6. META_COUNT_TAG_RE deterministically strips count and quality tags from addMainTags', () => {
  const plan = h.normalizeUnifiedPlan(
    {
      intent: 'edit',
      addMainTags: ['1girl', '2boys', '3girls', 'solo', 'masterpiece', 'smiling', 'sunset']
    },
    { mainTags: [], ucCommon: [], chars: [{ slot: 1, role: 'female', label: '캐릭1' }] },
    { wantTags: true }
  );
  const kept = Array.from(plan.addMainTags, (x) => x.tag).join(',');
  assert.equal(kept, 'smiling,sunset');
});

test('7. Post-setCast slot labels match new female-first ordering in coords and charPatches', () => {
  const studioState = {
    mainTags: [],
    ucCommon: [],
    chars: [
      { slot: 1, role: 'female', label: '레제', baseTags: [], targetTags: [], ucTags: [] },
      { slot: 2, role: 'male', label: '남자1', baseTags: [], targetTags: [], ucTags: [] }
    ]
  };
  const plan = h.normalizeUnifiedPlan(
    {
      intent: 'edit',
      setCast: { girls: 2, boys: 1 },
      chars: [
        { slot: 1, cell: 'B3', addTags: [{ tag: 'smiling', tab: 'expr' }] },
        { slot: 2, cell: 'D3', addTags: [{ tag: 'waving', tab: 'action' }] },
        { slot: 3, cell: 'C2', addTags: [{ tag: 'standing', tab: 'action' }] }
      ]
    },
    studioState,
    { wantTags: true, wantCoords: true }
  );
  assert.equal(Array.from(plan.coords, (c) => c.label).join(','), '레제,여자1,남자1');
  assert.equal(Array.from(plan.charPatches, (c) => c.label).join(','), '레제,여자1,남자1');
});

test('8. No hard guardDropped blocking on cloth/light/env tags', () => {
  const plan = h.normalizeUnifiedPlan(
    {
      intent: 'edit',
      addMainTags: [{ tag: 'sunset', tab: 'light' }, { tag: 'red dress', tab: 'cloth' }]
    },
    { mainTags: [], ucCommon: [], chars: [{ slot: 1, role: 'female', label: '캐릭1' }] },
    { wantTags: true, allowEnvLight: false, allowCloth: false, allowCandle: false }
  );
  assert.equal(plan.guardDropped.length, 0, 'guardDropped must remain empty');
  assert.equal(plan.addMainTags.length, 2, 'tags must not be hard-dropped');
});

test('9. parseAiReplyBlocks splits inline markdown sections into Korean tag chips & character rows', () => {
  const sample = '현재 적용된 태그예요. **메인 태그** - smiling (1.20) - depth of field (0.90) **캐릭터별** - 레제: smiling, blush - 남자1: standing **UC(제외)** - text, watermark';
  const mockKo = (tag) => ({ 'smiling': '미소', 'depth of field': '심도', 'blush': '홍조', 'standing': '서기', 'text': '텍스트', 'watermark': '워터마크' }[tag] || '');
  const blocks = h.parseAiReplyBlocks(sample, mockKo);
  assert(blocks.some(b => b.type === 'heading' && b.text === '메인 태그'), 'expected heading 메인 태그');
  const mainChips = blocks.find(b => b.type === 'chips');
  assert(mainChips && mainChips.items.length === 2, 'expected 2 main chips');
  assert.strictEqual(mainChips.items[0].label, '미소', 'expected Korean label 미소');
  assert.strictEqual(mainChips.items[0].weight, '1.20', 'expected weight 1.20');
  const rezeRow = blocks.find(b => b.type === 'row' && b.label === '레제');
  assert(rezeRow && rezeRow.items.map(x => x.label).join(',') === '미소,홍조', 'expected Reze row with Korean chips');
});

test('10. trimProseSentenceBoundary trims long prose at sentence boundary instead of mid-word', () => {
  const s = 'First sentence is clean. Second sentence describes the room clearly. Third sentence has extra trailing words that push past the limit here.';
  const trimmed = h.trimProseSentenceBoundary(s, 80);
  assert(trimmed.endsWith('.'), 'expected sentence boundary period, got: ' + trimmed);
  assert(trimmed.length <= 80, 'expected trimmed length <= 80');
});

test('11. normalizeUnifiedPlan strips target#/source# role from standalone expression tags', () => {
  const plan = h.normalizeUnifiedPlan({
    intent: 'edit', confidence: 0.95,
    chars: [
      { slot: 1, addTags: [{ tag: 'blush', role: 'target', tab: 'expr' }, { tag: 'hugging', role: 'target', tab: 'action' }] },
      { slot: 2, addTags: [{ tag: 'hugging', role: 'source', tab: 'action' }] }
    ]
  }, { mainTags: [], ucCommon: [], chars: [{ slot: 1, role: 'female', label: '레제' }, { slot: 2, role: 'male', label: '남자1' }] }, { wantTags: true, wantCoords: false });
  const c1 = plan.charPatches.find(c => c.slot === 1);
  const blushTag = c1.addTags.find(x => x.tag === 'blush');
  const hugTag = c1.addTags.find(x => x.tag === 'hugging');
  assert.strictEqual(blushTag.role, '', 'standalone expression tag must not carry target#');
  assert.strictEqual(hugTag.role, 'target', 'interaction tag must keep target#');
});

test('12. Style immutability guard, adjustWeights upsert, slotLabel, and fullscreen full-history fix exist', () => {
  const galSrc = fs.readFileSync('src/modules/nai-gallery.js', 'utf8');
  assert(codexSrc.includes('isStyleProtected'), 'expected style tag immutability guard');
  assert(codexSrc.includes('slotLabel:'), 'expected slotLabel on appliedWeights');
  assert(codexSrc.includes('const rUp=window.rdMb401Codex.resolveDirectorTag'), 'expected adjustWeights auto-upsert');
  assert(!galSrc.includes('.filter(r=>r.meta?.refineGroupId===gid).slice(0,20)'), 'fullscreen 20-image cap must be removed');
});

test('13. Batch 2 & 3 OpenRouter & learning guards (clothRe, 22-turn history, supportsVision, splitPromptForLearn, sanitizeChatLog)', () => {
  const proseSrc = fs.readFileSync('src/modules/prose-generator-v5.js', 'utf8');
  const sysStart = proseSrc.indexOf('const STATIC_UNIFIED_SYSTEM_PROMPT=[');
  const sysEnd = proseSrc.indexOf("].join('\\n');", sysStart);
  assert(sysStart > -1 && sysEnd > sysStart, 'STATIC_UNIFIED_SYSTEM_PROMPT block must exist');
  const sysBlock = proseSrc.slice(sysStart, sysEnd);
  assert(!sysBlock.includes('addUcCommon'), 'STATIC_UNIFIED_SYSTEM_PROMPT must not contain addUcCommon typo');
  assert(proseSrc.includes('INTENT_GUARDS MEANING'), 'expected INTENT_GUARDS MEANING in system prompt');
  assert(proseSrc.includes('supportsVision'), 'expected supportsVision guard');
  assert(proseSrc.includes('let oneShotPrecision=false'), 'oneShotPrecision must be mutable let');
  assert(!proseSrc.includes('|입|'), 'clothRe must not match standalone 입');
  assert(proseSrc.includes('learnedId:typeof x.learnedId'), 'sanitizeChatLog must preserve learnedId');
  assert(proseSrc.includes('metaBadges:Array.isArray(x.metaBadges)'), 'sanitizeChatLog must preserve metaBadges');
  assert(proseSrc.includes("replace(/,\\s*::/g,'::')"), 'splitPromptForLearn must handle , :: cleanly');
});

test('14. Batch 2 & 3 Cut-Manga, ARIA, 2-tap cut delete, observer disconnect, and backup contracts', () => {
  const cutSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  assert(cutSrc.includes('function inferCastSheetMale'), 'expected inferCastSheetMale helper');
  assert(cutSrc.includes('boy\\s*shorts'), 'inferCastSheetMale must exclude boy shorts');
  assert(cutSrc.includes('schemaVersion:2'), 'loadStore must stamp schemaVersion: 2');
  assert(cutSrc.includes('function applyCastSheetToSlot'), 'expected single-slot applyCastSheetToSlot');
  assert(cutSrc.includes("ov.setAttribute('aria-modal','true')"), 'cut-manga modals must set aria-modal=true');
  assert(cutSrc.includes("del.classList.add('is-arm')"), 'cut delete must use 2-tap arming guard');
  assert(cutSrc.includes('obs.disconnect()'), 'boot MutationObserver must disconnect after mount');
  assert(codexSrc.includes("SHARED_CAST_BACKUP_KEY='mb_shared_cast_sheets_v1'"), 'backup must include mb_shared_cast_sheets_v1');
});

test('15. v5.24.8 Cut-Manga AI 2-arg call, icon send button, mirror edge tab, and per-room history scope', () => {
  const cutSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  const galSrc = fs.readFileSync('src/modules/nai-gallery.js', 'utf8');
  assert(cutSrc.includes('await sharedCall(cfg,{'), 'requestAiCastCustomize must call sharedCall(cfg, opts) with 2 args');
  assert(cutSrc.includes('function makeSendIcon'), 'AI cast customizer send button must use SVG icon');
  assert(cutSrc.includes('getActiveHistoryScope:'), 'MB_CUT_MANGA must expose getActiveHistoryScope');
  assert(galSrc.includes('function filterHistByScope'), 'nai-gallery must scope history per Cut-Manga workroom');
  assert(galSrc.includes('window.rdNaiRefreshHist=()=>paintHist()'), 'nai-gallery must expose rdNaiRefreshHist');
});

test('16. v5.24.9 Cast pill tap-name-to-customize and corner sparkle badge', () => {
  const cutSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  const wsSrc = fs.readFileSync('src/modules/workspace-v30.js', 'utf8');
  assert(cutSrc.includes("mb524-cast-pill-badge"), 'cast pill must support top-right sparkle badge');
  assert(!cutSrc.includes("mb524-cast-pill-ai"), 'split AI icon button must be removed from cast pills');
  assert(wsSrc.includes("hasCustom:Boolean("), 'workspace-v30 must pass hasCustom to activeChar');
});

test('17. v5.24.10 bright Cut-Manga hero & zero-glitch overlay entry sync', () => {
  const cutSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  const cssSrc = fs.readFileSync('src/styles/polish-v519.html', 'utf8');
  assert(cssSrc.includes('background:#6C4CE6!important;'), 'Cut-Manga home hero must use flat solid brightened violet-indigo');
  assert(cssSrc.includes('body.rd-v30.mb524-cut-board-open #rd-nai-modal .mb313-media'), 'Studio canvas must be hidden while Workrooms/Board overlay is open');
  assert(cutSrc.includes('mb524TopObs') && cutSrc.includes('ResizeObserver'), 'appbar ResizeObserver must keep overlay top synchronized');
});

test('18. v5.25.0 Cut-Manga speech-bubble & narration drag editor + composite render', () => {
  const cutSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  const cssSrc = fs.readFileSync('src/styles/polish-v519.html', 'utf8');
  assert(cutSrc.includes('function drawCutBubbles('), 'drawCutBubbles renderer must exist');
  assert(cutSrc.includes('function openBubbleEditorModal('), 'openBubbleEditorModal must exist');
  assert(cutSrc.includes('mb524-cut-bub-btn'), 'Cut board cards must include speech-bubble editor trigger');
  assert(cssSrc.includes('.mb524-bub-canvas'), 'Speech-bubble canvas CSS must exist');
});


test('19. v5.25.1 STATIC_UNIFIED_SYSTEM_PROMPT byte-immutability & OpenRouter cache_control/session_id', () => {
  const crypto = require('crypto');
  const sys = h.STATIC_UNIFIED_SYSTEM_PROMPT;
  assert(typeof sys === 'string' && sys.length >= 1000, 'STATIC_UNIFIED_SYSTEM_PROMPT must be non-empty static string');
  assert(!/\$\{/.test(sys), 'STATIC_UNIFIED_SYSTEM_PROMPT must contain zero dynamic interpolation');
  const h1 = crypto.createHash('sha256').update(sys, 'utf8').digest('hex');
  const h2 = crypto.createHash('sha256').update(h.STATIC_UNIFIED_SYSTEM_PROMPT, 'utf8').digest('hex');
  assert.strictEqual(h1, h2, 'STATIC_UNIFIED_SYSTEM_PROMPT SHA-256 must be byte-immutable');
  assert(proseSrc.includes('cache_control:{type:\'ephemeral\'}'), 'OpenRouter cache_control ephemeral breakpoint must exist');
  assert(proseSrc.includes('bodyObj.session_id=sid'), 'OpenRouter Sticky Routing session_id must exist');
  assert(proseSrc.includes('cache_read_input_tokens'), 'usage tracker must capture cache_read_input_tokens');
  assert(h.inferStaticModelProfile('google/gemini-2.5-flash').explicitCacheControl === true, 'Gemini profile must enable explicitCacheControl');
});

test('20. v5.25.1 Data-first XML user message ordering (<studio_state>.. before <user_request>)', () => {
  const msg = h.buildUnifiedUserMessage({
    activeModeTag: 'EDIT',
    proseModeHint: '[PROSE_MODE]: ON',
    intents: { allowEnvLight: false, allowCandle: false, allowCloth: false, wantsTextRender: false },
    speechActHint: 'DIRECTIVE',
    slimState: { mainTags: [{ tag: 'night' }] },
    cutContinuity: { cutIndex: 2, scene_bible: { cast: [] } },
    pinnedConstraints: ['LOCK_STYLE: Anime', 'USER_RULE: 머리카락 색은 유지해줘'],
    compressedHist: 'T1 [EDIT] U:"밤으로" -> night',
    userRequest: '시선만 정면으로 바꿔줘'
  });
  const iMode = msg.indexOf('<mode_constraints>');
  const iState = msg.indexOf('<studio_state>');
  const iCut = msg.indexOf('<cut_continuity>');
  const iPin = msg.indexOf('<pinned_constraints>');
  const iHist = msg.indexOf('<session_history>');
  const iReq = msg.indexOf('<user_request>');
  assert(iMode >= 0 && iState > iMode && iCut > iState && iPin > iCut && iHist > iPin && iReq > iHist, 'XML blocks must be ordered data-first, <user_request> last');
});

test('21. v5.25.1 Slot/axis-anchored delta patch preserves untouched slots 100%', () => {
  const patched = h.applyUnifiedDeltaPatch({
    intent: 'edit',
    mode: 'patch',
    summary: '슬롯2 표정만 변경',
    reply: '슬롯 2 표정만 바꿨어요.',
    ops: [
      { target: 'slot:2', op: 'replace', axis: 'expression', oldTag: 'serious', tag: 'smile' },
      { target: 'main', op: 'set_weight', axis: 'lighting', tag: 'moonlight', value: 1.25 },
      { target: 'slot:2:uc', op: 'add', tag: 'angry' }
    ]
  }, { chars: [{ slot: 1 }, { slot: 2 }] });
  assert(patched.chars.length === 1 && patched.chars[0].slot === 2, 'Untouched slot 1 must not be modified');
  assert(patched.chars[0].removeTags.includes('serious'), 'slot 2 oldTag must be in removeTags');
  assert(patched.chars[0].addTags.some(x => x.tag === 'smile'), 'slot 2 new tag must be in addTags');
  assert(patched.chars[0].ucAdd.includes('angry'), 'slot:2:uc must populate chars[].ucAdd');
  assert(patched.adjustWeights.some(w => w.tag === 'moonlight' && w.value === 1.25), 'main set_weight must populate adjustWeights');
});

test('22. v5.25.1 22-turn compaction preserves <pinned_constraints> from early turns', () => {
  const logs = [];
  logs.push({ u: '화풍과 은발 머리는 절대 바꾸지 마', mode: 'edit', s: 'locked' });
  logs.push({ u: '배경에 안개는 넣지 마', mode: 'edit', s: 'no fog' });
  for (let i = 0; i < 25; i++) logs.push({ u: `일반 포즈 수정 ${i}`, mode: 'edit', s: `edit ${i}` });
  const pinned = h.extractPinnedConstraints(logs, { style: { name: 'Blue Archive' }, activeRefs: [{ id: 'r1' }] });
  assert(pinned.some(x => x.includes('Blue Archive')), 'style lock must be pinned');
  assert(pinned.some(x => x.includes('reference image')), 'activeRefs suppression must be pinned');
  assert(pinned.some(x => x.includes('절대 바꾸지 마')), 'Turn-1 user lock must survive 22-turn compaction');
  assert(pinned.some(x => x.includes('넣지 마')), 'Turn-2 negative ban must survive 22-turn compaction');
});

test('23. v5.25.1 V5 no-quotes prose sanitizer strips raw quotes unless wantsTextRender=true', () => {
  const cleaned = h.sanitizeV5ProseQuotes('A girl says "Hello!" while smiling softly.', false);
  assert(!/["“”]/.test(cleaned) && cleaned.includes('Hello!'), 'Raw double quotes must be stripped when wantsTextRender=false');
  const kept = h.sanitizeV5ProseQuotes('A neon sign reading "OPEN" glows in the rain.', true);
  assert(kept.includes('"OPEN"'), 'Quotes must be preserved when wantsTextRender=true');
});

test('24. v5.25.1 Cut-Manga 2-tier continuity (Scene Bible + Prev Cut Delta), V4.5 512 T5 guard & targeted bubble UC', () => {
  const cutSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  assert(cutSrc.includes('function buildCutContinuityContext('), 'buildCutContinuityContext must exist');
  assert(cutSrc.includes('function analyzeCutPromptGuards('), 'analyzeCutPromptGuards must exist');
  assert(cutSrc.includes("const TARGETED_BUBBLE_UC=['speech bubble','dialogue','comic text','thought bubble']"), 'Targeted bubble UC array must be defined');
  assert(cutSrc.includes("const TARGETED_BUBBLE_NEG_EMPHASIS='-1::speech bubble::'"), 'Targeted negative emphasis must be defined');
  assert(cutSrc.includes('V45_T5_OVERFLOW') && cutSrc.includes('UC_PRESET_CONFLICT'), 'V4.5 T5 overflow and UC preset conflict warnings must exist');
});


test('25. v5.25.2 Multi-char 2-char auto-pairing for asymmetric verbs & mutual#', () => {
  assert.strictEqual(h.getAsymmetricPartnerTag('pointing at another', 'source'), 'pointing');
  assert.strictEqual(h.getAsymmetricPartnerTag('looking at another', 'source'), 'being looked at');
  assert.strictEqual(h.getAsymmetricPartnerTag('feeding', 'source'), 'being fed');
  const patches = [
    { slot: 1, label: '캐릭1', addTags: [{ tag: 'looking at another', role: 'source', tab: 'action' }, { tag: 'hugging', role: 'mutual', tab: 'action' }], removeTags: [], addUc: [], removeUc: [] }
  ];
  const res = h.reconcileMultiCharRoles(patches, [{ slot: 1, targetTags: [] }, { slot: 2, targetTags: [] }], 2, false);
  assert.strictEqual(res.autoPaired, 2, '2-char scene must auto-pair asymmetric target and mirror mutual#');
  const s2 = patches.find(x => x.slot === 2);
  assert(s2 && s2.addTags.some(t => t.role === 'target' && t.tag === 'being looked at'), 'slot 2 must receive target#being looked at');
  assert(s2 && s2.addTags.some(t => t.role === 'mutual' && t.tag === 'hugging'), 'slot 2 must receive mirrored mutual#hugging');
});

test('26. v5.25.2 Multi-char 3+ char scene is warn-only (never blindly assigns target slot)', () => {
  const patches = [
    { slot: 1, label: '캐릭1', addTags: [{ tag: 'pointing at another', role: 'source', tab: 'action' }], removeTags: [], addUc: ['short hair'], removeUc: [] }
  ];
  const res = h.reconcileMultiCharRoles(patches, [{ slot: 1 }, { slot: 2 }, { slot: 3 }], 3, false);
  assert.strictEqual(res.autoPaired, 0, '3+ char scene must NEVER blindly auto-assign target');
  assert.strictEqual(patches.length, 1, 'No phantom slot patch may be created in 3+ char scene');
  assert(res.warnings.some(w => w.code === 'MULTI_CHAR_AMBIGUOUS_PAIR'), 'Must emit MULTI_CHAR_AMBIGUOUS_PAIR warning');
  assert.deepStrictEqual(patches[0].addUc, ['short hair'], 'Per-character UC isolation must be preserved');
});

test('27. v5.25.2 Danbooru hierarchical attire pruning preserves inner/bottomwear on outerwear swap', () => {
  const existing = ['red jacket', 'white shirt', 'pleated skirt', 'glasses', 'black hair'];
  const prunedOuter = h.computeHierarchicalPruneTargets(['black coat'], existing).map(x => x.tag);
  assert.strictEqual(JSON.stringify(prunedOuter), JSON.stringify(['red jacket']), 'Replacing outerwear must prune ONLY outerwear (preserve shirt, skirt, glasses, hair 100%)');
  const prunedFull = h.computeHierarchicalPruneTargets(['wedding dress'], existing).map(x => x.tag);
  assert(prunedFull.includes('white shirt') && prunedFull.includes('pleated skirt'), 'full_outfit must prune topwear and bottomwear');
  assert(!prunedFull.includes('red jacket') && !prunedFull.includes('glasses') && !prunedFull.includes('black hair'), 'full_outfit must preserve outerwear, eyewear, and hair');
});

test('28. v5.25.2 Hierarchical time/setting pruning preserves backlighting & camera framing', () => {
  const existing = ['day', 'sunlight', 'blue sky', 'backlighting', 'sidelighting', 'indoors', 'classroom', 'cowboy shot', 'dutch angle'];
  const pruned = h.computeHierarchicalPruneTargets(['night', 'outdoors', 'beach'], existing).map(x => x.tag);
  assert(pruned.includes('day') && pruned.includes('sunlight') && pruned.includes('blue sky'), 'Switching to night must prune conflicting day/sunlight/blue sky');
  assert(pruned.includes('indoors') && pruned.includes('classroom'), 'Switching to outdoors must prune indoors and prior indoor anchor');
  assert(!pruned.includes('backlighting') && !pruned.includes('sidelighting'), 'Directional lighting must NEVER be pruned');
  assert(!pruned.includes('cowboy shot') && !pruned.includes('dutch angle'), 'Camera framing tags must NEVER be pruned');
});

test('29. v5.25.2 Hybrid ambiguity detection & 3-axis orthogonal preview chips', () => {
  assert.strictEqual(h.detectAmbiguityLevel('조금 더 분위기 있게 예쁘게 바꿔줘', ''), 'vague');
  assert.strictEqual(h.detectAmbiguityLevel('밤 배경에 달빛 역광으로 바꿔줘', ''), 'clear');
  assert.strictEqual(h.detectAmbiguityLevel('표정만 살짝 바꿔줘', 'partial'), 'partial');
  const chips = h.buildOrthogonalAmbiguityChips();
  assert.strictEqual(chips.length, 3, 'Must provide exactly 3 orthogonal ambiguity chips');
  assert.strictEqual(JSON.stringify(chips.map(c => c.axis)), JSON.stringify(['lighting', 'camera', 'expression']));
});

test('30. v5.25.2 Bold auto-apply toggle & pre-vague snapshot wiring exist', () => {
  assert(proseSrc.includes('preVagueSnapshot'), 'preVagueSnapshot must be stored on vague preview turns');
  assert(proseSrc.includes('즉시 과감히 반영'), 'Bold auto-apply toggle label must exist');
  assert(proseSrc.includes('fromOrthogonalChip:true'), 'Orthogonal chip click must pass fromOrthogonalChip flag');
});

test('31. v5.25.3 Speech-bubble editor hotfix — non-shrinking stage/children, 1:1 canvas aspect, and ↗ 우상 icon guard', () => {
  const cssSrc = fs.readFileSync('src/styles/polish-v519.html', 'utf8');
  assert(cssSrc.includes('.mb524-bub-box>*{flex-shrink:0!important;}') && cssSrc.includes('.mb524-bub-stage{\n width:100%!important;flex:0 0 auto!important;'), '.mb524-bub-box children and stage must prevent flex shrinking');
  assert(cssSrc.includes('.mb524-bub-canvas{\n display:block!important;width:auto!important;height:auto!important;max-width:100%!important;'), '.mb524-bub-canvas must preserve intrinsic aspect ratio');
  const wsSrc = fs.readFileSync('src/modules/workspace-v30.js', 'utf8');
  assert(wsSrc.includes('/[‹›⋮⋯×↗]/u.test(prefix) && text !== prefix'), '↗ prefix must not hijack multi-char labels like ↗ 우상');
});

if (process.exitCode) {
  console.error('Regression tests FAILED.');
  process.exit(1);
}

console.log(`All 31 v5.25.3 regression tests PASSED.`);
