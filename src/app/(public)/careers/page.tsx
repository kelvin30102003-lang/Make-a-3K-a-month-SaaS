import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { CareerOpenings } from "@/components/company-live-content";

export const metadata: Metadata = {
  title: "Careers | Supacraft",
  description: "Explore careers at Supacraft and learn how we work, what we value, and how to introduce yourself.",
};

const principles = [
  { number: "01", title: "Creative freedom", description: "Bring your perspective, explore ideas, and help shape solutions from the start." },
  { number: "02", title: "Continuous learning", description: "Stay curious, share what you learn, and make space to keep developing your craft." },
  { number: "03", title: "Ownership and responsibility", description: "Take ideas through to thoughtful outcomes and have a clear hand in the work." },
  { number: "04", title: "Real-world projects", description: "Work on digital products and experiences designed to solve practical needs." },
  { number: "05", title: "Room to grow", description: "Build new skills, take on meaningful challenges, and grow with the work." },
];

const process = ["Submit application", "Application review", "Interview", "Final decision"];

export default function CareersPage() {
  return (
    <div className="min-h-screen bg-surface font-body text-on-surface antialiased">
      <SiteHeader />
      <main>
        <section className="relative isolate overflow-hidden border-b border-outline-variant bg-surface-dim">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-36 size-[28rem] rounded-full border border-primary/10 md:right-[8%] md:top-[-18rem] md:size-[42rem]" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-6 -top-16 size-80 rounded-full border border-primary/10 md:right-[13%] md:top-[-13rem] md:size-[32rem]" />
          <div className="relative mx-auto max-w-7xl px-page-margin py-section-lg md:py-[120px]">
            <p className="mb-gutter-md font-label text-label-lg uppercase tracking-[0.16em] text-primary">Careers at Supacraft</p>
            <h1 className="max-w-4xl font-headline text-display-lg-mobile text-balance text-on-surface md:text-display-lg">Build the future with us.</h1>
            <p className="mt-gutter-lg max-w-2xl font-body text-body-lg leading-relaxed text-on-surface-variant">
              We create meaningful digital experiences, products, and technology. Bring your ideas, your craft, and your curiosity to work that helps businesses move forward.
            </p>
            <Link href="#opportunities" className="mt-gutter-xl inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded bg-primary-container px-gutter-lg font-label text-label-lg text-on-primary-container transition-colors hover:bg-inverse-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
              Explore opportunities <span aria-hidden="true">↓</span>
            </Link>
          </div>
        </section>

        <section aria-labelledby="culture-title" className="mx-auto max-w-7xl px-page-margin py-section-lg">
          <div className="mb-section max-w-2xl">
            <p className="mb-gutter-sm font-label text-label-sm uppercase tracking-[0.16em] text-primary">How we work</p>
            <h2 id="culture-title" className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">Good work starts with good principles.</h2>
            <p className="mt-gutter-md font-body text-body-lg text-on-surface-variant">We want people to do thoughtful work, keep growing, and see the impact of what they make.</p>
          </div>
          <div className="grid gap-x-gutter-xl sm:grid-cols-2 lg:grid-cols-3">
            {principles.map((principle) => (
              <article key={principle.number} className="group border-t border-outline-variant py-gutter-lg transition-colors hover:border-primary">
                <p className="mb-gutter-lg font-mono text-mono-sm text-primary">{principle.number}</p>
                <h3 className="font-title text-title-lg text-on-surface">{principle.title}</h3>
                <p className="mt-gutter-sm max-w-sm font-body text-body-md leading-relaxed text-on-surface-variant">{principle.description}</p>
              </article>
            ))}
          </div>
        </section>

        <CareerOpenings />

        <section aria-labelledby="process-title" className="mx-auto max-w-7xl px-page-margin py-section-lg">
          <div className="mb-section max-w-xl">
            <p className="mb-gutter-sm font-label text-label-sm uppercase tracking-[0.16em] text-primary">What to expect</p>
            <h2 id="process-title" className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">A clear, considered process.</h2>
          </div>
          <ol className="grid gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
            {process.map((step, index) => (
              <li key={step} className="rounded-md border border-outline-variant bg-surface-container-low p-gutter-lg">
                <p className="mb-section font-mono text-mono-sm text-primary">STEP 0{index + 1}</p>
                <h3 className="font-title text-title-lg">{step}</h3>
                <div aria-hidden="true" className="mt-gutter-lg h-px w-full bg-outline-variant" />
              </li>
            ))}
          </ol>
        </section>

        <section id="general-application" className="scroll-mt-20 border-t border-outline-variant bg-surface-dim">
          <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-page-margin py-section-lg md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="mb-gutter-sm font-label text-label-sm uppercase tracking-[0.16em] text-primary">General application</p>
              <h2 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">Don&apos;t see the right opportunity?</h2>
              <p className="mt-gutter-md font-body text-body-lg text-on-surface-variant">Introduce yourself, tell us what you&apos;re interested in, and share your portfolio. We&apos;ll be glad to learn about your work.</p>
            </div>
            <Link href="/contact" className="inline-flex min-h-12 shrink-0 items-center justify-center rounded bg-primary-container px-gutter-lg font-label text-label-lg text-on-primary-container transition-colors hover:bg-inverse-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Introduce yourself <span className="ml-gutter-sm" aria-hidden="true">↗</span></Link>
          </div>
        </section>
      </main>
      <SiteFooter isLanding={false} />
    </div>
  );
}
