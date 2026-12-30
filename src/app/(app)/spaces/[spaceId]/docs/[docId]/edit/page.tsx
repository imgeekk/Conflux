"use client";

import { useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeftIcon, FileIcon } from "@phosphor-icons/react";
import { TipTapEditor } from "@/components/tiptap-editor";
import { useDocument, useUpdateDocument } from "@/hooks/use-documents";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { TagPicker } from "@/components/TagPicker";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import Loader from "@/components/Loader";
import type { ApiDocument } from "@/lib/types";

type DocWithTags = {
  tags?: Array<{ id?: string; tag?: { id?: string } }>;
};

function getDocTagIds(doc: DocWithTags | null | undefined): string[] {
  return (doc?.tags ?? [])
    .map((docTag) => docTag.tag?.id ?? docTag.id)
    .filter((id): id is string => typeof id === "string");
}

function EditDocForm({
  doc,
  spaceId,
  docId,
}: {
  doc: ApiDocument;
  spaceId: string;
  docId: string;
}) {
  const router = useRouter();
  const { mutate: updateDoc, isPending } = useUpdateDocument(docId);

  const [changed, setChanged] = useState(false);
  const contentRef = useRef<string>("");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(() =>
    getDocTagIds(doc as DocWithTags),
  );

  function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!changed) return;
    const formData = new FormData(e.currentTarget);
    const title = formData.get("title") as string;
    const currentContent = contentRef.current || doc.content || "";
    if (!title.trim()) return;

    const originalTagIds = getDocTagIds(doc as DocWithTags);
    if (
      title === doc.title &&
      currentContent === (doc.content ?? "") &&
      JSON.stringify(selectedTagIds) === JSON.stringify(originalTagIds)
    ) {
      return;
    }

    updateDoc(
      {
        title: title.trim(),
        ...(currentContent !== (doc.content ?? "") && {
          content: currentContent,
        }),
        tagIds: selectedTagIds,
      },
      { onSuccess: () => router.push(`/spaces/${spaceId}/docs/${docId}`) },
    );
  }

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-3xl flex-col">
      <div className="flex shrink-0 items-center pb-4">
        <Button variant="ghost" size="sm" asChild className="gap-1.5">
          <Link href={`/spaces/${spaceId}/docs/${docId}`}>
            <ArrowLeftIcon className="size-3.5" />
            Back to document
          </Link>
        </Button>
      </div>

      <PageHeader
        className="shrink-0"
        title="Edit document"
        description="Update the title, content, or tags. Changes are re-embedded for search when you save."
      />

      <form onSubmit={handleSubmit} className="mt-6 flex min-h-0 flex-1 flex-col">
        <div className="feed-scrollbar-thin min-h-0 flex-1 space-y-5 overflow-y-auto pb-6">
          <div>
            <label
              htmlFor="doc-title"
              className="mb-2 block text-[10px] font-normal text-muted-foreground"
            >
              Title
            </label>
            <input
              id="doc-title"
              type="text"
              name="title"
              defaultValue={doc.title}
              onChange={() => setChanged(true)}
              placeholder="Add document title"
              required
              autoFocus
              className="w-full border-b border-border bg-transparent pb-3 text-2xl font-medium tracking-tight text-foreground outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-chart-2 md:text-3xl"
            />
          </div>

          <div>
            <p className="mb-2 text-[10px] font-normal text-muted-foreground">
              Content
            </p>
            <TipTapEditor
              content={doc.content ?? ""}
              onChange={(json) => {
                contentRef.current = json;
                setChanged(true);
              }}
              placeholder="Write your document..."
            />
          </div>

          <div className="border border-border bg-card p-4">
            <label className="mb-2 block text-[10px] font-normal text-muted-foreground">
              Tags
            </label>
            <TagPicker
              selectedIds={selectedTagIds}
              onChange={(ids) => {
                setSelectedTagIds(ids);
                setChanged(true);
              }}
            />
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Tags route questions to the right experts and make this document
              easier to find.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-muted-foreground">
            Saving re-indexes this document for search.
          </p>
          <div className="flex items-center gap-2 sm:justify-end">
            <Button variant="ghost" asChild>
              <Link href={`/spaces/${spaceId}/docs/${docId}`}>Cancel</Link>
            </Button>
            <Button type="submit" disabled={isPending || !changed}>
              {isPending ? <Spinner className="size-4" /> : "Save changes"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function EditDocPage() {
  const { spaceId, docId } = useParams<{ spaceId: string; docId: string }>();
  const { data: doc, isLoading } = useDocument(docId);

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="mx-auto flex h-full w-full max-w-3xl flex-col">
        <div className="flex shrink-0 items-center pb-4">
          <Button variant="ghost" size="sm" asChild className="gap-1.5">
            <Link href={`/spaces/${spaceId}`}>
              <ArrowLeftIcon className="size-3.5" />
              Back to space
            </Link>
          </Button>
        </div>
        <div className="border border-border bg-card">
          <EmptyState
            icon={<FileIcon className="size-5" />}
            title="Document not found"
            description="This document may have been removed, or you may not have access to it."
            action={
              <Button variant="outline" size="sm" asChild className="gap-1.5">
                <Link href={`/spaces/${spaceId}`}>
                  <ArrowLeftIcon className="size-3.5" />
                  Back to space
                </Link>
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <EditDocForm key={doc.id} doc={doc} spaceId={spaceId} docId={docId} />
  );
}
