# Astro

Astro 7 is an optional peer. Import the adapter from `undevice/astro`.

## Server-rendered routes

```ts
// src/middleware.ts
import { undevice } from 'undevice/astro'

export const onRequest = undevice()
```

The middleware reads request headers, including CDN hints, and sets a fresh
frozen result before calling the next handler. Read it in page frontmatter:

```astro
---
const { isMobile } = Astro.locals.device
---

<p>Mobile: {String(isMobile)}</p>
```

For custom flags, pass extensions to `undevice()` and extend
`UndeviceCustomFlags` in `undevice/astro` with the configured keys.
You can infer them with `UndeviceMiddlewareFlags<typeof onRequest>`.

## Static pages

There are no visitor headers during prerendering. The middleware sets
`isUnknown` at build time. Call `detectClient()` in a browser script after
rendering to read the current `navigator.userAgent` without CDN hints.

```astro
<p id="device"></p>
<script>
  import { detectClient } from 'undevice/astro'

  const label = document.querySelector('#device')
  if (label) label.textContent = detectClient().isMobile ? 'Mobile' : 'Other'
</script>
```
