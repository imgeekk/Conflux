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
    <div className="mx-auto w-full max-w-3xl pb-12">
      <div className="flex items-center pb-2">
        <Button variant="ghost" size="sm" asChild className="gap-1.5">
          <Link href={`/spaces/${spaceId}/docs/${docId}`}>
            <ArrowLeftIcon className="size-3.5" />
            Back to document
          </Link>
        </Button>
      </div>

      <PageHeader
        title="Edit document"
        description="Update the title, content, or tags. Changes are re-embedded for search when you save."
      />

      <form onSubmit={handleSubmit} className="mt-6">
        <div className="space-y-5 pb-6">
          <input
            id="doc-title"
            type="text"
            name="title"
            defaultValue={doc.title}
            onChange={() => setChanged(true)}
            placeholder="Untitled document"
            aria-label="Document title"
            required
            autoFocus
            className="w-full bg-transparent text-2xl font-medium leading-tight tracking-tight text-foreground outline-none placeholder:text-muted-foreground/40 md:text-3xl"
          />

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <span className="shrink-0 text-[11px] font-normal text-muted-foreground">
              Tags
            </span>
            <div className="min-w-0 flex-1">
              <TagPicker
                selectedIds={selectedTagIds}
                onChange={(ids) => {
                  setSelectedTagIds(ids);
                  setChanged(true);
                }}
              />
            </div>
          </div>

          <TipTapEditor
            content={doc.content ?? ""}
            onChange={(json) => {
              contentRef.current = json;
              setChanged(true);
            }}
            placeholder="Start writing..."
          />

          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Tags route questions to the right experts, and saving re-indexes
            this document for search.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-end">
          <Button variant="ghost" asChild>
            <Link href={`/spaces/${spaceId}/docs/${docId}`}>Cancel</Link>
          </Button>
          <Button type="submit" disabled={isPending || !changed}>
            {isPending ? <Spinner className="size-4" /> : "Save changes"}
          </Button>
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
      <div className="flex w-full items-center justify-center py-24">
        <Loader />
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="mx-auto w-full max-w-3xl pb-12">
        <div className="flex items-center pb-2">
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
