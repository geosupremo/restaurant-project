import type { EntryFilters } from '../types'

export const queryKeys = {
  entries: {
    all: ['entries'] as const,
    list: (filters?: EntryFilters) => ['entries', 'list', filters] as const,
    detail: (id: string) => ['entries', 'detail', id] as const,
  },
  profile: {
    me: ['profile', 'me'] as const,
  },
  tags: {
    all: ['tags'] as const,
  },
}
