# VSR Collective

A Next.js storefront with WhatsApp enquiries. No customer accounts, payments, address capture, reservations or order records. A cart is local to one browser. Stock and totals are indicative until confirmed in chat.

## Run on this Windows workspace

Open PowerShell in C:\Users\ADMIN\Desktop\VSR-Collective. The local Node 22 installation is ignored by Git. On another computer install Node 22.22 or newer supported LTS first and omit the PATH line.

```powershell
$env:Path = "$PWD\.runtime;$env:Path"
npm.cmd ci
npm.cmd run dev -- --hostname 127.0.0.1 --port 3123
```

Open http://127.0.0.1:3123. Dependencies are already installed here. Stop a running server with Ctrl+C before reinstalling. Development with no Supabase settings uses nine clearly labelled sample products with generated photographs. The preview has its own cart key. Sample prices, SKUs, images and stock are illustrative. Replace with verified merchant content before accepting real enquiries. Do not submit a test chat to the merchant.

For local production verification run `npm.cmd run build` and then `npm.cmd start`. Production with no Supabase settings shows categories and empty inventory. Explicit PREVIEW_CATALOG=true enables samples when no database is configured. A database failure never switches to samples.

## Project map

```text
app/
  layout.tsx, template.tsx, style.css
  page.tsx                            /
  shop/page.tsx                       /shop
  categories/page.tsx                 /categories
  categories/[slug]/page.tsx          /categories/{slug}
  featured/page.tsx                   /featured
  new-arrivals/page.tsx               /new-arrivals
  product/[slug]/page.tsx             /product/{slug}
  cart/page.tsx                       /cart
  about/page.tsx, contact/page.tsx     /about, /contact
  admin/page.tsx                      /admin
  api/admin/route.ts                  POST /api/admin
  api/admin/session/route.ts          GET and DELETE /api/admin/session
  api/checkout/route.ts               POST /api/checkout
  robots.ts, sitemap.ts, error.tsx, global-error.tsx, loading.tsx, not-found.tsx
components/
  Shell.tsx       Shell, Logo, WhatsApp, Reveal, useShop cart context
  Store.tsx       Home, Categories, Listing, Grid, Detail, Cart, Price, Qty, Title
  AdminSession.tsx Cross-tab sign out
  Enquiry.tsx     Revalidate price and stock before opening WhatsApp
  Dashboard.tsx   Dashboard with product and taxonomy editors
lib/
  admin.ts        Approved admin and Supabase session checks
  db.ts           server-only Supabase reader, authorization boundary and preview
  categories.json preview taxonomy
  model.ts        types, stock limits, currency, totals and WhatsApp encoding
  validation.ts   shared Zod form validation
  photo.ts        image decoding and WebP conversion
public/           hero, category and detail WebPs
supabase/migrations/
  001_catalog.sql
  002_save.sql
  003_handloom.sql
tests/            db.mjs, photos.mjs, routes.mjs, smoke.mjs, production.mjs
.env.example, next.config.mjs, postcss.config.mjs, tsconfig.json
package.json, package-lock.json
```

## Connect Supabase

1. Create a fresh Supabase project. In SQL Editor run the contents of [001_catalog.sql](supabase/migrations/001_catalog.sql) once, then [002_save.sql](supabase/migrations/002_save.sql) once, then [003_handloom.sql](supabase/migrations/003_handloom.sql) for Premium Handloom Sarees. These target Supabase's existing roles and storage schema. The first migration seeds nine categories and 43 subcategories without products. The second creates a service-role-only transactional save function for a product, its featured membership and its ordered photos.
2. In Storage confirm the public bucket **catalog**, WebP only, 5 MiB object limit. The migration creates it. Do not grant client upload, list, update or delete policies. Public bucket URLs are readable by anyone who knows them, including after unpublishing. Only upload images cleared for public distribution. For confidential drafts use a private bucket with signed delivery and change the image reader accordingly. See [Supabase bucket access](https://supabase.com/docs/guides/storage/buckets/fundamentals).
3. Merge missing entries from `.env.example` into `.env.local` without overwriting existing values. Set the following values, then restart Next and rebuild whenever the Supabase host changes.

| Variable | Value |
|---|---|
| SUPABASE_URL | Project HTTPS endpoint, without a trailing slash |
| SUPABASE_PUBLISHABLE_KEY | Project publishable key for anonymous reads |
| SUPABASE_SERVICE_ROLE_KEY | Server secret for future authorized operations only. Leave unset while locked |
| ADMIN_EMAILS | Comma-separated approved email addresses, server only |
| SITE_URL | Canonical site origin, e.g. http://127.0.0.1:3123 locally |
| PREVIEW_CATALOG | false for deployment |

Never prefix the service key with NEXT_PUBLIC_, paste secrets into source or commit environment files. The Supabase JS client reads on the server. RLS limits anonymous and authenticated users to active published products and corresponding gallery and collection records. Stock zero remains visible. New arrivals show is_new products ordered by creation time. Featured items come from the featured flag or featured_collections membership. Products and galleries load in batches of 500 and the browser filters and paginates the resulting catalogue. For very large inventories move filtering to server queries to reduce initial data transfer.

4. Before enabling Google sign-in, add real inventory using the trusted Supabase dashboard. Upload WebP files with simple unique filenames to catalog. Query `select category_id,id,name from public.subcategories order by category_id,id;` and use a matching pair. In Table Editor insert a products row with unique sku and URL-safe slug and leave published false. In product_images insert its product_id and relative object path for each file, position 0 first then 1, 2 and so on. Set available, stock, active and published when ready. Refresh the storefront. Category images use local paths or full public catalog URLs. Never place image bytes in PostgreSQL.

## Administrator Google sign-in

1. Set ADMIN_EMAILS to approved Google addresses. Configure the Supabase URL, both server environment keys and SITE_URL. The application has no password, email code or magic link sign-in route.
2. Enable Google in Supabase. Configure the Google Cloud web client to use the Supabase project URL followed by /auth/v1/callback as the OAuth callback. Store the client secret only in Supabase.
3. Allow http://127.0.0.1:3123/admin/google-callback and the production callback below in Supabase. The app validates the user, verified address, Google identity and OAuth session before granting access.
4. Run node tests/google-only.mjs to verify the live login page and Google redirect without entering credentials. Use BASE_URL to test locally.

5. Test against staging with unauthenticated, ordinary and authorized sessions. Check wrong-origin rejection, upload progress, create, publish, unpublish, change stock, replace gallery and delete. Upload up to eight JPG, PNG or WebP images totalling 4 MB. Each image is decoded, resized and re-encoded to WebP. The first file is main. New files replace the gallery. An empty selection preserves it. Storage and PostgreSQL cannot share a transaction. Check for orphaned files after failures or replacing category artwork. Deleting a category cascades to its empty subcategories. Referenced products prevent deletion.
6. Verify live images and enquiries before launch. Social handles were not supplied. Replace the footer placeholders once available.

## Tests

Use a separate PowerShell terminal with the same PATH setup. The browser suite expects the development preview on port 3123 and Microsoft Edge. Set BROWSER_CHANNEL=chrome for installed Chrome. It inspects WhatsApp URLs without sending anything.

```powershell
node tests/db.mjs
node --experimental-strip-types tests/photos.mjs
node tests/routes.mjs
node tests/checkout.mjs
npm.cmd test
npm.cmd run build
node tests/production.mjs
```

The database test uses isolated PostgreSQL via PGlite with test roles and a minimal storage.buckets table. It does not contact Supabase Storage. Browser tests cover desktop, tablet and phone viewport emulation, not physical Safari or Android devices.

## Netlify production deployment

This project uses the Netlify Free team and https://vsrcollective.netlify.app. The build command and Next.js output directory are configured in netlify.toml. Use the Next.js adapter for server routes. Never upload the project folder or .env.local as static files.

The admin panel uses Supabase Google sign-in. In Supabase Authentication → URL Configuration use https://vsrcollective.netlify.app as the site URL. Keep the local Google redirect and allow this production URL.

- https://vsrcollective.netlify.app/admin/google-callback


Google Cloud's authorized OAuth redirect remains the Supabase /auth/v1/callback URL. In Netlify production environment settings configure SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SERVICE_ROLE_KEY, ADMIN_EMAILS, PREVIEW_CATALOG=false and SITE_URL=https://vsrcollective.netlify.app. Keep private values in the dashboard. Avoid logging environment variables.

For an intentional production update on this linked Windows machine, open a new PowerShell terminal in the project and run

```powershell
powershell.exe -NoProfile -File .\scripts\publish-netlify.ps1
```

On another machine install Node 22 and Netlify CLI, run npm ci, sign in using netlify login and link the existing site using netlify link. Recheck the shop, product images, cart, admin login, sitemap and robots after deployment. Publishing a product through the dashboard does not require a new deployment.