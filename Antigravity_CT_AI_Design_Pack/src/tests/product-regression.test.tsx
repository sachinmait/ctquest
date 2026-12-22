import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app/App';
import { curriculum } from '@/features/curriculum/curriculum';
import { ProgressProvider } from '@/features/progress/ProgressContext';
import { getMissionLessonConfig } from '@/data/missions/registry';
import { DEFAULT_CAPSTONE_ANSWER, evaluateCapstone, prototypeRunSignature, runCapstonePrototype } from '@/features/engines/capstone/capstoneEngine';

describe('Product release regression', () => {
  it('all 59 missions have non-generic worked examples and populated sequence cards', () => {
    const all = curriculum.grades.flatMap(g=>g.units.flatMap(u=>u.missions));
    expect(all).toHaveLength(59);
    for (const mission of all) {
      const cfg=getMissionLessonConfig(mission.id)!;
      expect(cfg.workedExample?.steps.length, mission.id).toBeGreaterThanOrEqual(3);
      expect((cfg.practiceExample ?? cfg.workedExample)?.steps[0]?.label, mission.id).not.toMatch(/Identify the goal/);
      for(const t of cfg.worksheet) if(t.type === 'reorder') {
        expect(t.cards.every(c=>typeof c.text==='string' && c.text.trim()), mission.id).toBe(true);
      }
    }
  });
  it('runs and verifies prototype tests, including cutoff boundary and changed settings', () => {
    const answer = {...DEFAULT_CAPSTONE_ANSWER, prototypeTemplateId:'threshold-sim', prototypeTestInput:'29,30,31',ruleOrThresholdValue:30,expectedOutcome:'Only 30 and 31 alert.',actualObservedOutcome:'Observed alerts at 30 and 31.'};
    expect(runCapstonePrototype(answer).map(x=>x.output)).toEqual(['No alert','Alert','Alert']);
    const cfg={phase:'prototype' as const,disclaimer:''};
    expect(evaluateCapstone(answer,cfg).passed).toBe(false);
    const run={...answer,prototypeRun:prototypeRunSignature(answer)};
    expect(evaluateCapstone(run,cfg).passed).toBe(true);
    expect(evaluateCapstone({...run,ruleOrThresholdValue:31},cfg).passed).toBe(false);
    expect(runCapstonePrototype({...answer,prototypeTemplateId:'local-knn',ruleOrThresholdValue:3,prototypeTestInput:'5,40,95'})).toHaveLength(0);
    expect(runCapstonePrototype({...answer,prototypeTemplateId:'local-knn',ruleOrThresholdValue:3,prototypeTestInput:'10,40,95'})).toHaveLength(3);
  });
  it('renders every mission and every five on-screen stage in the React DOM', {timeout:90000}, () => {
    const scroll=vi.spyOn(window,'scrollTo').mockImplementation(()=>{});
    let stages=0;
    try {
      for (const g of curriculum.grades) for (const unit of g.units) for (const m of unit.missions) {
        window.localStorage.clear();
        render(<ProgressProvider><MemoryRouter initialEntries={['/mission/'+m.id]}><AppRoutes/></MemoryRouter></ProgressProvider>);
        expect(screen.getByRole('heading',{name:getMissionLessonConfig(m.id)!.title,level:1}),m.id).toBeInTheDocument();
        const rail=screen.getByRole('navigation',{name:'Mission steps'});
        const buttons=within(rail).getAllByRole('button');
        expect(buttons).toHaveLength(5);
        for (const b of buttons) {
          fireEvent.click(b);
          expect(b).toHaveAttribute('aria-current','step');
          expect(screen.getByRole('main').textContent?.trim().length).toBeGreaterThan(100);
          stages++;
        }
        cleanup();
      }
      expect(stages).toBe(295);
    } finally {cleanup();scroll.mockRestore();}
  });
});
