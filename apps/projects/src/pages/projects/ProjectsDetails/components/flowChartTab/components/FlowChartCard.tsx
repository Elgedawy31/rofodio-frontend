import { Card, CardHeader, CardBody } from "@heroui/card";
import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  useDisclosure,
} from "@heroui/react";
import { EllipsisVertical, Trash2 } from "lucide-react";
import { MdOutlineDraw } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";
import UniCard from "@rofodio/ui/uni-card";
import DeleteModal from "@rofodio/ui/del-modal";
import { queryClient } from "@/lib/react-query";
import toast from "react-hot-toast";
import { FileMetadata } from "@/lib/actions/upload.actions";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import { useProject, useUpdateProject } from "@/lib/actions/projects.actions";
import {
  useDeleteChart,
  useInsertChart,
  useUpdateChart,
} from "@/lib/actions/projects.actions";
import { mainPath } from "@/types/constants";

interface FlowChartProps extends FileMetadata {
  _id?: string;
}

const FlowChartCard = ({ file }: { file: FlowChartProps }) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const {
    isOpen: isDeleteModalOpen,
    onClose: onCloseDeleteModal,
    onOpen: onOpenDelete,
    onOpenChange: onOpenDeleteModalChange,
  } = useDisclosure();

  const { data: project } = useProject(id || "");
  const { updateProject, isPending: isUpdating } = useUpdateProject(id || "");

  const {
    deleteChart,
    isPending: isDeleting,
    error: chartError,
    isError: isDeletingError,
    isSuccess: isDeletingSuccess,
  } = useDeleteChart({ projectId: id || "" });

  const handleDeleteFlowChart = async () => {
    const documents = project?.data?.documents.filter(
      (doc) => doc._id !== file._id
    );
    // try {
    //     await updateProject(
    //         { documents },
    //         {
    //             onSuccess: () => {
    //                 queryClient.refetchQueries({
    //                     predicate: (query) =>
    //                         (query.queryKey[0] as string).startsWith(`/projects/${id}`),
    //                 });
    //                 toast.success("FlowChart deleted successfully");
    //                 onCloseDeleteModal();
    //             },
    //         }
    //     );
    // } catch (error) {
    //     showErrorToast(error);
    // }

    try {
      await deleteChart({
        chartUrls: [file?.url],
      });
      toast.success("Flowchart deleted successfully");

      onCloseDeleteModal();
    } catch (error) {
      showErrorToast(error);
    }
  };

  const handleViewFlowChart = () => {
    navigate(`${mainPath}/flowChart`, {
      state: {
        projectId: id,
        flowFile: file.url,
        fileId: file._id,
      },
    });
  };

  return (
    <UniCard>
      <Card
        classNames={{
          base: "bg-transparent shadow-none",
          header: "p-0",
          body: "p-0",
        }}
      >
        <CardHeader>
          <div className="w-full flex justify-end">
            {/* <Dropdown
                            placement="bottom-end"
                            classNames={{
                                base: " rounded-1",
                                content:
                                    "bg-[#F6F8FC] dark:bg-gray-800 p-0 min-w-10 w-[120px] text-center",
                            }}
                        >
                            <DropdownTrigger>
                                <EllipsisVertical className="cursor-pointer" />
                            </DropdownTrigger>
                            <DropdownMenu aria-label="Static Actions">
                                <DropdownItem
                                    key="edit"
                                    onPress={handleEditFlowChart}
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
                        </Dropdown> */}
            <Trash2
              onClick={onOpenDelete}
              className="w-6 h-6 text-danger-600 dark:text-danger-400 group-hover:scale-[1.1] transition-transform cursor-pointer"
            />
          </div>
        </CardHeader>
        <CardBody>
          <div className="cursor-pointer" onClick={handleViewFlowChart}>
            <div className="flex justify-center h-20">
              <MdOutlineDraw className="w-[47px] h-[60px] text-primary-500" />
            </div>
            <div className="space-y-2">
              <h3 className="text-[#101010] dark:text-white text-base leading-[18px] truncate">
                {file.title}
              </h3>
              <p className="text-sm text-primary-500 dark:text-primary-400 leading-4 capitalize">
                {file?.name}
              </p>
              <div className="flex flex-wrap gap-2">
                {file.size && (
                  <div className="w-fit p-[6px] rounded-[10px] text-sm bg-[#F6F8FC] dark:bg-gray-700 text-[#808081] dark:text-gray-400">
                    {(file.size / 1024).toFixed(2)} KB
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
      {isDeleteModalOpen && (
        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={onCloseDeleteModal}
          onOpenChange={onOpenDeleteModalChange}
          deleteHandler={handleDeleteFlowChart}
          isPending={isDeleting}
          deleteMessage={`Are you sure to delete ${file.name} ?`}
        />
      )}
    </UniCard>
  );
};

export default FlowChartCard;