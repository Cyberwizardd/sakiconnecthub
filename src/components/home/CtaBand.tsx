import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CtaBand() {
  return (
    <section className="bg-background py-20 sm:py-24">
      <div className="container-saki">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-emerald px-8 py-14 text-center shadow-emerald sm:px-12 sm:py-20">
          <div className="absolute inset-0 noise" />
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />

          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-accent backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Ready to start?
            </span>
            <h2 className="mt-5 font-display text-3xl font-bold leading-tight text-primary-foreground text-balance sm:text-4xl lg:text-5xl">
              Join the people building a better Saki — one deal at a time
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base text-primary-foreground/80 sm:text-lg">
              Whether you're hunting your next apartment or selling your old fridge, SakiConnect has a place for you.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild variant="gold" size="xl">
                <Link to="/auth">Create free account<ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild variant="glass" size="xl">
                <Link to="/properties">Browse properties</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
