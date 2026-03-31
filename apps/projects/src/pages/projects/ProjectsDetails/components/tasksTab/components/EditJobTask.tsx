import { forwardRef, useEffect } from "react";
import { taskInputs } from "@/lib/schemas/taskSchema";
// import TaskForm, { TaskFormRef } from "./TaskForm";
import { useUpdateTask } from "@/lib/actions/tasks.actions";
import { useParams } from "react-router-dom";
import { Task as TaskType } from "@/types/task.type";
import toast from "react-hot-toast";
import TaskForm from "@/components/client/Task/TaskForm";

export interface EditTaskFormRef {
  submitForm: () => void;
}

interface EditTaskProps {
  onClose?: () => void;
  task: TaskType;
  onPendingChange?: (isPending: boolean) => void;
}

const EditJobTask = forwardRef<EditTaskFormRef, EditTaskProps>(
  ({ onClose, task, onPendingChange }, ref) => {
    const { updateTask, isPending } = useUpdateTask(task.id);

    useEffect(() => {
      onPendingChange?.(isPending);
    }, [isPending, onPendingChange]);
    const { id, jobId } = useParams();

    const handleSubmit = async (data: taskInputs) => {
      try {
        // Omit teamMembers and status when sending to API
        await updateTask({
          ...data,
          job: jobId || null,
        });
        toast.success("Task updated successfully");
        onClose?.();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to update task"
        );
      }
    };

    // Convert task data to form data format
    const initialData: taskInputs = {
      title: task.title,
      description: task.description,
      startDate: task.startDate?.split("T")[0], // Use date field for both start and end dates initially
      endDate: task.endDate?.split("T")[0],
      priority: task.priority,
      status: task.status,
      teamMembers: task.teamMembers?.map((member) => member?._id) || []
    };
    return (
      <TaskForm
        ref={ref as any}
        onSubmit={handleSubmit}
        mode="edit"
        isSubmitting={isPending}
        initialData={initialData}
      />
    );
  }
);

export default EditJobTask;