import { useRef, useState } from "react";
import { Card, CardHeader, CardBody, CardFooter } from "@heroui/card";
import {
    Avatar,
    AvatarGroup,
    Dropdown,
    DropdownItem,
    DropdownMenu,
    DropdownTrigger,
    useDisclosure,
} from "@heroui/react";
import dayjs from "dayjs";
import { useUserStore } from "@/lib/stores/useUserStore";
import { EllipsisVertical } from "lucide-react";
import { GoMention } from "react-icons/go";
import DeleteModal from "@rofodio/ui/del-modal";
import AddModal from "@rofodio/ui/add-modal";

import { useDeleteTask } from "@/lib/actions/tasks.actions";
import { type Task as TaskType } from "@/types/task.type";
import UniCard from "@rofodio/ui/uni-card";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import EditTask, { EditTaskFormRef } from "@/components/client/Task/EditTask";
import FollowUpTask, { FollowUpTaskRef } from "@/pages/tasks/components/EditTaskModal/FollowUpTask";
import EditTaskTabs, { TabItem } from "@/pages/tasks/components/EditTaskModal/EditTaskTabs";
import { AnimatePresence } from "framer-motion";
import EditTaskTabContent from "@/pages/tasks/components/EditTaskModal/EditTaskTabContent";



type TaskProps = {
    task: TaskType;
    forJob?: boolean;
};
// Tab items configuration
const tabItems: TabItem[] = [
    {
        id: 'task',
        label: 'Task Details',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="16" height="16" x="4" y="4" rx="2" />
                <rect width="8" height="2" x="8" y="11" rx="1" />
            </svg>
        )
    },
    {
        id: 'followup',
        label: 'Follow-up Task',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
            </svg>
        )
    }
];
const Task = ({ task, forJob = false }: TaskProps) => {
    const { user } = useUserStore();
    const formRef = useRef<EditTaskFormRef>(null);
    const [isEditPending, setIsEditPending] = useState(false);
    const taskFormRef = useRef<EditTaskFormRef>(null);
    const followUpTaskRef = useRef<FollowUpTaskRef>(null);
    const [activeTab, setActiveTab] = useState<'task' | 'followup'>('task');

    const { deleteTask, isPending: isDeleting } = useDeleteTask({
        id: task.id,
        projectId: task.project?._id,
    });

    const {
        isOpen: isEditModalOpen,
        onClose: onCloseEditModal,
        onOpen: onOpenEdit,
        onOpenChange: onOpenEditModalChange,
    } = useDisclosure();
    const {
        isOpen: isDeleteModalOpen,
        onClose: onCloseDeleteModal,
        onOpen: onOpenDelete,
        onOpenChange: onOpenDeleteModalChange,
    } = useDisclosure();

    // submit edit task form
    const handleSubmitForm = () => {
        // taskFormRef.current?.submitForm();
        if (activeTab === 'task') {
            taskFormRef.current?.submitForm();
        } else {
            followUpTaskRef.current?.submitForm();
        }
    };

    const descriptionIncludesName =
        task.description
            .toLowerCase()
            .includes(String(user?.fullName?.toLowerCase()))
    return (
        <UniCard>
            <Card
                classNames={{
                    base: "bg-transparent shadow-none",
                    header: "p-0 pb-4",
                    body: "p-0",
                    footer: "p-0 pt-4",
                }}
                className="dark:bg-gray-800"
            >
                <CardHeader>
                    <div className="w-full flex items-center justify-between gap-2">
                        <h3 className="font-medium text-base leading-[18px] text-[#101010] dark:text-white truncate">
                            {task.title}
                        </h3>
                        <Dropdown
                            placement="bottom-end"
                            classNames={{
                                base: " rounded-1", // change arrow background
                                content:
                                    "bg-[#F6F8FC] dark:bg-gray-800 p-0 min-w-10 w-[120px] text-center",
                            }}
                        >
                            <DropdownTrigger>
                                {/* <Button variant="bordered">Open Menu</Button> */}
                                <EllipsisVertical className="cursor-pointer" />
                            </DropdownTrigger>
                            <DropdownMenu aria-label="Static Actions">
                                <DropdownItem
                                    key="new"
                                    classNames={
                                        {
                                            // base: "w-4",
                                        }
                                    }
                                    onPress={onOpenEdit}
                                >
                                    Edit
                                </DropdownItem>
                                <DropdownItem
                                    key="delete"
                                    className="text-danger"
                                    color="danger"
                                    onPress={onOpenDelete}
                                >
                                    Delete
                                </DropdownItem>
                            </DropdownMenu>
                        </Dropdown>
                        {/* <p className="text-[#808081]">{task.job}</p> */}
                    </div>
                </CardHeader>
                <CardBody>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-[#808081] dark:text-gray-400">
                                {dayjs(task.startDate).format("D/M")} -
                                {dayjs(task.endDate).format("D/M")}
                            </span>

                            {descriptionIncludesName && (
                                <div className="flex items-center gap-1 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-300 px-2 py-1 rounded-md text-xs font-medium">
                                    <GoMention className="text-primary-500 dark:text-primary-300" size={14} />
                                    <span>Mentioned</span>
                                </div>
                            )}
                        </div>

                        {/* <p className="text-[#101010] dark:text-gray-200 text-base leading-[18px]">
              {task.description}
            </p> */}
                    </div>
                </CardBody>
                <CardFooter>
                    <div className="w-full space-y-3">
                        <AvatarGroup
                            size="sm"
                            // isBordered
                            max={3}
                            renderCount={(count) => (
                                <p className="text-small font-medium ms-2 text-[#808081] dark:text-gray-400">
                                    +{count}
                                </p>
                            )}
                            total={task?.teamMembers?.length}
                        >
                            {task?.teamMembers.map((member, index) => (
                                <Avatar
                                    key={index}
                                    name={member?.user?.name.first.slice(0, 4)}
                                    classNames={{
                                        base: "bg-primary-100 dark:bg-primary-200",
                                        name: "text-primary-600 dark:text-primary-800 font-medium",
                                    }}
                                />
                            ))}
                        </AvatarGroup>
                        {/* priority */}
                        <div className="flex items-center flex-wrap space-x-2">
                            <div
                                className={`p-[6px] rounded-[10px] text-sm capitalize ${task.priority === "high"
                                    ? "bg-[#F4493D26] dark:bg-red-900/30 text-[#F44336] dark:text-red-400"
                                    : task.priority === "medium"
                                        ? "bg-[#FF980026] dark:bg-orange-900/30 text-[#FF9800] dark:text-orange-400"
                                        : "bg-[#F6F8FC] dark:bg-gray-700 text-[#808081] dark:text-gray-400"
                                    }`}
                            >
                                {task.priority}
                            </div>
                            <div
                                className={`p-[6px] rounded-[10px] text-sm capitalize ${task.status === "completed"
                                    ? "bg-[#31941E26] dark:bg-green-900/30 text-[#31941E] dark:text-green-400"
                                    : task.status === "inProgress"
                                        ? "bg-[#26469926] dark:bg-primary-900/30 text-[#264699] dark:text-blue-400"
                                        : task.status === "onHold"
                                            ? "bg-[#FF980026] dark:bg-orange-900/30 text-[#FF9800] dark:text-orange-400"
                                            : task.status === "cancelled"
                                                ? "bg-[#F4493D26] dark:bg-red-900/30 text-[#F44336] dark:text-red-400"
                                                : "bg-[#F6F8FC] dark:bg-gray-700 text-[#808081] dark:text-gray-400"
                                    }`}
                            >
                                {task.status}
                            </div>
                        </div>
                    </div>
                </CardFooter>
            </Card>
            {/* modals  */}
            {/* {isEditModalOpen && (
        <AddModal
          isOpen={isEditModalOpen}
          onClose={onCloseEditModal}
          onSave={handleSubmitForm}
          title={`Edit Task`}
          size="lg"
          isLoading={isEditPending}
          cancelButtonText="Cancel"
        >
          <EditTask
            ref={formRef}
            task={task}
            onClose={onCloseEditModal}
            onPendingChange={setIsEditPending}
          />
        </AddModal>
      )} */}
            <AnimatePresence>
                {isEditModalOpen && (
                    <AddModal
                        isOpen={isEditModalOpen}
                        onClose={onCloseEditModal}
                        onSave={handleSubmitForm}
                        title={`Edit Task`}
                        size="lg"
                        isLoading={isEditPending}
                        cancelButtonText="Cancel"
                        hideFooter={activeTab === "followup"}
                    >
                        {/* EditTaskTabs component */}
                        <EditTaskTabs
                            tabs={tabItems}
                            activeTab={activeTab}
                            onTabChange={(tabId) => setActiveTab(tabId as 'task' | 'followup')}
                        />

                        {/* EditTaskTabContent components */}
                        <EditTaskTabContent activeTab={activeTab} tabId="task">
                            <EditTask
                                ref={taskFormRef}
                                task={task}
                                onClose={onCloseEditModal}
                                onPendingChange={setIsEditPending}
                            />
                        </EditTaskTabContent>

                        <EditTaskTabContent activeTab={activeTab} tabId="followup">
                            <FollowUpTask
                                ref={followUpTaskRef}
                                taskId={task._id}
                                notes={task.notes}
                            />
                        </EditTaskTabContent>
                    </AddModal>
                )}
            </AnimatePresence>
            {isDeleteModalOpen && (
                <DeleteModal
                    isOpen={isDeleteModalOpen}
                    onClose={onCloseDeleteModal}
                    onOpenChange={onOpenDeleteModalChange}
                    deleteHandler={async () => {
                        try {
                            await deleteTask(undefined);
                            onCloseDeleteModal();
                        } catch (error) {
                            showErrorToast(error);
                        }
                    }}
                    isPending={isDeleting}
                    deleteMessage="Are You sure you want to delete this task ?"
                />
            )}
        </UniCard>
    );
};

export default Task;