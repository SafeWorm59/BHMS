import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNotifications, useMarkRead, useMarkAllRead, useDeleteNotification } from "@/hooks/useNotifications";
import { Wallet, MessageSquare, AlertCircle, Trash2, Check, BellOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/empty-state";
import { useState } from "react";

const iconMap = { rent: Wallet, issue: MessageSquare, alert: AlertCircle };

const Notifications = () => {
  const [tab, setTab] = useState<"all" | "unread" | "rent" | "issue" | "alert">("all");

  const { data: items, isLoading } = useNotifications();
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();
  const remove = useDeleteNotification();

  const filtered = (items ?? []).filter((n: any) =>
    tab === "all" ? true : tab === "unread" ? !n.read : n.type === tab
  );

  return (
    <AppLayout>
      <PageHeader
        title="Notifications"
        description="Stay updated on rent, issues, and system alerts."
        actions={<Button variant="outline" onClick={() => markAllRead.mutate()} className="rounded-xl"><Check className="mr-2 h-4 w-4" /> Mark all read</Button>}
      />

      <Card className="rounded-2xl border-border/60 shadow-soft">
        <CardContent className="p-4 md:p-6">
          <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
            <TabsList className="mb-4 rounded-xl">
              <TabsTrigger value="all" className="rounded-lg">All</TabsTrigger>
              <TabsTrigger value="unread" className="rounded-lg">Unread</TabsTrigger>
              <TabsTrigger value="rent" className="rounded-lg">Rent</TabsTrigger>
              <TabsTrigger value="issue" className="rounded-lg">Issues</TabsTrigger>
              <TabsTrigger value="alert" className="rounded-lg">Alerts</TabsTrigger>
            </TabsList>
          </Tabs>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState icon={<BellOff className="h-5 w-5" />} title="Nothing here" description="You're all caught up." />
          ) : (
            <ul className="divide-y divide-border rounded-xl border">
              {filtered.map((n: any) => {
                const Icon = iconMap[n.type as keyof typeof iconMap] || AlertCircle;
                return (
                  <li key={n.id} className={cn("flex items-start gap-4 p-4 transition-colors hover:bg-muted/40", !n.read && "bg-muted/30")}>
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                        n.type === "rent" && "bg-success/15 text-success",
                        n.type === "issue" && "bg-info/15 text-info",
                        n.type === "alert" && "bg-destructive/15 text-destructive"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold">{n.title}</p>
                        {!n.read && <span className="h-2 w-2 rounded-full bg-primary" />}
                      </div>
                      <p className="text-sm text-muted-foreground">{n.body}</p>
                      <p className="mt-1 text-xs text-muted-foreground/70">{n.time}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {!n.read && (
                        <Button variant="ghost" size="sm" onClick={() => markRead.mutate(n.id)} className="h-8 text-xs">Mark read</Button>
                      )}
                      <Button variant="ghost" size="icon" onClick={() => remove.mutate(n.id)} className="h-8 w-8 text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </AppLayout>
  );
};

export default Notifications;

