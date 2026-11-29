import Link from "next/link";
import { notFound } from "next/navigation";

import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { stores } from "@/lib/storefronts";

export function generateStaticParams() {
  return stores.map((store) => ({ slug: store.slug }));
}

export default async function StorefrontDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = stores.find((item) => item.slug === slug);
  if (!store) notFound();

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body antialiased">
      <SiteHeader />
      <main id="top" className="mx-auto max-w-7xl px-page-margin py-section-lg">
        <Link href="/websites" className="mb-gutter-xl inline-flex items-center font-label text-label-lg text-on-surface-variant transition-colors hover:text-on-surface">&larr; All storefronts</Link>
        <div className="grid gap-section-lg lg:grid-cols-2 lg:items-center">
          <div className="overflow-hidden rounded-md border border-outline-variant bg-surface-container-lowest">
            {/* Store preview assets are provided as ordinary remote or local image URLs. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={store.image} alt={store.alt} className="aspect-[16/10] size-full object-cover" />
          </div>
          <div>
            <p className="mb-gutter-md font-label text-label-lg text-primary">{store.niche}</p>
            <h1 className="font-headline text-display-lg-mobile text-balance text-on-surface md:text-display-lg">{store.name}</h1>
            <p className="mt-gutter-lg font-body text-body-lg leading-relaxed text-on-surface-variant">{store.preview}</p>
            <p className="mt-gutter-xl font-title text-headline-md text-primary">{store.price}<span className="ml-gutter-xs font-body text-body-md text-on-surface-variant">one-time</span></p>
            <div className="mt-gutter-xl flex flex-wrap gap-gutter-sm">
              <Link href={`/contact?store=${store.slug}`} className="inline-flex min-h-12 items-center justify-center rounded bg-primary-container px-gutter-lg font-label text-label-lg text-on-primary-container transition-colors hover:bg-inverse-primary">Ask about this store</Link>
              <Link href="/contact" className="inline-flex min-h-12 items-center justify-center rounded border border-outline-variant bg-surface-container-low px-gutter-lg font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container-high">Talk to our team</Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter isLanding={false} />
    </div>
  );
}
