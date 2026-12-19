import type { EngineResult } from '@/features/engines/types';

export type CapstonePhase = 'define' | 'data' | 'prototype' | 'risks' | 'demo';

export interface CapstoneObservationRow {
  id: string;
  label: string;
  category: string;
  metricValue: number;
}

export interface CapstoneRiskRow {
  id: string;
  risk: string;
  affectedGroup: string;
  mitigation: string;
}

export interface CapstoneConfig {
  phase: CapstonePhase;
  disclaimer: string;
  /** For data phase: exact minimum real non-identifying observations (default 50) */
  minRealObservations?: number;
  /** For risks phase: exact minimum distinct failure/fairness risks (default 3) */
  minRisks?: number;
  challengeThemes?: { id: string; title: string; stakeholder: string }[];
  prototypeTemplates?: { id: string; title: string; summary: string }[];
}

export interface CapstoneAnswer {
  // Phase 1: Empathize & Define
  themeId: string;
  problemStatement: string;
  stakeholderNeed: string;
  successCriterion: string;
  // Phase 2: Data Gathering (>=50 de-identified real observations; separate synthetic practice)
  realObservations: CapstoneObservationRow[];
  useSyntheticPractice: boolean;
  consentDeidentifiedChecked: boolean;
  sourceMethodNote: string;
  // Phase 3: Prototype Build
  prototypeTemplateId: string;
  ruleOrThresholdValue: number;
  expectedOutcome: string;
  actualObservedOutcome: string;
  prototypeTestInput?: string;
  prototypeTrainingA?: string;
  prototypeTrainingB?: string;
  prototypeRun?: string;
  // Phase 4: Bias & Failure Testing (>=3 risks + mitigations)
  risks: CapstoneRiskRow[];
  // Phase 5: Demo Day Pitch & Ethics Card
  pitchTitle: string;
  pitchSummary: string;
  ethicsCommitment: string;
  humanOversightRule: string;
}

export const DEFAULT_CAPSTONE_ANSWER: CapstoneAnswer = {
  themeId: '',
  problemStatement: '',
  stakeholderNeed: '',
  successCriterion: '',
  realObservations: [],
  useSyntheticPractice: false,
  consentDeidentifiedChecked: false,
  sourceMethodNote: '',
  prototypeTemplateId: 'decision-tree',
  ruleOrThresholdValue: 30,
  expectedOutcome: '',
  actualObservedOutcome: '',
  risks: [],
  pitchTitle: '',
  pitchSummary: '',
  ethicsCommitment: '',
  humanOversightRule: '',
};

/** A small deterministic prototype, executed in the browser, not a simulated completion. */
export function runCapstonePrototype(answer: CapstoneAnswer): { input: number; output: string }[] {
  const parse = (v: string) => {
    const parts = v.split(',').map(x => x.trim());
    if (!parts.length || parts.length > 30 || parts.some(x => !x || !Number.isFinite(Number(x)) || Number(x) < 0 || Number(x) > 100)) return [];
    return parts.map(Number);
  };
  const inputs = parse(answer.prototypeTestInput ?? '15,30,65');
  if (inputs.length < 3 || new Set(inputs).size < 3) return [];
  const param = answer.ruleOrThresholdValue;
  if (!Number.isFinite(param) || param < 1 || param > 100) return [];
  if (answer.prototypeTemplateId === 'threshold-sim') return inputs.map(input => ({ input, output: input >= param ? 'Alert' : 'No alert' }));
  if (answer.prototypeTemplateId === 'decision-tree') return inputs.map(input => ({ input, output: input < param ? 'Low' : input < Math.min(100,param+20) ? 'Medium' : 'High' }));
  if (answer.prototypeTemplateId === 'local-knn') {
    const a = parse(answer.prototypeTrainingA ?? '5,12,22');
    const b = parse(answer.prototypeTrainingB ?? '55,72,91');
    if (a.length < 3 || b.length < 3 || inputs.some(x => [...a,...b].includes(x)) || ![1,3,5].includes(param)) return [];
    const train = [...a.map(n => ({ n, label:'A' })), ...b.map(n => ({ n, label:'B' }))];
    return inputs.map(input => {
      const neighbours = [...train].sort((x,y) => Math.abs(x.n-input)-Math.abs(y.n-input)).slice(0,param);
      const count = neighbours.filter(x=>x.label==='A').length;
      return {input, output: `Group ${count > neighbours.length/2 ? 'A' : 'B'} (${Math.max(count, neighbours.length-count)}/${neighbours.length} votes)`};
    });
  }
  return [];
}
export function prototypeRunSignature(answer: CapstoneAnswer): string {
  const rows = runCapstonePrototype(answer);
  return rows.length ? JSON.stringify({template:answer.prototypeTemplateId, parameter:answer.ruleOrThresholdValue, input:answer.prototypeTestInput, a:answer.prototypeTrainingA, b:answer.prototypeTrainingB, rows}) : '';
}

const MAX_CSV_BYTES = 50_000;
const MAX_IMPORT_ROWS = 250;

/**
 * Safe CSV parser for Grade 6 Capstone observations (`label,category,metricValue`).
 * Rejects oversized payloads, script-like cells, and obvious PII column headers (name/email/phone).
 */
export function parseSafeObservationCsv(csvText: string): {
  ok: boolean;
  rows: CapstoneObservationRow[];
  error?: string;
} {
  if (csvText.length > MAX_CSV_BYTES) {
    return {
      ok: false,
      rows: [],
      error: `CSV text is too large (max ${MAX_CSV_BYTES} characters). Keep capstone datasets small and non-identifying.`,
    };
  }

  const lines = csvText
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { ok: false, rows: [], error: 'Paste or enter at least one observation line (`label,category,value`).' };
  }

  // Reject PII column headers
  const headerLower = lines[0]!.toLowerCase();
  if (/\b(student_name|full_name|email|phone|address|aadhaar|ssn)\b/.test(headerLower)) {
    return {
      ok: false,
      rows: [],
      error: 'Personal identifier header detected (name/email/phone/address). Remove all personal data before importing!',
    };
  }

  const hasHeader =
    headerLower.includes('label') || headerLower.includes('category') || headerLower.includes('value');
  const dataLines = hasHeader ? lines.slice(1) : lines;

  if (dataLines.length > MAX_IMPORT_ROWS) {
    return {
      ok: false,
      rows: [],
      error: `Too many rows (${dataLines.length}). Limit classroom capstone imports to ≤ ${MAX_IMPORT_ROWS} rows.`,
    };
  }

  const rows: CapstoneObservationRow[] = [];
  for (let i = 0; i < dataLines.length; i += 1) {
    const parts = dataLines[i]!.split(',').map((p) => p.trim());
    if (parts.length < 3) {
      return {
        ok: false,
        rows: [],
        error: `Line ${i + 1} needs 3 comma-separated columns: observation_id, category, numeric_value.`,
      };
    }
    const [rawLabel, rawCat, rawVal] = parts;
    if (/^[=+\-@]|<script/i.test(rawLabel!) || /^[=+\-@]|<script/i.test(rawCat!)) {
      return {
        ok: false,
        rows: [],
        error: `Line ${i + 1} contains unsafe formula/script characters. Use plain labels only.`,
      };
    }
    const num = Number(rawVal);
    if (!Number.isFinite(num)) {
      return {
        ok: false,
        rows: [],
        error: `Line ${i + 1} has a non-numeric value "${rawVal}".`,
      };
    }
    rows.push({
      id: `obs-${i + 1}-${Date.now()}`,
      label: rawLabel!.slice(0, 40),
      category: rawCat!.slice(0, 30),
      metricValue: num,
    });
  }

  return { ok: true, rows };
}

/**
 * Generates clearly-labeled synthetic PRACTICE rows (explicitly NOT counted as real field data).
 */
export function generateSyntheticPracticeDataset(): CapstoneObservationRow[] {
  const categories = ['Morning', 'Recess', 'Afternoon', 'AfterSchool'];
  const rows: CapstoneObservationRow[] = [];
  for (let i = 1; i <= 50; i += 1) {
    const cat = categories[(i - 1) % categories.length]!;
    const val = 10 + ((i * 7) % 35);
    rows.push({
      id: `syn-${i}`,
      label: `PRACTICE-OBS-${String(i).padStart(2, '0')}`,
      category: cat,
      metricValue: val,
    });
  }
  return rows;
}

export function evaluateCapstone(
  answer: CapstoneAnswer,
  config: CapstoneConfig,
): EngineResult {
  if (config.phase === 'define') {
    const ok =
      answer.themeId.trim().length > 0 &&
      answer.problemStatement.trim().length >= 15 &&
      answer.stakeholderNeed.trim().length >= 10 &&
      answer.successCriterion.trim().length >= 10;

    if (!ok) {
      return {
        objectiveChecks: { definedProblem: false },
        feedback: {
          text: 'Select a community challenge theme and complete Problem Statement (≥15 chars), Stakeholder Need (≥10 chars), and Measurable Success Criterion (≥10 chars).',
          tone: 'warn',
        },
        evidence: { themeId: answer.themeId },
        passed: false,
      };
    }
    return {
      objectiveChecks: { definedProblem: true },
      feedback: {
        text: 'Capstone Phase 1 saved! Problem statement, stakeholder need, and measurable success criterion are ready for teacher review.',
        tone: 'ok',
      },
      evidence: { themeId: answer.themeId },
      passed: true,
    };
  }

  if (config.phase === 'data') {
    const minObs = config.minRealObservations ?? 50;
    const count = answer.realObservations.length;

    if (answer.useSyntheticPractice) {
      return {
        objectiveChecks: { minRealObservationsMet: false, syntheticPracticeOnly: true },
        feedback: {
          text: 'You are currently in Synthetic Practice Mode (practice only — does NOT substitute for real de-identified field observations). Switch to Real Observations and record/import at least 50 de-identified entries to meet the Capstone Data criterion!',
          tone: 'warn',
        },
        evidence: { realCount: count, mode: 'synthetic-practice' },
        passed: false,
      };
    }

    if (count < minObs) {
      return {
        objectiveChecks: { minRealObservationsMet: false },
        feedback: {
          text: `Criterion not yet met: ${count} / ${minObs} real non-identifying observations recorded. Add or import ${minObs - count} more genuine observation(s) — CT Quest never fabricates missing field data.`,
          tone: 'warn',
        },
        evidence: { realCount: count, required: minObs },
        passed: false,
      };
    }

    if (!answer.consentDeidentifiedChecked || answer.sourceMethodNote.trim().length < 10) {
      return {
        objectiveChecks: { minRealObservationsMet: true, provenanceConfirmed: false },
        feedback: {
          text: `You have ${count} observations! Now confirm the de-identification/consent checkbox and briefly describe how your team gathered them (≥10 chars) for teacher provenance review.`,
          tone: 'warn',
        },
        evidence: { realCount: count },
        passed: false,
      };
    }

    return {
      objectiveChecks: { minRealObservationsMet: true, provenanceConfirmed: true },
      feedback: {
        text: `Capstone Data validated: ${count} non-identifying observations recorded with source/consent provenance note! Teacher review remains required to confirm authentic field origin.`,
        tone: 'ok',
      },
      evidence: { realCount: count, required: minObs },
      passed: true,
    };
  }

  if (config.phase === 'prototype') {
    const ok =
      Boolean(answer.prototypeRun && answer.prototypeRun === prototypeRunSignature(answer)) &&
      answer.expectedOutcome.trim().length >= 10 &&
      answer.actualObservedOutcome.trim().length >= 10;

    if (!ok) {
      return {
        objectiveChecks: { prototypeConfigured: false },
        feedback: {
          text: 'Choose a template, predict the results, run at least three different test inputs, and describe what you observed.',
          tone: 'warn',
        },
        evidence: { template: answer.prototypeTemplateId },
        passed: false,
      };
    }
    return {
      objectiveChecks: { prototypeConfigured: true },
      feedback: {
        text: `Local prototype (${answer.prototypeTemplateId}, parameter=${answer.ruleOrThresholdValue}) documented with expected vs. actual test comparison! Ready for teacher review.`,
        tone: 'ok',
      },
      evidence: { template: answer.prototypeTemplateId, param: answer.ruleOrThresholdValue },
      passed: true,
    };
  }

  if (config.phase === 'risks') {
    const minRisks = config.minRisks ?? 3;
    const completeRisks = answer.risks.filter(
      (r) =>
        r.risk.trim().length >= 8 &&
        r.affectedGroup.trim().length >= 3 &&
        r.mitigation.trim().length >= 8,
    );

    if (completeRisks.length < minRisks) {
      return {
        objectiveChecks: { minRisksDocumented: false },
        feedback: {
          text: `Criterion not yet met: ${completeRisks.length} / ${minRisks} complete failure/fairness risks documented. Add ${minRisks - completeRisks.length} more distinct risk(s) with affected group and human mitigation!`,
          tone: 'warn',
        },
        evidence: { completeRisks: completeRisks.length, required: minRisks },
        passed: false,
      };
    }

    return {
      objectiveChecks: { minRisksDocumented: true },
      feedback: {
        text: `Bias & failure testing verified: ${completeRisks.length} distinct failure/fairness risks documented with human safeguards! Ready for peer & teacher review.`,
        tone: 'ok',
      },
      evidence: { completeRisks: completeRisks.length },
      passed: true,
    };
  }

  // Phase 5: Demo Day Pitch & Ethics Card
  const ok =
    answer.pitchTitle.trim().length >= 5 &&
    answer.pitchSummary.trim().length >= 20 &&
    answer.ethicsCommitment.trim().length >= 15 &&
    answer.humanOversightRule.trim().length >= 10;

  if (!ok) {
    return {
      objectiveChecks: { pitchBoardComplete: false },
      feedback: {
        text: 'Complete all 4 Capstone Demo Day sections: Pitch Title (≥5 chars), 5-Minute Demo Summary (≥20 chars), Ethics Commitment (≥15 chars), and Human Oversight Rule (≥10 chars).',
        tone: 'warn',
      },
      evidence: { pitchTitleLen: answer.pitchTitle.trim().length },
      passed: false,
    };
  }

  return {
    objectiveChecks: { pitchBoardComplete: true },
    feedback: {
      text: 'Capstone Demo Day Pitch Board & Ethics Card saved! Print on A4 or present live in class for teacher rubric assessment.',
      tone: 'ok',
    },
    evidence: { pitchTitle: answer.pitchTitle.trim() },
    passed: true,
  };
}
