import db from './db.json';
import { conduitBendLegalGroup } from './legal/conduitBend';
import { pottoLegalGroup } from './legal/potto';
import { speakerRemoteLegalGroup } from './legal/speakerRemote';
import { starFinderLegalGroup } from './legal/starFinder';
import { yesteroLegalGroup } from './legal/yestero';
import type {
  AppProduct,
  DocumentNavItem,
  SiteData,
  StoredAppLegalGroup,
  StoredAppProduct,
  StoredLegalDocument,
  StoredStudioLegalPage,
} from '../types';

const defaultApps: StoredAppProduct[] = (db.products as AppProduct[]).map((app, index) => ({
  ...app,
  order: index,
  published: true,
}));

export const defaultAppLegalGroups: StoredAppLegalGroup[] = [
  yesteroLegalGroup,
  conduitBendLegalGroup,
  starFinderLegalGroup,
  pottoLegalGroup,
  speakerRemoteLegalGroup,
];

export const defaultStudioLegalPages: StoredStudioLegalPage[] = [
  {
    id: 'policy',
    route: '/policy',
    title: 'Privacy Policy',
    label: 'Privacy Policy',
    showInFooter: true,
    order: 0,
    document: db.policyDocument as StoredLegalDocument,
  },
  {
    id: 'terms',
    route: '/terms',
    title: 'Terms of Service',
    label: 'Terms of Service',
    showInFooter: true,
    order: 1,
    document: db.termsDocument as StoredLegalDocument,
  },
  {
    id: 'child-safety-standards',
    route: '/child-safety-standards',
    title: 'Child Safety Standards',
    label: 'Child Safety Standards',
    linkedAppId: 'reports-unfollowers-followers',
    linkedAppName: 'Reports Unfollowers Followers',
    showInFooter: true,
    order: 2,
    document: db.childSafetyStandardsDocument as StoredLegalDocument,
  },
];

export const defaultSiteData: SiteData = {
  settings: {
    company: db.company,
    brandLogoUrl: 'https://pub-5da66ff721864333b6dae3fbb30a8973.r2.dev/brand/master-dev-mark.png',
    stores: db.stores,
    metrics: db.metrics,
    pillars: db.pillars,
    faq: db.faq,
  },
  apps: defaultApps,
  appLegalGroups: defaultAppLegalGroups,
  studioLegalPages: defaultStudioLegalPages,
};

export interface AppLegalDirectoryEntry {
  appId: string;
  appName: string;
  links: DocumentNavItem[];
}

export function buildAppLegalDirectory(
  appLegalGroups: StoredAppLegalGroup[],
  studioLegalPages: StoredStudioLegalPage[]
): AppLegalDirectoryEntry[] {
  const entries: AppLegalDirectoryEntry[] = [];
  const byAppId = new Map<string, AppLegalDirectoryEntry>();

  const sortedGroups = [...appLegalGroups]
    .filter((group) => group.published !== false)
    .sort((a, b) => a.order - b.order);

  for (const group of sortedGroups) {
    const links = group.pages
      .filter((page) => !page.hideInDirectory)
      .map(({ title, route }) => ({ label: title, route }));
    if (links.length === 0) continue;
    const entry: AppLegalDirectoryEntry = {
      appId: group.appId,
      appName: group.appName,
      links,
    };
    entries.push(entry);
    byAppId.set(group.appId, entry);
  }

  const sortedStudio = [...studioLegalPages].sort((a, b) => a.order - b.order);
  for (const page of sortedStudio) {
    if (!page.linkedAppId) continue;
    const existing = byAppId.get(page.linkedAppId);
    const link: DocumentNavItem = { label: page.label || page.title, route: page.route };
    if (existing) {
      if (!existing.links.some((item) => item.route === link.route)) {
        existing.links.push(link);
      }
    } else {
      const entry: AppLegalDirectoryEntry = {
        appId: page.linkedAppId,
        appName: page.linkedAppName || page.linkedAppId,
        links: [link],
      };
      entries.push(entry);
      byAppId.set(page.linkedAppId, entry);
    }
  }

  return entries;
}
