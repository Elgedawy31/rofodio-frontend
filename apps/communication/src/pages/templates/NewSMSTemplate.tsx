import React, { useEffect, useState } from "react";
import { FileText, SquareCheckBig, Square } from "lucide-react";
import PhoneNumberInput from "../../partials/templates/PhoneNumberInput";
import { useLocation, useNavigate } from "react-router-dom";
import { set, useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";

import RecipientsSection from "../../partials/templates/RecipientsSection";
import PageHeader from "../../components/ui/PageHeader";
import { createTemplate, updateTemplate, clearError } from "../../store/slices/smsSlice";
// import { fetchContacts } from "@rofodio/store/contacts-slice";
import { AppDispatch, RootState } from "../../store/store";
import showToast from "@rofodio/utils/show-toast";

// interface TemplateData {
//   id: string;
//   title: string;
//   messageBody: string;
//   targetRecipients: string[];
//   recipients: Array<{ id: string | { _id: string } }>;
// }

interface FormValues {
  title: string;
  messageBody: string;
  targetRecipients: string[];
  directPhoneNumbers?: string[];
}

interface RecipientData {
  details: string;
  id: string;
  model: string;
  name: string;
  phoneNumber:
  | string
  | {
    status: string | null;
    lastCallTime: string | null;
    forwardingNumber: string | null;
    number: string | null;
  };
}

interface ProcessedData {
  directNumbersToRemove?: string[];
  directPhoneNumbers?: string[];
  messageBody: string;
  recipientsToRemove?: string[];
  targetRecipients: (string | { id: string; phoneNumberId: string })[];
  title: string;
}

const NewSMSTemplate = () => {
  const [url, setUrl] = useState("");
  const [directPhoneNumbers, setDirectPhoneNumbers] = useState<string[]>([]);
  const [isUrlShortened, setIsUrlShortened] = useState(false);
  const [originalUrl, setOriginalUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const { isEditing, templateData } = location.state || {};
  const { error } = useSelector((state: RootState) => state.sms);

  useEffect(() => {
    if (isEditing && templateData?.directPhoneNumbers) {
      setDirectPhoneNumbers(templateData.directPhoneNumbers);
    }
  }, [isEditing, templateData]);

  // useEffect(() => {
  //   dispatch(fetchContacts({ search: "", page: 1, limit: 50 }));
  // }, [dispatch]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<FormValues>({
    defaultValues: {
      title: isEditing && templateData ? templateData.title : "",
      messageBody: isEditing && templateData ? templateData.messageBody : "",
      targetRecipients:
        isEditing && templateData
          ? templateData.recipients.map(
            (recipient: {
              id: string | { id: string; phoneNumberId: string };
            }) => (typeof recipient === "object" ? recipient.id : recipient)
          )
          : [],
    },
    resolver: (values: FormValues) => {
      const errors: Partial<
        Record<keyof FormValues, { type: string; message: string }>
      > = {};
      if (!values.title?.trim()) {
        errors.title = {
          type: "required",
          message: "Title is required",
        };
      }
      if (!values.messageBody?.trim()) {
        errors.messageBody = {
          type: "required",
          message: "Message is required",
        };
      }
      if (!values.targetRecipients?.length && !directPhoneNumbers?.length) {
        errors.targetRecipients = {
          type: "required",
          message: "At least one recipient or direct phone number is required",
        };
      }
      return {
        values,
        errors,
      };
    },
  });

  const handleCancel = () => {
    navigate("/communication/sms/template");
  };

  const onSubmit = (data: FormValues) => {
    setLoading(true);

    const originalRecipientIds =
      templateData?.recipients.map((r: string) => {
        if (r.includes("-")) {
          const [id, phoneNumberId] = r.split("-");
          return {
            id: id.trim(),
            phoneNumberId: phoneNumberId.trim(),
          };
        } else {
          return r.trim();
        }
      }) || [];

    // Process recipients to handle the format id-phoneNumberId
    const refactoredRecipients = data.targetRecipients.map((item) => {
      if (item.includes("-")) {
        const [id, phoneNumberId] = item.split("-");
        return {
          id: id.trim(),
          phoneNumberId: phoneNumberId.trim(),
        };
      } else {
        return item.trim();
      }
    });

    const newRecipientIds = refactoredRecipients || [];
    const normalize = (item: string | { id: string, phoneNumberId: string }) =>
      typeof item === "string" ? item : `${item.id}-${item.phoneNumberId}`;

    const originalSet = new Set(originalRecipientIds.map(normalize));

    const addedRecipients = newRecipientIds.filter((item) => {
      const idValue = normalize(item);
      return !originalSet.has(idValue);
    });

    const newIdSet = new Set(newRecipientIds.map(normalize));

    const removedRecipients = originalRecipientIds.filter((item: any) => {
      const idValue = normalize(item);
      return !newIdSet.has(idValue);
    });

    const originalDirectNumbers =
      isEditing && templateData?.directPhoneNumbers
        ? templateData.directPhoneNumbers
        : [];
    const addedDirectNumbers = directPhoneNumbers.filter(
      (num: string) => !originalDirectNumbers.includes(num)
    );
    const removedDirectNumbers = originalDirectNumbers.filter(
      (num: string) => !directPhoneNumbers.includes(num)
    );


    let processedData: ProcessedData = {
      title: data.title?.trim() || "",
      messageBody:
        (data.messageBody?.trim() || "") +
        (isUrlShortened && url.trim() ? " " + url : ""),
      directNumbersToRemove: [],
      directPhoneNumbers: [],
      recipientsToRemove: [],
      targetRecipients: [],
    };

    if (isEditing) {
      if (addedDirectNumbers.length > 0) {
        processedData.directPhoneNumbers = addedDirectNumbers;
      }
      if (removedDirectNumbers.length > 0) {
        processedData.directNumbersToRemove = removedDirectNumbers;
      }
    } else {
      processedData.directPhoneNumbers = addedDirectNumbers;
    }

    if (isEditing) {
      // Case 1 & 3: If there are new recipients to add
      if (addedRecipients.length > 0 && removedRecipients.length === 0) {
        processedData.targetRecipients = addedRecipients;
      }

      // Case 2 & 3: If there are recipients to remove
      if (addedRecipients.length === 0 && removedRecipients.length > 0) {
        processedData.recipientsToRemove = removedRecipients;
      }

      // Case 3 & 3: If there are recipients to remove and to add
      if (addedRecipients.length > 0 && removedRecipients.length > 0) {
        processedData.recipientsToRemove = removedRecipients;
        processedData.targetRecipients = addedRecipients;
      }
    } else {
      // For create mode, just send all selected recipients
      processedData.targetRecipients = newRecipientIds;
    }

    if (!processedData.title || !processedData.messageBody) {
      return;
    }

    try {
      const action = isEditing
        ? dispatch(
          updateTemplate({
            id: templateData.id,
            updateData: processedData,
          })
        )
        : dispatch(createTemplate(processedData));

      action
        .unwrap()
        .then((result) => {
          // console.log('Success:', result);
          setLoading(false);
          navigate("/communication/sms/template");
        })
        .catch((error) => {
          setLoading(false);

        });

    } catch (error) {
      setLoading(false);

    }
  }

  const shortenUrl = async (longUrl: string) => {
    try {
      const response = await fetch(
        `https://tinyurl.com/api-create.php?url=${encodeURIComponent(longUrl)}`
      );
      if (!response.ok) throw new Error("Failed to shorten URL");
      const shortUrl = await response.text();
      return shortUrl;
    } catch (error) {
      showToast("Failed to shorten URL. Please try again later.", "error");
      return null;
    }
  };
  useEffect(() => {
    if (typeof error === "string" && error.trim() !== "") {
      showToast(error, "error");
      dispatch(clearError())
    }
  }, [error]);



  console.log('error', error);
  return (
    <div className=" p-6">
      <PageHeader isFromTemplate={true}>
        <div className="flex items-center gap-2">
          <FileText className="text-gray-600 dark:text-gray-300" size={24} />
          <h2 className="text-lg font-medium dark:text-white">
            {isEditing ? "Edit Template" : "New Template"}
          </h2>
        </div>
      </PageHeader>
      {/* <div className="  p-6 w-full bg-white dark:bg-gray-800 rounded-3xl shadow"> */}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="p-6 w-full bg-white dark:bg-gray-800 rounded-3xl shadow"
      >
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Title</label>
          <input
            minLength={3}
            className={`w-full border ${errors.title ? "border-red-500" : "border-gray-200 dark:border-gray-500"} rounded-lg p-3 dark:bg-gray-900`}
            {...register("title", {
              required: "Title is required",
              validate: (value) =>
                value.trim() !== "" || "Title cannot be empty",
            })}
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>
          )}
        </div>

        {/* Recipients Section */}
        <RecipientsSection
          selectedRecipients={watch("targetRecipients") || []}
          setSelectedRecipients={(recipients: string[]) => {
            setValue("targetRecipients", recipients, { shouldValidate: true });
          }}
          error={errors.targetRecipients?.message as string | undefined}
          setValue={(
            field: string,
            value: any,
            options?: { shouldValidate?: boolean }
          ) => setValue(field as keyof FormValues, value, options)}
        />

        <PhoneNumberInput
          selectedPhoneNumbers={directPhoneNumbers}
          setSelectedPhoneNumbers={setDirectPhoneNumbers}
          error={errors.directPhoneNumbers?.message}
          setValue={(name, value, options) => {
            if (name === "directPhoneNumbers") {
              setValue(name, value, options);
            }
          }}
        />

        {/* Message Section */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Message</label>
          <textarea
            className={`w-full border ${errors.messageBody ? "border-red-500" : "border-gray-200 dark:border-gray-500"} rounded-2xl p-3 min-h-[150px] resize-none dark:bg-gray-900`}
            {...register("messageBody", {
              required: "Message is required",
              validate: (value) =>
                value.trim() !== "" || "Message cannot be empty",
            })}
            placeholder="White Friday offers start Now ! Get 30% off until 11/30. Use code WF30 at checkout."
          />
          {errors.messageBody && (
            <p className="mt-1 text-sm text-red-500">
              {errors.messageBody.message}
            </p>
          )}
        </div>

        {/* short url */}
        <div className="flex items-center justify-between gap-2 mb-8">
          <div className="flex items-center  w-[75%]">
            <input
              type="text"
              className="flex-1 bg-white border w-full px-3 py-3  rounded-lg p-3 dark:bg-gray-900 border-gray-200 dark:border-gray-500"
              placeholder="https://www.urban-rugs.com/discount/WFUR20.COM"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
          <button
            className="flex items-center gap-2 text-gray-600 dark:text-gray-300 dark:text-gray-300 px-4 py-3"
            type="button"
            onClick={async (e) => {
              e.stopPropagation();
              if (!url.trim()) return;

              if (isUrlShortened) {
                setUrl(originalUrl);
                setIsUrlShortened(false);
              } else {
                const shortened = await shortenUrl(url);
                if (shortened) {
                  setOriginalUrl(url);
                  setUrl(shortened);
                  setIsUrlShortened(true);
                }
              }
            }}
            disabled={!url.trim()}
          >
            {isUrlShortened ? (
              <SquareCheckBig
                size={19}
                className={isUrlShortened ? "text-primary-900" : ""}
              />
            ) : (
              <Square size={19} />
            )}
            Short URL link
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-4">
          <button
            type="button"
            className="px-6 py-2 w-36 border rounded-full border-primary-800 dark:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 font-semibold"
            onClick={handleCancel}
          >
            Cancel
          </button>
          <button
            disabled={loading}
            type="submit"
            className="px-6 py-2 w-36 bg-primary-900 text-white rounded-full hover:bg-primary-700 font-semibold"
          >
            {loading ? "Saving..." : isEditing ? "Update " : "Create "}
          </button>
        </div>
      </form>
      {/* </div> */}
    </div>
  );
};

export default NewSMSTemplate;
