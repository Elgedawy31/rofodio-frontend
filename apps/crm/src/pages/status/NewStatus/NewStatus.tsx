import { useNavigate } from "react-router-dom";
import Container from "@rofodio/ui/container";
import AutomationHeader from "@/components/client/AutomationHeader/AutomationHeader";
import { type StatusFormData } from "@/lib/schemas/status.schema";
import { useCreateStatus } from "@/lib/actions/status.actions";
import toast from "react-hot-toast";
import StatusForm from "./StatusForm";
import CardContainer from "@rofodio/ui/card-container";
import { mainPath } from "@/types/constants";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

export function NewStatus() {
  const navigate = useNavigate();
  const { createStatus, isPending } = useCreateStatus();

  const handleSubmit = async (data: StatusFormData) => {
    try {
      await createStatus({
        name: data.name,
        category: data.category,
        bgColor: data.bgColor,
        color: data.color,
        icon: data.icon,
      });
      toast.success("Status created successfully");
      navigate(`${mainPath}/automation?activeTab=status`)
    } catch (error) {
      console.error("Error creating status:", error);
      showErrorToast("Failed to create status");
    }
  };

  return (
    <Container>
      <CardContainer>
        <AutomationHeader title="Create New Status" />
        <div className="w-full rounded-lg py-6">
          <StatusForm onSave={handleSubmit} isPending={isPending} />
        </div>
      </CardContainer>
    </Container>
  );
}

export default NewStatus;