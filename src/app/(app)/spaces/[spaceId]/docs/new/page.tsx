"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeftIcon } from "@phosphor-icons/react";
import { TipTapEditor } from "@/components/tiptap-editor";
import { useCreateDocument } from "@/hooks/use-documents";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { TagPicker } from "@/components/TagPicker";
import { PageHeader } from "@/components/PageHeader";

export default function NewDocPage() {
  const router = useRouter();
  const { spaceId } = useParams<{ spaceId: string }>();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const { mutate: createDoc, isPending } = useCreateDocument();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    createDoc(
      { title, content, spaceId, tagIds: selectedTagIds },
      { onSuccess: () => router.push(`/spaces/${spaceId}`) },
    );
  }

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-3xl flex-col">
      <div className="flex shrink-0 items-center pb-2">
        <Button variant="ghost" size="sm" asChild className="gap-1.5">
          <Link href={`/spaces/${spaceId}`}>
            <ArrowLeftIcon className="size-3.5" />
            Back to space
          </Link>
        </Button>
      </div>

      <PageHeader
        title="Start a new document"
        description="Give it a clear title, write what your team needs to know, then tag it so the right questions find it."
      />

      <form
        onSubmit={handleSubmit}
        className="mt-6 flex min-h-0 flex-1 flex-col"
      >
        <div className="feed-scrollbar-thin min-h-0 flex-1 space-y-5 overflow-y-auto pb-6">
          <input
            id="doc-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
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
                onChange={setSelectedTagIds}
              />
            </div>
          </div>

          <TipTapEditor
            content={content}
            onChange={setContent}
            placeholder="Start writing..."
          />

          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Saved documents are chunked and embedded for search.
          </p>
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-end">
          <Button variant="ghost" asChild>
            <Link href={`/spaces/${spaceId}`}>Cancel</Link>
          </Button>
          <Button type="submit" disabled={isPending || !title.trim()}>
            {isPending ? <Spinner className="size-4" /> : "Create document"}
          </Button>
        </div>
      </form>
    </div>
  );
}
