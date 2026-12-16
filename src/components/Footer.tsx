import React from 'react';
import { appsSection } from '../config';
import { useSiteData } from '../context/SiteDataContext';
import type { AppDocumentGroup, PageRoute } from '../types';
import { AppLegalLinks } from './AppLegalLinks';
import { Reveal } from './Reveal';

interface FooterProps {
  appDocuments?: AppDocumentGroup;
  showAppDirectory: boolean;
  navigate: (route: PageRoute, anchor?: string) => void;
  scrollToSection: (id: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  appDocuments,
  showAppDirectory,
  navigate,
  scrollToSection,
}) => {
  const { siteData, publishedApps, appLegalDirectory, isLoadingRemote } = useSiteData();
  const { company, brandLogoUrl } = siteData.settings;
  const year = new Date().getFullYear();

  const studioLinks = [...siteData.studioLegalPages]
    .filter((page) => page.showInFooter !== false)
    .sort((a, b) => a.order - b.order)
    .map((page) => ({ route: page.route, label: page.label || page.title }));

  const documentLinks = appDocuments
    ? appDocuments.pages.map(({ route, title }) => ({
        route,
        label: `${appDocuments.appName} ${title}`,
      }))
    : isLoadingRemote
      ? []
      : studioLinks.filter(({ route }) => !showAppDirectory || route !== '/child-safety-standards');

  const nav = (e: React.MouseEvent, route: PageRoute) => {
    e.preventDefault();
    navigate(route);
  };

  const section = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    scrollToSection(id);
  };

  const linkClass = 'hover:text-ink transition-colors';

  return (
    <footer className="border-t border-line text-sm text-muted">
      <Reveal
        className="max-w-6xl mx-auto px-5 sm:px-8 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4"
        distance={16}
        animateOnEnter={!appDocuments}
      >
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3">
            <img
              src={brandLogoUrl || '/brand/master-dev-mark.png'}
              alt=""
              referrerPolicy="no-referrer"
              className="h-11 w-11 object-contain"
            />
            <p className="font-serif text-3xl text-ink">{company.name}</p>
          </div>
          <a href={`mailto:${company.email}`} className={`block mt-3 ${linkClass}`}>
            {company.email}
          </a>
        </div>

        <div>
          <a
            href={`#${appsSection.id}`}
            onClick={(e) => section(e, appsSection.id)}
            className={`font-medium text-ink ${linkClass}`}
          >
            {appsSection.label}
          </a>
          <ul className="mt-3 space-y-2">
            {!isLoadingRemote &&
              publishedApps.flatMap((app) => [
                app.googlePlayUrl ? (
                  <li key={`${app.id}-google-play`}>
                    <a
                      href={app.googlePlayUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      {app.name} on Google Play
                    </a>
                  </li>
                ) : null,
                app.appStoreUrl ? (
                  <li key={`${app.id}-app-store`}>
                    <a
                      href={app.appStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      {app.name} on App Store
                    </a>
                  </li>
                ) : null,
              ])}
          </ul>
        </div>

        <ul className="space-y-2">
          {documentLinks.map(({ route, label }) => (
            <li key={route}>
              <a href={route} onClick={(e) => nav(e, route)} className={linkClass}>
                {label}
              </a>
            </li>
          ))}
          <li>
            <a href="#contact" onClick={(e) => section(e, 'contact')} className={linkClass}>
              Contact
            </a>
          </li>
        </ul>
      </Reveal>

      {showAppDirectory && isLoadingRemote && (
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pb-10" aria-busy="true">
          <div className="border-t border-line pt-8 space-y-4">
            <div className="h-4 w-40 rounded bg-paper-2 animate-pulse" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="h-4 w-32 rounded bg-paper-2 animate-pulse" />
                  <div className="h-3.5 w-48 rounded bg-paper-2 animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showAppDirectory && !isLoadingRemote && appLegalDirectory.length > 0 && (
        <nav aria-label="App legal and support" className="max-w-6xl mx-auto px-5 sm:px-8 pb-10">
          <div className="border-t border-line pt-8">
            <h2 className="mb-5 text-base font-medium text-ink">App legal &amp; support</h2>
            <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              {appLegalDirectory.map(({ appId, appName, links }) => (
                <li key={appId}>
                  <p className="font-medium text-ink">{appName}</p>
                  <AppLegalLinks links={links} navigate={navigate} />
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}

      <Reveal
        className="max-w-6xl mx-auto px-5 sm:px-8 pb-10 text-xs leading-relaxed space-y-2"
        delay={0.06}
        distance={12}
        animateOnEnter={!appDocuments}
      >
        <p>
          © {year} {company.legalName}
        </p>
        <p className="max-w-3xl opacity-80">
          Apple, the Apple logo, iPhone, iPad and App Store are trademarks of Apple Inc., registered in the U.S.
          and other countries. Google Play and the Google Play logo are trademarks of Google LLC.
        </p>
      </Reveal>
    </footer>
  );
};
