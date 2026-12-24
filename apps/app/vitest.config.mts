import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// 只测 src/lib、src/store 里不碰界面的逻辑（AI 请求、清空数据、语言切换）。
// 原生模块用 test/stubs 里的替身，界面在浏览器和模拟器里测。
export default defineConfig({
  resolve: {
    alias: [
      { find: /^@\//, replacement: here('./src/') },
      { find: /^(react-native|expo|expo\/fetch|expo-localization|expo-secure-store)$/, replacement: here('./test/stubs/native.ts') },
      { find: '@react-native-async-storage/async-storage', replacement: here('./test/stubs/async-storage.ts') },
    ],
  },
  test: { include: ['test/**/*.test.ts'] },
});
