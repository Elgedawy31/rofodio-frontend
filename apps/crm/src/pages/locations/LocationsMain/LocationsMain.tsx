import Container from "@rofodio/ui/container";
import HeaderSelect from "@rofodio/ui/header-select";
import { MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CardContainer from "@rofodio/ui/card-container";
import LocationCard from "./components/LocationCard";
import { useLocations } from "@/lib/actions/locations.actions";
import { Spinner } from "@heroui/react";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { useEffect, useState } from "react";
import UniPagination from "@rofodio/ui/uni-pagination";
import NoDataMsg from "@rofodio/ui/no-data";

function LocationsMain() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);

    const {
        data: locationsData,
        isPending,
        isError,
    } = useLocations({
        page,
        limit,
    });

    const handleButtonClick = () => {
        navigate("new");
    };

    useEffect(() => {
        if (limit) setPage(1);
    }, [limit]);

    if (isPending) {
        return (
            <Container>
                <LoadingSpinner notScreenSize={true} />
            </Container>
        );
    }

    if (isError) {
        return (
            <Container>
                <div className="text-center text-red-500">
                    Error loading locations. Please try again.
                </div>
            </Container>
        );
    }
    // logger.log(locationsData?.data);

    return (
        <Container>
            <HeaderSelect
                title="All Locations"
                icon={MapPin}
                buttonText="Add Location"
                onButtonClick={handleButtonClick}
            />

            <CardContainer>
                {locationsData?.data.length === 0 && <NoDataMsg />}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {locationsData?.data.map((location) => (
                        <LocationCard key={location?._id} location={location} />
                    ))}
                </div>
                {locationsData?.pagination?.totalPages &&
                    locationsData?.pagination.totalPages >= 1 ? (
                    <div className="mt-4">
                        <UniPagination
                            paginationMeta={locationsData?.pagination}
                            onPageChange={setPage}
                            onLimitChange={setLimit}
                            showLimitControl={true}
                            className="justify-between"
                        />
                    </div>
                ) : null}
            </CardContainer>
        </Container>
    );
}

export default LocationsMain;
