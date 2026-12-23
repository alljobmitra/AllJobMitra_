"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { ComponentProps } from "react";
import { FieldControlShell } from "@/components/ui/FieldControlShell";

type PasswordInputProps = Omit<ComponentProps<"input">, "type"> & {
  floating?: boolean;
  leading?: React.ReactNode;
  shellClassName?: string;
};

export function PasswordInput({
  className = "",
  floating = false,
  leading,
  shellClassName = "",
  placeholder,
  disabled,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <FieldControlShell
      leading={leading}
      trailing={
        <button
          type="button"
          disabled={disabled}
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="field-control-action"
        >
          {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      }
      className={`w-full ${shellClassName}`}
    >
      <input
        {...props}
        type={visible ? "text" : "password"}
        disabled={disabled}
        placeholder={floating ? " " : placeholder}
        className={`field-control-input min-w-0 w-full flex-1 text-sm ${className}`}
      />
    </FieldControlShell>
  );
}
