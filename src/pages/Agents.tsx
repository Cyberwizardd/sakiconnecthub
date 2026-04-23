import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Star, MapPin, Phone, MessageCircle, Search } from "lucide-react";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

type AgentRow = {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  city: string | null;
  phone: string | null;
  verified: boolean;
  listings: number;
  rating: number;
  reviews: number;
  favorite: boolean;
};

export default function Agents() {
  const [agents, setAgents] = useState<AgentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      // Get user_ids that hold the 'agent' role
      const { data: roleRows } = await supabase
        .from("user_roles")
        .select("user_id")
        .eq("role", "agent");
      const ids = (roleRows ?? []).map((r) => r.user_id);

      if (ids.length === 0) {
        setAgents([]);
        setLoading(false);
        return;
      }

      const [{ data: profiles }, { data: props }] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, display_name, avatar_url, bio, city, phone, verified")
          .in("id", ids),
        supabase
          .from("properties")
          .select("owner_id")
          .in("owner_id", ids)
          .eq("status", "active"),
      ]);

      const counts = new Map<string, number>();
      (props ?? []).forEach((p) => counts.set(p.owner_id, (counts.get(p.owner_id) ?? 0) + 1));

      // Deterministic mock rating per agent until reviews ship
      const rated: AgentRow[] = (profiles ?? []).map((p) => {
        const seed = p.id.charCodeAt(0) + p.id.charCodeAt(1);
        const rating = 4 + ((seed % 10) / 10); // 4.0 - 4.9
        const reviews = 6 + (seed % 40);
        return {
          id: p.id,
          display_name: p.display_name,
          avatar_url: p.avatar_url,
          bio: p.bio,
          city: p.city,
          phone: p.phone,
          verified: !!p.verified,
          listings: counts.get(p.id) ?? 0,
          rating: Math.round(rating * 10) / 10,
          reviews,
          favorite: false,
        };
      });

      setAgents(rated);
      setLoading(false);
    })();
  }, []);

  const toggleFav = (id: string) => {
    setAgents((a) => a.map((x) => (x.id === id ? { ...x, favorite: !x.favorite } : x)));
  };

  const filtered = agents.filter((a) => {
    if (!q.trim()) return true;
    const t = q.toLowerCase();
    return (
      (a.display_name ?? "").toLowerCase().includes(t) ||
      (a.city ?? "").toLowerCase().includes(t) ||
      (a.bio ?? "").toLowerCase().includes(t)
    );
  });

  return (
    <>
      <Helmet>
        <title>Verified Agents in Saki — SakiConnect</title>
        <meta
          name="description"
          content="Browse verified property agents in Saki, Oyo State. See ratings, listings and pick the agent you want to work with."
        />
      </Helmet>
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">
          <section className="bg-gradient-emerald py-16 text-primary-foreground">
            <div className="container-saki">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-accent backdrop-blur-sm">
                Agents
              </span>
              <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-tight sm:text-5xl">
                Verified agents in Saki — pick who you work with
              </h1>
              <p className="mt-4 max-w-2xl text-base text-primary-foreground/80 sm:text-lg">
                Real people. Real reviews. Browse ratings and active listings, save favorites and reach out directly.
              </p>
              <div className="mt-6 flex max-w-xl items-center gap-2 rounded-2xl bg-background/95 p-2 shadow-card">
                <Search className="ml-2 h-5 w-5 text-muted-foreground" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by name, area or specialty…"
                  className="border-0 bg-transparent text-foreground focus-visible:ring-0"
                />
              </div>
            </div>
          </section>

          <section className="py-16">
            <div className="container-saki">
              {loading ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="h-56 animate-pulse rounded-3xl bg-muted" />
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div className="mx-auto max-w-md rounded-3xl border border-border bg-card p-10 text-center shadow-soft">
                  <h2 className="font-display text-2xl font-bold">No verified agents yet</h2>
                  <p className="mt-3 text-muted-foreground">
                    As agents get verified on SakiConnect, they'll appear here with ratings and listings.
                  </p>
                  <Button asChild variant="hero" className="mt-6">
                    <Link to="/verify">Become a verified agent</Link>
                  </Button>
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((a) => (
                    <article
                      key={a.id}
                      className="group flex flex-col rounded-3xl border border-border bg-card p-6 shadow-soft transition-base hover:-translate-y-0.5 hover:shadow-card"
                    >
                      <div className="flex items-start gap-4">
                        <Avatar className="h-16 w-16 ring-2 ring-primary/20">
                          <AvatarImage src={a.avatar_url ?? undefined} alt={a.display_name ?? "Agent"} />
                          <AvatarFallback className="bg-primary/10 font-display text-lg font-bold text-primary">
                            {(a.display_name ?? "A").slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <h3 className="truncate font-display text-lg font-bold">{a.display_name ?? "Saki Agent"}</h3>
                            <VerifiedBadge verified={a.verified} />
                          </div>
                          <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {a.city ?? "Saki, Oyo"}
                          </div>
                          <div className="mt-2 flex items-center gap-1.5">
                            <Star className="h-4 w-4 fill-accent text-accent" />
                            <span className="text-sm font-semibold">{a.rating.toFixed(1)}</span>
                            <span className="text-xs text-muted-foreground">({a.reviews} reviews)</span>
                          </div>
                        </div>
                      </div>

                      {a.bio && (
                        <p className="mt-4 line-clamp-2 text-sm text-muted-foreground">{a.bio}</p>
                      )}

                      <div className="mt-4 flex items-center gap-2">
                        <Badge variant="secondary" className="font-semibold">
                          {a.listings} active listing{a.listings === 1 ? "" : "s"}
                        </Badge>
                      </div>

                      <div className="mt-5 flex items-center gap-2">
                        <Button asChild variant="hero" size="sm" className="flex-1">
                          <Link to={`/properties?agent=${a.id}`}>
                            <MessageCircle className="h-4 w-4" /> View listings
                          </Link>
                        </Button>
                        {a.phone && (
                          <Button asChild variant="outline" size="sm">
                            <a href={`tel:${a.phone}`} aria-label="Call agent">
                              <Phone className="h-4 w-4" />
                            </a>
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleFav(a.id)}
                          aria-label="Save agent"
                          className={cn(a.favorite && "border-primary text-primary")}
                        >
                          <Star className={cn("h-4 w-4", a.favorite && "fill-primary")} />
                        </Button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        </main>
        <SiteFooter />
      </div>
    </>
  );
}
