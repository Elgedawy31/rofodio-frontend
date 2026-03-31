import Container from "@rofodio/ui/container";
import AutomationHeader from "@/components/client/AutomationHeader/AutomationHeader";
import { type StatusFormData } from "@/lib/schemas/status.schema";
import { useNavigate, useParams } from "react-router-dom";
import { useStatus, useUpdateStatus } from "@/lib/actions/status.actions";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import toast from "react-hot-toast";
import StatusForm from "../NewStatus/StatusForm";
import CardContainer from "@rofodio/ui/card-container";
import { mainPath } from "@/types/constants";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

export function StatusDetails() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const { data: statusData, isPending: isLoading } = useStatus(id ?? "", !!id);
    const { updateStatus, isPending: isUpdating } = useUpdateStatus(id ?? "");

    // Redirect if no id
    if (!id) {
        navigate(`${mainPath}/automation?activeTab=status`)
        return null;
    }
    // logger.log({ statusData });
    const handleSave = async (data: StatusFormData) => {
        try {
            await updateStatus({
                name: data.name,
                category: data.category,
                bgColor: data.bgColor,
                color: data.color,
                icon: data.icon,
            });
            toast.success("Status updated successfully");
            navigate(`${mainPath}/automation?activeTab=status`)

        } catch (error) {
            console.error("Error updating status:", error);
            showErrorToast("Failed to update status");
        }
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

    if (!statusData?.data) {
        return (
            <Container>
                <div className="flex items-center justify-center h-[400px]">
                    <p className="text-lg text-gray-500">Status not found</p>
                </div>
            </Container>
        );
    }

    const status = statusData.data;

    return (
        <Container>
            <CardContainer>
                <AutomationHeader title="Status Details" />
                <div className="w-full rounded-lg py-6">
                    <StatusForm
                        onSave={handleSave}
                        isPending={isUpdating}
                        initialValues={{
                            name: status.name,
                            category: status.category?._id,
                            bgColor: status.bgColor,
                            color: status.color,
                            icon: status.icon,
                        }}
                    />
                </div>
            </CardContainer>
        </Container>
    );
}

export default StatusDetails;