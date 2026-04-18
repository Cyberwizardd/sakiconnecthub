import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Home, Heart, MessageCircle, ShieldCheck, Plus, LogOut } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

const tiles = [
  { to: "/list-property", icon: Plus, title: "List a property", desc: "Post a new apartment, shop or land" },
  { to: "/properties", icon: Home, title: "My listings", desc: "Manage your active properties" },
  { to: "#", icon: Heart, title: "Favourites", desc: "Saved properties & marketplace items" },
  { to: "#", icon: MessageCircle, title: "Inbox", desc: "Chats with renters and sellers" },
  { to: "/verify", icon: ShieldCheck, title: "Verification", desc: "Get your green Verified badge" },
];

export default function Dashboard() {
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    toast({ title: "Signed out" });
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
                <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Welcome back, {name}</h1>
                <p className="mt-2 text-primary-foreground/80">{user?.email}</p>
              </div>
              <Button variant="glass" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" /> Sign out
              </Button>
            </div>
          </section>

          <section className="py-14">
            <div className="container-saki grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {tiles.map((t) => (
                <Link
                  key={t.title}
                  to={t.to}
                  className="group rounded-2xl border border-border bg-card p-6 shadow-soft transition-base hover:-translate-y-0.5 hover:shadow-elegant"
                >
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary transition-base group-hover:bg-primary group-hover:text-primary-foreground">
                    <t.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold">{t.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
                </Link>
              ))}
            </div>
          </section>
        </main>
        <SiteFooter />
      </div>
    </>
  );
}
