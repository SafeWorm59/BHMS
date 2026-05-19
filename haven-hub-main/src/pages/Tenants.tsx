import { useState } from "react";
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
import { Search, Plus, Mail, Phone, Calendar, UserPlus } from "lucide-react";
import { useTenants, useCreateTenant } from "@/hooks/useTenants";
import { useAvailableRoomsList } from "@/hooks/useRooms";
import { tenantSchema, type TenantInput } from "@/lib/schemas";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { EmptyState } from "@/components/empty-state";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const Tenants = () => {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const { data: tenants, isLoading, error } = useTenants();
  const { data: roomsData } = useAvailableRoomsList();
  const createTenant = useCreateTenant();

  console.log("tenants data:", tenants, "isLoading:", isLoading, "error:", error);

  const availableRooms = roomsData || [];

   const filtered = (tenants ?? []).filter(
     (t: any) =>
       !search ||
       (t.profile?.full_name?.toLowerCase().includes(search.toLowerCase())) ||
       (t.room?.number?.toString().toLowerCase().includes(search.toLowerCase())) ||
       (t.profile?.email?.toLowerCase().includes(search.toLowerCase()))
   );

  const form = useForm<TenantInput>({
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

  const handleSubmit = (values: TenantInput) => {
    createTenant.mutate(values, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      },
    });
  };

  return (
    <AppLayout>
      <PageHeader
        title="Tenants"
        description="Manage your tenant directory."
        actions={
          <Button onClick={() => setOpen(true)} className="rounded-xl bg-primary text-primary-foreground shadow-glow hover:bg-primary/90">
            <Plus className="mr-2 h-4 w-4" /> Add Tenant
          </Button>
        }
      />

      <Card className="mb-6 rounded-2xl border-border/60 shadow-soft">
        <CardContent className="p-4 md:p-6">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search by name, room, or email…" value={search} onChange={(e) => setSearch(e.target.value)} className="h-10 rounded-xl pl-9" />
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<UserPlus className="h-5 w-5" />}
          title="No tenants found"
          description="Add your first tenant to start tracking rooms and rent."
          action={<Button onClick={() => setOpen(true)} className="rounded-xl"><Plus className="mr-2 h-4 w-4" />Add Tenant</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t: any) => (
            <Card key={t.id} className="rounded-2xl border-border/60 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-elevated">
              <CardContent className="p-5">
                 <div className="flex items-center gap-3">
                   <Avatar className="h-12 w-12 border-2 border-primary/15">
                     {t.profile?.avatar_url ? (
                       <img src={t.profile.avatar_url} alt="Avatar" className="object-cover h-full w-full rounded-full" />
                     ) : (
                       <AvatarFallback className="bg-gradient-primary text-sm font-semibold text-primary-foreground">
                         {t.profile?.full_name?.split(" ").map((p: string) => p[0]).slice(0, 2).join("").toUpperCase()}
                       </AvatarFallback>
                     )}
                   </Avatar>
                   <div className="min-w-0">
                     <p className="truncate font-semibold">{t.profile?.full_name}</p>
                     <p className="text-xs text-muted-foreground">Room {t.room?.number}</p>
                   </div>
                 </div>
                <div className="mt-4 space-y-2 text-sm">
                  <p className="flex items-center gap-2 text-muted-foreground"><Mail className="h-3.5 w-3.5" /> <span className="truncate">{t.profile?.email}</span></p>
                  <p className="flex items-center gap-2 text-muted-foreground"><Phone className="h-3.5 w-3.5" /> {t.contact}</p>
                  <p className="flex items-center gap-2 text-muted-foreground"><Calendar className="h-3.5 w-3.5" /> Moved in {new Date(t.move_in_date).toLocaleDateString()}</p>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 rounded-lg"
                    onClick={() => window.location.assign(`/tenants/${t.id}`)}
                  >
                    View
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={() => window.location.assign(`/issues?tenantId=${t.id}`)}
                  >
                    Message
                  </Button>
                </div>

              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) form.reset(); }}>
        <DialogContent className="rounded-2xl sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Add New Tenant</DialogTitle>
            <DialogDescription>Enter tenant details. Fields marked are required.</DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="grid gap-3 pt-2" noValidate>
            <div className="grid gap-1.5">
              <Label htmlFor="full_name">Full name</Label>
              <Input id="full_name" {...form.register("full_name")} className="rounded-lg" />
              {form.formState.errors.full_name && <p className="text-xs text-destructive">{form.formState.errors.full_name.message}</p>}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...form.register("email")} className="rounded-lg" />
              {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="room_id">Room</Label>
                <Select value={form.watch("room_id")} onValueChange={(v) => form.setValue("room_id", v)}>
                  <SelectTrigger className="rounded-lg"><SelectValue placeholder="Select room" /></SelectTrigger>
                  <SelectContent>
                    {availableRooms.map((r: any) => (
                      <SelectItem key={r.id} value={String(r.id)}>Room {r.number} — {r.type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.room_id && <p className="text-xs text-destructive">{form.formState.errors.room_id.message}</p>}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="contact">Contact</Label>
                <Input id="contact" {...form.register("contact")} className="rounded-lg" />
                {form.formState.errors.contact && <p className="text-xs text-destructive">{form.formState.errors.contact.message}</p>}
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="move_in_date">Move-in date</Label>
              <Input id="move_in_date" type="date" {...form.register("move_in_date")} className="rounded-lg" />
              {form.formState.errors.move_in_date && <p className="text-xs text-destructive">{form.formState.errors.move_in_date.message}</p>}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="password">Password (optional)</Label>
              <Input id="password" type="password" {...form.register("password")} className="rounded-lg" placeholder="Auto-generated if left blank" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-lg">Cancel</Button>
              <Button type="submit" disabled={createTenant.isPending} className="rounded-lg bg-primary text-primary-foreground hover:bg-primary/90">
                {createTenant.isPending ? "Adding…" : "Add Tenant"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default Tenants;

