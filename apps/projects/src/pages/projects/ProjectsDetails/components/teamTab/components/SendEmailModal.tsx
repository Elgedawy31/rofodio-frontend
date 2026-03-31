import { useState } from "react";
import SendEmailModalContent from "./SendEmailModalContent";

import { Attachment, EmailFormData } from "@rofodio/types/emails";
import { useForm } from "react-hook-form";
import juice from "juice";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import AddModal from "@rofodio/ui/add-modal";

function SendEmailModal({
  openSendEmail,
  setOpenSendEmail,
  email
}: {
  openSendEmail: boolean;
  setOpenSendEmail: (open: boolean) => void;
  email: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const formSchema = z.object({
    to: z
      .string()
      .min(1, "Recipient is required")
      .refine(
        (value) =>
          value
            .split(",")
            .every(
              (email) => z.string().email().safeParse(email.trim()).success
            ),
        "One or more emails are invalid"
      ),
    subject: z.string().min(1, "Subject is required"),
    message: z.string().min(1, "Message is required"),
    cc: z
      .string()
      .optional()
      .refine(
        (value) =>
          !value ||
          value
            .split(",")
            .every(
              (email) => z.string().email().safeParse(email.trim()).success
            ),
        "One or more CC emails are invalid"
      ),
    bcc: z
      .string()
      .optional()
      .refine(
        (value) =>
          !value ||
          value
            .split(",")
            .every(
              (email) => z.string().email().safeParse(email.trim()).success
            ),
        "One or more BCC emails are invalid"
      ),
  });

  // Update your useForm hook
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EmailFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      to: email,
      cc: "",
      bcc: "",
      subject: "",
      message: "",
    },
  });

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
      const trackingPixel = `<img src="${import.meta.env.VITE_DOMAIN_NAME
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
          headers: {
            "Content-Type": "application/json",
            Cookie: document.cookie,
          },

          body: JSON.stringify(emailData),
        }
      );

      const result = await response.json();

      if (result?.success) {
        toast.success("Email sent successfully");
        setOpenSendEmail(false);
      } else {
        throw new Error(result.error || "Failed to send email");
      }
    } catch (err) {
      console.error("Email send error:", err);
      setError((err as Error).message || "Network error occurred");
    }
  };
  return (
    <>
      <AddModal
        isOpen={openSendEmail}
        onClose={() => setOpenSendEmail(false)}
        onOpenChange={(isOpen) => setOpenSendEmail(isOpen)}
        onSave={() => handleSubmit(onSubmit)}
        title={`Send Email`}
        size="2xl"
        isLoading={isSubmitting}
        cancelButtonText="Cancel"
      >
        <SendEmailModalContent
          error={error}
          register={register}
          watch={watch}
          setValue={setValue}
          errors={errors}
          attachments={attachments}
          setAttachments={setAttachments}
        />
      </AddModal>
    </>
  );
}

export default SendEmailModal;
