import type { AppDocumentGroup } from '../types';
import { conduitBendPages } from './conduitBend';
import { pottoPages } from './potto';
import { starFinderPages } from './starFinder';
import { yesteroPages } from './yestero';

export const appDocumentGroups: AppDocumentGroup[] = [
  { appName: 'Yestero', pages: yesteroPages },
  { appName: 'Conduit Bending', pages: conduitBendPages },
  { appName: 'Star Finder', pages: starFinderPages },
  { appName: 'Potto', pages: pottoPages },
];
