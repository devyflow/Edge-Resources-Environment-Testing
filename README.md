# Devyanshu Portfolio CMS App

This is the app version of the portfolio.

- Public portfolio: `/`
- Work editor: `/engineering`; case studies keep their `/engineering/[slug]` URLs.
- Project case page: `/projects/[id]`
- Private admin dashboard: `/admin`

## Local Preview

```bash
npm install
npm run dev
```

To reopen the Work editor on the same local port, run
`npm run dev -- --hostname 127.0.0.1 --port 3105` from this directory and
visit `http://127.0.0.1:3105/engineering`. Open file names are remembered in
this browser until closed.

The homepage opens Work by default. In Admin > Home, save **Shutter entry** as
**On: show the shutter dial** to restore the original Work / Photography chooser.
The public homepage can take about a minute to reflect the saved setting.

For an offline development studio, set `NEXT_PUBLIC_CONTENT_MODE=local`. The local
passcode is deliberately disabled as a production security boundary.

## Social Activity

For free inline X posts in `activity.md`, paste up to three public post URLs in
Admin > Social activity > Featured X posts. No API token is needed. This displays
the chosen posts, not an automatically refreshed list of your latest posts.

Without featured posts, the page tries X's public timeline widget. For optional
API-backed automatic X posts, add an app bearer token from the
[X Developer Console](https://console.x.com/) as `X_BEARER_TOKEN` in `.env.local`
and in the deployment environment, then restart or redeploy. Keep the variable
server-only and set a spending limit in the console: X charges for API reads.
The app fetches at most five posts per refresh, displays the latest three
original public posts, and shares an hourly cache across viewers. Featured
posts take priority and don't use the paid API.

LinkedIn does not support an automatic public feed from a personal profile.
Public post embed URLs saved under Admin > Social activity appear inline; plain
post URLs stay as links.

## Supabase Setup

1. Create a Supabase project.
2. In Authentication > Users, create and verify `idevyansh.agr@gmail.com`.
3. Copy that user's UUID. This is the immutable production administrator ID.
4. Open SQL Editor and run `supabase/setup.sql`.
5. Add the variables below to `.env.local` and the deployment environment.
6. Sign in at `/admin/login` and enroll an authenticator when prompted.
7. Disable public user signups and review Authentication > Rate Limits in Supabase.

Required environment variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_CONTENT_MODE=supabase
NEXT_PUBLIC_SUPABASE_ASSET_BUCKET=portfolio-assets
NEXT_PUBLIC_ADMIN_EMAIL=idevyansh.agr@gmail.com
SUPABASE_ADMIN_USER_ID=the-auth-user-uuid
RESEND_API_KEY=your-resend-api-key
PHOTO_REQUEST_FROM_EMAIL=DevyFlow <requests@your-verified-domain.com>
```

`SUPABASE_ADMIN_USER_ID` is server-only. Do not prefix it with `NEXT_PUBLIC_`.
Never expose the Supabase service-role key in this application.

The two Resend variables are server-only and deliver the compact "Request this frame" form. Verify the sending domain in Resend, then use an address on that domain for `PHOTO_REQUEST_FROM_EMAIL`. Without them, the form opens the visitor's email app with the frame code and page link already filled in.

The database policies require the allowlisted user ID and an `aal2` MFA session
for content or asset writes. `/admin` checks the same conditions before rendering.
Content updates are copied to `portfolio_content_audit` for revision history.
Public reads remain enabled because the portfolio and its published media are public.

## Deployment

Deploy the `portfolio-cms-app` folder to Vercel, add the same environment variables
in Vercel Project Settings, and connect the domain in Vercel Domains. A production
deployment with local content mode or incomplete admin variables returns `503` for
admin routes instead of silently enabling the browser passcode.

After deployment, use `/admin` to add real project links, screenshots, YouTube demos, gallery notes, resume URLs, FAQs, and visibility settings.
