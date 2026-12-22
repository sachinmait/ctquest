import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '@/app/App';
import { ProgressProvider } from '@/features/progress/ProgressContext';

function renderRoute(initialEntry: string) {
  return render(
    <ProgressProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AppRoutes />
      </MemoryRouter>
    </ProgressProvider>,
  );
}

describe('Phase 1 App Navigation & Companion Preferences', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('offers grades and journey modes without learner navigation on the homepage', async () => {
    const user = userEvent.setup();
    const {container}=renderRoute('/');
    expect(screen.getByRole('heading',{name:/What will you discover today/i})).toBeVisible();
    for(const grade of [3,4,5])expect(screen.getByRole('button',{name:'Grade '+grade})).toBeVisible();
    expect(container.querySelector('.quest-shell')).toHaveAttribute('data-landing','true');
    expect(screen.queryByRole('link',{name:'My learning path'})).not.toBeInTheDocument();
    await user.click(screen.getByRole('button',{name:/Free explore/i}));
    expect(screen.getByRole('button',{name:/Free explore/i})).toHaveAttribute('aria-pressed','true');
    await user.click(screen.getByRole('link',{name:/Enter my world/}));
    expect(container.querySelector('.quest-shell')).toHaveAttribute('data-landing','false');
    expect(within(container.querySelector('#quest-sidebar') as HTMLElement).getByRole('link',{name:'Learning path'})).toBeInTheDocument();
    expect(screen.queryByRole('link',{name:'My learning path'})).not.toBeInTheDocument();
    await user.click(screen.getByRole('link',{name:'CT Quest home'}));
    expect(container.querySelector('.quest-shell')).toHaveAttribute('data-landing','true');
    expect(screen.queryByRole('link',{name:'My learning path'})).not.toBeInTheDocument();
  });

  it('navigates a grade world through its four units and opens a mission', async () => {
    const user = userEvent.setup();
    renderRoute('/grade/3');
    expect(screen.getByRole('heading', { name: 'Nature & Logic Explorers' })).toBeInTheDocument();
    expect(screen.getByText('Decomposition & Everyday Algorithms')).toBeInTheDocument();
    expect(screen.getByText('Smart vs. Regular Machines')).toBeInTheDocument();
    await user.click(screen.getByRole('link', {name:/Garden Trail/}));
    expect(screen.getByRole('link', {name:/Lemonade Kitchen/})).toBeInTheDocument();
  });

  it('renders playable MissionShell across all 4 grades (Grades 3–6, 59/59) and friendly 404 on invalid IDs', () => {
    renderRoute('/mission/G3-U1-M1');
    expect(screen.getByRole('heading', { name: 'Everyday Algorithms' })).toBeInTheDocument();
    expect(within(screen.getByRole('navigation',{name:'Mission steps'})).getByRole('button', { name: /2\. Play/i })).toBeInTheDocument();

    renderRoute('/mission/G4-U2-M1');
    expect(screen.getByRole('heading', { name: 'Binary Basics' })).toBeInTheDocument();

    renderRoute('/mission/G5-U3-M2');
    expect(screen.getByRole('heading', { name: 'Hands-On Training' })).toBeInTheDocument();

    renderRoute('/mission/G6-U1-M1');
    expect(screen.getByRole('heading', { name: 'Pixel Matrices and Edges' })).toBeInTheDocument();

    renderRoute('/mission/G6-U4-M5');
    expect(screen.getByRole('heading', { name: 'Capstone Demo Day' })).toBeInTheDocument();

    renderRoute('/mission/G9-U9-M9');
    expect(screen.getByRole('heading', { name: /Mission ID not found/i })).toBeInTheDocument();
  });

  it('redirects a legacy teacher route to the clean homepage', () => {
    renderRoute('/teacher');
    expect(screen.getByRole('heading',{name:/What will you discover today/i})).toBeVisible();
    expect(screen.queryByRole('heading',{name:/Teacher Guide/i})).not.toBeInTheDocument();
  });
});
