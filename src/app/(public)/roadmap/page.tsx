import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import MissionTree from "./mission-tree";

export const metadata: Metadata = {
  title: "Roadmap | Supacraft",
  description:
    "Explore Supacraft’s planned evolution from digital products to a global cloud platform.",
};

export default function RoadmapPage() {
  return (
    <div className="min-h-screen bg-surface text-on-surface font-body antialiased">
      <SiteHeader />
      <main>
        <section className="border-b border-outline-variant px-page-margin pb-section pt-section-lg sm:pb-section-lg sm:pt-[112px]">
          <div className="mx-auto max-w-7xl">
            <p className="mb-gutter-md font-label text-label-sm uppercase tracking-[0.16em] text-primary">
              Supacraft · Company roadmap
            </p>
            <h1 className="max-w-4xl font-headline text-headline-lg-mobile text-balance text-on-surface md:text-display-lg">
              A long view of what we’re building.
            </h1>
            <p className="mt-gutter-lg max-w-3xl font-body text-body-lg text-on-surface-variant">
              Digital Products <span aria-hidden="true">→</span> Website Builder <span aria-hidden="true">→</span> Cloud Deployment <span aria-hidden="true">→</span> Private Infrastructure <span aria-hidden="true">→</span> Developer Cloud Platform <span aria-hidden="true">→</span> Global Data Center Network
            </p>
            <p className="mt-gutter-md max-w-2xl font-body text-body-md text-outline">
              This roadmap communicates our current foundation and planned vision. Future milestones are not represented as completed work.
            </p>
          </div>
        </section>

        <section aria-label="Interactive Supacraft mission tree" className="overflow-hidden px-page-margin py-section-lg sm:py-[112px]">
          <div className="mx-auto max-w-7xl">
            <div className="mb-section flex flex-col gap-gutter-sm sm:mb-section-lg sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">Mission tree</h2>
                <p className="mt-gutter-xs font-body text-body-md text-on-surface-variant">Six phases, with milestones branching out from the center path.</p>
              </div>
              <p className="font-label text-label-sm text-outline">Select a phase to expand. Select a milestone for details.</p>
            </div>
            <MissionTree />
          </div>
        </section>
      </main>
      <SiteFooter isLanding={false} />
    </div>
  );
}
