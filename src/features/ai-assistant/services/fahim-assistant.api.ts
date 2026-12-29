import { store } from 'src/store';
import { CONFIG } from 'src/global-config';

// ----------------------------------------------------------------------

export interface SmartAssistantConfig {
  brainUrl: string;
  apiKey: string;
  tenantSlug: string;
  customAuthToken: string;
  customApiBaseUrl?: string;
  aiProvider: 'default' | 'groq' | 'openai';
  groqModel: string;
}

export interface ExecutedToolCall {
  name: string;
  args: Record<string, any>;
  result?: any;
}

export interface AssistantStatusEvent {
  stage: string;
  toolName?: string;
}

export interface SmartAssistantChatResponse {
  reply: string;
  sessionId: string;
  conversationId: string;
  messageId?: string | null;
  status: string;
  tokens?: number | null;
  toolCallsExecuted?: ExecutedToolCall[];
}

export interface ToolModuleSummary {
  module: string;
  count: number;
  sampleDescription: string;
}

export interface ChatMessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  conversationId?: string;
  messageId?: string | null;
  toolCalls?: ExecutedToolCall[];
  rating?: 'up' | 'down' | null;
  error?: boolean;
}

export interface SubmitFeedbackParams {
  sessionId: string;
  conversationId?: string;
  messageId?: string;
  rating: 'up' | 'down' | null;
  feedback?: string;
}

// ----------------------------------------------------------------------

const CONFIG_STORAGE_KEY = 'mrkoon_audit_fahim_config_v1';
const REQUEST_TIMEOUT_MS = 90_000;
const MRKOON_API_SEC = 'qJB0rGtIn5UB1xG03efyCp';

const DEFAULT_PRODUCTION_API_URL = 'https://api.mrkoonapp.com/apiAdmin';

export const DEFAULT_SMART_ASSISTANT_CONFIG: SmartAssistantConfig = {
  brainUrl: CONFIG.kaizech.brainUrl,
  apiKey: CONFIG.kaizech.apiKey,
  tenantSlug: CONFIG.kaizech.tenantSlug,
  customAuthToken: '',
  customApiBaseUrl: '',
  aiProvider: 'default',
  groqModel: 'openai/gpt-oss-20b',
};

export function loadSmartAssistantConfig(): SmartAssistantConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SMART_ASSISTANT_CONFIG };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SMART_ASSISTANT_CONFIG,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_SMART_ASSISTANT_CONFIG };
  }
}

export function saveSmartAssistantConfig(config: SmartAssistantConfig): void {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

export function getRuntimeAdminContext(config: SmartAssistantConfig) {
  const state = store.getState();
  const userState = state.user as any;

  const authToken = (
    config.customAuthToken ||
    userState?.token ||
    localStorage.getItem('accessToken') ||
    ''
  ).trim();

  const lang = localStorage.getItem('i18nextLng') || 'en';
  const globalCode = userState?.country?.global_code || '';

  const headers: Record<string, string> = {
    lang,
    api_sec: MRKOON_API_SEC,
  };

  if (globalCode) {
    headers.Country = globalCode;
    headers.country = globalCode;
  }

  return {
    authToken,
    apiBaseUrl: (config.customApiBaseUrl || '').trim() || CONFIG.serverUrl || DEFAULT_PRODUCTION_API_URL,
    headers,
    displayName: userState?.name || userState?.email || 'Mrkoon Admin',
    adminId: userState?.id ? String(userState.id) : 'admin',
    userName: userState?.name || '',
  };
}

function resolveBrainBaseUrl(brainUrl: string): string {
  return brainUrl.trim().replace(/\/+$/, '');
}

function buildChatPayload(
  message: string,
  sessionId: string,
  config: SmartAssistantConfig
): Record<string, any> {
  const runtime = getRuntimeAdminContext(config);

  const payload: Record<string, any> = {
    message,
    sessionId,
    channel: 'web',
    displayName: runtime.displayName,
    assistantSlug: 'admin',
    mode: 'admin_assistant',
    authToken: runtime.authToken || undefined,
    apiBaseUrl: runtime.apiBaseUrl,
    headers: runtime.headers,
    metadata: {
      app: 'mrkoon-audit',
      currentPath: typeof window !== 'undefined' ? window.location.pathname : '/dashboard',
    },
  };

  if (config.aiProvider !== 'default') {
    payload.aiProvider = config.aiProvider;
    if (config.aiProvider === 'groq' && config.groqModel) {
      payload.groqModel = config.groqModel;
    }
  }

  return payload;
}

// ----------------------------------------------------------------------

export async function fetchBrainToolModules(
  config: SmartAssistantConfig
): Promise<{ modules: ToolModuleSummary[]; totalEndpoints: number }> {
  const baseUrl = resolveBrainBaseUrl(config.brainUrl);
  const res = await fetch(`${baseUrl}/api/v1/tools/modules`, {
    method: 'GET',
    headers: {
      'x-api-key': config.apiKey,
      'x-tenant-slug': config.tenantSlug,
    },
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const json = await res.json();
  const modules: ToolModuleSummary[] = Array.isArray(json?.data) ? json.data : [];
  const totalEndpoints = modules.reduce((sum, m) => sum + (m.count || 0), 0);
  return { modules, totalEndpoints };
}

export async function sendAssistantMessage(
  message: string,
  sessionId: string,
  config: SmartAssistantConfig,
  externalSignal?: AbortSignal
): Promise<SmartAssistantChatResponse> {
  const baseUrl = resolveBrainBaseUrl(config.brainUrl);
  const payload = buildChatPayload(message, sessionId, config);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const onAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onAbort);

  try {
    const res = await fetch(`${baseUrl}/api/v1/channels/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'x-tenant-slug': config.tenantSlug,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.message || data?.error || `Request failed with status ${res.status}`);
    }

    return data as SmartAssistantChatResponse;
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener('abort', onAbort);
  }
}

export async function sendAssistantMessageStream(
  message: string,
  sessionId: string,
  config: SmartAssistantConfig,
  onStatus?: (status: AssistantStatusEvent) => void,
  externalSignal?: AbortSignal
): Promise<SmartAssistantChatResponse> {
  const baseUrl = resolveBrainBaseUrl(config.brainUrl);
  const payload = buildChatPayload(message, sessionId, config);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const onAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onAbort);

  try {
    const res = await fetch(`${baseUrl}/api/v1/channels/chat-stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        'x-api-key': config.apiKey,
        'x-tenant-slug': config.tenantSlug,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!res.ok || !res.body) {
      return await sendAssistantMessage(message, sessionId, config, externalSignal);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let finalResponse: SmartAssistantChatResponse | null = null;

    const processLine = (rawLine: string) => {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) return;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr) return;

      let evt: any;
      try {
        evt = JSON.parse(jsonStr);
      } catch {
        return;
      }

      if (evt?.event === 'STATUS' && evt.stage) {
        onStatus?.({
          stage: String(evt.stage),
          toolName: evt.toolName ? String(evt.toolName) : undefined,
        });
      } else if (evt?.event === 'DONE' && evt.meta) {
        const meta = evt.meta;
        finalResponse = {
          reply: meta.reply ?? meta.response ?? '',
          sessionId,
          conversationId: meta.conversationId ?? '',
          messageId: meta.messageId ?? null,
          status: meta.status ?? 'completed',
          tokens: meta.tokenUsage?.totalTokens ?? meta.tokens ?? null,
          toolCallsExecuted: Array.isArray(meta.toolCallsExecuted)
            ? meta.toolCallsExecuted
            : undefined,
        };
      } else if (evt?.event === 'ERROR') {
        throw new Error(evt.error || 'Assistant stream failed');
      }
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        processLine(line);
      }
    }

    if (buffer.trim()) {
      processLine(buffer);
    }

    if (finalResponse) {
      return finalResponse;
    }

    return await sendAssistantMessage(message, sessionId, config, externalSignal);
  } catch (err: any) {
    if (externalSignal?.aborted) {
      throw err;
    }
    // Fall back to standard non-streaming endpoint if streaming fails unexpectedly
    if (err?.message && err.message !== 'Assistant stream failed') {
      return sendAssistantMessage(message, sessionId, config, externalSignal);
    }
    throw err;
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener('abort', onAbort);
  }
}

export async function submitAssistantFeedback(
  params: SubmitFeedbackParams,
  config: SmartAssistantConfig
): Promise<void> {
  const baseUrl = resolveBrainBaseUrl(config.brainUrl);
  await fetch(`${baseUrl}/api/v1/channels/feedback`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.apiKey,
      'x-tenant-slug': config.tenantSlug,
    },
    body: JSON.stringify(params),
  });
}
