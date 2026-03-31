import { useState, useMemo } from "react";
import { UniTable } from "@rofodio/ui/uni-table";
import { Button, Tooltip, Chip } from "@heroui/react";
import { Pencil, Trash2, Eye } from "lucide-react";
import DeleteModal from "@rofodio/ui/del-modal";
import { useDeleteSequence, useSequences } from "@/lib/actions/sequences.actions";
import toast from "react-hot-toast";

import { useNavigate } from "react-router-dom";
import { Sequence } from "@/types/sequences.types";
import { truncateText } from '@rofodio/utils/truncate.tsx';
import { formatRelativeTime } from "@/utils/date";
import { mainPath } from "@/types/constants";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
export function getSequenceDisplayName(sequence: Sequence): string {
    switch (sequence?.entityRef) {
        case "Contact": {
            const name = sequence.entity.name;
            if (typeof name === "object" && name?.first) {
                const { title, first, last } = name;
                return `${title ? title + " " : ""}${first}${last ? " " + last : ""}`.trim();
            }
            return "Unnamed Contact";
        }

        case "Project": {
            const name = sequence.entity.name;
            return typeof name === "string" ? name : "Unnamed Project";
        }

        case "Job": {
            return sequence.entity.title ?? "Unnamed Job";
        }

        default:
            return "Unknown";
    }
}

function SequencesTable() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [selectedSequence, setSelectedSequence] = useState<Sequence | null>(null);

    const { data: sequencesData, isPending: isLoading } = useSequences({
        page,
        limit: 10,
    });

    const { deleteSequence, isPending: isDeleting } = useDeleteSequence({ id: selectedSequence?._id });




    const handleDelete = async () => {
        if (!selectedSequence) return;

        try {
            await deleteSequence({});
            toast.success("Sequence deleted successfully");
        } catch (error) {
            console.error("Error deleting sequence:", error);
            showErrorToast("Failed to delete sequence");
        } finally {
            setIsDeleteOpen(false);
            setSelectedSequence(null);
        }
    };

    // Map the data to include id field required by UniTable
    const tableData = useMemo(() => {
        return (
            sequencesData?.data.map((sequence) => ({
                ...sequence,
                id: sequence._id, // Map _id to id for UniTable
            })) ?? []
        );
    }, [sequencesData?.data]);
    console.log({ tableData })

    const columns = [
        {
            key: "entity",
            label: "Entity",
            sortable: true,
            render: (item: Sequence) => (
                <div className="flex flex-col">
                    <span className="font-medium">{truncateText(getSequenceDisplayName(item), 20)}</span>
                    <span className="text-xs text-gray-400">{item?.entityRef}</span>
                </div>
            ),
        },
        {
            key: "trigger",
            label: "Trigger",
            sortable: true,
            render: (item: Sequence) => (
                <div className="flex items-center gap-2">
                    <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: item.trigger.color }}
                    />
                    <div className="flex flex-col">
                        <span className="font-medium">{truncateText(item.trigger.name, 15)}</span>
                        <span className="text-xs text-gray-400">{item.triggerRef}</span>
                    </div>
                </div>
            ),
        },
        {
            key: "procedure",
            label: "Procedure",
            sortable: true,
            render: (item: Sequence) => (
                <div className="flex flex-col">
                    <span className="font-medium">{truncateText(item.procedure.name, 20)}</span>
                    <span className="text-xs text-gray-400">{truncateText(item.procedure.description, 30)}</span>
                </div>
            ),
        },
        {
            key: "actions",
            label: "Actions Progress",
            sortable: true,
            render: (item: Sequence) => {
                const completedActions = item.actions.filter(action => action.completed).length;
                const totalActions = item.actions.length;
                const hasFailedActions = item.actions.some(action => action.success.state === false);

                return (
                    <div className="flex items-center gap-2">
                        <span className="text-sm">
                            {completedActions}/{totalActions}
                        </span>
                        <Chip
                            size="sm"
                            color={hasFailedActions ? "danger" : completedActions === totalActions ? "success" : "warning"}
                            variant="flat"
                        >
                            {hasFailedActions ? "Failed" : completedActions === totalActions ? "Completed" : "In Progress"}
                        </Chip>
                    </div>
                );
            },
        },
        {
            key: "createdAt",
            label: "Created At",
            sortable: true,
            render: (item: Sequence) => <span className="text-gray-400">{formatRelativeTime(item.createdAt)}</span>,
        },
        {
            key: "tableActions",
            label: "Actions",
            render: (item: Sequence) => (
                <div className="flex gap-2">
                    <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        onPress={() => navigate(`${mainPath}/automation/sequences/${item._id}`)}
                    >
                        <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        color="danger"
                        onPress={() => {
                            setSelectedSequence(item);
                            setIsDeleteOpen(true);
                        }}
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <div className="w-full">
            <UniTable
                data={tableData}
                columns={columns}
                page={page}
                totalPages={sequencesData?.pagination?.totalPages ?? 1}
                onPageChange={setPage}
                totalItems={sequencesData?.pagination?.totalDocs ?? 0}
                rowsPerPage={10}
                isLoading={isLoading}
                defaultSortDescriptor={{
                    column: "createdAt",
                    direction: "descending",
                }}
            />
            {/* Delete Modal */}
            <DeleteModal
                isOpen={isDeleteOpen}
                onOpenChange={() => setIsDeleteOpen(!isDeleteOpen)}
                onClose={() => {
                    setIsDeleteOpen(false);
                    setSelectedSequence(null);
                }}
                deleteHandler={handleDelete}
                isPending={isDeleting}
                deleteMessage={`Are you sure you want to delete the sequence for "${getSequenceDisplayName(selectedSequence as Sequence)}"?`}
            />
        </div>
    );
}

export default SequencesTable;
