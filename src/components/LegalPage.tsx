import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { DocumentNavItem, LegalDocument, PageRoute } from '../types';
import { Reveal } from './Reveal';

interface LegalPageProps {
  title: string;
  document: LegalDocument;
  navigate: (route: PageRoute) => void;
  currentRoute?: PageRoute;
  eyebrow?: string;
  documentNav?: DocumentNavItem[];
  language?: 'en' | 'vi';
  onLanguageChange?: (language: 'en' | 'vi') => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({
  title,
  document: doc,
  navigate,
  currentRoute,
  eyebrow,
  documentNav,
  language,
  onLanguageChange,
}) => {
  const reduceMotion = useReducedMotion();
  const isVietnamese = language === 'vi';
  const dateParts = [
    doc.lastUpdated ? `${isVietnamese ? 'Cập nhật lần cuối:' : 'Last updated'} ${doc.lastUpdated}` : null,
    doc.effectiveDate ? `${isVietnamese ? 'Có hiệu lực:' : 'Effective'} ${doc.effectiveDate}` : null,
  ].filter(Boolean);

  return (
    <article className="pt-32 pb-24" lang={language}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="no-print flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              navigate('/');
            }}
            className="inline-flex w-fit items-center gap-2 text-sm text-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {isVietnamese ? 'Quay về Master Dev' : 'Back to Master Dev'}
          </a>

          {documentNav && documentNav.length > 0 && (
            <nav aria-label={`${eyebrow ?? 'App'} documents`}>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {documentNav.map((item) => {
                  const isActive = item.route === currentRoute;
                  return (
                    <li key={item.route}>
                      <a
                        href={item.route}
                        onClick={(event) => {
                          event.preventDefault();
                          navigate(item.route);
                        }}
                        aria-current={isActive ? 'page' : undefined}
                        className={`border-b pb-1 transition-colors ${
                          isActive
                            ? 'border-ink text-ink'
                            : 'border-transparent text-muted hover:text-ink'
                        }`}
                      >
                        {item.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </div>

        <motion.header
          initial={reduceMotion || documentNav ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 pb-10 border-b border-line"
        >
          {eyebrow && (
            <p className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-accent">
              {eyebrow}
            </p>
          )}
          <h1 className="font-serif text-5xl sm:text-7xl tracking-tight">{title}</h1>
          {dateParts.length > 0 && <p className="mt-4 text-sm text-muted">{dateParts.join(' · ')}</p>}
          {onLanguageChange && (
            <div className="no-print mt-6 flex w-fit rounded-full border border-line p-1 text-sm" role="group" aria-label={isVietnamese ? 'Ngôn ngữ' : 'Language'}>
              {(['en', 'vi'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  lang={option}
                  aria-pressed={language === option}
                  onClick={() => onLanguageChange(option)}
                  className={`rounded-full px-3 py-1.5 transition-colors ${language === option ? 'bg-ink text-paper' : 'text-muted hover:text-ink'}`}
                >
                  {option === 'vi' ? 'Tiếng Việt' : 'English'}
                </button>
              ))}
            </div>
          )}
        </motion.header>

        <div className={`mt-12 grid gap-12 ${doc.sections.length > 0 ? 'lg:grid-cols-[14rem_minmax(0,1fr)]' : ''}`}>
          {doc.sections.length > 0 && (
            <nav className="no-print hidden lg:block" aria-label={isVietnamese ? 'Mục lục' : 'Contents'}>
              <ul className="sticky top-24 space-y-2 text-sm text-muted">
                {doc.sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`} className="hover:text-ink transition-colors">
                      {section.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <Reveal className="min-w-0 max-w-2xl" animateOnEnter={!documentNav}>
            <div className="space-y-4 text-lg leading-relaxed">{doc.introduction}</div>

            {doc.sections.map((section) => (
              <section key={section.id} id={section.id} className="mt-12 scroll-mt-24">
                <h2 id={`${section.id}-title`} className="text-xl font-medium">{section.title}</h2>
                <div className="mt-3 space-y-4 text-muted leading-relaxed whitespace-pre-line">
                  {section.content}
                </div>
              </section>
            ))}

            <p className="mt-16 pt-8 border-t border-line text-muted">
              {isVietnamese ? 'Bạn có câu hỏi về tài liệu này? Email ' : 'Questions about this document? Email '}
              <a href={`mailto:${doc.contactEmail}`} className="text-ink underline underline-offset-4">
                {doc.contactEmail}
              </a>
              .
            </p>
          </Reveal>
        </div>
      </div>
    </article>
  );
};
