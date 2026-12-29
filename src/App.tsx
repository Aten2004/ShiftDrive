import { useCallback, useEffect, useState } from 'react';
import {
  Bluetooth,
  Car,
  Columns2,
  Droplets,
  Globe,
  MapPin,
  Navigation,
  Play,
  Route,
  Satellite,
  Settings,
  Wifi,
  Wind,
} from 'lucide-react';
import { AppSettingsModal } from './components/AppSettingsModal';
import { BottomAppDock } from './components/BottomAppDock';
import { MileageLogModal } from './components/MileageLogModal';
import { Obd2Modal } from './components/Obd2Modal';
import { QuickPlaceModal } from './components/QuickPlaceModal';
import { ThemeBackdrop } from './components/ThemeBackdrop';
import { ToastContainer } from './components/ToastContainer';
import { APP_VERSION } from './config/appMeta';
import { useClock } from './hooks/useClock';
import { useMileageLog } from './hooks/useMileageLog';
import { useObd2 } from './hooks/useObd2';
import { useQuickPlaces } from './hooks/useQuickPlaces';
import { useTelemetry } from './hooks/useTelemetry';
import { useToast } from './hooks/useToast';
import { useWeather } from './hooks/useWeather';
import { TRANSLATIONS, getCardinalDirection } from './i18n/translations';
import {
  DEFAULT_BOX_APPS,
  getInstalledBoxApps,
  launchApp,
  launchBoxApp,
  launchSplitScreen,
  navigateTo,
  openBoxSettings,
  openCarOemHome,
  type BoxAppItem,
} from './services/capacitorBridge';
import type {
  CarColorId,
  CompanionAppId,
  DriverSide,
  Language,
  SavedPlace,
  ThemeId,
} from './types';

const THEME_KEY = 'shiftdrive_luxury_theme_v1';
const LANG_KEY = 'shiftdrive_lang_v1';
const SHOW_CAR_KEY = 'shiftdrive_show_car_v1';
const CAR_COLOR_KEY = 'shiftdrive_car_color_v1';

function loadTheme(): ThemeId {
  if (typeof window === 'undefined') return 'city';
  const saved = window.localStorage.getItem(THEME_KEY);
  return saved === 'sky' || saved === 'city' || saved === 'mint' ? saved : 'city';
}

function loadLang(): Language {
  if (typeof window === 'undefined') return 'th';
  const saved = window.localStorage.getItem(LANG_KEY);
  return saved === 'en' || saved === 'th' ? saved : 'th';
}

function loadShowCar(): boolean {
  if (typeof window === 'undefined') return true;
  const saved = window.localStorage.getItem(SHOW_CAR_KEY);
  return saved === 'false' ? false : true;
}

function loadCarColor(): CarColorId {
  if (typeof window === 'undefined') return 'white';
  const saved = window.localStorage.getItem(CAR_COLOR_KEY);
  return saved === 'white' ||
    saved === 'grey' ||
    saved === 'black' ||
    saved === 'red' ||
    saved === 'blue'
    ? saved
    : 'white';
}

export function App() {
  const [theme, setTheme] = useState<ThemeId>(loadTheme);
  const [lang, setLang] = useState<Language>(loadLang);
  const [driverSide, setDriverSide] = useState<DriverSide>('right');
  const [showCar, setShowCar] = useState<boolean>(loadShowCar);
  const [carColor, setCarColor] = useState<CarColorId>(loadCarColor);

  const [appSettingsOpen, setAppSettingsOpen] = useState(false);
  const [mileageOpen, setMileageOpen] = useState(false);
  const [obdOpen, setObdOpen] = useState(false);
  const [placesOpen, setPlacesOpen] = useState(false);
  const [boxApps, setBoxApps] = useState<BoxAppItem[]>(DEFAULT_BOX_APPS);

  const th = lang === 'th';
  const t = TRANSLATIONS[lang];
  const { timeStr, dateStr } = useClock(lang);
  const { toasts, addToast, dismissToast } = useToast();
  const { weather } = useWeather();
  const { places, updatePlace, resetPlaces } = useQuickPlaces();
  const {
    trips,
    totals,
    webhookUrl,
    setWebhookUrl,
    testWebhook,
    addTrip,
    deleteTrip,
    clearTrips,
    exportCsv,
  } = useMileageLog();

  const {
    speedKmh,
    headingDeg,
    gpsStatus,
    currentDestination,
    tripDistanceKm,
    tripDurationSec,
    setRouteDestination,
  } = useTelemetry({
    lang,
    onTripComplete: (record) => addTrip(record),
  });

  const obd = useObd2(speedKmh);

  useEffect(() => {
    let active = true;
    void getInstalledBoxApps().then((apps) => {
      if (active) setBoxApps(apps);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SHOW_CAR_KEY, String(showCar));
    } catch {
      // Ignore
    }
  }, [showCar]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CAR_COLOR_KEY, carColor);
    } catch {
      // Ignore
    }
  }, [carColor]);

  const setObdMode = useCallback(
    (on: boolean) => {
      obd.setEnabled(on);
      if (on && !obd.telemetry.connected) {
        setObdOpen(true);
      }
      addToast({
        variant: on ? 'info' : 'info',
        title: on
          ? th
            ? 'เปิดโหมด OBD2 — เลือกอุปกรณ์บลูทูธที่จับคู่ไว้'
            : 'OBD2 enabled — select your paired adapter'
          : th
            ? 'เปลี่ยนเป็นโหมดใช้กล่องปกติ (GPS)'
            : 'Switched to Standard Box (GPS)',
      });
    },
    [addToast, obd, th]
  );

  const handleOpenMaps = useCallback(async () => {
    const res = await launchApp('maps', lang);
    if (!res.ok) addToast({ variant: 'info', title: res.title, description: res.description });
  }, [addToast, lang]);

  const handleOpenYouTube = useCallback(async () => {
    const res = await launchApp('youtube', lang);
    if (!res.ok) addToast({ variant: 'info', title: res.title, description: res.description });
  }, [addToast, lang]);

  const handleOpenSplit = useCallback(
    async (companion: CompanionAppId = 'youtube') => {
      const nextCompanion: CompanionAppId = companion === 'none' ? 'youtube' : companion;
      const res = await launchSplitScreen('maps', nextCompanion, lang);
      if (res.needsAccessibility) {
        addToast({ variant: 'warning', title: res.title });
        void openBoxSettings('accessibility', lang);
        return;
      }
      if (!res.ok) addToast({ variant: 'info', title: res.title });
    },
    [addToast, lang]
  );

  const handleOpenBoxSettings = useCallback(async () => {
    const res = await openBoxSettings('wifi', lang);
    if (!res.ok) addToast({ variant: 'info', title: res.title });
  }, [addToast, lang]);

  const handleOpenCarHome = useCallback(async () => {
    const res = await openCarOemHome(lang);
    if (!res.ok) addToast({ variant: 'info', title: res.title, description: res.description });
  }, [addToast, lang]);

  const handleSelectPlace = useCallback(
    async (place: SavedPlace) => {
      const label = th ? place.labelTh : place.labelEn;
      setRouteDestination(label);
      if (place.autoSplit && place.companionApp !== 'none') {
        const res = await launchSplitScreen('maps', place.companionApp, lang);
        if (res.needsAccessibility) {
          addToast({ variant: 'warning', title: res.title });
          void openBoxSettings('accessibility', lang);
          return;
        }
        if (!res.ok) addToast({ variant: 'info', title: res.title });
        return;
      }
      const navRes = await navigateTo(
        { name: label, query: place.query, address: place.address, lat: place.lat, lng: place.lng },
        lang
      );
      if (!navRes.ok) addToast({ variant: 'info', title: navRes.title });
    },
    [addToast, lang, setRouteDestination, th]
  );

  const handleLaunchBoxApp = useCallback(
    async (app: BoxAppItem) => {
      if (app.packageName === 'com.google.android.apps.maps') {
        await handleOpenMaps();
        return;
      }
      if (app.packageName === 'com.google.android.youtube') {
        await handleOpenYouTube();
        return;
      }
      if (app.packageName === 'com.android.settings') {
        const res = await openBoxSettings('main', lang);
        if (!res.ok) addToast({ variant: 'info', title: res.title });
        return;
      }
      const res = await launchBoxApp(app, lang);
      if (!res.ok) {
        addToast({ variant: 'info', title: res.title, description: res.description });
      }
    },
    [addToast, handleOpenMaps, handleOpenYouTube, lang]
  );

  const showObd = obd.telemetry.connected;
  const isLhd = driverSide === 'left';
  const driveMins = Math.floor(tripDurationSec / 60);
  const speedPct = Math.min(100, (speedKmh / 160) * 100);
  const airLabel =
    weather.pm25 <= 0
      ? th ? 'อากาศปกติ' : 'Normal'
      : weather.pm25 <= 25
        ? th ? 'อากาศดี' : 'Good air'
        : weather.pm25 <= 50
          ? th ? 'ปานกลาง' : 'Moderate'
          : th ? 'ฝุ่นสูง' : 'High PM2.5';

  const gpsLabel =
    gpsStatus === 'ready'
      ? th ? 'GPS พร้อม' : 'GPS Ready'
      : gpsStatus === 'denied'
        ? th ? 'GPS ปิดอยู่' : 'GPS Off'
        : th ? 'รอสัญญาณ GPS' : 'Searching GPS';

  const tempStatus =
    obd.telemetry.coolantC > 98 ? (th ? 'สูง' : 'Hot') : th ? 'ปกติ' : 'Normal';

  return (
    <div className="relative h-screen w-full overflow-hidden text-[var(--sd-ink)] select-none">
      {/* Lightweight static backdrop + optional Yaris Cross silhouette */}
      <ThemeBackdrop
        theme={theme}
        weatherCondition={weather.condition}
        showCar={showCar}
        carColor={carColor}
      />

      <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-5 py-3.5 sm:px-8 sm:py-4">
        {/* QUIET TOP BAR */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <div className="flex items-center gap-2.5">
              <img src="/logo.svg" alt="ShiftDrive" className="h-7 w-7 rounded-lg" />
              <span className="sd-display text-sm font-semibold tracking-wide text-[var(--sd-ink)]">
                ShiftDrive
              </span>
            </div>
            <span className="hidden h-3.5 w-px bg-white/15 sm:inline-block" />
            <div className="flex items-center gap-3 text-sm text-[var(--sd-muted)]">
              <span className="sd-tabular font-medium text-[var(--sd-ink)]">
                {weather.tempC}°C
              </span>
              <span className="flex items-center gap-1">
                <Droplets className="h-3.5 w-3.5 text-[var(--sd-accent)]" />
                <span className="sd-tabular">{weather.rainChance}%</span>
              </span>
              <span className="flex items-center gap-1">
                <Wind className="h-3.5 w-3.5 text-[var(--sd-muted)]" />
                <span>{airLabel}</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Simple plain-language 2-Mode Toggle */}
            <div
              className="flex items-center rounded-full border border-[var(--sd-border)] bg-black/35 p-1"
              role="group"
              aria-label={th ? 'โหมดข้อมูลรถ' : 'Vehicle mode'}
            >
              <button
                type="button"
                onClick={() => setObdMode(false)}
                className={`flex min-h-[32px] items-center gap-1.5 rounded-full px-3 text-xs font-medium transition ${
                  !obd.telemetry.enabled
                    ? 'bg-[var(--sd-accent)] text-[var(--sd-accent-ink)]'
                    : 'text-[var(--sd-muted)] hover:text-[var(--sd-ink)]'
                }`}
              >
                <Satellite className="h-3.5 w-3.5" />
                <span>{th ? 'ใช้กล่องปกติ' : 'Standard'}</span>
              </button>
              <button
                type="button"
                onClick={() => setObdMode(true)}
                className={`flex min-h-[32px] items-center gap-1.5 rounded-full px-3 text-xs font-medium transition ${
                  obd.telemetry.enabled
                    ? 'bg-[var(--sd-accent)] text-[var(--sd-accent-ink)]'
                    : 'text-[var(--sd-muted)] hover:text-[var(--sd-ink)]'
                }`}
              >
                <Bluetooth className="h-3.5 w-3.5" />
                <span>{th ? 'แบบต่อ OBD2' : 'With OBD2'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'th' ? 'en' : 'th'))}
              className="flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--sd-border)] bg-black/30 px-3 text-xs font-medium text-[var(--sd-muted)] transition hover:border-[var(--sd-border-strong)] hover:text-[var(--sd-ink)]"
              aria-label={th ? 'เปลี่ยนภาษา' : 'Switch language'}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{th ? 'ไทย' : 'EN'}</span>
            </button>
          </div>
        </header>

        {/* SPACIOUS 2-ZONE STAGE (responsive for 1024x600 / 1280x720 / wide) */}
        <main className="grid min-h-0 flex-1 grid-cols-1 items-center gap-5 py-2 lg:grid-cols-12 lg:gap-10">
          {/* LEFT ZONE (5 cols): Real Clock, Real GPS Speed & Trip */}
          <section
            className={`flex flex-col justify-center gap-4 ${
              isLhd ? 'lg:order-2 lg:col-span-5' : 'lg:order-1 lg:col-span-5'
            }`}
          >
            <div>
              <div
                className="sd-display sd-tabular font-light leading-none tracking-[-0.03em] text-[var(--sd-ink)]"
                style={{ fontSize: 'clamp(48px, 6.2vw, 72px)' }}
              >
                {timeStr}
              </div>
              <p className="mt-1.5 text-sm font-normal text-[var(--sd-muted)] sm:text-base">
                {dateStr}
              </p>
            </div>

            <div className="h-px w-full bg-[var(--sd-border)]" />

            <div>
              <div className="flex items-baseline gap-3">
                <span
                  className="sd-display sd-tabular font-light leading-none tracking-[-0.03em] text-[var(--sd-accent)]"
                  style={{ fontSize: 'clamp(54px, 6.8vw, 78px)' }}
                >
                  {speedKmh}
                </span>
                <div className="flex flex-col gap-0.5 pb-1">
                  <span className="text-sm font-medium text-[var(--sd-muted)]">
                    {th ? 'กม./ชม.' : 'km/h'}
                  </span>
                  <span className="text-xs text-[var(--sd-dim)]">
                    {gpsStatus === 'ready'
                      ? `${th ? 'ทิศ' : 'Heading'} ${getCardinalDirection(headingDeg, lang)}`
                      : gpsLabel}
                  </span>
                </div>
              </div>

              <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${speedPct}%`,
                    backgroundColor: speedKmh >= 120 ? '#e5877b' : 'var(--sd-accent)',
                  }}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-6 text-sm">
                <span className="text-[var(--sd-muted)]">
                  {th ? 'ระยะทาง ' : 'Trip '}
                  <strong className="sd-tabular font-semibold text-[var(--sd-ink)]">
                    {tripDistanceKm.toFixed(1)} {th ? 'กม.' : 'km'}
                  </strong>
                </span>
                <span className="text-[var(--sd-muted)]">
                  {th ? 'เวลาขับ ' : 'Time '}
                  <strong className="sd-tabular font-semibold text-[var(--sd-ink)]">
                    {driveMins} {th ? 'นาที' : 'min'}
                  </strong>
                </span>
              </div>

              {showObd && (
                <button
                  type="button"
                  onClick={() => setObdOpen(true)}
                  className="flex w-full items-center justify-between gap-4 border-t border-[var(--sd-border)] pt-3 text-left transition hover:opacity-90"
                >
                  <div>
                    <span className="block text-[11px] text-[var(--sd-dim)]">
                      {th ? 'ความร้อนเครื่อง' : 'Engine Temp'}
                    </span>
                    <span className="sd-tabular text-base font-semibold text-[var(--sd-ink)]">
                      {obd.telemetry.coolantC > -100 ? `${obd.telemetry.coolantC}°C` : '--'}{' '}
                      <span className="text-xs font-normal text-[var(--sd-muted)]">
                        {obd.telemetry.coolantC > -100 ? tempStatus : ''}
                      </span>
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[var(--sd-dim)]">
                      {th ? 'แบตเตอรี่รถ' : 'Battery'}
                    </span>
                    <span className="sd-tabular text-base font-semibold text-[var(--sd-ink)]">
                      {Number.isFinite(obd.telemetry.batteryV)
                        ? `${obd.telemetry.batteryV.toFixed(1)}V`
                        : '--'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[11px] text-[var(--sd-dim)]">
                      {obd.telemetry.evMode
                        ? th ? 'โหมดไฟฟ้า EV' : 'EV Mode'
                        : th ? 'ระบบไฮบริด' : 'Hybrid'}
                    </span>
                    <span className="sd-tabular text-base font-semibold text-[var(--sd-accent)]">
                      {obd.telemetry.hybridSoc >= 0 ? `${obd.telemetry.hybridSoc}%` : '--'}
                    </span>
                  </div>
                </button>
              )}
            </div>
          </section>

          {/* RIGHT ZONE (7 cols): Big Effortless Native Launchers */}
          <section
            className={`flex flex-col gap-3 ${
              isLhd ? 'lg:order-1 lg:col-span-7' : 'lg:order-2 lg:col-span-7'
            }`}
          >
            {/* Row 1: Two oversized hero buttons — Google Maps & YouTube (direct native launch) */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => void handleOpenMaps()}
                className="flex min-h-[132px] flex-col justify-between rounded-3xl border p-5 text-left transition duration-150 hover:brightness-105 active:scale-[0.985]"
                style={{
                  backgroundColor: 'var(--sd-nav-tint)',
                  borderColor: 'var(--sd-nav-border)',
                  boxShadow: 'var(--sd-shadow)',
                }}
              >
                <div className="flex w-full items-start justify-between">
                  <Navigation
                    className="h-7 w-7"
                    style={{ color: 'var(--sd-nav-accent)' }}
                    strokeWidth={1.8}
                  />
                  <span className="text-xs font-medium text-[var(--sd-muted)]">Google Maps</span>
                </div>
                <div>
                  <p className="text-2xl font-semibold tracking-tight text-[var(--sd-ink)]">
                    {th ? 'นำทาง' : 'Maps'}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[var(--sd-muted)]">
                    {currentDestination || (th ? 'เปิดแผนที่นำทาง' : 'Open navigation')}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => void handleOpenYouTube()}
                className="flex min-h-[132px] flex-col justify-between rounded-3xl border p-5 text-left transition duration-150 hover:brightness-105 active:scale-[0.985]"
                style={{
                  backgroundColor: 'var(--sd-media-tint)',
                  borderColor: 'var(--sd-media-border)',
                  boxShadow: 'var(--sd-shadow)',
                }}
              >
                <div className="flex w-full items-start justify-between">
                  <Play
                    className="h-7 w-7"
                    style={{ color: 'var(--sd-media-accent)' }}
                    strokeWidth={1.8}
                  />
                  <span className="text-xs font-medium text-[var(--sd-muted)]">
                    {th ? 'เปิดแอป' : 'Launch'}
                  </span>
                </div>
                <div>
                  <p className="text-2xl font-semibold tracking-tight text-[var(--sd-ink)]">
                    YouTube
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[var(--sd-muted)]">
                    {th ? 'เปิด YouTube บนกล่องรถ' : 'Open YouTube app'}
                  </p>
                </div>
              </button>
            </div>

            {/* Row 2: All 4 One-Tap Everyday Destinations */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {places.map((place) => (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => void handleSelectPlace(place)}
                  className="sd-panel flex min-h-[66px] items-center gap-2 rounded-2xl px-3.5 text-left active:scale-[0.98]"
                >
                  <MapPin className="h-4.5 w-4.5 shrink-0 text-[var(--sd-accent)]" strokeWidth={1.8} />
                  <p className="truncate text-sm font-medium text-[var(--sd-ink)]">
                    {th ? place.labelTh : place.labelEn}
                  </p>
                </button>
              ))}
            </div>

            {/* Row 3: 4 Driver-Reach Controls including prominent Car Home Escape */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => void handleOpenSplit('youtube')}
                className="sd-panel flex min-h-[74px] flex-col items-start justify-between rounded-2xl p-3.5 text-left active:scale-[0.98]"
              >
                <Columns2 className="h-5 w-5 text-[var(--sd-accent)]" strokeWidth={1.8} />
                <span className="text-sm font-medium text-[var(--sd-ink)]">
                  {th ? 'เปิด 2 จอ' : 'Split Screen'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => void handleOpenBoxSettings()}
                className="sd-panel flex min-h-[74px] flex-col items-start justify-between rounded-2xl p-3.5 text-left active:scale-[0.98]"
              >
                <Wifi className="h-5 w-5 text-[var(--sd-accent)]" strokeWidth={1.8} />
                <span className="text-sm font-medium text-[var(--sd-ink)]">
                  {th ? 'Wi-Fi / กล่อง' : 'Box Wi-Fi'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setAppSettingsOpen(true)}
                className="sd-panel flex min-h-[74px] flex-col items-start justify-between rounded-2xl p-3.5 text-left active:scale-[0.98]"
              >
                <Settings className="h-5 w-5 text-[var(--sd-accent)]" strokeWidth={1.8} />
                <span className="text-sm font-medium text-[var(--sd-ink)]">
                  {th ? 'ตั้งค่าหน้าจอ' : 'Settings'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => void handleOpenCarHome()}
                className="flex min-h-[74px] flex-col items-start justify-between rounded-2xl border border-[var(--sd-border-strong)] bg-[var(--sd-accent-soft)] p-3.5 text-left transition hover:brightness-110 active:scale-[0.98]"
                style={{ boxShadow: 'var(--sd-shadow)' }}
              >
                <Car className="h-5 w-5 text-[var(--sd-accent)]" strokeWidth={2} />
                <span className="text-sm font-semibold text-[var(--sd-ink)]">
                  {th ? 'หน้าจอรถเดิม' : 'Car Home'}
                </span>
              </button>
            </div>
          </section>
        </main>

        {/* QUIET BOTTOM AREA: GPS + Version + Quick Places Edit + Trip History + All Apps Dock */}
        <footer className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-3 text-[var(--sd-muted)]">
              <span className="flex items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    gpsStatus === 'ready'
                      ? 'bg-emerald-400'
                      : gpsStatus === 'denied'
                        ? 'bg-rose-400'
                        : 'bg-[var(--sd-accent)]'
                  }`}
                />
                <span>{gpsLabel}</span>
              </span>

              <span className="sd-mono text-[11px] text-[var(--sd-dim)]">v{APP_VERSION}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlacesOpen(true)}
                className="flex min-h-[32px] items-center gap-1.5 rounded-full border border-[var(--sd-border)] bg-white/[0.03] px-3 font-medium text-[var(--sd-muted)] transition hover:border-[var(--sd-border-strong)] hover:text-[var(--sd-ink)]"
              >
                <MapPin className="h-3.5 w-3.5 text-[var(--sd-accent)]" />
                <span>{th ? 'แก้ไขที่ประจำ' : 'Edit Places'}</span>
              </button>

              <button
                type="button"
                onClick={() => setMileageOpen(true)}
                className="flex min-h-[32px] items-center gap-1.5 rounded-full border border-[var(--sd-border)] bg-white/[0.03] px-3.5 font-medium text-[var(--sd-ink)] transition hover:border-[var(--sd-border-strong)]"
              >
                <Route className="h-3.5 w-3.5 text-[var(--sd-accent)]" />
                <span>{th ? 'ประวัติทริป' : 'Trip History'}</span>
              </button>
            </div>
          </div>

          <BottomAppDock
            lang={lang}
            apps={boxApps}
            onLaunchApp={(app) => void handleLaunchBoxApp(app)}
          />
        </footer>
      </div>

      {/* Settings & Utility Modals */}
      <AppSettingsModal
        open={appSettingsOpen}
        lang={lang}
        theme={theme}
        driverSide={driverSide}
        obdMode={obd.telemetry.enabled}
        showCar={showCar}
        carColor={carColor}
        onClose={() => setAppSettingsOpen(false)}
        onThemeChange={setTheme}
        onDriverSideChange={setDriverSide}
        onObdModeChange={setObdMode}
        onShowCarChange={setShowCar}
        onCarColorChange={setCarColor}
        onToggleLang={() => setLang((prev) => (prev === 'th' ? 'en' : 'th'))}
        onOpenQuickPlace={() => setPlacesOpen(true)}
        onOpenTrips={() => setMileageOpen(true)}
        onOpenObdDetails={() => setObdOpen(true)}
        onNotify={(title, variant = 'info') => addToast({ variant, title })}
      />

      {/* Trip History Modal (kept untouched as requested) */}
      <MileageLogModal
        open={mileageOpen}
        lang={lang}
        trips={trips}
        webhookUrl={webhookUrl}
        totals={totals}
        onClose={() => setMileageOpen(false)}
        onExportCsv={() => {
          const count = exportCsv(lang);
          addToast({
            variant: 'success',
            title: t.toasts.csvExportedTitle,
            description: t.toasts.csvExportedDesc(count),
          });
        }}
        onSaveWebhook={(url) => {
          setWebhookUrl(url);
          addToast({ variant: 'success', title: t.toasts.webhookSaved });
        }}
        onTestWebhook={(url) => {
          void testWebhook(url).then((res) =>
            addToast({
              variant: res.ok ? 'success' : 'warning',
              title: res.ok
                ? t.toasts.webhookSynced
                : th
                  ? 'ส่งทดสอบไม่สำเร็จ กรุณาตรวจ URL และอินเทอร์เน็ต'
                  : 'Webhook test failed — check URL & internet',
            })
          );
        }}
        onDeleteTrip={deleteTrip}
        onClearAll={clearTrips}
      />

      <QuickPlaceModal
        open={placesOpen}
        lang={lang}
        places={places}
        initialIndex={0}
        onClose={() => setPlacesOpen(false)}
        onSave={(idx, patch) => {
          updatePlace(idx, patch);
          addToast({
            variant: 'success',
            title: t.toasts.placeSaved((th ? patch.labelTh : patch.labelEn) ?? ''),
          });
        }}
        onResetAll={resetPlaces}
      />

      <Obd2Modal
        open={obdOpen}
        lang={lang}
        telemetry={obd.telemetry}
        deviceAddress={obd.deviceAddress}
        pairedDevices={obd.pairedDevices}
        error={obd.error}
        onClose={() => setObdOpen(false)}
        onToggleEnabled={setObdMode}
        onSelectDevice={(dev) => void obd.selectDevice(dev)}
        onRefreshDevices={() => void obd.refreshDevices()}
        onOpenBluetoothSettings={() => void openBoxSettings('bluetooth', lang)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
