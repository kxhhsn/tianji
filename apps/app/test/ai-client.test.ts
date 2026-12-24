import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AiError, isLocalNetworkURL, streamChat, testConnection, type AiConfig } from '@/lib/ai/client';

import { fetch as mockFetch } from './stubs/native';

const encoder = new TextEncoder();

/** 把一段内容切成几块返回，模拟网络分片（会切断汉字的 UTF-8 编码） */
function reply(body: string, { status = 200, chunk = 7 } = {}): Response {
  const bytes = encoder.encode(body);
  return new Response(
    new ReadableStream({
      start(c) {
        for (let i = 0; i < bytes.length; i += chunk) c.enqueue(bytes.slice(i, i + chunk));
        c.close();
      },
    }),
    { status },
  );
}
const sse = (...events: unknown[]) => events.map((e) => `data: ${typeof e === 'string' ? e : JSON.stringify(e)}\n\n`).join('');
const delta = (content: string | null, more: object = {}) => ({ choices: [{ delta: { content }, ...more }] });

const config: AiConfig = { providerId: 'custom', apiKey: 'sk-test', model: 'm', baseURL: 'https://ai.example.com/v1' };
const ask = (cfg: Partial<AiConfig> = {}) => {
  const deltas: string[] = [];
  return streamChat({ config: { ...config, ...cfg }, messages: [{ role: 'user', content: '你好' }], onDelta: (x) => deltas.push(x) }).then((text) => ({ text, deltas }));
};
const failure = (p: Promise<unknown>) =>
  p.then(
    () => expect.unreachable('应该报错'),
    (e: unknown) => {
      expect(e).toBeInstanceOf(AiError);
      return e as AiError;
    },
  );

beforeEach(() => mockFetch.mockReset());

/** 看起来像本机 / 局域网、实际会连到公网的写法 */
const DISGUISED = [
  'http://localhost:80@evil.com/v1',
  'http://localhost@evil.com/v1',
  'http://192.168.1.5:11434@evil.com/v1',
  'http://evil.com\\.local/v1',
  'http://evil.com\\@localhost/v1',
  'http://134744072/v1', // 8.8.8.8 的十进制
  'http://0x08080808/v1', // 十六进制
  'http://010.8.8.8/v1', // 八进制 010 = 8
  'http://localhost。evil.com/v1',
  'http://localhost%2eevil.com/v1',
  'http://10.0.0.1.evil.com/v1',
  'http://127.0.0.1.nip.io/v1',
];

describe('带 Key 的明文请求只能发往本机和局域网', () => {
  it('认得本机和局域网地址', () => {
    for (const url of [
      'http://localhost:11434/v1', 'http://LOCALHOST/v1', 'http://127.0.0.1:1234/v1', 'http://192.168.1.100:11434/v1',
      'http://10.0.0.8/v1', 'http://172.16.0.1/v1', 'http://172.31.255.1/v1', 'http://100.100.1.1/v1', 'http://169.254.1.1/v1',
      'http://mypc:11434/v1', 'http://my-pc.local/v1', 'http://nas.lan:8080', 'http://[::1]:11434/v1', 'http://[fd00::1]/v1', 'http://[fe80::1]/v1',
    ]) {
      expect(isLocalNetworkURL(url), url).toBe(true);
    }
  });

  it('公网地址、伪装成局域网的地址都不算', () => {
    for (const url of ['http://evil.com/v1', 'http://8.8.8.8/v1', 'http://172.32.0.1/v1', 'http://[2001:db8::1]/v1', 'http://', '', ...DISGUISED]) {
      expect(isLocalNetworkURL(url), url).toBe(false);
    }
  });

  it('伪装地址带 Key 时直接拒绝，一个请求都不发', async () => {
    for (const baseURL of ['http://evil.com/v1', ...DISGUISED]) {
      const e = await failure(ask({ baseURL }));
      expect(e.kind, baseURL).toBe('config');
    }
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('局域网 http、公网 https 正常发送', async () => {
    mockFetch.mockImplementation(async () => reply(sse(delta('好'), '[DONE]')));
    await ask({ baseURL: 'http://192.168.1.100:11434/v1' });
    await ask();
    expect(mockFetch.mock.calls.map(([url]) => url)).toEqual(['http://192.168.1.100:11434/v1/chat/completions', 'https://ai.example.com/v1/chat/completions']);
  });
});

describe('解析回复', () => {
  it('流式回复：分片切断汉字也不乱码，最后一行没有换行也算', async () => {
    mockFetch.mockResolvedValueOnce(reply(`${sse(delta('命盘'), delta('日主'))}data: ${JSON.stringify(delta('甲木'))}`));
    expect(await ask()).toEqual({ text: '命盘日主甲木', deltas: ['命盘', '日主', '甲木'] });
  });

  it('接口不理会 stream 参数、返回一整段普通 JSON，也能用', async () => {
    mockFetch.mockResolvedValueOnce(reply(JSON.stringify({ choices: [{ message: { role: 'assistant', content: '整段回复' }, finish_reason: 'stop' }] }, null, 2)));
    expect((await ask()).text).toBe('整段回复');
  });

  it('没有正文一律报错，不当成生成成功', async () => {
    const cases: [string, string][] = [
      [sse(delta(null), delta('', { finish_reason: 'stop' }), '[DONE]'), '没有写出内容'],
      [sse({ choices: [{ delta: { reasoning_content: '想了很久' } }] }, delta('', { finish_reason: 'length' })), '用在了思考上'],
      [sse(delta('', { finish_reason: 'content_filter' })), '拒绝回答'],
      [sse('[DONE]'), '没有写出内容'],
    ];
    for (const [body, message] of cases) {
      mockFetch.mockResolvedValueOnce(reply(body));
      const e = await failure(ask());
      expect(e.kind).toBe('empty');
      expect(e.message).toContain(message);
    }
  });

  it('地址填错、返回的是网页时提示检查地址', async () => {
    mockFetch.mockResolvedValueOnce(reply('<!DOCTYPE html>\n<html><body>Welcome</body></html>'));
    const e = await failure(ask());
    expect(e.kind).toBe('server');
    expect(e.message).toContain('检查地址');
  });

  it('流里、普通 JSON 里的错误都能认出来', async () => {
    const error = { error: { code: 'insufficient_quota', message: 'no money' } };
    for (const body of [sse(error), JSON.stringify(error)]) {
      mockFetch.mockResolvedValueOnce(reply(body));
      expect((await failure(ask())).kind).toBe('quota');
    }
  });

  it('测试连接：思考用完额度算连通，地址填错算失败', async () => {
    mockFetch.mockResolvedValueOnce(reply(sse(delta('', { finish_reason: 'length' }))));
    expect(await testConnection(config)).toMatchObject({ ok: true, reply: '' });
    mockFetch.mockResolvedValueOnce(reply('<html></html>'));
    expect(await testConnection(config)).toMatchObject({ ok: false });
  });

  it('中途停止报「已停止」', async () => {
    const ctl = new AbortController();
    mockFetch.mockImplementationOnce(async (_url, init) => {
      const stream = new ReadableStream({
        start(c) {
          c.enqueue(encoder.encode(sse(delta('写到一半'))));
          init?.signal?.addEventListener('abort', () => c.error(new DOMException('aborted', 'AbortError')));
        },
      });
      return new Response(stream);
    });
    const p = streamChat({ config, messages: [], signal: ctl.signal, onDelta: vi.fn(() => ctl.abort()) });
    expect((await failure(p)).kind).toBe('aborted');
  });
});
