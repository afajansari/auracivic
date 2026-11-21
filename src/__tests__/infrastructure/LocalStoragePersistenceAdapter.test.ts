import { beforeEach, describe, expect, it } from 'vitest';
import { LocalStoragePersistenceAdapter } from '../../infrastructure/storage/LocalStoragePersistenceAdapter';

describe('LocalStoragePersistenceAdapter', () => {
  let adapter: LocalStoragePersistenceAdapter;

  beforeEach(() => {
    adapter = new LocalStoragePersistenceAdapter('test-auracivic:');
    adapter.clear();
  });

  it('stores and retrieves complex typed objects', () => {
    const profile = { name: 'Verma', count: 3 };
    const saved = adapter.setItem('profile', profile);
    expect(saved).toBe(true);

    const retrieved = adapter.getItem<{ name: string; count: number }>('profile');
    expect(retrieved).toEqual(profile);
  });

  it('returns default value when key does not exist', () => {
    const res = adapter.getItem('nonexistent', { fallback: true });
    expect(res).toEqual({ fallback: true });
  });

  it('removes keys properly', () => {
    adapter.setItem('temp', 123);
    expect(adapter.has('temp')).toBe(true);
    adapter.removeItem('temp');
    expect(adapter.has('temp')).toBe(false);
  });

  it('provides a Zustand-compatible storage engine', () => {
    const zustandStorage = LocalStoragePersistenceAdapter.createZustandStorage('zustand-test:');
    zustandStorage.setItem('key1', 'value1');
    expect(zustandStorage.getItem('key1')).toBe('value1');
    zustandStorage.removeItem('key1');
    expect(zustandStorage.getItem('key1')).toBeNull();
  });
});
