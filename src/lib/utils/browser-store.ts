export function createBrowserStore<T>(key: string, fallback: T) {
  let value = fallback;
  const listeners = new Set<() => void>();

  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }

  const emit = () => {
    listeners.forEach((listener) => listener());
  };

  return {
    getSnapshot(): T {
      return value;
    },
    getServerSnapshot(): T {
      return fallback;
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    set(next: T | ((current: T) => T)) {
      value = typeof next === 'function' ? (next as (current: T) => T)(value) : next;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(value));
      }
      emit();
    },
  };
}
