import type { APIContext, MiddlewareHandler } from 'astro'
import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest'
import { detectClient, type UndeviceMiddlewareFlags, undevice } from '../src/astro/index.js'

const context = (headers: Record<string, string>) =>
  ({
    request: new Request('https://example.org', { headers }),
    isPrerendered: false,
    locals: { other: true },
  }) as unknown as APIContext

describe('Astro middleware', () => {
  it('sets request-local flags before next and returns its response', async () => {
    const middleware = undevice({ isRawClient: ['curl'] })
    expectTypeOf(middleware).toExtend<MiddlewareHandler>()
    expectTypeOf<UndeviceMiddlewareFlags<typeof middleware>>().toEqualTypeOf<{
      readonly isRawClient: boolean
    }>()
    const first = context({ 'User-Agent': 'curl/8', 'Cf-Device-Type': 'tablet' })
    const second = context({ 'User-Agent': 'iPhone' })
    const response = new Response()
    const next = vi.fn(async () => {
      expect(first.locals).toMatchObject({
        other: true,
        device: { isTablet: true, isRawClient: true },
      })
      return response
    })
    expect(await middleware(first, next)).toBe(response)
    expect(next).toHaveBeenCalledOnce()
    await middleware(second, async () => response)
    expect(second.locals.device).toMatchObject({ isMobile: true, isRawClient: false })
    expect(first.locals.device.isTablet).toBe(true)
    expect(Object.isFrozen(first.locals.device)).toBe(true)
    expect(first.locals.device).not.toBe(second.locals.device)
  })

  it('does not access visitor headers during prerendering', async () => {
    const page = context({})
    Object.assign(page, { isPrerendered: true })
    Object.defineProperty(page, 'request', {
      get: () => {
        throw new Error('no visitor')
      },
    })
    await undevice()(page, async () => new Response())
    expect(page.locals.device.isUnknown).toBe(true)
  })
})

describe('detectClient', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('ignores server-side navigators', () => {
    vi.stubGlobal('navigator', { userAgent: 'iPhone' })
    expect(detectClient().isUnknown).toBe(true)
  })

  it('reads the current browser UA on every call and supports extensions', () => {
    vi.stubGlobal('window', globalThis)
    vi.stubGlobal('navigator', { userAgent: 'iPhone Example' })
    const mobile = detectClient({ isExample: ['example'] })
    expect(mobile.isMobile && mobile.isExample).toBe(true)
    vi.stubGlobal('navigator', { userAgent: 'Windows NT' })
    expect(detectClient().isDesktop).toBe(true)
    vi.stubGlobal('navigator', undefined)
    expect(detectClient().isUnknown).toBe(true)
  })
})
