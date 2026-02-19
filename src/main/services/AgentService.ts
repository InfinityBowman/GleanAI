import { EventEmitter } from 'events';
import { spawn, ChildProcess } from 'child_process';
import { randomUUID } from 'crypto';
import type { AgentSession, AgentMessage, AgentMessageType, AgentSessionInfo } from '../types/agent.types';

const SIGKILL_DELAY_MS = 5000;
const TOOL_RESULT_MAX_DISPLAY = 2000;

export class AgentService extends EventEmitter {
  private session: AgentSession | null = null;
  private process: ChildProcess | null = null;
  private stdoutBuffer = '';
  private messageCounter = 0;

  async startSession(systemPrompt: string, initialMessage: string): Promise<{ sessionId: string }> {
    // Stop any existing session
    if (this.session) {
      await this.stopSession();
    }

    const sessionId = randomUUID();
    this.session = {
      id: sessionId,
      state: 'starting',
      messages: [],
      cost: { inputTokens: 0, outputTokens: 0, totalCost: 0, contextTokens: 0 },
      startedAt: Date.now(),
    };
    this.stdoutBuffer = '';

    const args = [
      '-p',
      '--output-format',
      'stream-json',
      '--input-format',
      'stream-json',
      '--verbose',
      '--include-partial-messages',
      '--permission-mode',
      'plan',
      '--system-prompt',
      systemPrompt,
    ];

    try {
      const child = spawn('claude', args, {
        stdio: ['pipe', 'pipe', 'pipe'],
        env: { ...process.env },
        detached: false,
      });

      this.session.pid = child.pid;
      this.process = child;

      child.stdout?.on('data', (data: Buffer) => {
        this.handleStdout(data);
      });

      child.stderr?.on('data', (data: Buffer) => {
        const text = data.toString().trim();
        if (text) {
          console.warn(`[Agent ${sessionId.slice(0, 8)}] stderr:`, text);
        }
      });

      child.on('exit', () => {
        this.process = null;
        this.stdoutBuffer = '';
        if (this.session && this.session.state !== 'completed') {
          this.session.state = 'completed';
          this.session.completedAt = Date.now();
          this.emit('agent:stream', { sessionId: this.session.id, delta: '' });
          this.emit('agent:stream-thinking', { sessionId: this.session.id, delta: '' });
          this.emitStatusChanged();
        }
      });

      child.on('error', err => {
        console.error(`[Agent ${sessionId.slice(0, 8)}] Spawn error:`, err.message);
        this.process = null;
        if (this.session) {
          this.session.state = 'error';
          this.emit('agent:stream', { sessionId: this.session.id, delta: '' });
          this.emit('agent:stream-thinking', { sessionId: this.session.id, delta: '' });
          this.addMessage('error', `Failed to start claude CLI: ${err.message}`);
          this.emitStatusChanged();
        }
      });

      this.session.state = 'working';
      this.addMessage('user', initialMessage);
      this.emit('agent:launched', this.toSessionInfo());

      // Send initial message via stdin NDJSON
      const initMsg =
        JSON.stringify({
          type: 'user',
          message: { role: 'user', content: initialMessage },
          session_id: 'init',
          parent_tool_use_id: null,
        }) + '\n';
      child.stdin?.write(initMsg);

      return { sessionId };
    } catch (err: any) {
      this.session.state = 'error';
      this.addMessage('error', err.message);
      this.emitStatusChanged();
      throw err;
    }
  }

  sendMessage(content: string): void {
    if (!this.session) throw new Error('No active session');
    if (!this.process || !this.process.stdin?.writable) {
      throw new Error('Agent process is not running');
    }

    this.addMessage('user', content);

    const msg =
      JSON.stringify({
        type: 'user',
        message: { role: 'user', content },
        session_id: this.session.cliSessionId || 'default',
        parent_tool_use_id: null,
      }) + '\n';
    this.process.stdin.write(msg);

    this.session.state = 'working';
    this.emitStatusChanged();
  }

  async stopSession(): Promise<void> {
    if (!this.session) return;

    if (this.process) {
      this.session.state = 'stopping';
      this.emitStatusChanged();
      this.process.kill('SIGTERM');
      const proc = this.process;
      setTimeout(() => {
        if (proc && !proc.killed) proc.kill('SIGKILL');
      }, SIGKILL_DELAY_MS);
    } else {
      this.session.state = 'completed';
      this.session.completedAt = Date.now();
      this.emitStatusChanged();
    }
  }

  getSession(): AgentSessionInfo | null {
    if (!this.session) return null;
    return this.toSessionInfo();
  }

  getMessages(): AgentMessage[] {
    return this.session ? this.session.messages : [];
  }

  shutdown(): void {
    if (this.process) {
      this.process.kill('SIGKILL');
      this.process = null;
    }
    this.session = null;
    this.stdoutBuffer = '';
  }

  // --- stdout NDJSON parsing ---

  private handleStdout(data: Buffer): void {
    const buffer = this.stdoutBuffer + data.toString();
    const lines = buffer.split('\n');
    this.stdoutBuffer = lines.pop() || '';

    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const msg = JSON.parse(line);
        this.routeCLIMessage(msg);
      } catch {
        console.warn(`[Agent] Failed to parse:`, line.slice(0, 200));
      }
    }
  }

  private routeCLIMessage(msg: any): void {
    if (!this.session) return;
    const sessionId = this.session.id;

    switch (msg.type) {
      case 'system': {
        this.session.cliSessionId = msg.session_id;
        if (msg.model) this.session.model = msg.model;
        const tools = msg.tools ? ` tools: ${msg.tools.join(', ')}` : '';
        this.addMessage('system', `Connected (model: ${msg.model || 'unknown'}${tools})`);
        break;
      }

      case 'assistant': {
        this.session.state = 'working';
        this.emitStatusChanged();

        const content = msg.message?.content;
        if (content && Array.isArray(content)) {
          for (const block of content) {
            if (block.type === 'thinking') {
              this.emit('agent:stream-thinking', { sessionId, delta: '' });
              this.addMessage('thinking', block.thinking);
            } else if (block.type === 'text') {
              this.emit('agent:stream', { sessionId, delta: '' });
              this.addMessage('assistant_text', block.text);
            } else if (block.type === 'tool_use') {
              this.addMessage('tool_use', block.name, {
                toolName: block.name,
                toolInput: JSON.stringify(block.input, null, 2),
              });
            }
          }
        }

        const usage = msg.message?.usage;
        if (usage) {
          this.session.cost.inputTokens += usage.input_tokens || 0;
          this.session.cost.outputTokens += usage.output_tokens || 0;
          if (usage.input_tokens) {
            this.session.cost.contextTokens = usage.input_tokens;
          }
        }
        break;
      }

      case 'user': {
        const content = msg.message?.content;
        if (content && Array.isArray(content)) {
          for (const block of content) {
            if (block.type === 'tool_result') {
              const text =
                typeof block.content === 'string' ? block.content : JSON.stringify(block.content);
              const truncated =
                text.length > TOOL_RESULT_MAX_DISPLAY
                  ? text.slice(0, TOOL_RESULT_MAX_DISPLAY) + '\n... (truncated)'
                  : text;
              this.addMessage('tool_result', truncated, {
                toolName: block.tool_use_id,
              });
            }
          }
        }
        break;
      }

      case 'stream_event': {
        const event = msg.event;
        if (event?.type === 'content_block_delta') {
          if (event.delta?.type === 'text_delta') {
            this.emit('agent:stream', {
              sessionId,
              delta: event.delta.text,
            });
          } else if (event.delta?.type === 'thinking_delta') {
            this.emit('agent:stream-thinking', {
              sessionId,
              delta: event.delta.thinking,
            });
          }
        }
        break;
      }

      case 'result': {
        if (msg.total_cost_usd !== undefined) {
          this.session.cost.totalCost = msg.total_cost_usd;
        }
        if (msg.usage) {
          this.session.cost.inputTokens = msg.usage.input_tokens || this.session.cost.inputTokens;
          this.session.cost.outputTokens =
            msg.usage.output_tokens || this.session.cost.outputTokens;
        }

        const subtype = msg.subtype || 'unknown';
        if (msg.is_error || subtype.startsWith('error')) {
          this.addMessage('error', `Agent finished with error: ${subtype}`);
        }

        this.addMessage(
          'result',
          `Completed (${msg.num_turns || 0} turns, $${this.session.cost.totalCost.toFixed(4)})`,
        );

        this.session.state = 'idle';
        this.emitStatusChanged();
        this.emit('agent:result', {
          sessionId,
          cost: this.session.cost,
        });
        break;
      }

      default:
        break;
    }
  }

  private addMessage(
    type: AgentMessageType,
    content: string,
    extra?: { toolName?: string; toolInput?: string },
  ): void {
    if (!this.session) return;

    const message: AgentMessage = {
      id: `msg-${++this.messageCounter}`,
      type,
      timestamp: Date.now(),
      content,
      ...extra,
    };

    this.session.messages.push(message);

    this.emit('agent:output', {
      sessionId: this.session.id,
      message,
    });
  }

  private emitStatusChanged(): void {
    if (!this.session) return;
    this.emit('agent:status-changed', this.toSessionInfo());
  }

  private toSessionInfo(): AgentSessionInfo {
    if (!this.session) throw new Error('No session');
    return {
      id: this.session.id,
      state: this.session.state,
      pid: this.session.pid,
      cliSessionId: this.session.cliSessionId,
      model: this.session.model,
      cost: { ...this.session.cost },
      startedAt: this.session.startedAt,
      completedAt: this.session.completedAt,
      messageCount: this.session.messages.length,
    };
  }
}
