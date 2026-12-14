# First-party analytics proxy

A Cloudflare Worker that serves the Umami Cloud tracker and its beacon endpoint
from the site origin under `/i/*`.

For the full integration (site config, tracking, acquisition), see
[`docs/umami-analytics.md`](../../docs/umami-analytics.md).

## Routes

| Request            | Upstream                   |
| ------------------ | -------------------------- |
| `GET  /i/e.js`     | `cloud.umami.is/script.js` |
| `POST /i/api/send` | `cloud.umami.is/api/send`  |

The tracker reads its beacon host from the `data-host-url` attribute and
appends `/api/send` to it, so with `umamiHostUrl` set to
`https://bitwise0x.com/i` the beacon lands on `/i/api/send`. The site also sets
`src` to `https://bitwise0x.com/i/e.js`.

The Worker forwards the visitor `User-Agent` and `x-umami-cache` headers. It
writes the `CF-Connecting-IP` value into `payload.ip` of the beacon body, which
Umami uses for geolocation.

## Deploy

```sh
cd workers/proxy
npx wrangler login          # or set CLOUDFLARE_API_TOKEN
npx wrangler deploy
```

The zone `bitwise0x.com` must be active in the Cloudflare account. The route in
`wrangler.toml` binds `bitwise0x.com/i/*` to this Worker.

## Verify

```sh
# script proxied (bytes match upstream)
curl -s https://bitwise0x.com/i/e.js | head -c 200
curl -s https://cloud.umami.is/script.js | head -c 200

# beacon endpoint reachable (a bare POST returns the same shape as upstream)
curl -si -X POST https://bitwise0x.com/i/api/send \
  -H 'Content-Type: application/json' \
  -d '{"type":"event","payload":{"website":"23e367e0-635e-4f0e-a5ab-4b2b41c8acc0","url":"/"}}'
```

Then set the site env vars and ship a `deploy:` commit (only commits whose
message contains `deploy:` rebuild the site):

```sh
gh variable set NEXT_UMAMI_SRC --body 'https://bitwise0x.com/i/e.js'
gh variable set NEXT_UMAMI_HOST_URL --body 'https://bitwise0x.com/i'
```

After the deploy, confirm the rendered tag:

```sh
curl -s https://bitwise0x.com/ | grep -oE 'data-host-url[^,}]*'
```
