import type { MiddlewareHandler } from 'astro'
import type {
  UndeviceAdapter,
  UndeviceAdapterFlags,
  UndeviceAdapterResult,
} from '../adapters/types.js'
import { undevice as core, type UndeviceExtensions, type UndeviceResult } from '../index.js'

/** Extend this interface in the application to declare its custom boolean flags. */
// biome-ignore lint/suspicious/noEmptyInterface: Public extension point for module augmentation.
export interface UndeviceCustomFlags {}

export type UndeviceMiddleware<T extends UndeviceExtensions = Record<never, never>> =
  UndeviceAdapter<MiddlewareHandler, T>

export type UndeviceMiddlewareFlags<T extends MiddlewareHandler> = UndeviceAdapterFlags<T>

declare global {
  namespace App {
    interface Locals {
      device: UndeviceAdapterResult<UndeviceCustomFlags>
    }
  }
}

/** Populate Astro.locals.device for the current request. */
export const undevice = <T extends UndeviceExtensions = Record<never, never>>(
  extensions?: T,
): UndeviceMiddleware<T> => {
  const { detect } = core(extensions)
  return (context, next) => {
    const input = context.isPrerendered ? {} : { headers: context.request.headers }
    context.locals.device = detect(input) as App.Locals['device']
    return next()
  }
}

/** Read the browser UA at call time, including on statically generated pages. */
export const detectClient = <T extends UndeviceExtensions = Record<never, never>>(
  extensions?: T,
): UndeviceResult<T> => {
  const userAgent = 'window' in globalThis ? globalThis.navigator?.userAgent : undefined
  return core(extensions).detect({ userAgent: userAgent ?? '' })
}
