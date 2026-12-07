import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuthStore } from '../app/stores/authStore'

const api = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}))

vi.mock('~/composables/useApi', () => ({ useApi: () => api }))

const unauthorized = () =>
  Object.assign(new Error('Unauthenticated'), { response: { status: 401 } })

describe('authStore', () => {
  let store: ReturnType<typeof useAuthStore>

  beforeEach(() => {
    vi.clearAllMocks()
    store = useAuthStore()
    store.token = null
    store.user = null
  })

  describe('login', () => {
    it('stores the token and marks the session as authenticated', async () => {
      api.post.mockResolvedValue({
        data: { token: 'jwt-abc', user: { id: 1, name: 'Admin', email: 'admin@test.com' } },
      })

      expect(store.isAuthenticated).toBe(false)

      await store.login({ email: 'admin@test.com', password: 'password' })

      expect(api.post).toHaveBeenCalledWith('/login', {
        email: 'admin@test.com',
        password: 'password',
      })
      expect(store.token).toBe('jwt-abc')
      expect(store.user?.name).toBe('Admin')
      expect(store.isAuthenticated).toBe(true)
    })

    it('rethrows and keeps the session empty on bad credentials', async () => {
      api.post.mockRejectedValue({ response: { status: 401, data: { message: 'Bad creds' } } })

      await expect(store.login({ email: 'a@b.c', password: 'x' })).rejects.toBeTruthy()

      expect(store.token).toBeFalsy()
      expect(store.isAuthenticated).toBe(false)
    })
  })

  describe('fetchUser', () => {
    it('hydrates the user from the API when a token exists', async () => {
      api.post.mockResolvedValue({ data: { token: 'jwt-abc', user: { id: 1 } } })
      await store.login({ email: 'a@b.c', password: 'x' })

      api.get.mockResolvedValue({ data: { id: 1, name: 'Admin' } })
      await store.fetchUser()

      expect(api.get).toHaveBeenCalledWith('/user')
      expect(store.user?.name).toBe('Admin')
    })

    it('is a no-op without a token (no request is fired)', async () => {
      await store.fetchUser()

      expect(api.get).not.toHaveBeenCalled()
    })

    it('clears the session when the token has expired (401)', async () => {
      api.post.mockResolvedValue({ data: { token: 'expired', user: { id: 1 } } })
      await store.login({ email: 'a@b.c', password: 'x' })

      api.get.mockRejectedValue(unauthorized())
      await store.fetchUser()

      expect(store.token).toBeNull()
      expect(store.user).toBeNull()
      expect(store.isAuthenticated).toBe(false)
    })
  })

  describe('logout', () => {
    it('clears the local session even if the API call fails', async () => {
      api.post.mockResolvedValue({ data: { token: 'jwt-abc', user: { id: 1 } } })
      await store.login({ email: 'a@b.c', password: 'x' })

      api.post.mockRejectedValue(new Error('network error'))
      await store.logout().catch(() => {})

      expect(api.post).toHaveBeenCalledWith('/logout')
      expect(store.token).toBeNull()
      expect(store.user).toBeNull()
      expect(store.isAuthenticated).toBe(false)
    })
  })
})
