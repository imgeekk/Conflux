"use client";

import { useState } from "react";
import { useWorkspace } from "@/lib/workspace-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/PageHeader";
import Loader from "@/components/Loader";
import {
  CheckCircleIcon,
  WarningOctagonIcon,
} from "@phosphor-icons/react";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";

export default function SettingsPage() {
  const { workspace } = useWorkspace();
  const [apiKey, setApiKey] = useState("");
  const [success, setSuccess] = useState(false);
  const {
    data: settings,
    isLoading,
    error: settingsError,
  } = useSettings(workspace?.id ?? "");
  const {
    mutate: updateSettings,
    isPending,
    error: updateError,
  } = useUpdateSettings(workspace?.id ?? "");

  async function handleSave() {
    if (!apiKey.trim()) return;
    updateSettings(
      { apiKey },
      {
        onSuccess: () => {
          setSuccess(true);
          setTimeout(() => setSuccess(false), 3000);
        },
      },
    );
  }

  async function handleRemove() {
    updateSettings({ apiKey: null });
  }

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (settingsError) {
    return (
      <div className="mx-auto flex h-full w-full max-w-3xl items-center justify-center">
        <p className="text-sm text-destructive">
          Error loading settings: {settingsError.message}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-3xl flex-col">
      <PageHeader
        title="Workspace settings"
        description="Manage how Conflux connects to Gemini for search and Q&A in this workspace."
      />

      <div className="feed-scrollbar-thin mt-6 min-h-0 flex-1 overflow-y-auto pb-2">
        <section className="border border-border bg-card">
          <header className="border-b border-border px-4 py-3">
            <h2 className="text-sm font-normal text-foreground">
              Gemini API key
            </h2>
            <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-muted-foreground">
              Provide your own Gemini API key for your team to use search and
              Q&amp;A. Without a key, the workspace is limited to 50 queries per
              month.
            </p>
          </header>

          <div className="space-y-4 p-4">
            {settings?.isOwner === false && (
              <p className="text-xs text-destructive">
                Only the workspace owner can manage the API key.
              </p>
            )}

            {settings?.hasApiKey ? (
              <div
                className={`motion-enter flex flex-wrap items-center gap-3 border border-chart-2/40 bg-chart-2/10 px-3 py-2.5 text-xs ${
                  settings.isOwner ? "justify-between" : "justify-start"
                }`}
              >
                <div className="flex items-center gap-2 text-foreground">
                  <CheckCircleIcon className="size-4 shrink-0 text-chart-2" />
                  API key is already configured
                </div>
                {settings.isOwner && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleRemove}
                    disabled={isPending || !settings?.isOwner}
                  >
                    {isPending ? (
                      <Spinner className="size-3.5" />
                    ) : (
                      "Remove key"
                    )}
                  </Button>
                )}
              </div>
            ) : settings?.isOwner ? (
              <>
                <div className="space-y-1 border border-border bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
                  <p>
                    Get your API key from{" "}
                    <a
                      href="https://aistudio.google.com/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground underline underline-offset-2 transition-colors hover:text-chart-2"
                    >
                      Google AI Studio
                    </a>
                    .
                  </p>
                  <p>
                    The key is encrypted and stored securely. It is only used
                    for API calls made by members of this workspace.
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    type="password"
                    placeholder="Paste your Gemini API key"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    disabled={isPending || !settings?.isOwner}
                    aria-label="Gemini API key"
                  />
                  <Button
                    onClick={handleSave}
                    disabled={
                      isPending || !settings?.isOwner || !apiKey.trim()
                    }
                  >
                    {isPending ? (
                      <Spinner className="size-3.5" />
                    ) : (
                      "Save key"
                    )}
                  </Button>
                </div>

                {updateError && updateError.message && (
                  <p className="motion-enter border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    {updateError.message}
                  </p>
                )}
                {success && (
                  <p className="motion-enter flex items-center gap-1.5 text-xs text-chart-2">
                    <CheckCircleIcon className="size-3.5" />
                    Saved successfully!
                  </p>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2.5 border border-border bg-muted/50 px-3 py-2.5 text-xs text-muted-foreground">
                <WarningOctagonIcon className="size-4 shrink-0 text-destructive" />
                API key is not yet configured.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
