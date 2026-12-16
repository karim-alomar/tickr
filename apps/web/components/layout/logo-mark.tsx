import { cn } from "cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={3.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-9 shrink-0", className)}
    >
      <rect x="5" y="5" width="38" height="38" rx="11" />
      <path d="M13 29.5 20 22l6 5.5L35 17" />
      <path d="M28.5 17H35v6.5" />
    </svg>
  );
}
