import Link from "next/link";
import Image from "next/image";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { stores } from "@/lib/storefronts";

const startingPrice = Math.min(...stores.map((store) => Number.parseFloat(store.price.replace(/[^\d.]/g, ""))));

const builders = [
  {
    title: "Visual Theme Editor",
    description: "Drag-and-drop hero banners, lookbooks, and product grids.",
    detail: "Synced live",
  },
  {
    title: "Payments & Inventory",
    description: "Stripe, PayPal, taxes, and SKU stock levels wired in.",
    detail: "Auto-configured",
  },
  {
    title: "Custom Domain & CDN",
    description: "Zero-config SSL certificates and global edge caching.",
    detail: "14s deploy",
  },
];

const careItems = [
  {
    title: "Checkout Uptime",
    value: "99.99%",
    description: "Continuous synthetic cart & payment checks every 60s.",
    valueClass: "text-success",
  },
  {
    title: "Security & Patches",
    value: "Verified",
    description: "Automated dependency updates and daily encrypted backups.",
    valueClass: "text-primary",
  },
  {
    title: "Instant Rollbacks",
    value: "14s",
    description: "Every theme edit or catalog push is versioned for 1-click undo.",
    valueClass: "text-primary",
  },
];

const reviews = [
  {
    quote:
      "We bought the Kuro Apparel storefront on Monday and took our first live orders on Wednesday. Maintenance and SSL just work.",
    name: "Kenji Takahashi",
    role: "Founder, Kuro Studio",
    initial: "K",
    avatar: "bg-primary-container text-on-primary-container",
  },
  {
    quote:
      "Switching to Supacraft Care saved us from hiring a full-time developer. Every seasonal drop deploys in seconds with zero downtime.",
    name: "Maya Lindqvist",
    role: "Director, Sora Ceramics",
    initial: "M",
    avatar: "bg-secondary-container text-on-secondary-container",
  },
  {
    quote:
      "Having the visual builder, digital downloads, and 24/7 uptime monitoring under one roof cut our launch time in half.",
    name: "Daniel Mercer",
    role: "Head of Commerce, Vertex",
    initial: "D",
    avatar: "bg-tertiary-container text-on-tertiary-container",
  },
];

const brands = [
  "Kuro Studio",
  "Sora Ceramics",
  "Veloce Gear",
  "Nori Coffee",
  "Lumen Audio",
  "Atelier Nine",
];

function Icon({ children }: { children: string }) {
  return <span className="material-symbols-outlined" aria-hidden="true">{children}</span>;
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-surface text-on-surface font-body antialiased">
      <SiteHeader isLanding />

      <main id="top" className="flex-1">
        <section className="relative overflow-hidden border-b border-outline-variant">
          <div className="mx-auto max-w-7xl px-gutter-md pb-gutter-xl pt-gutter-lg md:px-page-margin">
            <div className="relative isolate overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest">
              {/* Reference hero artwork from test.html. */}
              <Image
                src="https://lh3.googleusercontent.com/aida/ALJJyrCgUoxbHkKWsZofY5AN-mOAnpSStkAV2sNN_OssaFYrkRLdSdHQe65MHp6rToCzRGWyT1zQeotLu8VqGpHgreIUDdZY82xvKsYZcpIq2Hzb-EnPj-PpuoigIj233cOnwvMnX1v-GIqjse7lJsuHjyAfe50ZL0roi-4hsNm00kJyxeB4mdd45ICWqfClKVQxdznJlHwLgrW5UXPjBK0sl_OetG9QUnHaeWJ7HDK1MHRBZBZZP8jNuDiUiKU"
                alt=""
                aria-hidden="true"
                fill
                fetchPriority="high"
                decoding="async"
                sizes="100vw"
                className="absolute inset-0 size-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#14121b]/55 via-[#14121b]/78 to-[#14121b]/95" aria-hidden="true" />
              <div className="relative z-10 flex min-h-[440px] flex-col items-center justify-center px-gutter-lg py-section text-center sm:min-h-[520px] md:px-section">
                <p className="mb-gutter-lg inline-flex items-center gap-gutter-sm rounded-full border border-white/15 bg-[#14121b]/55 px-gutter-md py-gutter-xs font-label text-label-sm text-on-surface-variant backdrop-blur-sm"><span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />Websites built for your next move</p>
                <h1 className="mb-gutter-md max-w-4xl font-headline text-display-lg-mobile text-balance text-on-surface md:text-display-lg">
                  Launch your next storefront with confidence.
                </h1>
                <p className="mb-gutter-xl max-w-2xl font-body text-body-lg leading-relaxed text-pretty text-on-surface-variant">
                  Browse ready-made storefronts or work with our team to create a website that fits your business.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
                  <Link href="/websites" className="inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded border border-primary-container bg-primary-container px-gutter-xl py-gutter-sm font-label text-label-lg font-semibold text-on-primary-container transition-colors hover:bg-inverse-primary">
                    Browse websites <Icon>arrow_forward</Icon>
                  </Link>
                  <Link href="/contact" className="inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded border border-white/20 bg-[#14121b]/50 px-gutter-lg py-gutter-sm font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container-high">
                    Build a custom website
                  </Link>
                </div>
                <p className="mt-gutter-lg font-label text-label-sm text-on-surface-variant">{stores.length} ready-made websites · Starting at ${startingPrice}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-outline-variant bg-surface-dim">
          <div className="mx-auto grid max-w-7xl grid-cols-2 items-center gap-gutter-lg px-page-margin py-gutter-xl text-center sm:grid-cols-3 md:grid-cols-6">
            {brands.map((brand) => <div key={brand} className="py-gutter-sm font-title text-title-md text-outline">{brand}</div>)}
          </div>
        </section>

        <section id="canvas-builder" className="scroll-mt-20 border-b border-outline-variant py-section-lg">
          <div className="mx-auto max-w-7xl px-page-margin">
            <div className="rounded-lg border border-outline-variant bg-surface-container-low p-gutter-xl md:p-section">
              <h2 className="mb-gutter-md max-w-4xl font-headline text-headline-lg-mobile text-balance text-on-surface md:text-headline-lg">Your whole storefront in one place</h2>
              <p className="max-w-3xl font-body text-body-lg text-on-surface-variant">
                Storefronts, product catalogs, checkout flows, and managed hosting on one canvas. Pick a template or build from scratch, and Supacraft handles builds, SSL, and updates.
              </p>
              <Link href="/register" className="mt-gutter-lg inline-flex items-center gap-gutter-xs font-label text-label-lg text-primary transition-colors hover:text-on-surface">Explore builder <Icon>arrow_forward</Icon></Link>
              <div className="mt-section grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
                {builders.map((feature) => (
                  <article key={feature.title} className="rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
                    <div className="mb-gutter-md flex items-center justify-between gap-gutter-sm">
                      <h3 className="font-title text-title-lg text-on-surface">{feature.title}</h3>
                      <Icon>{feature.title === "Visual Theme Editor" ? "palette" : feature.title === "Payments & Inventory" ? "receipt_long" : "public"}</Icon>
                    </div>
                    <p className="font-body text-body-md text-on-surface-variant">{feature.description}</p>
                    <p className="mt-gutter-lg font-mono text-mono-sm text-primary">{feature.detail}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="maintenance" className="scroll-mt-20 border-b border-outline-variant py-section-lg">
          <div className="mx-auto max-w-7xl px-page-margin">
            <div className="mb-section max-w-3xl">
              <h2 className="mb-gutter-md font-headline text-headline-lg-mobile text-balance text-on-surface md:text-headline-lg">24/7 maintenance, backups, and instant rollbacks</h2>
              <p className="font-body text-body-lg text-on-surface-variant">
                Track checkout health, security patches, and edge deployments from the moment you go live—with our engineering team watching your store around the clock.
              </p>
            </div>
            <div className="mb-section grid grid-cols-1 gap-gutter-lg rounded-md border border-outline-variant bg-surface-container-lowest p-gutter-xl md:grid-cols-3">
              {careItems.map((feature) => (
                <article key={feature.title} className="rounded border border-outline-variant bg-surface-container-low p-gutter-lg">
                  <div className="mb-gutter-sm flex items-center justify-between gap-gutter-sm">
                    <h3 className="font-title text-title-md text-on-surface">{feature.title}</h3>
                    <span className={`font-mono text-mono-sm ${feature.valueClass}`}>{feature.value}</span>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant">{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-outline-variant py-section-lg">
          <div className="mx-auto max-w-7xl px-page-margin">
            <div className="mx-auto mb-section max-w-2xl text-center">
              <h2 className="mb-gutter-sm font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">Trusted by growing brands</h2>
              <p className="font-body text-body-lg text-on-surface-variant">Supacraft powers independent shops and fast-scaling e-commerce teams worldwide.</p>
            </div>
            <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
              {reviews.map((review) => (
                <article key={review.name} className="flex h-full flex-col justify-between gap-gutter-lg rounded-md border border-outline-variant bg-surface-container-low p-gutter-lg">
                  <p className="font-body text-body-md text-on-surface-variant">“{review.quote}”</p>
                  <div className="flex items-center gap-gutter-sm border-t border-outline-variant pt-gutter-md">
                    <span className={`inline-flex size-8 items-center justify-center rounded-full font-label text-label-sm ${review.avatar}`} aria-hidden="true">{review.initial}</span>
                    <div>
                      <p className="font-title text-title-md text-on-surface">{review.name}</p>
                      <p className="font-label text-label-sm text-outline">{review.role}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

    </div>
  );
}
