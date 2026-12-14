export interface CompanyInfo {
  name: string;
  legalName: string;
  badge: string;
  tagline: string;
  subtagline: string;
  email: string;
  location: string;
  founded: string;
  workingHours: string;
}

export interface StoreLinkConfig {
  name: string;
  shortName: string;
  url: string;
  isConfigured: boolean;
  placeholderNote: string;
  badgeLabel: string;
  storePlatform: string;
}

export interface StoresConfig {
  appStore: StoreLinkConfig;
  googlePlay: StoreLinkConfig;
}

export interface MetricItem {
  id: string;
  label: string;
  value: string;
  subtext: string;
}

export interface AppProduct {
  id: string;
  name: string;
  tagline: string;
  category: string;
  rating?: number;
  reviewsCount?: string;
  downloads?: string;
  platforms: string[];
  accentColor: string;
  isFlagship: boolean;
  icon: string;
  coverImage: string;
  screenshot?: string;
  description: string;
  highlights: string[];
  appStoreUrl?: string;
  googlePlayUrl?: string;
  version?: string;
  size?: string;
  updatedOn?: string;
}

export interface StoredAppProduct extends AppProduct {
  order: number;
  published: boolean;
  updatedAt?: string;
}

export interface EngineeringPillar {
  icon: string;
  title: string;
  description: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface StoredPolicySection {
  id: string;
  title: string;
  content: string;
}

export interface StoredLegalDocument {
  lastUpdated?: string;
  effectiveDate?: string;
  company: string;
  contactEmail: string;
  introduction: string;
  sections: StoredPolicySection[];
}

export type PolicySection = StoredPolicySection;
export type LegalDocument = StoredLegalDocument;

export interface DocumentNavItem {
  label: string;
  route: PageRoute;
}

export interface StoredAppDocumentPage extends DocumentNavItem {
  id: string;
  title: string;
  hideInDirectory?: boolean;
  document: StoredLegalDocument;
}

export type AppDocumentPage = StoredAppDocumentPage;

export interface StoredAppLegalGroup {
  id: string;
  appId: string;
  appName: string;
  slug: string;
  routeAliases?: string[];
  order: number;
  published: boolean;
  pages: StoredAppDocumentPage[];
  updatedAt?: string;
}

export interface AppDocumentGroup {
  appId: string;
  appName: string;
  pages: AppDocumentPage[];
}

export interface StoredStudioLegalPage {
  id: string;
  route: string;
  title: string;
  label: string;
  linkedAppId?: string;
  linkedAppName?: string;
  showInFooter: boolean;
  order: number;
  document: StoredLegalDocument;
  updatedAt?: string;
}

export interface SiteSettings {
  company: CompanyInfo;
  brandLogoUrl: string;
  stores: StoresConfig;
  metrics: MetricItem[];
  pillars: EngineeringPillar[];
  faq: FAQItem[];
  initialized?: boolean;
  seeded?: boolean;
  updatedAt?: string;
}

export interface SiteData {
  settings: SiteSettings;
  apps: StoredAppProduct[];
  appLegalGroups: StoredAppLegalGroup[];
  studioLegalPages: StoredStudioLegalPage[];
}

export interface DatabaseSchema {
  company: CompanyInfo;
  stores: StoresConfig;
  metrics: MetricItem[];
  products: AppProduct[];
  pillars: EngineeringPillar[];
  faq: FAQItem[];
  policyDocument: StoredLegalDocument;
  termsDocument: StoredLegalDocument;
  childSafetyStandardsDocument: StoredLegalDocument;
}

/** Canonical route string, e.g. '/', '/admin', '/policy', '/<slug>/<page>' */
export type PageRoute = string;
