import React, { Suspense, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SHOW_OUR_APPS, appsSection } from './config';
import { SiteDataProvider, useSiteData } from './context/SiteDataContext';
import { ContactSection } from './components/ContactSection';
import { EngineeringPillars } from './components/EngineeringPillars';
import { FAQSection } from './components/FAQSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { LegalPage } from './components/LegalPage';
import { Navbar } from './components/Navbar';
import { ProductSection } from './components/ProductSection';
import { StorePresence } from './components/StorePresence';
import { getPageRoute, normalizeRoutePath } from './routes';
import type { AppDocumentGroup, PageRoute } from './types';

const AdminPage = React.lazy(() => import('./components/admin/AdminPage'));

function AppShell({ initialRoute }: { initialRoute: PageRoute }) {
  const [currentRoute, setCurrentRoute] = useState(initialRoute);
  const reduceMotion = useReducedMotion();
  const { siteData, aliasRules, isLoadingRemote, findLegalTarget } = useSiteData();

  const canonicalRoute = normalizeRoutePath(currentRoute, aliasRules);
  const isAdminRoute = canonicalRoute === '/admin';
  const legalTarget = !isAdminRoute && canonicalRoute !== '/' ? findLegalTarget(canonicalRoute) : null;
  const deferLegalRender = !isAdminRoute && canonicalRoute !== '/' && isLoadingRemote;

  const appDocuments: AppDocumentGroup | undefined =
    !deferLegalRender && legalTarget?.kind === 'app'
      ? {
          appId: legalTarget.group.appId,
          appName: legalTarget.group.appName,
          pages: legalTarget.group.pages,
        }
      : undefined;

  const { company, brandLogoUrl } = siteData.settings;
  const pageTitle = isAdminRoute
    ? `Admin — ${company.name}`
    : deferLegalRender
      ? company.name
      : legalTarget?.kind === 'app'
        ? `${legalTarget.group.appName} ${legalTarget.page.title}`
        : legalTarget?.kind === 'studio'
          ? `${legalTarget.page.title} — ${company.name}`
          : `${company.name} - Mobile App Studio`;

  useEffect(() => {
    const handleLocationChange = () => {
      const route = getPageRoute(window.location.pathname, window.location.hash, aliasRules);
      if (route !== canonicalRoute) {
        setCurrentRoute(route);
        if (!window.location.hash || window.location.hash.startsWith('#/')) {
          window.scrollTo({ top: 0 });
        }
      }
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, [aliasRules, canonicalRoute]);

  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);

  useEffect(() => {
    if (!brandLogoUrl) return;
    const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (iconLink && iconLink.getAttribute('href') !== brandLogoUrl) {
      iconLink.href = brandLogoUrl;
    }
  }, [brandLogoUrl]);

  const navigate = (route: PageRoute, anchor?: string) => {
    const nextRoute = normalizeRoutePath(route, aliasRules);
    const targetUrl = anchor ? `${nextRoute}#${anchor}` : nextRoute;
    setCurrentRoute(nextRoute);
    try {
      window.history.pushState({}, '', targetUrl);
    } catch {
      window.location.hash = targetUrl;
    }
    if (anchor) {
      setTimeout(() => {
        document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      window.scrollTo({ top: 0 });
    }
  };

  const scrollToSection = (id: string) => {
    const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    if (canonicalRoute !== '/') {
      navigate('/');
      setTimeout(scroll, 120);
    } else {
      scroll();
    }
  };

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-paper text-ink flex items-center justify-center p-6 text-sm text-muted">
            Đang tải trang quản trị...
          </div>
        }
      >
        <AdminPage navigate={navigate} />
      </Suspense>
    );
  }

  const isUnknownRoute = canonicalRoute !== '/' && !deferLegalRender && !legalTarget;

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      <Navbar
        isAppDocument={!deferLegalRender && legalTarget?.kind === 'app'}
        navigate={navigate}
        scrollToSection={scrollToSection}
      />

      <main className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={canonicalRoute}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {canonicalRoute === '/' && (
              <>
                <Hero onExploreApps={() => scrollToSection(appsSection.id)} />
                {SHOW_OUR_APPS && <ProductSection navigate={navigate} />}
                <StorePresence />
                <EngineeringPillars />
                <FAQSection />
                <ContactSection />
              </>
            )}

            {deferLegalRender && (
              <article className="pt-32 pb-24 max-w-6xl mx-auto px-5 sm:px-8" aria-busy="true">
                <div className="h-4 w-32 rounded bg-paper-2 animate-pulse" />
                <div className="mt-8 pb-10 border-b border-line space-y-4">
                  <div className="h-3.5 w-36 rounded bg-paper-2 animate-pulse" />
                  <div className="h-14 w-2/3 max-w-md rounded bg-paper-2 animate-pulse" />
                  <div className="h-4 w-48 rounded bg-paper-2 animate-pulse" />
                </div>
                <div className="mt-12 grid gap-12 lg:grid-cols-[14rem_minmax(0,1fr)]">
                  <div className="hidden lg:block space-y-2.5">
                    <div className="h-3.5 w-32 rounded bg-paper-2 animate-pulse" />
                    <div className="h-3.5 w-40 rounded bg-paper-2 animate-pulse" />
                    <div className="h-3.5 w-28 rounded bg-paper-2 animate-pulse" />
                    <div className="h-3.5 w-36 rounded bg-paper-2 animate-pulse" />
                  </div>
                  <div className="max-w-2xl space-y-4">
                    <div className="h-5 w-full rounded bg-paper-2 animate-pulse" />
                    <div className="h-5 w-5/6 rounded bg-paper-2 animate-pulse" />
                    <div className="h-5 w-3/4 rounded bg-paper-2 animate-pulse" />
                    <div className="pt-6 space-y-3">
                      <div className="h-6 w-48 rounded bg-paper-2 animate-pulse" />
                      <div className="h-4 w-full rounded bg-paper-2 animate-pulse" />
                      <div className="h-4 w-11/12 rounded bg-paper-2 animate-pulse" />
                      <div className="h-4 w-4/5 rounded bg-paper-2 animate-pulse" />
                    </div>
                  </div>
                </div>
              </article>
            )}

            {!deferLegalRender && legalTarget?.kind === 'studio' && (
              <LegalPage
                title={legalTarget.page.title}
                document={legalTarget.page.document}
                navigate={navigate}
              />
            )}

            {!deferLegalRender && legalTarget?.kind === 'app' && (
              <LegalPage
                title={legalTarget.page.title}
                eyebrow={legalTarget.group.appName}
                document={legalTarget.page.document}
                documentNav={legalTarget.group.pages}
                currentRoute={legalTarget.page.route}
                navigate={navigate}
              />
            )}

            {isUnknownRoute && (
              <section className="pt-36 pb-28 max-w-3xl mx-auto px-5 sm:px-8">
                <div>
                  <p className="text-sm uppercase tracking-[0.18em] text-accent font-medium">404</p>
                  <h1 className="font-serif text-5xl sm:text-6xl tracking-tight mt-3">
                    Page not found
                  </h1>
                  <p className="text-muted mt-4 leading-relaxed">
                    The page <code className="rounded bg-paper-2 px-1.5 py-0.5 font-mono text-sm text-ink">{canonicalRoute}</code> does not exist or has not been published yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="mt-8 px-6 py-2.5 rounded-full bg-ink text-paper text-sm hover:bg-accent transition-colors"
                  >
                    Back to {company.name}
                  </button>
                </div>
              </section>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer
        appDocuments={appDocuments}
        showAppDirectory={canonicalRoute === '/'}
        navigate={navigate}
        scrollToSection={scrollToSection}
      />
    </div>
  );
}

export default function App({ initialRoute }: { initialRoute: PageRoute }) {
  return (
    <SiteDataProvider>
      <AppShell initialRoute={initialRoute} />
    </SiteDataProvider>
  );
}
