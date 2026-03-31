import { forwardRef, useRef, useEffect, useImperativeHandle } from "react";
import { taskInputs } from "@/lib/schemas/taskSchema";
import { useCreateTask } from "@/lib/actions/tasks.actions";
import { useParams } from "react-router-dom";

import toast from "react-hot-toast";
import { queryClient } from "@/lib/react-query";
import TaskForm, { TaskFormRef } from "./TaskForm";

export interface AddTaskFormRef {
  submitForm: () => void;
}

interface AddTaskProps {
  jobID?: string;
  projectID?: string;
  kanbanColumn?: string;
  onClose?: () => void;
  onPendingChange?: (isPending: boolean) => void;
}

const AddTask = forwardRef<AddTaskFormRef, AddTaskProps>(
  ({ jobID, projectID, kanbanColumn, onClose, onPendingChange }, parentRef) => {
    const { jobId: jobIdFromUrl, id } = useParams();

    const jobId = jobID || jobIdFromUrl || null;
    const projectId = projectID || id;

    const { createTask, isPending } = useCreateTask({ projectId });
    const formRef = useRef<TaskFormRef>(null);

    useEffect(() => {
      onPendingChange?.(isPending);
    }, [isPending, onPendingChange]);

    const handleSubmit = async (data: taskInputs) => {
      try {
        // Omit teamMembers and status when sending to API
        await createTask(
          {
            ...data,
            job: jobId,
            project: !jobId ? projectId : null,
            kanbanColumn: kanbanColumn || null,
          },
          {
            onSuccess() {
              queryClient.refetchQueries({
                predicate: (query) => {
                  const queryKey = query.queryKey[0] as string;
                  return (
                    (jobId &&
                      queryKey.startsWith(`/logs`) &&
                      queryKey.includes(jobId)) ||
                    false
                  );
                },
                exact: false,
              });
            },
          }
        );
        toast.success("Task created successfully");
        formRef.current?.reset();
        onClose?.();
      } catch (error) {
        // toast.error(
        //   error instanceof Error ? error.message : "Failed to create task"
        // );
      }
    };

    useImperativeHandle(parentRef, () => ({
      submitForm: () => {
        formRef.current?.submitForm();
      },
    }));
    return (
      <TaskForm
        ref={formRef}
        jobId={jobId || undefined}
        projectId={projectId || undefined}
        onSubmit={handleSubmit}
        mode="add"
        isSubmitting={isPending}
      />
    );
  }
);

export default AddTask;