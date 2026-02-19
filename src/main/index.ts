import { app, BrowserWindow } from 'electron';
import { createMainWindow } from './window';

// macOS packaged apps inherit a minimal PATH.
// Augment with common tool directories so claude CLI is found.
const extraPaths = ['/opt/homebrew/bin', '/opt/homebrew/sbin', '/usr/local/bin', '/usr/local/sbin'];
const currentPath = process.env.PATH || '';
const currentParts = new Set(currentPath.split(':'));
const newParts = extraPaths.filter(p => !currentParts.has(p));
if (newParts.length > 0) {
  process.env.PATH = [...newParts, currentPath].join(':');
}

import { registerAllHandlers } from './ipc';
import { FileService } from './services/FileService';
import { AgentService } from './services/AgentService';

const fileService = new FileService();
const agentService = new AgentService();

app.whenReady().then(() => {
  registerAllHandlers({ fileService, agentService });

  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  agentService.shutdown();
});
