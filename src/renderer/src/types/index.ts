export type AgentState =
  | 'starting'
  | 'connected'
  | 'working'
  | 'idle'
  | 'stopping'
  | 'error'
  | 'completed';

export type AgentMessageType =
  | 'user'
  | 'assistant_text'
  | 'thinking'
  | 'tool_use'
  | 'tool_result'
  | 'system'
  | 'error'
  | 'result';

export interface AgentMessage {
  id: string;
  type: AgentMessageType;
  timestamp: number;
  content: string;
  toolName?: string;
  toolInput?: string;
}

export interface AgentSessionInfo {
  id: string;
  state: AgentState;
  pid?: number;
  cliSessionId?: string;
  model?: string;
  cost: { inputTokens: number; outputTokens: number; totalCost: number; contextTokens: number };
  startedAt: number;
  completedAt?: number;
  messageCount: number;
}

export interface ColumnInfo {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'mixed';
  sample: string[];
}

export interface DataSchema {
  columns: ColumnInfo[];
  rowCount: number;
}

export interface ParsedData {
  fileName: string;
  filePath: string;
  rows: Record<string, unknown>[];
  schema: DataSchema;
}

declare global {
  interface Window {
    electron: import('../../preload/index').ElectronAPI;
  }
}
