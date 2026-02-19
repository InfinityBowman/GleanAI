import { useEffect } from 'react';
import { useAppStore } from '@/store/appStore';
import { extractHtmlFromResponse } from '@/lib/extractHtml';

export function useAgentListeners() {
  useEffect(() => {
    const unsubLaunched = window.electron.on.agentLaunched(data => {
      useAppStore.getState().setSession(data);
    });

    const unsubStatus = window.electron.on.agentStatusChanged(data => {
      useAppStore.getState().setSession(data);
    });

    const unsubOutput = window.electron.on.agentOutput(data => {
      const store = useAppStore.getState();
      store.clearStream();
      store.appendMessage(data.message);

      // When we get an assistant_text message, check for HTML to render
      if (data.message.type === 'assistant_text') {
        const html = extractHtmlFromResponse(data.message.content);
        if (html) {
          store.setGeneratedHtml(html);
        }
      }
    });

    const unsubResult = window.electron.on.agentResult(data => {
      const session = useAppStore.getState().session;
      if (session) {
        useAppStore.getState().setSession({ ...session, cost: data.cost });
      }
    });

    const unsubStream = window.electron.on.agentStream(data => {
      if (data.delta === '') {
        useAppStore.getState().clearStream();
      } else {
        useAppStore.getState().appendStreamChunk(data.delta);
      }
    });

    const unsubStreamThinking = window.electron.on.agentStreamThinking(data => {
      if (data.delta === '') {
        useAppStore.getState().clearStreamThinking();
      } else {
        useAppStore.getState().appendStreamThinkingChunk(data.delta);
      }
    });

    return () => {
      unsubLaunched();
      unsubStatus();
      unsubOutput();
      unsubResult();
      unsubStream();
      unsubStreamThinking();
    };
  }, []);
}
