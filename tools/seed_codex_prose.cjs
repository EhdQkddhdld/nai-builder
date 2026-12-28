#!/usr/bin/env node
'use strict';
/**
 * Deterministically mines high-frequency, grammatically clean English V5 prose blocks
 * from docs/codex/core_general_meta.json + docs/codex/ko-override-v1.json into
 * src/prose/03_codex_derived_v1.jsonl, skipping any tag already covered by curated
 * 01_core_seed_v1.jsonl or 02_nsfw_and_deep_v1.jsonl.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const META_PATH = path.join(ROOT, 'docs', 'codex', 'core_general_meta.json');
const OV_PATH = path.join(ROOT, 'docs', 'codex', 'ko-override-v1.json');
const OUT_FILE = path.join(ROOT, 'src', 'prose', '04_codex_derived_v1.jsonl');

const BANNED_TAGS = new Set([
  'stiff_pose', 'cluttered_background', 'flat_lighting', 'harsh_shadows',
  'muddy_colors', 'overexposed', 'underexposed', 'washed_out', 'bad_anatomy',
  'bad_hands', 'missing_fingers', 'extra_digits', 'fewer_digits', 'fused_fingers',
  'worst_quality', 'bad_quality', 'lowres', 'displeasing', 'very_displeasing',
  'sex', 'oral', 'rape', 'loli', 'shota', 'toddlercon', 'guro', 'scat', 'bestiality', 'zoophilia',
  'standing', 'sitting', 'lying', 'holding', 'smile', 'blush', 'open_mouth', 'closed_mouth',
  '1girl', '1boy', '2girls', '2boys', 'solo', 'couple', 'hetero', 'yuri', 'yaoi',
  'solo_focus', 'male_focus', 'other_focus', 'animal_focus', 'pokemon_focus', 'vehicle_focus',
  'weapon_focus', 'food_focus', 'object_focus', 'glowing', 'tree', 'cloud', 'clouds', 'sky',
]);

const GENERIC_KO_BANNED = new Set([
  '인물포즈', '손자세', '다리자세', '팔자세', '발 포즈', '다리 자세', '앉은자세', '누운자세',
  '입표현', '눈모양', '입모양', '만화효과', '기호', '이모티콘', '이모티콘표정', '이모티콘얼굴',
  '성적 접촉', '인원', '옷차림', '신체강조', '배경색', '단색', '손동작', '정액', '성행위',
  '보지', '키스', '포옹', '땀', '울음', '미소', '눕기', '앉기', '서기',
]);

function isCleanAsciiTag(tag) {
  return /^[a-z0-9][a-z0-9_' -]*[a-z0-9]$/i.test(tag) && /[a-z]{3,}/i.test(tag);
}

function cleanKoTerm(s) {
  return String(s || '')
    .replace(/\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isGoodKo(s) {
  if (!s || s.length < 2 || s.length > 28) return false;
  if (!/[가-힣]/.test(s)) return false;
  if (GENERIC_KO_BANNED.has(s)) return false;
  return true;
}

function articleFor(phrase) {
  if (/s$/.test(phrase) || /^(?:clothes|shorts|pants|jeans|panties|glasses|sunglasses|stairs|woods|ruins|outdoors|indoors)\b/.test(phrase)) {
    return phrase;
  }
  return (/^[aeiou]/i.test(phrase) ? 'an ' : 'a ') + phrase;
}

function convertTagToClause(rawTag, cat, sub) {
  const sp = rawTag.replace(/_/g, ' ').trim();
  const low = sp.toLowerCase();
  let m;

  // 1. Interaction patterns (actors = 2)
  if ((m = /^grabbing another's ([a-z ]+)$/.exec(low))) {
    const part = m[1];
    return {
      slot: 'inter',
      actors: 2,
      nsfw: /breast|ass|butt|penis|thigh|crotch|pussy/.test(part),
      en: `with a firm hand gripping her ${part}`,
      en_char: {
        source: `He is firmly gripping her ${part}.`,
        target: `Her ${part} is being gripped firmly.`,
      },
    };
  }
  if ((m = /^holding another's ([a-z ]+)$/.exec(low))) {
    const part = m[1];
    return {
      slot: 'inter',
      actors: 2,
      nsfw: /breast|ass|penis|crotch/.test(part),
      en: `gently holding her ${part}`,
      en_char: {
        source: `He is holding her ${part} steadily.`,
        target: `Her ${part} is being held gently.`,
      },
    };
  }
  if ((m = /^hand on another's ([a-z ]+)$/.exec(low))) {
    const part = m[1];
    return {
      slot: 'inter',
      actors: 2,
      nsfw: /breast|ass|crotch|thigh/.test(part),
      en: `with a hand resting closely on her ${part}`,
      en_char: {
        source: `He is resting his hand on her ${part}.`,
        target: `A hand is resting closely on her ${part}.`,
      },
    };
  }
  if ((m = /^hands on another's ([a-z ]+)$/.exec(low))) {
    const part = m[1];
    return {
      slot: 'inter',
      actors: 2,
      nsfw: /breast|ass|crotch/.test(part),
      en: `with both hands resting on her ${part}`,
      en_char: {
        source: `He is placing both hands on her ${part}.`,
        target: `Both hands are resting on her ${part}.`,
      },
    };
  }
  if ((m = /^arm around (?:another's )?([a-z ]+)$/.exec(low))) {
    const part = m[1];
    return {
      slot: 'inter',
      actors: 2,
      nsfw: false,
      en: `with an arm wrapped closely around the ${part}`,
      en_char: {
        source: `He is wrapping one arm closely around her ${part}.`,
        target: `An arm is wrapped warmly around her ${part}.`,
      },
    };
  }
  if ((m = /^kissing ([a-z ]+)$/.exec(low))) {
    const part = m[1];
    return {
      slot: 'inter',
      actors: 2,
      nsfw: /breast|thigh|stomach|navel/.test(part),
      en: `sharing a tender kiss on the ${part}`,
      en_char: {
        source: `He is leaning in to kiss her ${part}.`,
        target: `She is receiving a tender kiss on her ${part}.`,
      },
    };
  }

  // 2. Self hand / gesture patterns
  if ((m = /^hand on own ([a-z ]+)$/.exec(low))) {
    return { slot: 'hands', actors: 1, nsfw: false, en: `resting one hand lightly on her ${m[1]}` };
  }
  if ((m = /^hands on own ([a-z ]+)$/.exec(low))) {
    return { slot: 'hands', actors: 1, nsfw: false, en: `placing both hands gently on her ${m[1]}` };
  }
  if ((m = /^covering (?:own )?([a-z ]+)$/.exec(low))) {
    const part = m[1];
    return { slot: 'hands', actors: 1, nsfw: /breast|crotch|nipple|ass|privates/.test(part), en: `covering her ${part} shyly with her hands` };
  }
  if ((m = /^holding own ([a-z ]+)$/.exec(low))) {
    return { slot: 'hands', actors: 1, nsfw: /breast/.test(m[1]), en: `holding her own ${m[1]} with her hands` };
  }
  if ((m = /^adjusting ([a-z ]+)$/.exec(low))) {
    return { slot: 'hands', actors: 1, nsfw: /panties|bra|bikini/.test(m[1]), en: `lightly adjusting her ${m[1]} with her fingers` };
  }
  if (/^hands? in (?:own )?pockets?$/.test(low)) {
    return { slot: 'hands', actors: 1, nsfw: false, en: `keeping her ${low}` };
  }

  // 3. NSFW fluid & physiological patterns
  if ((m = /^cum (?:on|in) ([a-z ]+)$/.exec(low))) {
    const where = low.includes(' in ') ? `inside her ${m[1]}` : `across her ${m[1]}`;
    return { slot: 'body_fx', actors: 1, nsfw: true, en: `with glossy white fluid glistening ${where}` };
  }

  // 4. Clothing state patterns
  if (cat === 'clothing') {
    if ((m = /^torn ([a-z ]+)$/.exec(low))) {
      return { slot: 'cloth_state', actors: 1, nsfw: false, en: `wearing torn tattered ${m[1]} showing skin through the rips` };
    }
    if ((m = /^wet ([a-z ]+)$/.exec(low))) {
      return { slot: 'cloth_state', actors: 1, nsfw: false, en: `wearing soaked damp ${m[1]} clinging closely to her body` };
    }
    if ((m = /^open ([a-z ]+)$/.exec(low))) {
      return { slot: 'cloth_state', actors: 1, nsfw: false, en: `wearing ${articleFor('open ' + m[1])} parted loosely at the front` };
    }
    if ((m = /^unbuttoned ([a-z ]+)$/.exec(low))) {
      return { slot: 'cloth_state', actors: 1, nsfw: false, en: `wearing ${articleFor('unbuttoned ' + m[1])} undone along the front` };
    }
    if ((m = /^([a-z ]+) lift$/.exec(low))) {
      return { slot: 'cloth_state', actors: 1, nsfw: /bra|shirt|skirt|dress/.test(m[1]), en: `with her ${m[1]} lifted high` };
    }
    if ((m = /^([a-z ]+) pull$/.exec(low))) {
      return { slot: 'cloth_state', actors: 1, nsfw: true, en: `with her ${m[1]} pulled aside` };
    }
    if ((m = /^no ([a-z ]+)$/.exec(low)) && /bra|panties|shoes|socks|headwear|eyewear/.test(m[1])) {
      return { slot: 'cloth_state', actors: 1, nsfw: /bra|panties/.test(m[1]), en: `wearing ${low}` };
    }
    return null;
  }

  // 5. Camera & framing (pose::camera)
  if (cat === 'pose' && sub === 'camera') {
    if ((m = /^([a-z ]+) focus$/.exec(low))) {
      const target = m[1];
      if (/^(?:ass|breast|hip|thigh|foot|back|hand|face|eye|pectoral|navel|armpit)s?$/.test(target)) {
        return {
          slot: 'pov',
          actors: 1,
          nsfw: /ass|breast|crotch|pussy/.test(target),
          en: `framed with close visual focus on her ${target}`,
        };
      }
      return null;
    }
    if (/^from /.test(low)) {
      return { slot: 'pov', actors: 1, nsfw: false, en: `captured ${low}` };
    }
    if (/(?:shot|view|angle|framing|perspective|close-up|portrait)$/.test(low)) {
      return { slot: 'pov', actors: 1, nsfw: false, en: `framed in ${articleFor(low)}` };
    }
  }

  // 6. Participial posture / kinetic / combat / gesture
  if (cat === 'pose' && (sub === 'posture' || sub === 'kinetic' || sub === 'combat' || sub === 'gesture')) {
    if (/^[a-z]+ing(?:\s+[a-z0-9' -]+)?$/.test(low) && !/^(?:ceiling|ring|wing|spring|string|king|thing)\b/.test(low)) {
      const slot =
        /hand|arm|finger|fist|thumb|wrist|wave|waving|point|pointing|salut|clap/.test(low) ? 'hands' :
        /leg|knee|foot|feet|toe|kick/.test(low) ? 'legs' :
        'pose';
      return { slot, actors: 1, nsfw: /masturb|sex|penetr|grope|groping|sucking|licking/.test(low), en: low };
    }
    if (/^(?:arms|hands|fingers)\s+/.test(low)) {
      return { slot: 'hands', actors: 1, nsfw: false, en: `with her ${low}` };
    }
    if (/^(?:legs|knees|feet|toes|thighs)\s+/.test(low)) {
      return { slot: 'legs', actors: 1, nsfw: /spread/.test(low), en: `with her ${low}` };
    }
    if (/^on (?:bed|couch|chair|floor|desk|table|stairs|grass|ground|knees|one knee|tiptoes)$/.test(low)) {
      return { slot: low.includes('knee') || low.includes('tiptoe') ? 'pose' : 'setting', actors: 1, nsfw: false, en: `positioned ${low}` };
    }
  }

  // 7. Expressions & Eyes
  if (cat === 'pose' && (sub === 'expression' || sub === 'eyes')) {
    if (/(?:eyes|lips|teeth|eyebrows|cheeks|tears)$/.test(low)) {
      return { slot: 'expr', actors: 1, nsfw: false, en: `with ${low}` };
    }
    if (/(?:smile|grin|smirk|frown|pout|gaze|glance|expression|face|mouth|brow)$/.test(low)) {
      return { slot: 'expr', actors: 1, nsfw: /naughty|ahegao|torogao/.test(low), en: `showing ${articleFor(low)}` };
    }
    if (/^(?:crying|laughing|yawning|sighing|panting|gasping|blushing|winking|glaring|staring|smiling|grinning|smirking|pouting|frowning|screaming|shouting)/.test(low)) {
      return { slot: 'expr', actors: 1, nsfw: false, en: low };
    }
    if (/^(?:embarrassed|surprised|angry|happy|sad|shy|nervous|sleepy|tired|exhausted|drunk|scared|serious|confident|smug)$/.test(low)) {
      return { slot: 'expr', actors: 1, nsfw: false, en: `looking ${low}` };
    }
  }

  // 8. Scenery settings & atmosphere
  if (cat === 'scenery' && sub === 'setting') {
    if (/background$/.test(low)) {
      return { slot: 'setting', actors: 1, nsfw: false, en: `set against ${articleFor(low)}` };
    }
    if (/^(?:indoors|outdoors|nature|scenery|landscape|cityscape)$/.test(low)) return null;
    const isRoomOrBuilding = /room|hall|classroom|bedroom|bathroom|kitchen|office|library|cafe|restaurant|shop|store|church|temple|castle|palace|prison|dungeon|cave|tent|cabin|train|car|bus|elevator|hospital|infirmary|gym|studio|bar|club|hotel|onsen|bathhouse/.test(low);
    const isOutdoorPlace = /beach|ocean|sea|forest|woods|park|street|road|alley|rooftop|garden|field|mountain|river|lake|pool|poolside|bridge|meadow|shrine|ruins|desert|courtyard|balcony|veranda|station|harbor|pier/.test(low);
    if (!isRoomOrBuilding && !isOutdoorPlace) return null;
    const prep = isOutdoorPlace ? 'at' : 'inside';
    return { slot: 'setting', actors: 1, nsfw: false, en: `${prep} ${articleFor(low)}` };
  }

  if (cat === 'scenery' && sub === 'atmosphere') {
    if (/(?:lighting|light|sunlight|moonlight|backlighting|glow|rays|sunbeams)$/.test(low)) {
      return { slot: 'light', actors: 1, nsfw: false, en: `illuminated by ${low}` };
    }
    if (/^(?:rain|snow|fog|mist|wind|storm|petals|falling petals|falling leaves|sparkles|bubbles|fireflies|steam|smoke|lens flare)$/.test(low)) {
      return { slot: 'light', actors: 1, nsfw: false, en: `surrounded by atmospheric ${low}` };
    }
    if (/^(?:night|sunset|sunrise|twilight|dusk|dawn|morning|evening|golden hour|blue hour|autumn|winter|summer|spring|starry sky|night sky)$/.test(low)) {
      return { slot: 'light', actors: 1, nsfw: false, en: `under ${articleFor(low)} atmosphere` };
    }
  }

  return null;
}

function main() {
  const meta = JSON.parse(fs.readFileSync(META_PATH, 'utf8'));
  const ovRaw = JSON.parse(fs.readFileSync(OV_PATH, 'utf8'));
  const ovMap = ovRaw.overrides || ovRaw;

  // Skip ANY tag or Korean primary label already present in curated 01/02 files
  const coveredTags = new Set();
  const coveredKo = new Set();
  for (const fname of ['01_core_seed_v1.jsonl', '02_nsfw_and_deep_v1.jsonl', '03_drive_distilled_v1.jsonl']) {
    const p = path.join(ROOT, 'src', 'prose', fname);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, 'utf8').split(/\r?\n/)) {
      if (!line.trim()) continue;
      const obj = JSON.parse(line);
      if (obj.kind === 'block') {
        if (obj.ko) coveredKo.add(obj.ko.toLowerCase());
        (obj.syns || []).forEach((s) => coveredKo.add(s.toLowerCase()));
        (obj.tags || []).forEach((t) => coveredTags.add(t.toLowerCase()));
      }
    }
  }

  const sortedRows = [...meta.rows].sort((a, b) => (b[4] || 0) - (a[4] || 0));
  const out = [];
  const perSlotCount = {};
  const SLOT_CAPS = {
    pov: 80,
    pose: 220,
    hands: 140,
    legs: 80,
    inter: 150,
    expr: 150,
    cloth_state: 140,
    body_fx: 80,
    setting: 140,
    light: 100,
  };

  for (const r of sortedRows) {
    const rawTag = String(r[0] || '').trim();
    const cat = String(r[2] || '').trim();
    const sub = String(r[3] || '').trim();
    const count = Number(r[4] || 0);
    if (count < 800 && r[1] !== 9) continue;
    if (BANNED_TAGS.has(rawTag) || !isCleanAsciiTag(rawTag)) continue;

    const cleanTag = rawTag.replace(/_/g, ' ').toLowerCase();
    if (coveredTags.has(cleanTag)) continue;

    const conv = convertTagToClause(rawTag, cat, sub);
    if (!conv) continue;
    if ((perSlotCount[conv.slot] || 0) >= (SLOT_CAPS[conv.slot] || 100)) continue;

    const ov = ovMap[rawTag];
    const koCandidates = [];
    if (ov) {
      if (typeof ov === 'string') koCandidates.push(cleanKoTerm(ov));
      else {
        if (ov.ko) koCandidates.push(cleanKoTerm(ov.ko));
        if (ov.label) koCandidates.push(cleanKoTerm(ov.label));
        if (Array.isArray(ov.kw)) ov.kw.forEach((k) => koCandidates.push(cleanKoTerm(k)));
        else if (typeof ov.kw === 'string') ov.kw.split(',').forEach((k) => koCandidates.push(cleanKoTerm(k)));
      }
    }
    if (r[6]) {
      String(r[6]).split(',').forEach((k) => koCandidates.push(cleanKoTerm(k)));
    }

    const validKo = [];
    const seenKo = new Set();
    for (const c of koCandidates) {
      if (isGoodKo(c) && !coveredKo.has(c.toLowerCase()) && !seenKo.has(c.toLowerCase())) {
        seenKo.add(c.toLowerCase());
        validKo.push(c);
      }
    }
    if (!validKo.length) continue;

    const ko = validKo[0];
    coveredKo.add(ko.toLowerCase());
    const syns = validKo.slice(1, 7);
    if (!syns.includes(cleanTag) && cleanTag.length >= 4) syns.push(cleanTag);

    const safeId = 'cdx_' + rawTag.replace(/[^a-z0-9]+/gi, '_').replace(/^_+|_+$/g, '').toLowerCase();
    perSlotCount[conv.slot] = (perSlotCount[conv.slot] || 0) + 1;

    out.push({
      kind: 'block',
      slot: conv.slot,
      sub: sub || cat,
      id: safeId,
      ko,
      syns,
      en: conv.en,
      ...(conv.en_char ? { en_char: conv.en_char } : {}),
      tags: [cleanTag],
      actors: conv.actors,
      nsfw: Boolean(conv.nsfw),
      featured: false,
    });
  }

  const jsonl = out.map((x) => JSON.stringify(x)).join('\n') + '\n';
  fs.writeFileSync(OUT_FILE, jsonl, 'utf8');
  console.log(`[seed_codex_prose] WROTE ${path.relative(ROOT, OUT_FILE)}: total=${out.length}`, perSlotCount);
}

main();
