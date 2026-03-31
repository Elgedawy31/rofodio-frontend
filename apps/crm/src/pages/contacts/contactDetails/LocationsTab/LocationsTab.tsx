
import { useEffect, useState } from "react";
import TabHeader from "@rofodio/ui/tab-header";
import LocationTabCard from "./components/LocationTabCard";
import { useNavigate, useParams } from "react-router-dom";
import { useLocations } from "@/lib/actions/locations.actions";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import NoDataMsg from "@rofodio/ui/no-data";
import UniPagination from "@rofodio/ui/uni-pagination";
import { mainPath } from "@/types/constants";

const NotesDocumentsTab: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);

    const { data: locationsData, isPending } = useLocations({
        page,
        limit,
        owner: id,
    });

    useEffect(() => {
        if (limit) setPage(1);
    }, [limit]);
    return (
        <main className="space-y-6">
            <TabHeader
                title="All Locations"
                showFilters={false}
                buttonProps={{
                    label: "Add New Location",
                    onClick: () => navigate(`${mainPath}/locations/new?owner=${id}`),
                }}
            />
            {isPending && <LoadingSpinner notScreenSize={true} />}
            {!isPending && locationsData?.data?.length === 0 && <NoDataMsg />}
            {locationsData?.data?.length != 0 && !isPending && (
                <section className="grid lg:grid-cols-2 grid-cols-1 gap-6  max-h-[70vh] overflow-y-auto pr-1">
                    {locationsData?.data?.map((location) => (
                        // @ts-expect-error ignore
                        <LocationTabCard location={location} key={location?._id} />
                    ))}
                </section>
            )}
            {locationsData?.pagination?.totalPages &&
                locationsData.pagination?.totalPages >= 1 ? (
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
        </main>
    );
};

export default NotesDocumentsTab;
