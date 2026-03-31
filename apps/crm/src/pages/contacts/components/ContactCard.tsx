import AddModal from "@rofodio/ui/add-modal";
import DeleteModal from "@rofodio/ui/del-modal";
import UniCard from "@rofodio/ui/uni-card";
import {
    Avatar,
    Card,
    CardBody,
    CardFooter,
    CardHeader,
    Divider,
    useDisclosure,
} from "@heroui/react";
import { Mail, MapPin, Pencil, Phone, Trash } from "lucide-react";
import ContactForm, { ContactFormRef } from "./ContactForm";
import { useEffect, useRef, useState } from "react";
import Contact from "@/types/contact.type";
import { useLocation, useNavigate } from "react-router-dom";
import {
    useDeleteContact,
    useEditContact,
} from "@/lib/actions/contacts.actions";
import toast from "react-hot-toast";
import axios from "axios";

import { truncateText } from '@rofodio/utils/truncate.tsx';
import { Icon } from "@/utils/iconUtils";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { contactInputs } from "@/lib/schemas/contactSchema";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

const ContactCard = ({ contact }: { contact: Contact }) => {
    const formRef = useRef<ContactFormRef>(null);
    const [isLoading, setIsLoading] = useState(false);

    const location = useLocation();
    const navigate = useNavigate();
    const {
        isOpen: isEditModalOpen,
        onClose: onCloseEditModal,
        onOpen: onOpenEdit,
    } = useDisclosure();
    const {
        isOpen: isDeleteModalOpen,
        onClose: onCloseDeleteModal,
        onOpen: onOpenDelete,
        onOpenChange: onOpenDeleteModalChange,
    } = useDisclosure();

    const isXsScreen = useMediaQuery("(max-width: 475px)");
    const isMediumScreen = useMediaQuery(
        "(min-width: 768px) and (max-width: 1024px)"
    );

    const { deleteContact, isPending: isPendingDelete } = useDeleteContact({
        id: contact.id,
    });

    const handleDeleteContact = async ({ id }: { id: string }) => {
        try {
            await deleteContact({ id });
            toast.success("Contact deleted successfully");
            onCloseDeleteModal();

            // Remove search params from the URL
            const cleanUrl = location.pathname;
            navigate(cleanUrl, { replace: true });
        } catch (error: unknown) {
            console.log(error);
            if (axios.isAxiosError(error)) {
                showErrorToast(
                    error.response?.data.message || "An unexpected error occurred"
                );
            } else if (error instanceof Error) {
                showErrorToast(error.message || "An unexpected error occurred");
            }
        }
    };

    const { editContact, isPending: isPendingEdit } = useEditContact({
        id: contact ? contact.id : "",
    });

    // submit form
    const handleSubmitForm = () => {
        formRef.current?.submitForm();
    };
    const handleSave = async (data: contactInputs) => {
        try {
            if (data.status === "") {
                data.status = null;
            }
            await editContact(data);
            toast.success("Contact updated successfully");
            onCloseEditModal();
            // Remove search params from the URL
            const cleanUrl = location.pathname;
            navigate(cleanUrl, { replace: true });
        } catch (error) {
            if (error instanceof Error) {
                if (axios.isAxiosError(error)) {
                    showErrorToast(
                        error.response?.data.message || "An unexpected error occurred"
                    );
                } else {
                    showErrorToast(error.message);
                }
            } else {
                showErrorToast("An unexpected error occurred");
            }
        }
    };

    // Track loading state changes
    useEffect(() => {
        const checkLoading = () => {
            if (formRef.current) {
                setIsLoading(formRef.current.isLoading);
            }
        };

        // Check immediately
        checkLoading();

        // Set up an interval to check loading state
        const interval = setInterval(checkLoading, 100);

        return () => clearInterval(interval);
    }, []);
    return (
        <>
            <UniCard className="max-h-[350px] overflow-auto">
                <Card
                    classNames={{
                        // base: "bg-transparent",
                        base: "shadow-none bg-transparent overflow-x-auto",
                        header: "p-0",
                        body: "py-4",
                        footer: "p-0",
                    }}
                >
                    <CardHeader>
                        <div className="w-full flex justify-between items-center gap-2">
                            {/* user  */}
                            <div className="flex-1 flex gap-1">
                                <Avatar
                                    radius="full"
                                    size="lg"
                                    src={contact?.image?.url}
                                    className="min-w-14 ml-2 cursor-pointer"
                                    onClick={() => navigate(`${contact?.id || contact?._id}`)}
                                />
                                <div className="flex gap-2 items-center flex-wrap">
                                    <h4
                                        className="text-xl font-medium leading-6 dark:text-white text-black cursor-pointer truncate capitalize"
                                        onClick={() => navigate(`${contact?.id || contact?._id}`)}
                                    >
                                        {truncateText(
                                            // contact.name.first + " " + contact.name.last,
                                            contact?.fullName,
                                            isXsScreen || isMediumScreen ? 10 : 20
                                        )}
                                        {/* {contact.name.first} {contact.name.second} */}
                                    </h4>
                                    {contact?.status && (
                                        <div
                                            className={`inline-flex items-center rounded-full pr-1`}
                                            style={{
                                                backgroundColor: contact?.status?.bgColor,
                                                color: contact?.status?.color,
                                            }}
                                        >
                                            <div className="flex items-center justify-center w-6 h-6 rounded-full cursor-pointer">
                                                <Icon name={contact?.status?.icon} />
                                            </div>
                                            <span className="mx-2 text-sm">{contact?.status?.name}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="w-16 flex gap-2">
                                <div
                                    className="flex items-center justify-center w-7 h-7 rounded-full bg-[#EBF3FF] cursor-pointer"
                                    // onClick={() => navigate(`${contact.id || contact._id}`)}
                                    onClick={onOpenEdit}
                                >
                                    <Pencil size={18} className="dark:text-black" />
                                </div>
                                <div
                                    className="flex items-center justify-center w-7 h-7 rounded-full bg-[#EBF3FF] cursor-pointer"
                                    onClick={onOpenDelete}
                                >
                                    <Trash size={18} className="dark:text-black" />
                                </div>
                            </div>
                        </div>
                    </CardHeader>
                    <CardBody>
                        <div className="space-y-2">
                            <div className="flex gap-4 items-center">
                                <Mail color="#808081" />{" "}
                                <p className="leading-[18px] dark:text-gray-200 text-[#101010]">
                                    {truncateText(contact?.contacts?.email, isXsScreen ? 20 : 50)}
                                    {/* {contact.contacts.email} */}
                                </p>
                            </div>
                            {(contact?.contacts?.phone || contact?.contacts?.mobile) && (
                                <div className="flex gap-4 items-center">
                                    <Phone color="#808081" />{" "}
                                    <p className="leading-[18px] dark:text-gray-200 text-[#101010]">
                                        {contact?.contacts?.phone || contact?.contacts?.mobile || "Not Provided"}{" "}
                                    </p>
                                </div>
                            )}
                            <div className="flex gap-4 items-center">
                                <MapPin color="#808081" />{" "}
                                {contact?.address && (contact?.address?.line1.trim().length > 0 || contact?.address?.line2.trim().length > 0 || contact?.address?.city.trim().length > 0 || contact?.address?.state.trim().length > 0) ? (
                                    <p className="leading-[18px] dark:text-gray-200 text-[#101010]">
                                        {`${contact?.address?.line1.trim().length > 0 ? contact?.address?.line1 : ""}`}
                                        {`${contact?.address?.line2.trim().length > 0 ? "," + contact?.address?.line2 : ""}`}
                                        {`${contact?.address?.city.trim().length > 0 ? "," + contact?.address?.city : ""}`}{`${contact?.address?.state.trim().length > 0 ? "," + contact?.address?.state : ""}`}
                                    </p>
                                ) :
                                    <p className="leading-[18px] dark:text-gray-200 text-[#101010]">No Address Provided</p>
                                }
                            </div>
                        </div>
                        <Divider className="bg-[#E4E5E7] dark:bg-slate-700/60 mt-2" />
                    </CardBody>
                    <CardFooter>
                        <div className="flex flex-wrap gap-2">
                            {contact?.tags?.map((tag) => (
                                <div
                                    key={tag?.name}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm"
                                    style={{
                                        backgroundColor: tag?.bgColor,
                                        color: tag?.color,
                                    }}
                                >
                                    {tag?.icon && <Icon name={tag?.icon} />}
                                    {tag?.name}
                                </div>
                            ))}
                        </div>
                    </CardFooter>
                </Card>
            </UniCard>

            {/* modals */}
            {isEditModalOpen && (
                <AddModal
                    isOpen={isEditModalOpen}
                    onClose={onCloseEditModal}
                    onSave={handleSubmitForm}
                    title={`Edit Contact`}
                    size="5xl"
                    cancelButtonText="Cancel"
                    isLoading={isPendingEdit || isLoading}
                >
                    <ContactForm ref={formRef} contact={contact} onSave={handleSave} />
                </AddModal>
            )}
            {isDeleteModalOpen && (
                <DeleteModal
                    isOpen={isDeleteModalOpen}
                    onClose={onCloseDeleteModal}
                    onOpenChange={onOpenDeleteModalChange}
                    deleteHandler={() => handleDeleteContact({ id: contact?.id })}
                    isPending={isPendingDelete}
                    deleteMessage={`Are you sure to delete ${contact?.fullName}?`}
                />
            )}
        </>
    );
};

export default ContactCard;