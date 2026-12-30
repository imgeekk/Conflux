"use client";

import { useEffect, useState } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeToggle } from "./ui/theme-toggle";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import SearchSheet from "./SearchSheet";

export default function Topbar() {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background/85 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/75 md:gap-3 md:px-5">
      <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-foreground" />
      <span className="hidden h-5 w-px bg-border sm:block" aria-hidden="true" />
      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        className="group flex h-9 min-w-0 flex-1 items-center gap-2.5 border border-border bg-muted/40 px-3 text-left text-sm text-muted-foreground transition-colors hover:border-ring/60 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring/50 sm:max-w-md dark:bg-input/20"
      >
        <MagnifyingGlassIcon className="size-4 shrink-0 transition-colors group-hover:text-foreground" />
        <span className="min-w-0 flex-1 truncate">
          Ask anything or search docs…
        </span>
        <kbd className="hidden h-5 shrink-0 items-center justify-center border border-border bg-background px-1.5 font-sans text-[10px] font-normal leading-none text-muted-foreground sm:inline-flex">
          Ctrl K
        </kbd>
      </button>
      <div className="flex flex-1 items-center justify-end">
        <ThemeToggle />
      </div>
      <SearchSheet open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
