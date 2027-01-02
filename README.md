# Sahvel

The website, dashboard and shop POS of Sahvel, Chhagalnaiya, Feni. Next.js (App Router) + TypeScript.
Products, stock, orders and staff live in the backend, a separate repository (`sahvel-backend`: Express + MongoDB).

## Start on this computer

1. Clone the backend into the folder next to this one, named `sahvel-backend`, and follow its README once (`npm install`, `.env`, `seed`, `owner`).
2. Here: `npm install`, and copy `.env.example` to `.env.local`.
3. `npm run shop` starts the database, the backend and the website together.

Website: http://localhost:3000. Dashboard and POS: http://localhost:3000/dashboard

    npm run dev            # only the website
    npm run build && npm start   # start the backend first; a build without it works, but the shop stays empty until the backend answers
    npm run build:preview  # static copy of the homepage in out/, without the backend

Online orders open when the owner adds a delivery area under Settings in the dashboard.

## Where things are

- `app/(store)`: the website. `app/(admin)/dashboard`: the dashboard pages; their screens are in `features/dashboard/screens`, shared parts in `features/dashboard/ui`.
- `app/api/dashboard`, `app/api/orders`: pass browser requests to the backend. The login token stays in an httpOnly cookie.
- Files ending in `.admin.ts(x)` need a server and are left out of the preview build.
- `lib/catalog.ts`: reads products from the backend (kept 30 seconds). The samples in it are used only without `API_URL`, or in development while the backend is down.
- `lib/shop.ts`: phone, hours, delivery areas and rules from the dashboard settings. `components/Checkout.tsx`, `TrackOrder.tsx`: ordering and following an order.
- `app/(store)/page.tsx`: the homepage sections, in order. The 3D looks section is commented out there; uncomment it to bring it back.
- `components/HomeSections.tsx`, `ProductCard.tsx`: category tiles, product grids and banners. Styles are in `app/shop.css`.
- `app/(store)/shop`, `app/(store)/product`: the shop, category and product pages.
- Products are added in the dashboard, not in code.
- `components/Rail.tsx` and `HeroPiece.tsx`: the hero. Tapping a hanger changes the hero in place; nothing is sold there. Colours per piece are at the top of `Rail.tsx`.
- `components/HeroScroll.tsx`: the three scroll scenes of the hero (round rack, heap, fan). One wheel turn, swipe or PageDown is one scene; positions are in `pose`.
- `lib/categories.ts`: category names, order and tile images; used by the menu, the category tiles, the shop pages and the footer.
- `lib/site.ts`: shop name, season, address.
- `components/CartProvider.tsx`: the bag. It stores ids, sizes and quantities only. The backend works out prices and checks stock.
- `public/photos/{name}.webp`: product photos: only the piece, transparent background, up to 1000 x 1200. `public/hero/{id}.webp`: the cut-out pieces hanging in the hero.
- `lib/looks.ts`, `public/products`, `public/looks`: only for the 3D looks section, which is switched off.
- `public/looks/{id}/00..35.webp`: 36 photos of a model, one every 10 degrees.

See `CREDITS.md` for the sample images. Replace them with the shop's own photos before launch.
