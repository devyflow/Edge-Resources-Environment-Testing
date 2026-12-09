# Portfolio visitor counter

The initial display is 3,333, including the first counted browser. Each new
browser adds one after that. This is a seeded browser count, not a count of
verified people. Clearing site data or using another browser can count again.
Blocked storage reads the total without registering a visit.

Local development with `NEXT_PUBLIC_CONTENT_MODE=local` keeps a separate
counter in the system temp directory. Admin and design-preview routes do not
register visits. No Supabase changes are needed for a preview.

## Activate in production only after approval

1. Run `visitor-counter.sql` in the intended project's Supabase SQL Editor.
   Running it again does not reset the count or rotate an existing secret.
2. Generate a random secret (at least 32 random bytes). Set it as
   `VISITOR_COUNTER_SECRET` in the **server** deployment environment. Store
   only its SHA-256 hex digest in the database by replacing the placeholder:

   ```sql
   update private.visitor_counter
      set secret_hash = decode('YOUR_64_HEX_DIGEST', 'hex')
    where singleton;
   ```

3. Deploy after approval. Read `/api/visitors` to check the total without
   incrementing it. The display is omitted when storage is unavailable.
   No service-role key, portfolio-content write, or change to MFA is needed.

The public registration endpoint is an approximate traffic signal, not a
billing metric. Apply an appropriate host-level rate limit to POST requests
to `/api/visitors` before exposing it to heavy or automated traffic.
