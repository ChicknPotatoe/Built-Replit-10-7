import { UnifiedHeader } from "@/components/unified-header";
import { Link } from "wouter";

const team = [
  {
    name: "Dave Shartman",
    role: "Founder & CEO",
    bio: "Former custom furniture maker turned marketplace builder. Dave spent a decade crafting bespoke pieces before realizing the missing link wasn't skill — it was connection. Built In By For is his answer.",
  },
  {
    name: "The Builder Network",
    role: "Our Craftspeople",
    bio: "Every builder on our platform is vetted for quality, reliability, and craft. From solo woodworkers to small studios, our network spans the country and represents the best of American making.",
  },
];

const values = [
  {
    title: "Local first.",
    body: "We believe the best furniture comes from people who know your community — the grain of the local wood, the weight of the air, the pace of life.",
  },
  {
    title: "Radical transparency.",
    body: "You see every step: the quote, the build timeline, the materials sourced. No surprises, no markups hidden in fine print.",
  },
  {
    title: "Craft over commodity.",
    body: "Mass production has its place. Custom furniture isn't it. We exist to preserve the art of making things by hand, one piece at a time.",
  },
  {
    title: "Fair pay for makers.",
    body: "Builders keep the majority of every transaction. We take a modest platform fee. Talent should be rewarded.",
  },
];

export default function About() {
  return (
    <div className="min-h-screen bg-white">
      <UnifiedHeader />

      {/* Hero */}
      <section className="pt-24 pb-16 px-6 text-center">
        <div className="max-w-2xl mx-auto">
          <p className="text-[10px] tracking-widest uppercase text-gray-400 mb-4">Our story</p>
          <h1 className="font-display text-4xl md:text-5xl text-neutral leading-tight mb-6">
            Built <em className="not-italic font-normal text-primary">in</em> your city,{" "}
            <em className="not-italic font-normal text-primary">by</em> someone who cares,{" "}
            <em className="not-italic font-normal text-primary">for</em> the way you live.
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed max-w-lg mx-auto">
            Built In By For connects people who want beautifully made furniture with the skilled craftspeople
            in their own backyard. No warehouses. No mass production. Just humans making things for humans.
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
              <img
                src={src}
                alt="Craftsmanship"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-neutral/20" />
      </section>

      {/* Mission */}
      <section className="py-16 px-6">
        <div className="max-w-2xl mx-auto">
          <p className="text-[10px] tracking-widest uppercase text-gray-400 mb-4">Why we exist</p>
          <h2 className="font-display text-2xl text-neutral mb-5">
            The gap between what you imagine and what you can buy has always been too wide.
          </h2>
          <p className="text-sm text-gray-500 leading-relaxed mb-4">
            Furniture retail is broken. Big box stores sell the same twenty sofas to every city in America.
            Custom workshops are invisible online, buried under SEO noise, hard to find and harder to trust.
            Customers with real vision — a specific wood, a particular dimension, a heirloom in mind — have
            nowhere to turn.
          </p>
          <p className="text-sm text-gray-500 leading-relaxed">
            We built this platform to fix that. To give skilled makers a stage and customers a clear,
            confident path to something made just for them. The name says it all: Built <em>in</em> your
            community, <em>by</em> a real person, <em>for</em> your home.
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

      {/* Team */}
      <section className="py-14 px-6">
        <div className="max-w-2xl mx-auto">
          <p className="text-[10px] tracking-widest uppercase text-gray-400 mb-8">The people</p>
          <div className="space-y-10">
            {team.map((member) => (
              <div key={member.name} className="flex gap-5">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex-shrink-0 flex items-center justify-center text-primary font-display text-lg">
                  {member.name[0]}
                </div>
                <div>
                  <p className="font-medium text-neutral text-sm">{member.name}</p>
                  <p className="text-[11px] text-primary mb-2">{member.role}</p>
                  <p className="text-sm text-gray-500 leading-relaxed">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 px-6 bg-neutral text-white text-center">
        <div className="max-w-lg mx-auto">
          <h2 className="font-display text-2xl mb-4">Ready to have something made?</h2>
          <p className="text-sm text-white/70 mb-8 leading-relaxed">
            Browse builders near you, explore finished work, or tell us what you need and we'll find
            the right craftsperson for the job.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/browse-built">
              <button className="px-6 py-2.5 bg-white text-neutral text-sm rounded-full font-medium hover:bg-white/90 transition-colors">
                Browse the catalog
              </button>
            </Link>
            <Link href="/#what-do-you-need">
              <button className="px-6 py-2.5 border border-white/40 text-white text-sm rounded-full hover:bg-white/10 transition-colors">
                Get it built
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
