import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";

export const metadata: Metadata = {
  title: "Our Team | Supacraft",
  description: "Meet Supacraft, a founder-led digital technology company building useful products for businesses.",
};

const values = [
  { number: "01", title: "Build with purpose", description: "Start with a real need and make the result useful, clear, and considered." },
  { number: "02", title: "Keep improving", description: "Treat every release as a chance to learn, refine, and make the work better." },
  { number: "03", title: "Think creatively", description: "Stay open to new approaches and make room for ideas that challenge the obvious." },
  { number: "04", title: "Put customers first", description: "Listen closely and make decisions around the people who rely on what we build." },
  { number: "05", title: "Choose quality", description: "Focus on durable, well-made products instead of adding more for its own sake." },
];

const journey = [
  { year: "Today", status: "Current foundation", title: "Digital products for business", copy: "Building the foundations: ready-made websites, e-commerce solutions, and tools to manage customer projects." },
  { year: "Next", status: "Planned vision", title: "A visual builder ecosystem", copy: "The roadmap explores a flexible website builder, reusable templates, and a component library." },
  { year: "Further ahead", status: "Long-term vision", title: "Technology that grows with you", copy: "Future plans extend toward deployment tools, developer products, and infrastructure for growing businesses." },
];

export default function TeamPage() {
  return (
    <div className="min-h-screen bg-surface font-body text-on-surface antialiased">
      <SiteHeader />
      <main>
        <section className="relative isolate overflow-hidden border-b border-outline-variant bg-surface-dim">
          <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-40 size-[34rem] rounded-full border border-primary/10 md:right-[5%] md:top-[-24rem] md:size-[52rem]" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-20 size-[26rem] rounded-full border border-primary/10 md:right-[11%] md:top-[-17rem] md:size-[38rem]" />
          <div className="relative mx-auto max-w-7xl px-page-margin py-section-lg md:py-[128px]">
            <p className="mb-gutter-md font-label text-label-lg uppercase tracking-[0.16em] text-primary">The people behind Supacraft</p>
            <h1 className="max-w-4xl font-headline text-display-lg-mobile text-balance md:text-display-lg">Small team. Big ambitions.</h1>
            <p className="mt-gutter-lg max-w-2xl font-body text-body-lg leading-relaxed text-on-surface-variant">We&apos;re building useful digital products and helping businesses grow through technology—one thoughtful step at a time.</p>
            <a href="#our-story" className="mt-gutter-xl inline-flex items-center gap-gutter-sm font-label text-label-lg text-primary transition-colors hover:text-on-surface">Get to know us <span aria-hidden="true">↓</span></a>
          </div>
        </section>

        <section id="our-story" className="mx-auto grid max-w-7xl gap-section px-page-margin py-section-lg md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-start">
          <div className="md:sticky md:top-28">
            <p className="mb-gutter-sm font-label text-label-sm uppercase tracking-[0.16em] text-primary">Our story</p>
            <h2 className="max-w-md font-headline text-headline-lg-mobile text-balance md:text-headline-lg">Technology should make moving forward feel simpler.</h2>
          </div>
          <div className="max-w-2xl space-y-gutter-lg font-body text-body-lg leading-relaxed text-on-surface-variant">
            <p>Supacraft is a founder-led digital technology company with a practical starting point: help businesses get online with websites and commerce tools that are easier to launch and manage.</p>
            <p>That starting point shapes what comes next. We want to bring more of the work of building and growing online into one considered experience—from a first storefront to the tools and technology that can support a business as it grows.</p>
            <p>We&apos;re early in that journey. We&apos;re building the foundation carefully, listening to what businesses need, and treating the bigger vision as a direction to work toward.</p>
          </div>
        </section>

        <section aria-labelledby="founder-title" className="border-y border-outline-variant bg-surface-dim">
          <div className="mx-auto max-w-7xl px-page-margin py-section">
            <div className="mb-section flex flex-col gap-gutter-md md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="mb-gutter-sm font-label text-label-sm uppercase tracking-[0.16em] text-primary">Founder-led</p>
                <h2 id="founder-title" className="font-headline text-headline-lg-mobile md:text-headline-lg">Meet the people behind Supacraft.</h2>
              </div>
              <p className="max-w-md font-body text-body-md leading-relaxed text-on-surface-variant">We&apos;re currently a founder-led company, building the foundations for the team we hope to grow.</p>
            </div>
            <div className="grid items-start gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
              <article className="group max-w-xs overflow-hidden rounded-md border border-outline-variant bg-surface-container transition-colors hover:border-primary/50">
                <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-[#24202e]">
                  <div aria-hidden="true" className="absolute -left-8 top-3 size-40 rounded-full border border-primary/15 transition-transform duration-500 group-hover:scale-110" />
                  <div aria-hidden="true" className="absolute -right-8 top-8 size-44 rounded-full border border-primary/15 transition-transform duration-500 group-hover:scale-110" />
                  <div aria-hidden="true" className="absolute bottom-0 left-1/2 h-[62%] w-[70%] -translate-x-1/2 rounded-t-[48%] border border-primary/20 bg-gradient-to-b from-primary/15 to-transparent" />
                  <div aria-hidden="true" className="absolute bottom-[38%] left-1/2 size-16 -translate-x-1/2 rounded-full border border-primary/25 bg-primary/10" />
                  <span className="absolute bottom-gutter-md left-gutter-md rounded-full border border-white/10 bg-[#14121b]/60 px-gutter-sm py-1 font-label text-label-sm text-white/80 backdrop-blur">Portrait placeholder</span>
                </div>
                <div className="p-gutter-md">
                  <h3 className="font-title text-title-lg">Supacraft&apos;s founder</h3>
                  <p className="mt-1 font-label text-label-sm text-primary">Founder</p>
                  <p className="mt-gutter-md font-body text-body-md leading-relaxed text-on-surface-variant">Leading the work to make useful technology and digital products more approachable for businesses.</p>
                  <p className="mt-gutter-md border-t border-outline-variant pt-gutter-sm font-label text-label-sm text-outline">Name, personal introduction, and social links to be added.</p>
                </div>
              </article>

              <article className="group flex max-w-xs flex-col overflow-hidden rounded-md border border-outline-variant bg-surface-container transition-colors hover:border-primary/50">
                <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-[#1d202a]">
                  <div aria-hidden="true" className="absolute inset-0 opacity-40" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(201,190,255,.28) 1px, transparent 0)", backgroundSize: "22px 22px" }} />
                  <div aria-hidden="true" className="relative flex size-20 items-center justify-center rounded-full border border-dashed border-primary/40 text-primary/80 transition-transform duration-500 group-hover:rotate-90">
                    <span className="font-body text-4xl font-light">+</span>
                  </div>
                  <span className="absolute bottom-gutter-md left-gutter-md rounded-full border border-white/10 bg-[#14121b]/60 px-gutter-sm py-1 font-label text-label-sm text-white/80 backdrop-blur">An open seat</span>
                </div>
                <div className="flex flex-1 flex-col items-start p-gutter-md">
                  <h3 className="font-title text-title-lg">Could be you.</h3>
                  <p className="mt-1 font-label text-label-sm text-primary">Future collaborator</p>
                  <p className="mt-gutter-md flex-1 font-body text-body-md leading-relaxed text-on-surface-variant">We&apos;re always glad to meet thoughtful developers, designers, and creative people who care about building useful things.</p>
                  <Link href="/careers" className="mt-gutter-lg inline-flex min-h-10 items-center gap-gutter-sm font-label text-label-lg text-primary transition-colors hover:text-on-surface">Explore careers <span aria-hidden="true">↗</span></Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-section px-page-margin py-section-lg md:grid-cols-2">
          <div>
            <p className="mb-gutter-sm font-label text-label-sm uppercase tracking-[0.16em] text-primary">Our mission</p>
            <h2 className="max-w-xl font-headline text-headline-lg-mobile text-balance md:text-headline-lg">Make powerful technology more approachable.</h2>
          </div>
          <div className="space-y-gutter-md font-body text-body-lg leading-relaxed text-on-surface-variant">
            <p>Our mission is to help businesses create, launch, and grow online with useful digital products and technology they can understand and rely on.</p>
            <p>Long term, we envision a connected platform that supports more of the journey—from the first website to the infrastructure behind a growing digital business. That vision is a plan for the future, built on work we still have to do.</p>
            <Link href="/roadmap" className="inline-flex items-center gap-gutter-sm font-label text-label-lg text-primary transition-colors hover:text-on-surface">Explore the roadmap <span aria-hidden="true">↗</span></Link>
          </div>
        </section>

        <section className="border-y border-outline-variant bg-surface-dim">
          <div className="mx-auto max-w-7xl px-page-margin py-section-lg">
            <div className="mb-section max-w-xl">
              <p className="mb-gutter-sm font-label text-label-sm uppercase tracking-[0.16em] text-primary">What guides us</p>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg">Our values.</h2>
            </div>
            <ol className="grid gap-x-gutter-xl sm:grid-cols-2 lg:grid-cols-3">
              {values.map((value) => <li key={value.number} className="border-t border-outline-variant py-gutter-lg transition-colors hover:border-primary">
                <p className="mb-gutter-lg font-mono text-mono-sm text-primary">{value.number}</p>
                <h3 className="font-title text-title-lg">{value.title}</h3>
                <p className="mt-gutter-sm max-w-sm font-body text-body-md leading-relaxed text-on-surface-variant">{value.description}</p>
              </li>)}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-page-margin py-section-lg">
          <div className="mb-section flex flex-col gap-gutter-md sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="mb-gutter-sm font-label text-label-sm uppercase tracking-[0.16em] text-primary">Our journey</p>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg">A long view, built step by step.</h2>
            </div>
            <p className="max-w-sm font-body text-body-md text-outline">Future milestones are plans, not completed work.</p>
          </div>
          <ol className="grid gap-gutter-lg lg:grid-cols-3">
            {journey.map((milestone, index) => <li key={milestone.title} className="relative border-t border-outline-variant pt-gutter-lg">
              <div className="mb-gutter-lg flex items-center justify-between gap-gutter-md">
                <span className="font-mono text-mono-sm text-primary">0{index + 1} / {milestone.year}</span>
                <span className="rounded-full border border-outline-variant px-gutter-sm py-1 font-label text-label-sm text-outline">{milestone.status}</span>
              </div>
              <h3 className="font-title text-title-lg">{milestone.title}</h3>
              <p className="mt-gutter-sm max-w-md font-body text-body-md leading-relaxed text-on-surface-variant">{milestone.copy}</p>
            </li>)}
          </ol>
        </section>

        <section className="border-t border-outline-variant bg-surface-dim">
          <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-page-margin py-section-lg md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="mb-gutter-sm font-label text-label-sm uppercase tracking-[0.16em] text-primary">Come build with us</p>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg">Want to build something meaningful?</h2>
              <p className="mt-gutter-sm font-body text-body-lg text-on-surface-variant">We&apos;re always interested in meeting thoughtful people who care about the work.</p>
            </div>
            <Link href="/careers" className="inline-flex min-h-12 shrink-0 items-center justify-center rounded bg-primary-container px-gutter-lg font-label text-label-lg text-on-primary-container transition-colors hover:bg-inverse-primary">Explore careers <span className="ml-gutter-sm" aria-hidden="true">↗</span></Link>
          </div>
        </section>
      </main>
      <SiteFooter isLanding={false} />
    </div>
  );
}
