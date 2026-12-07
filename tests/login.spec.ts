import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import LoginPage from '~/pages/login.vue'

const api = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}))

vi.mock('~/composables/useApi', () => ({ useApi: () => api }))

const DEMO_LABEL = 'Demo credentials'

describe('login page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the welcome header', async () => {
    const wrapper = await mountSuspended(LoginPage)

    expect(wrapper.find('h1').text()).toBe('Welcome back')
    expect(wrapper.text()).toContain('Sign in to manage your Kanban boards')
  })

  it('fills the form with the demo account when the key icon is clicked', async () => {
    const wrapper = await mountSuspended(LoginPage)

    const email = wrapper.find<HTMLInputElement>('input[type="email"]')
    const password = wrapper.find<HTMLInputElement>('input[type="password"]')
    expect(email.element.value).toBe('')

    await wrapper.find(`button[aria-label="${DEMO_LABEL}"]`).trigger('click')
    await nextTick()

    expect(email.element.value).toBe('admin@test.com')
    expect(password.element.value).toBe('password')
  })

  it('shows an error message when the API rejects the credentials', async () => {
    api.post.mockRejectedValue({ response: { status: 401 } })
    const wrapper = await mountSuspended(LoginPage)

    await wrapper.find(`button[aria-label="${DEMO_LABEL}"]`).trigger('click')
    await wrapper.find('form').trigger('submit')
    await vi.waitFor(() => {
      expect(wrapper.text()).toContain('Invalid credentials. Please try again.')
    })

    expect(api.post).toHaveBeenCalledWith('/login', {
      email: 'admin@test.com',
      password: 'password',
    })
  })

  it('keeps the credentials out of the page text (only revealed on hover)', async () => {
    const wrapper = await mountSuspended(LoginPage)

    expect(wrapper.text()).not.toContain('admin@test.com')
    expect(wrapper.text()).not.toContain('Demo access')
    expect(wrapper.find(`button[aria-label="${DEMO_LABEL}"]`).exists()).toBe(true)
  })
})
