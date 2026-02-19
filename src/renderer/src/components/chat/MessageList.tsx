import { useEffect, useRef } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAppStore } from '@/store/appStore';
import { MarkdownRenderer } from './MarkdownRenderer';
import { cn } from '@/lib/utils';
import {
  User,
  Bot,
  Brain,
  Wrench,
  AlertCircle,
  Info,
  CheckCircle2,
} from 'lucide-react';
import type { AgentMessage } from '@/types';

function MessageIcon({ type }: { type: AgentMessage['type'] }) {
  switch (type) {
    case 'user':
      return <User className='h-3.5 w-3.5' />;
    case 'assistant_text':
      return <Bot className='h-3.5 w-3.5' />;
    case 'thinking':
      return <Brain className='h-3.5 w-3.5' />;
    case 'tool_use':
    case 'tool_result':
      return <Wrench className='h-3.5 w-3.5' />;
    case 'error':
      return <AlertCircle className='h-3.5 w-3.5' />;
    case 'system':
      return <Info className='h-3.5 w-3.5' />;
    case 'result':
      return <CheckCircle2 className='h-3.5 w-3.5' />;
  }
}

function MessageBubble({ message }: { message: AgentMessage }) {
  const isUser = message.type === 'user';
  const isThinking = message.type === 'thinking';
  const isSystem = message.type === 'system' || message.type === 'result';
  const isError = message.type === 'error';
  const isTool = message.type === 'tool_use' || message.type === 'tool_result';

  return (
    <div
      className={cn('flex gap-2 px-3 py-1.5', isUser && 'flex-row-reverse')}
    >
      <div
        className={cn(
          'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full',
          isUser && 'bg-primary text-primary-foreground',
          !isUser && !isError && 'bg-muted text-muted-foreground',
          isError && 'bg-destructive/20 text-destructive',
        )}
      >
        <MessageIcon type={message.type} />
      </div>
      <div
        className={cn(
          'min-w-0 max-w-[320px] rounded-lg px-3 py-2 text-sm',
          isUser && 'bg-primary text-primary-foreground',
          message.type === 'assistant_text' && 'bg-muted',
          isThinking && 'bg-muted/50 text-muted-foreground italic',
          isSystem && 'bg-transparent text-xs text-muted-foreground',
          isError && 'bg-destructive/10 text-destructive',
          isTool && 'bg-muted/50 font-mono text-xs',
        )}
      >
        {message.type === 'assistant_text' ?
          <MarkdownRenderer content={message.content} />
        : message.type === 'tool_use' ?
          <div>
            <span className='font-semibold'>{message.toolName}</span>
          </div>
        : <span className='whitespace-pre-wrap break-words'>{message.content}</span>}
      </div>
    </div>
  );
}

export function MessageList() {
  const messages = useAppStore(s => s.messages);
  const streamingText = useAppStore(s => s.streamingText);
  const streamingThinking = useAppStore(s => s.streamingThinking);
  const session = useAppStore(s => s.session);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText, streamingThinking]);

  const isEmpty = messages.length === 0 && !streamingText && !streamingThinking;

  return (
    <ScrollArea className='h-full'>
      <div className='flex flex-col gap-1 py-2'>
        {isEmpty && (
          <div className='flex flex-col items-center justify-center px-6 py-20 text-center'>
            <Bot className='mb-3 h-10 w-10 text-muted-foreground/40' />
            <p className='text-sm text-muted-foreground'>
              Load a data file and ask Claude to visualize it.
            </p>
          </div>
        )}

        {messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {/* Streaming thinking */}
        {streamingThinking && (
          <div className='flex gap-2 px-3 py-1.5'>
            <div className='mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground'>
              <Brain className='h-3.5 w-3.5' />
            </div>
            <div className='min-w-0 max-w-[320px] rounded-lg bg-muted/50 px-3 py-2 text-sm italic text-muted-foreground'>
              <span className='whitespace-pre-wrap break-words'>{streamingThinking}</span>
              <span className='animate-pulse'>|</span>
            </div>
          </div>
        )}

        {/* Streaming text */}
        {streamingText && (
          <div className='flex gap-2 px-3 py-1.5'>
            <div className='mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground'>
              <Bot className='h-3.5 w-3.5' />
            </div>
            <div className='min-w-0 max-w-[320px] rounded-lg bg-muted px-3 py-2 text-sm'>
              <MarkdownRenderer content={streamingText} />
              <span className='animate-pulse'>|</span>
            </div>
          </div>
        )}

        {/* Cost display */}
        {session && session.cost.totalCost > 0 && session.state === 'idle' && (
          <div className='px-3 py-1 text-center text-[10px] text-muted-foreground'>
            ${session.cost.totalCost.toFixed(4)}
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}
