import type { ReactNode } from "react";

type FieldControlShellProps = {
  children: ReactNode;
  className?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  multiline?: boolean;
  compact?: boolean;
};

export function FieldControlShell({
  children,
  className = "",
  leading,
  trailing,
  multiline = false,
  compact = false,
}: FieldControlShellProps) {
  return (
    <span
      className={`field-control-shell ${multiline ? "field-control-shell--multiline" : ""} ${compact ? "field-control-shell--compact" : ""} ${className}`}
    >
      {leading ? (
        <>
          <span className="field-control-adornment">{leading}</span>
          <span className="field-control-divider" aria-hidden="true" />
        </>
      ) : null}
      {children}
      {trailing ? <span className="field-control-adornment field-control-adornment--trailing">{trailing}</span> : null}
    </span>
  );
}
