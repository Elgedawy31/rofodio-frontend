import React, { useEffect, useState, useRef } from "react";
import {
  Calendar,
  SquarePen,
  Clock,
  SquareCheckBig,
  Square,
  Paperclip,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";

import PageHeader from "../../components/ui/PageHeader";
import RecipientsSection from "../../partials/templates/RecipientsSection";
import AdvancedSettings from "../../partials/inbox/AdvancedSettings";
import PhoneNumberInput from "../../partials/templates/PhoneNumberInput";
import SuccessModal from "../../partials/inbox/SuccessModal";

import {
  getAllTemplates,
  resetSMSSettings,
  updateSMSSettings,
  sendSMS,
  scheduleNewSMS,
  uploadMMSMedia,
} from "../../store/slices/smsSlice";
// import { fetchContacts } from "@rofodio/store/contacts-slice";
import { AppDispatch, RootState } from "../../store/store";
import {
  SMSSettingsResponse,
  TemplateResponse,
  ResetSMSSettingsApiResponse,
  TemplateRecipient,
  ScheduleSMSData,
  SendSMSData,
  UpdateSMSSettingsResponse,
} from "./../../lib/Sms";
import showToast from "@rofodio/utils/show-toast";
import { DatePickerComponent } from "../../partials/components/ui/DatePickerComponent";
import { TimePickerField } from "../../partials/components/ui/TimePickerField";

interface FormData {
  recipients: string[];
  scheduleDate: string;
  scheduleTime: string;
  message: string;
  directPhoneNumbers?: string[];
}

function NewSms() {
  const [url, setUrl] = useState("");
  const [isUrlShortened, setIsUrlShortened] = useState(false);
  const [originalUrl, setOriginalUrl] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const [selectedTab, setSelectedTab] = useState("Custom");
  const [message, setMessage] = useState("");
  const [isScheduleEnabled, setIsScheduleEnabled] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] =
    useState<TemplateResponse | null>(null);
  const [settings, setSettings] = useState<SMSSettingsResponse | null>(null);
  const [directPhoneNumbers, setDirectPhoneNumbers] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const { data: templates = [], totalPages } = useSelector((state: RootState) => state.sms.templates);
  // console.log({templates})
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<FormData>({
    defaultValues: {
      recipients: [],
      scheduleDate: "",
      scheduleTime: "",
      message: "",
    },
  });

  useEffect(() => {
    const params = {
      page: currentPage,
      limit: itemsPerPage,
    };

    // dispatch(fetchContacts({ search: '', page: 1, limit: 10 }));
    setIsLoadingTemplates(true);
    dispatch(getAllTemplates(params))
      .unwrap()
      .then((result: { data: TemplateResponse[]; totalPages: number }) => {
        setHasNextPage(result.totalPages > currentPage);
      })
      .catch((error: Error) => {
        showToast("Failed to fetch templates", "error");
      })
      .finally(() => setIsLoadingTemplates(false));
    dispatch(resetSMSSettings())
      .unwrap()
      .then((response: ResetSMSSettingsApiResponse) => {
        setSettings(response.data);
      })
      .catch((error: Error) => {
        showToast("Failed to reset settings", "error");
      });
  }, [dispatch]);

  useEffect(() => {
    setMessage("");
    setSelectedTemplate(null);
    setDirectPhoneNumbers([]);
    setValue("directPhoneNumbers", [], { shouldValidate: true });
  }, [selectedTab]);

  useEffect(() => {
    setMessage("");
    setSelectedTemplate(null);
    setDirectPhoneNumbers([]);
    setValue("recipients", [], { shouldValidate: true });
    setValue("directPhoneNumbers", [], { shouldValidate: true });
  }, [selectedTab, setValue]);

  useEffect(() => {
    // Check if we're coming from "Use" action
    if (location.state?.isUsing && location.state?.templateData) {
      const template = location.state.templateData as TemplateResponse;

      // Set template related data
      setSelectedTab("Template");
      setSelectedTemplate(template);
      setMessage(template.messageBody);

      // Handle recipients - get IDs correctly for all types (User, Contact, DirectNumber)
      const recipientIds = template.recipients.map(
        (recipient: TemplateRecipient | string) => {
          if (typeof recipient === "string") {
            return recipient;
          }
          // For DirectNumber, use phoneNumber as ID since no _id exists
          if (recipient.model === "DirectNumber") {
            return recipient.phoneNumber;
          }
          // For Contacts with phoneNumberId, combine _id and phoneNumberId
          if (recipient.model === "Contact" && recipient.phoneNumberId) {
            return `${recipient._id}-${recipient.phoneNumberId}`;
          }
          // Default case for Users and Contacts without phoneNumberId
          return recipient._id;
        }
      );

      setValue("recipients", recipientIds as string[]);

      // Handle direct phone numbers from template
      if (template.directPhoneNumbers) {
        setDirectPhoneNumbers(template.directPhoneNumbers);
        setValue("directPhoneNumbers", template.directPhoneNumbers, {
          shouldValidate: true
        });
      }

      // Find and select the template in the dropdown
      const selectedTemplateOption = templates?.find(
        (t) => t.id === template.id
      );
      if (selectedTemplateOption) {
        setSelectedTemplate(selectedTemplateOption);
      }
    }
  }, [location.state, setValue, templates]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) return;
    const files = Array.from(event.target.files);

    // Check max count
    if (selectedFiles.length + files.length > 10) {
      alert("Maximum 10 files can be uploaded at once");
      return;
    }

    // Check file types and sizes
    const invalidFiles = files.filter((file: File) => {
      const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif"];
      return !validTypes.includes(file.type) || file.size > 5 * 1024 * 1024;
    });

    if (invalidFiles.length > 0) {
      alert("Only JPEG, JPG, PNG, GIF files under 5MB are allowed");
      return;
    }

    setSelectedFiles((prevFiles) => [...prevFiles, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
  };

  const handleSendMessage = async (formData: FormData) => {
    // Message validation
    if (
      (!message.trim() && selectedTab === "Custom") ||
      (!formData.recipients?.length && !formData.directPhoneNumbers?.length)
    ) {
      showToast("Please write a message and select recipients or write a phone number", "error");
      return;
    }

    const finalMessage =
      message.trim() + (isUrlShortened && url.trim() ? " " + url : "");

    let mediaUrls: string[] = [];
    if (selectedFiles.length > 0) {
      try {
        const uploadResponse = await dispatch(
          uploadMMSMedia(selectedFiles)
        ).unwrap();
        mediaUrls = uploadResponse.map((file) => file.name);
      } catch (error) {
        showToast("Failed to upload media files", "error");
      }
    }
    // console.log(formData.recipients);
    //* this part could be changed with the new api
    // const refactoredRecipients = [...new Set(formData.recipients.map(recipient => recipient.split('-')[0]))]

    const refactoredRecipients = formData.recipients.map((item) => {
      if (item.includes("-")) {
        const [id, phoneNumberId] = item.split("-");
        return {
          id: id.trim(),
          phoneNumberId: phoneNumberId.trim(),
        };
        // return id.trim()
      } else {
        return item.trim();
      }
    });

    if (isScheduleEnabled) {
      try {
        // Proper date formatting
        const timeString = formData.scheduleTime || "00:00";
        const dateString = formData.scheduleDate;
        const combinedDateTime = new Date(`${dateString}T${timeString}`);

        let scheduleData: ScheduleSMSData;
        if (selectedTab === "Custom") {
          scheduleData = {
            recipients: refactoredRecipients,
            messageBody: finalMessage,
            sendAt: combinedDateTime.toISOString(),
            directPhoneNumbers: directPhoneNumbers,
            mediaUrls,
          };
        } else if (selectedTab === "Template" && selectedTemplate) {
          scheduleData = {
            sendAt: combinedDateTime.toISOString(),
            templateId: selectedTemplate.id,
            recipients: refactoredRecipients,
            directPhoneNumbers: directPhoneNumbers,
            messageBody: finalMessage,
          };

          // Add messageBody only if it's different from the template's original message
          if (finalMessage !== selectedTemplate.messageBody) {
            scheduleData.messageBody = finalMessage;
          }
        } else {
          throw new Error("Invalid schedule data configuration");
        }

        await dispatch(scheduleNewSMS(scheduleData)).unwrap();

        // Clear form using setValue instead of the removed state setters
        setMessage("");
        setUrl("");
        setIsUrlShortened(false);
        setOriginalUrl("");
        setIsScheduleEnabled(false);
        setValue("recipients", []);
        setValue("scheduleDate", "");
        setValue("scheduleTime", "");
        setSelectedTemplate(null);

        setIsSuccessModalOpen(true);

        setTimeout(() => {
          navigate("/communication/sms/scheduled");
        }, 1500);
      } catch (error) {
        showToast("Failed to schedule SMS. Please try again.", "error");
      }
    } else {
      try {
        setIsSending(true);
        let smsData: SendSMSData;

        if (selectedTab === "Custom") {
          // Case 1: Direct message with messageBody + recipients
          smsData = {
            recipientIds: refactoredRecipients,
            messageBody: finalMessage,
            directPhoneNumbers: directPhoneNumbers,
            mediaUrls,
          };
        } else if (selectedTab === "Template" && selectedTemplate) {
          smsData = {
            templateId: selectedTemplate.id,
            recipientIds: refactoredRecipients,
            directPhoneNumbers: directPhoneNumbers,
            messageBody: finalMessage,
          };

          // Add messageBody only if it's different from the template's original message
          if (finalMessage !== selectedTemplate.messageBody) {
            smsData.messageBody = finalMessage;
          }
        } else {
          throw new Error("Invalid SMS data configuration");
        }

        await dispatch(sendSMS(smsData)).unwrap();

        // Clear form after successful send
        setMessage("");
        setValue("recipients", []);
        setSelectedTemplate(null);
        setIsSuccessModalOpen(true);

        // Navigate after success modal shows
        setTimeout(() => {
          navigate("/communication/sms/inbox");
        }, 1500);
      } catch (error: any) {
        console.error("Failed to send SMS:", error);
        console.error("Failed to send/schedule SMS:", error);
        showToast(
          error.message || "Failed to send/schedule SMS. Please try again.",
          "error"
        );
      } finally {
        setIsSending(false);
      }
    }
  };

  const shortenUrl = async (longUrl: string): Promise<string | null> => {
    try {
      const response = await fetch(
        `https://tinyurl.com/api-create.php?url=${encodeURIComponent(longUrl)}`
      );
      if (!response.ok) throw new Error("Failed to shorten URL");
      const shortUrl = await response.text();
      return shortUrl;
    } catch (error) {
      showToast("Failed to shorten URL", "error");
      return null;
    }
  };

  const handleSettingsChange = (newSettings: Partial<SMSSettingsResponse>) => {
    if (!settings) return;

    const updatedSettings = {
      flashSmsEnabled: newSettings.flashSmsEnabled ?? settings.flashSmsEnabled,
      messageSendingSpeed:
        newSettings.messageSendingSpeed ?? settings.messageSendingSpeed,
      retrySettings: newSettings.retrySettings ?? settings.retrySettings,
    };

    dispatch(updateSMSSettings(updatedSettings))
      .unwrap()
      .then((response: UpdateSMSSettingsResponse) => {
        setSettings(response.data);
      })
      .catch((error) => {
        showToast("Failed to update settings", "error");
      });
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
      {/* Header */}
      <PageHeader>
        <div className="flex items-center gap-2 py-2.5">
          <SquarePen className="text-gray-600 dark:text-gray-200" size={26} />
          <h2 className="text-xl font-medium dark:text-white">New SMS</h2>
        </div>
      </PageHeader>

      {/* Content */}
      <form
        onSubmit={handleSubmit(handleSendMessage)}
        className="w-full bg-white dark:bg-gray-800 p-6 border border-gray-200 dark:border-gray-600 rounded-3xl"
      >
        {/* Recipients */}
        <RecipientsSection
          selectedRecipients={watch("recipients") || []}
          setSelectedRecipients={(recipients) => {
            setValue("recipients", recipients, { shouldValidate: true });
          }}
          error={errors.recipients?.message}
          setValue={(
            field: string,
            value: any,
            options?: { shouldValidate?: boolean }
          ) => setValue(field as keyof FormData, value, options)}
        />

        <PhoneNumberInput
          selectedPhoneNumbers={directPhoneNumbers}
          setSelectedPhoneNumbers={setDirectPhoneNumbers}
          error={errors.directPhoneNumbers?.message}
          setValue={(field, value, options) =>
            setValue(field as keyof FormData, value, options)
          }
        />
        {/* Tabs */}
        <div className="flex rounded-3xl bg-mainBg  dark:bg-gray-700 p-4 mb-4">
          <button
            className={`flex-1 text-lg font-semibold py-3 rounded-full ${selectedTab === "Custom"
              ? "bg-primary-900 dark:bg-gray-800 text-white"
              : "text-gray-500 hover:text-gray-700 dark:text-gray-300"
              }`}
            onClick={(e) => {
              e.preventDefault();
              setSelectedTab("Custom");
            }}
          >
            Custom
          </button>
          <button
            className={`flex-1 text-lg font-semibold py-3 rounded-full ${selectedTab === "Template"
              ? "bg-primary-900 dark:bg-gray-800 text-white"
              : "text-gray-500  hover:text-gray-700 dark:text-gray-300"
              }`}
            onClick={(e) => {
              e.preventDefault();
              setSelectedTab("Template");
            }}
          >
            Template
          </button>
        </div>

        {/* File Preview */}
        {selectedFiles.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {selectedFiles.map((file: File, index: number) => (
              <div
                key={index}
                className="group relative flex justify-center items-center w-20 h-20"
              >
                {file?.type.split("/")[0] === "image" ? (
                  <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    className="w-full h-full object-cover rounded"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded">
                    <Paperclip className="w-6 h-6 text-gray-500 dark:text-gray-300" />
                  </div>
                )}
                <button
                  onClick={() => removeFile(index)}
                  className="absolute -top-2 -right-2 bg-gray-500 text-white rounded-full shrink-0 w-7 h-7 "
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Message Area */}
        {selectedTab === "Custom" ? (
          <div className="mb-4">
            <textarea
              className="w-full h-44 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2"
              placeholder="Write your cutom message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
        ) : (
          <div className="mb-4">
            <div className="relative">
              <select
                className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2"
                onChange={(e) => {
                  const template = templates?.find(
                    (t) => t.id === e.target.value
                  );
                  if (template) {
                    setSelectedTemplate(template);
                    setMessage(template.messageBody);
                    // Handle recipients - separate DirectNumbers from others
                    type RecipientAccumulator = {
                      regularRecipients: string[];
                      directNumbers: string[];
                    };

                    const initialAccumulator: RecipientAccumulator = {
                      regularRecipients: [],
                      directNumbers: []
                    };

                    const { regularRecipients, directNumbers } = template.recipients.reduce<RecipientAccumulator>(
                      (acc, recipient) => {
                        if (typeof recipient === "string") {
                          acc.regularRecipients.push(recipient);
                          return acc;
                        }

                        switch (recipient.model) {
                          case "DirectNumber":
                            const phoneNumber =
                              typeof recipient.phoneNumber === 'string'
                                ? recipient.phoneNumber
                                : recipient.phoneNumber && 'number' in recipient.phoneNumber
                                  ? recipient.phoneNumber.number || ''
                                  : '';
                            acc.directNumbers.push(phoneNumber);
                            break;
                          case "Contact":
                            if (recipient.phoneNumberId) {
                              acc.regularRecipients.push(`${recipient._id}-${recipient.phoneNumberId}`);
                            } else {
                              acc.regularRecipients.push(recipient._id);
                            }
                            break;
                          default: // User case
                            acc.regularRecipients.push(recipient._id);
                        }
                        return acc;
                      },
                      initialAccumulator
                    );

                    setValue("recipients", regularRecipients, {
                      shouldValidate: true,
                    });
                    setValue("directPhoneNumbers", directNumbers, {
                      shouldValidate: true,
                    });
                    setDirectPhoneNumbers(directNumbers);
                  } else {
                    setValue("recipients", [], { shouldValidate: true });
                    setMessage("");
                    setSelectedTemplate(null);
                  }
                }}
                value={selectedTemplate?.id || ""}
                size={5}
                style={{ minHeight: "250px", maxHeight: '300px', overflowY: 'auto' }}
              >
                {templates?.length > 0 ? <>
                  {templates?.map((template) => (
                    <option className='dark:bg-gray-800' key={template.id} value={template.id}
                    >
                      {template.title}
                    </option>
                  ))}</> : <div className='text-center py-[88px] dark:text-gray-400 text-gray-500 font-semibold ' >No templates </div>}
                {hasNextPage && (
                  <option className='dark:bg-gray-800 text-center p-3 rounded-md'
                    value=""
                    disabled={isLoadingTemplates}
                    onClick={async (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const nextPage = currentPage + 1;
                      const params = {
                        page: nextPage,
                        limit: itemsPerPage,
                      };
                      setIsLoadingTemplates(true);
                      try {
                        await dispatch(getAllTemplates({
                          ...params,
                          append: true
                        })).unwrap();
                        setCurrentPage(nextPage);
                        setHasNextPage(totalPages > nextPage);
                      } finally {
                        setIsLoadingTemplates(false);
                      }
                    }}
                  >
                    {isLoadingTemplates ? 'Loading more...' : 'Load More Templates'}
                  </option>
                )}
              </select>
            </div>
            <textarea
              className="w-full mt-4 h-44 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2"
              placeholder="Template message will appear here"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
        )}

        {/* short url */}
        {selectedTab === "Template" && (
          <div className="flex items-center justify-between gap-2 mb-4">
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
              className="flex items-center gap-2 text-gray-600 dark:text-gray-300 px-4 py-3"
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
        )}

        {/* <AdvancedSettings
          settings={settings}
          onSettingsChange={handleSettingsChange}
        /> */}

        {/* Schedule Toggle */}
        <div className="flex flex-col p-4 rounded-xl gap-4 mb-6 border border-gray-200 dark:border-gray-600">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="text-gray-900 dark:text-gray-200" size={24} />
              <span className="font-medium text-gray-800 dark:text-gray-200">
                Schedule
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={isScheduleEnabled}
                onChange={(e) => setIsScheduleEnabled(e.target.checked)}
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
            </label>
          </div>

          {isScheduleEnabled && (
            <div className="flex items-center gap-3 mt-3">
              <Calendar
                className="text-gray-900 dark:text-gray-200"
                size={24}
              />
              <DatePickerComponent
                label="Date"
                required={isScheduleEnabled}
                value={watch("scheduleDate") ? new Date(watch("scheduleDate")) : null}
                onChange={(date) => {
                  setValue("scheduleDate", date?.toISOString().split('T')[0] || "", {
                    shouldValidate: true
                  });
                }}
              />
              <TimePickerField
                label="Time"
                required={isScheduleEnabled}
                value={watch("scheduleTime") ? new Date(`1970-01-01T${watch("scheduleTime")}`) : null}
                onChange={(date) => {
                  const timeString = date?.toLocaleTimeString('en-US', {
                    hour12: false,
                    hour: '2-digit',
                    minute: '2-digit'
                  });
                  setValue("scheduleTime", timeString || "", {
                    shouldValidate: true
                  });
                }}
              />

              {/*// ? dont delete, ask ui ux first */}
              {/* <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  className={`px-3 py-1 rounded text-sm transition-colors ${scheduleAmPm === 'AM'
                    ? 'bg-white dark:bg-gray-800 shadow-sm'
                    : 'text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
                    }`}
                  onClick={(e) => {
                    e.preventDefault()
                    setScheduleAmPm('AM')
                  }}
                >
                  AM
                </button>
                <button
                  className={`px-3 py-1 rounded text-sm transition-colors ${scheduleAmPm === 'PM'
                    ? 'bg-white dark:bg-gray-800 shadow'
                    : 'text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
                    }`}
                  onClick={(e) => {
                    e.preventDefault()
                    setScheduleAmPm('PM')
                  }}
                >
                  PM
                </button>
              </div> */}
            </div>
          )}
        </div>

        {/* File Input */}
        <div className="flex items-center gap-3 mb-4">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            multiple
            accept="image/jpeg,image/jpg,image/png,image/gif"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-300 px-4 py-3"
            title="Attach MMS media"
          >
            <Paperclip size={19} />
            Attach Image
          </button>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            className="px-12 py-2 border border-gray-300 dark:border-gray-600 rounded-full  hover:bg-gray-50 dark:hover:bg-gray-700"
            onClick={() => navigate("/communication/sms/inbox")}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-12 py-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 disabled:opacity-70 disabled:cursor-not-allowed"
            disabled={isSending}
          >
            {isSending ? "Sending..." : "Send"}
          </button>
        </div>
      </form>
      <SuccessModal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
      />
    </div>
  );
}

export default NewSms;
