"use client";

import { useState, Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useJoinWorkspace } from "@/hooks/use-invite";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSession } from "@/lib/auth-client";
import { Spinner } from "@/components/ui/spinner";
import { AuthShell } from "@/components/AuthShell";

function JoinForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [code, setCode] = useState(searchParams.get("code") ?? "");
  const [error, setError] = useState("");
  const { mutateAsync: joinWorkspace, isPending: joining } = useJoinWorkspace();
  const { data: session, isPending: sessionPending } = useSession();

  useEffect(() => {
    if (sessionPending || session) return;
    const callback = `/join?code=${encodeURIComponent(code)}`;
    router.replace(`/signup?callbackURL=${encodeURIComponent(callback)}`);
  }, [session, sessionPending, code, router]);

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!code.trim()) return;
    const result = await joinWorkspace(code.trim().toUpperCase());
    if (!result.ok) {
      setError(
        result.workspace
          ? "You're already a member of this workspace."
          : "Invalid or expired invite code.",
      );
      return;
    }
    router.push("/home");
  }

  if (sessionPending || !session) {
    return (
      <div className="flex min-h-40 flex-col items-center justify-center gap-3">
        <Spinner className="size-5 text-muted-foreground" />
        <p className="text-xs text-muted-foreground">
          Checking your session…
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 border border-border bg-card p-4"
    >
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="join-code"
          className="text-xs font-normal text-foreground"
        >
          Invite code
        </label>
        <Input
          id="join-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="e.g. 8XK2Q9AB"
          required
          autoFocus
        />
      </div>
      {error && (
        <p className="motion-enter border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {error}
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
  );
}

export default function JoinPage() {
  return (
    <AuthShell
      title="Join a workspace"
      description="Enter the invite code you received to join your team's workspace."
    >
      <Suspense
        fallback={
          <div className="flex min-h-40 items-center justify-center">
            <Spinner className="size-5 text-muted-foreground" />
          </div>
        }
      >
        <JoinForm />
      </Suspense>
    </AuthShell>
  );
}
