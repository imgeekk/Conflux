import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
  FileIcon,
  QuestionMarkIcon,
  ClockIcon,
  PlusIcon,
} from "@phosphor-icons/react/dist/ssr";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { getTopExpertsInWorkspace } from "@/lib/services";
import { ExpertPanel } from "@/components/ExpertPanel";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/EmptyState";
import { ListRow } from "@/components/ListRow";

export default async function HomePage() {
  const session = await requireSession();
  if (!session) {
    redirect("/login");
  }

  const membership = await prisma.member.findFirst({
    where: { userId: session.user.id },
    include: { workspace: true },
  });

  if (!membership) redirect("/new-workspace");

  const workspaceId = membership.workspaceId;

  const [recentDocs, recentQuestions, docCount, questionCount, experts] =
    await Promise.all([
      prisma.document.findMany({
        where: { space: { workspaceId } },
        orderBy: { updatedAt: "desc" },
        take: 5,
        include: { author: true, space: true },
      }),
      prisma.question.findMany({
        where: { space: { workspaceId } },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { author: true, space: true, answers: true },
      }),
      prisma.document.count({ where: { space: { workspaceId } } }),
      prisma.question.count({ where: { space: { workspaceId } } }),
      getTopExpertsInWorkspace(workspaceId, 5),
    ]);

  const firstName = session.user.name?.split(" ")[0] ?? "there";

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-6xl flex-col gap-6 md:gap-8">
      <PageHeader
        title={`Good to see you, ${firstName}`}
        description={`Here's what's been happening in ${membership.workspace.name}. Ask a question, or catch up on what your team has written.`}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/questions">
                <QuestionMarkIcon className="size-3.5" />
                All questions
              </Link>
            </Button>
            <Button asChild>
              <Link href="/spaces/new">
                <PlusIcon className="size-3.5" />
                New space
              </Link>
            </Button>
          </>
        }
      />

      <div className="flex min-h-0 flex-1 flex-col gap-6 lg:flex-row">
        <div className="flex min-h-0 flex-1 flex-col gap-6">
          <div className="grid shrink-0 grid-cols-2 divide-x divide-border border border-border bg-card">
            <div className="px-4 py-4 md:px-5">
              <p className="text-[10px] font-normal text-muted-foreground">
                Documents
              </p>
              <p className="mt-1.5 text-2xl font-medium leading-none tracking-tight text-foreground tabular-nums">
                {docCount}
              </p>
            </div>
            <div className="px-4 py-4 md:px-5">
              <p className="text-[10px] font-normal text-muted-foreground">
                Questions asked
              </p>
              <p className="mt-1.5 text-2xl font-medium leading-none tracking-tight text-foreground tabular-nums">
                {questionCount}
              </p>
            </div>
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 md:grid-cols-2">
            {/* Recent docs */}
            <section className="flex min-h-0 flex-col">
              <div className="mb-3 flex shrink-0 items-center justify-between">
                <h2 className="text-sm font-normal text-foreground">
                  Recent documents
                </h2>
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  Last {recentDocs.length}
                </span>
              </div>
              <div className="feed-scrollbar-thin min-h-0 flex-1 overflow-y-auto border border-border bg-card">
                {recentDocs.length === 0 ? (
                  <EmptyState
                    icon={<FileIcon className="size-5" />}
                    title="No documents yet"
                    description="Create a space for a topic, then write the first document your team will thank you for."
                    action={
                      <Button variant="secondary" size="sm" asChild>
                        <Link href="/spaces/new">Create a space</Link>
                      </Button>
                    }
                  />
                ) : (
                  <div className="divide-y divide-border">
                    {recentDocs.map((doc) => (
                      <ListRow
                        key={doc.id}
                        href={`/spaces/${doc.spaceId}/docs/${doc.id}`}
                        icon={<FileIcon className="size-4" />}
                        title={doc.title}
                        meta={`${doc.space.name}, ${doc.author.name}`}
                        trailing={
                          <>
                            <ClockIcon className="size-3" />
                            {new Date(doc.updatedAt).toLocaleDateString()}
                          </>
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Recent questions */}
            <section className="flex min-h-0 flex-col">
              <div className="mb-3 flex shrink-0 items-center justify-between">
                <h2 className="text-sm font-normal text-foreground">
                  Recent questions
                </h2>
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  Last {recentQuestions.length}
                </span>
              </div>
              <div className="feed-scrollbar-thin min-h-0 flex-1 overflow-y-auto border border-border bg-card">
                {recentQuestions.length === 0 ? (
                  <EmptyState
                    icon={<QuestionMarkIcon className="size-5" />}
                    title="No questions yet"
                    description="Open a space to ask a question. The AI drafts an answer from your docs, and teammates verify it."
                    action={
                      <Button variant="secondary" size="sm" asChild>
                        <Link href="/spaces/new">Create a space</Link>
                      </Button>
                    }
                  />
                ) : (
                  <div className="divide-y divide-border">
                    {recentQuestions.map((question) => (
                      <ListRow
                        key={question.id}
                        href={`/spaces/${question.spaceId}/questions/${question.id}`}
                        icon={<QuestionMarkIcon className="size-4" />}
                        title={question.text}
                        meta={`${question.space.name}, ${question.answers.length} answer${question.answers.length !== 1 ? "s" : ""}`}
                        trailing={
                          <>
                            <ClockIcon className="size-3" />
                            {new Date(question.createdAt).toLocaleDateString()}
                          </>
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>

        <aside className="hidden w-72 shrink-0 lg:block">
          <ExpertPanel title="Top experts" experts={experts} />
        </aside>
      </div>
    </div>
  );
}
