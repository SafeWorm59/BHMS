import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users, Wallet, AlertTriangle, DoorOpen, Plus, UserPlus, Receipt, MessageSquare,
  CreditCard, UserCheck, Wrench, Bell as BellIcon, FileBarChart,
} from "lucide-react";
import { useDashboardStats, useIncomeChart, useRecentActivity } from "@/hooks/useDashboard";
import { useRole } from "@/components/role-provider";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Link } from "react-router-dom";
import { PHP } from "@/lib/utils";

const activityIcon = {
  payment: CreditCard,
  tenant: UserCheck,
  issue: Wrench,
  room: DoorOpen,
  alert: BellIcon,
} as const;

const Dashboard = () => {
  const { profile } = useRole();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: incomeChart, isLoading: chartLoading } = useIncomeChart();
  const { data: recentActivity, isLoading: activityLoading } = useRecentActivity();

  return (
    <AppLayout>
      <PageHeader
        title={`Welcome back, ${profile?.name?.split(" ")[0] ?? "Jane"} 👋`}
        description="Here's what's happening across your boarding house today."
        actions={
          <>
            <Button variant="outline" className="rounded-xl" asChild>
              <Link to="/reports"><FileBarChart className="mr-2 h-4 w-4" />Reports</Link>
            </Button>
            <Button className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-glow" asChild>
              <Link to="/tenants"><Plus className="mr-2 h-4 w-4" />Add Tenant</Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsLoading ? (
          <>
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
          </>
        ) : (
          <>
            <StatCard label="Total Tenants" value={stats?.totalTenants ?? 0} icon={<Users className="h-5 w-5" />} accent="primary" trend={{ value: "+3 this month", positive: true }} />
            <StatCard label="Monthly Income" value={PHP(stats?.monthlyIncome ?? 0)} icon={<Wallet className="h-5 w-5" />} accent="success" trend={{ value: "+8.4% vs last", positive: true }} />
            <StatCard label="Unpaid Rents" value={stats?.unpaidRents ?? 0} icon={<AlertTriangle className="h-5 w-5" />} accent="warning" trend={{ value: "2 overdue", positive: false }} />
            <StatCard label="Occupied Rooms" value={`${stats?.occupied ?? 0}/${stats?.totalRooms ?? 0}`} icon={<DoorOpen className="h-5 w-5" />} accent="info" trend={{ value: `${Math.round(((stats?.occupied ?? 0) / (stats?.totalRooms || 1)) * 100)}% occupancy`, positive: true }} />
          </>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="rounded-2xl border-border/60 shadow-soft lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Income Overview</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">Monthly revenue trend (last 8 months)</p>
            </div>
            <div className="hidden gap-3 text-xs md:flex">
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-primary" /> Income</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-secondary" /> Expected</span>
            </div>
          </CardHeader>
          <CardContent className="pl-2">
            {chartLoading ? (
              <Skeleton className="h-[280px] w-full" />
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={incomeChart ?? []} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorExpected" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v / 1000}k`} />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "12px",
                        fontSize: 12,
                        color: "hsl(var(--popover-foreground))",
                      }}
                      formatter={(value: number) => PHP(value)}
                    />
                    <Area type="monotone" dataKey="expected" stroke="hsl(var(--secondary))" strokeWidth={2} fill="url(#colorExpected)" />
                    <Area type="monotone" dataKey="income" stroke="hsl(var(--primary))" strokeWidth={2.5} fill="url(#colorIncome)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60 shadow-soft">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <p className="text-sm text-muted-foreground">Jump straight into common tasks</p>
          </CardHeader>
          <CardContent className="grid gap-2.5">
            {[
              { icon: UserPlus, label: "Add Tenant", to: "/tenants" },
              { icon: DoorOpen, label: "New Room", to: "/rooms" },
              { icon: Receipt, label: "Record Payment", to: "/rent" },
              { icon: MessageSquare, label: "Reply to Issues", to: "/issues" },
            ].map((a) => (
              <Button key={a.label} asChild variant="outline" className="h-auto justify-start rounded-xl border-border/60 px-3 py-3 hover:border-primary/40 hover:bg-primary/5">
                <Link to={a.to} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><a.icon className="h-4 w-4" /></span>
                  <span className="text-sm font-medium">{a.label}</span>
                </Link>
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <Card className="rounded-2xl border-border/60 shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle>Recent Activity</CardTitle>
            <Button variant="ghost" size="sm" className="text-xs">View all</Button>
          </CardHeader>
          <CardContent>
            {activityLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {(recentActivity ?? []).map((a: any) => {
                  const Icon = activityIcon[a.icon as keyof typeof activityIcon] || BellIcon;
                  return (
                    <li key={a.id} className="flex items-center gap-4 py-3">
                      <Avatar className="h-9 w-9 border">
                        <AvatarFallback className="bg-primary/10 text-primary"><Icon className="h-4 w-4" /></AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{a.text}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{a.time}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default Dashboard;

