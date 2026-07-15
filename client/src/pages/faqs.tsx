import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { UnifiedHeader } from "@/components/unified-header";
import { Link } from "wouter";

const FAQS = [
  {
    section: "About the platform",
    items: [
      {
        q: "What is Built In By For?",
        a: "Built In By For is a directory of local furniture makers. We help you discover skilled craftspeople in your area — people who build custom tables, chairs, beds, shelving, and more. Browse their work and reach out directly.",
      },
      {
        q: "Can I buy furniture directly on this site?",
        a: "Not at this stage. Right now we're a discovery platform — no transactions happen here. You find the builder you like, then connect with them directly to discuss your project, timeline, and pricing.",
      },
      {
        q: "Is this like Etsy or IKEA?",
        a: "Neither. Etsy sells finished goods shipped from anywhere. IKEA sells mass-produced flat-pack. We connect you with local craftspeople who build custom pieces to your exact specifications — closer to hiring an architect than shopping online.",
      },
      {
        q: "How is this different from just Googling a local furniture maker?",
        a: "Builder profiles on Built In By For include photos of actual work, their specialties, location, and background — everything you need to know before reaching out. No sifting through Yelp reviews or random websites.",
      },
    ],
  },
  {
    section: "For customers",
    items: [
      {
        q: "How do I find a builder near me?",
        a: "Go to Browse Builders and filter by location, specialty, or style. Each profile shows the builder's portfolio, where they're based, and what they're known for.",
      },
      {
        q: "What happens after I find a builder I like?",
        a: "Click through to their profile and use the contact information to reach out directly. From there it's a conversation between you and the maker — what you want, the timeline, and the cost.",
      },
      {
        q: "Do I need an account to browse?",
        a: "No. You can browse builders and the catalog freely. An account lets you save pieces to your inspiration board and reach out through the platform.",
      },
      {
        q: "What kinds of pieces can I commission?",
        a: "Anything a skilled woodworker or furniture maker can build — dining tables, bed frames, custom shelving, desks, benches, cabinetry, outdoor furniture, and more. Each builder has their own specialties listed on their profile.",
      },
    ],
  },
  {
    section: "For builders",
    items: [
      {
        q: "How do I get listed as a builder?",
        a: "Apply through the 'Become a Builder' page. We review every application and reach out once your profile is ready to go live.",
      },
      {
        q: "Is there a cost to be listed?",
        a: "Not during this phase. We're focused on building a strong directory first. Any future pricing will be communicated well in advance.",
      },
      {
        q: "What does a builder profile include?",
        a: "Your business name, location, specialty areas, a bio, and your portfolio photos. You control what customers see and how you present your work.",
      },
      {
        q: "Will Built In By For handle payments eventually?",
        a: "That's part of the roadmap. For now, all financial arrangements are handled directly between you and the customer. We'll announce any platform changes clearly before they happen.",
      },
    ],
  },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-gray-100 last:border-0">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full text-left py-4 flex items-start justify-between gap-4 group"
      >
        <span className="text-sm font-medium text-neutral group-hover:text-primary transition-colors leading-snug">
          {q}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-gray-400 flex-shrink-0 mt-0.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <p className="text-sm text-gray-500 leading-relaxed pb-4 pr-8">
          {a}
        </p>
      )}
    </div>
  );
}

export default function FAQsPage() {
  return (
    <div className="min-h-screen bg-white">
      <UnifiedHeader />

      {/* Header */}
      <section className="pt-20 pb-12 px-6 text-center border-b border-gray-100">
        <div className="max-w-xl mx-auto">
          <p className="text-[10px] tracking-widest uppercase text-gray-400 mb-3">Help</p>
          <h1 className="font-display text-3xl md:text-4xl text-neutral mb-4">Frequently asked questions</h1>
          <p className="text-sm text-gray-500 leading-relaxed">
            Everything you need to know about Built In By For, how it works, and what to expect.
          </p>
        </div>
      </section>

      {/* FAQ sections */}
      <div className="max-w-2xl mx-auto px-6 py-12 space-y-12">
        {FAQS.map(section => (
          <div key={section.section}>
            <p className="text-[10px] tracking-widest uppercase text-gray-400 mb-4">{section.section}</p>
            <div className="bg-white border border-gray-100 rounded-xl overflow-hidden divide-y divide-gray-100 px-4">
              {section.items.map(item => (
                <FAQItem key={item.q} q={item.q} a={item.a} />
              ))}
            </div>
          </div>
        ))}

        {/* Still have questions */}
        <div className="text-center pt-4 pb-8">
          <p className="text-sm text-gray-400 mb-4">Still have a question?</p>
          <Link href="/about">
            <button className="px-6 py-2.5 border border-gray-200 text-neutral text-sm rounded-full hover:bg-gray-50 transition-colors font-medium">
              Learn more about us
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
