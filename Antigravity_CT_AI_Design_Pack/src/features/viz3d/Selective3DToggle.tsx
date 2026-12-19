import { Box } from 'lucide-react';
import { Component, lazy, Suspense, useState, type ReactNode } from 'react';
import type { Selective3DProps } from './Selective3DView';

const LazySelective3DView = lazy(() => import('./Selective3DView'));

class OptionalViewBoundary extends Component<{children:ReactNode},{failed:boolean}> {
  state = {failed:false};
  static getDerivedStateFromError() {return {failed:true};}
  render() {
    return this.state.failed
      ? <div className="banner banner-info" role="status">The 3D view could not load. You can complete the whole activity in 2D.</div>
      : this.props.children;
  }
}

export function Selective3DToggle(props: Selective3DProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="stack-sm no-print viz3d-tgl">
      <div>
        <button
          type="button"
          className="btn btn-secondary"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <Box size={16} aria-hidden="true" />
          <span>
            {open ? 'Close 3D view' : 'Explore in 3D'}
          </span>
        </button>
      </div>

      {open && (
        <OptionalViewBoundary><Suspense
          fallback={
            <div className="banner banner-info" role="status">
              Loading 3D view…
            </div>
          }
        >
          <LazySelective3DView {...props} />
        </Suspense></OptionalViewBoundary>
      )}
    </div>
  );
}
