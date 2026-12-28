#!/usr/bin/env node
'use strict';
/**
 * NAI Builder V5 Offline Korean-to-English Prose Corpus Compiler & Validator
 *
 * Usage:
 *   node tools/compile_prose_corpus.cjs [input_dir_or_jsonl ...]
 *   node tools/compile_prose_corpus.cjs --check
 *
 * Reads all *.jsonl / *.ndjson files from src/prose/ (plus any extra paths passed on CLI,
 * e.g. Google Drive downloaded JSONL batches from Gemini App Agents), validates every record
 * against the v1 3-kind schema (block | frame | mod), deduplicates deterministically,
 * and writes a compact, runtime-ready module to src/modules/prose-corpus-v5.js.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_SRC_DIR = path.join(ROOT, 'src', 'prose');
const OUT_FILE = path.join(ROOT, 'src', 'modules', 'prose-corpus-v5.js');

const VALID_SLOTS = new Set([
  'cast',
  'pov',
  'pose',
  'hands',
  'legs',
  'inter',
  'expr',
  'cloth_state',
  'body_fx',
  'prop_act',
  'setting',
  'light',
  'dialogue',
]);

const VALID_FRAME_ARGS = new Set([
  'clothing',
  'prop',
  'anatomy',
  'setting',
  'hair',
  'footwear',
  'eyewear',
]);

const VALID_MOD_TYPES = new Set([
  'intensity',
  'speed',
  'attitude',
  'negation',
  'spatial',
]);

function collectJsonlFiles(inputs) {
  const files = [];
  for (const raw of inputs) {
    const p = path.resolve(ROOT, raw);
    if (!fs.existsSync(p)) {
      throw new Error(`Input path does not exist: ${p}`);
    }
    const st = fs.statSync(p);
    if (st.isDirectory()) {
      const entries = fs.readdirSync(p).sort();
      for (const name of entries) {
        if (/\.(?:jsonl|ndjson)$/i.test(name)) {
          files.push(path.join(p, name));
        }
      }
    } else if (st.isFile()) {
      files.push(p);
    }
  }
  return files;
}

function cleanStr(v) {
  return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '';
}

function uniqStrings(arr) {
  const out = [];
  const seen = new Set();
  if (!Array.isArray(arr)) return out;
  for (const item of arr) {
    const s = cleanStr(item);
    if (!s) continue;
    const key = s.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(s);
    }
  }
  return out;
}

function validateAndMerge(files) {
  const blocks = new Map();
  const frames = new Map();
  const mods = new Map();
  const errors = [];
  let totalLines = 0;

  for (const file of files) {
    const rel = path.relative(ROOT, file);
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    for (let idx = 0; idx < lines.length; idx++) {
      const lineNo = idx + 1;
      const trimmed = lines[idx].trim();
      if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) continue;
      totalLines++;
      let obj;
      try {
        obj = JSON.parse(trimmed);
      } catch (err) {
        errors.push(`${rel}:${lineNo}: Invalid JSON (${err.message})`);
        continue;
      }
      if (!obj || typeof obj !== 'object') {
        errors.push(`${rel}:${lineNo}: Record must be an object`);
        continue;
      }
      const kind = cleanStr(obj.kind) || 'block';
      const id = cleanStr(obj.id);
      if (!id || !/^[a-z0-9_:-]+$/i.test(id)) {
        errors.push(`${rel}:${lineNo}: Invalid or missing id ${JSON.stringify(obj.id)}`);
        continue;
      }

      if (kind === 'block') {
        const slot = cleanStr(obj.slot);
        if (!VALID_SLOTS.has(slot)) {
          errors.push(`${rel}:${lineNo} [${id}]: Invalid slot "${slot}"`);
          continue;
        }
        const ko = cleanStr(obj.ko);
        const en = cleanStr(obj.en);
        if (!ko || !en) {
          errors.push(`${rel}:${lineNo} [${id}]: Missing ko or en`);
          continue;
        }
        if (obj.featured !== undefined && typeof obj.featured !== 'boolean') {
          errors.push(`${rel}:${lineNo} [${id}]: featured must be boolean`);
          continue;
        }
        const syns = uniqStrings(obj.syns || []);
        const tags = uniqStrings((obj.tags || []).map((t) => cleanStr(t).replace(/_/g, ' ').toLowerCase()));
        let enChar = null;
        if (obj.en_char && typeof obj.en_char === 'object') {
          const src = cleanStr(obj.en_char.source);
          const tgt = cleanStr(obj.en_char.target);
          const mut = cleanStr(obj.en_char.mutual);
          if (src || tgt || mut) {
            enChar = {};
            if (tgt) enChar.t = tgt;
            if (src) enChar.s = src;
            if (mut) enChar.m = mut;
          }
        }
        const actors = Number.isFinite(Number(obj.actors)) ? Math.max(1, Math.min(6, Math.round(Number(obj.actors)))) : 1;
        const nsfw = Boolean(obj.nsfw);
        const featured = Boolean(obj.featured);
        const sub = cleanStr(obj.sub);
        const poseId = cleanStr(obj.pose_id);

        if (blocks.has(id)) {
          const prev = blocks.get(id);
          prev.syns = uniqStrings([...prev.syns, ko, ...syns].filter((s) => s !== prev.ko));
          prev.tags = uniqStrings([...prev.tags, ...tags]);
          if (enChar && !prev.enChar) prev.enChar = enChar;
          if (featured) prev.featured = true;
          if (poseId && !prev.poseId) prev.poseId = poseId;
        } else {
          blocks.set(id, {
            id,
            slot,
            sub,
            ko,
            syns: syns.filter((s) => s.toLowerCase() !== ko.toLowerCase()),
            en,
            enChar,
            tags,
            actors,
            nsfw,
            featured,
            poseId,
          });
        }
      } else if (kind === 'frame') {
        const slot = cleanStr(obj.slot);
        const arg = cleanStr(obj.arg);
        const enTpl = cleanStr(obj.en_tpl);
        const koPat = uniqStrings(obj.ko_pat || []);
        if (!VALID_SLOTS.has(slot)) {
          errors.push(`${rel}:${lineNo} [${id}]: Invalid frame slot "${slot}"`);
          continue;
        }
        if (!VALID_FRAME_ARGS.has(arg)) {
          errors.push(`${rel}:${lineNo} [${id}]: Invalid frame arg "${arg}"`);
          continue;
        }
        if (!enTpl || !enTpl.includes('{X}')) {
          errors.push(`${rel}:${lineNo} [${id}]: en_tpl must include {X}`);
          continue;
        }
        if (!koPat.length || !koPat.every((p) => p.includes('{X}'))) {
          errors.push(`${rel}:${lineNo} [${id}]: ko_pat must be non-empty and every pattern must include {X}`);
          continue;
        }
        const tags = uniqStrings((obj.tags || []).map((t) => cleanStr(t).replace(/_/g, ' ').toLowerCase()));
        const nsfw = Boolean(obj.nsfw);
        if (frames.has(id)) {
          const prev = frames.get(id);
          prev.koPat = uniqStrings([...prev.koPat, ...koPat]);
          prev.tags = uniqStrings([...prev.tags, ...tags]);
        } else {
          frames.set(id, { id, slot, arg, koPat, enTpl, tags, nsfw });
        }
      } else if (kind === 'mod') {
        const type = cleanStr(obj.type);
        const enAdv = cleanStr(obj.en_adv);
        const koPat = uniqStrings(obj.ko_pat || []);
        const position = cleanStr(obj.position) || 'pre_verb';
        if (!VALID_MOD_TYPES.has(type)) {
          errors.push(`${rel}:${lineNo} [${id}]: Invalid mod type "${type}"`);
          continue;
        }
        if (!enAdv || !koPat.length) {
          errors.push(`${rel}:${lineNo} [${id}]: Missing en_adv or ko_pat`);
          continue;
        }
        if (mods.has(id)) {
          const prev = mods.get(id);
          prev.koPat = uniqStrings([...prev.koPat, ...koPat]);
        } else {
          mods.set(id, { id, type, koPat, enAdv, position });
        }
      } else {
        errors.push(`${rel}:${lineNo} [${id}]: Unknown kind "${kind}"`);
      }
    }
  }

  return { blocks, frames, mods, errors, totalLines };
}

const SLOT_LIST = [
  'cast', 'pov', 'pose', 'hands', 'legs', 'inter', 'expr',
  'cloth_state', 'body_fx', 'prop_act', 'setting', 'light', 'dialogue',
];
const ARG_LIST = ['clothing', 'prop', 'anatomy', 'setting', 'hair', 'footwear', 'eyewear'];
const MOD_TYPE_LIST = ['intensity', 'speed', 'attitude', 'negation', 'spatial'];

function renderModule({ blocks, frames, mods }) {
  // Lossless compact columnar tuples (schema v2):
  // S: SLOT_LIST, A: ARG_LIST, T: MOD_TYPE_LIST
  // B: [shortId, slotIdx, ko, synsPipe, en, tagsComma, flagsBitmask, actors, enCharArrOr0, poseId]
  // F: [shortId, slotIdx, argIdx, koPatPipe, enTpl, tagsComma, flagsBitmask]
  // M: [shortId, typeIdx, koPatPipe, enAdv, posFlag(0=pre_verb,1=tail)]
  const blockRows = [];
  let drvIdx = 0, cdxIdx = 0;
  for (const b of blocks.values()) {
    const flags = (b.nsfw ? 1 : 0) | (b.featured ? 2 : 0);
    const sIdx = SLOT_LIST.indexOf(b.slot);
    const sid = b.id.startsWith('drv_') ? ('d' + (drvIdx++).toString(36)) :
                b.id.startsWith('cdx_') ? ('x' + (cdxIdx++).toString(36)) : b.id;
    let ec = 0;
    if (b.enChar) {
      ec = [b.enChar.t || '', b.enChar.s || ''];
      if (b.enChar.m) ec.push(b.enChar.m);
    }
    const row = [
      sid,
      sIdx,
      b.ko,
      b.syns.join('|'),
      b.en,
      b.tags.join(','),
    ];
    if (flags || b.actors !== 1 || ec || b.poseId) {
      row.push(flags);
      if (b.actors !== 1 || ec || b.poseId) {
        row.push(b.actors);
        if (ec || b.poseId) {
          row.push(ec);
          if (b.poseId) row.push(b.poseId);
        }
      }
    }
    blockRows.push(row);
  }

  const frameRows = [];
  let dfIdx = 0;
  for (const f of frames.values()) {
    const sid = f.id.startsWith('drv_frm_') ? ('f' + (dfIdx++).toString(36)) : f.id;
    const fRow = [
      sid,
      SLOT_LIST.indexOf(f.slot),
      ARG_LIST.indexOf(f.arg),
      f.koPat.join('|'),
      f.enTpl,
      f.tags.join(','),
    ];
    if (f.nsfw) fRow.push(1);
    frameRows.push(fRow);
  }

  const modRows = [];
  let dmIdx = 0;
  for (const m of mods.values()) {
    const sid = m.id.startsWith('drv_mod_') ? ('m' + (dmIdx++).toString(36)) : m.id;
    const mRow = [
      sid,
      MOD_TYPE_LIST.indexOf(m.type),
      m.koPat.join('|'),
      m.enAdv,
    ];
    if (m.position === 'tail') mRow.push(1);
    modRows.push(mRow);
  }

  const lines = [
    '/* Auto-generated by tools/compile_prose_corpus.cjs — DO NOT EDIT DIRECTLY.',
    ' * Source: src/prose/*.jsonl | Zero external requests, zero innerHTML, zero Math.random.',
    ' */',
    '(function initMbProseCorpusV5(root){',
    " 'use strict';",
    ' const CORPUS={',
    '  schema:2,',
    `  S:${JSON.stringify(SLOT_LIST)},`,
    `  A:${JSON.stringify(ARG_LIST)},`,
    `  T:${JSON.stringify(MOD_TYPE_LIST)},`,
    `  counts:{blocks:${blockRows.length},frames:${frameRows.length},mods:${modRows.length}},`,
    '  B:[',
    blockRows.map((r) => JSON.stringify(r)).join(',\n'),
    '  ],',
    '  F:[',
    frameRows.map((r) => JSON.stringify(r)).join(',\n'),
    '  ],',
    '  M:[',
    modRows.map((r) => JSON.stringify(r)).join(',\n'),
    '  ]',
    ' };',
    ' if(root)root.MB_PROSE_CORPUS_V5=CORPUS;',
    " if(typeof module!=='undefined'&&module.exports)module.exports=CORPUS;",
    "})(typeof globalThis!=='undefined'?globalThis:(typeof window!=='undefined'?window:this));",
    '',
  ];
  return lines.join('\n');
}

function main() {
  const args = process.argv.slice(2);
  const checkOnly = args.includes('--check');
  const rawPaths = args.filter((a) => a !== '--check');
  const inputs = rawPaths.length ? rawPaths : [DEFAULT_SRC_DIR];

  const files = collectJsonlFiles(inputs);
  if (!files.length) {
    console.error('[compile_prose_corpus] FAIL: No .jsonl files found in', inputs.join(', '));
    process.exit(1);
  }

  const res = validateAndMerge(files);
  if (res.errors.length) {
    console.error(`[compile_prose_corpus] FAIL: ${res.errors.length} schema error(s):`);
    for (const e of res.errors.slice(0, 30)) console.error('  -', e);
    process.exit(1);
  }

  const code = renderModule(res);
  const byteLen = Buffer.byteLength(code, 'utf8');

  if (checkOnly) {
    if (!fs.existsSync(OUT_FILE)) {
      console.error('[compile_prose_corpus] FAIL: Missing compiled output:', OUT_FILE);
      process.exit(1);
    }
    const existing = fs.readFileSync(OUT_FILE, 'utf8');
    if (existing !== code) {
      console.error('[compile_prose_corpus] FAIL: src/modules/prose-corpus-v5.js is out of sync with src/prose/*.jsonl');
      process.exit(1);
    }
    console.log(
      `[compile_prose_corpus] PASS (--check): blocks=${res.blocks.size}, frames=${res.frames.size}, mods=${res.mods.size}, lines=${res.totalLines}, bytes=${byteLen}`
    );
    return;
  }

  fs.writeFileSync(OUT_FILE, code, 'utf8');
  console.log(
    `[compile_prose_corpus] WROTE ${path.relative(ROOT, OUT_FILE)}: blocks=${res.blocks.size}, frames=${res.frames.size}, mods=${res.mods.size}, lines=${res.totalLines}, bytes=${byteLen}`
  );
}

main();
