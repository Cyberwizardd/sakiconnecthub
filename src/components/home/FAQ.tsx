import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "How does SakiConnect verify agents and property owners?",
    a: "Every property lister must submit a valid government-issued ID plus proof of ownership or agent license. Our team reviews each application within 24–48 hours and grants a green Verified badge once approved.",
  },
  {
    q: "What is the 10% platform fee?",
    a: "We charge a transparent 10% fee only on successful property deals — never on browsing, listing, or marketplace transactions. The fee is shown clearly on every property page and at checkout, no hidden costs.",
  },
  {
    q: "Is the marketplace also verified?",
    a: "Marketplace sellers don't need full verification, but you can still review profiles, message before paying, and report any suspicious activity. Property listings remain the strictly-verified core of SakiConnect.",
  },
  {
    q: "Can I list properties outside Saki?",
    a: "We're starting in Saki City, Oyo State. Other Oyo cities and Nigerian markets will roll out soon — join the waitlist by creating an account.",
  },
  {
    q: "How do I pay rent or close a deal safely?",
    a: "We facilitate inspections and direct chat between you and the verified owner. Deals are closed offline with proper documentation; the platform fee is collected via secure payment (Paystack) at deal closure.",
  },
];

export function FAQ() {
  return (
    <section className="bg-secondary/40 py-20 sm:py-28">
      <div className="container-saki">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
              Got questions?
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-foreground text-balance sm:text-4xl lg:text-5xl">
              Everything you wanted to ask
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              We're a Saki-first platform built around trust. If your question isn't here, our team replies within hours.
            </p>
          </div>
          <Accordion type="single" collapsible className="w-full space-y-3">
            {faqs.map((f, i) => (
              <AccordionItem
                key={i}
                value={`item-${i}`}
                className="overflow-hidden rounded-2xl border border-border bg-card px-5 shadow-soft data-[state=open]:border-primary/30"
              >
                <AccordionTrigger className="py-5 text-left font-semibold text-foreground hover:no-underline">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-muted-foreground">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
