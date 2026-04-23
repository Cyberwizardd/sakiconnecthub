import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Store, ImageOff } from "lucide-react";
import { Helmet } from "react-helmet-async";

type Item = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  category: string;
  condition: string;
  images: string[] | null;
  video_url: string | null;
  city: string;
  state: string;
  created_at: string;
  seller_id: string;
};

type Profile = {
  id: string;
  display_name: string | null;
  username: string | null;
  verified: boolean;
  avatar_url: string | null;
};

const CATEGORIES = [
  { value: "all", label: "All" },
  { value: "phone", label: "Phones" },
  { value: "electronics", label: "Electronics" },
  { value: "furniture", label: "Furniture" },
  { value: "shoe", label: "Shoes" },
  { value: "cloth", label: "Clothes" },
  { value: "hair", label: "Hair" },
  { value: "services", label: "Services" },
  { value: "others", label: "Others" },
];

function formatNaira(n: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);
}

export default function Marketplace() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") ?? "all";
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data: itemsData, error } = await supabase
        .from("marketplace_items")
        .select("id,title,description,price,category,condition,images,video_url,city,state,created_at,seller_id")
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(200);

      if (cancelled) return;
      if (error) {
        console.error("Failed to load marketplace items", error);
        setItems([]);
        setProfiles({});
        setLoading(false);
        return;
      }

      const list = (itemsData ?? []) as Item[];
      setItems(list);

      const sellerIds = Array.from(new Set(list.map((i) => i.seller_id)));
      if (sellerIds.length) {
        const { data: profs } = await supabase
          .from("profiles")
          .select("id,display_name,username,verified,avatar_url")
          .in("id", sellerIds);
        if (!cancelled) {
          const map: Record<string, Profile> = {};
          (profs ?? []).forEach((p: any) => (map[p.id] = p));
          setProfiles(map);
        }
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((i) => activeCategory === "all" || i.category === activeCategory)
      .filter(
        (i) =>
          !q ||
          i.title.toLowerCase().includes(q) ||
          (i.description ?? "").toLowerCase().includes(q),
      )
      .sort((a, b) => {
        // verified sellers first, then newest
        const va = profiles[a.seller_id]?.verified ? 1 : 0;
        const vb = profiles[b.seller_id]?.verified ? 1 : 0;
        if (vb !== va) return vb - va;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [items, profiles, activeCategory, search]);

  const setCategory = (cat: string) => {
    const next = new URLSearchParams(searchParams);
    if (cat === "all") next.delete("category");
    else next.set("category", cat);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Saki Marketplace — Verified goods & services</title>
        <meta
          name="description"
          content="Browse phones, electronics, furniture, clothes, hair and services from Saki residents. Verified sellers shown first."
        />
        <link rel="canonical" href="/marketplace" />
      </Helmet>

      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-10">
          <div className="flex flex-col gap-3">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <Store className="h-3.5 w-3.5" /> Saki Marketplace
            </span>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Goods & services from your neighbours
            </h1>
            <p className="max-w-2xl text-muted-foreground">
              Anyone can browse — no signup needed. Verified sellers appear first for extra trust.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search items, e.g. iPhone, sofa, plumber"
                  className="pl-9"
                />
              </div>
              <Button asChild>
                <Link to="/post-marketplace">Post an item</Link>
              </Button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                onClick={() => setCategory(c.value)}
                className={`rounded-full border px-3 py-1.5 text-sm transition ${
                  activeCategory === c.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background hover:bg-muted"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-card p-12 text-center">
            <Store className="mx-auto h-10 w-10 text-muted-foreground" />
            <h2 className="mt-4 font-display text-xl font-semibold">No items yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Be the first to post something in this category.
            </p>
            <Button asChild className="mt-4">
              <Link to="/post-marketplace">Post an item</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((item) => {
              const seller = profiles[item.seller_id];
              const cover = item.images?.[0];
              return (
                <Link
                  key={item.id}
                  to={`/marketplace/${item.id}`}
                  className="group overflow-hidden rounded-xl border bg-card shadow-sm transition hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    {cover ? (
                      <img
                        src={cover}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <ImageOff className="h-8 w-8" />
                      </div>
                    )}
                    {seller?.verified && (
                      <div className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-xs font-semibold shadow">
                        <VerifiedBadge verified showLabel size="sm" />
                      </div>
                    )}
                    <Badge variant="secondary" className="absolute right-2 top-2 capitalize">
                      {item.condition.replace("_", " ")}
                    </Badge>
                  </div>
                  <div className="space-y-1 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="line-clamp-1 font-medium">{item.title}</h3>
                    </div>
                    <p className="font-display text-lg font-bold text-primary">
                      {formatNaira(Number(item.price))}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="line-clamp-1">
                        {seller?.display_name || seller?.username || "Seller"}
                        {seller?.verified && (
                          <VerifiedBadge verified size="sm" className="ml-1" />
                        )}
                      </span>
                      <span className="capitalize">{item.category}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
