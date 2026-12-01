import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { BarChart3, BookOpen, Check, ChevronsUpDown, Inbox, LayoutDashboard, Settings, Users, Search, FlaskConical } from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader, SidebarMenu,
  SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useWorkspace } from "@/store/workspace";
import { agents, CURRENT_AGENT_ID } from "@/data/seed";
import { toast } from "sonner";
import { Logo } from "./logo";

const nav = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Inbox", url: "/inbox", icon: Inbox },
  { title: "Knowledge base", url: "/knowledge", icon: BookOpen },
  { title: "Customers", url: "/customers", icon: Users },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
  { title: "Settings", url: "/settings", icon: Settings },
] as const;

function WorkspaceSwitcher() {
  const { settings } = useWorkspace();
  const { state } = useSidebar();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton size="lg" aria-label="Switch workspace" className="data-[state=open]:bg-sidebar-accent">
          <Logo className="size-8 shrink-0" />
          {state === "expanded" && (
            <div className="grid min-w-0 flex-1 text-left leading-tight">
              <span className="truncate text-sm font-semibold">SupportPilot AI</span>
              <span className="truncate text-xs text-muted-foreground">{settings.workspaceName}</span>
            </div>
          )}
          {state === "expanded" && <ChevronsUpDown className="size-4 text-muted-foreground" />}
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuLabel className="text-xs text-muted-foreground">Workspaces</DropdownMenuLabel>
        <DropdownMenuItem>
          <span className="flex-1">{settings.workspaceName}</span>
          <Check className="size-4" />
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => toast.info("Additional workspaces are available once accounts are set up. This is a demo workspace.")}>
          Create workspace…
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function AppSidebar() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const { conversations } = useWorkspace();
  const unread = conversations.filter((c) => c.unread && c.status !== "resolved").length;
  const me = agents.find((a) => a.id === CURRENT_AGENT_ID)!;
  const { state } = useSidebar();
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <WorkspaceSwitcher />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {nav.map((item) => {
                const active = item.url === "/" ? path === "/" : path.startsWith(item.url);
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
                      <Link to={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                    {item.url === "/inbox" && unread > 0 && <SidebarMenuBadge>{unread}</SidebarMenuBadge>}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center gap-2 rounded-md p-1.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold">{me.initials}</span>
          {state === "expanded" && (
            <div className="grid min-w-0 leading-tight">
              <span className="truncate text-sm font-medium">{me.name}</span>
              <span className="truncate text-xs text-muted-foreground">{me.role}</span>
            </div>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

export function DemoBadge({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border border-warning/50 bg-warning/15 px-2 py-0.5 text-xs font-medium text-warning-foreground ${className}`}>
      <FlaskConical className="size-3" aria-hidden /> Demo workspace
    </span>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-12 items-center gap-3 border-b bg-background/90 px-3 backdrop-blur">
            <SidebarTrigger aria-label="Toggle navigation" />
            <Link to="/inbox" className="hidden h-8 w-full max-w-sm items-center gap-2 rounded-md border bg-card px-2.5 text-sm text-muted-foreground hover:border-ring/50 sm:flex">
              <Search className="size-4" /> Search conversations…
            </Link>
            <div className="ml-auto flex items-center gap-2">
              <DemoBadge />
            </div>
          </header>
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
