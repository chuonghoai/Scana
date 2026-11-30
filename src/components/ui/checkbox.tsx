import * as React from "react";
import { Check, Minus } from "lucide-react";
import type { CheckState } from "@/core/selection-engine/SelectionEngine";
import { cn } from "@/utils/cn";

export interface TriCheckboxProps {
  state: CheckState;
  disabled?: boolean;
  ariaLabel?: string;
  onToggle: () => void;
  className?: string;
}

export const TriCheckbox: React.FC<TriCheckboxProps> = ({
  state,
  disabled = false,
  ariaLabel,
  onToggle,
  className,
}) => {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={
        state === "indeterminate" ? "mixed" : state === "checked"
      }
      aria-label={ariaLabel}
      disabled={disabled}
      tabIndex={-1}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) onToggle();
      }}
      className={cn(
        "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
        state === "checked" || state === "indeterminate"
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border-strong bg-background hover:border-primary/70",
        disabled && "opacity-55 cursor-not-allowed",
        !disabled && "cursor-pointer",
        className,
      )}
    >
      {state === "checked" && <Check className="h-3 w-3 stroke-[2.5]" />}
      {state === "indeterminate" && <Minus className="h-3 w-3 stroke-[2.5]" />}
    </button>
  );
};
