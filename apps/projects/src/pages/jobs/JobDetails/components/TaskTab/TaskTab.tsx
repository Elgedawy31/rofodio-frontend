import { useDisclosure } from "@heroui/react";
import AddModal from "@rofodio/ui/add-modal";
import { useRef, useState } from "react";
import TabHeader from "@rofodio/ui/tab-header";
import { useTasks } from "@/lib/actions/tasks.actions";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { type Task as TaskType } from "@/types/task.type";
import NoDataMsg from "@rofodio/ui/no-data";
import { Clipboard } from "lucide-react";
import { useParams } from "react-router-dom";
import Task from "@/pages/projects/ProjectsDetails/components/tasksTab/components/Task";
import AddTask, { AddTaskFormRef } from "@/components/client/Task/AddTask";

const Tasks = () => {
  const formRef = useRef<AddTaskFormRef>(null);
  const { jobId } = useParams();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [sort, setSort] = useState<string>("desc");
  const [isAddTaskPending, setIsAddTaskPending] = useState(false);
  const { data, isPending, isError, error } = useTasks({ jobId, sort });

  // submit form
  const handleSubmitForm = () => {
    formRef.current?.submitForm();
  };

  if (isPending) {
    return <LoadingSpinner />;
  }

  if (isError) {
    return (
      <div className="w-full text-center text-danger">
        Error loading tasks: {error?.message}
      </div>
    );
  }
  if (!data?.data || data?.data?.length < 1) {
    return (
      <main className="space-y-6">
        <TabHeader
          title="Tasks"
          buttonProps={{
            label: "Add Task",
            onClick: () => onOpen(),
          }}
          showFilters={false}
        />
        <NoDataMsg
          icon={Clipboard}
          title="No Tasks Available"
          message="Get started by creating your first task"
          action={{
            label: "Create Task",
            onClick: () => onOpen(),
          }}
        />
        <AddModal
          isOpen={isOpen}
          onClose={onClose}
          onSave={handleSubmitForm}
          title={`Add Task`}
          size="lg"
          isLoading={isAddTaskPending}
          cancelButtonText="Cancel"
        >
          <AddTask
            ref={formRef}
            onClose={onClose}
            onPendingChange={setIsAddTaskPending}
          />
        </AddModal>
      </main>
    );
  }

  return (
    <main className="space-y-6">
      <TabHeader
        subtitle="Filter or sort tasks"
        title="Tasks"
        buttonProps={{
          label: "Add Task",
          onClick: () => onOpen(),
        }}
        showFilters={false}
        onSortClick={() => {
          if (sort === "asc") {
            setSort("desc");
          } else {
            setSort("asc");
          }
        }}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {data.data.map((task: TaskType, index: number) => (
          <div className="" key={index}>
            <Task task={task} forJob={true} />
          </div>
        ))}
      </div>
      <AddModal
        isOpen={isOpen}
        onClose={onClose}
        onSave={handleSubmitForm}
        title={`Add Task`}
        size="lg"
        isLoading={isAddTaskPending}
        cancelButtonText="Cancel"
      >
        <AddTask
          ref={formRef}
          onClose={onClose}
          onPendingChange={setIsAddTaskPending}
        />
      </AddModal>
    </main>
  );
};

export default Tasks;
