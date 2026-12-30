"use client";

import { BorderBeam } from "border-beam";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";

type ComposerProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder: string;
  disabled?: boolean;
  loading?: boolean;
  maxLength?: number;
  hint?: string;
  rows?: number;
};

export function Composer({
  value,
  onChange,
  onSubmit,
  placeholder,
  disabled = false,
  loading = false,
  maxLength,
  hint,
  rows = 3,
}: ComposerProps) {
  const isDisabled = disabled || loading;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <BorderBeam
        theme="auto"
        colorVariant="ocean"
        borderRadius={0}
        active={!isDisabled}
      >
        <div className="border border-border bg-card transition-colors focus-within:border-ring focus-within:ring-1 focus-within:ring-ring/40">
          <Textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                onSubmit();
              }
            }}
            placeholder={placeholder}
            rows={rows}
            maxLength={maxLength}
            disabled={isDisabled}
            className="min-h-24 resize-none border-0 bg-transparent px-3.5 pt-3 pb-11 text-sm placeholder:text-muted-foreground/60 focus-visible:border-0 focus-visible:ring-0 dark:bg-transparent"
          />
          <div className="-mt-11 flex items-center justify-between gap-3 px-3 pb-2.5">
            <span className="hidden min-w-0 truncate text-[11px] text-muted-foreground sm:block">
              {hint ?? "Enter to send, Shift + Enter for a new line"}
            </span>
            <div className="ml-auto flex items-center gap-2">
              {maxLength && (
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  {value.length}/{maxLength}
                </span>
              )}
              <Button
                type="submit"
                size="sm"
                className="h-8 px-3"
                disabled={isDisabled || !value.trim()}
              >
                {loading ? <Spinner className="size-4" /> : "Send"}
              </Button>
            </div>
          </div>
        </div>
      </BorderBeam>
    </form>
  );
}
