# Sahvel

Online store for Sahvel, Chhagalnaiya, Feni. Next.js (App Router) + TypeScript.
Done so far: the homepage (hero, categories, looks, search, bag). Still to come: product pages, checkout, orders, admin, shop POS, MySQL.

    npm install
    npm run dev            # http://localhost:3000
    npm run build && npm start
    npm run build:preview  # static copy in out/, for sharing the design

## Where things are

- `lib/catalog.ts`: the only source of products, looks and categories (order, tile image). Sample data now; swap the function bodies for MySQL queries.
- `lib/site.ts`: shop name, season, address.
- `lib/i18n.ts`: every fixed text on the site, in English and Bangla. Product texts carry both languages in the catalogue.
- `components/CartProvider.tsx`: the bag. It stores ids, sizes and quantities only. Checkout must read prices and stock on the server.
- `public/photos/{id}.webp`: one photo per product.
- `old-design/`: the earlier hanger rail, 3D models and their images. Not used by the site; delete it when it is no longer wanted.

See `CREDITS.md` for the sample images. Replace them with the shop's own photos before launch.
