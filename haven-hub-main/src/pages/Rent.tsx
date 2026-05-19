import { useMemo, useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Receipt, Download, Eye } from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePayments, useMarkPaid, useBulkGenerate } from "@/hooks/usePayments";
import { StatusBadge } from "@/components/status-badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { PHP } from "@/lib/utils";

const Rent = () => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [openHist, setOpenHist] = useState<string | null>(null);

  const { data: payments, isLoading } = usePayments();
  const markPaid = useMarkPaid();
  const bulkGenerate = useBulkGenerate();

  const filtered = useMemo(
    () =>
      (payments ?? []).filter((r: any) => {
        const matchSearch = !search || r.tenant?.profile?.full_name?.toLowerCase().includes(search.toLowerCase()) || r.tenant?.room?.number?.includes(search);
        const matchStatus = status === "all" || r.status === status;
        return matchSearch && matchStatus;
      }),
    [payments, search, status]
  );

  const totals = useMemo(() => ({
    paid: (payments ?? []).filter((r: any) => r.status === "Paid").reduce((s: number, r: any) => s + r.amount, 0),
    unpaid: (payments ?? []).filter((r: any) => r.status === "Unpaid").reduce((s: number, r: any) => s + r.amount, 0),
    overdue: (payments ?? []).filter((r: any) => r.status === "Overdue").reduce((s: number, r: any) => s + r.amount, 0),
  }), [payments]);

  return (
    <AppLayout>
      <PageHeader
        title="Rent Tracking"
        description="Monitor payments, dues, and overdue accounts."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-xl" onClick={() => bulkGenerate.mutate()}>
              <Receipt className="mr-2 h-4 w-4" /> Generate Invoices
            </Button>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        {[
          { label: "Collected", value: totals.paid, accent: "success" },
          { label: "Pending", value: totals.unpaid, accent: "warning" },
          { label: "Overdue", value: totals.overdue, accent: "destructive" },
        ].map((s) => (
          <Card key={s.label} className="rounded-2xl border-border/60 shadow-soft">
            <CardContent className="p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{s.label}</p>
              <p
                className={cn(
                  "mt-2 text-2xl font-bold",
                  s.accent === "success" && "text-success",
                  s.accent === "warning" && "text-warning-foreground",
                  s.accent === "destructive" && "text-destructive"
                )}
              >
                {PHP(s.value)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-2xl border-border/60 shadow-soft">
        <CardContent className="p-4 md:p-6">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search tenant or room…" value={search} onChange={(e) => setSearch(e.target.value)} className="h-10 rounded-xl pl-9" />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="h-10 w-full rounded-xl md:w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="Paid">Paid</SelectItem>
                <SelectItem value="Unpaid">Unpaid</SelectItem>
                <SelectItem value="Overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>Tenant</TableHead>
                    <TableHead>Room</TableHead>
                    <TableHead>Amount Due</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((r: any) => (
                    <TableRow key={r.id} className={cn(r.status === "Overdue" && "bg-destructive/5")}>
                      <TableCell className="font-medium">{r.tenant?.profile?.full_name}</TableCell>
                      <TableCell>{r.tenant?.room?.number}</TableCell>
                      <TableCell className="font-semibold">{PHP(r.amount)}</TableCell>
                      <TableCell className={cn("text-sm", r.status === "Overdue" && "text-destructive font-medium")}>
                        {new Date(r.due_date).toLocaleDateString()}
                      </TableCell>
                      <TableCell><StatusBadge status={r.status} /></TableCell>
                      <TableCell className="text-right">
                        {r.status !== "Paid" && (
                          <Button size="sm" variant="outline" onClick={() => markPaid.mutate(r.id)} className="h-8 rounded-lg mr-2">
                            Mark Paid
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" onClick={() => setOpenHist(r.id)} className="h-8">
                          <Eye className="mr-1.5 h-3.5 w-3.5" /> History
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!openHist} onOpenChange={(o) => !o && setOpenHist(null)}>
        <DialogContent className="rounded-2xl sm:max-w-[560px]">
          <DialogHeader>
            <DialogTitle>Payment History</DialogTitle>
          </DialogHeader>
          <div className="overflow-hidden rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>Period</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Paid On</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(payments ?? []).filter((p: any) => p.id === openHist).map((h: any) => (
                  <TableRow key={h.id}>
                    <TableCell>{new Date(h.due_date).toLocaleDateString("en-US", { month: "short", year: "numeric" })}</TableCell>
                    <TableCell className="font-semibold">{PHP(h.amount)}</TableCell>
                    <TableCell className="text-muted-foreground">{h.paid_date ? new Date(h.paid_date).toLocaleDateString() : "—"}</TableCell>
                    <TableCell><StatusBadge status={h.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex justify-end">
            <Button variant="outline" className="rounded-lg"><Download className="mr-2 h-4 w-4" /> Export</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default Rent;

