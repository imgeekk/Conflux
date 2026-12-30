import type { ReactNode } from "react";
import Link from "next/link";

const POINTS = [
  { label: "Write", detail: "Docs that stay findable" },
  { label: "Ask", detail: "Answers with cited sources" },
  { label: "Compound", detail: "Every answer improves search" },
];

type AuthShellProps = {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthShell({
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <div className="h-full overflow-y-auto bg-background">
      <div className="mx-auto grid min-h-full w-full max-w-5xl lg:grid-cols-[1.05fr_0.95fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-chart-1/5 p-10 lg:flex">
          <Link href="/" className="inline-flex items-center gap-2 self-start">
            <img src="/logo.png" alt="Conflux" className="size-6" />
            <span className="text-sm font-medium text-foreground">
              Conflux
            </span>
          </Link>

          <div className="py-10">
            <p className="max-w-md text-4xl leading-[1.08] tracking-tight text-foreground">
              Every answer makes the next one better.
            </p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Documents, questions, and the people who know the answers,
              together in one searchable place.
            </p>

            <ul className="mt-10 divide-y divide-border border-y border-border">
              {POINTS.map((point) => (
                <li
                  key={point.label}
                  className="flex items-baseline gap-4 py-3"
                >
                  <span className="text-sm font-normal text-foreground">
                    {point.label}
                  </span>
                  <span className="ml-auto text-right text-xs text-muted-foreground">
                    {point.detail}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <p className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="h-px w-5 bg-border" aria-hidden="true" />
            Open source, built for teams
          </p>
        </aside>

        <main className="flex min-h-full flex-col justify-center px-5 py-10 sm:px-10">
          <div className="mx-auto w-full max-w-sm">
            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-2 lg:hidden"
            >
              <img src="/logo.png" alt="Conflux" className="size-6" />
              <span className="text-sm font-medium text-foreground">
                Conflux
              </span>
            </Link>

            <div className="mb-6">
              <h1 className="text-balance text-2xl font-medium text-foreground">
                {title}
              </h1>
              {description && (
                <p className="mt-1.5 text-pretty text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              )}
            </div>

            {children}

            {footer && (
              <div className="mt-5 text-center text-xs text-muted-foreground">
                {footer}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
