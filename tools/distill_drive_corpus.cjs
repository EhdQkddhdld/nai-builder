#!/usr/bin/env node
'use strict';
/**
 * Distills and merges both Google Drive Gemini corpus folders:
 *   - nai-prose-corpus-v5_태스크 (10,677 lines)
 *   - nai-prose-corpus-v5_에이전트 (13,879 lines)
 *
 * Performs strict QA & de-cartesian distillation:
 *  1. Prioritizes cleaner Task records over Agent records on semantic overlap, while pooling distinct concise Korean synonyms.
 *  2. Collapses cartesian modifier/weather/lighting loops via Longest-Common-English-Prefix & Longest-Common-Korean-Suffix.
 *  3. Fixes raw "을(를)" / "이(가)" / "은(는)" / "과(와)" particle placeholders with proper Korean Hangul 받침 rules.
 *  4. Rejects ungrammatical synthetic adverbs ("살짝하게", "더욱 아주"), cross-slot location-polluted camera rows,
 *     and over-stuffed >32-char adjective chains.
 *  5. Normalizes safety-censored SFW romance items in agent/part03 & part04 to nsfw:false so genuine local NSFW blocks stay clean.
 *
 * Writes: src/prose/03_drive_distilled_v1.jsonl
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_DRIVE_DIR =
  '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/a8f11ad4-bcaa-4f37-b803-74642a80c125/scratch/drive_corpus';
const OUT_FILE = path.join(ROOT, 'src', 'prose', '03_drive_distilled_v1.jsonl');

const VALID_SLOTS = new Set([
  'cast', 'pov', 'pose', 'hands', 'legs', 'inter', 'expr',
  'cloth_state', 'body_fx', 'prop_act', 'setting', 'light', 'dialogue',
]);

function hasBatchim(ch) {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) {
    return (code - 0xac00) % 28 !== 0;
  }
  return /[lmnr013678]/i.test(ch);
}

function fixKoParticles(str) {
  return String(str || '')
    .replace(/([가-힣a-zA-Z0-9}])을\(를\)/g, (_, c) => c + (c === '}' ? '을' : hasBatchim(c) ? '을' : '를'))
    .replace(/([가-힣a-zA-Z0-9}])이\(가\)/g, (_, c) => c + (c === '}' ? '이' : hasBatchim(c) ? '이' : '가'))
    .replace(/([가-힣a-zA-Z0-9}])은\(는\)/g, (_, c) => c + (c === '}' ? '은' : hasBatchim(c) ? '은' : '는'))
    .replace(/([가-힣a-zA-Z0-9}])과\(와\)/g, (_, c) => c + (c === '}' ? '과' : hasBatchim(c) ? '과' : '와'))
    .replace(/\s+/g, ' ')
    .trim();
}

function commonWordPrefix(strs) {
  if (!strs.length) return '';
  if (strs.length === 1) return strs[0];
  const split = strs.map((s) => s.trim().split(/\s+/));
  const first = split[0];
  let k = 0;
  while (k < first.length && split.every((arr) => arr[k] === first[k])) k++;
  return first.slice(0, k).join(' ').replace(/[,;:-]+$/, '').trim();
}

function commonWordSuffix(strs) {
  if (!strs.length) return '';
  if (strs.length === 1) return strs[0];
  const split = strs.map((s) => s.trim().split(/\s+/));
  const first = split[0];
  let k = 0;
  while (
    k < first.length &&
    split.every((arr) => arr[arr.length - 1 - k] === first[first.length - 1 - k])
  ) {
    k++;
  }
  return first.slice(first.length - k).join(' ').trim();
}

function stripArtificialEnTail(en) {
  let s = String(en || '').replace(/\s+/g, ' ').trim().replace(/\.$/, '');
  // Remove cartesian mood/lighting/angle wrappers tacked after a comma
  s = s.replace(
    /,\s*(?:in a (?:warm|crisp|soft|quiet|calm|gentle|charged)|amid (?:shy|cool|misty|warm)|with (?:warm, gentle|airy feather-light|playful, teasing|soft, lingering|faintly trembling|relaxed, unhurried|subtle diagonal)|carrying (?:cool|a touch)|exuding composed|soaked in sleepy|holding subtle|showing relaxed|filled with rosy|charged with warm|rendered with gentle)[^,]*$/i,
    ''
  );
  // Remove awkward double-adverb tails like "without using the sleeves neatly"
  s = s.replace(/\s+(?:neatly|stylishly|freshly|lightly|softly|gently|calmly|quietly|warmly)$/i, (m, off) => {
    const head = s.slice(0, off);
    return /\b(?:ly|ing|ed)\b/i.test(head) && head.split(/\s+/).length >= 7 ? '' : m;
  });
  return s.trim();
}

const STOP_SIG_WORDS = new Set([
  'a', 'an', 'the', 'her', 'his', 'their', 'one', 'other', 'others', 'very',
  'softly', 'gently', 'lightly', 'neatly', 'casually', 'quietly', 'calmly',
  'shyly', 'warmly', 'freshly', 'stylishly', 'delicately', 'subtle', 'subtly',
  'soft', 'warm', 'gentle', 'quiet', 'calm', 'neat', 'casual',
]);

function semanticSignature(slot, enText) {
  const cleaned = stripArtificialEnTail(enText)
    .toLowerCase()
    .replace(/[^a-z0-9{} ]+/g, ' ')
    .trim();
  const words = cleaned.split(/\s+/).filter((w) => w && !STOP_SIG_WORDS.has(w));
  return `${slot}::` + words.slice(0, 5).join(' ');
}

function blockStemKey(src, slot, id) {
  const stem = String(id || '')
    .replace(/_(?:\d+|v\d+|p\d+)$/i, '')
    .replace(
      /_(?:natural|soft|warm|firm|gentle|clear|light|deep|calm|intense|subtle|bold|neat|casual|vivid|quiet|slow|fast|shy|bright|dark|crisp|heavy|tight|tender|cool|teasing|passionate|nervous|lazy|tense|relaxed|playful|serious|stylish|fresh|dramatic|static|classic|intimate|cozy|nostalgic|modern|sunny|rainy|snowy|misty|golden|morning|sunset|moonlit|night|autumn|winter|spring|summer|soft_light|cool_moon|soft_focus|tight_crop|wrinkled|soft_drape|front34|side|high|low|topdown|side_eye|pov_over)$/i,
      ''
    );
  return `${src}::${slot}::${stem}`;
}

function frameStemKey(src, slot, arg, id) {
  const stem = String(id || '')
    .replace(/_(?:p\d+|m_[a-z0-9_]+|\d+)$/i, '')
    .replace(
      /_(?:soft|natural|delicate|morning|sunset|moonlit|window|rain|rainy|snowy|misty|quiet|cozy|sunlit|golden|gently|carefully|playfully|cheerfully|shyly|calmly|proudly|quietly|neat|casual|stylish|warm|cool)$/i,
      ''
    );
  return `${src}::${slot}::${arg}::${stem}`;
}

function isCleanShortKo(s, maxLen = 26) {
  if (!s || s.length < 2 || s.length > maxLen) return false;
  if (!/[가-힣]/.test(s)) return false;
  if (/살짝하게|더욱\s+아주|조금\s+더\s+|을\(를\)|이\(가\)/.test(s)) return false;
  return true;
}

function main() {
  const driveBase = process.argv[2] ? path.resolve(ROOT, process.argv[2]) : DEFAULT_DRIVE_DIR;

  // Load already-covered concepts from curated 01 and 02 so we never overwrite curated/NSFW gold
  const curatedKo = new Set();
  const curatedSigs = new Set();
  for (const fn of ['01_core_seed_v1.jsonl', '02_nsfw_and_deep_v1.jsonl']) {
    const p = path.join(ROOT, 'src', 'prose', fn);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, 'utf8').split(/\r?\n/)) {
      if (!line.trim()) continue;
      const o = JSON.parse(line);
      if (o.kind === 'block') {
        curatedKo.add(o.ko.toLowerCase());
        curatedSigs.add(semanticSignature(o.slot, o.en));
      } else if (o.kind === 'frame') {
        curatedSigs.add(semanticSignature(o.slot + ':' + o.arg, o.en_tpl));
      }
    }
  }

  const rawBlockStems = new Map();
  const rawFrameStems = new Map();
  const modByAdv = new Map();

  // Process TASK first (higher baseline conciseness), then AGENT
  for (const sub of ['task', 'agent']) {
    const dir = path.join(driveBase, sub);
    if (!fs.existsSync(dir)) continue;
    for (const fname of fs.readdirSync(dir).sort()) {
      if (!/\.jsonl$/i.test(fname)) continue;
      const isSanitizedNsfwFile = sub === 'agent' && /^part0[34]_nsfw/i.test(fname);
      const lines = fs.readFileSync(path.join(dir, fname), 'utf8').split(/\r?\n/);

      for (const line of lines) {
        const t = line.trim();
        if (!t) continue;
        let r;
        try { r = JSON.parse(t); } catch (_) { continue; }
        if (!r || typeof r !== 'object') continue;

        if (r.kind === 'mod') {
          const enAdv = String(r.en_adv || '').trim();
          if (!enAdv || enAdv.length > 36) continue;
          const pats = (r.ko_pat || [])
            .map(fixKoParticles)
            .filter((p) => isCleanShortKo(p, 16));
          if (!pats.length) continue;
          const key = `${r.type}::${enAdv.toLowerCase()}`;
          if (!modByAdv.has(key)) {
            modByAdv.set(key, {
              kind: 'mod',
              type: r.type,
              id: `drv_mod_${r.type}_${enAdv.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}`,
              ko_pat: pats.slice(0, 6),
              en_adv: enAdv,
              position: r.position === 'tail' ? 'tail' : 'pre_verb',
            });
          } else {
            const prev = modByAdv.get(key);
            for (const p of pats) {
              if (prev.ko_pat.length < 7 && !prev.ko_pat.includes(p)) prev.ko_pat.push(p);
            }
          }
          continue;
        }

        if (r.kind === 'frame') {
          if (!VALID_SLOTS.has(r.slot)) continue;
          // Skip explicit weather/lighting cross-slot cartesian frames (_m_ or _p02.._p20)
          if (/_m_/.test(r.id) || (/_p\d+$/i.test(r.id) && !/_p01$/i.test(r.id))) continue;
          const skey = frameStemKey(sub, r.slot, r.arg, r.id);
          if (!rawFrameStems.has(skey)) rawFrameStems.set(skey, []);
          rawFrameStems.get(skey).push(r);
          continue;
        }

        if (r.kind === 'block') {
          if (!VALID_SLOTS.has(r.slot)) continue;
          // Reject location-polluted camera tags in task01 (e.g. pov_ext_vert_bamboo_down, pov_meadow_ots_look)
          if (r.slot === 'pov' && /^pov_(?:ext_|meadow_|forest_|beach_|city_|alley_|room_|cafe_|classroom_|shrine_|bridge_|ruins_|snow_|rain_)/i.test(r.id)) {
            continue;
          }
          // Reject noun x action cartesian prop matrix in agent10 (already handled 100x better by {X} prop frames!)
          if (sub === 'agent' && r.slot === 'prop_act' && /_\d{2}_/.test(r.id)) {
            continue;
          }
          if (isSanitizedNsfwFile) r.nsfw = false;
          const skey = blockStemKey(sub, r.slot, r.id);
          if (!rawBlockStems.has(skey)) rawBlockStems.set(skey, []);
          rawBlockStems.get(skey).push(r);
        }
      }
    }
  }

  // Step 2: Collapse stem clusters into pure canonical records, then deduplicate across Task & Agent by semanticSignature
  const distilledBlocks = [];
  const seenBlockSig = new Set(curatedSigs);
  const seenBlockKo = new Set(curatedKo);
  const perSlotCap = {
    cast: 55,
    pov: 190,
    pose: 420,
    hands: 260,
    legs: 140,
    inter: 240,
    expr: 280,
    cloth_state: 260,
    body_fx: 190,
    prop_act: 260,
    setting: 280,
    light: 220,
    dialogue: 90,
  };
  const slotCount = {};

  for (const [, arr] of rawBlockStems) {
    const base = arr[0];
    const slot = base.slot;
    if ((slotCount[slot] || 0) >= (perSlotCap[slot] || 200)) continue;

    let en = stripArtificialEnTail(
      arr.length >= 2 ? commonWordPrefix(arr.map((x) => stripArtificialEnTail(x.en))) : base.en
    );
    if (!en || en.split(/\s+/).length < 3) en = stripArtificialEnTail(base.en);
    if (!en || en.length > 145) continue;

    let ko = fixKoParticles(
      arr.length >= 2 ? commonWordSuffix(arr.map((x) => fixKoParticles(x.ko))) : base.ko
    );
    if (!isCleanShortKo(ko, 28)) {
      // Fall back to shortest clean synonym or base ko
      const cand = [fixKoParticles(base.ko), ...(base.syns || []).map(fixKoParticles)].filter((x) =>
        isCleanShortKo(x, 26)
      );
      ko = cand[0] || '';
    }
    if (!ko) continue;

    const sig = semanticSignature(slot, en);
    if (seenBlockSig.has(sig) || seenBlockKo.has(ko.toLowerCase())) continue;

    // Pool concise, high-signal synonyms across variants (max 4)
    const syns = [];
    const synSeen = new Set([ko.toLowerCase()]);
    for (const item of arr) {
      for (const rawS of [item.ko, ...(item.syns || [])]) {
        const cs = fixKoParticles(rawS);
        // If cluster had prefixes, prefer short crisp synonyms <= 18 chars
        if (!isCleanShortKo(cs, arr.length > 1 ? 18 : 24)) continue;
        if (!synSeen.has(cs.toLowerCase()) && !seenBlockKo.has(cs.toLowerCase())) {
          synSeen.add(cs.toLowerCase());
          syns.push(cs);
          if (syns.length >= 3) break;
        }
      }
      if (syns.length >= 3) break;
    }

    const tags = [];
    for (const t of base.tags || []) {
      const ct = String(t || '').replace(/_/g, ' ').trim().toLowerCase();
      if (ct && !tags.includes(ct) && tags.length < 3) tags.push(ct);
    }

    let en_char = undefined;
    if (base.en_char && typeof base.en_char === 'object') {
      const ec = {};
      if (base.en_char.source) ec.source = String(base.en_char.source).trim();
      if (base.en_char.target) ec.target = String(base.en_char.target).trim();
      if (base.en_char.mutual) ec.mutual = String(base.en_char.mutual).trim();
      if (Object.keys(ec).length) en_char = ec;
    }

    const cleanId =
      'drv_' +
      String(base.id || '')
        .replace(/[^a-z0-9_]+/gi, '_')
        .replace(/^_+|_+$/g, '')
        .toLowerCase()
        .slice(0, 44);

    seenBlockSig.add(sig);
    seenBlockKo.add(ko.toLowerCase());
    slotCount[slot] = (slotCount[slot] || 0) + 1;

    distilledBlocks.push({
      kind: 'block',
      slot,
      sub: String(base.sub || '').slice(0, 24),
      id: `${cleanId}_${distilledBlocks.length}`,
      ko,
      syns,
      en,
      ...(en_char ? { en_char } : {}),
      tags,
      actors: Number(base.actors) || 1,
      nsfw: Boolean(base.nsfw),
      featured: false,
    });
  }

  // Step 3: Distill {X} grammar frames across Task & Agent
  const distilledFrames = [];
  const seenFrameSig = new Set(curatedSigs);
  for (const [, arr] of rawFrameStems) {
    if (distilledFrames.length >= 260) break;
    const base = arr[0];
    let enTpl = arr.length >= 2 ? commonWordPrefix(arr.map((x) => x.en_tpl)) : base.en_tpl;
    if (!enTpl || !enTpl.includes('{X}')) enTpl = String(base.en_tpl || '').trim();
    enTpl = stripArtificialEnTail(enTpl);
    if (!enTpl.includes('{X}') || enTpl.length > 95) continue;

    const sig = semanticSignature(base.slot + ':' + base.arg, enTpl);
    if (seenFrameSig.has(sig)) continue;

    const koPats = [];
    if (arr.length >= 2) {
      const suf = commonWordSuffix(arr.map((x) => fixKoParticles((x.ko_pat && x.ko_pat[0]) || '')));
      if (suf && suf.includes('{X}') && suf.length <= 24) koPats.push(suf);
    }
    for (const rawP of base.ko_pat || []) {
      const cp = fixKoParticles(rawP);
      if (cp.includes('{X}') && cp.length <= 24 && !/아침\s*햇살|노을|무드등|비\s*오는|야경|눈송이/.test(cp)) {
        if (!koPats.includes(cp)) koPats.push(cp);
      }
      if (koPats.length >= 3) break;
    }
    if (!koPats.length) continue;

    seenFrameSig.add(sig);
    distilledFrames.push({
      kind: 'frame',
      slot: base.slot,
      id: `drv_frm_${distilledFrames.length}_${String(base.arg)}`,
      arg: base.arg,
      ko_pat: koPats,
      en_tpl: enTpl,
      tags: (base.tags || []).slice(0, 2).map((t) => String(t).replace(/_/g, ' ').trim().toLowerCase()),
      nsfw: Boolean(base.nsfw),
    });
  }

  // Step 4: Keep top 160 clean modifiers
  const distilledMods = [...modByAdv.values()].slice(0, 160);

  const allOut = [...distilledBlocks, ...distilledFrames, ...distilledMods];
  fs.writeFileSync(OUT_FILE, allOut.map((r) => JSON.stringify(r)).join('\n') + '\n', 'utf8');
  console.log(
    `[distill_drive_corpus] WROTE ${path.relative(ROOT, OUT_FILE)}: blocks=${distilledBlocks.length}, frames=${distilledFrames.length}, mods=${distilledMods.length}, total=${allOut.length}`,
    slotCount
  );
}

main();
