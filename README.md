# Supacraft

Supacraft is a storefront platform for discovering ready-made websites, requesting custom storefronts, and managing customer projects and services. The app uses the Next.js App Router, React, TypeScript, Tailwind CSS 4, and Supabase.

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Create `.env.local` in the project root with the public Supabase settings used by the app:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Optional signup CAPTCHA:

```env
NEXT_PUBLIC_TURNSTILE_SITE_KEY=your-turnstile-site-key
```

Use the Supabase publishable key in the browser. Never put a `service_role` key in a `NEXT_PUBLIC_` variable or client-side code.

## Common commands

```bash
npm run dev       # Start the development server with webpack
npm run build     # Create a production build
npm run start     # Serve the production build
npm run lint      # Run ESLint
npx tsc --noEmit  # Check TypeScript types
```

## Routes and pages

### Public website

| Route | Page |
| --- | --- |
| `/` | Landing page with platform overview, services, and customer testimonials. Store browsing lives on `/websites`. |
| `/websites` | Store catalog with category filters and storefront systems overview. |
| `/websites/kuro`, `/websites/sora`, `/websites/vertex` | Ready-made storefront detail pages generated from `src/lib/storefronts.ts`. |
| `/services` | Services and platform systems information. |
| `/pricing` | Separate pricing page for Builder, Turnkey Store, and Care plans. |
| `/roadmap` | Interactive Supacraft mission tree roadmap. |
| `/contact` | Contact and storefront inquiry page. |

The public header links to Store, Deploy, Company > Roadmap, and Pricing. The account link displays **Sign in** when signed out and **Dashboard** when a Supabase session is active. Successful login returns the customer to `/`; the customer can open `/dashboard` from the header afterward.

### Authentication

| Route | Behavior |
| --- | --- |
| `/login` | Sign in with Supabase Auth. |
| `/register` | Create an account with Supabase Auth. |
| `/callback` | Exchange the Supabase email confirmation code for a session and return to the requested safe path (the default is `/`). |
| `/signout` | Sign out and return to the login page. |

Auth form and callback code live in `src/app/(auth)`. Supabase browser, server, and proxy clients live in `src/utils/supabase`.

### Customer dashboard

Dashboard routes require a signed-in customer. The dashboard shell loads the customer's profile and each page queries customer-owned records through Supabase Row Level Security.

| Route | Page |
| --- | --- |
| `/dashboard` | Account overview, counts, quick links, recent orders, project progress, and activity. |
| `/dashboard/websites` | Customer-assigned websites and their hosting/domain status. |
| `/dashboard/projects` | Customer projects and project updates. |
| `/dashboard/orders` | Order list and item details. |
| `/dashboard/payments` | Payment records and order references. |
| `/dashboard/maintenance` | Maintenance plans and subscriptions. |
| `/dashboard/support` | Support tickets and conversations. |
| `/dashboard/notifications` | Account notification center. |
| `/dashboard/invoices` | Customer invoices. |
| `/dashboard/settings` | Profile and account settings. |

Dashboard loading states are streamed with Suspense boundaries to support Next.js Cache Components and request-time Supabase auth.

### Admin and API

| Route | Purpose |
| --- | --- |
| `/admin` and `/admin/*` | Admin workspace for products, customers, projects, orders, invoices, maintenance, and support. Access is checked server-side. |
| `/api/webhooks` | Payment/provider webhook endpoint. |

## Project structure

```text
src/
  app/
    (public)/                 Landing, store catalog/details, pricing, services, contact, roadmap
    (auth)/                   Login, registration, callback, signout
    dashboard/                Customer portal pages and layouts
    admin/                    Admin pages and protected layout
    api/webhooks/             Webhook route handler
    globals.css               Global theme, layout, and dashboard styling
    layout.tsx                Root document, fonts, and global CSS
  components/
    dashboard/                Dashboard shell, reusable UI, forms, tables, and support UI
    site-header.tsx           Auth-aware public navigation
    site-footer.tsx           Public footer
  lib/
    storefronts.ts            Shared storefront catalog data and category filters
    constants.ts              Shared app constants
    supabase/                 Legacy/alternate Supabase helpers
  utils/supabase/             Active browser, server, and proxy Supabase clients
  types/                      Shared and database TypeScript types
  proxy.ts                    Supabase session refresh proxy
supabase/
  seed.sql                    Database seed data
public/
  vertex-digital.png          Local storefront preview image
```

## Main UI components

- `SiteHeader`: responsive public nav; listens for Supabase auth changes to switch between Sign in and Dashboard.
- `SiteFooter`: shared links across public pages.
- `DashboardShell`: customer sidebar, topbar, account dropdown, and responsive navigation.
- `dashboard-ui.tsx`: shared stat cards, SVG icons, page headings, empty/error states, status labels, and formatters.
- `orders-table.tsx`, `notifications-list.tsx`, `support-center.tsx`, `settings-form.tsx`: dashboard feature components.
- `mission-tree.tsx`: interactive roadmap branches, milestones, and detail interactions.

## Data and security

- Database types are maintained in `src/types/database.types.ts`.
- Browser and server requests use the existing Supabase client helpers and authenticated user session.
- Customer-specific data access relies on Supabase RLS policies. Configure and review those policies in Supabase before production use.
- Never trust prices, ownership, payment status, or admin access submitted by the browser; enforce these in database policies and trusted server-side logic.
- Payment proof upload requires a configured Storage bucket and appropriate Storage policies; the dashboard currently directs customers to support when upload is unavailable.
- Storefront catalog cards currently use the shared static entries in `src/lib/storefronts.ts`; connect them to the product catalog table if the catalog should be managed dynamically.

## Styling and rendering

- Tailwind CSS 4 utilities and project tokens style the public pages.
- `src/app/globals.css` contains shared design tokens and detailed dashboard component styling.
- `next.config.ts` enables Cache Components and Partial Prefetching; request-time dashboard data is isolated behind Suspense boundaries.
