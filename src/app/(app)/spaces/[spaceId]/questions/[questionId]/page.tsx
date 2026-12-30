"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  SparkleIcon,
  SmileySadIcon,
  PencilSimpleLineIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import { useSession } from "@/lib/auth-client";
import {
  useQuestion,
  useAcceptAnswer,
  useEditAnswer,
  useCreateAnswer,
} from "@/hooks/use-answers";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import Loader from "@/components/Loader";
import { Composer } from "@/components/Composer";
import { EmptyState } from "@/components/EmptyState";
import { ExpertSuggestionCard } from "@/components/ExpertSuggestionCard";
import { cn } from "@/lib/utils";

export default function QuestionDetailPage() {
  const params = useParams<{ spaceId: string; questionId: string }>();
  const { spaceId, questionId } = params;
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;
  const { data: question, isLoading, isError } = useQuestion(questionId);
  const { mutate: acceptAnswer, isPending: isAccepting } =
    useAcceptAnswer(spaceId);
  const { mutate: editAnswer } = useEditAnswer(spaceId);
  const { mutate: createAnswer, isPending: isCreatingAnswer } = useCreateAnswer(
    questionId,
    spaceId,
  );
  const [editingAnswerId, setEditingAnswerId] = useState<string | null>(null);
  const [editBody, setEditBody] = useState("");
  const [newAnswerBody, setNewAnswerBody] = useState("");
  const [freshAnswerId, setFreshAnswerId] = useState<string | null>(null);
  const [justAcceptedId, setJustAcceptedId] = useState<string | null>(null);
  const isQuestionAuthor = currentUserId === question?.authorId;

  function handleAccept(answerId: string) {
    setJustAcceptedId(answerId);
    acceptAnswer(answerId);
  }

  function handleStartEdit(answer: { id: string; body: string }) {
    setEditingAnswerId(answer.id);
    setEditBody(answer.body);
  }

  function handleCancelEdit() {
    setEditingAnswerId(null);
    setEditBody("");
  }

  function handleSaveEdit(answerId: string) {
    if (!editBody.trim()) return;
    editAnswer({ answerId, body: editBody.trim() });
    setEditingAnswerId(null);
    setEditBody("");
  }

  function handleSubmitAnswer() {
    if (!newAnswerBody.trim() || isCreatingAnswer) return;
    createAnswer(
      { body: newAnswerBody.trim() },
      {
        onSuccess: (created) => {
          setNewAnswerBody("");
          setFreshAnswerId(created.id);
          setTimeout(() => setFreshAnswerId(null), 500);
        },
      },
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto flex h-full w-full max-w-3xl items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (isError || !question) {
    return (
      <div className="mx-auto flex h-full w-full max-w-3xl flex-col">
        <div className="flex shrink-0 items-center pb-4">
          <Button variant="ghost" size="sm" asChild className="gap-1.5">
            <Link href={`/spaces/${spaceId}/questions`}>
              <ArrowLeftIcon className="size-3.5" />
              Back to questions
            </Link>
          </Button>
        </div>
        <div className="border border-border bg-card">
          <EmptyState
            icon={<SmileySadIcon className="size-5" />}
            title="Question not found"
            description="This question may have been removed, or you may not have access to it."
            action={
              <Button variant="outline" size="sm" asChild className="gap-1.5">
                <Link href={`/spaces/${spaceId}/questions`}>
                  <ArrowLeftIcon className="size-3.5" />
                  Back to questions
                </Link>
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  const acceptedAnswer = question.answers.find((answer) => answer.isAccepted);
  const otherAnswers = question.answers
    .filter((answer) => !answer.isAccepted)
    .sort((a, b) => {
      if (a.isAiDraft && !b.isAiDraft) return -1;
      if (!a.isAiDraft && b.isAiDraft) return 1;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-3xl flex-col">
      <div className="flex shrink-0 items-center justify-between gap-3 pb-4">
        <Button variant="ghost" size="sm" asChild className="gap-1.5">
          <Link href={`/spaces/${spaceId}/questions`}>
            <ArrowLeftIcon className="size-3.5" />
            Back to questions
          </Link>
        </Button>
      </div>

      <header className="shrink-0 border-b border-border pb-6">
        <h1 className="text-balance text-2xl font-medium leading-snug text-foreground md:text-[28px]">
          {question.text}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>{question.author?.name ?? "Unknown"}</span>
          <span>{new Date(question.createdAt).toLocaleDateString()}</span>
          <span>
            {question.answers.length} answer
            {question.answers.length !== 1 ? "s" : ""}
          </span>
        </div>
      </header>

      <div className="feed-scrollbar-thin min-h-0 flex-1 space-y-6 overflow-y-auto py-6 pr-1">
        {acceptedAnswer && (
          <section
            aria-label="Accepted answer"
            className={cn(justAcceptedId === acceptedAnswer.id && "motion-enter")}
          >
            <div className="flex items-center gap-2">
              <CheckCircleIcon
                className="size-4 shrink-0 text-chart-2"
                weight="fill"
              />
              <h2 className="text-xs font-medium text-chart-2">
                Accepted answer
              </h2>
            </div>
            <div className="mt-3 space-y-3 border border-border bg-card p-4 md:p-5">
              <p className="whitespace-pre-wrap text-pretty text-sm leading-relaxed text-foreground">
                {acceptedAnswer.body}
              </p>

              {acceptedAnswer.isAiDraft && acceptedAnswer.lowConfidence && (
                <div className="flex items-start gap-2.5 border border-border bg-muted/50 px-3 py-2.5 text-xs text-muted-foreground">
                  <WarningIcon className="mt-0.5 size-4 shrink-0 text-destructive" />
                  <span>
                    The AI wasn&apos;t fully confident about this answer.
                  </span>
                </div>
              )}

              {acceptedAnswer.isAiDraft &&
                acceptedAnswer.lowConfidence &&
                acceptedAnswer.expert && (
                  <ExpertSuggestionCard expert={acceptedAnswer.expert} />
                )}

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-3 text-[11px] text-muted-foreground">
                {acceptedAnswer.isAiDraft && (
                  <span className="inline-flex items-center gap-1">
                    <SparkleIcon className="size-3 text-chart-2" />
                    AI-generated draft
                  </span>
                )}
                <span>
                  {acceptedAnswer.author?.name ??
                    (acceptedAnswer.isAiDraft ? "AI draft" : "Unknown")}
                </span>
                <span>
                  {new Date(acceptedAnswer.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </section>
        )}

        {otherAnswers.length > 0 && (
          <section aria-label="Answers">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-sm font-normal text-foreground">
                Answers
              </h2>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {otherAnswers.length} response
                {otherAnswers.length !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="divide-y divide-border border border-border bg-card">
              {otherAnswers.map((answer) => (
                <article
                  key={answer.id}
                  className={cn(
                    "space-y-3 p-4 md:p-5",
                    freshAnswerId === answer.id && "motion-enter",
                  )}
                >
                  {answer.isAiDraft && (
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <SparkleIcon className="size-3 text-chart-2" />
                      AI-generated draft
                    </div>
                  )}

                  {answer.isAiDraft && answer.lowConfidence && (
                    <div className="flex items-start gap-2.5 border border-border bg-muted/50 px-3 py-2.5 text-xs text-muted-foreground">
                      <WarningIcon className="mt-0.5 size-4 shrink-0 text-destructive" />
                      <span>
                        The AI isn&apos;t fully confident about this answer.
                      </span>
                    </div>
                  )}

                  {answer.isAiDraft &&
                    answer.lowConfidence &&
                    answer.expert && (
                      <ExpertSuggestionCard expert={answer.expert} />
                    )}

                  {editingAnswerId === answer.id ? (
                    <div className="space-y-2">
                      <Textarea
                        value={editBody}
                        onChange={(event) => setEditBody(event.target.value)}
                        rows={4}
                        className="resize-none"
                      />
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleSaveEdit(answer.id)}
                          disabled={!editBody.trim()}
                        >
                          Save
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleCancelEdit}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="whitespace-pre-wrap text-pretty text-sm leading-relaxed text-foreground">
                        {answer.body}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                          <span>
                            {answer.author?.name ??
                              (answer.isAiDraft ? "AI draft" : "Unknown")}
                          </span>
                          <span>
                            {new Date(answer.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {isQuestionAuthor && (
                          <div className="flex items-center gap-1.5">
                            {!answer.isAccepted && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="gap-1"
                                onClick={() => handleAccept(answer.id)}
                                disabled={isAccepting}
                              >
                                {isAccepting ? (
                                  <Spinner className="size-3.5" />
                                ) : (
                                  <CheckCircleIcon className="size-3.5" />
                                )}
                                Accept
                              </Button>
                            )}
                            {answer.isAiDraft && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="gap-1"
                                onClick={() => handleStartEdit(answer)}
                              >
                                <PencilSimpleLineIcon className="size-3.5" />
                                Edit
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {!acceptedAnswer && otherAnswers.length === 0 && (
          <div className="border border-border bg-card">
            <EmptyState
              icon={<SmileySadIcon className="size-5" />}
              title="No answers yet"
              description="Be the first to answer this question. Your response helps the rest of the team."
            />
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-border pt-4">
        <Composer
          value={newAnswerBody}
          onChange={setNewAnswerBody}
          onSubmit={handleSubmitAnswer}
          placeholder="Write your answer…"
          loading={isCreatingAnswer}
          maxLength={2000}
          hint="Enter to post, Shift + Enter for a new line"
        />
      </div>
    </div>
  );
}
