import { ApiExpertSummary } from "@/lib/types";

export function ExpertPanel({
  title,
  experts,
}: {
  title: string;
  experts: ApiExpertSummary[];
}) {
  return (
    <section className="flex h-full flex-col border border-border bg-card">
      <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-normal text-foreground">
            {title}
          </h2>
        </div>
        <span className="flex size-7 shrink-0 items-center justify-center border border-border bg-muted/40 text-[11px] font-normal text-muted-foreground tabular-nums">
          {experts.length}
        </span>
      </header>

      {experts.length === 0 ? (
        <div className="flex flex-1 items-center justify-center px-4 py-10 text-center text-xs leading-relaxed text-muted-foreground">
          No experts yet. Contributions will surface the people who know each
          topic.
        </div>
      ) : (
        <ol className="divide-y divide-border">
          {experts.map((expert) => (
            <li key={expert.id} className="flex items-center gap-3 px-4 py-3">
              {expert.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={expert.image}
                  alt={expert.name}
                  className="size-8 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-chart-2/10 text-xs font-normal text-chart-2">
                  {expert.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-normal leading-snug text-foreground">
                  {expert.name}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                  {expert.topTag ? expert.topTag.name : "Contributor"}
                </p>
              </div>
              <span className="shrink-0 text-xs font-normal text-foreground tabular-nums">
                {expert.totalScore}
                <span className="ml-0.5 text-[10px] font-normal text-muted-foreground">
                  pts
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
