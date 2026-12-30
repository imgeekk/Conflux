"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeftIcon } from "@phosphor-icons/react";
import { useWorkspace } from "@/lib/workspace-context";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/PageHeader";
import { useCreateSpace } from "@/hooks/use-spaces";

export default function Page() {
  const router = useRouter();
  const { workspace } = useWorkspace();
  const { mutate: createSpace, isPending, isError, error } = useCreateSpace();

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!workspace) return;
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    createSpace(
      { workspaceId: workspace.id, name, description },
      {
        onSuccess: (space) => {
          router.push(`/spaces/${space.id}`);
        },
        onError: (createError) => {
          console.error("Failed to create space:", createError);
        },
      },
    );
  }

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-xl flex-col">
      <div className="flex shrink-0 items-center pb-2">
        <Button variant="ghost" size="sm" asChild className="gap-1.5">
          <Link href="/home">
            <ArrowLeftIcon className="size-3.5" />
            Back
          </Link>
        </Button>
      </div>

      <div className="feed-scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        <PageHeader
          title="Create a space"
          description="Spaces organise your team's knowledge by topic or team."
        />

        <form
          onSubmit={handleSubmit}
          className="mt-6 flex flex-col gap-4 border border-border bg-card p-4 pb-4 md:p-5"
        >
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="space-name"
              className="text-[10px] font-normal text-muted-foreground"
            >
              Space name
            </label>
            <Input
              id="space-name"
              type="text"
              name="name"
              required
              autoFocus
              placeholder="e.g. Engineering, Product, Operations"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="space-description"
              className="text-[10px] font-normal text-muted-foreground"
            >
              Description{" "}
              <span className="font-normal text-muted-foreground/70">
                (optional)
              </span>
            </label>
            <Textarea
              id="space-description"
              name="description"
              rows={3}
              placeholder="What kind of knowledge lives here?"
              className="resize-none"
            />
          </div>

          {isError && (
            <p className="motion-enter border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error instanceof Error
                ? error.message
                : "Failed to create space. Please try again."}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-end">
            <Button variant="ghost" asChild>
              <Link href="/home">Cancel</Link>
            </Button>
            <Button type="submit" disabled={isPending || !workspace}>
              {isPending ? (
                <Spinner className="size-3.5" />
              ) : (
                "Create space"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
