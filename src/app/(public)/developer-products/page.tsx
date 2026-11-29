"use client";

import Link from "next/link";
import { useState } from "react";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";

const categories = ["Starter Kits", "Boilerplates", "UI Components", "Templates", "Developer Tools", "Integrations"] as const;
type ProductCategory = (typeof categories)[number];

const collections = [
  { title: "Next.js Starter Kits", category: "Starter Kits", note: "Framework foundations" },
  { title: "SaaS Boilerplates", category: "Boilerplates", note: "Product foundations" },
  { title: "E-commerce Foundations", category: "Integrations", note: "Commerce building blocks" },
  { title: "Admin Dashboard Components", category: "UI Components", note: "Interface building blocks" },
] as const;

const principles = [
  { number: "01", title: "Reusable code", description: "Product details can explain what is reusable and how each resource is structured." },
  { number: "02", title: "Documentation", description: "Documentation and setup information should be available to review before you choose a resource." },
  { number: "03", title: "Easy to adapt", description: "Check a resource's stack, requirements, and included features against your project." },
  { number: "04", title: "Save setup time", description: "Starter resources are intended to give developers a head start on common foundations." },
  { number: "05", title: "Update transparency", description: "Version and update information can be shown when the creator provides it." },
];

export default function DeveloperProductsPage() {
  const [category, setCategory] = useState<ProductCategory | null>(null);

  return (
    <div className="min-h-screen bg-surface font-body text-on-surface antialiased">
      <SiteHeader />
      <main id="top">
        <section className="overflow-hidden border-b border-outline-variant bg-surface-dim">
          <div className="mx-auto grid max-w-7xl items-center gap-section px-page-margin py-section-lg lg:grid-cols-[1fr_0.9fr] lg:py-section">
            <div>
              <p className="mb-gutter-md font-label text-label-sm uppercase tracking-[0.16em] text-primary">Supacraft / Developer Products</p>
              <h1 className="max-w-2xl font-headline text-display-lg-mobile text-balance md:text-display-lg">Build faster. Ship smarter.</h1>
              <p className="mt-gutter-lg max-w-xl font-body text-body-lg leading-relaxed text-on-surface-variant">Discover developer-ready resources designed to accelerate your workflow—from starter kits and boilerplates to reusable components and integrations.</p>
              <a href="#products" className="mt-gutter-xl inline-flex min-h-12 items-center justify-center rounded bg-primary-container px-gutter-lg font-label text-label-lg text-on-primary-container transition-colors hover:bg-inverse-primary">Explore developer products <span className="ml-gutter-sm" aria-hidden="true">↓</span></a>
              <p className="mt-gutter-lg font-label text-label-sm text-outline">A growing marketplace for the people who build the web.</p>
            </div>

            <div className="mx-auto w-full max-w-xl overflow-hidden rounded-md border border-outline-variant bg-[#101017] shadow-2xl">
              <div className="flex h-11 items-center justify-between border-b border-outline-variant px-gutter-md">
                <div className="flex items-center gap-gutter-sm"><i className="size-2.5 rounded-full bg-[#f28b82]"/><i className="size-2.5 rounded-full bg-[#fbbc04]"/><i className="size-2.5 rounded-full bg-[#81c995]"/><span className="ml-gutter-sm font-mono text-label-sm text-outline">project / starter.ts</span></div>
                <span className="font-mono text-label-sm text-outline">TS</span>
              </div>
              <div className="overflow-x-auto p-gutter-lg font-mono text-label-lg leading-[2] sm:p-gutter-xl" aria-label="Illustrative code editor preview">
                <p><span className="text-[#a78bfa]">const</span> <span className="text-[#93c5fd]">yourNextProject</span> <span className="text-on-surface-variant">=</span> <span className="text-[#fca5a5]">&#123;</span></p>
                <p className="pl-gutter-lg"><span className="text-[#86efac]">idea</span><span className="text-on-surface-variant">:</span> <span className="text-[#fcd34d]">&quot;something useful&quot;</span><span className="text-on-surface-variant">,</span></p>
                <p className="pl-gutter-lg"><span className="text-[#86efac]">foundation</span><span className="text-on-surface-variant">:</span> <span className="text-[#fcd34d]">&quot;ready to adapt&quot;</span><span className="text-on-surface-variant">,</span></p>
                <p className="pl-gutter-lg"><span className="text-[#86efac]">nextStep</span><span className="text-on-surface-variant">:</span> <span className="text-[#fcd34d]">&quot;ship it&quot;</span></p>
                <p><span className="text-[#fca5a5]">&#125;</span><span className="text-on-surface-variant">;</span></p>
                <p className="mt-gutter-md border-t border-outline-variant pt-gutter-md text-label-sm text-outline"><span className="text-[#86efac]">●</span> Illustrative preview / no product code shown</p>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="categories-title" className="border-b border-outline-variant">
          <div className="mx-auto max-w-7xl px-page-margin py-section">
            <div className="mb-gutter-lg flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-end">
              <div><p className="mb-gutter-xs font-label text-label-sm uppercase tracking-[0.16em] text-primary">Browse by type</p><h2 id="categories-title" className="font-headline text-headline-lg-mobile md:text-headline-lg">Product categories.</h2></div>
              <p className="font-label text-label-sm text-outline">Select a category to explore</p>
            </div>
            <div className="flex flex-wrap gap-gutter-sm">
              {categories.map((item) => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(category === item ? null : item)} className={`inline-flex min-h-11 items-center gap-gutter-sm rounded border px-gutter-md font-label text-label-lg transition-colors ${category === item ? "border-primary-container bg-primary-container text-on-primary-container" : "border-outline-variant bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"}`}><span aria-hidden="true" className="font-mono text-label-sm">{category === item ? "−" : "+"}</span>{item}</button>)}
            </div>
          </div>
        </section>

        <section id="products" className="scroll-mt-20 mx-auto max-w-7xl px-page-margin py-section-lg" aria-labelledby="products-title">
          <div className="mb-gutter-xl flex flex-col gap-gutter-sm sm:flex-row sm:items-end sm:justify-between">
            <div><p className="mb-gutter-xs font-label text-label-sm uppercase tracking-[0.16em] text-primary">Marketplace</p><h2 id="products-title" className="font-headline text-headline-lg-mobile md:text-headline-lg">Featured products.</h2></div>
            <p className="font-label text-label-sm text-outline">{category ? `Category / ${category}` : "All categories"}</p>
          </div>

          <div className="rounded-md border border-dashed border-outline-variant bg-surface-container-low px-gutter-lg py-section text-center md:px-section">
            <div aria-hidden="true" className="mx-auto mb-gutter-lg flex size-14 items-center justify-center rounded-md border border-outline-variant bg-surface-container font-mono text-title-lg text-primary">&#123; &#125;</div>
            <p className="mb-gutter-sm font-label text-label-sm uppercase tracking-[0.14em] text-primary">Catalog in progress</p>
            <h3 className="mx-auto max-w-2xl font-headline text-headline-lg-mobile text-balance md:text-headline-lg">No developer products are listed yet.</h3>
            <p className="mx-auto mt-gutter-sm max-w-xl font-body text-body-md leading-relaxed text-on-surface-variant">There are no active developer-resource listings right now. We&apos;ll show product previews, stack, difficulty, price, and details here when listings are available.</p>
            {category && <button type="button" onClick={() => setCategory(null)} className="mt-gutter-lg font-label text-label-lg text-primary hover:text-on-surface">Clear category filter</button>}
          </div>
        </section>

        <section className="border-y border-outline-variant bg-surface-dim">
          <div className="mx-auto max-w-7xl px-page-margin py-section-lg">
            <div className="mb-section flex flex-col gap-gutter-md sm:flex-row sm:items-end sm:justify-between">
              <div><p className="mb-gutter-xs font-label text-label-sm uppercase tracking-[0.16em] text-primary">Curated collections</p><h2 className="font-headline text-headline-lg-mobile md:text-headline-lg">Start with a direction.</h2></div>
              <p className="max-w-sm font-body text-body-md text-outline">Collection ideas for the marketplace. Product listings are not available yet.</p>
            </div>
            <div className="grid gap-gutter-md sm:grid-cols-2">
              {collections.map((collection, index) => <button type="button" key={collection.title} onClick={() => { setCategory(collection.category); document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }} className="group flex min-h-32 items-center justify-between gap-gutter-lg rounded-md border border-outline-variant bg-surface-container p-gutter-lg text-left transition-colors hover:border-primary/50 hover:bg-surface-container-high">
                <span><span className="mb-gutter-sm block font-mono text-mono-sm text-primary">COLLECTION / 0{index + 1}</span><span className="block font-title text-title-lg text-on-surface">{collection.title}</span><span className="mt-1 block font-label text-label-sm text-outline">{collection.note} · Coming soon</span></span>
                <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full border border-outline-variant font-label text-label-lg text-primary transition-transform group-hover:translate-x-1">↗</span>
              </button>)}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-page-margin py-section-lg">
          <div className="mb-section max-w-2xl"><p className="mb-gutter-xs font-label text-label-sm uppercase tracking-[0.16em] text-primary">Made for the way developers work</p><h2 className="font-headline text-headline-lg-mobile md:text-headline-lg">Useful details. Fewer unknowns.</h2><p className="mt-gutter-sm font-body text-body-lg text-on-surface-variant">A good resource should be easy to evaluate before it becomes part of your stack.</p></div>
          <div className="grid gap-x-gutter-xl sm:grid-cols-2 lg:grid-cols-3">
            {principles.map((principle) => <article key={principle.number} className="border-t border-outline-variant py-gutter-lg transition-colors hover:border-primary"><p className="mb-gutter-lg font-mono text-mono-sm text-primary">{principle.number}</p><h3 className="font-title text-title-lg">{principle.title}</h3><p className="mt-gutter-sm max-w-sm font-body text-body-md leading-relaxed text-on-surface-variant">{principle.description}</p></article>)}
          </div>
        </section>

        <section className="border-t border-outline-variant bg-surface-dim">
          <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-page-margin py-section-lg md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl"><p className="mb-gutter-xs font-label text-label-sm uppercase tracking-[0.16em] text-primary">For creators</p><h2 className="font-headline text-headline-lg-mobile md:text-headline-lg">Have an idea worth sharing?</h2><p className="mt-gutter-sm font-body text-body-lg text-on-surface-variant">Tell us about a developer resource you&apos;re building and start a conversation with our team.</p></div>
            <Link href="/contact?subject=Developer%20product%20creator" className="inline-flex min-h-12 shrink-0 items-center justify-center rounded bg-primary-container px-gutter-lg font-label text-label-lg text-on-primary-container transition-colors hover:bg-inverse-primary">Become a creator <span className="ml-gutter-sm" aria-hidden="true">↗</span></Link>
          </div>
        </section>
      </main>
      <SiteFooter isLanding={false} />
    </div>
  );
}
