import { useEffect, useState } from 'react';
import {
  Bluetooth,
  Car,
  CheckCircle2,
  Download,
  MapPin,
  RefreshCw,
  Route,
  Satellite,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  APP_VERSION,
  APP_VERSION_CODE,
  getSavedGithubRepo,
  setSavedGithubRepo,
} from '../config/appMeta';
import { CAR_COLORS } from '../data/defaults';
import {
  ShiftDriveLauncher,
  getPermissionsStatus,
  isNativeAndroid,
  openBoxSettings,
  openCarOemHome,
  requestBoxPermissions,
  type PermissionsStatus,
} from '../services/capacitorBridge';
import {
  checkForGitHubUpdate,
  downloadAndInstallUpdate,
  type UpdateCheckResult,
} from '../services/updateService';
import type { CarColorId, DriverSide, Language, ThemeId } from '../types';

interface AppSettingsModalProps {
  open: boolean;
  lang: Language;
  theme: ThemeId;
  driverSide: DriverSide;
  obdMode: boolean;
  showCar: boolean;
  carColor: CarColorId;
  onClose: () => void;
  onThemeChange: (theme: ThemeId) => void;
  onDriverSideChange: (side: DriverSide) => void;
  onObdModeChange: (enabled: boolean) => void;
  onShowCarChange: (show: boolean) => void;
  onCarColorChange: (color: CarColorId) => void;
  onToggleLang: () => void;
  onOpenQuickPlace: () => void;
  onOpenTrips: () => void;
  onOpenObdDetails: () => void;
  onNotify: (title: string, variant?: 'info' | 'success' | 'warning') => void;
}

const MOODS: Array<{ id: ThemeId; th: string; en: string; swatch: string }> = [
  { id: 'city', th: 'ดำ-ทองแชมเปญ', en: 'Obsidian Gold', swatch: '#d9b97b' },
  { id: 'sky', th: 'น้ำเงินมิดไนท์', en: 'Midnight Blue', swatch: '#8cbce8' },
  { id: 'mint', th: 'เขียวสงบ', en: 'Quiet Sage', swatch: '#82c8ad' },
];

export function AppSettingsModal(props: AppSettingsModalProps) {
  const th = props.lang === 'th';
  const [perms, setPerms] = useState<PermissionsStatus>({
    location: false,
    bluetooth: false,
    accessibility: false,
    installPackages: false,
  });
  const [repoInput, setRepoInput] = useState<string>(() => getSavedGithubRepo());
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateResult, setUpdateResult] = useState<UpdateCheckResult | null>(null);
  const [downloadPct, setDownloadPct] = useState<number | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!props.open) return;
    void getPermissionsStatus().then(setPerms);
    setRepoInput(getSavedGithubRepo());
  }, [props.open]);

  useEffect(() => {
    if (!props.open || !isNativeAndroid()) return;
    let handle: { remove: () => Promise<void> } | null = null;
    void ShiftDriveLauncher.addListener('updateProgress', (ev) => {
      setDownloadPct(ev.progress);
      if (ev.status === 'done' || ev.status === 'error') {
        setDownloading(false);
        if (ev.status === 'error' && ev.error) {
          props.onNotify(ev.error, 'warning');
        }
      }
    }).then((h) => {
      handle = h;
    });
    return () => {
      if (handle) void handle.remove();
    };
  }, [props.open, props.onNotify]);

  if (!props.open) return null;

  const handleCheckUpdate = async () => {
    const cleaned = repoInput.trim();
    setSavedGithubRepo(cleaned);
    setCheckingUpdate(true);
    setUpdateResult(null);
    const res = await checkForGitHubUpdate(cleaned);
    setUpdateResult(res);
    setCheckingUpdate(false);

    if (res.error === 'INVALID_REPO') {
      props.onNotify(
        th ? 'กรุณากรอกชื่อ GitHub แบบ owner/repo' : 'Enter repo as owner/repo',
        'warning'
      );
    } else if (res.error) {
      props.onNotify(
        th ? `ตรวจหาอัปเดตไม่สำเร็จ (${res.error})` : `Update check failed (${res.error})`,
        'warning'
      );
    } else if (res.hasUpdate) {
      props.onNotify(
        th ? `พบเวอร์ชันใหม่ v${res.latestVersion}` : `New version v${res.latestVersion} available`,
        'success'
      );
    } else {
      props.onNotify(
        th ? `เป็นเวอร์ชันล่าสุดแล้ว (v${APP_VERSION})` : `Already up to date (v${APP_VERSION})`,
        'info'
      );
    }
  };

  const handleInstallUpdate = async () => {
    if (!updateResult?.apkUrl || !updateResult.apkName) return;
    setDownloading(true);
    setDownloadPct(0);
    const res = await downloadAndInstallUpdate(updateResult.apkUrl, updateResult.apkName);
    if (res.needsInstallPermission) {
      setDownloading(false);
      props.onNotify(
        th
          ? 'กรุณาอนุญาต "ติดตั้งแอปไม่รู้จักแหล่งที่มา" 1 ครั้งแล้วลองใหม่'
          : 'Please allow Install Unknown Apps once and retry',
        'warning'
      );
      void openBoxSettings('install_unknown', props.lang);
      return;
    }
    if (!res.ok) {
      setDownloading(false);
      props.onNotify(
        res.error || (th ? 'ดาวน์โหลดอัปเดตไม่สำเร็จ' : 'Download failed'),
        'warning'
      );
    }
  };

  return (
    <div
      className="sd-animate-fade fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="sd-card-accent flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl">
        {/* Header with ShiftDrive Logo & Version */}
        <div className="flex items-center justify-between border-b border-[var(--sd-border)] px-6 py-4">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="ShiftDrive" className="h-9 w-9 rounded-xl" />
            <div>
              <h2 className="text-lg font-semibold leading-tight text-[var(--sd-ink)]">
                {th ? 'ตั้งค่าหน้าจอ' : 'Display & Settings'}
              </h2>
              <p className="sd-mono text-[11px] text-[var(--sd-muted)]">
                ShiftDrive v{APP_VERSION} • Build {APP_VERSION_CODE}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={props.onClose}
            aria-label={th ? 'ปิด' : 'Close'}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--sd-muted)] transition hover:bg-white/10 hover:text-[var(--sd-ink)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="sd-scroll flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Plain-language 2-Mode Comparison */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-medium text-[var(--sd-muted)]">
              {th ? 'เลือกโหมดข้อมูลรถ' : 'Vehicle Data Mode'}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => props.onObdModeChange(false)}
                className={`rounded-2xl border p-4 text-left transition ${
                  !props.obdMode
                    ? 'border-[var(--sd-accent)] bg-[var(--sd-accent-soft)]'
                    : 'border-[var(--sd-border)] bg-white/[0.02] hover:bg-white/[0.05]'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--sd-ink)]">
                  <Satellite className="h-4 w-4 text-[var(--sd-accent)]" />
                  {th ? 'ใช้กล่องปกติ' : 'Standard Box (GPS)'}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--sd-muted)]">
                  {th
                    ? 'ไม่ต้องซื้ออุปกรณ์เพิ่ม ดูความเร็ว ทิศทาง ระยะทาง และอากาศได้ทันที'
                    : 'No extra hardware needed. Shows speed, direction, trip and weather.'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => props.onObdModeChange(true)}
                className={`rounded-2xl border p-4 text-left transition ${
                  props.obdMode
                    ? 'border-[var(--sd-accent)] bg-[var(--sd-accent-soft)]'
                    : 'border-[var(--sd-border)] bg-white/[0.02] hover:bg-white/[0.05]'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--sd-ink)]">
                  <Bluetooth className="h-4 w-4 text-[var(--sd-accent)]" />
                  {th ? 'แบบต่อบลูทูธ OBD2' : 'With OBD2 Adapter'}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--sd-muted)]">
                  {th
                    ? 'เพิ่มการดูความร้อนเครื่อง แบตเตอรี่ 12V และสถานะระบบไฮบริดบนหน้าหลัก'
                    : 'Adds engine temperature, 12V battery and hybrid status on Home.'}
                </p>
              </button>
            </div>
          </section>

          {/* Luxury Ambient Mood */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-medium text-[var(--sd-muted)]">
              {th ? 'โทนสีห้องโดยสาร' : 'Cabin Mood'}
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              {MOODS.map((mood) => {
                const active = props.theme === mood.id;
                return (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => props.onThemeChange(mood.id)}
                    className={`flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border px-3 text-xs font-medium transition ${
                      active
                        ? 'border-[var(--sd-accent)] bg-[var(--sd-accent-soft)] text-[var(--sd-ink)]'
                        : 'border-[var(--sd-border)] bg-white/[0.02] text-[var(--sd-muted)] hover:bg-white/[0.06]'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: mood.swatch }}
                    />
                    <span>{th ? mood.th : mood.en}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Background Yaris Cross Model */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Car className="h-4 w-4 text-[var(--sd-accent)]" />
                <h3 className="text-sm font-medium text-[var(--sd-muted)]">
                  {th ? 'ภาพรถ Yaris Cross พื้นหลัง' : 'Yaris Cross Background'}
                </h3>
              </div>

              <div className="flex items-center rounded-xl border border-[var(--sd-border)] bg-black/25 p-0.5">
                <button
                  type="button"
                  onClick={() => props.onShowCarChange(true)}
                  className={`min-h-[32px] rounded-lg px-3 text-xs font-semibold transition ${
                    props.showCar
                      ? 'bg-[var(--sd-accent)] text-[var(--sd-accent-ink)]'
                      : 'text-[var(--sd-muted)] hover:text-[var(--sd-ink)]'
                  }`}
                >
                  {th ? 'แสดง' : 'Show'}
                </button>
                <button
                  type="button"
                  onClick={() => props.onShowCarChange(false)}
                  className={`min-h-[32px] rounded-lg px-3 text-xs font-semibold transition ${
                    !props.showCar
                      ? 'bg-[var(--sd-accent)] text-[var(--sd-accent-ink)]'
                      : 'text-[var(--sd-muted)] hover:text-[var(--sd-ink)]'
                  }`}
                >
                  {th ? 'ซ่อน' : 'Hide'}
                </button>
              </div>
            </div>

            <div
              className={`grid grid-cols-5 gap-2 transition-opacity ${
                props.showCar ? 'opacity-100' : 'pointer-events-none opacity-40'
              }`}
            >
              {CAR_COLORS.map((color) => {
                const active = props.carColor === color.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => props.onCarColorChange(color.id)}
                    className={`flex min-h-[48px] flex-col items-center justify-center gap-1.5 rounded-2xl border px-2 py-2 text-[11px] font-medium transition ${
                      active
                        ? 'border-[var(--sd-accent)] bg-[var(--sd-accent-soft)] text-[var(--sd-ink)]'
                        : 'border-[var(--sd-border)] bg-white/[0.02] text-[var(--sd-muted)] hover:bg-white/[0.06]'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-white/25"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span>{th ? color.labelTh : color.labelEn}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Language & Driver Side */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-2xl border border-[var(--sd-border)] bg-white/[0.02] px-4 py-3">
              <span className="text-sm text-[var(--sd-muted)]">{th ? 'ภาษา' : 'Language'}</span>
              <button
                type="button"
                onClick={props.onToggleLang}
                className="min-h-[38px] rounded-xl bg-white/10 px-4 text-xs font-semibold text-[var(--sd-ink)] transition hover:bg-white/16"
              >
                {th ? 'ไทย' : 'English'}
              </button>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-[var(--sd-border)] bg-white/[0.02] px-4 py-3">
              <span className="text-sm text-[var(--sd-muted)]">
                {th ? 'ฝั่งคนขับ' : 'Driver Side'}
              </span>
              <div className="flex gap-1">
                {(['right', 'left'] as DriverSide[]).map((side) => (
                  <button
                    key={side}
                    type="button"
                    onClick={() => props.onDriverSideChange(side)}
                    className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold transition ${
                      props.driverSide === side
                        ? 'bg-[var(--sd-accent)] text-[var(--sd-accent-ink)]'
                        : 'text-[var(--sd-muted)] hover:bg-white/10'
                    }`}
                  >
                    {side === 'right' ? (th ? 'ขวา' : 'RHD') : th ? 'ซ้าย' : 'LHD'}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* System Setup & Permissions (One-time AI Box setup) */}
          <section className="space-y-2.5 border-t border-[var(--sd-border)] pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-[var(--sd-muted)]">
                {th ? 'สิทธิ์และการตั้งค่ากล่อง' : 'System Setup & Permissions'}
              </h3>
              <button
                type="button"
                onClick={() => void openCarOemHome(props.lang)}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-xl border border-[var(--sd-border)] bg-white/[0.04] px-3 text-xs font-medium text-[var(--sd-ink)] hover:bg-white/[0.08]"
              >
                <Car className="h-3.5 w-3.5 text-[var(--sd-accent)]" />
                <span>{th ? 'หน้าจอรถเดิม' : 'Car Home'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                {
                  key: 'location',
                  label: th ? 'GPS ตำแหน่ง' : 'GPS Location',
                  ok: perms.location,
                  action: () => void requestBoxPermissions().then(setPerms),
                },
                {
                  key: 'accessibility',
                  label: th ? 'แบ่ง 2 จอ (Accessibility)' : 'Split Screen Service',
                  ok: perms.accessibility,
                  action: () => void openBoxSettings('accessibility', props.lang),
                },
                {
                  key: 'bluetooth',
                  label: th ? 'Bluetooth (OBD2)' : 'Bluetooth (OBD2)',
                  ok: perms.bluetooth,
                  action: () => void requestBoxPermissions().then(setPerms),
                },
                {
                  key: 'install',
                  label: th ? 'ติดตั้งอัปเดต APK' : 'Install Updates',
                  ok: perms.installPackages,
                  action: () => void openBoxSettings('install_unknown', props.lang),
                },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={item.action}
                  className="flex min-h-[46px] items-center justify-between gap-2 rounded-xl border border-[var(--sd-border)] bg-white/[0.03] px-3 text-left text-xs transition hover:border-[var(--sd-border-strong)]"
                >
                  <span className="truncate font-medium text-[var(--sd-ink)]">{item.label}</span>
                  {item.ok ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 shrink-0 text-amber-300" />
                  )}
                </button>
              ))}
            </div>
          </section>

          {/* GitHub Releases In-App Auto-Update */}
          <section className="space-y-3 border-t border-[var(--sd-border)] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-medium text-[var(--sd-muted)]">
                {th ? 'อัปเดตแอปผ่าน GitHub' : 'GitHub Auto-Update'}
              </h3>
              <span className="sd-mono rounded-full border border-[var(--sd-border)] bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-[var(--sd-accent)]">
                v{APP_VERSION} (Build {APP_VERSION_CODE})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                placeholder="owner/repo (เช่น yourname/ShiftDrive)"
                className="sd-mono min-w-[200px] flex-1 rounded-xl border border-[var(--sd-border)] bg-black/40 px-3.5 py-2.5 text-xs text-[var(--sd-ink)] placeholder:text-[var(--sd-dim)] focus:border-[var(--sd-accent)] focus:outline-none"
              />
              <button
                type="button"
                disabled={checkingUpdate}
                onClick={() => void handleCheckUpdate()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--sd-border-strong)] bg-[var(--sd-accent-soft)] px-4 text-xs font-semibold text-[var(--sd-accent)] transition hover:brightness-110 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${checkingUpdate ? 'animate-spin' : ''}`} />
                <span>{th ? 'ตรวจหาอัปเดต' : 'Check Update'}</span>
              </button>
            </div>

            {updateResult && !updateResult.error && updateResult.hasUpdate && (
              <div className="space-y-2.5 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-emerald-200">
                      {th
                        ? `พบเวอร์ชันใหม่: v${updateResult.latestVersion}`
                        : `New version: v${updateResult.latestVersion}`}
                    </p>
                    {updateResult.releaseNotes && (
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-emerald-100/80">
                        {updateResult.releaseNotes}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={downloading}
                    onClick={() => void handleInstallUpdate()}
                    className="sd-cta-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>
                      {downloading
                        ? `${downloadPct ?? 0}%`
                        : th
                          ? 'ติดตั้งเวอร์ชันใหม่'
                          : 'Install Update'}
                    </span>
                  </button>
                </div>

                {downloadPct !== null && downloading && (
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/40">
                    <div
                      className="h-full rounded-full bg-emerald-400 transition-all duration-200"
                      style={{ width: `${downloadPct}%` }}
                    />
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Extra Tools */}
          <section className="space-y-2.5 border-t border-[var(--sd-border)] pt-4">
            <h3 className="text-sm font-medium text-[var(--sd-muted)]">
              {th ? 'เครื่องมือเพิ่มเติม' : 'More Tools'}
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { label: th ? 'ที่ประจำ' : 'Places', icon: MapPin, act: props.onOpenQuickPlace },
                { label: th ? 'ประวัติทริป' : 'Trips', icon: Route, act: props.onOpenTrips },
                { label: th ? 'ค่า OBD2' : 'OBD2', icon: Bluetooth, act: props.onOpenObdDetails },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      props.onClose();
                      item.act();
                    }}
                    className="flex min-h-[60px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-[var(--sd-border)] bg-white/[0.03] p-2 text-xs font-medium text-[var(--sd-ink)] transition hover:border-[var(--sd-border-strong)] hover:bg-white/[0.07]"
                  >
                    <Icon className="h-4 w-4 text-[var(--sd-accent)]" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
