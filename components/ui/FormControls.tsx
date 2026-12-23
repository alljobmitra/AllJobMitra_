import { ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { FieldControlShell } from "@/components/ui/FieldControlShell";

type FieldControlProps = {
  id: string;
  required?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  floating?: boolean;
};

type FormFieldProps = {
  id: string;
  label: string;
  required?: boolean;
  description?: string;
  error?: string;
  floating?: boolean;
  children: (props: FieldControlProps) => ReactNode;
};

export function FormField({ id, label, required, description, error, floating = false, children }: FormFieldProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="min-w-0 space-y-1.5">
      <div className={floating ? "field-floating" : undefined}>
        <label
          htmlFor={id}
          className={floating ? undefined : "block text-sm font-semibold text-[var(--dark-navy)]"}
        >
          {label}
          {required ? <span className="ml-1 text-[var(--error)]" aria-hidden="true">*</span> : null}
        </label>
        {children({
          id,
          required,
          "aria-describedby": describedBy,
          "aria-invalid": Boolean(error) || undefined,
          ...(floating ? { floating: true, placeholder: " " } : {}),
        })}
      </div>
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

type TextInputProps = Omit<ComponentProps<"input">, "prefix"> & {
  floating?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
  shellClassName?: string;
  compact?: boolean;
};

export function TextInput({
  className = "",
  floating = false,
  leading,
  trailing,
  shellClassName = "",
  compact = false,
  placeholder,
  type = "text",
  ...props
}: TextInputProps) {
  if (type === "checkbox" || type === "radio" || type === "range" || type === "file") {
    return <input {...props} type={type} placeholder={placeholder} className={className} />;
  }

  return (
    <FieldControlShell leading={leading} trailing={trailing} compact={compact} className={`w-full ${shellClassName}`}>
      <input
        {...props}
        type={type}
        placeholder={floating ? " " : placeholder}
        className={`field-control-input w-full text-sm ${className}`}
      />
    </FieldControlShell>
  );
}

type TextAreaProps = ComponentProps<"textarea"> & {
  shellClassName?: string;
};

export function TextArea({ className = "", shellClassName = "", ...props }: TextAreaProps) {
  return (
    <FieldControlShell multiline className={`w-full ${shellClassName}`}>
      <textarea {...props} className={`field-control-textarea w-full resize-y text-sm ${className}`} />
    </FieldControlShell>
  );
}

type SelectFieldProps = ComponentProps<"select"> & {
  shellClassName?: string;
  compact?: boolean;
};

export function SelectField({
  className = "",
  shellClassName = "",
  compact = false,
  children,
  ...props
}: SelectFieldProps) {
  return (
    <FieldControlShell
      trailing={<ChevronDown className="h-4 w-4" aria-hidden="true" />}
      compact={compact}
      className={`w-full ${shellClassName}`}
    >
      <select {...props} className={`field-control-select w-full text-sm ${className}`}>
        {children}
      </select>
    </FieldControlShell>
  );
}
