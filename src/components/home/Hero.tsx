import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Home, Store, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import heroImg from "@/assets/hero-saki.jpg";

type Tab = "properties" | "marketplace";

export function Hero() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("properties");
  const [q, setQ] = useState("");
  const [where, setWhere] = useState("Saki, Oyo");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (where) params.set("location", where);
    navigate(`/${tab}?${params.toString()}`);
  };

  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <img
          src={heroImg}
          alt="Aerial view of Saki, Oyo State at golden hour"
          width={1920}
          height={1080}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary-deep/70 via-primary-deep/55 to-primary-deep/85" />
      </div>

      <div className="container-saki relative pb-16 pt-16 sm:pb-24 sm:pt-24 lg:pb-32 lg:pt-28">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex animate-fade-in items-center gap-2 rounded-full border border-accent/40 bg-accent/15 px-3.5 py-1.5 text-xs font-medium text-accent backdrop-blur-sm">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
            Now serving Saki City — Oyo State
          </span>
          <h1 className="mt-6 animate-fade-up font-display text-4xl font-bold leading-[1.05] text-primary-foreground text-balance sm:text-5xl lg:text-6xl xl:text-7xl">
            Rent, Lease &amp; Connect{" "}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-accent via-accent to-accent/80 bg-clip-text text-transparent">
                in Saki City
              </span>
              <svg className="absolute -bottom-2 left-0 h-3 w-full text-accent/60" viewBox="0 0 200 12" fill="none" preserveAspectRatio="none">
                <path d="M2 9 Q50 2 100 6 T198 5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl animate-fade-up text-base text-primary-foreground/80 sm:text-lg" style={{ animationDelay: "120ms" }}>
            Apartments, shops & land — plus a local marketplace for goods and services.
            Verified people. Transparent fees. Built for Saki.
          </p>
        </div>

        {/* Search card */}
        <div className="mx-auto mt-10 max-w-4xl animate-scale-in" style={{ animationDelay: "240ms" }}>
          <div className="rounded-3xl bg-background/95 p-2 shadow-card backdrop-blur-md ring-1 ring-white/20">
            {/* Tabs */}
            <div className="flex gap-1 border-b border-border px-2 pt-1">
              {([
                { id: "properties", label: "Properties", Icon: Home },
                { id: "marketplace", label: "Marketplace", Icon: Store },
              ] as const).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={cn(
                    "relative inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold transition-base",
                    tab === id ? "text-primary" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                  {tab === id && (
                    <span className="absolute -bottom-px left-0 right-0 h-0.5 rounded-full bg-primary" />
                  )}
                </button>
              ))}
            </div>

            <form onSubmit={submit} className="grid gap-2 p-2 sm:grid-cols-[1fr_1fr_auto]">
              <label className="flex items-center gap-3 rounded-2xl bg-secondary/60 px-4 py-3 ring-1 ring-transparent transition-base focus-within:bg-background focus-within:ring-primary/30">
                <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={tab === "properties" ? "3-bedroom apartment, shop…" : "Phone, sofa, plumber…"}
                  className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground"
                />
              </label>
              <label className="flex items-center gap-3 rounded-2xl bg-secondary/60 px-4 py-3 ring-1 ring-transparent transition-base focus-within:bg-background focus-within:ring-primary/30">
                <MapPin className="h-5 w-5 shrink-0 text-muted-foreground" />
                <input
                  value={where}
                  onChange={(e) => setWhere(e.target.value)}
                  placeholder="Saki, Oyo"
                  className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground"
                />
              </label>
              <Button type="submit" variant="hero" size="lg" className="h-auto">
                <Search className="h-4 w-4" />
                Search
              </Button>
            </form>

            <div className="flex flex-wrap items-center gap-2 px-3 pb-3 pt-1">
              <span className="text-xs font-medium text-muted-foreground">Popular:</span>
              {(tab === "properties"
                ? ["Self-contain", "2-bedroom flat", "Shop in Sango", "Land for sale"]
                : ["iPhone", "Tutoring", "Cleaning", "Tokunbo TV"]
              ).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setQ(tag)}
                  className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground transition-base hover:bg-primary hover:text-primary-foreground"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Trust strip */}
        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-4 text-center sm:grid-cols-4">
          {[
            { v: "1,200+", l: "Verified listings" },
            { v: "98%", l: "Trusted agents" },
            { v: "10%", l: "Transparent fee" },
            { v: "24/7", l: "Local support" },
          ].map((s) => (
            <div key={s.l} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <div className="font-display text-2xl font-bold text-primary-foreground sm:text-3xl">{s.v}</div>
              <div className="mt-1 text-xs text-primary-foreground/70 sm:text-sm">{s.l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
