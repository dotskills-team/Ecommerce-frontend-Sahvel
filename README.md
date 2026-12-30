# Sahvel

Online store for Sahvel, Chhagalnaiya, Feni. Next.js (App Router) + TypeScript.
Done so far: homepage, shop and category pages (search, size, price, sort), product pages, bag. Still to come: checkout, orders, admin, shop POS, MySQL.

    npm install
    npm run dev            # http://localhost:3000
    npm run build && npm start
    npm run build:preview  # static copy in out/, for sharing the design (homepage only: links to other pages and their images need the normal build)

## Where things are

- `lib/catalog.ts`: the only source of products. Sample data now; swap the function bodies for MySQL queries.
- `app/page.tsx`: the homepage sections, in order. The 3D looks section is commented out there; uncomment it to bring it back.
- `components/HomeSections.tsx`, `ProductCard.tsx`: category tiles, product grids and banners. Styles are in `app/shop.css`.
- `app/shop`, `app/shop/[category]`, `app/product/[id]`: the shop, category and product pages.
- To add a product: add it to its category under `shelves` in `lib/catalog.ts` and put its photos in `public/photos`.
- `components/Rail.tsx` and `HeroPiece.tsx`: the hero. Tapping a hanger changes the hero in place; nothing is sold there. Colours per piece are at the top of `Rail.tsx`.
- `components/HeroScroll.tsx`: the three scroll scenes of the hero (round rack, heap, fan). One wheel turn, swipe or PageDown is one scene; positions are in `pose`.
- `lib/categories.ts`: category names, order and tile images; used by the menu, the category tiles, the shop pages and the footer.
- `lib/site.ts`: shop name, season, address.
- `components/CartProvider.tsx`: the bag. It stores ids, sizes and quantities only. Checkout must read prices and stock on the server.
- `public/photos/{name}.webp`: product photos: only the piece, transparent background, up to 1000 x 1200. `public/hero/{id}.webp`: the cut-out pieces hanging in the hero.
- `lib/looks.ts`, `public/products`, `public/looks`: only for the 3D looks section, which is switched off.
- `public/looks/{id}/00..35.webp`: 36 photos of a model, one every 10 degrees.

See `CREDITS.md` for the sample images. Replace them with the shop's own photos before launch.
