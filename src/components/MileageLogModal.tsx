import { useEffect, useState } from 'react';
import { CheckCircle2, Download, Route, Send, Trash2, Webhook, X } from 'lucide-react';
import { TRANSLATIONS, formatDuration, formatDurationShort } from '../i18n/translations';
import type { Language, TripRecord } from '../types';

interface MileageLogModalProps {
  open: boolean;
  lang: Language;
  trips: TripRecord[];
  webhookUrl: string;
  totals: {
    totalTrips: number;
    totalDistanceKm: number;
    totalDurationSec: number;
    todayKm: number;
    todayTrips: number;
    monthKm: number;
    monthTrips: number;
  };
  onClose: () => void;
  onExportCsv: () => void;
  onSaveWebhook: (url: string) => void;
  onTestWebhook: (url: string) => void;
  onDeleteTrip: (id: string) => void;
  onClearAll: () => void;
}

export function MileageLogModal({
  open,
  lang,
  trips,
  webhookUrl,
  totals,
  onClose,
  onExportCsv,
  onSaveWebhook,
  onTestWebhook,
  onDeleteTrip,
  onClearAll,
}: MileageLogModalProps) {
  const [urlInput, setUrlInput] = useState(webhookUrl);

  useEffect(() => {
    if (open) setUrlInput(webhookUrl);
  }, [open, webhookUrl]);

  if (!open) return null;
  const t = TRANSLATIONS[lang];

  return (
    <div className="sd-animate-fade fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div className="sd-card-accent flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 p-5">
          <div className="flex items-start gap-3">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
              style={{ backgroundColor: 'var(--sd-accent-soft)', color: 'var(--sd-accent)' }}
            >
              <Route className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-white sm:text-xl">
                {t.mileageModal.title}
              </h2>
              <p className="text-xs text-slate-400">{t.mileageModal.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/8 text-slate-200 hover:bg-white/16"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Summary KPI Strip (Today / Month / Total) */}
        <div className="grid grid-cols-2 gap-3 border-b border-white/8 bg-black/25 p-4 sm:grid-cols-4">
          <div className="rounded-2xl bg-sky-500/12 p-3 ring-1 ring-sky-400/30">
            <p className="text-[11px] font-semibold text-sky-200">{t.mileageModal.today}</p>
            <p className="sd-mono mt-1 text-2xl font-extrabold text-white">
              {totals.todayKm.toFixed(1)}{' '}
              <span className="text-xs font-medium text-slate-300">{t.appointment.km}</span>
            </p>
            <p className="text-[10px] text-sky-200/75">{totals.todayTrips} trips</p>
          </div>
          <div className="rounded-2xl bg-emerald-500/12 p-3 ring-1 ring-emerald-400/30">
            <p className="text-[11px] font-semibold text-emerald-200">{t.mileageModal.thisMonth}</p>
            <p className="sd-mono mt-1 text-2xl font-extrabold text-white">
              {totals.monthKm.toFixed(1)}{' '}
              <span className="text-xs font-medium text-slate-300">{t.appointment.km}</span>
            </p>
            <p className="text-[10px] text-emerald-200/75">{totals.monthTrips} trips</p>
          </div>
          <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
            <p className="text-[11px] font-semibold text-slate-400">{t.mileageModal.totalDistance}</p>
            <p className="sd-mono mt-1 text-2xl font-extrabold" style={{ color: 'var(--sd-accent)' }}>
              {totals.totalDistanceKm.toFixed(1)}{' '}
              <span className="text-xs font-medium text-slate-300">{t.appointment.km}</span>
            </p>
          </div>
          <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
            <p className="text-[11px] font-semibold text-slate-400">{t.mileageModal.totalTime}</p>
            <p className="sd-mono mt-1 text-2xl font-extrabold text-white">
              {formatDurationShort(totals.totalDurationSec, lang)}
            </p>
          </div>
        </div>

        {/* Webhook URL Config Bar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-white/8 bg-black/20 px-4 py-3">
          <Webhook className="h-4 w-4 shrink-0 text-amber-300" />
          <input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder={t.mileageModal.webhookPlaceholder}
            className="sd-mono min-w-[220px] flex-1 rounded-xl bg-black/45 px-3 py-2 text-xs text-white ring-1 ring-white/15 focus:outline-none focus:ring-sky-400"
          />
          <button
            type="button"
            onClick={() => onSaveWebhook(urlInput)}
            className="min-h-[38px] rounded-xl bg-white/10 px-3 text-xs font-bold text-white ring-1 ring-white/15 hover:bg-white/18"
          >
            {t.mileageModal.saveWebhook}
          </button>
          <button
            type="button"
            onClick={() => onTestWebhook(urlInput)}
            className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 text-xs font-bold text-emerald-200 ring-1 ring-emerald-400/40 hover:bg-emerald-500/30"
          >
            <Send className="h-3.5 w-3.5" />
            {t.mileageModal.testWebhook}
          </button>
        </div>

        {/* Table */}
        <div className="sd-scroll flex-1 overflow-y-auto p-4">
          {trips.length === 0 ? (
            <div className="flex h-36 items-center justify-center rounded-2xl border border-dashed border-white/15 text-sm text-slate-400">
              {t.mileageModal.empty}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-separate border-spacing-y-2 text-left text-xs">
                <thead>
                  <tr className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="px-3 py-1">{t.mileageModal.cols.date}</th>
                    <th className="px-3 py-1">{t.mileageModal.cols.route}</th>
                    <th className="px-3 py-1">{t.mileageModal.cols.coords}</th>
                    <th className="px-3 py-1 text-right">{t.mileageModal.cols.distance}</th>
                    <th className="px-3 py-1 text-right">{t.mileageModal.cols.duration}</th>
                    <th className="px-3 py-1 text-center">{t.mileageModal.cols.status}</th>
                    <th className="w-10 px-2 py-1" />
                  </tr>
                </thead>
                <tbody>
                  {trips.map((trip) => {
                    const formattedDate = new Intl.DateTimeFormat(
                      lang === 'th' ? 'th-TH' : 'en-US',
                      { day: '2-digit', month: 'short' }
                    ).format(new Date(trip.date));

                    return (
                      <tr key={trip.id} className="bg-white/5 text-slate-100 ring-1 ring-white/8">
                        <td className="sd-mono rounded-l-xl px-3 py-2.5 text-slate-300">
                          <div>{formattedDate}</div>
                          <div className="text-[10px] text-slate-400">
                            {trip.startTime} - {trip.endTime}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-sm font-semibold">
                          {trip.origin} <span className="text-slate-500">→</span>{' '}
                          <span className="text-white">{trip.destination}</span>
                        </td>
                        <td className="sd-mono px-3 py-2.5 text-[10px] text-slate-400">
                          {trip.startCoords} → {trip.endCoords}
                        </td>
                        <td
                          className="sd-mono px-3 py-2.5 text-right text-sm font-bold"
                          style={{ color: 'var(--sd-badge-text)' }}
                        >
                          {trip.distanceKm.toFixed(1)} {t.appointment.km}
                        </td>
                        <td className="sd-mono px-3 py-2.5 text-right text-slate-200">
                          {formatDuration(trip.durationSec)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          {trip.synced ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                              <CheckCircle2 className="h-3 w-3" />
                              {t.mileageModal.synced}
                            </span>
                          ) : (
                            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-400">
                              {t.mileageModal.localOnly}
                            </span>
                          )}
                        </td>
                        <td className="rounded-r-xl px-2 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteTrip(trip.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-black/30 p-4">
          <button
            type="button"
            onClick={onClearAll}
            disabled={trips.length === 0}
            className="flex min-h-[44px] items-center gap-2 rounded-xl bg-rose-500/12 px-4 text-xs font-bold text-rose-300 ring-1 ring-rose-400/30 hover:bg-rose-500/22 disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" />
            {t.mileageModal.clearAll}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExportCsv}
              disabled={trips.length === 0}
              className="sd-cta-btn flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-sm font-extrabold disabled:opacity-40"
            >
              <Download className="h-4 w-4" />
              {t.mileageModal.exportCsv}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex min-h-[44px] items-center rounded-xl bg-white/10 px-5 text-sm font-bold text-white ring-1 ring-white/15 hover:bg-white/18"
            >
              {t.mileageModal.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
