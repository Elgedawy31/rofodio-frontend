import { forwardRef, useEffect } from "react";
import { taskInputs } from "@/lib/schemas/taskSchema";
// import TaskForm, { TaskFormRef } from "./TaskForm";
import { useUpdateTask } from "@/lib/actions/tasks.actions";
import { useParams } from "react-router-dom";
import { Task as TaskType } from "@/types/task.type";
import toast from "react-hot-toast";
import TaskForm from "@/components/client/Task/TaskForm";
// import ProjectTaskForm from "./ProjectTaskForm";

export interface EditTaskFormRef {
  submitForm: () => void;
}

interface EditTaskProps {
  jobID?: string;
  projectID?: string;
  onClose?: () => void;
  task: TaskType;
  onPendingChange?: (isPending: boolean) => void;
}

const EditTask = forwardRef<EditTaskFormRef, EditTaskProps>(({ jobID, projectID, onClose, task, onPendingChange }, ref) => {
  const { updateTask, isPending } = useUpdateTask(task.id);
  const { jobId: jobIdFromUrl, id } = useParams();

  const jobId = jobID || jobIdFromUrl || null;
  const projectId = projectID || id;

  useEffect(() => {
    onPendingChange?.(isPending);
  }, [isPending, onPendingChange]);

  const handleSubmit = async (data: taskInputs) => {

    await updateTask({
      ...data,
      job: jobId,
      project: !jobId ? projectId : null,
    });
    toast.success("Task updated successfully");
    onClose?.();
  };

  // Convert task data to form data format
  const initialData: taskInputs = {
    title: task.title,
    description: task.description,
    startDate: task.startDate?.split("T")[0], // Use date field for both start and end dates initially
    endDate: task.endDate?.split("T")[0],
    priority: task.priority,
    status: task.status,
    teamMembers: task.teamMembers?.map((member) => member?._id) || [],
  };

  return (
    <TaskForm
      ref={ref as any}
      jobId={jobId || undefined}
      projectId={projectId || undefined}
      onSubmit={handleSubmit}
      mode="edit"
      isSubmitting={isPending}
      initialData={initialData}
    />
  );
});

export default EditTask;
