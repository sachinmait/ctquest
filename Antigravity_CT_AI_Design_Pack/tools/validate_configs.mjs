#!/usr/bin/env node
/**
 * Build-time JSON Schema validation for CT Quest canonical curriculum map
 * and mission lesson configuration files. Zero network calls.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
}

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);

const curriculumSchema = readJson('schemas/curriculum.schema.json');
const curriculumData = readJson('content/curriculum-map.json');
const validateCurriculum = ajv.compile(curriculumSchema);

if (!validateCurriculum(curriculumData)) {
  console.error('Curriculum schema validation failed:', validateCurriculum.errors);
  process.exit(1);
}

const missionSchema = readJson('schemas/mission-config.schema.json');
const validateMission = ajv.compile(missionSchema);

const sampleMission = readJson('content/mission-example.json');
if (!validateMission(sampleMission)) {
  console.error('Sample mission schema validation failed:', validateMission.errors);
  process.exit(1);
}

// Validate any mission configs present under src/data/missions (populated in Phases 2–5)
const missionsDir = path.join(ROOT, 'src', 'data', 'missions');
let missionConfigCount = 0;
if (fs.existsSync(missionsDir)) {
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile() && entry.name.endsWith('.json')) {
        const cfg = JSON.parse(fs.readFileSync(full, 'utf8'));
        if (!validateMission(cfg)) {
          console.error(`Mission config invalid (${path.relative(ROOT, full)}):`, validateMission.errors);
          process.exit(1);
        }
        const connect = cfg.connect;
        const options = connect?.predictionOptions ?? [];
        const optionIds = options.map(option => option.id);
        if (options.length < 2 || new Set(optionIds).size !== optionIds.length ||
            options.some(option => typeof option.text !== 'string' || !option.text.trim()) ||
            typeof connect?.predictionHint !== 'string' || !connect.predictionHint.trim() ||
            typeof connect?.predictionAnswerId !== 'string' || !optionIds.includes(connect.predictionAnswerId)) {
          throw new Error(`${cfg.missionId}: missing or invalid explicit prediction answer key/hint/options`);
        }
        for (const task of cfg.worksheet ?? []) {
          if (task.type === 'choice') {
            const ids = task.options?.map(option => option.id) ?? [];
            if (ids.length < 2 || new Set(ids).size !== ids.length || !ids.includes(task.answerId)) {
              throw new Error(`${cfg.missionId} ${task.id}: invalid choice answer key/options`);
            }
          }
        }
        for (const task of cfg.worksheet ?? []) {
          if (task.type !== 'reorder') continue;
          const validateCards = (variant, label) => {
            const cards = variant.cards ?? [];
            const ids = cards.map(c => c.id);
            if (!cards.length || new Set(ids).size !== ids.length || cards.some(c => typeof c.text !== 'string' || !c.text.trim())) throw new Error(`${cfg.missionId} ${task.id} ${label}: missing card text or duplicate ID`);
            for (const key of ['expectedOrder','initialOrder','workedOrder']) {
              const order = variant[key];
              if (order && (order.length !== ids.length || new Set(order).size !== ids.length || order.some(id => !ids.includes(id)))) throw new Error(`${cfg.missionId} ${task.id} ${label}: invalid ${key}`);
            }
          };
          validateCards(task,'main');
          if (task.replayVariant?.cards) validateCards(task.replayVariant,'replay');
        }
        missionConfigCount += 1;
      }
    }
  };
  walk(missionsDir);
}

console.log(
  `PASS: Ajv Draft 2020-12 schema check passed (curriculum-map.json, mission-example.json, ${missionConfigCount} src mission configs).`,
);
