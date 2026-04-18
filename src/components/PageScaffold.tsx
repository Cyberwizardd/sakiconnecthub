import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowLeft, Construction } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";

type Props = {
  title: string;
  subtitle?: string;
  description: string;
  comingSoon?: boolean;
};

export function PageScaffold({ title, subtitle, description, comingSoon }: Props) {
  return (
    <>
      <Helmet>
        <title>{title} — SakiConnect</title>
        <meta name="description" content={description} />
      </Helmet>
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">
          <section className="bg-gradient-emerald py-20 text-primary-foreground">
            <div className="container-saki">
              {subtitle && (
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-accent backdrop-blur-sm">
                  {subtitle}
                </span>
              )}
              <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-tight text-balance sm:text-5xl lg:text-6xl">
                {title}
              </h1>
              <p className="mt-5 max-w-2xl text-base text-primary-foreground/80 sm:text-lg">{description}</p>
            </div>
          </section>
          <section className="py-20">
            <div className="container-saki">
              <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-10 text-center shadow-soft">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <Construction className="h-6 w-6" />
                </div>
                <h2 className="mt-5 font-display text-2xl font-bold">{comingSoon ? "Coming in the next phase" : "Almost ready"}</h2>
                <p className="mt-3 text-muted-foreground">
                  This page is part of SakiConnect's roadmap. The foundation is in place — full functionality lands as we build out auth, listings and chat.
                </p>
                <Button asChild variant="hero" className="mt-6">
                  <Link to="/"><ArrowLeft className="h-4 w-4" /> Back to home</Link>
                </Button>
              </div>
            </div>
          </section>
        </main>
        <SiteFooter />
      </div>
    </>
  );
}
