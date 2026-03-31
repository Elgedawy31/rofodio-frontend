import { useEffect, useRef, useState } from "react";
import { useDisclosure } from "@heroui/react";
import { useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import TabHeader from "@rofodio/ui/tab-header";
import NoteDocumentCard from "./components/NoteDocumentCard";
import AddModal from "@rofodio/ui/add-modal";
import NoteForm from "./components/AddNoteForm";
import { useAddNote, useGetNotes } from "@/lib/actions/notes.actions";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import NoDataMsg from "@rofodio/ui/no-data";
import { NoteInputs } from "@/lib/schemas/notes.schema";
import { useUploadDocument } from "@/lib/actions/upload.actions";
import UniPagination from "@rofodio/ui/uni-pagination";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

const NotesDocumentsTab: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const formRef = useRef<{ submitForm: () => void } | null>(null);
    const { isOpen, onOpen, onClose } = useDisclosure();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);

    const { addNote, isPending: isPendingAdd } = useAddNote();
    const { uploadDocument, isPending: isPendingUpload } = useUploadDocument();

    const handleSubmit = async (data: NoteInputs) => {
        // console.log("Form submitted with data:", data);
        let documentObj;

        try {
            // first upload file if exists
            // @ts-ignore
            if (data.document?.file) {
                // @ts-ignore
                const file = data.document?.file;
                const formData = new FormData();
                formData.append("document", file);

                const res = await uploadDocument(formData);
                documentObj = {
                    url: res?.data?.url,
                    size: res?.data?.size,
                    title: res?.data?.title,
                    type: res?.data?.type,
                };
                toast.success("Document uploaded successfully");
            }
            const dataToSubmit = {
                title: data?.title,
                description: data?.description,
                document: documentObj,
                contact: id,
            };
            // console.log(dataToSubmit);
            await addNote(dataToSubmit);
            toast.success("Note added successfully");
            onClose();
        } catch (error) {
            console.log("Error", error);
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

    const handleModalSave = () => {
        formRef.current?.submitForm();
    };

    const { data: notes, isPending } = useGetNotes({
        contact: id,
        page,
        limit,
    });

    useEffect(() => {
        if (limit) setPage(1);
    }, [limit]);
    return (
        <main>
            <TabHeader
                title="Recent Notes"
                showFilters={false}
                buttonProps={{
                    label: "Add note",
                    onClick: onOpen,
                }}
            />
            {isPending && <LoadingSpinner notScreenSize={true} />}
            {!isPending && notes?.data?.length === 0 && <NoDataMsg />}
            {notes && notes?.data?.length > 0 && (
                <div className="space-y-[34px] mt-10 max-h-[70vh] overflow-y-auto pr-1">
                    {notes?.data?.map((note) => (
                        <div key={note?._id}>
                            <NoteDocumentCard note={note} />
                        </div>
                    ))}
                </div>
            )}
            {notes?.pagination?.totalPages && notes?.pagination?.totalPages >= 1 ? (
                <div className="mt-4">
                    <UniPagination
                        paginationMeta={notes?.pagination}
                        onPageChange={setPage}
                        onLimitChange={setLimit}
                        showLimitControl={true}
                        className="justify-between"
                    />
                </div>
            ) : null}
            {isOpen && (
                <AddModal
                    size="2xl"
                    isOpen={isOpen}
                    onClose={onClose}
                    onSave={handleModalSave}
                    title="Add Note"
                    isLoading={isPendingAdd || isPendingUpload}
                >
                    <NoteForm onSave={handleSubmit} ref={formRef} />
                </AddModal>
            )}
        </main>
    );
};

export default NotesDocumentsTab;
