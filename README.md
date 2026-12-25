# ShopSmart

Search once and compare live prices for the same product across Pakistani online stores. Built with React, TypeScript and Tailwind CSS. The API is in [Shopsmart-Backend](https://github.com/mhassaaniqbal0/Shopsmart-Backend).

- Matches the same product across Shophive and iShopping and shows how much you save
- Links to the same search on Daraz, Telemart and OLX, which don't allow automated price checks
- Price history recorded from real searches
- Wholesale page with saved bulk listings and links to live supplier searches
- Shareable wishlists, community posts and live notifications
- Voice search in supported browsers

## Run it

Start the API first, then:

```bash
npm install
cp .env.example .env
npm run dev      # http://localhost:5173
```

`npm run build` type checks and builds. `npm run lint` checks the code.

## Deploy

Import the repo on Vercel and set `VITE_API_URL` to the API address. Add the Vercel address to `CLIENT_URL` on the API.
