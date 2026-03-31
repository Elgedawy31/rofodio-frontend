import { useRef } from "react";
import { Card, CardHeader, CardBody, CardFooter } from "@heroui/card";
import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Tooltip,
  useDisclosure,
} from "@heroui/react";
import { EllipsisVertical } from "lucide-react";
import AddModal from "@rofodio/ui/add-modal";
import DeleteModal from "@rofodio/ui/del-modal";
import { AddMediaFormRef } from "./AddMedia";
import PreviewMediaModal from "./PreviewMediaModal";
import UniCard from "@rofodio/ui/uni-card";
import Media from "@/types/media.type";
import AddMedia from "./AddMedia";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import toast from "react-hot-toast";
import { useUploadMedia } from "@/lib/actions/upload.actions";
import { useUpdateJob } from "@/lib/actions/jobs.actions";
import { queryClient } from "@/lib/react-query";
import { MediaCardProps } from "../Media";
import { truncateText } from "@/utils/cap";
import { Icon } from "@/utils/iconUtils";

type mediaProps = {
  mediaCardItem: MediaCardProps;
  projectId: string;
};

const MediaCard = ({
  mediaCardItem: { media, relatedJob },
  projectId,
}: mediaProps) => {
  const mediaRef = useRef<AddMediaFormRef>(null);
  const { uploadMedia, isPending: isUploadingMedia } = useUploadMedia();
  const { updateJob, isPending: isUpdatingJob } = useUpdateJob(
    relatedJob._id,
    projectId
  );

  const {
    isOpen: isEditModalOpen,
    onClose: onCloseEditModal,
    onOpen: onOpenEdit,
  } = useDisclosure();
  const {
    isOpen: isDeleteModalOpen,
    onClose: onCloseDeleteModal,
    onOpen: onOpenDelete,
    onOpenChange: onOpenDeleteModalChange,
  } = useDisclosure();
  const {
    isOpen: isOpenPreview,
    onClose: onClosePreview,
    onOpen: onOpenPreview,
    onOpenChange: OnPreviewModalChange,
  } = useDisclosure();

  const handleDeleteMedia = async () => {
    const mediaToSubmit = relatedJob.media.filter((m) => m._id !== media._id);
    try {
      await updateJob(
        { media: mediaToSubmit },
        {
          onSuccess: () => {
            // queryClient.refetchQueries({
            //   predicate: (query) =>
            //     (query.queryKey[0] as string).startsWith(
            //       `/projects/${projectId}`
            //     ),
            // });
            toast.success("Media deleted successfully");
            onCloseDeleteModal();
          },
        }
      );
    } catch (error) {
      showErrorToast(error);
    }
  };
  const handleSave = async (data: {
    file: File | Media;
    name: string;
    description: string;
    job: string;
  }) => {
    try {
      let newMedia;
      if (!data.file) {
        toast.error("Please select a file");
        return;
      }

      if (data.file instanceof File) {
        const fileExtension = data.file.name.split(".").pop();
        const newFile = new File([data.file], `${data.name}.${fileExtension}`, {
          type: data.file.type,
        });
        const formData = new FormData();
        formData.append("image", newFile);

        const uploadedFile = await uploadMedia(formData);
        toast.success("Media uploaded successfully");
        newMedia = {
          ...uploadedFile.data,
          description: data.description,
          tags: relatedJob.tags,
        };
      } else {
        newMedia = {
          ...data.file,
          name: data.name,
          description: data.description,
          tags: relatedJob.tags,
        };
      }
      if (!relatedJob) return;
      const oldMediaIndex = relatedJob.media.findIndex(
        (m) => m._id === media._id
      );
      //@ts-ignore
      relatedJob.media.splice(oldMediaIndex, 1, newMedia);
      const mediaItems = relatedJob.media;

      const result = await updateJob(
        { media: mediaItems },
        {
          onSuccess: () => {
            queryClient.refetchQueries({
              predicate: (query) =>
                (query.queryKey[0] as string).startsWith(
                  `/projects/${projectId}`
                ),
            });
            toast.success("Media updated successfully");
            onCloseEditModal();
          },
        }
      );
    } catch (error) {
      showErrorToast(error);
    }
  };

  // submit form
  const handleSubmit = () => {
    mediaRef.current?.submitForm();
  };
  return (
    <UniCard className="!p-2 !pb-4 h-full">
      <Card
        //   isPressable
        classNames={{
          base: "bg-transparent shadow-none",
          header: "p-0 pb-4",
          body: "p-0 py-2",
          footer: "p-0",
        }}
      >
        <CardHeader>
          <div
            className="relative w-full h-[245px] rounded-lg cursor-pointer"
            onClick={onOpenPreview}
          >
            <img src={media.url} alt="" className="w-full h-full rounded-lg" />
            <div className="absolute inset-0 bg-black/15"></div>

            <div className="absolute right-0 top-2">
              <Dropdown
                placement="bottom-end"
                classNames={{
                  base: " rounded-1", // change arrow background
                  content:
                    "bg-[#F6F8FC] dark:bg-gray-800 p-0 min-w-10 w-[120px] text-center",
                }}
              >
                <DropdownTrigger>
                  <EllipsisVertical className="cursor-pointer text-white" />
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
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <div>
            <h3 className="text-[#101010] dark:text-white text-base leading-[18px]">
              <Tooltip content={media.name} isDisabled={media.name.length < 50}>
                {truncateText(media.name)}
              </Tooltip>
            </h3>
            <p className="text-sm text-[#808081] dark:text-gray-400 truncate mt-2">
              {media.description}
            </p>
          </div>
        </CardBody>
        <CardFooter>
          <div className="flex flex-wrap gap-2">
            {media?.tags?.map((tag) => (
              <div
                key={tag.name}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm"
                style={{
                  backgroundColor: tag.bgColor,
                  color: tag.color,
                }}
              >
                {tag.icon && <Icon name={tag.icon} />}
                {tag.name}
              </div>
            ))}
          </div>
        </CardFooter>
      </Card>
      {/* modals  */}
      {isEditModalOpen && (
        <AddModal
          title="Add Media"
          isOpen={isEditModalOpen}
          onClose={onCloseEditModal}
          onSave={handleSubmit}
          isLoading={isUploadingMedia || isUpdatingJob}
        >
          <AddMedia
            ref={mediaRef}
            onSave={handleSave}
            jobsOptions={[{ label: relatedJob.title, value: relatedJob._id }]}
            media={media}
          // onClose={onCloseEditModal}
          />
        </AddModal>
      )}
      {isDeleteModalOpen && (
        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={onCloseDeleteModal}
          onOpenChange={onOpenDeleteModalChange}
          deleteHandler={handleDeleteMedia}
          isPending={isUpdatingJob}
          deleteMessage={`Are You sure you want delete ${media.name}?`}
        />
      )}
      {isOpenPreview && (
        <PreviewMediaModal
          isOpen={isOpenPreview}
          onClose={onClosePreview}
          onOpenChange={OnPreviewModalChange}
          mediaItem={media || undefined}
          handleOpenEdit={() => {
            onOpenEdit();
            onClosePreview();
          }}
          handleOpenDelete={() => {
            onOpenDelete();
            onClosePreview();
          }}
        />
      )}
    </UniCard>
  );
};

export default MediaCard;