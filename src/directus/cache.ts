/**
 * Build-time promise cache that deduplicates concurrent and repeated Directus
 * requests so each collection or asset is fetched at most once per build.
 */
export class DirectusBuildCache {
  private readonly entries = new Map<string, Promise<unknown>>()

  getOrSet<T>(key: string, loader: () => Promise<T>): Promise<T> {
    const existing = this.entries.get(key)
    if (existing) {
      return existing as Promise<T>
    }

    const pending = Promise.resolve()
      .then(loader)
      .catch(error => {
        this.entries.delete(key)
        throw error
      })

    this.entries.set(key, pending)
    return pending
  }

  has(key: string): boolean {
    return this.entries.has(key)
  }

  delete(key: string): boolean {
    return this.entries.delete(key)
  }

  clear(): void {
    this.entries.clear()
  }

  get size(): number {
    return this.entries.size
  }
}

export function createDirectusCache(): DirectusBuildCache {
  return new DirectusBuildCache()
}

export const defaultDirectusCache = createDirectusCache()
