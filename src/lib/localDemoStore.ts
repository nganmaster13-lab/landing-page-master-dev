import { defaultSiteData } from '../data/defaultSiteData';
import type { SiteData } from '../types';

const DEMO_ENABLED_KEY = 'masterdev_admin_local_demo_enabled';
const DEMO_DATA_KEY = 'masterdev_admin_local_demo_data';

export function isLocalDemoSupported(): boolean {
  return Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV);
}

export function isLocalDemoEnabled(): boolean {
  if (!isLocalDemoSupported() || typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(DEMO_ENABLED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setLocalDemoEnabled(enabled: boolean): void {
  if (!isLocalDemoSupported() || typeof window === 'undefined') return;
  try {
    if (enabled) {
      window.localStorage.setItem(DEMO_ENABLED_KEY, 'true');
      if (!window.localStorage.getItem(DEMO_DATA_KEY)) {
        saveLocalDemoSiteData(defaultSiteData);
      }
    } else {
      window.localStorage.removeItem(DEMO_ENABLED_KEY);
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function loadLocalDemoSiteData(): SiteData {
  if (!isLocalDemoSupported() || typeof window === 'undefined') {
    return structuredClone(defaultSiteData);
  }
  try {
    const raw = window.localStorage.getItem(DEMO_DATA_KEY);
    if (!raw) return structuredClone(defaultSiteData);
    const parsed = JSON.parse(raw) as Partial<SiteData>;
    return {
      settings: parsed.settings ?? structuredClone(defaultSiteData.settings),
      apps: Array.isArray(parsed.apps) ? parsed.apps : structuredClone(defaultSiteData.apps),
      appLegalGroups: Array.isArray(parsed.appLegalGroups)
        ? parsed.appLegalGroups
        : structuredClone(defaultSiteData.appLegalGroups),
      studioLegalPages: Array.isArray(parsed.studioLegalPages)
        ? parsed.studioLegalPages
        : structuredClone(defaultSiteData.studioLegalPages),
    };
  } catch {
    return structuredClone(defaultSiteData);
  }
}

export function saveLocalDemoSiteData(data: SiteData): SiteData {
  const cloned = structuredClone(data);
  if (isLocalDemoSupported() && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(DEMO_DATA_KEY, JSON.stringify(cloned));
    } catch {
      // Ignore quota errors
    }
  }
  return cloned;
}
