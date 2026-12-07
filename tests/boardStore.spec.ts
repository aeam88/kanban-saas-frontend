import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useBoardStore } from '~/stores/boardStore'
import type { Board } from '~/types/kanban'

const api = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}))

vi.mock('~/composables/useApi', () => ({ useApi: () => api }))

const makeColumns = (): Board[] => [
  {
    id: 1,
    name: 'To Do',
    tasks: [
      { id: 10, title: 'Write specs', description: '', priority: 'high', position: 0 },
      { id: 11, title: 'Design UI', description: '', priority: 'low', position: 1 },
    ],
  },
  {
    id: 2,
    name: 'Done',
    tasks: [{ id: 12, title: 'Setup repo', description: '', priority: 'medium', position: 0 }],
  },
] as unknown as Board[]

// Array indexes are possibly `undefined` (noUncheckedIndexedAccess), so every
// access goes through a small helper that fails loudly instead of silently.
const required = <T,>(value: T | undefined, label: string): T => {
  if (value === undefined) throw new Error(`Expected ${label}`)
  return value
}

type ColumnLike = { tasks: { title: string; position: number }[] }

const titles = (column: ColumnLike | undefined) =>
  required(column, 'a column').tasks.map(t => t.title)

const positions = (column: ColumnLike | undefined) =>
  required(column, 'a column').tasks.map(t => t.position)

const titleAt = (tasks: { title: string }[] | undefined, index: number) =>
  required(tasks?.[index], `a task at index ${index}`).title

describe('boardStore', () => {
  let store: ReturnType<typeof useBoardStore>

  beforeEach(() => {
    vi.clearAllMocks()
    store = useBoardStore()
    store.columns = makeColumns()
  })

  describe('moveTask (optimistic)', () => {
    it('moves the task locally and reindexes positions', async () => {
      api.patch.mockResolvedValue({ data: {} })

      await store.moveTask(10, 1, 2, 0)

      expect(titles(store.columns[0])).toEqual(['Design UI'])
      expect(titles(store.columns[1])).toEqual(['Write specs', 'Setup repo'])
      expect(positions(store.columns[0])).toEqual([0])
      expect(positions(store.columns[1])).toEqual([0, 1])
    })

    it('sends the target column and index to the API', async () => {
      api.patch.mockResolvedValue({ data: {} })

      await store.moveTask(10, 1, 2, 0)

      expect(api.patch).toHaveBeenCalledWith('/tasks/10/move', {
        board_id: 2,
        position: 0,
      })
    })

    it('keeps moving tasks inside the same column', async () => {
      api.patch.mockResolvedValue({ data: {} })

      await store.moveTask(11, 1, 1, 0)

      expect(titles(store.columns[0])).toEqual(['Design UI', 'Write specs'])
      expect(positions(store.columns[0])).toEqual([0, 1])
    })

    it('rolls the whole board back when the API rejects', async () => {
      api.patch.mockRejectedValue(new Error('network down'))
      const original = JSON.parse(JSON.stringify(store.columns))

      await expect(store.moveTask(10, 1, 2, 0)).rejects.toThrow('network down')

      expect(store.columns).toEqual(original)
      expect(titles(store.columns[0])).toEqual(['Write specs', 'Design UI'])
      expect(titles(store.columns[1])).toEqual(['Setup repo'])
    })

    it('does nothing when the columns do not exist', async () => {
      await store.moveTask(10, 999, 2, 0)

      expect(api.patch).not.toHaveBeenCalled()
      expect(titles(store.columns[0])).toEqual(['Write specs', 'Design UI'])
    })
  })

  describe('deleteTask (optimistic)', () => {
    it('removes the task immediately', async () => {
      api.delete.mockResolvedValue({ data: {} })

      await store.deleteTask(10, 1)

      expect(titles(store.columns[0])).toEqual(['Design UI'])
      expect(api.delete).toHaveBeenCalledWith('/tasks/10')
    })

    it('restores the column when the API rejects', async () => {
      api.delete.mockRejectedValue(new Error('forbidden'))

      await expect(store.deleteTask(10, 1)).rejects.toThrow('forbidden')

      expect(titles(store.columns[0])).toEqual(['Write specs', 'Design UI'])
    })
  })

  describe('updateTask (optimistic)', () => {
    it('applies the patch locally before the API answers', async () => {
      api.put.mockResolvedValue({ data: {} })

      await store.updateTask(10, 1, { title: 'Write tests' })

      expect(titleAt(store.columns[0]?.tasks, 0)).toBe('Write tests')
      expect(api.put).toHaveBeenCalledWith('/tasks/10', { title: 'Write tests' })
    })

    it('reverts the task when the API rejects', async () => {
      api.put.mockRejectedValue(new Error('validation error'))

      await expect(store.updateTask(10, 1, { title: 'Nope' })).rejects.toThrow('validation error')

      expect(titleAt(store.columns[0]?.tasks, 0)).toBe('Write specs')
    })
  })

  describe('filteredColumns', () => {
    beforeEach(() => {
      store.columns = [
        {
          id: 1,
          name: 'Backlog',
          tasks: [
            { id: 1, title: 'Alpha', description: '', priority: 'low', position: 0 },
            { id: 2, title: 'Beta', description: 'mentions backend', priority: 'high', position: 1 },
            { id: 3, title: 'Gamma', description: '', priority: 'medium', position: 2 },
          ],
        },
      ] as unknown as Board[]
    })

    const filteredTitles = () => titles(store.filteredColumns[0])

    it('filters by title and by description', () => {
      store.searchQuery = 'alpha'
      expect(filteredTitles()).toEqual(['Alpha'])

      store.searchQuery = 'BACKEND'
      expect(filteredTitles()).toEqual(['Beta'])
    })

    it('filters by priority', () => {
      store.filterPriority = 'high'
      expect(filteredTitles()).toEqual(['Beta'])
    })

    it('sorts by priority without mutating the source column', () => {
      store.sortBy = 'priority'

      expect(filteredTitles()).toEqual(['Beta', 'Gamma', 'Alpha'])
      expect(titles(store.columns[0])).toEqual(['Alpha', 'Beta', 'Gamma'])
    })

    it('is fully reversible once the filters are cleared', () => {
      store.searchQuery = 'alpha'
      store.filterPriority = 'high'
      expect(store.isFiltering).toBe(true)

      store.searchQuery = ''
      store.filterPriority = null

      expect(store.isFiltering).toBe(false)
      expect(filteredTitles()).toEqual(['Alpha', 'Beta', 'Gamma'])
    })
  })
})
