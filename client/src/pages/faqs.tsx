import { useState } from "react";
import { ChevronDown, ArrowRight } from "lucide-react";
import { UnifiedHeader } from "@/components/unified-header";
import { Link } from "wouter";

const FAQS = [
  {
    section: "About the platform",
    items: [
      {
        q: "What is Built In By For?",
        a: "Built In By For is a place to discover independent furniture makers near you. Explore their portfolios, specialties, and profiles, then reach out to a craftsperson whose work feels right for your project.",
      },
      {
        q: "Can I buy furniture directly on this site?",
        a: "Not at this stage. We help you find a maker and begin the conversation. Project details, pricing, timelines, and any agreement are arranged directly with the craftsperson.",
      },
      {
        q: "Is this like Etsy or IKEA?",
        a: "Neither. We focus on connecting you with local craftspeople who make furniture to order. You can discuss your space, materials, and design directly with the person who will build your piece.",
      },
      {
        q: "How is this different from searching for a maker online?",
        a: "Builder profiles bring portfolios, specialties, locations, and background together in one place, so you can get a sense of the maker and their work before reaching out.",
      },
    ],
  },
  {
    section: "For customers",
    items: [
      {
        q: "How do I find a builder near me?",
        a: "Visit Browse Builders to explore makers and filter by location, specialty, or style. Profiles show where each builder is based and the work they do.",
      },
      {
        q: "What happens after I find a builder I like?",
        a: "Open their profile and use the contact details to get in touch. From there, you and the maker can talk through what you want, timing, and cost.",
      },
      {
        q: "Do I need an account to browse?",
        a: "No. You can browse builders and finished work without an account. Sign in for features such as saving pieces and contacting through the platform.",
      },
      {
        q: "What kinds of pieces can I commission?",
        a: "Furniture makers build all kinds of pieces: dining tables, bed frames, shelving, desks, benches, cabinets, outdoor furniture, and more. Each builder lists their own specialties.",
      },
      {
        q: "Can I share photos or a rough idea?",
        a: "Yes. Use Get It Built to describe your project, choose the pieces you have in mind, and add reference photos and details to help a maker understand your starting point.",
      },
    ],
  },
  {
    section: "For builders",
    items: [
      {
        q: "How do I get listed as a builder?",
        a: "Apply through the Become a Builder page. We review applications and reach out when your profile is ready for the directory.",
      },
      {
        q: "Is there a cost to be listed?",
        a: "There is no listing cost during this phase. Our focus is on building a useful directory. We’ll communicate clearly in advance if that changes.",
      },
      {
        q: "What does a builder profile include?",
        a: "Profiles can include your business name, location, specialties, background, and portfolio photos — the details that help customers understand your work.",
      },
      {
        q: "Does the platform handle payments?",
        a: "No. Customers and builders make their own arrangements directly. Built In By For is currently a discovery platform, not a checkout or payment service.",
      },
    ],
  },
];

function FAQItem({ q, a, id }: { q: string; a: string; id: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-[#e8e1d5] last:border-0">
      <button
        type="button"
        onClick={() => setOpen(value => !value)}
        aria-expanded={open}
        aria-controls={`answer-${id}`}
        className="group flex min-h-[68px] w-full items-center justify-between gap-5 py-5 text-left"
      >
        <span className="font-display text-base leading-snug text-neutral transition-colors group-hover:text-primary sm:text-lg">{q}</span>
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#dfd4c2] text-[#8b765d] transition-all ${open ? "rotate-180 bg-[#efe7d9]" : ""}`}>
          <ChevronDown className="h-4 w-4" />
        </span>
      </button>
      <div id={`answer-${id}`} hidden={!open} className="pb-5 pr-10 text-[15px] leading-7 text-[#6e6a62] sm:text-base" role="region" aria-label={q}>
        {a}
      </div>
    </div>
  );
}

export default function FAQsPage() {
  return (
    <div className="min-h-screen bg-[#faf8f3] text-neutral">
      <UnifiedHeader />
      <main>
        <section className="relative overflow-hidden border-b border-[#e8e1d5] px-5 py-14 sm:px-8 sm:py-20">
          <div className="pointer-events-none absolute -right-10 -top-28 h-80 w-80 rounded-full bg-[#e9dfcc]/60 blur-3xl" />
          <div className="relative mx-auto max-w-6xl">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#8b765d]">A little help</p>
            <div className="grid gap-5 md:grid-cols-[1.1fr_.9fr] md:items-end">
              <h1 className="max-w-3xl font-display text-4xl leading-[1.08] text-neutral sm:text-6xl">Good questions make for better furniture.</h1>
              <p className="max-w-lg text-base leading-7 text-[#6e6a62] sm:text-lg">
                Here’s what to know about finding a local maker, sharing a project, and how this directory works.
              </p>
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[220px_1fr] lg:gap-16">
          <aside className="h-fit border-l-2 border-[#d7c6a8] pl-5 lg:sticky lg:top-28">
            <p className="font-display text-lg">Need a quick start?</p>
            <p className="mt-2 text-sm leading-6 text-[#777168]">Browse nearby builders, or tell us what you’re hoping to have made.</p>
            <Link href="/builders" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
              Find a maker <ArrowRight className="h-4 w-4" />
            </Link>
          </aside>

          <div className="space-y-12">
            {FAQS.map((section, sectionIndex) => (
              <section key={section.section} aria-labelledby={`faq-section-${sectionIndex}`}>
                <div className="mb-4 flex items-center gap-3">
                  <span className="font-mono text-xs tracking-widest text-[#9b8666]">0{sectionIndex + 1}</span>
                  <h2 id={`faq-section-${sectionIndex}`} className="font-display text-xl sm:text-2xl">{section.section}</h2>
                </div>
                <div className="rounded-2xl border border-[#e5ddcf] bg-white/70 px-5 shadow-[0_16px_40px_-34px_rgba(64,49,29,.35)] sm:px-7">
                  {section.items.map((item, itemIndex) => (
                    <FAQItem key={item.q} q={item.q} a={item.a} id={`${sectionIndex}-${itemIndex}`} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>

        <section className="border-t border-[#e8e1d5] bg-[#f1ede4] px-5 py-12 text-center sm:px-8 sm:py-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#8b765d]">Still curious?</p>
          <h2 className="font-display text-2xl sm:text-3xl">Start with the people who make it.</h2>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/about" className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#d6cbb8] bg-white/60 px-6 text-sm font-semibold text-neutral transition-colors hover:bg-white">
              Learn about us
            </Link>
            <Link href="/create-order" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-primary/90">
              Get It Built <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}