import Container from "@rofodio/ui/container";
import ProjectHeader from "./components/ProjectHeader";
import ProjectCard from "./components/ProjectCard";
import HeaderSelect from "@rofodio/ui/header-select";
import { MapPin } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import LocationCoords from "./components/LocationCoords";
import ContactInformation from "./components/UserInformations";
import { useLocation } from "@/lib/actions/locations.actions";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { mainPath } from "@/types/constants";

function LocationDetails() {
    const navigate = useNavigate();
    const { id } = useParams();
    const { data: location, isPending, isError } = useLocation(id || "", !!id);
    const locationData = location?.data;

    const handleButtonClick = () => {
        navigate(`${mainPath}/locations/edit/${id}`);
    };

    if (isPending) {
        return (
            <Container>
                <LoadingSpinner notScreenSize={true} />
            </Container>
        );
    }

    if (isError || !locationData) {
        return (
            <Container>
                <div className="text-center text-red-500">Error loading location details. Please try again.</div>
            </Container>
        );
    }

    return (
        <Container>
            <HeaderSelect
                title={locationData?.name}
                icon={MapPin}
                buttonText="Edit Location"
                onButtonClick={handleButtonClick}
            />
            <ContactInformation location={locationData} />
            <LocationCoords location={locationData} />
            {locationData?.projects && locationData?.projects?.length > 0 && (
                <>
                    <ProjectHeader />
                    <div className="grid grid-cols-1 gap-6">
                        {locationData?.projects?.map((project) => (
                            <ProjectCard key={project?._id} project={project} />
                        ))}
                    </div>
                </>
            )}
        </Container>
    );
}

export default LocationDetails;
