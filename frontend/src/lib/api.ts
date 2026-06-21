import axios from 'axios';
import type { Model } from '@/types';

const API_URL = import.meta.env.VITE_API_URL as string;
export const TOKEN_STORAGE_KEY = 'aether_token';

export const apiClient = axios.create({ baseURL: API_URL });

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Auth ──────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  email: string;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export const authApi = {
  register: (email: string, password: string) =>
    apiClient.post<AuthResponse>('/auth/register', { email, password }).then((r) => r.data),

  login: (email: string, password: string) =>
    apiClient.post<AuthResponse>('/auth/login', { email, password }).then((r) => r.data),
};

// ─── Tipos de resposta ────────────────────────────────────────────────────────

export interface ConversationSummary {
  id: string;
  title: string;
  createdAt: string;
}

export interface MessageResponse {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  model?: string;
  createdAt: string;
}

export interface ConversationDetail extends ConversationSummary {
  messages: MessageResponse[];
}

// ─── CRUD de conversas ────────────────────────────────────────────────────────

export const conversationsApi = {
  create: (title: string) =>
    apiClient.post<ConversationSummary>('/conversations', { title }).then((r) => r.data),

  list: () => apiClient.get<ConversationSummary[]>('/conversations').then((r) => r.data),

  get: (id: string) =>
    apiClient.get<ConversationDetail>(`/conversations/${id}`).then((r) => r.data),

  delete: (id: string) => apiClient.delete(`/conversations/${id}`),
};

// ─── Streaming SSE ────────────────────────────────────────────────────────────

interface MessageParam {
  role: 'user' | 'assistant';
  content: string;
}

export async function streamChat(
  conversationId: string,
  messages: MessageParam[],
  model: Model,
  onChunk: (text: string) => void,
  onDone: () => void,
  signal?: AbortSignal,
): Promise<void> {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const response = await fetch(`${API_URL}/chat/stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ conversationId, messages, model }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Erro HTTP: ${response.status}`);
  }

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6);
        if (data === '[DONE]') {
          onDone();
          return;
        }
        try {
          const parsed = JSON.parse(data) as { text?: string };
          if (parsed.text) onChunk(parsed.text);
        } catch {
          // ignorar linhas malformadas
        }
      }
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return;
    throw err;
  }

  onDone();
}
