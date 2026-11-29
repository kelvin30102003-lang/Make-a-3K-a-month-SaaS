import Link from "next/link";

export default function SiteFooter({ isLanding = true }: { isLanding?: boolean }) {
  const sectionHref = (section: string) =>
    section === "stores" ? "/websites" : isLanding ? `#${section}` : `/#${section}`;

  return (
    <footer className="bg-surface-dim py-section">
      <div className="mx-auto max-w-7xl px-page-margin">
        <div className="grid grid-cols-2 gap-gutter-xl border-b border-outline-variant pb-section md:grid-cols-5">
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Platform</h2>
            <Link href={sectionHref("canvas-builder")} className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Store Builder</Link>
            <Link href={sectionHref("stores")} className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Ready-Made Stores</Link>
            <Link href={sectionHref("maintenance")} className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Global Edge Deploy</Link>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Services</h2>
            <Link href={sectionHref("maintenance")} className="font-body text-body-md text-outline transition-colors hover:text-on-surface">24/7 Maintenance</Link>
            <Link href={sectionHref("maintenance")} className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Daily Backups</Link>
            <Link href="/pricing" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Custom Setup</Link>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Storefronts</h2>
            <Link href={sectionHref("stores")} className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Apparel &amp; Fashion</Link>
            <Link href={sectionHref("stores")} className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Home &amp; Living</Link>
            <Link href={sectionHref("stores")} className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Digital Goods</Link>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Company</h2>
            <Link href="/pricing" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Pricing</Link>
            <Link href="/about-us" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">About Us</Link>
            <Link href="/team" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Team</Link>
            <Link href="/careers" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Careers</Link>
            <Link href="/contact" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Contact</Link>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Legal</h2>
            <Link href={sectionHref("top")} className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Privacy Policy</Link>
            <Link href={sectionHref("top")} className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Terms of Service</Link>
            <Link href={sectionHref("top")} className="font-body text-body-md text-outline transition-colors hover:text-on-surface">SLA Guarantee</Link>
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-gutter-md pt-gutter-lg text-center sm:flex-row sm:text-left">
          <span className="font-label text-label-sm text-outline">© 2026 Supacraft. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
