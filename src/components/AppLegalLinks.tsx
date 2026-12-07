import type { DocumentNavItem } from '../types';

export function AppLegalLinks({ links }: { links: DocumentNavItem[] }) {
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted">
      {links.map(({ route, label }) => (
        <li key={route}>
          <a
            href={route}
            className="inline-block py-1 underline decoration-line underline-offset-4 transition-colors hover:text-ink"
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
