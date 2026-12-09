import type { AppDocumentGroup, DocumentNavItem } from '../types';
import { conduitBendPages } from './conduitBend';
import { pottoPages } from './potto';
import { speakerRemotePages } from './speakerRemote';
import { starFinderPages } from './starFinder';
import { yesteroPages } from './yestero';

export const appDocumentGroups: AppDocumentGroup[] = [
  { appId: 'yestero', appName: 'Yestero', pages: yesteroPages },
  { appId: 'conduit-bending', appName: 'Conduit Bending', pages: conduitBendPages },
  { appId: 'star-finder', appName: 'Star Finder', pages: starFinderPages },
  { appId: 'potto', appName: 'Potto', pages: pottoPages },
  { appId: 'setup-speaker', appName: 'Speaker Remote for Sonos S1 S2', pages: speakerRemotePages },
];

export const appLegalDirectory: { appId: string; appName: string; links: DocumentNavItem[] }[] = [
  ...appDocumentGroups.map(({ appId, appName, pages }) => ({
    appId,
    appName,
    links: pages
      .filter((page) => page.route !== '/potto')
      .map(({ title, route }) => ({ label: title, route })),
  })),
  {
    appId: 'reports-unfollowers-followers',
    appName: 'Reports Unfollowers Followers',
    links: [{ label: 'Child Safety Standards', route: '/child-safety-standards' }],
  },
];
