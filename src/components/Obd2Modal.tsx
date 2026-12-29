import {
  BatteryCharging,
  Bluetooth,
  Cpu,
  Gauge,
  RefreshCw,
  Settings,
  ShieldCheck,
  Thermometer,
  X,
  Zap,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { PairedBluetoothDevice } from '../services/capacitorBridge';
import type { Language, Obd2Telemetry } from '../types';

interface Obd2ModalProps {
  open: boolean;
  lang: Language;
  telemetry: Obd2Telemetry;
  deviceAddress: string;
  pairedDevices: PairedBluetoothDevice[];
  error: string | null;
  onClose: () => void;
  onToggleEnabled: (enabled: boolean) => void;
  onSelectDevice: (device: PairedBluetoothDevice) => void;
  onRefreshDevices: () => void;
  onOpenBluetoothSettings: () => void;
}

export function Obd2Modal({
  open,
  lang,
  telemetry,
  deviceAddress,
  pairedDevices,
  error,
  onClose,
  onToggleEnabled,
  onSelectDevice,
  onRefreshDevices,
  onOpenBluetoothSettings,
}: Obd2ModalProps) {
  if (!open) return null;
  const t = TRANSLATIONS[lang];
  const th = lang === 'th';

  const coolantText =
    telemetry.connected && telemetry.coolantC > -100 ? `${telemetry.coolantC}°C` : '--';
  const batteryText =
    telemetry.connected && Number.isFinite(telemetry.batteryV)
      ? `${telemetry.batteryV.toFixed(1)}V`
      : '--';
  const speedText =
    telemetry.connected && telemetry.ecuSpeed >= 0 ? String(telemetry.ecuSpeed) : '--';
  const socText =
    telemetry.connected && telemetry.hybridSoc >= 0 ? `${telemetry.hybridSoc}%` : '--';

  return (
    <div className="sd-animate-fade fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="sd-card-accent flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl">
        <div className="flex items-start justify-between border-b border-[var(--sd-border)] p-5">
          <div className="flex items-center gap-3">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-2xl"
              style={{ backgroundColor: 'var(--sd-accent-soft)', color: 'var(--sd-accent)' }}
            >
              <Bluetooth className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-[var(--sd-ink)]">{t.obdModal.title}</h2>
              <p className="text-xs text-[var(--sd-muted)]">{t.obdModal.subtitle}</p>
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

        <div className="sd-scroll flex-1 space-y-4 overflow-y-auto p-5">
          {/* Enable + Status */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--sd-border)] bg-black/30 p-3.5">
            <div className="flex items-center gap-3">
              <span
                className={`h-3 w-3 rounded-full ${
                  telemetry.connected ? 'bg-emerald-400' : 'bg-stone-500'
                }`}
              />
              <div>
                <p className="text-sm font-semibold text-[var(--sd-ink)]">
                  {t.obdModal.enableLabel}
                </p>
                <p className="text-xs text-[var(--sd-muted)]">
                  {telemetry.connected ? t.obdModal.connected : t.obdModal.disconnected}
                  {telemetry.deviceName ? ` • ${telemetry.deviceName}` : ''}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggleEnabled(!telemetry.enabled)}
              className={`min-h-[40px] rounded-xl border px-4 text-xs font-semibold transition ${
                telemetry.enabled
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                  : 'border-[var(--sd-border)] bg-white/10 text-[var(--sd-muted)]'
              }`}
            >
              {telemetry.enabled ? 'ON' : 'OFF'}
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          {/* Real Paired Bluetooth Devices */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[var(--sd-muted)]">
                {th ? 'อุปกรณ์ Bluetooth ที่จับคู่แล้ว' : 'Paired Bluetooth Devices'}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onRefreshDevices}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--sd-border)] bg-white/5 px-3 text-xs text-[var(--sd-ink)] hover:bg-white/10"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{th ? 'รีเฟรช' : 'Refresh'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenBluetoothSettings}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--sd-border)] bg-white/5 px-3 text-xs text-[var(--sd-ink)] hover:bg-white/10"
                >
                  <Settings className="h-3.5 w-3.5" />
                  <span>{th ? 'ตั้งค่า Bluetooth' : 'BT Settings'}</span>
                </button>
              </div>
            </div>

            {pairedDevices.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--sd-border)] bg-black/25 px-4 py-5 text-center text-xs text-[var(--sd-muted)]">
                {th
                  ? 'ยังไม่พบอุปกรณ์ OBD2 ที่จับคู่ กรุณาเสียบตัวอ่าน ELM327 และจับคู่ในตั้งค่า Bluetooth ของกล่องรถก่อน'
                  : 'No paired OBD2 adapter found. Pair your ELM327 in AI Box Bluetooth settings first.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {pairedDevices.map((dev) => {
                  const selected = deviceAddress === dev.address;
                  return (
                    <button
                      key={dev.address}
                      type="button"
                      onClick={() => onSelectDevice(dev)}
                      className={`flex min-h-[48px] flex-col items-start justify-center rounded-xl border px-3.5 py-2 text-left transition ${
                        selected
                          ? 'border-[var(--sd-accent)] bg-[var(--sd-accent-soft)] text-[var(--sd-ink)]'
                          : 'border-[var(--sd-border)] bg-white/5 text-[var(--sd-muted)] hover:bg-white/10'
                      }`}
                    >
                      <span className="text-xs font-semibold text-[var(--sd-ink)]">
                        {dev.name || 'ELM327 OBD2'}
                      </span>
                      <span className="sd-mono text-[10px] text-[var(--sd-dim)]">{dev.address}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Live Telemetry Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[var(--sd-border)] bg-black/35 p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--sd-muted)]">
                <Thermometer className="h-4 w-4 text-[var(--sd-accent)]" />
                {t.obdModal.coolant}
              </p>
              <p className="sd-tabular mt-1.5 text-3xl font-light text-[var(--sd-ink)]">
                {coolantText}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--sd-border)] bg-black/35 p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--sd-muted)]">
                <BatteryCharging className="h-4 w-4 text-emerald-300" />
                {t.obdModal.battery}
              </p>
              <p className="sd-tabular mt-1.5 text-3xl font-light text-[var(--sd-ink)]">
                {batteryText}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--sd-border)] bg-black/35 p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--sd-muted)]">
                <Gauge className="h-4 w-4 text-sky-300" />
                {t.obdModal.ecuSpeed}
              </p>
              <p className="sd-tabular mt-1.5 text-3xl font-light text-[var(--sd-ink)]">
                {speedText}{' '}
                <span className="text-xs font-medium text-[var(--sd-muted)]">km/h</span>
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-3.5 sm:col-span-2">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-200">
                  <Zap className="h-4 w-4 text-emerald-300" />
                  {t.obdModal.hybridSoc}
                </p>
                <span className="sd-tabular text-2xl font-light text-emerald-300">{socText}</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-black/40">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                  style={{
                    width: `${telemetry.connected && telemetry.hybridSoc >= 0 ? telemetry.hybridSoc : 0}%`,
                  }}
                />
              </div>
              <p className="mt-1.5 text-[10px] text-emerald-100/75">{t.obdModal.futureNote}</p>
            </div>

            <div className="rounded-2xl border border-[var(--sd-border)] bg-black/35 p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--sd-muted)]">
                <Cpu className="h-4 w-4 text-[var(--sd-accent)]" />
                {t.obdModal.evStatus}
              </p>
              <p
                className={`mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                  !telemetry.connected || telemetry.hybridSoc < 0
                    ? 'border-[var(--sd-border)] bg-white/5 text-[var(--sd-muted)]'
                    : telemetry.evMode
                      ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-300'
                      : 'border-[var(--sd-border-strong)] bg-[var(--sd-accent-soft)] text-[var(--sd-accent)]'
                }`}
              >
                {!telemetry.connected || telemetry.hybridSoc < 0
                  ? '--'
                  : telemetry.evMode
                    ? 'EV DRIVE'
                    : 'HEV / ICE'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[var(--sd-border)] bg-white/5 px-3 py-2 text-[11px] text-[var(--sd-muted)]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{t.obdModal.safetyNote}</span>
          </div>
        </div>

        <div className="flex justify-end border-t border-[var(--sd-border)] bg-black/30 p-4">
          <button
            type="button"
            onClick={onClose}
            className="sd-cta-btn min-h-[44px] rounded-xl px-6 text-sm font-semibold"
          >
            {t.obdModal.close}
          </button>
        </div>
      </div>
    </div>
  );
}
