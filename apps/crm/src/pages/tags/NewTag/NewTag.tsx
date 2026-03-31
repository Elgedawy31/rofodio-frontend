import Container from "@rofodio/ui/container";
import AutomationHeader from "@/components/client/AutomationHeader/AutomationHeader";
import { type TagInput } from "@/types/tags.types";
import TagForm from "./TagForm";
import { useCreateTag } from "@/lib/actions/tags.actions";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import CardContainer from "@rofodio/ui/card-container";
import { mainPath } from "@/types/constants";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

export function NewTag() {
    const navigate = useNavigate();
    const { createTag, isPending } = useCreateTag();

    const handleSave = async (data: TagInput) => {
        try {
            if (data.removeProcedure === "" || data.procedure === "") {
                data.removeProcedure = undefined;
                data.procedure = undefined;
            }
            await createTag(data);
            toast.success("Tag created successfully");
            navigate(`${mainPath}/automation?activeTab=tags`)

        } catch (error) {
            console.error("Error creating tag:", error);
            showErrorToast("Failed to create tag");
        }
    };

    return (
        <Container>
            <CardContainer>
                {/* Header */}
                <AutomationHeader title="Create New Tag" />
                <div className="w-full rounded-lg py-6">
                    <TagForm
                        onSave={handleSave}
                        isPending={isPending}
                        values={{
                            name: "",
                            category: "",
                            description: "",
                            bgColor: "#000000",
                            color: "#ffffff",
                            icon: "FaCheckDouble",
                            procedure: null,
                            removeProcedure: null,
                        }}
                    />
                </div>
            </CardContainer>
        </Container>
    );
}

export default NewTag;