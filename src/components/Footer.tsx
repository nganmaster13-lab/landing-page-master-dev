import React from 'react';
import db from '../data/db.json';
import { appsSection } from '../config';
import { AppDocumentGroup, AppProduct, PageRoute } from '../types';
import { Reveal } from './Reveal';

const products = db.products as AppProduct[];
const studioLinks: { route: PageRoute; label: string }[] = [
  { route: '/policy', label: 'Privacy Policy' },
  { route: '/terms', label: 'Terms of Service' },
  { route: '/child-safety-standards', label: 'Child Safety Standards' },
];

interface FooterProps {
  appDocuments?: AppDocumentGroup;
  navigate: (route: PageRoute) => void;
  scrollToSection: (id: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ appDocuments, navigate, scrollToSection }) => {
  const year = new Date().getFullYear();
  const documentLinks = appDocuments
    ? appDocuments.pages.map(({ route, title }) => ({
        route,
        label: `${appDocuments.appName} ${title}`,
      }))
    : studioLinks;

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
      <Reveal className="max-w-6xl mx-auto px-5 sm:px-8 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4" distance={16} animateOnEnter={!appDocuments}>
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3">
            <img
              src="/brand/master-dev-mark.png"
              alt=""
              className="h-11 w-11 object-contain"
            />
            <p className="font-serif text-3xl text-ink">{db.company.name}</p>
          </div>
          <a href={`mailto:${db.company.email}`} className={`block mt-3 ${linkClass}`}>
            {db.company.email}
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
            {products.flatMap((app) => [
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

      <Reveal className="max-w-6xl mx-auto px-5 sm:px-8 pb-10 text-xs leading-relaxed space-y-2" delay={0.06} distance={12} animateOnEnter={!appDocuments}>
        <p>
          © {year} {db.company.legalName}
        </p>
        <p className="max-w-3xl opacity-80">
          Apple, the Apple logo, iPhone, iPad and App Store are trademarks of Apple Inc., registered in the U.S.
          and other countries. Google Play and the Google Play logo are trademarks of Google LLC.
        </p>
      </Reveal>
    </footer>
  );
};
