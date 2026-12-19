/**
 * 支持的 AI 平台。
 *
 * kind = 'openai'：OpenAI 兼容接口（POST {baseURL}/chat/completions，SSE 流式）
 * kind = 'anthropic'：Claude，走官方 @anthropic-ai/sdk
 *
 * 模型名更新很快，这里的 suggestedModels 只是建议；UI 在用户填好 Key 后
 * 调用 listModels() 拉取平台实时模型列表，拉不到时允许手动输入。
 */
export type ProviderKind = 'openai' | 'anthropic';

export interface AiProvider {
  id: string;
  name: string;
  /** 一句话介绍，显示在平台列表 */
  description: string;
  kind: ProviderKind;
  baseURL: string;
  /** 首次选用时的默认模型；为空表示需要用户从列表中选或手填 */
  defaultModel: string;
  suggestedModels: string[];
  /** 申请 Key 的页面（本地模型为下载页） */
  keyUrl: string;
  /** keyUrl 按钮上的文字，默认「获取 Key」 */
  keyUrlLabel?: string;
  keyPlaceholder: string;
  /** 平台列表分组：国内 / 海外 / 本地模型 */
  region: 'cn' | 'global' | 'local';
  /** 允许用户改 baseURL（自定义平台必填） */
  editableBaseURL?: boolean;
  /** 额外提示，如“模型名填推理接入点 ID” */
  note?: string;
  /** API Key 可以不填（本地模型） */
  keyOptional?: boolean;
  /** 接口地址快捷选项（显示成一排可点的标签，点了填进地址框）；webUnsupported 的选项网页版不显示 */
  baseURLPresets?: { label: string; url: string; hint: string; webUnsupported?: boolean }[];
  /** 使用说明（分步骤，显示成可折叠的「怎么用」） */
  setup?: string[];
  /** 网页版不显示的使用说明步骤（setup 的下标，如只适用于网页版不可用的选项） */
  setupWebSkip?: number[];
  /** App 里不显示的说明步骤下标（如只和网页版有关的跨域设置） */
  setupNativeSkip?: number[];
  /**
   * 网页版不可用：平台服务器不允许浏览器跨域调用（CORS 预检不通过），网页里请求一定失败，
   * 网页版的平台列表里不显示（App 里正常可用）。2026-12 实测，见 docs/DEPLOY.md「AI 平台与网页版」。
   */
  webUnsupported?: boolean;
  /**
   * 按 Key 前缀自动切换接口地址（用户没改过地址时生效），
   * 如小米 MiMo 的 Token Plan 套餐 Key（tp-）要走单独的地址
   */
  keyRoutes?: { prefixes: string[]; baseURL: string; label: string }[];
}

export const AI_PROVIDERS: AiProvider[] = [
  {
    id: 'deepseek',
    name: 'DeepSeek',
    description: '深度求索，中文能力强、价格低',
    kind: 'openai',
    baseURL: 'https://api.deepseek.com',
    // 实测：flash 约 15 秒开始出字、30 秒写完详批；v4-pro 思考约 90 秒才开始出字
    defaultModel: 'deepseek-flash',
    suggestedModels: ['deepseek-flash', 'deepseek-v4-pro'],
    keyUrl: 'https://platform.deepseek.com/api_keys',
    keyPlaceholder: 'sk-...',
    region: 'cn',
  },
  {
    id: 'qwen',
    name: '通义千问',
    description: '阿里云百炼 DashScope',
    kind: 'openai',
    baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    defaultModel: 'qwen-plus',
    suggestedModels: ['qwen-max', 'qwen-plus', 'qwen-turbo'],
    keyUrl: 'https://bailian.console.aliyun.com/?apiKey=1',
    keyPlaceholder: 'sk-...',
    region: 'cn',
  },
  {
    id: 'doubao',
    name: '豆包',
    description: '字节跳动 · 火山方舟',
    kind: 'openai',
    baseURL: 'https://ark.cn-beijing.volces.com/api/v3',
    defaultModel: '',
    suggestedModels: [],
    keyUrl: 'https://console.volcengine.com/ark/region:ark+cn-beijing/apiKey',
    keyPlaceholder: '火山方舟 API Key',
    region: 'cn',
    note: '模型处填写方舟控制台中的模型名称或推理接入点 ID（ep-...）',
  },
  {
    id: 'kimi',
    name: 'Kimi',
    description: '月之暗面 Moonshot',
    kind: 'openai',
    baseURL: 'https://api.moonshot.cn/v1',
    defaultModel: '',
    suggestedModels: [],
    keyUrl: 'https://platform.moonshot.cn/console/api-keys',
    keyPlaceholder: 'sk-...',
    region: 'cn',
  },
  {
    id: 'zhipu',
    name: '智谱 GLM',
    description: '智谱 AI 开放平台',
    kind: 'openai',
    baseURL: 'https://open.bigmodel.cn/api/paas/v4',
    defaultModel: '',
    suggestedModels: [],
    keyUrl: 'https://bigmodel.cn/usercenter/proj-mgmt/apikeys',
    keyPlaceholder: 'API Key',
    region: 'cn',
    // 对话接口的 CORS 预检不返回 Access-Control-Allow-Origin
    webUnsupported: true,
  },
  {
    id: 'xiaomi',
    name: '小米 MiMo',
    description: '小米大模型 · Xiaomi MiMo 开放平台',
    kind: 'openai',
    baseURL: 'https://api.xiaomimimo.com/v1',
    // 2026-12 官方文档：mimo-v2.6-flash 最便宜、适合高频调用；pro 适合复杂任务；均默认开启思考
    defaultModel: 'mimo-v2.6-flash',
    suggestedModels: ['mimo-v2.6-flash', 'mimo-v2.6-pro', 'mimo-v2.6-pro-ultraspeed'],
    keyUrl: 'https://mimo.mi.com/platform/console/api-keys',
    keyPlaceholder: 'sk-...（按量付费）或 tp-...（Token Plan）',
    region: 'cn',
    note: '按量付费的 Key 以 sk- 开头；Token Plan 套餐的 Key 以 tp- 开头，会自动换成套餐专用地址。',
    keyRoutes: [{ prefixes: ['tp-', 'ttp-'], baseURL: 'https://token-plan-cn.xiaomimimo.com/v1', label: 'Token Plan 套餐' }],
  },
  {
    id: 'hunyuan',
    name: '腾讯混元',
    description: '腾讯云混元大模型',
    kind: 'openai',
    baseURL: 'https://api.hunyuan.cloud.tencent.com/v1',
    defaultModel: '',
    suggestedModels: [],
    keyUrl: 'https://console.cloud.tencent.com/hunyuan/api-key',
    keyPlaceholder: 'sk-...',
    region: 'cn',
    // CORS 预检（OPTIONS）返回 404
    webUnsupported: true,
  },
  {
    id: 'qianfan',
    name: '百度千帆',
    description: '文心大模型 · 千帆平台',
    kind: 'openai',
    baseURL: 'https://qianfan.baidubce.com/v2',
    defaultModel: '',
    suggestedModels: [],
    keyUrl: 'https://console.bce.baidu.com/iam/#/iam/apikey/list',
    keyPlaceholder: 'bce-v3/...',
    region: 'cn',
  },
  {
    id: 'minimax',
    name: 'MiniMax',
    description: 'MiniMax 开放平台',
    kind: 'openai',
    baseURL: 'https://api.minimaxi.com/v1',
    defaultModel: '',
    suggestedModels: [],
    keyUrl: 'https://platform.minimaxi.com/user-center/basic-information/interface-key',
    keyPlaceholder: 'API Key',
    region: 'cn',
  },
  {
    id: 'siliconflow',
    name: '硅基流动',
    description: '一个 Key 用多家开源模型',
    kind: 'openai',
    baseURL: 'https://api.siliconflow.cn/v1',
    defaultModel: '',
    suggestedModels: [],
    keyUrl: 'https://cloud.siliconflow.cn/account/ak',
    keyPlaceholder: 'sk-...',
    region: 'cn',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'ChatGPT 同源模型（需海外网络）',
    kind: 'openai',
    baseURL: 'https://api.openai.com/v1',
    defaultModel: '',
    suggestedModels: [],
    keyUrl: 'https://platform.openai.com/api-keys',
    keyPlaceholder: 'sk-...',
    region: 'global',
  },
  {
    id: 'anthropic',
    name: 'Claude',
    description: 'Anthropic Claude（需海外网络）',
    kind: 'anthropic',
    baseURL: 'https://api.anthropic.com',
    defaultModel: 'claude-opus-5-5',
    suggestedModels: ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5'],
    keyUrl: 'https://platform.claude.com/settings/keys',
    keyPlaceholder: 'sk-ant-...',
    region: 'global',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    description: 'Google Gemini（需海外网络）',
    kind: 'openai',
    baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai',
    defaultModel: '',
    suggestedModels: [],
    keyUrl: 'https://aistudio.google.com/apikey',
    keyPlaceholder: 'AIza...',
    region: 'global',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    description: '聚合平台，一个 Key 用全球主流模型',
    kind: 'openai',
    baseURL: 'https://openrouter.ai/api/v1',
    defaultModel: '',
    suggestedModels: [],
    keyUrl: 'https://openrouter.ai/keys',
    keyPlaceholder: 'sk-or-...',
    region: 'global',
  },
  {
    id: 'ollama',
    name: 'Ollama',
    description: '在自己电脑上跑开源模型，免费、不用 Key',
    kind: 'openai',
    baseURL: 'http://localhost:11434/v1',
    defaultModel: '',
    suggestedModels: [],
    keyUrl: 'https://ollama.com/download',
    keyUrlLabel: '下载 Ollama',
    keyPlaceholder: '本机/局域网不用填',
    region: 'local',
    editableBaseURL: true,
    keyOptional: true,
    note: '填好地址后点「获取模型列表」，选一个已下载的模型即可。手机连电脑时，地址里的 localhost 要换成电脑的局域网 IP。',
    baseURLPresets: [
      { label: '本机', url: 'http://localhost:11434/v1', hint: '网页版和 Ollama 在同一台电脑上' },
      { label: '局域网电脑', url: 'http://192.168.1.100:11434/v1', hint: '手机连电脑：把 192.168.1.100 改成电脑的局域网 IP' },
      // ollama.com 的接口不支持 CORS（预检返回 405），网页版不显示
      { label: 'Ollama 云端', url: 'https://ollama.com/v1', hint: '不用自己装，需要在 ollama.com 创建 Key', webUnsupported: true },
    ],
    // 第 5 步讲 Ollama 云端，网页版不显示；第 4 步讲网页跨域，App 里不显示（{origin} 换成本站网址）
    setupWebSkip: [4],
    setupNativeSkip: [3],
    setup: [
      '在电脑上安装 Ollama（ollama.com/download），打开终端运行 ollama pull qwen3 下载一个模型（中文推荐通义千问 qwen 系列或 deepseek-r1）。',
      '网页版和 Ollama 在同一台电脑上：接口地址用「本机」http://localhost:11434/v1 即可。',
      '手机上用：手机和电脑连同一个 Wi‑Fi；电脑上设置环境变量 OLLAMA_HOST=0.0.0.0 后重启 Ollama；接口地址填 http://电脑的局域网IP:11434/v1（电脑的 IP 在网络设置里能看到）。这样同一网络里的设备都能访问 Ollama，只在家里信得过的 Wi‑Fi 这样设置，最好用电脑防火墙只允许自己手机的 IP 访问 11434 端口。',
      '网页版部署在别的网址上时，还要在电脑上设置 OLLAMA_ORIGINS={origin}，只允许这个网站访问（不要设成 *，那样任何网页都能调用你的 Ollama）；https 网页只能连本机 localhost。',
      '不想自己装：选「Ollama 云端」，在 ollama.com/settings/keys 创建 Key 填进来，模型选带 cloud 的。',
    ],
  },
  {
    id: 'custom',
    name: '自定义',
    description: '任意 OpenAI 兼容接口（中转站、LM Studio 等）',
    kind: 'openai',
    baseURL: '',
    defaultModel: '',
    suggestedModels: [],
    keyUrl: '',
    keyPlaceholder: 'API Key',
    region: 'global',
    editableBaseURL: true,
    note: '接口地址填到 /v1 为止，例如 https://example.com/v1',
  },
];

export function getProvider(id: string): AiProvider | undefined {
  return AI_PROVIDERS.find((p) => p.id === id);
}

/**
 * 实际请求用的接口地址：用户填了就用用户的；没改过（为空或等于默认地址）时，
 * 按 Key 前缀匹配 keyRoutes（如小米 Token Plan）
 */
export function effectiveBaseURL(provider: AiProvider, baseURL: string | undefined, apiKey: string): string {
  let url = (baseURL?.trim() || provider.baseURL).replace(/\/+$/, '');
  // 用户常把完整接口粘进来：去掉末尾的 /chat/completions
  url = url.replace(/\/chat\/completions$/i, '');
  // Ollama 只填了 IP:端口 时自动补上 /v1
  if (provider.id === 'ollama' && /^https?:\/\/[^/]+$/i.test(url)) url += '/v1';
  if (url === provider.baseURL.replace(/\/+$/, '') && provider.keyRoutes) {
    const key = apiKey.trim();
    const route = provider.keyRoutes.find((r) => r.prefixes.some((p) => key.startsWith(p)));
    if (route) return route.baseURL;
  }
  return url;
}
