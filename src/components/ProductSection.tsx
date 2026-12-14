import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Star, X } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import type { AppProduct, PageRoute } from '../types';
import { AppLegalLinks } from './AppLegalLinks';

function ProductLegalLinks({
  app,
  navigate,
}: {
  app: AppProduct;
  navigate?: (route: PageRoute, anchor?: string) => void;
}) {
  const { appLegalDirectory } = useSiteData();
  const documents = appLegalDirectory.find(({ appId }) => appId === app.id);
  if (!documents) return null;

  return (
    <nav aria-label={`${app.name} legal and support`} className="mt-4 border-t border-line pt-2">
      <AppLegalLinks links={documents.links} navigate={navigate} />
    </nav>
  );
}

const StoreLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1 hover:text-accent transition-colors"
  >
    {children}
    <ArrowUpRight className="w-3.5 h-3.5" />
  </a>
);

interface ProductSectionProps {
  navigate?: (route: PageRoute, anchor?: string) => void;
}

export const ProductSection: React.FC<ProductSectionProps> = ({ navigate }) => {
  const { publishedApps } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeApp, setActiveApp] = useState<AppProduct | null>(null);
  const reduceMotion = useReducedMotion();

  const categories = useMemo(
    () => [
      { id: 'all', label: 'All' },
      ...Array.from(new Set(publishedApps.map((app) => app.category).filter(Boolean))).map(
        (category) => ({
          id: category,
          label: category,
        })
      ),
    ],
    [publishedApps]
  );

  useEffect(() => {
    if (selectedCategory !== 'all' && !categories.some((c) => c.id === selectedCategory)) {
      setSelectedCategory('all');
    }
  }, [categories, selectedCategory]);

  useEffect(() => {
    if (!activeApp) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setActiveApp(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeApp]);

  const filteredProducts = useMemo(
    () =>
      publishedApps.filter(
        (app) => selectedCategory === 'all' || app.category === selectedCategory
      ),
    [publishedApps, selectedCategory]
  );

  return (
    <section id="products" className="py-20 md:py-28 border-t border-line scroll-mt-16">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div>
            <h2 className="font-serif text-5xl sm:text-6xl tracking-tight">Our apps</h2>
            <p className="text-muted mt-3 max-w-md">
              A handful of apps we design, build and keep updating ourselves.
            </p>
          </div>

          {publishedApps.length > 1 && (
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`pb-0.5 border-b transition-colors ${
                    selectedCategory === cat.id
                      ? 'border-ink text-ink'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div
          layout
          className={`grid grid-cols-1 gap-x-10 gap-y-16 ${
            publishedApps.length > 1 ? 'md:grid-cols-2' : 'max-w-4xl'
          }`}
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((app, index) => (
              <motion.article
                layout
                key={app.id}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.55,
                  delay: reduceMotion ? 0 : index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <motion.button
                  type="button"
                  onClick={() => setActiveApp(app)}
                  className="block w-full aspect-[2/1] rounded-lg overflow-hidden bg-paper-2"
                  aria-label={`More about ${app.name}`}
                  whileHover={reduceMotion ? undefined : { y: -5 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.99 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                >
                  <motion.img
                    src={app.coverImage}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    whileHover={reduceMotion ? undefined : { scale: 1.035 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  />
                </motion.button>

                <div className="mt-5 flex items-start gap-4">
                  <img
                    src={app.icon}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-[12px] object-cover shrink-0 bg-paper-2"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-xl font-medium">{app.name}</h3>
                      {app.rating ? (
                        <span className="flex items-center gap-1 text-sm text-muted shrink-0">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          {app.rating}
                        </span>
                      ) : app.downloads ? (
                        <span className="text-sm text-muted shrink-0">{app.downloads} installs</span>
                      ) : null}
                    </div>
                    <p className="text-sm text-muted">{app.category} · {app.platforms.join(', ')}</p>
                  </div>
                </div>

                <p className="mt-4 leading-relaxed">{app.tagline}</p>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                  {app.appStoreUrl && <StoreLink href={app.appStoreUrl}>App Store</StoreLink>}
                  {app.googlePlayUrl && <StoreLink href={app.googlePlayUrl}>Google Play</StoreLink>}
                  <button
                    type="button"
                    onClick={() => setActiveApp(app)}
                    className="text-muted hover:text-ink underline underline-offset-4 decoration-line"
                  >
                    Details
                  </button>
                </div>
                <ProductLegalLinks app={app} navigate={navigate} />
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <AnimatePresence>
        {activeApp && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6 bg-ink/40"
            onClick={() => setActiveApp(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.22 }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={activeApp.name}
              onClick={(e) => e.stopPropagation()}
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 30, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: reduceMotion ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="bg-paper w-full sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl p-6 sm:p-8 relative"
            >
              <button
                type="button"
                onClick={() => setActiveApp(null)}
                className="absolute top-4 right-4 p-2 text-muted hover:text-ink"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-4 pr-8">
                <img
                  src={activeApp.icon}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-[14px] object-cover bg-paper-2"
                />
                <div>
                  <h3 className="font-serif text-3xl leading-tight">{activeApp.name}</h3>
                  <p className="text-sm text-muted">{activeApp.category}</p>
                </div>
              </div>

              <dl className={`mt-6 grid border-y border-line text-sm ${activeApp.downloads ? 'grid-cols-3' : 'grid-cols-2'}`}>
                {activeApp.downloads && (
                  <div className="py-3">
                    <dt className="text-muted">Installs</dt>
                    <dd>{activeApp.downloads}</dd>
                  </div>
                )}
                <div className={`py-3 ${activeApp.downloads ? 'border-l border-line pl-4' : ''}`}>
                  <dt className="text-muted">Version</dt>
                  <dd>{activeApp.version ?? '—'}</dd>
                </div>
                <div className="py-3 border-l border-line pl-4">
                  <dt className="text-muted">Updated</dt>
                  <dd>{activeApp.updatedOn ?? '—'}</dd>
                </div>
              </dl>

              <p className="mt-6 leading-relaxed">{activeApp.description}</p>

              {activeApp.screenshot && (
                <img
                  src={activeApp.screenshot}
                  alt={`${activeApp.name} app preview`}
                  referrerPolicy="no-referrer"
                  className="mt-6 w-full rounded-xl bg-paper-2"
                />
              )}

              <ul className="mt-6 space-y-2 text-[15px]">
                {activeApp.highlights.map((hl) => (
                  <li key={hl} className="flex gap-3">
                    <span className="text-accent">—</span>
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                {activeApp.appStoreUrl && (
                  <a
                    href={activeApp.appStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-full bg-ink text-paper text-sm hover:bg-accent transition-colors"
                  >
                    App Store
                  </a>
                )}
                {activeApp.googlePlayUrl && (
                  <a
                    href={activeApp.googlePlayUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-full border border-ink text-sm hover:bg-ink hover:text-paper transition-colors"
                  >
                    Get it on Google Play
                  </a>
                )}
              </div>
              <ProductLegalLinks
                app={activeApp}
                navigate={
                  navigate
                    ? (route, anchor) => {
                        setActiveApp(null);
                        navigate(route, anchor);
                      }
                    : undefined
                }
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
