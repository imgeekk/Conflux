import { notFound } from "next/navigation";
import { requireSession } from "@/lib/session";
import Link from "next/link";

import {
  FileIcon,
  QuestionMarkIcon,
  ClockIcon,
  PlusIcon,
  FolderIcon,
} from "@phosphor-icons/react/dist/ssr";
import {
  getDocumentsBySpaceId,
  getMemberByUserIdAndWorkspaceId,
  getQuestionsBySpaceId,
  getSpaceById,
  getTopExpertsInSpace,
} from "@/lib/services";
import { Button } from "@/components/ui/button";
import { ExpertPanel } from "@/components/ExpertPanel";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/EmptyState";
import { ListRow } from "@/components/ListRow";

export default async function SpacePage({
  params,
}: {
  params: Promise<{ spaceId: string }>;
}) {
  const { spaceId } = await params;
  const session = await requireSession();

  const space = await getSpaceById(spaceId);
  if (!space) notFound();

  const member = await getMemberByUserIdAndWorkspaceId(
    session.user.id,
    space.workspaceId,
  );
  if (!member) notFound();

  const docs = await getDocumentsBySpaceId(spaceId);
  const questions = await getQuestionsBySpaceId(spaceId);
  const experts = await getTopExpertsInSpace(spaceId, 5);

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-6xl flex-col gap-6 md:gap-8">
      <PageHeader
        title={
          <span className="flex items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center border border-border bg-card text-chart-2">
              <FolderIcon className="size-4" />
            </span>
            <span className="truncate">{space.name}</span>
          </span>
        }
        description={
          space.description ||
          "Documents and questions that belong to this part of your knowledge base."
        }
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href={`/spaces/${spaceId}/questions`}>
                <QuestionMarkIcon className="size-3.5" />
                Ask a question
              </Link>
            </Button>
            <Button asChild>
              <Link href={`/spaces/${spaceId}/docs/new`}>
                <PlusIcon className="size-3.5" />
                New doc
              </Link>
            </Button>
          </>
        }
      />

      <div className="flex min-h-0 flex-1 flex-col gap-6 lg:flex-row">
        <div className="flex min-h-0 flex-1 flex-col gap-6">
          {/* Stats */}
          <div className="grid shrink-0 grid-cols-2 divide-x divide-border border border-border bg-card">
            <div className="px-4 py-4 md:px-5">
              <p className="text-[10px] font-normal text-muted-foreground">
                Documents
              </p>
              <p className="mt-1.5 text-2xl font-medium leading-none tracking-tight text-foreground tabular-nums">
                {docs.length}
              </p>
            </div>
            <div className="px-4 py-4 md:px-5">
              <p className="text-[10px] font-normal text-muted-foreground">
                Questions asked
              </p>
              <p className="mt-1.5 text-2xl font-medium leading-none tracking-tight text-foreground tabular-nums">
                {questions.length}
              </p>
            </div>
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 md:grid-cols-2">
            {/* Documents */}
            <section className="flex min-h-0 flex-col">
              <div className="mb-3 flex shrink-0 items-center justify-between">
                <h2 className="text-sm font-normal text-foreground">
                  Documents
                </h2>
                <Link
                  href={`/spaces/${spaceId}/docs/new`}
                  className="inline-flex items-center gap-1 text-[11px] font-normal text-muted-foreground transition-colors hover:text-foreground"
                >
                  <PlusIcon className="size-3" />
                  New doc
                </Link>
              </div>

              <div className="feed-scrollbar-thin min-h-0 flex-1 overflow-y-auto border border-border bg-card">
                {docs.length === 0 ? (
                  <EmptyState
                    icon={<FileIcon className="size-5" />}
                    title="No documents yet"
                    description="Write the first document for this space. Tag it so questions route to the right experts."
                    action={
                      <Button variant="secondary" size="sm" asChild>
                        <Link href={`/spaces/${spaceId}/docs/new`}>
                          Write the first one
                        </Link>
                      </Button>
                    }
                  />
                ) : (
                  <div className="divide-y divide-border">
                    {docs.map((doc) => (
                      <ListRow
                        key={doc.id}
                        href={`/spaces/${spaceId}/docs/${doc.id}`}
                        icon={<FileIcon className="size-4" />}
                        title={doc.title}
                        meta={doc.author.name}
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

            {/* Questions */}
            <section className="flex min-h-0 flex-col">
              <div className="mb-3 flex shrink-0 items-center justify-between">
                <h2 className="text-sm font-normal text-foreground">
                  Questions
                </h2>
                <Link
                  href={`/spaces/${spaceId}/questions`}
                  className="inline-flex items-center gap-1 text-[11px] font-normal text-muted-foreground transition-colors hover:text-foreground"
                >
                  Ask a question
                </Link>
              </div>

              <div className="feed-scrollbar-thin min-h-0 flex-1 overflow-y-auto border border-border bg-card">
                {questions.length === 0 ? (
                  <EmptyState
                    icon={<QuestionMarkIcon className="size-5" />}
                    title="No questions yet"
                    description="Ask the first question. Conflux drafts an answer from this workspace's documents."
                    action={
                      <Button variant="secondary" size="sm" asChild>
                        <Link href={`/spaces/${spaceId}/questions`}>
                          Ask your first question
                        </Link>
                      </Button>
                    }
                  />
                ) : (
                  <div className="divide-y divide-border">
                    {questions.map((question) => (
                      <ListRow
                        key={question.id}
                        href={`/spaces/${spaceId}/questions/${question.id}`}
                        icon={<QuestionMarkIcon className="size-4" />}
                        title={question.text}
                        meta={`${question.author.name}, ${question.answers.length} answer${question.answers.length !== 1 ? "s" : ""}`}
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
          <ExpertPanel
            title={`Top experts in ${space.name}`}
            experts={experts}
          />
        </aside>
      </div>
    </div>
  );
}
