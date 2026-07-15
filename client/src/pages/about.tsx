import { UnifiedHeader } from "@/components/unified-header";
import { Link } from "wouter";

const values = [
  {
    title: "Local first.",
    body: "We believe the best furniture comes from people who know your community — the grain of the local wood, the weight of the air, the pace of life.",
  },
  {
    title: "Craft over commodity.",
    body: "Mass production has its place. Custom furniture isn't it. We exist to preserve the art of making things by hand, one piece at a time.",
  },
  {
    title: "Visibility for makers.",
    body: "Skilled builders have always existed. What they've lacked is a clear, searchable presence. We fix that — no warehouses, no middlemen, just craft made visible.",
  },
  {
    title: "Your neighborhood, your furniture.",
    body: "When you work with a local builder, the money stays local, the relationship is real, and the piece is genuinely yours.",
  },
];

export default function About() {
  return (
    <div className="min-h-screen bg-white">
      <UnifiedHeader />

      {/* Hero */}
      <section className="pt-24 pb-16 px-6 text-center">
        <div className="max-w-2xl mx-auto">
          <p className="text-[10px] tracking-widest uppercase text-gray-400 mb-4">What we are</p>
          <h1 className="font-display text-4xl md:text-5xl text-neutral leading-tight mb-6">
            Built <em className="not-italic font-normal text-primary">in</em> your city,{" "}
            <em className="not-italic font-normal text-primary">by</em> someone who cares,{" "}
            <em className="not-italic font-normal text-primary">for</em> the way you live.
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed max-w-lg mx-auto">
            Built In By For is a directory of skilled furniture builders — craftspeople in your area
            who make real things with their hands. Browse their work, explore their profiles, and
            reach out directly. No checkout, no middleman. Just you and the maker.
          </p>
        </div>
      </section>

      {/* Divider image strip */}
      <section className="relative h-64 md:h-80 overflow-hidden bg-neutral/10">
        <div className="absolute inset-0 flex">
          {[
            "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=400&fit=crop",
            "https://images.unsplash.com/photo-1581428982868-e410dd047a90?w=600&h=400&fit=crop",
            "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=600&h=400&fit=crop",
          ].map((src, i) => (
            <div key={i} className="flex-1 overflow-hidden">
              <img src={src} alt="Craftsmanship" className="w-full h-full object-cover" loading="lazy" />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-neutral/20" />
      </section>

      {/* Phase 1 callout */}
      <section className="py-14 px-6 border-b border-gray-100">
        <div className="max-w-2xl mx-auto">
          <p className="text-[10px] tracking-widest uppercase text-gray-400 mb-4">Where we are now</p>
          <h2 className="font-display text-2xl text-neutral mb-5">
            Right now, this is a discovery platform — and that's intentional.
          </h2>
          <p className="text-sm text-gray-500 leading-relaxed mb-4">
            We're starting simple: find the builders near you, see what they've made, and connect with
            them directly. No transactions happen on this site. No booking, no payment, no contract.
            Just a clear window into who's out there and what they can create.
          </p>
          <p className="text-sm text-gray-500 leading-relaxed">
            That simplicity is a feature. The best furniture relationships start with a conversation —
            and we want to get out of the way of that conversation as quickly as possible.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="py-14 px-6 bg-gray-50 border-t border-gray-100">
        <div className="max-w-2xl mx-auto">
          <p className="text-[10px] tracking-widest uppercase text-gray-400 mb-8">What we stand for</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {values.map((v) => (
              <div key={v.title}>
                <h3 className="font-display text-base text-neutral mb-2">{v.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 px-6 bg-neutral text-white text-center">
        <div className="max-w-lg mx-auto">
          <h2 className="font-display text-2xl mb-4">Start exploring.</h2>
          <p className="text-sm text-white/70 mb-8 leading-relaxed">
            Browse builders near you, explore finished work, or tell us what you need.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/builders">
              <button className="px-6 py-2.5 bg-white text-neutral text-sm rounded-full font-medium hover:bg-white/90 transition-colors">
                Browse builders
              </button>
            </Link>
            <Link href="/browse-built">
              <button className="px-6 py-2.5 border border-white/40 text-white text-sm rounded-full hover:bg-white/10 transition-colors">
                See the catalog
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
