import { Bell, Search, Moon, Sun, Check, AlertCircle, MessageSquare, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useTheme } from "@/components/theme-provider";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useNotifications, useMarkRead, useMarkAllRead } from "@/hooks/useNotifications";
import { useUser, useLogout } from "@/hooks/useAuth";
import { Link, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

const iconMap = {
  rent: Wallet,
  issue: MessageSquare,
  alert: AlertCircle,
};

export function Topbar() {
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const { data: user } = useUser();
  const logout = useLogout();

  const { data: items } = useNotifications();
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();

  const unread = (items ?? []).filter((n: any) => !n.read).length;

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => navigate("/login"),
    });
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur-md md:px-6">
      <SidebarTrigger className="text-foreground" />

      <div className="relative hidden flex-1 max-w-md md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search rooms, tenants, payments…"
          className="h-10 rounded-xl border-border/60 bg-muted/40 pl-9 focus-visible:ring-primary/30"
        />
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggle}
          aria-label="Toggle theme"
          className="rounded-xl text-muted-foreground hover:text-foreground"
        >
          {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </Button>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="relative rounded-xl text-muted-foreground hover:text-foreground" aria-label="Notifications">
              <Bell className="h-[18px] w-[18px]" />
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
                  {unread}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[360px] p-0 rounded-2xl shadow-float">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <div>
                <div className="text-sm font-semibold">Notifications</div>
                <div className="text-xs text-muted-foreground">{unread} unread</div>
              </div>
              <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => markAllRead.mutate()}>
                <Check className="mr-1 h-3.5 w-3.5" /> Mark all read
              </Button>
            </div>
            <div className="max-h-[360px] overflow-auto">
              {(items ?? []).length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">You're all caught up.</div>
              ) : (
                (items ?? []).slice(0, 6).map((n: any) => {
                  const Icon = iconMap[n.type as keyof typeof iconMap] || AlertCircle;
                  return (
                    <button
                      key={n.id}
                      onClick={() => markRead.mutate(n.id)}
                      className={cn(
                        "flex w-full items-start gap-3 border-b px-4 py-3 text-left transition-colors hover:bg-muted/50",
                        !n.read && "bg-muted/30"
                      )}
                    >
                      <div
                        className={cn(
                          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                          n.type === "rent" && "bg-success/15 text-success",
                          n.type === "issue" && "bg-info/15 text-info",
                          n.type === "alert" && "bg-destructive/15 text-destructive"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-medium">{n.title}</span>
                          {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />}
                        </div>
                        <p className="truncate text-xs text-muted-foreground">{n.body}</p>
                        <span className="text-[11px] text-muted-foreground/70">{n.time}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
            <div className="border-t p-2">
              <Button asChild variant="ghost" size="sm" className="w-full justify-center text-xs">
                <Link to="/notifications">View all notifications</Link>
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="ml-1 flex items-center gap-2 rounded-xl py-1 pr-2 pl-1 transition-colors hover:bg-muted/60">
              <Avatar className="h-9 w-9 border-2 border-primary/15">
                <AvatarFallback className="bg-gradient-primary text-primary-foreground text-xs font-semibold">
                  {user?.profile?.full_name?.split(" ").map((p: string) => p[0]).slice(0, 2).join("").toUpperCase() ?? "??"}
                </AvatarFallback>
              </Avatar>
              <div className="hidden text-left leading-tight md:block">
                <div className="text-sm font-semibold">{user?.profile?.full_name ?? "User"}</div>
                <div className="text-[11px] text-muted-foreground">{user?.role ?? "Guest"}</div>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-xl">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span>{user?.profile?.full_name ?? "User"}</span>
                <span className="text-xs font-normal text-muted-foreground">{user?.email ?? ""}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <Badge variant="secondary" className="ml-2 mt-1 mb-2">{user?.role ?? "Guest"}</Badge>
            <DropdownMenuSeparator />
            {user?.role !== "Staff" && (
              <>
                <DropdownMenuItem onClick={() => navigate("/settings")}>Profile settings</DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/settings")}>Preferences</DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

