type Listener = () => void;
const listeners = new Set<Listener>();

export const sessionEvents = {
  /** Korumalı bir istek 401 döndüğünde istemci çağırır (AT-32). */
  emitUnauthorized(): void {
    listeners.forEach((listener) => listener());
  },
  /** Dinleyici ekler; kaldırma fonksiyonunu döndürür. */
  onUnauthorized(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};