# Astro

Astro 7 — необязательная зависимость. Импортируйте адаптер из `undevice/astro`.

## Серверный рендеринг

```ts
// src/middleware.ts
import { undevice } from 'undevice/astro'

export const onRequest = undevice()
```

Перед вызовом следующего обработчика middleware читает заголовки запроса,
включая подсказки CDN, и сохраняет отдельный неизменяемый результат.
Флаги доступны в серверной части страницы:

```astro
---
const { isMobile } = Astro.locals.device
---

<p>Мобильное устройство: {String(isMobile)}</p>
```

Для пользовательских флагов передайте расширения в `undevice()` и добавьте
их ключи в интерфейс `UndeviceCustomFlags` модуля `undevice/astro`.
Типы можно вывести с помощью `UndeviceMiddlewareFlags<typeof onRequest>`.

## Статические страницы

При сборке нет заголовков запроса посетителя, поэтому middleware устанавливает
флаг `isUnknown`. Вызовите `detectClient()` в браузере после рендеринга,
чтобы прочитать текущий `navigator.userAgent` без подсказок CDN.

```astro
<p id="device"></p>
<script>
  import { detectClient } from 'undevice/astro'

  const label = document.querySelector('#device')
  if (label) label.textContent = detectClient().isMobile ? 'Мобильное устройство' : 'Другое устройство'
</script>
```
