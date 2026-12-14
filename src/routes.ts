import type { PageRoute, StoredAppLegalGroup } from './types';

export interface RouteAliasRule {
  from: string;
  to: string;
}

const DEFAULT_ALIASES: RouteAliasRule[] = [
  { from: '/conduit-bend', to: '/conduit-bending' },
];

export function buildAliasRules(groups: StoredAppLegalGroup[]): RouteAliasRule[] {
  const rules: RouteAliasRule[] = [...DEFAULT_ALIASES];
  for (const group of groups) {
    const slug = normalizeSegmentPath(`/${group.slug}`);
    if (!slug || slug === '/') continue;
    for (const alias of group.routeAliases ?? []) {
      const normalizedAlias = normalizeSegmentPath(alias.startsWith('/') ? alias : `/${alias}`);
      if (normalizedAlias && normalizedAlias !== '/' && normalizedAlias !== slug) {
        rules.push({ from: normalizedAlias, to: slug });
      }
    }
  }
  return rules;
}

function normalizeSegmentPath(path: string): string {
  const clean = path.split('?')[0].split('#')[0].trim().toLowerCase().replace(/\/+/g, '/');
  const trimmed = clean.replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}` : '/';
}

export function normalizeRoutePath(path: string, extraAliases: RouteAliasRule[] = []): string {
  const normalized = normalizeSegmentPath(path);
  const allRules = [...DEFAULT_ALIASES, ...extraAliases];

  for (const rule of allRules) {
    const from = normalizeSegmentPath(rule.from);
    const to = normalizeSegmentPath(rule.to);
    if (normalized === from) {
      return to;
    }
    if (normalized.startsWith(`${from}/`)) {
      return `${to}${normalized.slice(from.length)}`;
    }
  }

  return normalized;
}

export function parseRouteTarget(input: string, extraAliases: RouteAliasRule[] = []): {
  path: PageRoute;
  anchor: string;
} {
  const hashIndex = input.indexOf('#');
  const rawPath = hashIndex >= 0 ? input.slice(0, hashIndex) : input;
  const anchor = hashIndex >= 0 ? input.slice(hashIndex + 1) : '';
  return {
    path: normalizeRoutePath(rawPath || '/', extraAliases),
    anchor,
  };
}

export function getPageRoute(
  pathname: string,
  hash = '',
  extraAliases: RouteAliasRule[] = []
): PageRoute {
  // Hash routes (#/...) are a fallback for sandboxed previews that restrict pushState.
  if (hash.startsWith('#/')) {
    return normalizeRoutePath(hash.slice(1), extraAliases);
  }
  return normalizeRoutePath(pathname, extraAliases);
}
