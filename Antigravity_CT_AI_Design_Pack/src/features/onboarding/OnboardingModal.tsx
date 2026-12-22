import { ArrowLeft, ArrowRight, Compass, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ReadAloudButton } from '@/features/audio/localSpeech';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import {
  COMPANIONS,
  type CompanionId,
  type MentorExpression,
} from '@/features/companions/companions';

interface TourStep {
  mentorId: CompanionId;
  expression: MentorExpression;
  title: string;
  body: string;
  tip: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    mentorId: 'tara',
    expression: 'explaining',
    title: 'Choose your world',
    body: 'Choose your grade. Follow the journey or explore any place you like.',
    tip: 'You can revisit any earlier mission at any time without losing your saved work.',
  },
  {
    mentorId: 'binni',
    expression: 'demonstrating',
    title: 'Watch, then try',
    body: 'I’ll tell you what to do. Try the game at your own pace.',
    tip: 'Tap How to play for a short explanation; Listen reads instructions aloud if a local voice is available.',
  },
  {
    mentorId: 'kiko',
    expression: 'hint',
    title: 'Stuck? I can help',
    body: 'Look for Need Help when an activity feels tricky. Mistakes are part of learning.',
    tip: 'Use Pause anytime you want a screen break.',
  },
  {
    mentorId: 'nila',
    expression: 'recognising',
    title: 'Keep your creations',
    body: 'Your work and progress can stay in this browser, without a login. Visit My work to see your creations.',
    tip: 'On a shared computer, ask an adult about Guest Mode or saving a backup.',
  },
];

interface OnboardingModalProps {
  open: boolean;
  onClose: () => void;
}

export function OnboardingModal({ open, onClose }: OnboardingModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current=onClose;

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement as HTMLElement | null;
    dialogRef.current?.querySelector<HTMLElement>('button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key === 'Tab') {
        const focusable = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), [tabindex="0"]') ?? []);
        const first=focusable[0],last=focusable[focusable.length-1];
        if(e.shiftKey && document.activeElement===first){e.preventDefault();last?.focus();}
        else if(!e.shiftKey && document.activeElement===last){e.preventDefault();first?.focus();}
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {window.removeEventListener('keydown', onKey); previous?.focus();};
  }, [open]);

  if (!open) return null;

  const step = TOUR_STEPS[stepIdx] ?? TOUR_STEPS[0]!;
  const mentor = COMPANIONS[step.mentorId];
  const isLast = stepIdx === TOUR_STEPS.length - 1;

  return (
    <div className="modal-backdrop" role="presentation">
      <div
        ref={dialogRef} className="modal-dialog card stack-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
      >
        <div className="meta-row" style={{ justifyContent: 'space-between' }}>
          <span className="pill pill-world">
            <Compass size={14} aria-hidden="true" />
            <span>
              Quick Guided Tour ({stepIdx + 1} of {TOUR_STEPS.length})
            </span>
          </span>
          <div className="meta-row">
            <ReadAloudButton text={`${step.title}. ${step.body} ${step.tip}`} label="Listen" />
            <button
              type="button"
              className="btn btn-secondary"
              aria-label="Close guided tour"
              onClick={onClose}
            >
              <X size={16} aria-hidden="true" />
              <span>Skip tour</span>
            </button>
          </div>
        </div>

        <div className="companion-bubble">
          <CompanionAvatar companionId={mentor.id} expression={step.expression} size={68} />
          <div>
            <strong>
              {mentor.name} · {mentor.mentorTitle}
            </strong>
            <h2 id="onboarding-title" style={{ fontSize: '1.2rem', margin: '4px 0' }}>
              {step.title}
            </h2>
            <p style={{ marginBottom: 4 }}>{step.body}</p>
            <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)', color: 'var(--world-dark)' }}>
              {step.tip}
            </p>
          </div>
        </div>

        <div className="meta-row" style={{ justifyContent: 'space-between' }}>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Previous</span>
          </button>

          {!isLast ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
            >
              <span>Next ({stepIdx + 2}/{TOUR_STEPS.length})</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={onClose}>
              <span>Start Learning</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
