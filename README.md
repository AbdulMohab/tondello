# Tondello

A 3D pizza shop with real ordering. Tondello is an example brand made by Progriso: no food is made and no payment is taken.

**Built with:** Next.js, React, Three.js, MongoDB.

| Page | What it does |
|---|---|
| `/` | 3D scroll site, pizza picker, menu book, how it is made, opening hours |
| `/menu` | A menu book, then all dishes with photos, sizes, prices and a vegetarian filter |
| `/story`, `/visit`, `/faq`, `/privacy`, `/terms` | Information pages |
| `/reserve`, `/contact` | Forms that arrive on the admin page |
| `/account` | Sign up, sign in, saved details, past orders, delete account |
| `/checkout`, `/order/<private code>` | Delivery or pickup, then live order tracking |
| `/admin` | Password-protected: orders, bookings, messages, menu, prices, pause orders |

## Make it yours for a client

- Address, phone, email and hours: `lib/place.ts`
- Starting menu: `lib/menu.ts`. After the first visit, change dishes and prices on `/admin`.
- Logo: `lib/logo.js`, `app/icon.svg` and `public/brand/`. Colors: the top of `app/globals.css` and `components/Home.tsx`.
- Demo wording to remove for a real shop: search the project for the word "demo", and edit `/privacy` and `/terms`.

## Run it on your computer

1. Install Node.js 22 or newer.
2. In this folder run `npm install`, then `npm run dev`.
3. Open http://localhost:3000

The first run makes `.env.local` with an admin password inside it, and downloads a small local MongoDB. Local orders are saved in `.data/`. `npm run preview` runs the faster, finished version.

## Put it online

**1. GitHub.** Make an empty repository and push this folder to it. `.env.local` and `.data/` are never uploaded.

**2. MongoDB Atlas.** Make a free cluster and a database user with a long password that has read and write access to the `tondello` database only. Under Network Access allow `0.0.0.0/0`, because these hosts have no fixed address. Copy the connection link (Connect, Drivers).

**3. Hosting.** Vercel is made by the makers of Next.js, but its free plan is for non-commercial use, so a site used to win clients needs the paid Pro plan. Netlify allows commercial sites on its free plan. The live copy runs on Netlify: https://tondello.netlify.app (tested 26 Dec 2026). A new Netlify project starts private: open Share settings and choose Public. Import the GitHub repository. Before you deploy, add these environment variables:

| Name | Value |
|---|---|
| `MONGODB_URI` | the Atlas connection link with the user's password in it |
| `ADMIN_PASSWORD` | a new password for the live `/admin`, at least 10 characters |
| `SESSION_SECRET` | a new random text of 64 characters |

The easiest way to add them on Netlify is Manage, Keys and secrets, Import .env. Then use Activity, Deploys, Trigger deploy, because new values only apply after a new deploy. Every push to `main` updates the live site.

The menu fills itself in on the first visit.

## Good to know

- Prices and stock are always checked on the server, so a changed cart cannot change a price.
- Orders, bookings and messages are deleted by the database after 30 days.
- Orders and logins are limited per visitor.
- There is no card payment and no email sending yet. That also means no "forgot password" email. A real shop needs both, with its own payment and email accounts.
- Pressing **P** on the home page scrolls it by itself, for filming.
- Food photos: Pexels (18437684, 208537, 17907810, 19260836, 33593005, 38779810, 22882528, 35068608, 13062441, 27126846, 11789787, 1765012, 30882828, 28618644, 35259962, 27305273, 27305276, 3301907, 34224585, 30227527, 9584971, 11009227, 19873648, 27564591, 5903456, 33927682, 36729762, 9050208, 33312338, 36747296).
