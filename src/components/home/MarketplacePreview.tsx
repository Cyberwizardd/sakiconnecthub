import { Link } from "react-router-dom";
import { ArrowRight, Tag, Wrench, Smartphone, Sofa, Shirt, Car } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNaira } from "@/lib/format";

const categories = [
  { name: "Electronics", Icon: Smartphone, slug: "electronics", count: "320+" },
  { name: "Fashion", Icon: Shirt, slug: "fashion", count: "180+" },
  { name: "Home & Kitchen", Icon: Sofa, slug: "home_kitchen", count: "140+" },
  { name: "Services", Icon: Wrench, slug: "services", count: "95+" },
  { name: "Vehicles", Icon: Car, slug: "vehicles", count: "60+" },
  { name: "Phones", Icon: Tag, slug: "phones", count: "210+" },
];

const items = [
  { id: "1", title: "iPhone 13 Pro (UK Used)", price: 420_000, condition: "Used", img: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600&q=80&auto=format&fit=crop" },
  { id: "2", title: "Home Cleaning Service", price: 8_000, condition: "Service", img: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&q=80&auto=format&fit=crop" },
  { id: "3", title: "6-seater Sofa (Brand New)", price: 185_000, condition: "New", img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80&auto=format&fit=crop" },
  { id: "4", title: "Generator Repair (Yamaha)", price: 5_500, condition: "Service", img: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=600&q=80&auto=format&fit=crop" },
];

export function MarketplacePreview() {
  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="container-saki">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-accent/15 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-accent">
              Saki Marketplace
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-foreground text-balance sm:text-4xl lg:text-5xl">
              Buy, sell & hire — without leaving your phone
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              From a UK-used iPhone to a trusted plumber, the marketplace connects Saki residents with goods and services they actually need.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="hero" size="lg">
                <Link to="/marketplace">Browse marketplace<ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/post-marketplace">Post an item</Link>
              </Button>
            </div>
          </div>

          {/* Category grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {categories.map((c) => (
              <Link
                key={c.slug}
                to={`/marketplace?category=${c.slug}`}
                className="group rounded-2xl border border-border bg-card p-4 shadow-soft transition-base hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card"
              >
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary transition-base group-hover:bg-gradient-emerald group-hover:text-primary-foreground">
                  <c.Icon className="h-5 w-5" />
                </div>
                <div className="mt-3 text-sm font-semibold text-foreground">{c.name}</div>
                <div className="text-xs text-muted-foreground">{c.count} listings</div>
              </Link>
            ))}
          </div>
        </div>

        {/* Item strip */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => (
            <Link
              key={it.id}
              to={`/marketplace/${it.id}`}
              className="group animate-fade-up overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-base hover:-translate-y-1 hover:shadow-card"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="relative aspect-square overflow-hidden">
                <img src={it.img} alt={it.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <span className="absolute left-2.5 top-2.5 rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-semibold text-foreground shadow-soft backdrop-blur-sm">
                  {it.condition}
                </span>
              </div>
              <div className="p-4">
                <div className="line-clamp-1 text-sm font-semibold text-foreground transition-base group-hover:text-primary">{it.title}</div>
                <div className="mt-1.5 font-display text-lg font-bold text-primary">{formatNaira(it.price)}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
