import { useEffect, useRef, useState } from "react";
import { Pencil, Save, SquarePen } from "lucide-react";
import { useParams } from "react-router-dom";

import { useEditContact, useGetContact } from "@/lib/actions/contacts.actions";

import LoadingSpinner from "@rofodio/ui/loading-spinner";
import ContactDetailsTabs from "./ContactDetailsTabs";
import { Step } from "@/types/milestone.type";
import Container from "@rofodio/ui/container";
import HeaderSelect from "@rofodio/ui/header-select";
import UserContact from "./components/UserContact";
import CActivityCard from "./components/CActivityCard";

import NoDataMsg from "@rofodio/ui/no-data";
import MilestoneUsage, { MilestoneUsageRef } from "@/pages/ComponentTester/components/MilestoneUsage";
import CardContainer from "@rofodio/ui/card-container";
import { Spinner, useDisclosure } from "@heroui/react";
import AddModal from "@rofodio/ui/add-modal";
import ContactForm, { ContactFormRef } from "../components/ContactForm";
import { contactInputs } from "@/lib/schemas/contactSchema";
import toast from "react-hot-toast";
import axios from "axios";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import useHandleSteps from "@/hooks/useHandleSteps";

const ContactDetails = () => {
    const milestoneRef = useRef<MilestoneUsageRef>(null);
    const formRef = useRef<ContactFormRef>(null);
    const { id } = useParams<string>();

    const [isLoading, setIsLoading] = useState(false);
    const [steps, setSteps] = useState<Step[]>([]);
    const { isOpen: isEditModalOpen, onClose: onCloseEditModal, onOpen: onOpenEdit } = useDisclosure();
    // get contact details
    const { data: contact, isPending } = useGetContact({
        id: id || "",
        enabled: !!id,
    });

    const { editContact, isPending: isPendingEdit } = useEditContact({
        id: id || "",
    });

    const { handleUpdateSteps } = useHandleSteps();

    const handleSaveMilestone = async () => {
        if (!milestoneRef.current) return;
        const updatedSteps = await handleUpdateSteps(milestoneRef);

        const newMilestone = { ...contact?.data?.milestone, steps: updatedSteps };
        try {
            await editContact({
                milestone: newMilestone,
            })
            toast.success("Contact's milestone updated successfully");
        } catch (error) {
            showErrorToast(error);
        }
    }

    // Track loading state changes
    useEffect(() => {
        const checkLoading = () => {
            if (formRef.current) {
                setIsLoading(formRef?.current?.isLoading);
            }
        };

        // Check immediately
        checkLoading();

        // Set up an interval to check loading state
        const interval = setInterval(checkLoading, 100);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (contact?.data) {
            setSteps(contact.data?.milestone?.steps || []);
        }
    }, [contact?.data]);

    if (!contact && isPending) return <LoadingSpinner notScreenSize={true} />;
    if (!contact && !isPending) return <NoDataMsg />;

    // submit form
    const handleSubmitForm = () => {
        formRef.current?.submitForm();
    };
    const handleSave = async (data: contactInputs) => {
        try {
            await editContact(data);
            toast.success("Contact updated successfully");
            onCloseEditModal();
            // // Remove search params from the URL
            // const cleanUrl = location.pathname;
            // navigate(cleanUrl, { replace: true });
        } catch (error) {
            if (error instanceof Error) {
                if (axios.isAxiosError(error)) {
                    showErrorToast(error.response?.data.message || "An unexpected error occurred");
                } else {
                    showErrorToast(error.message);
                }
            } else {
                showErrorToast("An unexpected error occurred");
            }
        }
    };

    return (
        <>
            <Container>
                {/* head section  */}
                <HeaderSelect
                    noBack
                    title="Contact Details"
                    icon={SquarePen}
                    buttonText="Edit Contact"
                    buttonIcon={Pencil}
                    onButtonClick={onOpenEdit}
                />
                {/* cards  */}
                <CardContainer className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {/* milestone card  */}
                    {steps?.length > 0 && <div className="relative col-span-1 sm:col-span-2 xl:col-span-4">
                        <div onClick={handleSaveMilestone} className="absolute top-4 right-4">
                            {isPendingEdit ? <Spinner className="text-primary-600 dark:text-primary-400" size="sm" /> :
                                <Save className="text-primary-600 dark:text-primary-400 cursor-pointer" size={20} />
                            }
                        </div>

                        <MilestoneUsage
                            steps={steps}
                            setSteps={setSteps}
                            isEditable={false}
                            ref={milestoneRef}
                        />
                    </div>}
                    {/* user card  */}
                    {contact?.data && (
                        <div className="xl:col-span-2">
                            <UserContact contact={contact?.data} />
                        </div>
                    )}

                    {/* activity card  */}
                    {contact?.data && (
                        <div className="h-fit xl:col-span-2">
                            {/* @ts-ignore */}
                            <CActivityCard contact={contact?.data} />
                        </div>
                    )}
                </CardContainer>
                {/* tabs  */}
                <section>
                    <ContactDetailsTabs />
                </section>
            </Container>
            {isEditModalOpen && (
                <AddModal
                    isOpen={isEditModalOpen}
                    onClose={onCloseEditModal}
                    onSave={handleSubmitForm}
                    title={`Edit Contact`}
                    size="5xl"
                    cancelButtonText="Cancel"
                    isLoading={isPendingEdit || isLoading}>
                    <ContactForm ref={formRef} contact={contact?.data} onSave={handleSave} />
                </AddModal>
            )}
        </>
    );
};

export default ContactDetails;