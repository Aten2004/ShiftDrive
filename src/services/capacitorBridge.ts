import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import type { Language } from '../types';

export type AndroidAppKey = 'youtube' | 'maps' | 'spotify' | 'ytmusic';

export interface AndroidAppMeta {
  key: AndroidAppKey;
  label: string;
  packageName: string;
  deepLink: string;
}

export const ANDROID_APPS: Record<AndroidAppKey, AndroidAppMeta> = {
  maps: {
    key: 'maps',
    label: 'Google Maps',
    packageName: 'com.google.android.apps.maps',
    deepLink: 'geo:0,0?q=',
  },
  youtube: {
    key: 'youtube',
    label: 'YouTube',
    packageName: 'com.google.android.youtube',
    deepLink: 'vnd.youtube://',
  },
  spotify: {
    key: 'spotify',
    label: 'Spotify',
    packageName: 'com.spotify.music',
    deepLink: 'spotify://',
  },
  ytmusic: {
    key: 'ytmusic',
    label: 'YouTube Music',
    packageName: 'com.google.android.apps.youtube.music',
    deepLink: 'https://music.youtube.com',
  },
};

export type BoxAppIconId =
  | 'maps'
  | 'youtube'
  | 'spotify'
  | 'ytmusic'
  | 'netflix'
  | 'line'
  | 'phone'
  | 'carplay'
  | 'store'
  | 'browser'
  | 'camera'
  | 'settings'
  | 'oem';

export interface BoxAppItem {
  id: string;
  labelTh: string;
  labelEn: string;
  packageName: string;
  icon: BoxAppIconId;
  accentHex: string;
  category: 'nav' | 'media' | 'comm' | 'box';
  iconDataUrl?: string;
}

export interface InstalledAndroidApp {
  packageName: string;
  label: string;
  iconDataUrl?: string;
}

export interface PermissionsStatus {
  location: boolean;
  bluetooth: boolean;
  accessibility: boolean;
  installPackages: boolean;
}

export interface PairedBluetoothDevice {
  name: string;
  address: string;
}

export interface Obd2LiveEvent {
  connected: boolean;
  deviceName?: string;
  coolantC?: number;
  batteryV?: number;
  ecuSpeed?: number;
  hybridSoc?: number;
  evMode?: boolean;
  error?: string;
}

export interface UpdateProgressEvent {
  progress: number; // 0..100
  status: 'downloading' | 'installing' | 'error' | 'done';
  error?: string;
}

export interface ShiftDriveLauncherPlugin {
  getInstalledApps(): Promise<{ apps: InstalledAndroidApp[] }>;
  launchPackage(opts: { packageName: string; uri?: string }): Promise<{ ok: boolean; error?: string }>;
  openSystemSettings(opts: {
    section: 'main' | 'wifi' | 'bluetooth' | 'accessibility' | 'install_unknown';
  }): Promise<{ ok: boolean }>;
  openCarOemHome(): Promise<{ ok: boolean; message?: string }>;
  launchSplitScreen(opts: {
    primaryPackage: string;
    secondaryPackage: string;
  }): Promise<{ ok: boolean; needsAccessibility?: boolean; fallbackFullscreen?: boolean }>;
  getPermissionsStatus(): Promise<PermissionsStatus>;
  requestPermissions(): Promise<PermissionsStatus>;
  getPairedBluetoothDevices(): Promise<{ devices: PairedBluetoothDevice[] }>;
  connectObd2(opts: { address: string; name?: string }): Promise<{ ok: boolean; error?: string }>;
  disconnectObd2(): Promise<{ ok: boolean }>;
  downloadAndInstallApk(opts: {
    url: string;
    fileName: string;
  }): Promise<{ ok: boolean; needsInstallPermission?: boolean; error?: string }>;
  addListener(
    eventName: 'obd2Data',
    listener: (data: Obd2LiveEvent) => void
  ): Promise<PluginListenerHandle>;
  addListener(
    eventName: 'updateProgress',
    listener: (data: UpdateProgressEvent) => void
  ): Promise<PluginListenerHandle>;
}

export const ShiftDriveLauncher = registerPlugin<ShiftDriveLauncherPlugin>('ShiftDriveLauncher');

export interface BridgeActionResult {
  ok: boolean;
  nativeExecuted: boolean;
  title: string;
  description?: string;
  needsAccessibility?: boolean;
}

// Fallback icon mapping for real Android package names (used when iconDataUrl is absent)
export const DEFAULT_BOX_APPS: BoxAppItem[] = [
  {
    id: 'maps',
    labelTh: 'Google Maps',
    labelEn: 'Google Maps',
    packageName: 'com.google.android.apps.maps',
    icon: 'maps',
    accentHex: '#8ad0b4',
    category: 'nav',
  },
  {
    id: 'youtube',
    labelTh: 'YouTube',
    labelEn: 'YouTube',
    packageName: 'com.google.android.youtube',
    icon: 'youtube',
    accentHex: '#e89b9b',
    category: 'media',
  },
  {
    id: 'spotify',
    labelTh: 'Spotify',
    labelEn: 'Spotify',
    packageName: 'com.spotify.music',
    icon: 'spotify',
    accentHex: '#78c996',
    category: 'media',
  },
  {
    id: 'ytmusic',
    labelTh: 'YT Music',
    labelEn: 'YT Music',
    packageName: 'com.google.android.apps.youtube.music',
    icon: 'ytmusic',
    accentHex: '#e58d8d',
    category: 'media',
  },
  {
    id: 'netflix',
    labelTh: 'Netflix',
    labelEn: 'Netflix',
    packageName: 'com.netflix.mediaclient',
    icon: 'netflix',
    accentHex: '#dc7878',
    category: 'media',
  },
  {
    id: 'chrome',
    labelTh: 'Chrome',
    labelEn: 'Chrome',
    packageName: 'com.android.chrome',
    icon: 'browser',
    accentHex: '#9ec2e6',
    category: 'box',
  },
  {
    id: 'store',
    labelTh: 'Play Store',
    labelEn: 'Play Store',
    packageName: 'com.android.vending',
    icon: 'store',
    accentHex: '#8cc4c4',
    category: 'box',
  },
  {
    id: 'settings',
    labelTh: 'ตั้งค่ากล่อง',
    labelEn: 'Box Settings',
    packageName: 'com.android.settings',
    icon: 'settings',
    accentHex: '#c4baa9',
    category: 'box',
  },
];

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

function inferIcon(packageName: string): { icon: BoxAppIconId; accentHex: string; category: BoxAppItem['category'] } {
  const pkg = packageName.toLowerCase();
  if (pkg.includes('maps')) return { icon: 'maps', accentHex: '#8ad0b4', category: 'nav' };
  if (pkg.includes('youtube.music')) return { icon: 'ytmusic', accentHex: '#e58d8d', category: 'media' };
  if (pkg.includes('youtube')) return { icon: 'youtube', accentHex: '#e89b9b', category: 'media' };
  if (pkg.includes('spotify')) return { icon: 'spotify', accentHex: '#78c996', category: 'media' };
  if (pkg.includes('netflix')) return { icon: 'netflix', accentHex: '#dc7878', category: 'media' };
  if (pkg.includes('line')) return { icon: 'line', accentHex: '#7bc98d', category: 'comm' };
  if (pkg.includes('dialer') || pkg.includes('phone')) return { icon: 'phone', accentHex: '#82c8ad', category: 'comm' };
  if (pkg.includes('manstep') || pkg.includes('carlink') || pkg.includes('zlink')) {
    return { icon: 'carplay', accentHex: '#8cbce8', category: 'box' };
  }
  if (pkg.includes('vending')) return { icon: 'store', accentHex: '#8cc4c4', category: 'box' };
  if (pkg.includes('chrome') || pkg.includes('browser')) return { icon: 'browser', accentHex: '#9ec2e6', category: 'box' };
  if (pkg.includes('camera') || pkg.includes('dvr')) return { icon: 'camera', accentHex: '#d9b97b', category: 'box' };
  if (pkg.includes('settings')) return { icon: 'settings', accentHex: '#c4baa9', category: 'box' };
  return { icon: 'oem', accentHex: '#d9b97b', category: 'box' };
}

export async function launchApp(
  appKey: AndroidAppKey,
  lang: Language
): Promise<BridgeActionResult> {
  const app = ANDROID_APPS[appKey];
  if (!isNativeAndroid()) {
    return {
      ok: false,
      nativeExecuted: false,
      title: lang === 'th' ? `เปิด ${app.label} ได้บนแอป Android` : `${app.label} opens in Android APK`,
      description: app.packageName,
    };
  }

  try {
    const res = await ShiftDriveLauncher.launchPackage({
      packageName: app.packageName,
      uri: app.deepLink,
    });
    return {
      ok: res.ok,
      nativeExecuted: true,
      title: res.ok
        ? lang === 'th'
          ? `เปิด ${app.label}`
          : `Opened ${app.label}`
        : lang === 'th'
          ? `ไม่พบแอป ${app.label} ในกล่อง`
          : `${app.label} not installed`,
      description: res.error,
    };
  } catch (err) {
    return {
      ok: false,
      nativeExecuted: false,
      title: lang === 'th' ? `เปิด ${app.label} ไม่สำเร็จ` : `Failed to open ${app.label}`,
      description: err instanceof Error ? err.message : undefined,
    };
  }
}

export interface NavigationTarget {
  name: string;
  query?: string;
  address?: string;
  lat: number;
  lng: number;
}

export async function navigateTo(
  target: NavigationTarget,
  lang: Language
): Promise<BridgeActionResult> {
  const q = target.query?.trim() || `${target.lat},${target.lng}`;
  const intentUri = `google.navigation:q=${encodeURIComponent(q)}&mode=d`;

  if (!isNativeAndroid()) {
    return {
      ok: false,
      nativeExecuted: false,
      title: lang === 'th' ? `นำทางไป ${target.name} (ต้องรันบนกล่องรถ)` : `Navigate: ${target.name}`,
      description: intentUri,
    };
  }

  try {
    const res = await ShiftDriveLauncher.launchPackage({
      packageName: ANDROID_APPS.maps.packageName,
      uri: intentUri,
    });
    return {
      ok: res.ok,
      nativeExecuted: true,
      title: res.ok
        ? lang === 'th'
          ? `นำทางไป ${target.name}`
          : `Navigating to ${target.name}`
        : lang === 'th'
          ? 'เปิด Google Maps ไม่สำเร็จ'
          : 'Could not open Google Maps',
      description: res.error,
    };
  } catch {
    return {
      ok: false,
      nativeExecuted: false,
      title: lang === 'th' ? 'เปิด Google Maps ไม่สำเร็จ' : 'Could not open Google Maps',
    };
  }
}

export async function launchSplitScreen(
  primaryApp: AndroidAppKey = 'maps',
  secondaryApp: AndroidAppKey = 'youtube',
  lang: Language = 'th'
): Promise<BridgeActionResult> {
  const primary = ANDROID_APPS[primaryApp];
  const secondary = ANDROID_APPS[secondaryApp];

  if (!isNativeAndroid()) {
    return {
      ok: false,
      nativeExecuted: false,
      title:
        lang === 'th'
          ? 'แบ่ง 2 จอทำงานบนกล่อง Android 13'
          : 'Split Screen runs on Android 13 AI Box',
    };
  }

  try {
    const res = await ShiftDriveLauncher.launchSplitScreen({
      primaryPackage: primary.packageName,
      secondaryPackage: secondary.packageName,
    });
    if (res.needsAccessibility) {
      return {
        ok: false,
        nativeExecuted: true,
        needsAccessibility: true,
        title:
          lang === 'th'
            ? 'กรุณาเปิดสิทธิ์แบ่งจอ (Accessibility) 1 ครั้งในตั้งค่า'
            : 'Please enable Accessibility once in Settings',
      };
    }
    return {
      ok: res.ok,
      nativeExecuted: true,
      title: res.ok
        ? lang === 'th'
          ? `เปิด 2 จอ: ${primary.label} + ${secondary.label}`
          : `Split Screen: ${primary.label} + ${secondary.label}`
        : lang === 'th'
          ? 'แอปนี้ไม่รองรับแบ่ง 2 จอ เปิดเต็มจอแทน'
          : 'Split Screen unsupported, opened fullscreen',
    };
  } catch {
    return {
      ok: false,
      nativeExecuted: false,
      title: lang === 'th' ? 'เปิดแบ่ง 2 จอไม่สำเร็จ' : 'Split Screen failed',
    };
  }
}

export async function openBoxSettings(
  section: 'main' | 'wifi' | 'bluetooth' | 'accessibility' | 'install_unknown',
  lang: Language
): Promise<BridgeActionResult> {
  if (!isNativeAndroid()) {
    return {
      ok: false,
      nativeExecuted: false,
      title: lang === 'th' ? 'เปิดตั้งค่ากล่องได้บนแอป Android' : 'Box Settings opens in Android APK',
    };
  }
  try {
    const res = await ShiftDriveLauncher.openSystemSettings({ section });
    return {
      ok: res.ok,
      nativeExecuted: true,
      title: lang === 'th' ? 'เปิดหน้าตั้งค่ากล่อง' : 'Opened Box Settings',
    };
  } catch {
    return {
      ok: false,
      nativeExecuted: false,
      title: lang === 'th' ? 'เปิดหน้าตั้งค่าไม่สำเร็จ' : 'Failed to open Settings',
    };
  }
}

export async function openCarOemHome(lang: Language): Promise<BridgeActionResult> {
  if (!isNativeAndroid()) {
    return {
      ok: false,
      nativeExecuted: false,
      title: lang === 'th' ? 'กลับหน้าจอรถเดิมได้บนกล่องรถจริง' : 'Car Home opens on AI Box',
    };
  }
  try {
    const res = await ShiftDriveLauncher.openCarOemHome();
    return {
      ok: res.ok,
      nativeExecuted: true,
      title: res.ok
        ? lang === 'th'
          ? 'กลับหน้าจอรถเดิม'
          : 'Returned to Car Home'
        : lang === 'th'
          ? 'ไม่พบแอปหน้าจอรถเดิม'
          : 'Car Home app not found',
      description: res.message,
    };
  } catch {
    return {
      ok: false,
      nativeExecuted: false,
      title: lang === 'th' ? 'เปิดหน้าจอรถเดิมไม่สำเร็จ' : 'Failed to open Car Home',
    };
  }
}

export async function getInstalledBoxApps(): Promise<BoxAppItem[]> {
  if (!isNativeAndroid()) return DEFAULT_BOX_APPS;

  try {
    const res = await ShiftDriveLauncher.getInstalledApps();
    if (Array.isArray(res?.apps) && res.apps.length > 0) {
      return res.apps.map((app) => {
        const meta = inferIcon(app.packageName);
        return {
          id: app.packageName,
          labelTh: app.label,
          labelEn: app.label,
          packageName: app.packageName,
          icon: meta.icon,
          accentHex: meta.accentHex,
          category: meta.category,
          iconDataUrl: app.iconDataUrl,
        };
      });
    }
  } catch {
    // Fallback to defaults if PackageManager call fails
  }
  return DEFAULT_BOX_APPS;
}

export async function launchBoxApp(
  app: BoxAppItem,
  lang: Language
): Promise<BridgeActionResult> {
  const label = lang === 'th' ? app.labelTh : app.labelEn;
  if (!isNativeAndroid()) {
    return {
      ok: false,
      nativeExecuted: false,
      title: lang === 'th' ? `เปิด ${label} ได้บนแอป Android` : `${label} opens in Android APK`,
      description: app.packageName,
    };
  }

  try {
    const res = await ShiftDriveLauncher.launchPackage({ packageName: app.packageName });
    return {
      ok: res.ok,
      nativeExecuted: true,
      title: res.ok
        ? lang === 'th'
          ? `เปิด ${label}`
          : `Opened ${label}`
        : lang === 'th'
          ? `เปิด ${label} ไม่สำเร็จ`
          : `Failed to open ${label}`,
      description: res.error,
    };
  } catch (err) {
    return {
      ok: false,
      nativeExecuted: false,
      title: lang === 'th' ? `เปิด ${label} ไม่สำเร็จ` : `Failed to open ${label}`,
      description: err instanceof Error ? err.message : undefined,
    };
  }
}

export async function getPermissionsStatus(): Promise<PermissionsStatus> {
  if (!isNativeAndroid()) {
    return {
      location: false,
      bluetooth: false,
      accessibility: false,
      installPackages: false,
    };
  }
  try {
    return await ShiftDriveLauncher.getPermissionsStatus();
  } catch {
    return {
      location: false,
      bluetooth: false,
      accessibility: false,
      installPackages: false,
    };
  }
}

export async function requestBoxPermissions(): Promise<PermissionsStatus> {
  if (!isNativeAndroid()) return getPermissionsStatus();
  try {
    return await ShiftDriveLauncher.requestPermissions();
  } catch {
    return getPermissionsStatus();
  }
}

export async function getPairedBluetoothDevices(): Promise<PairedBluetoothDevice[]> {
  if (!isNativeAndroid()) return [];
  try {
    const res = await ShiftDriveLauncher.getPairedBluetoothDevices();
    return Array.isArray(res?.devices) ? res.devices : [];
  } catch {
    return [];
  }
}
