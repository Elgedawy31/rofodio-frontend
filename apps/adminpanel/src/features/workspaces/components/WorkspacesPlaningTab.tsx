import { PlanTabStandard, PlanTabDetails } from '@/features/workspaces/components';
import { useWorkspace } from '../hooks';
import { useParams } from 'react-router-dom';
import type { Plan } from '../types/workspace';

interface WorkspacesPlaningTabProps {
  planData?: Plan;
}

export function WorkspacesPlaningTab({ planData }: WorkspacesPlaningTabProps) {
  const { workspaceId } = useParams<{ workspaceId: string }>();

  const { data: workspaceData } = useWorkspace(workspaceId!);

  // Use prop data if provided, otherwise use workspace data
  const activePlanData = planData || workspaceData?.plan;

  return (
    <div className="space-y-4">
      <PlanTabStandard planData={activePlanData} />
      <PlanTabDetails planData={activePlanData} />
    </div>
  );
}
