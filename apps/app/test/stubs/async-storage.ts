/** AsyncStorage 的内存替身 */
const data = new Map<string, string>();

const AsyncStorage = {
  getItem: async (k: string) => data.get(k) ?? null,
  setItem: async (k: string, v: string) => void data.set(k, v),
  removeItem: async (k: string) => void data.delete(k),
  getAllKeys: async () => [...data.keys()],
  multiRemove: async (keys: string[]) => keys.forEach((k) => data.delete(k)),
  clear: async () => data.clear(),
};

export default AsyncStorage;
