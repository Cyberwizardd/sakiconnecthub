import { Link } from "react-router-dom";
import { Facebook, Instagram, Twitter, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/Logo";

const groups = [
  {
    title: "Properties",
    links: [
      { to: "/properties", label: "Browse all" },
      { to: "/properties?type=apartment", label: "Apartments" },
      { to: "/properties?type=shop", label: "Shops" },
      { to: "/properties?type=land", label: "Land" },
      { to: "/list-property", label: "List a property" },
    ],
  },
  {
    title: "Marketplace",
    links: [
      { to: "/marketplace", label: "Browse goods" },
      { to: "/marketplace?category=services", label: "Services" },
      { to: "/marketplace?category=electronics", label: "Electronics" },
      { to: "/post-marketplace", label: "Post an item" },
    ],
  },
  {
    title: "Company",
    links: [
      { to: "/for-renters", label: "For Renters" },
      { to: "/for-sellers", label: "For Sellers" },
      { to: "/for-agents", label: "For Agents" },
      { to: "/about", label: "About" },
      { to: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { to: "/privacy", label: "Privacy" },
      { to: "/terms", label: "Terms" },
      { to: "/verify", label: "Get verified" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary/50">
      <div className="container-saki py-14 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div className="space-y-5">
            <Logo />
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              SakiConnect is the trusted way to rent, lease and trade in Saki City.
              Verified listings, transparent fees, real Nigerian people.
            </p>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> Saki, Oyo State, Nigeria</div>
              <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> hello@sakiconnect.ng</div>
              <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /> +234 800 000 0000</div>
            </div>
            <div className="flex gap-2 pt-2">
              {[Facebook, Instagram, Twitter].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="grid h-9 w-9 place-items-center rounded-full border border-border bg-background text-muted-foreground transition-base hover:border-primary hover:text-primary"
                  aria-label="social"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {groups.map((g) => (
            <div key={g.title}>
              <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest text-foreground">{g.title}</h4>
              <ul className="space-y-2.5">
                {g.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-sm text-muted-foreground transition-base hover:text-primary">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} SakiConnect. Built in Saki City, for Nigeria.
          </p>
          <p className="text-xs text-muted-foreground">
            Transparent 10% platform fee on successful property deals.
          </p>
        </div>
      </div>
    </footer>
  );
}
