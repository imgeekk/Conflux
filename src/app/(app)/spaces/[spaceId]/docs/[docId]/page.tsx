import { notFound } from "next/navigation";
import Link from "next/link";
import { requireSession } from "@/lib/session";
import {
  getDocumentById,
  getMemberByUserIdAndWorkspaceId,
} from "@/lib/services";
import {
  ArrowLeftIcon,
  PencilSimpleIcon,
  ClockIcon,
  UserIcon,
  CubeIcon,
} from "@phosphor-icons/react/dist/ssr";
import { TipTapEditor } from "@/components/tiptap-editor";
import { Button } from "@/components/ui/button";
import { ExpertBadge } from "@/components/ExpertBadge";

type Params = Promise<{ spaceId: string; docId: string }>;

export default async function DocViewPage({ params }: { params: Params }) {
  const { spaceId, docId } = await params;
  const session = await requireSession();

  const doc = await getDocumentById(docId);
  if (!doc) notFound();

  const member = await getMemberByUserIdAndWorkspaceId(
    session.user.id,
    doc.space.workspaceId,
  );
  if (!member) notFound();

  const tags = (
    doc as unknown as {
      tags?: { tag: { id: string; name: string } }[];
    }
  ).tags;

  return (
    <div className="mx-auto w-full max-w-3xl pb-12">
      <div className="flex items-center justify-between gap-3 pb-6">
        <Button variant="ghost" size="sm" asChild className="gap-1.5">
          <Link href={`/spaces/${spaceId}`}>
            <ArrowLeftIcon className="size-3.5" />
            Back to space
          </Link>
        </Button>

        <Button variant="outline" size="sm" asChild>
          <Link href={`/spaces/${spaceId}/docs/${docId}/edit`}>
            <PencilSimpleIcon className="size-3.5" />
            Edit
          </Link>
        </Button>
      </div>

      <article>
        <header className="border-b border-border pb-6">
          <h1 className="text-balance text-3xl font-medium leading-tight text-foreground md:text-4xl">
            {doc.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <UserIcon className="size-3.5" />
              {doc.author.name}
            </span>
            <span>{doc.space.name}</span>
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon className="size-3.5" />
              Updated {new Date(doc.updatedAt).toLocaleDateString()}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CubeIcon className="size-3.5" />
              {doc.chunks.length} chunk{doc.chunks.length !== 1 ? "s" : ""}
            </span>
          </div>

          {tags && tags.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {tags.map((docTag) => (
                <span
                  key={docTag.tag.id}
                  className="inline-flex items-center border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-normal text-muted-foreground"
                >
                  {docTag.tag.name}
                </span>
              ))}
              <ExpertBadge tagId={tags[0].tag.id} />
            </div>
          )}
        </header>

        <div className="pt-6 md:pt-8">
          <TipTapEditor content={doc.content ?? undefined} readOnly />
        </div>
      </article>
    </div>
  );
}
