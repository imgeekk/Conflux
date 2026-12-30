"use client";

import { useState } from "react";
import { useSession } from "@/lib/auth-client";
import { useWorkspace } from "@/lib/workspace-context";
import { useWorkspaceMembers, useRemoveMember } from "@/hooks/use-members";
import {
  useWorkspaceInvites,
  useCreateInvite,
  useRevokeInvite,
} from "@/hooks/use-invite";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import Loader from "@/components/Loader";
import {
  UsersThreeIcon,
  PlusIcon,
  TrashIcon,
  LinkIcon,
  HashIcon,
  XIcon,
} from "@phosphor-icons/react";

function getInviteStatus(invite: {
  revoked: boolean;
  expiresAt: string | null;
  maxUses: number | null;
  uses: number;
}) {
  if (invite.revoked)
    return {
      label: "Revoked",
      className: "border-border bg-muted text-muted-foreground",
    };
  if (invite.expiresAt && new Date(invite.expiresAt) < new Date())
    return {
      label: "Expired",
      className: "border-destructive/30 bg-destructive/10 text-destructive",
    };
  if (invite.maxUses !== null && invite.uses >= invite.maxUses)
    return {
      label: "Fully used",
      className: "border-border bg-muted text-muted-foreground",
    };
  return {
    label: "Active",
    className: "border-chart-2/40 bg-chart-2/10 text-chart-2",
  };
}

export default function MembersPage() {
  const { data: session } = useSession();
  const { workspace } = useWorkspace();
  const workspaceId = workspace?.id ?? "";
  const currentUserId = session?.user?.id;
  const { data: members = [], isLoading } = useWorkspaceMembers(workspaceId);
  const { mutate: removeMember } = useRemoveMember(workspaceId);
  const { data: invites = [] } = useWorkspaceInvites(workspaceId);
  const { mutate: createInvite, isPending: creating } =
    useCreateInvite(workspaceId);
  const { mutate: revokeInvite } = useRevokeInvite(workspaceId);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [freshInviteId, setFreshInviteId] = useState<string | null>(null);
  const [maxUses, setMaxUses] = useState("1");
  const parsedMaxUses = maxUses.trim() === "" ? null : Number(maxUses);
  const maxUsesValid =
    parsedMaxUses === null ||
    (Number.isInteger(parsedMaxUses) && parsedMaxUses > 0);

  function handleGenerate() {
    if (!maxUsesValid) return;
    createInvite(
      { maxUses: parsedMaxUses },
      {
        onSuccess: (invite) => {
          const link = `${window.location.origin}/join?code=${invite.code}`;
          navigator.clipboard.writeText(link);
          setCopiedId(invite.id);
          setFreshInviteId(invite.id);
          setTimeout(() => setCopiedId(null), 2000);
          setTimeout(() => setFreshInviteId(null), 500);
        },
      },
    );
  }

  async function handleCopy(inviteId: string, code: string) {
    await navigator.clipboard.writeText(
      `${window.location.origin}/join?code=${code}`,
    );
    setCopiedId(inviteId);
    setTimeout(() => setCopiedId(null), 2000);
  }

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="mx-auto flex h-full w-full max-w-3xl items-center justify-center">
        <p className="text-sm text-destructive">Workspace not found.</p>
      </div>
    );
  }

  if (workspace.role !== "OWNER") {
    return (
      <div className="mx-auto flex h-full min-h-0 w-full max-w-3xl flex-col">
        <PageHeader
          title="Members & invites"
          description={`People with access to ${workspace.name}, and links to bring in teammates.`}
        />
        <div className="mt-6 border border-border bg-card">
          <EmptyState
            icon={<UsersThreeIcon className="size-5" />}
            title="Owner access only"
            description="Only the workspace owner can manage members and invite links."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-3xl flex-col">
      <PageHeader
        title="Members & invites"
        description={`People with access to ${workspace.name}, and links to bring in teammates.`}
      />

      <div className="feed-scrollbar-thin mt-6 min-h-0 flex-1 space-y-6 overflow-y-auto pb-2">
        <section className="border border-border bg-card">
          <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div className="min-w-0">
              <h2 className="text-sm font-normal text-foreground">Members</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                People with access to {workspace.name}
              </p>
            </div>
            <span className="border border-border bg-background px-2 py-0.5 text-[11px] text-muted-foreground tabular-nums">
              {members.length}
            </span>
          </header>

          {members.length === 0 ? (
            <EmptyState
              icon={<UsersThreeIcon className="size-5" />}
              title="No members yet"
              description="Invite teammates with a link below."
            />
          ) : (
            <div className="divide-y divide-border">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  {member.user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={member.user.image}
                      alt={member.user.name}
                      className="size-8 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-chart-2/10 text-xs font-normal text-chart-2">
                      {member.user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-normal leading-snug text-foreground">
                      {member.user.name}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      {member.user.email}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 border px-1.5 py-0.5 text-[10px] font-normal ${
                      member.role === "OWNER"
                        ? "border-chart-2/40 bg-chart-2/10 text-chart-2"
                        : "border-border bg-background text-muted-foreground"
                    }`}
                  >
                    {member.role === "OWNER" ? "Owner" : "Member"}
                  </span>
                  {member.role !== "OWNER" &&
                    member.userId !== currentUserId && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => removeMember(member.id)}
                        title="Remove member"
                      >
                        <TrashIcon className="size-4" />
                      </Button>
                    )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="border border-border bg-card">
          <header className="border-b border-border px-4 py-3">
            <h2 className="text-sm font-normal text-foreground">
              Invite links
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Share a link or code to add members to {workspace.name}.
            </p>
          </header>

          <div className="flex flex-col gap-4 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex w-full flex-col gap-1.5 sm:w-32">
                <label
                  htmlFor="max-uses"
                  className="text-[10px] font-normal text-muted-foreground"
                >
                  Max uses
                </label>
                <Input
                  id="max-uses"
                  type="number"
                  min={1}
                  value={maxUses}
                  onChange={(e) => setMaxUses(e.target.value)}
                  placeholder="∞"
                  title="Leave empty for unlimited"
                />
              </div>
              <Button
                onClick={handleGenerate}
                disabled={creating || !maxUsesValid}
              >
                {creating ? (
                  <Spinner className="size-3.5" />
                ) : (
                  <>
                    <PlusIcon className="size-3.5" />
                    Generate invite link
                  </>
                )}
              </Button>
              <p className="pb-1.5 text-[11px] text-muted-foreground sm:ml-auto">
                Leave max uses empty for unlimited.
              </p>
            </div>

            {invites.length === 0 ? (
              <div className="border border-dashed border-border px-4 py-8 text-center">
                <p className="text-xs font-normal text-foreground">
                  No invites yet
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Generate a link above to invite a teammate.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {invites.map((invite) => {
                  const status = getInviteStatus(invite);
                  const isActive =
                    !invite.revoked &&
                    !(
                      invite.expiresAt &&
                      new Date(invite.expiresAt) < new Date()
                    ) &&
                    !(
                      invite.maxUses !== null &&
                      invite.uses >= invite.maxUses
                    );
                  return (
                    <div
                      key={invite.id}
                      className={`flex flex-col gap-3 border border-border p-3 transition-[background-color,opacity] duration-200 ease-out ${
                        invite.revoked
                          ? "bg-muted/30 opacity-70"
                          : "bg-background"
                      } ${freshInviteId === invite.id ? "motion-enter" : ""}`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="min-w-0 flex-1 truncate font-mono text-xs text-foreground">
                          {invite.code}
                        </code>
                        <span
                          className={`shrink-0 border px-1.5 py-0.5 text-[10px] font-normal ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                        <span>
                          {invite.uses}/{invite.maxUses ?? "∞"} uses
                        </span>
                        {invite.expiresAt && (
                          <span>
                            Expires{" "}
                            {new Date(invite.expiresAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      {isActive ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCopy(invite.id, invite.code)}
                          >
                            <LinkIcon className="size-3.5" />
                            {copiedId === invite.id ? "Copied!" : "Copy Link"}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              navigator.clipboard.writeText(invite.code);
                              setCopiedId(invite.id);
                              setTimeout(() => setCopiedId(null), 2000);
                            }}
                          >
                            <HashIcon className="size-3.5" />
                            {copiedId === invite.id ? "Copied!" : "Copy Code"}
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => revokeInvite(invite.id)}
                          >
                            <XIcon className="size-3.5" />
                            Revoke
                          </Button>
                        </div>
                      ) : (
                        <p className="text-[11px] text-muted-foreground">
                          {invite.revoked
                            ? "This invite has been revoked"
                            : "This invite is no longer valid"}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
