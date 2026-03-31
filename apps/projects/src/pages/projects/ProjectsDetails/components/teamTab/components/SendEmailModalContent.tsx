import React, { useState } from 'react'
import { Attachment } from "@rofodio/types/emails";
import UniTextInput from '@rofodio/ui/uni-text-input';
import UniTxtEditor from '@rofodio/ui/uni-txt-editor';


function SendEmailModalContent({ error, errors, register, watch, setValue, attachments, setAttachments }: { error: string | null, errors: any, register: any, watch: any, setValue: any, attachments: Attachment[], setAttachments: React.Dispatch<React.SetStateAction<Attachment[]>> }) {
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

  return (
    <div>
      <div className="space-y-6 p-4">
        <div className="space-y-6 flex flex-col">
          {/* To Field with CC/BCC Controls */}
          <div className="space-y-2 flex flex-col">
            <div className="flex items-center gap-3">
              <UniTextInput
                labelPlacement="outside"
                type="email"
                label="To"
                placeholder="Enter recipient email addresses (comma-separated)"
                isRequired
                isDisabled
                isInvalid={!!errors.to}
                errorMessage={errors.to?.message}
                {...register("to")}
              />
              <div className="flex items-center gap-2 mt-5">
                {!showCc && (
                  <button
                    type="button"
                    onClick={() => setShowCc(true)}
                    className="text-sm text-primary-800 dark:text-primary-300 hover:text-primary-600"
                  >
                    Cc
                  </button>
                )}
                {!showBcc && (
                  <button
                    type="button"
                    onClick={() => setShowBcc(true)}
                    className="text-sm text-primary-800 dark:text-primary-300 hover:text-primary-600"
                  >
                    Bcc
                  </button>
                )}
              </div>
            </div>

            {/* CC Field */}
            {showCc && (
              <div className="ml-2">
                <UniTextInput
                  labelPlacement="outside"
                  type="email"
                  label="Cc"
                  placeholder="Enter CC email addresses (comma-separated)"
                  isInvalid={!!errors.cc}
                  errorMessage={errors.cc?.message}
                  {...register("cc")}
                />
              </div>
            )}

            {/* BCC Field */}
            {showBcc && (
              <div className="ml-2">
                <UniTextInput
                  labelPlacement="outside"
                  type="email"
                  label="Bcc"
                  placeholder="Enter BCC email addresses (comma-separated)"
                  isInvalid={!!errors.bcc}
                  errorMessage={errors.bcc?.message}
                  {...register("bcc")}
                />
              </div>
            )}
          </div>

          {/* Subject Field */}
          <div>
            <UniTextInput
              labelPlacement="outside"
              type="text"
              label="Subject"
              placeholder="Enter email subject"
              isRequired
              isInvalid={!!errors.subject}
              errorMessage={errors.subject?.message}
              {...register("subject")}
            />
          </div>

          {/* Email Content Editor */}
          <div className="mt-6">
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
              onChange={(e) => setValue("message", e)}
              portalContainer={null}
            />
            {errors.message && (
              <div className="text-red-600 text-sm mt-2">
                {errors.message.message}
              </div>
            )}
          </div>

          {/* Attachments Section */}
          <div className="mt-4">
            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              Attachments
            </label>
            <div className="flex items-center gap-4">
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                className="block w-full text-sm text-gray-500
                                file:mr-4 file:py-2 file:px-4
                                file:rounded-md file:border-0
                                file:text-sm file:font-semibold
                                file:bg-primary-50 file:text-primary-600
                                hover:file:bg-primary-100"
              />
            </div>
            {/* Display attached files */}
            {attachments.length > 0 && (
              <div className="mt-2 space-y-1">
                {attachments.map((file, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                    <span>{file.filename}</span>
                    <button
                      type="button"
                      onClick={() => setAttachments(prev => prev.filter((_, i) => i !== index))}
                      className="text-red-500 hover:text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="text-red-600 text-sm mt-2">
              {error}
            </div>
          )}
        </div>
      </div>
    </ div>
  )
}

export default SendEmailModalContent
