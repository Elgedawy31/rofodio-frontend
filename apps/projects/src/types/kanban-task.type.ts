// Create a new type for Kanban tasks that includes columnId
export interface KanbanTask {
  id: string;
  _id?: string;
  title: string;
  description?: string;
  status?: "cancelled" | "pending" | "inProgress" | "completed" | "onHold" | string;
  columnId?: string;
  order?: number;
  createdAt: string;
  // Other optional Task properties
  startDate?: string;
  endDate?: string;
  priority?: "low" | "medium" | "high";
  job?: any;
  project?: any;
  tags?: any[];
  teamMembers?: any[];
}
