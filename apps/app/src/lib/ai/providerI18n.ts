/**
 * AI 平台介绍文字的多语言版本。
 * 简体中文就是 providers.ts 里的原文；繁體自动转换；这里只放 en / fr / es / ru / ar。
 * 平台品牌名（DeepSeek、Kimi 等）不翻译，只给中文名的平台加上常用外文名。
 */
import type { AiProvider } from './providers';

type Lang = 'en' | 'fr' | 'es' | 'ru' | 'ar';

interface ProviderText {
  name?: string;
  description?: string;
  note?: string;
  keyPlaceholder?: string;
  keyUrlLabel?: string;
  setup?: string[];
  presets?: { label: string; hint: string }[];
  routeLabels?: string[];
}

const NAMES: Record<string, string> = {
  qwen: 'Qwen (Tongyi)',
  doubao: 'Doubao',
  zhipu: 'Zhipu GLM',
  xiaomi: 'Xiaomi MiMo',
  hunyuan: 'Tencent Hunyuan',
  qianfan: 'Baidu Qianfan',
  siliconflow: 'SiliconFlow',
};

const RU_NAMES: Record<string, string> = {
  qwen: 'Qwen (Tongyi)',
  doubao: 'Doubao',
  zhipu: 'Zhipu GLM',
  xiaomi: 'Xiaomi MiMo',
  hunyuan: 'Tencent Hunyuan',
  qianfan: 'Baidu Qianfan',
  siliconflow: 'SiliconFlow',
};

const T: Record<Lang, Record<string, ProviderText>> = {
  en: {
    deepseek: { description: 'DeepSeek: strong in Chinese, low prices' },
    qwen: { description: 'Alibaba Cloud Model Studio (DashScope)' },
    doubao: {
      description: 'ByteDance · Volcano Ark',
      keyPlaceholder: 'Volcano Ark API key',
      note: 'For the model, enter the model name or the inference endpoint ID (ep-...) from the Ark console',
    },
    kimi: { description: 'Moonshot AI' },
    zhipu: { description: 'Zhipu AI open platform' },
    xiaomi: {
      description: 'Xiaomi’s large models · MiMo open platform',
      keyPlaceholder: 'sk-... (pay as you go) or tp-... (Token Plan)',
      note: 'Pay-as-you-go keys start with sk-. Token Plan keys start with tp- and automatically use the plan’s own address.',
      routeLabels: ['Token Plan'],
    },
    hunyuan: { description: 'Tencent Cloud Hunyuan models' },
    qianfan: { description: 'ERNIE models · Qianfan platform' },
    minimax: { description: 'MiniMax open platform' },
    siliconflow: { description: 'One key for many open-source models' },
    openai: { description: 'The models behind ChatGPT' },
    anthropic: { description: 'Anthropic Claude' },
    gemini: { description: 'Google Gemini' },
    openrouter: { description: 'Aggregator: one key for the world’s major models' },
    ollama: {
      description: 'Run open-source models on your own computer: free, no key needed',
      keyUrlLabel: 'Download Ollama',
      keyPlaceholder: 'Not needed for this computer or your local network',
      note: 'After entering the address, tap “Fetch models” and pick a downloaded model. When connecting from a phone, replace localhost with the computer’s local IP.',
      presets: [
        { label: 'This computer', hint: 'The web app and Ollama run on the same computer' },
        { label: 'Computer on my network', hint: 'Phone to computer: change 192.168.1.100 to your computer’s local IP' },
        { label: 'Ollama Cloud', hint: 'Nothing to install; create a key at ollama.com' },
      ],
      setup: [
        'Install Ollama on your computer (ollama.com/download), then run ollama pull qwen3 in a terminal to download a model (for Chinese, Qwen models or deepseek-r1 work well).',
        'If the web app and Ollama are on the same computer, the “This computer” address http://localhost:11434/v1 is all you need.',
        'On a phone: connect the phone and computer to the same Wi‑Fi, set the environment variable OLLAMA_HOST=0.0.0.0 on the computer and restart Ollama, then use http://<computer’s local IP>:11434/v1 (you can find the IP in the computer’s network settings). This lets any device on the network reach Ollama, so only do it on a Wi‑Fi you trust, and ideally use the computer’s firewall to allow only your phone’s IP on port 11434.',
        'If the web app is hosted at another address, also set OLLAMA_ORIGINS={origin} on the computer so only this site can access it (don’t use *, which lets any web page use your Ollama); an https page can only reach localhost.',
        'Prefer not to install anything? Choose “Ollama Cloud”, create a key at ollama.com/settings/keys, paste it here and pick a model ending in “cloud”.',
      ],
    },
    custom: {
      name: 'Custom',
      description: 'Any OpenAI-compatible API (proxies, LM Studio, etc.)',
      note: 'Enter the API address up to /v1, e.g. https://example.com/v1',
    },
  },
  fr: {
    deepseek: { description: 'DeepSeek : très bon en chinois, prix bas' },
    qwen: { description: 'Alibaba Cloud Model Studio (DashScope)' },
    doubao: {
      description: 'ByteDance · Volcano Ark',
      keyPlaceholder: 'Clé API Volcano Ark',
      note: 'Pour le modèle, saisissez le nom du modèle ou l’ID du point d’inférence (ep-...) indiqué dans la console Ark',
    },
    kimi: { description: 'Moonshot AI' },
    zhipu: { description: 'Plateforme ouverte de Zhipu AI' },
    xiaomi: {
      description: 'Grands modèles de Xiaomi · plateforme MiMo',
      keyPlaceholder: 'sk-... (paiement à l’usage) ou tp-... (Token Plan)',
      note: 'Les clés à l’usage commencent par sk-. Les clés Token Plan commencent par tp- et utilisent automatiquement l’adresse dédiée de l’offre.',
      routeLabels: ['Token Plan'],
    },
    hunyuan: { description: 'Modèles Hunyuan de Tencent Cloud' },
    qianfan: { description: 'Modèles ERNIE · plateforme Qianfan' },
    minimax: { description: 'Plateforme ouverte MiniMax' },
    siliconflow: { description: 'Une seule clé pour de nombreux modèles open source' },
    openai: { description: 'Les modèles derrière ChatGPT' },
    anthropic: { description: 'Anthropic Claude' },
    gemini: { description: 'Google Gemini' },
    openrouter: { description: 'Agrégateur : une clé pour les grands modèles du monde entier' },
    ollama: {
      description: 'Faites tourner des modèles open source sur votre ordinateur : gratuit, sans clé',
      keyUrlLabel: 'Télécharger Ollama',
      keyPlaceholder: 'Inutile sur cet ordinateur ou le réseau local',
      note: 'Après avoir saisi l’adresse, touchez « Obtenir les modèles » et choisissez un modèle téléchargé. Depuis un téléphone, remplacez localhost par l’IP locale de l’ordinateur.',
      presets: [
        { label: 'Cet ordinateur', hint: 'L’application web et Ollama sont sur le même ordinateur' },
        { label: 'Ordinateur du réseau local', hint: 'Du téléphone vers l’ordinateur : remplacez 192.168.1.100 par l’IP locale de l’ordinateur' },
        { label: 'Ollama Cloud', hint: 'Rien à installer ; créez une clé sur ollama.com' },
      ],
      setup: [
        'Installez Ollama sur votre ordinateur (ollama.com/download), puis lancez ollama pull qwen3 dans un terminal pour télécharger un modèle (pour le chinois, les modèles Qwen ou deepseek-r1 conviennent bien).',
        'Si l’application web et Ollama sont sur le même ordinateur, l’adresse « Cet ordinateur » http://localhost:11434/v1 suffit.',
        'Sur un téléphone : connectez le téléphone et l’ordinateur au même Wi‑Fi, définissez la variable d’environnement OLLAMA_HOST=0.0.0.0 sur l’ordinateur et redémarrez Ollama, puis utilisez http://<IP locale de l’ordinateur>:11434/v1 (l’IP figure dans les réglages réseau de l’ordinateur). Tous les appareils du réseau pourront alors joindre Ollama : ne le faites que sur un Wi‑Fi de confiance et, idéalement, limitez le port 11434 à l’IP de votre téléphone avec le pare-feu de l’ordinateur.',
        'Si l’application web est hébergée à une autre adresse, définissez aussi OLLAMA_ORIGINS={origin} sur l’ordinateur pour n’autoriser que ce site (n’utilisez pas *, qui permettrait à n’importe quelle page d’utiliser votre Ollama) ; une page https ne peut joindre que localhost.',
        'Vous préférez ne rien installer ? Choisissez « Ollama Cloud », créez une clé sur ollama.com/settings/keys, collez-la ici et choisissez un modèle se terminant par « cloud ».',
      ],
    },
    custom: {
      name: 'Personnalisé',
      description: 'Toute API compatible OpenAI (relais, LM Studio, etc.)',
      note: 'Saisissez l’adresse de l’API jusqu’à /v1, par ex. https://example.com/v1',
    },
  },
  es: {
    deepseek: { description: 'DeepSeek: muy bueno en chino y económico' },
    qwen: { description: 'Alibaba Cloud Model Studio (DashScope)' },
    doubao: {
      description: 'ByteDance · Volcano Ark',
      keyPlaceholder: 'Clave API de Volcano Ark',
      note: 'En el modelo, escribe el nombre del modelo o el ID del punto de inferencia (ep-...) de la consola de Ark',
    },
    kimi: { description: 'Moonshot AI' },
    zhipu: { description: 'Plataforma abierta de Zhipu AI' },
    xiaomi: {
      description: 'Grandes modelos de Xiaomi · plataforma MiMo',
      keyPlaceholder: 'sk-... (pago por uso) o tp-... (Token Plan)',
      note: 'Las claves de pago por uso empiezan por sk-. Las de Token Plan empiezan por tp- y usan automáticamente la dirección propia del plan.',
      routeLabels: ['Token Plan'],
    },
    hunyuan: { description: 'Modelos Hunyuan de Tencent Cloud' },
    qianfan: { description: 'Modelos ERNIE · plataforma Qianfan' },
    minimax: { description: 'Plataforma abierta de MiniMax' },
    siliconflow: { description: 'Una sola clave para muchos modelos de código abierto' },
    openai: { description: 'Los modelos detrás de ChatGPT' },
    anthropic: { description: 'Anthropic Claude' },
    gemini: { description: 'Google Gemini' },
    openrouter: { description: 'Agregador: una clave para los principales modelos del mundo' },
    ollama: {
      description: 'Ejecuta modelos de código abierto en tu propio ordenador: gratis y sin clave',
      keyUrlLabel: 'Descargar Ollama',
      keyPlaceholder: 'No hace falta en este ordenador ni en tu red local',
      note: 'Después de escribir la dirección, toca «Obtener modelos» y elige un modelo descargado. Desde el móvil, cambia localhost por la IP local del ordenador.',
      presets: [
        { label: 'Este ordenador', hint: 'La web y Ollama están en el mismo ordenador' },
        { label: 'Ordenador de mi red', hint: 'Del móvil al ordenador: cambia 192.168.1.100 por la IP local del ordenador' },
        { label: 'Ollama Cloud', hint: 'Sin instalar nada; crea una clave en ollama.com' },
      ],
      setup: [
        'Instala Ollama en tu ordenador (ollama.com/download) y ejecuta ollama pull qwen3 en una terminal para descargar un modelo (para chino van bien los modelos Qwen o deepseek-r1).',
        'Si la web y Ollama están en el mismo ordenador, basta con la dirección «Este ordenador» http://localhost:11434/v1.',
        'En el móvil: conecta el móvil y el ordenador a la misma Wi‑Fi, define la variable de entorno OLLAMA_HOST=0.0.0.0 en el ordenador y reinicia Ollama; luego usa http://<IP local del ordenador>:11434/v1 (la IP aparece en los ajustes de red del ordenador). Así cualquier dispositivo de la red podrá acceder a Ollama: hazlo solo en una Wi‑Fi de confianza y, a ser posible, usa el cortafuegos del ordenador para permitir el puerto 11434 solo a la IP de tu móvil.',
        'Si la web está alojada en otra dirección, define también OLLAMA_ORIGINS={origin} en el ordenador para permitir solo este sitio (no uses *, que permitiría a cualquier página usar tu Ollama); una página https solo puede llegar a localhost.',
        '¿Prefieres no instalar nada? Elige «Ollama Cloud», crea una clave en ollama.com/settings/keys, pégala aquí y elige un modelo que termine en «cloud».',
      ],
    },
    custom: {
      name: 'Personalizado',
      description: 'Cualquier API compatible con OpenAI (intermediarios, LM Studio, etc.)',
      note: 'Escribe la dirección de la API hasta /v1, p. ej., https://example.com/v1',
    },
  },
  ru: {
    deepseek: { description: 'DeepSeek: силён в китайском, низкие цены' },
    qwen: { description: 'Alibaba Cloud Model Studio (DashScope)' },
    doubao: {
      description: 'ByteDance · Volcano Ark',
      keyPlaceholder: 'API-ключ Volcano Ark',
      note: 'В поле модели укажите имя модели или ID точки инференса (ep-...) из консоли Ark',
    },
    kimi: { description: 'Moonshot AI' },
    zhipu: { description: 'Открытая платформа Zhipu AI' },
    xiaomi: {
      description: 'Большие модели Xiaomi · платформа MiMo',
      keyPlaceholder: 'sk-... (оплата по факту) или tp-... (Token Plan)',
      note: 'Ключи с оплатой по факту начинаются с sk-. Ключи Token Plan начинаются с tp- и автоматически используют отдельный адрес тарифа.',
      routeLabels: ['Token Plan'],
    },
    hunyuan: { description: 'Модели Hunyuan от Tencent Cloud' },
    qianfan: { description: 'Модели ERNIE · платформа Qianfan' },
    minimax: { description: 'Открытая платформа MiniMax' },
    siliconflow: { description: 'Один ключ для множества открытых моделей' },
    openai: { description: 'Модели, на которых работает ChatGPT' },
    anthropic: { description: 'Anthropic Claude' },
    gemini: { description: 'Google Gemini' },
    openrouter: { description: 'Агрегатор: один ключ для ведущих моделей мира' },
    ollama: {
      description: 'Открытые модели на вашем компьютере: бесплатно и без ключа',
      keyUrlLabel: 'Скачать Ollama',
      keyPlaceholder: 'Не нужен для этого компьютера и локальной сети',
      note: 'Укажите адрес, нажмите «Получить список моделей» и выберите скачанную модель. С телефона замените localhost на локальный IP компьютера.',
      presets: [
        { label: 'Этот компьютер', hint: 'Веб-версия и Ollama на одном компьютере' },
        { label: 'Компьютер в моей сети', hint: 'С телефона на компьютер: замените 192.168.1.100 на локальный IP компьютера' },
        { label: 'Ollama Cloud', hint: 'Ничего устанавливать не нужно; создайте ключ на ollama.com' },
      ],
      setup: [
        'Установите Ollama на компьютер (ollama.com/download) и выполните в терминале ollama pull qwen3, чтобы скачать модель (для китайского хорошо подходят модели Qwen или deepseek-r1).',
        'Если веб-версия и Ollama на одном компьютере, достаточно адреса «Этот компьютер» http://localhost:11434/v1.',
        'С телефона: подключите телефон и компьютер к одной сети Wi‑Fi, задайте на компьютере переменную окружения OLLAMA_HOST=0.0.0.0 и перезапустите Ollama, затем укажите http://<локальный IP компьютера>:11434/v1 (IP есть в сетевых настройках компьютера). Тогда Ollama будет доступна всем устройствам в сети, поэтому делайте так только в доверенной Wi‑Fi и по возможности разрешите порт 11434 в брандмауэре компьютера только для IP вашего телефона.',
        'Если веб-версия размещена по другому адресу, задайте на компьютере ещё и OLLAMA_ORIGINS={origin}, чтобы доступ был только у этого сайта (не используйте *, иначе любая веб-страница сможет пользоваться вашей Ollama); страница по https может обращаться только к localhost.',
        'Не хотите ничего устанавливать? Выберите «Ollama Cloud», создайте ключ на ollama.com/settings/keys, вставьте его сюда и выберите модель с окончанием «cloud».',
      ],
    },
    custom: {
      name: 'Свой сервис',
      description: 'Любой API, совместимый с OpenAI (прокси, LM Studio и т. п.)',
      note: 'Укажите адрес API до /v1, например https://example.com/v1',
    },
  },
  ar: {
    deepseek: { description: 'DeepSeek: قوي في اللغة الصينية وأسعاره منخفضة' },
    qwen: { description: 'منصة Alibaba Cloud Model Studio (DashScope)' },
    doubao: {
      description: 'ByteDance · Volcano Ark',
      keyPlaceholder: 'مفتاح API لـ Volcano Ark',
      note: 'في خانة النموذج أدخل اسم النموذج أو معرّف نقطة الاستدلال (ep-...) من لوحة تحكم Ark',
    },
    kimi: { description: 'Moonshot AI' },
    zhipu: { description: 'منصة Zhipu AI المفتوحة' },
    xiaomi: {
      description: 'النماذج الكبيرة من Xiaomi · منصة MiMo',
      keyPlaceholder: 'sk-... (الدفع حسب الاستخدام) أو tp-... (Token Plan)',
      note: 'مفاتيح الدفع حسب الاستخدام تبدأ بـ sk-، ومفاتيح Token Plan تبدأ بـ tp- وتستخدم تلقائيًا عنوان الباقة الخاص.',
      routeLabels: ['Token Plan'],
    },
    hunyuan: { description: 'نماذج Hunyuan من Tencent Cloud' },
    qianfan: { description: 'نماذج ERNIE · منصة Qianfan' },
    minimax: { description: 'منصة MiniMax المفتوحة' },
    siliconflow: { description: 'مفتاح واحد لعدد كبير من النماذج مفتوحة المصدر' },
    openai: { description: 'النماذج التي يعمل بها ChatGPT' },
    anthropic: { description: 'Anthropic Claude' },
    gemini: { description: 'Google Gemini' },
    openrouter: { description: 'منصة تجميع: مفتاح واحد لأبرز النماذج في العالم' },
    ollama: {
      description: 'شغّل نماذج مفتوحة المصدر على حاسوبك: مجانًا ودون مفتاح',
      keyUrlLabel: 'تنزيل Ollama',
      keyPlaceholder: 'غير مطلوب على هذا الحاسوب أو الشبكة المحلية',
      note: 'بعد إدخال العنوان اضغط «جلب قائمة النماذج» واختر نموذجًا منزّلًا. عند الاتصال من الهاتف استبدل localhost بعنوان IP المحلي للحاسوب.',
      presets: [
        { label: 'هذا الحاسوب', hint: 'نسخة الويب وOllama على الحاسوب نفسه' },
        { label: 'حاسوب في شبكتي', hint: 'من الهاتف إلى الحاسوب: استبدل 192.168.1.100 بعنوان IP المحلي للحاسوب' },
        { label: 'Ollama Cloud', hint: 'لا حاجة إلى التثبيت؛ أنشئ مفتاحًا على ollama.com' },
      ],
      setup: [
        'ثبّت Ollama على حاسوبك (ollama.com/download)، ثم نفّذ ollama pull qwen3 في الطرفية لتنزيل نموذج (للغة الصينية تناسبك نماذج Qwen أو deepseek-r1).',
        'إذا كانت نسخة الويب وOllama على الحاسوب نفسه فيكفي عنوان «هذا الحاسوب» http://localhost:11434/v1.',
        'على الهاتف: صِل الهاتف والحاسوب بشبكة Wi‑Fi نفسها، واضبط متغير البيئة OLLAMA_HOST=0.0.0.0 على الحاسوب ثم أعد تشغيل Ollama، واستخدم http://<عنوان IP المحلي للحاسوب>:11434/v1 (تجد العنوان في إعدادات الشبكة على الحاسوب). بذلك يستطيع أي جهاز على الشبكة الوصول إلى Ollama، فافعل ذلك على شبكة Wi‑Fi موثوقة فقط، ويُفضّل أن تسمح عبر جدار حماية الحاسوب بالمنفذ 11434 لعنوان IP هاتفك فقط.',
        'إذا كانت نسخة الويب مستضافة على عنوان آخر فاضبط أيضًا OLLAMA_ORIGINS={origin} على الحاسوب للسماح لهذا الموقع فقط (لا تستخدم * لأنها تتيح لأي صفحة استخدام Ollama الخاص بك)؛ صفحة https لا يمكنها الوصول إلا إلى localhost.',
        'لا تريد تثبيت شيء؟ اختر «Ollama Cloud» وأنشئ مفتاحًا من ollama.com/settings/keys والصقه هنا، ثم اختر نموذجًا ينتهي بـ «cloud».',
      ],
    },
    custom: {
      name: 'مخصص',
      description: 'أي واجهة متوافقة مع OpenAI (وسيط، LM Studio، إلخ)',
      note: 'أدخل عنوان الواجهة حتى /v1، مثل https://example.com/v1',
    },
  },
};

/** 返回某语言下的平台信息（新对象，不改原数据） */
export function localizeProviderText(p: AiProvider, lang: Lang): AiProvider {
  const x = T[lang][p.id] ?? {};
  const name = x.name ?? (lang === 'ru' ? RU_NAMES[p.id] : NAMES[p.id]) ?? p.name;
  return {
    ...p,
    name,
    description: x.description ?? p.description,
    note: p.note ? (x.note ?? p.note) : undefined,
    keyPlaceholder: x.keyPlaceholder ?? p.keyPlaceholder,
    keyUrlLabel: p.keyUrlLabel ? (x.keyUrlLabel ?? p.keyUrlLabel) : undefined,
    setup: p.setup ? (x.setup ?? p.setup) : undefined,
    baseURLPresets: p.baseURLPresets?.map((pr, i) => ({ ...pr, ...(x.presets?.[i] ?? {}) })),
    keyRoutes: p.keyRoutes?.map((r, i) => ({ ...r, label: x.routeLabels?.[i] ?? r.label })),
  };
}
