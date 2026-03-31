import { useDisclosure } from "@heroui/react";
import Task from "./components/Task";
// import AddTask, { AddTaskFormRef } from "./components/AddTask";
import AddTask, { AddTaskFormRef } from "@/components/client/Task/AddTask";

import AddModal from "@rofodio/ui/add-modal";
import { useRef, useState } from "react";
import UniPagination from "@rofodio/ui/uni-pagination";
import TabHeader from "@rofodio/ui/tab-header";
import { useTasks } from "@/lib/actions/tasks.actions";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { type Task as TaskType } from "@/types/task.type";
import NoDataMsg from "@rofodio/ui/no-data";
import { Clipboard } from "lucide-react";
import { useParams } from "react-router-dom";

const Tasks = () => {
  const formRef = useRef<AddTaskFormRef>(null);
  const { id } = useParams();
  const [open, setOpen] = useState(false);
  const [isAddTaskPending, setIsAddTaskPending] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const { data, isPending, isError, error } = useTasks({
    project: id,
    page: page,
    limit,
  });

  // submit form
  const handleSubmitForm = () => {
    formRef.current?.submitForm();
  };

  // Don't show loading spinner on page changes
  if (isPending && !data) {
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
      <main className="space-y-6 mt-6">
        <TabHeader
          title="Tasks"
          buttonProps={{
            label: "Add Task",
            onClick: () => setOpen(true),
          }}
          showFilters={false}
        />
        <NoDataMsg
          icon={Clipboard}
          title="No Tasks Available"
          message="Get started by creating your first task"
        />
        <AddModal
          isOpen={open}
          onClose={() => setOpen(false)}
          onOpenChange={(isOpen) => setOpen(isOpen)}
          onSave={handleSubmitForm}
          title={`Add Task`}
          size="lg"
          isLoading={isAddTaskPending}
          cancelButtonText="Cancel"
        >
          <AddTask
            ref={formRef}
            onClose={() => setOpen(false)}
            onPendingChange={setIsAddTaskPending}
          />
        </AddModal>
      </main>
    );
  }

  return (
    <main className="space-y-6 mt-4">
      <TabHeader
        title="Tasks"
        buttonProps={{
          label: "Add Task",
          onClick: () => setOpen(true),
        }}
        showFilters={false}
      />
      <div
        className={`grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 ${isPending ? "opacity-50" : ""
          }`}
      >
        {data.data.map((task: TaskType, index: number) => (
          <div className="" key={index}>
            <Task task={task} />
          </div>
        ))}
      </div>
      {data.pagination?.totalPages > 1 && (
        <UniPagination
          paginationMeta={{
            currentPage: page,
            limit: limit,
            totalDocs: data.pagination.totalDocs,
            totalPages: data.pagination.totalPages,
            hasNextPage: data.pagination.hasNextPage,
            hasPrevPage: data.pagination.hasPrevPage,
          }}
          onPageChange={(newPage: number) => setPage(newPage)}
          onLimitChange={(newLimit: number) => {
            setLimit(newLimit);
            setPage(1); // Reset to first page when changing limit
          }}
          className="flex justify-center"
        />
      )}
      <AddModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onOpenChange={(isOpen) => setOpen(isOpen)}
        onSave={handleSubmitForm}
        title={`Add Task`}
        size="lg"
        isLoading={isAddTaskPending}
        cancelButtonText="Cancel"
      >
        <AddTask
          ref={formRef}
          onClose={() => setOpen(false)}
          onPendingChange={setIsAddTaskPending}
        />
      </AddModal>
    </main>
  );
};

export default Tasks;
