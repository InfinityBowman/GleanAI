import { ChatPanel } from '@/components/chat/ChatPanel';
import { CanvasPanel } from '@/components/canvas/CanvasPanel';

export function WorkbenchLayout() {
  return (
    <div className='flex h-screen flex-col'>
      {/* Drag region for titlebar */}
      <div className='drag-region h-10 shrink-0' />

      <div className='flex min-h-0 flex-1'>
        {/* Chat panel - fixed width */}
        <div className='flex w-[420px] shrink-0 flex-col border-r border-border'>
          <ChatPanel />
        </div>

        {/* Canvas panel - fills remaining space */}
        <div className='flex min-w-0 flex-1 flex-col'>
          <CanvasPanel />
        </div>
      </div>
    </div>
  );
}
