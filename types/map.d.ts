declare global {
  interface Map<K, V> {
    getOrInsert(key: K, defaultValue: V): V;
  }
}

export {};
