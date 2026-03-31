import Container from "@rofodio/ui/container";
import LocationForm from "./components/LocationForm";
import { LocationFormData } from "@/lib/schemas/location.schema";
import HeaderSelect from "@rofodio/ui/header-select";
import { useCreateLocation } from "@/lib/actions/locations.actions";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

function NewLocation() {
  const navigate = useNavigate();
  const { createLocation, isPending } = useCreateLocation();

  const onSave = async (data: LocationFormData) => {
    try {
      await createLocation(data);
      toast.success("Location created successfully");
      navigate(-1);
    } catch (error) {
      console.error("Error creating location:", error);
      showErrorToast("Failed to create location");
    }
  };

  return (
    <Container>
      <HeaderSelect title="New Location" showDropdown={false} buttonText="" />
      <div className="w-full rounded-lg ">
        <LocationForm onSave={onSave} isLoading={isPending} />
      </div>
    </Container>
  );
}

export default NewLocation;