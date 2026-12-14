import type { AppDocumentGroup } from '../types';
import {
  buildAppLegalDirectory,
  defaultAppLegalGroups,
  defaultStudioLegalPages,
  type AppLegalDirectoryEntry,
} from './defaultSiteData';

export const appDocumentGroups: AppDocumentGroup[] = defaultAppLegalGroups.map(
  ({ appId, appName, pages }) => ({
    appId,
    appName,
    pages,
  })
);

export const appLegalDirectory: AppLegalDirectoryEntry[] = buildAppLegalDirectory(
  defaultAppLegalGroups,
  defaultStudioLegalPages
);
