import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Adebayo Olawale",
    role: "Renter, Sango Area",
    body: "Found a clean 2-bedroom in less than a week. The agent was already verified, so no story-story. Inspection happened the next day.",
    rating: 5,
  },
  {
    name: "Fatima Yusuf",
    role: "Shop Owner, Oja-Oba",
    body: "I posted my shop and got 3 serious enquiries that same week. The 10% fee is fair because the customers actually show up.",
    rating: 5,
  },
  {
    name: "Tunde Akinwale",
    role: "Verified Agent",
    body: "Best Saki-focused platform so far. Verification is strict but quick — and that's what builds tenant trust. My listings rent faster.",
    rating: 5,
  },
];

export function Testimonials() {
  return (
    <section className="relative overflow-hidden bg-gradient-emerald py-20 text-primary-foreground sm:py-28">
      <div className="absolute inset-0 noise" />
      <div className="container-saki relative">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-accent backdrop-blur-sm">
            Loved in Saki
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-balance sm:text-4xl lg:text-5xl">
            Real stories from real people in our community
          </h2>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <figure
              key={t.name}
              className="group animate-fade-up rounded-3xl bg-background/8 p-7 ring-1 ring-white/15 backdrop-blur-md transition-base hover:bg-background/12"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="flex gap-0.5 text-accent">
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="mt-4 text-base leading-relaxed text-primary-foreground/90">
                "{t.body}"
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-white/15 pt-5">
                <div className="grid h-11 w-11 place-items-center rounded-full bg-gradient-gold font-display text-base font-bold text-accent-foreground">
                  {t.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <div className="font-semibold">{t.name}</div>
                  <div className="text-xs text-primary-foreground/70">{t.role}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
