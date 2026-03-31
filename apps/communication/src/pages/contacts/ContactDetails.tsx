import React, { useEffect, useRef, useState } from "react";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Button } from "@heroui/react";
import { PhoneCall, ChevronDown } from "lucide-react";
import Cookies from "js-cookie";
import CallModal from "../../partials/contacts/CallModal";
import { fetchSystemNumbers } from "../../store/slices/phoneNumbersSlice";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { AppDispatch, RootState } from "../../store/store";
import { schema } from "../../partials/contacts/contact-details/ContactsSchema";
import DeleteModal from "../../partials/contacts/DeleteModal";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
    deleteContact,
    fetchContactById,
    updateContact,
    clearContactsError,
} from "@rofodio/store/contacts-slice";
import { UseCall } from "host/call-context";
import { uploadFiles } from "@rofodio/utils/utils";
import ContactCallHistory from "../../partials/contacts/ContactCallHistory";
import ContactCommunication from "../../partials/contacts/ContactCommunication";
import showToast from "@rofodio/utils/show-toast";
import {
    ContactHeader,
    ContactAvatar,
    ContactPersonalInfo,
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
    AddressType,
} from "../../partials/contacts/contact-details/types";


interface SystemNumber {
    friendlyName: string;
    phoneNumber: string;
    capabilities: {
        voice: boolean;
        SMS: boolean;
        MMS: boolean;
    };
    isAssigned: boolean;
    assignedTo?: {
        name?: {
            first: string;
            last: string;
        };
        id?: string;
    };
}

// Phone number validation regex
const phoneRegex = /^\+\d+$/;

const ContactDetails = () => {
    const { id } = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const smsRef = useRef<HTMLDivElement>(null);

    const [isUploading, setIsUploading] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [isCallModalOpen, setIsCallModalOpen] = useState<boolean>(false);
    const [selectedPhoneNumber, setSelectedPhoneNumber] = useState<string>("");
    const [systemNumbers, setSystemNumbers] = useState<SystemNumber[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [selectedSystemNumber, setSelectedSystemNumber] = useState<string | null>(null);
    const token = Cookies.get("token");

    // Phone numbers state
    const [phoneNumbers, setPhoneNumbers] = useState<{ phone: string; phoneType: string }[]>([]);

    // Emails state
    const [emails, setEmails] = useState<{ email: string; emailType: string }[]>([]);

    // Addresses state
    const [addresses, setAddresses] = useState<{
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
        addressType: string;
    }[]>([]);
    const [addressError, setAddressError] = useState<string | null>(null);
    const [selectedAddressType, setSelectedAddressType] = useState<AddressType>('home');
    const [showAddressForm, setShowAddressForm] = useState<boolean>(false);

    const {
        selectedContact,
        selectedContactStatus,
        updateContactStatus,
        deleteContactStatus,
        errors: { updateContactError },
    } = useSelector((state: RootState) => state.contacts);


    useEffect(() => {
        if (selectedContact?.tags) {
            setSelectedTags(selectedContact.tags);
        }
    }, [selectedContact]);

    useEffect(() => {
        if (id) {
            dispatch(fetchContactById(id));
        }
    }, [dispatch, id]);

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
            firstName: "",
            lastName: "",
            phoneNumbers: [],
            emails: [],
            addresses: [],
        }
    });

    useEffect(() => {
        if (selectedContact) {
            // Use type assertion to avoid TypeScript errors
            const contact = selectedContact as any;
            if (contact.title) {
                setValue("title", contact.title);
            }
            if (contact.groupType) {
                setValue("groupType", contact.groupType);
            }
            setValue("firstName", selectedContact.firstName);
            setValue("lastName", selectedContact.lastName);

            // Set phone numbers
            if (selectedContact.phoneNumbers && selectedContact.phoneNumbers.length > 0) {
                setPhoneNumbers(selectedContact.phoneNumbers);
                setValue("phoneNumbers", selectedContact.phoneNumbers);
            }

            // Set emails
            if (selectedContact.emails && selectedContact.emails.length > 0) {
                setEmails(selectedContact.emails);
                setValue("emails", selectedContact.emails);
            }

            // Set addresses
            if (selectedContact.addresses && selectedContact.addresses.length > 0) {
                setAddresses(selectedContact.addresses);
                setValue("addresses", selectedContact.addresses);
            }

            // Set optional fields
            if (selectedContact.phonetic) {
                setValue("phonetic", selectedContact.phonetic);
            }

            if (selectedContact.nickname) {
                setValue("nickname", selectedContact.nickname);
            }

            setPreviewImage(selectedContact?.avatar || null);
        }
    }, [selectedContact, setValue]);


    const onSubmit = async (data: FormValues) => {
        try {
            let avatarUrl = previewImage;
            if (avatarFile) {
                setIsUploading(true);
                avatarUrl = await uploadFiles([avatarFile]);
                setIsUploading(false);

            }

            // Cast avatarUrl to any to bypass TypeScript errors
            const avatarUrl_any = avatarUrl as any;

            // Filter out id and _id fields from addresses

            const filteredAddresses = addresses.map(({ street, city, state, zipCode, country, addressType }) => ({
                street,
                city,
                state,
                zipCode,
                country,
                addressType
            }));

            // Create contact data object
            const contactData = {
                ...(data.title && { title: data.title }),
                ...(data.groupType && { groupType: data.groupType }),
                firstName: data.firstName,
                lastName: data.lastName,
                phoneNumbers: data.phoneNumbers, // Send filtered array of phone numbers
                emails: data.emails, // Send filtered array of emails
                addresses: filteredAddresses, // Send filtered array of addresses
                tags: selectedTags,
                avatar: avatarUrl_any && typeof avatarUrl_any === 'object' && avatarUrl_any[0]?.name ? avatarUrl_any[0].name : previewImage,
                ...(data.phonetic && { phonetic: data.phonetic }), // Only include phonetic if it exists
                ...(data.nickname && { nickname: data.nickname }) // Only include nickname if it exists
            };

            if (!id) return;
            const result = await dispatch(
                updateContact({ id, contactData })
            ).unwrap();
            showToast("Contact updated successfully", "success");
            navigate("/communication/contacts?tab=contact");
        } catch (error: any) {
            console.error("Failed to update contact:", error);
            showToast(error?.message || "An unexpected error occurred", "error");
        }
    };

    const { initiateCall } = UseCall();
    const navigate = useNavigate();

    const tagOptions = ["Important", "Work", "Personal", "Project"];

    const handleDeleteContact = () => {
        if (!id) return;
        dispatch(deleteContact(id)).then(() => {
            setIsDeleteModalOpen(false);
            navigate("/communication/contacts?tab=contact");
        });
    };

    // Fetch system numbers when needed
    useEffect(() => {
        if (isCallModalOpen) {
            setIsLoading(true);
            // Fetch system numbers with large pagination range
            const params = {
                search: "",
                page: 1,
                limit: 9999,
            };
            dispatch(fetchSystemNumbers(params))
                .then((action: any) => {
                    if (action.payload) {
                        setSystemNumbers(action.payload.systemNumbers);
                    }
                })
                .catch((error: any) => {
                    console.error("Error fetching system numbers:", error);
                })
                .finally(() => {
                    setIsLoading(false);
                });
        }
    }, [isCallModalOpen, dispatch]);

    const handleCall = () => {
        if (phoneNumbers.length === 1) {
            setSelectedPhoneNumber(phoneNumbers[0].phone);
            setIsCallModalOpen(true);
        } else if (selectedContact?.phoneNumber) {
            setSelectedPhoneNumber(selectedContact.phoneNumber);
            setIsCallModalOpen(true);
        }
    };

    const handleCallNumber = (phoneNumber: string) => {
        setSelectedPhoneNumber(phoneNumber);
        setIsCallModalOpen(true);
    };

    // Handle avatar change
    const handleAvatarChange = (file: File, previewUrl: string) => {
        setAvatarFile(file);
        setPreviewImage(previewUrl);
    };

    // Handle cancel button click
    const handleCancel = () => {
        dispatch(clearContactsError("updateContactError"));
        navigate("/communication/contacts?tab=contact");
    };

    return (
        <div className="p-6 bg-mainBg dark:bg-gray-900 min-h-screen">
            {selectedContactStatus === "loading" ? (
                <div className="flex items-center justify-center h-[calc(100vh-100px)]">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary-600"></div>
                </div>
            ) : (
                <>
                    {/* Header */}
                    <ContactHeader
                        handleCall={handleCall}
                        smsRef={smsRef}
                        emails={emails}
                        renderCallButton={phoneNumbers.length > 1 ? () => (
                            <Dropdown>
                                <DropdownTrigger>
                                    <Button className="px-6 py-3 bg-primary-700 text-white rounded-full hover:bg-primary-600 flex gap-2 items-center">
                                        <PhoneCall size={18} /> Call
                                        <ChevronDown className="w-4 h-4" />
                                    </Button>
                                </DropdownTrigger>
                                <DropdownMenu className="min-w-md">
                                    {phoneNumbers.map((phoneNumber, index) => (
                                        <DropdownItem
                                            key={index}
                                            className="flex items-center gap-2 p-0"
                                        >
                                            <div
                                                className="flex gap-1 items-center px-4 py-2 w-full"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleCallNumber(phoneNumber.phone);
                                                }}
                                            >
                                                <PhoneCall className="w-4 h-4 text-green-500 flex-shrink-0" />
                                                {phoneNumber.phone} ({phoneNumber.phoneType})
                                            </div>
                                        </DropdownItem>
                                    ))}
                                </DropdownMenu>
                            </Dropdown>
                        ) : undefined}
                    />

                    {/* Main Content */}
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow">
                        {/* Personal Information Section */}
                        <div className="space-y-6">
                            <div className="flex justify-between items-start w-full">
                                <div className="flex items-start space-x-10 p-4 w-full">
                                    {/* Avatar Section */}
                                    <ContactAvatar
                                        previewImage={previewImage}
                                        selectedContactAvatar={selectedContact?.avatar}
                                        onAvatarChange={handleAvatarChange}
                                    />

                                    <div className="space-y-12 w-full">
                                        {/* Personal Info Header */}
                                        <ContactPersonalInfo
                                            register={register}
                                            errors={errors}
                                            createdAt={selectedContact?.createdAt}
                                            updatedAt={selectedContact?.updatedAt}
                                            onDeleteClick={() => setIsDeleteModalOpen(true)}
                                        />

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
                                                // phoneNumbers={phoneNumbers}
                                                // setPhoneNumbers={setPhoneNumbers}
                                                register={register}
                                                setValue={setValue}
                                                watch={watch}
                                                errors={errors}
                                                updateContactError={updateContactError}
                                                control={control}

                                            />

                                            {/* Emails */}
                                            <ContactEmails
                                                register={register}
                                                setValue={setValue}
                                                watch={watch}
                                                errors={errors}
                                                updateContactError={updateContactError}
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

                        {/* Action Buttons */}
                        <ContactActionButtons
                            onCancel={handleCancel}
                            onSubmit={handleSubmit(onSubmit)}
                            isLoading={updateContactStatus === "loading" || isUploading}
                        />
                    </div>
                    {/* Calls History Section */}
                    <ContactCallHistory />

                    {/* SMS History and Notes Section */}
                    <div className="space-y-4 mt-6" ref={smsRef}>
                        <ContactCommunication smsRef={smsRef} emails={emails} />
                    </div>

                    {isDeleteModalOpen && (
                        <DeleteModal
                            isOpen={isDeleteModalOpen}
                            onClose={() => setIsDeleteModalOpen(false)}
                            onConfirm={() => {
                                handleDeleteContact();
                            }}
                            title={`Delete Contact`}
                            message={`Are you sure you want to delete this contact?`}
                            status={deleteContactStatus}
                        />
                    )}

                    <CallModal
                        isOpen={isCallModalOpen}
                        onClose={() => setIsCallModalOpen(false)}
                        selectedPhoneNumber={selectedPhoneNumber}
                        systemNumbers={systemNumbers}
                        isLoading={isLoading}
                        token={token}
                        selectedSystemNumber={selectedSystemNumber}
                        setSelectedSystemNumber={setSelectedSystemNumber}
                    />

                </>
            )}
        </div>
    );
};

export default ContactDetails;