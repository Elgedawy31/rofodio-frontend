import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Paperclip, File, UserPlus } from "lucide-react";
import juice from "juice";

import UniTxtEditor from "@rofodio/ui/uni-txt-editor";
import { Attachment, EmailFormData } from "@rofodio/types/emails";
import showToast from "@rofodio/utils/show-toast";

const NewEmail: React.FC = () => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EmailFormData>({
    defaultValues: {
      to: "",
      cc: "",
      bcc: "",
      subject: "",
      message: "",
      title: "",
    },
  });

  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showCc, setShowCc] = useState<boolean>(false);
  const [showBcc, setShowBcc] = useState<boolean>(false);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files || []);
    const newAttachments = await Promise.all(
      files.map(async (file) => {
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

    const processedHtml = htmlContent.replace(
      /<img[^>]+src="([^"]+)"/g,
      (match, src) => {
        if (src.startsWith("data:image/")) {
          const [, type, base64Data] = src.match(
            /^data:image\/([^;]+?);base64,(.+?)$/
          ) as RegExpMatchArray;
          const contentId = `image${counter}@email`;

          imageAttachments.push({
            filename: `image${counter}.${type}`,
            content: base64Data,
            contentType: `image/${type}`,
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

  const onSubmit = async (data: EmailFormData) => {
    setError(null);

    try {
      const { processedHtml, imageAttachments } = processEmailContent(
        data.message
      );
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

      const emailData = {
        to: data.to
          .split(",")
          .map((email) => email.trim())
          .filter(Boolean),
        cc: data.cc
          ?.split(",")
          .map((email) => email.trim())
          .filter(Boolean),
        bcc: data.bcc
          ?.split(",")
          .map((email) => email.trim())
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

      const result = await response.json();

      if (result?.success) {
        navigate("/email");
      } else {
        throw new Error(result.error || "Failed to send email");
      }
    } catch (err) {
      showToast("Error sending email.","error");
      setError((err as Error).message || "Network error occurred");
    }
  };

  return (
    <div
      className="p-6 rounded-3xl bg-white dark:bg-gray-800"
      style={{ minHeight: "calc(100vh - 220px)" }}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col space-y-4"
      >
        <div className="flex flex-col space-y-4">
          {/* Recipients */}
          <input
            {...register("to", { required: "Recipients are required" })}
            placeholder="To:"
            className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {errors.to && (
            <div className="bg-red-50 border border-red-500 text-red-800 px-4 py-3 rounded-lg">
              <p className="text-sm">{errors.to.message}</p>
            </div>
          )}

          {/* CC/BCC Controls */}
          <div className="flex flex-wrap justify-between">
            <button
              type="button"
              onClick={() => setShowCc(!showCc)}
              className="text-gray-500 hover:text-gray-700 px-2 py-1 rounded-md"
            >
              Cc
            </button>
            <button
              type="button"
              onClick={() => setShowBcc(!showBcc)}
              className="text-gray-500 hover:text-gray-700 px-2 py-1 rounded-md flex items-center gap-2"
            >
              <span>Bcc</span>
              <UserPlus className="w-4 h-4" />
            </button>
          </div>

          {/* CC Field */}
          {showCc && (
            <input
              {...register("cc")}
              placeholder="Cc:"
              className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          )}

          {/* BCC Field */}
          {showBcc && (
            <input
              {...register("bcc")}
              placeholder="Bcc:"
              className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          )}

          {/* Subject */}
          <input
            {...register("subject", { required: "Subject is required" })}
            placeholder="Subject"
            className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {errors.subject && (
            <div className="bg-red-50 border border-red-500 text-red-800 px-4 py-3 rounded-lg">
              <p className="text-sm">{errors.subject.message}</p>
            </div>
          )}
        </div>

        {/* Editor */}
        <div className="flex-grow" id="email-editor-container">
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
        <div className="flex items-center justify-between gap-4 pt-4">
          <div className="flex items-center gap-4">
            {/* File Upload */}
            <label className="cursor-pointer">
              <Paperclip className="h-5 w-5 text-gray-600" />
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
                  <span
                    key={index}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 gap-2 group hover:bg-gray-200"
                  >
                    <File className="h-4 w-4" />
                    <span>{file.filename}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setAttachments((prev) =>
                          prev.filter((_, i) => i !== index)
                        );
                      }}
                      className="ml-1 text-gray-400 hover:text-red-500 rounded-full p-0.5 focus:outline-none"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-3 w-3"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Send Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2  bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Sending..." : "Send"}
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-500 text-red-800 px-4 py-3 rounded-lg">
            <p className="text-sm">{error}</p>
          </div>
        )}
      </form>
    </div>
  );
};

export default NewEmail;
