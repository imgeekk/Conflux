import Link from "next/link";
import {
  QuestionMarkIcon,
  FolderIcon,
} from "@phosphor-icons/react/dist/ssr";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getQuestionsByWorkspaceId } from "@/lib/services";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/EmptyState";

export default async function AllQuestionsPage() {
  const session = await requireSession();
  if (!session) redirect("/login");

  const membership = await prisma.member.findFirst({
    where: { userId: session.user.id },
    include: { workspace: true },
  });

  if (!membership) redirect("/new-workspace");

  const questions = (await getQuestionsByWorkspaceId(membership.workspaceId)) ?? [];

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-4xl flex-col">
      <PageHeader
        title="All questions"
        description={`Everything your team has asked across every space in ${membership.workspace.name}.`}
      />

      <div className="feed-scrollbar-thin mt-6 min-h-0 flex-1 overflow-y-auto">
        {questions.length === 0 ? (
          <div className="border border-border bg-card">
            <EmptyState
              icon={<QuestionMarkIcon className="size-5" />}
              title="No questions yet"
              description="Questions asked in any space will show up here, along with the answers your team verified."
              action={
                <Link
                  href="/home"
                  className="text-xs font-normal text-chart-2 underline-offset-4 hover:underline"
                >
                  Browse your spaces
                </Link>
              }
            />
          </div>
        ) : (
          <div className="divide-y divide-border border border-border bg-card">
            {questions.map((question) => {
              const answers = question.answers ?? [];
              return (
                <Link
                  key={question.id}
                  href={`/spaces/${question.spaceId}/questions/${question.id}`}
                  className="group flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:outline-none"
                >
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center border border-border bg-background text-chart-2 transition-colors group-hover:border-chart-2/40">
                    <QuestionMarkIcon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-pretty text-sm font-normal leading-snug text-foreground">
                      {question.text}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <FolderIcon className="size-3 text-chart-2" />
                        {question.space.name}
                      </span>
                      <span>{question.author.name}</span>
                      <span>
                        {new Date(question.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <span className="flex shrink-0 items-center gap-1.5 border border-border bg-background px-2 py-1 text-[11px] text-muted-foreground tabular-nums">
                    <QuestionMarkIcon className="size-3 text-chart-2" />
                    {answers.length}{" "}
                    <span className="sr-only">
                      answer{answers.length !== 1 ? "s" : ""}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
