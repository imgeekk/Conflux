"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  QuestionMarkIcon,
  SmileySadIcon,
  SparkleIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import { useQuestions, useCreateQuestion } from "@/hooks/use-questions";
import { useRetryAnswer } from "@/hooks/use-retry-answer";
import { Button } from "@/components/ui/button";
import { Composer } from "@/components/Composer";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import Loader from "@/components/Loader";
import { cn } from "@/lib/utils";

export default function QuestionsPage() {
  const params = useParams<{ spaceId: string }>();
  const spaceId = params.spaceId;

  const [text, setText] = useState("");
  const { data: questions = [], isLoading } = useQuestions(spaceId);
  const { mutate: createQuestion, isPending } = useCreateQuestion();
  const { mutateAsync: retryAnswer } = useRetryAnswer();
  const [retryingId, setRetryingId] = useState<string | null>(null);

  function submit() {
    if (!text.trim() || isPending) return;
    createQuestion(
      { text: text.trim(), spaceId },
      { onSuccess: () => setText("") },
    );
  }

  async function handleRetry(questionId: string) {
    setRetryingId(questionId);
    try {
      await retryAnswer(questionId);
    } catch {
    } finally {
      setRetryingId(null);
    }
  }

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-4xl flex-col">
      <div className="flex shrink-0 items-center pb-2">
        <Button variant="ghost" size="sm" asChild className="gap-1.5">
          <Link href={`/spaces/${spaceId}`}>
            <ArrowLeftIcon className="size-3.5" />
            Back to space
          </Link>
        </Button>
      </div>

      <PageHeader
        title="Questions & answers"
        description="Ask anything about this space. Conflux drafts an answer from your documents, and your team verifies it."
      />

      <div className="mt-6 flex shrink-0 items-center justify-between">
        <h2 className="text-sm font-normal text-foreground">
          Question index
        </h2>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {questions.length} total
        </span>
      </div>

      <div className="feed-scrollbar-thin mt-3 min-h-0 flex-1 overflow-y-auto border border-border bg-card">
        {isLoading ? (
          <div className="flex h-full items-center justify-center py-16">
            <Loader size="sm" />
          </div>
        ) : questions.length === 0 ? (
          <EmptyState
            icon={<QuestionMarkIcon className="size-5" />}
            title="No questions yet"
            description="Ask the first question about this space. The AI drafts an answer from your docs, then your team can refine or accept it."
          />
        ) : (
          <div className="divide-y divide-border">
            {[...questions].reverse().map((q) => {
              const isOptimistic = q.id.startsWith("pending-");
              const answers = q.answers ?? [];
              const hasAccepted = answers.some((answer) => answer.isAccepted);
              const featuredAnswer =
                answers.find((answer) => answer.isAccepted) ?? answers[0];
              const isGenerating =
                isOptimistic || retryingId === q.id;

              return (
                <div
                  key={q.id}
                  className={cn(
                    "group relative flex items-start gap-3 px-4 py-4 transition-colors focus-within:bg-muted/30 hover:bg-muted/30",
                    isOptimistic && "motion-enter",
                  )}
                >
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center border border-border bg-background text-chart-2 transition-colors group-hover:border-chart-2/40">
                    <QuestionMarkIcon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div>
                      <p className="text-pretty text-sm font-normal leading-snug text-foreground">
                        {q.text}
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {q.author?.name ?? "You"},{" "}
                        {new Date(q.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    {featuredAnswer ? (
                      <div className="space-y-1.5 border-l-2 border-l-border pl-3">
                        <p className="line-clamp-3 whitespace-pre-wrap text-pretty text-[13px] leading-relaxed text-muted-foreground">
                          {featuredAnswer.body}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                          {featuredAnswer.isAiDraft && (
                            <span className="inline-flex items-center gap-1">
                              <SparkleIcon className="size-3 text-chart-2" />
                              AI-generated draft
                            </span>
                          )}
                          {featuredAnswer.isAiDraft &&
                            featuredAnswer.lowConfidence && (
                              <span className="inline-flex items-center gap-1 text-foreground">
                                <WarningIcon className="size-3 text-destructive" />
                                Low confidence
                              </span>
                            )}
                          {hasAccepted && (
                            <span className="inline-flex items-center gap-1 text-chart-2">
                              <CheckCircleIcon
                                className="size-3"
                                weight="fill"
                              />
                              Accepted
                            </span>
                          )}
                          <span>
                            {answers.length} answer
                            {answers.length !== 1 ? "s" : ""}
                          </span>
                        </div>
                      </div>
                    ) : isGenerating ? (
                      <div className="flex items-center gap-2 border-l-2 border-l-border pl-3 text-xs text-muted-foreground">
                        <Loader size="xs" />
                        Generating answer…
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2 border-l-2 border-l-border pl-3 text-xs text-muted-foreground">
                        <SmileySadIcon className="size-3.5" />
                        AI couldn&apos;t generate an answer
                        <Button
                          variant="ghost"
                          size="xs"
                          className="relative z-10"
                          onClick={() => handleRetry(q.id)}
                        >
                          Try again
                        </Button>
                      </div>
                    )}
                  </div>

                  {!isOptimistic && (
                    <Link
                      href={`/spaces/${spaceId}/questions/${q.id}`}
                      className="absolute inset-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring/50"
                      aria-label={`Open question: ${q.text}`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="shrink-0 pt-4">
        <Composer
          value={text}
          onChange={setText}
          onSubmit={submit}
          placeholder="Ask a question about this space…"
          disabled={isPending || isLoading}
          loading={isPending}
          maxLength={500}
          hint="Enter to ask, Shift + Enter for a new line"
        />
      </div>
    </div>
  );
}
