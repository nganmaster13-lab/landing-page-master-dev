import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  writeBatch,
  type Firestore,
} from 'firebase/firestore/lite';
import { defaultSiteData } from '../data/defaultSiteData';
import type {
  SiteData,
  SiteSettings,
  StoredAppLegalGroup,
  StoredAppProduct,
  StoredStudioLegalPage,
} from '../types';
import { getFirestoreDb } from './firebase';

const SETTINGS_COLLECTION = 'site';
const SETTINGS_DOC_ID = 'settings';
const APPS_COLLECTION = 'apps';
const APP_LEGAL_COLLECTION = 'app_legal_groups';
const STUDIO_LEGAL_COLLECTION = 'studio_legal';

/**
 * Firestore throws if any nested object or array contains `undefined`.
 * Recursively strips `undefined` object properties before writing.
 */
export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

function requireDb(db?: Firestore | null): Firestore {
  const resolved = db ?? getFirestoreDb();
  if (!resolved) {
    throw new Error('Firebase Firestore chưa được cấu hình.');
  }
  return resolved;
}

export function mergeCollectionWithDefaults<
  T extends { id: string; order?: number },
>(defaults: T[], remote: T[], isSeeded: boolean): T[] {
  if (isSeeded) {
    return [...remote].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }

  const byId = new Map<string, T>();
  for (const item of defaults) {
    byId.set(item.id, structuredClone(item));
  }
  for (const item of remote) {
    byId.set(item.id, item);
  }
  return Array.from(byId.values()).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export async function fetchSiteDataFromFirestore(
  db?: Firestore | null
): Promise<{ data: SiteData; isEmpty: boolean }> {
  const firestore = requireDb(db);

  const [settingsSnap, appsSnap, appLegalSnap, studioLegalSnap] = await Promise.all([
    getDoc(doc(firestore, SETTINGS_COLLECTION, SETTINGS_DOC_ID)),
    getDocs(collection(firestore, APPS_COLLECTION)),
    getDocs(collection(firestore, APP_LEGAL_COLLECTION)),
    getDocs(collection(firestore, STUDIO_LEGAL_COLLECTION)),
  ]);

  const isEmpty =
    !settingsSnap.exists() &&
    appsSnap.empty &&
    appLegalSnap.empty &&
    studioLegalSnap.empty;

  if (isEmpty) {
    return { data: structuredClone(defaultSiteData), isEmpty: true };
  }

  const settings = settingsSnap.exists()
    ? ({
        ...defaultSiteData.settings,
        ...(settingsSnap.data() as Partial<SiteSettings>),
      } satisfies SiteSettings)
    : structuredClone(defaultSiteData.settings);

  const isSeeded = Boolean(settings.seeded || settings.initialized);

  const remoteApps = appsSnap.docs.map(
    (snap) => ({ ...(snap.data() as StoredAppProduct), id: snap.id })
  );
  const apps = mergeCollectionWithDefaults(defaultSiteData.apps, remoteApps, isSeeded);

  const remoteAppLegal = appLegalSnap.docs.map(
    (snap) => ({ ...(snap.data() as StoredAppLegalGroup), id: snap.id })
  );
  const appLegalGroups = mergeCollectionWithDefaults(
    defaultSiteData.appLegalGroups,
    remoteAppLegal,
    isSeeded
  );

  const remoteStudioLegal = studioLegalSnap.docs.map(
    (snap) => ({ ...(snap.data() as StoredStudioLegalPage), id: snap.id })
  );
  const studioLegalPages = mergeCollectionWithDefaults(
    defaultSiteData.studioLegalPages,
    remoteStudioLegal,
    isSeeded
  );

  return {
    data: { settings, apps, appLegalGroups, studioLegalPages },
    isEmpty: false,
  };
}

export async function saveSiteSettings(
  settings: SiteSettings,
  db?: Firestore | null
): Promise<void> {
  const firestore = requireDb(db);
  const payload = stripUndefined({
    ...settings,
    initialized: true,
    seeded: true,
    updatedAt: new Date().toISOString(),
  });
  await setDoc(doc(firestore, SETTINGS_COLLECTION, SETTINGS_DOC_ID), payload);
}

export async function saveAppProduct(
  app: StoredAppProduct,
  db?: Firestore | null
): Promise<void> {
  const firestore = requireDb(db);
  const payload = stripUndefined({
    ...app,
    updatedAt: new Date().toISOString(),
  });
  await setDoc(doc(firestore, APPS_COLLECTION, app.id), payload);
}

export async function deleteAppProduct(
  appId: string,
  db?: Firestore | null
): Promise<void> {
  const firestore = requireDb(db);
  await deleteDoc(doc(firestore, APPS_COLLECTION, appId));
}

export async function saveAppOrderBatch(
  apps: StoredAppProduct[],
  db?: Firestore | null
): Promise<void> {
  const firestore = requireDb(db);
  const batch = writeBatch(firestore);
  const now = new Date().toISOString();
  apps.forEach((app, index) => {
    const payload = stripUndefined({ ...app, order: index, updatedAt: now });
    batch.set(doc(firestore, APPS_COLLECTION, app.id), payload);
  });
  await batch.commit();
}

export async function saveAppLegalGroup(
  group: StoredAppLegalGroup,
  db?: Firestore | null
): Promise<void> {
  const firestore = requireDb(db);
  const payload = stripUndefined({
    ...group,
    updatedAt: new Date().toISOString(),
  });
  await setDoc(doc(firestore, APP_LEGAL_COLLECTION, group.id), payload);
}

export async function deleteAppLegalGroup(
  groupId: string,
  db?: Firestore | null
): Promise<void> {
  const firestore = requireDb(db);
  await deleteDoc(doc(firestore, APP_LEGAL_COLLECTION, groupId));
}

export async function saveStudioLegalPage(
  page: StoredStudioLegalPage,
  db?: Firestore | null
): Promise<void> {
  const firestore = requireDb(db);
  const payload = stripUndefined({
    ...page,
    updatedAt: new Date().toISOString(),
  });
  await setDoc(doc(firestore, STUDIO_LEGAL_COLLECTION, page.id), payload);
}

export async function deleteStudioLegalPage(
  pageId: string,
  db?: Firestore | null
): Promise<void> {
  const firestore = requireDb(db);
  await deleteDoc(doc(firestore, STUDIO_LEGAL_COLLECTION, pageId));
}

export interface SeedOptions {
  overwrite?: boolean;
  data?: SiteData;
}

export async function seedSiteDataToFirestore(
  options: SeedOptions = {},
  db?: Firestore | null
): Promise<{
  writtenDocs: number;
  skippedDocs: number;
}> {
  const firestore = requireDb(db);
  const source = options.data ?? defaultSiteData;
  const overwrite = Boolean(options.overwrite);
  const now = new Date().toISOString();

  const [settingsSnap, appsSnap, appLegalSnap, studioLegalSnap] = overwrite
    ? [null, null, null, null]
    : await Promise.all([
        getDoc(doc(firestore, SETTINGS_COLLECTION, SETTINGS_DOC_ID)),
        getDocs(collection(firestore, APPS_COLLECTION)),
        getDocs(collection(firestore, APP_LEGAL_COLLECTION)),
        getDocs(collection(firestore, STUDIO_LEGAL_COLLECTION)),
      ]);

  const existingAppIds = new Set(appsSnap?.docs.map((d) => d.id) ?? []);
  const existingGroupIds = new Set(appLegalSnap?.docs.map((d) => d.id) ?? []);
  const existingStudioIds = new Set(studioLegalSnap?.docs.map((d) => d.id) ?? []);

  const batch = writeBatch(firestore);
  let writtenDocs = 0;
  let skippedDocs = 0;

  if (overwrite || !settingsSnap?.exists()) {
    batch.set(
      doc(firestore, SETTINGS_COLLECTION, SETTINGS_DOC_ID),
      stripUndefined({ ...source.settings, initialized: true, seeded: true, updatedAt: now })
    );
    writtenDocs++;
  } else {
    skippedDocs++;
  }

  for (const app of source.apps) {
    if (overwrite || !existingAppIds.has(app.id)) {
      batch.set(
        doc(firestore, APPS_COLLECTION, app.id),
        stripUndefined({ ...app, updatedAt: now })
      );
      writtenDocs++;
    } else {
      skippedDocs++;
    }
  }

  for (const group of source.appLegalGroups) {
    if (overwrite || !existingGroupIds.has(group.id)) {
      batch.set(
        doc(firestore, APP_LEGAL_COLLECTION, group.id),
        stripUndefined({ ...group, updatedAt: now })
      );
      writtenDocs++;
    } else {
      skippedDocs++;
    }
  }

  for (const page of source.studioLegalPages) {
    if (overwrite || !existingStudioIds.has(page.id)) {
      batch.set(
        doc(firestore, STUDIO_LEGAL_COLLECTION, page.id),
        stripUndefined({ ...page, updatedAt: now })
      );
      writtenDocs++;
    } else {
      skippedDocs++;
    }
  }

  if (writtenDocs > 0) {
    await batch.commit();
  }

  return { writtenDocs, skippedDocs };
}
