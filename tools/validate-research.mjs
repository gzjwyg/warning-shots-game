#!/usr/bin/env node
/**
 * Validates every JSON file under /research against schema/research.schema.json, then checks
 * what JSON Schema cannot express: duplicate ids, cross-references between files, probability
 * ordering, estimative-term bands, file naming and evidence quality.
 *
 *   npm run validate          errors fail the run; warnings are listed
 *   npm run validate:strict   warnings fail the run too (use before a card is marked "verified")
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const STRICT = process.argv.includes('--strict');

const schema = JSON.parse(readFileSync(join(ROOT, 'schema/research.schema.json'), 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(schema);

const errors = [];
const warnings = [];
const rel = (file) => relative(ROOT, file);
const error = (file, msg) => errors.push(`${rel(file)}: ${msg}`);
const warn = (file, msg) => warnings.push(`${rel(file)}: ${msg}`);

function listJson(dir) {
  let out = [];
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out = out.concat(listJson(path));
    else if (name.endsWith('.json')) out.push(path);
  }
  return out;
}

/** Collect every value stored under any of `keys`, anywhere in `node`. */
function collect(node, keys, out = []) {
  if (Array.isArray(node)) node.forEach((child) => collect(child, keys, out));
  else if (node && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      if (keys.includes(key)) out.push(...(Array.isArray(value) ? value : [value]));
      collect(value, keys, out);
    }
  }
  return out;
}

// 1. Schema validation ---------------------------------------------------------
const records = [];
for (const file of listJson(join(ROOT, 'research'))) {
  let data;
  try {
    data = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    error(file, `not valid JSON (${e.message})`);
    continue;
  }
  if (!validate(data)) {
    for (const e of validate.errors) {
      if (e.keyword === 'if') continue; // wrapper error; the real one is listed separately
      const detail = e.params?.allowedValues
        ? ` (allowed: ${e.params.allowedValues.join(', ')})`
        : e.params?.additionalProperty
          ? ` ("${e.params.additionalProperty}")`
          : '';
      error(file, `${e.instancePath || '(root)'} ${e.message}${detail}`);
    }
    continue;
  }
  records.push({ file, data });
}

// 2. Index ids -----------------------------------------------------------------
const index = { source: new Map(), incident: new Map(), prep: new Map(), scenario: new Map() };
function register(kind, id, file) {
  if (index[kind].has(id)) error(file, `duplicate ${kind} id ${id} (also in ${rel(index[kind].get(id))})`);
  else index[kind].set(id, file);
}
const sourceById = new Map();
for (const { file, data } of records) {
  switch (data.record_type) {
    case 'source_ledger':
      for (const s of data.sources) {
        register('source', s.id, file);
        sourceById.set(s.id, s);
      }
      break;
    case 'incident_log':
      data.incidents.forEach((i) => register('incident', i.id, file));
      break;
    case 'preparation_library':
      data.preparations.forEach((p) => register('prep', p.id, file));
      break;
    case 'scenario_card':
      register('scenario', data.id, file);
      break;
  }
}

// 3. Cross-references and rules --------------------------------------------------
const TERM_BANDS = {
  almost_no_chance: [0, 0.05],
  very_unlikely: [0.05, 0.2],
  unlikely: [0.2, 0.45],
  roughly_even: [0.45, 0.55],
  likely: [0.55, 0.8],
  very_likely: [0.8, 0.95],
  almost_certain: [0.95, 1],
};
const scenariosWithoutCards = new Set();

for (const { file, data } of records) {
  if (data.record_type !== 'source_ledger') {
    for (const id of new Set(collect(data, ['source_ids', 'source_id']))) {
      if (!index.source.has(id)) error(file, `unknown source ${id}`);
    }
  }

  if (data.record_type === 'incident_log' || data.record_type === 'preparation_library') {
    for (const id of collect(data, ['scenario_ids'])) {
      if (!index.scenario.has(id)) scenariosWithoutCards.add(id);
    }
  }

  if (data.record_type === 'incident_log') {
    for (const inc of data.incidents) {
      if (!inc.id.startsWith(`INC-${inc.date.slice(0, 4)}-`)) warn(file, `${inc.id}: id year does not match date ${inc.date}`);
    }
  }

  if (data.record_type !== 'scenario_card') continue;

  const name = basename(file);
  if (!(name === `${data.id}.json` || name.startsWith(`${data.id}-`))) warn(file, `file name should start with ${data.id}`);

  for (const id of new Set(collect(data, ['incident_id', 'example_incident_ids']))) {
    if (!index.incident.has(id)) error(file, `unknown incident ${id}`);
  }
  const prepRefs = [...data.preparations.general, ...data.preparations.specific.map((s) => s.prep_id)];
  for (const id of new Set(prepRefs)) {
    if (!index.prep.has(id)) error(file, `unknown preparation ${id}`);
  }

  const { min, typical, max, observed_max: observedMax } = data.severity;
  if (!(min <= typical && typical <= max)) error(file, 'severity must satisfy min <= typical <= max');
  if (observedMax > max) warn(file, 'severity.observed_max is above severity.max');

  const levels = data.escalation_ladder.map((rung) => rung.level);
  if (levels.some((level, i) => i > 0 && level <= levels[i - 1])) error(file, 'escalation_ladder levels must be strictly ascending');

  data.likelihood.estimates.forEach((e, i) => {
    const { low, central, high } = e.probability;
    if (!(low <= central && central <= high)) error(file, `likelihood.estimates[${i}] needs low <= central <= high`);
    const [a, b] = TERM_BANDS[e.estimative_term];
    if (central < a || central > b) {
      warn(file, `likelihood.estimates[${i}] central ${central} is outside the "${e.estimative_term}" band (${a}-${b})`);
    }
    if (e.placeholder) {
      if (['verified', 'game_ready'].includes(data.meta.status)) error(file, `likelihood.estimates[${i}] is a placeholder in a ${data.meta.status} card`);
      else warn(file, `likelihood.estimates[${i}] is a placeholder; replace it in phase R4`);
    }
  });

  const grades = data.source_ids.map((id) => sourceById.get(id)?.reliability).filter(Boolean);
  if (!grades.some((g) => g === 'A' || g === 'B')) warn(file, 'cites no A- or B-grade source');
  if (['verified', 'game_ready'].includes(data.meta.status)) {
    for (const id of data.source_ids) {
      const s = sourceById.get(id);
      if (s && s.reliability === 'D') error(file, `${data.meta.status} card relies on D-grade source ${id}`);
      if (s && ['unchecked', 'missing', 'broken'].includes(s.link_status)) error(file, `${data.meta.status} card cites ${id} with link_status "${s.link_status}"`);
    }
  }
}

if (scenariosWithoutCards.size) {
  warnings.push(`research/: ${scenariosWithoutCards.size} scenario ids are referenced but have no card yet: ${[...scenariosWithoutCards].sort().join(', ')}`);
}
const linkCounts = {};
for (const s of sourceById.values()) linkCounts[s.link_status] = (linkCounts[s.link_status] ?? 0) + 1;
const unverifiedLinks = (linkCounts.unchecked ?? 0) + (linkCounts.missing ?? 0) + (linkCounts.seen_in_search ?? 0);
if (unverifiedLinks) {
  warnings.push(`research/: ${unverifiedLinks} of ${sourceById.size} sources are not verified yet (${Object.entries(linkCounts).map(([k, v]) => `${k} ${v}`).join(', ')})`);
}

// 4. Report -----------------------------------------------------------------------
console.log(
  `Checked ${records.length} research files: ${index.scenario.size} scenario cards, ${index.incident.size} incidents, ` +
    `${index.prep.size} preparations, ${index.source.size} sources.`,
);
for (const w of warnings) console.log(`warning  ${w}`);
for (const e of errors) console.log(`error    ${e}`);
if (errors.length || (STRICT && warnings.length)) {
  console.log(`\nFailed: ${errors.length} errors, ${warnings.length} warnings.`);
  process.exit(1);
}
console.log(`\nOK: 0 errors, ${warnings.length} warnings.`);
