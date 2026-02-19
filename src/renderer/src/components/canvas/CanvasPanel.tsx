import { CanvasToolbar } from './CanvasToolbar';
import { SandboxCanvas } from './SandboxCanvas';
import { CodeDrawer } from './CodeDrawer';
import { useAppStore } from '@/store/appStore';

export function CanvasPanel() {
  const generatedHtml = useAppStore(s => s.generatedHtml);
  const showCode = useAppStore(s => s.showCode);
  const session = useAppStore(s => s.session);
  const isWorking = session?.state === 'working' || session?.state === 'starting';

  return (
    <div className='flex h-full flex-col'>
      <CanvasToolbar />

      <div className='relative min-h-0 flex-1'>
        <SandboxCanvas />

        {/* Loading overlay */}
        {isWorking && (
          <div className='absolute inset-0 flex items-center justify-center bg-background/50'>
            <div className='flex items-center gap-2 text-sm text-muted-foreground'>
              <div className='h-4 w-4 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent' />
              Claude is working...
            </div>
          </div>
        )}

        {/* Empty state */}
        {!generatedHtml && !isWorking && (
          <div className='absolute inset-0 flex items-center justify-center'>
            <p className='text-sm text-muted-foreground'>
              Visualizations will appear here
            </p>
          </div>
        )}
      </div>

      {showCode && <CodeDrawer />}
    </div>
  );
}
