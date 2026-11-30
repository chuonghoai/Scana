import * as React from "react";
import { cn } from "@/utils/cn";

export const ScanaLogo: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("h-10 w-10 shrink-0", className)}
    aria-hidden="true"
  >
    <rect width="64" height="64" rx="14" className="fill-surface-elevated" />
    <rect
      x="1.5"
      y="1.5"
      width="61"
      height="61"
      rx="12.5"
      className="stroke-primary/40"
      strokeWidth="1.5"
    />
    <path
      d="M17 22.5C17 20.0147 19.0147 18 21.5 18H29.2L33.2 22H42.5C44.9853 22 47 24.0147 47 26.5V41.5C47 43.9853 44.9853 46 42.5 46H21.5C19.0147 46 17 43.9853 17 41.5V22.5Z"
      className="stroke-primary"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path
      d="M25 32.5L29.5 37L39.5 27.5"
      className="stroke-success"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13 33H51"
      className="stroke-primary/50"
      strokeWidth="1.4"
      strokeDasharray="3 3"
    />
  </svg>
);
