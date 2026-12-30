"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth-client";
import {
  Sidebar as SidebarPrimitive,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import {
  HouseIcon,
  QuestionIcon,
  PlusIcon,
  GearIcon,
  SignOutIcon,
  FolderIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react";
import { useWorkspace } from "@/lib/workspace-context";
import { useSpaces } from "@/hooks/use-spaces";
import { Skeleton } from "./ui/skeleton";

export default function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const { workspace } = useWorkspace();
  const { data: spaces = [], isLoading } = useSpaces(workspace?.id ?? "");

  const navItems = [
    { href: "/home", label: "Home", icon: HouseIcon },
    { href: "/questions", label: "All Questions", icon: QuestionIcon },
    { href: "/workspace/members", label: "Members", icon: UsersThreeIcon },
  ];

  async function handleSignOut() {
    await signOut({ fetchOptions: { onSuccess: () => router.push("/login") } });
  }

  const navButtonClass =
    "relative h-8 gap-2.5 px-2.5 text-[13px] text-sidebar-foreground/75 transition-colors data-[active=true]:bg-sidebar-accent data-[active=true]:font-normal data-[active=true]:text-sidebar-accent-foreground data-[active=true]:[&>svg]:text-chart-2";

  return (
    <SidebarPrimitive collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border p-2">
        <Link
          href="/home"
          className="flex items-center gap-2.5 px-1.5 py-1.5 transition-colors hover:bg-sidebar-accent/60 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <img
            src="/logo.png"
            alt="Conflux Logo"
            className="size-7 shrink-0"
          />
          <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <span className="block truncate text-[13px] font-medium leading-tight tracking-tight text-sidebar-foreground">
              {workspace?.name ?? "Conflux"}
            </span>
            <span className="mt-0.5 block text-[10px] text-sidebar-foreground/50">
              Workspace
            </span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="py-2">
        <SidebarGroup className="p-2 pb-1">
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {navItems.map(({ href, label, icon: Icon }) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton
                    asChild
                    isActive={
                      pathname === href || pathname.startsWith(`${href}/`)
                    }
                    tooltip={label}
                    className={navButtonClass}
                  >
                    <Link href={href}>
                      <Icon className="size-4 shrink-0" />
                      <span>{label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="p-2 pt-3">
          <SidebarGroupLabel asChild>
            <div className="mb-1 flex h-6 w-full items-center justify-between px-2.5 text-[10px] font-normal text-sidebar-foreground/45">
              <span>Spaces</span>
              <Link
                href="/spaces/new"
                className="flex size-5 items-center justify-center text-sidebar-foreground/50 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
                title="New space"
                aria-label="New space"
              >
                <PlusIcon className="size-3.5" />
              </Link>
            </div>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {isLoading ? (
                <>
                  <Skeleton className="mb-1.5 h-8 w-full" />
                  <Skeleton className="mb-1.5 h-8 w-full" />
                  <Skeleton className="mb-1.5 h-8 w-full" />
                </>
              ) : spaces.length === 0 ? (
                <p className="px-2.5 py-1.5 text-xs leading-relaxed text-sidebar-foreground/50">
                  No spaces yet
                </p>
              ) : (
                spaces.map((space) => (
                  <SidebarMenuItem key={space.id}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname.startsWith(`/spaces/${space.id}`)}
                      tooltip={space.name}
                      className={navButtonClass}
                    >
                      <Link href={`/spaces/${space.id}`}>
                        <FolderIcon className="size-4 shrink-0 text-chart-2" />
                        <span className="truncate">{space.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-2">
        {session?.user && (
          <div className="flex items-center gap-2.5 px-1.5 py-1.5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
            {session.user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={session.user.image}
                alt={session.user.name}
                className="size-7 shrink-0 rounded-full object-cover"
              />
            ) : (
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-chart-2/10 text-xs font-normal text-chart-2">
                {session.user.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-[13px] font-normal leading-tight text-sidebar-foreground">
                {session.user.name}
              </p>
              {session.user.email && (
                <p className="mt-0.5 truncate text-[11px] text-sidebar-foreground/50">
                  {session.user.email}
                </p>
              )}
            </div>
          </div>
        )}
        <SidebarMenu className="gap-0.5">
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip="Settings"
              className={navButtonClass}
            >
              <Link href="/workspace/settings">
                <GearIcon className="size-4 shrink-0" />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleSignOut}
              tooltip="Sign out"
              className={`${navButtonClass} hover:text-destructive`}
            >
              <SignOutIcon className="size-4 shrink-0" />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </SidebarPrimitive>
  );
}
