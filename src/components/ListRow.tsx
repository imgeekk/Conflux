import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type ListRowProps = {
  href: string;
  icon: ReactNode;
  title: ReactNode;
  meta: ReactNode;
  trailing?: ReactNode;
  className?: string;
};

export function ListRow({
  href,
  icon,
  title,
  meta,
  trailing,
  className,
}: ListRowProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:outline-none",
        className,
      )}
    >
      <span className="flex size-8 shrink-0 items-center justify-center border border-border bg-background text-chart-2 transition-colors group-hover:border-chart-2/40">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-normal leading-snug text-foreground">
          {title}
        </span>
        <span className="mt-0.5 block truncate text-xs text-muted-foreground">
          {meta}
        </span>
      </span>
      {trailing && (
        <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground tabular-nums">
          {trailing}
        </span>
      )}
    </Link>
  );
}
