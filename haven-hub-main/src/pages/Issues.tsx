import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Send, Search, Paperclip } from "lucide-react";
import { useIssues, useCreateMessage, useUpdateIssue } from "@/hooks/useIssues";
import { StatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const initials = (name: string) =>
  name?.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase() ?? "??";

const Issues = () => {
  const { data: issues, isLoading } = useIssues();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");

  const createMessage = useCreateMessage();
  const updateIssue = useUpdateIssue();

  const active = (issues ?? []).find((i: any) => i.id === activeId) ?? (issues ?? [])[0];
  const filtered = (issues ?? []).filter(
    (i: any) => {
      const tenantIdFromQuery = new URLSearchParams(window.location.search).get("tenantId");
      const matchTenant = tenantIdFromQuery ? String(i.tenant?.id) === tenantIdFromQuery : true;
      return (
        matchTenant &&
        (!search ||
          i.title?.toLowerCase().includes(search.toLowerCase()) ||
          i.tenant?.profile?.full_name?.toLowerCase().includes(search.toLowerCase()))
      );
    }
  );


  const send = () => {
    if (!input.trim() || !active) return;
    createMessage.mutate(
      { issue_id: active.id, body: input.trim() },
      { onSuccess: () => setInput("") }
    );
  };

  const setStatus = (s: string) => {
    if (!active) return;
    updateIssue.mutate(
      { id: active.id, status: s },
      { onSuccess: () => toast.success(`Marked as ${s}`) }
    );
  };

  return (
    <AppLayout>
      <PageHeader title="Issue Reports" description="Reply to tenant requests and track resolution." />

      <Card className="grid h-[calc(100vh-220px)] min-h-[520px] grid-cols-1 overflow-hidden rounded-2xl border-border/60 shadow-soft md:grid-cols-[340px_1fr]">
        {/* Issues list */}
        <div className="flex flex-col border-r">
          <div className="border-b p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search issues…" value={search} onChange={(e) => setSearch(e.target.value)} className="h-9 rounded-lg pl-9" />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="space-y-2 p-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : (
              filtered.map((i: any) => (
                <button
                  key={i.id}
                  onClick={() => setActiveId(i.id)}
                  className={cn(
                    "flex w-full items-start gap-3 border-b px-3 py-3 text-left transition-colors hover:bg-muted/50",
                    activeId === i.id && "bg-muted/60"
                  )}
                >
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">{initials(i.tenant?.profile?.full_name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold">{i.tenant?.profile?.full_name}</span>
                      <span className="text-[11px] text-muted-foreground">{new Date(i.updated_at).toLocaleDateString()}</span>
                    </div>
                    <p className="truncate text-xs font-medium text-foreground/90">{i.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{i.messages?.[i.messages.length - 1]?.body ?? "No messages yet"}</p>
                    <div className="mt-1 flex items-center justify-between">
                      <StatusBadge status={i.status} className="text-[10px]" />
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat */}
        <div className="flex min-w-0 flex-col">
          {active ? (
            <>
              <div className="flex items-center justify-between border-b p-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">{initials(active.tenant?.profile?.full_name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold">{active.title}</p>
                    <p className="text-xs text-muted-foreground">{active.tenant?.profile?.full_name} · Room {active.room?.number}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="hidden gap-1 md:flex">
                    {(["Pending", "Ongoing", "Resolved"] as const).map((s) => (
                      <Button
                        key={s}
                        variant={active.status === s ? "default" : "outline"}
                        size="sm"
                        onClick={() => setStatus(s)}
                        className={cn("h-8 rounded-lg text-xs", active.status === s && "bg-primary text-primary-foreground")}
                      >
                        {s}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

<div className="flex-1 space-y-3 overflow-y-auto bg-muted/20 p-4">
                 {(active.messages ?? []).map((m: any, idx: number) => {
                   // Determine if message is from the current viewer (right-aligned) or other party (left-aligned)
                   // Staff/owner messages are right-aligned, tenant messages are left-aligned
                   const isViewerMessage = m.sender_id !== active.tenant_id;
                   return (
                     <div key={idx} className={cn("flex", isViewerMessage ? "justify-end" : "justify-start")}>
                       <div className={cn("max-w-[75%] space-y-1", isViewerMessage && "text-right")}>
                         <div
                           className={cn(
                             "inline-block rounded-2xl px-4 py-2.5 text-sm shadow-soft",
                             isViewerMessage
                               ? "bg-primary text-primary-foreground rounded-br-md"
                               : "bg-card text-card-foreground border rounded-bl-md"
                           )}
                         >
                           {m.body}
                         </div>
                         <p className="text-[11px] text-muted-foreground">{new Date(m.created_at).toLocaleTimeString()}</p>
                       </div>
                     </div>
                   );
                 })}
               </div>

              <div className="border-t bg-card p-3">
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0 text-muted-foreground"><Paperclip className="h-4 w-4" /></Button>
                  <Input
                    placeholder="Type a message…"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && send()}
                    className="h-10 rounded-xl"
                  />
                  <Button onClick={send} disabled={createMessage.isPending} className="h-10 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
                    <Send className="mr-2 h-4 w-4" /> Send
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              Select an issue to view the conversation
            </div>
          )}
        </div>
      </Card>
    </AppLayout>
  );
};

export default Issues;

