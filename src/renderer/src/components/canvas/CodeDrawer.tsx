import { ScrollArea } from '@/components/ui/scroll-area';
import { useAppStore } from '@/store/appStore';

export function CodeDrawer() {
  const generatedHtml = useAppStore(s => s.generatedHtml);

  return (
    <div className='max-h-[40%] border-t border-border'>
      <ScrollArea className='h-full'>
        <pre className='p-3 text-xs leading-relaxed text-muted-foreground'>
          <code>{generatedHtml}</code>
        </pre>
      </ScrollArea>
    </div>
  );
}
