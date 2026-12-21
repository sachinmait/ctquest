import { useEffect, type ReactNode } from 'react';
import { Compass, Globe, FolderHeart, Palette, Settings } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import emblemSvg from '@/assets/brand/ct-quest-emblem.svg';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { COMPANIONS } from '@/features/companions/companions';
import { getMissionById, parseGradeParam } from '@/features/curriculum/curriculum';
import { gameMissionId } from '@/features/arcade/release';
import { useProgress } from '@/features/progress/ProgressContext';

function resolveActiveGrade(pathname: string): string | null {
  if(pathname.startsWith('/future-tech/grade/5')||pathname.startsWith('/explore/tech-5-'))return '5';
  const mathMatch=pathname.match(/^\/maths\/(?:grade\/|play\/math-)([345])(?:-|$)/);
  if(mathMatch)return mathMatch[1]!;
  const gradeMatch = pathname.match(/^\/grade\/([3-6])(?:\/|$)/);
  if (gradeMatch) {
    const parsed = parseGradeParam(gradeMatch[1]);
    return parsed ? String(parsed) : null;
  }
  const adventureMatch=pathname.match(/^\/explore\/(?:grade\/)?([345])(?:-\d+(?:-[ab])?)?$/);
  if(adventureMatch)return adventureMatch[1]!;
  const challengeMatch=pathname.match(/^\/explore\/challenge-([345])-/);
  if(challengeMatch)return challengeMatch[1]!;
  const studioMatch=pathname.match(/^\/studio\/([34])\.[1-4]$/);
  if(studioMatch)return studioMatch[1]!;
  const missionMatch = pathname.match(/^\/(?:mission|play)\/([^/]+)$/);
  if (missionMatch) {
    const ctx = getMissionById(gameMissionId(missionMatch[1]!));
    return ctx ? String(ctx.grade.grade) : null;
  }
  return null;
}

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { envelope, storageStatus } = useProgress();
  const activeGrade = resolveActiveGrade(pathname);
  const companion = COMPANIONS[envelope.preferences.companionId];

  useEffect(() => {
    const root = document.documentElement;
    if (activeGrade) {
      root.dataset.grade = activeGrade;
    } else {
      delete root.dataset.grade;
    }
  }, [activeGrade]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content" onClick={e => { e.preventDefault(); document.getElementById("main-content")?.focus(); }}>
        Skip to main content
      </a>

      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand-link" aria-label="CT Quest home">
            <img src={emblemSvg} alt="" aria-hidden="true" width={46} height={46} />
            <span>
              <span className="brand-title">CT Quest</span>
              
            </span>
          </Link>

          <nav aria-label="Primary navigation">
            <ul className="nav-list">
              <li>
                <NavLink to="/" end className="nav-link">
                  <Compass size={18} aria-hidden="true" />
                  <span>Play</span>
                </NavLink>
              </li>
              <li><NavLink to="/explore" className="nav-link"><Globe size={18} aria-hidden="true"/><span>Explore</span></NavLink></li>
              <li><NavLink to="/studio" className="nav-link"><Palette size={18} aria-hidden="true"/><span>Make Lab</span></NavLink></li>
              <li>
                <NavLink to="/portfolio" className="nav-link">
                  <FolderHeart size={18} aria-hidden="true" />
                  <span>My work</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/settings" className="nav-link">
                  <Settings size={18} aria-hidden="true" />
                  <span>Settings</span>
                </NavLink>
              </li>
            </ul>
          </nav>

          <Link
            to="/settings"
            className="pill pill-world no-print"
            aria-label={`${envelope.guestMode ? 'Guest' : envelope.alias} · ${companion.name}. Open settings.`}
            style={{ textDecoration: 'none', minHeight: 44 }}
          >
            <CompanionAvatar companionId={companion.id} size={28} decorative />
            <span>
              {envelope.guestMode ? 'Guest' : envelope.alias} · {companion.name}
            </span>
          </Link>
        </div>
      </header>

      <main id="main-content" className="main-content" tabIndex={-1}>
        {storageStatus === 'unavailable' && (
          <div className="banner banner-warn" role="status" style={{ marginBottom: '20px' }}>
            <strong>Guest session active:</strong> Browser storage is unavailable or blocked. You
            can explore freely, and nothing is saved after closing this tab.
          </div>
        )}
        {storageStatus === 'recovered-corrupt' && (
          <div className="banner banner-warn" role="status" style={{ marginBottom: '20px' }}>
            <strong>Saved data recovered:</strong> A damaged local save record was detected and
            safely reset to default preferences.
          </div>
        )}
        {children}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span><strong>CT Quest</strong> · Learn by doing</span>
          <div className="footer-links"><Link to="/teacher">For teachers</Link><Link to="/settings">Privacy &amp; saved work</Link></div>
        </div>
      </footer>
    </div>
  );
}
