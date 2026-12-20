"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { ComponentProps } from "react";

type PasswordInputProps = Omit<ComponentProps<"input">, "type">;

export function PasswordInput({ className = "", ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <span className="field-control-shell password-input-shell flex h-11 min-w-0 w-full flex-1 items-center gap-2 rounded-xl border border-[var(--border)] px-3">
      <input
        {...props}
        type={visible ? "text" : "password"}
        className={`min-w-0 flex-1 text-sm outline-none ${className}`}
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--lavender)] hover:text-[var(--primary)]"
      >
        {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
      </button>
    </span>
  );
}
