import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Plus, Search, Pencil, Trash2, DoorOpen } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { useRooms, useCreateRoom, useUpdateRoom, useDeleteRoom } from "@/hooks/useRooms";
import { roomSchema, type RoomInput } from "@/lib/schemas";
import { PHP } from "@/lib/utils";

const Rooms = () => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useRooms(search || undefined, status === "all" ? undefined : status, page);

  const createRoom = useCreateRoom();
  const updateRoom = useUpdateRoom();
  const deleteRoom = useDeleteRoom();

  const rooms = data?.data ?? [];
  const lastPage = data?.last_page ?? 1;
  const total = data?.total ?? 0;

  const form = useForm<RoomInput>({
    resolver: zodResolver(roomSchema),
    defaultValues: {
      number: "",
      floor: 1,
      type: "Single",
      monthly_rent: 3500,
      status: "Available",
      tenant_id: null,
    },
  });

  const openNew = () => {
    setEditing(null);
    form.reset({
      number: "",
      floor: 1,
      type: "Single",
      monthly_rent: 3500,
      status: "Available",
      tenant_id: null,
    });
    setOpen(true);
  };

  const openEdit = (r: any) => {
    setEditing(r);
    form.reset({
      number: r.number,
      floor: r.floor,
      type: r.type,
      monthly_rent: r.monthly_rent,
      status: r.status,
      tenant_id: r.tenant_id ?? null,
    });
    setOpen(true);
  };

  const handleSave = (values: RoomInput) => {
    if (editing) {
      updateRoom.mutate(
        { id: editing.id, input: values },
        { onSuccess: () => setOpen(false) }
      );
    } else {
      createRoom.mutate(values, { onSuccess: () => setOpen(false) });
    }
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteRoom.mutate(deleteId, { onSuccess: () => setDeleteId(null) });
  };

  return (
    <AppLayout>
      <PageHeader
        title="Room Management"
        description="View, add, and manage rooms across all floors."
        actions={
          <Button className="rounded-xl bg-primary text-primary-foreground shadow-glow hover:bg-primary/90" onClick={openNew}>
            <Plus className="mr-2 h-4 w-4" /> Add Room
          </Button>
        }
      />

      <Card className="rounded-2xl border-border/60 shadow-soft">
        <CardContent className="p-4 md:p-6">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search room or tenant…"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="h-10 rounded-xl pl-9"
              />
            </div>
            <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
              <SelectTrigger className="h-10 w-full rounded-xl md:w-[180px]">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="Available">Available</SelectItem>
                <SelectItem value="Occupied">Occupied</SelectItem>
                <SelectItem value="Maintenance">Maintenance</SelectItem>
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
              <Skeleton className="h-10 w-full" />
            </div>
          ) : rooms.length === 0 ? (
            <EmptyState
              icon={<DoorOpen className="h-5 w-5" />}
              title="No rooms found"
              description="Try clearing filters or add a new room."
              action={<Button onClick={openNew} className="rounded-xl"><Plus className="mr-2 h-4 w-4" />Add Room</Button>}
            />
          ) : (
            <>
              <div className="overflow-x-auto rounded-xl border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Room</TableHead>
                      <TableHead>Floor</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Rent</TableHead>
                      <TableHead>Tenant</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rooms.map((r: any) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-semibold">{r.number}</TableCell>
                        <TableCell className="text-muted-foreground">{r.floor}</TableCell>
                        <TableCell>{r.type}</TableCell>
                        <TableCell>{PHP(r.monthly_rent)}</TableCell>
                        <TableCell className="text-muted-foreground">{r.tenant?.profile?.full_name ?? "—"}</TableCell>
                        <TableCell><StatusBadge status={r.status} /></TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button size="icon" variant="ghost" onClick={() => openEdit(r)} className="h-8 w-8">
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => setDeleteId(r.id)} className="h-8 w-8 text-destructive hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  Showing {rooms.length} of {total} rooms
                </p>
                <div className="flex items-center gap-1">
                  <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg">Prev</Button>
                  <span className="px-2 text-sm">{page} / {lastPage}</span>
                  <Button variant="outline" size="sm" disabled={page >= lastPage} onClick={() => setPage((p) => p + 1)} className="rounded-lg">Next</Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Room" : "Add New Room"}</DialogTitle>
            <DialogDescription>Fill in the room details below.</DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(handleSave)} className="grid gap-4 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="number">Room number</Label>
                <Input id="number" {...form.register("number")} className="rounded-lg" />
                {form.formState.errors.number && <p className="text-xs text-destructive">{form.formState.errors.number.message}</p>}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="floor">Floor</Label>
                <Input id="floor" type="number" {...form.register("floor", { valueAsNumber: true })} className="rounded-lg" />
                {form.formState.errors.floor && <p className="text-xs text-destructive">{form.formState.errors.floor.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>Type</Label>
                <Select value={form.watch("type")} onValueChange={(v) => form.setValue("type", v as any)}>
                  <SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Single">Single</SelectItem>
                    <SelectItem value="Double">Double</SelectItem>
                    <SelectItem value="Suite">Suite</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.type && <p className="text-xs text-destructive">{form.formState.errors.type.message}</p>}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="monthly_rent">Rent (PHP)</Label>
                <Input id="monthly_rent" type="number" {...form.register("monthly_rent", { valueAsNumber: true })} className="rounded-lg" />
                {form.formState.errors.monthly_rent && <p className="text-xs text-destructive">{form.formState.errors.monthly_rent.message}</p>}
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>Status</Label>
              <Select value={form.watch("status")} onValueChange={(v) => form.setValue("status", v as any)}>
                <SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Available">Available</SelectItem>
                  <SelectItem value="Occupied">Occupied</SelectItem>
                  <SelectItem value="Maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.status && <p className="text-xs text-destructive">{form.formState.errors.status.message}</p>}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-lg">Cancel</Button>
              <Button type="submit" disabled={createRoom.isPending || updateRoom.isPending} className="rounded-lg bg-primary text-primary-foreground hover:bg-primary/90">
                {createRoom.isPending || updateRoom.isPending ? "Saving…" : editing ? "Save changes" : "Add Room"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this room?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone. The room will be permanently removed.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-lg">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
};

export default Rooms;

