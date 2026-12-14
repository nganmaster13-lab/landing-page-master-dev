import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, Globe, LayoutGrid, Monitor, Smartphone, Tablet, X } from 'lucide-react';
import { SiteDataPreviewProvider, useSiteData } from '../../context/SiteDataContext';
import { normalizeRoutePath } from '../../routes';
import type { AppDocumentGroup, PageRoute, SiteData } from '../../types';
import { ContactSection } from '../ContactSection';
import { EngineeringPillars } from '../EngineeringPillars';
import { FAQSection } from '../FAQSection';
import { Footer } from '../Footer';
import { Hero } from '../Hero';
import { LegalPage } from '../LegalPage';
import { Navbar } from '../Navbar';
import { AppCard, AppDetailBody, ProductSection } from '../ProductSection';
import { StorePresence } from '../StorePresence';

export type PreviewViewMode = 'home' | 'app-card' | 'legal';
export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';

export interface LivePreviewTarget {
  mode: PreviewViewMode;
  appId?: string;
  route?: string;
  isDraftHidden?: boolean;
  label?: string;
}

interface PreviewSurfaceProps {
  previewData: SiteData;
  initialTarget: LivePreviewTarget;
  heightClass?: string;
  allowRoutePicker?: boolean;
}

const VIEWPORT_WIDTH: Record<PreviewViewport, string> = {
  desktop: 'w-full',
  tablet: 'w-[768px] max-w-full',
  mobile: 'w-[390px] max-w-full',
};

const PreviewCanvasInner: React.FC<{
  viewMode: PreviewViewMode;
  focusedAppId?: string;
  currentRoute: string;
  onNavigate: (route: PageRoute, anchor?: string) => void;
  onScrollToSection: (id: string) => void;
}> = ({ viewMode, focusedAppId, currentRoute, onNavigate, onScrollToSection }) => {
  const { siteData, aliasRules, findLegalTarget } = useSiteData();
  const canonicalRoute = normalizeRoutePath(currentRoute, aliasRules);
  const legalTarget =
    viewMode === 'legal' ? findLegalTarget(canonicalRoute) : null;

  const focusedApp =
    siteData.apps.find((a) => a.id === focusedAppId) ?? siteData.apps[0] ?? null;

  if (viewMode === 'app-card') {
    if (!focusedApp) {
      return (
        <div className="p-10 text-center text-sm text-muted">
          Chưa có dữ liệu ứng dụng để xem trước.
        </div>
      );
    }

    return (
      <div className="bg-paper text-ink p-5 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start">
          <div className="space-y-2.5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-accent font-medium">
              1. Thẻ App trên trang chủ (Our apps)
            </p>
            <div className="rounded-2xl border border-line bg-paper p-5">
              <AppCard
                app={focusedApp}
                onOpenDetail={() => {}}
                navigate={onNavigate}
                disableAnimation
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-accent font-medium">
              2. Popup chi tiết (khi bấm Details / ảnh bìa)
            </p>
            <div className="rounded-2xl border border-line bg-paper p-6 sm:p-7 shadow-sm relative">
              <AppDetailBody app={focusedApp} navigate={onNavigate} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const appDocuments: AppDocumentGroup | undefined =
    legalTarget?.kind === 'app'
      ? {
          appId: legalTarget.group.appId,
          appName: legalTarget.group.appName,
          pages: legalTarget.group.pages,
        }
      : undefined;

  return (
    <div className="min-h-full bg-paper text-ink flex flex-col">
      <Navbar
        embedded
        isAppDocument={legalTarget?.kind === 'app'}
        navigate={onNavigate}
        scrollToSection={onScrollToSection}
      />

      <main className="flex-1 overflow-x-hidden">
        {viewMode === 'home' && (
          <>
            <Hero compactTop onExploreApps={() => onScrollToSection('products')} />
            <ProductSection navigate={onNavigate} />
            <StorePresence />
            <EngineeringPillars />
            <FAQSection />
            <ContactSection />
          </>
        )}

        {viewMode === 'legal' && legalTarget?.kind === 'studio' && (
          <LegalPage
            compactTop
            title={legalTarget.page.title}
            document={legalTarget.page.document}
            navigate={onNavigate}
          />
        )}

        {viewMode === 'legal' && legalTarget?.kind === 'app' && (
          <LegalPage
            compactTop
            title={legalTarget.page.title}
            eyebrow={legalTarget.group.appName}
            document={legalTarget.page.document}
            documentNav={legalTarget.group.pages}
            currentRoute={legalTarget.page.route}
            navigate={onNavigate}
          />
        )}

        {viewMode === 'legal' && !legalTarget && (
          <div className="max-w-3xl mx-auto px-6 py-16">
            <p className="text-sm uppercase tracking-[0.18em] text-accent font-medium">404</p>
            <h2 className="font-serif text-4xl mt-2">Không tìm thấy trang pháp lý</h2>
            <p className="text-muted mt-3 text-sm">
              Route <code className="font-mono text-ink">{canonicalRoute}</code> chưa tồn tại trong bản nháp hiện tại.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="mt-6 px-5 py-2 rounded-full bg-ink text-paper text-sm hover:bg-accent transition-colors"
            >
              Xem trang chủ (/)
            </button>
          </div>
        )}
      </main>

      <Footer
        appDocuments={appDocuments}
        showAppDirectory={viewMode === 'home'}
        navigate={onNavigate}
        scrollToSection={onScrollToSection}
      />
    </div>
  );
};

export const PreviewSurface: React.FC<PreviewSurfaceProps> = ({
  previewData,
  initialTarget,
  heightClass = 'h-[72vh]',
  allowRoutePicker = true,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<PreviewViewMode>(initialTarget.mode);
  const [currentRoute, setCurrentRoute] = useState<string>(
    initialTarget.route || (initialTarget.mode === 'legal' ? '/policy' : '/')
  );
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');

  useEffect(() => {
    setViewMode(initialTarget.mode);
    setCurrentRoute(
      initialTarget.route || (initialTarget.mode === 'legal' ? '/policy' : '/')
    );
  }, [initialTarget.mode, initialTarget.route, initialTarget.appId]);

  const legalRoutes = useMemo(() => {
    const items: Array<{ route: string; label: string }> = [];
    for (const page of previewData.studioLegalPages) {
      items.push({
        route: page.route,
        label: `Studio: ${page.title} (${page.route})`,
      });
    }
    for (const group of previewData.appLegalGroups) {
      for (const page of group.pages) {
        items.push({
          route: page.route,
          label: `${group.appName}: ${page.title} (${page.route})`,
        });
      }
    }
    return items;
  }, [previewData.studioLegalPages, previewData.appLegalGroups]);

  const scrollInsidePreview = (id: string) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const escaped = id.replace(/[^a-zA-Z0-9_-]/g, '');
    const el = container.querySelector<HTMLElement>(`#${escaped}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePreviewNavigate = (route: PageRoute, anchor?: string) => {
    if (route === '/') {
      setViewMode('home');
      setCurrentRoute('/');
      if (anchor) {
        setTimeout(() => scrollInsidePreview(anchor), 80);
      } else {
        scrollContainerRef.current?.scrollTo({ top: 0 });
      }
      return;
    }

    setCurrentRoute(route);
    setViewMode('legal');
    if (anchor) {
      setTimeout(() => scrollInsidePreview(anchor), 80);
    } else {
      scrollContainerRef.current?.scrollTo({ top: 0 });
    }
  };

  const handlePreviewScrollSection = (id: string) => {
    if (viewMode !== 'home') {
      setViewMode('home');
      setCurrentRoute('/');
      setTimeout(() => scrollInsidePreview(id), 80);
      return;
    }
    scrollInsidePreview(id);
  };

  const firstAppLegalRoute = useMemo(() => {
    if (initialTarget.route) return initialTarget.route;
    if (initialTarget.appId) {
      const grp = previewData.appLegalGroups.find(
        (g) => g.appId === initialTarget.appId || g.id === initialTarget.appId
      );
      if (grp?.pages[0]?.route) return grp.pages[0].route;
    }
    return legalRoutes[0]?.route || '/policy';
  }, [initialTarget.appId, initialTarget.route, previewData.appLegalGroups, legalRoutes]);

  const displayedUrl =
    viewMode === 'home' || viewMode === 'app-card'
      ? 'https://masterdev13.netlify.app/'
      : `https://masterdev13.netlify.app${currentRoute}`;

  return (
    <div className="space-y-3">
      {/* Preview Toolbar */}
      <div className="rounded-xl border border-line bg-paper-2/50 p-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {initialTarget.appId && (
            <button
              type="button"
              onClick={() => setViewMode('app-card')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                viewMode === 'app-card'
                  ? 'bg-ink text-paper'
                  : 'border border-line bg-paper text-muted hover:text-ink'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Thẻ App &amp; Popup
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setViewMode('home');
              setCurrentRoute('/');
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              viewMode === 'home'
                ? 'bg-ink text-paper'
                : 'border border-line bg-paper text-muted hover:text-ink'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Trang chủ (/)
          </button>

          {legalRoutes.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const targetRoute =
                  viewMode === 'legal' ? currentRoute : firstAppLegalRoute;
                setCurrentRoute(targetRoute);
                setViewMode('legal');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                viewMode === 'legal'
                  ? 'bg-ink text-paper'
                  : 'border border-line bg-paper text-muted hover:text-ink'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Trang Legal
            </button>
          )}

          {allowRoutePicker && legalRoutes.length > 0 && (
            <select
              value={viewMode === 'legal' ? currentRoute : ''}
              onChange={(e) => {
                if (!e.target.value) return;
                setCurrentRoute(e.target.value);
                setViewMode('legal');
              }}
              className="rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs max-w-[230px] focus:outline-none focus:border-ink"
              title="Chọn trang Legal để xem trước"
            >
              <option value="">-- Nhảy tới trang Legal --</option>
              {legalRoutes.map((item) => (
                <option key={item.route} value={item.route}>
                  {item.label}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {initialTarget.isDraftHidden && (
            <span className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[11px] font-medium text-amber-800">
              Đang xem bản nháp (đang tắt công khai)
            </span>
          )}

          <span className="hidden lg:inline-block rounded-lg border border-line bg-paper px-2.5 py-1 text-[11px] font-mono text-muted max-w-[260px] truncate">
            {displayedUrl}
          </span>

          <div className="inline-flex rounded-lg border border-line bg-paper p-0.5">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              title="Desktop"
              className={`p-1.5 rounded-md transition-colors ${
                viewport === 'desktop' ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('tablet')}
              title="Tablet (768px)"
              className={`p-1.5 rounded-md transition-colors ${
                viewport === 'tablet' ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
              }`}
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              title="Mobile (390px)"
              className={`p-1.5 rounded-md transition-colors ${
                viewport === 'mobile' ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Rendered Viewport Frame */}
      <div className="rounded-xl border border-line bg-ink/5 p-2 sm:p-3 overflow-hidden">
        <div
          ref={scrollContainerRef}
          className={`mx-auto ${VIEWPORT_WIDTH[viewport]} ${heightClass} overflow-y-auto rounded-lg border border-line bg-paper shadow-sm transition-all`}
        >
          <SiteDataPreviewProvider data={previewData}>
            <PreviewCanvasInner
              viewMode={viewMode}
              focusedAppId={initialTarget.appId}
              currentRoute={currentRoute}
              onNavigate={handlePreviewNavigate}
              onScrollToSection={handlePreviewScrollSection}
            />
          </SiteDataPreviewProvider>
        </div>
      </div>
    </div>
  );
};

interface LivePreviewModalProps {
  open: boolean;
  title?: string;
  previewData: SiteData;
  initialTarget: LivePreviewTarget;
  onClose: () => void;
}

export const LivePreviewModal: React.FC<LivePreviewModalProps> = ({
  open,
  title = 'Xem trước trang thực tế',
  previewData,
  initialTarget,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl rounded-2xl border border-line bg-paper p-4 sm:p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-2 rounded-xl bg-paper-2 border border-line text-accent shrink-0">
              <Eye className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h3 className="font-serif text-2xl truncate">{title}</h3>
              <p className="text-xs text-muted truncate">
                Hiển thị giao diện thật với dữ liệu nháp hiện tại — bạn có thể bấm thử liên kết Legal, lọc danh mục hoặc đổi kích thước màn hình.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full border border-line text-muted hover:text-ink hover:border-ink transition-colors shrink-0"
            aria-label="Đóng xem trước"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <PreviewSurface
          previewData={previewData}
          initialTarget={initialTarget}
          heightClass="h-[74vh]"
        />
      </div>
    </div>
  );
};
