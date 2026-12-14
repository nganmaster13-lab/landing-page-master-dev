import React from 'react';
import { X } from 'lucide-react';
import { FieldError, inputBorderClass } from './FieldFeedback';
import {
  formatIsoToDisplayDate,
  getTodayDisplayDate,
  parseDisplayDateToIso,
} from './validation';

interface DateInputFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  allowMonthYear?: boolean;
  required?: boolean;
  hint?: string;
}

export const DateInputField: React.FC<DateInputFieldProps> = ({
  label,
  value,
  onChange,
  error,
  placeholder = 'December 14, 2026',
  allowMonthYear = false,
  required = false,
  hint,
}) => {
  const isoValue = parseDisplayDateToIso(value);

  const handleBlur = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const formatted = formatIsoToDisplayDate(trimmed);
      if (formatted) onChange(formatted);
    }
  };

  return (
    <div className="block">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted">
          {label}
          {required && ' *'}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChange(getTodayDisplayDate())}
            className="text-[11px] underline text-muted hover:text-ink"
          >
            Hôm nay
          </button>
          {!required && value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="text-muted hover:text-accent"
              title="Xóa ngày"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-1 flex items-center gap-1.5">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={handleBlur}
          placeholder={placeholder}
          className={`min-w-0 flex-1 rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(error))}`}
        />
        <input
          type="date"
          aria-label={`Chọn lịch cho ${label}`}
          value={isoValue}
          onChange={(e) => {
            const formatted = formatIsoToDisplayDate(e.target.value);
            if (formatted) onChange(formatted);
          }}
          title="Chọn ngày từ lịch"
          className="w-10 shrink-0 rounded-lg border border-line bg-paper px-1.5 py-2 text-xs focus:outline-none focus:border-ink cursor-pointer"
        />
      </div>

      {hint && !error && <p className="mt-1 text-[11px] text-muted">{hint}</p>}
      {!hint && !error && (
        <p className="mt-1 text-[11px] text-muted">
          {allowMonthYear
            ? 'Định dạng: Month D, YYYY (hoặc Month YYYY)'
            : 'Định dạng: Month D, YYYY (hoặc chọn lịch bên cạnh)'}
        </p>
      )}
      <FieldError message={error} />
    </div>
  );
};
