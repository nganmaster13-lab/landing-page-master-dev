import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  buildAppLegalDirectory,
  defaultSiteData,
  type AppLegalDirectoryEntry,
} from '../data/defaultSiteData';
import { isFirebaseConfigured } from '../lib/firebase';
import { fetchSiteDataFromFirestore } from '../lib/firestoreStore';
import {
  isLocalDemoEnabled,
  loadLocalDemoSiteData,
  saveLocalDemoSiteData,
} from '../lib/localDemoStore';
import { buildAliasRules, normalizeRoutePath, type RouteAliasRule } from '../routes';
import type {
  SiteData,
  StoredAppDocumentPage,
  StoredAppLegalGroup,
  StoredAppProduct,
  StoredStudioLegalPage,
} from '../types';

export type SiteDataSource = 'default' | 'firestore' | 'local-demo';

export type ResolvedLegalTarget =
  | {
      kind: 'studio';
      page: StoredStudioLegalPage;
    }
  | {
      kind: 'app';
      group: StoredAppLegalGroup;
      page: StoredAppDocumentPage;
    };

interface SiteDataContextValue {
  siteData: SiteData;
  publishedApps: StoredAppProduct[];
  publishedAppLegalGroups: StoredAppLegalGroup[];
  appLegalDirectory: AppLegalDirectoryEntry[];
  aliasRules: RouteAliasRule[];
  isLoadingRemote: boolean;
  dataSource: SiteDataSource;
  remoteError: string | null;
  refresh: () => Promise<void>;
  setSiteDataOptimistic: (next: SiteData) => void;
  findLegalTarget: (route: string) => ResolvedLegalTarget | null;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export const SiteDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Always start synchronously with defaultSiteData so SSR/prerendering and hydrateRoot match 100%.
  const [siteData, setSiteData] = useState<SiteData>(defaultSiteData);
  const [isLoadingRemote, setIsLoadingRemote] = useState<boolean>(
    () => typeof window !== 'undefined' && (isFirebaseConfigured() || isLocalDemoEnabled())
  );
  const [dataSource, setDataSource] = useState<SiteDataSource>('default');
  const [remoteError, setRemoteError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (typeof window === 'undefined') return;

    if (isLocalDemoEnabled()) {
      setSiteData(loadLocalDemoSiteData());
      setDataSource('local-demo');
      setRemoteError(null);
      setIsLoadingRemote(false);
      return;
    }

    if (!isFirebaseConfigured()) {
      setSiteData(defaultSiteData);
      setDataSource('default');
      setRemoteError(null);
      setIsLoadingRemote(false);
      return;
    }

    setIsLoadingRemote(true);
    try {
      const { data, isEmpty } = await fetchSiteDataFromFirestore();
      setSiteData(data);
      setDataSource(isEmpty ? 'default' : 'firestore');
      setRemoteError(null);
    } catch (error) {
      setRemoteError(error instanceof Error ? error.message : 'Không thể tải dữ liệu Firestore.');
    } finally {
      setIsLoadingRemote(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const setSiteDataOptimistic = useCallback((next: SiteData) => {
    setSiteData(next);
    if (isLocalDemoEnabled()) {
      saveLocalDemoSiteData(next);
      setDataSource('local-demo');
    } else if (isFirebaseConfigured()) {
      setDataSource('firestore');
    }
  }, []);

  const publishedApps = useMemo(
    () =>
      [...siteData.apps]
        .filter((app) => app.published !== false)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [siteData.apps]
  );

  const publishedAppLegalGroups = useMemo(
    () =>
      [...siteData.appLegalGroups]
        .filter((group) => group.published !== false)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [siteData.appLegalGroups]
  );

  const appLegalDirectory = useMemo(
    () => buildAppLegalDirectory(publishedAppLegalGroups, siteData.studioLegalPages),
    [publishedAppLegalGroups, siteData.studioLegalPages]
  );

  const aliasRules = useMemo(
    () => buildAliasRules(publishedAppLegalGroups),
    [publishedAppLegalGroups]
  );

  const findLegalTarget = useCallback(
    (route: string): ResolvedLegalTarget | null => {
      const normalized = normalizeRoutePath(route, aliasRules);

      for (const studioPage of siteData.studioLegalPages) {
        if (normalizeRoutePath(studioPage.route, aliasRules) === normalized) {
          return { kind: 'studio', page: studioPage };
        }
      }

      for (const group of publishedAppLegalGroups) {
        const matchedPage = group.pages.find(
          (page) => normalizeRoutePath(page.route, aliasRules) === normalized
        );
        if (matchedPage) {
          return { kind: 'app', group, page: matchedPage };
        }
      }

      return null;
    },
    [aliasRules, publishedAppLegalGroups, siteData.studioLegalPages]
  );

  const value = useMemo<SiteDataContextValue>(
    () => ({
      siteData,
      publishedApps,
      publishedAppLegalGroups,
      appLegalDirectory,
      aliasRules,
      isLoadingRemote,
      dataSource,
      remoteError,
      refresh,
      setSiteDataOptimistic,
      findLegalTarget,
    }),
    [
      siteData,
      publishedApps,
      publishedAppLegalGroups,
      appLegalDirectory,
      aliasRules,
      isLoadingRemote,
      dataSource,
      remoteError,
      refresh,
      setSiteDataOptimistic,
      findLegalTarget,
    ]
  );

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
};

export const SiteDataPreviewProvider: React.FC<{
  data: SiteData;
  children: React.ReactNode;
}> = ({ data, children }) => {
  const publishedApps = useMemo(
    () =>
      [...data.apps]
        .filter((app) => app.published !== false)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [data.apps]
  );

  const publishedAppLegalGroups = useMemo(
    () =>
      [...data.appLegalGroups]
        .filter((group) => group.published !== false)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [data.appLegalGroups]
  );

  const appLegalDirectory = useMemo(
    () => buildAppLegalDirectory(publishedAppLegalGroups, data.studioLegalPages),
    [publishedAppLegalGroups, data.studioLegalPages]
  );

  const aliasRules = useMemo(
    () => buildAliasRules(publishedAppLegalGroups),
    [publishedAppLegalGroups]
  );

  const findLegalTarget = useCallback(
    (route: string): ResolvedLegalTarget | null => {
      const normalized = normalizeRoutePath(route, aliasRules);

      for (const studioPage of data.studioLegalPages) {
        if (normalizeRoutePath(studioPage.route, aliasRules) === normalized) {
          return { kind: 'studio', page: studioPage };
        }
      }

      for (const group of publishedAppLegalGroups) {
        const matchedPage = group.pages.find(
          (page) => normalizeRoutePath(page.route, aliasRules) === normalized
        );
        if (matchedPage) {
          return { kind: 'app', group, page: matchedPage };
        }
      }

      return null;
    },
    [aliasRules, publishedAppLegalGroups, data.studioLegalPages]
  );

  const value = useMemo<SiteDataContextValue>(
    () => ({
      siteData: data,
      publishedApps,
      publishedAppLegalGroups,
      appLegalDirectory,
      aliasRules,
      isLoadingRemote: false,
      dataSource: 'default',
      remoteError: null,
      refresh: async () => {},
      setSiteDataOptimistic: () => {},
      findLegalTarget,
    }),
    [
      data,
      publishedApps,
      publishedAppLegalGroups,
      appLegalDirectory,
      aliasRules,
      findLegalTarget,
    ]
  );

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
};

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used inside SiteDataProvider.');
  }
  return ctx;
}
