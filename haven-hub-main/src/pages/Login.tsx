import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useLogin } from "@/hooks/useAuth";
import { loginSchema, type LoginInput } from "@/lib/schemas";
import { usePublicDashboardStats } from "@/hooks/usePublicDashboard";

const ROLE_LANDING: Record<string, string> = {
  Owner: "/",
  Staff: "/issues",
  Tenant: "/my",
  Guest: "/explore",
};

const Login = () => {
  const navigate = useNavigate();
  const login = useLogin();
  const [show, setShow] = useState(false);
  const { data: stats, isLoading: statsLoading } = usePublicDashboardStats();

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: false },
  });

  const onSubmit = (values: LoginInput) => {
    login.mutate(values, {
      onSuccess: (data) => {
        const role = data?.role ?? "Guest";
        toast.success(`Welcome back!`);
        navigate(ROLE_LANDING[role] ?? "/");
      },
      onError: (err: any) => {
        toast.error(err?.response?.data?.message ?? "Login failed");
      },
    });
  };

  const formatIncome = (amount: number) => {
    if (amount === 0) return "₱0";
    const inK = amount / 1000;
    return `₱${Math.round(inK)}k`;
  };

  const statCards = statsLoading
    ? [
        { v: "--", l: "Rooms" },
        { v: "--", l: "Tenants" },
        { v: "--", l: "Monthly" },
      ]
    : [
        { v: String(stats?.totalRooms ?? 0), l: "Rooms" },
        { v: String(stats?.totalTenants ?? 0), l: "Tenants" },
        { v: formatIncome(stats?.monthlyIncome ?? 0), l: "Monthly" },
      ];

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left: brand panel */}
      <div className="relative hidden overflow-hidden bg-gradient-hero p-12 lg:flex lg:flex-col lg:justify-between">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, white 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="relative flex items-center gap-3 text-white">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <Building2 className="h-6 w-6" />
          </div>
          <span className="text-xl font-bold">BHMS</span>
        </div>
        <div className="relative text-white">
          <h2 className="text-4xl font-bold leading-tight">
            Manage your boarding house with confidence.
          </h2>
          <p className="mt-4 max-w-md text-base text-white/90">
            Track rooms, tenants, rent, and maintenance — all from one beautifully
            simple dashboard.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-4 max-w-md">
            {statCards.map((s) => (
              <div
                key={s.l}
                className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur"
              >
                <p className="text-2xl font-bold text-white">{s.v}</p>
                <p className="text-xs text-white/80">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-white/70">
          © {new Date().getFullYear()} BHMS · Crafted for property managers
        </p>
      </div>

      {/* Right: form */}
      <div className="flex items-center justify-center bg-background p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Building2 className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold">BHMS</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Sign in to your account
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Welcome back. Please enter your details.
          </p>

          <Card className="mt-6 rounded-2xl border-border/60 shadow-soft">
            <CardContent className="p-6">
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid gap-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    className="h-11 rounded-lg"
                    {...form.register("email")}
                  />
                  {form.formState.errors.email && (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div className="grid gap-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <Link
                      to="#"
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <div className="relative">
                    <Input
                      id="password"
                      type={show ? "text" : "password"}
                      placeholder="••••••••"
                      className="h-11 rounded-lg pr-10"
                      {...form.register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShow((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label="Toggle password visibility"
                    >
                      {show ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {form.formState.errors.password && (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="remember"
                    {...form.register("remember")}
                  />
                  <label htmlFor="remember" className="text-sm text-muted-foreground">
                    Remember me for 30 days
                  </label>
                </div>

                <Button
                  type="submit"
                  disabled={login.isPending}
                  className="h-11 w-full rounded-lg bg-primary text-primary-foreground shadow-glow hover:bg-primary/90"
                >
                  {login.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing in…
                    </>
                  ) : (
                    "Sign in"
                  )}
                </Button>
              </form>

              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-[11px] uppercase">
                  <span className="bg-card px-2 text-muted-foreground">or</span>
                </div>
              </div>

              <Button
                variant="outline"
                className="h-11 w-full rounded-lg"
                onClick={() => navigate("/explore")}
              >
                Continue as guest
              </Button>
            </CardContent>
          </Card>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don't have an account?{' '}
            <Link to="#" className="font-medium text-primary hover:underline">
              Contact owner
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;

