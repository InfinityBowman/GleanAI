import { contextBridge, ipcRenderer } from 'electron';

const electronAPI = {
  file: {
    pickAndParse: () => ipcRenderer.invoke('file:pick-and-parse'),
  },

  agent: {
    start: (systemPrompt: string, message: string) =>
      ipcRenderer.invoke('agent:start', { systemPrompt, message }),
    sendMessage: (content: string) => ipcRenderer.invoke('agent:send-message', content),
    stop: () => ipcRenderer.invoke('agent:stop'),
    getSession: () => ipcRenderer.invoke('agent:get-session'),
    getMessages: () => ipcRenderer.invoke('agent:get-messages'),
  },

  on: {
    agentLaunched: (callback: (data: any) => void) => {
      const handler = (_: any, data: any) => callback(data);
      ipcRenderer.on('agent:launched', handler);
      return () => ipcRenderer.removeListener('agent:launched', handler);
    },
    agentStatusChanged: (callback: (data: any) => void) => {
      const handler = (_: any, data: any) => callback(data);
      ipcRenderer.on('agent:status-changed', handler);
      return () => ipcRenderer.removeListener('agent:status-changed', handler);
    },
    agentOutput: (callback: (data: any) => void) => {
      const handler = (_: any, data: any) => callback(data);
      ipcRenderer.on('agent:output', handler);
      return () => ipcRenderer.removeListener('agent:output', handler);
    },
    agentResult: (callback: (data: any) => void) => {
      const handler = (_: any, data: any) => callback(data);
      ipcRenderer.on('agent:result', handler);
      return () => ipcRenderer.removeListener('agent:result', handler);
    },
    agentStream: (callback: (data: any) => void) => {
      const handler = (_: any, data: any) => callback(data);
      ipcRenderer.on('agent:stream', handler);
      return () => ipcRenderer.removeListener('agent:stream', handler);
    },
    agentStreamThinking: (callback: (data: any) => void) => {
      const handler = (_: any, data: any) => callback(data);
      ipcRenderer.on('agent:stream-thinking', handler);
      return () => ipcRenderer.removeListener('agent:stream-thinking', handler);
    },
  },
};

contextBridge.exposeInMainWorld('electron', electronAPI);

export type ElectronAPI = typeof electronAPI;
