import {
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import {
  Car,
  ChevronLeft,
  ChevronRight,
  Disc3,
  Film,
  Globe,
  LayoutGrid,
  MessageCircle,
  Music2,
  Navigation,
  Phone,
  Play,
  Search,
  ShoppingBag,
  Sliders,
  Smartphone,
  Video,
  X,
} from 'lucide-react';
import type { BoxAppIconId, BoxAppItem } from '../services/capacitorBridge';
import type { Language } from '../types';

interface BottomAppDockProps {
  lang: Language;
  apps: BoxAppItem[];
  onLaunchApp: (app: BoxAppItem) => void;
}

function renderAppIcon(icon: BoxAppIconId, color: string, className = 'h-4 w-4 shrink-0') {
  const props = { className, style: { color }, strokeWidth: 1.9 };
  switch (icon) {
    case 'maps':
      return <Navigation {...props} />;
    case 'youtube':
      return <Play {...props} />;
    case 'spotify':
      return <Music2 {...props} />;
    case 'ytmusic':
      return <Disc3 {...props} />;
    case 'netflix':
      return <Film {...props} />;
    case 'carplay':
      return <Smartphone {...props} />;
    case 'line':
      return <MessageCircle {...props} />;
    case 'phone':
      return <Phone {...props} />;
    case 'browser':
      return <Globe {...props} />;
    case 'store':
      return <ShoppingBag {...props} />;
    case 'camera':
      return <Video {...props} />;
    case 'settings':
      return <Sliders {...props} />;
    case 'oem':
      return <Car {...props} />;
  }
}

export function BottomAppDock({ lang, apps, onLaunchApp }: BottomAppDockProps) {
  const th = lang === 'th';
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragStartXRef = useRef<number>(0);
  const dragStartScrollRef = useRef<number>(0);
  const isPointerDownRef = useRef<boolean>(false);
  const dragMovedRef = useRef<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return apps;
    return apps.filter(
      (app) =>
        app.labelTh.toLowerCase().includes(q) ||
        app.labelEn.toLowerCase().includes(q) ||
        app.packageName.toLowerCase().includes(q)
    );
  }, [apps, query]);

  const scrollByAmount = (delta: number) => {
    trackRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
    }
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;
    isPointerDownRef.current = true;
    dragMovedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartScrollRef.current = el.scrollLeft;
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current || e.pointerType !== 'mouse') return;
    const el = trackRef.current;
    if (!el) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) {
      dragMovedRef.current = true;
    }
    if (dragMovedRef.current) {
      el.scrollLeft = dragStartScrollRef.current - dx;
    }
  };

  const handlePointerUp = () => {
    isPointerDownRef.current = false;
    window.setTimeout(() => {
      dragMovedRef.current = false;
    }, 0);
  };

  return (
    <>
      <nav
        aria-label={th ? 'แถบแอปทั้งหมดในกล่องรถ' : 'All AI Box Apps Dock'}
        className="flex items-center gap-2 border-t border-[var(--sd-border)] pt-2"
      >
        <button
          type="button"
          onClick={() => scrollByAmount(-260)}
          aria-label={th ? 'เลื่อนไปทางซ้าย' : 'Scroll left'}
          className="hidden h-11 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--sd-border)] bg-[var(--sd-surface)] text-[var(--sd-muted)] transition hover:border-[var(--sd-border-strong)] hover:text-[var(--sd-ink)] sm:flex"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div
          ref={trackRef}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="sd-dock-scroll flex flex-1 items-center gap-2 overflow-x-auto scroll-smooth"
        >
          {apps.map((app) => {
            const label = th ? app.labelTh : app.labelEn;
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => {
                  if (dragMovedRef.current) return;
                  onLaunchApp(app);
                }}
                className="flex min-h-[46px] shrink-0 items-center gap-2.5 rounded-2xl border border-[var(--sd-border)] bg-[var(--sd-surface)] px-3.5 py-2 text-left transition hover:border-[var(--sd-border-strong)] hover:bg-[var(--sd-surface-hover)] active:scale-[0.97]"
              >
                {app.iconDataUrl ? (
                  <img
                    src={app.iconDataUrl}
                    alt=""
                    className="h-5 w-5 shrink-0 rounded-md object-contain"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  renderAppIcon(app.icon, app.accentHex)
                )}
                <span className="max-w-[120px] truncate whitespace-nowrap text-xs font-medium text-[var(--sd-ink)]">
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollByAmount(260)}
          aria-label={th ? 'เลื่อนไปทางขวา' : 'Scroll right'}
          className="hidden h-11 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--sd-border)] bg-[var(--sd-surface)] text-[var(--sd-muted)] transition hover:border-[var(--sd-border-strong)] hover:text-[var(--sd-ink)] sm:flex"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            setQuery('');
            setDrawerOpen(true);
          }}
          className="flex min-h-[46px] shrink-0 items-center gap-2 rounded-2xl border border-[var(--sd-border-strong)] bg-[var(--sd-accent-soft)] px-4 text-xs font-semibold text-[var(--sd-accent)] transition hover:brightness-110 active:scale-[0.97]"
        >
          <LayoutGrid className="h-4 w-4" strokeWidth={1.9} />
          <span>{th ? 'ทั้งหมด' : 'All'}</span>
        </button>
      </nav>

      {/* Full All Box Apps Modal Drawer */}
      {drawerOpen && (
        <div
          className="sd-animate-fade fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={th ? 'แอปทั้งหมดในกล่องรถ' : 'All AI Box Apps'}
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="sd-card-accent flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--sd-border)] px-6 py-4">
              <div className="flex items-center gap-3">
                <LayoutGrid className="h-5 w-5 text-[var(--sd-accent)]" />
                <h2 className="text-lg font-semibold text-[var(--sd-ink)]">
                  {th ? `แอปทั้งหมด (${apps.length})` : `All Apps (${apps.length})`}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-xl border border-[var(--sd-border)] bg-black/40 px-3 py-1.5">
                  <Search className="h-3.5 w-3.5 text-[var(--sd-muted)]" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={th ? 'ค้นหาแอป...' : 'Search apps...'}
                    className="w-36 bg-transparent text-xs text-[var(--sd-ink)] placeholder:text-[var(--sd-dim)] focus:outline-none sm:w-44"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label={th ? 'ปิด' : 'Close'}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--sd-muted)] transition hover:bg-white/10 hover:text-[var(--sd-ink)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="sd-scroll grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-6 sm:grid-cols-3 md:grid-cols-4">
              {filteredApps.map((app) => {
                const label = th ? app.labelTh : app.labelEn;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onLaunchApp(app);
                    }}
                    className="flex min-h-[92px] flex-col items-center justify-center gap-2.5 rounded-2xl border border-[var(--sd-border)] bg-[var(--sd-surface)] p-4 text-center transition hover:border-[var(--sd-border-strong)] hover:bg-[var(--sd-surface-hover)] active:scale-[0.97]"
                  >
                    {app.iconDataUrl ? (
                      <img
                        src={app.iconDataUrl}
                        alt=""
                        className="h-10 w-10 rounded-xl object-contain"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      renderAppIcon(app.icon, app.accentHex, 'h-7 w-7')
                    )}
                    <span className="line-clamp-1 text-sm font-medium text-[var(--sd-ink)]">
                      {label}
                    </span>
                  </button>
                );
              })}
              {filteredApps.length === 0 && (
                <p className="col-span-full py-10 text-center text-sm text-[var(--sd-muted)]">
                  {th ? 'ไม่พบแอปที่ค้นหา' : 'No matching apps found'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
