import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ChevronUp, Check, Square } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import type { Model } from '@/types';

const MAX_TEXTAREA_HEIGHT = 160;

const MODEL_LABELS: Record<Model, string> = {
  'claude-sonnet-4-6': 'Sonnet',
  'claude-haiku-4-5': 'Haiku',
};

const MODELS: Model[] = ['claude-sonnet-4-6', 'claude-haiku-4-5'];

interface Props {
  onSend: (content: string) => void;
  onStop: () => void;
  isStreaming: boolean;
  selectedModel: Model;
  onModelChange: (model: Model) => void;
}

const ChatInput = ({ onSend, onStop, isStreaming, selectedModel, onModelChange }: Props) => {
  const [value, setValue] = useState('');
  const [isModelOpen, setIsModelOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
  }, [value]);

  function handleSend(): void {
    if (!value.trim() || isStreaming) return;
    onSend(value);
    setValue('');
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>): void {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  const canSend = value.trim().length > 0;

  return (
    <div className="rounded-[var(--radius)] border border-border bg-bg-secondary focus-within:ring-1 focus-within:ring-accent flex flex-col">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Mensagem para Aether..."
        disabled={isStreaming}
        rows={1}
        className="resize-none bg-transparent px-4 pt-4 pb-2 text-[15px] text-text-primary placeholder:text-text-muted focus:outline-none w-full disabled:cursor-not-allowed"
        style={{ maxHeight: `${MAX_TEXTAREA_HEIGHT}px`, overflowY: 'auto' }}
        aria-label="Mensagem"
      />

      <div className="flex items-center justify-between px-3 pb-3 pt-1">
        <Popover open={isModelOpen} onOpenChange={setIsModelOpen}>
          <PopoverTrigger asChild>
            <button
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-3 py-1 text-[13px] font-medium text-text-secondary hover:bg-bg-hover transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-accent"
              aria-label="Selecionar modelo"
            >
              <span>{MODEL_LABELS[selectedModel]}</span>
              <ChevronUp className="w-3 h-3" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            className="w-44 p-1 bg-bg border border-border shadow-md"
            align="start"
            side="top"
          >
            {MODELS.map((model) => (
              <button
                key={model}
                onClick={() => {
                  onModelChange(model);
                  setIsModelOpen(false);
                }}
                className={cn(
                  'flex items-center justify-between w-full px-3 py-2 text-[14px] rounded-[8px] transition-colors duration-150 focus:outline-none',
                  model === selectedModel
                    ? 'text-text-primary bg-bg-hover'
                    : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary',
                )}
              >
                <span>{MODEL_LABELS[model]}</span>
                {model === selectedModel && <Check className="w-4 h-4 text-accent" />}
              </button>
            ))}
          </PopoverContent>
        </Popover>

        {isStreaming ? (
          <button
            onClick={onStop}
            aria-label="Parar geração"
            className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white transition-opacity duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-accent focus-visible:ring-offset-1"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
          </button>
        ) : (
          <button
            onClick={handleSend}
            disabled={!canSend}
            aria-label="Enviar mensagem"
            className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white transition-opacity duration-150 disabled:opacity-40 focus:outline-none focus-visible:ring-1 focus-visible:ring-accent focus-visible:ring-offset-1"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default ChatInput;
