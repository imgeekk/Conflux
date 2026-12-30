"use client";

import { useExpertScoresByTag } from "@/hooks/use-expert-scores";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { UserIcon } from "@phosphor-icons/react";

export function ExpertBadge({ tagId }: { tagId: string }) {
  const { data: experts = [] } = useExpertScoresByTag(tagId);
  if (experts.length === 0) return null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex h-7 items-center gap-1.5 border border-border bg-background px-2.5 text-xs text-muted-foreground transition-colors hover:border-chart-2/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring/50"
        >
          <UserIcon className="size-3.5 text-chart-2" />
          {experts.length} {experts.length === 1 ? "expert" : "experts"}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-60 p-1.5" align="start">
        <div className="flex flex-col">
          {experts.map((expert, index) => (
            <div
              key={expert.user.id}
              className="flex items-center gap-2.5 px-2 py-2 text-xs"
            >
              {expert.user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={expert.user.image}
                  alt={expert.user.name}
                  className="size-6 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-chart-2/10 text-[10px] font-normal text-chart-2">
                  {expert.user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="truncate font-normal text-foreground">
                {expert.user.name}
              </span>
              <span className="ml-auto shrink-0 text-muted-foreground tabular-nums">
                {expert.score} pts
              </span>
              {index === 0 && (
                <span className="shrink-0 text-[10px] text-chart-2">
                  Top
                </span>
              )}
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
