import { Helmet } from "react-helmet-async";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { FeaturedProperties } from "@/components/home/FeaturedProperties";
import { MarketplacePreview } from "@/components/home/MarketplacePreview";
import { Testimonials } from "@/components/home/Testimonials";
import { FAQ } from "@/components/home/FAQ";
import { CtaBand } from "@/components/home/CtaBand";

const Index = () => {
  return (
    <>
      <Helmet>
        <title>SakiConnect — Rent, Lease & Connect in Saki City</title>
        <meta
          name="description"
          content="Saki's trusted platform for verified apartments, shops, land and a local marketplace. Transparent 10% fee. Built for Oyo State."
        />
        <meta property="og:title" content="SakiConnect — Rent, Lease & Connect in Saki City" />
        <meta property="og:description" content="Verified property and marketplace listings across Saki, Oyo State." />
        <link rel="canonical" href="https://sakiconnect.ng/" />
      </Helmet>

      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">
          <Hero />
          <HowItWorks />
          <FeaturedProperties />
          <MarketplacePreview />
          <Testimonials />
          <FAQ />
          <CtaBand />
        </main>
        <SiteFooter />
      </div>
    </>
  );
};

export default Index;
