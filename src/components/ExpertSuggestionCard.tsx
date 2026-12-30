interface ExpertSuggestionCardProps {
  expert: { id: string; name: string; image: string | null };
}

export function ExpertSuggestionCard({ expert }: ExpertSuggestionCardProps) {
  return (
    <div className="flex items-center gap-3 border border-border bg-muted/30 p-3">
      {expert.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={expert.image}
          alt={expert.name}
          className="size-9 shrink-0 rounded-full object-cover"
        />
      ) : (
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-chart-2/10 text-xs font-normal text-chart-2">
          {expert.name.charAt(0).toUpperCase()}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-normal text-foreground">
          Consider asking {expert.name}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          They may be able to help with this topic
        </p>
      </div>
    </div>
  );
}
