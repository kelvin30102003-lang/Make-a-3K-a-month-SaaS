import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/site-header";

export const metadata: Metadata = {
  title: "Pricing | Supacraft",
  description:
    "Compare Supacraft plans for building, buying, and maintaining an online store.",
};

const plans = [
  {
    name: "Builder",
    description: "Create and launch your own store.",
    price: "$29",
    cadence: "per month",
    action: "Start building",
    href: "/register",
    features: [
      "Visual storefront builder",
      "Unlimited products and variants",
      "Custom domain and global SSL",
    ],
  },
  {
    name: "Turnkey Store",
    description: "A ready-made website, set up for your brand.",
    price: "$299",
    cadence: "one time",
    action: "Browse stores",
    href: "/websites",
    features: [
      "Full ownership of store template",
      "Brand and payment gateway setup",
      "30 days of priority launch support",
    ],
  },
  {
    name: "Care & Deploy",
    description: "Ongoing maintenance for your online store.",
    price: "$79",
    cadence: "per month",
    action: "Talk to our team",
    href: "/contact",
    features: [
      "Daily backups and security patches",
      "99.99% uptime SLA monitoring",
      "On-demand feature and layout edits",
    ],
  },
];

const comparison = [
  ["Visual storefront builder", "Included", "—", "—"],
  ["Products and variants", "Unlimited", "Store template", "Existing store"],
  ["Custom domain and SSL", "Included", "Setup available", "Managed"],
  ["Brand and payment setup", "Self-serve", "Included", "On request"],
  ["Launch support", "—", "30 days priority", "Ongoing care"],
  ["Daily backups and security", "—", "—", "Included"],
  ["Uptime monitoring", "—", "—", "99.99% SLA"],
  ["On-demand layout edits", "—", "—", "Included"],
];

const faqs = [
  {
    question: "Which plan should I choose?",
    answer:
      "Choose Builder if you want to create your own storefront. Choose Turnkey Store for a ready-made site with setup. Choose Care & Deploy if you already have a store and want ongoing maintenance.",
  },
  {
    question: "Is the Turnkey Store a recurring payment?",
    answer:
      "No. Turnkey Store is a one-time $299 purchase and includes store template ownership, brand and payment setup, and 30 days of priority launch support.",
  },
  {
    question: "Can I add maintenance later?",
    answer:
      "Yes. Care & Deploy can be added when you need ongoing backups, security patches, uptime monitoring, and on-demand edits.",
  },
];

function CheckMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      className="mt-0.5 size-5 shrink-0 text-[#b7a7ff]"
    >
      <path
        d="m4.5 10.2 3.4 3.4 7.6-7.4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function PricingPage() {
  return (
    <>
    <SiteHeader />
    <main className="min-h-screen bg-[#14121b] text-[#f4eefc]">
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-16 sm:px-8 sm:pb-20 sm:pt-24">
        <div className="max-w-3xl">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.16em] text-[#b7a7ff]">
            Simple pricing
          </p>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] sm:text-6xl sm:leading-[1.05]">
            A clear path to your next store.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[#c9c4d7] sm:text-xl">
            Build it yourself, start with a ready-made storefront, or let us take care of the details.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className="flex h-full flex-col rounded-xl border border-[#353241] bg-[#1c1a23] p-6 sm:p-8"
            >
              <div>
                <h2 className="text-xl font-semibold tracking-tight">{plan.name}</h2>
                <p className="mt-2 min-h-12 text-sm leading-6 text-[#c9c4d7]">
                  {plan.description}
                </p>
                <div className="mt-7 flex items-baseline gap-2">
                  <span className="text-5xl font-semibold tracking-[-0.05em]">{plan.price}</span>
                  <span className="text-sm text-[#aaa5b8]">{plan.cadence}</span>
                </div>
                <ul className="mt-7 space-y-4 border-t border-[#353241] pt-6">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-3 text-sm leading-6 text-[#ded9e8]">
                      <CheckMark />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={plan.href}
                className="mt-8 inline-flex min-h-12 items-center justify-center rounded-md bg-[#6245dc] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7359eb]"
              >
                {plan.action}
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section id="compare" className="border-y border-[#302d3a] bg-[#100e16]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Compare what’s included</h2>
            <p className="mt-3 text-base leading-7 text-[#aaa5b8]">
              See what each option covers before you choose.
            </p>
          </div>
          <div className="mt-9 overflow-x-auto rounded-xl border border-[#353241]">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead className="bg-[#1c1a23] text-[#f4eefc]">
                <tr>
                  <th scope="col" className="w-[34%] px-5 py-4 font-semibold">Included</th>
                  {plans.map((plan) => (
                    <th key={plan.name} scope="col" className="px-5 py-4 font-semibold">{plan.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparison.map(([feature, ...values]) => (
                  <tr key={feature} className="border-t border-[#302d3a]">
                    <th scope="row" className="px-5 py-4 font-medium text-[#ded9e8]">{feature}</th>
                    {values.map((value, index) => (
                      <td key={`${feature}-${index}`} className="px-5 py-4 text-[#aaa5b8]">{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-20">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Pricing questions</h2>
        <div className="mt-7 divide-y divide-[#353241] border-y border-[#353241]">
          {faqs.map((faq) => (
            <details key={faq.question} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-base font-medium">
                {faq.question}
                <span aria-hidden="true" className="text-xl text-[#b7a7ff] group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-3xl pt-4 text-sm leading-7 text-[#aaa5b8]">{faq.answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-sm text-[#aaa5b8]">
          Need a custom setup? <Link href="/contact" className="text-[#c5baff] underline underline-offset-4">Talk with our team</Link>.
        </p>
      </section>

      <footer className="border-t border-[#302d3a]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-sm text-[#8f8a9e] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© 2026 Supacraft. All rights reserved.</span>
          <Link href="/" className="transition-colors hover:text-white">Back to Supacraft</Link>
        </div>
      </footer>
    </main>
    </>
  );
}
