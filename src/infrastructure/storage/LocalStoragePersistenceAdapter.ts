export class LocalStoragePersistenceAdapter {
  private static readonly memoryStore = new Map<string, string>();
  private readonly prefix: string;

  constructor(prefix: string = 'auracivic:') {
    this.prefix = prefix;
  }

  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  }

  private getPrefixedKey(key: string): string {
    return `${this.prefix}${key}`;
  }

  public getItem<T>(key: string, defaultValue?: T): T | null {
    const fullKey = this.getPrefixedKey(key);
    try {
      let raw: string | null = null;
      if (this.isBrowser()) {
        raw = window.localStorage.getItem(fullKey);
      } else {
        raw = LocalStoragePersistenceAdapter.memoryStore.get(fullKey) ?? null;
      }

      if (raw === null || raw === undefined) {
        return defaultValue ?? null;
      }
      return JSON.parse(raw) as T;
    } catch (err) {
      console.warn(`[LocalStoragePersistenceAdapter] Error reading key "${key}":`, err);
      return defaultValue ?? null;
    }
  }

  public setItem<T>(key: string, value: T): boolean {
    const fullKey = this.getPrefixedKey(key);
    try {
      const serialized = JSON.stringify(value);
      if (this.isBrowser()) {
        window.localStorage.setItem(fullKey, serialized);
      } else {
        LocalStoragePersistenceAdapter.memoryStore.set(fullKey, serialized);
      }
      return true;
    } catch (err) {
      console.warn(`[LocalStoragePersistenceAdapter] Quota or write error on "${key}":`, err);
      LocalStoragePersistenceAdapter.memoryStore.set(fullKey, JSON.stringify(value));
      return false;
    }
  }

  public removeItem(key: string): boolean {
    const fullKey = this.getPrefixedKey(key);
    try {
      if (this.isBrowser()) {
        window.localStorage.removeItem(fullKey);
      }
      LocalStoragePersistenceAdapter.memoryStore.delete(fullKey);
      return true;
    } catch {
      return false;
    }
  }

  public clear(): void {
    try {
      if (this.isBrowser()) {
        const toRemove: string[] = [];
        for (let i = 0; i < window.localStorage.length; i++) {
          const k = window.localStorage.key(i);
          if (k && k.startsWith(this.prefix)) {
            toRemove.push(k);
          }
        }
        toRemove.forEach((k) => window.localStorage.removeItem(k));
      }

      for (const k of LocalStoragePersistenceAdapter.memoryStore.keys()) {
        if (k.startsWith(this.prefix)) {
          LocalStoragePersistenceAdapter.memoryStore.delete(k);
        }
      }
    } catch (err) {
      console.warn('[LocalStoragePersistenceAdapter] Error clearing keys:', err);
    }
  }

  public has(key: string): boolean {
    const fullKey = this.getPrefixedKey(key);
    if (this.isBrowser()) {
      return window.localStorage.getItem(fullKey) !== null;
    }
    return LocalStoragePersistenceAdapter.memoryStore.has(fullKey);
  }

  public static createZustandStorage(prefix: string = 'auracivic:'): {
    getItem: (name: string) => string | null;
    setItem: (name: string, value: string) => void;
    removeItem: (name: string) => void;
  } {
    const adapter = new LocalStoragePersistenceAdapter(prefix);
    return {
      getItem: (name: string) => {
        const fullKey = adapter.getPrefixedKey(name);
        if (adapter.isBrowser()) {
          return window.localStorage.getItem(fullKey);
        }
        return LocalStoragePersistenceAdapter.memoryStore.get(fullKey) ?? null;
      },
      setItem: (name: string, value: string) => {
        const fullKey = adapter.getPrefixedKey(name);
        if (adapter.isBrowser()) {
          try {
            window.localStorage.setItem(fullKey, value);
            return;
          } catch {
            // Quota fallback
          }
        }
        LocalStoragePersistenceAdapter.memoryStore.set(fullKey, value);
      },
      removeItem: (name: string) => {
        adapter.removeItem(name);
      },
    };
  }
}
