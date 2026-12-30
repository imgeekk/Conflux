"use client";

import { useState } from "react";
import { BorderBeam } from "border-beam";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/lib/workspace-context";
import {
  SmileySadIcon,
  FileIcon,
  QuestionMarkIcon,
  MagnifyingGlassIcon,
  SparkleIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import { Spinner } from "@/components/ui/spinner";
import Link from "next/link";
import Loader from "./Loader";
import { ApiExpertSummary, SearchSource } from "@/lib/types";

interface SearchSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function SearchSheet({ open, onOpenChange }: SearchSheetProps) {
  const { workspace } = useWorkspace();
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<SearchSource[]>([]);
  const [expert, setExpert] = useState<ApiExpertSummary | null>(null);
  const [lowConfidence, setLowConfidence] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  function reset() {
    setQuery("");
    setAnswer("");
    setSources([]);
    setLoading(false);
    setSearched(false);
    setExpert(null);
    setLowConfidence(false);
  }

  async function runSearch(rawQuery: string) {
    const trimmed = rawQuery.trim();
    if (!trimmed || !workspace?.id || loading) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: trimmed,
          workspaceId: workspace.id,
        }),
      });
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      setAnswer(data.answer);
      setSources(data.sources ?? []);
      setExpert(data.expert);
      setLowConfidence(data.lowConfidence);
    } catch {
      setAnswer("Something went wrong. Please try again.");
      setSources([]);
      setExpert(null);
      setLowConfidence(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(newOpen) => {
        if (!newOpen) reset();
        onOpenChange(newOpen);
      }}
    >
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 p-0 sm:max-w-lg"
      >
        <SheetHeader className="border-b border-border px-5 py-4 pr-12">
          <SheetTitle className="text-lg font-medium tracking-tight">
            Ask your knowledge base
          </SheetTitle>
          <SheetDescription className="max-w-sm text-xs leading-relaxed">
            Answers are grounded in your team&apos;s documents and verified Q&amp;A,
            with sources cited.
          </SheetDescription>
        </SheetHeader>

        <div className="border-b border-border px-5 py-4">
          <form
            className="flex items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              runSearch(query);
            }}
          >
            <BorderBeam
              theme="auto"
              colorVariant="ocean"
              borderRadius={0}
              active={!loading}
              className="min-w-0 flex-1"
            >
              <div className="relative">
                <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Ask anything…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  disabled={loading}
                  className="h-10 pl-9"
                  autoFocus
                />
              </div>
            </BorderBeam>
            <Button
              type="submit"
              disabled={loading || !query.trim()}
              className="h-10 px-4"
            >
              {loading ? <Spinner className="size-4" /> : "Ask"}
            </Button>
          </form>
        </div>

        <div className="feed-scrollbar-thin flex-1 overflow-y-auto px-5 py-5">
          {!searched && !loading && (
            <div className="flex h-full min-h-64 flex-col items-center justify-center px-4 text-center">
              <div className="mb-4 flex size-11 items-center justify-center border border-border bg-muted/40 text-chart-2">
                <SparkleIcon className="size-5" />
              </div>
              <p className="text-sm font-normal text-foreground">
                Search with a question, not keywords
              </p>
              <p className="mt-1.5 max-w-xs text-pretty text-xs leading-relaxed text-muted-foreground">
                Conflux embeds your question, finds the most relevant passages,
                and synthesises an answer grounded in your workspace.
              </p>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader size="sm" />
              <p className="mt-3 text-xs text-muted-foreground">
                Searching your knowledge base…
              </p>
            </div>
          )}

          {searched && !loading && answer && (
            <div className="motion-enter space-y-5">
              {lowConfidence && (
                <div className="flex items-start gap-2.5 border border-border bg-muted/50 px-3 py-2.5 text-xs text-foreground">
                  <WarningIcon className="mt-0.5 size-4 shrink-0 text-destructive" />
                  <span>The AI isn&apos;t fully confident about this answer.</span>
                </div>
              )}

              <div>
                <p className="whitespace-pre-wrap text-pretty text-sm leading-relaxed text-foreground">
                  {answer}
                </p>
              </div>

              {expert && (
                <div className="flex items-center gap-3 border border-border bg-card p-3">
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
                    <p className="truncate text-sm font-normal text-foreground">
                      Consider asking {expert.name}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {expert.topTag
                        ? `Top expert on ${expert.topTag.name}, ${expert.totalScore} pts`
                        : `${expert.totalScore} pts`}
                    </p>
                  </div>
                </div>
              )}

              {sources.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-normal text-muted-foreground">
                    Sources
                  </p>
                  <div className="divide-y divide-border border border-border bg-card">
                    {sources.map((source) => {
                      const content = (
                        <>
                          <span className="flex size-7 shrink-0 items-center justify-center border border-border bg-background text-chart-2">
                            {source.sourceType === "document" ? (
                              <FileIcon className="size-3.5" />
                            ) : (
                              <QuestionMarkIcon className="size-3.5" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-normal text-foreground">
                              {source.sourceTitle}
                            </span>
                            {source.author && (
                              <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                                {source.sourceType === "answer"
                                  ? "Answered by"
                                  : "Written by"}{" "}
                                {source.author.name}
                              </span>
                            )}
                          </span>
                        </>
                      );

                      return source.sourceType === "document" ? (
                        <Link
                          key={`${source.sourceType}-${source.sourceId}`}
                          href={`/spaces/${source.spaceId}/docs/${source.sourceId}`}
                          className="flex items-center gap-2.5 px-3 py-2.5 transition-colors hover:bg-muted/40"
                        >
                          {content}
                        </Link>
                      ) : (
                        <div
                          key={`${source.sourceType}-${source.sourceId}`}
                          className="flex items-center gap-2.5 px-3 py-2.5"
                        >
                          {content}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {searched && !loading && !answer && (
            <div className="motion-enter flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-3 flex size-11 items-center justify-center border border-border bg-muted/40 text-muted-foreground">
                <SmileySadIcon className="size-5" />
              </div>
              <p className="max-w-xs text-pretty text-xs leading-relaxed text-muted-foreground">
                Nothing in your knowledge base answers that yet. Try rephrasing,
                or post it as a question for your team.
              </p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
