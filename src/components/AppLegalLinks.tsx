import type { DocumentNavItem, PageRoute } from '../types';

interface AppLegalLinksProps {
  links: DocumentNavItem[];
  navigate?: (route: PageRoute, anchor?: string) => void;
}

export function AppLegalLinks({ links, navigate }: AppLegalLinksProps) {
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted">
      {links.map(({ route, label }) => (
        <li key={route}>
          <a
            href={route}
            onClick={
              navigate
                ? (event) => {
                    event.preventDefault();
                    navigate(route);
                  }
                : undefined
            }
            className="inline-block py-1 underline decoration-line underline-offset-4 transition-colors hover:text-ink"
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
