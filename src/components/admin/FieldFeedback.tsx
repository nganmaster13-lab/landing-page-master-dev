import React from 'react';
import { AlertCircle } from 'lucide-react';
import type { ValidationErrors } from './validation';

export function inputBorderClass(hasError: boolean): string {
  return hasError
    ? 'border-accent ring-1 ring-accent/25 focus:outline-none focus:border-accent'
    : 'border-line focus:outline-none focus:border-ink';
}

export const FieldError: React.FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;
  return (
    <p className="mt-1 flex items-start gap-1 text-xs text-accent leading-snug">
      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
      <span>{message}</span>
    </p>
  );
};

export const ValidationSummaryBanner: React.FC<{
  errors: ValidationErrors;
  title?: string;
}> = ({ errors, title = 'Vui lòng kiểm tra lại các trường chưa hợp lệ trước khi lưu:' }) => {
  const entries = Object.entries(errors).filter(([, msg]) => Boolean(msg));
  if (entries.length === 0) return null;

  return (
    <div
      role="alert"
      className="rounded-xl border border-accent/40 bg-accent/10 p-4 text-xs text-ink space-y-2"
    >
      <div className="flex items-center gap-2 font-medium">
        <AlertCircle className="w-4 h-4 text-accent shrink-0" />
        <span>
          {title} ({entries.length} lỗi)
        </span>
      </div>
      <ul className="list-disc pl-5 space-y-1 text-ink/90">
        {entries.slice(0, 6).map(([key, msg]) => (
          <li key={key}>{msg}</li>
        ))}
        {entries.length > 6 && (
          <li className="text-muted">...và {entries.length - 6} lỗi khác bên dưới.</li>
        )}
      </ul>
    </div>
  );
};
