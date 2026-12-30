export const APP_NAME = 'ShiftDrive';
export const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';
export const APP_VERSION_CODE =
  typeof __APP_VERSION_CODE__ !== 'undefined' ? __APP_VERSION_CODE__ : 1;

export const GITHUB_REPO_KEY = 'shiftdrive_github_repo_v1';
export const DEFAULT_GITHUB_REPO = 'Aten2004/ShiftDrive';

export function getSavedGithubRepo(): string {
  if (typeof window === 'undefined') return DEFAULT_GITHUB_REPO;
  try {
    const saved = window.localStorage.getItem(GITHUB_REPO_KEY)?.trim();
    return saved || DEFAULT_GITHUB_REPO;
  } catch {
    return DEFAULT_GITHUB_REPO;
  }
}

export function setSavedGithubRepo(repo: string): void {
  if (typeof window === 'undefined') return;
  try {
    const cleaned = repo
      .trim()
      .replace(/^https?:\/\/github\.com\//i, '')
      .replace(/\.git$/i, '')
      .replace(/\/+$/, '');
    window.localStorage.setItem(GITHUB_REPO_KEY, cleaned);
  } catch {
    // Ignore storage error
  }
}
