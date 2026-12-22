# Writing app: Ghost at write.mzermeno.com

Posts are written in [Ghost](https://ghost.org), self-hosted on the home server and published through
Cloudflare the same way as Jellyfin. The portfolio reads published posts from Ghost's public, read-only
Content API and shows them at **mzermeno.com/blog**.

```
you (writing)  ──login──►  write.mzermeno.com/ghost  ──Cloudflare Tunnel──►  home server: Ghost + MySQL (Docker)
                                                                                    ▲
visitors  ──►  mzermeno.com/blog (Hostinger)  ──fetch posts + images──────────────┘
               write.mzermeno.com/ghost/api/content/…   write.mzermeno.com/content/images/…
```

If the home server is off, the blog page shows a "couldn't load posts, try again" message; the rest
of the portfolio is unaffected.

## 1. Start Ghost on the home server

Needs Docker with Compose. Copy this `cms/` folder to the server (or clone the repo there), then:

```bash
cd cms
cp .env.example .env
openssl rand -hex 24   # run twice: paste into MYSQL_ROOT_PASSWORD and MYSQL_PASSWORD in .env
nano .env              # also fill in the email (SMTP) settings, see below
docker compose up -d
docker compose logs -f ghost   # wait for "Ghost booted", then Ctrl+C
```

**Email** is how Ghost sends password resets and sign-in codes. The quickest setup is your Gmail
with an App Password from https://myaccount.google.com/apppasswords (needs 2-Step Verification on).
Put the address in `SMTP_USER` and `MAIL_FROM`, the 16-character app password in `SMTP_PASSWORD`.
Ghost still runs without email, but password resets won't work.

## 2. Add write.mzermeno.com in Cloudflare

In the Cloudflare dashboard: **Zero Trust → Networks → Tunnels →** the tunnel Jellyfin uses
**→ Public hostnames → Add a public hostname**:

| Field | Value |
| --- | --- |
| Subdomain | `write` |
| Domain | `mzermeno.com` |
| Service type | `HTTP` |
| URL | `localhost:2368` |

Cloudflare creates the DNS record by itself. If `cloudflared` runs in its own Docker container
rather than directly on the server, set `GHOST_BIND=0.0.0.0` in `.env`, run `docker compose up -d`
again, and use `<server-LAN-IP>:2368` as the URL instead.

<details>
<summary>Not using a tunnel? (port forwarding + reverse proxy)</summary>

Add a proxied **A** record `write` → your home IP under **DNS → Records**, then add a host for
`write.mzermeno.com` in your reverse proxy (Nginx Proxy Manager, Caddy, Traefik…) that forwards to
`http://localhost:2368` and sets `X-Forwarded-Proto: https`. Without that header Ghost keeps
redirecting to https (an endless redirect loop).
</details>

## 3. Create your account right away

Open **https://write.mzermeno.com/ghost** and create the owner account (your name, email, a strong
password). Until you do, anyone who finds the address could claim the site, so do this right after
step 2.

## 4. Set Ghost up as the blog's backend

In Ghost Admin:

1. **Posts**: delete the sample post *Coming soon* that Ghost creates.
2. **Settings → Membership → Access**:
   - *Who should be able to browse your site?* → **Private** (any access code). This hides
     Ghost's own public site and keeps search engines out, so posts are only read on
     mzermeno.com/blog. The Content API and images keep working.
   - *Who should be able to subscribe to your site?* → **Nobody** (no sign-ups or newsletters).
3. **Settings → Analytics**: turn off **Outbound link tagging**, otherwise Ghost adds
   `?ref=write.mzermeno.com` to every link in your posts.
4. **Settings → Integrations → Add custom integration**, name it `Portfolio`, and copy the
   **Content API key**.

Check that the API answers from the internet (should print JSON):

```bash
curl "https://write.mzermeno.com/ghost/api/content/posts/?key=YOUR_CONTENT_KEY&limit=1"
```

## 5. Connect the portfolio and deploy it

In the portfolio repo, create `.env.local` (git-ignored; see `.env.example`):

```bash
VITE_GHOST_URL=https://write.mzermeno.com
VITE_GHOST_CONTENT_API_KEY=your-content-api-key
```

Then `npm run build` and upload **everything in `dist/`** to Hostinger, including the hidden
`.htaccess` file. It is what makes addresses like `mzermeno.com/blog/my-post` load the site instead
of a 404. The green **Blog** button only appears in builds that have both values set.

The Content API key can only read published posts, so it is meant to be public.

## Writing posts

| On the blog | In Ghost |
| --- | --- |
| Banner on the card and above the article | **Feature image** (the "+ Add feature image" link above the title). Wide images work best, about 2000×1000. |
| YouTube video | Paste a YouTube link on an empty line, or **+ → YouTube**. |
| Images | Drag them in. The card's toolbar sets regular, wide or full width. **+ → Gallery** for side-by-side images. |
| Filters on /blog | **Tags** in post settings. Tags starting with `#` are private and never shown. |
| Subtitle and card text | **Excerpt** in post settings (Ghost uses the first paragraph if empty). |
| Big card at the top of /blog | **Feature this post** in post settings (otherwise the newest post). |

Publishing (or **Update** on a published post) shows up on mzermeno.com/blog on the next page load.
Ghost's **Preview** button shows Ghost's own theme, not the portfolio. Callouts, toggles,
bookmarks, buttons, code, uploaded video/audio and file cards are all styled on the portfolio.

## Optional hardening

**Sign-in codes by email.** Once email works (sign out, use **Forgot?** on the sign-in page, and
check the reset email arrives), set `STAFF_DEVICE_VERIFICATION=true` in `.env` and run `docker compose up -d`.
Ghost then emails a code whenever you sign in from a new device. Don't turn it on before email
works: sign-in fails with "Failed to send email" and you're locked out.

**Cloudflare Access in front of the admin.** Adds a Cloudflare login (email code, Google or GitHub)
before Ghost's own. In **Zero Trust → Access → Applications**, add two *self-hosted* applications:

1. `write.mzermeno.com` path `ghost`: policy **Allow**, include your email.
2. `write.mzermeno.com` path `ghost/api/content`: policy **Bypass**, include **Everyone**.
   Without this one the portfolio can no longer read posts.

Re-run the `curl` from step 4 afterwards: it must still print JSON, not a login page.

## Backups and updates

```bash
# database (posts, settings, users)
docker compose exec db sh -c 'exec mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" ghost' > ghost-$(date +%F).sql
# uploaded images and files
docker run --rm -v mzermeno-blog_ghost-content:/content -v "$PWD":/backup alpine \
  tar czf /backup/ghost-content-$(date +%F).tgz -C /content .
```

Ghost Admin → Settings → Import/Export → **Export** also gives a JSON copy of all posts.

Update Ghost (stays on version 6.x; database migrations run on start):

```bash
docker compose pull && docker compose up -d
```

## Troubleshooting

- **/blog says "Couldn't load posts"**: run the `curl` from step 4. A Cloudflare error page means
  the tunnel can't reach Ghost (`docker compose ps`, then check the tunnel's URL). `401` means the
  key in `.env.local` is wrong; rebuild and redeploy after fixing it.
- **Endless redirects on write.mzermeno.com**: `GHOST_URL` must be exactly
  `https://write.mzermeno.com`, and requests must arrive with `X-Forwarded-Proto: https`
  (Cloudflare Tunnel does this already).
- **Changed `.env` but nothing happened**: `docker compose up -d` applies it; a plain restart doesn't.
