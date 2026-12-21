import {Collection} from '@/features/universe/CollectionGallery';
import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { ProgressProvider } from '@/features/progress/ProgressContext';
import { AppShell } from './AppShell';
import { ErrorBoundary } from './ErrorBoundary';
import { GradeHubPage } from './pages/GradeHubPage';
import { HomePage } from './pages/HomePage';
import { MissionPage } from './pages/MissionPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { SettingsPage } from './pages/SettingsPage';
import { TeacherPage } from './pages/TeacherPage';
import {SubjectsPage} from './pages/SubjectsPage';
import { UnitHubPage } from './pages/UnitHubPage';

const LearningPathPage=lazy(()=>import('./pages/LearningPathPage').then(m=>({default:m.LearningPathPage})));
const MathsPage=lazy(()=>import('./pages/MathsPage').then(m=>({default:m.MathsPage})));
const MathsTeacherPage=lazy(()=>import('./pages/MathsPage').then(m=>({default:m.MathsTeacherPage})));
const AdventurePage=lazy(()=>import('./pages/AdventurePage').then(m=>({default:m.AdventurePage})));
const StudioPage=lazy(()=>import('./pages/StudioPage').then(m=>({default:m.StudioPage})));
const ArcadePage=lazy(()=>import('./pages/GamePage').then(m=>({default:m.GamePage})));

export function AppRoutes() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/learning-path" element={<Suspense fallback={<div role="status">Opening your path…</div>}><LearningPathPage/></Suspense>}/>
        <Route path="/maths" element={<Suspense fallback={<div role="status">Opening Maths…</div>}><MathsPage/></Suspense>}/>
        <Route path="/maths/grade/:grade" element={<Suspense fallback={<div role="status">Opening Maths…</div>}><MathsPage/></Suspense>}/>
        <Route path="/maths/play/:gameId" element={<Suspense fallback={<div role="status">Opening quest…</div>}><MathsPage/></Suspense>}/>
        <Route path="/maths/teacher" element={<Suspense fallback={<div role="status">Opening guide…</div>}><MathsTeacherPage/></Suspense>}/>
        <Route path="/grade/:grade" element={<GradeHubPage />} />
        <Route path="/grade/:grade/unit/:unitId" element={<UnitHubPage />} />
        <Route path="/play/:missionId" element={<Suspense fallback={<div role="status">Opening game…</div>}><ArcadePage/></Suspense>} />
        <Route path="/future-tech/grade/5" element={<Suspense fallback={<div role="status">Opening Future Tech Lab…</div>}><AdventurePage/></Suspense>} />
        <Route path="/future-tech/teacher" element={<Suspense fallback={<div role="status">Opening guide…</div>}><AdventurePage/></Suspense>} />
        <Route path="/explore" element={<Suspense fallback={<div role="status">Opening adventures…</div>}><AdventurePage/></Suspense>} />
        <Route path="/explore/grade/:grade" element={<Suspense fallback={<div role="status">Opening adventures…</div>}><AdventurePage/></Suspense>} />
        <Route path="/explore/challenges" element={<Suspense fallback={<div role="status">Opening challenge world…</div>}><AdventurePage/></Suspense>} />
        <Route path="/explore/teacher" element={<Suspense fallback={<div role="status">Opening teacher guide…</div>}><AdventurePage/></Suspense>} />
        <Route path="/explore/:adventureId" element={<Suspense fallback={<div role="status">Opening adventure…</div>}><AdventurePage/></Suspense>} />
        <Route path="/studio" element={<Suspense fallback={<div role="status">Opening Make Lab…</div>}><StudioPage/></Suspense>} />
        <Route path="/studio/:unitId" element={<Suspense fallback={<div role="status">Opening project…</div>}><StudioPage/></Suspense>} />
        <Route path="/mission/:missionId" element={<MissionPage />} />
        <Route path="/teacher" element={<TeacherPage />} />
        <Route path="/subjects" element={<SubjectsPage />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/collection" element={<Collection standalone/>} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppShell>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <ProgressProvider>
        <HashRouter>
          <AppRoutes />
        </HashRouter>
      </ProgressProvider>
    </ErrorBoundary>
  );
}
