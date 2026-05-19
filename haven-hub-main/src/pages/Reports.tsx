import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileText, FileSpreadsheet } from "lucide-react";
import { useOccupancyReport, usePaymentReport } from "@/hooks/useReports";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { toast } from "sonner";
import { PHP } from "@/lib/utils";

const COLORS = ["hsl(var(--primary))", "hsl(var(--secondary))", "hsl(var(--warning))"];

const Reports = () => {
  const { data: occupancy, isLoading: occLoading } = useOccupancyReport();
  const { data: payments, isLoading: payLoading } = usePaymentReport();

  const occupancyChart = occupancy ? [
    { name: "Occupied", value: occupancy.occupied },
    { name: "Available", value: occupancy.available },
    { name: "Maintenance", value: occupancy.maintenance },
  ] : [];

  return (
    <AppLayout>
      <PageHeader
        title="Reports"
        description="Occupancy and payment analytics with export options."
        actions={
          <>
            <Button variant="outline" className="rounded-xl" onClick={() => toast.success("Exported as PDF")}>
              <FileText className="mr-2 h-4 w-4" /> Export PDF
            </Button>
            <Button className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => toast.success("Exported as Excel")}>
              <FileSpreadsheet className="mr-2 h-4 w-4" /> Export Excel
            </Button>
          </>
        }
      />

      <Card className="mb-6 rounded-2xl border-border/60 shadow-soft">
        <CardContent className="grid gap-4 p-5 md:grid-cols-4">
          <div className="grid gap-1.5">
            <Label>From</Label>
            <Input type="date" className="rounded-lg" defaultValue="2025-01-01" />
          </div>
          <div className="grid gap-1.5">
            <Label>To</Label>
            <Input type="date" className="rounded-lg" defaultValue="2025-04-30" />
          </div>
          <div className="grid gap-1.5">
            <Label>Status</Label>
            <Select defaultValue="all">
              <SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="unpaid">Unpaid</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <Button className="w-full rounded-lg bg-primary text-primary-foreground hover:bg-primary/90">Apply Filters</Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="rounded-2xl border-border/60 shadow-soft lg:col-span-2">
          <CardHeader>
            <CardTitle>Payment Summary</CardTitle>
            <p className="text-sm text-muted-foreground">Income collected per month</p>
          </CardHeader>
          <CardContent>
            {payLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={payments ?? []} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v / 1000}k`} />
                    <Tooltip
                      contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 12, fontSize: 12 }}
                      formatter={(v: number) => PHP(v)}
                    />
                    <Bar dataKey="income" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60 shadow-soft">
          <CardHeader>
            <CardTitle>Occupancy Report</CardTitle>
            <p className="text-sm text-muted-foreground">{occupancy?.occupied ?? 0}/{occupancy?.total ?? 0} rooms occupied</p>
          </CardHeader>
          <CardContent>
            {occLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={occupancyChart} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={4}>
                      {occupancyChart.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 12, fontSize: 12 }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default Reports;

