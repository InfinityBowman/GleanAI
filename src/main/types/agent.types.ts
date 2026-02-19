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

export interface AgentSession {
  id: string;
  state: AgentState;
  pid?: number;
  cliSessionId?: string;
  model?: string;
  messages: AgentMessage[];
  cost: { inputTokens: number; outputTokens: number; totalCost: number; contextTokens: number };
  startedAt: number;
  completedAt?: number;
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
