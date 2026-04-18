import { Search, ShieldCheck, Handshake } from "lucide-react";

const steps = [
  {
    num: "01",
    Icon: Search,
    title: "Discover",
    body: "Search verified apartments, shops and marketplace items across Saki City. Filter by price, type and ward in seconds.",
  },
  {
    num: "02",
    Icon: ShieldCheck,
    title: "Verify",
    body: "Every property owner and agent is ID-verified before they can list. Look for the green badge on every trusted listing.",
  },
  {
    num: "03",
    Icon: Handshake,
    title: "Connect",
    body: "Chat directly, book inspections, and close deals safely. We collect a transparent 10% fee — only on successful property deals.",
  },
];

export function HowItWorks() {
  return (
    <section className="relative bg-background py-20 sm:py-28">
      <div className="container-saki">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
            How it works
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-foreground text-balance sm:text-4xl lg:text-5xl">
            Three simple steps to your next home or hustle
          </h2>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg">
            We've stripped away the hassle. Here's how SakiConnect makes property and marketplace deals safer.
          </p>
        </div>

        <div className="relative mt-14 grid gap-6 lg:mt-20 lg:grid-cols-3">
          {/* Connector line on desktop */}
          <div className="absolute left-0 right-0 top-12 hidden h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent lg:block" />

          {steps.map((s, i) => (
            <div
              key={s.num}
              className="group relative animate-fade-up rounded-3xl border border-border bg-card p-7 shadow-soft transition-base hover:-translate-y-1 hover:border-primary/30 hover:shadow-card"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <div className="flex items-start justify-between">
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-emerald text-primary-foreground shadow-emerald transition-base group-hover:scale-110">
                  <s.Icon className="h-6 w-6" strokeWidth={2.2} />
                </div>
                <span className="font-display text-5xl font-bold text-primary/10">{s.num}</span>
              </div>
              <h3 className="mt-6 font-display text-2xl font-bold text-foreground">{s.title}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
