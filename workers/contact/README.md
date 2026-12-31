# Contact form endpoint

A Cloudflare Worker behind the site's Contact form. It verifies the visitor's
[Turnstile](https://developers.cloudflare.com/turnstile/) token and emails the
message to a fixed inbox, with the visitor's address as Reply-To.

## Route

`POST /api/contact`, form data:

| Field                   | Limit           |
| ----------------------- | --------------- |
| `name`                  | 100 characters  |
| `email`                 | 254 characters  |
| `message`               | 5000 characters |
| `cf-turnstile-response` | Turnstile token |

Success answers `{ "ok": true }`. A refusal answers `{ "error": "..." }` with a
4xx or 5xx status, and the form shows the text. Each IP address gets 5 requests
per minute, counted per Cloudflare location. Requests that fill the hidden `reference_code` field are dropped.

## Configuration

| Name                  | Kind          | Value                                            |
| --------------------- | ------------- | ------------------------------------------------ |
| `FROM_ADDRESS`        | variable      | Sender, on the zone's own domain                 |
| `TURNSTILE_HOSTNAMES` | variable      | Hostnames a token may come from, comma separated |
| `TURNSTILE_SECRET`    | Worker secret | Secret key of the Turnstile widget               |
| `TO_ADDRESS`          | Worker secret | Recipient, a verified Email Routing destination  |

The site build reads the widget's public site key from the GitHub Actions
repository variable `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, and fails without it.

## Develop

```sh
cd workers/contact
cp .dev.vars.example .dev.vars
npx wrangler dev
```

`yarn dev` forwards `/api/contact` to the Worker on port 8787. Both sides use
Cloudflare's always-pass Turnstile test keys, and wrangler writes the email to a
local file instead of sending it.

## Deploy

Requirements:

- Email Routing active on `bitwise0x.com`, with `TO_ADDRESS` verified as a
  destination address
- A managed Turnstile widget for the hostname `bitwise0x.com`

The Worker goes live before the site build that shows the form.

```sh
cd workers/contact
npx wrangler secret put TURNSTILE_SECRET
npx wrangler secret put TO_ADDRESS
npx wrangler deploy
```
