import { useState, useRef, useCallback } from 'react';
import { Send, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/store/appStore';
import { buildSystemPrompt } from '@/lib/buildSystemPrompt';
import { cn } from '@/lib/utils';

export function ChatInput() {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const session = useAppStore(s => s.session);
  const parsedData = useAppStore(s => s.parsedData);
  const generatedHtml = useAppStore(s => s.generatedHtml);

  const isWorking = session?.state === 'working' || session?.state === 'starting';

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text) return;
    setInput('');

    if (!session) {
      // First message: start a new session
      const systemPrompt = buildSystemPrompt(parsedData?.schema ?? null, generatedHtml);
      await window.electron.agent.start(systemPrompt, text);
    } else {
      // Subsequent messages: include current canvas context
      let messageContent = text;
      if (generatedHtml) {
        messageContent = `${text}\n\n[Current canvas HTML for reference — iterate on this if relevant]\n\`\`\`html\n${generatedHtml}\n\`\`\``;
      }
      await window.electron.agent.sendMessage(messageContent);
    }
  }, [input, session, parsedData, generatedHtml]);

  const handleStop = useCallback(async () => {
    await window.electron.agent.stop();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isWorking) {
        handleSend();
      }
    }
  };

  return (
    <div className='no-drag border-t border-border p-3'>
      <div className='flex items-end gap-2'>
        <textarea
          ref={textareaRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            parsedData ? 'Ask Claude about your data...' : 'Load a file first, then ask away...'
          }
          rows={1}
          className={cn(
            'flex-1 resize-none rounded-md border border-input bg-background px-3 py-2 text-sm',
            'placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring',
            'max-h-32 min-h-[36px]',
          )}
          onInput={e => {
            const el = e.currentTarget;
            el.style.height = 'auto';
            el.style.height = Math.min(el.scrollHeight, 128) + 'px';
          }}
        />

        {isWorking ?
          <Button variant='destructive' size='icon' className='h-9 w-9 shrink-0' onClick={handleStop}>
            <Square className='h-4 w-4' />
          </Button>
        : <Button
            size='icon'
            className='h-9 w-9 shrink-0'
            onClick={handleSend}
            disabled={!input.trim()}
          >
            <Send className='h-4 w-4' />
          </Button>
        }
      </div>
    </div>
  );
}
