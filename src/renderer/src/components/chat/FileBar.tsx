import { FileSpreadsheet, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/store/appStore';

export function FileBar() {
  const parsedData = useAppStore(s => s.parsedData);
  const setParsedData = useAppStore(s => s.setParsedData);

  const handleLoadFile = async () => {
    const result = await window.electron.file.pickAndParse();
    if (result) {
      setParsedData(result);
    }
  };

  return (
    <div className='no-drag flex items-center gap-2 border-b border-border px-3 py-2'>
      <Button variant='outline' size='sm' onClick={handleLoadFile} className='shrink-0'>
        <Upload className='mr-1.5 h-3.5 w-3.5' />
        Load File
      </Button>

      {parsedData && (
        <div className='flex min-w-0 items-center gap-1.5 overflow-hidden'>
          <FileSpreadsheet className='h-3.5 w-3.5 shrink-0 text-muted-foreground' />
          <span className='truncate text-xs font-medium'>{parsedData.fileName}</span>
          <Badge variant='secondary' className='shrink-0 text-[10px]'>
            {parsedData.schema.rowCount} rows
          </Badge>
          <Badge variant='secondary' className='shrink-0 text-[10px]'>
            {parsedData.schema.columns.length} cols
          </Badge>
        </div>
      )}
    </div>
  );
}
