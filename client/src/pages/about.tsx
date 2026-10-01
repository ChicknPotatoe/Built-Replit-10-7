import { UnifiedHeader } from "@/components/unified-header";
import { Link } from "wouter";
import { ArrowRight, MapPin, MessageCircle, Trees } from "lucide-react";

const workshopPhoto = "/attached_assets/iStock-1479649126_1753193061035.jpg";

const values = [
  {
    number: "01",
    title: "Local first.",
    body: "The best furniture relationships start nearby. Find makers who understand your home, your community, and the way you live.",
  },
  {
    number: "02",
    title: "Craft over commodity.",
    body: "A handmade piece carries the marks of the person who made it. We make that skill easier to discover and appreciate.",
  },
  {
    number: "03",
    title: "A clear view of the work.",
    body: "Real portfolios, specialties, and maker profiles make it easier to find the right person before you reach out.",
  },
  {
    number: "04",
    title: "Conversation, not checkout.",
    body: "Every project is different. We help you meet the maker; the design, timing, and terms are worked out directly together.",
  },
];

export default function About() {
  return (
    <div className="min-h-screen bg-[#faf8f3] text-neutral">
      <UnifiedHeader />

      <main>
        <section className="relative overflow-hidden px-5 pb-14 pt-16 sm:px-8 sm:pb-20 sm:pt-24">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#e9dfcc]/55 blur-3xl" />
          <div className="relative mx-auto grid max-w-6xl items-end gap-10 lg:grid-cols-[1fr_.82fr] lg:gap-16">
            <div className="max-w-2xl">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#8b765d]">A better way to find your maker</p>
              <h1 className="mb-6 font-display text-4xl leading-[1.08] text-neutral sm:text-6xl">
                Built in your city, <span className="text-primary">by someone who cares, for you.</span>
              </h1>
              <p className="max-w-xl text-base leading-7 text-[#66645e] sm:text-lg sm:leading-8">
                Built In By For brings local furniture makers into view. Explore the pieces they make, learn how they work, and start a conversation about something made for your home.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/builders" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-primary/90">
                  Meet local makers <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/browse-built" className="inline-flex min-h-12 items-center rounded-full border border-[#d6cbb8] bg-white/60 px-6 text-sm font-semibold text-neutral transition-colors hover:bg-white">
                  Explore their work
                </Link>
              </div>
            </div>

            <figure className="relative min-h-[300px] overflow-hidden rounded-[1.75rem] bg-[#d5c1a1] shadow-[0_24px_60px_-34px_rgba(55,42,25,.5)] sm:min-h-[390px]">
              <img src={workshopPhoto} alt="A furniture maker assembling a wooden chair in a working studio" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#211d18]/65 via-transparent to-transparent" />
              <figcaption className="absolute bottom-0 left-0 right-0 p-6 text-white sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">Made by hand. Made to stay.</p>
                <p className="mt-2 font-display text-2xl sm:text-3xl">The person behind the piece matters.</p>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="border-y border-[#e8e1d5] bg-[#f1ede4] px-5 py-12 sm:px-8 sm:py-16">
          <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[.72fr_1fr] md:gap-20">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#8b765d]">Where we are now</p>
              <h2 className="font-display text-3xl leading-tight sm:text-4xl">A discovery platform, by design.</h2>
            </div>
            <div className="space-y-5 text-base leading-7 text-[#66645e] sm:text-lg sm:leading-8">
              <p>Start with the maker, not a warehouse listing. Browse a builder’s portfolio, see what they specialize in, and find someone whose work feels right for your project.</p>
              <p>Built In By For helps you make that first connection. Project conversations, pricing, timelines, and agreements happen directly between you and the craftsperson.</p>
              <div className="flex flex-wrap gap-x-8 gap-y-3 pt-2 text-sm font-semibold text-neutral">
                <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> People in your area</span>
                <span className="inline-flex items-center gap-2"><Trees className="h-4 w-4 text-primary" /> Work made with care</span>
                <span className="inline-flex items-center gap-2"><MessageCircle className="h-4 w-4 text-primary" /> Direct conversation</span>
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 py-14 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 max-w-xl sm:mb-12">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#8b765d]">What we stand for</p>
              <h2 className="font-display text-3xl sm:text-4xl">Good furniture starts with good people.</h2>
            </div>
            <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {values.map((value) => (
                <article key={value.number} className="border-t border-[#d9cfbe] pt-5">
                  <p className="mb-5 font-mono text-xs tracking-widest text-[#9b8666]">{value.number}</p>
                  <h3 className="mb-3 font-display text-xl">{value.title}</h3>
                  <p className="text-[15px] leading-7 text-[#6e6a62]">{value.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#343b35] px-5 py-14 text-white sm:px-8 sm:py-20">
          <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#d8c29c]">Make something yours</p>
              <h2 className="font-display text-3xl leading-tight sm:text-5xl">There’s a maker nearby with the right hands for it.</h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-white/70">Browse local builders, see what they’ve made, and take the first step toward your next well-loved piece.</p>
            </div>
            <Link href="/builders" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#efe5d3] px-6 text-sm font-semibold text-[#343b35] transition-colors hover:bg-white">
              Find a builder <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}