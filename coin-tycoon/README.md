# COIN TYCOON — MVP starter

A Telegram Mini App / browser-playable business tycoon prototype.

## Included in this first build
- Neon cyberpunk responsive UI
- Home dashboard, businesses, daily tasks, referrals screens
- Buy businesses and collect passive income
- Local browser save (localStorage)
- Telegram Mini App SDK detection and `ready()/expand()`
- PostgreSQL/Supabase starter schema
- Backend security checklist and environment template

## Important MVP limitation
This build is a **playable prototype**, not a production economy. Balances are stored in the browser and can be edited by users. Do not promise token allocations, accept payments, or treat prototype balances as redeemable assets. Before a public reward campaign, move all balances, purchases, task completion and referral rewards to server-authoritative APIs and validate Telegram `initData` on the server.

## Requirements
- Node.js 20+
- npm
- Telegram account
- A bot created with Telegram's official `@BotFather`

## Run locally
1. Extract the ZIP.
2. Open a terminal in `coin-tycoon/frontend`.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open the local URL printed by Vite (usually `http://localhost:5173`).

The browser version works without Telegram. Telegram-specific features activate when opened inside Telegram.

## Publish the Mini App
Telegram needs an HTTPS URL for the hosted frontend.

1. Push this folder to a private or public GitHub repository.
2. Import `frontend` into Vercel (set the project root to `frontend`).
3. Build command: `npm run build`
4. Output directory: `dist`
5. Deploy and copy the HTTPS URL.
6. In Telegram, open `@BotFather`, select `/mybots` → your bot → `Bot Settings` → `Menu Button` (or configure the Mini App entry point supported by BotFather) and set the deployed URL.
7. Test by opening your bot and launching the Mini App.

BotFather's exact menu labels can change. Use Telegram's current BotFather instructions if the menu differs.

## Create the bot
1. Open Telegram and search for `@BotFather`.
2. Send `/newbot`.
3. Choose a display name, e.g. `COIN TYCOON`.
4. Choose a unique username ending in `bot`.
5. Save the token privately. Never put it in frontend code or commit it to GitHub.
6. Configure the Mini App URL only after deploying the frontend.

## Supabase database
1. Create a Supabase project.
2. Open SQL Editor.
3. Paste and run `database/schema.sql`.
4. Keep the `service_role` key secret. Never expose it in Vite variables or frontend code.

The schema is a foundation only. Row Level Security is enabled. Do not disable it to make the prototype work.

## Suggested next development milestone
Build a backend API that:
- validates Telegram `initData` using the bot token on the server;
- creates/loads the player profile;
- computes idle income from server timestamps;
- processes purchases and claims in database transactions;
- stores an append-only transaction ledger;
- rate-limits tasks and referral claims;
- rejects duplicate Telegram IDs and self-referrals.

Only after that should the game have public rewards or token-related promises.
