import { Code } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/store/appStore';

export function CanvasToolbar() {
  const showCode = useAppStore(s => s.showCode);
  const setShowCode = useAppStore(s => s.setShowCode);
  const generatedHtml = useAppStore(s => s.generatedHtml);

  return (
    <div className='no-drag flex items-center justify-between border-b border-border px-3 py-1.5'>
      <span className='text-xs font-medium text-muted-foreground'>Canvas</span>

      {generatedHtml && (
        <Button
          variant={showCode ? 'secondary' : 'ghost'}
          size='sm'
          className='h-7 text-xs'
          onClick={() => setShowCode(!showCode)}
        >
          <Code className='mr-1 h-3 w-3' />
          Code
        </Button>
      )}
    </div>
  );
}
