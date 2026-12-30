import { useState } from "react";
import { PlusIcon, XIcon } from "@phosphor-icons/react";
import { useTags, useCreateTag } from "@/hooks/use-tags";
import { useWorkspace } from "@/lib/workspace-context";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";

export function TagPicker({
  selectedIds,
  onChange,
}: {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}) {
  const { workspace } = useWorkspace();
  const workspaceId = workspace?.id ?? "";
  const { data: tags = [] } = useTags(workspaceId);
  const { mutate: createTag } = useCreateTag(workspaceId);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = tags.filter((tag) =>
    tag.name.toLowerCase().includes(search.toLowerCase()),
  );

  const exactMatch = tags.find(
    (tag) => tag.name.toLowerCase() === search.toLowerCase(),
  );
  const showCreate = search.trim().length > 0 && !exactMatch;

  function handleSelect(tagId: string) {
    if (selectedIds.includes(tagId)) {
      onChange(selectedIds.filter((id) => id !== tagId));
    } else {
      onChange([...selectedIds, tagId]);
    }
    setSearch("");
  }

  function handleRemove(tagId: string) {
    onChange(selectedIds.filter((id) => id !== tagId));
  }

  function handleCreate() {
    createTag(search.trim(), {
      onSuccess: (tag) => {
        onChange([...selectedIds, tag.id]);
        setSearch("");
      },
    });
  }

  const selectedTags = tags.filter((tag) => selectedIds.includes(tag.id));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls="tag-picker-options"
          className="flex min-h-9 w-full cursor-pointer flex-wrap items-center gap-1.5 border border-input bg-muted/40 p-2 text-left text-xs transition-colors hover:bg-muted/60 focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50 focus-visible:outline-none dark:bg-input/20"
        >
          {selectedTags.length > 0 ? (
            selectedTags.map((tag) => (
              <span
                key={tag.id}
                className="inline-flex items-center gap-1 border border-border bg-background px-2 py-0.5 text-xs font-normal text-foreground"
              >
                {tag.name}
                <span
                  role="button"
                  tabIndex={-1}
                  aria-label={`Remove ${tag.name}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    handleRemove(tag.id);
                  }}
                  className="inline-flex size-4 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <XIcon className="size-3" />
                </span>
              </span>
            ))
          ) : (
            <span className="text-xs text-muted-foreground/70">Add tags…</span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        id="tag-picker-options"
        className="w-(--radix-popover-trigger-width) min-w-56 p-0 shadow-md"
        align="start"
      >
        <Command shouldFilter={false}>
          <CommandInput
            value={search}
            onValueChange={setSearch}
            placeholder="Search or create a tag…"
          />
          <CommandList>
            <CommandEmpty>
              {showCreate ? (
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs text-foreground transition-colors hover:bg-muted"
                  onClick={handleCreate}
                >
                  <PlusIcon className="size-3.5 text-chart-2" />
                  Create &ldquo;{search.trim()}&rdquo;
                </button>
              ) : (
                <div className="py-6 text-center text-xs text-muted-foreground">
                  No tags found
                </div>
              )}
            </CommandEmpty>
            <CommandGroup>
              {filtered.map((tag) => (
                <CommandItem
                  key={tag.id}
                  onSelect={() => handleSelect(tag.id)}
                  data-checked={selectedIds.includes(tag.id)}
                  className="px-3 text-xs"
                >
                  {tag.name}
                </CommandItem>
              ))}
              {showCreate && filtered.length > 0 && (
                <CommandItem
                  onSelect={handleCreate}
                  className="gap-2 px-3 text-xs text-foreground"
                >
                  <PlusIcon className="size-3.5 text-chart-2" />
                  Create &ldquo;{search.trim()}&rdquo;
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
