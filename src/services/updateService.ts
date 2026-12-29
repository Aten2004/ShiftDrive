import { APP_VERSION } from '../config/appMeta';
import { ShiftDriveLauncher, isNativeAndroid } from './capacitorBridge';

export interface GitHubReleaseAsset {
  name?: string;
  browser_download_url?: string;
}

export interface GitHubReleaseResponse {
  tag_name?: string;
  name?: string;
  body?: string;
  published_at?: string;
  assets?: GitHubReleaseAsset[];
}

export interface UpdateCheckResult {
  hasUpdate: boolean;
  currentVersion: string;
  latestVersion: string;
  releaseNotes: string;
  apkUrl: string | null;
  apkName: string | null;
  publishedAt: string | null;
  error?: string;
}

/**
 * Returns > 0 if a > b, < 0 if a < b, 0 if equal.
 */
export function compareSemver(a: string, b: string): number {
  const clean = (v: string) =>
    v
      .trim()
      .replace(/^v/i, '')
      .split('-')[0]
      .split('.')
      .map((n) => Number.parseInt(n, 10) || 0);

  const pa = clean(a);
  const pb = clean(b);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i += 1) {
    const va = pa[i] ?? 0;
    const vb = pb[i] ?? 0;
    if (va !== vb) return va - vb;
  }
  return 0;
}

export async function checkForGitHubUpdate(repoInput: string): Promise<UpdateCheckResult> {
  const repo = repoInput
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/\/+$/, '');

  if (!repo || !repo.includes('/')) {
    return {
      hasUpdate: false,
      currentVersion: APP_VERSION,
      latestVersion: APP_VERSION,
      releaseNotes: '',
      apkUrl: null,
      apkName: null,
      publishedAt: null,
      error: 'INVALID_REPO',
    };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 10_000);

  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
      signal: controller.signal,
      headers: {
        Accept: 'application/vnd.github+json',
      },
    });

    if (!res.ok) {
      return {
        hasUpdate: false,
        currentVersion: APP_VERSION,
        latestVersion: APP_VERSION,
        releaseNotes: '',
        apkUrl: null,
        apkName: null,
        publishedAt: null,
        error: `HTTP_${res.status}`,
      };
    }

    const json = (await res.json()) as GitHubReleaseResponse;
    const latestTag = (json.tag_name ?? json.name ?? APP_VERSION).replace(/^v/i, '');
    const apkAsset = (json.assets ?? []).find((a) =>
      (a.name ?? '').toLowerCase().endsWith('.apk')
    );

    const hasUpdate = compareSemver(latestTag, APP_VERSION) > 0 && Boolean(apkAsset?.browser_download_url);

    return {
      hasUpdate,
      currentVersion: APP_VERSION,
      latestVersion: latestTag,
      releaseNotes: (json.body ?? '').trim(),
      apkUrl: apkAsset?.browser_download_url ?? null,
      apkName: apkAsset?.name ?? `ShiftDrive-v${latestTag}.apk`,
      publishedAt: json.published_at ?? null,
    };
  } catch (err) {
    return {
      hasUpdate: false,
      currentVersion: APP_VERSION,
      latestVersion: APP_VERSION,
      releaseNotes: '',
      apkUrl: null,
      apkName: null,
      publishedAt: null,
      error: err instanceof Error ? err.message : 'NETWORK_ERROR',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function downloadAndInstallUpdate(
  apkUrl: string,
  apkName: string
): Promise<{ ok: boolean; needsInstallPermission?: boolean; error?: string }> {
  if (!isNativeAndroid()) {
    window.open(apkUrl, '_blank', 'noopener,noreferrer');
    return { ok: true };
  }
  return ShiftDriveLauncher.downloadAndInstallApk({
    url: apkUrl,
    fileName: apkName || 'ShiftDrive-update.apk',
  });
}
