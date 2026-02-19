import { ipcMain } from 'electron';
import type { FileService } from '../services/FileService';

export function registerFileHandlers(fileService: FileService): void {
  ipcMain.handle('file:pick-and-parse', async () => {
    return fileService.pickAndParseFile();
  });
}
