import { CheckCircle2, ClipboardCheck } from 'lucide-react';
import type { ReflectionAnswer, TaskCheckRecord } from '@/features/progress/storage';
import type { ReflectionTaskConfig } from '@/features/worksheets/types';

interface ReflectionTaskProps {
  task: ReflectionTaskConfig;
  value: ReflectionAnswer;
  checkRecord?: TaskCheckRecord;
  onChange: (next: ReflectionAnswer) => void;
  onSubmit: (record: TaskCheckRecord) => void;
}

export function ReflectionTask({
  task,
  value,
  checkRecord,
  onChange,
  onSubmit,
}: ReflectionTaskProps) {
  const hasContent =
    value.selectedStem.trim().length > 0 ||
    value.text.trim().length >= 8 ||
    value.teacherObserved;

  const handleSave = () => {
    if (!hasContent) {
      onSubmit({
        passed: false,
        assisted: false,
        feedback:
          'Choose a starter sentence, or type a short reason before saving.',
        status: 'needs-revision',
      });
      return;
    }
    onSubmit({
      passed: true,
      assisted: false,
      feedback:
        'Your idea is saved. There is no automatic score for this explanation.',
      status: 'review-pending',
    });
  };

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <span className="pill pill-world">Reflect &amp; Explain ({task.id.toUpperCase()})</span>
        {checkRecord && (
          <span
            className={`pill ${
              checkRecord.status === 'review-pending' ? 'pill-ok' : 'pill-warn'
            }`}
          >
            {checkRecord.status === 'review-pending'
              ? 'Idea saved'
              : 'Needs Input'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {task.prompt}
      </h3>

      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 0 }}>
        Pick a starter card below. You can add your own words if you like.
      </p>

      {/* Tap-to-pick starter cards */}
      <div className="stack-sm">
        <span className="form-label">Option 1: Choose a matching explanation card</span>
        <div className="choice-grid" role="group" aria-label="Explanation starter cards">
          {task.starterStems.map((stem, idx) => {
            const selected = value.selectedStem === stem;
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={selected}
                className={`choice-card ${selected ? 'choice-card-selected' : ''}`}
                onClick={() =>
                  onChange({
                    ...value,
                    selectedStem: selected ? '' : stem,
                  })
                }
              >
                <span className="choice-dot" aria-hidden="true" />
                <span>{stem}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional short text */}
      <div className="form-field" style={{ marginBottom: 0 }}>
        <label htmlFor={`reflect-text-${task.id}`} className="form-label">
          Option 2: Add or edit in your own words (optional — do not enter personal names)
        </label>
        <textarea
          id={`reflect-text-${task.id}`}
          className="text-input"
          rows={3}
          maxLength={320}
          style={{ maxWidth: '100%' }}
          placeholder="Example: Getting the glass must come first because..."
          value={value.text}
          onChange={(e) => onChange({ ...value, text: e.target.value })}
        />
      </div>

      {/* Transparent Rubric Checklist */}
      <div className="banner">
        <ClipboardCheck size={20} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>What makes a strong explanation:</strong>
          <ul style={{ margin: '6px 0 0', paddingLeft: 20 }}>
            {task.rubric.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleSave}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Save Reflection</span>
        </button>
      </div>

      {checkRecord && (
        <div
          className={`banner ${
            checkRecord.status === 'review-pending' ? 'banner-ok' : 'banner-warn'
          }`}
          role="status"
          aria-live="polite"
        >
          <span>{checkRecord.feedback}</span>
        </div>
      )}
    </div>
  );
}
