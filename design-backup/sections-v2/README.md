# Sahvel

Online store for Sahvel, Chhagalnaiya, Feni. Next.js (App Router) + TypeScript.
Done so far: the homepage (rail, looks, five category sections, bag). Still to come: product pages, checkout, orders, admin, shop POS, MySQL.

    npm install
    npm run dev            # http://localhost:3000
    npm run build && npm start
    npm run build:preview  # static copy in out/, for sharing the design

## Where things are

- `lib/catalog.ts`: the only source of products and looks. Sample data now; swap the function bodies for MySQL queries.
- `components/JacketStack`, `NameList`, `LegRow`, `OneTee`, `SuitMixer`: the category sections. Their pieces are listed in `sections` in the catalogue, their styles are in `app/sections.css`.
- `components/Rail.tsx` and `HeroPiece.tsx`: the hero. Tapping a hanger changes the hero in place; nothing is sold there. Colours per piece are at the top of `Rail.tsx`.
- `lib/categories.ts`: category names, order and tile images; used by the menu, the category tiles and the footer.
- `lib/site.ts`: shop name, season, address.
- `components/CartProvider.tsx`: the bag. It stores ids, sizes and quantities only. Checkout must read prices and stock on the server.
- `public/products/{id}.webp` and `{id}-b.webp`: front and back of each piece, transparent background, hanger included.
- `public/looks/{id}/00..35.webp`: 36 photos of a model, one every 10 degrees.

See `CREDITS.md` for the sample images. Replace them with the shop's own photos before launch.
