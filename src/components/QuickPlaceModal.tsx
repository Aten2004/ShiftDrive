import { useEffect, useState } from 'react';
import { Check, MapPin, RotateCcw, X } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { CompanionAppId, Language, SavedPlace } from '../types';

interface QuickPlaceModalProps {
  open: boolean;
  lang: Language;
  places: SavedPlace[];
  initialIndex?: number;
  onClose: () => void;
  onSave: (index: number, patch: Partial<SavedPlace>) => void;
  onResetAll: () => void;
}

export function QuickPlaceModal({
  open,
  lang,
  places,
  initialIndex = 0,
  onClose,
  onSave,
  onResetAll,
}: QuickPlaceModalProps) {
  const th = lang === 'th';
  const t = TRANSLATIONS[lang];
  const [activeIdx, setActiveIdx] = useState<number>(initialIndex);
  const [name, setName] = useState('');
  const [query, setQuery] = useState('');
  const [companionApp, setCompanionApp] = useState<CompanionAppId>('none');
  const [autoSplit, setAutoSplit] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (open) {
      setActiveIdx(initialIndex);
      setJustSaved(false);
    }
  }, [open, initialIndex]);

  const place = places[activeIdx] ?? places[0];

  useEffect(() => {
    if (!open || !place) return;
    setName(th ? place.labelTh : place.labelEn);
    setQuery(place.query);
    setCompanionApp(place.companionApp);
    setAutoSplit(place.autoSplit);
    setJustSaved(false);
  }, [th, open, place, activeIdx]);

  if (!open || !place) return null;

  const handleSaveSlot = () => {
    const trimmedName = name.trim() || (th ? place.labelTh : place.labelEn);
    const trimmedQuery = query.trim() || place.query;
    onSave(activeIdx, {
      labelTh: trimmedName,
      labelEn: trimmedName,
      query: trimmedQuery,
      companionApp,
      autoSplit: companionApp === 'none' ? false : autoSplit,
    });
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  return (
    <div
      className="sd-animate-fade fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="sd-card-accent flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[var(--sd-border)] p-5">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--sd-accent-soft)', color: 'var(--sd-accent)' }}
            >
              <MapPin className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-[var(--sd-ink)]">
                {th ? 'ตั้งค่าสถานที่ประจำ (4 จุด)' : 'Quick Places (4 Slots)'}
              </h2>
              <p className="text-xs text-[var(--sd-muted)]">
                {th
                  ? 'แตะเลือกช่อง 1–4 เพื่อเปลี่ยนชื่อและใส่ชื่อสถานที่หรือพิกัด'
                  : 'Select slot 1–4 to rename and set a place name or coordinates'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={th ? 'ปิด' : 'Close'}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/8 text-[var(--sd-muted)] hover:bg-white/15 hover:text-[var(--sd-ink)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 4-Slot Selector Tabs */}
        <div className="grid grid-cols-2 gap-2 border-b border-[var(--sd-border)] bg-black/25 px-5 py-3 sm:grid-cols-4">
          {places.map((item, idx) => {
            const active = idx === activeIdx;
            const slotLabel = th ? item.labelTh : item.labelEn;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`flex min-h-[42px] items-center justify-center gap-1 rounded-xl border px-2.5 text-xs font-medium transition ${
                  active
                    ? 'border-[var(--sd-accent)] bg-[var(--sd-accent-soft)] text-[var(--sd-ink)]'
                    : 'border-[var(--sd-border)] bg-white/[0.03] text-[var(--sd-muted)] hover:bg-white/[0.07]'
                }`}
              >
                <span className="sd-tabular opacity-75">{idx + 1}.</span>
                <span className="truncate">{slotLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Active Slot Form */}
        <div className="sd-scroll flex-1 space-y-4 overflow-y-auto p-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--sd-muted)]">
              {th ? `ชื่อปุ่มช่องที่ ${activeIdx + 1}` : `Button label (Slot ${activeIdx + 1})`}
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={th ? 'เช่น บ้าน, ที่ทำงาน, โรงเรียนลูก' : 'e.g. Home, Office'}
              className="w-full rounded-xl border border-[var(--sd-border)] bg-black/40 px-3.5 py-2.5 text-sm font-medium text-[var(--sd-ink)] placeholder:text-[var(--sd-dim)] focus:border-[var(--sd-accent)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--sd-muted)]">
              {th
                ? 'ชื่อสถานที่หรือพิกัด Google Maps (lat,lng)'
                : 'Place name or Google Maps coords (lat,lng)'}
            </label>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                th ? 'เช่น สยามพารากอน หรือ 13.7466,100.5347' : 'e.g. Central Bangna or 13.6682,100.6335'
              }
              className="w-full rounded-xl border border-[var(--sd-border)] bg-black/40 px-3.5 py-2.5 text-sm text-[var(--sd-ink)] placeholder:text-[var(--sd-dim)] focus:border-[var(--sd-accent)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--sd-muted)]">
              {t.quickPlaceModal.companionLabel}
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(['none', 'youtube', 'spotify', 'ytmusic'] as CompanionAppId[]).map((app) => (
                <button
                  key={app}
                  type="button"
                  onClick={() => setCompanionApp(app)}
                  className={`min-h-[42px] rounded-xl border px-2 text-xs font-medium transition ${
                    companionApp === app
                      ? 'border-[var(--sd-accent)] bg-[var(--sd-accent-soft)] text-[var(--sd-ink)]'
                      : 'border-[var(--sd-border)] bg-white/[0.03] text-[var(--sd-muted)] hover:bg-white/[0.07]'
                  }`}
                >
                  {t.quickLaunch.companions[app]}
                </button>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[var(--sd-border)] bg-black/25 p-3">
            <input
              type="checkbox"
              checked={autoSplit}
              disabled={companionApp === 'none'}
              onChange={(e) => setAutoSplit(e.target.checked)}
              className="h-5 w-5 accent-[var(--sd-accent)]"
            />
            <span className="text-xs font-medium text-[var(--sd-ink)]">
              {t.quickPlaceModal.autoSplitLabel}
            </span>
          </label>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--sd-border)] bg-black/30 p-4">
          <button
            type="button"
            onClick={() => {
              onResetAll();
              setJustSaved(false);
            }}
            className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--sd-border)] bg-white/[0.04] px-3.5 text-xs font-medium text-[var(--sd-muted)] hover:bg-white/[0.1] hover:text-[var(--sd-ink)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.quickPlaceModal.reset}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl border border-[var(--sd-border)] bg-white/[0.06] px-4 text-xs font-medium text-[var(--sd-ink)] hover:bg-white/[0.12]"
            >
              {t.quickPlaceModal.close}
            </button>
            <button
              type="button"
              onClick={handleSaveSlot}
              className="sd-cta-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-5 text-sm font-semibold"
            >
              {justSaved && <Check className="h-4 w-4" />}
              <span>
                {justSaved
                  ? th
                    ? 'บันทึกแล้ว'
                    : 'Saved'
                  : th
                    ? `บันทึกช่อง ${activeIdx + 1}`
                    : `Save Slot ${activeIdx + 1}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
