"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { stores, type Store } from "@/lib/storefronts";

const categories = ["All Websites", "E-commerce", "Business", "Portfolio", "Landing Pages", "Personal Websites"] as const;
type Category = (typeof categories)[number];

const benefits = [
  { title: "A ready-made starting point", copy: "Start with an existing storefront design and product structure." },
  { title: "A visual preview", copy: "See the supplied website imagery and product details before you enquire." },
  { title: "Room to customize", copy: "Ask about adapting the layout and content to your business." },
  { title: "Launch support", copy: "Hosting, setup, and ongoing care options are available through our services." },
];

function ProductImage({ store, className = "" }: { store: Store; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={store.image} alt={store.alt} className={className} />
  );
}

export default function WebsitesPage() {
  const [category, setCategory] = useState<Category>("All Websites");
  const [preview, setPreview] = useState<Store | null>(null);
  const visibleStores = useMemo(
    () => category === "All Websites" || category === "E-commerce" ? stores : [],
    [category],
  );
  const featured = stores[0];

  return (
    <div className="min-h-screen bg-surface font-body text-on-surface antialiased">
      <SiteHeader />
      <main id="top">
        <section className="overflow-hidden border-b border-outline-variant bg-surface-dim">
          <div className="mx-auto grid max-w-7xl items-center gap-section px-page-margin py-section-lg lg:grid-cols-[1fr_1fr] lg:py-section">
            <div className="relative z-10">
              <p className="mb-gutter-md font-label text-label-sm uppercase tracking-[0.16em] text-primary">Supacraft / Website collection</p>
              <h1 className="max-w-2xl font-headline text-display-lg-mobile text-balance md:text-display-lg">Find the right website for your next big idea.</h1>
              <p className="mt-gutter-lg max-w-xl font-body text-body-lg leading-relaxed text-on-surface-variant">Explore ready-made storefronts with real product details and listed prices, or talk with us about a website made for your business.</p>
              <div className="mt-gutter-xl flex flex-wrap gap-gutter-sm">
                <a href="#collection" className="inline-flex min-h-12 items-center justify-center rounded bg-primary-container px-gutter-lg font-label text-label-lg text-on-primary-container transition-colors hover:bg-inverse-primary">Explore websites <span className="ml-gutter-sm" aria-hidden="true">↓</span></a>
                <Link href="/contact" className="inline-flex min-h-12 items-center justify-center rounded border border-outline-variant bg-surface-container-low px-gutter-lg font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container-high">Request custom website</Link>
              </div>
              <p className="mt-gutter-lg font-label text-label-sm text-outline">3 ready-made websites in the current collection</p>
            </div>

            <div className="relative mx-auto h-[350px] w-full max-w-[580px] sm:h-[440px]" aria-label="Website previews from the collection">
              <div className="absolute left-[8%] top-[12%] z-10 w-[65%] rotate-[-5deg] overflow-hidden rounded-md border border-outline-variant bg-surface-container p-2 shadow-2xl transition-transform duration-300 hover:rotate-[-2deg]">
                <div className="mb-2 flex items-center gap-1.5 px-1"><i className="size-1.5 rounded-full bg-outline/60"/><i className="size-1.5 rounded-full bg-outline/40"/><i className="size-1.5 rounded-full bg-outline/30"/><span className="ml-2 h-2 flex-1 rounded-full bg-surface-container-high"/></div>
                <div className="aspect-[16/10] overflow-hidden rounded-sm bg-surface-container-lowest"><ProductImage store={stores[0]} className="size-full object-cover" /></div>
                <p className="px-2 pb-1 pt-2 font-label text-label-sm">Kuro Apparel / Fashion</p>
              </div>
              <div className="absolute right-[3%] top-[8%] w-[43%] rotate-[6deg] overflow-hidden rounded-md border border-outline-variant bg-surface-container p-2 shadow-xl transition-transform duration-300 hover:rotate-[3deg]">
                <div className="mb-2 flex items-center gap-1.5 px-1"><i className="size-1.5 rounded-full bg-outline/60"/><i className="size-1.5 rounded-full bg-outline/40"/><span className="ml-2 h-2 flex-1 rounded-full bg-surface-container-high"/></div>
                <div className="aspect-[4/5] overflow-hidden rounded-sm bg-surface-container-lowest"><ProductImage store={stores[1]} className="size-full object-cover" /></div>
                <p className="px-2 pb-1 pt-2 font-label text-label-sm">Sora Living / Home</p>
              </div>
              <div className="absolute bottom-[2%] left-[20%] z-20 w-[53%] rotate-[2deg] overflow-hidden rounded-md border border-outline-variant bg-surface-container p-2 shadow-2xl transition-transform duration-300 hover:rotate-0">
                <div className="mb-2 flex items-center gap-1.5 px-1"><i className="size-1.5 rounded-full bg-outline/60"/><i className="size-1.5 rounded-full bg-outline/40"/><span className="ml-2 h-2 flex-1 rounded-full bg-surface-container-high"/></div>
                <div className="aspect-[16/10] overflow-hidden rounded-sm bg-surface-container-lowest"><ProductImage store={stores[2]} className="size-full object-cover" /></div>
                <p className="px-2 pb-1 pt-2 font-label text-label-sm">Vertex Digital / Software</p>
              </div>
              <span className="absolute bottom-[9%] right-[5%] rounded-full border border-outline-variant bg-surface-container px-gutter-md py-gutter-xs font-label text-label-sm text-on-surface-variant">Preview the collection</span>
            </div>
          </div>
        </section>

        <section id="collection" className="scroll-mt-20 mx-auto max-w-7xl px-page-margin py-section-lg" aria-labelledby="collection-title">
          <div className="mb-gutter-xl flex flex-col gap-gutter-lg lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-gutter-sm font-label text-label-sm uppercase tracking-[0.16em] text-primary">Browse the collection</p>
              <h2 id="collection-title" className="font-headline text-headline-lg-mobile md:text-headline-lg">Websites with a head start.</h2>
              <p className="mt-gutter-xs font-body text-body-md text-on-surface-variant">Browse current products by category.</p>
            </div>
            <div role="group" aria-label="Filter websites by category" className="flex flex-wrap gap-gutter-xs">
              {categories.map((item) => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} className={`min-h-10 rounded-full border px-gutter-md py-gutter-xs font-label text-label-sm transition-colors ${category === item ? "border-primary-container bg-primary-container text-on-primary-container" : "border-outline-variant bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"}`}>{item}</button>)}
            </div>
          </div>

          {visibleStores.length > 0 ? <div className="grid items-stretch gap-gutter-lg md:grid-cols-2 xl:grid-cols-3">
            {visibleStores.map((store) => <article key={store.slug} className="group flex h-full flex-col overflow-hidden rounded-md border border-outline-variant bg-surface-container transition-colors hover:border-primary/60">
              <button type="button" onClick={() => setPreview(store)} aria-label={`Preview ${store.name}`} className="relative block aspect-[16/11] overflow-hidden bg-surface-container-lowest text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-primary">
                <ProductImage store={store} className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.035]" />
                <span className="absolute bottom-gutter-md right-gutter-md rounded-full border border-white/15 bg-[#14121b]/80 px-gutter-md py-gutter-xs font-label text-label-sm text-white backdrop-blur">Preview</span>
              </button>
              <div className="flex flex-1 flex-col p-gutter-lg">
                <div className="mb-gutter-sm flex items-start justify-between gap-gutter-md">
                  <div><h3 className="font-title text-title-lg">{store.name}</h3><p className="mt-1 font-label text-label-sm text-outline">{store.niche}</p></div>
                  <span className="shrink-0 font-title text-title-md text-primary">{store.price}</span>
                </div>
                <div className="mb-gutter-md"><span className="inline-flex rounded-full border border-outline-variant px-gutter-sm py-1 font-label text-label-sm text-on-surface-variant">E-commerce</span></div>
                <p className="mb-gutter-lg flex-1 font-body text-body-md leading-relaxed text-on-surface-variant">{store.description}</p>
                <p className="mb-gutter-md border-t border-outline-variant pt-gutter-sm font-label text-label-sm text-outline">Technology details available on request</p>
                <div className="flex items-center gap-gutter-md border-t border-outline-variant pt-gutter-md">
                  <button type="button" onClick={() => setPreview(store)} className="inline-flex min-h-11 flex-1 items-center justify-center rounded bg-primary-container px-gutter-md font-label text-label-lg text-on-primary-container transition-colors hover:bg-inverse-primary">Live Preview</button>
                  <Link href={`/websites/${store.slug}`} className="inline-flex min-h-11 items-center justify-center rounded border border-outline-variant px-gutter-md font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container-high">View details <span className="ml-1" aria-hidden="true">↗</span></Link>
                </div>
              </div>
            </article>)}
          </div> : <div className="rounded-md border border-dashed border-outline-variant bg-surface-container-low px-gutter-lg py-section text-center">
            <p className="font-title text-title-lg">More categories are on the way.</p>
            <p className="mt-gutter-xs font-body text-body-md text-on-surface-variant">There are no {category.toLowerCase()} in the current collection.</p>
            <button type="button" onClick={() => setCategory("All Websites")} className="mt-gutter-lg font-label text-label-lg text-primary hover:text-on-surface">See all websites</button>
          </div>}
        </section>

        <section className="border-y border-outline-variant bg-surface-dim">
          <div className="mx-auto grid max-w-7xl gap-section px-page-margin py-section-lg lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div className="overflow-hidden rounded-md border border-outline-variant bg-surface-container p-2 shadow-xl">
              <div className="mb-2 flex items-center gap-1.5 px-2"><i className="size-2 rounded-full bg-outline/60"/><i className="size-2 rounded-full bg-outline/40"/><i className="size-2 rounded-full bg-outline/30"/><div className="ml-2 h-3 flex-1 rounded-full bg-surface-container-high"/></div>
              <div className="aspect-[16/10] overflow-hidden rounded-sm bg-surface-container-lowest"><ProductImage store={featured} className="size-full object-cover" /></div>
            </div>
            <div>
              <p className="mb-gutter-sm font-label text-label-sm uppercase tracking-[0.16em] text-primary">Featured website</p>
              <div className="flex flex-wrap items-baseline justify-between gap-gutter-md"><h2 className="font-headline text-headline-lg-mobile md:text-headline-lg">{featured.name}</h2><span className="font-title text-title-lg text-primary">{featured.price}</span></div>
              <p className="mt-gutter-xs font-label text-label-sm text-outline">{featured.niche} / Ready-made storefront</p>
              <p className="mt-gutter-lg max-w-xl font-body text-body-lg leading-relaxed text-on-surface-variant">{featured.preview}</p>
              <ul className="mt-gutter-lg space-y-gutter-sm border-t border-outline-variant pt-gutter-lg">
                {["Editorial lookbook grid", "Size-guide drawer and variant swatches", "Express Apple Pay checkout"].map((feature) => <li key={feature} className="flex gap-gutter-sm font-body text-body-md text-on-surface-variant"><span aria-hidden="true" className="text-primary">✳</span>{feature}</li>)}
              </ul>
              <div className="mt-gutter-xl flex flex-wrap gap-gutter-sm">
                <button type="button" onClick={() => setPreview(featured)} className="inline-flex min-h-12 items-center justify-center rounded bg-primary-container px-gutter-lg font-label text-label-lg text-on-primary-container transition-colors hover:bg-inverse-primary">Preview website</button>
                <Link href={`/websites/${featured.slug}`} className="inline-flex min-h-12 items-center justify-center rounded border border-outline-variant px-gutter-lg font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container-high">View details</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-page-margin py-section-lg">
          <div className="mb-section max-w-xl"><p className="mb-gutter-sm font-label text-label-sm uppercase tracking-[0.16em] text-primary">A thoughtful starting point</p><h2 className="font-headline text-headline-lg-mobile md:text-headline-lg">A simpler way to get moving.</h2></div>
          <div className="grid gap-x-gutter-xl sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit, index) => <article key={benefit.title} className="border-t border-outline-variant py-gutter-lg"><span className="mb-gutter-lg block font-mono text-mono-sm text-primary">0{index + 1}</span><h3 className="font-title text-title-lg">{benefit.title}</h3><p className="mt-gutter-sm font-body text-body-md leading-relaxed text-on-surface-variant">{benefit.copy}</p></article>)}
          </div>
        </section>

        <section className="border-t border-outline-variant bg-surface-dim">
          <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-page-margin py-section-lg md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl"><p className="mb-gutter-sm font-label text-label-sm uppercase tracking-[0.16em] text-primary">Custom websites</p><h2 className="font-headline text-headline-lg-mobile md:text-headline-lg">Need something built specifically for you?</h2><p className="mt-gutter-sm font-body text-body-lg text-on-surface-variant">Tell us what you have in mind and start a conversation with our team.</p></div>
            <Link href="/contact" className="inline-flex min-h-12 shrink-0 items-center justify-center rounded bg-primary-container px-gutter-lg font-label text-label-lg text-on-primary-container transition-colors hover:bg-inverse-primary">Contact us <span className="ml-gutter-sm" aria-hidden="true">↗</span></Link>
          </div>
        </section>
      </main>
      <SiteFooter isLanding={false} />

      {preview && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0b0a10]/90 p-gutter-md backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPreview(null); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="preview-title" className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-md border border-outline-variant bg-surface-container shadow-2xl">
          <div className="flex items-center justify-between gap-gutter-md border-b border-outline-variant px-gutter-lg py-gutter-md"><div><p className="font-label text-label-sm uppercase tracking-[0.14em] text-primary">Visual preview</p><h2 id="preview-title" className="font-title text-title-lg">{preview.name}</h2></div><button type="button" autoFocus onClick={() => setPreview(null)} aria-label="Close website preview" className="inline-flex size-10 items-center justify-center rounded border border-outline-variant text-on-surface-variant hover:bg-surface-container-high">×</button></div>
          <div className="bg-surface-container-lowest"><ProductImage store={preview} className="max-h-[65vh] w-full object-contain" /></div>
          <div className="flex flex-col justify-between gap-gutter-md p-gutter-lg sm:flex-row sm:items-center"><p className="max-w-xl font-body text-body-md text-on-surface-variant">{preview.preview}</p><Link href={`/websites/${preview.slug}`} onClick={() => setPreview(null)} className="inline-flex min-h-11 shrink-0 items-center justify-center rounded bg-primary-container px-gutter-lg font-label text-label-lg text-on-primary-container hover:bg-inverse-primary">View details · {preview.price}</Link></div>
        </section>
      </div>}
    </div>
  );
}
