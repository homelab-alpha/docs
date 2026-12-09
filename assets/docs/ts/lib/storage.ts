// Settings in localStorage that still work for the current page when storage
// is not available (private mode, blocked storage): then a value lasts until
// the page is left. Used by the theme menu and the reading menu.
export interface Settings {
  read(key: string): string | null;
  write(key: string, value: string | null): void;
}

export function settings(): Settings {
  const memory = new Map<string, string | null>();
  return {
    read(key) {
      try {
        return localStorage.getItem(key);
      } catch {
        return memory.get(key) ?? null;
      }
    },
    write(key, value) {
      memory.set(key, value);
      try {
        if (value === null) {
          localStorage.removeItem(key);
        } else {
          localStorage.setItem(key, value);
        }
      } catch {
        // Storage is not available: the choice only lasts for this page.
      }
    },
  };
}
