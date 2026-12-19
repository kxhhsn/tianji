import { useEffect } from 'react';
import { Keyboard } from 'react-native';

/**
 * 弹层打开时收起键盘、让当前输入框失去焦点。
 * 安卓上如果输入框（如新建排盘表单里的「姓名」）在弹层打开时仍有焦点，
 * 弹层关闭后系统会把焦点还给它，键盘又弹出来盖住表单（2026-12 模拟器实测）。
 */
export function useDismissKeyboardOnOpen(visible: boolean): void {
  useEffect(() => {
    if (visible) Keyboard.dismiss();
  }, [visible]);
}
