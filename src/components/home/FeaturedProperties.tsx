import { Link } from "react-router-dom";
import { Bed, Bath, MapPin, BadgeCheck, ArrowRight, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNaira, pricePeriodLabel } from "@/lib/format";

type Property = {
  id: string;
  title: string;
  type: string;
  price: number;
  period: "yearly" | "monthly" | "one_time";
  beds?: number;
  baths?: number;
  location: string;
  image: string;
  verified?: boolean;
  badge?: string;
};

const sample: Property[] = [
  {
    id: "1",
    title: "Modern 3-Bedroom Flat with Balcony",
    type: "Apartment",
    price: 850_000,
    period: "yearly",
    beds: 3,
    baths: 3,
    location: "Sango Area, Saki",
    image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80&auto=format&fit=crop",
    verified: true,
    badge: "New",
  },
  {
    id: "2",
    title: "Spacious Shop on Oja-Oba Road",
    type: "Shop",
    price: 350_000,
    period: "yearly",
    location: "Oja-Oba, Saki",
    image: "https://images.unsplash.com/photo-1604754742629-3e5728249d73?w=800&q=80&auto=format&fit=crop",
    verified: true,
  },
  {
    id: "3",
    title: "Self-Contain Studio (Furnished)",
    type: "Self-contain",
    price: 280_000,
    period: "yearly",
    beds: 1,
    baths: 1,
    location: "Agbonle, Saki",
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80&auto=format&fit=crop",
    verified: true,
    badge: "Hot",
  },
  {
    id: "4",
    title: "2-Bedroom Bungalow with Compound",
    type: "House",
    price: 650_000,
    period: "yearly",
    beds: 2,
    baths: 2,
    location: "Sepeteri Road, Saki",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80&auto=format&fit=crop",
    verified: true,
  },
  {
    id: "5",
    title: "Plot of Land — Dry & Surveyed",
    type: "Land",
    price: 4_500_000,
    period: "one_time",
    location: "Ago-Are Road, Saki",
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80&auto=format&fit=crop",
    verified: false,
  },
  {
    id: "6",
    title: "Office Space — Ground Floor",
    type: "Office",
    price: 480_000,
    period: "yearly",
    location: "Behind LCDA, Saki",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80&auto=format&fit=crop",
    verified: true,
  },
];

export function FeaturedProperties() {
  return (
    <section className="bg-secondary/40 py-20 sm:py-28">
      <div className="container-saki">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
              Featured properties
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-foreground text-balance sm:text-4xl lg:text-5xl">
              Hand-picked homes & shops in Saki
            </h2>
          </div>
          <Button asChild variant="outline" size="lg">
            <Link to="/properties">
              View all listings
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sample.map((p, i) => (
            <article
              key={p.id}
              className="group animate-fade-up overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-base hover:-translate-y-1 hover:shadow-card"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <Link to={`/properties/${p.id}`} className="relative block aspect-[4/3] overflow-hidden">
                <img
                  src={p.image}
                  alt={p.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary-deep/40 via-transparent to-transparent" />

                <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold text-foreground shadow-soft backdrop-blur-sm">
                    {p.type}
                  </span>
                  {p.badge && (
                    <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground shadow-soft">
                      {p.badge}
                    </span>
                  )}
                </div>

                <button
                  onClick={(e) => { e.preventDefault(); }}
                  className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-background/90 text-muted-foreground shadow-soft backdrop-blur-sm transition-base hover:scale-110 hover:text-destructive"
                  aria-label="Save"
                >
                  <Heart className="h-4 w-4" />
                </button>
              </Link>

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="line-clamp-2 font-display text-lg font-bold leading-snug text-foreground">
                    <Link to={`/properties/${p.id}`} className="transition-base hover:text-primary">
                      {p.title}
                    </Link>
                  </h3>
                  {p.verified && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      Verified
                    </span>
                  )}
                </div>

                <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" />
                  {p.location}
                </p>

                <div className="mt-4 flex items-end justify-between gap-3">
                  <div>
                    <div className="font-display text-2xl font-bold text-primary">
                      {formatNaira(p.price, { compact: true })}
                      <span className="ml-0.5 text-xs font-medium text-muted-foreground">
                        {pricePeriodLabel(p.period)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {p.beds !== undefined && (
                      <span className="inline-flex items-center gap-1"><Bed className="h-3.5 w-3.5" />{p.beds}</span>
                    )}
                    {p.baths !== undefined && (
                      <span className="inline-flex items-center gap-1"><Bath className="h-3.5 w-3.5" />{p.baths}</span>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
