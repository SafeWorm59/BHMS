import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useUser } from "@/hooks/useAuth";
import { useTenantPayments } from "@/hooks/usePayments";
import { useTenantIssues, useCreateIssue } from "@/hooks/useIssues";
import {
  CalendarDays, DoorOpen, MessageSquarePlus, Phone, Receipt, Wallet, Mail,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PHP } from "@/lib/utils";

const MyPortal = () => {
  const { data: user, isLoading: userLoading } = useUser();
  const { data: payments, isLoading: paymentsLoading } = useTenantPayments();
  const { data: issues, isLoading: issuesLoading } = useTenantIssues();
  const createIssue = useCreateIssue();

  const tenant = user?.tenant;
  const room = tenant?.room;

  const [issueOpen, setIssueOpen] = useState(false);
  const [issueTitle, setIssueTitle] = useState("");
  const [issueBody, setIssueBody] = useState("");

  const upcoming = (payments ?? []).find((r: any) => r.status !== "Paid") ?? (payments ?? [])[0];

  const submitIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueTitle.trim() || !issueBody.trim()) {
      toast.error("Please complete all fields.");
      return;
    }
    createIssue.mutate(
      { title: issueTitle.trim(), body: issueBody.trim() },
      {
        onSuccess: () => {
          setIssueOpen(false);
          setIssueTitle("");
          setIssueBody("");
        },
      }
    );
  };

  return (
    <AppLayout>
      <PageHeader
        title={`Welcome, ${tenant?.profile?.full_name?.split(" ")[0] ?? "Tenant"}`}
        description="Your room, rent and maintenance tickets in one place."
        actions={
          <Dialog open={issueOpen} onOpenChange={setIssueOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-lg">
                <MessageSquarePlus className="mr-2 h-4 w-4" /> Report an issue
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-2xl">
              <DialogHeader>
                <DialogTitle>Report a maintenance issue</DialogTitle>
                <DialogDescription>Our staff will get back to you in the chat.</DialogDescription>
              </DialogHeader>
              <form onSubmit={submitIssue} className="space-y-4">
                <div className="grid gap-1.5">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" placeholder="e.g. Leaking faucet" value={issueTitle} onChange={(e) => setIssueTitle(e.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="body">Describe the problem</Label>
                  <Textarea id="body" rows={4} placeholder="When did it start? Where exactly?" value={issueBody} onChange={(e) => setIssueBody(e.target.value)} />
                </div>
                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => setIssueOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={createIssue.isPending}>Submit</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Profile / Room */}
        <Card className="rounded-2xl shadow-soft lg:col-span-2">
          <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center">
            {userLoading ? (
              <Skeleton className="h-20 w-20 rounded-full" />
            ) : (
              <Avatar className="h-20 w-20 border-4 border-primary/15">
                <AvatarFallback className="bg-gradient-primary text-xl font-semibold text-primary-foreground">
                  {tenant?.profile?.full_name?.split(" ").map((p: string) => p[0]).slice(0, 2).join("").toUpperCase() ?? "??"}
                </AvatarFallback>
              </Avatar>
            )}
            <div className="flex-1 space-y-2">
              <div>
                <h3 className="text-xl font-bold">{tenant?.profile?.full_name ?? "—"}</h3>
                <p className="text-sm text-muted-foreground">Tenant since {tenant?.move_in_date ?? "—"}</p>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {tenant?.contact ?? "—"}</span>
                <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {tenant?.profile?.email ?? "—"}</span>
              </div>
            </div>
            {room && (
              <div className="rounded-xl border bg-muted/40 p-4 text-center sm:min-w-[140px]">
                <DoorOpen className="mx-auto mb-1 h-5 w-5 text-primary" />
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Room</p>
                <p className="text-2xl font-bold">{room.number}</p>
                <p className="text-xs text-muted-foreground">{room.type} · Floor {room.floor}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Next payment */}
        <Card className="rounded-2xl shadow-soft">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Wallet className="h-4 w-4" /> Next Payment
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {paymentsLoading ? (
              <Skeleton className="h-8 w-32" />
            ) : upcoming ? (
              <>
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-bold">{PHP(upcoming.amount)}</span>
                  <StatusBadge status={upcoming.status} />
                </div>
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5" /> Due {upcoming.due_date}
                </p>
                <Button className="w-full rounded-lg" disabled={upcoming.status === "Paid"}>
                  {upcoming.status === "Paid" ? "Paid" : "Pay now"}
                </Button>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No payments on file.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Payment history */}
      <Card className="rounded-2xl shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Receipt className="h-4 w-4 text-primary" /> Payment history
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {paymentsLoading ? (
            <div className="p-4 space-y-2">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Due date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(payments ?? []).map((r: any) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.due_date}</TableCell>
                    <TableCell className="font-medium">{PHP(r.amount)}</TableCell>
                    <TableCell><StatusBadge status={r.status} /></TableCell>
                  </TableRow>
                ))}
                {(payments ?? []).length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="py-8 text-center text-sm text-muted-foreground">No records yet.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* My issues */}
      <Card className="rounded-2xl shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">My maintenance tickets</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {issuesLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (issues ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground">No tickets yet — you're all good.</p>
          ) : (
            (issues ?? []).map((i: any) => (
              <div key={i.id} className="flex items-start justify-between gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/40">
                <div className="min-w-0">
                  <p className="truncate font-medium">{i.title}</p>
                  <p className="truncate text-sm text-muted-foreground">{i.messages?.[i.messages.length - 1]?.body ?? "No messages yet"}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={i.status} />
                  <span className="text-xs text-muted-foreground">{new Date(i.updated_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </AppLayout>
  );
};

export default MyPortal;

