import Container from "@rofodio/ui/container";
import { LocationFormData } from "@/lib/schemas/location.schema";
import HeaderSelect from "@rofodio/ui/header-select";
import { useUpdateLocation, useLocation } from "@/lib/actions/locations.actions";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import LocationForm from "../NewLocation/components/LocationForm";
import { useEffect, useState } from "react";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

function EditLocation() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [formValues, setFormValues] = useState<LocationFormData | undefined>();

    if (!id) {
        navigate(-1);
        return null;
    }

    const { data: locationData } = useLocation(id);
    const { updateLocation, isPending } = useUpdateLocation(id);
    const location = locationData?.data;

    useEffect(() => {
        if (location) {
            // Transform location data to match form schema
            const transformedValues: LocationFormData = {
                owner: location?.owner?._id,
                name: location?.name,
                type: location?.type,
                address: {
                    line1: location?.address?.line1,
                    line2: location?.address?.line2,
                    country: location?.address?.country,
                    state: location?.address?.state,
                    city: location?.address?.city,
                    zipCode: location?.address?.zipCode,
                },
                accessInstructions: location?.accessInstructions,
                workingHours: location?.workingHours,
                parkingAvailability: location?.parkingAvailability,
            };
            setFormValues(transformedValues);
        }
    }, [location]);

    const onSave = async (data: LocationFormData) => {
        try {
            await updateLocation(data);
            toast.success("Location updated successfully");
            navigate(-1);
        } catch (error) {
            console.error("Error updating location:", error);
            showErrorToast("Failed to update location");
        }
    };

    if (!location || !formValues) {
        return <LoadingSpinner notScreenSize={true} />;
    }

    return (
        <Container>
            <HeaderSelect title="Edit Location" showDropdown={false} buttonText="" />
            <div className="w-full rounded-lg ">
                <LocationForm onSave={onSave} values={formValues} isLoading={isPending} />
            </div>
        </Container>
    );
}

export default EditLocation;