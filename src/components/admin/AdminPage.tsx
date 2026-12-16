import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  Cloud,
  Database,
  Eye,
  FileCode2,
  FileText,
  HardDrive,
  LayoutGrid,
  LogOut,
  Settings,
  Shield,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { defaultSiteData } from '../../data/defaultSiteData';
import { getConfiguredAdminEmails } from '../../lib/firebase';
import { signOutAdmin, subscribeAuthState } from '../../lib/firebaseAuth';
import {
  deleteAppLegalGroup,
  deleteAppProduct,
  deleteStudioLegalPage,
  saveAppLegalGroup,
  saveAppOrderBatch,
  saveAppProduct,
  saveSiteSettings,
  saveStudioLegalPage,
  seedSiteDataToFirestore,
} from '../../lib/firestoreStore';
import {
  isLocalDemoEnabled,
  isLocalDemoSupported,
  setLocalDemoEnabled,
} from '../../lib/localDemoStore';
import { getR2Status, type R2StatusResult } from '../../lib/r2Client';
import type {
  PageRoute,
  SiteData,
  SiteSettings,
  StoredAppLegalGroup,
  StoredAppProduct,
  StoredStudioLegalPage,
} from '../../types';
import { AdminLogin } from './AdminLogin';
import { AppLegalManager } from './AppLegalManager';
import { AppsManager } from './AppsManager';
import { ConfirmDialog } from './ConfirmDialog';
import { JsonImportModal, type FillIntoFormTarget } from './JsonImportModal';
import { LivePreviewModal } from './LivePreviewModal';
import { R2MediaManager } from './R2MediaManager';
import { SettingsAndSyncManager } from './SettingsAndSyncManager';
import { StudioLegalManager } from './StudioLegalManager';

type AdminTab = 'apps' | 'app-legal' | 'studio-legal' | 'r2-media' | 'settings';

interface AdminPageProps {
  navigate: (route: PageRoute, anchor?: string) => void;
}

const TABS: Array<{ id: AdminTab; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'apps', label: 'Ứng dụng', icon: LayoutGrid },
  { id: 'app-legal', label: 'Pháp lý theo App', icon: FileText },
  { id: 'studio-legal', label: 'Pháp lý Studio', icon: Shield },
  { id: 'r2-media', label: 'Kho ảnh R2', icon: HardDrive },
  { id: 'settings', label: 'Cài đặt & Đồng bộ', icon: Settings },
];

export default function AdminPage({ navigate }: AdminPageProps) {
  const { siteData, dataSource, refresh, setSiteDataOptimistic } = useSiteData();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [demoMode, setDemoMode] = useState<boolean>(() => isLocalDemoEnabled());
  const [activeTab, setActiveTab] = useState<AdminTab>('apps');
  const [r2Status, setR2Status] = useState<R2StatusResult | null>(null);
  const [toast, setToast] = useState<{ message: string; isError: boolean } | null>(null);
  const [requestedAppForWizard, setRequestedAppForWizard] = useState<StoredAppProduct | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [jsonImportOpen, setJsonImportOpen] = useState(false);
  const [globalPreviewOpen, setGlobalPreviewOpen] = useState(false);
  const [externalAppDraft, setExternalAppDraft] = useState<{
    app: StoredAppProduct;
    isNew: boolean;
    token: number;
  } | null>(null);
  const [externalLegalGroupDraft, setExternalLegalGroupDraft] = useState<{
    group: StoredAppLegalGroup;
    isNew: boolean;
    token: number;
  } | null>(null);
  const [externalStudioLegalDraft, setExternalStudioLegalDraft] = useState<{
    page: StoredStudioLegalPage;
    isNew: boolean;
    token: number;
  } | null>(null);
  const [pendingLeaveAction, setPendingLeaveAction] = useState<{
    description: string;
    run: () => void;
  } | null>(null);

  const notify = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
  }, []);

  useEffect(() => {
    if (!hasUnsavedChanges || typeof window === 'undefined') return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const guardUnsaved = (description: string, action: () => void) => {
    if (!hasUnsavedChanges) {
      action();
      return;
    }
    setPendingLeaveAction({ description, run: action });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const unsub = subscribeAuthState((nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const refreshR2Status = useCallback(async () => {
    if (demoMode && !user) {
      setR2Status({
        configured: false,
        publicUrl: '',
        missingEnv: [],
        error: 'Đang ở Local Demo Mode (chưa đăng nhập Firebase).',
      });
      return;
    }
    const status = await getR2Status();
    setR2Status(status);
  }, [demoMode, user]);

  useEffect(() => {
    if (user || demoMode) {
      void refreshR2Status();
    }
  }, [user, demoMode, refreshR2Status]);

  const adminEmails = getConfiguredAdminEmails();
  const userEmail = user?.email?.toLowerCase() ?? '';
  const isAuthorizedFirebaseUser =
    Boolean(user) &&
    (adminEmails.length === 0 || (Boolean(userEmail) && adminEmails.includes(userEmail)));

  const enableLocalDemo = () => {
    if (!isLocalDemoSupported()) return;
    setLocalDemoEnabled(true);
    setDemoMode(true);
    void refresh();
    notify('Đã bật Local Demo Mode (dữ liệu lưu tạm trong localStorage).');
  };

  const handleSignOut = async () => {
    if (demoMode) {
      setLocalDemoEnabled(false);
      setDemoMode(false);
    }
    await signOutAdmin();
    await refresh();
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-paper text-ink flex items-center justify-center text-sm text-muted">
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  if (!isAuthorizedFirebaseUser && !demoMode) {
    const notice =
      user && !isAuthorizedFirebaseUser
        ? `Tài khoản ${user.email || user.uid} không nằm trong danh sách VITE_ADMIN_EMAILS.`
        : null;
    return (
      <AdminLogin
        navigate={navigate}
        onEnableLocalDemo={enableLocalDemo}
        authNotice={notice}
        signedInEmail={user?.email || user?.uid || null}
        onSignOut={() => void handleSignOut()}
      />
    );
  }

  const persistError = (err: unknown, fallback: string) => {
    const msg = err instanceof Error ? err.message : fallback;
    notify(msg, true);
    throw err;
  };

  const ensureFirestoreSeeded = async (): Promise<SiteSettings> => {
    if (demoMode || siteData.settings.seeded || siteData.settings.initialized) {
      return siteData.settings;
    }
    await seedSiteDataToFirestore({ overwrite: false });
    return {
      ...siteData.settings,
      initialized: true,
      seeded: true,
    };
  };

  // Data handlers (Firestore or Local Demo)
  const handleSaveApp = async (app: StoredAppProduct) => {
    try {
      const nextSettings = await ensureFirestoreSeeded();
      if (!demoMode) {
        await saveAppProduct(app);
      }
      const exists = siteData.apps.some((a) => a.id === app.id);
      const nextApps = exists
        ? siteData.apps.map((a) => (a.id === app.id ? app : a))
        : [...siteData.apps, app];
      setSiteDataOptimistic({ ...siteData, settings: nextSettings, apps: nextApps });
      notify(`Đã lưu ứng dụng "${app.name}".`);
    } catch (err) {
      persistError(err, 'Không thể lưu ứng dụng.');
    }
  };

  const handleDeleteApp = async (appId: string) => {
    try {
      const nextSettings = await ensureFirestoreSeeded();
      if (!demoMode) {
        await deleteAppProduct(appId);
      }
      const nextApps = siteData.apps.filter((a) => a.id !== appId);
      setSiteDataOptimistic({ ...siteData, settings: nextSettings, apps: nextApps });
      notify('Đã xóa ứng dụng.');
    } catch (err) {
      persistError(err, 'Không thể xóa ứng dụng.');
    }
  };

  const handleReorderApps = async (reordered: StoredAppProduct[]) => {
    try {
      const nextSettings = await ensureFirestoreSeeded();
      if (!demoMode) {
        await saveAppOrderBatch(reordered);
      }
      setSiteDataOptimistic({ ...siteData, settings: nextSettings, apps: reordered });
      notify('Đã cập nhật thứ tự ứng dụng.');
    } catch (err) {
      persistError(err, 'Không thể cập nhật thứ tự.');
    }
  };

  const handleSaveAppLegalGroup = async (group: StoredAppLegalGroup) => {
    try {
      const nextSettings = await ensureFirestoreSeeded();
      if (!demoMode) {
        await saveAppLegalGroup(group);
      }
      const exists = siteData.appLegalGroups.some((g) => g.id === group.id);
      const nextGroups = exists
        ? siteData.appLegalGroups.map((g) => (g.id === group.id ? group : g))
        : [...siteData.appLegalGroups, group];
      setSiteDataOptimistic({
        ...siteData,
        settings: nextSettings,
        appLegalGroups: nextGroups,
      });
      notify(`Đã lưu bộ Legal cho "${group.appName}".`);
    } catch (err) {
      persistError(err, 'Không thể lưu bộ Legal.');
    }
  };

  const handleDeleteAppLegalGroup = async (groupId: string) => {
    try {
      const nextSettings = await ensureFirestoreSeeded();
      if (!demoMode) {
        await deleteAppLegalGroup(groupId);
      }
      const nextGroups = siteData.appLegalGroups.filter((g) => g.id !== groupId);
      setSiteDataOptimistic({
        ...siteData,
        settings: nextSettings,
        appLegalGroups: nextGroups,
      });
      notify('Đã xóa bộ Legal.');
    } catch (err) {
      persistError(err, 'Không thể xóa bộ Legal.');
    }
  };

  const handleSaveStudioLegalPage = async (page: StoredStudioLegalPage) => {
    try {
      const nextSettings = await ensureFirestoreSeeded();
      if (!demoMode) {
        await saveStudioLegalPage(page);
      }
      const exists = siteData.studioLegalPages.some((p) => p.id === page.id);
      const nextPages = exists
        ? siteData.studioLegalPages.map((p) => (p.id === page.id ? page : p))
        : [...siteData.studioLegalPages, page];
      setSiteDataOptimistic({
        ...siteData,
        settings: nextSettings,
        studioLegalPages: nextPages,
      });
      notify(`Đã lưu trang "${page.title}".`);
    } catch (err) {
      persistError(err, 'Không thể lưu trang pháp lý Studio.');
    }
  };

  const handleDeleteStudioLegalPage = async (pageId: string) => {
    try {
      const nextSettings = await ensureFirestoreSeeded();
      if (!demoMode) {
        await deleteStudioLegalPage(pageId);
      }
      const nextPages = siteData.studioLegalPages.filter((p) => p.id !== pageId);
      setSiteDataOptimistic({
        ...siteData,
        settings: nextSettings,
        studioLegalPages: nextPages,
      });
      notify('Đã xóa trang pháp lý Studio.');
    } catch (err) {
      persistError(err, 'Không thể xóa trang pháp lý Studio.');
    }
  };

  const handleSaveSettings = async (settings: SiteSettings) => {
    try {
      if (!demoMode) {
        await saveSiteSettings(settings);
      }
      setSiteDataOptimistic({ ...siteData, settings });
      notify('Đã lưu cài đặt Studio.');
    } catch (err) {
      persistError(err, 'Không thể lưu cài đặt.');
    }
  };

  const handleBulkUpdateUrls = async (
    nextApps: StoredAppProduct[],
    nextSettings: SiteSettings
  ) => {
    try {
      if (!demoMode) {
        await saveSiteSettings(nextSettings);
        await saveAppOrderBatch(nextApps);
      }
      setSiteDataOptimistic({ ...siteData, apps: nextApps, settings: nextSettings });
    } catch (err) {
      persistError(err, 'Không thể cập nhật đường dẫn ảnh.');
    }
  };

  const handleSeedDefaultData = async (overwrite: boolean) => {
    try {
      if (demoMode) {
        if (overwrite) {
          setSiteDataOptimistic(structuredClone(defaultSiteData));
        }
        notify('Đã đồng bộ dữ liệu mặc định trong Local Demo Mode.');
        return;
      }
      const result = await seedSiteDataToFirestore({ overwrite });
      await refresh();
      notify(
        `Đồng bộ Firestore xong: đã ghi ${result.writtenDocs} tài liệu (bỏ qua ${result.skippedDocs}).`
      );
    } catch (err) {
      persistError(err, 'Không thể seed dữ liệu lên Firestore.');
    }
  };

  const handleImportSiteData = async (imported: SiteData) => {
    try {
      if (!demoMode) {
        await seedSiteDataToFirestore({ overwrite: true, data: imported });
        await refresh();
      } else {
        setSiteDataOptimistic(imported);
      }
      notify('Đã khôi phục toàn bộ dữ liệu từ file JSON backup.');
    } catch (err) {
      persistError(err, 'Không thể khôi phục dữ liệu.');
    }
  };

  const handleCommitJsonImport = async (payload: {
    app?: StoredAppProduct;
    legalGroup?: StoredAppLegalGroup;
    studioLegalPage?: StoredStudioLegalPage;
  }) => {
    try {
      const nextSettings = await ensureFirestoreSeeded();
      let nextApps = siteData.apps;
      let nextGroups = siteData.appLegalGroups;
      let nextStudioPages = siteData.studioLegalPages;

      if (payload.app) {
        if (!demoMode) {
          await saveAppProduct(payload.app);
        }
        const exists = nextApps.some((a) => a.id === payload.app!.id);
        nextApps = exists
          ? nextApps.map((a) => (a.id === payload.app!.id ? payload.app! : a))
          : [...nextApps, payload.app];
      }

      if (payload.legalGroup) {
        if (!demoMode) {
          await saveAppLegalGroup(payload.legalGroup);
        }
        const exists = nextGroups.some((g) => g.id === payload.legalGroup!.id);
        nextGroups = exists
          ? nextGroups.map((g) => (g.id === payload.legalGroup!.id ? payload.legalGroup! : g))
          : [...nextGroups, payload.legalGroup];
      }

      if (payload.studioLegalPage) {
        if (!demoMode) {
          await saveStudioLegalPage(payload.studioLegalPage);
        }
        const exists = nextStudioPages.some((p) => p.id === payload.studioLegalPage!.id);
        nextStudioPages = exists
          ? nextStudioPages.map((p) =>
              p.id === payload.studioLegalPage!.id ? payload.studioLegalPage! : p
            )
          : [...nextStudioPages, payload.studioLegalPage];
      }

      setSiteDataOptimistic({
        ...siteData,
        settings: nextSettings,
        apps: nextApps,
        appLegalGroups: nextGroups,
        studioLegalPages: nextStudioPages,
      });

      const summaryParts = [
        payload.app ? `App "${payload.app.name}"` : null,
        payload.legalGroup ? `Legal "${payload.legalGroup.appName}"` : null,
        payload.studioLegalPage ? `Trang "${payload.studioLegalPage.title}"` : null,
      ].filter(Boolean);

      notify(`Đã lưu thành công từ JSON: ${summaryParts.join(' · ')}.`);

      setHasUnsavedChanges(false);
      if (payload.app) {
        setActiveTab('apps');
      } else if (payload.legalGroup) {
        setActiveTab('app-legal');
      } else if (payload.studioLegalPage) {
        setActiveTab('studio-legal');
      }
    } catch (err) {
      persistError(err, 'Không thể lưu dữ liệu từ JSON.');
    }
  };

  const handleFillIntoForm = (target: FillIntoFormTarget) => {
    const token = Date.now();
    const apply = () => {
      setHasUnsavedChanges(false);
      if (target.kind === 'app') {
        setExternalAppDraft({ app: target.app, isNew: target.isNew, token });
        setActiveTab('apps');
        notify('Đã điền dữ liệu App vào form — kiểm tra lại và nhấn "Lưu ứng dụng".');
      } else if (target.kind === 'app-legal') {
        setExternalLegalGroupDraft({ group: target.group, isNew: target.isNew, token });
        setActiveTab('app-legal');
        notify('Đã điền bộ Legal vào form — kiểm tra lại và nhấn "Lưu bộ Legal".');
      } else {
        setExternalStudioLegalDraft({ page: target.page, isNew: target.isNew, token });
        setActiveTab('studio-legal');
        notify('Đã điền trang pháp lý Studio vào form — kiểm tra lại và nhấn "Lưu trang pháp lý".');
      }
    };

    guardUnsaved(
      'Bạn đang có chỉnh sửa chưa lưu. Điền dữ liệu từ JSON vào form sẽ thay thế các thay đổi hiện tại.',
      apply
    );
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                guardUnsaved(
                  'Bạn đang có thay đổi chưa lưu. Nếu quay lại trang chủ ngay bây giờ, các chỉnh sửa sẽ bị mất.',
                  () => navigate('/')
                );
              }}
              className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Trang chủ
            </a>
            <span className="h-4 w-px bg-line hidden sm:block" />
            <h1 className="font-serif text-2xl truncate hidden sm:block">
              {siteData.settings.company.name} Admin
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 text-xs">
            {hasUnsavedChanges && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-accent/40 bg-accent/10 text-accent font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                Chưa lưu
              </span>
            )}

            <button
              type="button"
              onClick={() => setJsonImportOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ink text-paper hover:bg-accent transition-colors font-medium"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Import JSON</span>
            </button>

            <button
              type="button"
              onClick={() => setGlobalPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-line hover:border-ink transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Xem trước web</span>
            </button>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-line bg-paper-2/60">
              <Database className="w-3.5 h-3.5 text-accent" />
              {demoMode
                ? 'Local Demo'
                : dataSource === 'firestore'
                  ? 'Firestore Live'
                  : 'Mặc định (chưa seed)'}
            </span>

            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-line bg-paper-2/60">
              <Cloud className="w-3.5 h-3.5 text-accent" />
              {r2Status?.configured ? 'R2 Sẵn sàng' : 'R2 Chưa cấu hình'}
            </span>

            <span className="hidden lg:inline text-muted truncate max-w-[180px]">
              {user?.email || 'Local Dev'}
            </span>

            <button
              type="button"
              onClick={() =>
                guardUnsaved(
                  'Bạn đang có thay đổi chưa lưu. Nếu đăng xuất ngay bây giờ, các chỉnh sửa sẽ bị mất.',
                  () => void handleSignOut()
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-line hover:border-ink transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Thoát
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex gap-1 overflow-x-auto border-t border-line/60">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.id === activeTab) return;
                  guardUnsaved(
                    `Bạn đang có thay đổi chưa lưu ở tab hiện tại. Chuyển sang "${tab.label}" sẽ hủy các chỉnh sửa chưa lưu.`,
                    () => {
                      setHasUnsavedChanges(false);
                      setActiveTab(tab.id);
                    }
                  );
                }}
                className={`inline-flex items-center gap-2 px-4 py-3 text-sm border-b-2 whitespace-nowrap transition-colors ${
                  active
                    ? 'border-ink text-ink font-medium'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
        {activeTab === 'apps' && (
          <AppsManager
            siteData={siteData}
            apps={siteData.apps}
            appLegalGroups={siteData.appLegalGroups}
            r2Status={r2Status}
            isLocalDemo={demoMode}
            externalDraft={externalAppDraft}
            onClearExternalDraft={() => setExternalAppDraft(null)}
            onOpenJsonImport={() => setJsonImportOpen(true)}
            onSaveApp={handleSaveApp}
            onDeleteApp={handleDeleteApp}
            onReorderApps={handleReorderApps}
            onOpenAppLegal={(app) => {
              guardUnsaved(
                `Bạn đang có thay đổi chưa lưu ở "${app.name}". Chuyển sang Pháp lý theo App sẽ hủy các chỉnh sửa chưa lưu.`,
                () => {
                  setHasUnsavedChanges(false);
                  setRequestedAppForWizard(app);
                  setActiveTab('app-legal');
                }
              );
            }}
            onDirtyChange={setHasUnsavedChanges}
            onNotify={notify}
          />
        )}

        {activeTab === 'app-legal' && (
          <AppLegalManager
            siteData={siteData}
            groups={siteData.appLegalGroups}
            apps={siteData.apps}
            studioRoutes={siteData.studioLegalPages.map((p) => p.route)}
            defaultCompany={siteData.settings.company.name}
            defaultContactEmail={siteData.settings.company.email}
            requestedAppForWizard={requestedAppForWizard}
            onClearRequestedApp={() => setRequestedAppForWizard(null)}
            externalDraft={externalLegalGroupDraft}
            onClearExternalDraft={() => setExternalLegalGroupDraft(null)}
            onOpenJsonImport={() => setJsonImportOpen(true)}
            onSaveGroup={handleSaveAppLegalGroup}
            onDeleteGroup={handleDeleteAppLegalGroup}
            onDirtyChange={setHasUnsavedChanges}
            onNotify={notify}
            navigate={navigate}
          />
        )}

        {activeTab === 'studio-legal' && (
          <StudioLegalManager
            siteData={siteData}
            pages={siteData.studioLegalPages}
            apps={siteData.apps}
            appLegalRoutes={siteData.appLegalGroups.flatMap((g) => g.pages.map((p) => p.route))}
            defaultCompany={siteData.settings.company.name}
            defaultContactEmail={siteData.settings.company.email}
            externalDraft={externalStudioLegalDraft}
            onClearExternalDraft={() => setExternalStudioLegalDraft(null)}
            onOpenJsonImport={() => setJsonImportOpen(true)}
            onSavePage={handleSaveStudioLegalPage}
            onDeletePage={handleDeleteStudioLegalPage}
            onDirtyChange={setHasUnsavedChanges}
            onNotify={notify}
            navigate={navigate}
          />
        )}

        {activeTab === 'r2-media' && (
          <R2MediaManager
            r2Status={r2Status}
            apps={siteData.apps}
            settings={siteData.settings}
            onRefreshStatus={refreshR2Status}
            onBulkUpdateUrls={handleBulkUpdateUrls}
            onNotify={notify}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsAndSyncManager
            siteData={siteData}
            apps={siteData.apps}
            r2Status={r2Status}
            isLocalDemo={demoMode}
            onSaveSettings={handleSaveSettings}
            onSeedDefaultData={handleSeedDefaultData}
            onImportSiteData={handleImportSiteData}
            onDirtyChange={setHasUnsavedChanges}
            onNotify={notify}
          />
        )}
      </main>

      <ConfirmDialog
        open={Boolean(pendingLeaveAction)}
        title="Rời khỏi khi chưa lưu?"
        description={pendingLeaveAction?.description ?? ''}
        confirmLabel="Bỏ thay đổi & Rời đi"
        cancelLabel="Ở lại sửa tiếp"
        variant="danger"
        onCancel={() => setPendingLeaveAction(null)}
        onConfirm={() => {
          const action = pendingLeaveAction?.run;
          setPendingLeaveAction(null);
          setHasUnsavedChanges(false);
          action?.();
        }}
      />

      <JsonImportModal
        open={jsonImportOpen}
        siteData={siteData}
        r2Status={r2Status}
        isLocalDemo={demoMode}
        onClose={() => setJsonImportOpen(false)}
        onCommitBundle={handleCommitJsonImport}
        onFillIntoForm={handleFillIntoForm}
        onNotify={notify}
      />

      <LivePreviewModal
        open={globalPreviewOpen}
        title="Xem trước toàn bộ Website thực tế"
        previewData={siteData}
        initialTarget={{ mode: 'home', route: '/' }}
        onClose={() => setGlobalPreviewOpen(false)}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 max-w-md rounded-xl border px-4 py-3 text-sm shadow-lg flex items-center gap-2.5 ${
            toast.isError
              ? 'border-accent bg-paper text-ink'
              : 'border-ink bg-ink text-paper'
          }`}
        >
          <CheckCircle2 className={`w-4 h-4 shrink-0 ${toast.isError ? 'text-accent' : 'text-paper'}`} />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
