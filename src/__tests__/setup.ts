import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock next/cache so 'use cache' and cacheLife() don't throw in vitest
vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
  unstable_cache: vi.fn((fn: (...args: unknown[]) => unknown) => fn),
}))
