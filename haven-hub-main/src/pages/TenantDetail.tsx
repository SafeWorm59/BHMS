import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAvailableRoomsList } from "@/hooks/useRooms";
import { z } from "zod";
import api from "@/lib/api";
import { tenantSchema, type TenantInput } from "@/lib/schemas";

const tenantIdParamSchema = z.object({
  tenantId: z.string().min(1),
});

type TenantDetailForm = TenantInput;

export default function TenantDetail() {
  const { tenantId } = useParams();
  const navigate = useNavigate();

  const parsedTenantId = useMemo(() => {
    try {
      return tenantIdParamSchema.parse({ tenantId });
    } catch {
      return null;
    }
  }, [tenantId]);

  const id = parsedTenantId?.tenantId;

  const { data: roomsData, isLoading: roomsLoading } = useAvailableRoomsList();
  const availableRooms = (roomsData as any[]) || [];

  const [tenant, setTenant] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const form = useForm<TenantDetailForm>({
    resolver: zodResolver(tenantSchema),
    defaultValues: {
      full_name: "",
      email: "",
      contact: "",
      room_id: "",
      move_in_date: new Date().toISOString().split("T")[0],
      password: "",
    },
  });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!id) return;
      setLoading(true);
      try {
        const { data } = await api.get(`/tenants/${id}`);
        if (cancelled) return;
        setTenant(data);
      } catch (e: any) {
        if (!cancelled) toast.error(e?.response?.data?.message ?? "Failed to load tenant");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!tenant) return;
    form.reset({
      full_name: tenant.profile?.full_name ?? "",
      email: tenant.profile?.email ?? "",
      contact: tenant.profile?.contact ?? tenant.contact ?? "",
      room_id: String(tenant.room_id ?? tenant.room?.id ?? ""),
      move_in_date: (tenant.move_in_date ? String(tenant.move_in_date).split("T")[0] : "") ||
        new Date().toISOString().split("T")[0],
      password: "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenant]);

  const submitEdit = async (values: TenantInput) => {
    if (!id) return;
    const formData = new FormData();
    formData.append("full_name", values.full_name);
    formData.append("email", values.email);
    formData.append("contact", values.contact);
    formData.append("room_id", values.room_id);
    formData.append("move_in_date", values.move_in_date);
    if (values.password) formData.append("password", values.password);

    try {
      await api.post(`/tenants/${id}?_method=PUT`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Tenant updated");
      setEditOpen(false);
      const { data } = await api.get(`/tenants/${id}`);
      setTenant(data);
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to update tenant");
    }
  };

  const deleteTenant = async () => {
    if (!id) return;
    try {
      await api.delete(`/tenants/${id}`);
      toast.success("Tenant removed");
      navigate("/tenants");
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to remove tenant");
    } finally {
      setDeleteOpen(false);
    }
  };

  return (
    <AppLayout>
      <PageHeader
        title="Tenant"
        description={tenant?.profile?.full_name ? `Manage ${tenant.profile.full_name}` : ""}
        actions={
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => navigate("/tenants")}
            >
              Back
            </Button>
            <Button
              className="rounded-xl bg-primary text-primary-foreground shadow-glow hover:bg-primary/90"
              onClick={() => setEditOpen(true)}
              disabled={!tenant}
            >
              Edit
            </Button>
            <Button
              className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => setDeleteOpen(true)}
              disabled={!tenant}
            >
              Delete
            </Button>
          </div>
        }
      />

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((k) => (
            <Card key={k} className="rounded-2xl border-border/60 shadow-soft">
              <CardContent className="p-6">
                <Skeleton className="h-6 w-40" />
                <div className="mt-4 grid gap-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="rounded-2xl border-border/60 shadow-soft">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14 border-2 border-primary/15">
                  {tenant?.profile?.avatar_url ? (
                    <img
                      src={tenant.profile.avatar_url}
                      alt="Avatar"
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <AvatarFallback className="bg-gradient-primary text-sm font-semibold text-primary-foreground">
                      {tenant?.profile?.full_name
                        ? tenant.profile.full_name
                            .split(" ")
                            .map((p: string) => p[0])
                            .slice(0, 2)
                            .join("")
                            .toUpperCase()
                        : ""}
                    </AvatarFallback>
                  )}
                </Avatar>
                <div>
                  <p className="text-lg font-semibold">{tenant?.profile?.full_name}</p>
                  <p className="text-xs text-muted-foreground">Room {tenant?.room?.number}</p>
                </div>
              </div>

              <div className="mt-6 space-y-2 text-sm">
                <p className="flex items-center gap-2 text-muted-foreground">
                  <span className="font-medium text-foreground/90">Email:</span>
                  <span className="truncate">{tenant?.profile?.email}</span>
                </p>
                <p className="flex items-center gap-2 text-muted-foreground">
                  <span className="font-medium text-foreground/90">Contact:</span>
                  <span className="truncate">{tenant?.profile?.contact ?? tenant?.contact}</span>
                </p>
                <p className="flex items-center gap-2 text-muted-foreground">
                  <span className="font-medium text-foreground/90">Move-in:</span>
                  <span>
                    {tenant?.move_in_date ? new Date(tenant.move_in_date).toLocaleDateString() : "—"}
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/60 shadow-soft">
            <CardContent className="p-6">
              <p className="text-sm font-semibold">Quick actions</p>
              <div className="mt-4 grid gap-2">
                <Button
                  variant="outline"
                  className="rounded-xl"
                  onClick={() => navigate("/issues")}
                  disabled={!tenant}
                >
                  Message via Issues
                </Button>
                <p className="text-xs text-muted-foreground">
                  Tenant conversations are implemented under <b>Issues</b> (issue messages), not a separate tenant inbox.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Edit modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="rounded-2xl sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>Edit Tenant</DialogTitle>
            <DialogDescription>Update room and move-in details for this tenant.</DialogDescription>
          </DialogHeader>

          <form
            className="grid gap-3 pt-2"
            onSubmit={form.handleSubmit(submitEdit)}
            noValidate
          >
            <div className="grid gap-1.5">
              <Label htmlFor="full_name">Full name</Label>
              <Input id="full_name" {...form.register("full_name")} className="rounded-lg" />
              {form.formState.errors.full_name && (
                <p className="text-xs text-destructive">{form.formState.errors.full_name.message}</p>
              )}
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...form.register("email")} className="rounded-lg" />
              {form.formState.errors.email && (
                <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
              )}
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="contact">Contact</Label>
              <Input id="contact" {...form.register("contact")} className="rounded-lg" />
              {form.formState.errors.contact && (
                <p className="text-xs text-destructive">{form.formState.errors.contact.message}</p>
              )}
            </div>

            <div className="grid gap-1.5">
              <Label>Room</Label>
              <Select value={form.watch("room_id")} onValueChange={(v) => form.setValue("room_id", v)}>
                <SelectTrigger className="rounded-lg">
                  <SelectValue placeholder="Select room" />
                </SelectTrigger>
                <SelectContent>
                  {availableRooms.map((r: any) => (
                    <SelectItem key={r.id} value={String(r.id)}>
                      Room {r.number} — {r.type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.room_id && (
                <p className="text-xs text-destructive">{form.formState.errors.room_id.message}</p>
              )}
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="move_in_date">Move-in date</Label>
              <Input id="move_in_date" type="date" {...form.register("move_in_date")} className="rounded-lg" />
              {form.formState.errors.move_in_date && (
                <p className="text-xs text-destructive">{form.formState.errors.move_in_date.message}</p>
              )}
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="password">Password (optional)</Label>
              <Input
                id="password"
                type="password"
                {...form.register("password")}
                className="rounded-lg"
                placeholder="Leave blank to keep current"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" className="rounded-lg" onClick={() => setEditOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="rounded-lg bg-primary text-primary-foreground hover:bg-primary/90" disabled={roomsLoading}>
                Save changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete warning */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this tenant?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the tenant and free up their room. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-lg">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={deleteTenant}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}

