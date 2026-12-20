import type { ComponentProps, ReactNode } from "react";

type FieldControlProps = {
  id: string;
  required?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

type FormFieldProps = {
  id: string;
  label: string;
  required?: boolean;
  description?: string;
  error?: string;
  children: (props: FieldControlProps) => ReactNode;
};

export function FormField({ id, label, required, description, error, children }: FormFieldProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-[var(--dark-navy)]">
        {label}
        {required ? <span className="ml-1 text-[var(--error)]" aria-hidden="true">*</span> : null}
      </label>
      {children({ id, required, "aria-describedby": describedBy, "aria-invalid": Boolean(error) || undefined })}
      {description ? (
        <p id={descriptionId} className="text-xs leading-5 text-[var(--muted)]">
          {description}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-xs leading-5 text-[var(--error)]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type TextInputProps = ComponentProps<"input">;

export function TextInput({ className = "", ...props }: TextInputProps) {
  return <input {...props} className={`field-control w-full text-sm ${className}`} />;
}

type TextAreaProps = ComponentProps<"textarea">;

export function TextArea({ className = "", ...props }: TextAreaProps) {
  return <textarea {...props} className={`field-control w-full resize-y text-sm ${className}`} />;
}

type SelectFieldProps = ComponentProps<"select">;

export function SelectField({ className = "", ...props }: SelectFieldProps) {
  return <select {...props} className={`field-control w-full text-sm ${className}`} />;
}
