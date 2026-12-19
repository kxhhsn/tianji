/**
 * 多平台流式对话客户端。
 *
 * - OpenAI 兼容平台：fetch + SSE 手动解析（DeepSeek 等的 reasoning_content 单独回调）
 * - Claude：官方 @anthropic-ai/sdk，传入 expo/fetch 以支持原生端流式读取
 *
 * expo/fetch 在 Android/iOS 上支持 response.body 流式读取（RN 自带 fetch 不支持），Web 端即浏览器 fetch。
 */
import Anthropic from '@anthropic-ai/sdk';
import { fetch as expoFetch } from 'expo/fetch';
import { Platform } from 'react-native';

import { t } from '@/lib/i18n';

import { effectiveBaseURL, getProvider, type AiProvider } from './providers';

export interface AiConfig {
  providerId: string;
  apiKey: string;
  model: string;
  /** 仅自定义平台或用户覆盖时使用 */
  baseURL?: string;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface StreamChatOptions {
  config: AiConfig;
  messages: ChatMessage[];
  signal?: AbortSignal;
  /** 正文增量 */
  onDelta: (text: string) => void;
  /** 推理/思考过程增量（部分模型提供），可用于显示“思考中” */
  onReasoning?: (text: string) => void;
  maxTokens?: number;
  /** 测试注入用 */
  fetchImpl?: typeof globalThis.fetch;
}

export class AiError extends Error {
  constructor(
    message: string,
    public readonly kind: 'auth' | 'quota' | 'rate' | 'model' | 'network' | 'config' | 'aborted' | 'server',
    public readonly status?: number,
  ) {
    super(message);
  }
}

type FetchLike = typeof globalThis.fetch;
const defaultFetch = expoFetch as unknown as FetchLike;

function resolveProvider(config: AiConfig): { provider: AiProvider; baseURL: string } {
  const provider = getProvider(config.providerId);
  if (!provider) throw new AiError(t('ai.err.unknownProvider'), 'config');
  const baseURL = effectiveBaseURL(provider, config.baseURL, config.apiKey);
  if (!baseURL) throw new AiError(t('ai.err.baseURLRequired'), 'config');
  if (!/^https?:\/\//i.test(baseURL)) throw new AiError(t('ai.err.baseURLScheme'), 'config');
  if (!config.apiKey.trim() && !provider.keyOptional) throw new AiError(t('ai.err.keyRequired'), 'config');
  // http 不加密：只允许发往本机 / 局域网（如自己电脑上的 Ollama），带 Key 发往公网一律拒绝
  if (config.apiKey.trim() && /^http:\/\//i.test(baseURL) && !isLocalNetworkURL(baseURL)) {
    throw new AiError(t('ai.err.insecureHttp'), 'config');
  }
  return { provider, baseURL };
}

/** 本机、局域网、单段主机名、.local 等地址（不经过公网） */
export function isLocalNetworkURL(url: string): boolean {
  const host = url.match(/^[a-z]+:\/\/(\[[^\]]+\]|[^/:?#]+)/i)?.[1]?.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) return false;
  if (host === 'localhost' || host.endsWith('.localhost') || host === '::1') return true;
  if (/\.(local|lan|home\.arpa|internal)$/.test(host) || (!host.includes('.') && !host.includes(':'))) return true;
  if (/^(fc|fd)[0-9a-f]{2}:/.test(host) || host.startsWith('fe80:')) return true;
  const m = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return false;
  const [a, b] = [Number(m[1]), Number(m[2])];
  return (
    a === 127 ||
    a === 10 ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 169 && b === 254) ||
    (a === 100 && b >= 64 && b <= 127)
  );
}

/** 有 Key 才带 Authorization（本地 Ollama 不需要） */
function authHeaders(config: AiConfig): Record<string, string> {
  const key = config.apiKey.trim();
  return key ? { Authorization: `Bearer ${key}` } : {};
}

function friendlyError(status: number, body: string, model: string, providerId?: string): AiError {
  let detail = '';
  try {
    const j = JSON.parse(body);
    detail = j?.error?.message || j?.message || j?.error?.code || '';
  } catch {
    detail = body.slice(0, 200);
  }
  const lower = detail.toLowerCase();
  if (status === 401 || status === 403) return new AiError(t('ai.err.auth', { detail: detail || status }), 'auth', status);
  if (status === 402 || /insufficient|balance|quota|余额|欠费/.test(lower)) {
    return new AiError(t('ai.err.quota', { detail: detail || status }), 'quota', status);
  }
  if (status === 429) return new AiError(t('ai.err.rate'), 'rate', status);
  if (status === 404 || /model.*(not|exist|found)|模型/.test(lower)) {
    return new AiError(t('ai.err.model', { model }), 'model', status);
  }
  if (providerId === 'ollama' && /memory|out of memory|oom|显存|内存/i.test(detail)) {
    return new AiError(t('ai.err.ollamaMemory', { detail: detail.slice(0, 160) }), 'server', status);
  }
  if (status >= 500) {
    return new AiError(detail ? t('ai.err.serverDetail', { status, detail: detail.slice(0, 160) }) : t('ai.err.server', { status }), 'server', status);
  }
  return new AiError(detail ? t('ai.err.request', { detail }) : t('ai.err.requestStatus', { status }), 'server', status);
}

function wrapNetworkError(e: unknown, signal?: AbortSignal, providerId?: string): AiError {
  if (e instanceof AiError) return e;
  if (signal?.aborted || (e as Error)?.name === 'AbortError') return new AiError(t('ai.err.aborted'), 'aborted');
  const msg = (e as Error)?.message || String(e);
  if (providerId === 'ollama') {
    return new AiError(t('ai.err.ollamaNetwork', { detail: msg }), 'network');
  }
  // 网页版：浏览器里 fetch 抛 TypeError（Failed to fetch / Load failed）时看不出原因——
  // 断网、平台不允许跨域，或者 Key 错了但平台的错误响应没带跨域头（OpenAI、豆包实测如此）
  if (Platform.OS === 'web' && e instanceof TypeError) {
    return new AiError(t('ai.err.networkWeb', { detail: msg }), 'network');
  }
  return new AiError(t('ai.err.network', { detail: msg }), 'network');
}

// ───────────────────────── OpenAI 兼容 ─────────────────────────

async function streamOpenAI(opts: StreamChatOptions, baseURL: string): Promise<string> {
  const { config, messages, signal, onDelta, onReasoning } = opts;
  const fetchImpl = opts.fetchImpl ?? defaultFetch;
  let res: Response;
  try {
    res = await fetchImpl(`${baseURL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        ...authHeaders(config),
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        stream: true,
        ...(opts.maxTokens ? { max_tokens: opts.maxTokens } : {}),
      }),
      signal,
    });
  } catch (e) {
    throw wrapNetworkError(e, signal, config.providerId);
  }
  if (!res.ok) throw friendlyError(res.status, await res.text().catch(() => ''), config.model, config.providerId);
  if (!res.body) throw new AiError(t('ai.err.noStream'), 'network');

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let full = '';
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let nl: number;
      while ((nl = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, nl).trim();
        buffer = buffer.slice(nl + 1);
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (!data || data === '[DONE]') continue;
        let json: any;
        try {
          json = JSON.parse(data);
        } catch {
          continue;
        }
        if (json.error) throw friendlyError(json.error.code === 'insufficient_quota' ? 402 : 400, data, config.model, config.providerId);
        const delta = json.choices?.[0]?.delta;
        if (!delta) continue;
        const reasoning = delta.reasoning_content ?? delta.reasoning;
        if (reasoning && onReasoning) onReasoning(reasoning);
        if (delta.content) {
          full += delta.content;
          onDelta(delta.content);
        }
      }
    }
  } catch (e) {
    throw wrapNetworkError(e, signal, config.providerId);
  }
  return full;
}

async function listModelsOpenAI(config: AiConfig, baseURL: string, fetchImpl: FetchLike): Promise<string[]> {
  const res = await fetchImpl(`${baseURL}/models`, { headers: authHeaders(config) });
  if (!res.ok) throw friendlyError(res.status, await res.text().catch(() => ''), config.model, config.providerId);
  const json: any = await res.json();
  const list: any[] = json?.data ?? json?.models ?? [];
  return list
    .map((m) => (typeof m === 'string' ? m : m.id ?? m.name))
    .filter((id): id is string => typeof id === 'string')
    .map((id) => id.replace(/^models\//, ''))
    .filter((id) => !/embed|whisper|tts|dall-e|image|audio|rerank|moderation|vision-only/i.test(id))
    .sort();
}

// ───────────────────────── Claude（官方 SDK） ─────────────────────────

/** 支持服务端拒答回退（server-side fallback）的模型 */
const FALLBACK_MODELS = ['claude-fable-5-2', 'claude-fable-5-1', 'claude-opus-5-5', 'claude-opus-5', 'claude-sonnet-5-5'];
/** 第 5 代模型支持 output_config.effort */
const EFFORT_MODELS = /^claude-(fable|mythos|opus|sonnet|haiku)-5/;

function anthropicClient(config: AiConfig, baseURL: string, fetchImpl: FetchLike) {
  return new Anthropic({
    apiKey: config.apiKey.trim(),
    baseURL,
    // 用户在自己设备上填写自己的 Key，直连 Anthropic；不存在服务端密钥泄露问题
    dangerouslyAllowBrowser: true,
    fetch: fetchImpl,
    maxRetries: 1,
  });
}

async function streamAnthropic(opts: StreamChatOptions, baseURL: string): Promise<string> {
  const { config, messages, signal, onDelta } = opts;
  const client = anthropicClient(config, baseURL, opts.fetchImpl ?? defaultFetch);
  const system = messages.filter((m) => m.role === 'system').map((m) => m.content).join('\n\n');
  const turns = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));
  const useFallback = FALLBACK_MODELS.includes(config.model);

  let full = '';
  try {
    const stream = client.beta.messages.stream(
      {
        model: config.model,
        max_tokens: opts.maxTokens ?? 64000,
        ...(system ? { system } : {}),
        messages: turns,
        ...(EFFORT_MODELS.test(config.model) ? { output_config: { effort: 'medium' as const } } : {}),
        ...(useFallback ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
      },
      { signal },
    );
    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        full += event.delta.text;
        onDelta(event.delta.text);
      }
    }
    const final = await stream.finalMessage();
    if (final.stop_reason === 'refusal' && !full) {
      throw new AiError(t('ai.err.refusal'), 'server');
    }
  } catch (e) {
    if (e instanceof AiError) throw e;
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) {
      throw new AiError(t('ai.err.authShort'), 'auth', e.status);
    } else if (e instanceof Anthropic.NotFoundError) {
      throw new AiError(t('ai.err.model', { model: config.model }), 'model', 404);
    } else if (e instanceof Anthropic.RateLimitError) {
      throw new AiError(t('ai.err.rate'), 'rate', 429);
    } else if (e instanceof Anthropic.BadRequestError) {
      const msg = e.message || '';
      if (/credit|balance/i.test(msg)) throw new AiError(t('ai.err.quotaShort'), 'quota', 400);
      throw new AiError(t('ai.err.request', { detail: msg }), 'server', 400);
    } else if (e instanceof Anthropic.APIUserAbortError) {
      throw new AiError(t('ai.err.aborted'), 'aborted');
    } else if (e instanceof Anthropic.APIError && typeof e.status === 'number') {
      throw new AiError(t('ai.err.apiError', { status: e.status, detail: e.message }), 'server', e.status);
    }
    throw wrapNetworkError(e, signal);
  }
  return full;
}

// ───────────────────────── 对外接口 ─────────────────────────

/** 流式对话，返回完整文本 */
export async function streamChat(opts: StreamChatOptions): Promise<string> {
  const { provider, baseURL } = resolveProvider(opts.config);
  if (!opts.config.model.trim()) throw new AiError(t('ai.err.modelRequired'), 'config');
  return provider.kind === 'anthropic' ? streamAnthropic(opts, baseURL) : streamOpenAI(opts, baseURL);
}

/** 拉取平台可用模型列表 */
export async function listModels(config: AiConfig, fetchImpl: FetchLike = defaultFetch): Promise<string[]> {
  const { provider, baseURL } = resolveProvider(config);
  try {
    if (provider.kind === 'anthropic') {
      const client = anthropicClient(config, baseURL, fetchImpl);
      const ids: string[] = [];
      for await (const m of client.models.list()) ids.push(m.id);
      return ids;
    }
    return await listModelsOpenAI(config, baseURL, fetchImpl);
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) throw new AiError(t('ai.err.authShort'), 'auth', 401);
    throw wrapNetworkError(e, undefined, config.providerId);
  }
}

/** 测试连接：用一句极短的对话验证 Key、模型和网络 */
export async function testConnection(config: AiConfig): Promise<{ ok: true; reply: string; ms: number } | { ok: false; error: AiError }> {
  const t0 = Date.now();
  try {
    let reply = '';
    await streamChat({
      config,
      messages: [{ role: 'user', content: '请只回复两个字：你好' }],
      maxTokens: 2000,
      onDelta: (t) => (reply += t),
    });
    return { ok: true, reply: reply.trim().slice(0, 40), ms: Date.now() - t0 };
  } catch (e) {
    return { ok: false, error: e instanceof AiError ? e : wrapNetworkError(e, undefined, config.providerId) };
  }
}
