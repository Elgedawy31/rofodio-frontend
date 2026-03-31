import ImagePreviewWrapper from "@/components/client/PreviewImage/ImagePreviewWrapper";
import Media from "@/types/media.type";
import { Modal, ModalContent, ModalBody } from "@heroui/react";
import { Pencil, Trash } from "lucide-react";
import { useState } from "react";

// type MediaItem = {
//   id: number;
//   title: string;
//   description: string;
//   imageUrl: string;
//   relatedJobs: string[];
//   createdAt: string;
// };
type modalProps = {
  isOpen: boolean;
  onOpenChange: () => void;
  onClose: () => void;
  mediaItem?: Media;
  handleOpenEdit: () => void;
  handleOpenDelete: () => void;
};

export default function PreviewMediaModal({
  isOpen,
  onOpenChange,
  onClose,
  mediaItem,
  handleOpenEdit,
  handleOpenDelete,
}: modalProps) {
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <>
      {/* Image Lightbox Preview */}
      <ImagePreviewWrapper
        open={previewOpen}
        setOpen={setPreviewOpen}
        imageUrl={mediaItem?.url || ""}
        onLightboxOpen={() => {
          // Tell parent modal to temporarily disable outside click closing
          document.body.classList.add('lightbox-active');
        }}
        onLightboxClose={() => {
          // Re-enable outside click closing
          document.body.classList.remove('lightbox-active');
        }}
      />
      <Modal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        hideCloseButton
        size="5xl"
        // closeButton={null}
        classNames={{
          //   wrapper: "items-center",
          base: "rounded-[20px]",
          backdrop:
            "bg-gradient-to-t from-zinc-900 to-zinc-900/10 backdrop-opacity-20",
          closeButton: "top-[14px]",
          body: "p-3 pl-6",
          footer: "flex justify-between gap-6",
        }}
        onClose={onClose}
      >
        <ModalContent>
          <>
            <ModalBody>
              <div className="flex flex-col-reverse sm:flex-row gap-4">
                {/* text  */}
                <div className="flex-1 mt-[14px]">
                  <div className="flex justify-between gap-2">
                    <h2 className="font-semibold dark:text-white text-[#101010] text-2xl leading-7 mb-4 truncate">
                      {mediaItem?.name}
                    </h2>
                    <div className="flex gap-2">
                      <div
                        className="flex items-center justify-center w-7 h-7 rounded-full bg-[#EBF3FF] cursor-pointer"
                        onClick={handleOpenEdit}
                      >
                        <Pencil size={18} />
                      </div>
                      <div
                        className="flex items-center justify-center w-7 h-7 rounded-full bg-[#EBF3FF] cursor-pointer"
                        onClick={handleOpenDelete}
                      >
                        <Trash size={18} />
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-[#808081] leading-4">
                    {mediaItem?.description}
                  </p>
                  {/* date and type  */}
                  <div className="flex justify-between items-center text-sm leading-4">
                    <p className=" text-primary-500 mt-2">2024-04-07</p>
                    <p className="text-[#808081]">2.5 MB</p>
                  </div>
                </div>
                {/* image  */}
                <div className="sm:w-[60%] h-[517px] rounded-[20px] cursor-pointer">
                  <img
                    src={mediaItem?.url}
                    alt="media"
                    className="w-full h-full rounded-[20px]"
                    onClick={() => setPreviewOpen(true)}
                  />
                </div>
              </div>
            </ModalBody>
          </>
        </ModalContent>
      </Modal>
    </>
  );
}
