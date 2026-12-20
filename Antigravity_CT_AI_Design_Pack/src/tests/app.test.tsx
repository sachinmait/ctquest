import { render, screen } from '@testing-library/react';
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

  it('renders Quest Trail home with 2 active grade worlds and switchable companions', async () => {
    const user = userEvent.setup();
    renderRoute('/');

    expect(screen.getByRole('heading', { name: /What will you discover today/i })).toBeInTheDocument();
    expect(screen.getByText('Nature & Logic Explorers')).toBeInTheDocument();
    expect(screen.getByText('Code & Pattern Builders')).toBeInTheDocument();
    expect(screen.queryByText('Data & AI Investigators')).not.toBeInTheDocument();
    expect(screen.queryByText('Responsible AI Innovators')).not.toBeInTheDocument();

    const kikoButton = screen.getByRole('button', { name: /Kiko/i });
    await user.click(kikoButton);
    expect(kikoButton).toHaveAttribute('aria-pressed', 'true');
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
    expect(screen.getByRole('button', { name: /3\. Play/i })).toBeInTheDocument();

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

  it('filters Teacher Guide by grade and unit', async () => {
    const user = userEvent.setup();
    renderRoute('/teacher');

    expect(screen.getByText(/Showing 32 of 32 mission blocks/i)).toBeInTheDocument();
    await user.click(screen.getByLabelText(/Include archived Grades 5–6/i));
    expect(screen.getByText(/Showing 59 of 59 mission blocks/i)).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/Filter by grade/i), '6');
    expect(screen.getByText(/Showing 14 of 59 mission blocks/i)).toBeInTheDocument();
  });
});
