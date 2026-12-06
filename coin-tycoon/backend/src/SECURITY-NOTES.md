# Backend implementation requirements

This starter intentionally does not expose a public balance-writing API.

Before public launch, implement server-side endpoints with these rules:

1. Accept raw Telegram `initData`, not `initDataUnsafe`, from the client.
2. Validate Telegram Web App init data on the server using the bot token and Telegram's documented HMAC-SHA-256 procedure. Enforce an auth_date freshness window.
3. Resolve the Telegram user from the validated payload. Never trust a client-supplied Telegram ID.
4. Use Supabase service-role credentials only on the server.
5. Compute income from server timestamps, cap offline accrual, and perform claim/update/ledger insert atomically in a database transaction or trusted RPC.
6. Compute purchase price and validate balance on the server. Never accept price, reward, balance or income values from the client.
7. Use idempotency keys and unique constraints to prevent duplicate claims.
8. Validate referral start parameters, reject self-referrals, and award only after anti-abuse checks.
9. Add rate limits, structured logs, monitoring and abuse detection.
10. Keep secrets in server environment variables. Never use `VITE_` for secrets.
