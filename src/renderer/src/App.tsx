import { useAgentListeners } from '@/hooks/useAgent';
import { WorkbenchLayout } from '@/components/layout/WorkbenchLayout';

export function App() {
  useAgentListeners();

  return <WorkbenchLayout />;
}
