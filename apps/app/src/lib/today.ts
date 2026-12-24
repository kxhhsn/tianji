/**
 * 今天的日期（当天 0 点）。
 *
 * App 挂在后台过了夜、网页开着跨过零点，日期变了但界面不会自己重画。
 * 这里在回到前台时和每天零点各检查一次，日期变了就让用到它的页面刷新。
 *
 * 组件和 hook 里要取「今天」「今年」一律用 useToday()，不要直接写 new Date()：
 * React Compiler 会把它当成不变的值缓存，重新渲染也不会更新。事件回调里可以直接用 new Date()。
 */
import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

let today = startOfToday();
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function refresh() {
  const now = startOfToday();
  if (now.getTime() !== today.getTime()) {
    today = now;
    listeners.forEach((l) => l());
  }
  scheduleMidnight();
}

function scheduleMidnight() {
  clearTimeout(timer);
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
  timer = setTimeout(refresh, next.getTime() - now.getTime());
}

let appState: { remove: () => void } | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    // 网页上 AppState 对应标签页的显示 / 隐藏
    appState = AppState.addEventListener('change', (s) => {
      if (s === 'active') refresh();
    });
    refresh();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearTimeout(timer);
      appState?.remove();
    }
  };
}

const getToday = () => today;

export function useToday(): Date {
  return useSyncExternalStore(subscribe, getToday, getToday);
}
