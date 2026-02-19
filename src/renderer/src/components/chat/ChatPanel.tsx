import { FileBar } from './FileBar';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';

export function ChatPanel() {
  return (
    <div className='flex h-full flex-col'>
      <FileBar />
      <div className='min-h-0 flex-1'>
        <MessageList />
      </div>
      <ChatInput />
    </div>
  );
}
