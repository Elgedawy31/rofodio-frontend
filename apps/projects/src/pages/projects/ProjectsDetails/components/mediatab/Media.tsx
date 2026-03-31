import { useRef, useState, useEffect, useMemo } from "react";
import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  useDisclosure,
} from "@heroui/react";
import { useParams } from "react-router-dom";
import { useProject } from "@/lib/actions/projects.actions";
import MediaCard from "./components/MediaCard";
import AddMedia, { AddMediaFormRef } from "./components/AddMedia";
import AddModal from "@rofodio/ui/add-modal";
import TabHeader from "@rofodio/ui/tab-header";
import NoDataMsg from "@rofodio/ui/no-data";
import { Clipboard } from "lucide-react";
import { useUploadMedia } from "@/lib/actions/upload.actions";
import toast from "react-hot-toast";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import { useUpdateJob } from "@/lib/actions/jobs.actions";
import MediaItem from "@/types/media.type";
import { queryClient } from "@/lib/react-query";
import Job from "@/types/job.type";

export interface MediaCardProps {
  media: MediaItem;
  relatedJob: Job;
}
const Media = () => {
  const filterRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<AddMediaFormRef>(null);
  const { id } = useParams<{ id: string }>();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const { uploadMedia, isPending: isUploadingMedia } = useUploadMedia();

  const [selectedKeys, setSelectedKeys] = useState(new Set(["all"]));

  const selectedValue = useMemo(
    () => Array.from(selectedKeys).join(", ").replace(/_/g, ""),
    [selectedKeys]
  );
  const [sortOrder, setSortOrder] = useState("desc");

  const [allMedia, setAllMedia] = useState<MediaCardProps[]>([]);

  const filteredMedia = allMedia.filter((media) => {
    if (selectedValue === "all") return true;
    return media.relatedJob._id === selectedValue;
  });

  filteredMedia.sort((a, b) => {
    const dateA = new Date(a.media.createdAt);
    const dateB = new Date(b.media.createdAt);
    if (sortOrder === "asc") {
      return dateA.getTime() - dateB.getTime();
    } else {
      return dateB.getTime() - dateA.getTime();
    }
  });

  const { data: project } = useProject(id || "");

  const [selectedJobId, setSelectedJobId] = useState("");

  const jobsOptions = project?.data
    ? project?.data.jobs.map((job) => ({
      label: job.title,
      value: job._id,
    }))
    : [];

  const { updateJob, isPending: isUpdatingJob } = useUpdateJob(
    selectedJobId,
    id
  );

  const handleSubmit = () => {
    mediaRef.current?.submitForm();
  };

  useEffect(() => {
    if (project?.data) {
      const mediaItems =
        (project.data as any).jobs?.reduce(
          (acc: MediaCardProps[], job: Job) => {
            if (job.media && Array.isArray(job.media)) {
              const mediaCardItems = job.media.map((media) => ({
                media,
                relatedJob: job,
              }));
              return [...acc, ...mediaCardItems];
            }
            return acc;
          },
          []
        ) || [];

      setAllMedia(mediaItems);
    }
  }, [project]);

  const handleSave = async (data: {
    file: File | MediaItem;
    name: string;
    description: string;
    job: string;
  }) => {
    try {
      if (!data.file) {
        toast.error("Please select a file");
        return;
      }
      setSelectedJobId(data.job);
      // Create a new File object with the description as the name
      const fileExtension = data.file.name.split(".").pop();
      const newFile = new File(
        [data.file as File],
        `${data.name}.${fileExtension}`,
        {
          type: data.file.type,
        }
      );
      const formData = new FormData();
      formData.append("image", newFile);

      const uploadedFile = await uploadMedia(formData);
      toast.success("Media uploaded successfully");

      const relatedJob = project?.data.jobs.find((job) => job._id === data.job);

      if (!relatedJob) return;
      const newMedia = {
        ...uploadedFile.data,
        description: data.description,
        tags: relatedJob.tags,
      };

      const mediaItems = [...relatedJob.media, newMedia];
      // const jobData = { ...relatedJob, media: mediaItems };
      const result = await updateJob(
        { media: mediaItems },
        {
          onSuccess: () => {
            queryClient.refetchQueries({
              predicate: (query) =>
                (query.queryKey[0] as string).startsWith(`/projects/${id}`),
            });
            toast.success("Media added successfully");
            onClose();
          },
        }
      );
    } catch (error) {
      showErrorToast(error);
    }
  };

  return (
    <main className="relative space-y-6 mt-4">
      <TabHeader
        title="Media"
        subtitle="Recent media in last month"
        showFilters={jobsOptions.length > 0 ? true : false}
        buttonProps={{
          label: "Add Media",
          onClick: onOpen,
        }}
        onFilterClick={() => filterRef.current?.click()}
        onSortClick={() =>
          setSortOrder((prev) => {
            if (prev === "asc") {
              return "desc";
            } else return "asc";
          })
        }
      />
      {jobsOptions.length > 0 && (
        <div className="absolute top-20 right-4 w-fit">
          <Dropdown
            placement="bottom-end"
            classNames={{
              base: " rounded-1", // change arrow background
              content:
                "bg-[#F6F8FC] p-0 min-w-10 w-[120px] text-center dark:bg-[#1E1E1E] dark:text-white",
            }}
          >
            <DropdownTrigger>
              <div ref={filterRef}></div>
            </DropdownTrigger>
            <DropdownMenu
              disallowEmptySelection
              aria-label="Single selection example"
              selectedKeys={selectedKeys}
              selectionMode="single"
              variant="flat"
              // @ts-ignore
              onSelectionChange={setSelectedKeys}
            >
              <DropdownItem key={"all"} className="capitalize">
                All
              </DropdownItem>
              <>
                {jobsOptions?.map((job) => (
                  <DropdownItem key={job.value} className="capitalize">
                    {job.label}
                  </DropdownItem>
                ))}
              </>
            </DropdownMenu>
          </Dropdown>
        </div>
      )}
      {filteredMedia?.length === 0 && (
        <NoDataMsg
          icon={Clipboard}
          title="No Media Available"
          message="Get started by adding your first media"
        />
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2  lg:grid-cols-3 xl:grid-cols-4 gap-6 max-h-[360px] overflow-auto pr-1">
        {filteredMedia.map((mediaCardItem) => (
          <div className="" key={mediaCardItem.media._id}>
            <MediaCard mediaCardItem={mediaCardItem} projectId={id!} />
          </div>
        ))}
      </div>
      {isOpen && project && (
        <AddModal
          title="Add Media"
          isOpen={isOpen}
          onClose={onClose}
          onSave={handleSubmit}
          isLoading={isUploadingMedia || isUpdatingJob}
        >
          <AddMedia
            ref={mediaRef}
            onSave={handleSave}
            jobsOptions={jobsOptions}
          // project={project.data}
          // onClose={onClose}
          />
        </AddModal>
      )}
    </main>
  );
};

export default Media;