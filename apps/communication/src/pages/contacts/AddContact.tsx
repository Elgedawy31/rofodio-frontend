import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { User2 } from "lucide-react";
import { useForm, SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { clearContactsError, createContact } from "@rofodio/store/contacts-slice";
import PageHeader from "../../components/ui/PageHeader";
import { uploadFiles } from "@rofodio/utils/utils";
import { useLocation } from "react-router-dom";
import { AppDispatch, RootState } from "@/store/store";
import showToast from "@rofodio/utils/show-toast";
import {
  ContactAvatar,
  ContactBasicInfo,
  ContactPhoneNumbers,
  ContactEmails,
  ContactAddresses,
  ContactTags,
  ContactAdditionalInfo,
  ContactActionButtons,
  ContactTitle,
  ContactGroupType
} from "../../partials/contacts/contact-details";
import {
  FormValues,
  PhoneType,
  EmailType,
  AddressType
} from "../../partials/contacts/contact-details/types";

// Phone number validation regex
const phoneRegex = /^\+\d+$/;

// Define location state interface
interface LocationState {
  data?: string;
}

// Import schema from ContactsSchema
import { schema } from "../../partials/contacts/contact-details/ContactsSchema";

const AddContact = () => {
  const location = useLocation();
  const phoneNumber = (location.state as LocationState)?.data;

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [isUploading, setIsUploading] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [phoneNumbers, setPhoneNumbers] = useState<{ phone: string; phoneType: string }[]>([]);
  const [emails, setEmails] = useState<{ email: string; emailType: string }[]>([]);
  const [addresses, setAddresses] = useState<{
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    addressType: string;
  }[]>([]);

  useEffect(() => {
    if (phoneNumber) {
      setPhoneNumbers([{ phone: phoneNumber, phoneType: 'mobile' }]);
    }
  }, [phoneNumber]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    control
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: {
      phoneNumbers: [{ phone: "", phoneType: "mobile" }],
      emails: [{ email: "", emailType: "work" }],
      addresses: [],
    }
  });

  const {
    createContactStatus,
    errors: { createContactError },
  } = useSelector((state: RootState) => state.contacts);

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    try {
      let avatarUrl = null;
      if (avatarFile) {
        setIsUploading(true);
        avatarUrl = await uploadFiles([avatarFile]);
        setIsUploading(false);
      }


      const contactData = {
        ...(data.title && data.title.trim().length > 0 && { title: data.title }),
        ...(data.groupType && data.groupType.trim().length && { groupType: data.groupType }),
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumbers: data.phoneNumbers,
        emails: data.emails,
        addresses: addresses,
        tags: selectedTags,
        ...(avatarUrl && { avatar: avatarUrl[0]?.name }),
        ...(data.phonetic && { phonetic: data.phonetic }),
        ...(data.nickname && { nickname: data.nickname })
      };

      await dispatch(createContact(contactData as any)).unwrap();
      showToast("Contact is added successfully", "success")
      navigate("/communication/contacts?tab=contact");
    } catch (error: any) {
      console.error("Error creating contact:", error);
      showToast(error?.message || "Failed to create contact", "error");
    }
  };


  // Handle avatar change
  const handleAvatarChange = (file: File, previewUrl: string) => {
    setAvatarFile(file);
    setPreviewImage(previewUrl);
  };

  // Handle cancel button click
  const handleCancel = () => {
    dispatch(clearContactsError("createContactError"));
    navigate("/communication/contacts?tab=contact");
  };


  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
      {/* Header */}
      <PageHeader>
        <div className="flex items-center gap-3 py-2.5">
          <User2 className="text-gray-600 dark:text-gray-300 dark:text-gray-200" size={24} />
          <div>
            <h2 className="text-lg font-medium dark:text-white">New Contact</h2>
          </div>
        </div>
      </PageHeader>

      {/* Form */}
      <div>
        {/* Personal Information */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="flex justify-between items-start w-full">
            <div className="flex items-start space-x-10 p-4 w-full">
              {/* Avatar Section */}
              <ContactAvatar
                previewImage={previewImage}
                selectedContactAvatar={null}
                onAvatarChange={handleAvatarChange}
              />

              <div className="space-y-12 w-full">
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <h3 className="font-semibold text-xl">Personal Information</h3>
                  </div>

                  {/* Form */}
                  <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex flex-col space-y-4"
                  >
                    {/* Title */}
                    <ContactTitle
                      register={register}
                      errors={errors}
                    />

                    {/* Group Type */}
                    <ContactGroupType
                      register={register}
                      errors={errors}
                    />

                    {/* Basic Info (First Name, Last Name) */}
                    <ContactBasicInfo
                      register={register}
                      errors={errors}
                    />

                    {/* Phone Numbers */}
                    <ContactPhoneNumbers
                      register={register}
                      setValue={setValue}
                      watch={watch}
                      errors={errors}
                      updateContactError={createContactError}
                      control={control}
                    />

                    {/* Emails */}
                    <ContactEmails
                      register={register}
                      setValue={setValue}
                      watch={watch}
                      errors={errors}
                      updateContactError={createContactError}
                      control={control}
                    />

                    {/* Addresses */}
                    <ContactAddresses
                      addresses={addresses}
                      setAddresses={setAddresses}
                      register={register}
                      setValue={setValue}
                      watch={watch}
                      errors={errors}
                    />

                    {/* Tags */}
                    <ContactTags
                      selectedTags={selectedTags}
                      setSelectedTags={setSelectedTags}
                    />

                    {/* Additional Info (Phonetic, Nickname) */}
                    <ContactAdditionalInfo
                      register={register}
                      errors={errors}
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <ContactActionButtons
          onCancel={handleCancel}
          onSubmit={handleSubmit(onSubmit)}
          isLoading={createContactStatus === "loading" || isUploading}
          buttonText="Add Contact"
          loadingText="Adding..."
        />
      </div>
    </div>
  );
};

export default AddContact;
