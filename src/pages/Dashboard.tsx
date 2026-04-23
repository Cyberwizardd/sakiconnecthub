import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { Home, Heart, MessageCircle, ShieldCheck, Plus, LogOut, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useVerification } from "@/hooks/useVerification";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { toast as legacyToast } from "@/hooks/use-toast";

const tiles = [
  { to: "/list-property", icon: Plus, title: "List a property", desc: "Post a new apartment, shop or land", needsVerify: true },
  { to: "/properties", icon: Home, title: "My listings", desc: "Manage your active properties", needsVerify: true },
  { to: "#favourites", icon: Heart, title: "Favourites", desc: "Saved properties & marketplace items", needsVerify: true },
  { to: "#inbox", icon: MessageCircle, title: "Inbox", desc: "Chats with renters and sellers", needsVerify: true },
  { to: "/verify", icon: ShieldCheck, title: "Verification", desc: "Get your green Verified badge", needsVerify: false },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { verified, status, loading } = useVerification();

  const handleSignOut = async () => {
    await signOut();
    legacyToast({ title: "Signed out" });
  };

  const onTile = (to: string, needsVerify: boolean) => {
    if (needsVerify && !verified) {
      toast.error("Please verify your account first", {
        description: "Only verified users can access this feature.",
      });
      navigate("/verify");
      return;
    }
    if (to.startsWith("#")) {
      toast("Coming soon");
      return;
    }
    navigate(to);
  };

  const name = (user?.user_metadata?.display_name as string) ?? user?.email?.split("@")[0] ?? "there";

  return (
    <>
      <Helmet>
        <title>Dashboard — SakiConnect</title>
        <meta name="description" content="Your SakiConnect dashboard: listings, inbox, favourites and verification status." />
      </Helmet>
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">
          <section className="bg-gradient-emerald py-14 text-primary-foreground">
            <div className="container-saki flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-accent backdrop-blur-sm">
                  Dashboard
                </span>
                <h1 className="mt-3 flex flex-wrap items-center gap-2 font-display text-3xl font-bold sm:text-4xl">
                  <span>Welcome back, {name}</span>
                  <VerifiedBadge verified={verified} showLabel size="lg" className="bg-white/15 text-white" />
                </h1>
                <p className="mt-2 text-primary-foreground/80">{user?.email}</p>
              </div>
              <Button variant="glass" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" /> Sign out
              </Button>
            </div>
          </section>

          {!loading && !verified && (
            <section className="border-b border-border bg-accent/10">
              <div className="container-saki flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="flex items-center gap-3">
                  <ShieldAlert className="h-5 w-5 text-accent-foreground" />
                  <p className="text-sm">
                    {status === "pending"
                      ? "Your verification is pending admin review. Most features are temporarily locked."
                      : "Your account is not verified yet. Please complete verification to unlock all features."}
                  </p>
                </div>
                <Button size="sm" variant="hero" onClick={() => navigate("/verify")}>
                  <ShieldCheck className="h-4 w-4" /> Verify now
                </Button>
              </div>
            </section>
          )}

          <section className="py-14">
            <div className="container-saki grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {tiles.map((t) => {
                const locked = t.needsVerify && !verified;
                return (
                  <button
                    key={t.title}
                    onClick={() => onTile(t.to, t.needsVerify)}
                    className={`group relative text-left rounded-2xl border border-border bg-card p-6 shadow-soft transition-base hover:-translate-y-0.5 hover:shadow-elegant ${
                      locked ? "opacity-75" : ""
                    }`}
                  >
                    <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary transition-base group-hover:bg-primary group-hover:text-primary-foreground">
                      <t.icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold">{t.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
                    {locked && (
                      <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-accent/20 px-2 py-1 text-xs font-semibold text-accent-foreground">
                        <ShieldAlert className="h-3 w-3" /> Verify required
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </main>
        <SiteFooter />
      </div>
    </>
  );
}
