import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PageRoute } from './types';
import db from './data/db.json';
import { SHOW_OUR_APPS, appsSection } from './config';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProductSection } from './components/ProductSection';
import { StorePresence } from './components/StorePresence';
import { EngineeringPillars } from './components/EngineeringPillars';
import { FAQSection } from './components/FAQSection';
import { ContactSection } from './components/ContactSection';
import { LegalPage } from './components/LegalPage';
import { Footer } from './components/Footer';
import { appDocumentGroups } from './data/appDocuments';
import { getPageRoute } from './routes';

type DocumentLanguage = 'en' | 'vi';

function rememberPottoLanguage(language: DocumentLanguage) {
  try {
    window.localStorage.setItem('potto-lang', language);
  } catch {
    // Language selection also works without persistent storage.
  }
}

function getPottoLanguage(): DocumentLanguage {
  const requested = new URLSearchParams(window.location.search).get('lang');
  if (requested === 'en' || requested === 'vi') {
    rememberPottoLanguage(requested);
    return requested;
  }
  try {
    const preference = window.localStorage.getItem('potto-lang');
    if (preference === 'en' || preference === 'vi') return preference;
  } catch {
    // Language is still selectable when browser storage is unavailable.
  }
  return navigator.language.toLowerCase().startsWith('vi') ? 'vi' : 'en';
}

export default function App({ initialRoute }: { initialRoute: PageRoute }) {
  const [currentRoute, setCurrentRoute] = useState(initialRoute);
  const [documentLanguage, setDocumentLanguage] = useState<DocumentLanguage>('en');
  const reduceMotion = useReducedMotion();
  const appDocuments = appDocumentGroups.find(({ pages }) =>
    pages.some((page) => page.route === currentRoute)
  );
  const appPage = appDocuments?.pages.find((page) => page.route === currentRoute);
  const hasVietnamese = !!appPage?.vietnamese;
  const localizedPage = documentLanguage === 'vi' ? appPage?.vietnamese ?? appPage : appPage;
  const pageTitle = appDocuments && localizedPage
    ? `${appDocuments.appName} ${localizedPage.title}`
    : 'Master Dev - Mobile App Studio';

  useEffect(() => {
    if (hasVietnamese) setDocumentLanguage(getPottoLanguage());
  }, [hasVietnamese]);

  useEffect(() => {
    const handleLocationChange = () => {
      const route = getPageRoute(window.location.pathname, window.location.hash);
      const language = new URLSearchParams(window.location.search).get('lang');
      if (route.startsWith('/potto') && (language === 'en' || language === 'vi')) {
        setDocumentLanguage(language);
        rememberPottoLanguage(language);
      }
      if (route !== currentRoute) {
        setCurrentRoute(route);
        window.scrollTo({ top: 0 });
      }
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, [currentRoute]);

  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);

  const selectDocumentLanguage = (language: DocumentLanguage) => {
    setDocumentLanguage(language);
    rememberPottoLanguage(language);
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', language);
      try {
        window.history.replaceState(window.history.state, '', url);
      } catch {
        // Embedded previews may restrict history updates.
      }
    }
  };

  const navigate = (route: PageRoute) => {
    setCurrentRoute(route);
    try {
      window.history.pushState({}, '', route);
    } catch {
      // Fallback for sandboxed iframes that may restrict pushState
      window.location.hash = route;
    }
    window.scrollTo({ top: 0 });
  };

  const scrollToSection = (id: string) => {
    const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    if (currentRoute !== '/') {
      navigate('/');
      setTimeout(scroll, 100);
    } else {
      scroll();
    }
  };

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      <Navbar isAppDocument={!!appPage} navigate={navigate} scrollToSection={scrollToSection} />

      <main className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentRoute}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {currentRoute === '/' && (
              <>
                <Hero onExploreApps={() => scrollToSection(appsSection.id)} />
                {SHOW_OUR_APPS && <ProductSection />}
                <StorePresence />
                <EngineeringPillars />
                <FAQSection />
                <ContactSection />
              </>
            )}

            {currentRoute === '/policy' && (
              <LegalPage title="Privacy Policy" document={db.policyDocument} navigate={navigate} />
            )}

            {currentRoute === '/terms' && (
              <LegalPage title="Terms of Service" document={db.termsDocument} navigate={navigate} />
            )}

            {currentRoute === '/child-safety-standards' && (
              <LegalPage
                title="Child Safety Standards"
                document={db.childSafetyStandardsDocument}
                navigate={navigate}
              />
            )}

            {appDocuments && localizedPage && (
              <LegalPage
                title={localizedPage.title}
                eyebrow={appDocuments.appName}
                document={localizedPage.document}
                documentNav={appDocuments.pages.map((page) => ({
                  route: page.route,
                  label: documentLanguage === 'vi' ? page.vietnamese?.label ?? page.label : page.label,
                }))}
                currentRoute={currentRoute}
                navigate={navigate}
                language={hasVietnamese ? documentLanguage : undefined}
                onLanguageChange={hasVietnamese ? selectDocumentLanguage : undefined}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer appDocuments={appDocuments} navigate={navigate} scrollToSection={scrollToSection} />
    </div>
  );
}
