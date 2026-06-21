import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { conversationsApi, streamChat, type MessageResponse } from '@/lib/api';
import type { Conversation, Message, Model, Role } from '@/types';

function generateId(): string {
  return Math.random().toString(36).slice(2, 9);
}

function mapMessages(raw: MessageResponse[]): Message[] {
  return raw.map((m) => ({
    id: m.id,
    role: m.role as Role,
    content: m.content,
    model: m.model as Model | undefined,
    timestamp: new Date(m.createdAt),
  }));
}

export function useChat() {
  const queryClient = useQueryClient();

  const { data: conversationList = [] } = useQuery({
    queryKey: ['conversations'],
    queryFn: conversationsApi.list,
  });

  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeMessages, setActiveMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [selectedModel, setSelectedModel] = useState<Model>('claude-sonnet-4-6');
  const abortControllerRef = useRef<AbortController | null>(null);

  const conversations: Conversation[] = conversationList.map((c) => ({
    id: c.id,
    title: c.title,
    messages: c.id === activeId ? activeMessages : [],
    createdAt: new Date(c.createdAt),
  }));

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null;

  function newConversation(): void {
    setActiveId(null);
    setActiveMessages([]);
  }

  async function selectConversation(id: string): Promise<void> {
    if (id === activeId) return;
    const detail = await conversationsApi.get(id);
    const messages = mapMessages(detail.messages);
    setActiveId(id);
    setActiveMessages(messages);

    const lastModel = [...messages].reverse().find((m) => m.role === 'assistant' && m.model)?.model;
    if (lastModel) setSelectedModel(lastModel);
  }

  async function deleteConversation(id: string): Promise<void> {
    await conversationsApi.delete(id);
    if (activeId === id) {
      setActiveId(null);
      setActiveMessages([]);
    }
    queryClient.invalidateQueries({ queryKey: ['conversations'] });
  }

  async function sendMessage(content: string): Promise<void> {
    const trimmed = content.trim();
    if (!trimmed || isStreaming) return;

    // Criar conversa no banco se ainda não existe (lazy)
    let targetId = activeId;
    if (!targetId) {
      const conv = await conversationsApi.create(trimmed.slice(0, 40));
      targetId = conv.id;
      setActiveId(conv.id);
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    }

    // Optimistic update
    const aiMessageId = generateId();
    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: trimmed,
      timestamp: new Date(),
    };
    const aiMessage: Message = {
      id: aiMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      model: selectedModel,
    };

    // Captura mensagens existentes antes do setState
    const existingMessages = activeMessages;
    setActiveMessages((prev) => [...prev, userMessage, aiMessage]);

    setIsStreaming(true);
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const apiMessages = existingMessages
      .concat(userMessage)
      .map((m) => ({ role: m.role, content: m.content }));

    try {
      await streamChat(
        targetId,
        apiMessages,
        selectedModel,
        (text) => {
          setActiveMessages((prev) =>
            prev.map((m) => (m.id === aiMessageId ? { ...m, content: m.content + text } : m)),
          );
        },
        () => {
          setIsStreaming(false);
          // Atualiza o título na sidebar se for a primeira mensagem
          queryClient.invalidateQueries({ queryKey: ['conversations'] });
        },
        controller.signal,
      );
    } catch {
      setIsStreaming(false);
    }
  }

  function stopStreaming(): void {
    abortControllerRef.current?.abort();
    setIsStreaming(false);
  }

  return {
    conversations,
    activeId,
    activeConversation,
    isStreaming,
    selectedModel,
    setSelectedModel,
    newConversation,
    selectConversation,
    deleteConversation,
    sendMessage,
    stopStreaming,
  };
}
