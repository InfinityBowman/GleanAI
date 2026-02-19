import { registerFileHandlers } from './file.handler';
import { registerAgentHandlers } from './agent.handler';
import type { FileService } from '../services/FileService';
import type { AgentService } from '../services/AgentService';

export function registerAllHandlers(services: {
  fileService: FileService;
  agentService: AgentService;
}): void {
  registerFileHandlers(services.fileService);
  registerAgentHandlers(services.agentService);
}
