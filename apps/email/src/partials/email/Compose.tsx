import { useRef, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  X,
  Trash2,
  Paperclip,
  Maximize2,
  FileText,
  UserPlus,
  Minimize2,
  Minimize,
  Expand,
} from "lucide-react";
import juice from "juice";

import UniTxtEditor from "@rofodio/ui/uni-txt-editor";
import { formatHtmlForEmail } from "@rofodio/utils/general";
import { Attachment, EmailData } from "@rofodio/types/emails";
import showToast from "@rofodio/utils/show-toast";

const MAX_TOTAL_SIZE = 25 * 1024 * 1024; // 25MB
const MAX_SINGLE_FILE_SIZE = 5 * 1024 * 1024; // 5MB

interface ComposeProps {
  onClose: () => void;
  initialData?: {
    to: string;
    cc: string;
    bcc: string;
    subject: string;
    message: string;
  };
}

const Compose: React.FC<ComposeProps> = ({ onClose, initialData }) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: initialData || {
      to: "",
      cc: "",
      bcc: "",
      subject: "",
      message: "",
    },
  });

  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

  // useEffect(() => {
  //   const handleClickOutside = (event: MouseEvent) => {
  //     const target = event.target as HTMLElement;
  //     const isEmojiPickerClick =
  //       target.closest("[data-emoji-mart]") ||
  //       target.closest(".emoji-picker-container") ||
  //       target.closest(".ql-emoji");

  //     if (
  //       dialogRef.current &&
  //       !dialogRef.current.contains(target) &&
  //       !isEmojiPickerClick
  //     ) {
  //       onClose();
  //     }
  //   };
  //   document.addEventListener("mousedown", handleClickOutside);
  //   return () => document.removeEventListener("mousedown", handleClickOutside);
  // }, [onClose]);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files || []);

    // Check total size of existing attachments
    const currentSize = attachments.reduce(
      (sum, attachment) => sum + attachment.size,
      0
    );
    const newFilesSize = files.reduce((sum, file) => sum + file.size, 0);

    if (currentSize + newFilesSize > MAX_TOTAL_SIZE) {
      setError("Total attachments size cannot exceed 25MB");
      return;
    }

    // Filter out files that are too large
    const validFiles = files.filter((file) => {
      if (file.size > MAX_SINGLE_FILE_SIZE) {
        setError(`File ${file.name} is too large. Maximum size is 5MB`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    const newAttachments = await Promise.all(
      validFiles.map(async (file) => {
        const base64Content = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onloadend = () => {
            const base64 = (reader.result as string).split(",")[1];
            resolve(base64);
          };
        });

        return {
          filename: file.name,
          content: base64Content,
          contentType: file.type,
          size: file.size,
        };
      })
    );

    setAttachments((prev) => [...prev, ...newAttachments]);
  };

  const processEmailContent = (htmlContent: string) => {
    const imageAttachments: Attachment[] = [];
    let counter = 0;

    // Process inline images
    const processedHtml = htmlContent.replace(
      /<img[^>]+src="([^"]+)"/g,
      (match, src) => {
        if (src.startsWith("data:image/")) {
          const [, type, base64Data] =
            src.match(/^data:image\/([^;]+?);base64,(.+?)$/) || [];
          const contentId = `image${counter}@email`;

          imageAttachments.push({
            filename: `image${counter}.${type}`,
            content: base64Data,
            encoding: "base64",
            contentType: `image/${type}`,
            contentDisposition: "inline",
            contentId: contentId,
            cid: contentId,
            size: base64Data.length,
          });

          counter++;
          return match.replace(src, `cid:${contentId}`);
        }
        return match;
      }
    );

    return { processedHtml, imageAttachments };
  };

  const onSubmitForm = async (data: any) => {
    try {
      setError(null);
      const htmlContent = formatHtmlForEmail(data.message);
      const { processedHtml, imageAttachments } =
        processEmailContent(htmlContent);

      // Generate tracking ID and pixel
      const trackingId = Math.random().toString(36).substring(2);
      const trackingPixel = `<img src="${
        import.meta.env.VITE_DOMAIN_NAME
      }/api/email/tracking/${trackingId}" alt="" class="tracking-pixel" />`;

      const finalHtml = processedHtml + trackingPixel;
      const inlinedHtml = juice(finalHtml, {
        preserveMediaQueries: true,
        preserveFontFaces: true,
        preserveKeyFrames: true,
        removeStyleTags: false,
        insertPreservedExtraCss: true,
        extraCss: `
          .tracking-pixel { width:1px; height:1px; position:absolute; bottom:0; right:0; opacity:0; }
          .align-center { text-align: center !important; }
          .align-right { text-align: right !important; }
          .align-justify { text-align: justify !important; }
        `,
      });

      const emailData: EmailData = {
        to: data.to
          .split(",")
          .map((email: string) => email.trim())
          .filter(Boolean),
        cc: data.cc
          ?.split(",")
          .map((email: string) => email.trim())
          .filter(Boolean),
        bcc: data.bcc
          ?.split(",")
          .map((email: string) => email.trim())
          .filter(Boolean),
        subject: data.subject,
        html: inlinedHtml,
        text: processedHtml.replace(/<[^>]*>/g, ""),
        attachments: [...attachments, ...imageAttachments],
        trackingId,
      };

      const response = await fetch(
        `${import.meta.env.VITE_DOMAIN_NAME}/api/email/send`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(emailData),
        }
      );

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.error || "Failed to send email");
      }

      onClose();
    } catch (err) {
      showToast ("Failed to send email", "error");
      if (err instanceof Error) {
        setError(err.message || "Network error occurred");
      } else {
        setError("Network error occurred");
      }
    }
  };

  const getWindowClasses = () => {
    if (isMinimized) return "h-20 w-96";
    if (isMaximized) return "w-[95vw] h-[90vh] fixed top-[5vh] left-[2.5vw]";
    return "w-[320px]  lg:w-[650px]  overflow-y-auto";
  };

  return (
    <div className="fixed bottom-[6px] lg:bottom-1 right-[10px] lg:right-1 z-50">
      <div
        ref={dialogRef}
        className={`bg-white dark:bg-gray-800 rounded-lg p-2 border border-gray-200 dark:border-gray-400 shadow-xl transition-all duration-200 ease-in-out flex flex-col overflow-y-auto ${getWindowClasses()}`}
        style={isMaximized ? { width: "calc(100vw - 130px)", left: "105px" } : undefined}
        >
        {/* Header */}
        <div className="px-6 py-4 dark:text-gray-200 rounded-t-lg border-b dark:border-gray-500 border-gray-200 flex items-center justify-between flex-shrink-0">
          <h2 className="text-sm lg:text-lg font-semibold dark:text-gray-200  text-gray-700">
            New Message
          </h2>
          <div className={`"flex items-center space-x-4" ${isMinimized && "mr-11"}`}>
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1 mr-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-full transition-colors"
              aria-label={isMinimized ? "Maximize" : "Minimize"}
            >
              {isMinimized ? (
                <Maximize2 className="w-4 h-4" />
              ) : (
                <Minimize2 className="w-4 h-4" />
              )}
            </button>
            {!isMinimized && (
              <button
                onClick={() => setIsMaximized(!isMaximized)}
                className="p-1  hover:bg-gray-100 rounded-full transition-colors dark:hover:bg-gray-600"
                aria-label={isMaximized ? "Restore" : "Maximize"}
              >
                {!isMaximized ? (
                  <Expand className="w-4 h-4" />
                ) : (
                  <Minimize className="w-4 h-4" />
                )}
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors dark:hover:bg-gray-600"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {!isMinimized && (
          <form
            onSubmit={handleSubmit(onSubmitForm)}
            className="flex flex-col flex-grow overflow-hidden"
          >
            {/* Recipients Section */}
            <div className="p-3 space-y-4 flex flex-col">
              <input
                {...register("to", { required: "Recipients are required" })}
                className="w-full p-2 text-sm lg:text-base border-b border-gray-200 focus:outline-none focus:border-blue-500 bg-white dark:bg-gray-900 dark:border-gray-600"
                placeholder="To:"
              />

              <div className="flex space-x-8">
                {!showCc && (
                  <button
                    type="button"
                    onClick={() => setShowCc(true)}
                    className="text-gray-500 hover:text-gray-700 text-sm lg:text-base transition-colors"
                  >
                    Cc
                  </button>
                )}
                {!showBcc && (
                  <button
                    type="button"
                    onClick={() => setShowBcc(true)}
                    className="text-gray-500 hover:text-gray-700 transition-colors flex items-center gap-2"
                  >
                    Bcc
                    <UserPlus className="h-4 w-4" />
                  </button>
                )}
              </div>

              {showCc && (
                <input
                  {...register("cc")}
                  className="w-full p-2 text-sm lg:text-base border-b border-gray-200 focus:outline-none focus:border-blue-500 bg-white dark:bg-gray-900 dark:border-gray-600"
                  placeholder="Cc:"
                />
              )}

              {showBcc && (
                <input
                  {...register("bcc")}
                  className="w-full p-2 text-sm lg:text-base border-b border-gray-200 focus:outline-none focus:border-blue-500 bg-white dark:bg-gray-900 dark:border-gray-600"
                  placeholder="Bcc:"
                />
              )}

              <input
                {...register("subject", { required: "Subject is required" })}
                className="w-full p-2 text-sm lg:text-base border-b border-gray-200 focus:outline-none focus:border-blue-500 bg-white dark:bg-gray-900 dark:border-gray-600"
                placeholder="Subject "
              />
            </div>

            {/* Editor Section */}
            <div className="flex-grow">
              <UniTxtEditor
                content={watch("message")}
                label="Email Content"
                isRequired
                minHeight='300px'
                features={{
                  formatting: true,
                  lists: true,
                  headings: true,
                  links: true,
                  mentions: false,
                  alignment: true,
                  code: true,
                  emojis: true,
                  images: true,
                }}
                onChange={(content) => setValue("message", content)}
                portalContainer={null}
              />
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200 bg-white flex items-center justify-between flex-shrink-0 dark:bg-gray-800 dark:border-gray-600">
              <div className="flex items-center gap-4">
                <label className="cursor-pointer">
                  <Paperclip className="h-5 w-5 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-500" />
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </label>

                {/* Attachments */}
                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {attachments.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 bg-gray-100 px-2 py-1 rounded text-sm"
                      >
                        <FileText className="h-4 w-4" />
                        <span className="max-w-[100px] truncate">
                          {file.filename}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setAttachments((files) =>
                              files.filter((_, i) => i !== index)
                            )
                          }
                          className="hover:text-red-500"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-blue-600 text-white px-4 py-2 rounded-2xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {isSubmitting ? "Sending..." : "Send"}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className={`"text-gray-700 px-4 py-2 rounded-2xl text-sm font-semibold border-2 border-gray-200 hover:bg-gray-100 flex items-center gap-2 transition-colors dark:border-gray-500 dark:text-red-300 dark:hover:bg-red-300/30" ${!isMinimized && !isMaximized && 'mr-11'} `}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}
    </div>
  );
};

export default Compose;
