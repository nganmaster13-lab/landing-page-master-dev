import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';
import { parseRouteTarget } from '../routes';
import type { PageRoute } from '../types';

interface MarkdownContentProps {
  content: string;
  navigate?: (route: PageRoute, anchor?: string) => void;
  className?: string;
}

const linkClass =
  'text-ink underline underline-offset-4 hover:text-accent transition-colors [overflow-wrap:anywhere]';

export const MarkdownContent: React.FC<MarkdownContentProps> = ({
  content,
  navigate,
  className = 'space-y-4',
}) => {
  if (!content) return null;

  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        components={{
          p: ({ children }) => <p>{children}</p>,
          ul: ({ children }) => <ul className="list-disc space-y-2 pl-5">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal space-y-2 pl-5">{children}</ol>,
          li: ({ children }) => <li>{children}</li>,
          strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
          code: ({ children }) => (
            <code className="rounded bg-paper-2 px-1.5 py-0.5 font-mono text-[0.9em] text-ink">
              {children}
            </code>
          ),
          blockquote: ({ children }) => (
            <blockquote className="rounded-lg border border-line bg-paper-2 p-4 font-medium text-ink">
              {children}
            </blockquote>
          ),
          h3: ({ children }) => <h3 className="text-lg font-medium text-ink pt-2">{children}</h3>,
          h4: ({ children }) => <h4 className="text-base font-medium text-ink pt-1">{children}</h4>,
          table: ({ children }) => (
            <div className="max-w-full overflow-x-auto" tabIndex={0} role="region">
              <table className="w-full min-w-[30rem] border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th scope="col" className="border-b border-line p-2 font-medium text-ink">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-line p-2 align-top">{children}</td>
          ),
          a: ({ href = '', children }) => {
            const isExternal = /^https?:\/\//i.test(href);
            const isMailOrTel = /^(mailto:|tel:)/i.test(href);

            if (isExternal) {
              return (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {children}
                </a>
              );
            }

            if (isMailOrTel || href.startsWith('#')) {
              return (
                <a href={href} className={linkClass}>
                  {children}
                </a>
              );
            }

            return (
              <a
                href={href}
                onClick={(event) => {
                  if (navigate) {
                    event.preventDefault();
                    const { path, anchor } = parseRouteTarget(href);
                    navigate(path, anchor || undefined);
                  }
                }}
                className={linkClass}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
