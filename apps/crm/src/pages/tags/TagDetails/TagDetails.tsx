import Container from "@rofodio/ui/container";
import AutomationHeader from "@/components/client/AutomationHeader/AutomationHeader";
import { type TagInput } from "@/types/tags.types";
import TagForm from "../NewTag/TagForm";
import { useNavigate, useParams } from "react-router-dom";
import { useTag, useUpdateTag } from "@/lib/actions/tags.actions";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import toast from "react-hot-toast";
import { type Procedure } from "@/types/procedure.types";
import CardContainer from "@rofodio/ui/card-container";
import { mainPath } from "@/types/constants";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

export function TagDetails() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    if (!id) {
        navigate(`${mainPath}/automation?activeTab=tags`)
        return null;
    }

    const { data: tagData, isPending: isLoading } = useTag(id);
    const { updateTag, isPending: isUpdating } = useUpdateTag(id);

    const handleSave = async (data: TagInput) => {
        try {
            if (data.removeProcedure === "" || data.procedure === "") {
                data.removeProcedure = undefined;
                data.procedure = undefined;
            }
            await updateTag(data);
            toast.success("Tag updated successfully");
            navigate(`${mainPath}/automation?activeTab=tags`)
        } catch (error) {
            console.error("Error updating tag:", error);
            showErrorToast("Failed to update tag");
        }
    };

    const getProcedureId = (procedure: string | Procedure | null): string | null => {
        if (!procedure) return null;
        if (typeof procedure === "string") return procedure;
        // @ts-ignore
        return procedure?._id;
    };

    if (isLoading) {
        return (
            <Container>
                <div className="flex items-center justify-center h-[400px]">
                    <LoadingSpinner notScreenSize={true} />
                </div>
            </Container>
        );
    }

    if (!tagData) {
        return (
            <Container>
                <div className="flex items-center justify-center h-[400px]">
                    <p className="text-lg text-gray-500">Tag not found</p>
                </div>
            </Container>
        );
    }
    // logger.log({ tagData });
    return (
        <Container>
            <CardContainer>
                <AutomationHeader title="Tag Details" />
                <div className="w-full rounded-lg py-6">
                    <TagForm
                        onSave={handleSave}
                        isPending={isUpdating}
                        values={{
                            name: tagData.data.name,
                            description: tagData.data?.description || "",
                            category: tagData.data?.category?.id,
                            bgColor: tagData.data?.bgColor,
                            color: tagData.data?.color,
                            icon: tagData.data?.icon,
                            procedure: getProcedureId(tagData?.data?.procedure),
                            removeProcedure: getProcedureId(tagData?.data?.removeProcedure),
                        }}
                    />
                </div>
            </CardContainer>
        </Container>
    );
}

export default TagDetails;