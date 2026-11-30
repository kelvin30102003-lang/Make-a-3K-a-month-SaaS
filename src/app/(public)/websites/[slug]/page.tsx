import Link from "next/link";
import Image from "next/image";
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
  const categoryLabel = { apparel: "Fashion", home: "Home & living", digital: "Digital goods" }[store.category];

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body antialiased">
      <SiteHeader />
      <main id="top" className="mx-auto max-w-7xl px-page-margin py-section-lg">
        <nav aria-label="Breadcrumb" className="mb-gutter-xl flex flex-wrap items-center gap-gutter-sm font-label text-label-sm text-outline">
          <Link href="/websites" className="transition-colors hover:text-on-surface">Websites</Link><span aria-hidden="true">/</span><span>{categoryLabel}</span><span aria-hidden="true">/</span><span aria-current="page" className="text-on-surface-variant">{store.name}</span>
        </nav>
        <div className="grid gap-section-lg lg:grid-cols-2 lg:items-center">
          <div className="overflow-hidden rounded-md border border-outline-variant bg-surface-container-lowest">
            {/* Store preview assets are provided as ordinary remote or local image URLs. */}
            <Image src={store.image} alt={store.alt} width={1200} height={750} fetchPriority="high" decoding="async" sizes="(max-width: 1024px) 100vw, 50vw" className="aspect-[16/10] size-full object-cover" />
          </div>
          <div>
            <div className="mb-gutter-md flex flex-wrap items-center gap-gutter-sm"><span className="rounded-full border border-outline-variant bg-surface-container-low px-gutter-md py-gutter-xs font-label text-label-sm text-on-surface-variant">{categoryLabel}</span><span className="font-label text-label-sm text-primary">{store.niche}</span></div>
            <h1 className="font-headline text-display-lg-mobile text-balance text-on-surface md:text-display-lg">{store.name}</h1>
            <p className="mt-gutter-lg font-body text-body-lg leading-relaxed text-on-surface-variant">{store.preview}</p>
            <div className="mt-gutter-xl flex flex-wrap items-end justify-between gap-gutter-md border-y border-outline-variant py-gutter-lg"><div><p className="font-label text-label-sm text-outline">Listed price</p><p className="mt-1 font-title text-headline-md text-primary">{store.price}</p></div><p className="max-w-xs font-body text-label-lg leading-relaxed text-on-surface-variant">Ask us about adapting this storefront to your products and business.</p></div>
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
