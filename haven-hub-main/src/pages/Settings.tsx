import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Camera, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useProfile, useUpdateProfile, useUpdatePassword } from "@/hooks/useSettings";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, passwordSchema, type ProfileInput, type PasswordInput } from "@/lib/schemas";
import { toast } from "sonner";

const Settings = () => {
  const { theme, setTheme } = useTheme();
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const updatePassword = useUpdatePassword();

  const profileForm = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: { full_name: "", email: "", contact: "" },
  });

  const passwordForm = useForm<PasswordInput>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current_password: "", password: "", password_confirmation: "" },
  });

  // Reset form when profile loads (must be in useEffect to avoid infinite re-renders)
  useEffect(() => {
    if (profile && !profileForm.formState.isDirty) {
      profileForm.reset({
        full_name: profile.full_name ?? "",
        email: profile.email ?? "",
        contact: profile.contact ?? "",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);


  const onProfileSubmit = (values: ProfileInput) => {
    updateProfile.mutate(values, { onSuccess: () => toast.success("Profile updated") });
  };

  const onPasswordSubmit = (values: PasswordInput) => {
    updatePassword.mutate(values, {
      onSuccess: () => {
        toast.success("Password changed");
        passwordForm.reset();
      },
      onError: (err: any) => toast.error(err?.response?.data?.message ?? "Failed to change password"),
    });
  };

  return (
    <AppLayout>
      <PageHeader title="Settings" description="Manage your profile, theme, and notification preferences." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="rounded-2xl border-border/60 shadow-soft lg:col-span-2">
          <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20 border-2 border-primary/20">
                <AvatarFallback className="bg-gradient-primary text-lg font-bold text-primary-foreground">
                  {profile?.full_name?.split(" ").map((p: string) => p[0]).slice(0, 2).join("").toUpperCase() ?? "??"}
                </AvatarFallback>
              </Avatar>
              <div>
                <Button variant="outline" size="sm" className="rounded-lg"><Camera className="mr-2 h-4 w-4" /> Change Photo</Button>
                <p className="mt-1.5 text-xs text-muted-foreground">JPG or PNG, max 2MB.</p>
              </div>
            </div>

            <Separator />

            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label htmlFor="name">Full name</Label>
                  <Input id="name" className="rounded-lg" {...profileForm.register("full_name")} />
                  {profileForm.formState.errors.full_name && <p className="text-xs text-destructive">{profileForm.formState.errors.full_name.message}</p>}
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" className="rounded-lg" {...profileForm.register("email")} />
                  {profileForm.formState.errors.email && <p className="text-xs text-destructive">{profileForm.formState.errors.email.message}</p>}
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" className="rounded-lg" {...profileForm.register("contact")} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="role">Role</Label>
                  <Input id="role" defaultValue={profile?.role ?? "Owner"} disabled className="rounded-lg" />
                </div>
                <div className="md:col-span-2 flex justify-end">
                  <Button type="submit" disabled={updateProfile.isPending} className="rounded-lg bg-primary text-primary-foreground hover:bg-primary/90">
                    {updateProfile.isPending ? "Saving…" : "Save Changes"}
                  </Button>
                </div>
              </form>
            )}

            <Separator />

            <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <h3 className="text-sm font-semibold">Change Password</h3>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="current_password">Current password</Label>
                <Input id="current_password" type="password" className="rounded-lg" {...passwordForm.register("current_password")} />
                {passwordForm.formState.errors.current_password && <p className="text-xs text-destructive">{passwordForm.formState.errors.current_password.message}</p>}
              </div>
              <div />
              <div className="grid gap-1.5">
                <Label htmlFor="password">New password</Label>
                <Input id="password" type="password" className="rounded-lg" {...passwordForm.register("password")} />
                {passwordForm.formState.errors.password && <p className="text-xs text-destructive">{passwordForm.formState.errors.password.message}</p>}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="password_confirmation">Confirm password</Label>
                <Input id="password_confirmation" type="password" className="rounded-lg" {...passwordForm.register("password_confirmation")} />
                {passwordForm.formState.errors.password_confirmation && <p className="text-xs text-destructive">{passwordForm.formState.errors.password_confirmation.message}</p>}
              </div>
              <div className="md:col-span-2 flex justify-end">
                <Button type="submit" disabled={updatePassword.isPending} className="rounded-lg bg-primary text-primary-foreground hover:bg-primary/90">
                  {updatePassword.isPending ? "Updating…" : "Update Password"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="rounded-2xl border-border/60 shadow-soft">
            <CardHeader><CardTitle>Appearance</CardTitle></CardHeader>
            <CardContent>
              <p className="mb-3 text-sm text-muted-foreground">Choose your interface theme.</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setTheme("light")}
                  className={`rounded-xl border-2 p-3 text-left transition-all ${theme === "light" ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
                >
                  <Sun className="mb-2 h-5 w-5" />
                  <p className="text-sm font-semibold">Light</p>
                </button>
                <button
                  onClick={() => setTheme("dark")}
                  className={`rounded-xl border-2 p-3 text-left transition-all ${theme === "dark" ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
                >
                  <Moon className="mb-2 h-5 w-5" />
                  <p className="text-sm font-semibold">Dark</p>
                </button>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/60 shadow-soft">
            <CardHeader><CardTitle>Notifications</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { id: "rent", label: "Rent reminders", desc: "Email me when rent is due or overdue." },
                { id: "issue", label: "Issue updates", desc: "Get notified about new tenant issues." },
                { id: "weekly", label: "Weekly summary", desc: "Receive a recap every Monday." },
                { id: "marketing", label: "Product updates", desc: "Hear about new features." },
              ].map((opt, i) => (
                <div key={opt.id} className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{opt.label}</p>
                    <p className="text-xs text-muted-foreground">{opt.desc}</p>
                  </div>
                  <Switch defaultChecked={i < 3} />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};

export default Settings;

