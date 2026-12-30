"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCreateWorkspace } from "@/hooks/use-workspace";
import { useJoinWorkspace } from "@/hooks/use-invite";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AuthShell } from "@/components/AuthShell";

export default function NewWorkspacePage() {
  const router = useRouter();
  const {
    mutateAsync: createWorkspace,
    isPending,
    isError,
  } = useCreateWorkspace();

  const [mode, setMode] = useState<"create" | "join">("create");
  const [code, setCode] = useState("");
  const [joinError, setJoinError] = useState("");
  const { mutateAsync: joinWorkspace, isPending: joining } = useJoinWorkspace();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const name = formData.get("name") as string;
    await createWorkspace({ name });
    router.push("/home");
  }

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    setJoinError("");
    if (!code.trim()) return;
    try {
      const result = await joinWorkspace(code.trim().toUpperCase());
      if (!result.ok) {
        setJoinError(
          result.workspace
            ? "You're already a member of this workspace."
            : "Invalid or expired invite code.",
        );
        return;
      }
      router.push("/home");
    } catch (err) {
      setJoinError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    }
  }

  return (
    <AuthShell
      title={mode === "create" ? "Create your workspace" : "Join a workspace"}
      description={
        mode === "create"
          ? "This is your team's home in Conflux. You can invite teammates once it's set up."
          : "Enter the invite code you received to join your team's workspace."
      }
    >
      <Tabs
        value={mode}
        onValueChange={(v) => setMode(v as "create" | "join")}
      >
        <TabsList className="w-full">
          <TabsTrigger value="create">Create</TabsTrigger>
          <TabsTrigger value="join">Join</TabsTrigger>
        </TabsList>

        <TabsContent value="create" className="motion-enter pt-4">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 border border-border bg-card p-4"
          >
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="workspace-name"
                className="text-xs font-normal text-foreground"
              >
                Workspace name
              </label>
              <Input
                id="workspace-name"
                type="text"
                name="name"
                required
                autoFocus
                placeholder="Acme Inc."
              />
            </div>
            {isError && (
              <p className="motion-enter border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                Something went wrong. Please try again.
              </p>
            )}
            <Button
              type="submit"
              size="lg"
              disabled={isPending}
              className="w-full"
            >
              {isPending ? (
                <Spinner className="size-4" />
              ) : (
                "Create workspace"
              )}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="join" className="motion-enter pt-4">
          <form
            onSubmit={handleJoin}
            className="flex flex-col gap-4 border border-border bg-card p-4"
          >
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="invite-code"
                className="text-xs font-normal text-foreground"
              >
                Invite code
              </label>
              <Input
                id="invite-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                autoFocus
                placeholder="e.g. 8XK2Q9AB"
              />
            </div>
            {joinError && (
              <p className="motion-enter border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {joinError}
              </p>
            )}
            <Button
              type="submit"
              size="lg"
              disabled={joining || !code.trim()}
              className="w-full"
            >
              {joining ? <Spinner className="size-4" /> : "Join workspace"}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </AuthShell>
  );
}
