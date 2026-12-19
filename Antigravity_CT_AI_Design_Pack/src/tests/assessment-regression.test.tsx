import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app/App';
import { createDefaultEnvelope, createEmptyDraft, reconcileChoiceChecks } from '@/features/progress/storage';
import { getAllImplementedConfigs, getMissionLessonConfig } from '@/data/missions/registry';
import { ProgressProvider } from '@/features/progress/ProgressContext';
import type { ChoiceTaskConfig } from '@/features/worksheets/types';

function renderMission(id: string) {
  localStorage.clear();
  return render(<ProgressProvider><MemoryRouter initialEntries={['/mission/'+id]}><AppRoutes/></MemoryRouter></ProgressProvider>);
}

describe('Assessment accuracy across the original curriculum', () => {
  it('invalidates legacy success for a mismatching saved answer without deleting the learner response', () => {
    const config = getMissionLessonConfig('G3-U1-M1')!;
    const task = config.worksheet.find((t):t is ChoiceTaskConfig=>t.type==='choice')!;
    const draft = createEmptyDraft(config);
    const wrong=task.options.find(o=>o.id!==task.answerId)!.id;
    draft.answers[task.id] = wrong;
    draft.checks[task.id] = {passed:true,assisted:false,status:'checked',feedback:'Correct'};
    const original=createDefaultEnvelope();
    original.drafts[config.missionId]=draft;
    const repaired=reconcileChoiceChecks(original,getMissionLessonConfig);
    expect(repaired.drafts[config.missionId]!.checks[task.id]).toBeUndefined();
    expect(repaired.drafts[config.missionId]!.answers[task.id]).toBe(wrong);
    draft.answers[task.id]=task.answerId;
    expect(reconcileChoiceChecks(original,getMissionLessonConfig)).toBe(original);
  });

  it('checks all 177 opening prediction answers explicitly, including both incorrect options in all 59 missions', {timeout:120000}, () => {
    const scroll=vi.spyOn(window,'scrollTo').mockImplementation(()=>{});
    let correct=0, incorrect=0;
    const positions=new Set<number>();
    try {
      for (const cfg of getAllImplementedConfigs()) {
        renderMission(cfg.missionId);
        const opts=cfg.connect.predictionOptions;
        const radios=screen.getAllByRole('radio');
        positions.add(radios.findIndex(r=>r.textContent?.trim()===opts.find(o=>o.id===cfg.connect.predictionAnswerId)?.text));
        const rail=within(screen.getByRole('navigation',{name:'Mission steps'}));
        const connect=rail.getByRole('button',{name:'1. Connect'});
        for (const option of opts) {
          fireEvent.click(screen.getByRole('radio',{name:option.text}));
          const feedback=screen.getByTestId('prediction-feedback');
          if (option.id===cfg.connect.predictionAnswerId) {
            expect(feedback,cfg.missionId).toHaveClass('banner-ok');expect(feedback).toHaveTextContent(cfg.connect.predictionNote);
            expect(connect.querySelector('.step-count svg')).not.toBeNull();
            correct++;
          } else {
            expect(feedback,cfg.missionId).toHaveClass('banner-warn');expect(feedback).toHaveTextContent('Not quite.');
            expect(feedback).not.toHaveClass('banner-ok');
            expect(connect.querySelector('.step-count svg')).toBeNull();
            incorrect++;
          }
        }
        cleanup();
      }
      expect(correct).toBe(59);expect(incorrect).toBe(118);expect(positions.size).toBe(3);
    } finally {cleanup();scroll.mockRestore();}
  });
  it('checks every answer option of all 58 standard worksheet multiple-choice tasks; editing invalidates success', {timeout:120000}, () => {
    const scroll=vi.spyOn(window,'scrollTo').mockImplementation(()=>{});
    let taskCount=0, optionsChecked=0;
    try {
      for (const cfg of getAllImplementedConfigs()) {
        const choices=cfg.worksheet.filter((task):task is ChoiceTaskConfig=>task.type==='choice');
        if (!choices.length) continue;
        renderMission(cfg.missionId);
        for (const task of choices) {
          const step=task.step.charAt(0).toUpperCase()+task.step.slice(1);
          fireEvent.click(within(screen.getByRole('navigation',{name:'Mission steps'})).getByRole('button',{name:new RegExp('\\d\\. '+step+'$')}));
          const card=screen.getByRole('heading',{name:task.prompt}).closest('.card') as HTMLElement;
          expect(card).not.toBeNull();
          const view=within(card);
          const correct=task.options.find(o=>o.id===task.answerId)!;
          // Check the right answer first, then deliberately change to a wrong one.
          for (const option of [correct,...task.options.filter(o=>o.id!==task.answerId)]) {
            fireEvent.click(view.getByRole('radio',{name:option.text}));
            expect(card.querySelector('.banner-ok'),cfg.missionId+' '+task.id+' edited answer').toBeNull();
            fireEvent.click(view.getByRole('button',{name:'Check Answer'}));
            const passed=option.id===task.answerId;
            expect(card.querySelector(passed?'.banner-ok':'.banner-warn'),cfg.missionId+' '+task.id+' '+option.id).not.toBeNull();
            optionsChecked++;
          }
          taskCount++;
        }
        cleanup();
      }
      expect(taskCount).toBe(58);
      expect(optionsChecked).toBeGreaterThan(150);
      console.log('Verified worksheet choice options:',optionsChecked);
    } finally {cleanup();scroll.mockRestore();}
  });
});
