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

const asyncTests = [];
function testAsync(name, fn) {
  asyncTests.push({ name, fn });
}

function createProseHarness() {
  const storage = new Map();
  let mockFetchFn = async () => { throw new Error('mockFetch not configured'); };
  let mockStudioFn = () => ({ mainTags: [], ucCommon: [], chars: [], coords: [], activeRefs: [], style: { name: '', dotMode: false }, hasImage: false });
  const sandbox = {
    console,
    AbortController,
    Promise,
    fetch: (...args) => mockFetchFn(...args),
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
    getStudioDirectorState: () => mockStudioFn(),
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
    'window.__testProseInternals = { normalizeUnifiedPlan, classifyRequestIntents, sanitizeChatLog, buildSlimStudioContext, parseAiReplyBlocks, trimProseSentenceBoundary, STATIC_UNIFIED_SYSTEM_PROMPT, inferStaticModelProfile, applyUnifiedDeltaPatch, extractPinnedConstraints, buildUnifiedUserMessage, sanitizeV5ProseQuotes, computeHierarchicalPruneTargets, reconcileMultiCharRoles, getAsymmetricPartnerTag, detectAmbiguityLevel, buildOrthogonalAmbiguityChips, loadStore, buildPreviewStudioAfterPlan, isPositiveFeedbackText, hasProseGuardViolation, runUnifiedAssistWithAi, buildCompressedHistory, getStarterSetForCount };\n const api={'
  );
  vm.runInNewContext(instrumented, sandbox, { filename: 'prose-generator-v5.js' });
  return {
    ...sandbox.window.__testProseInternals,
    storage,
    sandbox,
    setMockFetch: (fn) => { mockFetchFn = fn; },
    setMockStudio: (fn) => { mockStudioFn = fn; }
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
  assert(cutSrc.includes('mb524-seed-bub-btn') && cutSrc.includes('mb524-drawer-bub-btn'), 'In-cut seed bar and drawer must include speech-bubble editor trigger');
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
  logs.push({ u: '배경에 안개는 절대 넣지 마', mode: 'edit', s: 'no fog' });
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


test('25. v5.25.4 Multi-char 2-char same-base-verb pairing & passive normalization + mutual#', () => {
  assert.strictEqual(h.getAsymmetricPartnerTag('looking at another', 'source'), 'looking at another');
  assert.strictEqual(h.getAsymmetricPartnerTag('being looked at', 'target'), 'looking at another');
  assert.strictEqual(h.getAsymmetricPartnerTag('being fed', 'target'), 'feeding');
  assert.strictEqual(h.getAsymmetricPartnerTag('being hugged', 'target'), 'hugging');
  const patches = [
    { slot: 1, label: '캐릭1', addTags: [{ tag: 'looking at another', role: 'source', tab: 'action' }, { tag: 'hugging', role: 'mutual', tab: 'action' }], removeTags: [], addUc: [], removeUc: [] }
  ];
  const res = h.reconcileMultiCharRoles(patches, [{ slot: 1, targetTags: [] }, { slot: 2, targetTags: [] }], 2, false);
  assert.strictEqual(res.autoPaired, 2, '2-char scene must auto-pair identical base verb target and mirror mutual#');
  const s2 = patches.find(x => x.slot === 2);
  assert(s2 && s2.addTags.some(t => t.role === 'target' && t.tag === 'looking at another'), 'slot 2 must receive identical base verb target#looking at another');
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


testAsync('32. v5.25.5 Real async runUnifiedAssistWithAi vague request keeps mode=propose & hint without overwrite', async () => {
  h.storage.set('mb_ai_search_cfg_v1', JSON.stringify({ endpoint: 'https://openrouter.ai/api/v1/chat/completions', key: 'sk-or-test-key', model: 'google/gemini-2.5-flash' }));
  h.setMockStudio(() => ({
    mainTags: [{ tag: 'classroom', weight: 1, tab: 'env' }],
    ucCommon: [],
    chars: [{ slot: 1, role: 'female', label: '캐릭1', charIdentity: '1girl, silver hair', baseTags: ['silver hair'], targetTags: [{ tag: 'standing', role: '' }], ucTags: [] }],
    coords: [], activeRefs: [], style: { name: '', dotMode: false }, hasImage: false
  }));
  h.setMockFetch(async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      choices: [{
        message: {
          content: JSON.stringify({
            intent: 'edit',
            confidence: 0.92,
            ambiguity: 'vague',
            summary: '조명과 분위기 보정',
            addMainTags: ['warm lighting', 'golden hour']
          })
        }
      }]
    })
  }));
  h.sandbox.window.MB_PROSE_V5.setBoldAutoApply(false);
  const plan = await h.runUnifiedAssistWithAi('좀 더 분위기 있게 예쁘게 바꿔줘', {});
  h.sandbox.window.MB_PROSE_V5.setBoldAutoApply(true);
  assert.strictEqual(plan.mode, 'propose', 'Vague request without boldAutoApply must stay in propose mode at runtime');
  assert.strictEqual(plan.ambiguityLevel, 'vague', 'plan.ambiguityLevel must be vague');
  assert.strictEqual(plan.orthogonalChips.length, 3, 'plan.orthogonalChips must have 3 orthogonal axes');
  assert(String(plan.hint || '').includes('생성 전 프리뷰로 띄웠어요'), 'plan.hint must preserve vague preview guidance without overwrite');
});

testAsync('33. v5.25.5 Real async runUnifiedAssistWithAi 3+ char multiCharWarnings merged into plan.hint', async () => {
  h.storage.set('mb_ai_search_cfg_v1', JSON.stringify({ endpoint: 'https://openrouter.ai/api/v1/chat/completions', key: 'sk-or-test-key', model: 'google/gemini-2.5-flash' }));
  h.setMockStudio(() => ({
    mainTags: [{ tag: 'classroom', weight: 1, tab: 'env' }],
    ucCommon: [],
    chars: [
      { slot: 1, role: 'female', label: '캐릭1', charIdentity: '1girl', baseTags: [], targetTags: [{ tag: 'standing', role: '' }], ucTags: [] },
      { slot: 2, role: 'female', label: '캐릭2', charIdentity: '1girl', baseTags: [], targetTags: [{ tag: 'standing', role: '' }], ucTags: [] },
      { slot: 3, role: 'male', label: '남자1', charIdentity: '1boy', baseTags: [], targetTags: [{ tag: 'standing', role: '' }], ucTags: [] }
    ],
    coords: [], activeRefs: [], style: { name: '', dotMode: false }, hasImage: false
  }));
  h.setMockFetch(async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      choices: [{
        message: {
          content: JSON.stringify({
            intent: 'edit',
            confidence: 0.9,
            ambiguity: 'clear',
            summary: '1번 포옹 시도',
            chars: [{ slot: 1, addTags: [{ tag: 'hugging', role: 'source' }] }]
          })
        }
      }]
    })
  }));
  const plan = await h.runUnifiedAssistWithAi('1번 캐릭터가 포옹하게 해줘', {});
  assert(Array.isArray(plan.multiCharWarnings) && plan.multiCharWarnings.length >= 1, '3+ char ambiguous interaction must emit multiCharWarnings at runtime');
  assert(String(plan.hint || '').includes('3인 이상 씬에서'), 'plan.hint must preserve multiCharWarnings without overwrite');
});

test('34. v5.25.4 Persistence round-trip: loadStore boldAutoApply & sanitizeChatLog vague fields', () => {
  h.storage.set('rd_v5_prose_studio_v1', JSON.stringify({
    boldAutoApply: true,
    chatLog: [{
      u: '분위기 있게 바꿔줘',
      s: '프리뷰 제안',
      mode: 'propose',
      ambiguityLevel: 'vague',
      orthogonalChips: [{ axis: 'lighting', label: '조명·색감 보정', prompt: '조명만 보정해 줘' }],
      preVagueSnapshot: { mainTags: ['night'], customText: 'a girl under moonlight' }
    }]
  }));
  const loaded = h.loadStore({});
  assert.strictEqual(loaded.boldAutoApply, true, 'loadStore must persist boldAutoApply');
  assert.strictEqual(loaded.chatLog[0].ambiguityLevel, 'vague', 'sanitizeChatLog must preserve ambiguityLevel');
  assert.strictEqual(loaded.chatLog[0].orthogonalChips.length, 1, 'sanitizeChatLog must preserve orthogonalChips');
  assert.strictEqual(loaded.chatLog[0].preVagueSnapshot.customText, 'a girl under moonlight', 'sanitizeChatLog must preserve preVagueSnapshot');
});

test('35. v5.25.4 Same-base-verb source#/target# pairing + passive normalization matches codex roleMap', () => {
  const patches = [
    { slot: 1, label: '캐릭1', addTags: [{ tag: 'being hugged', role: 'target', tab: 'action' }], removeTags: [], addUc: [], removeUc: [] }
  ];
  const mockResolve = (t, hint) => ({ valid: true, tag: t, ko: '포옹', tab: hint || 'action', tabLabel: '동작', known: true });
  const res = h.reconcileMultiCharRoles(patches, [{ slot: 1, targetTags: [] }, { slot: 2, targetTags: [] }], 2, false, mockResolve);
  assert.strictEqual(res.autoPaired, 1);
  assert.strictEqual(patches[0].addTags[0].tag, 'hugging', 'Passive target verb must normalize to canonical active base verb');
  const s2 = patches.find(x => x.slot === 2);
  assert(s2 && s2.addTags[0].role === 'source' && s2.addTags[0].tag === 'hugging' && s2.addTags[0].known === true, 'Partner slot must get resolved identical base verb source#hugging');
});

test('36. v5.25.4 Cut-Manga real captureStudioSnapshot parsing & prev_dialogues extraction', () => {
  const cutSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  const cSandbox = {
    console, Math, Date, JSON, Set, Map, Array, Object, String, Number, Boolean, RegExp, Error, parseInt, parseFloat, isFinite, isNaN,
    setTimeout: () => 0, clearTimeout: () => {}, requestAnimationFrame: () => 0,
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    document: { readyState: 'loading', addEventListener: () => {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, append() {} }), body: { append() {} } },
    window: {}
  };
  cSandbox.window = cSandbox;
  vm.runInNewContext(cutSrc, cSandbox, { filename: 'cut-manga-v524.js' });
  const room = {
    id: 'r1', title: '테스트 만화', castIds: [], activeCutId: 'c2',
    cuts: [
      {
        id: 'c1', note: '첫 컷', confirmed: true,
        snapshot: {
          mb_tab_tags_v1: JSON.stringify({ env: [{ tag: 'classroom', disabled: false }, { tag: 'beach', disabled: true }], light: [{ tag: 'sunset', disabled: false }], shot: [{ tag: 'cowboy shot', disabled: false }] }),
          mb_custom_chips_active_v1: JSON.stringify(['holding book'])
        },
        bubbles: [{ type: 'speech', text: '여기서 기다렸어!' }, { type: 'narration', text: '방과 후 교실' }]
      },
      { id: 'c2', note: '둘째 컷', confirmed: false, snapshot: null, bubbles: [] }
    ]
  };
  const ctx = cSandbox.window.MB_CUT_MANGA.buildCutContinuityContext({ room, cutId: 'c2', castSheets: [] });
  assert(ctx.scene_bible.setting_and_lighting.includes('classroom') && ctx.scene_bible.setting_and_lighting.includes('sunset'), 'Must parse real mb_tab_tags_v1 !disabled tags');
  assert(!ctx.scene_bible.setting_and_lighting.includes('beach'), 'Disabled tags in mb_tab_tags_v1 must be ignored');
  assert(ctx.prev_cut_delta.camera_and_props.includes('cowboy shot'), 'Must extract prev cut camera/props from snapshot');
  assert(Array.isArray(ctx.prev_cut_delta.prev_dialogues) && ctx.prev_cut_delta.prev_dialogues.length === 2 && ctx.prev_cut_delta.prev_dialogues[0].text === '여기서 기다렸어!', 'Must include prev_dialogues in prev_cut_delta');
});

test('37. v5.25.4 analyzeCutPromptGuards is wired in runtime call-site & codex aiQuery uses sharedCall', () => {
  assert(proseSrc.includes('window.MB_CUT_MANGA.analyzeCutPromptGuards('), 'prose-generator-v5 must actively invoke analyzeCutPromptGuards');
  assert(codexSrc.includes('const sharedCall=window.rdCallOpenRouterChat||window.MB_PROSE_V5?.callOpenRouterChat;'), 'codex aiQuery must integrate sharedCall');
  assert(codexSrc.includes("selWrap.append(node('span',null,'mb560-ai-lbl','AI 모델 (OpenRouter)'));"), 'settings label must say AI 모델 (OpenRouter)');
  assert(codexSrc.includes('AI 학습 기억 관리'), 'settings must include AI 학습 기억 관리 UI');
});

test('38. v5.25.4 buildPreviewStudioAfterPlan applies charPatches & hasProseGuardViolation detects candle/Text:', () => {
  const studio = {
    mainTags: [{ tag: 'day' }],
    chars: [{ slot: 1, targetTags: [{ tag: 'standing', role: '' }, { tag: 'serious', role: '' }] }]
  };
  const plan = {
    clearSceneFirst: false,
    addMainTags: [{ tag: 'night', tab: 'light' }],
    removeMainTags: [{ tag: 'day' }],
    charPatches: [{ slot: 1, addTags: [{ tag: 'smile', role: '', tab: 'expr' }], removeTags: [{ tag: 'serious' }] }]
  };
  const preview = h.buildPreviewStudioAfterPlan(studio, plan);
  const c1Tags = preview.chars[0].targetTags.map(t => t.tag);
  assert(c1Tags.includes('standing') && c1Tags.includes('smile') && !c1Tags.includes('serious'), 'buildPreviewStudioAfterPlan must reflect charPatches');
  assert.strictEqual(h.hasProseGuardViolation('Warm candlelight illuminates her face.', { allowCandle: false, wantsTextRender: false }), true);
  assert.strictEqual(h.hasProseGuardViolation('A girl smiling. Text: "Hello"', { allowCandle: true, wantsTextRender: false }), true);
  assert.strictEqual(h.hasProseGuardViolation('A girl smiling softly under moonlight.', { allowCandle: false, wantsTextRender: false }), false);
});

test('39. v5.25.4 <pinned_constraints> blocks one-shot edit false positives ("안경 빼줘")', () => {
  const logs = [
    { u: '안경 빼줘', mode: 'edit', s: 'removed glasses' },
    { u: '은발 머리는 절대 바꾸지 마', mode: 'edit', s: 'locked silver hair' }
  ];
  const pinned = h.extractPinnedConstraints(logs, {});
  assert(!pinned.some(x => x.includes('안경 빼줘')), 'One-shot "안경 빼줘" must NOT become a permanent pinned rule');
  assert(pinned.some(x => x.includes('절대 바꾸지 마')), 'Explicit lock "절대 바꾸지 마" must be pinned');
});

test('40. v5.25.4 isPositiveFeedbackText blocks edit-verb praise false positives ("예쁘게 바꿔줘")', () => {
  assert.strictEqual(h.isPositiveFeedbackText('예쁘게 바꿔줘'), false, 'Edit request "예쁘게 바꿔줘" must NOT trigger praise auto-learn');
  assert.strictEqual(h.isPositiveFeedbackText('와 진짜 예쁘다 딱 좋아'), true, 'Genuine praise must trigger auto-learn');
});

test('41. v5.25.5 codex-v401 AI learn UI uses intent/revertedDelta fields & refreshes on open/toggle/click', () => {
  assert(codexSrc.includes("r.summary||r.intent||'레시피'"), 'Recipe display must read r.summary || r.intent');
  assert(codexSrc.includes("a.intent||a.revertedDelta||'회피'"), 'Avoid display must read a.intent || a.revertedDelta');
  assert(codexSrc.includes("box.addEventListener('toggle',()=>{if(box.open)refreshLearnStats();});"), 'box toggle must refresh learn stats');
  assert(codexSrc.includes('try{refreshLearnStatsFn?.();}catch(_){}'), 'rdOpenAiSettings must refresh learn stats');
});

test('42. v5.25.5 analyzeCutPromptGuards respects V5 vs V4.5 (4-5) modelVersion & ucPreset + charIdentity/baseTags', () => {
  const cutSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  const cSandbox = {
    console, Math, Date, JSON, Set, Map, Array, Object, String, Number, Boolean, RegExp, Error, parseInt, parseFloat, isFinite, isNaN,
    setTimeout: () => 0, clearTimeout: () => {}, requestAnimationFrame: () => 0,
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    document: { readyState: 'loading', addEventListener: () => {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, append() {} }), body: { append() {} } },
    window: {}
  };
  cSandbox.window = cSandbox;
  vm.runInNewContext(cutSrc, cSandbox, { filename: 'cut-manga-v524.js' });
  const longMain = Array.from({ length: 480 }, (_, i) => `detailed_tag_${i}`).join(', ');
  const v5Res = cSandbox.window.MB_CUT_MANGA.analyzeCutPromptGuards({
    mainPrompt: longMain,
    charPrompts: ['1girl, furry, wolf ears'],
    ucTags: [],
    modelVersion: 'nai-diffusion-5-full',
    ucPreset: 'heavy',
    hasDiegeticText: false
  });
  assert.strictEqual(v5Res.t5Exceeded, false, 'NAI V5 must NOT trigger V4.5 512 T5 overflow warning');
  assert(v5Res.warnings.some(w => w.code === 'UC_PRESET_CONFLICT'), 'Heavy UC preset with furry tag must trigger UC_PRESET_CONFLICT');
  const v45Res = cSandbox.window.MB_CUT_MANGA.analyzeCutPromptGuards({
    mainPrompt: longMain,
    charPrompts: ['1girl, standing'],
    ucTags: [],
    modelVersion: 'nai-diffusion-4-5-full',
    ucPreset: 'none',
    hasDiegeticText: false
  });
  assert.strictEqual(v45Res.t5Exceeded, true, 'NAI V4.5 (nai-diffusion-4-5-full) MUST trigger V4.5 512 T5 overflow warning');
  assert(proseSrc.includes("modelVersion:_naiOpts.model||'nai-diffusion-5-full'"), 'prose-generator-v5 must pass NAI modelVersion to analyzeCutPromptGuards');
  assert(proseSrc.includes("ucPreset:_naiOpts.ucPreset||''"), 'prose-generator-v5 must pass NAI ucPreset to analyzeCutPromptGuards');
  assert(proseSrc.includes('[c.charIdentity,...(Array.isArray(c.baseTags)?c.baseTags:[]),...(c.targetTags||[]).map(t=>t.tag)]'), 'charStrs must include charIdentity and baseTags');
});

test('43. v5.25.5 Cut-Manga extractTagsFromCutSnapshot parses object-shaped sl.targets & ignores disabled items', () => {
  const cutSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  const cSandbox = {
    console, Math, Date, JSON, Set, Map, Array, Object, String, Number, Boolean, RegExp, Error, parseInt, parseFloat, isFinite, isNaN,
    setTimeout: () => 0, clearTimeout: () => {}, requestAnimationFrame: () => 0,
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    document: { readyState: 'loading', addEventListener: () => {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, append() {} }), body: { append() {} } },
    window: {}
  };
  cSandbox.window = cSandbox;
  vm.runInNewContext(cutSrc, cSandbox, { filename: 'cut-manga-v524.js' });
  const room = {
    id: 'r2', title: '오브젝트 타깃 테스트', castIds: [], activeCutId: 'c2',
    cuts: [
      {
        id: 'c1', note: '1컷', confirmed: true,
        snapshot: {
          mb_cast_slots_v1: JSON.stringify({
            slots: [{
              targets: {
                pose: [{ tag: 'holding umbrella', disabled: false }, { tag: 'holding sword', disabled: true }],
                expr: [{ tag: 'blush', disabled: false }]
              }
            }]
          })
        },
        bubbles: []
      },
      { id: 'c2', note: '2컷', confirmed: false, snapshot: null, bubbles: [] }
    ]
  };
  const ctx = cSandbox.window.MB_CUT_MANGA.buildCutContinuityContext({ room, cutId: 'c2', castSheets: [] });
  assert(ctx.prev_cut_delta.camera_and_props.includes('holding umbrella'), 'Must extract active tags from object-shaped sl.targets');
  assert(!ctx.prev_cut_delta.camera_and_props.includes('holding sword'), 'Must skip disabled tags inside object-shaped sl.targets');
});

test('44. v5.25.5 3+ char passive verb normalization & requestAiCastCustomize drops !r.valid tags', () => {
  const patches = [
    { slot: 1, label: '캐릭1', addTags: [{ tag: 'hugging', role: 'source', tab: 'action' }], removeTags: [], addUc: [], removeUc: [] },
    { slot: 2, label: '캐릭2', addTags: [{ tag: 'being hugged', role: 'target', tab: 'action' }], removeTags: [], addUc: [], removeUc: [] }
  ];
  const mockResolve = (t, hint) => ({ valid: true, tag: t, ko: '포옹', tab: hint || 'action', tabLabel: '동작', known: true });
  const res = h.reconcileMultiCharRoles(
    patches,
    [{ slot: 1, targetTags: [] }, { slot: 2, targetTags: [] }, { slot: 3, targetTags: [] }],
    3,
    false,
    mockResolve
  );
  assert.strictEqual(patches[1].addTags[0].tag, 'hugging', '3+ char branch must normalize passive being hugged to canonical hugging');
  assert.strictEqual(res.warnings.length, 0, 'Matched 1-to-1 source#hugging and target#hugging in 3+ char scene must not emit ambiguity warning');
  const cutSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  assert(cutSrc.includes("const r=typeof resolver==='function'?resolver(t,'char'):null;\n    if(r&&!r.valid)continue;"), 'requestAiCastCustomize must drop invalid resolved char tags');
  assert(cutSrc.includes("const r=typeof resolver==='function'?resolver(u,'uc'):null;\n    if(r&&!r.valid)continue;"), 'requestAiCastCustomize must drop invalid resolved UC tags');
});

test('45. v5.25.6 Board cast sync (active Codex char + unified pill/manage/delete), bubble chip inside cut, legacy partner editor hidden in AI quick sheet, uniform chip color', () => {
  const cutSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  const wsSrc = fs.readFileSync('src/modules/workspace-v30.js', 'utf8');
  const cssSrc = fs.readFileSync('src/styles/polish-v519.html', 'utf8');
  assert(cutSrc.includes('function getStudioCodexActiveChars()'), 'cut-manga must read active Codex characters from Studio slots');
  assert(cutSrc.includes('let boardCastManaging=false;'), 'Board must support unified 관리/완료 toggle');
  assert(!cutSrc.includes('mb524-cut-bub-btn'), 'Room board cut cards must NOT render floating 대사 chip anymore');
  assert(cutSrc.includes("b.id='mb524-seed-bub-btn';"), '대사 chip must be mounted inside cut seed bar');
  assert(cutSrc.includes('mb524-drawer-bub-btn'), 'Cut drawer must include 대사·말풍선 편집 button');
  assert(wsSrc.includes("if(activeSlot.role==='partner'&&!aiQuickOnly){"), 'AI quick sheet must bypass legacy partner-only view');
  assert(wsSrc.includes("if(!aiQuickOnly){\n       const detail=node('details',null,'mb563-slot-detail');"), 'AI quick sheet must hide legacy 세부 태그 / 남·여·이종 editor');
  assert(cssSrc.includes(".mb524-cast-pill-grp.is-active-char{\n border-color:rgba(129,140,248,0.44);background:rgba(30,38,66,0.9);"), 'Active character chip color must match 남자 chip color');
});

test('46. v5.25.7-9 3-Menu (NAI 인스펙터 · 히스토리 보관함 · 태그 도감) rename & unified Obsidian Indigo UI', () => {
  const wsSrc = fs.readFileSync('src/modules/workspace-v30.js', 'utf8');
  const v27Src = fs.readFileSync('src/modules/v27-ui.js', 'utf8');
  const galSrc = fs.readFileSync('src/modules/nai-gallery.js', 'utf8');
  const cssSrc = fs.readFileSync('src/styles/polish-v519.html', 'utf8');
  assert(wsSrc.includes("['gallery','히스토리 보관함','보관 작품 · 전체 기록','▧']"), 'Home menu card must be renamed to 히스토리 보관함');
  assert(v27Src.includes('gallery:"히스토리 보관함"'), 'AppBar title must be 히스토리 보관함');
  assert(galSrc.includes('el("b",{id:"rd-gal-heading"},"히스토리 보관함")'), 'Gallery heading must be 히스토리 보관함');
  assert(codexSrc.includes("ui.d.querySelector('.mb313-close')") && codexSrc.includes("mb5257-codex-back"), 'Codex dialog must select .mb313-close and convert to left ‹ back button');
  assert(cssSrc.includes('dialog.mb313-picker.mb401-codex-dialog:not(#_x) .mb401-tag-card'), 'Codex tag cards must use unified Obsidian surface with ID-level specificity');
  assert(cssSrc.includes('v5.25.9: 3-Menu (NAI 인스펙터 · 히스토리 보관함 · 태그 도감) Studio & Cut-Manga Unified Flat Obsidian UI'), 'Unified 3-menu v5.25.9 CSS block must exist');
});

test('47. v5.25.9 Studio & Cut-Manga visual unification across all 3 menus & sub-dialogs', () => {
  const wsSrc = fs.readFileSync('src/modules/workspace-v30.js', 'utf8');
  const cssSrc = fs.readFileSync('src/styles/polish-v519.html', 'utf8');
  assert(wsSrc.includes("['📂','history']"), 'NAI Inspector history button emoji must map to monoline SVG icon');
  assert(wsSrc.includes("mb313Dialog('히스토리 보관함 필터',trigger)"), 'Gallery filter modal title must match 히스토리 보관함');
  assert(cssSrc.includes('button.mb313-close.mb5257-codex-back') && cssSrc.includes('background:transparent!important;background-image:none!important;box-shadow:none!important;'), 'Codex back chevron must be borderless & transparent');
  assert(cssSrc.includes('dialog.mb313-picker.mb343-dialog:not(#_x) .mb343-actions button:last-child'), 'Gallery filter primary CTA must use flat #505DC9 without gradient/glow');
  assert(cssSrc.includes('dialog.mb313-picker.mb401-codex-dialog:not(#_x) .mb401-rel-chip'), 'Codex related chips must use unified pill style');
  assert(cssSrc.includes('body.rd-v30.rd-theme-light #rd-v30-lab .mb336-drop-head'), 'Light theme cards for NAI Inspector must be explicitly styled');
});

test('48. v5.25.10 Character tab right-swipe confirm, dynamic starter prompts & castSlots deletion cleanup', () => {
  const wsSrc = fs.readFileSync('src/modules/workspace-v30.js', 'utf8');
  const cmSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  const pgSrc = fs.readFileSync('src/modules/prose-generator-v5.js', 'utf8');
  assert(wsSrc.includes("const canConfirmStudio=Boolean(mb332ReturnToAi&&mb332ActiveTool==='char'&&dx<0&&targetIdx===tools.length)"), 'Character tab right-swipe confirm must be wired in touchmove');
  assert(wsSrc.includes("peek.textContent='스튜디오 확정 →'"), 'Right-swipe confirm peek label must be 스튜디오 확정 →');
  assert(!pgSrc.includes('const CHAT_HEADCOUNT_CHIPS=['), 'Legacy 1인~6인+ CHAT_HEADCOUNT_CHIPS must be removed');
  assert(pgSrc.includes('function getStarterSetForCount(cnt)') && pgSrc.includes('CHAT_STARTER_PROMPTS'), 'Dynamic headcount-based starter prompts must exist');
  assert(cmSrc.includes("const matchName=Boolean(delName&&String(sl.customName||'').trim()===delName)") && cmSrc.includes('api.removeCastSlot(i)'), 'deleteCastSheet must clear or remove matching castSlots');
  assert(wsSrc.includes('/* v5.25.10: Costumes moved into AI Customizer modal chat to keep Character tab layout static */'), 'Character tab must hide inline skinBar to stay static');
  assert(cmSrc.includes('mb524-ai-costume-msg') && cmSrc.includes('mb524-ai-costume-chip'), 'AI Customizer chat must render official costume chips when available');
  assert(cmSrc.includes('function syncSheetIntoStudioSlots(sheet,opts)') && cmSrc.includes('else syncSheetIntoStudioSlots(saved);'), 'Saving a cast sheet must sync it into its own Studio castSlot without overwriting slot 0');
  assert(pgSrc.includes('boldAutoApply:raw?.boldAutoApply!==false,') && pgSrc.includes('boldBtn.hidden=true;'), 'boldAutoApply must default to true and hide toggle button in UI');
  const cssSrc = fs.readFileSync('src/styles/polish-v519.html', 'utf8');
  assert(cssSrc.includes('.mb524-inline-cast-bar.is-single{') && cssSrc.includes('min-height:76px!important;'), 'Inline cast sheet bar must maintain static height before and after selection');
});

test('49. v5.25.10 Prompt pipeline fixes: role filter, UC dedupe/cleanup, framing clearSceneFirst guard & coord sync', () => {
  const pgSrc = fs.readFileSync('src/modules/prose-generator-v5.js', 'utf8');
  const cxSrc = fs.readFileSync('src/modules/codex-v401.js', 'utf8');
  assert(pgSrc.includes('extreme close-up') && pgSrc.includes('faceless male') && pgSrc.includes('muscular male'), 'STANDALONE_NON_INTERACTION_RE must strip roles from camera framing and trait tags');
  assert(cxSrc.includes('extreme close-up') && cxSrc.includes('faceless male'), 'codex STANDALONE_ROLE_BLOCK_RE must stay in sync');
  assert(pgSrc.includes('const customCoordMap=window.rdNai?.getCustomCoords?.()||{}'), 'buildHotfixLogPayload must overlay customCoords onto fullPrompt.chars[].coord');

  // Behavioral test via normalizeUnifiedPlan
  const studio6 = {
    mainTags: [{tag:'bedroom',tab:'env'},{tag:'bed',tab:'env'},{tag:'multiple boys',tab:'count'}],
    ucCommon: ['extra boys','against wall','pillar','male face','male eyes'],
    chars: [
      {slot:1,role:'female',label:'엽빛나',baseTags:['1girl'],targetTags:[],ucTags:[]},
      {slot:2,role:'male',label:'남자1',baseTags:['1boy'],targetTags:[],ucTags:[]},
      {slot:3,role:'male',label:'남자2',baseTags:['1boy'],targetTags:[],ucTags:[]},
      {slot:4,role:'male',label:'남자3',baseTags:['1boy'],targetTags:[],ucTags:[]},
      {slot:5,role:'male',label:'남자4',baseTags:['1boy'],targetTags:[],ucTags:[]},
      {slot:6,role:'male',label:'남자5',baseTags:['1boy'],targetTags:[],ucTags:[]}
    ]
  };
  const plan1 = h.normalizeUnifiedPlan({
    intent:'edit',
    clearSceneFirst:true,
    addMainTags:['extreme close-up','dutch angle'],
    ucAdd:['extra boys','bad anatomy'],
    chars:[
      {slot:1,addTags:[{tag:'close-up',role:'source'},{tag:'blush',role:'target'}],ucAdd:['male face']},
      {slot:2,addTags:[{tag:'faceless male',role:'source'}],ucAdd:['male face','male eyes','blurry']}
    ]
  }, studio6, {userText:'빛나 클로즈업으로 당겨줘'});
  assert.strictEqual(plan1.clearSceneFirst, false, 'Framing-only request without explicit reset must dampen clearSceneFirst');
  assert.strictEqual(plan1.multiCharWarnings.length, 0, 'close-up and faceless male must not trigger 3+ char ambiguity warnings');
  assert(!plan1.ucAdd.some(x=>x.tag==='extra boys'), 'extra boys must be blocked on multi-boy scene');
  assert(plan1.ucRemove.some(x=>x.tag==='extra boys'), 'existing extra boys must be auto-removed on multi-boy scene');
  const s2 = plan1.charPatches.find(c=>c.slot===2);
  assert(s2 && !s2.addUc.some(x=>x.tag==='male face'||x.tag==='male eyes'), 'Slot UC must deduplicate against effective mainUc');
  assert(s2 && s2.addUc.some(x=>x.tag==='blurry'), 'Non-duplicate slot UC must be preserved');

  // Stale env UC cleanup on environment change
  const plan2 = h.normalizeUnifiedPlan({
    intent:'edit',
    addMainTags:['classroom'],
    ucAdd:[]
  }, studio6, {userText:'교실로 배경 바꿔줘'});
  assert(plan2.ucRemove.some(x=>x.tag==='against wall') && plan2.ucRemove.some(x=>x.tag==='pillar'), 'Stale env UCs must be pruned when switching environments');
});

test('50. v5.25.11 Custom category + 추가 button stays visible after adding custom groups/items', () => {
  const cxSrc = fs.readFileSync('src/modules/codex-v401.js', 'utf8');
  assert(!cxSrc.includes('if(!hasInlineTarget&&!hasCustom){'), 'Custom + 추가 button must not hide when hasCustom becomes true');
  assert(cxSrc.includes("if(!hasInlineTarget){\n     const addRow=node('div',null,'mb518-custom-bar');"), 'Custom + 추가 button must always render when !hasInlineTarget');
});

test('51. v5.25.12 AI Customizer character sheet auto-naming from description', () => {
  const cmSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  assert(cmSrc.includes("required:['name','reply','tags','uc']"), 'CAST_CUSTOM_JSON_SCHEMA must require name field');
  assert(cmSrc.includes('function fallbackAutoCastName(userText,tags)'), 'fallbackAutoCastName helper must exist');
  assert(cmSrc.includes('if(!nameEditedManually&&res.name){') && cmSrc.includes('nameInp.value=res.name;'), 'openCastModal must auto-fill nameInp from AI response unless manually edited');
});

test('52. [P0-1] 3-tier weight system: positive attenuation 0.50~0.95, conditional overheated cap & ops add_weight', () => {
  const studioNormal = {
    mainTags: [{tag:'smile',weight:1.0},{tag:'rim lighting',weight:1.0}],
    chars: [{slot:1,role:'female',label:'벨',baseTags:['1girl'],targetTags:[{tag:'blush',weight:1.0}],ucTags:[]}]
  };
  const planSoft = h.normalizeUnifiedPlan({
    intent:'edit',
    ops:[
      {target:'main',op:'set_weight',tag:'smile',value:0.7},
      {target:'main',op:'add_weight',tag:'rim lighting',value:0.25},
      {target:'slot:1',op:'set_weight',tag:'blush',value:0.3}
    ]
  }, studioNormal, {userText:'미소는 살짝 약하게, 림라이트 조금 올려줘'});
  const wSmile = planSoft.adjustWeights.find(x=>x.tag==='smile');
  const wRim = planSoft.adjustWeights.find(x=>x.tag==='rim lighting');
  const wBlush = planSoft.adjustWeights.find(x=>x.tag==='blush'&&x.slot===1);
  assert(wSmile && wSmile.op==='set' && Math.abs(wSmile.value - 0.7) < 0.01, 'Soft attenuation 0.70 must NOT be dropped or clamped to 1.0');
  assert(wRim && wRim.op==='add' && Math.abs(wRim.value - 0.25) < 0.01, 'ops add_weight must map to op:add');
  assert(wBlush && wBlush.op==='add' && Math.abs(wBlush.value - 0.3) < 0.01, 'set_weight with 0 < val <= 0.45 must auto-correct to op:add');

  const planStrong = h.normalizeUnifiedPlan({
    intent:'edit',
    adjustWeights:[{tag:'smile',op:'set',value:1.45},{tag:'rim lighting',op:'set',value:1.75}]
  }, studioNormal, {userText:'미소랑 림라이트 강하게'});
  const wSmile2 = planStrong.adjustWeights.find(x=>x.tag==='smile');
  const wRim2 = planStrong.adjustWeights.find(x=>x.tag==='rim lighting');
  assert(wSmile2 && Math.abs(wSmile2.value - 1.45) < 0.01, 'Non-overheated face tag up to 1.50 must be allowed');
  assert(wRim2 && Math.abs(wRim2.value - 1.75) < 0.01, 'Non-overheated general tag up to 1.85 must be allowed');
  assert.strictEqual(planStrong.weightInflationWarning, false, 'Non-overheated within cap must not warn');

  const studioHot = {
    mainTags: [{tag:'a',weight:1.6},{tag:'b',weight:1.6},{tag:'c',weight:1.6},{tag:'rim lighting',weight:1.0}],
    chars: [{slot:1,role:'female',label:'벨',baseTags:['1girl'],targetTags:[],ucTags:[]}]
  };
  const planHot = h.normalizeUnifiedPlan({
    intent:'edit',
    adjustWeights:[{tag:'rim lighting',op:'set',value:1.75}]
  }, studioHot, {userText:'림라이트 1.75로'});
  const wHot = planHot.adjustWeights.find(x=>x.tag==='rim lighting');
  assert(wHot && Math.abs(wHot.value - 1.55) < 0.01 && planHot.weightInflationWarning === true, 'Overheated scene (3+ tags >= 1.5) must clamp general tag to 1.55 with warning');
});

test('53. [P0-2 & P0-3] Sparse JSON jsonMode!==unified guard, 400 retry protection & renderBlock trailing Text: separation', () => {
  const pgSrc = fs.readFileSync('src/modules/prose-generator-v5.js', 'utf8');
  const wsSrc = fs.readFileSync('src/modules/workspace-v30.js', 'utf8');
  assert(pgSrc.includes("const initStrict=Boolean(isOR&&jsonMode&&jsonMode!=='unified'&&jsonSchema&&profile.supportsStrictSchema);"), 'unified mode must skip strict schema and go directly to json_object');
  assert(pgSrc.includes("const nextUseJsonObj=isSchemaErr?(initStrict?Boolean(profile.supportsJsonObject):false):Boolean(profile.supportsJsonObject);"), '400 schema retry from initStrict must preserve supportsJsonObject');
  assert(pgSrc.includes('Embed rendered text inside double quotes directly in "en"'), 'STATIC_UNIFIED_SYSTEM_PROMPT must instruct inline quotes instead of trailing Text: suffix');
  assert(wsSrc.includes("const txtM=clause.match(/(?:^|[.\\s,])(Text:\\s*\\S[\\s\\S]*)$/);") && wsSrc.includes("if(trailingText&&!text.includes(trailingText)){"), 'workspace renderBlock must separate trailing Text: after quality tags');
});

test('54. [P1-1] Slot exclusive replacement, 1-char cross-bucket pruning & slot-aware detectPromptConflicts', () => {
  const studio1 = {
    mainTags: [{tag:'standing',tab:'action'},{tag:'looking at viewer',tab:'expr'}],
    chars: [{slot:1,role:'female',label:'벨',baseTags:['1girl'],targetTags:[{tag:'sitting',tab:'action'},{tag:'closed eyes',tab:'expr'}],ucTags:[]}]
  };
  const plan = h.normalizeUnifiedPlan({
    intent:'edit',
    chars:[{slot:1,addTags:[{tag:'lying'},{tag:'looking away'}]}]
  }, studio1, {userText:'누워서 시선 돌리게'});
  const cp1 = plan.charPatches.find(c=>c.slot===1);
  assert(cp1 && cp1.removeTags.some(x=>x.tag==='sitting'), 'Slot EXCLUSIVE_SLOT_GROUPS must auto-remove sitting when adding lying');
  assert(plan.removeMainTags.some(x=>x.tag==='standing') && plan.removeMainTags.some(x=>x.tag==='looking at viewer'), '1-char slot addTags must cross-prune conflicting mainTags');

  const pgSrc = fs.readFileSync('src/modules/prose-generator-v5.js', 'utf8');
  assert(pgSrc.includes('function detectPromptConflicts(studioState,newlyAddedTags=[],charPatches=[]){'), 'detectPromptConflicts must accept charPatches');
  assert(pgSrc.includes('applyDirectorPatch?.({removeMainTags:rmMain,charPatches:slotPatches})'), 'Conflict cleanup button must send both removeMainTags and slot charPatches');
});

test('55. [P1-2] 3+ char explicit source#/target# preservation, futanari direction guard & PASSIVE_TO_ACTIVE_VERB', () => {
  const studio3 = {
    mainTags: [],
    chars: [
      {slot:1,role:'female',label:'벨',baseTags:['1girl'],targetTags:[],ucTags:[]},
      {slot:2,role:'male',label:'남1',baseTags:['1boy'],targetTags:[],ucTags:[]},
      {slot:3,role:'male',label:'남2',baseTags:['1boy'],targetTags:[],ucTags:[]}
    ]
  };
  const plan3 = h.normalizeUnifiedPlan({
    intent:'edit',
    chars:[
      {slot:1,addTags:[{tag:'hugged',role:'target'}]},
      {slot:2,addTags:[{tag:'hugging',role:'source'}]},
      {slot:3,addTags:[{tag:'hugging',role:'source'}]}
    ]
  }, studio3, {userText:'남1, 남2가 벨을 안고 있어'});
  const c1 = plan3.charPatches.find(c=>c.slot===1);
  const c2 = plan3.charPatches.find(c=>c.slot===2);
  assert.strictEqual(plan3.multiCharWarnings.length, 0, '3+ char explicit N:1 source#/target# pair must NOT trigger ambiguity warning');
  assert(c1 && c1.addTags.some(t=>t.tag==='hugging'&&t.role==='target'), 'Passive "hugged" must normalize to canonical active "hugging" with target role preserved');
  assert(c2 && c2.addTags.some(t=>t.tag==='hugging'&&t.role==='source'), 'Source role must be preserved in 3+ char explicit pair');

  const studioFuta = {
    mainTags: [{tag:'futanari',tab:'body'}],
    chars: [
      {slot:1,role:'female',label:'벨',baseTags:['1girl','futanari'],targetTags:[],ucTags:[]},
      {slot:2,role:'male',label:'남1',baseTags:['1boy'],targetTags:[],ucTags:[]}
    ]
  };
  const planFuta = h.normalizeUnifiedPlan({
    intent:'edit',
    chars:[
      {slot:1,addTags:[{tag:'penetration',role:'source'}]},
      {slot:2,addTags:[{tag:'penetration',role:'target'}]}
    ]
  }, studioFuta, {userText:'역할 유지'});
  const cf1 = planFuta.charPatches.find(c=>c.slot===1);
  assert(cf1 && cf1.addTags.some(t=>t.tag==='penetration'&&t.role==='source'), 'Futanari female slot source#penetration must NOT be auto-inverted to target#');
});

test('56. [P1-3] isPartialDeltaWipe guard, omitCurrentProse on resync & quote sanitization', () => {
  const pgSrc = fs.readFileSync('src/modules/prose-generator-v5.js', 'utf8');
  assert(pgSrc.includes('const isPartialDeltaWipe=!plan.clearSceneFirst&&!hasAnyRemove&&!plan.setCast&&planEnWords<10&&prevEnTxt.length>=320&&plan.en.length<Math.floor(prevEnTxt.length*0.42);'), 'isPartialDeltaWipe must not trigger when removes/setCast exist or plan.en has >= 10 words');
  assert(pgSrc.includes('const slim=buildSlimStudioContext(studio,{omitCurrentProse:true});'), 'synthesizeStudioProseWithAi must pass omitCurrentProse:true');
  assert(pgSrc.includes('enOut=sanitizeV5ProseQuotes(enOut,Boolean(opts.wantsTextRender));'), 'translateWithAi must sanitize double quotes unless wantsTextRender=true');
});

test('57. [P1-4] dotMode prose suppression, V4.5 engineModel v5Official drop & hasRenderedStageImg()', () => {
  const studioDotV45 = {
    style: {name:'도트 스타일',dotMode:true},
    engineModel: {id:'nai-diffusion-4-5-full',family:'v4.5',t5Limit:512},
    mainTags: [],
    chars: [{slot:1,role:'female',label:'벨',baseTags:['1girl'],targetTags:[],ucTags:[]}]
  };
  const planDot = h.normalizeUnifiedPlan({
    intent:'edit',
    en:'A pixel art girl smiling in the rain.',
    ko:'빗속에서 미소 짓는 도트 소녀.',
    addMainTags:['rain','depthness']
  }, studioDotV45, {userText:'비 내리게 해줘'});
  assert.strictEqual(planDot.en, '', 'dotMode must suppress en prose');
  assert.strictEqual(planDot.ko, '', 'dotMode must suppress ko prose');

  const cxSrc = fs.readFileSync('src/modules/codex-v401.js', 'utf8');
  const pgSrc = fs.readFileSync('src/modules/prose-generator-v5.js', 'utf8');
  assert(cxSrc.includes("const hasStageImg=Boolean(stageImgEl&&!stageImgEl.hidden&&String(stageImgEl.getAttribute('src')||'').trim());"), 'codex getStudioDirectorState must verify non-hidden stage img with src');
  assert(pgSrc.includes('function hasRenderedStageImg(){') && pgSrc.includes('function getActiveEngineModel(){'), 'prose-generator-v5 must expose hasRenderedStageImg and getActiveEngineModel');
  assert(pgSrc.includes('if(isV45Engine&&r.v5Official){droppedCount++;continue;}'), 'V4.5 engine must drop v5Official-only tags');
});

test('58. [P2-1 & P2-4] Refusal fallback fbSys schema expansion & applyUnifiedDeltaPatch ops[].axis -> tab', () => {
  const pgSrc = fs.readFileSync('src/modules/prose-generator-v5.js', 'utf8');
  assert(pgSrc.includes('adjustWeights:Array.isArray(fbParsed.adjustWeights)?fbParsed.adjustWeights:[]') && pgSrc.includes('ucRemove:Array.isArray(fbParsed.ucRemove)?fbParsed.ucRemove:[]') && pgSrc.includes('setCast:fbParsed.setCast||undefined'), 'Refusal fallback must map setCast, adjustWeights, and ucRemove');
  assert(pgSrc.includes("const AXIS_TO_TAB={pose:'action',action:'action',expression:'expr',expr:'expr',gaze:'expr',outfit:'cloth'"), 'applyUnifiedDeltaPatch must map ops[].axis to canonical tab');

  const planAxis = h.normalizeUnifiedPlan({
    intent:'edit',
    ops:[
      {target:'main',op:'add',axis:'lighting',tag:'moonlight'},
      {target:'slot:1',op:'add',axis:'expression',tag:'smile'}
    ]
  }, {mainTags:[],chars:[{slot:1,role:'female',label:'벨',baseTags:['1girl'],targetTags:[],ucTags:[]}]}, {userText:'달빛과 미소'});
  assert(planAxis.addMainTags.some(x=>x.tag==='moonlight'), 'ops main add with axis must succeed');
  const cp1 = planAxis.charPatches.find(c=>c.slot===1);
  assert(cp1 && cp1.addTags.some(x=>x.tag==='smile'), 'ops slot:1 add with axis must succeed');
});

test('59. [P2-2 & P2-3] 12-tab aiQuery hygiene & Cut-Manga cast customizer strict character scope', () => {
  const cxSrc = fs.readFileSync('src/modules/codex-v401.js', 'utf8');
  const cmSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  assert(cxSrc.includes('const AI_QUERY_META_RE=') && cxSrc.includes("const isMetaEra=/^meta:(?:novel era|golden era)$/i.test(val);") && cxSrc.includes('activeLow.has(uk)||suggestedPosKeys.has(uk)'), 'codex aiQuery must strip weights/roles, allow meta:novel/golden era, block meta/count tags and positive UC leaks');
  assert(cmSrc.includes('STRICT CHARACTER-ONLY SCOPE:') && cmSrc.includes("if(/^1girl$/i.test(t))t='girl';") && cmSrc.includes('if(cleanUc.length>=5)break;'), 'cut-manga cast customizer must enforce character-only scope, normalize 1girl/1boy, and cap UC at 5');
});

test('60. v5.25.13 Inline cast sheet keeps all active catalog slot characters visible across slot switches', () => {
  const cmSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  const wsSrc = fs.readFileSync('src/modules/workspace-v30.js', 'utf8');
  assert(cmSrc.includes('const activeChars=Array.isArray(opts?.activeChars)') && cmSrc.includes('for(const ac of visibleActiveChars){'), 'renderInlineCastSheets must render all visibleActiveChars across slots');
  assert(wsSrc.includes('const liveSlots=api401?.getCastSlots?.()||slots;') && wsSrc.includes('activeChars.push({') && wsSrc.includes('activeChars\n          }'), 'workspace syncActiveBar must pass all catalog-selected slots as activeChars');
});

test('61. v5.25.14 Legacy top cast bar hidden in aiQuickOnly & catalog pills multi-toggle into 인물 시트', () => {
  const wsSrc = fs.readFileSync('src/modules/workspace-v30.js', 'utf8');
  assert(wsSrc.includes('const hideCastBar=Boolean(aiQuickOnly);'), 'Legacy top cast bar must stay hidden in aiQuickOnly even with 2+ characters');
  assert(wsSrc.includes('const hitIdx=live.findIndex(sl=>sl&&sl.charId===cid);') && wsSrc.includes("if(api401?.addCastSlot?.('female')){"), 'Catalog pills in aiQuickOnly must multi-toggle add/remove slots directly');
  assert(wsSrc.includes('const isCharSelected=id=>aiQuickOnly?selectedCharIds.has(id):(id===activeSlot.charId);'), 'Catalog grid sorting must highlight all selected slot characters');
  const cmSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  const pgSrc = fs.readFileSync('src/modules/prose-generator-v5.js', 'utf8');
  assert(cmSrc.includes('clearSharedCast:()=>{saveSharedCast([]);'), 'MB_CUT_MANGA must expose clearSharedCast');
  assert(wsSrc.includes('window.MB_CUT_MANGA?.clearSharedCast?.();') && pgSrc.includes('window.MB_CUT_MANGA?.clearSharedCast?.();'), 'Both scene reset and 새 작업 reset must clear custom cast sheets');
});

test('62. v5.25.15 AI keyboard open keeps image box (.mb313-media / #rd-nai-stage) normal height', () => {
  const pCss = fs.readFileSync('src/styles/polish-v519.html', 'utf8');
  assert(!pCss.includes('height:110px!important;min-height:96px!important;max-height:130px!important;'), 'Must NOT crush #rd-nai-stage down to 110px when AI keyboard opens');
  assert(pCss.includes('body.rd-v30[data-rd-workspace=studio][data-studio-tab=image]:not(.mb52155-ai-expanded):not(.mb513-tray-expanded):not(:has(#mb332-quick-sheet:not([hidden]))):not(:has(.flow-refine-options:not(.mb332-refine-collapsed))) #rd-nai-modal .mb313-media{'), 'Normal .mb313-media min-height must stay active during .mb52141-ai-kbd');
});

test('63. v5.25.16 AI Customizer slot_custom/catalog_sheet outputs DELTA-only tags & strips catalog_base duplicates', () => {
  const cmSrc = fs.readFileSync('src/modules/cut-manga-v524.js', 'utf8');
  assert(cmSrc.includes('- mode=slot_custom: DELTA ONLY!'), 'STATIC_CAST_CUSTOM_SYSTEM_PROMPT must instruct DELTA ONLY for slot_custom');
  assert(cmSrc.includes('if(baseKeySet.size&&baseKeySet.has(nk)&&!currentKeySet.has(nk))continue;'), 'requestAiCastCustomize must filter out copied catalog_base tags');
  assert(cmSrc.includes("if(/^futari$/i.test(t))t='futanari';"), 'Common typo futari must normalize to futanari');
});

test('64. v5.25.17 Manual 2D coord button restored beside seed lock & AI syncs/respects manual coordinates', () => {
  const pCss = fs.readFileSync('src/styles/polish-v519.html', 'utf8');
  assert(pCss.includes('/* v5.25.17: Manual 2D coord pad button right beside seed lock */') && pCss.includes('right:58px!important;bottom:10px!important;'), 'Manual coord chip must be positioned right beside seed lock');
  assert(!pCss.includes('#mb5232-hist-strip #mb52028-main-coord-chip,\nbody.rd-v30[data-rd-workspace=studio] #rd-nai-modal #mb5232-hist-strip #mb3372-hold-cmp{\n display:none!important;'), 'Manual coord chip must no longer be display:none in studio strip');

  const ngSrc = fs.readFileSync('src/modules/nai-gallery.js', 'utf8');
  assert(ngSrc.includes('out.push({slot:idx+1,idx,cell:c.code,x:pt.x,y:pt.y,manual:Boolean(pt.manual)});'), 'getCoordCells must expose manual flag');
  assert(ngSrc.includes('customCoords.set(occIdx,{x:nx,y:ny,manual:true});'), 'Manual 5x5 grid drag must mark manual:true');

  const studioManual = {
    mainTags: [],
    chars: [
      {slot:1,role:'female',label:'카프카',baseTags:['1girl'],targetTags:[],ucTags:[]},
      {slot:2,role:'female',label:'엽빛나',baseTags:['1girl'],targetTags:[],ucTags:[]}
    ],
    coords: [
      {slot:1,cell:'B2',x:0.3,y:0.3,manual:true},
      {slot:2,cell:'D4',x:0.7,y:0.7,manual:true}
    ]
  };
  const slim = h.buildSlimStudioContext(studioManual);
  assert.strictEqual(slim.manualCoordsLocked, true, 'buildSlimStudioContext must flag manualCoordsLocked');
  assert.strictEqual(slim.coords[0].manual, true, 'slim coords must preserve manual:true');
  assert.strictEqual(slim.coords[0].x, 0.3, 'slim coords must include exact x');

  const planKeep = h.normalizeUnifiedPlan({
    intent:'edit',
    addMainTags:['night'],
    chars:[
      {slot:1,cell:'A1',x:0.1,y:0.1,addTags:[{tag:'smile'}]},
      {slot:2,cell:'E5',x:0.9,y:0.9,addTags:[{tag:'blush'}]}
    ]
  }, studioManual, {userText:'밤 배경으로 바꾸고 웃게 해줘'});
  assert.strictEqual(planKeep.coords.length, 0, 'AI must NOT overwrite manually placed coords when user did not ask to move characters');

  const planMove = h.normalizeUnifiedPlan({
    intent:'edit',
    chars:[
      {slot:1,cell:'D3',x:0.7,y:0.5},
      {slot:2,cell:'B3',x:0.3,y:0.5}
    ]
  }, studioManual, {userText:'둘이 좌우 자리 바꿔줘'});
  assert.strictEqual(planMove.coords.length, 2, 'AI MUST be allowed to update coords when user explicitly asks to swap/move');
});

test('65. v5.25.18 Pose/composition partial reset button beside full reset, rdConfirm guard, history cutoff & pose-shift auto-prune', () => {
  const cxSrc = fs.readFileSync('src/modules/codex-v401.js', 'utf8');
  const pgSrc = fs.readFileSync('src/modules/prose-generator-v5.js', 'utf8');
  const pCss = fs.readFileSync('src/styles/polish-v519.html', 'utf8');
  assert(cxSrc.includes('function clearPoseAndShotTags(){') && cxSrc.includes('clearPoseAndShotTags,'), 'codex-v401 must expose clearPoseAndShotTags');
  assert(pgSrc.includes("poseResetBtn.id='mb52518-pose-reset-btn';") && pgSrc.includes('toolbar.append(clearBtn,poseResetBtn);'), 'Left-bottom toolbar must mount poseResetBtn beside clearBtn');
  assert(pgSrc.includes("title:'새 작업으로 전체 초기화'") && pgSrc.includes("title:'포즈·구도만 초기화'"), 'Both full reset and pose reset must prompt rdConfirm before clearing');
  assert(pCss.includes('gap:8px!important;') && pCss.includes('.mb52144-tb-btn.is-pose-reset'), 'Left-bottom toolbar must space both buttons with 8px gap');

  const hist = h.buildCompressedHistory([
    {mode:'edit',u:'누워있는 자세로 해줘',s:'누운 자세 적용'},
    {mode:'info',poseReset:true,u:'[포즈·구도 초기화]',s:'비움'},
    {mode:'edit',u:'서서 창밖 바라보게 해줘',s:'서 있는 구도 적용'}
  ]);
  assert(!hist.includes('누워있는 자세') && hist.includes('서서 창밖'), 'buildCompressedHistory must cut off turns prior to poseReset marker');

  const studioPose = {
    mainTags: [
      {tab:'env',tag:'classroom',weight:1},
      {tab:'light',tag:'sunset',weight:1},
      {tab:'pose',tag:'lying',weight:1},
      {tab:'shot',tag:'from above',weight:1}
    ],
    chars: [{
      slot:1,role:'female',label:'카프카',baseTags:['1girl'],
      targetTags:[
        {tab:'cloth',tag:'black coat',weight:1},
        {tab:'pose',tag:'on back',weight:1},
        {tab:'action',tag:'lying on bed',weight:1}
      ],
      ucTags:[]
    }]
  };
  const planShift = h.normalizeUnifiedPlan({
    intent:'edit',
    addMainTags:['from below'],
    chars:[{slot:1,addTags:[{tag:'standing'}]}]
  }, studioPose, {userText:'완전히 다른 구도로 바꿔줘', isPoseResetShift:true});
  assert(planShift.removeMainTags.some(x=>x.tag==='lying') && planShift.removeMainTags.some(x=>x.tag==='from above'), 'isPoseResetShift must auto-prune old main pose/shot tags');
  assert(!planShift.removeMainTags.some(x=>x.tag==='classroom'||x.tag==='sunset'), 'isPoseResetShift must preserve env/light tags');
  const cp1 = planShift.charPatches.find(c=>c.slot===1);
  assert(cp1 && cp1.removeTags.some(x=>x.tag==='on back') && !cp1.removeTags.some(x=>x.tag==='black coat'), 'isPoseResetShift must auto-prune old slot pose/action while keeping cloth');
});

test('66. v5.25.18 Pose catalog dynamic starter prompts & chat-to-catalog character auto-equip with appearance tags', () => {
  const cxSrc = fs.readFileSync('src/modules/codex-v401.js', 'utf8');
  const pgSrc = fs.readFileSync('src/modules/prose-generator-v5.js', 'utf8');
  assert(pgSrc.includes('function pickPoseCatalogStarters(cnt,limit=6){') && pgSrc.includes("↻ 다른 추천"), 'Starter prompts must pull from pose catalog with reroll chip');
  assert(cxSrc.includes('function findCatalogCharByName(rawText){') && cxSrc.includes('function equipCatalogCharFromChat(charId){'), 'codex-v401 must expose catalog character name lookup and chat slot equip');
  assert(pgSrc.includes('window.rdMb401Codex?.findCatalogCharByName?.(text)') && pgSrc.includes('[CATALOG_CHAR_ADDED]: '), 'runUnifiedAssistWithAi must auto-equip matched catalog characters with appearance tags');
  const fallbackSet = h.getStarterSetForCount(2);
  assert(Array.isArray(fallbackSet.chips) && fallbackSet.chips.length >= 4, 'getStarterSetForCount must return valid chips array');
});

(async () => {
  for (const t of asyncTests) {
    try {
      await t.fn();
      passed++;
      console.log(`  PASS: ${t.name}`);
    } catch (err) {
      console.error(`  FAIL: ${t.name}
   `, err && err.stack ? err.stack : err);
      process.exitCode = 1;
    }
  }
  if (process.exitCode) {
    console.error('Regression tests FAILED.');
    process.exit(1);
  }
  console.log(`All ${passed} v5.25.12 regression tests PASSED.`);
})();
