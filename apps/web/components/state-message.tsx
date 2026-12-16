import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type StateMessageProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  children?: ReactNode;
};

export function StateMessage({
  icon: Icon,
  title,
  description,
  children,
}: StateMessageProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-control bg-primary-soft text-primary">
        <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className="grid gap-1.5">
        <p className="text-base font-semibold">{title}</p>
        <p className="max-w-[42ch] text-sm text-ink-2">{description}</p>
      </div>
      {children}
    </div>
  );
}
