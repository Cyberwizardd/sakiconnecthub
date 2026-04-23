import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Navigate } from "react-router-dom";
import { Loader2, ShieldCheck, X, Eye } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

type Verification = {
  id: string;
  user_id: string;
  surname: string | null;
  given_name: string | null;
  full_name: string | null;
  gender: string | null;
  dob: string | null;
  phone: string | null;
  office_address: string | null;
  passport_photo_url: string | null;
  selfie_url: string | null;
  status: string;
  rejection_count: number;
  banned_until: string | null;
  permanently_banned: boolean;
  created_at: string;
};

export default function Admin() {
  const { user, loading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [rows, setRows] = useState<Verification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"pending" | "all">("pending");
  const [selected, setSelected] = useState<Verification | null>(null);
  const [signedUrls, setSignedUrls] = useState<{ passport?: string; selfie?: string }>({});
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      setIsAdmin(!!data);
    })();
  }, [user]);

  const load = async () => {
    setLoading(true);
    let q = supabase.from("verifications").select("*").order("created_at", { ascending: false });
    if (filter === "pending") q = q.eq("status", "pending");
    const { data, error } = await q;
    if (error) toast.error(error.message);
    setRows((data as Verification[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { if (isAdmin) load(); }, [isAdmin, filter]);

  const openRow = async (v: Verification) => {
    setSelected(v);
    setNotes("");
    const urls: { passport?: string; selfie?: string } = {};
    if (v.passport_photo_url) {
      const { data } = await supabase.storage.from("verification-docs").createSignedUrl(v.passport_photo_url, 600);
      urls.passport = data?.signedUrl;
    }
    if (v.selfie_url) {
      const { data } = await supabase.storage.from("verification-docs").createSignedUrl(v.selfie_url, 600);
      urls.selfie = data?.signedUrl;
    }
    setSignedUrls(urls);
  };

  const review = async (action: "approve" | "reject") => {
    if (!selected) return;
    setBusy(true);
    const { data, error } = await supabase.functions.invoke("admin-review-verification", {
      body: { verification_id: selected.id, action, notes },
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (data?.perm_ban) toast.success("User permanently banned and account deleted");
    else if (data?.temp_ban) toast.success("3-day cooldown applied");
    else toast.success(action === "approve" ? "User approved" : "Verification rejected");
    setSelected(null);
    load();
  };

  if (authLoading) return <Loading />;
  if (!user) return <Navigate to="/auth" replace state={{ from: "/admin" }} />;
  if (isAdmin === null) return <Loading />;
  if (!isAdmin) {
    return (
      <Shell>
        <div className="rounded-3xl border border-border bg-card p-10 text-center">
          <h1 className="font-display text-2xl font-bold">Admins only</h1>
          <p className="mt-2 text-muted-foreground">You do not have access to this page.</p>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <Helmet><title>Admin — Verifications</title></Helmet>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Verification queue</h1>
          <p className="text-sm text-muted-foreground">Review submissions, approve real users, reject suspicious ones.</p>
        </div>
        <div className="flex gap-2">
          <Button variant={filter === "pending" ? "default" : "outline"} size="sm" onClick={() => setFilter("pending")}>Pending</Button>
          <Button variant={filter === "all" ? "default" : "outline"} size="sm" onClick={() => setFilter("all")}>All</Button>
        </div>
      </div>

      {loading ? (
        <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : rows.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-16 text-center text-muted-foreground">No submissions.</div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-left">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Status</th>
                <th className="p-3">Attempts</th>
                <th className="p-3">Submitted</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((v) => (
                <tr key={v.id} className="border-t border-border">
                  <td className="p-3 font-medium">{v.given_name} {v.surname}</td>
                  <td className="p-3">{v.phone ?? "—"}</td>
                  <td className="p-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      v.status === "approved" ? "bg-primary/10 text-primary" :
                      v.status === "rejected" ? "bg-destructive/10 text-destructive" :
                      "bg-accent/20 text-accent-foreground"
                    }`}>{v.status}</span>
                  </td>
                  <td className="p-3">{v.rejection_count}/6 {v.permanently_banned && "🚫"}</td>
                  <td className="p-3 text-muted-foreground">{new Date(v.created_at).toLocaleDateString()}</td>
                  <td className="p-3 text-right">
                    <Button size="sm" variant="outline" onClick={() => openRow(v)}><Eye className="h-3.5 w-3.5" /> Review</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review verification</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Info label="Surname" value={selected.surname} />
                <Info label="Given name" value={selected.given_name} />
                <Info label="Gender" value={selected.gender} />
                <Info label="Date of birth" value={selected.dob} />
                <Info label="Phone" value={selected.phone} />
                <div className="sm:col-span-2"><Info label="Office address" value={selected.office_address} /></div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-1 text-xs font-semibold uppercase text-muted-foreground">Passport photo</div>
                  {signedUrls.passport ? (
                    <img src={signedUrls.passport} alt="Passport" className="w-full rounded-lg border border-border" />
                  ) : <div className="h-40 animate-pulse rounded-lg bg-secondary" />}
                </div>
                <div>
                  <div className="mb-1 text-xs font-semibold uppercase text-muted-foreground">Live selfie</div>
                  {signedUrls.selfie ? (
                    <img src={signedUrls.selfie} alt="Selfie" className="w-full rounded-lg border border-border" />
                  ) : <div className="h-40 animate-pulse rounded-lg bg-secondary" />}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Admin notes (optional)</label>
                <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Reason for decision…" />
              </div>

              <div className="rounded-lg bg-secondary p-3 text-xs text-muted-foreground">
                Current attempts: <strong>{selected.rejection_count}/6</strong>. After 3 → 3-day cooldown. After 6 → permanent ban + account deleted + email blocklisted.
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setSelected(null)}><X className="h-4 w-4" /> Cancel</Button>
                <Button variant="destructive" onClick={() => review("reject")} disabled={busy}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Reject"}
                </Button>
                <Button onClick={() => review("approve")} disabled={busy}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><ShieldCheck className="h-4 w-4" /> Approve</>}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-background py-12"><div className="container-saki">{children}</div></main>
      <SiteFooter />
    </div>
  );
}

function Loading() {
  return <div className="grid min-h-screen place-items-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
}

function Info({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="rounded-lg border border-border bg-secondary/30 p-3">
      <div className="text-xs font-semibold uppercase text-muted-foreground">{label}</div>
      <div className="mt-1 font-medium">{value || "—"}</div>
    </div>
  );
}
