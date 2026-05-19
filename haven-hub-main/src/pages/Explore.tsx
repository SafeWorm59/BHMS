import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, DoorOpen, MapPin, Search, Wallet, ShieldCheck, Wifi, Sparkles } from "lucide-react";
import { useAvailableRooms } from "@/hooks/useRooms";
import { useCreateInquiry } from "@/hooks/useInquiries";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PHP } from "@/lib/utils";

const Explore = () => {
  const [q, setQ] = useState("");
  const [type, setType] = useState<"All" | "Single" | "Double" | "Suite">("All");
  const [inquiryRoom, setInquiryRoom] = useState<any>(null);
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryEmail, setInquiryEmail] = useState("");
  const [inquiryMessage, setInquiryMessage] = useState("");

  const { data: rooms, isLoading } = useAvailableRooms();
  const createInquiry = useCreateInquiry();

  const available = useMemo(
    () =>
      (rooms ?? [])
        .filter((r: any) => (type === "All" ? true : r.type === type))
        .filter((r: any) =>
          q.trim() === ""
            ? true
            : `${r.number} ${r.type} floor ${r.floor}`.toLowerCase().includes(q.toLowerCase())
        ),
    [rooms, q, type]
  );

  const submitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName.trim() || !inquiryEmail.trim() || !inquiryMessage.trim()) {
      toast.error("Please fill in all fields.");
      return;
    }
    createInquiry.mutate(
      {
        room_id: inquiryRoom?.id,
        name: inquiryName.trim(),
        email: inquiryEmail.trim(),
        message: inquiryMessage.trim(),
      },
      {
        onSuccess: () => {
          setInquiryRoom(null);
          setInquiryName("");
          setInquiryEmail("");
          setInquiryMessage("");
          toast.success("Inquiry sent! We'll be in touch soon.");
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold">BHMS</p>
              <p className="text-[11px] text-muted-foreground">Guest preview</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link to="/login">Sign in</Link>
            </Button>
            <Button asChild>
              <Link to="/login">Tenant view</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-hero">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-primary-foreground md:px-6 md:py-24">
          <Badge className="mb-4 bg-white/15 text-primary-foreground hover:bg-white/20">
            Now accepting new tenants
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            Find your next home at BHMS
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-primary-foreground/80 md:text-lg">
            Comfortable, well-managed boarding rooms in a friendly community. Browse available
            rooms below — no account required.
          </p>
          <div className="mx-auto mt-8 flex max-w-xl flex-col items-center gap-2 rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur sm:flex-row">
            <div className="relative w-full flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-foreground/70" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by room number or floor…"
                className="h-11 w-full border-0 bg-transparent pl-9 text-primary-foreground placeholder:text-primary-foreground/60 focus-visible:ring-0"
              />
            </div>
            <Button className="h-11 w-full sm:w-auto">Search rooms</Button>
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="mx-auto max-w-6xl px-4 py-12 md:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: ShieldCheck, title: "Secure & managed", body: "24/7 staff and CCTV-monitored common areas." },
            { icon: Wifi, title: "High-speed Wi-Fi", body: "Fiber internet included in every room." },
            { icon: Sparkles, title: "Weekly cleaning", body: "Hallways and shared spaces kept spotless." },
          ].map((p) => (
            <Card key={p.title} className="rounded-2xl shadow-soft">
              <CardContent className="flex items-start gap-3 p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <p.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold">{p.title}</p>
                  <p className="text-sm text-muted-foreground">{p.body}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Available rooms */}
      <section className="mx-auto max-w-6xl px-4 pb-16 md:px-6">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold">Available rooms</h2>
            <p className="text-sm text-muted-foreground">
              {available.length} rooms ready to move in
            </p>
          </div>
          <div className="flex gap-2">
            {(["All", "Single", "Double", "Suite"] as const).map((t) => (
              <Button
                key={t}
                size="sm"
                variant={type === t ? "default" : "outline"}
                onClick={() => setType(t)}
                className="rounded-lg"
              >
                {t}
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        ) : available.length === 0 ? (
          <Card className="rounded-2xl">
            <CardContent className="py-16 text-center text-sm text-muted-foreground">
              No rooms match your search. Try a different filter.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {available.map((r: any) => (
              <Card key={r.id} className="overflow-hidden rounded-2xl shadow-soft transition-all hover:shadow-float">
                <div className="relative flex h-40 items-center justify-center bg-gradient-to-br from-primary/15 via-primary/5 to-secondary/20">
                  <DoorOpen className="h-12 w-12 text-primary/70" />
                  <Badge className="absolute right-3 top-3 bg-success/90 text-success-foreground hover:bg-success/90">
                    Available
                  </Badge>
                </div>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">Room {r.number}</CardTitle>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" /> Floor {r.floor} · {r.type}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="flex items-center gap-1 text-lg font-bold text-primary">
                        <Wallet className="h-4 w-4" /> {PHP(r.monthly_rent)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">/ month</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <Button variant="outline" className="w-full rounded-lg" onClick={() => setInquiryRoom(r)}>
                    Inquire
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Inquiry Modal */}
      {inquiryRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md rounded-2xl">
            <CardHeader>
              <CardTitle>Inquire about Room {inquiryRoom.number}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={submitInquiry} className="space-y-3">
                <div className="grid gap-1.5">
                  <label className="text-sm font-medium">Name</label>
                  <Input value={inquiryName} onChange={(e) => setInquiryName(e.target.value)} placeholder="Your name" />
                </div>
                <div className="grid gap-1.5">
                  <label className="text-sm font-medium">Email</label>
                  <Input type="email" value={inquiryEmail} onChange={(e) => setInquiryEmail(e.target.value)} placeholder="you@example.com" />
                </div>
                <div className="grid gap-1.5">
                  <label className="text-sm font-medium">Message</label>
                  <textarea
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    rows={3}
                    className="rounded-lg border bg-background px-3 py-2 text-sm"
                    placeholder="I'm interested in this room..."
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <Button type="button" variant="outline" className="flex-1" onClick={() => setInquiryRoom(null)}>Cancel</Button>
                  <Button type="submit" disabled={createInquiry.isPending} className="flex-1 bg-primary text-primary-foreground">
                    {createInquiry.isPending ? "Sending…" : "Send Inquiry"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      <footer className="border-t">
        <div className="mx-auto max-w-6xl px-4 py-6 text-center text-xs text-muted-foreground md:px-6">
          © {new Date().getFullYear()} BHMS · Guest view (read-only)
        </div>
      </footer>
    </div>
  );
};

export default Explore;

