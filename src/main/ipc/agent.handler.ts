import { ipcMain, BrowserWindow } from 'electron';
import type { AgentService } from '../services/AgentService';

export function registerAgentHandlers(agentService: AgentService): void {
  ipcMain.handle(
    'agent:start',
    async (_event, { systemPrompt, message }: { systemPrompt: string; message: string }) => {
      return agentService.startSession(systemPrompt, message);
    },
  );

  ipcMain.handle('agent:send-message', async (_event, content: string) => {
    agentService.sendMessage(content);
    return { success: true };
  });

  ipcMain.handle('agent:stop', async () => {
    await agentService.stopSession();
    return { success: true };
  });

  ipcMain.handle('agent:get-session', async () => {
    return agentService.getSession();
  });

  ipcMain.handle('agent:get-messages', async () => {
    return agentService.getMessages();
  });

  // Forward service events to renderer
  const events = [
    'agent:launched',
    'agent:status-changed',
    'agent:output',
    'agent:result',
    'agent:stream',
    'agent:stream-thinking',
  ];

  for (const event of events) {
    agentService.on(event, (data: any) => {
      const windows = BrowserWindow.getAllWindows();
      for (const win of windows) {
        win.webContents.send(event, data);
      }
    });
  }
}
