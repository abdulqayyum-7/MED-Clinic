import type { ComponentProps, ReactNode } from 'react';
import { cn } from './cn';

export const controlStyles =
  'min-h-12 w-full rounded-lg border border-field bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-muted hover:border-pine-700 aria-invalid:border-danger-600';

interface FieldProps {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: (control: {
    id: string;
    'aria-invalid': boolean;
    'aria-describedby': string | undefined;
  }) => ReactNode;
}

/** Ties a label, hint and error message to one form control. */
export function Field({ id, label, hint, error, className, children }: FieldProps) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div className={cn('grid content-start gap-1.5', className)}>
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy || undefined })}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="text-sm font-medium text-danger-600">
      {children}
    </p>
  );
}

export function TextField({
  label,
  hint,
  error,
  className,
  ...props
}: Omit<ComponentProps<'input'>, 'id'> & Pick<FieldProps, 'id' | 'label' | 'hint' | 'error'>) {
  return (
    <Field id={props.id} label={label} hint={hint} error={error} className={className}>
      {(control) => <input {...props} {...control} className={controlStyles} />}
    </Field>
  );
}
