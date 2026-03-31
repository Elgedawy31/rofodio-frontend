import React from "react";
import { useParams } from "react-router-dom";
import { FileText } from "lucide-react";

// Components
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import DeleteModal from "@rofodio/ui/del-modal";
import UniPagination from "@rofodio/ui/uni-pagination";
import TabHeader from "@rofodio/ui/tab-header";
import NoDataMsg from "@rofodio/ui/no-data";
import CreateNoteCard from "./CreateNoteCard";
import NoteCard from "./NoteCard";

// Types & Actions
import {
    useCreateNote,
    useDeleteNote,
    useNotes,
} from "@/lib/actions/notes.actions";
import { type NoteInputs } from "@/lib/schemas/notes.schema";
import toast from "react-hot-toast";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import Note from "@/types/note.type";

const NotesComponent = () => {
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
    const { id: projectId } = useParams<{ id: string }>();
    const [selectedNote, setSelectedNote] = React.useState<Note | null>(null);
    const [page, setPage] = React.useState<number>(1);
    const [limit, setLimit] = React.useState(10);

    const {
        data: notesData,
        isPending: isLoadingNotes,
        isError,
    } = useNotes({
        project: projectId,
        limit,
        page, // API now expects 1-based page numbers
    });

    const notes = notesData?.data || [];

    const { createNote, isPending } = useCreateNote();
    const { deleteNote, isPending: isDeleting } = useDeleteNote({
        id: selectedNote?._id || "",
    });

    const handleSave = async (data: NoteInputs) => {
        try {
            await createNote({
                ...data,
                project: projectId,
            });
            toast.success("Note created successfully");
        } catch (error) {
            showErrorToast(error);
        }
    };

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const handleLimitChange = (newLimit: number) => {
        setLimit(newLimit);
        setPage(1);
    };

    const handleDeleteClick = (note: Note) => {
        setIsDeleteOpen(true);
        setSelectedNote(note);
    };

    const handleDeleteConfirm = async () => {
        try {
            await deleteNote({ id: selectedNote?._id || "" });
            setIsDeleteOpen(false);
            setSelectedNote(null);
            toast.success("Note deleted successfully");
            // No need to reset page as the cache will be properly invalidated
        } catch (error) {
            showErrorToast(error);
        } finally {
            setIsDeleteOpen(false);
            setSelectedNote(null);
        }
    };
    if (isError) {
        return (
            <div className="flex justify-center items-center h-64 text-red-500">
                Error loading notes. Please try again later.
            </div>
        );
    }

    if (isLoadingNotes) {
        return (
            <div className="flex justify-center items-center h-64">
                <LoadingSpinner />
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="flex flex-col gap-4">
                <TabHeader
                    title="Notes"
                    subtitle={`${notesData?.pagination?.totalDocs || 0} Notes in total`}
                    showFilters={false}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    <CreateNoteCard onSave={handleSave} isSaving={isPending} />
                    {notes.map((note) => (
                        <NoteCard key={note._id} note={note} onDelete={handleDeleteClick} />
                    ))}
                </div>
            </div>
            {notesData?.pagination && notesData.pagination.totalPages > 1 && (
                <div className="mt-4">
                    <UniPagination
                        paginationMeta={notesData.pagination}
                        onPageChange={handlePageChange}
                        onLimitChange={handleLimitChange}
                        showLimitControl={true}
                        className="justify-between"
                    />
                </div>
            )}
            {isDeleteOpen && (
                <DeleteModal
                    isOpen={isDeleteOpen}
                    onOpenChange={() => setIsDeleteOpen(!isDeleteOpen)}
                    onClose={() => {
                        setIsDeleteOpen(false);
                        setSelectedNote(null);
                    }}
                    deleteHandler={handleDeleteConfirm}
                    isPending={isDeleting}
                    deleteMessage={`Are you sure you want to delete Note "${selectedNote?.title || selectedNote?.description?.slice(0, 20)
                        }..."?`}
                />
            )}
        </div>
    );
};

export default NotesComponent;