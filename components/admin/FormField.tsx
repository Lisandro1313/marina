import type { InputHTMLAttributes } from 'react';

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
}

export default function FormField({ label, hint, ...inputProps }: FormFieldProps) {
  return (
    <label>
      <span className="field-label">{label}</span>
      <input className="field" {...inputProps} />
      {hint && <span className="mt-1 block text-sm text-ink-soft">{hint}</span>}
    </label>
  );
}
