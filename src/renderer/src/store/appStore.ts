import { create } from 'zustand';
import type { ParsedData, AgentSessionInfo, AgentMessage } from '@/types';

interface AppState {
  // Data state
  parsedData: ParsedData | null;
  setParsedData: (data: ParsedData | null) => void;

  // Agent state
  session: AgentSessionInfo | null;
  messages: AgentMessage[];
  streamingText: string;
  streamingThinking: string;

  setSession: (session: AgentSessionInfo | null) => void;
  appendMessage: (message: AgentMessage) => void;
  clearStream: () => void;
  appendStreamChunk: (delta: string) => void;
  clearStreamThinking: () => void;
  appendStreamThinkingChunk: (delta: string) => void;

  // Canvas state
  generatedHtml: string;
  previousHtml: string;
  showCode: boolean;

  setGeneratedHtml: (html: string) => void;
  setShowCode: (show: boolean) => void;

  // Reset
  resetSession: () => void;
}

export const useAppStore = create<AppState>(set => ({
  // Data state
  parsedData: null,
  setParsedData: data => set({ parsedData: data }),

  // Agent state
  session: null,
  messages: [],
  streamingText: '',
  streamingThinking: '',

  setSession: session => set({ session }),
  appendMessage: message =>
    set(state => ({ messages: [...state.messages, message] })),
  clearStream: () => set({ streamingText: '' }),
  appendStreamChunk: delta =>
    set(state => ({ streamingText: state.streamingText + delta })),
  clearStreamThinking: () => set({ streamingThinking: '' }),
  appendStreamThinkingChunk: delta =>
    set(state => ({ streamingThinking: state.streamingThinking + delta })),

  // Canvas state
  generatedHtml: '',
  previousHtml: '',
  showCode: false,

  setGeneratedHtml: html =>
    set(state => ({ generatedHtml: html, previousHtml: state.generatedHtml })),
  setShowCode: show => set({ showCode: show }),

  // Reset
  resetSession: () =>
    set({
      session: null,
      messages: [],
      streamingText: '',
      streamingThinking: '',
      generatedHtml: '',
      previousHtml: '',
    }),
}));
