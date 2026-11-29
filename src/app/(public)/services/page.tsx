import Link from "next/link";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";

const services = [
  { number: "01", title: "Store setup", copy: "Get a tailored storefront configured with your products, brand, and launch essentials." },
  { number: "02", title: "Hosting and launch", copy: "Connect a custom domain, configure SSL, and get help taking your website live." },
  { number: "03", title: "Maintenance and backups", copy: "Keep your site updated with routine checks, backups, and practical support." },
  { number: "04", title: "Custom development", copy: "Bring a specific feature or integration to our team and plan the right way to build it." },
];

export default function ServicesPage() {
  return <div className="min-h-screen bg-surface font-body text-on-surface antialiased">
    <SiteHeader />
    <main>
      <section className="border-b border-outline-variant bg-surface-dim">
        <div className="mx-auto max-w-7xl px-page-margin py-section-lg md:py-section">
          <p className="mb-gutter-md font-label text-label-lg text-primary">SUPACRAFT SERVICES</p>
          <h1 className="max-w-3xl font-headline text-display-lg-mobile text-balance md:text-display-lg">The people and support behind your launch</h1>
          <p className="mt-gutter-lg max-w-2xl font-body text-body-lg text-on-surface-variant">From a first store setup to ongoing care, get hands-on help to build and run your online business.</p>
          <Link href="/contact" className="mt-gutter-xl inline-flex min-h-11 items-center rounded bg-primary-container px-gutter-lg font-label text-label-lg text-on-primary-container hover:bg-inverse-primary">Talk to our team</Link>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-page-margin py-section-lg">
        <div className="grid gap-gutter-lg sm:grid-cols-2">
          {services.map((service) => <article key={service.number} className="border-t border-outline-variant py-gutter-lg">
            <p className="mb-gutter-md font-mono text-mono-sm text-primary">{service.number}</p>
            <h2 className="font-title text-title-lg">{service.title}</h2>
            <p className="mt-gutter-sm max-w-xl font-body text-body-md leading-relaxed text-on-surface-variant">{service.copy}</p>
          </article>)}
        </div>
      </section>
    </main>
    <SiteFooter isLanding={false} />
  </div>;
}
