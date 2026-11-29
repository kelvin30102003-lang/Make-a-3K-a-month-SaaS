import Link from "next/link";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";

export default function CompanyPage({ title, eyebrow, description }: { title: string; eyebrow: string; description: string }) {
  return <div className="min-h-screen bg-surface font-body text-on-surface antialiased">
    <SiteHeader />
    <main className="min-h-[55vh] border-b border-outline-variant bg-surface-dim">
      <section className="mx-auto max-w-7xl px-page-margin py-section-lg md:py-section">
        <p className="mb-gutter-md font-label text-label-lg text-primary">{eyebrow}</p>
        <h1 className="max-w-3xl font-headline text-display-lg-mobile text-balance md:text-display-lg">{title}</h1>
        <p className="mt-gutter-lg max-w-2xl font-body text-body-lg text-on-surface-variant">{description}</p>
        <Link href="/contact" className="mt-gutter-xl inline-flex min-h-11 items-center rounded bg-primary-container px-gutter-lg font-label text-label-lg text-on-primary-container hover:bg-inverse-primary">Get in touch</Link>
      </section>
    </main>
    <SiteFooter isLanding={false} />
  </div>;
}
