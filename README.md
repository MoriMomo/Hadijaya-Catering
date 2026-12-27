# Hadijaya Catering

Website for Hadijaya Catering, a Jakarta caterer known for its nasi uduk hijau. Customers browse the menu, build an order and send it over WhatsApp.

**Live site:** https://hadijaya-catering.vercel.app

## Features

- Menu with prices, grouped by category
- Order form with a running total, a 10-portion minimum and H-2 booking
- Order hand-off to WhatsApp with a pre-filled message (there is no backend)
- Order draft saved in the browser
- Installable as a PWA

## Getting started

Requires Node.js 22 or later. Use npm; `package-lock.json` is the only lockfile.

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm test` | Run the tests |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |

## Project structure

```
proxy.js              Vercel Routing Middleware: previews for shared order links
build/pages.js        Writes one HTML file per page, small photos and share images
public/
  data/menu.json      Menu items and prices
  images/             Food photos and partner logos
src/
  components/         Shared UI
  constants/          Company details, testimonials, partners
  features/menu/      Menu loading, validation and list
  pages/              Home, Menu, Order, About, NotFound
  utils/motion.js     GSAP setup and the reduced-motion check
  pageMeta.js         Title and description of every page
  utils/              Order rules, form validation, dev error tracking
```

## Updating content

- **Menu and prices:** edit `public/data/menu.json`. `npm test` checks the file against the schema in `src/features/menu/menu.schema.js`.
- **Phone, email, address:** edit `src/constants/data.js`.
- **Food photos:** add a `.webp` under `public/images/hadijaya/makanan/` and set its path as `img` in `menu.json`.
- **Minimum order and booking window:** edit the constants at the top of `src/utils/order.js`.
- **Page titles and descriptions:** edit `src/pageMeta.js`.

## Order links

`/order?menu=3&porsi=50` opens the order page with 50 portions of menu item 3 filled in. Shared in WhatsApp, the link shows the dish, portions and total. `proxy.js` makes that preview on Vercel; it does not run in `npm run dev` or `npm run preview`.

A new page needs a route in `src/App.jsx`, an entry in `src/pageMeta.js` and a rewrite in `vercel.json`. Other addresses return a 404.

## Deployment

Vercel builds every pull request as a preview and deploys `main` to production. GitHub Actions runs lint, tests and the build on every pull request.

## Built with

React 19, Vite 7, Tailwind CSS 4, React Router 7, GSAP, Zod and Vitest.
