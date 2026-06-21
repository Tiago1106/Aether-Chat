import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import TypingIndicator from './TypingIndicator';
import type { Components } from 'react-markdown';
import type { Message } from '@/types';

interface Props {
  message: Message;
  isTyping?: boolean;
}

const markdownComponents: Components = {
  p: ({ children }) => <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>,
  h1: ({ children }) => <h1 className="text-[18px] font-semibold text-text-primary mb-3 mt-1">{children}</h1>,
  h2: ({ children }) => <h2 className="text-[16px] font-semibold text-text-primary mb-2 mt-4 first:mt-0">{children}</h2>,
  h3: ({ children }) => <h3 className="text-[15px] font-semibold text-text-primary mb-2 mt-3 first:mt-0">{children}</h3>,
  strong: ({ children }) => <strong className="font-semibold text-text-primary">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  ul: ({ children }) => <ul className="list-disc pl-5 mb-3 flex flex-col gap-1">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-5 mb-3 flex flex-col gap-1">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  hr: () => <hr className="border-border my-4" />,
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2 hover:opacity-80 transition-opacity">
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-border pl-3 text-text-secondary italic my-3">{children}</blockquote>
  ),
  code: ({ children, className }) => {
    const isBlock = className?.startsWith('language-');
    if (isBlock) {
      return (
        <code className="block bg-bg-hover rounded-[8px] px-4 py-3 text-[13px] font-mono text-text-primary overflow-x-auto whitespace-pre">
          {children}
        </code>
      );
    }
    return (
      <code className="bg-bg-hover rounded px-1.5 py-0.5 text-[13px] font-mono text-text-primary">
        {children}
      </code>
    );
  },
  pre: ({ children }) => <pre className="mb-3 last:mb-0">{children}</pre>,
};

const MessageBubble = ({ message, isTyping = false }: Props) => {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end px-4">
        <div className="max-w-[70%] px-2 py-2 bg-user-bubble text-white text-[15px] leading-relaxed rounded-[12px] animate-fade-slide-in whitespace-pre-wrap">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start px-4 animate-fade-slide-in">
      <div className="flex-1 min-w-0 text-[15px] text-text-primary">
        {isTyping ? (
          <TypingIndicator />
        ) : (
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {message.content}
          </ReactMarkdown>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
