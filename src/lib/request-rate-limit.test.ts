import { describe, expect, it } from 'vitest'
import { clearRequestLimit, consumeRequestLimit } from './request-rate-limit'

describe('request-rate-limit', () => {
  it('permite cinco solicitudes y bloquea la sexta', () => {
    const key = '127.0.0.1:5512345678'
    clearRequestLimit(key)
    for (let i = 0; i < 5; i++) {
      expect(consumeRequestLimit(key, 1000).allowed).toBe(true)
    }
    const blocked = consumeRequestLimit(key, 1000)
    expect(blocked.allowed).toBe(false)
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0)
    clearRequestLimit(key)
  })

  it('reinicia la ventana después de una hora', () => {
    const key = '127.0.0.2:5512345678'
    clearRequestLimit(key)
    for (let i = 0; i < 5; i++) consumeRequestLimit(key, 1000)
    expect(consumeRequestLimit(key, 1000 + 60 * 60 * 1000).allowed).toBe(true)
    clearRequestLimit(key)
  })
})
