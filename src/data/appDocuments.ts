import type { AppDocumentGroup } from '../types';
import { conduitBendPages } from './conduitBend';
import { starFinderPages } from './starFinder';
import { yesteroPages } from './yestero';

export const appDocumentGroups: AppDocumentGroup[] = [
  { appName: 'Yestero', pages: yesteroPages },
  { appName: 'Conduit Bending', pages: conduitBendPages },
  { appName: 'Star Finder', pages: starFinderPages },
];
