import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import type { Message } from '@/types';

const SUGGESTIONS = [
  'Explique computação quântica',
  'Escreva um poema sobre o mar',
  'Como funciona o streaming de dados?',
  'Dicas para aprender TypeScript',
];

interface Props {
  messages: Message[];
  isStreaming: boolean;
  onSuggestionClick: (text: string) => void;
}

const MessageList = ({ messages, isStreaming, onSuggestionClick }: Props) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-6 px-4">
        <div className="text-center flex flex-col gap-1">
          <h2 className="text-[20px] font-semibold text-text-primary">Como posso ajudar?</h2>
          <p className="text-[14px] text-text-secondary">Escolha um modelo e comece a conversar</p>
        </div>
        <div className="flex flex-wrap gap-2 justify-center max-w-[420px]">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => onSuggestionClick(suggestion)}
              className="inline-flex items-center rounded-full border border-border bg-bg-secondary px-3 py-1.5 text-[13px] text-text-secondary hover:bg-bg-hover hover:text-text-primary transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-accent"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto py-6 flex flex-col gap-4">
      <div className="max-w-[720px] w-full mx-auto flex flex-col gap-4">
        {messages.map((message, index) => {
          const isLastMessage = index === messages.length - 1;
          const isTyping =
            isStreaming && isLastMessage && message.role === 'assistant' && message.content === '';
          return <MessageBubble key={message.id} message={message} isTyping={isTyping} />;
        })}
      </div>
      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;
