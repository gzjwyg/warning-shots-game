#!/usr/bin/env node
/**
 * Validates every JSON file under /research against schema/research.schema.json, then checks
 * what JSON Schema cannot express: duplicate ids, cross-references between files, probability
 * ordering, estimative-term bands, scenario timelines, price and range ordering, placeholders,
 * file naming and evidence quality.
 *
 *   npm run validate          errors fail the run; warnings are listed
 *   npm run validate:strict   warnings fail the run too (use before data is marked verified)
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
const KINDS = ['source', 'incident', 'prep', 'scenario', 'item', 'standard', 'spec', 'event', 'tidbit'];
const index = Object.fromEntries(KINDS.map((k) => [k, new Map()]));
const byId = { source: new Map(), tidbit: new Map() };
function register(kind, id, file, record) {
  if (index[kind].has(id)) error(file, `duplicate ${kind} id ${id} (also in ${rel(index[kind].get(id))})`);
  else index[kind].set(id, file);
  if (byId[kind] && record) byId[kind].set(id, record);
}
for (const { file, data } of records) {
  switch (data.record_type) {
    case 'source_ledger':
      data.sources.forEach((s) => register('source', s.id, file, s));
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
    case 'item_catalog':
      data.items.forEach((i) => register('item', i.id, file));
      break;
    case 'standards':
      data.standards.forEach((s) => register('standard', s.id, file));
      break;
    case 'scenario_spec':
      register('spec', data.id, file);
      [...(data.scripted_events ?? []), ...(data.random_events ?? [])].forEach((e) => register('event', e.id, file));
      break;
    case 'tidbit_set':
      data.tidbits.forEach((t) => register('tidbit', t.id, file, t));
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
const SYSTEM_STATES = {
  water_safety: ['normal', 'boil', 'chemical'],
  air_quality: ['normal', 'smoke', 'pathogen', 'chemical'],
};
const DEFAULT_STATES = ['normal', 'degraded', 'down'];
const scenariosWithoutCards = new Set();
const placeholders = { item: 0, standard: 0, spec: 0, tidbit: 0 };

function requireSources(file, kind, record, label, softFor = []) {
  if (record.placeholder) {
    placeholders[kind]++;
    return;
  }
  if (!record.source_ids?.length) {
    if (softFor.includes(record.topic)) warn(file, `${label} has no source`);
    else error(file, `${label} needs at least one source (or "placeholder": true)`);
  }
}

for (const { file, data } of records) {
  if (data.record_type !== 'source_ledger') {
    for (const id of new Set(collect(data, ['source_ids', 'source_id']))) {
      if (!index.source.has(id)) error(file, `unknown source ${id}`);
    }
  }
  for (const id of new Set(collect(data, ['tidbit_ids']))) {
    if (!index.tidbit.has(id)) error(file, `unknown tidbit ${id}`);
  }
  for (const id of new Set(collect(data, ['item_id']))) {
    if (!index.item.has(id)) error(file, `unknown item ${id}`);
  }
  if (['incident_log', 'preparation_library'].includes(data.record_type)) {
    for (const id of collect(data, ['scenario_ids'])) if (!index.scenario.has(id)) scenariosWithoutCards.add(id);
  }

  switch (data.record_type) {
    case 'incident_log':
      for (const inc of data.incidents) {
        if (!inc.id.startsWith(`INC-${inc.date.slice(0, 4)}-`)) warn(file, `${inc.id}: id year does not match date ${inc.date}`);
      }
      break;

    case 'item_catalog':
      for (const item of data.items) {
        requireSources(file, 'item', item, item.id);
        const { low, typical, high } = item.price;
        if ((low !== undefined && low > typical) || (high !== undefined && high < typical)) {
          error(file, `${item.id}: price needs low <= typical <= high`);
        }
        if (!Object.keys(item.provides).length && item.category !== 'tools_safety') warn(file, `${item.id}: provides nothing the simulation can use`);
      }
      break;

    case 'standards':
      for (const std of data.standards) {
        requireSources(file, 'standard', std, std.id);
        if (std.range && !(std.range[0] <= std.value && std.value <= std.range[1])) error(file, `${std.id}: value must lie inside range`);
      }
      break;

    case 'tidbit_set':
      for (const tip of data.tidbits) {
        requireSources(file, 'tidbit', tip, tip.id, ['rationality']);
        const words = tip.text.trim().split(/\s+/).length;
        if (words > 75) warn(file, `${tip.id}: ${words} words; keep tidbits to about 70`);
        for (const t of tip.triggers) {
          if (['scenario_start', 'event', 'need_shortfall', 'outcome', 'purchase_pattern'].includes(t.kind) && !t.ref && t.kind !== 'scenario_start') {
            warn(file, `${tip.id}: trigger "${t.kind}" usually needs a ref`);
          }
        }
      }
      break;

    case 'scenario_spec': {
      requireSources(file, 'spec', data, data.id);
      const name = basename(file);
      if (!(name === `${data.id}.json` || name.startsWith(`${data.id}-`))) warn(file, `file name should start with ${data.id}`);
      for (const id of data.archetype_ids) if (!index.scenario.has(id)) scenariosWithoutCards.add(id);
      const { min, mode, max } = data.duration_days;
      if (!(min <= mode && mode <= max)) error(file, 'duration_days needs min <= mode <= max');
      data.timeline.forEach((phase, i) => {
        const allowed = SYSTEM_STATES[phase.system] ?? DEFAULT_STATES;
        if (!allowed.includes(phase.state)) error(file, `timeline[${i}]: ${phase.system} cannot be "${phase.state}" (allowed: ${allowed.join(', ')})`);
        if (phase.to_day !== 'end' && phase.to_day < phase.from_day) error(file, `timeline[${i}]: to_day is before from_day`);
        if (phase.to_day !== 'end' && phase.from_day >= max) warn(file, `timeline[${i}]: starts after the longest duration`);
      });
      for (const e of data.scripted_events ?? []) {
        if (e.day_min !== undefined && e.day_max !== undefined && e.day_min > e.day_max) error(file, `${e.id}: day_min is after day_max`);
        if (e.probability_per_day !== undefined) warn(file, `${e.id}: scripted events ignore probability_per_day`);
      }
      for (const e of data.random_events ?? []) {
        if (e.probability_per_day === undefined) error(file, `${e.id}: random events need probability_per_day`);
      }
      break;
    }

    case 'scenario_card': {
      const name = basename(file);
      if (!(name === `${data.id}.json` || name.startsWith(`${data.id}-`))) warn(file, `file name should start with ${data.id}`);
      for (const id of new Set(collect(data, ['incident_id', 'example_incident_ids']))) {
        if (!index.incident.has(id)) error(file, `unknown incident ${id}`);
      }
      const prepRefs = [...data.preparations.general, ...data.preparations.specific.map((s) => s.prep_id)];
      for (const id of new Set(prepRefs)) if (!index.prep.has(id)) error(file, `unknown preparation ${id}`);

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

      const grades = data.source_ids.map((id) => byId.source.get(id)?.reliability).filter(Boolean);
      if (!grades.some((g) => g === 'A' || g === 'B')) warn(file, 'cites no A- or B-grade source');
      if (['verified', 'game_ready'].includes(data.meta.status)) {
        for (const id of data.source_ids) {
          const s = byId.source.get(id);
          if (s && s.reliability === 'D') error(file, `${data.meta.status} card relies on D-grade source ${id}`);
          if (s && ['unchecked', 'missing', 'broken'].includes(s.link_status)) error(file, `${data.meta.status} card cites ${id} with link_status "${s.link_status}"`);
        }
      }
      break;
    }
  }
}

// Tidbit triggers that point at scenarios or events not written yet
for (const [id, tip] of byId.tidbit) {
  for (const t of tip.triggers) {
    if (t.kind === 'scenario_start' && t.ref && !index.spec.has(t.ref)) warnings.push(`research/: ${id} triggers on ${t.ref}, which has no scenario spec yet`);
    if (t.kind === 'event' && t.ref && !index.event.has(t.ref)) warnings.push(`research/: ${id} triggers on ${t.ref}, which no scenario spec defines yet`);
  }
}
if (scenariosWithoutCards.size) {
  warnings.push(`research/: ${scenariosWithoutCards.size} archetype ids are referenced but have no scenario card yet: ${[...scenariosWithoutCards].sort().join(', ')}`);
}
const placeholderTotal = Object.values(placeholders).reduce((a, b) => a + b, 0);
if (placeholderTotal) {
  warnings.push(`research/: ${placeholderTotal} records are format placeholders (${Object.entries(placeholders).filter(([, n]) => n).map(([k, n]) => `${k} ${n}`).join(', ')}); research replaces them`);
}
const linkCounts = {};
for (const s of byId.source.values()) linkCounts[s.link_status] = (linkCounts[s.link_status] ?? 0) + 1;
const unverifiedLinks = (linkCounts.unchecked ?? 0) + (linkCounts.missing ?? 0) + (linkCounts.seen_in_search ?? 0);
if (unverifiedLinks) {
  warnings.push(`research/: ${unverifiedLinks} of ${byId.source.size} sources are not verified yet (${Object.entries(linkCounts).map(([k, v]) => `${k} ${v}`).join(', ')})`);
}

// 4. Report -----------------------------------------------------------------------
const count = (k) => index[k].size;
console.log(
  `Checked ${records.length} research files: ${count('scenario')} scenario cards, ${count('incident')} incidents, ` +
    `${count('prep')} preparations, ${count('source')} sources, ${count('item')} items, ${count('standard')} standards, ` +
    `${count('spec')} scenario specs, ${count('tidbit')} tidbits.`,
);
for (const w of warnings) console.log(`warning  ${w}`);
for (const e of errors) console.log(`error    ${e}`);
if (errors.length || (STRICT && warnings.length)) {
  console.log(`\nFailed: ${errors.length} errors, ${warnings.length} warnings.`);
  process.exit(1);
}
console.log(`\nOK: 0 errors, ${warnings.length} warnings.`);
