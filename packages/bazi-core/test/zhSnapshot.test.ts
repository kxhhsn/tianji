import { describe, expect, it } from 'vitest';
import { corpusTexts } from './corpus';

// 中文内容快照：做中英双语改造时，中文输出必须一字不变。
// 有意修改中文文案时，用 `npx vitest run -u` 更新快照并在提交里说明。
describe('中文内容快照', () => {
  it('所有内容函数的中文输出不变', async () => {
    await expect(JSON.stringify(corpusTexts(), null, 0).replace(/\],"/g, '],\n"')).toMatchFileSnapshot('./__snapshots__/zh-content.json');
  });
});
